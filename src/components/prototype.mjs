/** A working preview of a decision made during a design review. The radio group also works without script. */
import { SAMPLE_INVOICES } from "../content/prototype.mjs";
import { currentLocale, pathOf } from "../i18n/index.mjs";
import { attrs, need, t } from "../lib/html.mjs";
import { icon } from "./icons.mjs";
import { arrowLabel, sectionHead } from "./rich.mjs";

export function invoicePreview(copy, invoices = SAMPLE_INVOICES) {
  const format = new Intl.NumberFormat(currentLocale(), { style: "currency", currency: "CZK", maximumFractionDigits: 0 });
  if (!Array.isArray(invoices) || !invoices.length) throw new Error("The prototype needs invoices");
  let all = 0;
  let paid = 0;
  const rows = invoices.map((invoice) => {
    const id = need(invoice?.id, "An invoice number");
    if (!Number.isSafeInteger(invoice.amount) || invoice.amount < 0 || !Number.isSafeInteger(all + invoice.amount) || typeof invoice.paid !== "boolean") {
      throw new Error(`Invalid preview invoice: ${id}`);
    }
    all += invoice.amount;
    if (invoice.paid) paid += invoice.amount;
    return `<tr${attrs({ class: invoice.paid ? false : "invoice__unpaid" })}>
<th scope="row">${t(id)}</th><td>${t(invoice.paid ? copy.paid : copy.due)}</td><td>${t(format.format(invoice.amount))}</td>
</tr>`;
  }).join("\n");
  const excluded = paid === all ? "" : `<tfoot><tr><th colspan="2" scope="row">${t(copy.excluded)}</th><td>${t(format.format(all - paid))}</td></tr></tfoot>`;
  return `<fieldset class="invoice">
<legend>${t(need(copy.filter, "The invoice filter label"))}</legend>
<div class="invoice__head"><h3>${t(copy.title)}</h3><span>${t(copy.month)}</span></div>
<input class="invoice__option" id="invoice-all" name="invoices" type="radio" checked>
<label for="invoice-all">${t(copy.all)}</label>
<input class="invoice__option" id="invoice-paid" name="invoices" type="radio">
<label for="invoice-paid">${t(copy.paidOnly)}</label>
<table aria-label="${t(copy.example)}">
<thead><tr><th scope="col">${t(copy.invoice)}</th><th scope="col">${t(copy.status)}</th><th scope="col">${t(copy.amount)}</th></tr></thead>
<tbody>${rows}</tbody>${excluded}
</table>
<output class="invoice__total" for="invoice-all invoice-paid" aria-live="polite" aria-atomic="true">
<span>${t(copy.total)}</span>
<strong class="invoice__full">${t(format.format(all))}</strong><strong class="invoice__paid">${t(format.format(paid))}</strong>
</output>
<p class="invoice__note">${t(copy.example)}</p>
</fieldset>`;
}

export function prototypeExample(copy) {
  return `<section class="section prototype" id="prototyp" aria-labelledby="prototyp-title">
<div class="container prototype__grid">
<div class="prototype__copy">
${sectionHead({ ...copy, id: "prototyp-title" })}
<p>${t(copy.body)}</p>
<a class="link link--more" href="${pathOf("forge")}#prototyp">${arrowLabel(copy.link, icon("arrow-right"))}</a>
</div>
${invoicePreview(copy)}
</div>
</section>`;
}
