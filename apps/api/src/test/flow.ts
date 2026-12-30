// apps/api/src/test/flow.ts - The seeded project FLOW-1 as it stands now.


import type { seed } from "../seed.ts";
import type { Repo } from "../store/repo.ts";


/** FLOW-1, its items, an option by letter, and its API path */
export async function flowOf(repo: Repo, s: Awaited<ReturnType<typeof seed>>) {
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  const items = await repo.listItems(p.tenantId, p.id);
  const opt = (letter: string) => items.find((i) => i.kind === "option" && i.title.startsWith(`${letter}.`))!;
  return { p, items, opt, path: `/t/${p.tenantId}/projects/${p.id}` };
}
