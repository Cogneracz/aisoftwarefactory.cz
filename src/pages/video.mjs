/** A shareable film with a visible timeline and a text alternative in the selected language. */
import { promoPlayer, promoPosterPreload } from "../components/promo-player.mjs";
import { content } from "../content/index.mjs";
import { currentLocale, pathOf } from "../i18n/index.mjs";
import { page } from "../layout.mjs";
import { publicMeta } from "../lib/discovery.mjs";
import { t } from "../lib/html.mjs";
import { transcript } from "../lib/transcript.mjs";

export function videoPage() {
  const { home, harness } = content();
  const { promo } = home;
  const { chapters } = promo;
  const scenes = chapters.scenes.map(({ title, body }) => `<li><h3>${t(title)}</h3><p>${t(body)}</p></li>`).join("\n");
  return page({
    path: pathOf("video"),
    meta: publicMeta("video", currentLocale()),
    head: promoPosterPreload(),
    body: `<article class="container watch">
<h1>${t(promo.heading)}</h1>
<div class="watch__stage">${promoPlayer(promo, { watch: true })}</div>
<p class="watch__lead">${t(promo.description)}</p>
<details class="watch__transcript" id="prepis"><summary>${t(chapters.transcript)}</summary>
<p>${t(transcript(currentLocale()))}</p>
</details>
<section class="watch__notes" id="sceny" aria-labelledby="sceny-title">
<h2 id="sceny-title">${t(chapters.scenesLabel)}</h2>
<ol>${scenes}</ol>
<a class="link" href="${pathOf("harness")}#adapter">${t(harness.integrations.link)}</a>
</section>
</article>`,
  });
}
