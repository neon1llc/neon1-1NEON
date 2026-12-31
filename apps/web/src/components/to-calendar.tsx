// apps/web/src/components/to-calendar.tsx - "Add to calendar" wherever a dated thing shows its date: a day on Home's
// calendar, and the Due date in a card's panel. One press makes the file (lib/add-to-calendar.ts, loaded on the first
// press) and says it is a copy; Subscribe, for a client's own people, is the one that keeps up.


import type { CalEntry } from "@1neon/domain";
import { useHref } from "react-router";
import { DEMO, PREVIEW } from "../lib/api.ts";
import { useOrg, useSession } from "../lib/context.ts";
import { problem } from "../lib/hooks.ts";
import { useToast } from "./ui.tsx";


/** May this person have a private calendar address here: a client's own people, not neon1's account, a free account, or a sample portal */
export function useMaySubscribe(): boolean {
  const { prospect } = useOrg();
  return !useSession().operator && !prospect && (!DEMO || PREVIEW === "layout");
}

/** Make a calendar file for one dated thing; `to` is where it opens in 1NEON, after the app's own address, and `where` says
 *  where Subscribe is when the press is made away from it */
export function useToCalendar(where = ""): (e: CalEntry, to: string) => Promise<void> {
  const { org } = useOrg();
  const maySubscribe = useMaySubscribe();
  const toast = useToast();
  // The address of the app itself, so the file's link opens 1NEON at the right place
  const root = useHref("/").replace(/\/$/, "");
  return async (e, to) => {
    try {
      const { addToCalendar } = await import("../lib/add-to-calendar.ts");
      addToCalendar(e, org, new URL(`${root}${to}`, location.href).href);
      toast(`Calendar file made. It's a copy, so later changes here won't reach it.${maySubscribe ? ` Subscribe${where} keeps dates current.` : ""}`);
    } catch (err) { toast(problem(err)); }
  };
}
