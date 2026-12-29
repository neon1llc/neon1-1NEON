// apps/web/src/lib/hooks.ts - Shared queries and small helpers for pages inside an organization.


import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useRef, useState } from "react";
import type { Project } from "@1neon/domain";
import { asShown } from "@1neon/domain/src/shown.ts";
import { HttpError, Unconfirmed } from "./api.ts";
import { read } from "./reads.ts";
import type { MemberRow, ProjectDetail } from "./types.ts";


// Query keys, so pages and refreshes agree on what to invalidate
export const qk = {
  projects: (tid: string) => ["projects", tid] as const,
  project: (tid: string, pid: string) => ["project", tid, pid] as const,
  members: (tid: string) => ["members", tid] as const,
  workspace: (tid: string) => ["workspace", tid] as const,
};


// The two reads the frame and most pages share, also started ahead of them (lib/homeReads.ts)
export const projectsRead = (tid: string) => ({ queryKey: qk.projects(tid), queryFn: () => read<Project[]>(`/t/${tid}/projects`, "array") });
export const membersRead = (tid: string) => ({ queryKey: qk.members(tid), queryFn: () => read<MemberRow[]>(`/t/${tid}/members`, "array") });


/** Every project in the organization (archived included; pages filter) */
export function useProjects(tid: string) {
  return useQuery({ ...projectsRead(tid), enabled: Boolean(tid) });
}


// Every screen reads a turned-down request the same way (stable, so the items keep their identity)
const shown = (d: ProjectDetail): ProjectDetail => ({ ...d, items: asShown(d.items) });


/** One project, re-fetched every 15 seconds so edit markers and others' changes show up */
export function useProject(tid: string, pid: string | undefined) {
  return useQuery({ queryKey: qk.project(tid, pid ?? ""), queryFn: () => read<ProjectDetail>(`/t/${tid}/projects/${pid}`, { project: "object", items: "array", docs: "array", edits: "array" }), enabled: Boolean(pid), refetchInterval: 15_000, select: shown });
}


/** Members with profile details, for names, avatars, and the People table */
export function useMembers(tid: string) {
  return useQuery(membersRead(tid));
}


/**
 * After a write, refetch every query for the organization, the aggregate views included: Insights and
 * Coming up are computed from the same records, so they go stale with them (AUTH-P04). Files lives
 * under ["project", tid, "docs"] and is covered by the "project" prefix
 */
export const ORG_QUERY_ROOTS = ["projects", "project", "workspace", "members", "insights", "upcoming", "calendar"] as const;
export function useRefresh(tid: string) {
  const qc = useQueryClient();
  return () => {
    for (const root of ORG_QUERY_ROOTS) qc.invalidateQueries({ queryKey: [root, tid] });
  };
}


/**
 * One submit at a time: run(fn) ignores calls while the last one is still going, so a double click or
 * a second Enter can't post twice; pending drives the button's disabled state and label
 */
export function useSubmit() {
  // The ref answers at once, before React re-renders with the disabled button
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const run = useCallback(async (fn: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    try {
      await fn();
    } finally {
      busy.current = false;
      setPending(false);
    }
  }, []);
  return [pending, run] as const;
}


/** What a page says when a write got no answer; the page re-reads, so the outcome shows up on screen */
export const UNCONFIRMED = "Couldn't confirm whether this finished. What you entered is kept here. The page is checking now, so look for the change before trying again.";


/** A sentence a person can act on, whatever went wrong */
export function problem(e: unknown) {
  if (e instanceof HttpError) {
    if (e.body.error === "strong_auth_required") return "Confirm it's you first, with a passkey, an authenticator app, or a text code.";
    if (e.body.error === "fresh_auth_required") return "Confirm it's you, then try again.";
    return e.body.message;
  }
  // No answer to a write: it may have happened. Never "try again", which could do it twice
  if (e instanceof Unconfirmed) return UNCONFIRMED;
  return "Couldn't reach 1NEON. Check your connection and try again.";
}


/** Order by fractional rank, as the board does */
export const byRank = <T extends { rank: string }>(a: T, b: T) => (a.rank < b.rank ? -1 : a.rank > b.rank ? 1 : 0);
