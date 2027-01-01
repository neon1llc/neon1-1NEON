// apps/web/src/components/files.tsx - Uploading, listing, and downloading files: from a phone's
// camera or files, a browser's file picker, or a drop onto the page.


import { dots } from "../lib/dots.ts";
import { fileKind } from "../lib/file-kind.ts";
import { fileLimitsLine } from "../lib/prospect.ts";
import { Download, FilePenLine, FolderInput, RotateCw, Trash2, X } from "lucide-react";
import { uploadRefusal } from "../lib/uploads.ts";
import { fileState, PROSPECT_ACCEPT, proposalRef, revisions, VIEWABLE, type DocumentRecord, type FileState, type Item, type Layer } from "@1neon/domain";
import { proposalRefOf } from "../lib/docx.ts";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { api, HttpError, openable, send } from "../lib/api.ts";
import { problem, useProjects, useRefresh } from "../lib/hooks.ts";
import { ago, Dialog, LAYERS, layerName, useAsk, useToast } from "./ui.tsx";
import { Act, Acts } from "./act.tsx";
import { RowMenu } from "./row-menu.tsx";
import { Markdown } from "./markdown.tsx";
import { useWrite } from "./write-context.ts";
import { useOrg } from "../lib/context.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// Where an upload is filed: nothing is organization level, a project alone is project level, and a layer
// with it files under that layer. Optionally the "file needed" item it answers
interface FileTarget {
  layer?: Layer;
  projectId?: string;
  itemId?: string;
  // Saved from this page: the page's file is made once, then updated in place
  pageId?: string;
}


/**
 * One file's way through an upload (AX-04): its record once made, whether its bytes reached storage, and
 * how it ended. A retry picks up where each file stopped: a file whose bytes arrived only needs its
 * "done" report again, and a finished file is never sent twice
 */
interface UploadJob {
  file: File;
  doc?: DocumentRecord;
  sent?: boolean;
  result?: DocumentRecord;
  error?: string;
  // The file itself was refused (its kind or size, or it's empty), so sending it again can't help
  final?: boolean;
  // Where this one file goes, when not where the rest of its batch goes (a proposal's markup)
  target?: FileTarget;
}

// How long one file's bytes may take to reach storage: a minute, plus time for the size at a slow
// 32 KB/s, so a 100 MB file gets about an hour. A stall past it is cancelled and reported (AX-05)
const transferDeadline = (bytes: number) => 60_000 + Math.ceil(bytes / 32_768) * 1000;

/** Upload each file: make its record, send the bytes straight to storage, then report it done. Every file
 * gets its own outcome; one failure doesn't stop the rest, and nothing already finished is repeated.
 * `signal` cancels what's still in flight (the server settles an abandoned record on its own) */
