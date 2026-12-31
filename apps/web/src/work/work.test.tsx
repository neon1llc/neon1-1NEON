// apps/web/src/work/work.test.tsx - The Work view's state: the address round-trips, filters, groups, and order
// run through runView, a saved view opens and shows when it differs, and a client's view stays calm.


import { Item, type SavedView } from "@1neon/domain";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { WorkViewState } from "./types.ts";
import type { Names } from "./view-state.ts";


// The prefs module reads the page address when it loads
vi.stubGlobal("location", { pathname: "/1NEON/o/acme/projects/APP-1/work" });
let v: typeof import("./view-state.ts");
let hook: typeof import("./use-work-view.ts");
beforeAll(async () => {
  v = await import("./view-state.ts");
  hook = await import("./use-work-view.ts");
});

const TODAY = "2026-12-15";
const LAYOUTS = ["list", "board", "timeline"];

/** A validated item; later patches win */
const item = (id: string, patch: Record<string, unknown> = {}) => Item.parse({
  tenantId: "t", projectId: "p", id, kind: "task", title: id, status: "open", rank: id,
  createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u", version: 1, ...patch,
});

const ITEMS = [
  item("a", { priority: "high", assigneeId: "u1", labelIds: ["bug"], dueDate: "2026-12-20", status: "doing", partId: "s1" }),
  item("b", { priority: "urgent", labelIds: ["bug", "ui"], deliverableId: "d1", status: "open" }),
  item("c", { status: "done", assigneeId: "u2", title: "Ship the portal" }),
  item("d", { status: "cancelled", archivedAt: "2026-12-10T00:00:00.000Z" }),
  item("e", { parentId: "a", priority: "low" }),
];

const NAMES: Names = {
  status: (s) => s, kind: (k) => k, priority: { urgent: "Urgent", high: "High", medium: "Medium", low: "Low", none: "No priority" },
  label: (id) => id, member: (id) => id, deliverable: (id) => id, part: (id) => id, parent: (id) => id,
};

const sp = (q: string) => new URLSearchParams(q);
const ids = (xs: { id: string }[]) => xs.map((i) => i.id);


describe("the view in the address", () => {
  it("reads every filter, the group, the order, and the display choices", () => {
    const s = v.parseView(sp("layout=board&status=open,doing&priority=urgent,high&label=bug&assignee=none&deliverable=d1&part=s1&kind=task,request&q=ship&archived=include&group=part&order=dueDate&dir=desc&subs=0&props=due,labels"), LAYOUTS, "list");
    expect(s).toMatchObject({
      layout: "board", group: "part", subItems: false, props: ["labels", "due"],
      sort: [{ field: "dueDate", dir: "desc" }],
      filter: { statuses: ["open", "doing"], priorities: ["urgent", "high"], labelIds: ["bug"], assigneeId: null, deliverableId: "d1", partId: "s1", kinds: ["task", "request"], text: "ship", archived: "include" },
    });
  });

  it("writes back what it read, and a blank view writes only its layout", () => {
    const q = "layout=board&status=open%2Cdoing&priority=urgent&assignee=none&part=s1&group=part&order=dueDate&dir=desc&subs=0&props=due%2Clabels";
    const s = v.parseView(sp(q), LAYOUTS, "list");
    expect(v.parseView(v.writeView(s, "v9"), LAYOUTS, "list")).toEqual(s);
    expect(v.writeView(s, "v9").get("view")).toBe("v9");
    expect(v.writeView(v.blankView("list")).toString()).toBe("layout=list");
    // Play it back stays open through a change of view, and isn't opened by one
    expect(v.keepPast(v.writeView(v.blankView("list")), new URLSearchParams("layout=board&past=1")).toString()).toBe("layout=list&past=1");
    expect(v.keepPast(v.writeView(v.blankView("list")), new URLSearchParams("layout=board")).toString()).toBe("layout=list");
  });

  it("ignores values it doesn't know, so an old or edited link still opens", () => {
    const s = v.parseView(sp("layout=spreadsheet&priority=huge&kind=nope&group=sideways&order=colour&archived=maybe&triage=pending,never"), LAYOUTS, "timeline");
    expect(s.layout).toBe("timeline");
    expect(s.filter).toEqual({ archived: "hide", triage: ["pending"] });
    expect(s.group).toBe("none");
    expect(s.sort).toEqual([]);
  });

  it("keeps \"none\" for a deliverable and a part in the link, a saved view, and the count", () => {
    const s = v.parseView(sp("layout=list&part=none&deliverable=none&priority=high"), LAYOUTS, "list");
    expect(s.filter).toMatchObject({ partId: "none", deliverableId: "none", priorities: ["high"] });
    expect(v.writeView(s).toString()).toBe("layout=list&priority=high&deliverable=none&part=none");
    expect(v.filterCount(s.filter)).toBe(3);
    // Work with neither, together with another filter
    expect(ids(v.runWork(s, ITEMS, TODAY, NAMES).items)).toEqual([]);
    const both = v.parseView(sp("part=none&deliverable=none"), LAYOUTS, "list");
    expect(ids(v.runWork(both, ITEMS, TODAY, NAMES).items).sort()).toEqual(["c", "e"]);
    expect(v.differs(both, { filter: { archived: "hide", partId: "none" }, group: "none", sort: [] })).toBe(true);
  });

  it("tells a link to a saved view alone from a view that has been changed", () => {
    expect(v.hasViewParams(sp("view=v1"))).toBe(false);
    expect(v.hasViewParams(sp("view=v1&q=x"))).toBe(true);
  });
});


