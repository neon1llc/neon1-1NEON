// layout/sweep.mjs - Every combination of the controls above a board or a list, and every control in every state.
//   filters: each phase, health, sort, search, archive choice, and board layout together, on phones, with and without the icon
//     rail. The cards must be the right ones, whole, and within reach, and one button must clear it all.
//   controls: each field, dropdown, and button on every screen keeps its size, border, and corners when focused and open, its
//     focus ring is not cut off, and a dropdown's list holds choices only, with the mark on the one that is picked.
//   zoom: each board at each percent, by menu, buttons, pinch, trackpad, and drag.
// Usage: npm run layout:sweep -- [--part filters,controls,zoom] [--screens iphone,phone] [--look matrix-dark] [--only <regex>]


import { parseArgs } from "node:util";
import { CASES } from "./cases.mjs";
import { open, person, SCREENS, serve } from "./harness.mjs";


const { values: args } = parseArgs({ options: { part: { type: "string" }, screens: { type: "string" }, look: { type: "string" }, only: { type: "string" } } });
const parts = (args.part ?? "filters,controls,zoom").split(",");
const only = args.only ? new RegExp(args.only) : /./;
const look = args.look ?? "sentinel-light";
const windows = (some) => args.screens?.split(",") ?? some;
const site = await serve();
const findings = new Map();
let states = 0;
const add = (rule, detail, where) => { const key = `${rule} | ${detail}`; const was = findings.get(key); if (was) was.n++; else findings.set(key, { rule, detail, where, n: 1 }); };
const frame = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const find = (name) => CASES.find((c) => c.name === name) ?? (() => { throw new Error(`no case ${name}`); })();


// ---- In the page ----

