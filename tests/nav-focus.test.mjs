import assert from "node:assert/strict";
import { test } from "node:test";
import { initNav } from "../assets/js/nav.js";

function navigation() {
  const doc = new EventTarget();
  const wide = Object.assign(new EventTarget(), { matches: false });
  const element = () => {
    const el = new EventTarget();
    const classes = new Set();
    el.classList = { toggle: (key, on) => on ? classes.add(key) : classes.delete(key), contains: (key) => classes.has(key) };
    el.setAttribute = (name, value) => { el[name] = value; };
    el.click = () => el.dispatchEvent(new Event("click"));
    el.focus = () => { doc.activeElement = el; };
    return el;
  };
  const [toggle, menu, first, last, brand, main, slot, suspended] = Array.from({ length: 8 }, element);
  suspended.inert = true;
  brand.closest = () => brand;
  menu.querySelectorAll = () => [first, last];
  menu.contains = (el) => el === first || el === last;
  doc.documentElement = element();
  doc.defaultView = { matchMedia: () => wide };
  doc.querySelector = (s) => ({ ".site-nav__toggle": toggle, ".site-nav__menu": menu, ".site-nav__brand": brand })[s];
  doc.querySelectorAll = (s) => s.includes(":not([inert])") ? [main, slot] : [main, slot, suspended];
  const key = (key, shiftKey = false) => doc.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key, shiftKey }));
  const resize = (matches) => {
    wide.matches = matches;
    wide.dispatchEvent(Object.assign(new Event("change"), { matches }));
  };
  initNav(doc);
  return { doc, toggle, menu, first, last, brand, main, slot, suspended, key, resize };
}

test("the phone menu keeps focus in the visible links until Escape restores the opener", () => {
  const { doc, toggle, menu, first, last, brand, main, slot, suspended, key } = navigation();
  assert.equal(menu.inert, true);
  toggle.click();
  assert.equal(doc.activeElement, first);
  assert.ok(main.inert && slot.inert && !menu.inert);
  assert.equal(key("Tab"), false);
  assert.equal(doc.activeElement, last);
  assert.equal(key("Tab"), false);
  assert.equal(doc.activeElement, brand);
  assert.equal(key("Tab", true), false);
  assert.equal(doc.activeElement, last);
  key("Escape");
  assert.equal(doc.activeElement, toggle);
  assert.ok(!main.inert && !slot.inert && menu.inert && suspended.inert);
  assert.equal(toggle["aria-expanded"], "false");
});

test("widening unlocks the page and narrowing never leaves focus in a hidden menu", () => {
  const { doc, toggle, menu, first, main, resize } = navigation();
  toggle.click();
  resize(true);
  assert.equal(doc.activeElement, first);
  assert.ok(!menu.inert && !main.inert);
  assert.equal(doc.documentElement.classList.contains("is-menu-open"), false);
  resize(false);
  assert.equal(doc.activeElement, toggle);
  assert.equal(menu.inert, true);
});

test("the brand also releases the mobile overlay and a closed menu leaves other keys alone", () => {
  const { doc, toggle, brand, slot, key } = navigation();
  toggle.click();
  brand.focus();
  brand.click();
  assert.equal(slot.inert, false);
  assert.equal(key("Tab", true), true);
  assert.equal(key("Escape"), true);
  assert.equal(doc.activeElement, brand);
  assert.doesNotThrow(() => initNav({ querySelector: () => null }));
});
