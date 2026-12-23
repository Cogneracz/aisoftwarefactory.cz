import assert from "node:assert/strict";
import { test } from "node:test";
import { invoicePreview, prototypeExample } from "../src/components/prototype.mjs";
import { content } from "../src/content/index.mjs";
import { withLocale } from "../src/i18n/index.mjs";
import { hrefs, plain } from "./lib/pages.mjs";

const copy = content("cs").prototype;
const totals = (html) => [...html.matchAll(/<strong class="invoice__(full|paid)">([^<]+)<\/strong>/g)].map((m) => plain(m[2]));

test("expected: the invoice example has labelled native choices, two totals and the excluded amount", () => {
  const html = prototypeExample(copy);
  for (const id of ["invoice-all", "invoice-paid"]) {
    assert.ok(html.includes(`id="${id}" name="invoices" type="radio"`));
    assert.ok(html.includes(`<label for="${id}">`));
  }
  assert.equal((html.match(/ checked>/g) ?? []).length, 1);
  assert.match(html, /id="invoice-all"[^>]+ checked>/);
  assert.match(html, /<output [^>]+for="invoice-all invoice-paid" aria-live="polite"/);
  assert.deepEqual(totals(html), ["17 900 Kč", "12 300 Kč"]);
  assert.match(plain(html.match(/<tfoot>.*?<\/tfoot>/s)[0]), /5 600 Kč/);
  assert.equal((html.match(/class="invoice__unpaid"/g) ?? []).length, 1);
  assert.doesNotMatch(html, /<form|<script|onchange=/);
  assert.deepEqual(hrefs(html), ["/forge/#prototyp"]);
});

test("edge: the English example uses the English route and formats the same CZK amounts", () => {
  const html = withLocale("en", () => prototypeExample(content().prototype));
  assert.deepEqual(hrefs(html), ["/en/forge/#prototyp"]);
  assert.deepEqual(totals(html), ["CZK 17,900", "CZK 12,300"]);
});

test("edge: all paid and all unpaid samples render zero correctly and escape identifiers", () => {
  const row = { id: "<123>", amount: 25, paid: true };
  const full = invoicePreview(copy, [row]);
  assert.deepEqual(totals(full), ["25 Kč", "25 Kč"]);
  assert.ok(full.includes("&lt;123&gt;"));
  assert.doesNotMatch(full, /<tfoot>|invoice__unpaid/);
  const none = invoicePreview(copy, [{ ...row, paid: false }, { id: "2", amount: 2, paid: false }]);
  assert.deepEqual(totals(none), ["27 Kč", "0 Kč"]);
  assert.equal((none.match(/class="invoice__unpaid"/g) ?? []).length, 2);
});

test("error: absent inputs, invalid amounts and missing controls cannot create a misleading preview", () => {
  assert.throws(() => invoicePreview(copy, []), /needs invoices/);
  assert.throws(() => invoicePreview(copy, [null]), /invoice number/);
  assert.throws(() => invoicePreview({ ...copy, filter: "" }), /filter label/);
  const valid = { id: "A", paid: true, amount: 1 };
  for (const incorrect of [{ amount: -1 }, { amount: 0.1 }, { amount: NaN }, { amount: Number.MAX_SAFE_INTEGER }, { paid: "false" }]) {
    assert.throws(() => invoicePreview(copy, [valid, { ...valid, id: "B", ...incorrect }]), /Invalid preview invoice: B/);
  }
});
