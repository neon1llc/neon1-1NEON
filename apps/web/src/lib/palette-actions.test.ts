// apps/web/src/lib/palette-actions.test.ts - The palette's actions: who gets which, how typing ranks them, and what each step offers.


import { beforeAll, describe, expect, it, vi } from "vitest";
import type { ActionContext } from "./palette-actions.ts";

// The work reads the page address when they load
vi.stubGlobal("location", { pathname: "/1NEON/o/acme/projects/APP-1/work" });
let buildActions: typeof import("./palette-actions.ts").buildActions;
let filterActions: typeof import("./palette-actions.ts").filterActions;
let parentStep: typeof import("./palette-actions.ts").parentStep;
let parseHours: typeof import("./palette-actions.ts").parseHours;
let parseWhen: typeof import("./palette-actions.ts").parseWhen;
let scoreAction: typeof import("./palette-actions.ts").scoreAction;
let stepRows: typeof import("./palette-actions.ts").stepRows;
beforeAll(async () => {
  ({ buildActions, filterActions, parentStep, parseHours, parseWhen, scoreAction, stepRows } = await import("./palette-actions.ts"));
});


const item = { id: "i1", kind: "task", status: "open", archivedAt: null, assigneeId: undefined, dueDate: undefined, startDate: undefined, priority: "none" } as unknown as NonNullable<ActionContext["item"]>;
const base: ActionContext = { item, planned: true, project: true, archived: false, lens: "execute", meId: "me", canWrite: true, operator: false, canMove: true, canCopy: true, hourly: false };
const ids = (c: Partial<ActionContext>) => buildActions({ ...base, ...c }).map((a) => a.id);


describe("buildActions", () => {
  it("offers a writer the whole set on an open item, in the order the panel reads", () => {
    expect(ids({})).toEqual(["assign", "status", "due", "priority", "move", "duplicate", "newItem", "openWork", "goPlan", "goOverview"]);
  });

  it("gives a reader only the actions that go somewhere", () => {
    expect(ids({ canWrite: false })).toEqual(["openWork", "goPlan", "goOverview"]);
  });

  it("drops Assign to me once the item is theirs", () => {
    expect(ids({ item: { ...item, assigneeId: "me" } })).not.toContain("assign");
  });

  it("keeps priority to plan work, move to where there is somewhere to go", () => {
    expect(ids({ planned: false })).not.toContain("priority");
    expect(ids({ canMove: false })).not.toContain("move");
    expect(ids({ canCopy: false })).not.toContain("duplicate");
  });

  it("offers no change on what the panel will not edit: records, an operator's own hours, approved and put-away work", () => {
    for (const odd of [{ kind: "decision" }, { kind: "invoice" }, { kind: "time" }, { status: "approved", kind: "option" }, { archivedAt: "2026-12-01" }]) {
      const got = ids({ operator: false, item: { ...item, ...odd } as ActionContext["item"] });
      expect(got.filter((x) => ["assign", "status", "due", "priority", "move", "duplicate"].includes(x))).toEqual([]);
    }
    // neon1 may edit its own hours and options, as the panel lets it
    expect(ids({ operator: true, item: { ...item, kind: "time" } as ActionContext["item"] })).toContain("status");
  });

  it("keeps Log hours to neon1 on an hourly estimate", () => {
    expect(ids({ hourly: true })).not.toContain("hours");
    expect(ids({ hourly: true, operator: true })).toContain("hours");
    expect(ids({ operator: true })).not.toContain("hours");
  });

  it("offers a project alone its own actions, and leaves out the page it is on", () => {
    expect(ids({ item: undefined, lens: "work" })).toEqual(["newItem", "goPlan", "goOverview"]);
    expect(ids({ item: undefined, lens: "plan", hourly: true, operator: true })).toEqual(["hours", "newItem", "goWork", "goOverview"]);
  });

  it("offers an archived project only a way around", () => {
    expect(ids({ archived: true })).toEqual(["openWork", "goPlan", "goOverview"]);
  });

  it("offers nothing off a project", () => {
    expect(buildActions({ ...base, item: undefined, project: false })).toEqual([]);
  });

  it("labels every action verb first", () => {
    for (const a of buildActions({ ...base, operator: true, hourly: true })) expect(a.label).toMatch(/^(Assign|Set|Move|Duplicate|Log|New|Open|Go)\b/);
  });
});


describe("ranking", () => {
  const full = () => buildActions({ ...base, operator: true, hourly: true });

  it("keeps the list as built when nothing is typed", () => {
    expect(filterActions(full(), "")).toEqual(full());
  });

  it("matches the verb, then a later word, then the keywords", () => {
    expect(filterActions(full(), "set").map((a) => a.id)).toEqual(["status", "due", "priority"]);
    expect(scoreAction({ label: "Set due date…", words: "deadline" }, "due")).toBeLessThan(scoreAction({ label: "Set due date…" }, "set"));
    expect(filterActions(full(), "deadline").map((a) => a.id)).toEqual(["due"]);
  });

  it("needs every word to land", () => {
    expect(filterActions(full(), "go plan").map((a) => a.id)).toEqual(["goPlan"]);
    expect(filterActions(full(), "go zebra")).toEqual([]);
  });

  it("ranks a verb above the same letters inside a word", () => {
    const rows = [{ id: "a", label: "Go to Plan" }, { id: "b", label: "Open in Work" }].map((x) => ({ ...x, how: "nav" as const, words: "" }));
    expect(scoreAction(rows[0]!, "pl")).toBeLessThan(1);
    expect(filterActions(rows as never, "w").map((a) => a.label)).toEqual(["Open in Work"]);
  });
});


