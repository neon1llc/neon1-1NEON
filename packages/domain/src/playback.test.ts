// packages/domain/src/playback.test.ts - A past day's board, read back from the record's own lines.

import { describe, expect, it } from "vitest";
import { itemChanges } from "./changes.ts";
import type { Item, Stage } from "./model.ts";
import { boardOn, noAmounts, onDay, playback, nothingToPlay as still } from "./playback.ts";

const TZ = "America/New_York";
const project = { id: "p1", key: "REG-1", stageId: "build", createdAt: "2026-10-01T15:00:00Z" };
const stages = [["intake", "Intake", "needs"], ["decide", "Decide", "needs"], ["build", "Build", "execution"], ["verify", "Verify", "observation"]].map(([id, name, layer]) => ({ id, name, layer, exit: "", hidden: false })) as Stage[];
const NAMES: Record<string, string> = { u1: "Maria Ortiz", u2: "Tomas Reyes" };
const card = (id: string, over: Partial<Item> = {}) => ({ id, kind: "task", title: id, status: "open", rank: id, fields: {}, createdAt: "2026-10-02T15:00:00Z", updatedAt: "2026-10-02T15:00:00Z", ...over }) as Item;
// Written by the function the API writes them with, so a change to its words fails here
const edit = (at: string, before: Item, after: Item, by = "Tomas Reyes") => {
  const details = itemChanges(before, after, (id) => NAMES[id] ?? id);
  return { at, by, action: `${before.kind}.updated`, target: before.id, summary: `REG-1: updated ${before.kind} "${after.title}": ${details.join("; ")}`, details };
};
const read = (items: Item[], events: Parameters<typeof playback>[2], today = "2026-11-01", extra: Partial<Parameters<typeof playback>[3]> = {}) =>
  playback(project, items, events, { today, timeZone: TZ, stages, nameOf: (id) => NAMES[id] ?? id, ...extra });
const on = (p: ReturnType<typeof read>, day: string) => Object.fromEntries(boardOn(p, day).cards.map((c) => [c.id, c]));

