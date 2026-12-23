/** Global pages and local sections are separate navigation landmarks in the same header. */
import { attrs, need, t } from "../lib/html.mjs";
import { content } from "../content/index.mjs";
import { LOCALES, NOT_FOUND_PATH, currentLocale, pathOf, routeOf } from "../i18n/index.mjs";
import { productMark } from "./product-mark.mjs";
import { button } from "./rich.mjs";

/** The links to the same page in the other languages (to their home pages from a page without language versions). */
export function languageLinks(current) {
  const route = routeOf(current);
  const here = route?.locale ?? currentLocale();
  return LOCALES.filter((locale) => locale !== here).map((locale) => ({ locale, href: pathOf(route?.key ?? "home", locale), ...content(locale).ui.language }));
}

export function sectionLinks(sections, label) {
  if (!Array.isArray(sections) || !sections.length) throw new Error("A navigation list needs sections");
  const targets = new Set();
  const links = sections.map((item) => {
    const id = need(item?.id, "A navigation target");
    if (!/^[a-z][a-z0-9-]*$/.test(id) || targets.has(id)) throw new Error(`Invalid or repeated section: ${id}`);
    targets.add(id);
    return `<li><a href="#${id}">${t(need(item.label, "A navigation label"))}</a></li>`;
  });
  const title = t(need(label, "A section navigation title"));
  return `<nav class="page-nav" aria-label="${title}">
<span class="page-nav__label" aria-hidden="true">${title}</span>
<ul>${links.join("")}</ul>
</nav>`;
}

export function siteNav({ current }) {
  const route = routeOf(current);
  if (!route && current !== NOT_FOUND_PATH) throw new Error(`Unknown page path: ${JSON.stringify(current)}`);
  const c = content(route?.locale);
  const locale = route?.locale ?? currentLocale();
  const active = c.nav.find((link) => link.page === route?.key);
  const links = c.nav.map(({ page, label }) => {
    const href = pathOf(page, locale);
    return `<li><a${attrs({ class: "site-nav__link", href, "aria-current": href === current ? "page" : false })}>${t(label)}</a></li>`;
  });
  const languages = languageLinks(current).map((l) =>
    `<a${attrs({ class: "site-nav__link site-nav__lang", href: l.href, hreflang: l.locale, lang: l.locale })}>${t(l.name)}</a>`);
  return `<header class="site-header">
<div class="site-bar">
<a class="site-nav__brand" href="${pathOf("home", locale)}">${productMark("forge")}<span>${t(c.site.name)}</span></a>
${active ? `<span class="site-bar__current" aria-hidden="true">${t(active.label)}</span>` : ""}
<button class="site-nav__toggle" type="button" aria-expanded="false" aria-controls="site-menu" aria-label="${t(c.ui.menu)}"><span></span><span></span></button>
<div class="site-nav__menu" id="site-menu">
<nav class="site-nav" aria-label="${t(c.ui.navLabel)}"><ul class="site-nav__links">${links.join("")}</ul></nav>
<div class="site-nav__action">${languages.join("")}${button(c.action, { size: "sm" })}</div>
${active ? sectionLinks(active.sections, c.ui.onPage) : ""}
</div>
</div>
</header>`;
}
