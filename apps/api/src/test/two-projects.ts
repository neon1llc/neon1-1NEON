// apps/api/src/test/two-projects.ts - The setup for work that goes from one project to another: a source and
// a target in one organization, with an admin, an editor, a viewer, and an outsider.


import { Item, Member, User, newId } from "@1neon/domain";
import { expect } from "vitest";
import { createApp } from "../app.ts";
import { seed } from "../seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "../services.ts";
import { MemoryTable } from "../store/memory.ts";
import { Repo } from "../store/repo.ts";
import { caller } from "./api.ts";


export const OP = "pradeep@neon1.tech";
export const ADMIN = "priya@harborlineoutfitters.example";
export const EDITOR = "tomas@harborlineoutfitters.example";
export const VIEWER = "vera@harborlineoutfitters.example";
export const OUTSIDER = "lee@ridgeviewauto.example";

export let app: ReturnType<typeof createApp>;
export let repo: Repo;
export let s: Awaited<ReturnType<typeof seed>>;
export let tid: string;
export let from: string;
export let to: string;


export const call = caller(() => app);

export async function twoProjects() {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  tid = s.acme.id;
  const ts = new Date().toISOString();
  const vera = User.parse({ id: newId("u"), email: VIEWER, name: "Vera Holt", version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id });
  await repo.createUser(vera);
  await repo.saveMember(Member.parse({ tenantId: tid, userId: vera.id, email: VIEWER, name: vera.name, access: "viewer", status: "joined", invitedBy: s.pradeep.id, invitedAt: ts, joinedAt: ts, version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id }), { create: true });
  app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
  from = (await call(ADMIN, "POST", `/t/${tid}/projects`, { name: "Source project" })).json.id;
  to = (await call(ADMIN, "POST", `/t/${tid}/projects`, { name: "Target project" })).json.id;
}

export const at = (pid: string) => `/t/${tid}/projects/${pid}`;

export async function make(body: Record<string, unknown>, pid = from, as = ADMIN) {
  const r = await call(as, "POST", `${at(pid)}/items`, { kind: "task", title: "Item", ...body });
  expect(r.status, JSON.stringify(r.json)).toBe(201);
  return r.json as Item;
}

export const itemsOf = async (pid: string) => (await repo.listItems(tid, pid)) as Item[];
