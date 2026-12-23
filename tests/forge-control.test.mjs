import assert from "node:assert/strict";
import { test } from "node:test";
import { BUILT_IN_HARNESSES } from "../src/content/site.mjs";
import { readingList } from "../src/lib/discovery.mjs";
import { typo } from "../src/lib/typo.mjs";
import { built, main, plain, hrefs, jsonLd } from "./lib/pages.mjs";

const clients = ["T3 Code", "Claude Code", "Codex", "Grok Bot", "ChatGPT Dots", "Muse"];

test("the public overview and product lead to the same operator instructions in both languages", () => {
  for (const root of ["/", "/en/"]) {
    const path = root + "harness/";
    for (const page of [root, root + "forge/"]) {
      const links = hrefs(main(built(page)));
      assert.ok(links.includes(path + "#operator"));
      assert.ok(!links.includes(path + "#t3-code"));
    }
    const body = main(built(path));
    const operator = plain(body.split('id="operator"')[1].split("</section>")[0]);
    assert.match(operator, /libovolného harnessu|any harness/);
    for (const name of clients) assert.ok(operator.includes(name), name);
    assert.match(operator, /příkazovou řádku Forge|Forge CLI/);
    assert.match(operator, /soukromé API Supervisoru|private Supervisor API/);
    assert.match(operator, /forge-operator/);
    assert.match(operator, /plugin k tomu nepotřebujete|requires a custom plugin/);
    assert.match(operator, /adaptér|adapter/i);
    assert.ok(hrefs(body).includes("#operator"));
  }
});

test("old T3 bookmarks land at the general controls and reading guidance is consistent with the FAQ", () => {
  const overview = readingList();
  for (const root of ["/", "/en/"]) {
    const html = built(root + "harness/");
    assert.match(main(html), /id="t3-code"><section [^>]+id="operator"/);
    const faq = jsonLd(built(root))[0]["@graph"][0].hasPart.mainEntity;
    assert.ok(faq.some((item) => /API Supervisoru|Supervisor API/.test(item.acceptedAnswer.text)));
    assert.ok(overview.includes(jsonLd(html)[0]["@graph"][0].description));
  }
  for (const name of clients) assert.ok(overview.includes(name));
});

test("Czech navigation, links and search copy use the same wording for controlling Forge", () => {
  const heading = "Ovládejte Forge z libovolného harnessu.";
  const harness = built("/harness/");
  assert.ok(plain(harness).includes(heading));
  assert.ok(plain(harness).includes("Ovládání Forge"));
  assert.ok(readingList().includes(heading));
  assert.ok(jsonLd(harness)[0]["@graph"][0].description.includes("Forge můžete ovládat"));
  for (const path of ["/", "/forge/", "/harness/"]) {
    const body = main(built(path));
    assert.match(plain(body.match(/<a [^>]*href="[^"]*#operator"[^>]*>[^<]+<\/a>/)[0]), /ovládat/);
  }
});

test("control clients cannot silently appear as built-in coding adapters", () => {
  for (const root of ["/", "/en/"]) {
    for (const path of [root, root + "harness/"]) {
      const html = built(path);
      const names = jsonLd(html)[0]["@graph"][0].mentions.map((item) => item.name);
      const diagram = plain(main(html).match(/<figure class="[^"]*harness-(map|strip)">[\s\S]*?<\/figure>/)[0]);
      assert.deepEqual(names, BUILT_IN_HARNESSES);
      for (const name of ["Grok Bot", "Muse", "ChatGPT Dots", "T3 Code"]) {
        assert.ok(!names.includes(name) && !diagram.includes(name), name);
      }
    }
  }
});

test("multiword client names stay together without changing identifiers or longer words", () => {
  for (const name of clients.filter((value) => value.includes(" "))) {
    assert.equal(typo(name), name.replace(" ", "\u00a0"));
    assert.equal(typo(typo(name)), typo(name));
    assert.equal(typo("x" + name + "base"), "x" + name + "base");
  }
});
