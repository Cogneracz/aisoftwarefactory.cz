import assert from "node:assert/strict";
import { test } from "node:test";
import { sectionLinks, siteNav } from "../src/components/site-nav.mjs";
import { content } from "../src/content/index.mjs";
import { navigation } from "../src/content/navigation.mjs";
import { LOCALES, PAGE_KEYS, pathOf, privacyPath } from "../src/i18n/index.mjs";
import { currentSection } from "../assets/js/page-nav.js";
import { visitChapter } from "../assets/js/story.js";
import { built, currentNav, hrefs, main } from "./lib/pages.mjs";

const region = (html, name) => html.split('<nav class="' + name + '"')[1].split("</nav>")[0];

test("all six pages are reachable from every header and footer, in the same language and order", () => {
  for (const locale of LOCALES) {
    const paths = PAGE_KEYS.map((key) => pathOf(key, locale));
    for (const item of content(locale).nav) {
      const current = pathOf(item.page, locale);
      const html = built(current);
      assert.deepEqual(hrefs(region(html, "site-nav")), paths);
      assert.deepEqual(currentNav(html), [item.label]);
      const footer = html.split("<footer")[1].split("</footer>")[0];
      assert.deepEqual(hrefs(region(footer, "site-footer__nav")).slice(0, paths.length), paths);
      assert.ok(hrefs(footer).includes(privacyPath(locale)));
      assert.ok(siteNav({ current }).includes('href="' + pathOf("home", locale) + '"'));
    }
  }
});

test("page navigation follows its document order and every cross-page section has a way back in the header", () => {
  for (const locale of LOCALES) {
    const nav = navigation(locale);
    for (const { page, sections } of nav) {
      const html = built(pathOf(page, locale));
      const links = hrefs(region(html, "page-nav"));
      assert.deepEqual(links, sections.map(({ id }) => "#" + id));
      let at = -1;
      for (const { id } of sections) {
        const pos = main(html).indexOf('id="' + id + '"');
        assert.ok(pos > at, page + "#" + id);
        at = pos;
      }
      for (const href of hrefs(main(html)).filter((link) => link.startsWith("/") && link.includes("#"))) {
        const [path, fragment] = href.split("#");
        const destination = built(path);
        assert.ok(hrefs(region(destination, "page-nav")).includes("#" + fragment), href);
        assert.ok(hrefs(region(destination, "site-nav")).includes(pathOf(page, locale)), href);
      }
    }
  }
});

test("operator and privacy fragments match each language's existing bookmarks", () => {
  assert.deepEqual(hrefs(region(built("/provozovatel/"), "page-nav")), ["#provozovatel", "#soukromi"]);
  assert.deepEqual(hrefs(region(built("/en/operator/"), "page-nav")), ["#operator", "#privacy"]);
  for (const [locale, url] of [["cs", "/provozovatel/#soukromi"], ["en", "/en/operator/#privacy"]]) {
    assert.equal(privacyPath(locale), url);
    assert.ok(main(built(pathOf("operator", locale))).includes('id="' + url.split("#")[1] + '"'));
  }
  assert.throws(() => privacyPath("de"), /Unknown language/);
});

test("missing, unsafe or repeated navigation targets and empty labels fail at build time", () => {
  const valid = { id: "chapter", label: "Example" };
  assert.match(sectionLinks([{ ...valid, label: "Build & review" }], "Contents"), /Build &amp; review/);
  for (const sections of [[], [undefined], [valid, valid], [{ ...valid, id: "a#b" }], [{ ...valid, label: " " }]]) {
    assert.throws(() => sectionLinks(sections, "Contents"), /section|navigation/);
  }
  assert.throws(() => navigation("de"), /Unknown language/);
});

test("the visible section follows scrolling instead of keeping a stale fragment selected", () => {
  const a = { id: "a", top: -240, bottom: 155 };
  const b = { id: "b", top: 155, bottom: 1000 };
  assert.equal(currentSection([a, b], 800, "a"), "b");
  assert.equal(currentSection([{ ...a, top: 90 }, b], 800, "a"), "a");
  assert.equal(currentSection([b], 320, "b"), null);
});

test("a specific chapter wins when film and index share a row or the page cannot scroll further", () => {
  const film = { id: "film", top: 96, bottom: 512 };
  const chapters = { ...film, id: "kapitoly" };
  assert.equal(currentSection([film, chapters], 720, ""), "film");
  assert.equal(currentSection([film, chapters], 720, "kapitoly"), "kapitoly");
  assert.equal(currentSection([film, { ...chapters, top: 450 }], 720, "kapitoly", true), "kapitoly");
});

test("invalid layout and hidden or missing sections cannot become current", () => {
  for (const entries of [null, [], [null], [{ id: "x", top: 5, bottom: 5 }], [{ id: "x", top: NaN, bottom: 600 }]]) {
    assert.equal(currentSection(entries, 700, "x"), null);
  }
  assert.equal(currentSection([{ id: "x", top: 3, bottom: 800 }], -1, "x"), null);
});

test("a chosen chapter records a new history entry before moving and repeating it adds no duplicate", () => {
  const calls = [];
  const win = {
    location: { hash: "#intake" },
    history: { pushState(_state, _title, hash) { calls.push(hash); win.location.hash = hash; } },
    scrollTo: ({ top }) => calls.push(top),
  };
  visitChapter(win, "temper", 3500);
  visitChapter(win, "temper", 3500);
  visitChapter(win, "rivet", 4500);
  assert.deepEqual(calls, ["#temper", 3500, 3500, "#rivet", 4500]);
  assert.throws(() => visitChapter(win, "", 20), /chapter/);
  assert.throws(() => visitChapter(win, "rivet", NaN), /scroll position/);
  assert.equal(calls.length, 5);
});
