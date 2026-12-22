// apps/web/src/components/PaletteActions.tsx - The palette's actions on what it was opened on (an open item, or the project): reads the
// context from the address, asks the same predicates the item panel asks, and runs the same writes (PATCH with the version
// read, the Move picker, Hours' time item, the Work page's new task). It wraps the palette so the Move picker outlives it:
// choosing Move closes the palette first and the picker opens after. Lists and steps are lib/paletteActions.ts.


import { currentDecision, datesProblem, hoursStanding, todayIn, type Item, type PriceTerms } from "@1neon/domain";
import { useQuery } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router";
import { api } from "../lib/api.ts";
import { problem as problemOf, qk, useProjects, useRefresh } from "../lib/hooks.ts";
import { buildActions, parentStep, stepRows, type PaletteAction, type Step, type StepRow } from "../lib/paletteActions.ts";
import { read } from "../lib/reads.ts";
import { openedBy } from "../lib/recent.ts";
import type { Me, OrgSummary, ProjectDetail } from "../lib/types.ts";
import { isWorkKind, logHours, PRIORITY_WORDS } from "../lib/work.ts";
import { useMoveItem } from "../work/MoveItem.tsx";
import { useReport } from "../work/report.ts";
import { statusWord } from "./ItemPanel.tsx";
import { useMaybeOrg, useOrg } from "./Shell.tsx";
import { dateLabel, useToast } from "./ui.tsx";


/** What the palette's body reads: the actions for this context, the open step, and the ways to take one */
export interface ActionsValue {
  heading: string;
  actions: PaletteAction[];
  step?: Step;
  // What a step's box starts with (hours' description starts as the item's title)
  prefill: string;
  rows: (q: string) => StepRow[];
  pick: (a: PaletteAction) => void;
  choose: (r: StepRow) => void;
  // Back one level; false when already at the list
  back: () => boolean;
}
const Ctx = createContext<ActionsValue | null>(null);

/** The actions where the palette was opened on a project or an item; null elsewhere */
export const useActions = () => useContext(Ctx);


/** Wraps the palette: actions need an organization (search also opens on pages outside one) */
export function ActionHost({ me, org, open, setOpen, children }: { me: Me; org?: OrgSummary; open: boolean; setOpen: (v: boolean) => void; children: ReactNode }) {
  const inOrg = useMaybeOrg();
  if (!org || !inOrg) return <Ctx.Provider value={null}>{children}</Ctx.Provider>;
  return <InOrg me={me} org={org} open={open} setOpen={setOpen}>{children}</InOrg>;
}


