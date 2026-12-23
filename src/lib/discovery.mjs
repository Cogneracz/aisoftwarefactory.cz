/** Public addresses and language fallbacks shared by HTML, structured data and crawler files. */
import { content } from "../content/index.mjs";
import { BUILT_IN_HARNESSES, SITE } from "../content/site.mjs";
import { DEFAULT_LOCALE, LOCALES, PAGE_KEYS, alternates, pathOf } from "../i18n/index.mjs";

/** Last substantial editorial revision, never the build or checkout time. */
const REVISED = {
  home: "2026-12-23",
  forge: "2026-12-23",
  modules: "2026-12-23",
  harness: "2026-12-23",
  video: "2026-12-23",
  operator: "2026-11-26",
};

export const canonical = (path) => `${SITE.origin}${path}`;

export function lastModified(key) {
  const date = REVISED[key];
  if (!PAGE_KEYS.includes(key) || !date) throw new Error(`Missing editorial date for ${key}`);
  return date;
}

export function languageVersions(key) {
  return [...alternates(key), { locale: "x-default", path: pathOf(key, DEFAULT_LOCALE) }];
}

export function publicMeta(key, locale) {
  const c = content(locale);
  if (key === "video") return { title: c.home.promo.heading, description: c.home.promo.description };
  const pages = { home: c.home, forge: c.forge, modules: c.modulesPage, harness: c.harness, operator: c.legal };
  if (!pages[key]?.meta) throw new Error(`Unknown public page: ${key}`);
  return pages[key].meta;
}

/** A short, optional Markdown reading list derived entirely from the public bilingual copy. */
export function readingList() {
  const sections = LOCALES.map((locale) => {
    const c = content(locale);
    const links = PAGE_KEYS.map((key) => {
      const { title, description } = publicMeta(key, locale);
      const entries = key === "modules" ? c.modules.map((m) => m.name) : key === "harness" ? BUILT_IN_HARNESSES : [];
      const names = entries.length ? ` (${entries.join(", ")})` : "";
      return `- [${title}](${canonical(pathOf(key, locale))})${names} ${description}`;
    });
    const { heading, lead, items } = c.harness.connections;
    return `## ${c.ui.language.name}\n\n${links.join("\n")}\n\n### ${heading}\n\n${lead} ${items[0].body}`;
  });
  return `# ${SITE.name}\n\n> ${content(DEFAULT_LOCALE).site.statement} ${content("en").site.statement}\n\n${sections.join("\n\n")}\n`;
}
