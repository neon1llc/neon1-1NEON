// apps/web/src/components/Write.tsx - Pages, from anywhere: the page icon in the top bar opens a sheet with
// the pages of the project in view (its own page first) and the organization's, and a new one is a
// name away. A page opens in the same sheet, wide on a desktop and full screen on a phone. A page can be
// downloaded as Markdown or saved into Files, where it keeps one file that each save updates; pages themselves list here. An
// address ending in #page-<id> opens that page (Trin's answers link pages this way). Placement follows
// the item panel (Linear, Plane): the work stays behind, one tap away.


import { useQueryClient } from "@tanstack/react-query";
import { FilePenLine, X } from "lucide-react";
import type { Action } from "@1neon/domain";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { lazyChunk } from "../lib/lazychunk.ts";
import { useLocation, useNavigate } from "react-router";
import { useProjects } from "../lib/hooks.ts";
import { decodeHash } from "../lib/hash.ts";
// What the sheet holds, the lists and the page, loads when it first opens
const PagesBody = lazyChunk(() => import("./pages-body.tsx").then((m) => ({ default: m.PagesBody })));
import { Arr, Dialog } from "./ui.tsx";
import { useWrite, WriteCtx, type Open } from "./write-context.ts";


export { useWrite };

/** API path for a scope's pages */
export const pagesPath = (tid: string, pid?: string) => (pid ? `/t/${tid}/projects/${pid}/pages` : `/t/${tid}/pages`);

/** The organization's slug and ID, and whether the caller writes; the sheet needs no more */
export interface WriteOrg {
  id: string;
  name: string;
  canWrite: boolean;
  mayOn: (ownerId: string | undefined, others: Action, own?: Action) => boolean;
}


/** Provides `useWrite()` and renders the top bar's button and the sheet */
export function WriteProvider({ org, children }: { org?: WriteOrg; children: (pen: ReactNode) => ReactNode }) {
  const [shown, setShown] = useState(false);
  const [at, setAt] = useState<Open>();
  const [wide, setWide] = useState(false);
  const loc = useLocation();
  const navigate = useNavigate();
  const projects = useProjects(org?.id ?? "");
  // The project in view, from the address (/o/:slug/projects/:key/...)
  const key = /\/projects\/([^/]+)/.exec(loc.pathname)?.[1];
  const project = key ? projects.data?.find((p) => p.key === key) : undefined;
  const qc = useQueryClient();
  // Lists read fresh each time they show, so previews carry what was just written
  const list = () => { setAt(undefined); void qc.invalidateQueries({ queryKey: ["pages", org?.id] }); };
  const open = (x?: Open) => { setAt(x); setShown(true); };
  // A link to a page (#page-<id>) opens it, the project's when the address is in one, once the projects are known
  const linked = /^#page-(.+)$/.exec(loc.hash)?.[1];
  const waiting = Boolean(key) && !project;
  useEffect(() => {
    if (!linked || !org || waiting) return;
    open({ pid: project?.id, id: decodeHash(linked) });
    navigate({ pathname: loc.pathname, search: loc.search, hash: "" }, { replace: true, preventScrollReset: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linked, org?.id, waiting]);
  const pen = org ? <button className="icon-btn" onClick={() => open()} aria-label="Pages" title="Pages"><FilePenLine size={18} aria-hidden="true" /></button> : null;
  return (
    <WriteCtx.Provider value={{ open }}>
      {children(pen)}
      {org && (
        <Dialog open={shown} onClose={() => { setShown(false); list(); }} label="Pages" className={`sheet write-sheet${wide || at ? " wide" : ""}${wide ? " full" : ""}`}>
          <div className="panel-head">
            <p className="eyebrow">Pages</p>
            <span>
              {at && <button className="icon-act hide-sm" onClick={() => setWide(!wide)} aria-label={wide ? "Narrower" : "Full width"} title={wide ? "Narrower" : "Full width"}><Arr dir={wide ? "sw" : "ne"} mixed /></button>}
              <button className="icon-act" onClick={() => setShown(false)} aria-label="Close"><X size={18} aria-hidden="true" /></button>
            </span>
          </div>
          <Suspense fallback={<p className="helper" role="status">Opening…</p>}>
            <PagesBody org={org} project={project} at={at} onOpen={setAt} onBack={list} toFiles={(id) => { setShown(false); list(); navigate({ pathname: `${/^\/o\/[^/]+/.exec(loc.pathname)?.[0] ?? ""}/documents`, hash: `#doc-${id}` }); }} />
          </Suspense>
        </Dialog>
      )}
    </WriteCtx.Provider>
  );
}
