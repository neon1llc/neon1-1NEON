// apps/web/src/lib/homeReads.ts - Home's reads, shared by the page and by the organization frame, which
// starts them beside its own read so they aren't queued behind it on a slow phone. The first paint waits briefly for
// them (firstReads), so Home is drawn once, whole.

import type { QueryClient } from "@tanstack/react-query";
import { allowed } from "@1neon/domain/src/access.ts";
import { HttpError } from "./api.ts";
import { membersRead, projectsRead, qk } from "./hooks.ts";
import { read } from "./reads.ts";
import type { CalendarMonth, Me, OrgResponse, OrgSummary, Workspace } from "./types.ts";

// The signed-in person and their organizations. A dropped connection (common on phones waking up) is retried a few
// times; an HTTP answer is final
export const meRead = {
  queryKey: ["me"],
  queryFn: () => read<Me>("/me", { user: "object", orgs: "array" }),
  retry: (n: number, e: Error) => !(e instanceof HttpError) && n < 4,
  retryDelay: (n: number) => Math.min(800 * 2 ** n, 6000),
};

/** The public status: any pause in force, and whether sign-up is open */
export interface Status { pause: { at: string; note: string; until?: string } | null; signup: "open" | "paused" }
export const statusRead = { queryKey: ["status"], queryFn: () => read<Status>("/status", { signup: "string" }), staleTime: 30_000, retry: false };

export const notesRead = <T>(tid: string) => ({
  queryKey: ["notes", tid],
  queryFn: () => read<T>(`/t/${tid}/notifications`, { unread: "number", events: "array" }),
});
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
  hash === "#insights" || /^#card-(pace|health|delivery)$/.test(hash ?? "") || Boolean(shown?.some((id) => id === "pace" || id === "health" || id === "delivery"));


/** Start Home's reads for an organization the person is in: the page's own, the ones Home waits on, and the frame's.
 * Done when every one has answered */
export function startHomeReads(qc: QueryClient, me: Pick<Me, "operator" | "user">, org: OrgSummary, route?: { search: string; hash: string }) {
  const reads = [
    qc.prefetchQuery(orgRead(org.id)),
    qc.prefetchQuery(workspaceRead(org.id, new URLSearchParams(route?.search).get("needs") === "all")),
    qc.prefetchQuery(calendarRead(org.id)),
    qc.prefetchQuery(membersRead(org.id)),
    qc.prefetchQuery(projectsRead(org.id)),
    qc.prefetchQuery(notesRead(org.id)),
    qc.prefetchQuery(statusRead),
  ];
  if (needsInsights(me.user.home?.[org.id]?.shown, route?.hash)) reads.push(qc.prefetchQuery(insightsRead(org.id)));
  // Only a person who can write sees Next step, which is what asks (the page's own rule, pages/Workspace.tsx)
  if (!me.operator && org.access && allowed({ userId: me.user.id, operator: false, access: org.access, held: false }, "write")) reads.push(qc.prefetchQuery(requestsRead(org.id)));
  return Promise.all(reads);
}


// The longest the first paint waits for reads still on their way; past it, Home's own pending cards show
const HOLD_MS = 500;

/** Before the first paint: what the page already asked for (lib/early.ts), put in the cache. Undefined when it asked
 * for nothing, as in the demo */
export function firstReads(qc: QueryClient, path: string, route: { search: string; hash: string }): Promise<unknown> | undefined {
  const session = window.__n1early?.["/me"]?.r;
  if (!session) return undefined;
  const reads = async () => {
    // Signed out: the sign-in screen draws inside the site's frame. The app reads this answer itself
    if (!(await session).ok) return window.__n1frame;
    await qc.prefetchQuery(meRead);
    const me = qc.getQueryData<Me>(meRead.queryKey);
    const slug = /^\/o\/([^/]+)\/workspace\/?$/.exec(path)?.[1];
    const home = slug && !me?.locked ? me?.orgs.find((o) => o.slug === slug) : undefined;
    if (me && home && !home.off) await startHomeReads(qc, me, home, route);
  };
  return Promise.race([reads().catch(() => undefined), new Promise((late) => window.setTimeout(late, HOLD_MS))]);
}
