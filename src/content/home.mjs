/**
 * Czech landing page and the one-minute film.
 */
import { CHAPTERS } from "./film-chapters.mjs";

export const HOME = {
  meta: {
    title: "AI továrna na software | Forge od Cognery",
    description: "Forge je AI továrna na software od Cognery. Propojuje zadání, prototypy, vývoj, testy a nasazení. Přes Cognera Harness zapojíte i vlastní AI harness.",
  },
  hero: {
    title: ["Od nápadu", "k fungující aplikaci."],
    lead: ["Forge řídí vývoj aplikací s AI agenty od zadání po nasazení. ", { text: "Cognera Harness", page: "harness" }, " propojuje prostředí, ve kterých už vaši agenti pracují. Forge můžete ", { text: "ovládat přes vlastního agenta", href: "/harness/#operator" }, "."],
  },
  promo: {
    chapters: CHAPTERS,
    heading: "Forge v jedné minutě",
    description: "Jak zabránit tomu, aby po druhém pokusu o export vznikla dvě PDF? Podívejte se, jak Forge dovede požadavek přes vývoj a test až k nasazení.",
    download: "Stáhnout film",
  },
  tagline: ["Agenti odvedou rutinu.", "Seniorní vývojáři hlídají architekturu.", "Kde je potřeba rozhodnout, továrna počká na člověka."],
  proof: {
    eyebrow: "V Cogneře",
    heading: "Továrna, ve které sami pracujeme.",
    body: "Forge vznikl v naší dílně a používáme ho na vlastní práci. Agenti píšou kód, o architektuře rozhodují seniorní vývojáři.",
    link: { label: "Reference Cognery", cognera: "references" },
  },
  faqHeading: "Časté otázky",
  closing: { heading: "Co chcete ve své aplikaci změnit?", lead: "Na příkladu z vašeho projektu ukážeme, jak Forge postupuje od zadání po ověření výsledku. Termín si domluvíte na cognera.cz." },
};