describe("a past day's board", () => {
  it("says when there is nothing to play: no card began or changed after the first day", () => {
    const born = card("a", { createdAt: project.createdAt, updatedAt: project.createdAt });
    expect(still(read([born], []))).toBe(true);
    // A card that began a day later is something to watch
    expect(still(read([card("b")], []))).toBe(false);
    // A change on the first day itself leaves nothing after it to watch
    const early = { ...born, status: "doing" } as Item;
    expect(still(read([early], [edit("2026-10-01T16:00:00Z", born, early)]))).toBe(true);
    const done = { ...born, status: "done", completedAt: "2026-10-05T15:00:00Z" } as Item;
    expect(still(read([done], [edit("2026-10-05T15:00:00Z", born, done)]))).toBe(false);
  });

  it("takes each recorded edit back off: status, title, due date, and who had it", () => {
    const v1 = card("a", { title: "Draft the register", dueDate: "2026-10-20" });
    const v2 = { ...v1, status: "doing", assigneeId: "u1" };
    const v3 = { ...v2, title: "Build the register → search", dueDate: "2026-10-27", assigneeId: "u2" };
    const v4 = { ...v3, status: "done", dueDate: undefined, assigneeId: undefined, completedAt: "2026-10-28T15:00:00Z" } as Item;
    const p = read([v4], [edit("2026-10-28T15:00:00Z", v3, v4), edit("2026-10-05T15:00:00Z", v1, v2), edit("2026-10-12T15:00:00Z", v2, v3)]);
    expect(on(p, "2026-10-01")).toEqual({});
    expect(on(p, "2026-10-02").a).toMatchObject({ title: "Draft the register", status: "open", dueDate: "2026-10-20" });
    expect(on(p, "2026-10-02").a!.assignee).toBeUndefined();
    expect(on(p, "2026-10-05").a).toMatchObject({ status: "doing", assignee: "Maria Ortiz", title: "Draft the register" });
    expect(on(p, "2026-10-12").a).toMatchObject({ status: "doing", assignee: "Tomas Reyes", title: "Build the register → search", dueDate: "2026-10-27" });
    expect(on(p, "2026-10-28").a).toMatchObject({ status: "done" });
    expect(on(p, "2026-10-28").a!.dueDate).toBeUndefined();
    expect(on(p, "2026-11-01").a).toMatchObject({ status: "done", title: v4.title });
    expect(p).toMatchObject({ from: "2026-10-01", to: "2026-11-01", why: "began", inferred: 0 });
    expect(onDay(p, "2026-10-12").steps).toHaveLength(1);
  });

  it("shows the end of each day, in the organization's own time", () => {
    const a = card("a"), b = { ...a, status: "doing" }, c = { ...b, status: "blocked" };
    // 3:30 AM UTC on the 6th is still the 5th in New York
    const p = read([c], [edit("2026-10-05T14:00:00Z", a, b), edit("2026-10-06T03:30:00Z", b, c)]);
    expect(on(p, "2026-10-04").a!.status).toBe("open");
    expect(on(p, "2026-10-05").a!.status).toBe("blocked");
  });

  it("never shows a card it wasn't given, whatever the record says about it", () => {
    const a = card("a"), hidden = card("secret", { title: "Not theirs" });
    const events = [edit("2026-10-05T14:00:00Z", hidden, { ...hidden, status: "done" }), { at: "2026-10-06T14:00:00Z", action: "decision.approved", target: "secret", summary: 'REG-1: approved "Not theirs"' }];
    const p = read([a], events);
    expect(JSON.stringify(p)).not.toContain("secret");
    expect(JSON.stringify(p)).not.toContain("Not theirs");
    for (let d = 1; d <= 31; d++) expect(Object.keys(on(p, `2026-10-${String(d).padStart(2, "0")}`)).every((id) => id === "a")).toBe(true);
  });

  it("leaves out records, options, measures, and purchases, which aren't cards", () => {
    const p = read(["decision", "invoice", "payment", "time", "option", "metric", "purchase", "update", "proposal"].map((kind) => card(kind, { kind } as Partial<Item>)), []);
    expect(p.cards).toEqual([]);
  });

  it("puts a card away on the day it was archived, and back on the day it was restored", () => {
    const a = card("a", { archivedAt: "2026-10-20T15:00:00Z" });
    const p = read([a], [{ at: "2026-10-10T15:00:00Z", action: "item.archived", target: "a", summary: "" }, { at: "2026-10-12T15:00:00Z", action: "item.restored", target: "a", summary: "" }, { at: "2026-10-20T15:00:00Z", action: "item.archived", target: "a", summary: "" }]);
    expect([on(p, "2026-10-09").a, on(p, "2026-10-10").a, on(p, "2026-10-12").a, on(p, "2026-10-20").a, on(p, "2026-11-01").a].map(Boolean)).toEqual([true, false, true, false, false]);
  });

  it("starts a card that moved in from another project on the day it arrived", () => {
    const a = card("a", { createdAt: "2026-09-01T15:00:00Z" });
    const p = read([a], [{ at: "2026-10-10T15:00:00Z", action: "item.moved", target: "a", summary: 'REG-1: moved "a" here from OLD-1' }, { at: "2026-10-10T15:00:00Z", action: "item.moved", target: "a", summary: 'OLD-1: moved "a" to REG-1' }]);
    expect([on(p, "2026-10-09").a, on(p, "2026-10-10").a].map(Boolean)).toEqual([false, true]);
  });

  it("opens a card finished by a signature until the time it says it was finished, and counts that as inferred", () => {
    const a = card("a", { kind: "handoff", status: "done", completedAt: "2026-10-20T15:00:00Z", updatedAt: "2026-10-20T15:00:00Z" });
    const p = read([a], []);
    expect([on(p, "2026-10-19").a!.status, on(p, "2026-10-20").a!.status]).toEqual(["open", "done"]);
    expect(p.inferred).toBe(1);
  });

  it("reads a starter set aside at closing as what it was until then", () => {
    const a = card("a", { status: "cancelled", fields: { notNeededFrom: "backlog" }, updatedAt: "2026-10-25T15:00:00Z" });
    const p = read([a], []);
    expect([on(p, "2026-10-24").a!.status, on(p, "2026-10-25").a!.status]).toEqual(["backlog", "cancelled"]);
  });

  it("starts the line after an edit that didn't say what it changed, or where the reading stopped, and says which", () => {
    const a = card("a");
    expect(read([a], [{ at: "2026-10-08T15:00:00Z", action: "task.updated", target: "a", summary: "REG-1: updated" }])).toMatchObject({ from: "2026-10-09", why: "detail" });
    expect(read([a], [], "2026-11-01", { readFrom: "2026-10-15T15:00:00Z" })).toMatchObject({ from: "2026-10-15", why: "cut" });
    const cut = read([a], [], "2026-11-01", { readFrom: "2026-10-15T15:00:00Z" });
    expect(boardOn(cut, "2026-10-03").day).toBe("2026-10-15");
  });

  it("follows the project through its lanes, by the lane each move names", () => {
    const moved = (at: string, to: string) => ({ at, action: "project.moved", target: "p1", summary: `Moved REG-1 to ${to}`, by: "Pradeep Tathineni" });
    const p = read([], [moved("2026-10-10T15:00:00Z", "Decide (proposal issued)"), moved("2026-10-15T15:00:00Z", "Build")]);
    expect(["2026-10-09", "2026-10-10", "2026-10-15", "2026-11-01"].map((d) => boardOn(p, d).stageId)).toEqual(["intake", "decide", "build", "build"]);
    expect(p.moments.map((m) => [m.day, m.kind, m.line, m.by])).toEqual([["2026-10-10", "phase", "Moved REG-1 to Decide (proposal issued)", "Pradeep Tathineni"], ["2026-10-15", "phase", "Moved REG-1 to Build", "Pradeep Tathineni"]]);
  });

  it("names decisions, approvals, deliveries, and moved dates in the record's words, without amounts", () => {
    const m = card("m", { kind: "milestone" }), d = card("d", { kind: "decision" });
    const p = read([m, d], [
      { at: "2026-10-03T15:00:00Z", action: "decision.approved", target: "d", summary: 'REG-1: approved A "Register" (version 2), signed by Maria Ortiz' },
      { at: "2026-10-04T15:00:00Z", action: "change.agreed", target: "m", summary: 'REG-1: Maria Ortiz (MO) approved the change "Add search": adds $1,200 and 3 days, under Tomas Reyes\'s limit of $2,000.00' },
      edit("2026-10-05T15:00:00Z", m, { ...m, dueDate: "2026-10-30" }),
      edit("2026-10-06T15:00:00Z", m, { ...m, status: "done" }),
      { at: "2026-10-07T15:00:00Z", action: "invoice.issued", target: "m", summary: "REG-1: issued INV-1 for $500.00" },
    ]);
    expect(p.moments.map((x) => x.kind)).toEqual(["decision", "approval", "date", "delivery"]);
    expect(p.moments[0]!.line).toBe('Approved A "Register" (version 2), signed by Maria Ortiz');
    expect(p.moments[1]!.line).toBe('Maria Ortiz (MO) approved the change "Add search"');
    expect(JSON.stringify(p)).not.toMatch(/\$\d/);
  });

  it("drops every clause that names an amount", () => {
    expect(noAmounts("quoted at $4,000, nothing up front")).toBe("nothing up front");
    expect(noAmounts("no amounts here, at all")).toBe("no amounts here, at all");
  });

  it("drops a typed cost, amounts written with a currency's letters, and a quoted name whole", () => {
    expect(noAmounts('approved the change "Extra report", time: 1 week, cost: 4,000')).toBe('approved the change "Extra report", time: 1 week');
    expect(noAmounts("paid USD 500, on the day")).toBe("on the day");
    expect(noAmounts("worth 5k USD, agreed")).toBe("agreed");
    expect(noAmounts("gave us 3 more days, then shipped")).toBe("gave us 3 more days, then shipped");
    expect(noAmounts('renamed "x" → "Reduce cost: phase 1"')).toBe('renamed "x" → "Reduce cost: phase 1"');
    expect(noAmounts('agreed neon1 buys "Server, $900 tier", paid back at cost')).toBe("paid back at cost");
  });

  it("keeps amounts out of the day's lines when an edit's own words carry one", () => {
    const a = card("a", { title: "Collect $5,000 deposit" });
    const p = read([a], [edit("2026-10-10T15:00:00Z", { ...a, title: "Collect $4,000 deposit" }, a)]);
    expect(JSON.stringify(p.steps.map((s) => s.lines))).not.toMatch(/\$\d/);
    expect(on(p, "2026-10-09").a?.title).toBe("Collect $4,000 deposit");
  });

  it("keeps two changes of one instant in the order they happened", () => {
    // Out of the backlog by a triage that doesn't say so, at the very time of the edit before it
    const a = card("a", { kind: "request", title: "new name" });
    const back = { ...a, title: "a", status: "backlog" } as Item;
    const p = read([a], [
      edit("2026-10-05T15:00:00Z", { ...back, status: "open" } as Item, back),
      { at: "2026-10-07T15:00:00Z", action: "request.triaged", target: "a", summary: 'REG-1: accepted a request: "a"' },
      edit("2026-10-10T15:00:00Z", { ...a, title: "a" }, a),
    ]);
    expect(["2026-10-04", "2026-10-05", "2026-10-06", "2026-10-07"].map((d) => on(p, d).a?.status)).toEqual(["open", "backlog", "backlog", "open"]);
  });

  it("leaves a moved-in card's days in its old project off this one's line, and brings what sits under it on the same day", () => {
    const a = card("a", { createdAt: "2026-09-01T15:00:00Z", dueDate: "2026-10-20" }), under = card("b", { createdAt: "2026-09-02T15:00:00Z", parentId: "a" });
    const p = read([a, under], [
      edit("2026-10-04T15:00:00Z", { ...a, dueDate: "2026-10-12" }, a),
      { at: "2026-10-08T15:00:00Z", action: "item.moved", target: "a", summary: 'REG-1: moved "a" here from OLD-1' },
    ]);
    expect(p.moments).toEqual([]);
    expect(p.steps).toEqual([]);
    expect([on(p, "2026-10-07").b, on(p, "2026-10-08").b].map(Boolean)).toEqual([false, true]);
  });

  it("starts a cut record's line at the first lane it knows, and a whole record with no move where the project stands", () => {
    const moved = { at: "2026-10-12T15:00:00Z", action: "project.moved", target: "p1", summary: "Moved REG-1 to Verify" };
    const cut = read([], [moved], "2026-11-01", { readFrom: "2026-10-05T15:00:00Z" });
    expect([cut.from, cut.why, boardOn(cut, cut.from).stageId]).toEqual(["2026-10-12", "cut", "verify"]);
    expect(boardOn(read([], []), "2026-10-03").stageId).toBe("build");
    // The record keeps three years: an older project's line starts inside them
    const old = read([], [], "2030-01-01");
    expect([old.why, old.from > "2027-01-01"]).toEqual(["cut", true]);
  });

  it("scrubs a year of 2,000 changes in well under a frame a day", () => {
    const items: Item[] = [], events = [];
    for (let i = 0; i < 100; i++) {
      let now = card(`c${i}`, { createdAt: "2026-01-02T15:00:00Z" });
      for (let n = 0; n < 20; n++) {
        const next = { ...now, status: ["open", "doing", "blocked", "done"][(n + 1) % 4]!, dueDate: `2026-${String(1 + ((i + n) % 12)).padStart(2, "0")}-15` };
        events.push(edit(new Date(Date.UTC(2026, 0, 3, 15) + Math.round(((i * 20 + n) * 363 * 864e5) / 2000)).toISOString(), now, next));
        now = next;
      }
      items.push(now);
    }
    const p = playback({ ...project, createdAt: "2026-01-01T15:00:00Z" }, items, events, { today: "2026-12-31", timeZone: TZ, stages });
    expect(p.steps).toHaveLength(2000);
    const t0 = performance.now();
    for (let d = 0; d < 365; d++) boardOn(p, new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10));
    // 365 days in the time of a few frames, so one day costs a small part of one, even on a phone several times slower
    expect((performance.now() - t0) / 365).toBeLessThan(2);
  });
});
