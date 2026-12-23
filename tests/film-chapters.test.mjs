import assert from "node:assert/strict";
import { test } from "node:test";
import { initChapters } from "../assets/js/chapters.js";
import { filmChapters } from "../src/components/promo-player.mjs";
import { CHAPTERS } from "../src/content/film-chapters.mjs";
import { built } from "./lib/pages.mjs";

test("expected: every film has a bilingual scene guide that stays readable without scripts", () => {
  for (const path of ["/", "/en/", "/forge/", "/en/forge/"]) {
    const html = built(path);
    const guide = html.match(/<details class="promo__chapters">([\s\S]*?)<\/details>/)[1];
    const starts = [...guide.matchAll(/<button type="button" disabled data-film-at="(\d+)" aria-controls="film"/g)].map((m) => Number(m[1]));
    assert.deepEqual(starts, [0, 8, 17, 27, 38, 46, 50]);
    assert.deepEqual([...guide.matchAll(/<time datetime="PT(\d+)S">/g)].map((m) => Number(m[1])), starts);
    assert.equal((guide.match(/<p>[^<]+<\/p>/g) ?? []).length, starts.length);
  }
});

test("edge: special characters in the label are safe in both an attribute and visible text", () => {
  const title = 'A&B "</button>"';
  const scenes = CHAPTERS.scenes.map((item, index) => index ? item : { ...item, title });
  const html = filmChapters({ ...CHAPTERS, scenes });
  assert.equal((html.match(/A&amp;B &quot;&lt;\/button&gt;&quot;/g) ?? []).length, 2);
});

test("error: incomplete translations cannot silently shift the chapter times", () => {
  assert.throws(() => filmChapters({ ...CHAPTERS, scenes: CHAPTERS.scenes.slice(1) }), /Every film chapter/);
  const scenes = CHAPTERS.scenes.map((item, i) => i === 1 ? { ...item, body: "" } : item);
  assert.throws(() => filmChapters({ ...CHAPTERS, scenes }), /description of scene 2/);
});

function playback({ duration = 60, denied = false } = {}) {
  const buttons = ["0", "8", "17", "-2", "invalid"].map((filmAt) => Object.assign(new EventTarget(), { dataset: { filmAt }, disabled: true }));
  const video = {
    duration, muted: true, currentTime: 26, plays: 0,
    focus() { this.focused = true; },
    scrollIntoView() { this.visible = true; },
    async play() {
      this.plays++;
      if (denied) throw new Error("Playback unavailable");
    },
  };
  initChapters({ querySelector: (selector) => selector.startsWith("video") ? video : null, querySelectorAll: () => buttons });
  return { buttons, video, select: (i) => buttons[i].dispatchEvent(new Event("click")) };
}

test("expected: a chapter seeks and plays at the visitor's volume, including before metadata arrives", () => {
  const { buttons, video, select } = playback({ duration: NaN });
  assert.equal(buttons[1].disabled, false);
  assert.equal(video.plays, 0);
  select(1);
  assert.equal(video.currentTime, 8);
  assert.ok(video.focused && video.visible && video.muted);
  video.muted = false;
  select(0);
  assert.equal(video.currentTime, 0);
  assert.equal(video.plays, 2);
  assert.equal(video.muted, false);
});

test("edge: no film, invalid offsets and a shorter video leave playback alone", () => {
  assert.doesNotThrow(() => initChapters({ querySelector: () => null }));
  const { buttons, video, select } = playback({ duration: 17 });
  assert.ok(buttons.slice(-2).every((b) => b.disabled));
  for (const i of [2, 3, 4]) select(i);
  assert.equal(video.plays, 0);
  assert.equal(video.currentTime, 26);
});

test("error: a blocked playback request leaves the native player ready at the requested frame", async () => {
  const { select, video } = playback({ denied: true });
  select(1);
  await Promise.resolve();
  assert.equal(video.currentTime, 8);
  assert.equal(video.plays, 1);
  assert.ok(video.focused && video.muted);
});
