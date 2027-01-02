// layout/chaos/compare.mjs - Sets two pictures of a page side by side (the one reached by a path, the one loaded fresh) and
// lists what differs: the page's own marks, every element that is on one side only, and every box, color, and size that moved.


// Numbers within a tolerance, and the numbers in a style value
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const nums = (s) => (s.match(/-?[\d.]+/g) ?? []).map(Number);
const same = (a, b, tol) => a.length === b.length && a.every((n, i) => near(n, b[i], tol));

// A background with no ink looks the same whatever color it would have had
const clear = (c) => c === "transparent" || /^rgba\(.*, 0\)$/.test(c);
// Compared as numbers, so a box that is half a pixel off or a color that is the same rgb in another spelling is not a difference
const PROPS = {
  box: (a, b) => same(a, b, 1),
  opacity: (a, b) => near(a, b, 0.02),
  transform: (a, b) => a === b || same(nums(a), nums(b), 1),
  color: (a, b) => a === b, bg: (a, b) => a === b || (clear(a) && clear(b)), visibility: (a, b) => a === b, font: (a, b) => near(parseFloat(a), parseFloat(b), 0.1),
  clip: (a, b) => a === b, cut: (a, b) => near(a, b, 1), text: (a, b) => a === b, cls: (a, b) => a === b,
};

/** `got` is the picture after the path; `want` is the fresh load. Returns { page: [...], els: [{ at, prop, got, want }], only: [...] } */
export function compare(got, want) {
  const page = [];
  for (const k of Object.keys(got.root)) {
    const a = JSON.stringify(got.root[k]), b = JSON.stringify(want.root[k]);
    if (a !== b) page.push({ at: `page ${k}`, got: a, want: b });
  }
  if (got.over !== want.over) page.push({ at: "page width", got: got.over || "fits", want: want.over || "fits" });
  const els = [], only = [];
  for (const at of new Set([...Object.keys(got.els), ...Object.keys(want.els)])) {
    const a = got.els[at], b = want.els[at];
    if (!a || !b) { only.push({ at, side: a ? "after the path only" : "fresh load only", cls: (a ?? b).cls, text: (a ?? b).text }); continue; }
    // A person's color comes from their id, and this harness makes ids from the clock at boot, so a moved clock moves it
    for (const p of Object.keys(PROPS)) if (!(p === "bg" && /(^| )av( |$)/.test(a.cls)) && !PROPS[p](a[p], b[p])) els.push({ at, cls: a.cls, prop: p, got: a[p], want: b[p] });
  }
  return { page, els, only };
}

/** The classes of an element are state, so they are the least interesting thing that differs: they count only when nothing else does */
export function worst(d) {
  const real = d.els.filter((e) => e.prop !== "cls");
  return { page: d.page, els: real.length ? real : d.els, only: d.only, total: d.page.length + real.length + d.only.length };
}

/** A few lines a person can read, with the count of the rest */
export function lines(d, n = 4) {
  const out = [];
  for (const p of d.page) out.push(`${p.at}: after the path ${p.got}, fresh ${p.want}`);
  for (const o of d.only.slice(0, n)) out.push(`${o.at} (${o.cls || o.text}) on the ${o.side}`);
  for (const e of d.els.slice(0, n)) out.push(`${e.at} (${e.cls}) ${e.prop}: after the path ${JSON.stringify(e.got)}, fresh ${JSON.stringify(e.want)}`);
  const more = d.page.length + d.only.length + d.els.length - out.length;
  return more > 0 ? [...out, `and ${more} more`] : out;
}
