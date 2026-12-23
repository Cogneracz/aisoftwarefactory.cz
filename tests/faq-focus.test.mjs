import assert from "node:assert/strict";
import { test } from "node:test";
import { followCollapse } from "../assets/js/faq.js";

function accordion() {
  const view = new EventTarget();
  const moves = [];
  const title = { getBoundingClientRect: () => ({ bottom: 80 }) };
  const previous = {
    open: false,
    querySelector: (tag) => tag === "summary" ? title : null,
    getBoundingClientRect: () => ({ bottom: view.bottom }),
  };
  const question = { parentElement: { open: true }, scrollIntoView: (options) => moves.push(options) };
  view.ResizeObserver = class {
    constructor(resize) {
      view.frame = (bottom) => {
        view.bottom = bottom;
        resize();
      };
    }
    observe(target) { view.observed = target; }
    disconnect() { view.observed = null; }
  };
  return { view, previous, question, moves };
}

test("expected: keep the next question visible while the preceding answer shrinks, then disconnect", () => {
  const { previous, question, moves, view } = accordion();
  followCollapse(previous, question, view);
  assert.equal(view.observed, previous);
  view.frame(205);
  view.frame(120);
  assert.equal(view.observed, previous);
  view.frame(80);
  assert.equal(view.observed, null);
  assert.deepEqual(moves, Array(3).fill({ block: "nearest", behavior: "instant" }));
});

test("edge: an instant collapse needs a single adjustment even with fractional layout", () => {
  const { previous, question, moves, view } = accordion();
  followCollapse(previous, question, view);
  view.frame(80.25);
  assert.equal(view.observed, null);
  view.frame(80);
  assert.equal(moves.length, 1);
});

test("edge: new user input cancels even a queued resize before it can scroll", () => {
  for (const type of ["wheel", "touchmove", "pointerdown", "keydown"]) {
    const { previous, question, moves, view } = accordion();
    followCollapse(previous, question, view);
    view.dispatchEvent(new Event(type));
    view.frame(176);
    assert.equal(view.observed, null);
    assert.deepEqual(moves, []);
  }
});

test("error: a cancelled change, a missing question or an unsupported observer leaves native controls alone", () => {
  for (const state of ["unchanged", "closed", "removed", "unsupported", "missing"]) {
    const { previous, question, moves, view } = accordion();
    if (state === "unchanged") previous.open = true;
    if (state === "closed") question.parentElement.open = false;
    if (state === "removed") question.parentElement = null;
    if (state === "unsupported") delete view.ResizeObserver;
    if (state === "missing") previous.querySelector = () => null;
    followCollapse(previous, question, view);
    view.frame?.(180);
    assert.equal(view.observed ?? null, null);
    assert.deepEqual(moves, []);
  }
});
