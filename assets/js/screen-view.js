/** Keep the inline picture and its alternative text usable even without dialog support. */
export function initScreenView(doc = document) {
  const viewer = doc.querySelector(".screen-view");
  if (typeof viewer?.showModal !== "function") return;
  const area = viewer.querySelector(".screen-view__viewport");
  const caption = viewer.querySelector("#viewer-caption");
  const size = viewer.querySelector("[data-zoom]");
  const close = viewer.querySelector("[data-close]");
  if (!area || !caption || !size || !close) return;

  function resize(zoomed) {
    area.classList.toggle("is-zoomed", zoomed);
    size.textContent = zoomed ? size.dataset.fit : size.dataset.zoom;
    area.scrollTop = area.scrollLeft = 0;
  }

  function open(source) {
    // The phone thumbnail can show a smaller excerpt. The original src always points to the wide master.
    const image = doc.createElement("img");
    image.alt = "";
    image.addEventListener("error", () => {
      if (area.firstElementChild !== image) return;
      area.textContent = area.dataset.error;
      size.hidden = true;
    });
    caption.textContent = source.alt;
    size.hidden = false;
    area.replaceChildren(image);
    image.src = source.src;
    resize(doc.defaultView.matchMedia("(max-width: 767px)").matches);
    viewer.showModal();
  }

  size.addEventListener("click", () => resize(!area.classList.contains("is-zoomed")));
  close.addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (event) => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
  viewer.addEventListener("close", () => {
    if (!viewer.open) area.replaceChildren();
  });

  for (const button of doc.querySelectorAll(".screen__zoom")) {
    const source = button.closest(".screen")?.querySelector("picture img");
    if (!source?.src || !source.alt) continue;
    button.addEventListener("click", () => open(source));
    button.hidden = false;
  }
}
