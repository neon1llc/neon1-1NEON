// apps/web/src/lib/useprospect.ts - Whether this person is limited as a prospect everywhere they belong.
// Apart from components/Prospect.tsx, so the app frame doesn't carry Home's prospect cards.


import { useQueries } from "@tanstack/react-query";
import { prospectEverywhere } from "./prospect.ts";
import { read } from "./reads.ts";
import type { Me, OrgResponse } from "./types.ts";


/** Is this person limited as a prospect in every organization they belong to? Reads the same cached
 * organization queries the pages use; `undefined` until they've all loaded, so nothing flashes away */
export function useProspectEverywhere(me: Me): boolean | undefined {
  const reads = useQueries({
    // neon1's own people are never limited, so they ask for nothing
    queries: me.operator ? [] : me.orgs.map((o) => ({ queryKey: ["org", o.id], queryFn: () => read<OrgResponse>(`/t/${o.id}`, { org: "object", access: "string" }) })),
  });
  if (me.operator) return false;
  if (reads.some((r) => r.isPending)) return undefined;
  return prospectEverywhere(reads.map((r) => r.data?.org), false);
}
