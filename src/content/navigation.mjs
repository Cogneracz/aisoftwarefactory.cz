/** Global destinations in reading order. Section links always stay on their parent page. */
import { LEGAL_FRAGMENTS, PAGE_KEYS, assertLocale } from "../i18n/index.mjs";

const pages = {
  home: ["Přehled", "Overview"],
  forge: ["Forge", "Forge"],
  modules: ["Moduly", "Modules"],
  harness: ["Harness", "Harness"],
  video: ["Video", "Video"],
  operator: ["O webu", "Site info"],
};

const sections = {
  home: [
    ["prototyp", "Ukázka faktur", "Invoice demo"],
    ["linka", "Jak probíhá vývoj", "Development steps"],
    ["cognera", "Reference", "Case studies"],
    ["otazky", "Časté otázky", "FAQ"],
  ],
  forge: [
    ["prototyp", "Prototyp", "Prototype"],
    ["postup", "Od zadání po kód", "From brief to code"],
    ["prace", "Řízení vývoje", "Managing work"],
    ["cognera", "Reference", "Case studies"],
  ],
  modules: [
    ["skladani", "Přehled modulů", "All modules"],
    ["intake", "Intake", "Intake"],
    ["bellows", "Bellows", "Bellows"],
    ["anvil", "Anvil", "Anvil"],
    ["temper", "Temper", "Temper"],
    ["rivet", "Rivet", "Rivet"],
    ["harness", "Výběr agenta", "Agent selection"],
    ["marketing", "Marketing", "Marketing"],
    ["projekty", "Projekty", "Projects"],
  ],
  harness: [
    ["adapter", "Připojení harnessu", "Connecting a harness"],
    ["operator", "Ovládání Forge", "Controlling Forge"],
    ["routing", "Výběr agenta", "Agent selection"],
    ["controls", "Nastavení", "Settings"],
  ],
  video: [
    ["film", "Film", "Film"],
    ["kapitoly", "Kapitoly", "Chapters"],
    ["prepis", "Přepis", "Transcript"],
    ["sceny", "Popis scén", "Scene guide"],
  ],
  operator: [
    [LEGAL_FRAGMENTS.operator, "Provozovatel", "Site operator"],
    [LEGAL_FRAGMENTS.privacy, "Soukromí", "Privacy"],
  ],
};

export function navigation(locale) {
  const language = assertLocale(locale) === "cs" ? 0 : 1;
  return PAGE_KEYS.map((page) => ({
    page,
    label: pages[page][language],
    sections: sections[page].map(([fragment, ...labels]) => ({
      id: typeof fragment === "string" ? fragment : fragment[locale],
      label: labels[language],
    })),
  }));
}
