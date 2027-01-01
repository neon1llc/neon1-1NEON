// apps/api/src/money-access-routes.test.ts - Each caller faces the same bills, choices, and approvals.


import { expect, it } from "vitest";
import { Item, type AccessLevel } from "@1neon/domain";
import { createApp } from "./app.ts";
import { MemoryPayments, MemoryRecords } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const operator = "operator@example.invalid";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true };
const roles = [
  "operator", "admin", "editor", "viewer", "viewer decider", "unconfirmed admin", "other admin",
  "free admin", "free editor", "free viewer", "suspended admin", "off", "deactivated", "outsider", "signed out",
] as const;
type Role = typeof roles[number];


async function fixture(role: Role) {
  const table = new MemoryTable();
  const repo = new Repo(table);
  const { acme, raj, dana, calder, lee, harbor } = await seed(repo, operator);
  const payments = new MemoryPayments();
  const records = new MemoryRecords();
  const app = createApp({
    cfg, repo, payments, records, directory: new MemoryDirectory(),
    mailer: new MemoryMailer(), storage: new MemoryStorage(), outbox: "worker",
  });
  const prefix = "/1NEON/api/t/" + acme.id;
  const request = (email: string, method: string, path: string, body?: unknown, weak = false) => app.request(prefix + path, {
    method, body: JSON.stringify(body), headers: {
      "content-type": "application/json", "x-1neon": "1", ...(email ? { "x-dev-user": email } : {}),
      ...(weak ? { "x-dev-session": "unconfirmed" } : {}),
    },
  });

  const p = (await repo.listProjects(acme.id)).find((x) => x.key === "FLOW-1");
  const foreign = (await repo.listProjects(harbor.id))[0];
  if (!p || !foreign) throw new Error("Missing seeded projects");
  const base = "/projects/" + p.id;
  const items = await repo.listItems(acme.id, p.id);
  const option = items.find((x) => x.kind === "option" && x.title.startsWith("B."));
  const revision = items.find((x) => x.kind === "proposal");
  if (!option || !revision) throw new Error("Missing proposal");
  const make = async (path: string, body: unknown) => {
    const response = await request(operator, "POST", base + path, body);
    expect(response.ok, path).toBe(true);
    return Item.parse(await response.json());
  };
  const line = { type: "retainer", lines: [{ text: "Service", unitCents: 8000 }] };
  const draft = await make("/invoices", line);
  const first = await make("/invoices", line);
  const issued = await make("/invoices/" + first.id + "/issue", { version: first.version });
  const change = await make("/items", { kind: "change", title: "Scope", fields: { cost: "$50", amount: 50 } });
  const purchase = await make("/items", { kind: "purchase", title: "Parts", fields: { buyer: "neon1", amount: 50 } });
  const handoff = items.find((i) => i.kind === "handoff");
  if (!handoff) throw new Error("Missing handover step");
  const done = await request(operator, "PATCH", base + "/items/" + handoff.id, { version: handoff.version, status: "done" });
  expect(done.status).toBe(200);
  const step = Item.parse(await done.json());
  const other = await app.request("/1NEON/api/t/" + harbor.id + "/projects/" + foreign.id + "/invoices", {
    method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": operator },
    body: JSON.stringify(line),
  });
  expect(other.status).toBe(201);
  const foreignInvoice = Item.parse(await other.json());

  // Keep project roles independent of membership. Priya is named, Tomas is not
  const person = ["admin", "viewer decider", "free admin", "suspended admin", "unconfirmed admin"].includes(role) ? raj : dana;
  const access: AccessLevel = role.includes("viewer") ? "viewer" : role.includes("editor") ? "editor" : "admin";
  const member = await repo.getMember(acme.id, person.id);
  if (!member) throw new Error("Missing client member");
  if (!person.strongAuth) await repo.saveUser({ ...person, strongAuth: true, version: person.version + 1 }, person.version);
  const at = new Date().toISOString();
  await repo.saveMember({
    ...member, access, version: member.version + 1,
    status: role === "deactivated" ? "deactivated" : "joined",
    suspended: role === "suspended admin" ? { why: "super", at } : undefined,
    off: role === "off" ? { by: raj.id, at } : undefined,
  }, { version: member.version });
  if (role.startsWith("free")) await repo.saveTenant({ ...acme, prospect: calder.prospect, version: acme.version + 1 }, acme.version);
  const email = role === "operator" ? operator : role === "outsider" ? lee.email : role === "signed out" ? "" : person.email;
  const read = async (path: string) => (await request(operator, "GET", path)).json();
  const { authorization } = await read("/billing/method") as { authorization: { hash: string } };
  const { edition, hash } = await read("/agreement") as { edition: string; hash: string };
  const choices = { naming: "ask", caseStudies: "later" };
  const signature = { typedName: person.name, consent: true };
  const sign = { edition, hash, ...signature, choices, authority: true, legalName: "Example", address: "One Main Street" };
  const version = { version: issued.version };
  const inv = base + "/invoices/" + issued.id;
  const working = base + "/invoices/" + draft.id;
  const note = { version: p.version, note: "Reviewed", reason: "other" };
  const admin = access === "admin";
  const op = role === "operator";
  const clientAdmin = admin && !op;
  const confirmed = role !== "unconfirmed admin";
  const writer = access !== "viewer";
  const decider = person === raj;
  const approve = decider && confirmed;
  const free = role.startsWith("free");
  const suspended = role === "suspended admin";

  // Non-2xx positive cases name a state the fixture deliberately lacks (no charge scheduled, no dispute open)
  const routes: [string, string, unknown, boolean, number, ("free" | "suspended")?][] = [
    ["GET", "/agreement", undefined, true, 200],
    ["POST", "/agreement/sign", sign, clientAdmin && confirmed, 200, "free"],
    ["PUT", "/agreement/choices", { ...choices, authorized: true }, clientAdmin, 200, "free"],
    ["GET", "/billing/details", undefined, admin, 200],
    ["PUT", "/billing/details", { poNumber: "PO-100" }, admin, 200],
    ["GET", "/billing/method", undefined, true, 200],
    ["POST", "/billing/method/setup", { hash: authorization.hash, consent: true }, clientAdmin && confirmed, 200],
    ["POST", "/billing/method/confirm", { saved: "pending" }, clientAdmin, 200],
    ["DELETE", "/billing/method", undefined, clientAdmin && confirmed, 200, "suspended"],
    ["POST", base + "/invoices", line, op, 201],
    ["POST", base + "/invoices", { ...line, type: "credit", appliesTo: issued.id, refund: true }, op, 201],
    ["PATCH", working, { version: draft.version, note: "Changed" }, op, 200],
    ["POST", working + "/issue", { version: draft.version }, op, 200],
    ["POST", inv + "/void", { ...version, reason: "Replaced" }, op, 200],
    ["POST", inv + "/sent", { ...version, method: "check", sentOn: at.slice(0, 10) }, op, 409],
    ["POST", inv + "/payments", { amountCents: 100, method: "check", receivedAt: at.slice(0, 10) }, op, 201],
    ["POST", inv + "/payments/i_none/reverse", { version: 1, reason: "Bounced" }, op, 404],
    ["POST", inv + "/pay", {}, true, 200, "suspended"],
    ["POST", inv + "/autopay/off", {}, writer, 409, "suspended"],
    ["POST", inv + "/autopay/charge", {}, op, 409],
    ["POST", inv + "/dispute", { ...version, cents: 100, reason: "Not agreed" }, !op && (writer || decider), 200, "suspended"],
    ["POST", inv + "/dispute/resolve", { ...version, note: "Reviewed" }, op, 409],
    ["GET", base + "/contract", undefined, true, 200],
    ["POST", base + "/handover", note, op, 200],
    ["POST", base + "/waiting", { ...note, need: "Review" }, op, 200],
    ["POST", base + "/waiting/clear", note, op, 409],
    ["POST", base + "/pay-notice", note, op, 409],
    ["POST", base + "/end-notice", note, op, 409],
    ["POST", base + "/pause", note, op, 200],
    ["POST", base + "/resume", note, op, 409],
    ["POST", base + "/end", note, op, 200],
    ["POST", base + "/proposals", { note: "Revised" }, op, 201],
    ["POST", base + "/quote", { title: "Care", body: "Work", pricing: "fixed", priceCents: 8000 }, op, 409],
    ["POST", base + "/proposals/" + revision.id + "/refresh", {}, decider, 200],
    ["POST", base + "/items/" + option.id + "/approve", { version: option.version, signature }, approve, 201, "free"],
    ["POST", base + "/items/" + change.id + "/approve-change", { version: change.version, initials: "PR" }, approve, 200, "free"],
    ["POST", base + "/items/" + purchase.id + "/agree", { version: purchase.version, initials: "PR" }, approve, 200, "free"],
    ["POST", base + "/items/" + step.id + "/accept", { version: step.version, signature }, approve, 200, "free"],
    ["POST", base + "/handover/accept", { signature }, approve, 200, "free"],
  ];
  return { repo, acme, raj, dana, records, table, routes, request, payments, app, base, foreign, foreignInvoice, email, confirmed, free, suspended, prefix, p };
}


