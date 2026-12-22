// apps/web/src/plan/plan.test.tsx - What the Plan sections draw: neon1 gets add, edit, and delete; a client gets the same plan to read,
// with no controls, and nothing at all for a part or deliverable section that holds nothing.


import { Item } from "@1neon/domain";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { DeliverableRow, PartRow } from "../lib/work.ts";


// The prefs module, reached through the shared components, reads the page address when it loads
vi.stubGlobal("location", { pathname: "/1NEON/o/acme/projects/APP-1/plan" });
let D: typeof import("./Deliverables.tsx");
let P: typeof import("./Parts.tsx");
beforeAll(async () => {
  D = await import("./Deliverables.tsx");
  P = await import("./Parts.tsx");
});


const TODAY = "2026-12-14";
const stamp = { tenantId: "t", projectId: "p", version: 1, createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u" };
const item = (id: string, patch: Record<string, unknown> = {}) => Item.parse({ ...stamp, id, kind: "task", title: `Task ${id}`, status: "open", rank: id, ...patch });

const ITEMS = [item("a", { deliverableId: "d1", status: "done" }), item("b", { deliverableId: "d1" }), item("c")];
const DELIVERABLES: DeliverableRow[] = [
  { ...stamp, id: "d1", name: "Customer portal", summary: "Sign-in and billing", dueDate: "2026-12-10", progress: { done: 1, total: 2, percent: 50 } },
  { ...stamp, id: "d2", name: "Handover", summary: "", progress: { done: 0, total: 0, percent: undefined } },
];
const PARTS: PartRow[] = [
  { ...stamp, id: "s1", name: "Build", summary: "", startDate: "2026-12-08", endDate: "2026-12-19", state: "current", progress: { done: 1, total: 4, percent: 25 } },
  { ...stamp, id: "s2", name: "Test", summary: "", startDate: "2026-12-21", endDate: "2027-01-02", state: "upcoming", progress: { done: 0, total: 0, percent: undefined } },
  { ...stamp, id: "s0", name: "Plan", summary: "", startDate: "2026-11-24", endDate: "2026-12-05", state: "past", progress: { done: 3, total: 3, percent: 100 } },
];

const noop = () => {};
const html = (node: React.ReactElement) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>);
const dProps = { items: ITEMS, today: TODAY, onOpen: noop, statusOf: (i: Item) => i.status, onAdd: noop, onEdit: noop, onRemove: noop };
const pProps = { items: ITEMS, today: TODAY, onAdd: noop, onEdit: noop, onRemove: noop, onAddWork: noop };


describe("Deliverables", () => {
  it("shows a card with its due date, the days late in words, 'done of total', and a bar", () => {
    const out = html(<D.Deliverables rows={DELIVERABLES} editable={false} {...dProps} />);
    expect(out).toContain("Customer portal");
    expect(out).toContain("Due Dec 10");
    expect(out).toContain("4d late");
    expect(out).toContain("1 of 2 done");
    expect(out).toContain('role="img" aria-label="1 of 2 done"');
    expect(out).toContain("No work yet");
  });
  it("flags a late one with a badge, says what is missing when nothing is linked, and links the unlinked open items to Work", () => {
    const late: DeliverableRow[] = [{ ...DELIVERABLES[1]!, dueDate: "2026-12-01" }];
    const out = html(<D.Deliverables rows={late} editable={false} work="/o/acme/projects/APP-1/work?layout=list&deliverable=none" {...dProps} />);
    expect(out).toContain('class="tag plan-late due-late">13d late');
    expect(out).toContain("Nothing linked");
    expect(out).not.toContain("No work yet");
    expect(out).toContain('href="/o/acme/projects/APP-1/work?layout=list&amp;deliverable=none"');
  });
  it("keeps 'No work yet' for an empty deliverable that is not late", () => {
    const out = html(<D.Deliverables rows={[{ ...DELIVERABLES[1]!, dueDate: "2026-12-30" }]} editable={false} {...dProps} />);
    expect(out).toContain("No work yet");
    expect(out).not.toContain("late");
  });
  it("lists a deliverable's items behind a fold, each linking to its address, and counts the open ones outside any", () => {
    const out = html(<D.Deliverables rows={DELIVERABLES} editable={false} {...dProps} />);
    expect(out).toContain("<details");
    expect(out).toContain('href="#item-b"');
    expect(out).toContain("1 open item isn&#x27;t in a deliverable.");
  });
  it("gives neon1 Add, Edit, and Delete, and a client none", () => {
    const neon1 = html(<D.Deliverables rows={DELIVERABLES} editable {...dProps} />);
    expect(neon1).toContain("Add deliverable");
    expect(neon1).toContain('aria-label="More for Customer portal"');
    expect(neon1).not.toContain('aria-label="Edit Customer portal"');
    expect(neon1).not.toContain('aria-label="Delete Customer portal"');
    const client = html(<D.Deliverables rows={DELIVERABLES} editable={false} {...dProps} />);
    expect(client).not.toContain("Add deliverable");
    expect(client).not.toContain("<button");
    expect(client).not.toContain("Edit ");
  });
  it("draws nothing for a client when nothing is planned, and an add button for neon1", () => {
    expect(html(<D.Deliverables rows={[]} editable={false} {...dProps} />)).toBe("");
    expect(html(<D.Deliverables rows={[]} editable {...dProps} />)).toContain("Add deliverable");
  });
});


describe("Parts", () => {
  it("heads the part running now with its dates, days left, and progress", () => {
    const out = html(<P.Parts rows={PARTS} editable={false} {...pProps} />);
    expect(out).toContain("Part 2 of 3");
    expect(out).toContain("Dec 8 to Dec 19");
    expect(out).toContain("5 days left");
    expect(out).toContain("1 of 4 done");
  });
  it("lists Upcoming as rows, and Past behind a fold", () => {
    const out = html(<P.Parts rows={PARTS} editable={false} {...pProps} />);
    expect(out).toContain("Upcoming");
    expect(out).toContain("Dec 21 to Jan 2, 2027");
    expect(out).toContain("Starts in 7 days");
    expect(out).toMatch(/<details[^>]*>.*Past/);
    expect(out).toContain("3 of 3 done");
  });
  it("gives neon1 Add work on a part still to run, and a client no controls", () => {
    const neon1 = html(<P.Parts rows={PARTS} editable {...pProps} />);
    expect(neon1).toContain("Add part");
    expect(neon1).toContain('aria-label="More for Build"');
    expect(neon1).toContain('aria-label="More for Test"');
    expect(neon1).toContain('aria-label="More for Plan"');
    const client = html(<P.Parts rows={PARTS} editable={false} {...pProps} />);
    expect(client).not.toContain("<button");
  });
  it("draws nothing for a client with no parts", () => {
    expect(html(<P.Parts rows={[]} editable={false} {...pProps} />)).toBe("");
  });
});
