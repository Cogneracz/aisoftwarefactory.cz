import assert from "node:assert/strict";
import { test } from "node:test";
import { harnessMap } from "../src/components/harness-map.mjs";
import { hero } from "../src/components/hero.mjs";
import { content } from "../src/content/index.mjs";
import { withLocale } from "../src/i18n/index.mjs";
import { built, currentNav, hrefs, main, plain, primaryButtons, sectionIds } from "./lib/pages.mjs";

const integrations = content("cs").harness.integrations;

test("expected: both public views distinguish the four built-in harnesses from the adapter extension", () => {
  for (const base of ["/", "/en/"]) {
    for (const [path, destination] of [[base, `${base}harness/#adapter`], [`${base}harness/`, "#adapter"]]) {
      const body = main(built(path));
      const figure = body.match(/<figure class="[^"]*harness-(map|strip)">[\s\S]*?<\/figure>/)?.[0];
      assert.ok(figure, path);
      assert.deepEqual([...figure.matchAll(/<li(?: id="[^"]+")?>(.*?)<\/li>/g)].map((m) => plain(m[1])), ["Claude Code", "Codex", "OpenCode", "Antigravity"]);
      assert.ok(figure.indexOf("</ul>") < figure.indexOf("<a "));
      assert.deepEqual(hrefs(figure), [destination]);
    }
  }
});

test("expected: each Harness page links to its core and optional modules and illustrates the routing steps", () => {
  for (const [path, core, directory] of [["/harness/", "/forge/", "/moduly/"], ["/en/harness/", "/en/forge/", "/en/modules/"]]) {
    const page = built(path);
    assert.deepEqual(currentNav(page), ["Harness"]);
    assert.deepEqual(sectionIds(page), ["adapter", "operator", "routing", "controls", "ukazka"]);
    const body = main(page);
    assert.ok(hrefs(body).includes(core) && hrefs(body).includes(directory));
    assert.equal(primaryButtons(body).length, 2);
    const routing = body.split('id="routing"')[1].split("</section>")[0];
    assert.deepEqual([...routing.matchAll(/src="[^"]*harness-step-([a-z])\.webp"/g)].map((m) => m[1]), ["a", "b", "c"]);
    assert.ok(hrefs(main(built(core))).includes(`${path}#operator`));
  }
});

test("edge: the compact integration list is reusable outside the Harness page and escapes labels", () => {
  const html = withLocale("en", () => harnessMap({ label: '"<one>"', link: "More & more" }, { compact: true }));
  assert.ok(html.includes('aria-label="&quot;&lt;one&gt;&quot;"') && html.includes("More &amp; more"));
  assert.deepEqual(hrefs(html), ["/en/harness/#adapter"]);
});

test("error: missing diagram labels and conflicting hero media fail before publication", () => {
  assert.throws(() => harnessMap({ ...integrations, label: "" }), /built-in harnesses label/);
  assert.throws(() => harnessMap({ ...integrations, link: " " }, { compact: true }), /adapter link label/);
  assert.throws(() => harnessMap({ ...integrations, custom: "" }), /custom harness label/);
  assert.throws(() => hero({ ...content().harness.hero, integrations, action: content().action, screen: "forge-plan" }), /one picture/);
});

test("the two example tasks identify different real harnesses in both languages and select one on entry", () => {
  for (const locale of ["cs", "en"]) {
    const labels = content(locale).harness.integrations;
    const html = withLocale(locale, () => harnessMap(labels));
    const controls = [...html.matchAll(/<input type="radio" name="harness-step" value="([^"]+)" aria-describedby="([^"]+)"( checked)?>([^<]+)<\/label>/g)];
    assert.equal(controls.length, 2);
    assert.deepEqual(controls.filter((match) => match[3]).map((match) => match[1]), ["build"]);
    const destinations = controls.map(([, step, id, , label]) => {
      assert.equal(plain(label), labels[step]);
      return plain(html.split(`<li id="${id}">`)[1]?.split("</li>")[0]);
    });
    assert.deepEqual(destinations, ["Claude Code", "Codex"]);
  }
});

test("the compact list has no interactive routing controls or duplicate example targets", () => {
  const html = harnessMap(integrations, { compact: true });
  assert.doesNotMatch(html, /<input|<fieldset|id="example-/);
});

test("a missing or empty task label cannot produce an inaccessible selector", () => {
  for (const key of ["example", "build", "review"]) {
    assert.throws(() => harnessMap({ ...integrations, [key]: " " }), /example label/);
  }
  assert.ok(harnessMap({ ...integrations, review: "Test <run> & QA" }).includes("Test &lt;run&gt; &amp; QA"));
});
