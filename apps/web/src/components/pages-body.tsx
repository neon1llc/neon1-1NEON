// apps/web/src/components/pages-body.tsx - What the Pages sheet holds: the project's and the organization's pages,
// and the page that is open. Loaded when the sheet first opens (write.tsx).


import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, FilePlus2, FileText, FileUp, Trash2 } from "lucide-react";
import type { Action } from "@1neon/domain";
import type { JSONContent } from "@tiptap/react";
import { Suspense, useRef, useState } from "react";
import { lazyChunk } from "../lib/lazychunk.ts";
import { api } from "../lib/api.ts";
import { problem, useMembers } from "../lib/hooks.ts";
import type { PageMeta } from "../lib/pagesync.ts";
import { read } from "../lib/reads.ts";
import { dots } from "../lib/dots.ts";
// The editor (Tiptap and Yjs) loads only when a page opens, so the rest of the app never carries it
const PageEditor = lazyChunk(() => import("./page-editor.tsx").then((m) => ({ default: m.PageEditor })));
const markdown = async (json: JSONContent) => (await import("./page-editor.tsx")).toMarkdown(json);
import { gate } from "./reads.tsx";
import { ago, Arr, useAsk, useToast } from "./ui.tsx";
import { pagesPath, type WriteOrg } from "./write.tsx";
import type { Open } from "./write-context.ts";


/** A file-safe name for a page */
const fileName = (title: string) => `${title.replace(/[^\w .-]+/g, "").trim() || "Page"}.md`;


// The page last opened from a row
let last = "";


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
      <button type="button" className="page-row" autoFocus={last === `${pid ?? ""}/${x.id}`} onClick={() => { last = `${pid ?? ""}/${x.id}`; onOpen({ pid, id: x.id }); }}>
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
            const { uploadFiles } = await import("./files.tsx");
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
        // autoFocus below: the row pressed is gone once its page shows, so focus goes to the way back
        const file = saved ? { id: saved.id, at: saved.at } : meta?.file ? { id: meta.file.id, at: meta.file.savedAt } : undefined;
        return (
          <div className="doc-head">
            <button autoFocus type="button" className="icon-act" onClick={onBack} aria-label="All pages" title="All pages"><Arr mixed /></button>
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


export function PagesBody({ org, project, at, onOpen, onBack, toFiles }: { org: WriteOrg; project?: { id: string; key: string; name: string }; at?: Open; onOpen: (x: Open) => void; onBack: () => void; toFiles: (docId: string) => void }) {
  if (at) return <OpenPage tid={org.id} at={at} canWrite={org.canWrite} mayOn={org.mayOn} onBack={onBack} toFiles={toFiles} />;
  return (
    <>
      {project && (
        <section aria-labelledby="pages-project">
          <h3 className="section-h" id="pages-project">{project.key} · {project.name}</h3>
          <Rows tid={org.id} pid={project.id} onOpen={onOpen} mainFirst />
          {org.canWrite && <NewPage tid={org.id} pid={project.id} onMade={onOpen} />}
        </section>
      )}
      <section aria-labelledby="pages-org">
        <h3 className="section-h" id="pages-org">{org.name}</h3>
        <Rows tid={org.id} onOpen={onOpen} />
        {org.canWrite && <NewPage tid={org.id} onMade={onOpen} />}
      </section>
    </>
  );
}
