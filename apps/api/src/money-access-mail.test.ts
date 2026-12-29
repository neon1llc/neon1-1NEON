// apps/api/src/money-access-mail.test.ts - A queued invoice follows access at delivery time.


import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { drainOutbox } from "./outbox.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const operator = "operator@example.invalid";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true };
// Local delivery only recognizes a test alias, even with a memory mailer
const address = "neon1llc.test+ap@gmail.com";


it.each(["open", "off", "expired", "organization", "removed", "invited"])("checks payables access before delivery (%s)", async (state) => {
  const repo = new Repo(new MemoryTable());
  const { acme, raj, dana, pradeep } = await seed(repo, operator);
  const mailer = new MemoryMailer();
  const app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), outbox: "worker" });
  const request = (email: string, method: string, path: string, body: unknown) => app.request(`/1NEON/api/t/${acme.id}/${path}`, {
    method, headers: { "content-type": "application/json", "x-dev-user": email, "x-1neon": "1" }, body: JSON.stringify(body),
  });

  expect((await request(raj.email, "PUT", "billing/details", { payablesEmail: address })).status).toBe(200);
  const project = (await repo.listProjects(acme.id)).find((p) => p.key === "FLOW-1");
  if (!project) throw new Error("Missing seeded project");
  const path = `projects/${project.id}/invoices`;
  const draft = await request(operator, "POST", path, { type: "retainer", lines: [{ text: "Maintenance", unitCents: 12900 }] });
  expect(draft.status).toBe(201);
  const { id, version } = await draft.json() as { id: string; version: number };
  expect((await request(operator, "POST", `${path}/${id}/issue`, { version })).status).toBe(200);

  // The payables mailbox may also belong to a member. Turning access off differs from leaving the organization
  const off = { by: pradeep.id, at: new Date(Date.now() - 60000).toISOString() };
  if (state === "organization") {
    const tenant = await repo.getTenant(acme.id);
    if (!tenant) throw new Error("Missing seeded tenant");
    await repo.saveTenant({ ...tenant, off, version: tenant.version + 1 }, tenant.version);
  } else if (state !== "open") {
    const m = await repo.getMember(acme.id, dana.id);
    if (!m) throw new Error("Missing seeded member");
    await repo.saveUser({ ...dana, email: address, version: dana.version + 1 }, dana.version);
    await repo.saveMember({
      ...m, email: address, version: m.version + 1,
      status: state === "removed" ? "deactivated" : state === "invited" ? "invited" : "joined",
      off: state === "off" ? off : state === "expired" ? { ...off, until: new Date(Date.now() - 1000).toISOString() } : undefined,
    }, { version: m.version });
  }
  const result = await drainOutbox({ repo, mailer, cfg });
  expect(result.processed).toBeGreaterThan(0);
  const copies = mailer.sent.filter((m) => m.to === address);
  // Billing notices remain available during a turn-off (reachesOff). A member must not get a second copy
  expect(copies).toHaveLength(1);
  if (state === "open" || state === "organization") expect(copies[0]?.text).toContain("Maintenance");
  // Turned off, the invoice's page refuses them, so the email opens neon1's contact section
  if (state === "off") {
    expect(copies[0]?.text).toContain("https://example.invalid/#contact");
    expect(copies[0]?.html).not.toContain("See the invoice");
  }
});


it.each(["admin", "editor", "viewer", "free", "suspended", "off", "invited", "deactivated"] as const)(
  "delivers only the published discussion and permitted notices to %s", async (role) => {
    const repo = new Repo(new MemoryTable());
    const { acme, raj, calder, noor, lee } = await seed(repo, operator);
    const tenant = role === "free" ? calder : acme;
    const user = role === "free" ? noor : raj;
    const member = await repo.getMember(tenant.id, user.id);
    if (!member) throw new Error("Missing recipient");
    const at = new Date().toISOString();
    await repo.saveUser({ ...user, notify: { comments: { email: true, sms: false } }, version: user.version + 1 }, user.version);
    const mailer = new MemoryMailer();
    const app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), outbox: "worker" });
    const project = (await repo.listProjects(tenant.id))[0];
    if (!project) throw new Error("Missing project");
    const post = async (path: string, body: unknown) => {
      const r = await app.request(`/1NEON/api/t/${tenant.id}/projects/${project.id}/${path}`, {
        method: "POST", headers: { "content-type": "application/json", "x-dev-user": operator, "x-1neon": "1" }, body: JSON.stringify(body),
      });
      expect(r.ok, path).toBe(true);
      return r.json() as Promise<{ id: string; version: number; fields: { number: string } }>;
    };
    const bill = await post("invoices", { type: "retainer", lines: [{ text: "Published service", unitCents: 4500 }] });
    const option = await post("items", { kind: "option", title: "Private margin" });
    for (const item of [option, bill]) await post("items/" + item.id + "/comments", { body: "Private estimate" });
    // A free account's invoice is one issued while it was a client
    const org = (await repo.getTenant(tenant.id))!;
    const client = { ...org, prospect: undefined, version: org.version + 1 };
    await repo.saveTenant(client, org.version);
    const issued = await post("invoices/" + bill.id + "/issue", { version: bill.version });
    await repo.saveTenant({ ...org, version: client.version + 1 }, client.version);
    await post("items/" + bill.id + "/comments", { body: "Published answer" });

    // A notice can wait in the queue while membership changes
    await repo.saveMember({
      ...member, version: member.version + 1, access: role === "viewer" || role === "editor" ? role : "admin",
      status: role === "invited" || role === "deactivated" ? role : "joined",
      off: role === "off" ? { by: raj.id, at } : undefined,
      suspended: role === "suspended" ? { why: "super", at } : undefined,
    }, { version: member.version });
    await drainOutbox({ repo, mailer, cfg });
    expect(mailer.sent.some((m) => m.to === lee.email)).toBe(false);
    const body = JSON.stringify(mailer.sent.filter((m) => m.to === user.email));
    const joined = role !== "invited" && role !== "deactivated";
    expect(body).not.toMatch(/Private (estimate|margin)/);
    expect(body.includes(issued.fields.number)).toBe(joined);
    expect(body.includes("Published answer")).toBe(joined && role !== "off");
  },
);
