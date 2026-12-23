import assert from "node:assert/strict";
import test from "node:test";
import { initCaptions } from "../assets/js/chapters.js";
import { filmChapters } from "../src/components/promo-player.mjs";
import { CHAPTERS } from "../src/content/film-chapters.mjs";
import { built } from "./lib/pages.mjs";

function player() {
  const tracks = [
    { kind: "subtitles", language: "cs", mode: "disabled" },
    { kind: "captions", language: "en", mode: "disabled" },
    { kind: "metadata", language: "en", mode: "hidden" },
  ];
  const textTracks = Object.assign(new EventTarget(), tracks, { length: tracks.length });
  const select = new EventTarget();
  const label = { hidden: true, querySelector: () => select };
  const choose = (language) => {
    select.value = language;
    select.dispatchEvent(new Event("change"));
  };
  return { textTracks, tracks, select, label, choose };
}

test("the optional language selector pairs each label with the same language as the native player", () => {
  for (const path of ["/", "/en/", "/forge/", "/en/forge/", "/video/", "/en/video/"]) {
    const html = built(path);
    const languages = [...html.matchAll(/<track [^>]*srclang="(\w+)" label="([^"]+)"/g)].map(([, lang, name]) => [lang, name]);
    const options = [...html.matchAll(/<option value="(\w+)">([^<]+)<\/option>/g)].map(([, lang, name]) => [lang, name]);
    assert.deepEqual(options, languages);
    assert.match(html, /<label class="promo__captions" hidden>[^<]+<select aria-controls="film"><option value="">[^<]+<\/option>/);
  }
});

test("choosing a language enables a single track and switching off leaves metadata alone", () => {
  const { textTracks, tracks, select, label, choose } = player();
  initCaptions({ textTracks }, label);
  const modes = () => tracks.map((track) => track.mode);
  assert.equal(label.hidden, false);
  assert.equal(select.value, "");
  assert.deepEqual(modes(), ["disabled", "disabled", "hidden"]);
  choose("cs");
  assert.deepEqual(modes(), ["showing", "disabled", "hidden"]);
  choose("en");
  assert.deepEqual(modes(), ["disabled", "showing", "hidden"]);
  choose("");
  assert.deepEqual(modes(), ["disabled", "disabled", "hidden"]);
});

test("a native choice takes precedence on load and a change in fullscreen updates the selector", () => {
  const { textTracks, tracks, select, label } = player();
  tracks[1].mode = "showing";
  initCaptions({ textTracks }, label);
  assert.equal(select.value, "en");
  tracks[1].mode = "disabled";
  tracks[0].mode = "showing";
  textTracks.dispatchEvent(new Event("change"));
  assert.equal(select.value, "cs");
});

test("without track support or a usable selector the browser keeps its own controls", () => {
  const { textTracks, label } = player();
  assert.doesNotThrow(() => initCaptions({ textTracks }, null));
  initCaptions({}, label);
  initCaptions({ textTracks: new EventTarget() }, label);
  assert.ok(label.hidden);
  for (const key of ["captions", "off", "languages"]) {
    assert.throws(() => filmChapters({ ...CHAPTERS, [key]: "" }), /label is required/);
  }
});
