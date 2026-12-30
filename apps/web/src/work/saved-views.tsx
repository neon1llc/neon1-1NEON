// apps/web/src/work/saved-views.tsx - neon1's saved views: a strip of view tabs above the filter bar, and an
// unsaved-changes bar once the working view differs from the one opened. After GitHub Projects' view tabs
// with their "unsaved changes" bar (Discard, Save), Linear's custom views, and Plane's saved views (private
// or shared with the project). Only neon1 makes and changes views; a client sees the shared ones as tabs to
// open, with no menu.


import type { SavedView } from "@1neon/domain";
import { Users } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { RowMenu } from "../components/row-menu.tsx";
import { Dialog, useAsk, useToast } from "../components/ui.tsx";
import { clashed } from "../lib/api.ts";
import { problem } from "../lib/hooks.ts";
import { useViewWrites } from "../lib/work.ts";
import { toSaved } from "./view-state.ts";
import type { WorkViewState } from "./types.ts";


/** A name to ask for: a new view's, or a view's new one */
function NameDialog({ title, start, yes, onDone, onClose, share }: { title: string; start: string; yes: string; onDone: (name: string, shared: boolean) => Promise<boolean>; onClose: () => void; share?: boolean }) {
  const [name, setName] = useState(start);
  const [shared, setShared] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open onClose={onClose} label={title} className="ask">
      <form onSubmit={async (e) => {
        e.preventDefault();
        if (!name.trim() || busy) return;
        setBusy(true);
        if (await onDone(name.trim(), shared)) onClose();
        setBusy(false);
      }}>
        <header className="card-top"><h2>{title}</h2></header>
        <input aria-label="Name" value={name} maxLength={60} autoFocus onChange={(e) => setName(e.target.value)} />
        {share && <label className="wk-share"><input type="checkbox" checked={shared} onChange={(e) => setShared(e.target.checked)} /><span>Share with everyone on this project</span></label>}
        <div className="actions">
          <button type="submit" className="btn btn-primary" disabled={!name.trim() || busy}>{yes}</button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}


