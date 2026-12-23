/** The site's script: progressive enhancement only. Every page reads and works without it. */
import { initFaq } from "./faq.js?v=2";
import { initChapters } from "./chapters.js";
import { initFilms } from "./film.js?v=3";
import { initLang } from "./lang.js?v=4";
import { initMeasurement } from "./measurement.js?v=3";
import { initNav } from "./nav.js?v=4";
import { initPageNav } from "./page-nav.js?v=2";
import { initOpening } from "./opening.js";
import { initReveal } from "./reveal.js";
import { initScene } from "./scene.js";
import { initScreenView } from "./screen-view.js";
import { initStack } from "./stack.js";
import { initStory } from "./story.js?v=5";
import { initTagline } from "./tagline.js";

// Tells the page's inline guard that the script arrived (see src/layout.mjs).
window.__siteReady = true;

initMeasurement();
initNav();
initReveal();
initTagline();
initOpening();
initFilms();
initChapters();
initFaq();
initScene();
initStory();
initPageNav();
initScreenView();
initStack();
initLang();
