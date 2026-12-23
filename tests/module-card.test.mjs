import assert from "node:assert/strict";
import { test } from "node:test";
import { productMark } from "../src/components/product-mark.mjs";
import { inModuleOrder, moduleCard, moduleGrid } from "../src/components/module-card.mjs";
import { MODULES, MODULE_ORDER } from "../src/content/modules.mjs";

const hrefs = (html) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
const plain = (html) => html.replace(/&nbsp;/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const bySlug = Object.fromEntries(MODULES.map((m) => [m.slug, m]));

test("expected: the grid holds the six optional modules in the family's order", () => {
  const html = moduleGrid(MODULES);
  assert.deepEqual(hrefs(html), ["/moduly/#intake", "/moduly/#bellows", "/moduly/#anvil", "/moduly/#temper", "/moduly/#rivet", "/moduly/#marketing"]);
  assert.deepEqual(hrefs(moduleGrid([...MODULES].reverse())), hrefs(html));
  assert.deepEqual(hrefs(moduleGrid(MODULES, { onPage: true })), MODULE_ORDER.map((slug) => `#${slug}`));
});

test("expected: a card is one link with the module's logo, the role, the name and one line", () => {
  const html = moduleCard(bySlug.bellows);
  assert.equal((html.match(/<a /g) ?? []).length, 1);
  assert.ok(html.includes('<a class="module-card" href="/moduly/#bellows">') && html.includes(productMark("bellows", { className: "module-card__logo", tile: false })));
  assert.ok(plain(html).includes(`Průzkum Bellows ${bySlug.bellows.line}`));
});

test("edge: Harness is in the core and only optional modules get a jump link", () => {
  assert.throws(() => moduleGrid([...MODULES, { slug: "harness" }]), /Not a module of Forge: "harness"/);
  for (const m of MODULES) {
    const card = moduleCard(m, { onPage: true });
    assert.deepEqual(hrefs(card), [`#${m.slug}`]);
    assert.ok(card.includes(productMark(m.slug, { className: "module-card__logo", tile: false })));
    assert.equal(card.includes("reveal"), false);
  }
});

test("error: Forge, an unknown, a repeated or a missing module, and a card without a name throw", () => {
  assert.throws(() => moduleGrid([...MODULES, { slug: "forge", name: "Forge" }]), /Forge is the core, not a module/);
  assert.throws(() => moduleGrid([...MODULES, { slug: "kladivo", name: "Kladivo" }]), /Not a module of Forge: "kladivo"/);
  assert.throws(() => moduleGrid([...MODULES, bySlug.temper]), /Listed twice: Temper/);
  assert.throws(() => moduleGrid(MODULES.filter((m) => m.slug !== "anvil")), /Missing modules: anvil/);
  assert.throws(() => inModuleOrder("bellows"), /list of modules/);
  assert.throws(() => moduleCard({ ...bySlug.rivet, slug: "misspelled" }), /Unknown product mark/);
  assert.throws(() => moduleCard({ slug: "rivet" }), /A module's name is required/);
});
