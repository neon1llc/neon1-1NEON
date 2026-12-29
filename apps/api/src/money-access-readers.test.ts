// apps/api/src/money-access-readers.test.ts - Trace private and shared records through every tenant reader.


import { DocumentRecord, Item, type AccessLevel, type Tenant } from "@1neon/domain";
import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { TrinModel } from "./trin/trin.ts";


const operator = "operator@example.invalid";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true };
const tax = "19-8765432";
const draftMark = "private-working-copy";
const issuedMark = "issued-care-plan";
const foreignMark = "foreign-scope-only";
const roles = ["operator", "admin", "editor", "viewer", "free admin", "free editor", "free viewer",
  "suspended", "off", "deactivated", "outsider", "signed out", "unconfirmed"];


async function fixture(free: boolean) {
  const repo = new Repo(new MemoryTable());
  const { acme, calder, noor, raj, harbor, lee, pradeep } = await seed(repo, operator);
  const tenant = free ? calder : acme;
  const user = free ? noor : raj;
  const inputs: string[] = [];
  const model: TrinModel = {
    async embed(texts) { inputs.push(...texts); return texts.map(() => [1, 0, 1]); },
    async answer(system, messages) {
      inputs.push(system, ...messages.map((m) => m.text));
      return { text: "Reviewed.", inputTokens: 1, outputTokens: 1 };
    },
  };
  const storage = new MemoryStorage();
  const app = createApp({
    cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage, outbox: "worker",
    trin: { model, modelId: "local", monthlyUsd: 5 },
  });
  const request = (email: string, path: string, body?: unknown, weak = false) => app.request(path, {
    method: body ? "POST" : "GET", body: JSON.stringify(body),
    headers: { "x-1neon": "1", "content-type": "application/json", ...(email ? { "x-dev-user": email } : {}), ...(weak ? { "x-dev-session": "weak" } : {}) },
  });
  const root = "/1NEON/api/t/" + tenant.id;
  const project = async (t: Tenant, name: string) => {
    const made = await request(operator, "/1NEON/api/t/" + t.id + "/projects", { name, template: "blank" });
    expect(made.status).toBe(201);
    return (await made.json() as { id: string }).id;
  };
  const pid = await project(tenant, "Visible service plan");
  const trash = await project(tenant, "Archived records");
  const other = await project(harbor, foreignMark);
  const path = root + "/projects/" + pid;
  const make = async (suffix: string, body: unknown) => {
    const r = await request(operator, path + suffix, body);
    expect(r.status).toBe(201);
    return Item.parse(await r.json());
  };
  const line = (text: string) => ({ type: "retainer", lines: [{ text, unitCents: 19387 }] });
  const invoice = await make("/invoices", line(draftMark));
  const option = await make("/items", { kind: "option", title: draftMark });
  const publicBill = await make("/invoices", line(issuedMark));
  for (const item of [invoice, option, publicBill]) {
    const posted = await request(operator, path + "/items/" + item.id + "/comments", { body: draftMark + "-comment" });
    expect(posted.status).toBe(201);
  }
  // A free account's invoice is one issued while it was a client
  const org = (await repo.getTenant(tenant.id))!;
  const client = { ...org, prospect: undefined, version: org.version + 1 };
  await repo.saveTenant(client, org.version);
  expect((await request(operator, path + "/invoices/" + publicBill.id + "/issue", { version: publicBill.version })).status).toBe(200);
  await repo.saveTenant({ ...org, version: client.version + 1 }, client.version);
  expect((await request(operator, path + "/items/" + publicBill.id + "/comments", { body: "Published discussion" })).status).toBe(201);

  // Include an older attachment on an option as well as an ordinary file and an infected one
  const at = new Date().toISOString();
  const doc = (t: Tenant, projectId: string, id: string, itemId?: string) => {
    const name = (itemId ? draftMark : t === harbor ? foreignMark : "receipt") + ".pdf";
    const x = DocumentRecord.parse({
      tenantId: t.id, projectId, itemId, id, name, key: id, contentType: "application/pdf", size: 1,
      uploaded: true, scan: id === "d_bad" ? "infected" : "clean", state: id === "d_bad" ? "rejected" : "ready",
      version: 1, createdAt: at, updatedAt: at, updatedBy: pradeep.id,
    });
    storage.files.set(x.key, { type: x.contentType, bytes: new Uint8Array(1) });
    return repo.docOp(x, { create: true });
  };
  const deleted = await repo.getProject(tenant.id, trash);
  if (!deleted) throw new Error("Missing trash fixture");
  const hidden = { ...option, projectId: trash, id: "i_trash" };
  await repo.table.write([
    repo.billDetailsOp(tenant.id, { taxId: tax, poNumber: "PO123", payablesEmail: "" }),
    repo.projectOp({ ...deleted, deletedAt: at, version: deleted.version + 1 }, { version: deleted.version }),
    repo.itemOp(hidden, { create: true }),
    doc(tenant, pid, "d_live"), doc(tenant, pid, "d_bad"), doc(tenant, pid, "d_hidden", option.id),
    doc(tenant, trash, "d_trash"), doc(tenant, trash, "d_private", hidden.id), doc(harbor, other, "d_other"),
  ]);
  return { repo, app, root, user, tenant, request, inputs, pid, path, trash, other, lee, invoice, option, publicBill };
}


