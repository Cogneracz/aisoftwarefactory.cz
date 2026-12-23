/** A standalone explanation of the routing layer, separate from the optional modules. */
import { ctaBand } from "../components/cta-band.mjs";
import { featureList } from "../components/feature-list.mjs";
import { hero } from "../components/hero.mjs";
import { stepSequence } from "../components/step-sequence.mjs";
import { content } from "../content/index.mjs";
import { pathOf } from "../i18n/index.mjs";
import { page } from "../layout.mjs";

export function harnessPage() {
  const { action, harness } = content();
  return page({
    path: pathOf("harness"),
    meta: harness.meta,
    body: [
      hero({ ...harness.hero, layout: "split", action, integrations: harness.integrations }),
      featureList({ id: "adapter", ...harness.adapter, split: true }),
      // Keep old bookmarks pointing to the general operator section.
      `<div id="t3-code">${featureList({ id: "operator", ...harness.connections, split: true })}</div>`,
      stepSequence({ id: "routing", ...harness.selection, steps: harness.selection.items }),
      featureList({ id: "controls", ...harness.controls, surface: true }),
      ctaBand(harness.closing),
    ].join("\n"),
  });
}
