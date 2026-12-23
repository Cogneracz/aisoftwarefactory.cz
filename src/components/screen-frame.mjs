/**
 * A real product screen in a frame: the phone master below 768 px where one exists, explicit sizes so nothing moves
 * while it loads, lazy by default and eager for a page's hero picture.
 */
import { attrs, cls, need, t } from "../lib/html.mjs";
import { content } from "../content/index.mjs";
import { SCREEN_DIR, screen } from "../content/screens.mjs";

export function screenFrame(name, { eager = false, className, title } = {}) {
  const s = screen(name);
  const alt = need(content().screens[name] ?? "", `The description of the screen ${JSON.stringify(name)}`);
  const source = s.mobile
    ? `<source${attrs({ media: "(max-width: 767px)", srcset: `${SCREEN_DIR}/${s.mobile.file}`, width: s.mobile.width, height: s.mobile.height, type: "image/webp" })}>`
    : "";
  const img = `<img${attrs({
    src: `${SCREEN_DIR}/${s.file}`,
    alt,
    width: s.width,
    height: s.height,
    loading: eager ? false : "lazy",
    decoding: "async",
    fetchpriority: eager ? "high" : false,
  })}>`;
  const label = need(content().ui.viewer.open, "The screenshot action");
  const zoom = `<button${attrs({ type: "button", class: "screen__zoom", "aria-haspopup": "dialog", "aria-label": title ? label + " · " + title : label, hidden: true })}>
<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>
</button>`;
  return `<figure class="${cls("screen", className)}"><picture>${source}${img}</picture>${zoom}</figure>`;
}

/** A single native dialog for all the real product screens on the page. */
export function screenViewer(copy = content().ui.viewer) {
  for (const key of ["title", "zoom", "fit", "close", "error"]) need(copy?.[key], `The screenshot viewer's ${key}`);
  return `<dialog class="screen-view" aria-labelledby="viewer-label" aria-describedby="viewer-caption">
<div class="screen-view__header">
<span id="viewer-label">${t(copy.title)}</span>
<button type="button" data-zoom="${t(copy.zoom)}" data-fit="${t(copy.fit)}">${t(copy.zoom)}</button>
<button type="button" data-close autofocus>${t(copy.close)}</button>
</div>
<div class="screen-view__viewport" role="region" aria-labelledby="viewer-label" tabindex="0" data-error="${t(copy.error)}"></div>
<p id="viewer-caption"></p>
</dialog>`;
}

/** The preload links of a hero's picture, for the page head. */
export function screenPreload(name) {
  const s = screen(name);
  const link = (file, media) => `<link${attrs({ rel: "preload", as: "image", type: "image/webp", href: `${SCREEN_DIR}/${file}`, media, fetchpriority: "high" })}>`;
  return s.mobile ? link(s.mobile.file, "(max-width: 767px)") + link(s.file, "(min-width: 768px)") : link(s.file, false);
}