// What is shown, and what is wrong with it. `board` is the box that pans
function read() {
  const out = [], box = (el) => el.getBoundingClientRect(), E = 0.75;
  const seen = (el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const all = (s, root = document) => [...root.querySelectorAll(s)].filter(seen);
  const boards = all(".board, .wk-bd");
  const cards = all(".pcard, .ptr:not(.head), .wk-card");
  const name = (c) => c.querySelector("a.name, a.ptr-link, .item-open, .wk-title")?.textContent.trim() ?? "";
  if (document.documentElement.scrollWidth > innerWidth + E || document.body.scrollWidth > innerWidth + E) out.push(["sideways", "the page scrolls sideways"]);

  // A card shows its name and its facts whole, inside its own edges. A long reason may end in dots if its title has the rest
  for (const c of cards) {
    const r = box(c);
    if (!name(c)) out.push(["no-name", "a card has no name"]);
    for (const t of c.querySelectorAll(".k, .k > *, .name, .s, .t, .meta, .meta > *, .ptr-facts > *, .tag, .item-open, .wk-title, .wk-facts > *")) {
      if (!seen(t) || t.closest(".row-menu")) continue;
      const q = box(t);
      if (!q.width) continue;
      if (q.left < r.left - E || q.right > r.right + E || q.top < r.top - E || q.bottom > r.bottom + E) out.push(["past-card", `${t.className || t.tagName} runs past its card`]);
      if (getComputedStyle(t).overflowX !== "visible" && t.scrollWidth > t.clientWidth + 1 && !t.title) out.push(["cut-text", `${t.className || t.tagName} is cut off`]);
    }
  }

  // Every column of a board can be brought whole into its window, and the window is on the screen
  for (const b of boards) {
    const zoom = +(b.style.getPropertyValue("--zoom") || 1), was = [b.scrollLeft, b.scrollTop], w = box(b);
    if (w.left < -E || w.right > innerWidth + E) out.push(["board-off-screen", "the board runs past the screen"]);
    const strips = new Set();
    for (const col of b.querySelectorAll(".col, [data-col], .wk-bd-col")) {
      if (!seen(col)) continue;
      const label = col.querySelector("h2, h3")?.textContent.trim() ?? "";
      if (col.matches(".empty")) strips.add(Math.round(box(col).width));
      if (zoom <= 1 && box(col).width > w.width + E) { out.push(["column-too-wide", `a column is ${Math.round(box(col).width)}px in a ${Math.round(w.width)}px board`]); continue; }
      if (zoom > 1) continue;
      b.scrollLeft += box(col).left - w.left;
      const q = box(col);
      if (q.left < w.left - 1 || q.right > w.right + 1) out.push(["column-out-of-reach", `"${label}" can't be brought whole into the board`]);
    }
    if (strips.size > 1) out.push(["uneven-strips", `empty columns are ${[...strips].join(" and ")}px wide`]);
    // At the far end, the last card is clear of the chat button
    b.scrollLeft = b.scrollWidth; b.scrollTop = b.scrollHeight;
    const page = document.documentElement.classList.contains("body-scrolls") ? document.body : document.scrollingElement, at = page.scrollTop;
    page.scrollTop = page.scrollHeight;
    const chat = all(".n1chat-launch").map(box).find((r) => r.width);
    if (chat) for (const c of b.querySelectorAll(".pcard, .wk-card")) {
      const q = box(c), x = Math.min(q.right, chat.right) - Math.max(q.left, chat.left), y = Math.min(q.bottom, chat.bottom) - Math.max(q.top, chat.top);
      if (x > 1 && y > 1) out.push(["under-chat", "the chat button covers a card at the board's end"]);
    }
    page.scrollTop = at;
    [b.scrollLeft, b.scrollTop] = was;
  }

  // A filter's button says its title while it filters nothing, and its choice once it does; the list never holds the title
  const picks = all(".filters select, .zoom select").map((s) => {
    const title = s.querySelector("button")?.textContent.trim(), chosen = s.selectedOptions[0];
    const rows = [...s.options].filter((o) => !o.hidden).map((o) => o.textContent.trim());
    if (title && rows.includes(title)) out.push(["title-as-choice", `"${title}" is both the title and a row of its list`]);
    if (!title && chosen?.textContent.trim() === s.getAttribute("aria-label")) out.push(["title-as-choice", `"${s.getAttribute("aria-label")}" is a row of its own list, marked as if it were a choice`]);
    const c = getComputedStyle(s);
    return { label: s.getAttribute("aria-label"), on: s.hasAttribute("data-on"), shape: [c.borderTopWidth, c.borderRadius, Math.round(box(s).height)].join(" "), words: title ?? chosen?.textContent.trim() };
  });
  // One line of controls is one height, one border, and one corner
  const shapes = new Set([...picks.filter((p) => p.label !== "Zoom").map((p) => p.shape), ...all(".filters .chip, .filters input[type=search]").map((s) => { const c = getComputedStyle(s); return [c.borderTopWidth, c.borderRadius, Math.round(box(s).height)].join(" "); })]);
  if (shapes.size > 1) out.push(["uneven-controls", `the filter line has ${shapes.size} shapes: ${[...shapes].join(" / ")}`]);
  const clear = all(".filter-clear").map(box)[0];
  return {
    out,
    ids: all(".pcard a.name, .ptr a.ptr-link, a.tl-link").map((a) => a.getAttribute("href").split("/projects/")[0].split("/").at(-1) + "/" + a.getAttribute("href").split("/projects/")[1]).sort(),
    work: all(".wk-card, .wk-row").length,
    empty: all(".empty-state, .empty").some((e) => /No project matches/.test(e.textContent) && e.querySelector("button")),
    blank: all("main *").filter((e) => !e.children.length && e.textContent.trim() && !e.closest(".page-head, .filter-bar")).length === 0,
    clear: clear ? (clear.left >= 0 && clear.right <= innerWidth ? "shown" : "off screen") : "none",
    picks,
  };
}


// ---- Filters ----

// Lists and boards the filter sweep visits; `by` marks a board
const PLACES = [
  { name: "operator-all-projects" }, { name: "operator-all-projects-board", by: true },
  { name: "operator-projects", more: true }, { name: "operator-projects-board", by: true, search: true }, { name: "operator-projects-timeline" },
  // Neil Dojj keeps the icon rail
  { name: "admin-projects", more: true }, { name: "admin-projects-board", by: true, search: true },
];

// Every filter combination on each place, on one screen
async function filters(screen) {
  const browser = await SCREENS[screen].engine.launch();
  await Promise.all([0, 1, 2].map(async (lane) => {
    for (const place of PLACES.filter((p, i) => i % 3 === lane && only.test(p.name))) {
      const c = find(place.name), page = await person(browser, screen, look, c.as);
      page.setDefaultTimeout(5000);
      await open(page, site.base, c);
      const choices = (label) => page.locator(`select[aria-label="${label}"]`).evaluateAll((s) => s.flatMap((x) => [...x.options].filter((o) => !o.hidden).map((o) => o.value)));
      // Safari allows 100 changes of address in 10 seconds, and a filter is kept in the address
      const set = {};
      const pick = async (label, value) => {
        if (set[label] === value) return;
        await page.locator(`select[aria-label="${label}"]`).first().selectOption(value);
        // Router transitions may commit after the native select changes; wait for its rendered filter mark
        await page.waitForFunction(([label, value]) => {
          const select = document.querySelector(`select[aria-label="${label}"]`);
          return select?.value === value && select.hasAttribute("data-on") === (value !== (label === "Sort by" ? "stage" : "all"));
        }, [label, value], { timeout: 5000 });
        set[label] = value;
        if (SCREENS[screen].engine.name() === "webkit" && label !== "Sort by") await page.waitForTimeout(105);
      };
      const check = async (where) => {
        await frame(page); states++;
        const got = await page.evaluate(read);
        for (const [rule, detail] of got.out) add(rule, detail, where);
        for (const p of page.problems.splice(0)) add("page-problem", p, where);
        return got;
      };
      const phases = await choices("Phase"), healths = await choices("Health");
      if (!phases.length) { add("no-filters", "the view has no filters, though a link to it can carry one", `${place.name} ${screen}`); await check(place.name); await page.context().close(); continue; }
      const ways = place.by ? ["Phases", "Lanes"] : [""];
      for (const way of ways) {
        const at = `${place.name} ${screen}${way && ` ${way}`}`;
        if (way) { const b = page.locator(".switch button", { hasText: new RegExp(`^${way}$`) }); if (await b.count()) await b.first().click(); else continue; }
        const rest = await check(at);
        if (rest.clear !== "none") add("clear", "Clear shows while nothing is filtered", at);
        // Alone, each filter sorts the projects into groups; together they must give what both groups hold
        const alone = { Phase: {}, Health: {} };
        for (const [label, values] of [["Phase", phases], ["Health", healths]]) {
          for (const v of values) { await pick(label, v); alone[label][v] = new Set((await check(`${at}, ${label} ${v}`)).ids); }
          await pick(label, "all");
          const parts = values.filter((v) => v !== "all").flatMap((v) => [...alone[label][v]]);
          if (parts.length !== new Set(parts).size) add("wrong-cards", `a project is under two choices of ${label}`, at);
          if (label === "Phase" && parts.length !== rest.ids.length) add("wrong-cards", `the phases hold ${parts.length} projects of ${rest.ids.length}`, at);
        }
        const sorts = place.more ? await choices("Sort by") : [""];
        for (const sort of sorts.length ? sorts : [""]) {
          if (sort) await pick("Sort by", sort);
          for (const ph of phases) for (const he of healths) {
            await pick("Phase", ph); await pick("Health", he);
            const where = `${at}, ${ph}, ${he}${sort && `, ${sort}`}`, got = await check(where);
            const want = rest.ids.filter((id) => alone.Phase[ph].has(id) && alone.Health[he].has(id));
            if (want.join() !== got.ids.join()) add("wrong-cards", "the two filters together show other projects than they share", `${where}: ${got.ids.length} for ${want.length}`);
            if (!want.length && !got.empty) add("no-empty-state", got.blank ? "nothing matches and the page is blank" : "nothing matches and the page does not say so", where);
            const on = ph !== "all" || he !== "all";
            if ((got.clear === "shown") !== on) add("clear", `Clear is ${got.clear} with ${on ? "a filter on" : "no filter on"}`, where);
            for (const p of got.picks) if (p.label !== "Zoom" && p.label !== "Sort by" && p.on !== ((p.label === "Phase" ? ph : he) !== "all")) add("mark", `${p.label} ${p.on ? "looks on and is not" : "is on and does not look it"}`, where);
          }
          // One press clears both
          const clear = page.locator(".filter-clear");
          await pick("Phase", phases.at(-1)); await pick("Health", healths.at(1));
          if (await clear.count()) {
            await (SCREENS[screen].touch ? clear.tap() : clear.click()); set.Phase = set.Health = "all";
            // A tap reaches the page a moment later on a slow machine; what it cleared is read once the button has gone
            await clear.waitFor({ state: "detached", timeout: 3000 }).catch(() => {});
            const got = await check(`${at}, cleared`);
            if (got.ids.join() !== rest.ids.join()) add("clear", "Clear does not bring every project back", at);
            if (!(await page.evaluate(() => document.activeElement?.matches(".filters select")))) add("clear", "Clear leaves the keyboard nowhere", at);
          } else { await pick("Phase", "all"); await pick("Health", "all"); }
        }
        if (place.more || place.search) {
          const type = async (words) => {
            const field = page.locator('input[type="search"][aria-label="Search projects"]');
            if (!(await field.count())) await page.locator(".filter-search").click();
            await field.first().fill(words);
          };
          for (const words of ["log", "zzz"]) for (const he of healths) { await type(""); await page.keyboard.press("Escape"); await pick("Health", he); await type(words); const got = await check(`${at}, "${words}", ${he}`); if (!got.ids.length && !got.empty) add("no-empty-state", "nothing matches and the page does not say so", `${at}, "${words}", ${he}`); }
          await type(""); await page.keyboard.press("Escape"); await pick("Health", "all");
        }
        const archived = page.locator(".filters .chip", { hasText: "Archived" });
        if (await archived.count()) { await archived.click(); const got = await check(`${at}, archived`); if (got.clear !== "shown") add("clear", "Clear is missing while Archived is on", at); await archived.click(); }
      }
      await page.context().close();
    }
  }));
  // The Work board and list: every way to group and order them
  if (only.test("work")) for (const name of ["operator-work-board", "operator-work-list", "admin-work-board"]) {
    const c = find(name), page = await person(browser, screen, look, c.as);
    page.setDefaultTimeout(5000);
    await open(page, site.base, c);
    await page.locator(".wk-display button").first().click();
    const [group, order] = [page.locator(".wk-disp select").nth(0), page.locator(".wk-disp select").nth(1)];
    const values = (l) => l.evaluate((s) => [...s.options].map((o) => o.value));
    const orders = await values(order);
    let base;
    for (const g of await values(group)) for (const o of g === "status" ? orders : orders.slice(0, 2)) {
      await group.selectOption(g); await order.selectOption(o); await frame(page); states++;
      const got = await page.evaluate(read), where = `${name} ${screen}, ${g} by ${o}`;
      for (const [rule, detail] of got.out) add(rule, detail, where);
      for (const p of page.problems.splice(0)) add("page-problem", p, where);
      // A list without groups folds its finished work away, so the count to hold is the one by state
      if (g === "status") base ??= got.work;
      if (!got.work || (g === "status" && got.work !== base)) add("wrong-cards", `${got.work} cards of ${base}`, where);
    }
    await page.context().close();
  }
  await browser.close();
}


// ---- Controls ----

// The shape a control must keep in every state
const shape = (el) => {
  const c = getComputedStyle(el), r = el.getBoundingClientRect();
  return { fill: c.backgroundColor, size: `${r.width.toFixed(1)}x${r.height.toFixed(1)}`, border: ["Top", "Right", "Bottom", "Left"].map((s) => c[`border${s}Width`]).join(" "), corners: ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((s) => c[`border${s}Radius`]).join(" ") };
};

// Focus each control as the keyboard does, and compare
function focusAll(shapeSrc) {
  const shapeOf = eval(shapeSrc), out = [];
  const name = (el) => (el.getAttribute("aria-label") ?? el.labels?.[0]?.textContent ?? el.textContent).trim().replace(/\s+/g, " ").slice(0, 40);
  const kind = (el) => `${el.tagName.toLowerCase()}${[...el.classList].slice(0, 2).map((c) => `.${c}`).join("")}`;
  const set = [...document.querySelectorAll("a[href], button, input, select, textarea, summary, [tabindex='0']")].filter((el) => !el.disabled && !el.closest("[inert], .demo-bar, .n1chat, .n1chat-launch, .sr, .skip") && !(el.parentElement?.matches("select")) && el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && el.getBoundingClientRect().width > 2);
  document.activeElement?.blur();
  const style = document.createElement("style"); style.textContent = "*, *::before, *::after { transition: none !important; animation: none !important; }"; document.head.append(style);
  for (const el of set) {
    delete document.documentElement.dataset.keys;
    const rest = shapeOf(el);
    document.documentElement.dataset.keys = "";
    el.focus({ preventScroll: true });
    if (document.activeElement !== el) continue;
    const on = shapeOf(el), c = getComputedStyle(el);
    // Words alone have no corners to keep: the ring around them is the only shape there is
    const boxed = !/(^| )0px/.test(rest.border) || !/, 0\)$/.test(rest.fill);
    for (const k of ["size", "border", ...(boxed ? ["corners"] : [])]) if (rest[k] !== on[k]) out.push(["focus-reshapes", `${kind(el)}: ${k} ${rest[k]} becomes ${on[k]}`, name(el)]);
    // A ring drawn outside the control needs room inside whatever clips it
    const ring = c.outlineStyle === "none" || /, 0\)$|transparent/.test(c.outlineColor) ? 0 : parseFloat(c.outlineOffset) + parseFloat(c.outlineWidth);
    if (ring > 0.5) for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p);
      if (o.overflowX === "visible" && o.overflowY === "visible") { if (["fixed", "sticky"].includes(o.position)) break; continue; }
      el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" });
      const r = el.getBoundingClientRect(), q = p.getBoundingClientRect(), need = Math.min(ring, 2);
      const sides = [["top", r.top - q.top], ["bottom", q.bottom - r.bottom], ["left", r.left - q.left], ["right", q.right - r.right]].filter(([side, gap]) => (/left|right/.test(side) ? o.overflowX : o.overflowY) !== "visible" && gap < need - 0.5 && gap > -2);
      if (sides.length) out.push(["ring-cut-off", `${kind(el)}: no room for its ring at the ${sides.map(([s]) => s).join(", ")} in ${kind(p)}`, name(el)]);
      if (o.overflowX !== "visible" && o.overflowY !== "visible") break;
    }
  }
  document.activeElement?.blur(); delete document.documentElement.dataset.keys; style.remove();
  return { out, n: set.length };
}

