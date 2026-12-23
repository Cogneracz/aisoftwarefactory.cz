/** The modules page pairs each product logo with its own chapter and real screens. */
import { ctaBand } from "../components/cta-band.mjs";
import { featureList } from "../components/feature-list.mjs";
import { hero } from "../components/hero.mjs";
import { moduleGrid } from "../components/module-card.mjs";
import { moduleStory } from "../components/module-story.mjs";
import { moduleWalkthrough } from "../components/module-walkthrough.mjs";
import { t } from "../lib/html.mjs";
import { content } from "../content/index.mjs";
import { pathOf } from "../i18n/index.mjs";
import { page } from "../layout.mjs";

export function modulesPage() {
  const c = content();
  return page({
    path: pathOf("modules"),
    meta: c.modulesPage.meta,
    body: [
      hero({ ...c.modulesPage.hero, layout: "plain", action: c.action }),
      `<section class="container module-index" id="skladani" aria-label="${t(c.modulesPage.indexLabel)}">${moduleGrid(c.modules, { onPage: true })}</section>`,
      moduleWalkthrough(c.modules.find((m) => m.slug === "intake")),
      moduleStory(c.modules, { moreLabel: c.modulesPage.moreLabel }),
      moduleWalkthrough(c.modules.find((m) => m.slug === "marketing")),
      featureList({ id: "projekty", ...c.modulesPage.projects, surface: true }),
      ctaBand(c.modulesPage.closing),
    ].join("\n"),
  });
}
