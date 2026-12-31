// apps/web/src/lib/export-fake.ts - A made-up organization behind a fake API, for the export's tests.


import type { DocumentRecord, Item, Project, Tenant } from "@1neon/domain";
import type { Source } from "./export-build.ts";


// --- A fake organization behind a fake API -------------------------------------------------------

export const org = { id: "t1", slug: "acme", clientId: "N1-0002", name: "Harborline Outfitters", stages: [{ id: "s1", name: "Decide" }] } as unknown as Tenant;
export const at = "2026-10-01T00:00:00.000Z";
export const project = (key: string, deletedAt?: string) => ({ id: `p-${key}`, key, name: `Project ${key}`, stageId: "s1", health: "on_track", createdAt: at, updatedAt: at, deletedAt }) as unknown as Project;
export const item = (pid: string, kind: string, extra: Partial<Item> = {}) => ({ id: `i-${pid}-${kind}`, projectId: pid, kind, title: kind, body: "", status: "open", fields: {}, createdAt: at, updatedAt: at, ...extra }) as unknown as Item;
let seq = 0;
export const doc = (name: string, projectId?: string, extra: Partial<DocumentRecord> = {}) => ({ id: `d${++seq}`, name, projectId, size: 4, uploaded: true, state: "ready", createdAt: at, updatedAt: at, ...extra }) as DocumentRecord;

export type Org = { live: { project: Project; items: Item[]; docs: DocumentRecord[] }[]; trash?: { project: Project; items: Item[]; docs: DocumentRecord[]; pages?: unknown[] }[]; history?: { comments: unknown[]; audit: unknown[]; access?: unknown[]; chat?: unknown[] }; billing?: unknown; orgDocs: DocumentRecord[]; members?: number };
/** How a file's download goes: bytes, or failures in order (then bytes) */
export type Plan = { bytes?: Uint8Array; fail?: unknown[] };

/** A Source over the fake organization; `plans` decides each file's download by doc id (by default
 * bytes as long as the record says), and `onFile` runs as each download starts, so a test can change
 * the organization part way through, as another person would. Routes are worked out per read */
export function fake(o: Org, plans: Record<string, Plan> = {}, onFile?: (id: string) => void) {
  const calls: Record<string, number> = {};
  const routes = (): Record<string, unknown> => {
    const r: Record<string, unknown> = {
      [`/t/${org.id}/projects`]: o.live.map((d) => d.project),
      [`/t/${org.id}/members`]: Array.from({ length: o.members ?? 2 }, (_, i) => ({ userId: `u${i}`, name: `M${i}`, email: `m${i}@x.example`, access: "admin", status: "joined", invitedAt: at })),
      [`/t/${org.id}/docs`]: { docs: [...o.orgDocs, ...o.live.flatMap((d) => d.docs.filter((x) => x.state !== "receiving"))] },
      ...Object.fromEntries(o.live.map((d) => [`/t/${org.id}/projects/${d.project.id}`, d])),
    };
    // An API with the export's routes answers both; an older one (no trash given) answers neither
    if (o.trash) r[`/t/${org.id}/export/trash`] = { projects: o.trash };
    if (o.trash) r[`/t/${org.id}/export/history`] = o.history ?? { comments: [], audit: [], chat: [] };
    if (o.billing) r[`/t/${org.id}/billing/details`] = o.billing;
    return r;
  };
  const records = () => [...o.orgDocs, ...o.live.flatMap((d) => d.docs), ...(o.trash ?? []).flatMap((d) => d.docs)];
  const src: Source = {
    async get<T>(path: string) {
      const r = routes();
      // As an API that doesn't page: the query is passed over and the whole answer comes back
      path = path.replace(/\?.*/, "");
      if (!(path in r)) throw { status: 404, body: { error: "http", message: "Not Found" } };
      return structuredClone(r[path]) as T;
    },
    async file(path: string) {
      const id = /\/docs\/([^/?]+)\/download/.exec(path)?.[1];
      if (!id) throw new Error(`Not a download: ${path}`);
      const asked = (calls[id] ?? 0) + 1;
      calls[id] = asked;
      onFile?.(id);
      const p = plans[id] ?? {};
      const failure = p.fail?.[asked - 1];
      if (failure) throw failure;
      const b = p.bytes ?? new Uint8Array(records().find((d) => d.id === id)?.size ?? 0).fill(id.charCodeAt(1));
      return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
    },
  };
  return { src, calls };
}
