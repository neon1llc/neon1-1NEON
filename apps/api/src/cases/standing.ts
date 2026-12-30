// apps/api/src/cases/standing.ts - One showcase test organization is kept on dev for each replay case. This marks
// the picked ones (restoring any that were archived), takes the mark off a case's earlier pick, lists one whose case ends with the client removing neon1 again, and gives other
// open replay copies the same seven days a machine-made test organization gets (scripts/standing-orgs.ts)
import type { Tenant } from "@1neon/domain";
import { restoreArchive } from "../routes/archive.ts";
import type { Kit } from "../lib/kit.ts";
import { testUntilFrom } from "../lib/time.ts";

export interface StandingPick { case: string; tenantId: string; name: string }

/** A replay copy's name without what a taken name added to it, or a seeded case's "[test] <ID> " */
const baseName = (n: string) => n.replace(/ \(replay[^)]*\)$/, "").replace(/^\[test\] [A-Z]{3}-E\d+ /, "");

async function giveAccess({ repo, cfg }: Pick<Kit, "repo" | "cfg">, tid: string, at: string) {
  const t = (await repo.getTenant(tid))!;
  const ours = (await repo.listMembers(tid)).filter((m) => m.status === "deactivated" && cfg.operatorEmails.includes(m.email.toLowerCase()));
  await repo.table.write([
    repo.tenantOp({ ...t, neon1Out: undefined, version: t.version + 1, updatedAt: at, updatedBy: "system" }, { version: t.version }),
    ...ours.map((m) => repo.memberOp({ ...m, status: "joined", version: m.version + 1, updatedAt: at, updatedBy: "system" }, { version: m.version })),
    repo.membershipRevOp(tid, await repo.membershipRev(tid)),
    repo.auditOp({ tenantId: tid, actorId: "system", action: "org.neon1_restored", target: tid, summary: `neon1's access was given back to keep ${t.name} as a showcase` }, at),
  ]);
}

export async function pinStanding(k: Pick<Kit, "repo" | "d" | "cfg">, picks: StandingPick[], opts: { apply?: boolean; since?: string; at?: Date } = {}) {
  const { repo } = k;
  const at = (opts.at ?? new Date()).toISOString();
  const all = await repo.listTenants();
  const byId = new Map(all.map((t) => [t.id, t]));
  const kept = new Set(picks.map((p) => p.tenantId));
  const names = new Set(picks.map((p) => baseName(p.name)));
  const out = { pinned: [] as string[], restored: [] as string[], unpinned: [] as string[], expiring: [] as string[], refused: [] as string[], listed: [] as string[] };
  const save = async (tid: string, change: Partial<Tenant>) => {
    const t = (await repo.getTenant(tid))!;
    await repo.saveTenant({ ...t, ...change, version: t.version + 1, updatedAt: at, updatedBy: "system" }, t.version);
  };

  for (const p of picks) {
    const t = byId.get(p.tenantId);
    if (!t || t.test !== true || t.hold || t.deletingAt || t.prospect?.deletingAt) { out.refused.push(p.case); continue; }
    if (t.archive) {
      out.restored.push(p.case);
      if (opts.apply) await restoreArchive(k, t.id, t.archive.stamp, "system");
    }
    out.pinned.push(p.case);
    if (opts.apply && (t.standing !== p.case || t.testUntil)) await save(t.id, { standing: p.case, testUntil: undefined });
    // A case that ends with neon1 removed would hide its showcase from neon1: give the access back, as the
    // client's own restore does (routes/members.ts). The activity keeps the removal
    if (t.neon1Out) {
      out.listed.push(p.case);
      if (opts.apply) await giveAccess(k, t.id, at);
    }
  }
  // Only a pick that was pinned moves its case; a refused one leaves the case's showcase as it is
  const cases = new Set(out.pinned);
  for (const t of all) {
    if (kept.has(t.id) || t.test !== true || t.hold || t.deletingAt) continue;
    if (t.standing && cases.has(t.standing)) {
      out.unpinned.push(t.id);
      if (opts.apply) await save(t.id, { standing: undefined, testUntil: testUntilFrom(at) });
    } else if (!t.standing && !t.testUntil && !t.archive && t.createdAt >= (opts.since ?? "2026-12-21") && names.has(baseName(t.name))) {
      out.expiring.push(t.id);
      if (opts.apply) await save(t.id, { testUntil: testUntilFrom(at) });
    }
  }
  return out;
}
