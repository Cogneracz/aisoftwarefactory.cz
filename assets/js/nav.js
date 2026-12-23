/**
 * The phone menu. `navState` is the whole behaviour as a pure function; `initNav` only applies its result to the page.
 */
export const NAV_EVENTS = ["toggle", "escape", "navigate", "widen"];

/**
 * The menu's next state after an event. `focus` says where focus goes: to the first link when the menu opens, back to
 * the menu button when the visitor closes it, nowhere when a link was followed or the bar grew wide.
 */
export function navState(state, event) {
  if (state === null || typeof state !== "object" || typeof state.open !== "boolean") throw new TypeError("navState: a state with a boolean `open` is required");
  switch (event) {
    case "toggle":
      return state.open ? { open: false, focus: "toggle" } : { open: true, focus: "first-link" };
    case "escape":
      return { open: false, focus: state.open ? "toggle" : null };
    case "navigate":
    case "widen":
      return { open: false, focus: null };
    default:
      throw new Error(`navState: unknown event ${JSON.stringify(event)}`);
  }
}

export function initNav(doc = document) {
  const toggle = doc.querySelector(".site-nav__toggle");
  const menu = doc.querySelector(".site-nav__menu");
  if (!toggle || !menu) return;
  const wide = doc.defaultView.matchMedia("(min-width: 64em) and (min-height: 40em)");
  const brand = doc.querySelector(".site-nav__brand");
  const links = [...menu.querySelectorAll("a[href]")];
  const tabOrder = [brand, toggle, ...links].filter(Boolean);
  let background = [];
  let state = { open: false };
  const apply = (next) => {
    if (next.open !== state.open) {
      // Only restore elements this menu suspended. The rest of the page may have its own inert regions.
      if (next.open) background = [...doc.querySelectorAll("body > :is(.skip-link, .consent-slot, main, footer):not([inert])")];
      for (const element of background) element.inert = next.open;
      if (!next.open) background = [];
    }
    state = { open: next.open };
    menu.inert = !state.open && !wide.matches;
    toggle.setAttribute("aria-expanded", String(next.open));
    menu.classList.toggle("is-open", next.open);
    doc.documentElement.classList.toggle("is-menu-open", next.open);
    if (next.focus === "first-link") {
      menu.scrollTop = 0;
      links[0]?.focus({ preventScroll: true });
    }
    if (next.focus === "toggle") toggle.focus({ preventScroll: true });
  };
  apply(state);
  toggle.addEventListener("click", () => apply(navState(state, "toggle")));
  doc.addEventListener("keydown", (event) => {
    if (!state.open) return;
    if (event.key === "Escape") apply(navState(state, "escape"));
    // Some platforms skip links when tabbing. Keep the whole full-screen menu reachable in either direction.
    if (event.key === "Tab" && !event.altKey && !event.metaKey && !event.ctrlKey) {
      event.preventDefault();
      const current = tabOrder.indexOf(doc.activeElement);
      const next = tabOrder[(current + (event.shiftKey ? -1 : 1) + tabOrder.length) % tabOrder.length];
      next.focus({ preventScroll: !menu.contains(next) });
    }
  });
  function followLink(event) {
    if (state.open && event.target.closest("a")) apply(navState(state, "navigate"));
  }
  menu.addEventListener("click", followLink);
  brand?.addEventListener("click", followLink);
  wide.addEventListener("change", (event) => {
    const collapsed = !event.matches && menu.contains(doc.activeElement);
    apply(navState(state, "widen"));
    if (collapsed) toggle.focus({ preventScroll: true });
  });
}
