/** The global bar marks a page. Its second row follows the section at the reading position. */
export function currentSection(entries, height, hash, atEnd = false) {
  if (!Array.isArray(entries) || !Number.isFinite(height) || height <= 0) return null;
  const line = Math.min(height / 2, Math.max(128, height * 0.3));
  let selected = null;
  for (const entry of entries) {
    if (!entry?.id || !Number.isFinite(entry.top) || !Number.isFinite(entry.bottom)) continue;
    if (entry.bottom <= 0 || entry.top >= height || entry.bottom <= entry.top) continue;
    // The film and chapter list may sit side by side. Short final sections may never reach the line.
    if (entry.id === hash && entry.top >= 0 && (atEnd || entry.top <= line)) return entry.id;
    if (entry.top <= line && (!selected || entry.top > selected.top)) selected = entry;
  }
  return selected?.id ?? null;
}

export function initPageNav(doc = document) {
  const links = [...doc.querySelectorAll('.page-nav a[href^="#"]')];
  if (!links.length) return;
  const win = doc.defaultView;
  const sections = links.map((link) => {
    const id = link.hash.slice(1);
    const target = doc.getElementById(id);
    return { link, id, target, pinned: target?.matches(".story.is-motion .story__chapter") };
  }).filter(({ target }) => target);
  let frame = 0;
  let previous;
  const update = () => {
    frame = 0;
    const entries = [];
    for (const { id, target, pinned } of sections) {
      // The pinned chapters share a rectangle. Only the visible one represents the reader's place.
      if (pinned && !target.classList.contains("is-current")) continue;
      const { top, bottom } = target.getBoundingClientRect();
      entries.push({ id, top, bottom });
    }
    const end = win.scrollY + win.innerHeight >= doc.documentElement.scrollHeight - 1;
    const active = currentSection(entries, win.innerHeight, win.location.hash.slice(1), end);
    if (active === previous) return;
    previous = active;
    for (const { id, link } of sections) {
      if (active === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  };
  const schedule = () => {
    if (!frame) frame = win.requestAnimationFrame(update);
  };
  const reveal = (id) => {
    const entry = sections.find((s) => s.id === id);
    if (entry?.target.matches("details")) entry.target.open = true;
    schedule();
  };
  for (const { link, id } of sections) {
    link.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      reveal(id);
    });
  }
  win.addEventListener("hashchange", () => reveal(win.location.hash.slice(1)));
  win.addEventListener("pageshow", schedule);
  win.addEventListener("scroll", schedule, { passive: true });
  win.addEventListener("resize", schedule);
  if (sections.some(({ pinned }) => pinned)) {
    // The story has already advanced in its animation frame. Keep the header in that same frame.
    doc.addEventListener("storychange", () => {
      if (frame) win.cancelAnimationFrame(frame);
      update();
    });
  }
  doc.addEventListener("toggle", schedule, true);
  reveal(win.location.hash.slice(1));
}
