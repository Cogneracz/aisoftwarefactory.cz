import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { watchTimeline } from "../assets/js/chapters.js";
import { PROMO } from "../src/content/promo.mjs";
import { pathOf } from "../src/i18n/index.mjs";
import { transcript } from "../src/lib/transcript.mjs";
import { built, hrefs, jsonLd, main, plain } from "./lib/pages.mjs";

test("the dedicated film is the page's main subject, with seven real chapter targets", async () => {
  for (const locale of ["cs", "en"]) {
    const route = pathOf("video", locale);
    const html = built(route);
    const body = main(html);
    const [page, ...rest] = jsonLd(html)[0]["@graph"];
    const movie = rest.find((node) => node["@type"] === "VideoObject");
    assert.equal(page.mainEntity["@id"], movie["@id"]);
    assert.equal(movie.url, page.url);
    assert.ok(html.includes('<meta property="og:type" content="video.other">'));
    assert.ok(html.includes(`<meta property="og:video" content="${movie.contentUrl}">`));
    assert.ok(html.includes('<meta property="video:duration" content="60">'));
    assert.ok(html.includes(`<meta property="video:release_date" content="${movie.uploadDate}">`));
    assert.equal((body.match(/<video\b/g) ?? []).length, 1);
    assert.match(body, /<video [^>]+data-watch controls playsinline preload="none"/);
    assert.doesNotMatch(body, /data-hero-promo|autoplay/);
    const starts = [...body.matchAll(/data-film-at="(\d+)"/g)].map(([, offset]) => Number(offset));
    assert.deepEqual(starts, [0, 8, 17, 27, 38, 46, 50]);
    assert.equal(movie.hasPart.length, starts.length);
    movie.hasPart.forEach((clip, i) => {
      assert.equal(clip["@type"], "Clip");
      assert.equal(clip.startOffset, starts[i]);
      assert.equal(clip.endOffset, starts[i + 1] ?? 60);
      assert.equal(clip.url, `${page.url}?t=${starts[i]}`);
      assert.ok(plain(body).includes(clip.name));
      assert.ok(plain(body).includes(clip.description));
    });
    const source = await readFile(new URL(`..${PROMO[locale]}`, import.meta.url), "utf8");
    const lines = source.split(/\r?\n/).filter((line) => line && line !== "WEBVTT" && !line.includes("-->"));
    assert.equal(movie.transcript, lines.join(" "));
    assert.ok(plain(body).includes(movie.transcript));
    assert.ok(hrefs(main(built(pathOf("harness", locale)))).includes(`${route}?t=8`));
    for (const key of ["home", "forge"]) {
      const overview = built(pathOf(key, locale));
      assert.ok(hrefs(main(overview)).includes(route));
      assert.doesNotMatch(overview, /property="og:video"/);
    }
  }
});

function timeline(search, saveData = false) {
  const video = Object.assign(new EventTarget(), { currentTime: 0, preload: "none", paused: true });
  const buttons = ["0", "8", "17"].map((filmAt) => ({
    dataset: { filmAt },
    setAttribute(key, value) { this[key] = value; },
    removeAttribute(key) { delete this[key]; },
  }));
  const link = { href: `https://aisoftwarefactory.cz/video/${search}` };
  const win = {
    location: link, navigator: { connection: { saveData } },
    history: { replaceState: (state, title, url) => { link.href = url.href; } },
  };
  const share = watchTimeline(video, buttons, win);
  const active = () => buttons.filter((b) => b["aria-current"] === "time").map((b) => b.dataset.filmAt);
  return { video, active, share, link };
}

test("a chapter URL seeks without starting audio, and only explicit choices update the share link", () => {
  const { video, active, link, share } = timeline("?t=8");
  assert.equal(video.currentTime, 8);
  assert.equal(video.preload, "metadata");
  assert.equal(video.paused, true);
  assert.deepEqual(active(), ["8"]);
  video.currentTime = 17.01;
  video.dispatchEvent(new Event("timeupdate"));
  assert.deepEqual(active(), ["17"]);
  assert.equal(new URL(link.href).search, "?t=8");
  share(17);
  assert.equal(new URL(link.href).search, "?t=17");
});

test("the first frame and a data saving preference leave preload disabled", () => {
  assert.equal(timeline("?t=0").video.preload, "none");
  const { video } = timeline("?t=8", true);
  assert.equal(video.currentTime, 8);
  assert.equal(video.preload, "none");
});

test("unexpected offsets and unsupported languages cannot request another movie or caption file", () => {
  for (const search of ["", "?t=9", "?t=-1", "?t=NaN", "?t=1e2", "?t=8.5", "?t=0x8", "?t=999"]) {
    const { video, active } = timeline(search);
    assert.equal(video.currentTime, 0);
    assert.equal(video.preload, "none");
    assert.deepEqual(active(), ["0"]);
  }
  assert.throws(() => transcript("video"), /Unknown language/);
});
