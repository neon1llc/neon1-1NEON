// apps/web/src/components/updates.test.ts - The Updates feed (updates-feed.ts) leads with what people wrote and with decisions and risks, and folds routine changes to one line that says what changed.


import { describe, expect, it } from "vitest";
import { arrange, foldLabel, type Entry } from "./updates-feed.ts";

let n = 0;
const at = (minutes: number) => new Date(Date.UTC(2026, 11, 1) + minutes * 60_000).toISOString();
const event = (minutes: number, action: string, summary: string): Extract<Entry, { type: "event" }> => ({ type: "event", id: `e${++n}`, at: at(minutes), by: "Pradeep", summary, action, target: `t${n}` });
const moved = (minutes: number, to: string) => event(minutes, "task.updated", `updated task "Pour slab": status To do → ${to}`);
const comment = (minutes: number): Entry => ({ type: "comment", id: `c${++n}`, at: at(minutes), by: "Ken Wu", body: "Board voted yes", itemId: "i1", itemTitle: "Pump", itemKind: "decision" });
const update = (minutes: number): Entry => ({ type: "update", id: `u${++n}`, at: at(minutes), by: "Pradeep", title: "Status", body: "", health: "at_risk" });

const shape = (rows: ReturnType<typeof arrange>) => rows.map((r) => ("run" in r ? `fold:${r.label}` : r.type === "event" ? `event:${r.action}` : r.type));

describe("arrange", () => {
  it("puts what people wrote ahead of routine changes, newest first within each", () => {
    // Newest first, as the stream returns it: 27 changes on top of one update and one comment
    const changes = Array.from({ length: 27 }, (_, i) => moved(1000 - i, "To do"));
    const rows = arrange([...changes, update(900), comment(800), event(700, "task.created", 'added task "Frame"')]);
    expect(shape(rows)).toEqual(["update", "comment", "fold:27 items moved to To do", "event:task.created"]);
  });

  it("lets a decision or a risk lead with the conversation, never folded into a run", () => {
    const rows = arrange([moved(50, "Done"), event(40, "decision.approved", 'OPT-1: approved OPT-1 "Backups" (version 1), signed by Priya'), moved(30, "Done"), event(20, "payment.failed", "INV-3: payment failed"), comment(10)]);
    expect(shape(rows)).toEqual(["event:decision.approved", "event:payment.failed", "comment", "event:task.updated", "event:task.updated"]);
  });

  it("folds each run of changes on its own, so one line says what happened between two posts", () => {
    const rows = arrange([moved(90, "Done"), moved(89, "Done"), comment(80), moved(70, "Done"), event(69, "task.created", 'added task "A"')]);
    expect(shape(rows)).toEqual(["comment", "fold:2 items moved to Done", "fold:1 item moved to Done, 1 added"]);
  });

  it("leaves a single change as its own line", () => {
    expect(shape(arrange([comment(5), moved(4, "Done")]))).toEqual(["comment", "event:task.updated"]);
  });
});

describe("foldLabel", () => {
  it("names the move and where, most common first", () => {
    expect(foldLabel([moved(1, "To do"), moved(2, "To do"), moved(3, "Done")])).toBe("2 items moved to To do, 1 to Done");
  });

  it("counts additions, edits, removals, and billing, and says how many more past three", () => {
    const run = [moved(1, "Done"), event(2, "task.created", "x"), event(3, "task.updated", 'updated task "A": due Dec 1 → Dec 8'), event(4, "task.deleted", "x"), event(5, "invoice.issued", "x"), event(6, "calendar.created", "x")];
    expect(foldLabel(run)).toBe("1 item moved to Done, 2 added, 1 edited, and 2 more");
    expect(foldLabel(run.slice(1, 4))).toBe("1 item added, 1 edited, 1 removed");
  });
});
