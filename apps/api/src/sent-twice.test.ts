// apps/api/src/sent-twice.test.ts - A create pressed twice, or sent again after its reply was lost, adds one record.

import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";

const OP = "pradeep@neon1.tech";
let app: ReturnType<typeof createApp>;
let tid: string, pid: string, item: { id: string; version: number };

async function call(method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": OP }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

beforeEach(async () => {
  const repo = new Repo(new MemoryTable());
  tid = (await seed(repo, OP)).acme.id;
  app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
  pid = (await call("POST", `/t/${tid}/projects`, { name: "Website" })).json.id;
  item = (await call("POST", `/t/${tid}/projects/${pid}/items`, { kind: "task", title: "Homepage" })).json;
});

const at = () => `/t/${tid}/projects/${pid}`;
const creates: [string, () => string, () => Record<string, unknown>][] = [
  ["a comment", () => `${at()}/items/${item.id}/comments`, () => ({ body: "Looks right" })],
  ["a calendar event", () => `/t/${tid}/events`, () => ({ kind: "meeting", title: "Sync", date: "2027-01-05" })],
  ["a copy of an item", () => `${at()}/items/${item.id}/duplicate`, () => ({ version: item.version, toProjectId: pid })],
  ["a label", () => `${at()}/labels`, () => ({ name: "Urgent", color: "red" })],
  ["a deliverable", () => `${at()}/deliverables`, () => ({ name: "Launch" })],
  ["a part", () => `${at()}/parts`, () => ({ name: "First", startDate: "2027-01-04", endDate: "2027-01-29" })],
  ["an invoice draft", () => `${at()}/invoices`, () => ({ type: "progress", lines: [{ text: "Work", qty: 1, unitCents: 1000 }] })],
];

describe.each(creates)("%s sent twice", (_, path, body) => {
  it("is made once, both at once and as a later retry", async () => {
    const send = () => call("POST", path(), { ...body(), requestId: "0123456789abcdef" });
    const [a, b] = await Promise.all([send(), send()]);
    const late = await send();
    expect([a.status, b.status, late.status], JSON.stringify([a.json, b.json, late.json])).toEqual([201, 201, 201]);
    const id = (r: typeof a) => r.json.id ?? r.json.item.id;
    expect([id(b), id(late)]).toEqual([id(a), id(a)]);
  });
});
