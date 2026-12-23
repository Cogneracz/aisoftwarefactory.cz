import assert from "node:assert/strict";
import { open, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { ROOT } from "../build.mjs";
import { promoPlayer } from "../src/components/promo-player.mjs";
import { PROMO } from "../src/content/promo.mjs";
import { built } from "./lib/pages.mjs";

test("all four product entry pages have one accessible native hero film and default to the local language", () => {
  for (const path of ["/", "/en/", "/forge/", "/en/forge/"]) {
    const html = built(path);
    const opening = html.match(/<section class="hero [^"]*">([\s\S]*?)<\/section>/)[1];
    assert.equal((html.match(/data-hero-promo/g) ?? []).length, 1);
    const player = opening.match(/<video[^>]*data-hero-promo[\s\S]+?<\/video>/)[0];
    assert.ok(player.includes('id="film"'));
    assert.match(player, / controls playsinline preload="none"/);
    assert.doesNotMatch(player, /\b(autoplay|loop|muted)\b/);
    const sources = player.match(/<source\b[^>]*>/g);
    assert.deepEqual(sources, [
      `<source media="(max-width: 767px)" src="${PROMO.mobile}" type="video/mp4">`,
      `<source src="${PROMO.video}" type="video/mp4">`,
    ]);
    assert.ok(player.includes(`poster="${PROMO.poster}"`));
    assert.match(player, /aria-label="[^"]+"/);
    const tracks = player.match(/<track\b[^>]*>/g) ?? [];
    assert.equal(tracks.length, 2);
    const en = path.startsWith("/en/");
    assert.ok(tracks[0].includes(`kind="subtitles" srclang="cs" label="${en ? "Czech" : "Česky"}"`));
    assert.ok(tracks[1].includes(`kind="captions" srclang="en" label="${en ? "English" : "Anglicky"}"`));
    assert.ok(tracks[0].includes(`src="${PROMO.cs}"`));
    assert.ok(tracks[1].includes(`src="${PROMO.en}"`));
    assert.equal(tracks[0].includes(" default"), !path.startsWith("/en/"));
    assert.equal(tracks[1].includes(" default"), path.startsWith("/en/"));
    assert.doesNotMatch(opening, /data-film-large|button--secondary/);
  }
});

test("English captions retain all sixteen cues and the web print meets the decimal upload limit", async () => {
  const text = await readFile(join(ROOT, PROMO.en), "utf8");
  const [header, ...cues] = text.trim().split(/\r?\n\r?\n/);
  assert.equal(header, "WEBVTT");
  assert.equal(cues.length, 16);
  for (const cue of cues) assert.match(cue, /^\d\d:\d\d\.\d{3} --> \d\d:\d\d\.\d{3}(?: line:0)?\r?\n\S/);
  const czech = await readFile(join(ROOT, PROMO.cs), "utf8");
  const [csHeader, ...csCues] = czech.trim().split(/\r?\n\r?\n/);
  assert.equal(csHeader, "WEBVTT");
  const times = (items) => items.map((cue) => cue.split(/\r?\n/)[0]);
  assert.deepEqual(times(csCues), times(cues));
  for (const cue of csCues) assert.match(cue, /\r?\n\S/);
  const { size } = await stat(join(ROOT, PROMO.video));
  assert.ok(size > 0 && size < 20_000_000, `Web film size: ${size}`);
  const mobile = await stat(join(ROOT, PROMO.mobile));
  assert.ok(mobile.size > 0 && mobile.size < size / 2, `Mobile film size: ${mobile.size}`);
});

test("the player can read the MP4 index before downloading the media payload on both connections", async () => {
  for (const src of [PROMO.mobile, PROMO.video]) {
    const file = await open(join(ROOT, src), "r");
    try {
      const header = Buffer.alloc(256);
      await file.read(header);
      assert.equal(header.toString("ascii", 4, 8), "ftyp", src);
      assert.equal(header.toString("ascii", header.readUInt32BE(0) + 4, header.readUInt32BE(0) + 8), "moov", src);
    } finally {
      await file.close();
    }
  }
});

test("a missing accessible heading or download label fails the render", () => {
  assert.throws(() => promoPlayer({ heading: "", download: "Download" }), /heading is required/);
  assert.throws(() => promoPlayer({ heading: "Forge", download: "" }), /download label is required/);
});
