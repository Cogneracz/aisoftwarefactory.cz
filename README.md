# aisoftwarefactory.cz

The site at [aisoftwarefactory.cz](https://aisoftwarefactory.cz): Forge, Cognera's AI software factory, and its modules.
Czech at the root, English under `/en/`.

It is a static site. GitHub Pages serves this repository's `main` branch as it is, so the pages in the root are
**generated files**. Do not edit them by hand: change the source under `src/` and build.

## Work on it

Node 20 or newer; no dependencies to install.

```sh
node build.mjs          # render the pages, assets/site.css, sitemap.xml, robots.txt, llms.txt and favicon.svg
node build.mjs --check  # fail if a generated file differs from a fresh build
npm test                # unit tests, the visual contract, the built pages, the copy rules
npm run serve           # http://localhost:4173 (serve.mjs: right content types and byte ranges, 404.html for unknown paths)
```

A change is ready when `npm test` passes; one of its tests is the `--check` above, so forgetting to build fails it.

## Layout

| Path | What it is |
|---|---|
| `src/i18n/` | The languages, each page's address in each language, the language of the render in progress |
| `src/content/` | Every sentence, link and picture description: Czech modules, `en/` for English, `index.mjs` for both |
| `src/components/` | One function per component; each returns HTML |
| `src/pages/` | The pages, composed from components; `index.mjs` renders each in each language |
| `src/styles/` | `tokens.css` (every visual value), `base.css`, then one file per component |
| `src/layout.mjs` | The document shell: head, navigation, main, footer |
| `assets/js/` | Progressive enhancement only; every page reads and works without scripts. `scenes/` holds the scroll scenes' frame manifests |
| `assets/media/scenes/` | Archived frames for the original assembly and production line scenes. The live pages introduce modules with inline SVG logos and real product screens. |
| `assets/media/film/`, `assets/media/3d/` | The full and mobile cuts of the Forge film, Czech subtitles, English captions, 3D films and object renders |
| `src/content/film-chapters.mjs`, `assets/js/chapters.js` | Chapter timings, localized scene notes, caption selection and shareable chapter links |
| `src/lib/discovery.mjs`, `src/lib/structured-data.mjs` | Canonical URLs, language versions, editorial dates, the reading list and the JSON-LD graph |
| `assets/media/screens/` | Real product screens on demo data; `forge-plan` is a crop of `forge-step-b` without the task's status bar |
| `assets/media/references/` | The pictures of the systems built in the factory (the home page's proof section): the same files cognera.cz serves for its case studies |
| `assets/js/story.js`, `assets/js/story-math.js` | The scroll story: the pinned stage, the spring, the layers. Told twice by `src/components/module-story.mjs`: the modules on `/moduly/` (three steps a chapter) and the line's five steps with Forge on the home page (two steps a chapter) |
| `assets/js/stack.js` | The deck of systems on the home page: measures how far each card is covered and how far it is from its place; the styles do the rest |
| `assets/js/story-canvas.js`, `assets/media/story/` | Archived WebGL scene and its models. The logo presentation uses CSS and the existing scroll controller. |
| `assets/js/lang.js`, `src/lib/lang-switch.mjs`, `src/styles/lang-transition.css` | Switching language: the link carries the visitor's place, the other page restores it before its first paint, and where the browser can the two pages cross-fade. `lang-switch.mjs` holds the three scripts written into every page (the head, after the story, the end of the body) |
| `tests/` | `node --test`; `tests/lib/` holds the checkers |
| `index.html`, `forge/`, `moduly/`, `harness/`, `video/`, `provozovatel/`, `en/`, `404.html`, `assets/site.css`, `sitemap.xml`, `robots.txt`, `llms.txt`, `favicon.svg` | Generated |

## Updating the product presentation

- `src/content/navigation.mjs` defines both languages' page labels and section links in reading order. The header and
  footer use the same routes. Add each new cross-page fragment to its destination's section list. Preserve existing
  bookmarks when changing an ID. The header identifies the current page and, with JavaScript, the current section.
- `/harness/#operator` describes how an authorised agent controls Forge through the CLI on the host or the private
  Supervisor API. Preserve the former `#t3-code` bookmark in both languages. These client examples are distinct
  from the adapters that Forge uses to run coding agents.
- The directory lists six optional modules. Intake and Marketing use written examples. Bellows, Anvil, Temper and
  Rivet retain their screenshot chapters. The final chapter at `#harness` introduces a shared part of the Forge core.
- The dedicated Harness pages distinguish an existing execution harness from the layer that selects it. Update
  `BUILT_IN_HARNESSES` in `src/content/site.mjs` from the built-in adapter registry. The diagram, integration strip,
  machine-readable mentions and reading list use those names. Keep the custom plugin branch separate. Supported
  operations vary by adapter. The radio buttons illustrate two possible choices in one project. They do not
  describe defaults or contact a live Forge installation.
- The native screenshot viewer opens the wide master on demand, including on phones. Give each new screen a
  meaningful description in both languages. The viewer reuses it as its caption. Without script or dialog support
  the original picture and its alternative text remain available.
- The invoice filter is an illustration with sample data. Native radio buttons and CSS keep it keyboard accessible
  without loading a client application, sending a form or connecting to a real project.

## Updating the film

The hero player starts muted once at least a quarter of the picture has remained in view for 200 ms, unless
motion or data preferences prevent it. The dedicated
`/video/` and `/en/video/` pages wait for an explicit Play action. A URL such as `/video/?t=8` selects the Harness
chapter. The player uses the 960 × 540 cut on screens up to 767 CSS pixels wide and the 1920 × 1080 cut otherwise.
Both cuts need a front-loaded MP4 index, matching chapter boundaries, the same duration and audio in English.

Keep the two plain WebVTT tracks in sync. The build reuses the cue text for the localized transcript. It expects
unnumbered cues, one timing line followed by plain text and a blank line between cues. Update the seven shared
offsets and localized notes in `film-chapters.mjs` when editing the cut. Check the chapter link on each Harness page.
Keep the original publication timestamp in `promo.mjs` when revising the same film.

## Search and sharing

The existing static generator owns every canonical path and both translations. It emits the XML sitemap, video
entries, JSON-LD, optional Markdown reading list and language links from those same records. This keeps the
site-specific relationships in one place without another build or runtime dependency. Change `REVISED` in
`src/lib/discovery.mjs` only for substantial editorial changes. The single 404 page stays outside all discovery lists.

The graph mirrors the visible FAQs, modules, integrations and film chapters. Show only documented product facts.
Leave prices, reviews and ratings out unless they are published on the corresponding page. Eligibility for search
features depends on each search engine. The crawler rules allow public media and exclude source and test paths.

## Rules the tests enforce

- **Visual contract.** Font sizes come from the named text styles (`display-*` and `ghost-*` for the largest type),
  spacing from the thirteen spacing tokens, radii and timing from their tokens; backgrounds are flat; no italics; no
  one-sided borders.
- **Touch.** On coarse pointers every link and button is at least 44 px tall to the finger (invisible `::after` areas
  or padding, the look unchanged); below 768 px no labelling text is under 14 px. `tests/touch.test.mjs` keeps the
  rules; every hand-written script must parse (`tests/scripts-load.test.mjs`).
- **The look.** The page is the studio plate of the renders and screens (`--bg`), so films and 3D objects stand on it
  without a frame; the ember accent (`--accent`) marks the current chapter in the navigation.
- **Optional analytics.** Set the public `CLARITY_PROJECT_ID` in `src/content/site.mjs` for this domain, then build both languages. An empty ID disables the integration. Cloudflare Web Analytics (`CLOUDFLARE_ANALYTICS_TOKEN`, cookieless, no consent needed) counts visits on every indexed page; apart from its beacon, initial resources are first-party. A visitor who opts in enables Microsoft Clarity with analytics storage granted and ad storage denied. Each visitor can change that choice in the footer. Localized details are on the operator page. Product screens and media are served from this site.
- **Two languages, one shape.** English content has exactly the keys, lists and pictures of the Czech content; every
  page names its language versions (`hreflang`) and the bar leads to the same page in the other language.
- **The switch keeps the place.** The language link carries the number of the section on screen and the share of it
  already passed, in the address's fragment (`#@1:0.612`), removed on arrival. So both languages have the same
  sections in the same order, a page has at most one scroll scene and one story, and the scripts written into the
  pages follow the same rules as the files: nothing stored, nothing sent. Film links also keep the current chapter
  time and the selected player, chapter list or open transcript.
- **Every page** has one `h1`, a unique title, a description, a canonical address, a skip link, described pictures
  with their sizes, and links and anchors that resolve.
- **Copy.** Avoid dashes, hyphens in Czech sentences, AI vendor and model names, metrics and filler in both
  languages. Keep exact names in the integration directory, in examples of authorised operator clients and in the
  `forge-operator` instruction name. Describe the optional parts of Forge as modules.
- **One action.** Every primary button is the same label and address (`PRIMARY_ACTION` in `src/content/site.mjs`).

## Add a language

Add it to `LOCALES` and to every route in `src/i18n/index.mjs`, add its content beside `src/content/en/` and to
`src/content/index.mjs`, its line scene frames and manifest (`assets/js/scenes/line-<code>.js`) and its share picture.
`tests/i18n.test.mjs` then tells what is missing.

## Third parties

See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md): the Manrope typeface (SIL Open Font License 1.1) and Phosphor
icons (MIT).

© Cognera s.r.o.
