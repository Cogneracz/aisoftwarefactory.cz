/**
 * The questions' stage (src/components/faq.mjs): shows the part of the factory the open answer is about and, while a
 * question is pointed at, that question's part. Without this script the stage shows the first question's part.
 */

/** The part to show: the pointed-at question's, else the open one's, else the one shown before. */
export function stagePart(pointed, open, shown) {
  for (const mark of [pointed, open, shown]) if (typeof mark === "string" && mark !== "") return mark;
  return null;
}

/** A long answer closing above the chosen question can move it behind the sticky header. */
export function followCollapse(previous, question, view = window) {
  const title = previous?.querySelector("summary");
  if (!title || !view.ResizeObserver) return;
  const events = new AbortController();
  const observer = new view.ResizeObserver(() => {
    if (events.signal.aborted) return;
    if (previous.open || !question.parentElement?.open) return stop();
    question.scrollIntoView({ block: "nearest", behavior: "instant" });
    if (previous.getBoundingClientRect().bottom <= title.getBoundingClientRect().bottom + 1) stop();
  });
  function stop() {
    observer.disconnect();
    events.abort();
  }
  // A new gesture takes precedence, even if the answer is still collapsing.
  for (const event of ["pointerdown", "touchmove", "wheel", "keydown"]) {
    view.addEventListener(event, stop, { signal: events.signal, passive: true });
  }
  observer.observe(previous);
}

export function initFaq() {
  const stage = document.querySelector(".faq__stage");
  const items = [...document.querySelectorAll(".faq__item")];
  if (!stage || items.length === 0) return;
  const layers = [...stage.querySelectorAll(".faq__layer")];
  let pointed = null;
  let shown = layers.find((l) => l.classList.contains("is-current"))?.dataset.mark ?? null;
  const open = () => items.find((d) => d.open)?.dataset.mark ?? null;
  const show = () => {
    const mark = stagePart(pointed, open(), shown);
    if (!mark || mark === shown) return;
    shown = mark;
    for (const layer of layers) layer.classList.toggle("is-current", layer.dataset.mark === mark);
  };
  for (const item of items) {
    item.addEventListener("toggle", show);
    const question = item.querySelector("summary");
    question?.addEventListener("click", () => {
      const previous = items.find((other) => other.open);
      if (previous && items.indexOf(previous) < items.indexOf(item)) followCollapse(previous, question);
    });
    // A fine pointer previews a question's part; touch only opens.
    question?.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      pointed = item.dataset.mark;
      show();
    });
    question?.addEventListener("pointerleave", () => {
      pointed = null;
      show();
    });
  }
}