it.each(roles)("money actions for %s", async (role) => {
  const { table, records, routes, request, payments, base, foreign, foreignInvoice, email, confirmed, free, suspended, p } = await fixture(role);
  const original = table.snapshot();
  const refusal = role === "signed out" ? 401 : role === "deactivated" || role === "outsider" ? 404 : role === "off" ? 403 : undefined;
  for (const [method, path, body, permitted, status, exception] of routes) {
    const allowed = permitted && (method === "GET" || ((!free || exception === "free") && (!suspended || exception === "suspended")));
    const expected = refusal ?? (allowed ? status : 403);
    const result = await request(email, method, path, body, !confirmed);
    expect.soft(result.status, method + " " + path + " " + (await result.text()).slice(0, 65)).toBe(expected);
    if (result.ok) {
      table.restore(original);
      records.saved.clear();
    }

    // A real project from another organization in a caller's own URL must never resolve
    if (path.startsWith(base)) {
      const cross = await request(email, method, path.replace(p.id, foreign.id), body, !confirmed);
      expect.soft([401, 403, 404], "foreign " + path).toContain(cross.status);
      const otherId = path.replace(/(invoices|items|proposals)\/[^/]+/, "$1/" + foreignInvoice.id);
      if (otherId !== path) {
        const mixed = await request(email, method, otherId, body, !confirmed);
        expect.soft([401, 403, 404], "foreign item " + path).toContain(mixed.status);
      }
    }
  }
  expect(payments.charges).toHaveLength(0);
  expect(payments.sessions).toHaveLength(refusal || free ? 0 : 1);
  expect(payments.setups).toHaveLength(["admin", "other admin"].includes(role) ? 1 : 0);
}, 30000);