describe("parseWhen", () => {
  // A Wednesday
  const today = "2026-12-23";

  it("reads a date, today, tomorrow, next week, and no date", () => {
    expect(parseWhen("2026-12-31", today)).toBe("2026-12-31");
    expect(parseWhen("Today", today)).toBe("2026-12-23");
    expect(parseWhen("tmr", today)).toBe("2026-12-24");
    expect(parseWhen("next week", today)).toBe("2026-12-30");
    expect(parseWhen("none", today)).toBe("");
  });

  it("reads days ahead", () => {
    expect(parseWhen("+3", today)).toBe("2026-12-26");
    expect(parseWhen("in 10 days", today)).toBe("2027-01-02");
    expect(parseWhen("2d", today)).toBe("2026-12-25");
  });

  it("reads a weekday as the next one after today", () => {
    expect(parseWhen("fri", today)).toBe("2026-12-25");
    expect(parseWhen("wed", today)).toBe("2026-12-30");
    expect(parseWhen("monday", today)).toBe("2026-12-28");
  });

  it("refuses what is not a day", () => {
    for (const bad of ["", "soon", "2026-02-30", "2026-13-01", "3", "fr", "xyz"]) expect(parseWhen(bad, today)).toBeUndefined();
  });
});


describe("parseHours", () => {
  it("takes quarter hours up to a day, in hours or minutes", () => {
    expect(parseHours("2")).toBe(2);
    expect(parseHours("1.5h")).toBe(1.5);
    expect(parseHours(".25")).toBeUndefined();
    expect(parseHours("0.25")).toBe(0.25);
    expect(parseHours("90m")).toBe(1.5);
    expect(parseHours("24")).toBe(24);
  });

  it("refuses the rest", () => {
    for (const bad of ["", "0", "25", "1.1", "abc", "-1", "10 minutes 5"]) expect(parseHours(bad)).toBeUndefined();
  });
});


describe("stepRows", () => {
  const c = { item: { kind: "task", status: "open", dueDate: undefined }, statusWord: (_k: string, s: string) => ({ open: "To do", doing: "In progress", done: "Done", backlog: "Backlog", blocked: "Blocked", cancelled: "Cancelled" })[s] ?? s, dateLabel: (d: string) => `on ${d}` };
  const today = "2026-12-23";

  it("lists the other statuses and narrows them by what is typed", () => {
    expect(stepRows({ id: "status" }, "", today, c).map((r) => r.key)).toEqual(["backlog", "doing", "blocked", "done", "cancelled"]);
    expect(stepRows({ id: "status" }, "prog", today, c).map((r) => r.key)).toEqual(["doing"]);
  });

  it("lists the priorities, urgent first", () => {
    expect(stepRows({ id: "priority" }, "", today, c).map((r) => r.key)).toEqual(["urgent", "high", "medium", "low", "none"]);
  });

  it("opens a due date on its three chips, and a typed day replaces them", () => {
    expect(stepRows({ id: "due" }, "", today, c).map((r) => [r.label, r.key])).toEqual([["Today", "2026-12-23"], ["Tomorrow", "2026-12-24"], ["Next week", "2026-12-30"]]);
    expect(stepRows({ id: "due" }, "fri", today, c)).toEqual([{ key: "2026-12-25", label: "on 2026-12-25" }]);
    expect(stepRows({ id: "due" }, "soon", today, c)).toEqual([]);
  });

  it("offers No date only where there is one to clear", () => {
    expect(stepRows({ id: "due" }, "", today, { ...c, item: { ...c.item, dueDate: "2026-12-30" } }).at(-1)).toEqual({ key: "", label: "No date" });
    expect(stepRows({ id: "due" }, "none", today, c)[0]?.label).toBe("No date");
  });

  it("takes a title, then hours, then what was done", () => {
    expect(stepRows({ id: "newItem" }, "  ", today, c)).toEqual([]);
    expect(stepRows({ id: "newItem" }, " Fix it ", today, c)).toEqual([{ key: "Fix it", label: "Add “Fix it”" }]);
    expect(stepRows({ id: "hours" }, "1.5", today, c)).toEqual([{ key: "1.5", label: "1.5 h" }]);
    expect(stepRows({ id: "hours" }, "1.1", today, c)).toEqual([]);
    expect(stepRows({ id: "what", hours: 2 }, "ab", today, c)).toEqual([]);
    expect(stepRows({ id: "what", hours: 2 }, "Review", today, c)).toEqual([{ key: "Review", label: "Log 2 h: Review" }]);
  });

  it("steps back from the description to the hours, and from the rest to the list", () => {
    expect(parentStep({ id: "what", hours: 2 })).toEqual({ id: "hours" });
    expect(parentStep({ id: "status" })).toBeUndefined();
  });
});
