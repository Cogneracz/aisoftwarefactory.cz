/** Only optional Forge modules belong in this directory. Harness is part of the core. */
export const MODULE_ORDER = ["intake", "bellows", "anvil", "temper", "rivet", "marketing"];
export const MODULE_TAG = "Modul";

export const MODULES = [
  {
    slug: "intake",
    name: "Intake",
    role: "Požadavky",
    line: "Propojí požadavek zákazníka s interními úkoly na GitHubu.",
    headline: "Zákazník sleduje jeden požadavek.",
    body: "Hlášení chyby nebo návrh změny může přijít z odděleného repozitáře bez zdrojového kódu. Zákazník v něm dostane otázky i zprávy o postupu. Přístup do Forge nepotřebuje.",
    steps: [
      { title: "Přijetí", body: "Po odpovědi zákazníka můžete hned načíst změny z GitHubu. Jakmile tým požadavek přijme, Intake založí interní úkol. Anvil může navrhnout, jak ho rozdělit." },
      { title: "Vývoj", body: "Forge řeší nezávislé části souběžně a navazující části postupně. Výsledek se kontroluje i jako celek." },
      { title: "Převzetí", body: "U propojeného prostředí naváže ověření v Temperu a nasazení přes Rivet. Povinné ruční kontroly čekají na záznam od člověka." },
    ],
    link: { page: "forge", text: "Jak Forge zpracuje zadání" },
  },
  {
    slug: "bellows",
    name: "Bellows",
    role: "Průzkum",
    line: "Dohledá zdroje, o které se můžete při rozhodování opřít.",
    headline: "Od tvrzení přímo ke zdroji.",
  },
  {
    slug: "anvil",
    name: "Anvil",
    role: "Specifikace",
    line: "Porovná zadání s kódem a navrhne, jak ověřit výsledek.",
    headline: "Vyjasní rozpory ještě před vývojem.",
  },
  {
    slug: "temper",
    name: "Temper",
    role: "Ověření",
    line: "Projde scénáře v prohlížeči a ukáže, co zbývá ověřit ručně.",
    headline: "Uvidíte, kde test prošel a kde selhal.",
  },
  {
    slug: "rivet",
    name: "Rivet",
    role: "Nasazení",
    line: "Spojí plán nasazení s ověřenou verzí a zkontroluje její běh.",
    headline: "Která verze skutečně běží?",
  },
  {
    slug: "marketing",
    name: "Marketing",
    role: "Kampaně",
    line: "Propojí průzkum trhu, schvalování příspěvků a výsledky kampaně.",
    headline: "Co přinesla nová funkce zákazníkům?",
    body: "Když funkci představujete veřejně, připravíte kampaň ze schválených podkladů. Veřejné příspěvky můžete porovnat podle tématu nebo značky a stanovit si měřitelný cíl.",
    steps: [
      { title: "Plán", body: "Vyberete publikum a cíl. V kalkulátoru odhadnete, kolik bude stát příprava obrázků a videí." },
      { title: "Publikace", body: "Pro připojený účet na LinkedIn schválíte přesné znění, obrázek a termín. Úprava příspěvku vyžaduje nové schválení." },
      { title: "Měření", body: "Po připojení Search Console a GA4 vidíte, jak lidé web hledají a jaké akce po příchodu z kampaně provedli." },
    ],
    link: { page: "harness", text: "Jak pracují agenti v modulech" },
  },
];

export const MODULES_PAGE = {
  meta: {
    title: "Moduly Forge pro vývoj a provoz softwaru",
    description: "Šest volitelných modulů Forge propojuje požadavky z GitHubu, průzkum, zadání, testy v prohlížeči, nasazení a produktové kampaně.",
  },
  hero: {
    eyebrow: "Moduly Forge",
    title: ["Jedno jádro.", "Šest volitelných modulů."],
    lead: ["Ve ", { text: "Forge", page: "forge" }, " zapnete jen moduly, které váš projekt potřebuje. ", { text: "Cognera Harness", page: "harness" }, " je součástí jádra. Propojuje prostředí, ve kterých pracují vaši AI agenti."],
  },
  projects: {
    eyebrow: "Sdílení projektů",
    heading: "Co se mezi moduly sdílí?",
    lead: "U každého projektu si vyberete, které moduly ho mají znát. Můžete propojit i rozpracovaný projekt a zachovat jeho dosavadní historii.",
    items: [
      { title: "Nejdřív porovnáte záznamy", body: "Forge ukáže, kde už projekt existuje a v čem se jednotlivé záznamy liší. Pokud najde víc možných shod, zvolíte tu správnou." },
      { title: "Propojíte jen vybrané projekty", body: "Anvil, Bellows, Temper a Rivet si ponechají vlastní nastavení a historii. Samostatný projekt, třeba test webu v Temperu, může zůstat jen v daném modulu." },
      { title: "Znovu použijete stejný repozitář", body: "Bellows a Rivet mohou pracovat přímo s kopií repozitáře registrovanou ve Forge. Propojením s Rivetem ještě žádné nasazení nespouštíte." },
    ],
  },
  indexLabel: "Moduly na této stránce",
  moreLabel: (name, slug) => slug === "harness" ? "Více o Harnessu na cognera.cz" : `Více o modulu ${name} na cognera.cz`,
  closing: { heading: "Kde chcete začít?", lead: "Na ukázku si můžete přinést konkrétní požadavek nebo scénář, který dnes testujete ručně." },
};