it("covers every registered billing, agreement, contract, and approval route", async () => {
  const { app, prefix, routes } = await fixture("operator");
  const names = /\/(agreement|billing|invoices|contract|proposals|quote|handover|waiting|pay-notice|end-notice|pause|resume|end|approve|approve-change|accept|agree)(\/|$)/;
  const registered = app.routes.filter((r) => r.path.includes("/t/:tid/") && names.test(r.path));
  const missing = registered.filter((r) => {
    const pattern = new RegExp("^" + r.path.replace(/:[a-z]+/g, "[^/]+") + "$");
    return !routes.some(([method, path]) => r.method === method && pattern.test(prefix + path));
  });
  expect(registered.length).toBeGreaterThan(30);
  expect(missing.map((r) => r.method + " " + r.path)).toEqual([]);
});


// Commit a revocation after the role check but immediately before the approval transaction
it.each(["project", "member", "organization"])("stops in-flight approvals when %s access changes", async (scope) => {
  const { table, records, repo, routes, request, email, p, acme, raj, dana } = await fixture("admin");
  const member = await repo.getMember(acme.id, raj.id);
  if (!member) throw new Error("Missing decision maker");
  const actions = routes.filter(([, path]) => /\/(approve|approve-change|agree|accept)$/.test(path));
  expect(actions).toHaveLength(5);
  const original = table.snapshot();
  const write = table.write.bind(table);
  for (const [method, path, body] of actions) {
    table.restore(original);
    records.saved.clear();
    const before = await repo.listItems(acme.id, p.id);
    let changed = false;
    table.write = async (ops) => {
      if (!changed && ops.some((op) => "put" in op && op.put.type === "item")) {
        changed = true;
        const off = { by: dana.id, at: new Date().toISOString() };
        if (scope === "organization") await repo.saveTenant({ ...acme, off, version: acme.version + 1 }, acme.version);
        else if (scope === "member") await repo.saveMember({ ...member, off, version: member.version + 1 }, { version: member.version });
        else await repo.saveProject({ ...p, people: [{ userId: dana.id, role: "decision_maker" }], version: p.version + 1 }, { version: p.version });
      }
      await write(ops);
    };
    const response = await request(email, method, path, body);
    expect(changed).toBe(true);
    expect.soft(response.status, path).toBe(409);
    if (response.status !== 409) continue;
    expect(records.saved.size).toBe(0);
    expect(await response.json()).not.toHaveProperty("current");
    expect(await repo.listItems(acme.id, p.id)).toEqual(before);
    expect((await request(email, method, path, body)).status).toBe(403);
  }
}, 30000);
