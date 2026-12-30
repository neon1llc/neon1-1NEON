// apps/web/src/lib/home-layout.ts - Where one person keeps Home's cards in one organization: which are
// hidden, and each card's place on the wide grid and on a phone. Saved on the profile (PATCH /me), so it
// follows them to any device, with this browser's copy used until the profile answers or when it can't.


import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { api, HttpError } from "./api.ts";
import { prefs } from "./prefs.ts";
import { useToast } from "../components/ui.tsx";
import type { Cell } from "@neon1llc/portal/card-grid";
import type { Me } from "./types.ts";

// hidden: cards turned off; shown: cards that start off and were turned on
export interface Layout { hidden: string[]; shown?: string[]; wide?: Cell[]; narrow?: Cell[] }
const EMPTY: Layout = { hidden: [] };
const localKey = (userId: string, orgId: string) => `1neon.home.${userId}.${orgId}`;

// The layout saved in this browser, if any
function fromBrowser(userId: string, orgId: string): Layout | undefined {
  try { return JSON.parse(prefs.get(localKey(userId, orgId)) ?? "null") ?? undefined; } catch { return undefined; }
}


/** The layout, and one way to change it. Changes show at once and save a moment after the last one */
export function useHomeLayout(me: Me, orgId: string) {
  const qc = useQueryClient();
  const toast = useToast();
  // A change the profile never took is read from this browser first, and sent again
  const unsent = (org: string) => `${localKey(me.user.id, org)}.unsent`;
  const stored = () => (prefs.get(unsent(orgId)) ? fromBrowser(me.user.id, orgId) : undefined) ?? me.user.home?.[orgId] ?? fromBrowser(me.user.id, orgId) ?? EMPTY;
  const [layout, setLayout] = useState<Layout>(stored);
  // One timer for each organization, so switching never cancels the last one's save
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  // A switch of organization reads that organization's layout
  useEffect(() => {
    const next = stored();
    setLayout(next);
    if (prefs.get(unsent(orgId))) void save(next);
  }, [orgId]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async (next: Layout, retry = true) => {
    // The profile as last read, so the version is current; a save that lost a race reads it again once
    const cur = qc.getQueryData<Me>(["me"]) ?? me;
    try {
      const user = await api<Me["user"]>("/me", { method: "PATCH", body: { version: cur.user.version, home: { ...cur.user.home, [orgId]: next } } });
      prefs.set(unsent(orgId), "");
      if (user) qc.setQueryData<Me>(["me"], (m) => (m ? { ...m, user } : m));
    } catch (e) {
      if (retry && e instanceof HttpError && e.status === 409) {
        await qc.refetchQueries({ queryKey: ["me"] });
        return save(next, false);
      }
      // Kept in this browser, marked to be sent again
      prefs.set(unsent(orgId), "1");
      toast("Home's layout is kept in this browser, but didn't save to your profile.");
    }
  };

  const change = (fn: (l: Layout) => Layout) => {
    setLayout((l) => {
      const next = fn(l);
      prefs.set(localKey(me.user.id, orgId), JSON.stringify(next));
      clearTimeout(timers.current[orgId]);
      timers.current[orgId] = setTimeout(() => void save(next), 700);
      return next;
    });
  };
  return { layout, change };
}
