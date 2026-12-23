import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { PLACE_SECTIONS, REFERENCE, fragmentOf, initLang, positionAt } from "../assets/js/lang.js";
import { handover, presence, storyPosition } from "../assets/js/story-math.js";
import { END_ID, END_SCRIPT, HEAD_SCRIPT, STORY_ID, compact, decideStoryMotion, gateTransition, primeStages, restorePlace } from "../src/lib/lang-switch.mjs";
import { captionAt, pinnedProgress, segmentFill } from "../assets/js/scrub-math.js";
import { parseRules } from "./lib/css-contract.mjs";
import { scriptProblems } from "./lib/integrity.mjs";
import { built } from "./lib/pages.mjs";
import { PAGE_KEYS, pathOf } from "../src/i18n/index.mjs";

/** A stand-in element: classes, inline custom properties, attributes, a box and named descendants. */
function el({ id = "", cls = [], rect = { top: 0, height: 0 }, attrs = {}, parts = {}, offsetTop = 0, offsetHeight = 0 } = {}) {
  const classes = new Set(cls);
  const vars = new Map();
  const attributes = new Map(Object.entries(attrs));
  return {
    id,
    offsetTop,
    offsetHeight,
    vars,
    attributes,
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c), contains: (c) => classes.has(c), toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) },
    style: { setProperty: (k, v) => vars.set(k, v) },
    getAttribute: (k) => attributes.get(k) ?? null,
    setAttribute: (k, v) => attributes.set(k, String(v)),
    removeAttribute: (k) => attributes.delete(k),
    getBoundingClientRect: () => rect,
    querySelector: (sel) => (parts[sel] ?? [])[0] ?? null,
    querySelectorAll: (sel) => parts[sel] ?? [],
    has: (c) => classes.has(c),
  };
}

/** A stand-in window for the inline functions. */
function fakeWindow({ hash = "", pathname = "/en/modules/", referrer = "", alternates = [], places = [], selectors = {}, reducedMotion = false, saveData = false, webgl = true, scrollY = 0, innerHeight = 900 } = {}) {
  const listeners = {};
  const head = {
    children: [],
    appendChild(n) {
      n.remove = () => { this.children = this.children.filter((child) => child !== n); };
      this.children.push(n);
    },
  };
  const html = el({ cls: ["js"] });
  const win = {
    scrollY,
    innerHeight,
    scrolled: null,
    replaced: null,
    location: { hash, pathname, search: "", origin: "http://localhost:4173" },
    CSSViewTransitionRule: class {},
    history: { replaceState: (_s, _t, url) => { win.replaced = url; } },
    scrollTo: (o) => { win.scrolled = o; },
    navigator: { connection: { saveData } },
    matchMedia: () => ({ matches: reducedMotion }),
    addEventListener: (type, fn) => { listeners[type] = fn; },
    fire: (type, event) => listeners[type](event),
    document: {
      referrer,
      head,
      documentElement: html,
      querySelector: (sel) => (selectors[sel] ?? [])[0] ?? null,
      querySelectorAll: (sel) => (sel.startsWith("link[") ? alternates.map((href) => ({ href })) : sel === PLACE_SECTIONS ? places : selectors[sel] ?? []),
      createElement: (name) => (name === "canvas" ? { getContext: (kind) => (webgl && kind === "webgl2" ? {} : null) } : { attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }),
    },
  };
  return win;
}

const ALTERNATES = ["https://aisoftwarefactory.cz/moduly/", "https://aisoftwarefactory.cz/en/modules/", "https://aisoftwarefactory.cz/moduly/"];
const transition = () => ({ skipped: false, finished: Promise.resolve(), skipTransition() { this.skipped = true; } });
const rules = (win) => win.document.head.children.filter((child) => child.textContent?.includes("@view-transition"));

test("expected: the place is the section under the reference line and the share of it above the line", () => {
  const sections = [{ top: -3000, height: 1000 }, { top: -2000, height: 4000 }, { top: 2000, height: 800 }];
  assert.deepEqual(positionAt(sections, 1000), { index: 1, share: 0.5875 });
  assert.equal(fragmentOf({ index: 2, share: 0.612 }), "#@2:0.612");
  assert.equal(REFERENCE, 0.35);
  // The other page puts the same share of its (differently tall) second section under the same line.
  const win = fakeWindow({ hash: "#@1:0.5875", places: [el(), el({ rect: { top: 3000, height: 5000 } })], scrollY: 0, innerHeight: 1000 });
  assert.equal(restorePlace(win), true);
  assert.deepEqual(win.scrolled, { top: 3000 + 5000 * 0.5875 - 350, behavior: "instant" });
  assert.equal(win.replaced, "/en/modules/");
});