export async function uploadFiles(tid: string, jobs: UploadJob[], target: FileTarget, signal?: AbortSignal, prospect?: boolean): Promise<UploadJob[]> {
  for (const job of jobs) {
    if (job.result) continue;
    // A file Cancel stopped before it started says so, and can be tried again
    if (signal?.aborted) { job.error = "cancelled"; continue; }
    const f = job.file;
    job.error = undefined;
    // Say why before sending anything: the kind of file first, then the size, in the account's own limits
    const refused = uploadRefusal(f, prospect);
    if (refused) { job.error = refused; job.final = true; continue; }
    try {
      let upload: string | undefined;
      if (!job.doc || !job.sent) {
        const made = await api<{ doc: DocumentRecord; upload: string }>(`/t/${tid}/docs`, {
          method: "POST",
          body: { name: f.name, contentType: f.type || "application/octet-stream", size: f.size, ...(job.target ?? target) },
        });
        job.doc = made.doc;
        upload = made.upload;
        // Cancel pressed while the record was being made: nothing is sent
        if (signal?.aborted) { job.error = "cancelled"; continue; }
        // The bytes, bounded by a deadline and the caller's Cancel. A blocked or dropped connection throws
        const stop = new AbortController();
        const timer = setTimeout(() => stop.abort(), transferDeadline(f.size));
        const cancel = () => stop.abort();
        signal?.addEventListener("abort", cancel);
        const r = await send(upload, { method: "PUT", headers: { "content-type": f.type || "application/octet-stream", "if-none-match": "*" }, body: f, signal: stop.signal }).catch(() => undefined);
        clearTimeout(timer);
        signal?.removeEventListener("abort", cancel);
        if (!r?.ok) throw new Error(signal?.aborted ? "cancelled" : stop.signal.aborted ? "took too long to send" : "couldn't reach storage");
        job.sent = true;
      }
      // Report it done. If this reply is lost, a retry repeats only this step for the same record
      const after = await api<DocumentRecord>(`/t/${tid}/docs/${job.doc!.id}/done${job.doc!.projectId ? `?p=${job.doc!.projectId}` : ""}`, { method: "POST" });
      if (after.state === "failed" || after.state === "rejected") { job.result = after; job.error = fileProblem(after); continue; }
      job.result = after;
    } catch (e) {
      job.error = e instanceof HttpError ? problem(e) : (e as Error).message || "didn't upload";
      job.final = e instanceof HttpError && e.status === 400;
    }
  }
  return jobs;
}


/** Why a file isn't available, in plain words */
function fileProblem(d: DocumentRecord) {
  if (d.state === "rejected") return "the malware scan flagged it, so it can't be opened.";
  return { missing: "it never arrived. Upload it again.", size_mismatch: "it arrived incomplete. Upload it again.", scan_failed: "the malware scan couldn't finish. Upload it again.", scan_unsupported: "the malware scan can't read this kind of file (often a password-protected archive). Send it another way.", timeout: "the malware scan took too long. Upload it again." }[d.problem ?? "missing"];
}


/** Runs uploads for any control, reports the result, and refreshes the page's data. One batch at a time:
 * a second drop while one runs is refused at once (a ref, not just aria-busy). Files that didn't make it
 * stay listed with Retry and the batch can be cancelled (AX-04, AX-05) */
function useUpload(target: FileTarget, onDone?: () => void) {
  const { org, prospect } = useOrg();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const stop = useRef<AbortController | null>(null);
  const [left, setLeft] = useState<UploadJob[]>([]);
  const go = async (jobs: UploadJob[]) => {
    if (!jobs.length) return;
    if (running.current) { toast("One upload at a time. Wait for this one to finish, then add more."); return; }
    running.current = true;
    setBusy(true);
    stop.current = new AbortController();
    await uploadFiles(org.id, jobs, target, stop.current.signal, Boolean(prospect));
    const ok = jobs.filter((j) => j.result && !j.error);
    const bad = jobs.filter((j) => j.error);
    const checking = ok.filter((j) => fileState(j.result!) !== "ready").length;
    const what = (n: number) => (n === 1 ? "1 file" : `${n} files`);
    if (!bad.length) {
      const name = ok.length === 1 ? ok[0]!.file.name : what(ok.length);
      toast(checking ? `Uploaded ${name}. A quick malware check runs first. It opens once that's done.` : `Uploaded ${name}`);
      onDone?.();
    } else {
      toast(`${ok.length ? `${what(ok.length)} uploaded. ` : ""}${bad.map(notUploaded).join(" ")}`);
    }
    // Only unfinished files that can be tried again stay for Retry (a flagged file can't)
    setLeft(bad.filter((j) => !j.result));
    refresh();
    stop.current = null;
    running.current = false;
    setBusy(false);
  };
  const ask = useAsk();
  // A project upload that carries a proposal's ID (file name, Word property, or header) is asked about:
  // filed as a markup of that revision, it lands under Files → Proposals and neon1 is told
  const markupOf = async (file: File): Promise<string | undefined> => {
    if (!target.projectId || target.itemId) return undefined;
    const ref = await proposalRefOf(file);
    if (!ref) return undefined;
    const detail = await api<{ items: Item[] }>(`/t/${org.id}/projects/${target.projectId}`).catch(() => undefined);
    const rev = detail && revisions(detail.items).find((r) => r.p.number === ref.number && r.p.rev === ref.rev);
    if (!rev) return undefined;
    const yes = await ask({ title: `Is this an edited copy of Proposal ${proposalRef(ref.number, ref.rev)}?`, body: `${file.name} carries that proposal's ID, so it looks like a copy someone changed (in Word, Google Docs, or Pages). Kept with r${ref.rev}, 1NEON compares it with what was issued and shows neon1 each change, ready to apply to the options. neon1 answers with the next revision.`, yes: "Yes, compare it", no: "No, keep it as an ordinary file" });
    return yes ? rev.id : undefined;
  };
  const run = async (files: File[]) => {
    const plain: File[] = [];
    // Markups that didn't make it join the Retry list with the rest
    const markups: UploadJob[] = [];
    for (const file of files) {
      const rev = await markupOf(file);
      if (!rev) { plain.push(file); continue; }
      const job: UploadJob = { file, target: { ...target, layer: "needs", itemId: rev } };
      await uploadFiles(org.id, [job], target);
      if (job.error && !job.result) markups.push(job);
      toast(job.error ? `${file.name} didn't upload: ${job.error}` : `Kept ${file.name} with the proposal. Under Needs, Options, choose See what changed.`);
    }
    if (plain.length) await go(plain.map((file) => ({ file })));
    else refresh();
    if (markups.length) setLeft((was) => [...was, ...markups]);
  };
  const retry = () => go(left);
  const cancel = () => stop.current?.abort();
  return { busy, run, retry, cancel, left };
}


