// apps/web/src/components/hours-card.test.tsx - The Hours card says the same money facts for each phase as for one estimate.


import { Item } from "@1neon/domain";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { MeCtx, OrgCtx } from "../lib/context.ts";


// The component's modules read the address bar as they load, which this run doesn't have
vi.hoisted(() => vi.stubGlobal("location", new URL("https://example.invalid/1NEON/")));
const { Hours } = await import("./billing.tsx");

const TERMS = { pricing: "estimate", rateCents: 10_000, hoursLow: 10, hoursHigh: 20 };
const row = (kind: string, id: string, status: string, fields: Record<string, unknown>, title = id) => Item.parse({ tenantId: "t", projectId: "p", version: 1, createdAt: "2026-12-05T00:00:00.000Z", updatedAt: "2026-12-05T00:00:00.000Z", updatedBy: "u", id, kind, status, title, rank: id, fields });
const decision = (id: string, title: string, at: string, extra = {}) => row("decision", id, "approved", { optionId: `${id}-option`, approvedAt: at, terms: TERMS, ...extra }, `Approved: ${title}`);
const FIRST = decision("d1", "Discovery", "2026-12-01T00:00:00.000Z");
const ROWS = [
  row("change", "c1", "open", { cost: "$3,000", amount: 3000, phase: "d1", agreed: { by: "u", name: "Priya Raman", initials: "PR", at: "2026-12-06T00:00:00.000Z" } }, "Second report"),
  row("change", "c2", "open", { cost: "About 3 more hours", phase: "d1", agreed: { by: "u", name: "Priya Raman", initials: "PR", at: "2026-12-06T00:00:00.000Z" } }, "Extra review"),
  row("time", "h1", "done", { date: "2026-12-05", hours: 18, phase: "d1" }),
  row("time", "h2", "done", { date: "2026-12-05", hours: 2, noCharge: "goodwill", phase: "d1" }),
];

const render = (items: Item[]) => renderToStaticMarkup(
  <QueryClientProvider client={new QueryClient()}>
    <MemoryRouter>
      <MeCtx value={{ user: { id: "u", name: "Priya Raman" }, operator: false, orgs: [] } as never}>
        <OrgCtx value={{ org: { id: "t", slug: "acme", name: "Acme", timeZone: "America/New_York" }, access: "admin" } as never}>
          <Hours items={items} path="/t/t/projects/p" projectKey="ACME-1" />
        </OrgCtx>
      </MeCtx>
    </MemoryRouter>
  </QueryClientProvider>,
);

const says = (html: string) => {
  expect(html).toContain("Any sales tax that applies is added on the invoice.");
  // Approved with an amount: billed at that amount, and said so. In words only: waits for a revised option, with its dollars at the rate
  expect(html).toContain("Approved on top of this estimate: Second report ($3,000).");
  expect(html).toContain("Not in this price yet: Extra review, About 3 more hours ($300 at $100 an hour). neon1 adds this with a revised option for you to approve.");
  expect(html).toContain("unless you approve a change with its price first");
  expect(html).toContain("Another 2 hours at no charge.");
  expect(html).toContain("90% of the high end");
};


describe("the Hours card", () => {
  it("says the tax, the changes outside the price, and the free hours with one estimate", () => {
    says(render([FIRST, ...ROWS]));
  });

  it("says them for the phase they belong to when there are two", () => {
    const html = render([FIRST, decision("d2", "Build", "2026-12-02T00:00:00.000Z", { adds: "d1" }), ...ROWS]);
    says(html);
    expect(html).toContain("Discovery: 18 hours logged");
    expect(html).toContain("Build: 0 hours logged");
    // Once, in its own phase
    expect(html.split("Not in this price yet")).toHaveLength(2);
    expect(html.split('class="hours-bar')).toHaveLength(3);
  });
});
