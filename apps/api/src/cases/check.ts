// apps/api/src/cases/check.ts - The quality gate every case passes before a person reviews it
// (docs/cases/README.md, "Quality gate"). Errors fail the gate; warnings are printed for the reviewer.


import type { Case } from "./schema.ts";
import { checkLedger } from "./ledger.ts";


// One problem in a case file: an error fails the check, a warning only reports
export interface Finding { case: string; level: "error" | "warn"; seq?: number; message: string }

// The event count range a case of each tier should fall in
const COUNTS: Record<string, [number, number]> = { simple: [80, 150], involved: [200, 350], "very involved": [400, 700], chaos: [500, 800] };
// Below these a case can't hold a whole engagement, whatever its tier
const FLOOR: Record<string, { events: number; comments: number }> = { simple: { events: 60, comments: 8 }, involved: { events: 150, comments: 25 }, "very involved": { events: 300, comments: 60 }, chaos: { events: 350, comments: 70 } };
// The contract steps every engagement reaches: a call to each, or an event that says why 1NEON can't (a gap)
const STEPS: [string, RegExp][] = [
  ["proposal or quote", /\/(proposals|quote)(\/|$)/],
  ["approval", /\/(approve|approve-change|agree)$/],
  ["invoice", /invoices?/],
  ["handover or acceptance", /\/(handover\/accept|accept)$/],
];
const PLACEHOLDERS = /\b(john doe|jane doe|acme|example corp|lorem|ipsum|foo|bar baz|tbd|etc\.)(?![a-z])/i;
const BANNED = /\b(robust|seamless(ly)?|leverag(e|es|ed|ing)|various)\b/i;


