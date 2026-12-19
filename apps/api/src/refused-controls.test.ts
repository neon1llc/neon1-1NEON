// apps/api/src/refused-controls.test.ts - The web app hides a control exactly when the API would refuse it.
// Felicity Thise-Dojj (MATRIS: client editor and decision maker) tries every item, file, and page in the
// fixture; whatever the shared rules in @1neon/domain (itemRefusal, stateRefusal, allowed, actionOn)
// say she may not do, the real routes must refuse, and the reverse. Memory table only.


import { beforeAll, describe, expect, it } from "vitest";
import { actionOn, allowed, itemRefusal, stateRefusal, type Item } from "@1neon/domain";
import { createApp } from "./app.ts";
import { PEOPLE, matrisEmail, seedMatris } from "./fixtures/matris.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OPS = ["pradeep@neon1.tech", "neon1llc.test@gmail.com"];
const felicityEmail = matrisEmail(OPS[1]!, PEOPLE.find((p) => p.key === "felicity")!.tag);
let repo: Repo;
let app: ReturnType<typeof createApp>;
let m: Awaited<ReturnType<typeof seedMatris>>;
let base: string;
let me: { userId: string; operator: false; access: "editor" };

beforeAll(async () => {
  repo = new Repo(new MemoryTable());
  m = await seedMatris(repo, { operators: OPS });
  base = `/t/${m.tenant.id}`;
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: OPS, devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() } as never);
  const member = (await repo.listMembers(m.tenant.id)).find((x) => x.email === felicityEmail)!;
  me = { userId: member.userId, operator: false, access: "editor" };
});

async function call(method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": felicityEmail }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  let json: any;
  try { json = text ? JSON.parse(text) : undefined; } catch { json = text; }
  return { status: r.status, json };
}

// A refusal for role alone: not a version clash, an archive, or a bad state
const roleRefused = (r: { status: number; json: any }) => (r.status === 400 && r.json?.error === "immutable") || (r.status === 403 && r.json?.error === "neon1_only");


describe("controls the API refuses for a client editor and decision maker", () => {
  it("is an editor who writes but does not delete or manage", () => {
    expect(allowed(me, "write")).toBe(true);
    expect(allowed(me, "approve")).toBe(true);
    expect(allowed(me, "delete")).toBe(false);
    expect(allowed(me, "manage_people")).toBe(false);
  });

  it("agrees with the item routes for every item: edit, then delete", async () => {
    const tried = new Set<string>();
    const seen = { edit: 0, delete: 0, refusedEdit: 0, refusedDelete: 0 };
    for (const p of Object.values(m.projects).filter((x) => !x.deletedAt && !x.archived)) {
      for (const item of await repo.listItems(m.tenant.id, p.id)) {
        // One of each kind and state is enough, and stays under the hourly change allowance
        if (item.archivedAt || tried.has(`${item.kind}|${item.status}`)) continue;
        tried.add(`${item.kind}|${item.status}`);
        const path = `${base}/projects/${p.id}/items/${item.id}`;
        const edit = await call("PATCH", path, { version: item.version, title: item.title });
        seen.edit++;
        const wantEdit = itemRefusal(item, false, "edit");
        if (wantEdit) { seen.refusedEdit++; expect(roleRefused(edit), `${p.key} ${item.kind} edit: ${JSON.stringify(edit.json)}`).toBe(true); expect(edit.status).toBe(wantEdit.status); expect(edit.json.error).toBe(wantEdit.code); }
        else expect(roleRefused(edit), `${p.key} ${item.kind} edit was refused by role though the web offers it`).toBe(false);
        const now = (await repo.getItem(m.tenant.id, p.id, item.id)) ?? item;
        const del = await call("DELETE", `${path}?version=${now.version}`);
        seen.delete++;
        const wantDelete = itemRefusal(item, false, "delete");
        if (wantDelete) { seen.refusedDelete++; expect(roleRefused(del), `${p.key} ${item.kind} delete: ${JSON.stringify(del.json)}`).toBe(true); expect(del.status).toBe(wantDelete.status); expect(del.json.error).toBe(wantDelete.code); }
        else expect(roleRefused(del), `${p.key} ${item.kind} delete was refused by role though the web offers it`).toBe(false);
      }
    }
    // The fixture holds records and neon1's own kinds, so the refusals are really exercised
    expect(seen.edit).toBeGreaterThan(15);
    expect(seen.refusedEdit).toBeGreaterThan(0);
    expect(seen.refusedDelete).toBeGreaterThan(0);
  });

  it("refuses to change the state of an accepted step, as the list and sheet agree", () => {
    const step = (accepted: boolean) => ({ kind: "handoff", fields: accepted ? { accepted: { at: "x" } } : {} });
    expect(stateRefusal(step(true))?.code).toBe("immutable");
    expect(stateRefusal(step(false))).toBeUndefined();
    expect(stateRefusal({ kind: "task", fields: {} })).toBeUndefined();
  });

  it("agrees with the file routes: move and delete are hers only for her own uploads, or any for move", async () => {
    let checked = 0, refused = 0;
    const list = await call("GET", `${base}/docs`);
    expect(list.status).toBe(200);
    for (const d of list.json.docs as { id: string; name: string; projectId?: string; layer?: string; updatedBy: string }[]) {
      const move = await call("PATCH", `${base}/docs/${d.id}${d.projectId ? `?p=${d.projectId}` : ""}`, { projectId: d.projectId ?? null, layer: d.layer ?? null });
      expect(move.status === 403, `move ${d.name} ${move.status} ${JSON.stringify(move.json).slice(0,200)} ${JSON.stringify(d)}`).toBe(!allowed(me, actionOn(me.userId, d.updatedBy, "write")));
      const del = await call("DELETE", `${base}/docs/${d.id}${d.projectId ? `?p=${d.projectId}` : ""}`);
      expect(del.status === 403, `delete ${d.name} ${del.status} ${JSON.stringify(del.json)} by ${d.updatedBy} me ${me.userId}`).toBe(!allowed(me, actionOn(me.userId, d.updatedBy, "delete")));
      checked++;
      refused += Number(del.status === 403);
    }
    expect(checked).toBeGreaterThan(0);
    // Some files are others', some her own: both sides of the rule are exercised
    expect(refused).toBeGreaterThan(0);
    expect(refused).toBeLessThan(checked);
  });

  it("agrees with the page routes: delete is hers only for pages she last wrote", async () => {
    let checked = 0, refused = 0;
    for (const scope of [base, ...Object.values(m.projects).filter((x) => !x.deletedAt && !x.archived).map((p) => `${base}/projects/${p.id}`)]) {
      const list = await call("GET", `${scope}/pages`);
      if (list.status !== 200) continue;
      for (const pg of list.json as { id: string; title: string; updatedBy: string }[]) {
        if (pg.id === "main") continue;
        const del = await call("DELETE", `${scope}/pages/${pg.id}`);
        expect(del.status === 403, `delete page ${pg.title} ${del.status} ${JSON.stringify(del.json)} by ${pg.updatedBy}`).toBe(!allowed(me, actionOn(me.userId, pg.updatedBy, "delete", "write")));
        checked++;
        refused += Number(del.status === 403);
      }
    }
    expect(checked).toBeGreaterThan(0);
    expect(refused).toBeGreaterThan(0);
  });
});