// Every control above a board or list, in every state, on one screen
async function controls(screen) {
  const browser = await SCREENS[screen].engine.launch(), touch = !!SCREENS[screen].touch;
  const queue = CASES.filter((c) => only.test(c.name)), src = `(${shape.toString()})`;
  await Promise.all([0, 1, 2].map(async () => {
    const pages = new Map();
    for (let c = queue.shift(); c; c = queue.shift()) {
      if (!pages.has(c.as)) { const p = await person(browser, screen, look, c.as); p.setDefaultTimeout(4000); pages.set(c.as, p); }
      const page = pages.get(c.as), at = `${c.name} ${screen}`;
      try {
        await open(page, site.base, c);
        // Open every dropdown by a press, as a person does
        const n = await page.locator("select").count();
        for (let i = 0; i < n; i++) {
          const s = page.locator("select").nth(i);
          if (!(await s.isVisible()) || (await s.isDisabled()) || (await s.evaluate((el) => !!el.closest("[inert], .n1chat")))) continue;
          await s.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }));
          // A window over the page keeps its dropdowns out of reach, as it should
          if (await s.evaluate((el) => { const r = el.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!document.querySelector("[aria-modal='true'], dialog[open], .bell-list") && !el.contains(hit); })) continue;
          const rest = await s.evaluate(shape);
          await (touch ? s.tap({ timeout: 15000 }) : s.click({ timeout: 15000 })); await page.waitForTimeout(60); states++;
          const on = await s.evaluate(shape);
          const label = await s.evaluate((el) => el.getAttribute("aria-label") ?? el.labels?.[0]?.childNodes[0]?.textContent.trim() ?? el.id);
          for (const k of ["size", "border", "corners"]) if (rest[k] !== on[k]) add("open-reshapes", `"${label}": ${k} ${rest[k]} becomes ${on[k]}`, at);
          const list = await s.evaluate((el) => {
            const rows = [...el.options].filter((o) => !o.hidden && o.checkVisibility()), boxes = rows.map((o) => o.getBoundingClientRect()).filter((r) => r.height), title = el.querySelector("button")?.textContent.trim();
            const picked = el.selectedOptions[0], marks = rows.filter((o) => getComputedStyle(o).backgroundImage !== "none");
            return {
              open: el.matches(":open"), rows: rows.map((o) => o.textContent.trim()), title, marks: marks.map((o) => o.textContent.trim()), picked: picked && !picked.hidden ? picked.textContent.trim() : undefined,
              prompt: rows.filter((o) => o.value === "" && /^(choose|select|pick|add|\+)|…$/i.test(o.textContent.trim())).map((o) => o.textContent.trim()),
              bold: rows.filter((o) => +getComputedStyle(o).fontWeight >= 600).length, side: boxes.some((r) => r.left < 0 || r.right > innerWidth + 1), turn: getComputedStyle(el, "::picker-icon").transform,
            };
          });
          if (!list.open) add("did-not-open", `"${label}" does not open`, at);
          if (list.title && list.rows.includes(list.title)) add("title-as-choice", `"${list.title}" is the title and a row of the list`, at);
          if (!list.title && list.rows[0] === label) add("title-as-choice", `"${label}" is a row of its own list`, at);
          for (const p of list.prompt) add("title-as-choice", `"${p}" is a prompt shown as a choice`, at);
          if (list.marks.join() !== (list.picked ?? "")) add("mark", `"${label}" marks ${list.marks.join(", ") || "nothing"} and ${list.picked ?? "nothing"} is picked`, at);
          if (list.bold > list.marks.length) add("mark", `"${label}" draws ${list.bold} rows bold`, at);
          if (list.side) add("list-off-screen", `"${label}" opens past the screen's edge`, at);
          if (!["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(list.turn)) add("arrow", `"${label}": the browser turns the arrow itself`, at);
          await page.keyboard.press("Escape"); await page.waitForTimeout(30);
          const after = await s.evaluate(shape);
          for (const k of ["size", "border", "corners"]) if (rest[k] !== after[k]) add("close-reshapes", `"${label}": ${k} ${rest[k]} becomes ${after[k]}`, at);
        }
        const { out, n: count } = await page.evaluate(focusAll, src);
        states += count;
        for (const [rule, detail, who] of out) add(rule, detail, `${at} "${who}"`);
        for (const p of page.problems.splice(0)) add("page-problem", p, at);
      } catch (e) { add("sweep-failed", `${e.message.split("\n")[0]} ${/<[^>]*> (from .* )?intercepts/.exec(e.message)?.[0].slice(0, 90) ?? ""}`, at); }
    }
    for (const p of pages.values()) await p.context().close();
  }));
  await browser.close();
}


