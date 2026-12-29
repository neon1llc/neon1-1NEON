// apps/web/src/lib/scrollmemory.ts - 1NEON's side of the shared scroll memory (ui/scroll.js, from @neon1llc/ui): Back,
// Forward, a reload, and a tab brought back return to the spot where that history entry was left, however many steps back.
// The entry's key is the router's location.key, kept in history.state. A new link opens at its top or at its #spot; another
// tab of the same project keeps the scroll, since the page around it stays. Spots are cleared on sign-out.


import { useRef } from "react";
import type { NavigationType } from "react-router";
import { createScrollMemory, entryId, pageScroller } from "./ui/scroll.js";
import { useScrollEntry } from "./ui/scroll-react.ts";


const memory = createScrollMemory({ storageKey: "1neon.entries" });

// The record this replaced kept one spot per section, so a page visited twice came back at its latest spot
const dropOldRecord = () => { try { window.sessionStorage.removeItem("1neon.scroll"); } catch { /* storage blocked */ } };


/** Forget every remembered position (sign-out) */
export function forgetScroll() {
  memory.forget();
  dropOldRecord();
}


/**
 * Give the entry the app was opened on a key of its own, before the router reads it. Without one the router calls every
 * entry opened from outside the app "default", so two of them in one tab would share a spot
 */
export function keyFirstEntry() {
  entryId("key");
  dropOldRecord();
}


/** Whether this entry was left at a spot, which then wins over its address's #spot */
export const hasSpot = (key: string) => memory.get(key) !== undefined;


/**
 * Follow the page's scroll under the entry `key`, and on arriving put it where it belongs: Back, Forward, and reload (POP)
 * go to the entry's own spot; a new entry (PUSH, REPLACE) opens at its top, or stays put when only the project tab
 * changed (`section` is the same). A link to a spot on the page (a #hash) keeps its own destination unless the entry
 * already has a spot.
 */
export function useEntryScroll(key: string, section: string, hash: string, how: NavigationType) {
  const last = useRef<{ key: string; section: string } | null>(null);
  useScrollEntry(memory, key, true, () => {
    const before = last.current;
    const sameSection = before?.section === section;
    last.current = { key, section };
    // A page that rewrites its own address makes a new entry in place of this one: the spot goes with it
    const spot = how === "POP" ? memory.get(key) : how === "REPLACE" && sameSection ? memory.get(before.key) : undefined;
    if (spot === undefined && !hash && !sameSection) pageScroller.to(0);
    // Once the address has moved on, this entry is no longer on screen
    const current = () => (history.state as { key?: string } | null)?.key === key;
    // A tab change keeps the scroll: it is this entry's spot until the reader moves
    return { target: spot, current, note: spot === undefined && !hash };
  });
}
