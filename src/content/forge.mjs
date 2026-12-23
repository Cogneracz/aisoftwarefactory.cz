/** The core workflow, including the decisions that depend on the project's configuration. */
export const FORGE = {
  meta: {
    title: "Forge od zadání po otestovaný kód",
    description: "Forge propojí zadání z GitHubu s kódem a testy. Návrh můžete vyzkoušet na prototypu. U změny dohledáte i připomínky a výsledky kontrol.",
  },
  hero: {
    mark: "forge",
    eyebrow: "Forge",
    tag: "Jádro",
    title: ["Schválíte plán.", "Forge napíše kód."],
    lead: "Forge řídí práci AI agentů od požadavku na GitHubu po návrh změny kódu. Projdete si změny i výsledky testů a rozhodnete, co sloučit.",
  },
  steps: {
    eyebrow: "Vývoj ve Forge",
    heading: "Od zadání po sloučení.",
    lead: "V interaktivním režimu tým schvaluje plán i kód. Pro rutinní práci může vybrané kroky povolit předem.",
    items: [
      { title: "Zadání.", body: "Začnete úkolem na GitHubu. Pokud má zákazník přístup jen k repozitáři pro požadavky, Intake přenese přijaté zadání do interního úkolu a zákazník dál sleduje ten původní.", screen: "forge-step-a" },
      { title: "Plán ke schválení.", body: "Anvil může porovnat požadavek s kódem a doptat se na nejasnosti. Ve specifikaci změny CogneraSpec Forge propojí požadavky s úkoly, testy a ručními kontrolami.", screen: "forge-plan" },
      { title: "Kód a testy.", body: "Agenti dostanou původní zadání, odpovědi týmu i schválený prototyp, pokud vznikl. V oddělené pracovní kopii upraví kód a připraví testy.", screen: "forge-step-c" },
      { title: "Kontrola kódu.", body: "Forge porovná změny se zadáním. Po opravě umí zopakovat neúspěšné a dotčené testy. U každého požadavku lze dohledat, jak ho tým ověřil nebo co ještě chybí.", screen: "forge-review" },
      { title: "Ověření v prohlížeči.", body: "Se zapnutým modulem Temper projdete výsledky scénářů ve skutečném prohlížeči. U kontrolních kroků vidíte snímky a vedle výsledku i případné ruční kontroly.", screen: "forge-step-e" },
      { title: "Sloučení.", body: "U návrhu změny na GitHubu vidíte rozdíl v kódu, připomínky i výsledky kontrol. Po sloučení může navázat ověření konkrétní verze v Temperu a plán nasazení v Rivetu.", screen: "forge-merge" },
    ],
  },
  prototype: {
    eyebrow: "Před vývojem",
    heading: "Nejdřív si změnu vyzkoušíte.",
    lead: ["Na ", { text: "ukázce exportu faktur", href: "/#prototyp" }, " stačí přepnout filtr. Hned je vidět, proč je dobré domluvit se předem, co má v souboru být."],
    items: [
      { title: "Prototyp pro zákazníka", body: "Forge připraví klikací návrh s ukázkovými daty. Zákazník si ho může otevřít u sebe, projít připravené scénáře a uložit připomínky do souboru." },
      { title: "Připomínky ke správné verzi", body: "Tým načte soubor zpět do Forge. Pokud už někdo návrh změnil, Forge staré připomínky odmítne. O další úpravě rozhodne tým." },
      { title: "Jeden návrh pro více úkolů", body: "Schválenou verzi můžete svázat s několika úkoly. Při vývoji i kontrole rozhraní pak agenti vycházejí ze stejného návrhu." },
    ],
  },
  work: {
    eyebrow: "Řízení vývoje",
    heading: "Když na sebe změny navazují.",
    lead: [
      { text: "Cognera Harness", page: "harness" },
      " vybírá agenta pro každý krok vývoje. Vy můžete ", { text: "ovládat Forge z libovolného harnessu", href: "/harness/#operator" }, " s přístupem k příkazové řádce Forge nebo k soukromému API Supervisoru. Zeptejte se svého agenta, které testy proběhly a co čeká na vaše rozhodnutí.",
    ],
    items: [
      { title: "Více úkolů", body: "Nezávislé úkoly spojíte do souběžné dávky. Když musí nejdřív vzniknout nové rozhraní a až pak jeho obsluha, určíte pořadí v řetězci." },
      { title: "Více repozitářů", body: "U aplikace složené z více služeb vidíte vazby mezi repozitáři. Každá zapojená služba může mít vlastní větev, testy a návrh změn." },
      { title: "Dohled nad prací", body: "Forge uchovává historii běhu. Ve webovém rozhraní, z příkazové řádky nebo přes Telegram můžete odpovědět na otázku, pozastavit úlohu a později ji uvolnit." },
      { title: "Kontrola celé změny", body: "U navazujících úkolů dohledáte, kterou verzi tým otestoval. U podporovaných testů v Go a přes Maven Forge ověří i to, že pro danou verzi doběhla celá požadovaná sada." },
      { title: "Oprava jinou cestou", body: "Pokud chybu mezitím opravil kolega v jiné větvi, můžete k zastavené úloze připojit odkaz na řešení. Historie původního pokusu zůstane zachovaná." },
      { title: "Zkušenosti z oprav", body: "Opakovanou chybu proměníte v doporučení pro daný projekt. Určíte, kdy platí a jak výsledek zkontrolovat. Po schválení ho Forge může připomenout u dalších úkolů." },
    ],
  },
  closing: { heading: "Projdeme váš požadavek společně?", lead: "Na ukázce můžeme projít jeden konkrétní požadavek a domluvit se, podle čeho poznáte hotovou práci." },
};