test("edge: above the first section there is no place; shares stay within 0 and 1; a restore never scrolls above the top", () => {
  assert.equal(positionAt([{ top: 900, height: 4000 }], 1000), null);
  assert.equal(positionAt([{ top: -5000, height: 4000 }], 1000), null);
  assert.equal(positionAt([{ top: 0, height: 0 }, null, { top: Number.NaN, height: 10 }], 1000), null);
  assert.equal(positionAt([], 0), null);
  assert.equal(fragmentOf(null), "");
  assert.equal(fragmentOf({ index: 0, share: 0 }), "#@0:0");
  assert.equal(fragmentOf({ index: 3, share: 7 }), "#@3:1");
  assert.equal(fragmentOf({ index: 100, share: 0.5 }), "");
  const win = fakeWindow({ hash: "#@0:0", places: [el({ rect: { top: 100, height: 500 } })] });
  restorePlace(win);
  assert.equal(win.scrolled.top, 0);
});

test("error: a fragment that is no place, or names no section, is left alone; a list is required", () => {
  for (const hash of ["", "#linka", "#@0", "#@0:2", "#@0:0.123456", "#@:0.5", "#@x:0.5", "#@0:0.5:x", "#@123:0.5"]) {
    const win = fakeWindow({ hash, places: [el({ rect: { top: 100, height: 500 } })] });
    assert.equal(restorePlace(win), false, hash);
    assert.equal(win.scrolled, null, hash);
    assert.equal(win.replaced, null, hash);
  }
  assert.equal(restorePlace(fakeWindow({ hash: "#@4:0.5", places: [el()] })), false, "the page has no fifth section");
  assert.throws(() => positionAt(null, 900), /a list of sections is required/);
});

test("expected: only a language switch arms capture and the incoming rule expires after the blend", async () => {
  const win = fakeWindow({ hash: "#@1:0.61", referrer: "http://localhost:4173/moduly/", alternates: ALTERNATES });
  assert.equal(gateTransition(win), true);
  const hold = win.document.head.children[0];
  assert.deepEqual([hold.rel, hold.href, hold.attrs.blocking], ["expect", `#${END_ID}`, "render"]);
  // Arriving from the other language: the new page keeps the transition.
  const arriving = transition();
  assert.equal(rules(win).length, 1);
  assert.equal(rules(win)[0].media, "(prefers-reduced-motion: no-preference)");
  assert.match(rules(win)[0].textContent, /navigation:\s*auto/);
  win.fire("pagereveal", { viewTransition: arriving });
  assert.equal(arriving.skipped, false);
  await arriving.finished;
  assert.equal(rules(win).length, 0);
  // Leaving by the language link: kept once, then the flag is spent.
  win.__setLanguageSwitch(true);
  win.__setLanguageSwitch(true);
  assert.equal(rules(win).length, 1);
  const leaving = transition();
  win.fire("pageswap", { viewTransition: leaving });
  assert.equal(leaving.skipped, false);
  const next = transition();
  win.fire("pageswap", { viewTransition: next });
  assert.equal(next.skipped, true, "a page back from the back-forward cache does not animate its next navigation");
});

test("edge: another page, the same page, no referrer and a switch without a place do not hold the paint; browsers without transitions are left alone", () => {
  for (const referrer of ["http://localhost:4173/forge/", "http://localhost:4173/en/modules/", "https://elsewhere.test/moduly/", "", "not a url"]) {
    const win = fakeWindow({ hash: "#@1:0.61", referrer, alternates: ALTERNATES });
    assert.equal(gateTransition(win), false, referrer);
    assert.equal(win.document.head.children.length, 0, referrer);
    const t = transition();
    win.fire("pagereveal", { viewTransition: t });
    assert.equal(t.skipped, true, referrer);
  }
  const top = fakeWindow({ hash: "", referrer: "http://localhost:4173/moduly/", alternates: ALTERNATES });
  delete top.CSSViewTransitionRule;
  assert.equal(gateTransition(top), true);
  assert.equal(top.document.head.children.length, 0, "nothing to restore, nothing to wait for");
  assert.equal(top.__setLanguageSwitch, undefined);
});

test("edge: reduced motion restores the same place without enabling either capture", () => {
  const win = fakeWindow({ hash: "#@1:0.61", referrer: "http://localhost:4173/moduly/", alternates: ALTERNATES, reducedMotion: true });
  assert.equal(gateTransition(win), true);
  assert.equal(win.document.head.children[0].rel, "expect");
  assert.equal(rules(win).length, 0);
  win.fire("pagereveal", { viewTransition: null });
  win.__setLanguageSwitch(true);
  assert.equal(rules(win).length, 0);
});

