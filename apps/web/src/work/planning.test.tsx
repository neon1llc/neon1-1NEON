// apps/web/src/work/planning.test.tsx - The planning controls render what they should: a label chip with its parent,
// the labels row read-only for a reader, and the view strip's Triage tab with its count.


import type { Label, SavedView } from "@1neon/domain";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

// The components reach the prefs module, which reads the page address when it loads
vi.stubGlobal("location", { pathname: "/1NEON/o/acme/projects/APP-1/work" });
let LabelChip: typeof import("./labels.tsx").LabelChip;
let Labels: typeof import("./labels.tsx").Labels;
let ViewTabs: typeof import("./saved-views.tsx").ViewTabs;
beforeAll(async () => {
  ({ LabelChip, Labels } = await import("./labels.tsx"));
  ({ ViewTabs } = await import("./saved-views.tsx"));
});

const label = (id: string, name: string, extra: Partial<Label> = {}) => ({ id, name, color: "info", tenantId: "t", projectId: "p", version: 1, ...extra }) as Label;
const LABELS = [label("a", "Area"), label("b", "Billing", { parentId: "a", color: "red" })];
const BY = new Map(LABELS.map((l) => [l.id, l]));


describe("labels", () => {
  it("shows a nested label under its parent's name, in its own color token", () => {
    const html = renderToStaticMarkup(<LabelChip label={LABELS[1]!} byId={BY} />);
    expect(html).toContain("Area / Billing");
    expect(html).toContain("var(--red)");
  });

  it("gives a reader the chips and no picker, and nothing at all when an item has none", () => {
    const read = renderToStaticMarkup(<Labels tid="t" pid="p" labels={LABELS} selected={["b"]} onChange={() => undefined} editable={false} />);
    expect(read).toContain("Area / Billing");
    expect(read).not.toContain("Add label");
    expect(renderToStaticMarkup(<Labels tid="t" pid="p" labels={LABELS} selected={[]} onChange={() => undefined} editable={false} />)).toBe("");
  });

  it("gives an editor the picker, worded by whether the item has labels yet", () => {
    expect(renderToStaticMarkup(<Labels tid="t" pid="p" labels={LABELS} selected={[]} onChange={() => undefined} editable />)).toContain("Add label");
    expect(renderToStaticMarkup(<Labels tid="t" pid="p" labels={LABELS} selected={["a"]} onChange={() => undefined} editable />)).toContain(">Edit<");
  });
});


describe("the view strip's Triage tab", () => {
  const strip = (triage?: { count: number; on: boolean }, views: SavedView[] = [], canChange = true) => renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}><ViewTabs tid="t" views={views} canChange={canChange} onOpen={() => undefined} triage={triage && { ...triage, open: () => undefined }} /></QueryClientProvider>,
  );

  it("comes first, with the count waiting, and is pressed while the inbox is open", () => {
    const html = strip({ count: 3, on: true });
    expect(html.indexOf("Triage")).toBeLessThan(html.indexOf("All work"));
    expect(html).toContain("3</small>");
    expect(html).toMatch(/aria-pressed="true"[^>]*>Triage/);
    expect(html).toMatch(/aria-pressed="false"[^>]*>All work/);
  });

  it("shows no count when nothing waits, and no strip at all for a client", () => {
    expect(strip({ count: 0, on: false })).not.toContain("<small");
    expect(strip(undefined)).toBe("");
  });

  const view = (name: string, visibility: "personal" | "shared"): SavedView => ({ tenantId: "t", userId: "u", id: `v-${name}`, name, visibility, filter: { archived: "hide" }, group: "none", sort: [], version: 1, createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u" });

  it("marks a shared view, gives neon1 its menu, and gives a client the tab alone", () => {
    const views = [view("Mine", "personal"), view("Open work", "shared")];
    const neon = strip(undefined, views);
    expect(neon).toContain("shared with the project");
    expect(neon).toContain("More for Open work");
    const client = strip(undefined, [views[1]!], false);
    expect(client).toContain("Open work");
    expect(client).toContain("shared with the project");
    expect(client).not.toContain("More for");
  });
});