it.each(roles)("reader isolation for %s", async (role) => {
  const { repo, app, root, user, tenant, request, inputs, path, pid, trash, other, lee, invoice, option, publicBill } = await fixture(role.startsWith("free"));
  const member = await repo.getMember(tenant.id, user.id);
  if (!member) throw new Error("Missing reader");
  const access: AccessLevel = role.includes("viewer") ? "viewer" : role.includes("editor") ? "editor" : "admin";
  const at = new Date().toISOString();
  if (!user.strongAuth) await repo.saveUser({ ...user, strongAuth: true, version: user.version + 1 }, user.version);
  await repo.saveMember({
    ...member, access, version: member.version + 1, status: role === "deactivated" ? "deactivated" : "joined",
    suspended: role === "suspended" ? { why: "super", at } : undefined,
    off: role === "off" ? { by: user.id, at } : undefined,
  }, { version: member.version });
  const op = role === "operator";
  const email = op ? operator : role === "outsider" ? lee.email : role === "signed out" ? "" : user.email;
  const denied = role === "signed out" ? 401 : role === "off" ? 403 : ["outsider", "deactivated"].includes(role) ? 404 : undefined;
  const admin = access === "admin" && role !== "unconfirmed";
  const get = (url: string) => request(email, url, undefined, role === "unconfirmed");

  // The router supplies the inventory. Expand item readers for both private records and a published control
  const reads = new Set<string>();
  for (const r of app.routes) {
    if (r.method !== "GET" || !r.path.includes("/t/:tid")) continue;
    const url = r.path.replace("/1NEON/api/t/:tid", root).replace(":pid", r.path.includes("/trash/") ? trash : pid).replace(":pgid", "main");
    if (url.includes(":iid")) for (const i of [invoice, option, publicBill]) reads.add(url.replace(":iid", i.id));
    else if (url.includes(":did")) {
      for (const id of url.includes("/trash/") ? ["d_trash", "d_private"] : ["d_live", "d_hidden", "d_bad"]) {
        reads.add(url.replace(":did", id) + "?p=" + pid);
      }
    } else reads.add(url);
  }
  reads.add(root + "/activity?tier=access");
  reads.add(root + "/activity?user=" + user.id);
  reads.add(root + "/projects/" + other);
  reads.add(root + "/docs/d_other/download?p=" + other);
  reads.add(root + "/docs/d_trash/download?p=" + trash);
  expect(reads.size).toBeGreaterThan(40);
  for (const url of reads) {
    const res = await get(url);
    const text = await res.text();
    const label = url.slice(root.length);
    if (denied) expect(res.status, label).toBe(denied);
    expect(res.status, label).toBeLessThan(500);
    expect(text.includes(foreignMark), label).toBe(false);
    if (!op) {
      for (const mark of [draftMark, option.id, invoice.id, "i_trash"]) expect(text.includes(mark), label).toBe(false);
    }
    if (!(access === "admin" && url === root + "/billing/details")) expect(text.includes(tax), label).toBe(false);
    if (denied) continue;
    if (url === path) {
      expect(res.status).toBe(200);
      expect(text).toContain(issuedMark);
      expect(text.includes(draftMark)).toBe(op);
    }
    if (url.endsWith("/billing/details")) expect(text.includes(tax)).toBe(access === "admin");
    if (url.endsWith("/export/history") || url.endsWith("/export/trash")) {
      expect(res.status, label).toBe(admin ? 200 : 403);
      expect(text.includes(draftMark), label).toBe(op);
      if (admin && url.endsWith("/history")) expect(text).toContain("Published discussion");
    }
    if (url.includes("/download")) {
      const hidden = /d_hidden|d_private/.test(url);
      const unavailable = url.includes(other) || url.includes("/docs/d_trash/download?p=" + trash) || (hidden && !op);
      const status = url.includes("/export/") && !admin ? 403 : unavailable ? 404 : url.includes("d_bad") ? 410 : 200;
      expect(res.status, label).toBe(status);
      expect(text.includes('"url"'), label).toBe(status === 200);
    }
    if (url.includes(other)) expect(res.status).toBe(404);
    if (url.endsWith("/comments")) {
      const published = url.includes(publicBill.id);
      expect(res.status, label).toBe(op || published ? 200 : 404);
      if (published) expect(text).toContain("Published discussion");
    }
  }

  const reply = await request(email, root + "/trin", { question: "What is in the service plan?", projectId: pid });
  const status = denied ?? (role === "suspended" ? 403 : 200);
  expect(reply.status).toBe(status);
  if (status !== 200) expect(inputs).toHaveLength(0);
  else {
    const sent = inputs.join("\n");
    expect(sent).toContain("Visible service plan");
    for (const mark of [draftMark, foreignMark, issuedMark, tax]) expect(sent.includes(mark), mark).toBe(false);
  }
}, 30000);