test("error: a failed arrival cannot disarm a second switch that has already started", async () => {
  const win = fakeWindow({ referrer: "http://localhost:4173/moduly/", alternates: ALTERNATES });
  gateTransition(win);
  const failed = { ...transition(), finished: Promise.reject(new Error("capture cancelled")) };
  win.fire("pagereveal", { viewTransition: failed });
  win.__setLanguageSwitch(true);
  await failed.finished.catch(() => {});
  assert.equal(rules(win).length, 1);
  win.__setLanguageSwitch(false);
  assert.equal(rules(win).length, 0);
});

test("expected: the SVG story respects motion and data preferences without a graphics context", () => {
  const story = el();
  assert.equal(decideStoryMotion(fakeWindow(), story), true);
  assert.ok(story.has("is-motion"));
  const noGpu = fakeWindow({ webgl: false });
  noGpu.document.createElement = () => { throw new Error("The logo story must not probe a graphics context"); };
  assert.equal(decideStoryMotion(noGpu, el()), true);
  for (const options of [{ reducedMotion: true }, { saveData: true }]) {
    const still = el();
    assert.equal(decideStoryMotion(fakeWindow(options), still), false, JSON.stringify(options));
    assert.equal(still.has("is-motion"), false);
  }
  assert.equal(decideStoryMotion(fakeWindow(), null), false);
});

test("expected: at the end of the page the story and the scenes are set for the scroll position, by the scripts' own math", () => {
  const lib = { pinnedProgress, captionAt, segmentFill, presence, handover, storyPosition };
  const chapters = [0, 1, 2, 3, 4].map(() => {
    const steps = [0, 1, 2].map(() => el());
    const screens = [0, 1, 2].map(() => el());
    return Object.assign(el({ parts: { ".story__step": steps, ".story__screen": screens } }), { steps, screens });
  });
  // The stage has travelled 5,050 of 9,000 px: chapter 3 (index 2), 0.8056 through it, its third step.
  const story = el({ cls: ["story", "is-motion"], parts: { ".story__track": [el({ rect: { top: -5050, height: 9900 } })], ".story__stage": [el({ rect: { top: 0, height: 900 } })], ".story__chapter": chapters } });
  const captions = [0, 0.2, 0.5, 0.8].map((at) => el({ attrs: { "data-at": at } }));
  const segments = captions.map(() => el());
  const scene = el({ rect: { top: -1500, height: 4000 }, parts: { ".scene__stage": [el({ rect: { top: 0, height: 1000 } })], ".scene__caption": captions, ".scene__seg": segments } });
  const win = fakeWindow({ selectors: { ".story.is-motion": [story], ".scene:not(.is-static)": [scene] } });
  primeStages(win, lib);
  const pos = storyPosition(pinnedProgress(-5050, 9900, 0, 900), 5);
  assert.deepEqual([pos.chapter, pos.beat], [2, 2]);
  assert.deepEqual(chapters.map((c) => c.has("is-current")), [false, false, true, false, false]);
  assert.deepEqual(chapters[2].steps.map((s) => s.has("is-current")), [false, false, true]);
  assert.deepEqual(chapters[2].screens.map((s) => s.has("is-current")), [false, false, true]);
  assert.equal(chapters[2].vars.get("--l"), pos.local.toFixed(4));
  assert.equal(chapters[2].vars.get("--p"), presence(pos.local, false, false).toFixed(4));
  assert.equal(chapters[2].vars.get("--x"), handover(pos.local, false, false).toFixed(4));
  assert.equal(story.querySelector(".story__stage").vars.get("--story-progress"), pinnedProgress(-5050, 9900, 0, 900).toFixed(4));
  // The scene is half way: its third caption (0.5) is the active one.
  assert.deepEqual(captions.map((c) => [c.has("is-past"), c.has("is-active"), c.has("is-next")].indexOf(true)), [0, 0, 1, 2]);
  assert.equal(captions[2].getAttribute("aria-current"), "step");
  assert.equal(captions[0].getAttribute("aria-hidden"), "true");
  assert.deepEqual(segments.map((s) => s.has("is-active")), [false, false, true, false]);
  assert.equal(segments[1].vars.get("--f"), "1");
});

