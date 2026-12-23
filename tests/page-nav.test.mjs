import assert from "node:assert/strict";
import { test } from "node:test";
import { initPageNav } from "../assets/js/page-nav.js";

/** Only one chapter is visible even though all of them share the same sticky rectangle. */
function page(ids, { pinned = true, details = false, hash = "" } = {}) {
  const doc = new EventTarget();
  const frames = new Map();
  let nextFrame = 0;
  let current = ids[0];
  const links = ids.map((id) => Object.assign(new EventTarget(), {
    hash: "#" + id,
    setAttribute(name, value) { this[name] = value; },
    removeAttribute(name) { delete this[name]; },
  }));
  const sections = new Map(ids.map((id) => [id, {
    open: false,
    matches: (selector) => selector === "details" ? details : pinned,
    classList: { contains: () => current === id },
    getBoundingClientRect: () => ({ top: 96, bottom: 800 }),
  }]));
  doc.querySelectorAll = () => links;
  doc.getElementById = (id) => sections.get(id);
  doc.documentElement = { scrollHeight: 8000 };
  doc.defaultView = Object.assign(new EventTarget(), {
    location: { hash }, innerHeight: 800, scrollY: 2100,
    requestAnimationFrame(fn) { frames.set(++nextFrame, fn); return nextFrame; },
    cancelAnimationFrame(key) { frames.delete(key); },
  });
  initPageNav(doc);
  return {
    doc, links, sections, frames,
    active: () => links.filter((a) => a["aria-current"] === "location").map((a) => a.hash),
    tick() {
      const tasks = [...frames.values()];
      frames.clear();
      for (const run of tasks) run();
    },
    show(id) {
      current = id;
      doc.dispatchEvent(new Event("storychange"));
    },
  };
}

test("a pinned chapter and the header indicate the new location in the same frame", () => {
  const view = page(["anvil", "temper", "rivet"], { hash: "#anvil" });
  view.tick();
  assert.deepEqual(view.active(), ["#anvil"]);
  view.doc.defaultView.dispatchEvent(new Event("scroll"));
  view.doc.defaultView.dispatchEvent(new Event("scroll"));
  assert.equal(view.frames.size, 1);
  view.show("temper");
  assert.deepEqual(view.active(), ["#temper"]);
  assert.equal(view.frames.size, 0);
  view.show("rivet");
  assert.deepEqual(view.active(), ["#rivet"]);
});

test("a direct transcript link opens it, and clicking its link again can reopen it", () => {
  const view = page(["prepis"], { pinned: false, details: true, hash: "#prepis" });
  const transcript = view.sections.get("prepis");
  assert.ok(transcript.open);
  transcript.open = false;
  view.links[0].dispatchEvent(new Event("click"));
  assert.ok(transcript.open);
  view.tick();
  assert.deepEqual(view.active(), ["#prepis"]);
});

test("unknown fragments and modified clicks leave the current transcript closed", () => {
  const view = page(["prepis"], { pinned: false, details: true, hash: "#unknown" });
  const transcript = view.sections.get("prepis");
  for (const mod of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
    view.links[0].dispatchEvent(Object.assign(new Event("click"), mod));
    assert.equal(transcript.open, false);
  }
  view.doc.defaultView.location.hash = "#prepis";
  view.doc.defaultView.dispatchEvent(new Event("hashchange"));
  assert.equal(transcript.open, true);
});

test("a page without local links does not need a scrolling or animation context", () => {
  assert.doesNotThrow(() => initPageNav({ querySelectorAll: () => [] }));
});
