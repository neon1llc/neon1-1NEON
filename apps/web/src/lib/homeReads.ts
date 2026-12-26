// apps/web/src/lib/homeReads.ts - Home's reads, shared by the page and by the organization frame, which
// starts them beside its own read so they aren't queued behind it on a slow phone.

import type { QueryClient } from "@tanstack/react-query";
import { allowed } from "@1neon/domain/src/access.ts";
import { qk } from "./hooks.ts";
import { read } from "./reads.ts";
import type { CalendarMonth, Me, OrgResponse, OrgSummary, Workspace } from "./types.ts";

export const orgRead = (tid: string) => ({
  queryKey: ["org", tid],
  queryFn: () => read<OrgResponse>(`/t/${tid}`, { org: "object", access: "string" }),
});
export const workspaceRead = (tid: string, all: boolean) => ({
  queryKey: [...qk.workspace(tid), all ? "all" : "preview"],
  queryFn: () => read<Workspace>(`/t/${tid}/workspace${all ? "?waiting=all" : ""}`, { counts: "object", waiting: "array", activity: "array" }),
});
export const calendarRead = (tid: string) => ({
  queryKey: ["calendar", tid, "now"],
  queryFn: () => read<CalendarMonth>(`/t/${tid}/calendar`, { today: "string", entries: "array" }),
});
export const insightsRead = <T>(tid: string) => ({
  queryKey: ["insights", tid],
  queryFn: () => read<T>(`/t/${tid}/insights`, { work: "object", decisions: "object", measures: "object", weeks: "array", byHealth: "object" }),
});

// What Next step and the account card read; Home waits on it, so it starts with the rest
export const requestsRead = (tid: string) => ({
  queryKey: ["requests", tid],
  queryFn: () => read<unknown>(`/t/${tid}/requests`, { projects: "array" }),
});

/** The default grid has no charts. A direct link to the old Insights page reveals one */
export const needsInsights = (shown?: string[], hash?: string) =>
  hash === "#insights" || Boolean(shown?.some((id) => id === "pace" || id === "health" || id === "delivery"));


/** Start Home's reads for an organization the person is in: the page's own, and the ones Home waits on */
export function startHomeReads(qc: QueryClient, me: Pick<Me, "operator" | "user">, org: OrgSummary, route?: { search: string; hash: string }) {
  void qc.prefetchQuery(orgRead(org.id));
  void qc.prefetchQuery(workspaceRead(org.id, new URLSearchParams(route?.search).get("needs") === "all"));
  void qc.prefetchQuery(calendarRead(org.id));
  if (needsInsights(me.user.home?.[org.id]?.shown, route?.hash)) void qc.prefetchQuery(insightsRead(org.id));
  // Only a person who can write sees Next step, which is what asks (the page's own rule, pages/Workspace.tsx)
  if (!me.operator && org.access && allowed({ userId: me.user.id, operator: false, access: org.access, held: false }, "write")) void qc.prefetchQuery(requestsRead(org.id));
}
