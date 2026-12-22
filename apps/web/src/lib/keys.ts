// apps/web/src/lib/keys.ts - Keyboard semantics for the whole portal: focus rings show only while someone moves by
// keyboard (html[data-keys], the rule is in neon1.tech's shared/neon1.css), F6 steps between the page's regions (menu,
// top bar, the section, Neo), and [ opens or closes the menu. A modal dialog and the open menu already keep Tab inside
// themselves (native showModal, and Shell's inert page), so these only move between what is reachable.


// Keys that move focus rather than type; a letter typed into a field keeps the ring hidden
const MOVES = new Set(["Tab", "F6", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"]);
const FIELD = "input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]), textarea, select, [contenteditable='true']";
const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1']), summary";
// The page's regions in reading order; each is reached with F6 (Shift+F6 goes back)
const REGIONS = [".side", "header.top", "#main", ".tabbar", ".n1chat"];

// Keys typed in a field are the field's; shortcuts only reach visible, active controls
const inField = (t: EventTarget | null) => t instanceof Element && t.matches(FIELD);
const visible = (el: Element) => !el.closest("[inert]") && (el as HTMLElement).offsetParent !== null;


// A press often removes or disables the control that had focus (a busy button, a panel that closes, a button that becomes
// a form), which drops a keyboard user at the top of the page. Focus is put back: on the same control once it can take
// it; from a closed window or menu, on what opened it; otherwise on the first control of what still holds its place
function keepFocus(root: HTMLElement) {
  const trail: { el: HTMLElement; holders: HTMLElement[] }[] = [];
  let timer = 0;
  const off = (el: Element) => el.matches(":disabled");
  const takes = (el: HTMLElement) => el.isConnected && !off(el) && !el.closest("[inert]") && el.getClientRects().length > 0;
  const restore = () => {
    const now = document.activeElement;
    const last = trail[trail.length - 1];
    if (!last || !root.hasAttribute("data-keys") || (now && now !== document.body)) return;
    const { el, holders } = last;
    // Busy: the next change to the page brings this round again
    if (el.isConnected && off(el) && el.getClientRects().length) return;
    if (takes(el)) return el.focus();
    const over = holders.find((h) => h.matches("dialog, [role=dialog], [role=alertdialog], [role=menu], [popover], .menu"));
    if (over && !takes(over)) {
      const opener = [...trail].reverse().find((t) => !over.contains(t.el) && takes(t.el));
      if (opener) return opener.el.focus();
    }
    const holder = holders.find((h) => h.isConnected && h.getClientRects().length);
    const next = holder && holder !== document.body ? [...holder.querySelectorAll<HTMLElement>(FOCUSABLE)].find(takes) : undefined;
    if (next) return next.focus();
    const main = document.getElementById("main");
    if (main) { main.tabIndex = -1; main.focus({ preventScroll: true }); }
  };
  const soon = () => { window.clearTimeout(timer); timer = window.setTimeout(restore, 80); };
  addEventListener("focusin", (e) => {
    const el = e.target;
    if (!(el instanceof HTMLElement)) return;
    const holders: HTMLElement[] = [];
    for (let n = el.parentElement; n; n = n.parentElement) holders.push(n);
    // A timeline bar reached by key scrolls clear of the sticky names and dates
    if (el.matches(".wk-tl-track > :focus-visible")) el.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    trail.push({ el, holders });
    if (trail.length > 12) trail.shift();
  });
  addEventListener("focusout", soon);
  new MutationObserver(() => { if (root.hasAttribute("data-keys") && document.activeElement === document.body) soon(); })
    .observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["disabled", "hidden", "open", "style", "class"] });
}


/** Installs the listeners once; main.tsx calls it at start */
export function keyboardSemantics() {
  const root = document.documentElement;
  keepFocus(root);
  // Arrows inside a field move the text caret, not focus, so they don't count there
  addEventListener("keydown", (e) => {
    if (MOVES.has(e.key) && !(e.key.startsWith("Arrow") && inField(e.target))) root.dataset.keys = "";
  }, true);
  // Any pointer or touch puts the rings away again
  addEventListener("pointerdown", () => { delete root.dataset.keys; }, true);

  addEventListener("keydown", (e) => {
    // F6: the next region that's on screen and not behind the open menu or a dialog
    if (e.key === "F6" && !document.querySelector("dialog[open]")) {
      const regions = REGIONS.map((s) => document.querySelector<HTMLElement>(s)).filter((el): el is HTMLElement => !!el && visible(el));
      if (!regions.length) return;
      e.preventDefault();
      const at = regions.findIndex((r) => r.contains(document.activeElement));
      const next = regions[(at + (e.shiftKey ? -1 : 1) + regions.length) % regions.length]!;
      const target = next.querySelector<HTMLElement>("[aria-current='page']") ?? [...next.querySelectorAll<HTMLElement>(FOCUSABLE)].find(visible) ?? next;
      if (target === next && !next.hasAttribute("tabindex")) next.tabIndex = -1;
      target.focus();
      return;
    }
    // [ toggles the menu (Linear's key for its sidebar), never while typing or with a modifier
    if (e.key === "[" && !e.metaKey && !e.ctrlKey && !e.altKey && !inField(e.target) && !document.querySelector("dialog[open]")) {
      const btn = [...document.querySelectorAll<HTMLElement>(".menu-btn")].find(visible);
      if (btn) { e.preventDefault(); btn.click(); }
    }
  });
}
