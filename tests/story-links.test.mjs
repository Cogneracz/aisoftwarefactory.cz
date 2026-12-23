import assert from "node:assert/strict";
import test from "node:test";
import { blendPosition, storyDestination } from "../assets/js/story.js";
import { crossPresence, presence, storyPosition } from "../assets/js/story-math.js";

const slugs = ["bellows", "anvil", "temper", "rivet", "harness"];
const jump = (href, event = {}, path = "/moduly/") => storyDestination(href, path, slugs, { button: 0, ...event });

test("the settled caption and screenshot stay fully legible on either side of every boundary", () => {
  for (const [count, steps] of [[6, 2], [5, 3]]) {
    for (let i = 1; i < count; i++) {
      for (const shift of [-0.001, 0, 0.001]) {
        const pos = storyPosition((i + shift) / count, count, steps);
        const g = blendPosition(pos, 0);
        assert.ok(presence(g - pos.chapter, false, false) > 0.999);
        assert.ok(crossPresence(g, pos.chapter, count) > 0.999);
      }
    }
  }
});

test("the moving chapter still crossfades smoothly on forward and reverse scroll", () => {
  const pos = { chapter: 2, local: 0 };
  for (const speed of [1, -1, 3, -3]) assert.equal(blendPosition(pos, speed), 2);
  const slowing = blendPosition(pos, 0.5);
  assert.ok(slowing > 2 && slowing < blendPosition(pos, 0));
  assert.equal(blendPosition({ chapter: 2, local: 0.5 }, 0.8), 2.5);
});

test("an invalid scroll speed leaves the active chapter readable", () => {
  const pos = { chapter: 3, local: 0.99 };
  for (const speed of [undefined, NaN, Infinity]) assert.equal(blendPosition(pos, speed), blendPosition(pos, 0));
});

test("the index, the pinned navigation and the same page's footer all reach the same chapter", () => {
  for (const path of ["/moduly/", "/en/modules/"]) {
    for (const [i, slug] of slugs.entries()) {
      assert.equal(jump(`#${slug}`, {}, path), i);
      assert.equal(jump(`${path}#${slug}`, {}, path), i);
    }
  }
});

test("the same slug on another page and the non-pinned sections keep native navigation", () => {
  assert.equal(jump("/moduly/#rivet", {}, "/"), -1);
  assert.equal(jump("/en/modules/#harness"), -1);
  for (const href of ["#intake", "#marketing", "/moduly/#projekty", "/harness/#adapter"]) assert.equal(jump(href), -1);
});

test("malformed addresses, modified clicks and events already handled do not override the browser", () => {
  for (const href of [undefined, "", "#", "/moduly/", "#rivet#anvil", "rivet", "//example.test/#rivet"]) assert.equal(jump(href), -1);
  for (const key of ["shiftKey", "metaKey", "ctrlKey", "altKey", "defaultPrevented"]) assert.equal(jump("#rivet", { [key]: true }), -1);
  assert.equal(jump("#rivet", { button: 1 }), -1);
});
