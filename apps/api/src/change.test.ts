// apps/api/src/change.test.ts - A change that touches the agreed time or cost waits for the decision maker.


import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { caller } from "./test/api.ts";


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
const call = caller(() => app);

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
    // The approval that ended stays on the item, with what it covered, and the notice names it
    expect(edited.json.fields.past).toMatchObject([{ initials: "PR", name: "Priya Raman", at: ok.json.fields.agreed.at, covers: { cost: "About 6 hours", title: "Add a second pickup location" }, endedBy: expect.any(String) }]);
    const [asked] = await repo.listAuditMatching(s.acme.id, 1, (x) => x.action === "change.asked" && x.target === made.json.id);
    expect(asked!.summary).toContain("initials again, cost: About 10 hours. Priya Raman's approval of ");
    expect(asked!.summary).toContain("was for About 6 hours and no longer applies.");
    // Nobody can rewrite or clear what is on record
    const wiped = await call(OP, "PATCH", `${base}/${made.json.id}`, { version: edited.json.version, fields: { past: null } });
    expect(wiped.json.fields.past).toHaveLength(1);
    const again = await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: wiped.json.version, initials: "PR" });
    expect(again.json.fields).toMatchObject({ agreed: { covers: { cost: "About 10 hours" } }, past: [{ initials: "PR" }] });
  });

  it("keeps the approval when only the wording changes, with the words it was given for", async () => {
    const made = await add({ cost: "About 6 hours" });
    const ok = await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
    const edited = await call(OP, "PATCH", `${base}/${made.json.id}`, { version: ok.json.version, title: "Add a second pickup location, with signs" });
    expect(edited.json.fields.agreed).toMatchObject({ initials: "PR", covers: { title: "Add a second pickup location" } });
    expect(edited.json.fields.past).toBeUndefined();
  });

  it("tells the client when a purchase they agreed to changes, and keeps the earlier agreement", async () => {
    const made = await call(OP, "POST", base, { kind: "purchase", title: "Label printer", fields: { buyer: "neon1", estimate: "$400" } });
    const ok = await call(s.raj.email, "POST", `${base}/${made.json.id}/agree`, { version: made.json.version, initials: "PR" });
    const edited = await call(OP, "PATCH", `${base}/${made.json.id}`, { version: ok.json.version, fields: { estimate: "$650" } });
    expect(edited.json.fields).toMatchObject({ past: [{ initials: "PR", covers: { estimate: "$400", buyer: "neon1" } }] });
    expect(edited.json.fields.agreed).toBeUndefined();
    const [asked] = await repo.listAuditMatching(s.acme.id, 1, (x) => x.action === "purchase.asked" && x.target === made.json.id);
    expect(asked!.summary).toContain("Priya Raman's agreement of ");
    expect(asked!.summary).toContain("was for $400, neon1 buying it and no longer applies.");
  });

  it("records an approval that ends with nothing left to approve, by a name the client hears", async () => {
    const made = await add({ cost: "$400" });
    const ok = await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
    expect((await call(OP, "PATCH", `${base}/${made.json.id}`, { version: ok.json.version, title: "Reworded", fields: { cost: "" } })).json.fields.past).toMatchObject([{ covers: { title: "Add a second pickup location", cost: "$400" } }]);
    const [e] = await repo.listAuditMatching(s.acme.id, 1, (x) => x.target === made.json.id);
    expect(e).toMatchObject({ action: "change.approval_ended" });
    expect(e!.summary).toContain("no longer applies.");
  });

  it("keeps the numbers of a change an issued invoice bills", async () => {
    const made = await add({ cost: "$400" });
    const ok = await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
    const inv = (await repo.listItems(s.acme.id, ok.json.projectId)).find((i) => i.kind === "invoice");
    const ts = new Date().toISOString();
    await repo.table.write([repo.itemOp({ ...(inv ?? ok.json), id: "invbilledchange0001", kind: "invoice", status: "issued", fields: { type: "progress", number: "INV-T-9", lines: [{ text: "The change", qty: 1, unitCents: 40_000, ref: made.json.id }] }, version: 1, createdAt: ts, updatedAt: ts } as never, { create: true })]);
    const edited = await call(OP, "PATCH", `${base}/${made.json.id}`, { version: ok.json.version, fields: { cost: "$900" } });
    expect(edited.json).toMatchObject({ error: "billed" });
    expect(edited.json.message).toContain("INV-T-9");
  });

  it("keeps them too once a final invoice settles it, even on a line typed by hand", async () => {
    const made = await add({ cost: "$400" });
    const ok = await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
    const ts = new Date(Date.now() + 1000).toISOString();
    await repo.table.write([repo.itemOp({ ...ok.json, id: "invsettledchange001", kind: "invoice", status: "issued", fields: { type: "final", number: "INV-T-10", issuedAt: ts, lines: [{ text: "Everything", qty: 1, unitCents: 40_000 }] }, version: 1, createdAt: ts, updatedAt: ts }, { create: true })]);
    expect((await call(OP, "PATCH", `${base}/${made.json.id}`, { version: ok.json.version, fields: { cost: "$900" } })).json).toMatchObject({ error: "billed" });
  });

  it("waits on the initials when all it states is a dollar amount", async () => {
    const made = await add({ amount: 400 });
    const path = `${base}/${made.json.id}`;
    expect((await repo.listAudit(s.acme.id, 5)).some((e) => e.action === "change.asked" && e.summary.includes("cost: $400"))).toBe(true);
    expect((await call(OP, "PATCH", path, { version: made.json.version, status: "done" })).json.error).toBe("needs_agreement");
    const ok = await call(s.raj.email, "POST", `${path}/approve-change`, { version: made.json.version, initials: "PR" });
    expect(ok.status).toBe(200);
    expect((await call(OP, "PATCH", path, { version: ok.json.version, status: "done" })).status).toBe(200);
  });

  it("can't be added already finished without the client's agreement, nor can a purchase neon1 makes", async () => {
    const post = (body: Record<string, unknown>) => call(OP, "POST", base, { title: "Already done", ...body });
    expect((await post({ kind: "change", status: "done", fields: { cost: "$900" } })).json.error).toBe("needs_agreement");
    for (const status of ["bought", "done"]) expect((await post({ kind: "purchase", status, fields: { buyer: "neon1", amount: 90 } })).json.error).toBe("needs_agreement");
    expect((await post({ kind: "change", status: "done", fields: {} })).status).toBe(201);
    expect((await post({ kind: "purchase", status: "bought", fields: { buyer: "client" } })).status).toBe(201);
  });

  it("keeps its approval and numbers once done; reopening it asks again", async () => {
    const made = await add({ cost: "$400", amount: 400 });
    const path = `${base}/${made.json.id}`;
    const ok = await call(s.raj.email, "POST", `${path}/approve-change`, { version: made.json.version, initials: "PR" });
    const done = await call(OP, "PATCH", path, { version: ok.json.version, status: "done" });
    expect((await call(OP, "PATCH", path, { version: done.json.version, fields: { cost: "$900", amount: 900 } })).json.error).toBe("needs_agreement");
    expect((await repo.getItem(s.acme.id, made.json.projectId, made.json.id))!.fields).toMatchObject({ amount: 400, agreed: { initials: "PR" } });
    expect((await call(OP, "PATCH", path, { version: done.json.version, title: "Second pickup location" })).status).toBe(200);
    const again = await call(OP, "PATCH", path, { version: done.json.version + 1, status: "open", fields: { cost: "$900", amount: 900 } });
    expect(again.status).toBe(200);
    expect(again.json.fields.agreed).toBeUndefined();
  });

  it("keeps the client's initials on a purchase already bought", async () => {
    const made = await call(OP, "POST", base, { kind: "purchase", title: "Scanner", fields: { buyer: "neon1", amount: 90 } });
    const path = `${base}/${made.json.id}`;
    const ok = await call(s.raj.email, "POST", `${path}/agree`, { version: made.json.version, initials: "PR" });
    const bought = await call(OP, "PATCH", path, { version: ok.json.version, status: "bought" });
    expect((await call(OP, "PATCH", path, { version: bought.json.version, fields: { amount: 500 } })).json.error).toBe("needs_agreement");
    expect((await call(OP, "PATCH", path, { version: bought.json.version, fields: { actual: "$88.20" } })).status).toBe(200);
  });

  /** A change approved by the decision maker, with its path */
  const approved = async (fields: Record<string, unknown>) => {
    const made = await add(fields);
    const path = `${base}/${made.json.id}`;
    return { path, item: (await call(s.raj.email, "POST", `${path}/approve-change`, { version: made.json.version, initials: "PR" })).json };
  };

  it("ends the approval when the dollar amount is cleared, and keeps it on record", async () => {
    const { path, item } = await approved({ amount: 500 });
    const cleared = await call(OP, "PATCH", path, { version: item.version, fields: { amount: null } });
    expect(cleared.status).toBe(200);
    expect(cleared.json.fields.agreed).toBeUndefined();
    expect(cleared.json.fields.past).toMatchObject([{ initials: "PR", covers: { amount: 500 } }]);
    expect((await repo.listAuditMatching(s.acme.id, 1, (x) => x.target === item.id))[0]).toMatchObject({ action: "change.approval_ended" });
  });

  it("asks again when the amount is cleared and a stated cost remains", async () => {
    const { path, item } = await approved({ cost: "About $500", amount: 500 });
    const cleared = await call(EDITOR, "PATCH", path, { version: item.version, fields: { amount: null } });
    expect(cleared.json.fields.agreed).toBeUndefined();
    expect((await repo.listAuditMatching(s.acme.id, 1, (x) => x.target === item.id))[0]).toMatchObject({ action: "change.asked" });
  });

  it("keeps the approval when an edit leaves the amount alone or clears one it never had", async () => {
    const { path, item } = await approved({ cost: "$500", amount: 500 });
    const same = await call(OP, "PATCH", path, { version: item.version, fields: { cost: "$500" } });
    expect(same.json.fields).toMatchObject({ amount: 500, agreed: { initials: "PR" } });
    const bare = await approved({ cost: "$500" });
    expect((await call(OP, "PATCH", bare.path, { version: bare.item.version, fields: { amount: null } })).json.fields.agreed).toMatchObject({ initials: "PR" });
  });

  it("refuses to clear the amount or phase of a change that is done", async () => {
    for (const fields of [{ amount: 500 }, { cost: "$500", amount: 500 }]) {
      const { path, item } = await approved(fields);
      const done = await call(OP, "PATCH", path, { version: item.version, status: "done" });
      expect(done.status).toBe(200);
      const cleared = await call(OP, "PATCH", path, { version: done.json.version, fields: { amount: null } });
      expect(cleared.status).toBe(409);
      expect(cleared.json.error).toBe("needs_agreement");
    }
    const { path, item } = await approved({ cost: "$500" });
    await repo.table.write([repo.itemOp({ ...item, status: "done", fields: { ...item.fields, phase: "phaseitwasapproved1" }, version: item.version + 1 }, { version: item.version })]);
    expect((await call(OP, "PATCH", path, { version: item.version + 1, fields: { phase: null } })).json.error).toBe("needs_agreement");
  });

  it("refuses to clear the amount of a change an issued invoice bills", async () => {
    const { path, item } = await approved({ amount: 500 });
    const ts = new Date().toISOString();
    await repo.table.write([repo.itemOp({ ...item, id: "invclearedchange001", kind: "invoice", status: "issued", fields: { type: "progress", number: "INV-T-11", lines: [{ text: "The change", qty: 1, unitCents: 50_000, ref: item.id }] }, version: 1, createdAt: ts, updatedAt: ts }, { create: true })]);
    const cleared = await call(OP, "PATCH", path, { version: item.version, fields: { amount: null } });
    expect(cleared.status).toBe(409);
    expect(cleared.json.error).toBe("billed");
  });

  it("can't hand neon1 a purchase already bought without the client's agreement", async () => {
    for (const status of ["bought", "done"]) for (const by of [OP, EDITOR]) {
      const made = await call(OP, "POST", base, { kind: "purchase", title: "Cable ties", fields: { buyer: "client", amount: 90 } });
      const path = `${base}/${made.json.id}`;
      const bought = await call(OP, "PATCH", path, { version: made.json.version, status });
      expect(bought.status).toBe(200);
      const taken = await call(by, "PATCH", path, { version: bought.json.version, fields: { buyer: "neon1" } });
      expect(taken.status).toBe(409);
      expect(taken.json.error).toBe("needs_agreement");
      // Set back to buy, it can go to neon1 and wait for the client's initials
      expect((await call(by, "PATCH", path, { version: bought.json.version, status: "open", fields: { buyer: "neon1" } })).status).toBe(200);
    }
  });

  it("needs no approval when neither time nor cost changes", async () => {
    const made = await add({});
    expect((await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" })).status).toBe(400);
    expect((await call(OP, "PATCH", `${base}/${made.json.id}`, { version: made.json.version, status: "done" })).status).toBe(200);
  });
});


