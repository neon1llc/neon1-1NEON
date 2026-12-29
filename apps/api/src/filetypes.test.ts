// apps/api/src/filetypes.test.ts - A client's people add documents, never programs; neon1 adds what the work needs.


import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { seed } from "./seed.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


it("refuses a program from a client before any bytes are sent, whatever type it claims", async () => {
  const OP = "pradeep@neon1.tech";
  const repo = new Repo(new MemoryTable());
  const s = await seed(repo, OP);
  const app = createApp({ cfg: { env: "local", publicUrl: "http://t", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
  const add = async (as: string, name: string, contentType: string) => {
    const r = await app.request(`/1NEON/api/t/${s.harbor.id}/docs`, { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: JSON.stringify({ name, contentType, size: 10 }) });
    return [r.status, ((await r.json()) as { error?: string }).error];
  };
  const before = (await repo.listDocs(s.harbor.id, undefined)).length;
  expect(await add(s.raj.email, "invoice.pdf.exe", "application/pdf")).toEqual([400, "file_type"]);
  expect((await repo.listDocs(s.harbor.id, undefined)).length).toBe(before);
  expect(await add(s.raj.email, "backup.zip", "application/octet-stream")).toEqual([201, undefined]);
  expect(await add(s.raj.email, "leases.csv", "application/vnd.ms-excel")).toEqual([201, undefined]);
  expect(await add(OP, "deploy.sh", "text/x-sh")).toEqual([201, undefined]);
});
