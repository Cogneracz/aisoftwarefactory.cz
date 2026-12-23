import assert from "node:assert/strict";
import { test } from "node:test";
import { initScreenView } from "../assets/js/screen-view.js";
import { screenFrame, screenViewer } from "../src/components/screen-frame.mjs";
import { content } from "../src/content/index.mjs";
import { withLocale } from "../src/i18n/index.mjs";
import { PAGES } from "../src/pages/index.mjs";

class Element extends EventTarget {
  hidden = true;
  classes = new Set();
  classList = {
    toggle: (key, on) => on ? this.classes.add(key) : this.classes.delete(key),
    contains: (key) => this.classes.has(key),
  };
  constructor(dataset = {}) { super(); this.dataset = dataset; }
  click() { this.dispatchEvent(new Event("click")); }
  replaceChildren(child) { this.firstElementChild = child; this.textContent = ""; }
}

function setup({ narrow = false, supported = true, alt = "Project settings" } = {}) {
  const viewer = new Element();
  const button = new Element();
  const close = new Element();
  const size = new Element({ zoom: "Zoom in", fit: "Fit" });
  const caption = new Element();
  const area = new Element({ error: "Try again" });
  const source = { src: "/wide.webp", currentSrc: "/phone.webp", alt };
  button.closest = () => ({ querySelector: () => source });
  viewer.querySelector = (selector) => ({
    ".screen-view__viewport": area, "#viewer-caption": caption, "[data-zoom]": size, "[data-close]": close,
  })[selector];
  if (supported) viewer.showModal = () => { viewer.open = true; };
  viewer.close = () => { viewer.open = false; viewer.dispatchEvent(new Event("close")); };
  viewer.getBoundingClientRect = () => ({ top: 10, left: 10, bottom: 600, right: 800 });
  initScreenView({
    querySelector: () => viewer, querySelectorAll: () => [button], createElement: () => new Element(),
    defaultView: { matchMedia: () => ({ matches: narrow }) },
  });
  return { viewer, button, close, caption, area, size, source };
}

test("the viewer opens the wide picture on demand and describes it once in the caption", () => {
  const { viewer, button, caption, area, size, close, source } = setup();
  assert.equal(button.hidden, false);
  assert.equal(area.firstElementChild, undefined);
  button.click();
  assert.equal(viewer.open, true);
  assert.equal(area.firstElementChild.src, source.src);
  assert.equal(area.firstElementChild.alt, "");
  assert.equal(caption.textContent, source.alt);
  assert.equal(size.textContent, "Zoom in");
  size.click();
  assert.equal(area.classList.contains("is-zoomed"), true);
  close.click();
  assert.equal(viewer.open, false);
  assert.equal(area.firstElementChild, undefined);
});

test("on narrow screens a readable detail opens first and the full capture is one action away", () => {
  const { viewer, button, size, area } = setup({ narrow: true });
  button.click();
  assert.equal(size.textContent, "Fit");
  area.scrollLeft = 350;
  area.scrollTop = 90;
  size.click();
  assert.equal(area.scrollLeft + area.scrollTop, 0);
  assert.equal(area.classList.contains("is-zoomed"), false);
  const pointer = (x) => Object.assign(new Event("click"), { clientX: x, clientY: 40 });
  viewer.dispatchEvent(pointer(80));
  assert.equal(viewer.open, true);
  viewer.dispatchEvent(pointer(1));
  assert.equal(viewer.open, false);
});

test("a failed load keeps the caption, and a delayed failure cannot overwrite the next picture", () => {
  const { button, caption, area, close, size } = setup();
  button.click();
  const first = area.firstElementChild;
  first.dispatchEvent(new Event("error"));
  assert.equal(area.textContent, "Try again");
  assert.equal(caption.textContent, "Project settings");
  assert.equal(size.hidden, true);
  close.click();
  button.click();
  first.dispatchEvent(new Event("error"));
  assert.equal(area.textContent, "");
  assert.equal(size.hidden, false);
});

test("unavailable dialogs or incomplete pictures leave the original static figure usable", () => {
  for (const options of [{ supported: false }, { alt: "" }]) {
    const { button, viewer } = setup(options);
    assert.equal(button.hidden, true);
    button.click();
    assert.equal(viewer.open, undefined);
  }
  assert.doesNotThrow(() => initScreenView({ querySelector: () => null }));
});

test("only pages with screenshots have a dialog, and every opener is hidden before enhancement", () => {
  for (const page of PAGES) {
    const html = page.render();
    const pictures = html.match(/<figure class="screen( |")/g) ?? [];
    assert.equal((html.match(/<dialog class="screen-view"/g) ?? []).length, Number(pictures.length > 0), page.path);
    assert.equal((html.match(/<button[^>]*class="screen__zoom"[^>]+aria-haspopup="dialog"[^>]+ hidden>/g) ?? []).length, pictures.length);
    if (pictures.length) assert.ok(html.includes(content(page.locale).ui.viewer.close + "</button>"));
  }
});

test("localized controls escape titles and require every label, including the recovery hint", () => {
  const html = withLocale("en", () => screenFrame("forge-plan", { title: '"<Approve>" & review' }));
  assert.match(html, /Enlarge screenshot · &quot;&lt;Approve&gt;&quot; &amp; review/);
  assert.throws(() => screenViewer({ ...content().ui.viewer, error: " " }), /error is required/);
});
