/**
 * The factory's line: five steps from an idea to a deployment, the decision a person makes in each, and the base
 * under all of them. It is the content of the line scene, where the camera travels from step to step: `label`
 * describes the scene, `stills` each stop's picture.
 */
export const LINE_ORDER = ["bellows", "anvil", "forge", "temper", "rivet"];

/**
 * The line's story on the home page (components/module-story.mjs): which two of each part's published steps a chapter
 * shows, by their position in ./story.mjs. The final chapter shows the agent recommendation and the result check.
 */
export const LINE_STORY_STEPS = {
  bellows: [1, 2],
  anvil: [0, 1],
  forge: [0, 1],
  temper: [1, 2],
  rivet: [1, 2],
  harness: [1, 2],
};

export const LINE = {
  eyebrow: "Linka",
  heading: "Kde rozhodujete vy?",
  intro: ["Projděte si pět kroků od průzkumu po nasazení. Tým v tomto příkladu používá jádro Forge a čtyři ze ", { text: "šesti volitelných modulů", page: "modules" }, ". Pro všechny kroky vybírá agenty ", { text: "Cognera Harness", page: "harness" }, "."],
  lead: "Takhle může vypadat cesta od nápadu přes vývoj a testy v prohlížeči až po nasazení.",
  label:
    "Kamera projíždí linkou Forge. U každého předmětu se za ním zvedne skutečná obrazovka: Bellows, Anvil, Forge, Temper a Rivet. Na konci stojí všech pět na společném základu Cognera Harness.",
  steps: [
    { slug: "bellows", name: "Bellows", role: "Průzkum", does: "Najde, co stojí za to postavit.", decides: "Vyberete nápad podle ověřených zdrojů." },
    { slug: "anvil", name: "Anvil", role: "Zadání", does: "Ujasní zadání dřív, než vznikne kód.", decides: "Schválíte změny zadání." },
    { slug: "forge", name: "Forge", role: "Vývoj", does: "Ze zadání udělá hotový, prověřený kód.", decides: "Rozhodnete, které změny se sloučí." },
    { slug: "temper", name: "Temper", role: "Ověření", does: "Ověří scénář v prohlížeči.", decides: "Změny vzhledu schválíte podle snímků." },
    { slug: "rivet", name: "Rivet", role: "Nasazení", does: "Nasadí jen ověřenou a schválenou verzi.", decides: "Zkontrolujete verzi i cílové prostředí." },
  ],
  base: { slug: "harness", name: "Cognera Harness", role: "Základ", headline: "Společný základ pro Forge i moduly.", does: "Agenta vybere Harness nebo ho určíte sami." },
  /** What each stop's still shows: the five steps in order, then the whole line. */
  stills: [
    "Měchy Bellows a za nimi obrazovka Důkazy z internetu se třemi ověřenými zdroji.",
    "Kovadlina Anvil a za ní obrazovka se dvěma zodpovězenými otázkami k exportu faktur.",
    "Dlaždice Forge na ocelové liště a za nimi plán s odškrtanými úkoly.",
    "Dlaždice Temper a za nimi scénář měsíčního exportu, který v prohlížeči prošel.",
    "Nýt Rivet na deskách a za ním obrazovka nasazení se stavem Ověřeno.",
    "Všech pět předmětů v řadě na společné skleněné desce Cognera Harness.",
  ],
};
