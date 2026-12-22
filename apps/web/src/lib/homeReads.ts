// apps/web/src/lib/homeReads.ts - Home's reads, shared by the page and by the organization frame, which
// starts them beside its own read so they aren't queued behind it on a slow phone.

import type { QueryClient } from "@tanstack/react-query";
import { qk } from "./hooks.ts";
import { read } from "./reads.ts";
import type { CalendarMonth, Workspace } from "./types.ts";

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

export function startHomeReads(qc: QueryClient, tid: string) {
  void qc.prefetchQuery(workspaceRead(tid, false));
  void qc.prefetchQuery(calendarRead(tid));
  void qc.prefetchQuery(insightsRead(tid));
}