describe("running the view", () => {
  const run = (q: string, lanes = false) => v.runWork(v.parseView(sp(q), LAYOUTS, "list"), ITEMS, TODAY, NAMES, lanes);

  it("hides archived work unless asked, and shows only it on request", () => {
    expect(ids(run("").items)).not.toContain("d");
    expect(ids(run("archived=only").items)).toEqual(["d"]);
    expect(ids(run("archived=include").items)).toContain("d");
  });

  it("keeps what each filter keeps: state, priority, label, assignee (or none), deliverable, part, text", () => {
    expect(ids(run("status=doing,done").items)).toEqual(["a", "c"]);
    expect(ids(run("priority=urgent").items)).toEqual(["b"]);
    expect(ids(run("label=ui").items)).toEqual(["b"]);
    expect(ids(run("assignee=none").items)).toEqual(["b", "e"]);
    expect(ids(run("assignee=u2").items)).toEqual(["c"]);
    expect(ids(run("deliverable=d1").items)).toEqual(["b"]);
    expect(ids(run("part=s1").items)).toEqual(["a"]);
    expect(ids(run("q=portal").items)).toEqual(["c"]);
  });

  it("folds finished and cancelled rows after open work, keeping finished children with their open parent", () => {
    const rows = [item("first", { status: "done" }), item("child", { parentId: "a", status: "done" }), ...ITEMS];
    for (const layout of ["list", "sheet"] as const) {
      const state = v.blankView(layout);
      state.filter.archived = "include";
      const groups = v.runWork(state, rows, TODAY, NAMES).groups;
      expect(groups.map((g) => [g.label, ids(g.items)])).toEqual([["", ["a", "child", "b", "e"]], ["Done", ["c", "d", "first"]]]);
      expect(v.splitRows(state, [rows[1]!])?.[1]?.items).toEqual([rows[1]]);
      expect(v.splitRows(state, [rows[0]!], new Set(["first"]))).toHaveLength(1);
    }
  });

  it("sets a sub-item one step in only under its visible parent or a sibling already in", () => {
    const rows = [item("p"), item("k1", { parentId: "p" }), item("k2", { parentId: "p" }), item("x"), item("k3", { parentId: "p" }), item("orphan", { parentId: "gone" })];
    expect([...v.nestedIds(rows)]).toEqual(["k1", "k2"]);
    expect([...v.nestedIds(rows.slice(1))]).toEqual([]);
  });

  it("respects grouping, explicit order, status filters, and other layouts", () => {
    for (const q of ["order=rank", "status=done", "layout=board", "layout=timeline"]) {
      expect(run(q).groups.map((g) => g.key)).toEqual(["all"]);
    }
    expect(run("group=kind").groups.map((g) => g.key)).toEqual(["task"]);
    expect(run("priority=high").groups.map((g) => g.key)).toEqual(["all"]);
  });

  it("orders by the chosen field and direction, with no value last", () => {
    expect(ids(run("order=priority").items)).toEqual(["b", "a", "e", "c"]);
    expect(ids(run("order=dueDate").items)).toEqual(["a", "b", "c", "e"]);
    expect(ids(run("order=dueDate&dir=desc").items)).toEqual(["a", "b", "c", "e"]);
  });

  it("puts state groups in the order work moves, and offers the empty lanes to someone who can add", () => {
    expect(run("group=status").groups.map((g) => g.key)).toEqual(["open", "doing", "done"]);
    expect(run("group=status", true).groups.map((g) => g.key)).toEqual(["open", "doing", "blocked", "done"]);
  });

  it("groups by priority from urgent down, and a labeled item sits in each of its labels", () => {
    expect(run("group=priority").groups.map((g) => g.key)).toEqual(["urgent", "high", "low", "none"]);
    const labels = run("group=label").groups;
    expect(labels.map((g) => [g.key, ids(g.items)])).toEqual([["bug", ["a", "b"]], ["ui", ["b"]], ["none", ["c", "e"]]]);
    expect(ids(run("group=label").items).sort()).toEqual(["a", "b", "c", "e"]);
  });

  it("puts nothing-set groups last and names every group", () => {
    const g = run("group=assignee").groups;
    expect(g.at(-1)).toMatchObject({ key: "unassigned", label: "Unassigned" });
    expect(run("group=priority").groups[0]!.label).toBe("Urgent");
  });

  it("leaves sub-items under their parent when asked", () => {
    expect(ids(run("subs=0").items)).not.toContain("e");
    expect(ids(run("").items)).toContain("e");
  });

  it("starts a quick add with what its section stands for", () => {
    expect(v.addIn("status", "doing")).toEqual({ status: "doing" });
    expect(v.addIn("label", "bug")).toEqual({ labelIds: ["bug"] });
    expect(v.addIn("part", "s1")).toEqual({ partId: "s1" });
    expect(v.addIn("assignee", "unassigned")).toEqual({});
    expect(v.addIn("none", "all")).toEqual({});
  });
});


