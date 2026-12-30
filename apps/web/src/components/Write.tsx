// apps/web/src/components/Write.tsx - Pages, from anywhere: the page icon in the top bar opens a sheet with
// the pages of the project in view (its own page first) and the organization's, and a new one is a
// name away. A page opens in the same sheet, wide on a desktop and full screen on a phone. A page can be
// downloaded as Markdown or saved into Files, where it keeps one file that each save updates; pages themselves list here. An
// address ending in #page-<id> opens that page (Trin's answers link pages this way). Placement follows
// the item panel (Linear, Plane): the work stays behind, one tap away.


import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FilePlus2, FilePenLine, FileText, FileUp, Trash2, X } from "lucide-react";
import type { Action } from "@1neon/domain";
import type { JSONContent } from "@tiptap/react";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { lazyChunk } from "../lib/lazychunk.ts";
import { useLocation, useNavigate } from "react-router";
import { api } from "../lib/api.ts";
import { problem, useMembers, useProjects } from "../lib/hooks.ts";
import { decodeHash } from "../lib/hash.ts";
import type { PageMeta } from "../lib/pagesync.ts";
import { read } from "../lib/reads.ts";
import { dots } from "../lib/dots.ts";
// The editor (Tiptap and Yjs) loads only when a page opens, so the rest of the app never carries it
const PageEditor = lazyChunk(() => import("./PageEditor.tsx").then((m) => ({ default: m.PageEditor })));
const markdown = async (json: JSONContent) => (await import("./PageEditor.tsx")).toMarkdown(json);
import { gate } from "./Reads.tsx";
import { ago, Arr, Dialog, useAsk, useToast } from "./ui.tsx";
import { useWrite, WriteCtx, type Open } from "./write-context.ts";


export { useWrite };

/** API path for a scope's pages */
export const pagesPath = (tid: string, pid?: string) => (pid ? `/t/${tid}/projects/${pid}/pages` : `/t/${tid}/pages`);

/** A file-safe name for a page */
const fileName = (title: string) => `${title.replace(/[^\w .-]+/g, "").trim() || "Page"}.md`;


/** One scope's pages as rows; the project's own page always shows, even before anyone writes in it */
function Rows({ tid, pid, onOpen, mainFirst }: { tid: string; pid?: string; onOpen: (x: Open) => void; mainFirst?: boolean }) {
  const q = useQuery({ queryKey: ["pages", tid, pid ?? "_"], queryFn: () => read<PageMeta[]>(pagesPath(tid, pid), "array") });
  // Who wrote it last comes from the people the organization already lists
  const members = useMembers(tid);
  const wait = gate([q]);
  if (wait) return wait;
  const list = q.data ?? [];
  const main = list.find((x) => x.id === "main");
  const rest = list.filter((x) => x.id !== "main");
  const row = (x: Pick<PageMeta, "id" | "title" | "preview" | "saved"> & { updatedAt?: string; updatedBy?: string }) => (
    <li key={x.id}>
      <button type="button" className="page-row" onClick={() => onOpen({ pid, id: x.id })}>
        <FileText size={16} aria-hidden="true" />
        <b>{x.title}</b>
        {/* Who and when first, then what it says: a list of pages shows life */}
        <span className="helper">{dots(x.updatedBy && (members.data?.find((m) => m.userId === x.updatedBy)?.name || undefined), x.updatedAt && ago(x.updatedAt), x.saved && "In Files", x.preview || "Empty")}</span>
      </button>
    </li>
  );
  return (
    <ul className="page-rows">
      {mainFirst && row(main ?? { id: "main", title: "Project page", preview: "" })}
      {rest.map(row)}
      {!mainFirst && !rest.length && <li className="helper">No pages yet.</li>}
    </ul>
  );
}


