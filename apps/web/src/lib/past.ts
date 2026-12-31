// apps/web/src/lib/past.ts - The lane a project stood in on the past day now showing (work/playback.tsx), so the path
// above the board says that day's phase and not today's. Nothing is kept: closing the date line clears it.


import { useSyncExternalStore } from "react";


let shown: { pid: string; stageId: string } | undefined;
const heard = new Set<() => void>();

/** Say which lane the past day stood in; undefined once today shows again */
export function setPastLane(pid: string, stageId: string | undefined) {
  const next = stageId === undefined ? undefined : { pid, stageId };
  if (next?.pid === shown?.pid && next?.stageId === shown?.stageId) return;
  shown = next;
  heard.forEach((tell) => tell());
}

/** The lane of the past day showing for this project, if one is */
export function usePastLane(pid: string): string | undefined {
  return useSyncExternalStore((tell) => { heard.add(tell); return () => heard.delete(tell); }, () => (shown?.pid === pid ? shown.stageId : undefined));
}
