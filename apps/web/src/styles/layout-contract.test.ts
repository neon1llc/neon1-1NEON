// apps/web/src/styles/layout-contract.test.ts - Layout promises that live in the stylesheet: the desktop type scale, and the free
// account's Home grid, which no other check would notice breaking.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { portalCss } from "./portal-css.ts";

const css = portalCss;
const sentinel = readFileSync(join(__dirname, "sentinel.css"), "utf8");
const shared = readFileSync(fileURLToPath(import.meta.resolve("@neon1llc/tokens/styles/neon1.css")), "utf8");

describe("type and spacing scales", () => {
  // The base scale belongs to neon1.tech's shared/neon1.css; this stylesheet may only use its steps and add portal-level ones
  const STEPS = new Set(["xs", "sm", "ui", "md", "base", "lg", "xl", "2xl", "3xl", "title", "input"]);
  it("defines no base step of its own and uses only steps that exist", () => {
    expect(css).not.toMatch(/--type\b/);
    expect(css).not.toMatch(/--fs-(xs|sm|ui|md|base|lg|xl|2xl|3xl):/);
    expect(css).not.toMatch(/--sp-\d:/);
    const used = new Set([...css.matchAll(/var\(--fs-([\w]+)\)/g)].map((m) => m[1]));
    expect([...used].filter((u) => !STEPS.has(u!))).toEqual([]);
    const spaces = new Set([...css.matchAll(/var\(--sp-(\d)\)/g)].map((m) => Number(m[1])));
    expect([...spaces].filter((n) => n > 7)).toEqual([]);
  });
  it("sizes text only by naming a step (a size written as a number is the rare, commented exception)", () => {
    const loose = [...css.matchAll(/(?<![\w-])font(?:-size)?:([^;{}]*)/g)].map((m) => m[0]).filter((d) => /\d(px|rem)\b/.test(d) && !/var\(--fs-/.test(d) && !/clamp\(|1em\/0/.test(d));
    expect(loose).toEqual([]);
  });
  it("keeps card and section titles at the item title's size, above body text and field labels", () => {
    expect(css).toMatch(/\.card-h \{[^}]*font-size: var\(--t-item\)/);
    expect(css).toMatch(/\.section-h \{[^}]*font-size: var\(--t-item\)/);
    expect(css).toMatch(/\.field-label \{[^}]*font: var\(--t-note\)/);
  });
});

describe("page content", () => {
  it("sits in the shared column (--wrap), and so do the top bar and the read-only bar", () => {
    expect(css).toMatch(/:root, \.main \{ --col-start: calc\(var\(--col-in\) \+ var\(--inl\)\); --col-end: calc\(var\(--col-in\) \+ env\(safe-area-inset-right\)\); \}/);
    for (const bar of ["top", "content", "readonly-bar"]) expect(css).toContain(`.${bar} { padding-left: var(--col-start); padding-right: var(--col-end); }`);
    // At least 1.5 inches stay clear at each side of a desktop window
    expect(shared).toMatch(/--side: clamp\(1\.5in, 13vw, 2\.5in\);/);
  });
});

describe("Home's card grid", () => {
  it("places every card on one 12-column grid (4 on a phone) by transform, not in columns keyed to one card", () => {
    // A rule on whatever contains `.keep-card` once squeezed that card into a fifth of its column
    expect(css).not.toMatch(/:has\(> \.keep-card\)/);
    expect(css).toMatch(/\.hg \{ --row: 24px; position: relative; column-gap: var\(--sp-4\);/);
    expect(css).toMatch(/\.tile \{ position: absolute;/);
  });
  it("leaves the spacing between cards to the grid's gap", () => {
    expect(css).not.toMatch(/\.next-step-ask\) \+ \.card/);
    expect(css).toMatch(/\.tile-body > :is\(section, nav, \.card\) \{ margin: 0; flex: 0 0 auto; overflow: hidden; \}/);
  });
});

describe("Home's calendar card", () => {
  it("never scrolls sideways: a fixed date column, with the title and its meta wrapping in their own", () => {
    expect(css).toContain(".cal .agenda > *, .cal .ag-group, .cal .ag-group .fold-body, .cal .ag-group ul, .cal .ag-group li { min-width: 0; }");
    // Each row holds its own columns, from the list's --ag-cols: desktop Safari drew the kinds past the row when the list shared one grid
    expect(css).toContain("grid-template-columns: var(--ag-cols, 56px minmax(0, 1fr) auto);");
    expect(css).toContain(".cal .ag-group ul { --ag-cols: 64px minmax(0, 1fr) fit-content(40%); }");
    expect(css).toMatch(/\.cal \.ag-group li > :is\(a, \.t, \.s, \.linkish\) \{ white-space: normal; overflow-wrap: anywhere; min-width: 0; \}/);
    expect(css).toMatch(/@media \(max-width: 520px\) \{\s*\.cal \.ag-group ul \{ --ag-cols: 52px minmax\(0, 1fr\); \}/);
    expect(css).not.toMatch(/\.cal \.ag-group[^{]*\{[^}]*overflow-x: auto/);
    expect(css).not.toMatch(/\.cal \.ag-group ul \{ width: max-content/);
  });
  it("keeps one gap from a title to its details on a phone, even when a date wraps", () => {
    expect(css).toMatch(/@media \(max-width: 520px\) \{[^@]*\.cal \.ag-group li > time \{ margin-bottom: -1lh; \}/);
  });
  it("gets its touch size from the row's padding, so the touch layer stays inside its column", () => {
    expect(css).toContain(".ag-group li { padding-block: var(--sp-3); }");
    expect(css).toMatch(/\.ag-group li :is\(a, \.linkish\)::after \{ content: ""; position: absolute; inset: [^;]* 0; \}/);
  });
  it("names the month once, in the picker; the heading is for screen readers", () => {
    const src = readFileSync(join(__dirname, "../components/ComingUp.tsx"), "utf8");
    expect(src).toContain('<h2 className="sr-only" aria-live="polite">{monthName(shown)}</h2>');
    expect(src).toContain('<div className="cal-title" data-count-host>');
    expect(src).not.toMatch(/<option[^>]*>\{monthName\([^)]*"short"/);
  });
  it("draws a card's counts into its header on the title's line, not over its corner", () => {
    expect(css).not.toContain(".tile-counts");
    expect(css).toMatch(/\.head-counts \{ cursor: default;/);
    expect(css).toContain(":is(h1, h2, h3, [data-count-host]):has(> .head-counts-at > .head-counts) { display: flex; align-items: center; flex-wrap: wrap; }");
    const grid = readFileSync(join(__dirname, "../components/HomeGrid.tsx"), "utf8");
    expect(grid).toContain("head-counts");
    expect(grid).not.toContain("tile-counts");
  });
});

describe("New project", () => {
  const page = readFileSync(join(__dirname, "../pages/NewProject.tsx"), "utf8");
  it("asks for a name first, then the type, workflow, and date as property menus, with no view to choose", () => {
    expect(page.indexOf('className="cp-name"')).toBeGreaterThan(-1);
    expect(page.indexOf('className="cp-name"')).toBeLessThan(page.indexOf('label="Type"'));
    for (const l of ['label="Type"', 'label="Workflow"', 'label="Target date"']) expect(page).toContain(l);
    expect(page).not.toMatch(/How do you like to see the work|name="lens"|np-lens|keepLens|LENSES|More about it/);
    expect(css).not.toMatch(/\.np-lens|\.np-kind|\.np-more/);
  });
  it("creates without a lens, so the project opens on Overview", () => {
    expect(page).not.toMatch(/body: \{[^}]*\blens\b/);
    expect(page).toContain("nav(`${projects}/${p.key}`)");
  });
});

describe("focus and touch", () => {
  it("shows no ring on the heading a page puts focus on when it arrives", () => {
    expect(css).toMatch(/h1\[tabindex="-1"\]:focus-visible, \.page-title:focus-visible \{ outline: none; \}/);
  });
  it("gives a touch screen 44px targets in the top bar and the menu", () => {
    const block = /@media \(pointer: coarse\) \{\s*\.icon-btn, \.cal-nav \.icon-btn \{ width: var\(--hit\); height: var\(--hit\); flex: none; \}[\s\S]*?\n\}/.exec(css)?.[0] ?? "";
    expect(block).toMatch(/\.search-btn \{ min-height: var\(--hit\); min-width: var\(--hit\); flex: none; \}/);
    expect(block).toMatch(/--row: var\(--row-cut, max\(var\(--hit\), calc\(37px \* var\(--ctl-k\)\)\)\);/);
    // The picker stays one icon box tall; the row around it is its 44px hit area
    expect(block).not.toMatch(/\.org-full \.org[^{]*\{ height: 44px; \}/);
    expect(block).toMatch(/\.org-full \.org::after \{ content: ""; position: absolute; inset: -8px 0; \}/);
    expect(block).toMatch(/\.menu-theme-switch::after \{ content: ""; position: absolute; inset: -9px 0; \}/);
  });
});

describe("the menu's two marks", () => {
  it("paint one size of ink, with the rings drawn 64/60 larger than the ink they paint", () => {
    expect(css).toMatch(/:root \{ --mark-ink: round\(calc\(30px \* var\(--ctl-k\)\), 2px\); \}/);
    expect(css).toMatch(/\.side \.ico\.mark, \.top-brand \.mark-box \{ width: var\(--mark-ink\); height: var\(--mark-ink\); \}/);
    expect(css).toMatch(/\.side \.ico\.mark svg, \.top-brand svg \{ width: calc\(var\(--mark-ink\) \* 64 \/ 60\); height: calc\(var\(--mark-ink\) \* 64 \/ 60\); margin: calc\(\(var\(--mark-ink\) - var\(--mark-ink\) \* 64 \/ 60\) \/ 2\); \}/);
  });
});

describe("Page titles stay plain", () => {
  it("carry no prompt mark in any look", () => {
    // No page title carries a "> " prefix, at any width (the site dropped it from its headings)
    expect(css + sentinel).not.toContain(".page-title::before");
  });
});


describe("touch targets", () => {
  // The design standard asks 44 by 44 for primary controls on a touch screen
  it("grows buttons and fields to 44px under a coarse pointer", () => {
    expect(shared).toMatch(/--hit: 44px;/);
    expect(css).toMatch(/@media \(pointer: coarse\) \{\n  \.btn, \.btn\.btn-sm \{ min-height: var\(--hit\); \}/);
    expect(css).toMatch(/\n  \.chip \{ min-height: var\(--hit\); \}/);
  });
});

describe("color tokens", () => {
  it("draws lifted surfaces, the dialog scrim, and ink on a colored chip from tokens", () => {
    expect(css).toMatch(/--shadow-pop:/);
    expect(css).toMatch(/--scrim:/);
    expect(css).toMatch(/--on-color:/);
    expect(css).not.toMatch(/box-shadow: 0 \d+px \d+px rgba\((0, 0, 0|16, 36, 26),/);
    expect(css).not.toMatch(/(?<![\w-])color: #fff\b/i);
    expect(css).not.toMatch(/#e5484d|#B45309|#3b82c4/i);
  });
});


describe("text fields on a touch screen", () => {
  it("are at least 16px (--t-input over --input-floor), so iOS never zooms the page when one takes focus", () => {
    expect(shared).toMatch(/--t-input: max\(var\(--input-floor[^;]*;/);
    expect(css).toMatch(/textarea, select\) \{ font-size: var\(--t-input\); \} \}/);
  });
});

// The collapsed rail on a pointer screen
describe("the mini rail", () => {
  it("shares its height among its ten rows, which keep their icons in proportion to their names", () => {
    expect(css).toContain(".side { --row: var(--row-cut, clamp(calc(37px * var(--ctl-k)), calc((100dvh - var(--demo-h, 0px) - 2 * var(--top-h) - 3 * var(--sep) - 3 * var(--sp-1)) / 10), round(calc(46px * var(--ctl-k)), 2px))); }");
  });
});

describe("the menu's site link", () => {
  it("is the wordmark alone, trimmed to cap height so the 1 sits on the row's center with the mark and the switch", () => {
    expect(readFileSync(join(__dirname, "../components/Shell.tsx"), "utf8")).not.toMatch(/<Wm \/>\.tech/);
    expect(css).toMatch(/\.side \.site-end \.lbl \{ text-box: trim-both cap alphabetic; \}/);
  });
});

describe("the menu's mark rows", () => {
  it("light as rounded pills that hug their content, like the other rows", () => {
    expect(css).toMatch(/\.side :is\(\.brand, \.site-end\)::before \{[^}]*inset: calc\(\(100% - var\(--row\)\) \/ 2\) 0;[^}]*border-radius: var\(--r-sm\)/);
    expect(css).toContain(".side.open :is(.side-head .brand, .menu-footer .site-end) { flex: 0 1 auto; width: auto; min-width: 0; }");
  });
  // Measured in a browser at every Controls size by layout/menu-fit.mjs; here, that no part has gone back to a margin of its own
  it("take their places from the menu's shared lines", () => {
    expect(css).toContain(".side .side-head .brand > .ico.mark { margin-inline: var(--mark-in) calc((var(--box) - var(--mark-ink)) / 2); }");
    expect(css).toContain(".side :is(.org-mini, .nav a, .nav button, .site-link, .who-link) > :first-child { margin-inline-start: var(--rail-in); }");
    expect(css).toContain(".side .org-full .org { padding: 0 calc(var(--rail-in) - 1px); }");
    expect(css).toMatch(/\.side :is\(\.head-acts, \.foot-acts\) \{[^}]*margin-inline-end: var\(--mark-in\); \}/);
    expect(readFileSync(join(__dirname, "../components/Shell.tsx"), "utf8")).not.toMatch(/setProperty\("--(?!row-cut")/);
  });
});

describe("the menu's dividers", () => {
  it("end at the rail only in the collapsed phone rail, so the line above report a bug spans the open menu like the others", () => {
    expect(css).toMatch(/\.shell\.mini \.side:not\(\.open\):not\(\.leaving\) :is\([^)]*\.nav > li\.sep > \.lbl\.gl, \.out-group > \.gline\) \{/);
    expect(css).not.toMatch(/\.side(\.open)? \.gline \{ width/);
  });
});

describe("tapping a row on the collapsed rail", () => {
  it("does not start the open menu's close, which left the rail's rows at the open menu's width and flush against its edge", () => {
    expect(readFileSync(join(__dirname, "../components/Shell.tsx"), "utf8")).toMatch(/if \(!side\.current\?\.classList\.contains\("open"\)\) return;/);
  });
});

describe("the rail's footer mark", () => {
  it("is as wide as the rail's buttons, so it centers in the rail with them", () => {
    expect(css).toMatch(/\.side \.ico\.site-mark \{ width: var\(--box\); height: var\(--box\); \}/);
  });
});

describe("the open menu on a short touch screen", () => {
  it("keeps its footer in view while the rows scroll", () => {
    expect(css).toMatch(/\.side\.open \.menu-footer \{ position: sticky; bottom: 0; z-index: 2; background: var\(--frame\); \}/);
  });
});

describe("the frame's lines", () => {
  it("draws the menu's edge and rules, the top bar's line, and the tab bar's line in one color", () => {
    expect(css).toContain(":root { --frame-line: var(--line-strong); }");
    expect(css.match(/var\(--frame-line\)/g)).toHaveLength(7);
    expect(css).toMatch(/\.side \.gline::before \{[^}]*background: var\(--frame-line\)/);
    expect(css).toMatch(/\.tabbar \{ box-sizing[^}]*border-top: 1px solid var\(--frame-line\)/);
  });
  it("ends the phone rail's group rules inside the rail, inset like its rows", () => {
    expect(css).toMatch(/\.out-group, \.nav > li\.sep > \.lbl\.gl, \.out-group > \.gline\) \{ width: calc\(var\(--rail\) \+ env\(safe-area-inset-left\) - 1px - var\(--padl\) - var\(--padr\)\); \}/);
  });
});

describe("the still page on an iPhone", () => {
  it("is one pixel taller than the screen, so a tap on the status bar has a document to scroll to its top", () => {
    expect(css).toMatch(/html\.body-scrolls \{ height: calc\(100% \+ 1px\); overflow-x: hidden; overscroll-behavior: none;/);
    expect(readFileSync(fileURLToPath(import.meta.resolve("@neon1llc/portal/edge")), "utf8")).toMatch(/window\.scrollTo\(0, 1\)/);
  });
});

describe("the desktop root size", () => {
  it("is set by the build (desktop-scale.mjs in @neon1llc/tokens) and nowhere here", () => {
    expect(css).not.toMatch(/(^|\})\s*(:root|html) \{[^}]*[^-]font-size:/m);
    expect(css).not.toMatch(/--view-k:/);
  });
});

describe("the menu's Sign out and Preferences", () => {
  it("take a second press, after the button has opened to say what it does", () => {
    const button = readFileSync(fileURLToPath(import.meta.resolve("@neon1llc/portal/roll-button")), "utf8");
    expect(button).toContain("if (armedAt === null) { e.currentTarget.focus({ preventScroll: true }); setArmedAt(e.timeStamp); ready?.(); return; }");
    expect(button).toContain("onMouseDown={(e) => e.preventDefault()}");
    expect(button).toMatch(/e\.timeStamp - armedAt >= SETTLE_MS/);
    for (const file of ["SignOutButton", "PreferencesButton"]) expect(readFileSync(join(__dirname, `../components/${file}.tsx`), "utf8")).toContain("<RollButton ");
    // A long name truncates; without these the menu's grid grows the row and pushes the button out of sight
    expect(css).toMatch(/\.who-row \{[^}]*min-width: 0;/);
    expect(css).toContain(".who-link .lbl { min-width: 0; overflow: hidden; text-overflow: ellipsis; }");
    // The row shows the first name only
    expect(readFileSync(join(__dirname, "../components/Shell.tsx"), "utf8")).toContain('<span className="lbl">{me.user.name.trim().split(/\\s+/)[0] || me.user.email}</span>');
    expect(readFileSync(fileURLToPath(import.meta.resolve("@neon1llc/portal/menu.css")), "utf8")).toMatch(/@media \(prefers-reduced-motion: reduce\) \{ \.roll-btn, \.roll-name \{ transition: none; \} \}/);
  });
});

describe("Neo's launcher in the portal", () => {
  it("sits on neon1.tech's opaque ground, hovered too", () => {
    expect(css).toContain(":root body:has(.shell) .n1chat-launch:not(.n1chat-light) { background: var(--neo-fill); }");
    expect(css).toMatch(/\.n1chat-launch:not\(\.n1chat-light\):hover \{ background: linear-gradient\(var\(--accent-soft\), var\(--accent-soft\)\), var\(--neo-fill\); \}/);
  });
});

describe("the end of a portal page", () => {
  it("leaves Neo's button its own room, one gap above it, on a phone and a desktop", () => {
    expect(css).toContain("--neo-clear: calc(var(--n1chat-bottom, max(var(--neo-gap), env(safe-area-inset-bottom))) + var(--neo-size) + var(--neo-gap)); padding-bottom: 0; }");
    // The room is a spacer, so the page's padding stays on the shared scale
    expect(css).toContain(".shell:not(.example) .content::after { content: \"\"; display: block; height: var(--neo-clear); }");
    expect(css).toContain(":root:has(.tabbar) { --n1chat-bottom: calc(var(--top-h) + env(safe-area-inset-bottom) + var(--neo-gap)); }");
    expect(css).not.toMatch(/\.content \{ padding-bottom: calc\(84px/);
  });
});

describe("the one row pattern", () => {
  it("puts a row's lead on line one and its details under the title, with equal padding above and below", () => {
    expect(css).toMatch(/\.rp \{ display: grid; grid-template-columns: auto minmax\(0, 1fr\) auto;[^}]*padding: var\(--sp-3\) 0;/);
    expect(css).toContain(".rp > .rp-body { display: contents; }");
    expect(css).toContain(".rp > .rp-acts:not(:has(.act)) { display: none; }");
    expect(readFileSync(join(__dirname, "../components/Files.tsx"), "utf8")).toMatch(/className=\{?[`"][^`"]*\brp\b/);
  });
  it("sets People as the Projects table, with its own columns and one line a person on a phone", () => {
    expect(css).toContain(".ptable.people { grid-template-columns:");
    expect(readFileSync(join(__dirname, "../pages/People.tsx"), "utf8")).toContain('className="ptable people"');
  });
  it("keeps a round action's footprint fixed and grows its name leftward over its neighbors", () => {
    expect(css).toMatch(/\.act-slot \{[^}]*width: var\(--act-h\); height: var\(--act-h\);/);
    expect(css).toMatch(/\.act \{[^}]*position: absolute; inset-block-start: 0; inset-inline-end: 0;/);
    expect(css).toMatch(/\.act\.open \{[^}]*box-shadow: var\(--shadow-pop\)/);
    expect(css).toContain("@media (pointer: coarse) { .act-slot { --act-h: var(--hit); } }");
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[^\n]*\.act-l/);
  });
  it("scrolls a wide table sideways with the shared edge shadow", () => {
    expect(css).toContain(".scroll-x-block { white-space: normal; max-width: 100%; }");
    expect(readFileSync(join(__dirname, "../components/ScrollX.tsx"), "utf8")).toContain('role="region"');
  });
});

describe("the open dropdown list", () => {
  it("marks only the chosen row (accent text, bold, a rule under it), never the first choice", () => {
    expect(css).not.toMatch(/option:first-child/);
    expect(css).toMatch(/select option:checked \{ color: var\(--accent\); font-weight: 600; background-image: linear-gradient\(var\(--accent\), var\(--accent\)\);/);
    expect(css).toMatch(/\.signin select option:checked \{[^}]*background-image: linear-gradient/);
    expect(css).toMatch(/\.signin\.awake select option:checked \{[^}]*background-image: linear-gradient/);
  });
  it("insets a row so its text lines up with the closed field's text", () => {
    expect(css).toMatch(/select option \{ --opt-in: calc\(var\(--sp-3\) - var\(--sp-1\)\); padding: var\(--sp-2\) var\(--opt-in\);/);
  });
  it("gives each row of the list a 44px hit area on touch", () => {
    expect(css).toMatch(/@media \(pointer: coarse\) \{ select option \{ min-height: 44px;/);
  });
});

describe("Home's calendar days on touch", () => {
  it("are 44px tall on a coarse pointer and take half the gap each side, while a sparse month stays 24px for a mouse", () => {
    expect(css).toContain(".strip.month.sparse .day { min-height: var(--tap);");
    expect(css).toContain("  .strip.month .day, .strip.month.sparse .day { min-height: var(--hit); }");
    expect(css).toContain('  .strip.month .day:not(.blank)::after { content: ""; position: absolute; inset: calc(var(--sp-1) / -2); }');
  });
});

describe("small print joins", () => {
  it("starts a proposal revision's line in Files with its key, not a dot, since the gap already separates it from the title", () => {
    const src = readFileSync(join(__dirname, "../pages/Documents.tsx"), "utf8");
    expect(src).not.toMatch(/>· \{r\.key\}/);
    expect(src).toContain("{dots(r.key, `issued ");
  });
});

describe("Work's layout switch", () => {
  const work = readFileSync(join(__dirname, "../work/work.css"), "utf8");
  it("sizes its names by the bar, not the window, so it never runs past the bar with or without the rail", () => {
    expect(work).toContain(".wk-bar { container: wk-bar / inline-size; }");
    // Wider than the five names in mono (556px) and than the longest pressed one, Spreadsheet (332px on touch, under 21rem)
    expect(work).toMatch(/@container wk-bar \(max-width: 36rem\) \{\s*\.wk-layouts button:not\(\[aria-pressed="true"\]\) span \{ position: absolute;/);
    expect(work).toMatch(/@container wk-bar \(max-width: 22\.3rem\) \{\s*\.wk-layout \{ display: inline-flex; \}\s*\.wk-bar \.wk-layouts \{ display: none; \}/);
  });
});

describe("Home's wait", () => {
  // Home's placeholders sit in the grid's own tile and body, so a card swaps in over its box; nothing in them moves
  it("draws the wait as the grid itself, with no height of its own and nothing animated", () => {
    expect(css).not.toMatch(/\.hg-wait\s*\{[^}]*min-height/);
    expect(css).toContain(".hg-wait .tile-body > .card { animation: none; }");
    const wait = readFileSync(join(__dirname, "../components/HomeWait.tsx"), "utf8");
    expect(wait).toContain('className="hg hg-wait"');
    expect(wait).toContain('className="tile"');
    expect(wait).toContain('className="tile-body"');
    expect(wait).not.toMatch(/\b(animation|transition|keyframes)\b/);
    expect(wait).toContain("const first = cells.filter((c) => c.y === 0);");
    // Neo's room under the page (the .content::after spacer) waits below the fold while a page or Home loads, so it
    // never crosses the screen when the content draws (it was the layout shift on the operator's Home)
    expect(css).toContain('.shell:not(.example) .page-in:is(:empty, :has(> [aria-busy="true"]:only-child)) { min-height: 100dvh; }');
    expect(wait).toContain("height: Math.max(fold, ...tiles.map((t) => t.h))");
    expect(wait).toMatch(/TYPICAL: Record<"wide" \| "tablet" \| "phone"/);
    expect(wait).toMatch(/wide: \{[^}]+\},\s*tablet: \{[^}]+\},\s*phone: \{/);
  });
});

describe("the sign-in page", () => {
  it("keeps a browser that forces Dark Reader off the page", () => {
    expect(readFileSync(join(import.meta.dirname, "../../index.html"), "utf8")).toContain('<meta name="darkreader-lock" />');
  });
  it("pulses the rings for exactly as long as Shell waits for them", () => {
    const shell = readFileSync(join(import.meta.dirname, "../components/Shell.tsx"), "utf8");
    const pulse = Number(/PULSE = (\d+)/.exec(shell)?.[1]);
    const run = Number(/ring-play ([\d.]+)s/.exec(css)?.[1]), last = Number(/word\.pulse \.rings circle:nth-child\(4\) \{ animation-delay: ([\d.]+)s/.exec(css)?.[1]);
    expect(pulse).toBe(Math.round((run + last) * 1000));
  });
});