/** A file that didn't upload and why, as a sentence: the reason may already end in its own period */
const notUploaded = (j: UploadJob) => `${j.file.name} didn't upload${j.error ? `: ${j.error.replace(/\.$/, "")}` : ""}.`;

/** The status line under an upload control: Cancel while sending, Retry for what didn't make it */
function UploadStatus({ busy, left, retry, cancel }: Pick<ReturnType<typeof useUpload>, "busy" | "left" | "retry" | "cancel">) {
  if (busy) return <span className="small muted" role="status">Uploading… <Act icon={X} label="Cancel" run={cancel} /></span>;
  if (!left.length) return null;
  return (
    <span className="small warn-text upload-left" role="status">
      <span>{left[0] && left.length === 1 ? notUploaded(left[0]) : `${left.length} files didn't upload.`}</span>
      {left.some((j) => !j.final) && <Act icon={RotateCw} label="Retry" run={() => void retry()} />}
    </span>
  );
}


/** A button that opens the file picker (camera, photos, or files on a phone) and uploads what's chosen */
export function UploadButton({ target, label = "Upload files", className = "btn btn-ghost", onDone }: { target: FileTarget; label?: string; className?: string; onDone?: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const up = useUpload(target, onDone);
  // A new account adds documents and pictures only, so the picker offers just those
  const { prospect } = useOrg();
  return (
    <>
      <button type="button" className={className} disabled={up.busy} onClick={() => input.current?.click()}>{up.busy ? "Uploading…" : label}</button>
      <UploadStatus {...up} />
      <input ref={input} type="file" multiple hidden accept={prospect ? PROSPECT_ACCEPT : undefined} onChange={(e) => { void up.run([...(e.target.files ?? [])]); e.target.value = ""; }} />
    </>
  );
}


/** One strip to drop files on or choose from: "Drop files here, or choose", and at its right where they go (`into`,
 * the target's selects). On a touch screen the strip is a button, Upload, beside them */
export function DropZone({ target, into, children }: { target: FileTarget; into?: ReactNode; children?: ReactNode }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const up = useUpload(target);
  // A new account adds documents and pictures only, so the picker offers just those
  const { prospect } = useOrg();
  const { busy, run } = up;
  return (
    <>
    <div
      data-tour="upload"
      className={`drop-strip${over ? " over" : ""}`}
      aria-busy={busy}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); void run([...e.dataTransfer.files]); }}
    >
      <button type="button" className="drop-pick" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? "Uploading…" : <><span className="on-fine">Drop files here, or choose</span><span className="on-touch">Upload</span></>}
      </button>
      {into}
      <input ref={input} type="file" multiple hidden accept={prospect ? PROSPECT_ACCEPT : undefined} onChange={(e) => { void run([...(e.target.files ?? [])]); e.target.value = ""; }} />
    </div>
    {/* A free account's room, where the files go in: the numbers the API refuses at */}
    {(children || prospect) && <p className="small muted drop-note">{children}{prospect && <> {fileLimitsLine()}</>}</p>}
    <UploadStatus {...up} />
    </>
  );
}


