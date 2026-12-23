/** Everything the site says in English, in the shape of the Czech content (../cs.mjs). */
import { SITE } from "../site.mjs";
import { FILMS_EN, OBJECTS_EN, SCREENS_EN } from "./media.mjs";
import { REFERENCES_EN } from "./references.mjs";
import { STORY_EN } from "./story.mjs";
import { ACTION_EN, ASSEMBLY_EN, COGNERA_EN, HOME_EN, IMPRINT_EN, LEGAL_EN, LINE_EN } from "./pages.mjs";
import { MODULES_EN, MODULES_PAGE_EN } from "./modules.mjs";
import { HARNESS_EN } from "./harness.mjs";
import { FORGE_EN } from "./forge.mjs";
import { navigation } from "../navigation.mjs";
import { FAQ_EN } from "./faq.mjs";
import { PROTOTYPE_EN } from "./prototype.mjs";

export const EN = {
  site: { name: SITE.name, statement: "Forge is the AI software factory from Cognera.", shareAlt: "Forge by Cognera. The AI software factory where you decide." },
  action: ACTION_EN,
  nav: navigation("en"),
  ui: {
    skip: "Skip to content",
    viewer: {
      title: "Product screenshot",
      open: "Enlarge screenshot",
      zoom: "Zoom in",
      fit: "Fit to window",
      close: "Close",
      error: "The screenshot could not load. Try opening it again.",
    },
    navLabel: "Main",
    menu: "Menu",
    footerLabel: "Footer",
    footerSite: "Site",
    footerModules: "Modules",
    footerCognera: "Cognera",
    onPage: "On this page",
    cogneraHome: "cognera.cz",
    references: "Case studies",
    privacy: "Privacy policy",
    operator: "Operator and privacy",
    consent: {
      title: "Cookies",
      message: "May we use Microsoft Clarity to see clicks, scrolling and session replays? It uses analytics cookies.",
      accept: "Allow analytics",
      decline: "Decline",
      details: "Privacy details",
      settings: "Analytics settings",
    },
    tagModule: "Module",
    taglineLabel: "Principle",
    language: { name: "English" },
  },
  cognera: COGNERA_EN,
  imprint: IMPRINT_EN,
  home: HOME_EN,
  prototype: PROTOTYPE_EN,
  line: LINE_EN,
  assembly: ASSEMBLY_EN,
  forge: FORGE_EN,
  harness: HARNESS_EN,
  modules: MODULES_EN,
  modulesPage: MODULES_PAGE_EN,
  story: STORY_EN,
  references: REFERENCES_EN,
  faq: FAQ_EN,
  legal: LEGAL_EN,
  screens: SCREENS_EN,
  films: FILMS_EN,
  objects: OBJECTS_EN,
};
