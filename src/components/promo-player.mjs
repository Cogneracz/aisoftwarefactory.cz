import { PROMO } from "../content/promo.mjs";
import { CHAPTER_STARTS } from "../content/film-chapters.mjs";
import { currentLocale, pathOf } from "../i18n/index.mjs";
import { attrs, need, t } from "../lib/html.mjs";

const TRACKS = [{ kind: "subtitles", srclang: "cs" }, { kind: "captions", srclang: "en" }];

export function promoPosterPreload() {
  return `<link rel="preload" as="image" href="${PROMO.poster}" fetchpriority="high">`;
}

export function filmChapters(chapters, watch = false) {
  const label = need(chapters?.label, "The film chapters label");
  const play = need(chapters.play, "The chapter playback label");
  if (chapters.scenes?.length !== CHAPTER_STARTS.length) throw new Error("Every film chapter needs a scene");
  const list = CHAPTER_STARTS.map((start, index) => {
    const scene = chapters.scenes[index];
    const title = need(scene?.title, `The title of scene ${index + 1}`);
    const time = `0:${String(start).padStart(2, "0")}`;
    const body = need(scene.body, `The description of scene ${index + 1}`);
    return `<li><button type="button" disabled data-film-at="${start}" aria-controls="film" aria-label="${t(`${play} ${time} ${title}`)}"><time datetime="PT${start}S">${time}</time> ${t(title)}</button>${watch ? "" : `<p>${t(body)}</p>`}</li>`;
  }).join("\n");
  const options = TRACKS.map(({ srclang }) => `<option value="${srclang}">${t(need(chapters.languages?.[srclang], `The ${srclang} track label`))}</option>`).join("");
  const select = `<label class="promo__captions" hidden>${t(need(chapters.captions, "The captions label"))}
<select aria-controls="film"><option value="">${t(need(chapters.off, "The captions off label"))}</option>${options}</select>
</label>`;
  if (watch) return `<div class="watch__audio">${select}<span>${t(need(chapters.narration, "The audio description"))}</span></div>
<div class="watch__index" id="kapitoly"><h2>${t(label)} <time datetime="PT1M">1:00</time></h2><ol>${list}</ol></div>`;
  return `<div class="promo__guide">
${select}
<details class="promo__chapters">
<summary>${t(label)} <time datetime="PT1M">1:00</time></summary>
<ol>${list}</ol>
<a class="link" href="${pathOf("video")}">${t(need(chapters.watch, "The watch page label"))}</a>
</details>
</div>`;
}

export function promoPlayer({ heading, download, chapters }, { watch = false } = {}) {
  const headingText = need(heading, "The film's heading");
  const downloadText = need(download, "The film's download label");
  const guide = filmChapters(chapters, watch);
  return `<video${attrs({ id: "film", class: "promo__player", "data-hero-promo": !watch, "data-watch": watch,
    controls: true, playsinline: true, preload: "none", width: 1920, height: 1080, poster: PROMO.poster,
    "aria-label": headingText })}>
<source media="(max-width: 767px)" src="${PROMO.mobile}" type="video/mp4">
<source src="${PROMO.video}" type="video/mp4">
${TRACKS.map((track) => `<track${attrs({ ...track, label: chapters.languages[track.srclang], src: PROMO[track.srclang], default: currentLocale() === track.srclang })}>`).join("\n")}
<a href="${PROMO.video}" download>${t(downloadText)}</a>
</video>
${guide}`;
}
