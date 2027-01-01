// apps/web/src/components/change-approval.test.tsx - A change's row says what it does to the price before the initials, and
// stops saying it once the change is approved or dropped

import { Item, type Project } from "@1neon/domain";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { MeCtx, OrgCtx } from "../lib/context.ts";


// The component's modules read the address bar as they load, which this run doesn't have
vi.hoisted(() => vi.stubGlobal("location", new URL("https://example.invalid/1NEON/")));
const { ChangeApproval } = await import("./engagement.tsx");

const EFFECT = "Your initials add $400 to the price.";
const change = (status: string, fields: Record<string, unknown>) => Item.parse({ tenantId: "t", projectId: "p", version: 1, createdAt: "2026-12-05T00:00:00.000Z", updatedAt: "2026-12-05T00:00:00.000Z", updatedBy: "u", id: "c1", kind: "change", status, title: "Second report", rank: "a", fields });
const render = (item: Item, rateCents?: number, approver = "u") => renderToStaticMarkup(
  <QueryClientProvider client={new QueryClient()}>
    <MemoryRouter>
      <MeCtx value={{ user: { id: "u", name: "Priya Raman" }, operator: approver !== "u", orgs: [] } as never}>
        <OrgCtx value={{ org: { id: "t", slug: "acme", name: "Acme", timeZone: "America/New_York" }, access: "admin" } as never}>
          <ChangeApproval item={item} path="/t/t/projects/p" project={{ id: "p", people: [{ userId: approver, role: "decision_maker" }] } as unknown as Project} rateCents={rateCents} effect={EFFECT} />
        </OrgCtx>
      </MeCtx>
    </MemoryRouter>
  </QueryClientProvider>,
);


describe("a change's row", () => {
  it("says what the initials do to the price, before the box for them", () => {
    const html = render(change("open", { cost: "About 3 more hours", amount: 400 }));
    expect(html).toContain("Cost: About 3 more hours ($400)");
    expect(html.indexOf(EFFECT)).toBeGreaterThan(-1);
    expect(html.indexOf(EFFECT)).toBeLessThan(html.indexOf("Your initials to approve this change"));
  });

  it("doesn't call them your initials to someone who can't give them", () => {
    const html = render(change("open", { cost: "$400", amount: 400 }), undefined, "client");
    expect(html).toContain("Their initials add $400 to the price.");
    expect(html).not.toContain("Your initials");
  });

  it("gives hours in words their dollars at the rate in force", () => {
    expect(render(change("open", { cost: "About 3 more hours" }), 12_000)).toContain("Cost: About 3 more hours ($360 at $120 an hour)");
  });

  it("no longer says it once the change is approved or dropped", () => {
    expect(render(change("open", { cost: "$400", amount: 400, agreed: { by: "u", name: "Priya Raman", initials: "PR", at: "2026-12-06T00:00:00.000Z" } }))).not.toContain(EFFECT);
    expect(render(change("declined", { cost: "$400", amount: 400 }))).not.toContain(EFFECT);
  });
});
