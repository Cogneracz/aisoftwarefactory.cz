/** Mirror native caption preferences. Change them only when the viewer selects a language. */
export function initCaptions(video, label) {
  const tracks = video.textTracks;
  const select = label?.querySelector("select");
  if (!select || !tracks?.addEventListener) return;
  const captions = Array.from(tracks).filter((t) => t.kind === "subtitles" || t.kind === "captions");
  if (!captions.length) return;
  const sync = () => { select.value = captions.find((t) => t.mode === "showing")?.language ?? ""; };
  tracks.addEventListener("change", sync);
  select.addEventListener("change", () => {
    const language = select.value;
    for (const track of captions) track.mode = language === track.language ? "showing" : "disabled";
  });
  sync();
  label.hidden = false;
}

/** A time link opens a known chapter. The viewer can play it with their own sound settings. */
export function watchTimeline(video, buttons, win) {
  const url = new URL(win.location.href);
  const target = url.searchParams.get("t");
  if (buttons.some((button) => button.dataset.filmAt === target) && Number(target) > 0) {
    if (!win.navigator.connection?.saveData) video.preload = "metadata";
    video.currentTime = Number(target);
  }
  let current;
  const highlight = () => {
    const active = buttons.findLast((button) => Number(button.dataset.filmAt) <= video.currentTime);
    if (active === current) return;
    current?.removeAttribute("aria-current");
    active?.setAttribute("aria-current", "time");
    current = active;
  };
  highlight();
  video.addEventListener("timeupdate", highlight);
  return (start) => {
    const link = new URL(win.location.href);
    link.searchParams.set("t", String(start));
    win.history.replaceState(win.history.state, "", link);
  };
}

/** Without script the timeline remains a readable scene guide beside the native controls. */
export function initChapters(doc = document) {
  const video = doc.querySelector("video.promo__player");
  if (!video) return;
  initCaptions(video, doc.querySelector(".promo__captions"));
  const buttons = Array.from(doc.querySelectorAll("button[data-film-at]")).filter((button) => /^\d+$/.test(button.dataset.filmAt));
  const share = video.hasAttribute?.("data-watch") && watchTimeline(video, buttons, doc.defaultView);
  for (const button of buttons) {
    const start = Number(button.dataset.filmAt);
    button.addEventListener("click", () => {
      if (start >= video.duration) return;
      video.currentTime = start;
      video.focus({ preventScroll: true });
      video.scrollIntoView({ block: "nearest" });
      // Keep native controls and the user's sound preference if the browser declines playback.
      video.play().catch(() => {});
      if (share) share(start);
    });
    button.disabled = false;
  }
}
