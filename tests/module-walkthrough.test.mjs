import assert from "node:assert/strict";
import { test } from "node:test";
import { moduleWalkthrough } from "../src/components/module-walkthrough.mjs";
import { content } from "../src/content/index.mjs";
import { withLocale } from "../src/i18n/index.mjs";
import { hrefs } from "./lib/pages.mjs";

const intake = content("cs").modules.find((m) => m.slug === "intake");

test("expected: the modules without screen sets have ordered instructions and point to local details", () => {
  for (const [locale, start] of [["cs", "/"], ["en", "/en/"]]) {
    withLocale(locale, () => {
      for (const [slug, target] of [["intake", "forge"], ["marketing", "harness"]]) {
        const html = moduleWalkthrough(content().modules.find((m) => m.slug === slug));
        assert.ok(html.includes(`id="${slug}" aria-labelledby="${slug}-title"`));
        assert.equal((html.match(/<li>/g) ?? []).length, 3);
        assert.equal((html.match(/<h3>/g) ?? []).length, 3);
        assert.deepEqual(hrefs(html), [`${start}${target}/`]);
        assert.doesNotMatch(html, /<img|<video/);
      }
    });
  }
});

test("edge: a two-step workflow numbers the steps once and escapes both the title and body", () => {
  const html = moduleWalkthrough({ ...intake, steps: [{ title: "Plan & test", body: "<x>" }, intake.steps[1]] });
  assert.match(html, /<h3>Plan &amp; test<\/h3><p>&lt;x&gt;<\/p>/);
  assert.deepEqual([...html.matchAll(/<span aria-hidden="true">(\d+)<\/span>/g)].map((m) => m[1]), ["01", "02"]);
});

test("error: an incomplete module, step or destination stops the build", () => {
  assert.throws(() => moduleWalkthrough(), /module's name/);
  assert.throws(() => moduleWalkthrough({ ...intake, steps: [] }), /at least two steps/);
  assert.throws(() => moduleWalkthrough({ ...intake, steps: [intake.steps[0], { title: "Missing" }] }), /step 02 body/);
  assert.throws(() => moduleWalkthrough({ ...intake, link: { page: "unsupported" } }), /Unknown page/);
});