/** Check one case on its own */
export function checkCase(c: Case): Finding[] {
  const { header: h, events } = c;
  const out: Finding[] = [];
  const err = (message: string, seq?: number) => out.push({ case: h.case, level: "error", message, ...(seq ? { seq } : {}) });
  const warn = (message: string, seq?: number) => out.push({ case: h.case, level: "warn", message, ...(seq ? { seq } : {}) });

  if (!c.file.endsWith(`${h.case}.jsonl`)) err(`file name doesn't match case ${h.case}`);
  const keys = new Set(h.cast.map((p) => p.key));
  if (!keys.has("op")) err("cast has no op (Pradeep)");
  const bound = new Set<string>(["org:main"]);
  const usedActors = new Set<string>();
  const cited = new Set<string>();
  const worlds = new Set<string>();
  let prev = "", sourced = 0, access = 0;
  const [from, to] = h.span;
  const localHour = new Intl.DateTimeFormat("en-US", { timeZone: h.org.zone, hour: "numeric", hourCycle: "h23" });

  events.forEach((e, i) => {
    if (e.seq !== i + 1) err(`seq ${e.seq} out of order (expected ${i + 1})`, e.seq);
    if (prev && e.at < prev) err("earlier than the event before it", e.seq);
    prev = e.at;
    const day = e.at.slice(0, 10);
    if (day < from || day > to) err(`${day} is outside the span ${from} to ${to}`, e.seq);
    if (e.actor !== "system" && e.actor !== "stripe" && !keys.has(e.actor)) err(`unknown actor ${e.actor}`, e.seq);
    usedActors.add(e.actor);
    if (e.src !== "fill") {
      sourced++;
      cited.add(e.src);
      const [sid, n] = e.src.split(":");
      const s = h.sources.find((x) => x.id === sid);
      if (!s || !s.facts[Number(n) - 1]) err(`${e.src} names no source fact`, e.seq);
    }
    if (e.world) {
      if (worlds.has(e.world)) err("world text repeats an earlier event", e.seq);
      worlds.add(e.world);
      if (PLACEHOLDERS.test(e.world)) err(`placeholder wording: ${e.world.match(PLACEHOLDERS)![0]}`, e.seq);
      if (BANNED.test(e.world)) warn(`filler word: ${e.world.match(BANNED)![0]}`, e.seq);
    }
    if (!e.call && !e.world && e.fit !== "gap") err("an event needs a call, a world line, or a gap", e.seq);
    if (e.fit !== "native" && !e.gap && !e.want) err(`fit ${e.fit} needs gap or want`, e.seq);
    if (e.call) {
      // Every {kind:name} in path and body was bound earlier
      for (const m of JSON.stringify([e.call.path, e.call.body ?? null]).matchAll(/\{(?:v:)?([a-z]+):([a-z0-9-]+)\}/g)) {
        if (!bound.has(`${m[1]}:${m[2]}`)) err(`{${m[1]}:${m[2]}} used before it is bound`, e.seq);
      }
      if (e.call.bind) bound.add(e.call.bind);
      for (const k of Object.keys(e.call.binds ?? {})) bound.add(k);
      if (e.call.method === "POST" && e.call.path === "/auth/signup") bound.add("org:main");
      if (e.call.method !== "JOB" && e.actor === "system") err("system acts only through JOB calls", e.seq);
    }
    if (e.expect?.events.some((x) => x.tier === "access")) access++;
    const actorPerson = h.cast.find((p) => p.key === e.actor);
    if (e.call && e.call.method !== "JOB" && actorPerson && actorPerson.access === null && !actorPerson.super) err(`${e.actor} has no access but makes a call`, e.seq);
    // People act in their own waking hours (local), apart from timers and the payment processor
    if (actorPerson) {
      const hour = Number(localHour.format(new Date(e.at)));
      if (hour < 6 || hour >= 23) warn(`${e.actor} acts at ${hour}:00 local`, e.seq);
    }
  });

  if (!h.draft) for (const k of keys) if (!usedActors.has(k)) err(`cast member ${k} never acts`);
  if (!h.draft) {
    if (!h.sources.length) err("no sources");
    for (const s of h.sources) s.facts.forEach((_f, n) => { if (!cited.has(`${s.id}:${n + 1}`)) err(`${s.id}:${n + 1} is never cited`); });
    if (sourced < Math.ceil(events.length / 8)) err(`only ${sourced} of ${events.length} events cite a source (need 1 in 8)`);
  }
  // Generated filler shows as clockwork times and templated lines; real logs have neither
  const floor = FLOOR[h.tier]!;
  if (!h.draft && events.length < floor.events) err(`${events.length} events; a ${h.tier} case needs at least ${floor.events}`);
  const onHour = events.filter((e) => e.at.slice(14, 16) === "00").length;
  if (events.length >= 20 && onHour / events.length > 0.35) err(`${Math.round((100 * onHour) / events.length)}% of events fall exactly on the hour; real activity doesn't`);
  const gaps = events.slice(1).map((e, i) => Date.parse(e.at) - Date.parse(events[i]!.at));
  const common = Math.max(0, ...[...count(gaps).values()]);
  if (gaps.length >= 20 && common / gaps.length > 0.25) err("over a quarter of the events are the same interval apart; times look generated");
  const worldList = events.flatMap((e) => (e.world ? [{ seq: e.seq, text: e.world }] : []));
  const skeletons = count(worldList.map((w) => skeleton(w.text)));
  for (const [shape, n] of skeletons) if (n >= 3 && shape.split(" ").length >= 4) err(`${n} world lines share the template "${shape}"`);
  const titles = events.flatMap((e) => {
    const b = e.call?.body as { title?: unknown } | undefined;
    return typeof b?.title === "string" ? [b.title] : [];
  });
  if (!h.draft) for (const [shape, n] of count(titles.map(skeleton))) if (n >= 3 && shape.split(" ").length >= 3) err(`${n} item titles share the template "${shape}"`);
  for (const [name, re] of STEPS) {
    const reached = events.some((e) => (e.call && re.test(e.call.path)) || (e.fit === "gap" && re.test(`/${(e.want ?? "").toLowerCase()}`)));
    if (!reached && !h.draft) err(`never reaches the ${name} step (call it, or record the gap)`);
  }
  if (events.length && access / events.length > 0.4) err(`access-tier events are ${Math.round((100 * access) / events.length)}% (max 40%)`);
  const [lo, hi] = COUNTS[h.tier]!;
  if (events.length < lo || events.length > hi) warn(`${events.length} events; ${h.tier} cases usually run ${lo} to ${hi}`);

  // Comments: real words, never near-copies of each other
  const comments = commentsOf(c);
  if (!h.draft && comments.length < floor.comments) err(`${comments.length} comments; a ${h.tier} case needs at least ${floor.comments}`);
  comments.forEach((x, i) => {
    if (x.text.split(/\s+/).length < 4) err("comment under four words", x.seq);
    if (PLACEHOLDERS.test(x.text)) err("placeholder wording in a comment", x.seq);
    for (const y of comments.slice(0, i)) if (overlap(x.words, y.words) > 0.6) err(`comment repeats seq ${y.seq}`, x.seq);
  });
  // Historical logs can describe inconsistent bills. Keep these visible for review.
  for (const f of checkLedger(c)) warn(f.message, f.seq);
  return out;
}