function InOrg({ me, org, open, setOpen, children }: { me: Me; org: OrgSummary; open: boolean; setOpen: (v: boolean) => void; children: ReactNode }) {
  const o = useOrg();
  const loc = useLocation();
  const nav = useNavigate();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const report = useReport(org.id);
  const projects = useProjects(org.id);
  const [step, setStep] = useState<Step>();
  const base = `/o/${org.slug}`;

  // The context is what the address names: a project's page, and an item's panel (#item-) on it
  const at = /\/projects\/([^/]+)(?:\/([^/]+))?/.exec(loc.pathname);
  const key = at && at[1] !== "new" ? at[1] : undefined;
  const lens = at?.[2];
  const opened = openedBy(loc.pathname, loc.hash);
  const project = key ? projects.data?.find((p) => p.key === key && !p.deletedAt) : undefined;
  const detail = useQuery({ queryKey: qk.project(org.id, project?.id ?? ""), queryFn: () => read<ProjectDetail>(`/t/${org.id}/projects/${project!.id}`, { project: "object", items: "array", docs: "array", edits: "array" }), enabled: open && Boolean(project), staleTime: 10_000 });
  const items = detail.data?.items;
  const item = opened?.k === "item" ? items?.find((i) => i.id === opened.id) : undefined;
  const path = project ? `/t/${org.id}/projects/${project.id}` : "";
  const today = todayIn(o.org.timeZone);

  // The Move picker is the item menu's own; once it moves the item, the panel's address goes
  const mover = useMoveItem(project?.id ?? "", () => nav(`${loc.pathname}${loc.search}`, { replace: true }));
  const move = item && items && o.canWrite ? mover.action(item, items) : undefined;
  const copy = item && items && o.canWrite ? mover.duplicate(item, items) : undefined;
  const terms = (items ? currentDecision(items).decision?.fields.terms ?? {} : {}) as PriceTerms;
  const hourly = Boolean(items && hoursStanding(terms, items));

  const actions = useMemo(() => buildActions({
    item, planned: Boolean(item && isWorkKind(item.kind)), project: Boolean(project), archived: Boolean(project?.archived), lens, meId: me.user.id,
    canWrite: o.canWrite, operator: me.operator, canMove: Boolean(move && !move.reason), canCopy: Boolean(copy), hourly,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [item, project, lens, me.user.id, me.operator, o.canWrite, Boolean(move && !move.reason), Boolean(copy), hourly]);

  // A closed palette starts at the list
  useEffect(() => { if (!open) setStep(undefined); }, [open]);

  // The version read last, so a change made while the palette was open is the one a clash is reported against
  const latest = useRef<Item | undefined>(undefined);
  latest.current = item;

  // Every choice closes the palette first, then does its work
  const done = (fn: () => void | Promise<void>) => { setOpen(false); setStep(undefined); void fn(); };
  const change = (body: Record<string, unknown>, said: string) => done(async () => {
    const it = latest.current;
    if (!it) return;
    try {
      await api(`${path}/items/${it.id}`, { method: "PATCH", body: { version: it.version, ...body } });
      toast(said);
    } catch (e) {
      report(e, `“${it.title}”`);
      return;
    }
    refresh();
  });
  const go = (to: string) => done(() => { nav(to); });

  const pick = (a: PaletteAction) => {
    switch (a.id) {
      case "assign": return change({ assigneeId: me.user.id }, "Assigned to you");
      case "status": case "priority": case "due": case "hours": case "newItem": return setStep({ id: a.id });
      case "move": return done(() => { move?.run(); });
      case "openWork": return go(`${base}/projects/${key}/work#item-${item?.id}`);
      case "goWork": return go(`${base}/projects/${key}/work`);
      case "goPlan": return go(`${base}/projects/${key}/plan`);
      case "goOverview": return go(`${base}/projects/${key}/overview`);
      case "duplicate": return done(() => { copy?.run(); });
      default: return undefined;
    }
  };

  const choose = (r: StepRow) => {
    if (!step) return;
    switch (step.id) {
      case "status": return change({ status: r.key }, `Status: ${statusWord(item?.kind ?? "task", r.key)}`);
      case "priority": return change({ priority: r.key }, `Priority: ${PRIORITY_WORDS[r.key] ?? r.key}`);
      case "due": {
        const clash = datesProblem(item?.startDate, r.key);
        if (clash) { toast(clash); return; }
        return change({ dueDate: r.key || null }, r.key ? `Due ${dateLabel(r.key)}` : "Due date cleared");
      }
      case "hours": return setStep({ id: "what", hours: Number(r.key) });
      case "what": {
        const hours = step.hours;
        return done(async () => {
          try {
            await logHours(path, { what: r.key, date: today, hours });
            toast(`Logged ${hours} h`);
          } catch (e) {
            toast(problemOf(e));
          }
          refresh();
        });
      }
      case "newItem": return done(async () => {
        try {
          await api(`${path}/items`, { method: "POST", body: { kind: "task", title: r.key } });
          toast(`Added: ${r.key}`);
        } catch (e) {
          toast(problemOf(e));
        }
        refresh();
      });
    }
  };

  const value: ActionsValue | null = project ? {
    heading: item?.title ?? project.name,
    actions,
    step,
    prefill: step?.id === "what" ? item?.title ?? "" : "",
    rows: (q) => (step ? stepRows(step, q, today, { item, statusWord, dateLabel }) : []),
    pick,
    choose,
    back: () => {
      if (!step) return false;
      setStep(parentStep(step));
      return true;
    },
  } : null;
  return <Ctx.Provider value={value}>{children}{mover.picker}</Ctx.Provider>;
}
