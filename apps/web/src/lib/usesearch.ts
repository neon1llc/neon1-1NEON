// apps/web/src/lib/usesearch.ts - What search needs before its box has loaded: the keys that open it,
// and a note of what this person opens, so it can offer those first.


import { useEffect } from "react";
import { useLocation } from "react-router";
import { openedBy, remember } from "./recent.ts";


// Search's state for the open organization, with its recents
export function useSearch(uid: string, tid: string | undefined, setOpen: (open: boolean) => void) {
  const loc = useLocation();
  useEffect(() => {
    const r = tid && openedBy(loc.pathname, loc.hash);
    if (tid && r) remember(uid, tid, r);
  }, [tid, uid, loc.pathname, loc.hash]);

  // Ctrl K / ⌘K anywhere. A bare "/" did too, but a single-character shortcut catches speech input and
  // other character keys (WCAG 2.1.4, AP-11); the visible Search button and Ctrl K remain
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey && !e.isComposing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [setOpen]);
}
