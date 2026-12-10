// apps/web/src/components/PageBrief.tsx - The project's page, briefly, on its Overview: the page's opening
// lines under the project's own sentence and "Done when", with a link into the page. It sits beside them
// rather than replacing them: the sentence and "Done when" are the project's fields (lists, search, and Trin
// read them, and the new-project form asks for them), while the page is where the work is written down as
// it goes. Read-only, and absent until someone writes in the page. Reference: Asana's project brief at the
// top of a project's Overview.


import type { Project } from "@1neon/domain";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { briefOf } from "../lib/pageline.ts";
import type { PageMeta } from "../lib/pagesync.ts";
import { read } from "../lib/reads.ts";
import { useOrg } from "./Shell.tsx";
import { pagesPath } from "./Write.tsx";


export function PageBrief({ project: p, base }: { project: Project; base: string }) {
  const { org } = useOrg();
  // The same list the pen's sheet reads, so the two share one copy
  const q = useQuery({ queryKey: ["pages", org.id, p.id], queryFn: () => read<PageMeta[]>(pagesPath(org.id, p.id), "array") });
  const brief = briefOf(q.data?.find((x) => x.id === "main")?.preview ?? "", p.summary);
  if (!brief) return null;
  return (
    <section className="card page-brief" aria-labelledby={`brief-${p.id}`}>
      <h2 className="card-h" id={`brief-${p.id}`}>{brief.head ?? "From the page"}</h2>
      {brief.lines.map((l, n) => <p key={n}>{l}</p>)}
      <Link to={`${base}/page`}>Open the page</Link>
    </section>
  );
}