// A short note on each row for files that aren't plain ready ones
/** Where a file sits, in words: "Organization level", "ACME-1 · Project level", or "ACME-1 · Needs" */
function placement(d: DocumentRecord, projectName?: (id?: string) => string | undefined) {
  if (!d.projectId) return "Organization level";
  const key = projectName?.(d.projectId);
  return [key, d.layer ? layerName(d.layer) : "Project level"].filter(Boolean).join(" · ");
}
const STATE_NOTE: Record<FileState, string> = { receiving: "", checking: "malware check running", ready: "", rejected: "flagged by scan", failed: "upload failed" };


// File sizes in the units people expect
const size = (n: number) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`);


/** Files as rows: the name opens it (in a tab when the browser can show it, otherwise it downloads),
 * then where it's filed, when, and Download; the uploader and admins may delete, after a check */
export function FileList({ docs, projectName, empty = "No files yet." }: { docs: DocumentRecord[]; projectName?: (id?: string) => string | undefined; empty?: string }) {
  const { org, mayOn } = useOrg();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const ask = useAsk();
  // Ready files, plus ones still checking or that failed, so nobody wonders where an upload went
  const list = docs.filter((d) => fileState(d) !== "receiving");
  const q = (d: DocumentRecord) => (d.projectId ? `?p=${d.projectId}` : "");
  // Downloads wait for the malware scan; a pending scan says so instead of failing quietly
  const download = async (d: DocumentRecord) => {
    try {
      const { url } = await api<{ url: string }>(`/t/${org.id}/docs/${d.id}/download${q(d)}`);
      // In the demo the file comes from this browser, so it's saved under its own name from a local link
      const a = Object.assign(document.createElement("a"), { href: await openable(url), download: d.name });
      a.click();
    } catch (e) {
      toast(problem(e));
    }
  };
  // Open in a new tab: PDFs, pictures, and plain text show there; anything else downloads instead.
  // The tab opens on the click itself (a tab opened after waiting would be blocked), then gets the link
  const view = async (d: DocumentRecord) => {
    if (!VIEWABLE.has(d.contentType)) return void download(d);
    const tab = window.open("", "_blank");
    try {
      const { url } = await api<{ url: string }>(`/t/${org.id}/docs/${d.id}/download${q(d) ? `${q(d)}&` : "?"}view=1`);
      if (tab) { tab.opener = null; tab.location.href = await openable(url); } else location.href = await openable(url);
    } catch (e) {
      tab?.close();
      toast(problem(e));
    }
  };
  // A Markdown file reads here, rendered, instead of as raw text in a tab
  const write = useWrite();
  const [reading, setReading] = useState<{ doc: DocumentRecord; text?: string; error?: string }>();
  const isMd = (d: DocumentRecord) => d.contentType === "text/markdown" || /\.md$/i.test(d.name);
  // Only the file asked for last, and still open, is shown when its text arrives
  const asked = useRef<string | undefined>(undefined);
  const read = async (d: DocumentRecord) => {
    asked.current = d.id;
    setReading({ doc: d });
    try {
      const { url } = await api<{ url: string }>(`/t/${org.id}/docs/${d.id}/download${q(d)}`);
      const r = await fetch(await openable(url));
      if (!r.ok) throw new Error("The file didn't open");
      const text = await r.text();
      if (asked.current === d.id) setReading({ doc: d, text });
    } catch (e) {
      if (asked.current === d.id) setReading({ doc: d, error: e instanceof HttpError ? problem(e) : (e as Error).message });
    }
  };
  // Where a file is filed, set from its menu: organization level, a project, or a layer of one
  const [moveDoc, setMoveDoc] = useState<DocumentRecord>();
  const [toProject, setToProject] = useState("");
  const [toLayer, setToLayer] = useState("");
  const projects = useProjects(org.id);
  // An archived project's files stay as they are until it's unarchived (the API refuses a move or a delete)
  const settled = (d: DocumentRecord) => Boolean(d.projectId && projects.data?.find((p) => p.id === d.projectId)?.archived);
  const openMove = (d: DocumentRecord) => { setToProject(d.projectId ?? ""); setToLayer(d.projectId ? d.layer ?? "" : ""); setMoveDoc(d); };
  const saveMove = async () => {
    const d = moveDoc;
    if (!d) return;
    try {
      await api(`/t/${org.id}/docs/${d.id}${q(d)}`, { method: "PATCH", body: { projectId: toProject || null, layer: toProject && toLayer ? toLayer : null } });
      toast("Moved.");
      setMoveDoc(undefined);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  // Deleting asks first; admins need strong sign-in for others' files
  const remove = async (d: DocumentRecord) => {
    if (!(await ask({ title: `Delete ${d.name}?`, body: "It's deleted for everyone in this organization and can't be downloaded again.", yes: "Delete", danger: true }))) return;
    try {
      await api(`/t/${org.id}/docs/${d.id}${q(d)}`, { method: "DELETE" });
      toast(`Deleted ${d.name}`);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  // Opened by a link from its page (#doc-<id>): scroll the file into view once the list shows it
  const hash = useLocation().hash;
  useEffect(() => { if (hash.startsWith("#doc-")) document.getElementById(hash.slice(1))?.scrollIntoView({ block: "center" }); }, [hash, list.length]);
  if (!list.length) return <p className="muted small">{empty}</p>;
  return (
    <div className="files">
      {/* Move: pick the level (organization, or a project), then for a project its layer or the project as a whole */}
      <Dialog open={Boolean(moveDoc)} onClose={() => setMoveDoc(undefined)} label="Move file" title={moveDoc ? `Move ${moveDoc.name}` : "Move file"} className="ask" settingsHeader protectDraft>
        <fieldset><legend>New location</legend><div className="file-target">
          <select aria-label="Level" value={toProject} disabled={Boolean(moveDoc?.itemId)} onChange={(e) => { setToProject(e.target.value); setToLayer(""); }}>
            <option value="">Organization level</option>
            {projects.data?.filter((p) => !p.deletedAt && (!p.archived || p.id === moveDoc?.projectId)).map((p) => <option key={p.id} value={p.id}>{p.key} · {p.name}</option>)}
          </select>
          {toProject && <>
            <span>in</span>
            <select aria-label="Phase" value={toLayer} onChange={(e) => setToLayer(e.target.value)}>
              <option value="">Project level</option>
              {LAYERS.map((l) => <option key={l} value={l}>{layerName(l)}</option>)}
            </select>
          </>}
        </div></fieldset>
        <div className="actions">
          <button className="btn btn-primary" onClick={() => void saveMove()}>Move</button>
          <button className="btn btn-ghost" onClick={() => setMoveDoc(undefined)} autoFocus>Cancel</button>
        </div>
      </Dialog>
      <Dialog open={Boolean(reading)} onClose={() => { asked.current = undefined; setReading(undefined); }} label={reading ? reading.doc.name : "File"} className="ask">
        <h2>{reading?.doc.name}</h2>
        <div className="reader">
          {reading?.error ? <p className="warn-text" role="alert">{reading.error}</p> : reading?.text === undefined ? <p className="helper" role="status">Opening…</p> : <Markdown source={reading.text} />}
        </div>
        <div className="actions">
          {reading?.doc.pageId && <button className="btn btn-primary" onClick={() => { const d = reading.doc; asked.current = undefined; setReading(undefined); write.open({ pid: d.projectId, id: d.pageId! }); }}>Edit in Pages</button>}
          {reading && <button className="btn btn-ghost" onClick={() => void download(reading.doc)}>Download</button>}
          <button className="btn btn-ghost" onClick={() => { asked.current = undefined; setReading(undefined); }} autoFocus>Close</button>
        </div>
      </Dialog>
      <div className="files-head" aria-hidden="true"><span>File</span><span>Actions</span></div>
      {list.map((d) => (
        <div className="file rp rp-wrap" key={d.id} id={`doc-${d.id}`}>
          {/* The kind of file, from its name, in one width so the names line up; the words under the name say where it is filed */}
          <span className="rp-lead file-kind" aria-hidden="true">{fileKind(d.name)}</span>
          <div className="rp-body meta">
            {/* A ready file's name opens it, like other titles; others are plain text until they're ready */}
            {fileState(d) === "ready" ? <button data-content="" type="button" className="t rp-t item-open" onClick={() => void (isMd(d) ? read(d) : view(d))} title={isMd(d) ? "Read it here" : VIEWABLE.has(d.contentType) ? "Open in a new tab" : "Download"}>{d.name}</button> : <span className="t rp-t">{d.name}</span>}
            <span className="s rp-s">{d.pageId && <span className="badge page-tag" title="Saved from a page">Page</span>}{dots(placement(d, projectName), size(d.size), ago(d.createdAt), STATE_NOTE[fileState(d)], d.scan === "skipped" && fileState(d) === "ready" && "not scanned (test site)")}</span>
            {(d.state === "failed" || d.state === "rejected") && <span className="s rp-s warn-text">Not available: {fileProblem(d)}</span>}
          </div>
          {/* Round action buttons: the first press shows the name, the second acts. Move and Delete then ask */}
          {/* On a phone the same actions are one "..." menu at the row's right, as in Drive and Dropbox */}
          <span className="rp-more">
            <RowMenu label={`More for ${d.name}`} actions={[
              ...(d.pageId ? [{ label: "Edit in Pages", run: () => write.open({ pid: d.projectId, id: d.pageId! }) }] : []),
              ...(fileState(d) === "ready" ? [{ label: "Download", run: () => void download(d) }] : []),
              ...(fileState(d) === "ready" && !settled(d) && mayOn(d.updatedBy, "write") ? [{ label: "Move", run: () => openMove(d) }] : []),
              ...(!settled(d) && mayOn(d.updatedBy, "delete") ? [{ label: "Delete", danger: true, run: () => void remove(d) }] : []),
            ]} />
          </span>
          <span className="acts rp-acts">
            <Acts>
              {d.pageId && <Act icon={FilePenLine} label="Edit in Pages" title={`Edit ${d.name} in Pages`} run={() => write.open({ pid: d.projectId, id: d.pageId! })} />}
              <Act icon={Download} label={fileState(d) === "checking" ? "Checking…" : "Download"} title={`Download ${d.name}`} disabled={fileState(d) !== "ready"} run={() => void download(d)} />
              {fileState(d) === "ready" && !settled(d) && mayOn(d.updatedBy, "write") && <Act icon={FolderInput} label="Move" title={`Move ${d.name}`} run={() => openMove(d)} />}
              {!settled(d) && mayOn(d.updatedBy, "delete") && <Act icon={Trash2} label="Delete" tone="danger" title={`Delete ${d.name}`} run={() => void remove(d)} />}
            </Acts>
          </span>
        </div>
      ))}
    </div>
  );
}