describe("after an ending", () => {
  const end = async () => {
    const pid = base.split("/")[4]!;
    const project = (await repo.getProject(s.acme.id, pid))!;
    expect((await call(OP, "POST", `/t/${s.acme.id}/projects/${pid}/end`, { version: project.version, reason: "other", note: "Agreed to stop here" })).status).toBe(200);
    return pid;
  };

  it("takes no new approval of a change or purchase still open", async () => {
    const change = await add({ cost: "$400" });
    const buy = await call(OP, "POST", base, { kind: "purchase", title: "Label printer", fields: { buyer: "neon1", amount: 90 } });
    await end();
    for (const [item, route] of [[change, "approve-change"], [buy, "agree"]] as const) {
      const res = await call(s.raj.email, "POST", `${base}/${item.json.id}/${route}`, { version: item.json.version, initials: "RS" });
      expect([res.status, res.json.error]).toEqual([409, "ended"]);
    }
  });

  it("keeps what was approved, keeps a dropped change dropped, and issues no new proposal", async () => {
    const change = await add({ cost: "$400" });
    const approved = await call(s.raj.email, "POST", `${base}/${change.json.id}/approve-change`, { version: change.json.version, initials: "RS" });
    expect(approved.status).toBe(200);
    const other = await add({ cost: "$50" });
    const dropped = await call(OP, "PATCH", `${base}/${other.json.id}`, { version: other.json.version, status: "cancelled" });
    const pid = await end();
    const edit = await call(EDITOR, "PATCH", `${base}/${change.json.id}`, { version: approved.json.version, fields: { cost: "$401" } });
    expect([edit.status, edit.json.error]).toEqual([409, "ended"]);
    const cancel = await call(EDITOR, "PATCH", `${base}/${change.json.id}`, { version: approved.json.version, status: "cancelled" });
    expect([cancel.status, cancel.json.error]).toEqual([409, "ended"]);
    const back = await call(OP, "PATCH", `${base}/${other.json.id}`, { version: dropped.json.version, status: "open" });
    expect([back.status, back.json.error]).toEqual([409, "ended"]);
    const issue = await call(OP, "POST", `/t/${s.acme.id}/projects/${pid}/proposals`, {});
    expect([issue.status, issue.json.error]).toEqual([409, "ended"]);
  });

  it("counts hours up to the organization's last day, not the day in London", async () => {
    // 9:30 PM on February 4 in New York, already February 5 in UTC
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-02-05T02:30:00Z") });
    try {
      await end();
      const log = (date: string) => call(OP, "POST", base, { kind: "time", title: "Wrap up", fields: { date, hours: 1 } });
      const late = await log("2027-02-05");
      expect([late.status, late.json.error]).toEqual([409, "ended"]);
      const kept = await log("2027-02-04");
      expect(kept.status).toBe(201);
      const moved = await call(OP, "PATCH", `${base}/${kept.json.id}`, { version: kept.json.version, fields: { ...kept.json.fields, date: "2027-02-05" } });
      expect([moved.status, moved.json.error]).toEqual([409, "ended"]);
    } finally {
      vi.useRealTimers();
    }
  });
});
