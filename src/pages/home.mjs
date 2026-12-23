/**
 * The landing page: the factory's film, the line's story (five steps, five decisions: one pinned
 * stage, each step under the decision a person makes there, with the real screens that show it), proof (the systems
 * built in the factory), questions, closing action. The modules are the story's chapters here; their own page opens with
 * links to the six optional modules.
 */
import { ctaBand } from "../components/cta-band.mjs";
import { faq } from "../components/faq.mjs";
import { promoPosterPreload } from "../components/promo-player.mjs";
import { prototypeExample } from "../components/prototype.mjs";
import { hero } from "../components/hero.mjs";
import { harnessMap } from "../components/harness-map.mjs";
import { lineStory } from "../components/module-story.mjs";
import { sectionHead } from "../components/rich.mjs";
import { content } from "../content/index.mjs";
import { pathOf } from "../i18n/index.mjs";
import { page } from "../layout.mjs";
import { referenceShowcase } from "../components/reference-showcase.mjs";

/** The line's story under its heading: the five steps in order, each chapter under the decision a person makes there. */
export function lineSection({ id = "linka", line }) {
  return `<section class="line" id="${id}" aria-labelledby="${id}-title">
<div class="container line__head">
${sectionHead({ heading: line.heading, lead: line.intro, id: `${id}-title` })}
</div>
${lineStory(line)}
</section>`;
}

export function homePage() {
  const c = content();
  return page({
    path: pathOf("home"),
    meta: c.home.meta,
    head: promoPosterPreload(),
    body: [
      hero({ ...c.home.hero, layout: "split", action: c.action, promo: c.home.promo }),
      harnessMap(c.harness.integrations, { compact: true }),
      prototypeExample(c.prototype),
      lineSection({ line: c.line }),
      referenceShowcase({ id: "cognera", ...c.home.proof, references: c.references }),
      faq({ id: "otazky", heading: c.home.faqHeading, items: c.faq }),
      ctaBand(c.home.closing),
    ].join("\n"),
  });
}
