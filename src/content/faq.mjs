/** Buyer questions shared by the visible disclosures and their structured data. */
export const FAQ = [
  {
    mark: "factory",
    q: "Co je AI továrna na software?",
    a: "Forge je AI továrna na software od Cognery. Řídí práci AI agentů od požadavku na GitHubu po změnu kódu. Tým na jednom místě vidí zadání, rozhodnutí, výsledky testů i to, co ještě musí ověřit.",
  },
  {
    mark: "rivet",
    q: "Kdo rozhoduje o sloučení a nasazení?",
    a: "Ve výchozím nastavení rozhoduje člověk. Vlastník projektu může v Intake povolit automatické sloučení ověřené změny. Pro produkci je třeba samostatný souhlas. Předem ho lze udělit jen zvláštním pravidlem, které vyžaduje úspěšné ověření v Temperu a žádný blokující nález.",
  },
  {
    mark: "intake",
    q: "Musí zákazník dostat přístup ke zdrojovému kódu?",
    a: "Nemusí. Intake může přijímat požadavky přes oddělený repozitář na GitHubu bez zdrojového kódu. Zákazník tam vidí stav i dotazy. Tým pracuje v repozitáři s kódem.",
  },
  {
    mark: "anvil",
    q: "Co když zadání není jasné?",
    a: "Anvil porovná požadavek s kódem a zeptá se na nejasnosti. Třeba zda měsíční export zahrnuje i neuhrazené faktury. Odpověď se promítne do návrhu zadání a podmínek převzetí.",
  },
  {
    mark: "forge",
    q: "Můžeme si návrh vyzkoušet před vývojem?",
    a: "Ano. Forge umí připravit klikací prototyp s ukázkovými daty. Zákazník projde scénáře i bez přístupu do Forge a předá týmu soubor s připomínkami ke konkrétní verzi návrhu.",
  },
  {
    mark: "harness",
    q: "Musíme přejít na nový AI harness?",
    a: "Nemusíte. Forge můžete ovládat z libovolného harnessu s přístupem k příkazové řádce Forge nebo k soukromému API Supervisoru. Pokyny můžete zadat v jednom prostředí a kód nechat napsat v jiném. Agenta pro každý krok vybírá Cognera Harness. Další vývojový harness připojíte přes adaptér.",
  },
  {
    mark: "harness",
    q: "Jak Cognera Harness vybírá AI agenta?",
    a: "Pro každý krok zohlední typ práce, riziko, potřebnou kvalitu a dostupnost účtů. Agenta a model můžete také zvolit sami. Pokud žádná dostupná volba nesplňuje pravidla, práce počká.",
  },
  {
    mark: "temper",
    q: "Co dokládá úspěšný test?",
    a: "Temper ukazuje, které scénáře v prohlížeči prošly a co zachytil na snímcích. Pokud zadání vyžaduje i ruční kontrolu, Intake před uzavřením požadavku počká na její výsledek.",
  },
  {
    mark: "rivet",
    q: "Jak zjistíme, která verze běží v produkci?",
    a: "V propojeném projektu Temper ověří konkrétní verzi a Rivet k ní připraví plán pro cílové prostředí. Po nasazení Rivet zkontroluje běžící aplikaci. V historii najdete výsledek i použitý plán.",
  },
  {
    mark: "bellows",
    q: "Musíme mít hotové zadání?",
    a: "Nemusíte. Bellows může nejdřív prozkoumat příležitost a dohledat zdroje. Když podklady nápad nepotvrdí, můžete se rozhodnout do vývoje vůbec neinvestovat.",
  },
  {
    mark: "marketing",
    q: "Co se dá po vydání nové funkce změřit?",
    a: "Marketing propojí kampaň s konkrétním cílem. Po připojení GA4 lze sledovat třeba návštěvy z označených odkazů a vybrané akce návštěvníků. Chybějící údaje zůstanou odlišné od naměřené nuly.",
  },
  {
    mark: "factory",
    q: "Kde Forge běží?",
    a: "Forge běží pod účtem jednoho uživatele na důvěryhodném počítači, případně v soukromé síti. Zákazník může zadávat požadavky přes GitHub a zkoušet prototypy u sebe, aniž by potřeboval přístup k tomuto počítači.",
  },
];
