// apps/api/src/money-access-comments.test.ts - Sharing work preserves neon1's private discussion.


import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const operator = "operator@example.invalid";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true };


it.each(["invoice", "option"])("a client admin can remove only shared comments on a published %s", async (kind) => {
  const repo = new Repo(new MemoryTable());
  const { acme, raj } = await seed(repo, operator);
  const app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), outbox: "worker" });
  const project = (await repo.listProjects(acme.id)).find((p) => p.key === "FLOW-1");
  if (!project) throw new Error("Missing seeded project");
  const request = async (email: string, method: string, path: string, status: number, body?: unknown) => {
    const response = await app.request(`/1NEON/api/t/${acme.id}/projects/${project.id}/${path}`, {
      method, headers: { "content-type": "application/json", "x-dev-user": email, "x-1neon": "1" }, body: JSON.stringify(body),
    });
    expect(response.status, `${method} ${path}`).toBe(status);
    return response;
  };

  const draft = kind === "invoice"
    ? await request(operator, "POST", "invoices", 201, { type: "retainer", lines: [{ text: "Care", unitCents: 5000 }] })
    : await request(operator, "POST", "items", 201, { kind, title: "Care" });
  const { id, version } = await draft.json() as { id: string; version: number };
  const path = `items/${id}/comments`;
  const comment = async (body: string) => (await (await request(operator, "POST", path, 201, { body })).json() as { id: string }).id;
  const note = await comment("Internal estimate");
  await request(raj.email, "DELETE", `${path}/${note}`, 404);
  if (kind === "invoice") await request(operator, "POST", `invoices/${id}/issue`, 200, { version });
  else await request(operator, "PATCH", `items/${id}`, 200, { version, status: "proposed" });

  const shared = await comment("For your review");
  const visible = await (await request(raj.email, "GET", path, 200)).text();
  expect(visible).toContain(shared);
  expect(visible).not.toContain(note);
  await request(raj.email, "DELETE", `${path}/${shared}`, 200);
  await request(raj.email, "DELETE", `${path}/${note}`, 404);
  expect(await (await request(operator, "GET", path, 200)).text()).toContain(note);
  await request(operator, "DELETE", `${path}/${note}`, 200);
});


it.each(["add", "remove"])("an editor cannot %s a relation while an option is back in draft", async (action) => {
  const repo = new Repo(new MemoryTable());
  const { acme, dana } = await seed(repo, operator);
  const app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), outbox: "worker" });
  const project = (await repo.listProjects(acme.id)).find((p) => p.key === "FLOW-1");
  if (!project) throw new Error("Missing seeded project");
  const request = (email: string, method: string, path: string, body?: unknown) => app.request(`/1NEON/api/t/${acme.id}/projects/${project.id}/${path}`, {
    method, headers: { "content-type": "application/json", "x-dev-user": email, "x-1neon": "1" }, body: JSON.stringify(body),
  });
  const option = (await repo.listItems(acme.id, project.id)).find((i) => i.kind === "option" && i.status === "proposed");
  if (!option) throw new Error("Missing proposed option");
  const task = await request(operator, "POST", "items", { kind: "task", title: "Review" });
  expect(task.status).toBe(201);
  const relation = { from: (await task.json() as { id: string }).id, to: option.id, type: "relates_to" };
  const add = () => request(dana.email, "POST", "relations", relation);
  const created = await add();
  expect(created.status).toBe(201);
  const id = (await created.json() as { id: string }).id;
  const remove = () => request(dana.email, "DELETE", `relations/${id}`);
  if (action === "add") expect((await remove()).status).toBe(200);

  // An open editor still has the old identifiers when neon1 takes the option back
  const withdrawn = await request(operator, "PATCH", `items/${option.id}`, { version: option.version, status: "draft" });
  expect(withdrawn.status).toBe(200);
  expect(await (await request(dana.email, "GET", "relations")).text()).not.toContain(id);
  const result = action === "add" ? await add() : await remove();
  expect(result.status).toBe(action === "add" ? 409 : 404);
  expect((await repo.listRelations(acme.id, project.id)).some((r) => r.id === id)).toBe(action === "remove");
});
