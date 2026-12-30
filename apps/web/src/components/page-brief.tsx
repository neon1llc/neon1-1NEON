// apps/web/src/components/page-brief.tsx - The project's page, briefly, on its Overview: the page's first
// section (its heading and up to three lines) under the project's own sentence and "Done when", with a link
// into the page. It sits beside them rather than replacing them: the sentence and "Done when" are the
// project's fields (lists, search, and Trin read them, and the new-project form asks for them), while the
// page is where the work is written down as it goes. Read-only, and absent until someone writes in the
// page. Reference: Asana's project brief at the top of a project's Overview.


import type { Project } from "@1neon/domain";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import type * as Y from "yjs";
import { api } from "../lib/api.ts";
import { briefOf, ITEM_NODE, type Block } from "../lib/pageline.ts";
import type { PageMeta } from "../lib/pagesync.ts";
import { read } from "../lib/reads.ts";
import { pagesPath } from "./write.tsx";
import { useOrg } from "../lib/context.ts";


/** A block's words, one line per list entry; an item's chip reads as its title */
function linesOf(el: Y.XmlElement | Y.XmlText, Yjs: typeof Y): string[] {
  if (el instanceof Yjs.XmlText) return [el.toDelta().map((d: { insert: unknown }) => (typeof d.insert === "string" ? d.insert : "")).join("")];
  if (el.nodeName === ITEM_NODE) return [String(el.getAttribute("title") ?? "")];
  const kids = el.toArray().filter((k): k is Y.XmlElement | Y.XmlText => k instanceof Yjs.XmlElement || k instanceof Yjs.XmlText);
  // Lists give a line per entry; anything else is one line of its parts
  if (/List$/.test(el.nodeName)) return kids.flatMap((k) => linesOf(k, Yjs));
  if (el.nodeName === "listItem" || el.nodeName === "taskItem") return kids.flatMap((k) => linesOf(k, Yjs));
  return [kids.map((k) => linesOf(k, Yjs).join(" ")).join("")];
}


/** The brief of a project's main page, once someone has written in it; undefined until then */
export function usePageBrief(p: Project) {
  const { org } = useOrg();
  const path = pagesPath(org.id, p.id);
  // The same list the Pages sheet reads; the page itself loads only when it has words
  const list = useQuery({ queryKey: ["pages", org.id, p.id], queryFn: () => read<PageMeta[]>(path, "array") });
  const main = list.data?.find((x) => x.id === "main");
  const q = useQuery({
    queryKey: ["page-brief", org.id, p.id, main?.version],
    enabled: Boolean(main?.preview.trim()),
    queryFn: async () => {
      const Yjs = await import("yjs");
      const x = await api<{ state: string }>(`${path}/main`);
      const doc = new Yjs.Doc();
      if (x.state) Yjs.applyUpdate(doc, Uint8Array.from(atob(x.state), (ch) => ch.charCodeAt(0)));
      return doc.getXmlFragment("page").toArray().filter((k): k is Y.XmlElement => k instanceof Yjs.XmlElement)
        .map((el): Block => ({ heading: el.nodeName === "heading", lines: linesOf(el, Yjs) }));
    },
  });
  return q.data ? briefOf(q.data, p.summary) : undefined;
}


// Nothing until someone has written on the project's main page
export function PageBrief({ project: p, base }: { project: Project; base: string }) {
  const brief = usePageBrief(p);
  if (!brief) return null;
  return (
    <section className="card page-brief" aria-labelledby={`brief-${p.id}`}>
      <h2 className="card-h" id={`brief-${p.id}`}>{brief.head ?? "From the page"}</h2>
      {brief.lines.map((l, n) => <p key={n}>{l}</p>)}
      <Link className="tap-link" to={`${base}/page`}>Open the page</Link>
    </section>
  );
}
