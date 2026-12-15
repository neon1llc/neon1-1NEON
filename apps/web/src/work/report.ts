// apps/web/src/work/report.ts - What a planning write says when it fails: the API's own sentence (a label
// that repeats, too many of something, a relation that can't stand) as a toast, or, when someone saved the
// same record first, one line saying so. Either way the project's reads refetch, so the latest shows.


import { useToast } from "../components/ui.tsx";
import { clashed } from "../lib/api.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import { staleLine } from "../lib/work.ts";


/** Report a failed write on `what` ("this item", a title) and refetch */
export function useReport(tid: string) {
  const toast = useToast();
  const refresh = useRefresh(tid);
  return (e: unknown, what: string) => {
    toast(clashed(e) ? staleLine(what) : problem(e));
    refresh();
  };
}
