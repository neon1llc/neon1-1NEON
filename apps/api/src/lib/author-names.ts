// apps/api/src/lib/author-names.ts - History entries signed with their authors' names. Staff are not members
// of a client's organization, so a name the members don't have is read from the person's account.


import type { AuditEvent } from "@1neon/domain";
import type { Repo } from "../store/repo.ts";


export async function withAuthors<T extends Pick<AuditEvent, "actorId">>(repo: Repo, tid: string, events: T[]): Promise<(T & { by?: string })[]> {
  const names = new Map((await repo.listMembers(tid)).map((m) => [m.userId, m.name]));
  const others = [...new Set(events.map((e) => e.actorId))].filter((id) => !names.get(id) && id !== "stripe" && id !== "system");
  await Promise.all(others.map(async (id) => { const u = await repo.getUser(id); if (u?.name) names.set(id, u.name); }));
  return events.map((e) => ({ ...e, ...(names.get(e.actorId) ? { by: names.get(e.actorId)! } : {}) }));
}
