// apps/web/src/components/invoices-unpriced.test.tsx - On a fixed price, a change approved in words alone is on no invoice, and Invoices says so.


import { Item, Project } from "@1neon/domain";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { MeCtx, OrgCtx } from "../lib/context.ts";


vi.hoisted(() => vi.stubGlobal("location", new URL("https://example.invalid/1NEON/")));
const { Invoices } = await import("./billing.tsx");

const row = (kind: string, id: string, status: string, fields: Record<string, unknown>, title = id) => Item.parse({ tenantId: "t", projectId: "p", version: 1, createdAt: "2026-12-05T00:00:00.000Z", updatedAt: "2026-12-05T00:00:00.000Z", updatedBy: "u", id, kind, status, title, rank: id, fields });
const FIXED = row("decision", "d1", "approved", { optionId: "o1", approvedAt: "2026-12-01T00:00:00.000Z", terms: { pricing: "fixed", fixedCents: 480_000 } }, "Approved: Intake");
const change = (fields: Record<string, unknown>) => row("change", "c1", "open", { ...fields, agreed: { by: "u", name: "Dana", initials: "DR", at: "2026-12-06T00:00:00.000Z" } }, "Spanish form");
const PROJECT = { id: "p", key: "ACME-1", stageId: "needs", flow: undefined, template: "blank", workflow: "neon" } as unknown as Project;

const render = (items: Item[]) => renderToStaticMarkup(
  <QueryClientProvider client={new QueryClient()}>
    <MemoryRouter>
      <MeCtx value={{ user: { id: "u", name: "Pradeep" }, operator: true, orgs: [] } as never}>
        <OrgCtx value={{ org: { id: "t", slug: "acme", name: "Acme", timeZone: "America/New_York", stages: [] }, access: "admin" } as never}>
          <Invoices items={items} docs={[]} path="/t/t/projects/p" project={PROJECT} />
        </OrgCtx>
      </MeCtx>
    </MemoryRouter>
  </QueryClientProvider>,
);


describe("a change approved in words alone, on a fixed price", () => {
  it("is named as on no invoice", () => {
    expect(render([FIXED, change({ cost: "$900 more" })])).toContain("Not on any invoice yet: Spanish form, $900 more.");
  });

  it("is named with its amount, until an issued invoice names it", () => {
    const priced = change({ cost: "$900 more", amount: 900 });
    expect(render([FIXED, priced])).toContain("Approved and not on an issued invoice: Spanish form ($900).");
    const billed = row("invoice", "i1", "issued", { type: "progress", number: "INV-0001-01", lines: [{ text: "Spanish form", qty: 1, unitCents: 90_000, ref: "c1" }] });
    expect(render([FIXED, priced, billed])).not.toContain("not on an issued invoice");
  });
});
