// apps/api/src/lib/conflict-view.ts - What a stale page gets back when its save is refused: the newer record, shown to
// the viewer exactly as the reads show it, and only for the kinds named here.


import { Deliverable as DeliverableSchema, DocumentRecord, Item, Label as LabelSchema, Member as MemberSchema, Part as PartSchema, Project as ProjectSchema, Tenant as TenantSchema, clientOrg, memberView, type Member, type Tenant, unshared } from "@1neon/domain";
import type { Context } from "hono";
import type { Row } from "../store/types.ts";
import type { Env } from "./http.ts";


// The public conflict policy: the only record kinds whose newer copy may go back to the browser, each
// projected through its own schema so only declared fields leave (zod drops everything else). A new
// kind, or a new field that isn't in the schema, stays private until it's added here on purpose
const CONFLICT_VIEWS: Record<string, { safeParse(v: unknown): { success: boolean; data?: unknown } }> = {
  project: ProjectSchema,
  item: Item,
  label: LabelSchema,
  deliverable: DeliverableSchema,
  part: PartSchema,
  doc: DocumentRecord,
  member: MemberSchema,
  tenant: TenantSchema,
};


/** Who is asking, as the reads see them. A request that failed before sign-in is nobody's */
export function viewerOf(c: Context<Env>) {
  const who = c.get("who") as Env["Variables"]["who"] | undefined;
  return { operator: Boolean(who?.actor.operator), admin: c.get("access") === "admin", userId: who?.user.id };
}


/** The newer record for a conflict dialog, or undefined when this kind of row never leaves the API. It shows the
 * viewer no more than the reads do: neon1's tags and holds, other people's notes, and draft invoices stay out */
export function publicConflict(row: Row | undefined, viewer: ReturnType<typeof viewerOf>) {
  const view = typeof row?.type === "string" ? CONFLICT_VIEWS[row.type] : undefined;
  if (!view) return undefined;
  const r = view.safeParse(row);
  if (!r.success) return undefined;
  if (row!.type === "tenant") return clientOrg(r.data as Tenant, viewer.operator, viewer.admin);
  if (row!.type === "member") return memberView(r.data as Member, viewer);
  const item = r.data as { kind?: string; status?: string; neverShared?: boolean };
  if (row!.type === "item" && !viewer.operator && unshared({ kind: item.kind ?? "", status: item.status ?? "", neverShared: item.neverShared })) return undefined;
  return r.data;
}
