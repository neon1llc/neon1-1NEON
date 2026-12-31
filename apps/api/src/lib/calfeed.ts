// apps/api/src/lib/calfeed.ts - Where private calendar addresses are kept (routes/calendar-feed.ts): one row by the
// hash of the address's key, and one under the person's account for each organization, which is what lists them
// in Account safety and ends them all when the person signs out everywhere. The address itself is never stored.

import type { Repo } from "../store/repo.ts";


// The address by its key's hash, and each person's addresses under their own account
export const byHash = (hash: string) => ({ PK: `CALFEED#${hash}`, SK: "CALFEED" });
export const byPerson = (uid: string, tid: string) => ({ PK: `USER#${uid}`, SK: `CALFEED#${tid}` });


/** The person's address in one organization, if they have one: when it was made and last read. Never the address */
export async function feedOf(repo: Repo, uid: string, tid: string) {
  const row = await repo.table.get(byPerson(uid, tid).PK, byPerson(uid, tid).SK);
  return row ? { createdAt: String(row.createdAt), ...(row.lastReadAt ? { lastReadAt: String(row.lastReadAt) } : {}) } : undefined;
}


/** Every address a person has, with the organization each is for */
export async function feedsOf(repo: Repo, uid: string) {
  const rows = await repo.table.query(`USER#${uid}`, "CALFEED#");
  const out: { tenantId: string; org: string; createdAt: string; lastReadAt?: string }[] = [];
  for (const r of rows) {
    const t = await repo.getTenant(String(r.tenantId));
    // An organization since purged: its address goes with it
    if (!t) { await repo.table.write([{ delete: byHash(String(r.hash)) }, { delete: { PK: String(r.PK), SK: String(r.SK) } }]); continue; }
    out.push({ tenantId: t.id, org: t.name, createdAt: String(r.createdAt), ...(r.lastReadAt ? { lastReadAt: String(r.lastReadAt) } : {}) });
  }
  return out;
}


/** End one address. True when there was one */
export async function endFeed(repo: Repo, uid: string, tid: string) {
  const row = await repo.table.get(byPerson(uid, tid).PK, byPerson(uid, tid).SK);
  if (!row) return false;
  await repo.table.write([{ delete: byHash(String(row.hash)) }, { delete: byPerson(uid, tid) }]);
  return true;
}


/** End every address a person has: signing out everywhere, or "This wasn't me", must leave no way in behind */
export async function endFeeds(repo: Repo, uid: string) {
  const rows = await repo.table.query(`USER#${uid}`, "CALFEED#");
  for (const r of rows) await repo.table.write([{ delete: byHash(String(r.hash)) }, { delete: { PK: String(r.PK), SK: String(r.SK) } }]);
  return rows.length;
}