/** Keep the picked view or layout visible when its strip is narrower than the choices */
export function useStrip<T extends HTMLElement>(selection?: string, views?: SavedView[]) {
  const strip = useRef<T>(null);
  // Move only the strip. The menu opens outside it, clear of the scrolling edge
  useLayoutEffect(() => {
    const el = strip.current;
    if (!el) return;
    const edges = () => {
      el.classList.toggle("before", el.scrollLeft > 1);
      el.classList.toggle("after", el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };
    const reveal = () => {
      const pick = el.querySelector<HTMLElement>(".wk-tab.on, .wk-layouts > [aria-pressed=true]");
      if (pick && el.clientWidth) {
        // The same place however the strip got here: at its start when the pick fits there, else with the pick in the middle
        const x = el.scrollLeft + pick.getBoundingClientRect().left - el.getBoundingClientRect().left;
        el.scrollLeft = x + pick.offsetWidth > el.clientWidth ? x + (pick.offsetWidth - el.clientWidth) / 2 : 0;
      }
      edges();
    };
    const resize = new ResizeObserver(reveal);
    resize.observe(el);
    el.addEventListener("scroll", edges);
    return () => { resize.disconnect(); el.removeEventListener("scroll", edges); };
  }, [selection, views]);
  return strip;
}


/** The saved views of this project as tabs, after "All work". Each tab has a menu to rename or delete it. `triage` puts neon1's request inbox first in the strip, with the count waiting */
export function ViewTabs({ tid, views, current, onOpen, triage, canChange }: { tid: string; views: SavedView[]; current?: string; onOpen: (v?: SavedView) => void; canChange: boolean; triage?: { count: number; on: boolean; open: () => void } }) {
  const writes = useViewWrites(tid);
  const toast = useToast();
  const ask = useAsk();
  const [renaming, setRenaming] = useState<SavedView>();
  const strip = useStrip<HTMLElement>(triage?.on ? "inbox" : current, views);
  if (!views.length && !triage) return null;
  const inbox = Boolean(triage?.on);
  return (
    <>
      <div className="wk-strip"><nav ref={strip} className="wk-tabs" aria-label="Saved views">
        {triage && (
          <button type="button" className={`wk-tab${inbox ? " on" : ""}`} aria-pressed={inbox} onClick={triage.open}>Triage{triage.count > 0 && <small className="pl-count-pill" aria-label={`, ${triage.count} waiting`}>{triage.count}</small>}</button>
        )}
        <button type="button" className={`wk-tab${current || inbox ? "" : " on"}`} aria-pressed={!current && !inbox} onClick={() => onOpen(undefined)}>All work</button>
        {views.map((v) => (
          <span key={v.id} data-ctl="" className={`wk-tab${current === v.id && !inbox ? " on" : ""}`}>
            <button type="button" aria-pressed={current === v.id && !inbox} onClick={() => onOpen(v)}>{v.visibility === "shared" && <Users size={14} aria-hidden="true" />}{v.name}{v.visibility === "shared" && <span className="sr">, shared with the project</span>}</button>
            {canChange && <RowMenu label={`More for ${v.name}`} actions={[
              { label: "Rename", run: () => setRenaming(v) },
              { label: v.visibility === "shared" ? "Make personal" : "Share with the project", run: () => void writes.update.mutateAsync({ id: v.id, version: v.version, visibility: v.visibility === "shared" ? "personal" : "shared" }).then(() => toast(v.visibility === "shared" ? `${v.name} is yours alone again.` : `${v.name} is shared with everyone on this project.`)).catch((e) => toast(problem(e))) },
              { label: "Delete", danger: true, run: () => void ask({ title: `Delete ${v.name}?`, body: "The work stays. Only the view goes.", yes: "Delete", danger: true }).then(async (yes) => {
                if (!yes) return;
                try { await writes.remove.mutateAsync({ id: v.id, version: v.version }); if (current === v.id) onOpen(undefined); } catch (e) { toast(problem(e)); }
              }) },
            ]} />}
          </span>
        ))}
      </nav></div>
      {renaming && <NameDialog title="Rename view" start={renaming.name} yes="Rename" onClose={() => setRenaming(undefined)} onDone={async (name) => {
        try { await writes.update.mutateAsync({ id: renaming.id, version: views.find((x) => x.id === renaming.id)?.version ?? renaming.version, name }); return true; } catch (e) { toast(problem(e)); return false; }
      }} />}
    </>
  );
}


/** The bar under the filters while the working view isn't saved: Discard, Save, Save as new */
export function UnsavedBar({ tid, projectId, view, loaded, onSaved, onDiscard }: { tid: string; projectId: string; view: WorkViewState; loaded?: SavedView; onSaved: (v: SavedView) => void; onDiscard: () => void }) {
  const writes = useViewWrites(tid);
  const toast = useToast();
  const [naming, setNaming] = useState(false);
  const keep = toSaved(view);
  return (
    <div className="wk-unsaved" role="region" aria-label="Unsaved changes">
      <span>{loaded ? "Unsaved changes" : "Not saved"}</span>
      {loaded && <button type="button" className="btn btn-ghost btn-sm" onClick={onDiscard}>Discard</button>}
      {loaded && <button type="button" className="btn btn-primary btn-sm" disabled={writes.update.isPending} onClick={async () => {
        try { onSaved(await writes.update.mutateAsync({ id: loaded.id, version: loaded.version, ...keep })); } catch (e) { toast(clashed(e) ? "Someone saved this view first. Showing the latest." : problem(e)); }
      }}>Save</button>}
      <button type="button" className={`btn btn-sm ${loaded ? "btn-ghost" : "btn-primary"}`} onClick={() => setNaming(true)}>{loaded ? "Save as new" : "Save view"}</button>
      {naming && <NameDialog title="Save view" start="" yes="Save" share onClose={() => setNaming(false)} onDone={async (name, shared) => {
        try { onSaved(await writes.create.mutateAsync({ name, projectId, visibility: shared ? "shared" : "personal", ...keep })); return true; } catch (e) { toast(problem(e)); return false; }
      }} />}
    </div>
  );
}
