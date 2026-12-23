import assert from "node:assert/strict";
import test from "node:test";
import { content } from "../src/content/index.mjs";
import { PROMO } from "../src/content/promo.mjs";
import { BUILT_IN_HARNESSES } from "../src/content/site.mjs";
import { LOCALES, pathOf } from "../src/i18n/index.mjs";
import { page } from "../src/layout.mjs";
import { canonical, publicMeta } from "../src/lib/discovery.mjs";
import { t } from "../src/lib/html.mjs";
import { pageGraph } from "../src/lib/structured-data.mjs";
import { PAGES } from "../src/pages/index.mjs";
import { built, jsonLd, main, plain } from "./lib/pages.mjs";

test("one graph per public page connects both languages to the same organization and site", () => {
  for (const { key, locale, path } of PAGES.filter((p) => p.inSitemap !== false)) {
    const html = built(path);
    const data = jsonLd(html);
    assert.equal(data.length, 1);
    assert.equal(data[0]["@context"], "https://schema.org");
    const graph = data[0]["@graph"];
    const [doc] = graph;
    const site = graph.find((e) => e["@type"] === "WebSite");
    const publisher = graph.find((e) => e["@type"] === "Organization");
    assert.equal(doc.url, canonical(path));
    assert.equal(doc.inLanguage, locale);
    assert.equal(doc.description, publicMeta(key, locale).description);
    assert.equal(doc.publisher["@id"], publisher["@id"]);
    assert.equal(publisher["@id"], "https://cognera.cz/#organization");
    assert.equal(site["@id"], canonical("/#website"));
    assert.equal(doc.isPartOf["@id"], site["@id"]);
    assert.match(html, /name="robots" content="max-image-preview:large, max-snippet:-1, max-video-preview:-1"/);
    const alt = html.match(/property="og:image:alt" content="([^"]+)"/)[1];
    assert.ok(html.includes(`name="twitter:image:alt" content="${alt}"`));
    if (key === "home") assert.equal(doc.breadcrumb, undefined);
    else {
      const trail = doc.breadcrumb.itemListElement;
      assert.deepEqual(trail.map((item) => item.item), [canonical(pathOf("home", locale)), doc.url]);
      assert.deepEqual(trail.map((item) => item.position), [1, 2]);
    }
    if (key === "operator") {
      assert.equal(doc.about["@id"], publisher["@id"]);
      assert.equal(graph.some((node) => node["@type"] === "SoftwareApplication"), false);
    }
    assert.doesNotMatch(JSON.stringify(data), /"offers"|"aggregateRating"|"reviewRating"/);
  }
});

test("the optional module list points at the six real chapters, while Harness belongs to Forge", () => {
  for (const locale of LOCALES) {
    const c = content(locale);
    const html = built(pathOf("modules", locale));
    const [directory] = jsonLd(html)[0]["@graph"];
    const list = directory.mainEntity.itemListElement;
    assert.equal(list.length, 6);
    assert.deepEqual(list.map((item) => item.name), c.modules.map((m) => m.name));
    list.forEach((item, index) => {
      const anchor = new URL(item.url).hash.slice(1);
      assert.equal(item.position, index + 1);
      assert.equal(anchor, c.modules[index].slug);
      assert.ok(main(html).includes(`id="${anchor}"`));
      assert.ok(main(html).includes(t(item.description)));
    });
    const [harness, ...rest] = jsonLd(built(pathOf("harness", locale)))[0]["@graph"];
    const core = rest.find((node) => node.name === "Forge");
    assert.equal(harness.mainEntity.isPartOf["@id"], core["@id"]);
    assert.equal(harness.mainEntity.sameAs, c.cognera.product("harness"));
    assert.equal(core.sameAs, c.cognera.product("forge"));
    for (const key of ["home", "harness"]) {
      const view = built(pathOf(key, locale));
      const names = jsonLd(view)[0]["@graph"][0].mentions.map((mention) => mention.name);
      assert.deepEqual(names, BUILT_IN_HARNESSES);
      const shown = [...main(view).matchAll(/<li(?: id="example-[a-z]+")?>([^<]+)<\/li>/g)].map((match) => match[1].replaceAll("&nbsp;", " "));
      for (const name of names) assert.ok(shown.includes(name), name);
    }
  }
});

test("FAQ answers and video tracks are only described where the same content is available", () => {
  for (const { key, path } of PAGES.filter((p) => p.inSitemap !== false)) {
    const html = built(path);
    const [doc, ...graph] = jsonLd(html)[0]["@graph"];
    assert.equal(Boolean(doc.hasPart), key === "home");
    if (doc.hasPart) {
      assert.equal(doc.hasPart["@type"], "FAQPage");
      assert.equal(doc.hasPart.mainEntity.length, 12);
      for (const entry of doc.hasPart.mainEntity) {
        assert.ok(main(html).includes(t(entry.name)));
        assert.ok(main(html).includes(t(entry.acceptedAnswer.text)));
      }
    }
    const film = graph.find((e) => e["@type"] === "VideoObject");
    assert.equal(Boolean(film), main(html).includes("<video "));
    if (!film) continue;
    assert.equal(doc.video["@id"], film["@id"]);
    assert.equal(film.duration, "PT1M");
    assert.equal(film.contentUrl, canonical(PROMO.video));
    assert.equal(film.thumbnailUrl, canonical(PROMO.poster));
    assert.equal(film.inLanguage, "en");
    assert.equal(Boolean(film.hasPart), key === "video");
    assert.deepEqual(film.caption.map((track) => track.inLanguage), LOCALES);
    for (const track of film.caption) {
      assert.equal(track.encodingFormat, "text/vtt");
      assert.ok(main(html).includes(`src="${new URL(track.contentUrl).pathname}"`));
    }
  }
});

test("no graph leaks to a missing page and editorial punctuation cannot close the JSON script", () => {
  assert.throws(() => pageGraph("/404.html"), /Unknown page path/);
  assert.deepEqual(jsonLd(built("/404.html")), []);
  const title = 'A "quote" </script><script>1</script>';
  const html = page({ path: "/harness/", meta: { title, description: "A & B" }, body: "<p>Example</p>" });
  assert.equal(jsonLd(html)[0]["@graph"][0].name, title);
  assert.doesNotMatch(html, /<script>1<\/script>/);
  assert.equal(plain(main(html)), "Example");
});
