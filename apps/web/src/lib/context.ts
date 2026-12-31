// apps/web/src/lib/context.ts - Who is signed in and which organization is in view. shell.tsx fills both in.


import type { Action } from "@1neon/domain";
import { createContext, useContext } from "react";
import { DEMO, PREVIEW } from "./api.ts";
import type { Me, OrgResponse, OrgSummary } from "./types.ts";


// Session context for everything below Root
export const MeCtx = createContext<Me | null>(null);
// Only valid inside Root, after sign-in
export const useSession = () => useContext(MeCtx)!;


/** The organization in view, its stages, and what the caller may do in it */
export interface OrgCtxValue extends OrgResponse {
  summary: OrgSummary;
  canWrite: boolean;
  canAdmin: boolean;
  /** The one permission check, the API's own table (packages/domain access.ts): may I do this here? */
  may: (action: Action) => boolean;
  /** May I name or change a project's decision maker? (an admin of the client; neon1 only in its own organization) */
  mayName: boolean;
  /** May I do `others` to a record someone else made, or `own` to my own? (files, pages, comments) */
  mayOn: (ownerId: string | undefined, others: Action, own?: Action) => boolean;
  // A new account's own person: the API refuses what's hidden for them (packages/domain/src/prospect.ts)
  prospect: boolean;
}
// Organization context for everything inside OrgLayout
export const OrgCtx = createContext<OrgCtxValue | null>(null);
// Only valid inside OrgLayout
export const useOrg = () => useContext(OrgCtx)!;
/** The organization context where there is one (search also opens on pages outside any organization) */
export const useMaybeOrg = () => useContext(OrgCtx);

/** May this person have a private calendar address here: a client's own people, not neon1's account, a free account, or a sample portal */
export function useMaySubscribe(): boolean {
  const { prospect } = useOrg();
  return !useSession().operator && !prospect && (!DEMO || PREVIEW === "layout");
}