test("edge: without the site's script class, or on a page with no story and no scene, nothing is touched", () => {
  const story = el({ cls: ["story", "is-motion"] });
  const off = fakeWindow({ selectors: { ".story.is-motion": [story] } });
  off.document.documentElement.classList.remove("js");
  primeStages(off, {});
  primeStages(fakeWindow(), {});
  // The whole end script runs on a bare page.
  new Function("window", "document", END_SCRIPT.replace(/\(window\)/g, "(window)"))(fakeWindow(), {});
});

test("expected: every page carries the gate, the restore and its end mark; the two languages share their sections' ids", async () => {
  for (const key of PAGE_KEYS) {
    const cs = built(pathOf(key, "cs"));
    const en = built(pathOf(key, "en"));
    for (const html of [cs, en]) {
      assert.ok(html.includes(`<script>${HEAD_SCRIPT}</script>`), `${key}: the gate`);
      assert.ok(html.indexOf(`<script>${HEAD_SCRIPT}</script>`) < html.indexOf("</head>"));
      assert.ok(html.includes(`<script>${END_SCRIPT}</script>\n<span id="${END_ID}" hidden></span>\n</body>`), `${key}: the restore and the end mark`);
      // The story is the one pinned block whose reading position is transferred.
      assert.ok((html.match(/class="story"/g) ?? []).length <= 1, `${key}: one story`);
    }
    // A place is a section's number on the page, so both languages must have the same sections in the same order.
    const places = (html) => [...html.slice(html.indexOf("<main")).matchAll(/<section class="(?!story__chapter)([^"]*)" id="[^"]+"|<div class="(story)" id="[^"]+"/g)].map((m) => (m[1] ?? m[2]).split(" ")[0]);
    assert.ok(places(cs).length > 0, `${key}: has places`);
    assert.deepEqual(places(en), places(cs), `${key}: the same sections in both languages`);
  }
  assert.ok(built("/moduly/").includes(`<div class="story" id="${STORY_ID}"`));
  const css = await readFile(new URL("../src/styles/lang-transition.css", import.meta.url), "utf8");
  const blend = parseRules(css).find((rule) => rule.selector.includes("::view-transition-new(root)"));
  assert.ok(blend.selector.includes("::view-transition-old(root)"));
  assert.ok(blend.selector.includes("::view-transition-group(root)"));
  assert.ok(blend.context.includes("@media (prefers-reduced-motion: no-preference)"));
  assert.equal(blend.declarations.find((d) => d.prop === "animation-duration").value, "var(--dur-press)");
});

test("error: compact refuses a function whose source it could damage", () => {
  assert.throws(() => compact("not a function"), /a function is required/);
  // eslint-disable-next-line no-new-func
  const risky = new Function('return "a//b";');
  assert.throws(() => compact(risky), /outside a comment/);
  assert.equal(compact(function (a) {
    // a comment
    return a; /* another */
  }), "function (a) {\nreturn a;\n}");
});

/** Runs `initLang` against a stand-in page with one language link and returns what a test needs to drive it. */
function langPage({ href = "/en/modules/", sections = [], menuOpen = false, chapter, active, transcript = false, hash } = {}) {
  const handlers = {};
  const attrs = new Map([["href", href]]);
  const link = { getAttribute: (k) => attrs.get(k) ?? null, setAttribute: (k, v) => attrs.set(k, v), addEventListener: (type, fn) => { handlers[type] = fn; } };
  const timers = [];
  const before = { document: globalThis.document, window: globalThis.window, setTimeout: globalThis.setTimeout, clearTimeout: globalThis.clearTimeout };
  const win = fakeWindow({ hash, innerHeight: 1000, alternates: ALTERNATES, places: sections.map((rect) => el({ rect })), selectors: { "a.site-nav__lang": [link] } });
  if (menuOpen) win.document.documentElement.classList.add("is-menu-open");
  const lookup = win.document.querySelector;
  win.document.querySelector = (sel) => {
    if (sel === '.watch__index [aria-current="time"]' && chapter) return { dataset: { filmAt: chapter } };
    if (sel === '.page-nav [aria-current="location"]' && active) return { hash: active };
    if (sel === ".watch__transcript[open]" && transcript) return { open: true };
    return lookup(sel);
  };
  gateTransition(win);
  globalThis.document = win.document;
  globalThis.window = win;
  globalThis.setTimeout = (fn) => timers.push(fn);
  globalThis.clearTimeout = (id) => { if (id) timers[id - 1] = null; };
  const restore = () => Object.assign(globalThis, before);
  try {
    initLang();
  } catch (error) {
    restore();
    throw error;
  }
  return { handlers, link, timers, win, restore };
}
const click = (extra = {}) => ({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...extra });

function filmLink(options) {
  const page = langPage({ href: "/en/video/", chapter: "8", ...options });
  try {
    page.handlers.click(click());
    return page.link.getAttribute("href");
  } finally {
    page.restore();
  }
}

