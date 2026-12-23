import { content } from "../content/index.mjs";
import { CLARITY_PROJECT_ID, SITE } from "../content/site.mjs";
import { privacyPath } from "../i18n/index.mjs";
import { t } from "../lib/html.mjs";

export function consentPanel(projectId = CLARITY_PROJECT_ID) {
  if (!projectId) return "";
  if (!/^[a-z0-9]+$/.test(projectId)) throw new Error("Invalid Clarity project ID");
  const { consent } = content().ui;
  return `<div class="consent-slot">
<div class="consent-panel" id="measurement-choice" role="complementary" aria-labelledby="measurement-title" data-project="${projectId}" data-origin="${SITE.origin}" data-nosnippet hidden>
<details>
<summary id="measurement-title">${t(consent.title)}</summary>
<p>${t(consent.message)} <a href="${privacyPath()}" class="link">${t(consent.details)}</a></p>
</details>
<div class="consent-panel__actions">
<button type="button" data-choice="denied">${t(consent.decline)}</button>
<button type="button" data-choice="granted">${t(consent.accept)}</button>
</div>
</div>
</div>`;
}
