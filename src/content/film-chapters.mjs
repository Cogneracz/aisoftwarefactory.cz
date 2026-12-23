/** Both languages follow the same one-minute cut. Times are offsets from the first frame. */
export const CHAPTER_STARTS = [0, 8, 17, 27, 38, 46, 50];

export const CHAPTERS = {
  label: "Kapitoly",
  captions: "Titulky",
  languages: { cs: "Česky", en: "Anglicky" },
  off: "Vypnuto",
  watch: "Otevřít film s přepisem",
  narration: "Anglický komentář",
  transcript: "Přepis filmu v češtině",
  scenesLabel: "Co se ve filmu děje",
  play: "Přehrát od",
  scenes: [
    { title: "Bellows", body: "Zadání zní jednoduše. I po opakovaném pokusu má vzniknout jen jedno PDF. Bellows dohledá zdroj k bezpečnému opakování požadavku." },
    { title: "Cognera Harness", body: "Schéma ukazuje čtyři připojené harnessy a možnost připojit další přes adaptér. Automatickou volbu můžete změnit ručně." },
    { title: "Anvil", body: "Z plánu vzniknou tři úkoly. Vytvořit PDF, ošetřit opakování a ověřit stažení." },
    { title: "Forge", body: "Forge projde úkoly, spustí testy a shromáždí výsledky." },
    { title: "Temper", body: "Test v prohlížeči zopakuje export a na snímcích ověříte, že zůstal jediný soubor." },
    { title: "Kontrola kódu", body: "V návrhu změny vidíte, jak kód při dalším pokusu použije původní soubor." },
    { title: "Rivet", body: "Po schválení Rivet nasadí novou verzi a ověří její běh." },
  ],
};

export const CHAPTERS_EN = {
  label: "Chapters",
  captions: "Captions",
  languages: { cs: "Czech", en: "English" },
  off: "Off",
  watch: "Open film and transcript",
  narration: "English audio",
  transcript: "Film transcript",
  scenesLabel: "What happens in the film",
  play: "Play from",
  scenes: [
    { title: "Bellows", body: "The brief calls for a single PDF, even after a retry. Bellows finds the source that explains how to retry a request safely." },
    { title: "Cognera Harness", body: "The diagram shows four connected harnesses and how an adapter connects another harness. You can override the automatic selection." },
    { title: "Anvil", body: "The approved plan becomes three issues. Generate the PDF, make retries safe and verify the download." },
    { title: "Forge", body: "Forge works through the issues, runs the tests and collects the results." },
    { title: "Temper", body: "A browser test repeats the export. The screenshots show that only one file remains." },
    { title: "Code review", body: "The pull request shows how a retry reuses the original file." },
    { title: "Rivet", body: "After approval, Rivet deploys the new version and checks the release." },
  ],
};
