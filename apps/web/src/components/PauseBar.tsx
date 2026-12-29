// apps/web/src/components/PauseBar.tsx - The 1NEON-wide pause (docs/clients.md): one line over every page while
// super has 1NEON reading only, in super's words, with when it ends. The API refuses changes on its own; this only
// says why. neon1 sees it too, with the way to Settings. Read from the public status every minute.


import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { read } from "../lib/reads.ts";


// The public status: any pause in force, and whether sign-up is open
export interface Status { pause: { at: string; note: string; until?: string } | null; signup: "open" | "paused" }

/** When a pause ends, in the reader's own time: "Dec 19, 9:00 AM" */
export const endsAt = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

// Read the status, again every minute
export function useStatus(enabled = true) {
  return useQuery({ queryKey: ["status"], queryFn: () => read<Status>("/status", { signup: "string" }), refetchInterval: 60_000, staleTime: 30_000, enabled, retry: false });
}

/** The sign-in page's line while paused: sign-in still works, changes wait */
export function PauseNotice({ enabled }: { enabled: boolean }) {
  const p = useStatus(enabled).data?.pause;
  if (!p) return null;
  return <p className="n1-note" role="status">{p.note}{p.until ? ` Ends ${endsAt(p.until)}.` : ""}</p>;
}

// The banner while 1NEON is paused
export function PauseBar({ operator }: { operator: boolean }) {
  const p = useStatus().data?.pause;
  if (!p) return null;
  return (
    <div className="readonly-bar suspend-bar" role="status">
      <strong>Read only.</strong>
      <span>{p.note}</span>
      {p.until && <span>Ends {endsAt(p.until)}.</span>}
      {operator && <Link className="linkish" to="/all/settings">Settings</Link>}
    </div>
  );
}
