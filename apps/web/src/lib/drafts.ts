// apps/web/src/lib/drafts.ts - Which of a free account's projects are still its own drafts: nothing has
// reached neon1 for them, so no list or board says they're waiting on neon1.

import { useQuery } from "@tanstack/react-query";
import { read } from "./reads.ts";

/** Keys of the projects not yet sent for a first read; empty for clients, and until the answer arrives */
export function useDrafts(orgId: string, on: boolean): ReadonlySet<string> {
  const asked = useQuery({ queryKey: ["requests", orgId], queryFn: () => read<{ projects: { key: string; sentAt?: string }[]; assessment?: { projects: string[] } }>(`/t/${orgId}/requests`, { projects: "array" }), enabled: on });
  // A saved request counts as asked, though it waits a little before it goes
  return new Set(asked.data?.projects.filter((p) => !p.sentAt && !asked.data.assessment?.projects.includes(p.key)).map((p) => p.key));
}
