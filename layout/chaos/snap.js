// layout/chaos/snap.js - In the page: takes one picture of everything visible as numbers, and runs the checks that need no
// second picture. Defines window.__chaos. Nothing here changes what the page shows except stilling its endless loops.


(() => {
  // What truly moves, so it is left out of the picture: the rain, spinners, and anything still loading
  const MASK = "canvas, .rain, .spin, [aria-busy=true], .n1chat, .demo-bar";
  const r1 = (n) => Math.round(n * 10) / 10;
  const seen = (el) => el.checkVisibility({ visibilityProperty: false });

  // Where an element is by its place in the page, never by its classes or ids, which change with state and with React.
  // Neo, the preferences window, and the page join the body in whichever order they load, so there each kind counts its own
  const pathOf = (el) => {
    const out = [];
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) out.unshift(`${n.tagName.toLowerCase()}:${[...n.parentElement.children].filter((e) => n.parentElement !== document.body || e.tagName === n.tagName).indexOf(n)}`);
    return out.join(">");
  };

  const infinite = (a) => a.effect?.getComputedTiming().iterations === Infinity;
  // An animation driven by scrolling has no end of its own: it is as long as the scroll
  const timed = (a) => !a.timeline || a.timeline === document.timeline;

  /** Loops that never end are counted by name, then held still at their first frame so two pictures can agree */
  function stillLoops() {
    const names = {};
    for (const a of document.getAnimations()) {
      if (!infinite(a) || !timed(a)) continue;
      const n = a.animationName ?? a.transitionProperty ?? "anim";
      names[n] = (names[n] ?? 0) + 1;
      a.pause(); a.currentTime = 0;
    }
    return names;
  }

  /** Finite animations still running: the page has not settled (or one never ends) */
  const running = () => document.getAnimations().filter((a) => timed(a) && !infinite(a) && a.playState === "running").map((a) => `${a.animationName ?? a.transitionProperty ?? "anim"} on ${(a.effect?.target?.tagName ?? "").toLowerCase()}.${String(a.effect?.target?.className ?? "").split(" ").slice(0, 2).join(".")} (${Math.round(a.effect?.getComputedTiming().duration ?? 0)}ms)`);

  /** Ends the finite animations written to last longer than two seconds (the bell's glow takes 7.7), so a screen is compared at rest */
  const rest = () => { for (const a of document.getAnimations()) if (timed(a) && !infinite(a) && a.playState === "running" && a.effect.getComputedTiming().endTime > 2000) a.finish(); };

  // What holds the page: a lock that is still on with nothing open is a page nobody can use
  function locks() {
    const out = [];
    for (const el of [document.documentElement, document.body]) {
      const s = getComputedStyle(el);
      if (/hidden|clip/.test(s.overflowY) || /hidden|clip/.test(s.overflowX)) out.push(`${el.tagName.toLowerCase()} overflow ${s.overflowX}/${s.overflowY}`);
      if (el.inert) out.push(`${el.tagName.toLowerCase()} inert`);
    }
    // The menu is inert while tucked away, by design
    for (const el of document.querySelectorAll("[inert]")) if (!el.matches("aside.side:not(.open)") && !el.closest("aside.side:not(.open)")) out.push(`inert ${pathOf(el)}`);
    for (const el of document.querySelectorAll("dialog[open], [aria-modal=true], .scrim")) if (el.checkVisibility()) out.push(`${el.tagName.toLowerCase()}${el.className ? `.${String(el.className).split(" ")[0]}` : ""} open`);
    return out.sort();
  }

  /** Every visible element, by place: box, color, background, opacity, visibility, size of type, clip, transform, classes */
  function pictureOf() {
    const els = {};
    for (const el of document.body.querySelectorAll("*")) {
      if (el.closest(MASK) || el.closest("svg") && el.tagName.toLowerCase() !== "svg" || !seen(el)) continue;
      // The settings dialog's host joins the page when it is idle, so whether it is there yet is timing. It draws nothing itself; its open dialog is still pictured
      if (el.localName === "n1-settings") continue;
      const s = getComputedStyle(el), r = el.getBoundingClientRect();
      els[pathOf(el)] = {
        cls: String(el.getAttribute("class") ?? ""),
        box: [r1(r.x), r1(r.y), r1(r.width), r1(r.height)],
        color: s.color, bg: s.backgroundColor, opacity: Number(s.opacity), visibility: s.visibility, font: s.fontSize, transform: s.transform,
        clip: s.clipPath, cut: el.scrollWidth > el.clientWidth + 1 && /hidden|clip/.test(s.overflowX) ? el.scrollWidth - el.clientWidth : 0,
        text: el.children.length === 0 ? (el.textContent ?? "").trim().slice(0, 40) : "",
      };
    }
    return els;
  }

  // The look the page says it has, against what it shows
  function aria() {
    const out = [];
    const root = document.documentElement;
    for (const el of document.querySelectorAll("[aria-expanded][aria-controls]")) {
      const to = document.getElementById(el.getAttribute("aria-controls"));
      if (el.checkVisibility() && to && (el.getAttribute("aria-expanded") === "true") !== to.checkVisibility()) out.push(`${el.getAttribute("aria-label") ?? el.className} says expanded=${el.getAttribute("aria-expanded")} but its target is ${to.checkVisibility() ? "shown" : "hidden"}`);
    }
    const menu = document.querySelector("button.menu-btn[aria-expanded]");
    const side = document.querySelector("aside.side");
    if (menu && side && (menu.getAttribute("aria-expanded") === "true") !== side.classList.contains("open")) out.push(`menu button says expanded=${menu.getAttribute("aria-expanded")} but the menu is ${side.classList.contains("open") ? "open" : "shut"}`);
    for (const [label, on] of [["Dark mode", root.classList.contains("n1-dark")]]) {
      const sw = document.querySelector(`[role=switch][aria-label="${label}"]`);
      if (sw && (sw.getAttribute("aria-checked") === "true") !== on) out.push(`${label} switch says ${sw.getAttribute("aria-checked")} but the page shows ${on ? "on" : "off"}`);
    }
    return out;
  }

  window.__chaos = {
    running, rest,
    // Whether the focus is somewhere a person can see it
    focused: () => { const a = document.activeElement; return !a || a === document.body || a === document.documentElement ? "" : `${a.tagName.toLowerCase()}${a.className ? `.${String(a.className).split(" ")[0]}` : ""}`; },
    openNow: () => ({ dialogs: [...document.querySelectorAll("dialog[open]")].map((d) => d.className || "dialog"), side: !!document.querySelector("aside.side.open"), expanded: [...document.querySelectorAll("[aria-expanded=true]")].filter((e) => e.checkVisibility()).length }),
    snap() {
      // Where a page was scrolled to and what the pointer rests on are not part of a state
      scrollTo(0, 0);
      for (const el of document.querySelectorAll("*")) if (el.scrollTop > 0 && !el.closest(MASK)) el.scrollTop = 0;
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
      const root = document.documentElement;
      const loops = stillLoops();
      return {
        root: { effects: root.getAttribute("data-effects"), motion: root.getAttribute("data-motion"), dark: root.classList.contains("n1-dark"), width: innerWidth, height: innerHeight, hash: location.hash.replace(/#item-.*/, "#item"), locks: locks(), loops },
        over: root.scrollWidth > innerWidth + 1 ? `page is ${root.scrollWidth}px wide in a ${innerWidth}px window` : "",
        aria: aria(),
        els: pictureOf(),
      };
    },
  };
})();
