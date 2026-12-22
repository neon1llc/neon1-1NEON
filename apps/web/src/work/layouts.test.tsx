// apps/web/src/work/layouts.test.tsx - The Board, Calendar, Timeline, and Spreadsheet layouts: their date
// math, the calendar grid, the timeline scale and drags, board columns and drops, and what each draws.


import { Item, Part } from "@1neon/domain";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import * as m from "./layoutMath.ts";
import { blankView } from "./viewState.ts";
import type { WorkLayoutProps } from "./types.ts";

// The item panel and the shell pull in the whole app; the layouts use only the item panel's words
vi.mock("../components/ItemPanel.tsx", () => {
  const words: Record<string, string> = { open: "To do", doing: "In progress", blocked: "Blocked", done: "Done", backlog: "Backlog", cancelled: "Cancelled" };
  return { STATUS_WORDS: words, statusWord: (_k: string, s: string) => words[s] ?? s, waitsOn: () => undefined };
});
vi.mock("../components/Shell.tsx", () => ({ useOrg: () => ({}), useSession: () => ({}) }));
// The move picker reads the organization's projects, so the layouts' markup tests leave it out
vi.mock("./MoveItem.tsx", () => ({ useMoveItem: () => ({ action: () => undefined, duplicate: () => undefined, picker: null }) }));
vi.stubGlobal("location", { pathname: "/1NEON/o/acme/projects/APP-1/work" });

const TODAY = "2026-12-15";

/** A validated item; later patches win */
const item = (id: string, patch: Record<string, unknown> = {}) => Item.parse({
  tenantId: "t", projectId: "p", id, kind: "task", title: id, status: "open", rank: id,
  createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u", version: 1, ...patch,
});
const ids = (xs: { id: string }[]) => xs.map((i) => i.id);

const NAMES: m.ColumnNames = {
  status: (s) => s, priority: { urgent: "Urgent", high: "High", medium: "Medium", low: "Low", none: "No priority" },
  people: [["u1", "Una"], ["u2", "Uri"]], labels: [["bug", "Bug"], ["ui", "UI"]], deliverables: [["d1", "Portal"]], parts: [["s1", "Part 1"]],
};


