// apps/api/src/approve-limit.test.ts - A decision maker lets a sponsor, stakeholder, or tech contact approve changes and purchases up to a dollar limit.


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
let pid: string;
let project: string;
let base: string;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() } as never);
  pid = (await repo.listProjects(s.acme.id)).find((p) => p.key === "FLOW-1")!.id;
  // Tomas confirms with a passkey, as an approval needs
  await repo.saveUser({ ...s.dana, strongAuth: true, version: s.dana.version + 1 }, s.dana.version);
  project = `/t/${s.acme.id}/projects/${pid}`;
  base = `${project}/items`;
});


async function call(who: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": who }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

const change = (fields: Record<string, unknown>) => call(OP, "POST", base, { kind: "change", title: "Add a second pickup location", fields });

/** The decision maker names Tomas a stakeholder with a limit */
async function give(limit: number | null | undefined) {
  const p = (await call(s.raj.email, "GET", project)).json.project;
  const people = [...p.people.filter((x: { userId: string }) => x.userId !== s.dana.id).map((x: { userId: string; role: string }) => ({ userId: x.userId, role: x.role })), { userId: s.dana.id, role: "stakeholder", ...(limit === undefined ? {} : { approveUpTo: limit }) }];
  return call(s.raj.email, "PATCH", project, { version: p.version, people });
}


describe("approve up to a dollar limit", () => {
  it("lets a stakeholder initial a change inside their limit and records whose limit it was", async () => {
    expect((await give(5000)).status).toBe(200);
    const made = await change({ cost: "$3,000", amount: 3000 });
    const ok = await call(EDITOR, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "TG" });
    expect(ok.status).toBe(200);
    expect(ok.json.fields.agreed.limit).toMatchObject({ upTo: 5000, setBy: "Priya Raman" });
  });

  it("refuses a change over the limit, or with no amount, and says why", async () => {
    await give(5000);
    const over = await change({ cost: "$7,000", amount: 7000 });
    const r = await call(EDITOR, "POST", `${base}/${over.json.id}/approve-change`, { version: over.json.version, initials: "TG" });
    expect(r.status).toBe(403);
    expect(r.json.error).toBe("over_limit");
    const none = await change({ cost: "Some hours" });
    expect((await call(EDITOR, "POST", `${base}/${none.json.id}/approve-change`, { version: none.json.version, initials: "TG" })).json.error).toBe("over_limit");
  });

  it("never covers an option or the handover", async () => {
    await give(5000);
    expect((await call(EDITOR, "POST", `${base}/nope/approve`, {})).status).toBe(403);
  });

  it("is the decision maker's to give: an editor can't set or change a limit", async () => {
    const p = (await call(s.raj.email, "GET", project)).json.project;
    const people = [...p.people.map((x: { userId: string; role: string }) => ({ userId: x.userId, role: x.role })), { userId: s.dana.id, role: "stakeholder", approveUpTo: 5000 }];
    expect((await call(EDITOR, "PATCH", project, { version: p.version, people })).status).toBe(403);
  });

  it("keeps a limit when a later save leaves it out, takes it away on null, and records both", async () => {
    await give(5000);
    expect((await give(undefined)).json.people.find((x: { userId: string }) => x.userId === s.dana.id).approveUpTo).toBe(5000);
    const gone = await give(null);
    expect(gone.json.people.find((x: { userId: string }) => x.userId === s.dana.id).approveUpTo).toBeUndefined();
    const audit = (await repo.listAudit(s.acme.id)).filter((e) => e.action === "project.limit_changed").map((e) => e.summary);
    expect(audit.some((t) => /Priya Raman let .* approve up to \$5,000/.test(t))).toBe(true);
    expect(audit.some((t) => /took away/.test(t))).toBe(true);
  });

  it("never rests on the approver's own dollar amount, whether they lowered it or wrote it", async () => {
    await give(5000);
    // neon1 adds a $30,000 change; Tomas, an editor with a $5,000 limit, rewrites its dollar amount to fit
    const big = await change({ cost: "$30,000", amount: 30000 });
    const lowered = await call(EDITOR, "PATCH", `${base}/${big.json.id}`, { version: big.json.version, fields: { amount: 3000 } });
    expect(lowered.status).toBe(200);
    const r = await call(EDITOR, "POST", `${base}/${big.json.id}/approve-change`, { version: lowered.json.version, initials: "TG" });
    expect(r.status).toBe(403);
    expect(r.json.error).toBe("own_amount");
    // A stamp sent by the browser is ignored: the API records who set the amount
    const own = await call(EDITOR, "POST", base, { kind: "change", title: "Extra site", fields: { cost: "$40,000", amount: 100, amountBy: s.raj.id } });
    expect(own.json.fields.amountBy).toBe(s.dana.id);
    expect((await call(EDITOR, "POST", `${base}/${own.json.id}/approve-change`, { version: own.json.version, initials: "TG" })).json.error).toBe("own_amount");
    // The decision maker still approves either
    expect((await call(s.raj.email, "POST", `${base}/${own.json.id}/approve-change`, { version: own.json.version, initials: "PR" })).status).toBe(200);
  });

  it("holds a limit only where a role can carry one", async () => {
    const p = (await call(s.raj.email, "GET", project)).json.project;
    const people = [{ userId: s.dana.id, role: "observer", approveUpTo: 1000 }];
    expect((await call(s.raj.email, "PATCH", project, { version: p.version, people })).status).toBe(400);
  });
});


describe("what someone initialed or signed", () => {
  it("can't be deleted, and an accepted step's words stay as signed", async () => {
    const made = await change({ cost: "$300", amount: 300 });
    const agreed = await call(s.raj.email, "POST", `${base}/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
    expect(agreed.status).toBe(200);
    expect((await call(OP, "DELETE", `${base}/${made.json.id}?version=${agreed.json.version}`)).json.error).toBe("immutable");
    // Raising its price ends the approval, and what was initialed is still on record
    const raised = await call(OP, "PATCH", `${base}/${made.json.id}`, { version: agreed.json.version, fields: { ...agreed.json.fields, cost: "$900", amount: 900 } });
    expect(raised.json.fields.agreed).toBeUndefined();
    expect((await call(OP, "DELETE", `${base}/${made.json.id}?version=${raised.json.version}`)).json.error).toBe("immutable");

    const step = await call(OP, "POST", base, { kind: "handoff", title: "Runbook" });
    const row = (await repo.getItem(s.acme.id, pid, step.json.id))!;
    await repo.saveItem({ ...row, status: "done", fields: { ...row.fields, accepted: { at: new Date().toISOString(), by: s.raj.id, name: "Priya Raman" } }, version: row.version + 1 }, { version: row.version });
    const at = `${base}/${row.id}`;
    expect((await call(OP, "DELETE", `${at}?version=${row.version + 1}`)).json.error).toBe("immutable");
    expect((await call(OP, "PATCH", at, { version: row.version + 1, title: "Something else" })).status).toBeGreaterThanOrEqual(400);
    expect((await repo.getItem(s.acme.id, pid, row.id))!.title).toBe("Runbook");
  });
});