describe("saved views", () => {
  const saved = { filter: { statuses: ["open", "doing"], archived: "hide" }, group: "status", sort: [] } as Pick<SavedView, "filter" | "group" | "sort">;

  it("differs only when filter, group, or order differ, whatever the list order", () => {
    const same = v.fromSaved({ ...saved, filter: { archived: "hide", statuses: ["doing", "open"] } }, "board");
    expect(v.differs(same, saved)).toBe(false);
    expect(v.differs({ ...same, sort: [{ field: "rank", dir: "asc" }] }, saved)).toBe(true);
    expect(v.differs({ ...same, group: "priority" }, saved)).toBe(true);
    expect(v.differs({ ...same, filter: { ...same.filter, text: "x" } }, saved)).toBe(true);
    // The layout and the row display are the person's own
    expect(v.differs({ ...same, layout: "timeline", subItems: false }, saved)).toBe(false);
  });

  it("counts the filters that are on", () => {
    expect(v.filterCount({ archived: "hide" })).toBe(0);
    expect(v.filterCount({ archived: "only", statuses: ["open"], assigneeId: null })).toBe(3);
  });
});


// The hook, read through a probe inside the router
function probe(url: string, extra: Partial<Parameters<typeof hook.useWorkView>[0]> = {}) {
  let out: { state: WorkViewState; ids: string[]; groups: string[]; dirty: boolean; savedId?: string } | undefined;
  function Probe() {
    const w = hook.useWorkView({ pid: "p1", items: ITEMS, today: TODAY, names: NAMES, layouts: LAYOUTS, saved: [], lanes: false, ...extra });
    out = { state: w.state, ids: ids(w.items), groups: w.groups.map((g) => g.key), dirty: w.dirty, savedId: w.savedId };
    return null;
  }
  renderToStaticMarkup(<MemoryRouter initialEntries={[url]}><Probe /></MemoryRouter>);
  return out!;
}

describe("useWorkView", () => {
  it("opens the layout the address names, else an old Board or Timeline link's, else the list", () => {
    expect(probe("/x?layout=timeline").state.layout).toBe("timeline");
    expect(probe("/x", { implied: "board" }).state.layout).toBe("board");
    expect(probe("/x?layout=nope", { implied: "nope" }).state.layout).toBe("list");
  });

  it("runs the address's filters and group over the items", () => {
    const r = probe("/x?priority=urgent,high&group=priority");
    expect(r.ids).toEqual(["a", "b"]);
    expect(r.groups).toEqual(["urgent", "high"]);
  });

  it("keeps a client's view free of put-away work and triage, whatever the address says", () => {
    const calm = probe("/x?archived=only&triage=pending", { calm: true });
    expect(calm.state.filter).toMatchObject({ archived: "hide" });
    expect(calm.state.filter.triage).toBeUndefined();
    expect(calm.ids).not.toContain("d");
  });

  const SAVED = [{ id: "v1", name: "Mine", projectId: "p1", version: 3, filter: { statuses: ["doing"], archived: "hide" }, group: "none", sort: [] }] as unknown as SavedView[];

  it("opens a saved view from its link alone, unchanged", () => {
    const r = probe("/x?view=v1", { saved: SAVED });
    expect(r.savedId).toBe("v1");
    expect(r.ids).toEqual(["a"]);
    expect(r.dirty).toBe(false);
  });

  it("marks a saved view changed once the address holds a different working view", () => {
    expect(probe("/x?layout=list&view=v1&status=doing", { saved: SAVED }).dirty).toBe(false);
    expect(probe("/x?layout=list&view=v1&status=doing,open", { saved: SAVED }).dirty).toBe(true);
    // Every filter removed is a change too, not a return to the saved view
    expect(probe("/x?layout=list&view=v1", { saved: SAVED }).dirty).toBe(true);
  });
});
