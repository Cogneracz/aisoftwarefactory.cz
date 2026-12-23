/** A short, linked workflow for modules without a published set of product screenshots. */
import { need, t } from "../lib/html.mjs";
import { productMark } from "./product-mark.mjs";
import { icon } from "./icons.mjs";
import { arrowLabel, hrefOf } from "./rich.mjs";

export function moduleWalkthrough(module) {
  const name = need(module?.name, "A module's name");
  const slug = need(module.slug, "A module's slug");
  if (!Array.isArray(module.steps) || module.steps.length < 2) throw new Error(`${name} needs at least two steps`);
  const steps = module.steps.map(({ title, body }, i) => {
    const number = String(i + 1).padStart(2, "0");
    return `<li><span aria-hidden="true">${number}</span><div><h3>${t(need(title, `${name} step ${number} title`))}</h3><p>${t(need(body, `${name} step ${number} body`))}</p></div></li>`;
  }).join("\n");
  return `<section class="section module-walk" id="${t(slug)}" aria-labelledby="${t(slug)}-title">
<div class="container module-walk__grid">
<div class="module-walk__copy">
<h2 class="module-walk__name" id="${t(slug)}-title">${productMark(slug, { tile: false })}${t(name)}</h2>
<p class="module-walk__title">${t(need(module.headline, `${name} headline`))}</p>
<p>${t(need(module.body, `${name} description`))}</p>
<a class="link link--more" href="${t(hrefOf(module.link))}">${arrowLabel(module.link.text, icon("arrow-right"))}</a>
</div>
<ol class="module-walk__steps">${steps}</ol>
</div>
</section>`;
}