/** Compare primary sources across project types, including cases in different lanes. */
export function checkPrimarySources(cases: Case[]): Finding[] {
  const first = new Map<string, string>();
  const out: Finding[] = [];
  for (const { header } of cases) {
    const primary = header.sources[0];
    if (!primary) continue;
    const url = new URL(primary.url);
    url.hash = "";
    url.pathname = url.pathname.replace(/\/+$/, "");
    const previous = first.get(url.href);
    if (previous) {
      out.push({ case: header.case, level: "warn", message: `primary source also used by ${previous}` });
    } else {
      first.set(url.href, header.case);
    }
  }
  return out;
}

/** Comments across a lane must not repeat each other either */
export function checkLane(cases: Case[]): Finding[] {
  const out: Finding[] = [];
  const all = cases.flatMap((c) => commentsOf(c).map((x) => ({ ...x, case: c.header.case })));
  for (let i = 0; i < all.length; i++) {
    for (let j = 0; j < i; j++) {
      if (all[i]!.case !== all[j]!.case && overlap(all[i]!.words, all[j]!.words) > 0.6) {
        out.push({ case: all[i]!.case, level: "error", seq: all[i]!.seq, message: `comment repeats ${all[j]!.case} seq ${all[j]!.seq}` });
      }
    }
  }
  return out;
}

// Tokenize once per comment, since each comment is compared with every other one.
function commentsOf(c: Case) {
  return c.events.flatMap((e) => {
    const body = e.call?.body as { body?: unknown; text?: unknown } | undefined;
    const text = body && typeof body === "object" ? (typeof body.text === "string" ? body.text : typeof body.body === "string" ? body.body : undefined) : undefined;
    return e.call && /comments|messages|updates/.test(e.call.path) && text ? [{ seq: e.seq, text, words: new Set<string>(text.toLowerCase().match(/[a-z']+/g) ?? []) }] : [];
  });
}

/** Share of the shorter text's words found in the other */
function overlap(A: ReadonlySet<string>, B: ReadonlySet<string>) {
  if (A.size < 5 || B.size < 5) return 0;
  let n = 0;
  for (const w of A) if (B.has(w)) n++;
  return n / Math.min(A.size, B.size);
}

/** How many times each value occurs */
function count<T>(xs: T[]) {
  const m = new Map<T, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return m;
}

/** A line with its specific words taken out: the fixed words of a template, in order */
function skeleton(text: string) {
  const words = text.toLowerCase().match(/[a-z']+/g) ?? [];
  const glue = new Set(["records", "after", "the", "scheduled", "review", "leaves", "a", "specific", "note", "about", "reviews", "from", "her", "his", "their", "opens", "updates", "adds", "on", "for", "to", "and", "in", "of", "with", "posts", "marks", "as", "done"]);
  return words.filter((w) => glue.has(w)).join(" ");
}
