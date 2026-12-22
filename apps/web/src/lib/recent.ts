// apps/web/src/lib/recent.ts - What a person opened lately in one organization, for search's Recent group (Linear's and Raycast's
// recents): the last five projects, work items, and files, newest first. Kept on this device through prefs, per person and
// organization, as ids only; the palette shows one only if the current reads still return it, so a lost permission or a deleted
// item never appears.


import { prefs } from "./prefs.ts";


/** One thing opened: a project (by its key), a work item (by id, with its project's key), or a file (by id) */
export interface Recent { k: "project" | "item" | "file"; id: string; pk?: string }

// How many of each kind are kept, under a key per person and organization
const KEEP = 5;
const keyOf = (userId: string, orgId: string) => `1neon.recent.${userId}.${orgId}`;


/** The list for this person here, newest first; anything unreadable is an empty list */
export function recents(userId: string, orgId: string): Recent[] {
  try {
    const list: unknown = JSON.parse(prefs.get(keyOf(userId, orgId), "[]"));
    return Array.isArray(list) ? list.filter((r): r is Recent => Boolean(r) && typeof r.id === "string" && ["project", "item", "file"].includes(r.k)).slice(0, KEEP) : [];
  } catch {
    return [];
  }
}

/** Put one at the front, once, and keep five */
export function remember(userId: string, orgId: string, r: Recent) {
  const was = recents(userId, orgId);
  if (was[0]?.k === r.k && was[0].id === r.id) return;
  prefs.set(keyOf(userId, orgId), JSON.stringify([r, ...was.filter((x) => !(x.k === r.k && x.id === r.id))].slice(0, KEEP)));
}

/** What an address opens, if it opens one of the three: a project page, an item's panel (#item-), or a file's row (#doc-) */
export function openedBy(pathname: string, hash: string): Recent | undefined {
  const pk = /\/projects\/([^/]+)/.exec(pathname)?.[1];
  const project = pk && pk !== "new" ? pk : undefined;
  const item = /^#item-(.+)$/.exec(hash)?.[1];
  if (item && project) return { k: "item", id: item, pk: project };
  const doc = /^#doc-(.+)$/.exec(hash)?.[1];
  if (doc && /\/documents$/.test(pathname)) return { k: "file", id: doc };
  return project ? { k: "project", id: project } : undefined;
}
