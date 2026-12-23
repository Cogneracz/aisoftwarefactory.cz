/** The same set of built-in adapters in the overview and in the wiring diagram. */
import { BUILT_IN_HARNESSES } from "../content/site.mjs";
import { pathOf } from "../i18n/index.mjs";
import { attrs, need, t } from "../lib/html.mjs";
import { icon } from "./icons.mjs";
import { productMark } from "./product-mark.mjs";

// These routes are an example for one project. They are not Forge defaults.
const EXAMPLE = { build: "Claude Code", review: "Codex" };

function stepChoice(copy) {
  const choices = Object.entries(EXAMPLE).map(([step, name]) => {
    if (!BUILT_IN_HARNESSES.includes(name)) throw new Error(`The example needs an available harness for ${step}`);
    const input = attrs({ type: "radio", name: "harness-step", value: step, "aria-describedby": `example-${step}`, checked: step === "build" });
    return `<label><input${input}>${t(need(copy[step], `The ${step} example label`))}</label>`;
  });
  return `<fieldset class="harness-choice"><legend>${t(need(copy.example, "The selection example label"))}</legend>${choices.join("")}</fieldset>`;
}

export function harnessMap(copy, { compact = false } = {}) {
  const builtIns = BUILT_IN_HARNESSES.map((name) => {
    const step = !compact && Object.keys(EXAMPLE).find((key) => EXAMPLE[key] === name);
    return `<li${attrs({ id: step && `example-${step}` })}>${t(name)}</li>`;
  }).join("");
  const label = need(copy?.label, "The built-in harnesses label");
  const link = need(copy.link, "The adapter link label");
  const caption = compact ? label : "Cognera Harness";
  const destination = compact ? `${pathOf("harness")}#adapter` : "#adapter";
  const custom = compact ? link : need(copy.custom, "The custom harness label");
  return `<figure class="${compact ? "container harness-strip" : "harness-map"}">
<figcaption>${productMark("harness", { tile: false })}${t(caption)}${compact ? "" : stepChoice(copy)}</figcaption>
<div class="harness-adapters">
<ul aria-label="${t(label)}">${builtIns}</ul>
<a href="${destination}">${icon("plus")}<span>${t(custom)}</span></a>
</div>
</figure>`;
}
