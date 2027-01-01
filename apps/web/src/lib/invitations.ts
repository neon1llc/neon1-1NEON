// apps/web/src/lib/invitations.ts - Invitations still waiting for a yes: when their screen shows instead of the page
// asked for, and where someone goes once they accept.


import { shortLink } from "./spots.ts";
import type { Invitation, Me } from "./types.ts";


interface At { pathname: string; search: string; hash: string }
type Mine = Pick<Me, "orgs" | "invitations">;

const opens = (path: string) => /^\/o\/([^/]+)/.exec(path)?.[1];


/**
 * The invitations to show instead of a page, or undefined when the page itself opens. Someone in no organization sees
 * them all where 1NEON opens; an address in an organization they're invited to shows that one, whoever they are.
 * An older API sends no invitations, and nothing changes
 */
export function invitedHere({ orgs, invitations = [] }: Mine, path: string): Invitation[] | undefined {
  const slug = opens(path);
  const asked = orgs.some((o) => o.slug === slug) ? undefined : invitations.find((i) => i.slug === slug);
  if (orgs.length) return asked && [asked];
  if (!invitations.length || !(asked || path === "/" || path === "")) return undefined;
  return asked ? [asked, ...invitations.filter((i) => i !== asked)] : invitations;
}


/** Where someone goes once they're in `slug`: the address they opened, when it's that organization's, else its Home */
export function onward(slug: string, at: At): string {
  if (opens(at.pathname) === slug) return at.pathname + at.search + at.hash;
  return (at.pathname === "/" ? shortLink(at.hash, slug) : undefined) ?? `/o/${slug}/workspace`;
}


/** Read who the person is until `slug` is in their list: the index it comes from can be a moment behind the change */
export async function untilListed(slug: string, read: () => Promise<Mine | undefined>, wait = (ms: number) => new Promise<unknown>((r) => setTimeout(r, ms))) {
  for (let tries = 0; tries < 4; tries++) {
    if (tries) await wait(300 * tries);
    if ((await read())?.orgs.some((o) => o.slug === slug)) return;
  }
}


/** The invitation screen's name in the tab, in place of the page behind it */
export const INVITED_TITLE = "You're invited · 1NEON";


/** One press at a time: another while the first still runs does nothing */
export function onePress() {
  let running = false;
  return async (job: () => Promise<void>) => {
    if (running) return;
    running = true;
    try { await job(); } finally { running = false; }
  };
}
