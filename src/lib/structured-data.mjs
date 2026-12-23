/** One graph per page. Both translations refer to the same company, site, software and film. */
import { faqJsonLd } from "../components/faq.mjs";
import { content } from "../content/index.mjs";
import { CHAPTER_STARTS } from "../content/film-chapters.mjs";
import { FILM_SECONDS, FIRST_PUBLISHED, PROMO } from "../content/promo.mjs";
import { BUILT_IN_HARNESSES, COGNERA, COMPANY, SITE } from "../content/site.mjs";
import { DEFAULT_LOCALE, LOCALES, pathOf, routeOf } from "../i18n/index.mjs";
import { canonical, lastModified, publicMeta } from "./discovery.mjs";
import { transcript } from "./transcript.mjs";

const ref = (id) => ({ "@id": id });
const company = ref(`${COGNERA.home}#organization`);
const website = ref(canonical("/#website"));
const movie = ref(canonical(PROMO.video));
const forge = ref(canonical(`${pathOf("forge", DEFAULT_LOCALE)}#software`));

function organization() {
  const { address } = COMPANY;
  return {
    ...company, "@type": "Organization", name: COMPANY.legalName, alternateName: "Cognera", url: COGNERA.home,
    address: { "@type": "PostalAddress", streetAddress: address.street, postalCode: address.postalCode, addressLocality: address.city, addressCountry: "CZ" },
  };
}

function film(c, locale, watch) {
  const url = canonical(pathOf("video", locale));
  return {
    ...movie, "@type": "VideoObject",
    url,
    name: c.home.promo.heading,
    description: c.home.promo.description,
    thumbnailUrl: canonical(PROMO.poster),
    contentUrl: canonical(PROMO.video),
    encodingFormat: "video/mp4",
    uploadDate: FIRST_PUBLISHED,
    dateModified: lastModified("video"),
    duration: "PT1M",
    inLanguage: "en",
    caption: LOCALES.map((locale) => ({
      "@type": "MediaObject", inLanguage: locale, encodingFormat: "text/vtt", contentUrl: canonical(PROMO[locale]),
    })),
    publisher: company,
    about: forge,
    ...(watch && {
      transcript: transcript(locale),
      hasPart: c.home.promo.chapters.scenes.map(({ title, body }, i) => ({
        "@type": "Clip", name: title, description: body,
        startOffset: CHAPTER_STARTS[i], endOffset: CHAPTER_STARTS[i + 1] ?? FILM_SECONDS,
        url: `${url}?t=${CHAPTER_STARTS[i]}`,
      })),
    }),
  };
}

function breadcrumbs(key, c, url, locale) {
  const label = key === "operator" ? c.ui.operator : key === "video" ? c.home.promo.heading : c.nav.find((item) => item.page === key)?.label;
  if (!label) throw new Error(`Missing breadcrumb label for ${key}`);
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE.name, item: canonical(pathOf("home", locale)) },
      { "@type": "ListItem", position: 2, name: label, item: url },
    ],
  };
}

/** Every list entry names an actual onscreen module and a permanent chapter link. */
function directory(c, url) {
  return {
    "@type": "ItemList",
    name: c.modulesPage.indexLabel,
    itemListElement: c.modules.map((m, i) => ({
      "@type": "ListItem", position: i + 1, name: m.name, description: m.line, url: `${url}#${m.slug}`,
    })),
  };
}

export function pageGraph(path, meta) {
  const route = routeOf(path);
  if (!route) throw new Error(`Unknown page path: ${JSON.stringify(path)}`);
  const { key, locale } = route;
  const c = content(locale);
  const url = canonical(path);
  const { title, description } = meta ?? publicMeta(key, locale);
  const page = {
    ...ref(`${url}#webpage`),
    "@type": key === "modules" ? "CollectionPage" : key === "operator" ? "AboutPage" : "WebPage",
    url, name: title, description, inLanguage: locale, dateModified: lastModified(key),
    isPartOf: website, publisher: company, about: key === "operator" ? company : forge,
  };
  const graph = [page, organization(), { ...website, "@type": "WebSite", url: canonical("/"), name: SITE.name, inLanguage: LOCALES, publisher: company }];
  if (key !== "home") page.breadcrumb = breadcrumbs(key, c, url, locale);
  if (key === "home" || key === "harness") {
    page.mentions = BUILT_IN_HARNESSES.map((name) => ({ "@type": "Thing", name }));
  }
  if (key !== "operator") {
    graph.push({
      ...forge, "@type": "SoftwareApplication", name: "Forge", applicationCategory: "DeveloperApplication",
      url: canonical(pathOf("forge", locale)), sameAs: c.cognera.product("forge"), publisher: company,
      description: c.forge.meta.description,
    });
  }
  if (key === "home" || key === "forge" || key === "video") {
    page.video = movie;
    if (key === "video") page.mainEntity = movie;
    graph.push(film(c, locale, key === "video"));
  }
  if (key === "home") {
    const { mainEntity } = faqJsonLd(c.faq);
    page.hasPart = { "@type": "FAQPage", ...ref(`${url}#otazky`), name: c.home.faqHeading, inLanguage: locale, mainEntity };
  }
  if (key === "forge") page.mainEntity = forge;
  if (key === "modules") page.mainEntity = directory(c, url);
  if (key === "harness") {
    page.mainEntity = {
      "@type": "SoftwareApplication", ...ref(canonical(`${pathOf("harness", DEFAULT_LOCALE)}#software`)),
      name: c.line.base.name, url, description, sameAs: c.cognera.product("harness"), isPartOf: forge, publisher: company,
    };
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