// ---- Zoom ----

// The boards the zoom sweep checks
const BOARDS = ["operator-all-projects-board", "operator-projects-board", "admin-projects-board", "operator-work-board", "admin-work-board"];

// Zoom each board in and out, by control and by gesture, on one screen
async function zoom(screen) {
  const browser = await SCREENS[screen].engine.launch(), touch = !!SCREENS[screen].touch;
  for (const name of BOARDS.filter((b) => only.test(b))) {
    const c = find(name), at = `${name} ${screen}`, page = await person(browser, screen, look, c.as);
    page.setDefaultTimeout(5000);
    await open(page, site.base, c);
    if (!(await page.locator(".board-in, .wk-bd-in").count())) { add("zoom", "the board has no zoom", at); await page.context().close(); continue; }
    const work = name.includes("work"), inPanel = work && (await page.locator(".wk-line > .zoom").isHidden());
    const panel = async (on) => { if (inPanel && (await page.locator(".wk-disp").isVisible()) !== on) { if (on) await page.locator(".wk-display button").first().click(); else await page.keyboard.press("Escape"); await page.waitForTimeout(100); } };
    const menu = page.locator(inPanel ? ".wk-disp .zoom select" : ".zoom select").first();
    const now = () => page.evaluate(() => { const b = document.querySelector(".board, .wk-bd"); return { z: +b.style.getPropertyValue("--zoom"), left: b.scrollLeft, top: b.scrollTop, wide: b.scrollWidth, room: b.clientWidth, tall: getComputedStyle(b).maxHeight === "none" ? 0 : b.clientHeight, page: (document.documentElement.classList.contains("body-scrolls") ? document.body : document.scrollingElement).scrollTop }; });
    const lines = () => page.evaluate(() => [...document.querySelectorAll(".pcard .name, .wk-card .item-open")].map((n) => Math.round(n.offsetHeight / parseFloat(getComputedStyle(n).lineHeight))).join());
    const check = async (where) => { await frame(page); states++; const got = await page.evaluate(read); for (const [rule, detail] of got.out) add(rule, detail, where); for (const p of page.problems.splice(0)) add("page-problem", p, where); };
    const wrap = await lines(), text = await page.evaluate(() => { const n = document.querySelector(".pcard .name, .wk-card .item-open"); return n ? parseFloat(getComputedStyle(n).fontSize) : 0; });

    // The menu: every percent, then Fit, then back
    for (const v of ["50", "75", "125", "150", "200", "fit", "100"]) {
      await panel(true); await menu.selectOption(v); await panel(false); await frame(page);
      const s = await now(), where = `${at} at ${v}`;
      if (v !== "fit" && Math.abs(s.z - v / 100) > 0.001) add("zoom", `the menu's ${v}% gives ${s.z * 100}%`, where);
      if (v === "fit" && s.wide > s.room + 1) add("zoom", `Fit leaves ${s.wide - s.room}px of columns out of sight`, where);
      // Names drawn under 8px are not for reading, and Safari rounds such small letters
      if (s.z >= 0.5 && text * s.z >= 8 && await lines() !== wrap) add("zoom", "zooming breaks a name over other lines", where);
      const words = await menu.evaluate((m) => m.selectedOptions[0].textContent).catch(() => `${Math.round(s.z * 100)}%`);
      if (parseInt(words, 10) !== Math.round(s.z * 100)) add("zoom", `the menu says ${words} at ${Math.round(s.z * 100)}%`, where);
      await check(where);
      // A card's menu opens at its own size, inside the board
      const more = page.locator(".pcard .row-menu-btn, .wk-card .row-menu-btn").first();
      if (await more.count()) {
        await more.evaluate((m) => m.scrollIntoView({ block: "center", inline: "center", behavior: "instant" }));
        await more.evaluate((m) => m.click()); await page.waitForTimeout(80);
        const size = await page.evaluate(() => { const l = [...document.querySelectorAll(".row-menu-list")].find((x) => x.checkVisibility()); if (!l) return null; const b = l.querySelector("button, a"), r = l.getBoundingClientRect(); return { text: Math.round(b.getBoundingClientRect().height / b.offsetHeight * 100), left: r.left, right: r.right }; });
        if (!size) add("zoom", "a card's menu does not open", where);
        else { if (Math.abs(size.text - 100) > 2) add("zoom", `a card's menu is drawn at ${size.text}%`, where); if (size.left < -1 || size.right > page.viewportSize().width + 1) add("zoom", "a card's menu runs off the screen", where); }
        await page.keyboard.press("Escape"); await page.waitForTimeout(60);
      }
    }

    // Gestures: what is under the fingers stays there
    const board = await page.locator(".board, .wk-bd").first().evaluate((b) => { b.scrollIntoView({ block: "start", behavior: "instant" }); b.scrollLeft = 60; const r = b.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: Math.min(r.bottom, innerHeight) - r.top }; });
    const px = board.x + board.w / 2, py = board.y + board.h / 2;
    // The place on the sheet under a point: which card or column, and how far into it
    const place = ([x, y]) => { const el = document.elementsFromPoint(x, y).find((e) => e.matches(".pcard, .wk-card, .col, [data-col], .wk-bd-col")); const r = el?.getBoundingClientRect(); return el && { el: [...document.querySelectorAll(".pcard, .wk-card, .col, [data-col], .wk-bd-col")].indexOf(el), fx: (x - r.left) / r.width, fy: (y - r.top) / r.height, w: r.width, h: r.height }; };
    const held = async (what, do_) => {
      const was = await page.evaluate(place, [px, py]), before = await now();
      await do_(); await frame(page); await page.waitForTimeout(60);
      const after = await now();
      if (Math.abs(after.z - before.z) < 0.01) { add("zoom", `${what} does not zoom`, at); return; }
      if (!was) return;
      const drift = await page.evaluate(([x, y, w]) => { const el = document.querySelectorAll(".pcard, .wk-card, .col, [data-col], .wk-bd-col")[w.el], r = el.getBoundingClientRect(); return { x: Math.round(r.left + w.fx * r.width - x), y: Math.round(r.top + w.fy * r.height - y) }; }, [px, py, was]);
      // At the sheet's edges the board cannot scroll further, so the point may move
      const edgeX = after.left <= 1 || after.left >= after.wide - after.room - 1;
      if (Math.abs(drift.x) > 3 && !edgeX) add("zoom", `${what} slides the board ${drift.x}px sideways under the fingers`, at);
    };
    if (touch) {
      const fingers = (type, gap, dx = 0) => page.evaluate(([t, x, y, g, d]) => {
        const at = t === "touchend" ? [] : [{ clientX: x - g / 2 + d, clientY: y }, { clientX: x + g / 2 + d, clientY: y }];
        const e = new Event(t, { bubbles: true, cancelable: true }); Object.defineProperty(e, "touches", { value: at });
        (document.elementFromPoint(x, y) ?? document.body).dispatchEvent(e); return e.defaultPrevented;
      }, [type, px, py, gap, dx]);
      await held("a pinch out", async () => { await fingers("touchstart", 80); for (const g of [90, 110, 130]) if (!(await fingers("touchmove", g))) add("zoom", "the browser takes the pinch for itself", at); await fingers("touchend", 0); });
      await held("a pinch in", async () => { await fingers("touchstart", 160); for (const g of [130, 100, 70]) await fingers("touchmove", g); await fingers("touchend", 0); });
      const z = (await now()).z;
      await fingers("touchstart", 100); await fingers("touchmove", 100 * 1.03 / z); await fingers("touchend", 0); await page.waitForTimeout(260); await frame(page);
      if ((await now()).z !== 1) add("zoom", `letting go near 100% stays at ${(await now()).z * 100}%`, at);
      const touchAction = await page.locator(".board, .wk-bd").first().evaluate((b) => getComputedStyle(b).touchAction);
      if (!/pan-x/.test(touchAction) || !/pan-y/.test(touchAction)) add("zoom", `one finger can't pan freely: ${touchAction}`, at);
    } else {
      await page.mouse.move(px, py);
      const wheel = (dy, keys = { ctrlKey: true }) => page.evaluate(([x, y, d, k]) => { const e = new WheelEvent("wheel", { bubbles: true, cancelable: true, clientX: x, clientY: y, deltaY: d, ...k }); (document.elementFromPoint(x, y) ?? document.body).dispatchEvent(e); return e.defaultPrevented; }, [px, py, dy, keys]);
      await held("a trackpad pinch out", async () => { for (let i = 0; i < 6; i++) if (!(await wheel(-10))) add("zoom", "the browser takes the pinch for itself", at); });
      if (await wheel(40, {})) add("zoom", "a plain wheel no longer scrolls", at);
      // Drag the empty space
      const free = await page.evaluate(() => { const b = document.querySelector(".board, .wk-bd"), r = b.getBoundingClientRect(); b.scrollLeft = 80; for (let y = Math.min(r.bottom, innerHeight) - 12; y > r.top; y -= 12) for (let x = r.left + 40; x < r.right - 220; x += 16) { const e = document.elementFromPoint(x, y); const free = (e) => e && b.contains(e) && !e.closest("a, button, input, select, [data-card], [data-id], .row-menu"); if (free(e) && free(document.elementFromPoint(x + 60, y))) return [x, y]; } return null; });
      if (free && (await page.locator("[data-pans]").count())) {
        const a = await now(); await page.mouse.move(free[0] + 60, free[1]); await page.mouse.down(); await page.mouse.move(free[0] + 30, free[1]); await page.mouse.move(free[0], free[1]); await page.mouse.up();
        if (Math.abs((await now()).left - a.left - 60) > 2) add("zoom", `dragging the board 60px moves it ${Math.round((await now()).left - a.left)}px`, at);
        if (await page.locator(".panning").count()) add("zoom", "letting go leaves the board held", at);
      }
      // A client's bar has no room for the two steps, so its percent menu is what zooms
      const minus = page.locator(".zoom button").first(), menu = page.locator(".zoom select").first(), steps = await minus.isVisible();
      if (steps) await minus.click(); else await menu.selectOption("75");
      await page.waitForTimeout(260); const z = (await now()).z;
      if (steps ? ![0.5, 0.75, 1, 1.25, 1.5, 2].includes(z) : z !== 0.75) add("zoom", `the ${steps ? "minus button" : "percent menu"} stops at ${z * 100}%`, at);
    }
    await check(`${at} after the gestures`);
    await page.context().close();
  }
  await browser.close();
}


if (parts.includes("filters")) for (const s of windows(["iphone", "phone"])) await filters(s);
if (parts.includes("zoom")) for (const s of windows(["iphone", "phone", "desktop", "desktop-webkit"])) await zoom(s);
if (parts.includes("controls")) for (const s of windows(["iphone", "desktop"])) await controls(s);
site.close();

// Report every finding, sorted by rule
const list = [...findings.values()].sort((a, b) => a.rule.localeCompare(b.rule));
for (const f of list) console.log(`${f.rule}: ${f.detail} (${f.where}${f.n > 1 ? `, and ${f.n - 1} more` : ""})`);
console.log(`\n${list.length ? "FAIL" : "PASS"}: ${list.length} findings from ${states} states`);
process.exitCode = list.length ? 1 : 0;
