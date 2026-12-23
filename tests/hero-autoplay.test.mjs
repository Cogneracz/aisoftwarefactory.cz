import assert from "node:assert/strict";
import test from "node:test";
import { initFilms } from "../assets/js/film.js";

function createPage({ hidden = false, reduced = false, saveData = false, denied = false, observerAvailable = true } = {}) {
  const video = Object.assign(new EventTarget(), { paused: true, muted: false, currentTime: 0, starts: 0 });
  video.play = async () => {
    video.starts++;
    if (denied && video.starts === 1) throw new Error("Automatic playback denied");
    video.paused = false;
    video.dispatchEvent(new Event("play"));
  };
  video.pause = () => {
    video.paused = true;
    video.dispatchEvent(new Event("pause"));
  };
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  const connection = Object.assign(new EventTarget(), { saveData });
  let notify;
  const timers = new Map();
  const tick = () => {
    for (const [callback] of timers) {
      timers.delete(callback);
      callback();
    }
  };
  class Observer {
    constructor(callback) { this.callback = callback; }
    observe(target) { assert.equal(target, video); notify = this.callback; }
    disconnect() { notify = undefined; }
  }
  const doc = Object.assign(new EventTarget(), {
    hidden, defaultView: {
      IntersectionObserver: observerAvailable ? Observer : undefined,
      setTimeout(callback, ms) { timers.set(callback, ms); return callback; },
      clearTimeout(callback) { timers.delete(callback); },
      matchMedia: () => motion, navigator: { connection },
    },
    querySelector: (selector) => selector === "video[data-hero-promo]" ? video : null,
    querySelectorAll: () => [],
  });
  initFilms(doc);
  return {
    video, motion, connection,
    timers, tick,
    intersect(share) { notify?.([{ isIntersecting: share > 0, intersectionRatio: share }]); },
    inView(value) { this.intersect(value ? 1 : 0); tick(); },
    hide(value) { doc.hidden = value; doc.dispatchEvent(new Event("visibilitychange")); },
  };
}

test("the hero must remain visible long enough to begin loading and only schedules one start", () => {
  const screen = createPage();
  screen.intersect(0.1);
  assert.equal(screen.timers.size, 0);
  screen.intersect(0.25);
  screen.intersect(0.8);
  assert.equal(screen.timers.size, 1);
  assert.ok([...screen.timers.values()][0] > 0);
  assert.equal(screen.video.starts, 0);
  screen.tick();
  assert.equal(screen.video.starts, 1);
});

test("a brief intersection, a hidden tab or a new data preference cancels a pending download", () => {
  for (const change of ["scroll", "tab", "data"]) {
    const screen = createPage();
    screen.intersect(1);
    if (change === "scroll") screen.intersect(0);
    if (change === "tab") screen.hide(true);
    if (change === "data") {
      screen.connection.saveData = true;
      screen.connection.dispatchEvent(new Event("change"));
    }
    assert.equal(screen.timers.size, 0);
    screen.tick();
    assert.equal(screen.video.starts, 0);
    assert.equal(screen.video.muted, false);
  }
});

test("a visitor who touches the controls or starts a chapter while waiting keeps control of the audio", () => {
  for (const action of ["pointerdown", "keydown", "chapter"]) {
    const screen = createPage();
    screen.intersect(1);
    if (action === "chapter") screen.video.currentTime = 8;
    else screen.video.dispatchEvent(new Event(action));
    screen.tick();
    screen.inView(true);
    assert.equal(screen.video.starts, 0);
    assert.equal(screen.video.muted, false);
  }
});

test("a visible hero starts once with muted audio; a hidden document waits until foregrounded", () => {
  const screen = createPage({ hidden: true });
  screen.inView(true);
  assert.equal(screen.video.starts, 0);
  screen.hide(false);
  screen.inView(true);
  assert.equal(screen.video.starts, 1);
  assert.equal(screen.video.muted, true);
  assert.equal(screen.video.paused, false);
});

test("a deep link below the hero never downloads the movie until the visitor reaches it", () => {
  const screen = createPage();
  screen.inView(false);
  screen.hide(false);
  assert.equal(screen.video.starts, 0);
  screen.inView(true);
  assert.equal(screen.video.starts, 1);
});

test("a reduced-motion or data-saving preference, or no observer, leaves Play available with sound", async () => {
  for (const options of [{ reduced: true }, { saveData: true }, { observerAvailable: false }]) {
    const screen = createPage(options);
    screen.inView(true);
    assert.equal(screen.video.starts, 0);
    assert.equal(screen.video.muted, false);
    await screen.video.play();
    assert.equal(screen.video.paused, false);
  }
});

test("manual playback before intersection and manual unmute or pause after it take precedence", async () => {
  const manual = createPage();
  await manual.video.play();
  manual.inView(true);
  assert.equal(manual.video.muted, false);
  assert.equal(manual.video.starts, 1);
  const screen = createPage();
  screen.inView(true);
  screen.video.muted = false;
  screen.video.dispatchEvent(new Event("volumechange"));
  screen.inView(false);
  assert.equal(screen.video.paused, false);
  screen.video.pause();
  screen.inView(true);
  assert.equal(screen.video.starts, 1);
  assert.equal(screen.video.muted, false);
  const paused = createPage();
  paused.inView(true);
  paused.video.pause();
  paused.inView(false);
  paused.inView(true);
  assert.equal(paused.video.starts, 1);
});

test("hiding the tab or turning on a playback preference stops untouched automatic playback", () => {
  for (const change of ["hidden", "motion", "data"]) {
    const screen = createPage();
    screen.inView(true);
    if (change === "hidden") screen.hide(true);
    if (change === "motion") {
      screen.motion.matches = true;
      screen.motion.dispatchEvent(new Event("change"));
    }
    if (change === "data") {
      screen.connection.saveData = true;
      screen.connection.dispatchEvent(new Event("change"));
    }
    assert.equal(screen.video.paused, true);
    screen.hide(false);
    screen.inView(true);
    assert.equal(screen.video.starts, 1);
  }
});

test("a visitor who seeks to a chapter owns playback even if the request is still muted", () => {
  const screen = createPage();
  screen.inView(true);
  screen.video.currentTime = 8;
  screen.video.dispatchEvent(new Event("seeking"));
  screen.inView(false);
  screen.hide(true);
  assert.equal(screen.video.paused, false);
  assert.equal(screen.video.currentTime, 8);
  assert.equal(screen.video.muted, true);
});

test("when the browser refuses autoplay the visitor can press Play with the original sound", async () => {
  const screen = createPage({ denied: true });
  screen.inView(true);
  await Promise.resolve();
  assert.equal(screen.video.muted, false);
  assert.equal(screen.video.paused, true);
  screen.inView(true);
  assert.equal(screen.video.starts, 1);
  await screen.video.play();
  assert.equal(screen.video.paused, false);
  assert.equal(screen.video.muted, false);
});
