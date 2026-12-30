// apps/web/src/plan/plan-lens.tsx - Plan, a lens of the project beside Work: what is being delivered (Deliverables, after Plane's
// Modules) and when (Parts, after Plane's Cycles, Linear's cycle progress, and GitHub Projects' iterations), with one
// quiet line of where both stand. Everyone on the project reads it; only neon1 changes it (the API says so too).
// It reads the project's own items, so an item opens from here through its address (#item-<id>) like anywhere else.


import { clockDay, isClosed, NONE, stagesFor, todayIn, type Item, type ItemKind, type Project } from "@1neon/domain";
import { useState } from "react";
import { useLocation } from "react-router";
import { ItemPanel } from "../components/item-panel.tsx";
import { gate } from "../components/reads.tsx";
import { Empty, useToast } from "../components/ui.tsx";
import { api, clashed } from "../lib/api.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import { useItemRoute, useOpenItem } from "../lib/item-route.ts";
import { useDeliverables, useDeliverableWrites, useParts, usePartWrites, type DeliverableRow, type PartRow } from "../lib/work.ts";
import { Deliverables } from "./deliverables.tsx";
import { Parts } from "./parts.tsx";
import { DeliverableDialog, PartDialog, PickDialog } from "./plan-forms.tsx";
import { nextPartDates, summaryLine } from "./plan-logic.ts";
import { statusWord } from "../lib/statuswords.ts";
import { useOrg, useSession } from "../lib/context.ts";
import "./plan.css";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


/** The one open item's panel; its open state is the address (#item-<id>) */
function OpenPanel({ item, path, label }: { item: Item; path: string; label: string }) {
  const [open, setOpen] = useItemRoute(item.id);
  return <ItemPanel item={item} label={label} path={path} open={open} onClose={() => setOpen(false)} />;
}


/** What a refused or clashing write says, in the dialog or a toast */
const said = (e: unknown) => (clashed(e) ? "Someone changed this first. Close it and open it again to see the latest." : problem(e));


// The project's Plan lens
export function PlanLens({ project: p, items, kindLabel }: { project: Project; items: Item[]; kindLabel: (k: ItemKind) => string }) {
  const { org, canWrite } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const { hash } = useLocation();
  const open = useOpenItem();
  const ds = useDeliverables(org.id, p.id);
  const ps = useParts(org.id, p.id);
  const dw = useDeliverableWrites(org.id, p.id);
  const pw = usePartWrites(org.id, p.id);
  // Which dialog is open, and for what (undefined `at` is a new one)
  const [dlg, setDlg] = useState<{ kind: "deliverable"; at?: DeliverableRow } | { kind: "part"; at?: PartRow } | { kind: "pick"; at: PartRow }>();
  // Due dates are read against the day work stopped when the project is paused or ended, as the rest of the project reads them
  const today = clockDay(p, todayIn(org.timeZone), org.timeZone);
  const path = `/t/${org.id}/projects/${p.id}`;
  // Only neon1 plans, and not on an archived project
  const editable = me.operator && canWrite && !p.archived;
  const wait = gate([ds, ps], { what: "the plan" });
  if (wait) return wait;
  const deliverables = ds.data!, parts = ps.data!;
  const statusOf = (i: Item) => statusWord(i.kind, i.status);
  const close = () => setDlg(undefined);
  const openItem = items.find((i) => hash === `#item-${i.id}`);

  const saveDeliverable = (at?: DeliverableRow) => async (v: { name: string; summary: string; dueDate: string }) => {
    try {
      if (at) await dw.update.mutateAsync({ id: at.id, version: at.version, name: v.name, summary: v.summary, dueDate: v.dueDate || null });
      else await dw.create.mutateAsync({ name: v.name, summary: v.summary, ...(v.dueDate ? { dueDate: v.dueDate } : {}) });
      refresh();
      return undefined;
    } catch (e) {
      return said(e);
    }
  };
  const savePart = (at?: PartRow) => async (v: { name: string; summary: string; startDate: string; endDate: string }) => {
    try {
      if (at) await pw.update.mutateAsync({ id: at.id, version: at.version, ...v });
      else await pw.create.mutateAsync(v);
      refresh();
      return undefined;
    } catch (e) {
      return said(e);
    }
  };
  const remove = async (what: string, run: () => Promise<unknown>) => {
    try {
      await run();
      refresh();
      toast(`Deleted ${what}`);
    } catch (e) {
      toast(said(e));
      refresh();
    }
  };
  // Each ticked item joins the part in turn; one that fails (someone changed it first) is named, and the rest still go in
  const addWork = (part: PartRow) => async (ids: string[]) => {
    const failed: string[] = [];
    let why = "";
    for (const id of ids) {
      const item = items.find((i) => i.id === id);
      if (!item) continue;
      try {
        await api(`${path}/items/${id}`, { method: "PATCH", body: { version: item.version, partId: part.id } });
      } catch (e) {
        failed.push(item.title);
        why = said(e);
      }
    }
    refresh();
    return failed.length ? `${failed.length === 1 ? `"${failed[0]}"` : `${failed.length} items`} couldn't be added. ${why}` : undefined;
  };

  // A closed project's parts are all over: nothing "starts" or is "now"
  const ended = isClosed(stagesFor(org, p), p.stageId);
  const line = summaryLine(deliverables, parts, today, ended);
  const nothing = deliverables.length === 0 && parts.length === 0;
  const fresh = nextPartDates(parts, today);
  return (
    <section className="plan" aria-label="Plan">
      {!editable && nothing && <Empty text="Nothing is planned yet. neon1 sets up the deliverables and parts." />}
      {line && <p className="plan-sum mono small muted">{line}</p>}
      <Deliverables rows={deliverables} items={items} today={today} work={`/o/${org.slug}/projects/${p.key}/work?layout=list&deliverable=${NONE}`} editable={editable} onOpen={open} statusOf={statusOf}
        onAdd={() => setDlg({ kind: "deliverable" })} onEdit={(d) => setDlg({ kind: "deliverable", at: d })}
        onRemove={(d) => void remove(d.name, () => dw.remove.mutateAsync({ id: d.id, version: d.version }))} />
      <Parts rows={parts} items={items} today={today} ended={ended} editable={editable}
        onAdd={() => setDlg({ kind: "part" })} onEdit={(s) => setDlg({ kind: "part", at: s })} onAddWork={(s) => setDlg({ kind: "pick", at: s })}
        onRemove={(s) => void remove(s.name, () => pw.remove.mutateAsync({ id: s.id, version: s.version }))} />
      {editable && <>
        <DeliverableDialog open={dlg?.kind === "deliverable"} onClose={close} initial={dlg?.kind === "deliverable" ? dlg.at : undefined} onSave={saveDeliverable(dlg?.kind === "deliverable" ? dlg.at : undefined)} />
        <PartDialog open={dlg?.kind === "part"} onClose={close} initial={dlg?.kind === "part" ? dlg.at : undefined} start={fresh.start} end={fresh.end} onSave={savePart(dlg?.kind === "part" ? dlg.at : undefined)} />
        <PickDialog open={dlg?.kind === "pick"} onClose={close} part={dlg?.kind === "pick" ? dlg.at : undefined} items={items} statusOf={statusOf} onAdd={dlg?.kind === "pick" ? addWork(dlg.at) : async () => undefined} />
      </>}
      {openItem && <OpenPanel item={openItem} path={path} label={kindLabel(openItem.kind)} />}
    </section>
  );
}
