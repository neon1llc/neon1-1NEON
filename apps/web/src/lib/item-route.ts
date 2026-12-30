// apps/web/src/lib/item-route.ts - An item's panel lives in the address (#item-<id>), as Linear's and Asana's
// items have their own links: opening one adds the address, so it can be pasted, and Back closes it; a link
// from Home, the calendar, the bell, or an email opens the panel, not just the row.


import { useCallback, useId, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { useLocation, useNavigate } from "react-router";
import { LIVE } from "./api.ts";

// The rows on the page for each item, in the order they arrived. The first opens its panel, so another copy of
// the same item (a summary elsewhere on the page) never opens a second one. A row joins once it is on the page:
// React can draw one and throw it away, and a place held by that one would leave the item unable to open
const rows = new Map<string, string[]>();
const readers = new Map<string, Set<() => void>>();

// Call `read` when this item's list of rows changes; returns the unsubscribe
function watch(itemId: string, read: () => void): () => void {
  const set = readers.get(itemId) ?? new Set();
  readers.set(itemId, set.add(read));
  return () => { if (set.delete(read) && !set.size && readers.get(itemId) === set) readers.delete(itemId); };
}

/** Put a row on its item's list, and hand back what takes it off */
export function join(itemId: string, row: string): () => void {
  const change = (next: string[]) => {
    if (next.length) rows.set(itemId, next); else rows.delete(itemId);
    for (const read of readers.get(itemId) ?? []) read();
  };
  change([...(rows.get(itemId) ?? []), row]);
  return () => change((rows.get(itemId) ?? []).filter((x) => x !== row));
}

/** The row that opens an item's panel */
export const opener = (itemId: string): string | undefined => rows.get(itemId)?.[0];
// The item a view opened through useOpenItem, so closing it goes Back as it does for a row's own panel
let openedHere: string | undefined;


/** Whether this item's panel is open, and a way to open or close it through the address */
export function useItemRoute(itemId: string): [boolean, (open: boolean) => void] {
  const { hash, pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const me = useId();
  useLayoutEffect(() => join(itemId, me), [itemId, me]);
  const first = useSyncExternalStore(useCallback((read: () => void) => watch(itemId, read), [itemId]), () => opener(itemId));
  const open = hash === `#item-${itemId}` && first === me;
  // Opened here (not arrived at by link): closing goes Back, so the address and history stay one step
  const pushed = useRef(false);
  const set = (next: boolean) => {
    if (next && !open) {
      pushed.current = true;
      navigate({ pathname, search, hash: `item-${itemId}` }, { preventScrollReset: true, state: { ...(state as object | null), itemPanel: itemId } });
    } else if (!next && open) {
      // A walkthrough never adds to the history (main.tsx), so going Back there would leave the demo
      if (!LIVE && (pushed.current || openedHere === itemId) && (state as { itemPanel?: string } | null)?.itemPanel === itemId) navigate(-1);
      else navigate({ pathname, search, hash: "" }, { replace: true, preventScrollReset: true });
      pushed.current = false;
      openedHere = undefined;
    }
  };
  return [open, set];
}


/** Open any item's panel by its ID, for a view that draws many rows and keeps one panel (components/item-panel.tsx) */
export function useOpenItem(): (itemId: string) => void {
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  return (itemId) => {
    openedHere = itemId;
    navigate({ pathname, search, hash: `item-${itemId}` }, { preventScrollReset: true, state: { ...(state as object | null), itemPanel: itemId } });
  };
}
