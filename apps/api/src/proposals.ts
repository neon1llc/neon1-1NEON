// apps/api/src/proposals.ts - Issuing a revision of a project's proposal, shared by the issue route
// and the seed: freeze a copy, number it, set the price check, and mark the earlier revision replaced.


import { addsTo, buildSnapshot, decisionsInForce, Item, newId, plusDays, PRICE_CHECK_DAYS, PROPOSAL_FIRST, ProposalFields, proposalRef, revisions, todayIn, type Project, type Tenant } from "@1neon/domain";
import type { Repo } from "./store/repo.ts";
import type { WriteOp } from "./store/types.ts";


/**
 * Issue the next revision; throws "no_options" when nothing is shared yet. Returns the new revision.
 * `extra` lets a caller issue in the same transaction as its own writes (a quick fix's quote): its items
 * stand in for the stored ones of the same ID (or join them) in the frozen copy, and its ops are written
 * together with the revision, all or nothing. `extra.goodUntil` is the last day its prices can be approved
 */
export async function issueProposal(repo: Repo, t: Pick<Tenant, "id" | "name" | "timeZone">, p: Project, by: { id: string; name?: string }, note = "", at = new Date(), extra: { items?: Item[]; ops?: WriteOp[]; goodUntil?: string } = {}) {
  const stored = await repo.listItems(p.tenantId, p.id);
  const pending = new Map((extra.items ?? []).map((i) => [i.id, i]));
  let items = [...stored.map((i) => pending.get(i.id) ?? i), ...[...pending.values()].filter((i) => !stored.some((x) => x.id === i.id))];
  if (!items.some((i) => i.kind === "option" && (i.status === "proposed" || i.status === "approved"))) return { error: "no_options" as const };
  // An option for a further phase names the approval it adds to. When that approval's terms were revised it follows them; when
  // the work was replaced outright, neon1 decides what the option is now before the client is asked to sign it
  const moved: { was: Item; now: Item }[] = [];
  const live = new Set(decisionsInForce(items).map((d) => d.id));
  for (const o of items.filter((i) => i.kind === "option" && i.status === "proposed" && i.fields.adds && !live.has(String(i.fields.adds)))) {
    const base = addsTo(o, items);
    if (!base) return { error: "base_replaced" as const, title: o.title };
    moved.push({ was: o, now: { ...o, fields: { ...o.fields, adds: base.id }, version: o.version + 1, updatedAt: at.toISOString(), updatedBy: by.id } });
  }
  items = items.map((i) => moved.find((m) => m.now.id === i.id)?.now ?? i);
  const prev = revisions(items).at(-1);
  const number = prev?.p.number ?? (await repo.nextProposalNumber(PROPOSAL_FIRST));
  const rev = (prev?.p.rev ?? 0) + 1;
  // The client's people: whoever asked is addressed, else the approver, else a client admin (never neon1)
  const members = await repo.listMembers(p.tenantId);
  const people = members.filter((m) => m.status !== "deactivated").map((m) => ({ userId: m.userId, name: m.name || m.email, title: m.title, email: m.email, admin: m.access === "admin" && m.status === "joined" && m.userId !== by.id }));
  const snapshot = buildSnapshot({ project: p, items, orgName: t.name, people, number, rev });
  const ts = at.toISOString();
  const issued = Item.parse({
    tenantId: p.tenantId, projectId: p.id, id: newId("i"), kind: "proposal", title: `Proposal ${proposalRef(number, rev)}`, body: note, status: "issued", rank: String(rev).padStart(4, "0"),
    fields: ProposalFields.parse({ number, rev, issuedAt: ts, issuedBy: by.id, issuerName: by.name || undefined, note, checkBy: extra.goodUntil ?? plusDays(todayIn(t.timeZone, at), PRICE_CHECK_DAYS), snapshot }),
    version: 1, createdAt: ts, updatedAt: ts, updatedBy: by.id,
  });
  const old = prev && items.find((i) => i.id === prev.id)!;
  await repo.table.write([
    ...(extra.ops ?? []),
    ...moved.map((m) => repo.itemOp(m.now, { version: m.was.version })),
    repo.itemOp(issued, { create: true }),
    ...(old ? [repo.itemOp({ ...old, status: "superseded", version: old.version + 1, updatedAt: ts, updatedBy: by.id }, { version: old.version })] : []),
    repo.auditOp({ tenantId: p.tenantId, actorId: by.id, action: "proposal.issued", target: issued.id, summary: `${p.key}: issued Proposal ${proposalRef(number, rev)}${note ? `: ${note}` : ""}` }, ts),
  ]);
  return { issued };
}