test("language switching keeps the active film section and the chapter time together", () => {
  assert.equal(filmLink({ active: "#prepis", transcript: true }), "/en/video/?t=8#prepis");
  assert.equal(filmLink({ active: "#kapitoly" }), "/en/video/?t=8#kapitoly");
  assert.equal(filmLink({ active: "#film", hash: "#film" }), "/en/video/?t=8#film");
});

test("a closed transcript and a player simply visible at the top do not force a scroll", () => {
  assert.equal(filmLink({ active: "#prepis", hash: "#prepis" }), "/en/video/?t=8");
  assert.equal(filmLink({ active: "#film" }), "/en/video/?t=8");
});

test("unrecognised fragments cannot override the reading position in the scene guide", () => {
  assert.equal(filmLink({ active: "#prepis?x=1", transcript: true, sections: [{ top: 0, height: 1000 }] }), "/en/video/?t=8#@0:0.35");
});

test("the film language link carries only an active chapter time, alongside the restored reading position", () => {
  for (const [chapter, suffix] of [["8", "?t=8"], ["0", ""], ["8&x=1", ""], ["-1", ""]]) {
    const page = langPage({ href: "/en/video/", sections: [{ top: 0, height: 1000 }], chapter });
    try {
      page.handlers.contextmenu();
      assert.equal(page.link.getAttribute("href"), `/en/video/${suffix}#@0:0.35`);
    } finally {
      page.restore();
    }
  }
});

test("expected: a click on the language link appends the place and marks the navigation as the switch", () => {
  const page = langPage({ sections: [{ top: -3000, height: 1000 }, { top: -2000, height: 4000 }] });
  try {
    page.handlers.click(click());
    assert.equal(page.link.getAttribute("href"), "/en/modules/#@1:0.5875");
    assert.equal(rules(page.win).length, 1);
    // The mark does not outlive the navigation it was set for.
    page.timers[0]();
    assert.equal(rules(page.win).length, 0);
    // A second click from another place replaces the first place, it does not add to it.
    page.handlers.click(click());
    assert.equal(page.link.getAttribute("href"), "/en/modules/#@1:0.5875");
  } finally {
    page.restore();
  }
});

test("edge: returning to the phone menu clears capture and a new tab carries only the place", () => {
  const phone = langPage({ menuOpen: true });
  try {
    phone.handlers.click(click());
    assert.equal(phone.link.getAttribute("href"), "/en/modules/", "above the first section there is no place to append");
    assert.equal(rules(phone.win).length, 1);
    phone.win.fire("pageshow", { persisted: false });
    assert.equal(rules(phone.win).length, 1);
    phone.win.fire("pageshow", { persisted: true });
    assert.equal(rules(phone.win).length, 0);
    assert.equal(phone.timers[0], null);
  } finally {
    phone.restore();
  }
  const tab = langPage({ sections: [{ top: 0, height: 1000 }], menuOpen: true });
  try {
    for (const extra of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { defaultPrevented: true }, { button: 1 }]) tab.handlers.click(click(extra));
    tab.handlers.auxclick();
    tab.handlers.contextmenu();
    assert.equal(tab.link.getAttribute("href"), "/en/modules/#@0:0.35");
    assert.equal(rules(tab.win).length, 0);
    assert.equal(tab.timers.length, 0);
  } finally {
    tab.restore();
  }
});

test("error: a language link without an address is left alone", () => {
  const page = langPage({ href: "" });
  try {
    assert.deepEqual(Object.keys(page.handlers), []);
  } finally {
    page.restore();
  }
});

test("expected: the scripts written into the pages keep the site's rules: nothing stored, nothing sent, no outside address", () => {
  const inline = (html) => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  let checked = 0;
  for (const key of PAGE_KEYS) {
    for (const locale of ["cs", "en"]) {
      const scripts = inline(built(pathOf(key, locale)));
      assert.ok(scripts.includes(HEAD_SCRIPT) && scripts.includes(END_SCRIPT), `${key} ${locale}`);
      for (const js of scripts) {
        assert.deepEqual(scriptProblems(js, `${key} ${locale} inline`), []);
        // Each is a complete program: it parses on its own.
        assert.doesNotThrow(() => new Function(js));
        checked++;
      }
    }
  }
  assert.ok(checked >= PAGE_KEYS.length * 2 * 3);
  // The checker does see inline code: the same script with a stored value is refused.
  assert.match(scriptProblems(`${END_SCRIPT};sessionStorage.setItem("place","1")`, "inline").join(), /storage/);
});
