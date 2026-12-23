import assert from "node:assert/strict";
import { test } from "node:test";
import { productMark } from "../src/components/product-mark.mjs";
import { LINE_STEPS, STORY_STEPS, lineStory, moduleStory } from "../src/components/module-story.mjs";
import { LINE, LINE_ORDER, LINE_STORY_STEPS } from "../src/content/line.mjs";

/** The home story's chapters: the line's five steps, then its base. */
const LINE_CHAPTERS = [...LINE_ORDER, "harness"];
import { content } from "../src/content/index.mjs";
import { STORY_ORDER } from "../src/content/story.mjs";
import { withLocale } from "../src/i18n/index.mjs";

const plain = (html) => html.replace(/&nbsp;/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const mark = (slug) => productMark(slug, { className: "story__logo", tile: false });
const story = (locale, modules) => withLocale(locale, () => moduleStory(modules ?? content().modules, { moreLabel: content().modulesPage.moreLabel }));
const chapter = (html, slug) => html.slice(html.indexOf(`id="${slug}"`), html.indexOf("</section>", html.indexOf(`id="${slug}"`)));

test("expected: one chapter per featured product in the line's order, each with three published steps and their screens", () => {
  const html = story("cs");
  assert.deepEqual([...html.matchAll(/<section class="story__chapter" id="([a-z]+)"/g)].map((m) => m[1]), STORY_ORDER);
  const rivet = chapter(html, "rivet");
  const text = plain(rivet);
  for (const part of ["Rivet", "Která verze skutečně běží?", "Plán nasazení", "Schválení verze", "Kontrola po nasazení", "Více o modulu Rivet na cognera.cz"]) assert.ok(text.includes(part), part);
  for (const screen of ["rivet-step-a", "rivet-step-c", "rivet-step-d"]) assert.ok(rivet.includes(`/assets/media/screens/${screen}.webp`), screen);
  assert.ok(rivet.includes('href="https://cognera.cz/rivet"'));
  assert.equal((rivet.match(/<h2 /g) ?? []).length, 1);
  assert.equal((rivet.match(/<h3 /g) ?? []).length, 3);
});

test("edge: as written the chapters are still: the first step and screen marked, the actual product logo present without scripts", () => {
  const html = story("cs");
  const bellows = chapter(html, "bellows");
  assert.equal((bellows.match(/class="story__step is-current"/g) ?? []).length, 1);
  assert.equal((bellows.match(/story__screen is-current/g) ?? []).length, 1);
  assert.ok(bellows.includes(mark("bellows")));
  assert.doesNotMatch(html, /object3d|<canvas|story__object|data-story-base|assets\/media\/(?:story|3d)\//);
  assert.ok(html.includes('style="--chapters: 5"'));
  // The English chapters identify the same screens.
  const en = plain(chapter(story("en"), "harness"));
  for (const part of ["Task brief", "Recommended agent", "Result check"]) assert.ok(en.includes(part), part);
});

test("error: a missing link label, a chapter without its three steps or a step without its screen throws", () => {
  withLocale("cs", () => {
    const c = content();
    assert.throws(() => moduleStory(c.modules), /label of each chapter's outward link/);
    const steps = c.story.steps.anvil;
    try {
      c.story.steps.anvil = steps.slice(0, 2);
      assert.throws(() => moduleStory(c.modules, { moreLabel: c.modulesPage.moreLabel }), /Anvil needs 3 steps in the story/);
      c.story.steps.anvil = [steps[0], { ...steps[1], screen: "" }, steps[2]];
      assert.throws(() => moduleStory(c.modules, { moreLabel: c.modulesPage.moreLabel }), /Step 2 of Anvil: its screen is required/);
      c.story.steps.anvil = [steps[0], { ...steps[1], screen: "anvil-step-z" }, steps[2]];
      assert.throws(() => moduleStory(c.modules, { moreLabel: c.modulesPage.moreLabel }), /Unknown screen/);
    } finally {
      c.story.steps.anvil = steps;
    }
  });
});

test("edge: in motion all three screens are stacked in place, so the second and third step show theirs", async () => {
  const { readFile } = await import("node:fs/promises");
  const { parseRules } = await import("./lib/css-contract.mjs");
  const css = await readFile(new URL("../src/styles/module-story.css", import.meta.url), "utf8");
  const rule = parseRules(css).find((r) => r.selector.includes(".story.is-motion .story__screen:not(:first-child)"));
  assert.ok(rule, "a motion rule for the second and third screen");
  assert.ok(rule.declarations.some((d) => d.prop === "display" && d.value === "block"));
});

const line = (locale = "cs", extra) => withLocale(locale, () => lineStory(content().line, extra));

test("expected: both stories show a single T3 Code example in Harness, outside the rotating steps", () => {
  for (const locale of ["cs", "en"]) {
    const { title, body } = content(locale).story.harnessNote;
    assert.match(body, /T3 Code/);
    assert.doesNotMatch(title, /T3 Code/);
    for (const html of [line(locale), story(locale)]) {
      const harness = chapter(html, "harness");
      assert.equal((html.match(/class="story__practice"/g) ?? []).length, 1);
      assert.match(harness, /<\/ol>\s*<p class="story__practice">/);
      assert.ok(plain(harness).includes(`${title} ${body}`));
      assert.ok(harness.includes(productMark("forge")));
      assert.match(harness, /<img src="\/assets\/media\/t3-code\.svg" alt="" aria-hidden="true"/);
    }
  }
});

test("edge: the example is escaped and only the modules page links out to Harness", () => {
  const note = content("cs").story.harnessNote;
  const original = { ...note };
  try {
    note.title = "T3 Code & Forge";
    note.body = "<check>";
    const example = chapter(line(), "harness");
    assert.match(example, /T3&nbsp;Code &amp; Forge/);
    assert.match(example, /&lt;check&gt;/);
    assert.doesNotMatch(example, /<a /);
    assert.ok(plain(chapter(story("cs"), "harness")).includes("Více o Harnessu na cognera.cz"));
    assert.ok(plain(chapter(story("en"), "harness")).includes("Harness on cognera.cz"));
  } finally {
    Object.assign(note, original);
  }
});

test("error: an incomplete Harness example fails the build with a field name", () => {
  const data = content("en").story;
  const original = data.harnessNote;
  try {
    data.harnessNote = undefined;
    assert.throws(() => line("en"), /Harness example title is required/);
    data.harnessNote = { ...original, body: " " };
    assert.throws(() => story("en"), /Harness example text is required/);
  } finally {
    data.harnessNote = original;
  }
});

test("expected: the line's story has the five steps in order, each under its decision, then the base, each with two published steps and their screens", () => {
  const html = line();
  assert.deepEqual([...html.matchAll(/<section class="story__chapter" id="([a-z]+)"/g)].map((m) => m[1]), LINE_CHAPTERS);
  assert.ok(html.startsWith('<div class="story" id="pribeh" data-story="bellows,anvil,forge,temper,rivet,harness" data-story-steps="2">'));
  assert.ok(html.includes('<div class="story__track" style="--chapters: 6; --steps: 2">'));
  const temper = chapter(html, "temper");
  for (const part of ["Temper", "Změny vzhledu schválíte podle snímků.", "Průběh testu", "Porovnání snímků"]) assert.ok(plain(temper).includes(part), part);
  for (const screen of ["temper-step-c", "temper-step-e"]) assert.ok(temper.includes(`/assets/media/screens/${screen}.webp`), screen);
  assert.equal(temper.includes("temper-step-b.webp"), false, "the step that was not picked is not shown");
  // Under the section's heading the parts are third-level headings and their steps fourth-level; no chapter links out.
  assert.equal((html.match(/<h2 /g) ?? []).length, 0);
  assert.equal((html.match(/<h3 class="story__name"/g) ?? []).length, 6);
  assert.equal((html.match(/<h4 class="story__step-title"/g) ?? []).length, 12);
  // No chapter links out; the only links are the row of chapters under the stage, each to its own chapter.
  assert.deepEqual([...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]), LINE_CHAPTERS.map((slug) => `#${slug}`));
  assert.ok(html.includes('<nav class="story__progress" aria-label="Linka">'));
  assert.ok(html.includes('<a class="story__mark" href="#bellows"><span class="story__mark-name">Bellows</span></a>'));
  assert.deepEqual([STORY_STEPS, LINE_STEPS], [3, 2]);
});

test("edge: Forge stands in the middle as the core with its own steps; English tells the same chapters; the modules' story is unchanged", () => {
  const forge = chapter(line(), "forge");
  assert.ok(plain(forge).includes("Forge Rozhodnete, které změny se sloučí. Plán práce Kontrola kódu"));
  assert.ok(forge.includes(mark("forge")));
  assert.ok(forge.includes("/assets/media/screens/forge-plan.webp") && forge.includes("/assets/media/screens/forge-tile-a.webp"));
  const english = line("en");
  assert.ok(plain(chapter(english, "rivet")).includes("Rivet Review the release and its target. Release approval Deployment checks"));
  assert.deepEqual([...english.matchAll(/<section class="story__chapter" id="([a-z]+)"/g)].map((m) => m[1]), LINE_CHAPTERS);
  // Three steps are the default: the modules' story names no step count.
  const modules = story("cs");
  assert.ok(modules.startsWith('<div class="story" id="pribeh" data-story="bellows,anvil,temper,rivet,harness">'));
  assert.ok(modules.includes('<div class="story__track" style="--chapters: 5">'));
  assert.deepEqual(Object.keys(LINE_STORY_STEPS), LINE_CHAPTERS);
});

test("error: a line out of order, a part without two picked steps, a pick the part does not have, and a missing decision stop the build", () => {
  withLocale("cs", () => {
    assert.throws(() => lineStory({ ...LINE, steps: [...LINE.steps].reverse() }), /The line's steps must run bellows, anvil, forge, temper, rivet; got rivet/);
    assert.throws(() => lineStory({ steps: [] }), /got none/);
    assert.throws(() => lineStory(LINE, { picks: { ...LINE_STORY_STEPS, anvil: [0] } }), /Anvil needs 2 steps picked for the line's story/);
    assert.throws(() => lineStory(LINE, { picks: { ...LINE_STORY_STEPS, rivet: [1, 7] } }), /Step 8 of Rivet is required/);
    assert.throws(() => lineStory({ ...LINE, steps: LINE.steps.map((s) => (s.slug === "temper" ? { ...s, decides: "" } : s)) }), /The headline of Temper is required/);
    assert.throws(() => lineStory({ ...LINE, steps: LINE.steps.map((s) => (s.slug === "forge" ? { ...s, name: undefined } : s)) }), /A part's name is required/);
  });
});

test("expected: chapters have one identity, one decision and a short caption for each real screen", () => {
  for (const locale of ["cs", "en"]) {
    for (const [html, slugs, captions] of [[line(locale), LINE_CHAPTERS, 2], [story(locale), STORY_ORDER, 3]]) {
      for (const slug of slugs) {
        const block = chapter(html, slug);
        assert.equal((block.match(/class="story__identity"/g) ?? []).length, 1);
        assert.equal((block.match(/class="story__logo"/g) ?? []).length, 1);
        assert.ok(block.includes(mark(slug)), slug);
        assert.equal((block.match(/class="story__headline"/g) ?? []).length, 1);
        const labels = [...block.matchAll(/class="story__step-title">([^<]+)</g)].map((m) => plain(m[1]));
        assert.equal(labels.length, captions);
        assert.equal(new Set(labels).size, captions);
        assert.ok(labels.every((label) => label.split(/\s+/).length <= 4));
        assert.doesNotMatch(block, /class="(?:story__(?:ghost|count|number|proofs|sentence|role)|tag)"/);
      }
    }
  }
});

test("edge: both locales use a single chapter navigator with one named link per product", () => {
  for (const lang of ["cs", "en"]) {
    const html = line(lang);
    assert.equal((html.match(/<nav class="story__progress"/g) ?? []).length, 1);
    assert.ok(html.indexOf('<nav class="story__progress"') < html.indexOf('<section class="story__chapter"'), "a keyboard or static visitor can jump before reading the chapters");
    const nav = html.match(/<nav class="story__progress"[^>]*>(.*?)<\/nav>/s)[1];
    const links = [...nav.matchAll(/<a [^>]*href="#([^"]+)"[^>]*>(.*?)<\/a>/g)];
    assert.deepEqual(links.map((m) => m[1]), LINE_CHAPTERS);
    assert.deepEqual(links.map((m) => plain(m[2])), ["Bellows", "Anvil", "Forge", "Temper", "Rivet", "Cognera Harness"]);
  }
});

test("error: a story without a label for its chapters stops the build", () => {
  withLocale("cs", () => {
    assert.throws(() => moduleStory(content().modules, { moreLabel: content().modulesPage.moreLabel, label: "" }), /The label of the story's chapters is required/);
  });
});

test("error: on the stage a step never shows through a chapter that is off stage", async () => {
  const { readFile } = await import("node:fs/promises");
  const { parseRules } = await import("./lib/css-contract.mjs");
  const css = await readFile(new URL("../src/styles/module-story.css", import.meta.url), "utf8");
  // A chapter off stage is visibility: hidden; a descendant set to "visible" would be painted anyway (the owner's
  // screenshot of 14. 11. 2026: Bellows's step over Rivet's). Steps may only inherit or hide.
  const steps = parseRules(css).filter((r) => r.selector.includes(".story__step") && r.declarations.some((d) => d.prop === "visibility"));
  assert.ok(steps.some((rule) => rule.selector.endsWith(".story__step:not(.is-current)")));
  assert.ok(steps.some((rule) => rule.selector.endsWith(".story__step")));
  for (const rule of steps) {
    const value = rule.declarations.find((d) => d.prop === "visibility").value;
    assert.ok(["inherit", "hidden"].includes(value), `${rule.selector}: visibility ${value}`);
  }
  const offStage = parseRules(css).find((r) => r.selector === "html.js .story.is-motion .story__chapter:not(.is-current)");
  assert.deepEqual(offStage.declarations, [{ prop: "visibility", value: "hidden" }]);
  // The script clears what the inline priming set before it takes over.
  const script = await readFile(new URL("../assets/js/story.js", import.meta.url), "utf8");
  assert.match(script, /for \(const name of \["--p", "--t", "--l", "--x"\]\) c\.style\.removeProperty\(name\);/);
});

test("edge: Cognera Harness explains the choice of agent before showing the result check", () => {
  const harness = plain(chapter(line("en"), "harness"));
  assert.ok(harness.includes("Cognera Harness Let Harness choose or set the agent yourself. Recommended agent Result check"));
});

test("error: a line without its base, decision or two screen picks stops the build", () => {
  withLocale("cs", () => {
    assert.throws(() => lineStory({ ...LINE, base: undefined }), /The line's base is required/);
    assert.throws(() => lineStory({ ...LINE, base: { ...LINE.base, does: "" } }), /What the line's base does is required/);
    assert.throws(() => lineStory(LINE, { picks: { ...LINE_STORY_STEPS, harness: [1] } }), /Cognera Harness needs 2 steps picked/);
  });
});

test("expected: a step change moves the screens as a stack; the script and the priming mark the passed ones", async () => {
  const { readFile } = await import("node:fs/promises");
  const { parseRules } = await import("./lib/css-contract.mjs");
  const css = await readFile(new URL("../src/styles/module-story.css", import.meta.url), "utf8");
  const rule = (selector) => parseRules(css).find((r) => r.selector === selector);
  const value = (r, prop) => r?.declarations.find((d) => d.prop === prop)?.value;
  const base = rule("html.js .story.is-motion .story__screen, html.js .story.is-motion .story__screen:not(:first-child)");
  assert.equal(value(base, "transition").replace(/\s+/g, " "), "transform var(--dur-move) var(--ease), opacity var(--dur-move) var(--ease)");
  assert.equal(value(rule("html.js .story.is-motion .story__screen.is-current"), "transform"), "none");
  assert.equal(value(base, "opacity"), "0");
  assert.equal(value(rule("html.js .story.is-motion .story__screen.is-current"), "opacity"), "1");
  assert.equal(rule("html.js .story.is-motion .story__screen.is-current + .story__screen"), undefined, "the next screen is not legible behind the current one");
  assert.match(value(rule("html.js .story.is-motion .story__screen.is-past"), "transform"), /^translate3d\(-/);
  const script = await readFile(new URL("../assets/js/story.js", import.meta.url), "utf8");
  assert.match(script, /s\.classList\.toggle\("is-past", k < beat\)/);
  assert.match(script, /const OMEGA = 15;/);
});

test("edge: the logo stays in normal flow with its label on narrow stages, next to the product screen on wide ones", async () => {
  const { readFile } = await import("node:fs/promises");
  const { parseRules } = await import("./lib/css-contract.mjs");
  const css = await readFile(new URL("../src/styles/module-story.css", import.meta.url), "utf8");
  const rules = parseRules(css);
  const logo = rules.find((r) => r.selector === ".story__logo" && r.context.length === 0);
  assert.equal(logo.declarations.find((d) => d.prop === "height")?.value, "auto");
  assert.ok(rules.filter((r) => r.selector.endsWith(".story__logo")).every((r) => r.declarations.every((d) => d.prop !== "position")));
  const wide = rules.find((r) => r.selector === "html.js .story.is-motion .story__grid" && r.context.some((q) => q.includes("min-width: 1024px")));
  assert.equal(wide.declarations.find((d) => d.prop === "grid-template-areas")?.value, '"copy screens"');
});

test("error: starting a logo chapter cannot import the retired canvas or request its models", async () => {
  const { readFile } = await import("node:fs/promises");
  const script = await readFile(new URL("../assets/js/story.js", import.meta.url), "utf8");
  assert.doesNotMatch(script, /story-canvas|dataset\.storyBase|getContext|new IntersectionObserver/);
});

test("edge: on a phone the stage's single column is the frame's width, so the headline wraps", async () => {
  const { readFile } = await import("node:fs/promises");
  const { parseRules } = await import("./lib/css-contract.mjs");
  const css = await readFile(new URL("../src/styles/module-story.css", import.meta.url), "utf8");
  const grid = parseRules(css).find((r) => r.selector === "html.js .story.is-motion .story__grid" && r.context.length === 0);
  assert.equal(grid.declarations.find((d) => d.prop === "grid-template-columns")?.value, "minmax(0, 1fr)");
});

test("expected: between chapters the pictures dissolve while the words hand over in turn, so no two texts overlap", async () => {
  const { readFile } = await import("node:fs/promises");
  const { parseRules } = await import("./lib/css-contract.mjs");
  const css = await readFile(new URL("../src/styles/module-story.css", import.meta.url), "utf8");
  const opacity = (selector) => parseRules(css).find((r) => r.selector === selector && r.context.length === 0)?.declarations.find((d) => d.prop === "opacity")?.value;
  assert.equal(opacity("html.js .story.is-motion .story__copy"), "var(--t, var(--p, 0))");
  assert.equal(opacity("html.js .story.is-motion .story__screens"), "var(--p, 0)");
  const offstageCopy = parseRules(css).find((r) => r.selector === "html.js .story.is-motion .story__chapter:not(.is-current) .story__copy");
  assert.deepEqual(offstageCopy.declarations, [{ prop: "visibility", value: "hidden" }]);
  const near = parseRules(css).find((r) => r.selector === "html.js .story.is-motion .story__chapter.is-near");
  assert.deepEqual(near.declarations, [{ prop: "visibility", value: "visible" }]);
  const script = await readFile(new URL("../assets/js/story.js", import.meta.url), "utf8");
  // A neighbour shows its pictures and never its words.
  assert.match(script, /c\.style\.setProperty\("--t", "0"\);/);
  assert.match(script, /crossPresence\(g, i, n\)/);
});

test("the cinema stage has one decorative Forge word behind every sequence of chapters", () => {
  for (const html of [lineStory(LINE), story("cs"), story("en")]) {
    assert.equal((html.match(/<span class="story__brand" aria-hidden="true">Forge<\/span>/g) ?? []).length, 1);
    assert.ok(html.indexOf('class="story__brand"') < html.indexOf('class="story__chapter"'));
  }
});