/** A new page in a scope, named first */
function NewPage({ tid, pid, onMade }: { tid: string; pid?: string; onMade: (x: Open) => void }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const qc = useQueryClient();
  async function make() {
    if (!name.trim()) return;
    setBusy(true);
    try {
      const x = await api<PageMeta>(pagesPath(tid, pid), { method: "POST", body: { title: name.trim() } });
      void qc.invalidateQueries({ queryKey: ["pages", tid] });
      setName("");
      onMade({ pid, id: x.id });
    } catch (e) {
      toast(problem(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="page-new" onSubmit={(e) => { e.preventDefault(); void make(); }}>
      <input aria-label="New page name" placeholder="New page name" value={name} maxLength={120} onChange={(e) => setName(e.target.value)} />
      <button className="btn btn-ghost" disabled={!name.trim() || busy}><FilePlus2 size={16} aria-hidden="true" /> Start</button>
    </form>
  );
}


/** The open page: its name (editable), who's here, and download, save to Files, delete */
function OpenPage({ tid, at, canWrite, mayOn, onBack, toFiles }: { tid: string; at: Open; canWrite: boolean; mayOn: (ownerId: string | undefined, others: Action, own?: Action) => boolean; onBack: () => void; toFiles: (docId: string) => void }) {
  const path = `${pagesPath(tid, at.pid)}/${at.id}`;
  const qc = useQueryClient();
  const toast = useToast();
  const ask = useAsk();
  const [title, setTitle] = useState<string>();
  // One save at a time, and the file the page now has in Files (this save's, or the one it opened with)
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<{ id: string; at: string }>();
  async function rename(next: string, was: string) {
    if (!next.trim() || next.trim() === was) return setTitle(undefined);
    try {
      await api(path, { method: "PATCH", body: { title: next.trim() } });
      void qc.invalidateQueries({ queryKey: ["pages", tid] });
    } catch (e) {
      // The typed name stays in the box to send again
      toast(problem(e));
    }
  }
  async function remove(name: string) {
    if (!(await ask({ title: `Delete "${name}"?`, body: "It's removed for everyone in the organization.", yes: "Delete", danger: true }))) return;
    try {
      await api(path, { method: "DELETE" });
      void qc.invalidateQueries({ queryKey: ["pages", tid] });
      onBack();
    } catch (e) {
      toast(problem(e));
    }
  }
  return (
    <Suspense fallback={<p className="helper" role="status">Opening…</p>}>
    <PageEditor
      key={path}
      path={path}
      canEdit={canWrite}
      project={at.pid ? { id: at.pid, page: at.id } : undefined}
      head={({ editor, meta }) => {
        const name = meta?.title ?? "";
        const md = async () => (editor ? `${(await markdown(editor.getJSON())).trimEnd()}\n` : "");
        const download = async () => {
          const url = URL.createObjectURL(new Blob([await md()], { type: "text/markdown" }));
          const a = Object.assign(document.createElement("a"), { href: url, download: fileName(name) });
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        };
        // The page's one file in Files: made the first time, then updated in place under the page's name.
        // The page's ID is the key, so a double press or a second save at once changes the same file
        const save = async () => {
          if (saving.current || !editor) return;
          saving.current = true;
          setBusy(true);
          try {
            const text = await md();
            const file = fileName(title ?? name);
            const { uploadFiles } = await import("./Files.tsx");
            const [job] = await uploadFiles(tid, [{ file: new File([text], file, { type: "text/markdown" }) }], { projectId: at.pid, pageId: at.id });
            if (job?.error || !job?.result) toast(`Not saved to Files: ${job?.error ?? "it didn't finish"}`);
            else {
              setSaved({ id: job.result.id, at: job.result.updatedAt });
              toast(`Saved "${file}" to Files`);
            }
            void qc.invalidateQueries({ queryKey: ["project", tid] });
            void qc.invalidateQueries({ queryKey: ["pages", tid] });
            void qc.invalidateQueries({ queryKey: ["docs", tid] });
          } catch (e) {
            toast(`Not saved to Files: ${e instanceof Error ? e.message : "it didn't finish"}`);
          } finally {
            saving.current = false;
            setBusy(false);
          }
        };
        const file = saved ? { id: saved.id, at: saved.at } : meta?.file ? { id: meta.file.id, at: meta.file.savedAt } : undefined;
        return (
          <div className="doc-head">
            <button type="button" className="icon-act" onClick={onBack} aria-label="All pages" title="All pages"><Arr mixed /></button>
            {canWrite && at.id !== "main"
              ? <input className="page-title" aria-label="Page name" value={title ?? name} maxLength={120} onChange={(e) => setTitle(e.target.value)} onBlur={(e) => void rename(e.target.value, name)} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
              : <h2 className="page-title">{name || "Page"}</h2>}
            <button type="button" className="icon-act" onClick={() => void download()} disabled={!editor} aria-label="Download as Markdown" title="Download as Markdown"><Download size={16} aria-hidden="true" /></button>
            {canWrite && <button type="button" className="icon-act" onClick={() => void save()} disabled={!editor || busy} aria-busy={busy} aria-label={busy ? "Saving to Files" : file ? "Update the file in Files" : "Save to Files"} title={file ? "Update the file in Files" : "Save to Files"}><FileUp size={16} aria-hidden="true" /></button>}
            {canWrite && at.id !== "main" && mayOn(meta?.updatedBy, "delete", "write") && <button type="button" className="icon-act del" onClick={() => void remove(name)} aria-label="Delete page" title="Delete page"><Trash2 size={16} aria-hidden="true" /></button>}
            {busy && <p className="helper doc-saved" role="status">Saving to Files…</p>}
            {!busy && file && <p className="helper doc-saved"><button data-content="" type="button" className="linkish" onClick={() => toFiles(file.id)}>Saved to Files</button>{` · ${ago(file.at)}`}</p>}
          </div>
        );
      }}
    />
    </Suspense>
  );
}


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
          {at ? (
            <OpenPage tid={org.id} at={at} canWrite={org.canWrite} mayOn={org.mayOn} onBack={list} toFiles={(id) => { setShown(false); list(); navigate({ pathname: `${/^\/o\/[^/]+/.exec(loc.pathname)?.[0] ?? ""}/documents`, hash: `#doc-${id}` }); }} />
          ) : (
            <>
              {project && (
                <section aria-labelledby="pages-project">
                  <h3 className="section-h" id="pages-project">{project.key} · {project.name}</h3>
                  <Rows tid={org.id} pid={project.id} onOpen={setAt} mainFirst />
                  {org.canWrite && <NewPage tid={org.id} pid={project.id} onMade={setAt} />}
                </section>
              )}
              <section aria-labelledby="pages-org">
                <h3 className="section-h" id="pages-org">{org.name}</h3>
                <Rows tid={org.id} onOpen={setAt} />
                {org.canWrite && <NewPage tid={org.id} onMade={setAt} />}
              </section>
            </>
          )}
        </Dialog>
      )}
    </WriteCtx.Provider>
  );
}
