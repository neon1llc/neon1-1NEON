// apps/api/src/change.test.ts - A change that touches the agreed time or cost waits for the decision maker.


import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const EDITOR = "tomas@harborlineoutfitters.example";
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let app: ReturnType<typeof createApp>;
let base: string;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
  const pid = (await repo.listProjects(s.acme.id)).find((p) => p.key === "FLOW-1")!.id;
  base = `/t/${s.acme.id}/projects/${pid}/items`;
});


/** Call the API as a member of the seeded organization */
async function call(who: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": who }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

const add = (fields: Record<string, unknown>) => call(OP, "POST", base, { kind: "change", title: "Add a second pickup location", fields });


describe("change approval", () => {
  it("records the decision maker's initials against the stated time and cost", async () => {
    const made = await add({ time: "One more week", cost: "About 6 hours", agreed: { by: "x", name: "x", initials: "X", at: "2026-01-01T00:00:00.000Z" } });
    expect(made.status).toBe(201);
    expect(made.json.fields.agreed).toBeUndefined();
    const ok = await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
    expect(ok.status).toBe(200);
    expect(ok.json.fields.agreed).toMatchObject({ initials: "PR", name: "Priya Raman" });
  });

  it("waits on neon1 while unpriced, then tells the decision maker the moment it carries a time or cost", async () => {
    const asked = async () => (await repo.listAuditMatching(s.acme.id, 50, (x) => x.action === "change.asked")).length;
    const before = await asked();
    const made = await call(EDITOR, "POST", base, { kind: "change", title: "Wire the label printer too", fields: {} });
    expect(made.status).toBe(201);
    expect(await asked()).toBe(before);
    const waiting = async (who: string) => ((await call(who, "GET", `/t/${s.acme.id}/workspace?waiting=all`)).json.waiting as { title: string }[]).map((w) => w.title);
    expect(await waiting(OP)).toContain("Add the effect on time and cost: Wire the label printer too");
    expect((await waiting(s.raj.email)).some((t) => t.includes("label printer"))).toBe(false);
    const priced = await call(OP, "PATCH", `${base}/${made.json.id}`, { version: made.json.version, fields: { cost: "$95" } });
    expect(priced.status).toBe(200);
    expect(await asked()).toBe(before + 1);
    expect(await waiting(OP)).not.toContain("Add the effect on time and cost: Wire the label printer too");
    expect(await waiting(s.raj.email)).toContain("Approve the change: Wire the label printer too");
    // A reworded change with the same numbers doesn't ask again
    await call(OP, "PATCH", `${base}/${made.json.id}`, { version: priced.json.version, body: "Same fix as the kitchen printer" });
    expect(await asked()).toBe(before + 1);
  });

  it("says in the activity what a new time or cost replaced, with the rest of the save", async () => {
    const made = await add({ time: "One more week", cost: "$400" });
    const next = await call(EDITOR, "PATCH", `${base}/${made.json.id}`, { version: made.json.version, title: "Add two pickup locations", fields: { ...made.json.fields, cost: "$900" } });
    expect(next.status).toBe(200);
    const [asked] = await repo.listAuditMatching(s.acme.id, 1, (x) => x.action === "change.asked" && x.target === made.json.id);
    const said = asked!.details!.join("; ");
    expect(said).toContain("$400");
    expect(said).toContain("$900");
    expect(said).toContain("Add two pickup locations");
  });

  it("waits in the decision maker's Needs you until approved, and not in anyone else's", async () => {
    const made = await add({ time: "One more week" });
    type W = { action: string; title: string; itemId: string };
    const needs = async (who: string) => (await call(who, "GET", `/t/${s.acme.id}/workspace?waiting=all`)).json.waiting as W[];
    expect((await needs(s.raj.email)).find((w) => w.itemId === made.json.id)).toMatchObject({ action: "approve", title: "Approve the change: Add a second pickup location" });
    // The seeded SEC-1 change waits on Priya too
    expect((await needs(s.raj.email)).some((w) => w.action === "approve" && w.title.includes("web store's database"))).toBe(true);
    expect((await needs(EDITOR)).some((w) => w.action === "approve")).toBe(false);
    await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
    expect((await needs(s.raj.email)).some((w) => w.itemId === made.json.id)).toBe(false);
  });

  it("refuses an editor who isn't the decision maker, and a stale read", async () => {
    const made = await add({ time: "One more week" });
    expect((await call(EDITOR, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "TG" })).status).toBe(403);
    expect((await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version + 1, initials: "PR" })).status).toBe(409);
  });

  it("holds the change open until it is approved, and asks again when its numbers change", async () => {
    const made = await add({ cost: "About 6 hours" });
    const early = await call(OP, "PATCH", `${base}/${made.json.id}`, { version: made.json.version, status: "done" });
    expect(early.status).toBe(409);
    const ok = await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
    const edited = await call(OP, "PATCH", `${base}/${made.json.id}`, { version: ok.json.version, fields: { cost: "About 10 hours" } });
    expect(edited.status).toBe(200);
    expect(edited.json.fields.agreed).toBeUndefined();
  });

  it("needs no approval when neither time nor cost changes", async () => {
    const made = await add({});
    expect((await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" })).status).toBe(400);
    expect((await call(OP, "PATCH", `${base}/${made.json.id}`, { version: made.json.version, status: "done" })).status).toBe(200);
  });
});
