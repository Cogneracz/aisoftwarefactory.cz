import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { content } from "../src/content/index.mjs";
import { BUILT_IN_HARNESSES } from "../src/content/site.mjs";
import { canonical, languageVersions, lastModified, publicMeta, readingList } from "../src/lib/discovery.mjs";
import { PAGES } from "../src/pages/index.mjs";
import { built, jsonLd } from "./lib/pages.mjs";

const publicPages = PAGES.filter((page) => page.inSitemap !== false);

test("the reading list carries each canonical page and only its localized public description", () => {
  const index = readingList();
  const lines = index.split("\n").filter((line) => line.startsWith("- "));
  assert.equal(lines.length, publicPages.length);
  for (const { key, locale, path } of publicPages) {
    const meta = publicMeta(key, locale);
    const line = lines.find((line) => line.includes(`[${meta.title}](${canonical(path)})`));
    assert.ok(line?.endsWith(meta.description), path);
    if (key === "modules") assert.ok(line.includes(content(locale).modules.map((m) => m.name).join(", ")));
    if (key === "harness") assert.ok(line.includes(BUILT_IN_HARNESSES.join(", ")));
  }
  assert.doesNotMatch(index, /404|\/src\/|\/tests\/|\?t=/);
});

test("the sitemap and HTML agree on every alternate including the default, with stable editorial dates", async () => {
  const sitemap = await readFile(new URL("../sitemap.xml", import.meta.url), "utf8");
  const entries = sitemap.split("<url>").slice(1);
  assert.equal(entries.length, publicPages.length);
  assert.notEqual(lastModified("operator"), lastModified("harness"));
  for (const { key, path } of publicPages) {
    const entry = entries.find((s) => s.startsWith(`<loc>${canonical(path)}</loc>`));
    const html = built(path);
    const versions = languageVersions(key);
    assert.deepEqual(versions.map((v) => v.locale), ["cs", "en", "x-default"]);
    assert.equal(versions[0].path, versions[2].path);
    assert.equal((entry.match(/<xhtml:link /g) ?? []).length, versions.length);
    for (const v of versions) {
      const link = `rel="alternate" hreflang="${v.locale}" href="${canonical(v.path)}"`;
      assert.ok(entry.includes(`<xhtml:link ${link}/>`) && html.includes(`<link ${link}>`), path);
    }
    const date = lastModified(key);
    assert.equal(new Date(date).toISOString().slice(0, 10), date);
    assert.ok(entry.includes(`<lastmod>${date}</lastmod>`));
    assert.equal(jsonLd(html)[0]["@graph"][0].dateModified, date);
    assert.equal(entry.includes("<video:video>"), key === "video");
  }
});

test("only watch pages publish video sitemap metadata, matching the actual file and thumbnail", async () => {
  const xml = await readFile(new URL("../sitemap.xml", import.meta.url), "utf8");
  assert.match(xml, /xmlns:video="http:\/\/www.google.com\/schemas\/sitemap-video\/1\.1"/);
  for (const { path } of publicPages.filter((p) => p.key === "video")) {
    const entry = xml.split(`<loc>${canonical(path)}</loc>`)[1].split("</url>")[0];
    const movie = jsonLd(built(path))[0]["@graph"].find((item) => item["@type"] === "VideoObject");
    for (const [tag, value] of Object.entries({
      thumbnail_loc: movie.thumbnailUrl, content_loc: movie.contentUrl, duration: 60,
      publication_date: movie.uploadDate, title: movie.name, description: movie.description,
    })) {
      assert.ok(entry.includes(`<video:${tag}>${value}</video:${tag}>`), tag);
    }
  }
});

test("no editorial data is invented for errors, unknown routes, inherited keys or unsupported languages", () => {
  for (const key of ["not-found", "toString", "constructor", "unpublished"]) {
    assert.throws(() => publicMeta(key, "cs"), /Unknown public page/);
    assert.throws(() => lastModified(key), /Missing editorial date/);
    assert.throws(() => languageVersions(key), /Unknown page/);
  }
  assert.throws(() => publicMeta("home", "de"), /Unknown language/);
});
