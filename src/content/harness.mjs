/** The routing decision and the ways a team can inspect or override it. */
export const HARNESS = {
  meta: {
    title: "Cognera Harness propojuje AI harnessy",
    description: "Cognera Harness vybírá agenty pro vývoj. Forge můžete ovládat z libovolného harnessu s přístupem k příkazové řádce Forge nebo soukromému API Supervisoru.",
  },
  hero: {
    mark: "harness",
    eyebrow: "Cognera Harness",
    title: ["Propojte harnessy,", "které už používáte."],
    lead: ["Harness je prostředí, ve kterém pracuje AI agent. Cognera Harness je modulární řídicí vrstva ve ", { text: "Forge", page: "forge" }, ". Pro každý krok vybírá z připojených harnessů. Vlastní přidáte přes adaptér."],
  },
  integrations: {
    label: "Podporované harnessy",
    example: "Příklad výběru",
    build: "Vývoj",
    review: "Kontrola kódu",
    custom: "Vlastní harness",
    link: "Jak připojit další harness",
  },
  adapter: {
    eyebrow: "Modulární architektura",
    heading: "Jak zapojíte další harness do vývoje?",
    lead: ["Přes adaptér může Forge spustit agenta v libovolném dalším harnessu, i ve vašem firemním. Pokud chcete přes svého agenta jen ", { text: "ovládat Forge", href: "#operator" }, ", stačí mu přístup k příkazové řádce nebo soukromému API."],
    items: [
      { title: "Adaptér pro váš harness", body: "Adaptér určuje, jak Forge ověří dostupnost harnessu a spustí v něm agenta. Může také oznámit, které modely a operace podporuje." },
      { title: "Zapojení do Forge", body: "Správce zaregistruje adaptér jako důvěryhodný plugin. Po novém spuštění Forge ho tým může vybrat pro práci na kódu." },
      { title: "Pravidla pro každý krok", body: "Dostupné operace se liší podle napojení. Například kontrolu, která smí kód pouze číst, Forge svěří jen vestavěnému harnessu s podporou tohoto režimu." },
    ],
  },
  selection: {
    heading: "Jak Harness vybírá agenta?",
    lead: ["V automatickém režimu se rozhoduje před spuštěním konkrétního kroku. Náhled v nastavení ukazuje, jak by pravidla fungovala na vzorové úloze. ", { text: "Přehrát ukázku automatické a ruční volby od 0:08", href: "/video/?t=8" }],
    items: [
      { title: "Co úloha vyžaduje", body: "Harness posoudí druh práce, složitost, riziko a množství podkladů. U klikacího prototypu dá přednost modelu, který umí pracovat s vizuálním návrhem.", screen: "harness-step-a" },
      { title: "Kdo ji provede", body: "Pro každý krok Cognera Harness porovná dostupné možnosti podle pravidel projektu. Vybere vhodný harness, model i hloubku uvažování. V záznamu najdete důvod výběru.", screen: "harness-step-b" },
      { title: "Když kontrola neprojde", body: "Tady první pokus neprošel ověřením. Pro další pokus proto Harness požaduje vyšší kvalitu. Pokud žádný dostupný model nesplní pravidla, práci pozastaví a uvede důvod.", screen: "harness-step-c" },
    ],
  },
  controls: {
    heading: "Co nastavíte a co pak uvidíte.",
    lead: ["Cognera Harness vybírá agenty i pro ", { text: "volitelné moduly", page: "modules" }, ". Každý modul určuje, které agenty a operace podporuje."],
    items: [
      { title: "Vlastní výběr", body: "Pro konkrétní krok můžete určit agenta, model i hloubku uvažování. Forge ověří, zda zvolenou kombinaci podporuje příslušný účet." },
      { title: "Verze pravidel", body: "V nastavení vidíte, jak se jednotlivé verze pravidel liší a které modely by vybíraly. Můžete se vrátit i ke starší verzi." },
      { title: "Nové modely", body: "Pokud připojený harness hlásí nové modely pro váš účet, můžete je ve Forge vybrat ručně. Do automatického výběru se dostanou až s úpravou pravidel." },
      { title: "Účty a limity", body: "Před novým spuštěním může Harness podle dostupné kapacity vybrat jiný povolený účet. Rozpracovaná relace zůstává u svého účtu." },
      { title: "Pomocní agenti", body: "U podporovaných agentů můžete povolit rozdělení části práce mezi další agenty. V záznamu spuštění vidíte, zda tuto možnost dostali." },
      { title: "Spotřeba a náklady", body: "U jednotlivých spuštění vidíte použitý model a dostupné údaje o spotřebě. Pokud část údajů chybí, Forge označí neúplný součet nebo dolní hranici nákladů." },
    ],
  },
  connections: {
    eyebrow: "Váš AI agent",
    heading: "Ovládejte Forge z libovolného harnessu.",
    lead: "Zeptejte se na výsledky testů nebo schvalte další krok přímo tam, kde pracujete. S přístupem k Forge vám poslouží třeba Codex, Claude Code, T3 Code, ChatGPT Dots, Grok Bot nebo Muse.",
    items: [
      { title: "Dvě možnosti připojení", body: "Váš agent potřebuje oprávnění používat příkazovou řádku Forge přímo na počítači, kde Forge běží, nebo volat soukromé API Supervisoru ve vaší síti. Vlastní plugin k tomu nepotřebujete." },
      { title: "Jak probíhá schválení?", body: "Zeptáte se třeba, jestli poslední verze splnila zadání. Agent podle pokynů forge-operator dohledá výsledky kontrol. Vy rozhodnete, jak pokračovat. Agent vaše rozhodnutí předá do Forge, kde najdete i historii práce." },
      { title: "Kdo píše kód?", body: "Pokyny můžete zadat v jednom prostředí a vývoj svěřit agentovi v jiném. Pro každý krok ho vybírá Cognera Harness. Pokud má Forge spouštět nový vývojový harness, připojíte ho přes adaptér." },
      { title: "Účty si vyberete sami", body: "V Cogneře ovládáme Forge třeba z T3 Code. Pokud s ním také pracujete, můžete po kontrole převzít podporované profily z místní instalace. Některé účty vyžadují samostatné přihlášení." },
      { title: "Když se Forge zpomalí", body: "Supervisor ukáže, kdy a jak dlouho trvalo pomalé čtení z databáze. Pokud záznam obsahuje identifikátor požadavku, správce může dohledat, co Forge zrovna zpracovával." },
      { title: "Další možnosti ovládání", body: "K dispozici máte i web, příkazovou řádku a Telegram. Přes Supervisor se připojuje také Smithy, který koordinuje práci napříč produkty Cognery. Pro další systémy nabízí Forge API a webhooky." },
    ],
  },
  closing: { heading: "Které kroky chcete řídit sami?", lead: "Na ukázce projdeme výběr agenta i záznam skutečného spuštění." },
};