describe("dates", () => {
  it("counts days across months, years, and leap days", () => {
    expect(m.addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(m.addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(m.addDays("2026-12-15", -15)).toBe("2026-11-30");
    expect(m.daysBetween("2026-12-15", "2027-01-15")).toBe(31);
    expect(m.daysBetween("2026-12-15", "2026-12-01")).toBe(-14);
  });

  it("finds a month's start and length, and steps by months", () => {
    expect(m.monthStart("2026-12-15")).toBe("2026-12-01");
    expect(m.addMonths("2026-12-15", 1)).toBe("2027-01-01");
    expect(m.addMonths("2026-01-31", -1)).toBe("2025-12-01");
    expect(m.addMonths("2026-01-31", 1)).toBe("2026-02-01");
    expect(m.monthLength("2028-02-10")).toBe(29);
    expect(m.monthLength("2026-12-10")).toBe(31);
  });

  it("starts weeks on Monday", () => {
    // 2026-12-14 is a Monday
    expect(m.weekStart("2026-12-14")).toBe("2026-12-14");
    expect(m.weekStart("2026-12-20")).toBe("2026-12-14");
    expect(m.weekStart("2026-12-21")).toBe("2026-12-21");
  });
});


describe("the calendar grid", () => {
  it("covers the month in whole Monday-first weeks", () => {
    const g = m.monthGrid("2026-12-15");
    expect(g.every((w) => w.length === 7)).toBe(true);
    expect(g[0]![0]).toBe("2026-11-30");
    expect(g.at(-1)!.at(-1)).toBe("2027-01-03");
    expect(g).toHaveLength(5);
  });

  it("takes four weeks when a February starts on a Monday and six when a long month starts late in the week", () => {
    // February 2027 begins on a Monday and has 28 days
    expect(m.monthGrid("2027-02-10")).toHaveLength(4);
    // August 2026 begins on a Saturday and has 31 days
    expect(m.monthGrid("2026-08-01")).toHaveLength(6);
  });

  it("puts an item on its due date, across its span when it has a start, and nowhere without a due date", () => {
    const a = item("a", { dueDate: "2026-12-16" });
    const b = item("b", { startDate: "2026-12-14", dueDate: "2026-12-16" });
    const c = item("c", { startDate: "2026-12-14" });
    expect(ids(m.itemsOn([a, b, c], "2026-12-15"))).toEqual(["b"]);
    expect(ids(m.itemsOn([a, b, c], "2026-12-16"))).toEqual(["a", "b"]);
    expect(m.itemsOn([a, b, c], "2026-12-17")).toEqual([]);
    expect(m.spanOf(c)).toBeUndefined();
    expect([14, 15, 16].map((d) => m.spanPart(b, `2026-12-${d}`))).toEqual(["start", "mid", "end"]);
    expect(m.spanPart(a, "2026-12-16")).toBe("only");
  });

  it("gives open work the lanes and resumes a span after a crowded day", () => {
    const week = m.monthGrid("2026-12-15")[2]!;
    const done = item("done", { startDate: week[0], dueDate: week[6], status: "done" });
    const bar = item("bar", { startDate: week[0], dueDate: week[2] });
    const next = item("next", { startDate: week[2], dueDate: week[4] });
    const chip = item("chip", { dueDate: week[5] });
    const { slots, more } = m.weekLanes([done, bar, next, chip], week, 1);
    expect(slots.map((s) => [s.item.id, s.from, s.to])).toEqual([["bar", 0, 2], ["next", 3, 4], ["chip", 5, 5], ["done", 6, 6]]);
    expect(more.map(ids)).toEqual([[], [], ["next"], [], [], [], []]);
  });

  it("keeps a finished span in a single free lane", () => {
    const week = m.monthGrid(TODAY)[2]!;
    const span = item("done", { status: "done", startDate: week[0], dueDate: week[5] });
    const open = item("open", { startDate: week[2], dueDate: week[4] });
    const { slots } = m.weekLanes([span, open], week, 2);
    expect(slots).toHaveLength(2);
    expect(slots[1]).toMatchObject({ from: 0, to: 5, lane: 1 });
  });

  it("lays a week out in lanes: bars first across their days, chips after, and what finds no lane goes to its days' overflow", () => {
    const week = m.monthGrid("2026-12-15")[2]!;
    const bar = item("bar", { startDate: "2026-12-15", dueDate: "2026-12-17" });
    const chips = ["x", "y", "z", "v"].map((id) => item(id, { dueDate: "2026-12-16" }));
    const { slots, more } = m.weekLanes([chips[0]!, bar, ...chips.slice(1)], week, 3);
    // The bar takes lane 0 over Tue to Thu; the chips share Wednesday's other two lanes
    expect(slots.find((s) => s.item.id === "bar")).toMatchObject({ from: 1, to: 3, lane: 0, bar: true });
    expect(slots.filter((s) => !s.bar).map((s) => s.lane)).toEqual([1, 2]);
    expect(more.map((d) => d.map((i) => i.id))).toEqual([[], [], ["z", "v"], [], [], [], []]);
    // A span from the week before is squared off at the left
    const long = item("long", { startDate: "2026-12-10", dueDate: "2026-12-16" });
    expect(m.weekLanes([long], week, 3).slots[0]).toMatchObject({ from: 0, to: 2, before: true, after: false });
    // A one-day span is a chip, and work outside the week is left out
    expect(m.weekLanes([item("s", { startDate: "2026-12-16", dueDate: "2026-12-16" }), item("far", { dueDate: "2027-02-01" })], week, 3).slots.map((s) => [s.item.id, s.bar])).toEqual([["s", false]]);
  });

  it("ignores a start date that passes the due date", () => {
    expect(m.spanOf({ startDate: "2026-12-20", dueDate: "2026-12-16" })).toEqual({ start: "2026-12-16", end: "2026-12-16" });
  });

  it("moves a dated item by the days between pick-up and drop, keeping its length", () => {
    const b = item("b", { startDate: "2026-12-14", dueDate: "2026-12-16" });
    expect(m.moveDates(b, "2026-12-22", "2026-12-15")).toEqual({ startDate: "2026-12-21", dueDate: "2026-12-23" });
    expect(m.moveDates(b, "2026-12-15", "2026-12-15")).toBeUndefined();
    expect(m.moveDates(item("a", { dueDate: "2026-12-16" }), "2026-12-10")).toEqual({ dueDate: "2026-12-10" });
  });

  it("gives an undated item the day it is dropped on, clearing a start that would pass it", () => {
    expect(m.moveDates(item("a"), "2026-12-20")).toEqual({ dueDate: "2026-12-20" });
    expect(m.moveDates(item("a", { startDate: "2026-12-22" }), "2026-12-20")).toEqual({ dueDate: "2026-12-20", startDate: null });
  });

  it("keeps start and due in order when one is set", () => {
    const b = item("b", { startDate: "2026-12-14", dueDate: "2026-12-16" });
    expect(m.setDue(b, "2026-12-12")).toEqual({ dueDate: "2026-12-12", startDate: "2026-12-12" });
    expect(m.setDue(b, "2026-12-18")).toEqual({ dueDate: "2026-12-18" });
    expect(m.setDue(b, null)).toEqual({ dueDate: null });
    expect(m.setDue(b, "2026-12-16")).toBeUndefined();
    expect(m.setStart(b, "2026-12-20")).toEqual({ startDate: "2026-12-20", dueDate: "2026-12-20" });
    expect(m.setStart(b, null)).toEqual({ startDate: null });
  });
});


describe("the timeline scale", () => {
  const work = [item("a", { startDate: "2026-12-16", dueDate: "2026-12-30" }), item("b", { dueDate: "2027-01-20" })];

  it("sorts a mark by what it has: a bar from a start, a diamond from a due date alone, else the no-dates list", () => {
    expect(work.map(m.barKind)).toEqual(["bar", "milestone"]);
    expect(m.barKind(item("c"))).toBe("none");
    expect(m.barSpan(work[0]!)).toEqual({ start: "2026-12-16", end: "2026-12-30" });
    expect(m.barSpan(work[1]!)).toEqual({ start: "2027-01-20", end: "2027-01-20" });
    expect(m.barSpan(item("d", { startDate: "2026-12-16" }))).toEqual({ start: "2026-12-16", end: "2026-12-16" });
    expect(m.barSpan(item("c"))).toBeUndefined();
  });

  it("starts the chart on a Monday before the work and today, and never shows fewer days than the zoom's least", () => {
    for (const z of ["week", "month", "quarter"] as const) {
      const r = m.timelineRange(work, TODAY, z);
      expect(m.weekStart(r.start)).toBe(r.start);
      expect(r.start <= TODAY).toBe(true);
      expect(r.days).toBeGreaterThanOrEqual(m.ZOOMS[z].least);
      expect(m.addDays(r.start, r.days - 1) >= "2027-01-20").toBe(true);
    }
    // A target date counts, and a far one stretches the chart
    expect(m.timelineRange([], TODAY, "week", "2027-06-01").days).toBeGreaterThan(m.ZOOMS.week.least);
  });

  it("caps the chart and cuts a mark at its edge", () => {
    const r = m.timelineRange([item("far", { dueDate: "2099-01-01" })], TODAY, "week");
    expect(r.days).toBe(1100);
    expect(m.place({ start: "2099-01-01", end: "2099-01-01" }, r)).toBeUndefined();
    const range = { start: "2026-12-14", days: 56 };
    expect(m.place({ start: "2026-12-01", end: "2026-12-20" }, range)).toEqual({ at: 0, days: 7 });
    expect(m.place({ start: "2026-12-16", end: "2026-12-30" }, range)).toEqual({ at: 2, days: 15 });
    expect(m.place({ start: "2026-11-01", end: "2026-11-30" }, range)).toBeUndefined();
  });

  it("divides the header into weeks for the week zoom and months otherwise, each from where it starts", () => {
    const range = { start: "2026-12-14", days: 28 };
    expect(m.ticks(range, "week")).toEqual([
      { at: 0, days: 7, label: "Dec 14" }, { at: 7, days: 7, label: "Dec 21" }, { at: 14, days: 7, label: "Dec 28" }, { at: 21, days: 7, label: "Jan 4" },
    ]);
    const months = m.ticks(range, "month");
    expect(months).toEqual([{ at: 0, days: 18, label: "Dec 2026" }, { at: 18, days: 10, label: "Jan 2027" }]);
    expect(m.ticks(range, "quarter").map((t) => t.label)).toEqual(["Dec", "Jan 2027"]);
    expect(months.reduce((n, t) => n + t.days, 0)).toBe(range.days);
  });

  it("drags a bar by its body, its ends, or a milestone, without letting the ends cross", () => {
    const bar = item("a", { startDate: "2026-12-16", dueDate: "2026-12-20" });
    expect(m.dragDates(bar, "move", 3)).toEqual({ startDate: "2026-12-19", dueDate: "2026-12-23" });
    expect(m.dragDates(bar, "start", -2)).toEqual({ startDate: "2026-12-14" });
    expect(m.dragDates(bar, "end", 5)).toEqual({ dueDate: "2026-12-25" });
    expect(m.dragDates(bar, "start", 10)).toEqual({ startDate: "2026-12-20" });
    expect(m.dragDates(bar, "end", -10)).toEqual({ dueDate: "2026-12-16" });
    expect(m.dragDates(bar, "move", 0)).toBeUndefined();
    const ms = item("b", { dueDate: "2026-12-20" });
    expect(m.dragDates(ms, "start", 2)).toEqual({ dueDate: "2026-12-22" });
    expect(m.dragDates(item("c"), "move", 2)).toBeUndefined();
    // A bar with only a start gains a due date from its end
    expect(m.dragDates(item("d", { startDate: "2026-12-16" }), "end", 2)).toEqual({ dueDate: "2026-12-18" });
  });
});


describe("board columns", () => {
  const items = [
    item("a", { status: "doing", priority: "high", assigneeId: "u1", labelIds: ["bug", "ui"], deliverableId: "d1", partId: "s1" }),
    item("b", { status: "open" }),
    item("c", { status: "weird", assigneeId: "gone", labelIds: ["old"] }),
  ];

  it("follows Group by when a column can stand for it, else state", () => {
    expect(m.boardField("priority")).toBe("priority");
    expect(m.boardField("part")).toBe("part");
    expect(m.boardField("none")).toBe("status");
    expect(m.boardField("kind")).toBe("status");
    expect(m.boardField("parent")).toBe("status");
  });

  it("lists every state from backlog to cancelled, and a state an item has that none lists", () => {
    expect(m.boardColumns("status", items, NAMES).map((c) => c.key)).toEqual(["backlog", "open", "doing", "blocked", "done", "cancelled", "weird"]);
  });

  it("lists every priority, and every person, label, deliverable, and part with nothing-set last", () => {
    expect(m.boardColumns("priority", [], NAMES).map((c) => c.key)).toEqual(["urgent", "high", "medium", "low", "none"]);
    expect(m.boardColumns("assignee", items, NAMES)).toEqual([
      { key: "u1", label: "Una" }, { key: "u2", label: "Uri" }, { key: "gone", label: "Someone" }, { key: "unassigned", label: "Unassigned" },
    ]);
    expect(m.boardColumns("label", items, NAMES).map((c) => c.key)).toEqual(["bug", "ui", "old", "none"]);
    expect(m.boardColumns("deliverable", items, NAMES).at(-1)).toEqual({ key: "none", label: "No deliverable" });
    expect(m.boardColumns("part", [], NAMES).map((c) => c.label)).toEqual(["Part 1", "No part"]);
  });

  it("sets each item in the column its field names, a labeled item in each of its labels", () => {
    expect(ids(m.cardsIn("status", items, "doing"))).toEqual(["a"]);
    expect(ids(m.cardsIn("label", items, "bug"))).toEqual(["a"]);
    expect(ids(m.cardsIn("label", items, "none"))).toEqual(["b"]);
    expect(ids(m.cardsIn("assignee", items, "unassigned"))).toEqual(["b"]);
    expect(ids(m.cardsIn("priority", items, "none"))).toEqual(["b", "c"]);
  });

  it("changes the field a drop names, clearing what nothing-set means", () => {
    const [a, b] = items as [Item, Item];
    expect(m.moveBody("status", b, "open", "done")).toEqual({ status: "done" });
    expect(m.moveBody("priority", b, "none", "urgent")).toEqual({ priority: "urgent" });
    expect(m.moveBody("assignee", a, "u1", "unassigned")).toEqual({ assigneeId: null });
    expect(m.moveBody("assignee", b, "unassigned", "u2")).toEqual({ assigneeId: "u2" });
    expect(m.moveBody("deliverable", a, "d1", "none")).toEqual({ deliverableId: null });
    expect(m.moveBody("part", b, "none", "s1")).toEqual({ partId: "s1" });
  });

  it("moves a label card from one label to another, and drops or adds a label for nothing-set", () => {
    const a = items[0]!;
    expect(m.moveBody("label", a, "bug", "ui")).toEqual({ labelIds: ["ui"] });
    expect(m.moveBody("label", a, "bug", "none")).toEqual({ labelIds: ["ui"] });
    expect(m.moveBody("label", items[1]!, "none", "bug")).toEqual({ labelIds: ["bug"] });
  });

  it("does nothing for a drop on its own column, or on a state its kind can't take", () => {
    expect(m.moveBody("status", items[1]!, "open", "open")).toBeUndefined();
    const purchase = item("p", { kind: "purchase", status: "open" });
    expect(m.moveBody("status", purchase, "open", "doing")).toBeUndefined();
    expect(m.moveBody("status", purchase, "open", "done")).toEqual({ status: "done" });
    expect(m.canTake("priority", purchase, "urgent")).toBe(true);
  });

  it("reads a change as the fields it leaves, a cleared one as none", () => {
    expect(m.shapeOf({ assigneeId: null, status: "done" })).toEqual({ assigneeId: undefined, status: "done" });
  });
});


describe("spreadsheet order", () => {
  it("goes ascending, then descending, then back to the view's own order, and starts over on another column", () => {
    expect(m.nextSort(undefined, "title")).toEqual([{ field: "title", dir: "asc" }]);
    expect(m.nextSort({ field: "title", dir: "asc" }, "title")).toEqual([{ field: "title", dir: "desc" }]);
    expect(m.nextSort({ field: "title", dir: "desc" }, "title")).toEqual([]);
    expect(m.nextSort({ field: "title", dir: "desc" }, "dueDate")).toEqual([{ field: "dueDate", dir: "asc" }]);
  });
});


// What the layouts draw: a stand-in for what WorkView hands them
function props(over: Partial<WorkLayoutProps> = {}, items: Item[] = []): WorkLayoutProps {
  const groups = [{ key: "all", label: "", items }];
  return {
    project: { id: "p", targetDate: "2027-01-10" } as WorkLayoutProps["project"], items, groups, fold: { open: false, toggle: () => {} },
    labelsById: new Map([["bug", { id: "bug", name: "Bug", color: "red" }]]) as unknown as WorkLayoutProps["labelsById"],
    membersById: new Map([["u1", { userId: "u1", name: "Una Lee", email: "u@x.co" }]]) as unknown as WorkLayoutProps["membersById"],
    deliverablesById: new Map([["d1", { id: "d1", name: "Portal" }]]) as unknown as WorkLayoutProps["deliverablesById"],
    partsById: new Map([["s1", Part.parse({ tenantId: "t", projectId: "p", id: "s1", name: "Part 1", startDate: "2026-12-01", endDate: "2026-12-31", createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u", version: 1 })]]),
    onOpen: () => {}, view: blankView("board"), rollups: new Map([["a", { done: 1, total: 4, percent: 25 }]]) as unknown as WorkLayoutProps["rollups"],
    today: TODAY, kindLabel: (k) => k, editable: true, operator: true, patch: async () => {}, add: async () => true, setSort: () => {},
    ...over,
  };
}

const WORK = [
  item("a", { title: "Wire the portal", status: "doing", priority: "high", assigneeId: "u1", labelIds: ["bug"], deliverableId: "d1", dueDate: "2026-12-10", startDate: "2026-12-08" }),
  item("b", { title: "Write copy", status: "open", dueDate: "2026-12-20" }),
  item("c", { title: "Pick a name", status: "backlog" }),
  item("d", { title: "Dropped", status: "cancelled", dueDate: "2026-12-12" }),
];

describe("what the layouts draw", () => {
  it("shows the board's states as columns with a card's labels, priority, owner, late date, deliverable, and roll-up", async () => {
    const { BoardLayout } = await import("./BoardLayout.tsx");
    const html = renderToStaticMarkup(<BoardLayout {...props({}, WORK)} />);
    for (const w of ["Backlog", "To do", "In progress", "Blocked", "Done", "Cancelled"]) expect(html).toContain(`>${w} `);
    expect(html).toContain("Wire the portal");
    expect(html).toContain('aria-label="Add to To do" aria-expanded="false"');
    expect(html.match(/data-active="true"/g)).toHaveLength(2);
    expect(html).toContain("Bug");
    expect(html).toContain("High");
    expect(html).toContain("Portal");
    expect(html).toContain("1/4");
    expect(html).toContain("5d late");
    // Moving is the card's "..." menu, not a select on every card
    expect(html).toContain('aria-label="More for Write copy"');
    expect(html).not.toContain("wk-move");
    expect(html).toContain('draggable="true"');
  });

  it("follows Group by on the board, and leaves a client's board read-only", async () => {
    const { BoardLayout } = await import("./BoardLayout.tsx");
    const byPriority = renderToStaticMarkup(<BoardLayout {...props({ view: { ...blankView("board"), group: "priority" } }, WORK)} />);
    expect(byPriority).toContain(">Urgent ");
    expect(byPriority).toContain(">No priority ");
    const client = renderToStaticMarkup(<BoardLayout {...props({ operator: false }, WORK)} />);
    expect(client).not.toContain("More for Write copy");
    expect(client).not.toContain('draggable="true"');
    expect(client).not.toContain("Add to");
  });

  it("shows the spreadsheet with a header and a row for each item, editable cells for neon1, and group rows", async () => {
    const { SheetLayout } = await import("./SheetLayout.tsx");
    const html = renderToStaticMarkup(<SheetLayout {...props({ view: blankView("sheet") }, WORK)} />);
    expect(html).toContain('aria-label="Priority of Wire the portal"');
    expect(html).toContain('aria-label="Due date of Write copy"');
    expect(html).toContain("5d late");
    expect(html).toContain('aria-sort="none"');
    expect(html).toContain("Wire the portal");
    const sorted = renderToStaticMarkup(<SheetLayout {...props({ view: { ...blankView("sheet"), sort: [{ field: "dueDate", dir: "desc" }] } }, WORK)} />);
    expect(sorted).toContain('aria-sort="descending"');
    const grouped = renderToStaticMarkup(<SheetLayout {...props({ view: { ...blankView("sheet"), group: "status" }, groups: [{ key: "open", label: "To do", items: [WORK[1]!] }, { key: "doing", label: "In progress", items: [WORK[0]!] }] }, WORK)} />);
    expect(grouped).toContain('class="wk-sh-group"');
    expect(grouped).toContain('colSpan="10"');
    const client = renderToStaticMarkup(<SheetLayout {...props({ operator: false, view: blankView("sheet") }, WORK)} />);
    expect(client).not.toContain("Priority of Wire the portal");
  });

  it("offers a client editor a state only where the API would take it: not on an accepted step, a record, or neon1's option", async () => {
    const { SheetLayout } = await import("./SheetLayout.tsx");
    const { ListLayout } = await import("./ListLayout.tsx");
    const mixed = [
      item("t", { title: "Plain task", kind: "task", status: "open" }),
      item("h", { title: "Signed step", kind: "handoff", status: "done", fields: { accepted: { name: "F T-D", at: "2026-12-10T00:00:00.000Z" } } }),
      item("o", { title: "Open step", kind: "handoff", status: "open" }),
      item("p", { title: "Offered option", kind: "option", status: "proposed" }),
      item("x", { title: "Decision made", kind: "decision", status: "approved" }),
    ];
    for (const html of [
      renderToStaticMarkup(<SheetLayout {...props({ operator: false, view: blankView("sheet") }, mixed)} />),
      renderToStaticMarkup(<ListLayout {...props({ operator: false, view: blankView("list") }, mixed)} />),
    ]) {
      expect(html).toMatch(/State of Plain task|Mark done: Plain task/);
      expect(html).toMatch(/State of Open step|Mark done: Open step/);
      for (const dead of ["Signed step", "Offered option", "Decision made"]) {
        expect(html).not.toContain(`State of ${dead}`);
        expect(html).not.toContain(`Mark done: ${dead}`);
        expect(html).not.toContain(`Reopen ${dead}`);
      }
    }
  });

  it("shows the calendar's month, its items on their days, and the tray of work with no date", async () => {
    const { CalendarLayout } = await import("./CalendarLayout.tsx");
    const html = renderToStaticMarkup(<CalendarLayout {...props({}, WORK)} />);
    expect(html).toContain("December 2026");
    expect(html).toContain("Mon</span>");
    expect(html).toContain('aria-label="Mon, Dec 14"');
    expect(html).toContain("Write copy");
    expect(html).toContain('aria-label="No date"');
    expect(html).toContain("Pick a name");
    // Cancelled work has no place on a calendar
    expect(html).not.toContain("Dropped");
    // Dates open from the tray's chips (and a day's list); a chip itself stays one line
    expect(html).toContain("Dates for Pick a name");
    const client = renderToStaticMarkup(<CalendarLayout {...props({ operator: false }, WORK)} />);
    expect(client).not.toContain("Dates for Pick a name");
    expect(client).not.toContain('draggable="true"');
  });

  it("opens the phone's list on today: the past folds into Earlier, except days with open late work", async () => {
    const { CalendarLayout } = await import("./CalendarLayout.tsx");
    const rows = [
      item("old", { title: "Old done", status: "done", dueDate: "2026-12-04" }),
      item("late", { title: "Late open", dueDate: "2026-12-08" }),
      item("now", { title: "Due today", dueDate: TODAY }),
      item("next", { title: "Due later", dueDate: "2026-12-20" }),
    ];
    const days = m.agendaDays(rows, "2026-12-01", TODAY);
    expect(days.days).toEqual(["2026-12-08", "2026-12-15", "2026-12-20"]);
    expect(days.earlier).toEqual({ days: ["2026-12-04"], count: 1 });
    // Other months show every day
    expect(m.agendaDays(rows, "2026-11-01", TODAY).earlier.count).toBe(0);
    expect(m.agendaDays([item("n", { dueDate: "2027-01-03" })], "2027-01-01", TODAY).days).toEqual(["2027-01-03"]);
    const html = renderToStaticMarkup(<CalendarLayout {...props({}, rows)} />);
    expect(html).toContain("Earlier <small");
    expect(html).toContain('aria-expanded="false"');
    // The folded day's work stays out of the list until the fold opens; the late day stays
    expect(html.slice(html.indexOf('class="wk-cal-agenda"'))).not.toContain("Old done");
    expect(html.slice(html.indexOf('class="wk-cal-agenda"'))).toContain("Late open");
  });

  it("draws three lanes and names only the open items that did not fit", async () => {
    const { CalendarLayout } = await import("./CalendarLayout.tsx");
    const crowd = ["w", "x", "y", "z", "v"].map((id) => item(id, { dueDate: "2026-12-16" }));
    const html = renderToStaticMarkup(<CalendarLayout {...props({}, crowd)} />);
    expect(html).toContain('aria-label="2 more on December 16"');
    expect(html).toContain(">+2</button>");
    expect(html.match(/class="wk-cal-chip /g)).toHaveLength(3);
    expect(renderToStaticMarkup(<CalendarLayout {...props({}, crowd.slice(0, 3))} />)).not.toContain("more on");
    expect(m.weekLanes(crowd, m.monthGrid(TODAY)[2]!, 2).more[2]).toHaveLength(3);
  });

  it("shows the timeline with bars, a milestone, today and the target, and the work with no dates", async () => {
    const { TimelineLayout } = await import("./TimelineLayout.tsx");
    const html = renderToStaticMarkup(<TimelineLayout {...props({}, WORK)} />);
    expect(html).toContain("wk-tl-bar");
    expect(html).toContain("wk-tl-ms");
    expect(html).toContain("Today, ");
    expect(html).toContain("Target date, ");
    expect(html).toContain('aria-label="No dates"');
    expect(html).toContain("Pick a name");
    expect(html).not.toContain("Dropped");
    for (const z of ["Week", "Month", "Quarter"]) expect(html).toContain(`>${z}</button>`);
    expect(html).toContain("wk-tl-edge");
    const client = renderToStaticMarkup(<TimelineLayout {...props({ operator: false }, WORK)} />);
    expect(client).not.toContain("wk-tl-edge");
    expect(client).not.toContain("Dates for");
  });

  it("names late work, uses measured progress, and marks finished and blocked milestones", async () => {
    const { TimelineLayout } = await import("./TimelineLayout.tsx");
    const html = renderToStaticMarkup(<TimelineLayout {...props({}, [...WORK,
      item("x", { status: "done", dueDate: TODAY }), item("y", { status: "blocked", dueDate: TODAY }),
    ])} />);
    expect(html).toContain('class="wk-tl-bar is-doing is-late');
    expect(html).toContain("--share:25%");
    expect(html).toMatch(/title="Wire the portal, In progress, 1 of 4 done, [^"]*5d late"/);
    for (const s of ["open", "done", "blocked"]) expect(html).toContain(`class="wk-tl-ms is-${s}`);
    expect(html.match(/class="wk-tl-sample /g)).toHaveLength(4);
  });

  it("waits in each layout's own tracks without exposing controls", async () => {
    const { WorkWait } = await import("./WorkWait.tsx");
    for (const [layout, shape] of [["list", "rows"], ["sheet", "sh"], ["board", "bd"], ["calendar", "cal-week"], ["timeline", "tl"]] as const) {
      const html = renderToStaticMarkup(<WorkWait layout={layout} today={TODAY} />);
      expect(html).toContain('aria-busy="true"');
      expect(html).toContain(`wk-${shape}`);
      expect(html).not.toMatch(/<button|<input/);
    }
  });

  it("registers the five layouts in order", async () => {
    const { LAYOUTS } = await import("./layouts.tsx");
    expect(LAYOUTS.map((l) => l.id)).toEqual(["list", "board", "sheet", "calendar", "timeline"]);
    expect(LAYOUTS.map((l) => l.label)).toEqual(["List", "Board", "Spreadsheet", "Calendar", "Timeline"]);
  });
});
