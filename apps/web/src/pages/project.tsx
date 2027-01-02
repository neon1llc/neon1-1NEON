// apps/web/src/pages/project.tsx - One project: the lens switch (lenses.tsx), Next step above every lens,
// the Overview, and NEON's tab per layer (Needs, Execute, Observe, Normalize).


import { DateInput } from "../components/ui.tsx";
import { changeEffectWords, changePriceEffect, changeCostWords, addsTo, phases, approversOf, clientMayReopen, isApprover, isVendor, keepApprovers, plusDays, PRICE_CHECK_DAYS, PRICE_HOLD_MAX_DAYS, priceTextProblem, hasPayMethod, heldOn, clientMayArchive, contractStates, QUICK_LIST, SERVICE_TYPES, growRefusal, templateById, approvalAmount, holdsLimit, atEnd, ChangeFields, clockDay, limitBreached, isFinished, initialsWaiting, fileState, benchStage, isBench, isQuickFix, QUICK_FIX_HOURS, QUICK_FIX_MAX_HOURS, quoteFields, priceLine, type QuoteInput, billedOn, depositLines, hoursLogged, hoursText, lineage, lineCents, dollars as wholeDollars, failedOn, invoiceState, InvoiceFields, money as dollars, duesOn, undisputedOn, paymentPlan, priceMeaning, priceOf, canApprove, changedSince, currentDecision, decisionsInForce, phaseItems, replacedBy, todayIn, isClosed, isOver, isOwnOrg, KIND_LAYER, metricProgress, MetricFields, OptionFields, priceCheckDue, ProjectRole, proposalRef, PurchaseFields, HandoffFields, optionHistory, revisions, type DocumentRecord, type Item, type ItemKind, type Layer, type Project, type Stage, stagesFor, stepOf, laneAt, flowOf, workflowsOf, asksFileOf, isRated, onlyWatched } from "@1neon/domain";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Archive, ArchiveRestore, ExternalLink, Pencil, Plus, Shuffle, Trash2 } from "lucide-react";
import { Suspense, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { lazyChunk } from "../lib/lazychunk.ts";
import { FileList, UploadButton } from "../components/files.tsx";
import { begunNeed, guideFor, Pick, RequestBuilder, Starters, type Need } from "../components/guide.tsx";
import { impliedLayout, keepLens, LensBar, lensFor, PageLens, type Lens } from "./lenses.tsx";
import { DatesHeld } from "../plan/dates-held.tsx";
import { PlanGlance } from "../plan/plan-glance.tsx";
import { PageBrief, usePageBrief } from "../components/page-brief.tsx";
import { ProjectWait } from "../components/project-wait.tsx";
import { useItemRoute } from "../lib/item-route.ts";
import { NeonPath, phaseAt } from "../components/neon-path.tsx";
import { usePastLane } from "../lib/past.ts";
import { ItemPanel, useDeleteItem, useMayDelete, waitsOn } from "../components/item-panel.tsx";
import { downloadDocx, FICTIONAL } from "../lib/docx.ts";
import { MarkupList } from "../components/markup.tsx";
import { gate, Stale } from "../components/reads.tsx";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { Readiness } from "../components/readiness.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { Arr, Avatar, ConflictDialog, Dialog, Empty, Health, Standing, LAYERS, layerName, layerProgress, Trend, ago, gist, dateLabel, daysLate, Due, stageSince, currentLane, measureLines, assessorName, layerFromSlug, layerSlug, useAsk, useToast } from "../components/ui.tsx";
import { tab } from "@neon1llc/ui/browser-store";
import { api, BASE_PATH, DEMO, HttpError, LIVE, NEW_TAB, clashed } from "../lib/api.ts";
import { AgreementNeeded, AgreeFields, agreeBody, agreeReady, emptyAgree, type AgreeValue, QuoteFields, quoteInput, type QuoteValue, Hours, Invoices, PriceBasis, SignBox, signReady, useAgreementSigned, type Priced, type SignValue } from "../components/billing.tsx";
import { firstYear, money, parseCost, type Recurring } from "../lib/cost.ts";
import { handoffSteps, handoverSummary, unownedSystems, withUnit } from "../lib/handover.ts";
import { isWork, riskRating } from "../lib/status-report.ts";
import { ApprovalHistory, careTag, CareHours, ChangeApproval, KickoffCard } from "../components/engagement.tsx";
import { ContractStates } from "../components/contract.tsx";
import { measureUsed, numberProblem, optionalNumber } from "../lib/measures.ts";
import { adminFix, adminWords } from "../lib/approver.ts";
import { assessmentAt } from "../lib/prospect.ts";
import { read } from "../lib/reads.ts";
import type { Asked } from "../components/readiness.tsx";
import { membersRead, problem, useMembers, useProject, useProjects, useRefresh, useSubmit } from "../lib/hooks.ts";
import { fetchDeliverables, fetchLabels, fetchParts, fetchViews, wk } from "../lib/work.ts";
import { whenRested } from "../lib/whole.ts";
import { finishedLabel, partitionProjectItems } from "../lib/project-rows.ts";
import { aimBetween, canSlide, lessMotion } from "../lib/motion.ts";
import type { EditMarker } from "../lib/types.ts";
import { Act } from "../components/act.tsx";
import { PayMethodCard } from "../components/pay-method.tsx";
import { chargingNow } from "@1neon/domain";
import "../styles/split/work.css";
import { KIND_LABEL } from "../lib/kinds.ts";
import { dueSoon, groupAnchor } from "../lib/project-spots.ts";
export { KIND_LABEL };
import { Listed } from "../components/markdown.tsx";
import { STATUS_WORDS, statusWord } from "../lib/statuswords.ts";
import { useOrg, useSession } from "../lib/context.ts";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// Plan loads when its view opens
const WorkView = lazyChunk(() => import("../work/work-view.tsx").then((m) => ({ default: m.WorkView })));
const UpdatesLens = lazyChunk(() => import("../components/updates.tsx").then((m) => ({ default: m.UpdatesLens })));
const PlanLens = lazyChunk(() => import("../plan/plan-lens.tsx").then((m) => ({ default: m.PlanLens })));


// Kinds shown under a layer tab. Decisions appear as banners, revisions in the proposal strip, and
// invoices, payments, and hours in their own sections under Execute, never as editable rows
// Sensitive data a project holds, in words (Trin leaves flagged projects out)
const FLAG_WORDS = { pii: "Personal data", phi: "Health data", payment: "Payment or bank data" } as const;

// The item kinds added in a layer
const KINDS_IN = (layer: Layer) => (Object.keys(KIND_LAYER) as ItemKind[]).filter((k) => KIND_LAYER[k] === layer && !["decision", "proposal", "invoice", "payment", "time", "milestone"].includes(k));
// Every work item is done or not done, with a checkbox, so each counted need can be finished. Options
// finish by approval, measures by reaching their target, and decisions and updates are records
const CHECKABLE = new Set<ItemKind>((Object.keys(KIND_LAYER) as ItemKind[]).filter((k) => !["option", "metric", "decision", "update", "purchase", "proposal", "constraint", "invoice", "payment", "time"].includes(k)));
// On a quick fix, the groups shown even while empty: the quote, requests, tasks, purchases, and the
// handover step. The rest appear once they hold something, so a two-hour job reads like one
const QUICK_GROUPS = new Set<ItemKind>(["option", "request", "task", "purchase", "handoff"]);


/** A project by key (FLOW-1): the key resolves to an ID through the project list */
export function ProjectPage() {
  const { org, summary } = useOrg();
  const { key, tab: tabParam } = useParams();
  const projects = useProjects(org.id);
  // The key resolves to an ID through the project list
  const pid = projects.data?.find((p) => p.key === key)?.id;
  const detail = useProject(org.id, pid);
  const base = `/o/${summary.slug}/projects/${key}`;
  const nav = useNavigate();
  // The view's own code and reads start beside the project's, not after it has arrived
  const qc = useQueryClient();
  const opening = tabParam ?? "overview";
  const unread = !detail.data;
  useEffect(() => {
    if (!pid || !unread) return;
    const at = `/t/${org.id}/projects/${pid}`;
    const load = (chunk: Promise<unknown>) => void chunk.catch(() => { /* asked for again when the view draws */ });
    const planned = () => {
      void qc.prefetchQuery({ queryKey: wk.deliverables(org.id, pid), queryFn: () => fetchDeliverables(org.id, pid) });
      void qc.prefetchQuery({ queryKey: wk.parts(org.id, pid), queryFn: () => fetchParts(org.id, pid) });
    };
    if (opening === "overview") {
      planned();
      void qc.prefetchQuery({ queryKey: ["project", org.id, pid, "dates"], queryFn: () => read(`${at}/dates`, { dates: "array" }) });
      void qc.prefetchQuery({ queryKey: ["pages", org.id, pid], queryFn: () => read(`${at}/pages`, "array") });
      void qc.prefetchQuery(membersRead(org.id));
    } else if (opening === "work") {
      load(import("../work/work-view.tsx"));
      planned();
      void qc.prefetchQuery({ queryKey: wk.labels(org.id, pid), queryFn: () => fetchLabels(org.id, pid) });
      void qc.prefetchQuery({ queryKey: wk.views(org.id), queryFn: () => fetchViews(org.id) });
      void qc.prefetchQuery(membersRead(org.id));
    } else if (opening === "plan") {
      load(import("../plan/plan-lens.tsx"));
      planned();
    } else if (opening === "updates") load(import("../components/updates.tsx"));
  }, [qc, org.id, pid, opening, unread]);
  // The other lenses, once this one is whole and before someone switches to them
  const shownOnce = !unread;
  useEffect(() => {
    if (!shownOnce) return;
    return whenRested(() => {
      void Promise.all([
        import("../components/page-editor.tsx"),
        import("../components/updates.tsx"),
        import("../work/work-view.tsx"),
        import("../plan/plan-lens.tsx"),
      ]).catch(() => { /* asked for again when the view opens */ });
    });
  }, [shownOnce]);
  // Breadcrumb plus the avatars of anyone editing in this project
  useTopBar(
    <Trail full={<><Link to={`/o/${summary.slug}/projects`}>Projects</Link> / {key}</>} up={{ label: "Projects", to: `/o/${summary.slug}/projects` }} extra={detail.data && <Presence edits={detail.data.edits} />} />,
    [key, summary.slug, detail.data?.edits.map((e) => e.userId + e.recordId).join()],
  );
  // The list first (it turns the key into an ID), then the project; a failure says so with Try again
  const out = { to: `/o/${summary.slug}/projects`, label: "All projects" };
  const waitList = gate([projects], { out });
  // While the Work view plays a past day back, the path stands where the project stood then
  const pastLane = usePastLane(pid ?? "");
  if (waitList) return waitList;
  // An unknown key gets a clear empty state, not a spinner
  if (!pid) return (
    <>
      <TabTitle text="Not found · 1NEON" />
      <h1 className="page-title">Not found</h1>
      <Empty text={`There's no project ${key} in ${atEnd(org.name)}`} action={<Link className="btn btn-ghost" to={out.to}>All projects</Link>} />
    </>
  );
  const wait = gate([detail], { out });
  if (wait || !detail.data) return wait;
  const { project: p, items } = detail.data;
  // The lens in the address, else the one this person (or the project) opens on. A layer's word in the
  // address (needs, execute, ...) is the NEON lens on that layer
  // The old Board and Timeline addresses open Work on that layout
  if (tabParam === "board" || tabParam === "timeline") return <Navigate replace to={`${base}/work?layout=${tabParam}`} />;
  const named = (["overview", "page", "updates", "work", "plan"] as const).find((l) => l === tabParam);
  const lens: Lens = named ?? (tabParam ? "steps" : lensFor(p));
  // NEON opens on the layer of the project's stage: Decide opens Needs, Build opens Execute
  const lanes = stagesFor(org, p);
  // The lane the path and Next step both start from (a stage the lanes lack falls back to the first shown)
  const here = currentLane(lanes, p.stageId, known(org));
  const stageLayer = here?.layer ?? "needs";
  const tab = lens === "steps" ? (tabParam ?? layerSlug(isBench(p) ? "execution" : stageLayer)) : lens;
  const kindLabel = (k: ItemKind) => KIND_LABEL[k][0];
  // Stage progress: earlier stages are done, the current one is lit
  const stageAt = here ? lanes.indexOf(here) : -1;
  // The open layer's position, so moving to a later layer pans left and an earlier one pans right
  const at = LAYERS.indexOf(layerFromSlug(tab) ?? "needs");
  // A tab slides to the next one when the browser can. When it can't (no support, less motion asked
  // for, a walkthrough setting up out of sight), it's a plain move: a transition the router can't
  // make would only have it draw the page late
  const toTab = (e: ReactMouseEvent, to: string, i: number) => {
    if (canSlide()) return aimBetween(at, i);
    // A click meant for a new tab or window is the browser's
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    void nav(to);
  };
  // Item counts for each layer tab
  // A measure counts as done once its latest reading reaches the target
  const prog = layerProgress(items.map((i) => (i.kind === "metric" && (metricProgress(MetricFields.parse(i.fields)) ?? 0) >= 1 ? { ...i, status: "done" } : i)), (k) => KIND_LAYER[k as ItemKind]);
  // A quick fix has nothing to measure unless someone adds it: its Observe tab shows only once it has
  // an item or a file, so the client sees four sections that each hold something
  const observeEmpty = !items.some((i) => KIND_LAYER[i.kind] === "observation") && !detail.data.docs.some((d) => d.layer === "observation");
  // A Workbench is one shared page (Execute's work, to-dos, and files); its other layers show only once they hold something
  const bench = isBench(p);
  const holds = (l: Layer) => items.some((i) => KIND_LAYER[i.kind] === l) || detail.data.docs.some((d) => d.layer === l);
  const closed = isClosed(lanes, p.stageId);
  // A quick list shows only the phases its two lanes sit in (To do, Done), plus any that hold something
  const listed = p.flow === QUICK_LIST;
  const tabs = LAYERS.filter((l) => (bench ? l === "execution" || holds(l) : listed ? lanes.some((s) => s.layer === l) || holds(l) : !(isQuickFix(p) && l === "observation" && observeEmpty)));
  return (
    <>
      {/* Shown data that a refresh couldn't update is marked, so nobody acts on it unknowingly */}
      <Stale reads={[projects, detail]} />
      {/* Key over the name with where it stands (health, or closed and when); the view switch sits at the row's end */}
      <div className="proj-meta mono small muted">{p.key}{bench && <> · Workbench</>}</div>
      <div className="proj-head">
        <h1 className="page-title">
          {/* A past day on the board has its own day and lane on the date line, so today's standing steps aside */}
          {p.name} {!pastLane && <Standing health={p.health} closed={closed} since={p.stageEnteredAt} ended={p.ended} />}
          {p.archived && <span className="tag warn">archived</span>}
        </h1>
        {/* How to look at it: the overview, the shared page, updates, a board, or a timeline */}
        <LensBar base={base} current={lens} pid={p.id} />
      </div>
      {/* The NEON path: where the project stands, and the way into each phase's work */}
      <NeonPath base={base} stages={bench ? [{ id: "open", name: "Open", layer: "execution" as const }] : lanes.filter((s) => !s.hidden || s.id === here?.id)} stageId={bench ? "open" : pastLane ?? here?.id ?? p.stageId} since={pastLane ? "" : stageSince(p.stageEnteredAt)} closed={pastLane ? isClosed(lanes, pastLane) : closed} ended={!!p.ended} progress={prog}
        slim={lens !== "steps"} phases={tabs} open={lens === "steps" ? layerFromSlug(tab) : undefined} names={bench ? { execution: "Workbench" } : undefined} onGo={(e, to, l) => { keepLens(p.id, "steps"); toTab(e, to, LAYERS.indexOf(l)); }} />
      {/* What's waiting on someone, on the Overview and in the NEON view; the working views start at their work */}
      {(lens === "overview" || lens === "steps") && (!p.archived || closed) && (!p.ended || closed) && <NextStep project={p} items={items} payer={detail.data?.payer} stage={lanes[stageAt]} base={base} />}
      {lens === "overview" && <Overview project={p} items={items} docs={detail.data.docs} base={base} />}
      {lens === "page" && <PageLens project={p} />}
      {lens === "updates" && <Suspense fallback={<ProjectWait kind="updates" />}><UpdatesLens project={p} base={base} /></Suspense>}
      {lens === "work" && <Suspense fallback={<ProjectWait kind="work" />}><WorkView project={p} items={items} kindLabel={kindLabel} implied={impliedLayout(p)} request={isClosed(stagesFor(org, p), p.stageId) ? undefined : <AddItem key={p.id} kind="request" template={p.template} path={`/t/${org.id}/projects/${p.id}`} taken={items.filter((i) => i.kind === "request").map((i) => i.title)} decided={Boolean(currentDecision(items).option)} addLabel="Request something" />} /></Suspense>}
      {lens === "plan" && <Suspense fallback={<ProjectWait kind="plan" />}><PlanLens project={p} items={items} kindLabel={kindLabel} /></Suspense>}
      {lens === "steps" && <>
      {/* The section under the tabs pans by tab order */}
      <div className="slide-stage">
      {layerFromSlug(tab) ? <LayerTab layer={layerFromSlug(tab)!} project={p} items={items} docs={detail.data.docs} edits={detail.data.edits} /> : <Empty text="That section doesn't exist." />}
      </div>
      </>}
    </>
  );
}


/**
 * The one thing to do next on this project, and who it's waiting on. It follows the work as it happens:
 * an approval, a file sent, or a checked-off item changes it at once (the page refreshes after each
 * action). When nothing is waiting on a person, it names the stage's goal and, for editors, offers the
 * move to the next stage. Stages are found by their IDs and order in Settings, so renaming, reordering,
 * or hiding stages keeps it right: Decide and Closed keep their roles under any name or place
 */
/** Where initials are given: the Changes or Purchases list under Execute, not the item's panel */
const approvalsAt = (base: string, i: Item) => `${base}/${layerSlug(KIND_LAYER[i.kind])}#${i.kind === "change" ? "changes" : "purchases"}`;

/** "Approve the change: <title> (time, cost)" or "Agree to the purchase: <title>" */
let approveSent = false;
const revising = new Set<string>();
/** Typed answers not yet saved: the box stays with its words even when someone else answers first */
const answers = new Map<string, string>();

function askWords(i: Item): ReactNode {
  if (i.kind !== "change") return <>Agree to the purchase: <b>{i.title}</b></>;
  const f = ChangeFields.parse(i.fields);
  const what = [f.time, changeCostWords(f)].filter(Boolean).join(", ");
  return <>Approve the change: <b>{i.title}</b>{what ? ` (${what})` : ""}</>;
}


// What a client reads for each default step; a custom step shows its name
const CLIENT_STEP: Record<string, string> = {
  intake: "neon1 is checking the fit and will set up a first call.",
  listen: "neon1 is learning how this works today.",
  propose: "neon1 is writing your options.",
  decide: "neon1 is preparing the decision.",
  build: "neon1 is doing the work.",
  verify: "neon1 is checking that it works.",
  handover: "neon1 is preparing the handover.",
  care: "neon1 is looking after it.",
};


/** Puts a title on the tab for as long as this is on screen */
function TabTitle({ text }: { text: string }) {
  useEffect(() => { document.title = text; }, [text]);
  return null;
}

/** Every stage of every workflow the organization has, to tell where a stage the project's lanes lack used to stand */
const known = (org: Parameters<typeof workflowsOf>[0]) => workflowsOf(org).flatMap((w) => w.stages);

/** What has slipped on neon1's side or anyone's: nothing to do, but never left unsaid */
function Behind({ project: p, items }: { project: Project; items: Item[] }) {
  const { org } = useOrg();
  const today = clockDay(p, todayIn(org.timeZone), org.timeZone);
  const n = items.filter((i) => isWork(i) && !i.archivedAt && daysLate(i.dueDate, isFinished(i.status), today) > 0).length;
  const target = daysLate(p.targetDate, false, today);
  return (
    <>
      {target > 0 && <> <span className="due-late">The target date passed {target}d ago.</span></>}
      {n > 0 && <> <span className="due-late">{n} {n === 1 ? "item is" : "items are"} past due.</span></>}
    </>
  );
}


// What the project needs next, and who it's waiting on
function NextStep({ project: p, items, payer, stage, base }: { project: Project; items: Item[]; payer?: string; stage?: Stage; base: string }) {
  const { org, access, canWrite: mayWrite, prospect } = useOrg();
  // An archived project takes no changes until it is unarchived
  const canWrite = mayWrite && !p.archived;
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const members = useMembers(org.id);
  const names = new Map(members.data?.map((m) => [m.userId, m.name || m.email]) ?? []);
  const actor = { userId: me.user.id, operator: me.operator, strongSession: false };
  // A free account's own request, so its outline isn't asked about twice
  const asked = useQuery({ queryKey: ["requests", org.id], queryFn: () => read<Asked>(`/t/${org.id}/requests`, { projects: "array" }), enabled: prospect && mayWrite });
  const lanes = stagesFor(org, p);
  // By id: `lanes` here is computed again, so it holds copies of the stage the page passed in
  const at = stage ? lanes.findIndex((s) => s.id === stage.id) : -1;
  const closed = isClosed(lanes, stage?.id ?? p.stageId);
  // Where a move goes: the next shown stage, or for a closed project the shown stage before it
  const ahead = lanes.slice(at + 1).find((s) => !s.hidden);
  const back = isBench(p) ? benchStage(lanes) : lanes.slice(0, at).filter((s) => !s.hidden).at(-1);
  const decideAt = lanes.findIndex((s) => stepOf(s) === "decide");
  const askClose = useAsk();
  const moveTo = async (to: Stage, word: string) => {
    const unowned = isClosed(lanes, to.id) && !closed ? unownedSystems(items) : [];
    if (unowned.length && !(await askClose({
      title: `Close ${p.key} with no owner for ${unowned.length === 1 ? "a system" : `${unowned.length} systems`}?`,
      body: `${unowned.slice(0, 4).join("; ")}${unowned.length > 4 ? "; and more" : ""} ${unowned.length === 1 ? "has" : "have"} no owner named. Name one under the system's "Held by", or close anyway.`,
      yes: "Close anyway",
    }))) return;
    try {
      await api(`/t/${org.id}/projects/${p.id}/move`, { method: "POST", body: { version: p.version, stageId: to.id } });
      toast(`${p.key} ${word} ${to.name}`);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  // Closed ends a project; Reopen puts it back a stage, from where it moves anywhere like any project
  // A closed project leads with the short version of its handover, the line a client forwards on
  if (closed) {
    const h = handoverSummary(items, names);
    const mayReopen = canWrite && (me.operator || clientMayReopen({ slug: org.slug, prospect }));
    const [doneSteps, allSteps] = h.handoff;
    // Closing alone hands nothing over: neon1 recorded a handover, or the client accepted one
    const handedOver = Boolean(p.handover) || handoffSteps(items).some((i) => i.fields.accepted);
    return (
      <div className="next-step handover" data-tour="next-step" role="status">
        <span className="eyebrow">{handedOver ? "Handed over" : "Closed"}</span>
        {p.handover?.note && <p className="handover-note">{p.handover.note}</p>}
        {!h.empty && (
          <dl className="handover-list">
            {(h.agreed || h.changes.length > 0) && <><dt>What changed</dt><dd>{h.agreed && <b>{h.agreed}</b>}{h.agreed && h.changes.length > 0 && ". "}{h.changes.join("; ")}{h.changes.length > 0 && "."}</dd></>}
            {h.results.length > 0 && <><dt>The result</dt><dd>{h.results.map((r, n) => <span key={r.title}>{n > 0 && "; "}{r.title}: {r.before && r.now ? <>{r.before} to <b>{r.now}</b></> : r.now ? <b>{r.now}</b> : <>{r.before} at the start, no reading since</>}{r.target && ` (target ${r.target}${r.reached ? ", reached" : ""})`}</span>)}{h.moreResults > 0 && `; and ${h.moreResults} more`}.</dd></>}
            {h.owners.length > 0 && <><dt>Who owns what</dt><dd>{h.ownersLine}</dd></>}
            {allSteps > 0 && <><dt>Handover checklist</dt><dd>{doneSteps} of {allSteps} done.</dd></>}
          </dl>
        )}
        <p>{h.empty ? "This project is closed. " : ""}{mayReopen ? `Reopen it to pick the work back up in ${back ? layerName(back.layer) : "an earlier phase"}.` : h.empty ? "Nothing more is planned." : `The full ${handedOver ? "handover" : "record"} is under Normalize.`}</p>
        {mayReopen && back && <button className="btn btn-ghost btn-sm" onClick={() => void moveTo(back, "reopened in")}>Reopen</button>}
        {!me.operator && !mayReopen && !prospect && !p.archived && <AddItem kind="incident" template={p.template} path={`/t/${org.id}/projects/${p.id}`} taken={items.filter((i) => i.kind === "incident").map((i) => i.title)} addLabel="Report a problem" />}
      </div>
    );
  }
  // Once an option is approved, the others stop asking for a decision. The one named is the current
  // agreement (the decision nothing later replaced), never simply the first approved option (AUTH-P06)
  const approved = currentDecision(items).option;
  const options = items.filter((i) => i.kind === "option");
  // A further phase, marked as adding to what's approved, waits for a choice of its own
  const proposed = options.filter((i) => i.status === "proposed" && (!approved || (Boolean(i.fields.adds) && !replacedBy(i, items).length)));
  const files = items.filter((i) => asksFileOf(i, me.user.id));
  const mine = items.filter((i) => i.assigneeId === me.user.id && !isFinished(i.status) && !onlyWatched(i, todayIn(org.timeZone)));
  const handover = handoffSteps(items);
  const unsigned = handover.filter((i) => !i.fields.accepted);
  const deciders = approversOf(p.people).map((x) => names.get(x.userId) ?? "the decision maker");
  const approver = deciders.length ? deciders.join(" or ") : adminWords({ name: org.name, own: isOwnOrg(org.slug), operator: me.operator, members: members.data });
  const fix = adminFix(org.name, me.operator);
  // Changes and purchases waiting on the decision maker's initials
  const asks = initialsWaiting(items);
  // The decision maker initials anything; someone with an approval limit, what fits inside it
  const signable = asks.filter((i) => canApprove(actor, access, p.people, isOwnOrg(org.slug), approvalAmount(i)).ok);
  // The first the reader can initial, for the next step to lead to
  const ask = signable[0];
  const mayInitial = signable.length > 0;
  // A quick fix says "quote" where a project says "proposal" and "option", and asks for one approval
  const quick = isQuickFix(p);
  // Moving on past Decide needs an approved option (or a reason, given on the board)
  // neon1 runs the stages of a client's project: Next step offers the move to neon1 (and to anyone in
  // neon1's own organization), and tells a client who has the work
  const drives = canWrite && (me.operator || isOwnOrg(org.slug));
  const gated = Boolean(ahead) && decideAt >= 0 && at <= decideAt && lanes.indexOf(ahead!) > decideAt && !approved;
  const nextName = ahead?.name;
  // Where the records say the work is, when the board is behind them: an approved option (and invoices
  // or hours) means the work is past Decide; an issued proposal means the client is deciding
  const shown = (from: number) => lanes.slice(from).find((s) => !s.hidden);
  const issuedBills = items.filter((i) => i.kind === "invoice" && i.status !== "draft" && i.status !== "void").length;
  const logged = items.some((i) => i.kind === "time");
  const proposeAt = lanes.findIndex((s) => stepOf(s) === "propose");
  const catchUp: { to: Stage; why: string } | undefined = (() => {
    if (closed || at < 0) return undefined;
    if (approved && !proposed.length && decideAt >= 0 && at <= decideAt) {
      const to = shown(decideAt + 1);
      return to ? { to, why: `${approved.title} is approved${issuedBills ? `, ${issuedBills} ${issuedBills === 1 ? "invoice is" : "invoices are"} issued` : ""}${logged ? ", hours are logged" : ""}` } : undefined;
    }
    if (!approved && revisions(items).length && decideAt >= 0 && at < decideAt) {
      const to = shown(decideAt);
      return to ? { to, why: quick ? "The quote is issued and the client can approve it" : "The proposal is issued and the client can approve an option" } : undefined;
    }
    if (!approved && options.some((o) => o.status === "proposed") && proposeAt >= 0 && at < proposeAt) {
      const to = shown(proposeAt);
      return to ? { to, why: "Options are shared with the client" } : undefined;
    }
    return undefined;
  })();
  // The most pressing step first: a decision, then files, then the caller's own work, then the stage
  let text: ReactNode;
  let action: { to: string; label: string } | undefined;
  let move: Stage | undefined;
  // The issued revision: options are approved from it, unchanged and within its price check
  const cur = revisions(items).at(-1);
  const fresh = cur && !priceCheckDue(cur.p, todayIn(org.timeZone));
  const ready = proposed.filter((o) => cur?.p.snapshot.options.some((x) => x.id === o.id && x.version === o.version) && !(o.fields.adds && changedSince(cur!.p, items).edited.some((x) => x.id === o.id)));
  // A further phase needs only its own options in the issued revision; the agreed one no longer changes
  const unissued = proposed.length > 0 && (!cur || (approved ? !ready.length : changedSince(cur.p, items).any));
  // Money first once anything is billed: the client's open invoices, neon1's drafts to check and issue
  const today = todayIn(org.timeZone);
  const reviewBy = p.handover && !handover.length && !p.ended ? contractStates(p, items, today, org.timeZone).reviewDue : undefined;
  // (an invoice a bank payment already covers, one being charged now, or a disputed amount, asks for nothing until it's settled)
  const owed = items.filter((i) => i.kind === "invoice" && undisputedOn(i, items) > 0 && !chargingNow(i, new Date().toISOString()));
  const drafts = items.filter((i) => i.kind === "invoice" && i.status === "draft");
  const overdue = owed.filter((i) => invoiceState(i, items, today) === "overdue");
  // One person is asked to pay (askedToPay); anyone else reads that it's due and who has it
  const withOther = payer && payer !== me.user.id ? names.get(payer) ?? "your billing contact" : undefined;
  if (!me.operator && owed.length && !(withOther && (mayInitial || proposed.length || mine.length || files.length))) {
    const refused = owed.find((i) => failedOn(i, items));
    const first = refused ?? overdue[0] ?? owed[0]!;
    const f = InvoiceFields.parse(first.fields), [now, ...later] = duesOn(first, items);
    text = <>{refused ? <>The {failedOn(refused, items)?.method === "card" ? "charge" : "bank payment"} on invoice {f.number} <b>didn't go through</b>, so it's still owed: </> : overdue.length ? <>Invoice {f.number} is <b>overdue</b>: </> : <>Invoice {f.number} is ready: </>}{dollars(undisputedOn(first, items))}, due {dateLabel(now?.due)}{later.map((x) => `, ${dollars(x.cents)} of it ${dateLabel(x.due)}`)}.{owed.length > 1 ? ` ${owed.length - 1} more ${owed.length === 2 ? "is" : "are"} open.` : ""}{mayInitial && ask ? <> <Link to={approvalsAt(base, ask)}>{asks.length} {asks.length === 1 ? "approval waits" : "approvals wait"} on your initials</Link> too.</> : ""}{withOther ? ` ${withOther} is asked to pay it.` : ""}</>;
    action = { to: `${base}/execute#billing`, label: withOther ? "See the invoice" : "See and pay" };
  } else if (me.operator && drafts.length) {
    text = <>{drafts.length === 1 ? `A ${String(drafts[0]!.fields.type)} invoice is` : `${drafts.length} invoices are`} drafted. Check {drafts.length === 1 ? "it" : "them"}, then issue.</>;
    action = { to: `${base}/execute#billing`, label: "Check invoices" };
  } else if (isBench(p)) {
    // A Workbench has one page and one move: done, when the people on it say so
    const open = items.filter((i) => KIND_LAYER[i.kind] === "execution" && CHECKABLE.has(i.kind) && !isFinished(i.status)).length;
    const done = laneAt(lanes, "closed");
    text = mine.length ? <>You have {mine.length} open {mine.length === 1 ? "item" : "items"} on the Workbench.</> : open ? <>{open} open {open === 1 ? "to-do" : "to-dos"} on the Workbench. Mark it done when the work is finished.</> : <>Mark it done when the work is finished.</>;
    if (mine.length) action = { to: `${base}/execute#item-${mine[0]!.id}`, label: "Open" };
    if (canWrite && done && !mine.length) move = done;
  } else if (drives && catchUp) {
    // The work ran ahead of the board: say what's done, and move it to where the work is in one step
    text = <>{catchUp.why}, so this project's work is in <b>{catchUp.to.name}</b>. The board still shows <b>{stage?.name ?? "an earlier lane"}</b>.</>;
    move = catchUp.to;
  } else if (quick && me.operator && canWrite && !approved && (unissued || !proposed.length)) {
    // A quick fix is quoted and issued in one step, from the quote form under Needs
    text = cur ? <>The quote changed since {proposalRef(cur.p.number, cur.p.rev)}. Issue it again so the client approves the new price.</> : <>Write the price and issue the quote. The client approves with one signature.</>;
    action = { to: `${base}/needs#quote`, label: "Quote and issue" };
  } else if (unissued && me.operator && canWrite) {
    text = <>Issue the proposal{cur ? `'s next revision, r${cur.p.rev + 1},` : ""} so the client can approve an option.</>;
    action = { to: `${base}/needs#options`, label: cur ? `Issue r${cur.p.rev + 1}` : "Issue the proposal" };
  } else if (quick && proposed.length && canApprove(actor, access, p.people, isOwnOrg(org.slug)).ok) {
    // The client approves one quote: its price, and that nothing is paid until the fix is accepted
    const q = OptionFields.parse(ready[0]?.fields ?? proposed[0]!.fields);
    if (ready.length && fresh) text = <>Approve the quote: <b>{proposed[0]!.title}</b>{q.cost ? `, ${q.cost}` : ""}. Nothing is paid up front. When you accept the fix, its price is held on your card, and the final invoice is charged after neon1 reviews it.</>;
    else if (cur && !fresh) text = <>The price in Quote {proposalRef(cur.p.number, cur.p.rev)} is due a check. Ask neon1 to refresh it, then approve.</>;
    else text = <>neon1 is finishing the quote. You can read it now and approve it once it's issued.</>;
    action = { to: `${base}/needs#options`, label: ready.length && fresh ? "Approve the quote" : "See the quote" };
  } else if (quick && proposed.length) {
    text = approver ? <>Waiting on {approver} to approve the quote.</> : <>Nobody can approve the quote yet. {fix}</>;
    action = { to: `${base}/needs#options`, label: "See the quote" };
  } else if (proposed.length && canApprove(actor, access, p.people, isOwnOrg(org.slug)).ok) {
    if (ready.length && fresh) text = <>Choose an option: {ready.length} {ready.length === 1 ? "is" : "are"} ready for your approval in Proposal {proposalRef(cur!.p.number, cur!.p.rev)}.</>;
    else if (cur && !fresh) text = <>The prices in Proposal {proposalRef(cur.p.number, cur.p.rev)} are due a price check. Ask neon1 to refresh them, then choose.</>;
    else text = <>neon1 is preparing the proposal. You can read the options now and approve one once it's issued.</>;
    action = { to: `${base}/needs#options`, label: "Compare options" };
  } else if (proposed.length) {
    text = approver ? <>Waiting on {approver} to choose an option.</> : <>Nobody can choose an option yet. {fix}</>;
    action = { to: `${base}/needs#options`, label: "See options" };
  } else if (files.length && !me.operator) {
    text = <>Send {files.length} {files.length === 1 ? "file" : "files"} so the work can go on.</>;
    action = { to: `${base}/needs#files`, label: "Upload" };
  } else if (handover.length && unsigned.length && handover.every((i) => i.status === "done") && !me.operator && canApprove(actor, access, p.people, isOwnOrg(org.slug)).ok) {
    // Every handover step is done: the decision maker's one signature accepts them
    text = quick ? <>neon1 says it's fixed. Check that it works, then accept it with one signature.</> : <>Every handover step is done. Check them, then accept the handover with one signature.</>;
    action = { to: `${base}/normalize`, label: quick ? "Check and accept" : "Review and accept" };
  } else if (mayInitial) {
    // A change to the agreed time or cost, or a purchase neon1 makes, waits on this person's initials
    text = <>{askWords(signable[0]!)}.{signable.length > 1 ? ` ${signable.length - 1} more ${signable.length === 2 ? "waits" : "wait"} on your initials.` : ""}</>;
    action = { to: approvalsAt(base, signable[0]!), label: "Review and approve" };
  } else if (mine.length) {
    // Name the one to do first (blocked, then the earliest due date) and count the rest
    const first = [...mine].sort((a, b) => Number(b.status === "blocked") - Number(a.status === "blocked") || (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))[0]!;
    const late = daysLate(first.dueDate, false, clockDay(p, todayIn(org.timeZone), org.timeZone));
    text = <>Yours to do: <b>{first.title}</b>{first.status === "blocked" ? ", blocked" : ""}{first.dueDate ? <>, due {dateLabel(first.dueDate)}{late > 0 && <span className="due-late"> ({late}d late)</span>}</> : ""}.{mine.length > 1 ? ` ${mine.length - 1} more ${mine.length === 2 ? "is" : "are"} yours here.` : ""}</>;
    action = { to: `${base}/${layerSlug(KIND_LAYER[first.kind])}#item-${first.id}`, label: "Open it" };
  } else if (asks.length) {
    text = approver ? <>Waiting on {approver} to approve: <b>{asks[0]!.title}</b>.</> : <>Nobody can approve <b>{asks[0]!.title}</b> yet. {fix}</>;
    action = { to: approvalsAt(base, asks[0]!), label: "See it" };
  } else if (approved && decideAt >= 0 && at <= decideAt && ahead) {
    // The decision is made, so Decide is done: the step is moving on
    text = <><b>{approved.title}</b> is approved. {drives ? <>Next, move the project to <b>{nextName}</b>.</> : <>Next, neon1 moves the project to <b>{nextName}</b>.</>}</>;
    if (drives) move = ahead;
  } else if (quick && approved && unsigned.length && handover.length) {
    // A quick fix's work: hours under Execute, then its one step, which the client accepts to close it
    const waiting = handover.every((i) => i.status === "done");
    text = waiting ? <>{approver ? <>Waiting on {approver} to check the fix and accept it.</> : <>Nobody can accept the fix yet. {fix}</>} {hasPayMethod(org) ? <>Accepting holds the price on {heldOn(org)}; the final invoice is charged after neon1 reviews it.</> : "Accepting drafts the final invoice."}</>
      : me.operator ? <>Log your hours under Execute. When it works, tick <b>{handover.find((i) => i.status !== "done")!.title}</b> under Normalize, and the client accepts it with one signature.</>
      : <>neon1 is on the fix. You'll be asked to check it and accept it once it's done.</>;
    if (me.operator && !waiting) action = { to: `${base}/normalize`, label: "Open the step" };
  } else if (me.operator && canWrite && !options.length && at >= 0 && decideAt >= 0 && at <= decideAt && at >= decideAt - 1) {
    text = <>Add options for the client to compare and approve.</>;
    action = { to: `${base}/needs#options`, label: "Add options" };
  } else if (me.operator && canWrite && !approved && options.length && !proposed.length && at <= decideAt) {
    text = <>Share an option with the client so they can approve it.</>;
    action = { to: `${base}/needs#options`, label: "Open options" };
  } else if (!me.operator && reviewBy && today <= reviewBy) {
    // Handed over with no steps to sign for: the review it asks for is the client's next step, until its date
    text = <>neon1 handed the work over on {dateLabel(p.handover!.at)}. Check it by <b>{dateLabel(reviewBy)}</b>, and write in Updates if anything doesn't match.</>;
    action = { to: `${base}/execute#contract`, label: "See what was handed over" };
  } else if (stage?.exit && !drives && !me.operator) {
    // A client reads what neon1 is doing, in their words; a free account's outline waits on their own request
    const ask = prospect ? assessmentAt({ key: p.key, first: stage.id === (lanes.find((s) => !s.hidden) ?? lanes[0])?.id, options: options.some((o) => o.status !== "draft"), projects: asked.data?.projects, saved: asked.data?.assessment?.projects }) : undefined;
    text = ask === "outline" && mayWrite && !asked.isLoading ? <>This is your outline. Add what you can, then request a first read.</>
      : <>{ask === "sent" ? "neon1 has your first read request, and the reply comes by email. " : ask === "requested" ? "You've requested a first read. " : ""}Nothing needs you right now.{!prospect && !p.paused && <> {CLIENT_STEP[stage.id] ?? <>neon1 is on <b>{stage.name}</b>.</>}</>}<Behind project={p} items={items} /></>;
    if (ask === "outline" && mayWrite && !asked.isLoading) action = { to: `/o/${org.slug}/workspace?ask=${p.key}#first-read`, label: "Request a first read" };
  } else if (stage?.exit) {
    text = <>To finish <b>{stage.name}</b>: {stage.exit.charAt(0).toLowerCase() + stage.exit.slice(1).replace(/\.$/, "")}.{drives && ahead && !gated ? <> Once that's done, move it to <b>{nextName}</b>.</> : ""}</>;
    if (drives && !gated) move = ahead;
  } else if (ahead && drives && !gated) {
    text = <>When <b>{stage?.name ?? "this lane"}</b> is done, move the project to <b>{nextName}</b>.</>;
    move = ahead;
  } else {
    text = <>Nothing needs doing right now.</>;
  }
  return (
    <div className="next-step" data-tour="next-step" role="status">
      <span className="eyebrow">Next step</span>
      {/* A pause shows first: whatever else is next, the work itself has stopped */}
      <p>{p.paused && !p.ended && <><b>Work is paused</b> since {dateLabel(p.paused.at)}. {me.operator ? <><Link to={`${base}/execute#contract`}>Resume it</Link> when its reason is settled. </> : "neon1 tells you when it resumes. "}</>}{text}</p>
      {action && <Link className="btn btn-primary btn-sm" to={action.to}>{action.label} <Arr dir="right" /></Link>}
      {move && <button className={`btn ${action ? "btn-ghost" : "btn-primary"} btn-sm`} onClick={() => void moveTo(move, "moved to")}>{isBench(p) ? "Mark done" : <>Move to {move.name}</>} <Arr dir="right" /></button>}
    </div>
  );
}




/** Everyone else editing something in this project, once each */
function Presence({ edits }: { edits: EditMarker[] }) {
  // The caller's own markers aren't shown back to them
  const me = useSession();
  const others = [...new Map(edits.filter((e) => e.userId !== me.user.id).map((e) => [e.userId, e])).values()];
  if (!others.length) return null;
  return (
    <span className="avs" style={{ marginLeft: "var(--sp-3)", display: "inline-flex", verticalAlign: "middle" }}>
      {others.map((e) => <Avatar key={e.userId} id={e.userId} name={e.name} editing size={22} />)}
    </span>
  );
}


// --- Overview ---------------------------------------------------------------------


/** Overview: decision, summary and outcome, measures, status, and people */
// What's due next and what was last said, so the overview answers "what's happening" without opening a phase
function InMotion({ project: p, items, base }: { project: Project; items: Item[]; base: string }) {
  const { org } = useOrg();
  const today = clockDay(p, todayIn(org.timeZone), org.timeZone);
  const due = dueSoon(p, items, isOver(p, stagesFor(org, p)));
  const said = items.filter((i) => i.kind === "update").slice(-3).reverse();
  if (due.length === 0 && said.length === 0) return null;
  return (
    <div className="in-motion">
      {due.length > 0 && (
        <section className="card" id="card-due" aria-labelledby="im-due">
          <h2 className="card-h" id="im-due">Due dates</h2>
          <ul className="im-list im-due">
            {due.map((i) => (
                <li key={i.id}>
                  <Link className="im-title" to={`${base}/${layerSlug(KIND_LAYER[i.kind])}#item-${i.id}`}>{i.title}</Link>
                  {/* The title takes its row on a phone; the tag, the date, and the reason follow on one line */}
                  <span className="im-meta">
                    {i.status === "blocked" && <span className="tag warn">{statusWord(i.kind, i.status)}</span>}
                    <Due date={i.dueDate} late={daysLate(i.dueDate, false, today)} />
                    {waitsOn(i) && <span className="small muted im-why">Waiting on {waitsOn(i)}</span>}
                  </span>
                </li>
            ))}
          </ul>
          <Link className="small tap-link" to={`${base}/work`}>All work</Link>
        </section>
      )}
      {said.length > 0 && (
        <section className="card" id="card-updates" aria-labelledby="im-said">
          <h2 className="card-h" id="im-said">Latest updates</h2>
          <ul className="im-list im-said">
            {said.map((u) => <li key={u.id}><span>{u.title}{u.body && <span className="small muted snip">{gist(u.body, 400)}</span>}</span><span className="small muted">{ago(u.updatedAt)}</span></li>)}
          </ul>
          <Link className="small tap-link" to={`${base}/updates`}>Updates</Link>
        </section>
      )}
    </div>
  );
}

// The project's Overview
function Overview({ project: p, items, docs, base }: { project: Project; items: Item[]; docs: DocumentRecord[]; base: string }) {
  const { org, canWrite: mayWrite, access, prospect, mayName } = useOrg();
  // An archived project reads only; unarchiving it, at the column's foot, is the one change left
  const canWrite = mayWrite && !p.archived;
  const me = useSession();
  // Taking a sensitive data mark off is an admin's call, or neon1's
  const mayClear = me.operator || access === "admin";
  const members = useMembers(org.id);
  const toast = useToast();
  const refresh = useRefresh(org.id);
  // Inline edit of the basics, with the same questions the new-project form asked. `editBase` is the
  // version the edit started from, so a save after someone else's change conflicts instead of
  // silently writing over it
  const basics = () => ({ name: p.name, summary: p.summary, outcome: p.outcome, targetDate: p.targetDate ?? "", flags: p.flags ?? [] });
  const [editing, setEditing] = useState(false);
  const [editBase, setEditBase] = useState(p.version);
  const [draft, setDraft] = useState(basics);
  // A save that hit a newer version: that version, and the change being saved, until the person chooses
  const [conflict, setConflict] = useState<{ current: Project; patch: Record<string, unknown> }>();
  const [peopleOpen, setPeopleOpen] = useState(false);
  // The current decision (the same one Next step names), measures, and status update feed the overview
  const decision = currentDecision(items).decision;
  const brief = usePageBrief(p);
  // Past Needs, the work is running on its lanes
  const running = (currentLane(stagesFor(org, p), p.stageId, known(org))?.layer ?? "needs") !== "needs";
  // A closed project shows the measures that were used; template measures nobody set a number or reading on are left out
  const metrics = items.filter((i) => i.kind === "metric" && (!isClosed(stagesFor(org, p), p.stageId) || (() => { const m = MetricFields.safeParse(i.fields); return m.success && measureUsed(m.data); })()));
  // A closed project can have measures and show none: nobody recorded anything on them
  const unread = !metrics.length && items.some((i) => i.kind === "metric" && i.status !== "cancelled");
  const projectDocs = docs.filter((d) => !d.layer && fileState(d) !== "receiving");
  // A closed project's header says so; its health stops being a live assessment
  // Closed with the work done, or ended before it: either way nothing more is asked of the project
  const ended = !!p.ended || isClosed(stagesFor(org, p), p.stageId);
  const observes = stagesFor(org, p).some((x) => !x.hidden && x.layer === "observation") && !(isQuickFix(p) && !items.some((i) => KIND_LAYER[i.kind] === "observation") && !docs.some((d) => d.layer === "observation"));
  const noMeasures = (word: string) => (ended ? (unread ? "No readings were recorded." : "None were set.") : observes ? <>{word}. Add them under <Link to={`${base}/${layerSlug("observation")}`}>Observe</Link>.</> : `${word}.`);
  const names = new Map(members.data?.map((m) => [m.userId, m.name || m.email]) ?? []);
  const admin = adminWords({ name: org.name, own: isOwnOrg(org.slug), operator: me.operator, members: members.data });
  // With no project roles set, the members who last changed its work, most recent first
  const took = [...new Set([...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((i) => i.updatedBy))].filter((id) => names.has(id)).slice(0, 8);

  // Save project fields against `version`; a 409 opens the conflict dialog with the newer version
  const save = async (version: number, patch: Record<string, unknown>) => {
    try {
      await api(`/t/${org.id}/projects/${p.id}`, { method: "PATCH", body: { version, ...patch } });
      if ("summary" in patch || "outcome" in patch || "name" in patch) setEditing(false);
      setConflict(undefined);
      toast("Saved");
      refresh();
      return true;
    } catch (e) {
      const newer = e instanceof HttpError && e.status === 409 && Boolean(e.body.current);
      if (newer) setConflict({ current: (e as HttpError).body.current as Project, patch });
      else toast(problem(e));
      refresh();
      // True once the choice is saved or handed to the "which to keep" dialog
      return newer;
    }
  };
  // Archive after a yes; restore at once
  const ask = useAsk();
  const archive = async () => {
    if (!p.archived && !(await ask({
      title: `Archive ${p.key}?`,
      body: `${p.name} leaves the project list, the Board, Coming up, and search, and can't be changed or take new files while it's archived. Nothing is deleted: its items, files, invoices, and history stay readable here, and you can restore it from this page at any time.`,
      yes: "Archive it",
    }))) return;
    await save(p.version, { archived: !p.archived });
  };
  // A project left on the retired Workbench moves to NEON's phases; it keeps every item, file, and record
  const switchWay = async () => {
    if (!(await ask({ title: `Run ${p.key} on NEON's phases?`, body: "It follows Needs, Execute, Observe, and Normalize from where it is now. Nothing is removed.", yes: "Run on NEON" }))) return;
    await save(p.version, { workflow: "neon" });
  };
  // The summary edit started from an older version than the one now on screen
  const newerWhileEditing = editing && p.version > editBase && JSON.stringify(draft) !== JSON.stringify(basics());
  // The rows the conflict dialog compares: only the fields this save was changing
  const people = (list: Project["people"]) => list.map((x) => `${names.get(x.userId) ?? "Former member"} (${x.role.replace("_", " ")})`).join(", ");
  const conflictFields = conflict ? [
    ...("name" in conflict.patch ? [{ label: "Name", mine: String(conflict.patch.name), theirs: conflict.current.name }] : []),
    ...("summary" in conflict.patch ? [{ label: "Summary", mine: String(conflict.patch.summary), theirs: conflict.current.summary }] : []),
    ...("outcome" in conflict.patch ? [{ label: "Done when", mine: String(conflict.patch.outcome), theirs: conflict.current.outcome }] : []),
    ...("people" in conflict.patch ? [{ label: "People", mine: people(conflict.patch.people as Project["people"]), theirs: people(conflict.current.people) }] : []),
    ...("health" in conflict.patch ? [{ label: "Health", mine: String(conflict.patch.health).replace("_", " "), theirs: conflict.current.health.replace("_", " ") }] : []),
    ...("archived" in conflict.patch ? [{ label: "Archived", mine: conflict.patch.archived ? "yes" : "no", theirs: conflict.current.archived ? "yes" : "no" }] : []),
    // Calendar dates, shown as dates without a time-zone shift; blank on either side says so (EP-02)
    ...("targetDate" in conflict.patch ? [{ label: "Target date", mine: conflict.patch.targetDate ? dateLabel(String(conflict.patch.targetDate)) : "Not set", theirs: conflict.current.targetDate ? dateLabel(conflict.current.targetDate) : "Not set" }] : []),
  ] : [];
  // A field this list can't describe still gets a row, so Keep mine never sends a change nobody saw
  const described = new Set(["name", "summary", "outcome", "people", "health", "archived", "targetDate"]);
  for (const k of conflict ? Object.keys(conflict.patch).filter((k) => !described.has(k)) : []) conflictFields.push({ label: k, mine: String(conflict!.patch[k] ?? "Not set"), theirs: "see the latest version" });

  return (
    <div className="two">
      {/* Main column: the decision banner, readiness, and the summary and outcome */}
      <section>
        {!editing && <PlanGlance project={p} base={base} />}
        {!editing && <InMotion project={p} items={items} base={base} />}
        {!editing && <DatesHeld project={p} items={items} today={clockDay(p, todayIn(org.timeZone), org.timeZone)} base={base} />}
        {/* Editors can change the summary and outcome in place */}
        {/* Editors change the basics in place, under the same questions the new-project form asked */}
        {editing ? (
          <form className="form" onSubmit={(e) => { e.preventDefault(); if (draft.name.trim()) void save(editBase, { name: draft.name.trim(), summary: draft.summary, outcome: draft.outcome, targetDate: draft.targetDate || null, ...(draft.flags.join() !== (p.flags ?? []).join() ? { flags: draft.flags } : {}) }); }}>
            {newerWhileEditing && <p className="notice newer" role="status">{names.get(p.updatedBy) ?? "Someone"} saved a newer version while you were editing. Your text is kept; Save asks which version to keep.</p>}
            <div><label htmlFor="pn">Name<sup className="req" aria-hidden="true">*</sup></label><input id="pn" autoComplete="off" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={120} required /></div>
            <div><label htmlFor="ps">In one or two sentences, what is this?</label><textarea id="ps" value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} maxLength={500} rows={2} /></div>
            <div><label htmlFor="po">What will be true when it's done?</label><textarea id="po" value={draft.outcome} onChange={(e) => setDraft({ ...draft, outcome: e.target.value })} maxLength={500} rows={2} /></div>
            <div><label htmlFor="pd">Target date</label><input id="pd" type="date" value={draft.targetDate} onChange={(e) => setDraft({ ...draft, targetDate: e.target.value })} /></div>
            <fieldset className="check-row">
              <legend className="small" style={{ marginBottom: "var(--sp-1)" }}>Holds sensitive data</legend>
              {(Object.keys(FLAG_WORDS) as (keyof typeof FLAG_WORDS)[]).map((f) => (
                <label key={f} className="check"><input type="checkbox" checked={draft.flags.includes(f)} disabled={!mayClear && (p.flags ?? []).includes(f)} onChange={(e) => setDraft({ ...draft, flags: e.target.checked ? [...draft.flags, f] : draft.flags.filter((x) => x !== f) })} /> {FLAG_WORDS[f]}</label>
              ))}
              {!mayClear && (p.flags ?? []).length > 0 && <p className="small muted">An admin or neon1 can clear a mark.</p>}
            </fieldset>
            <p className="small muted" style={{ margin: 0 }}>The real example is under <Link to={`/o/${org.slug}/projects/${p.key}/${layerSlug("needs")}`}>Needs</Link>, and measures under <Link to={`/o/${org.slug}/projects/${p.key}/${layerSlug("observation")}`}>Observe</Link>, where they can be changed too. The key, {p.key}, stays the same.</p>
            <div className="actions">
              <button className="btn btn-primary" type="submit" disabled={!draft.name.trim()}>Save</button>
              <button className="btn btn-ghost" type="button" onClick={() => { setEditing(false); setDraft(basics()); }}>Cancel</button>
            </div>
          </form>
        ) : (
          <>
            {/* With a page brief below, an unwritten summary or Done when says nothing */}
            {(p.summary || p.outcome || !brief || canWrite) && (
              <section className="card stack-tight" id="card-summary" aria-labelledby="summary-h">
                <div className="card-head"><h2 className="card-h" id="summary-h">Summary</h2>{canWrite && <Act icon={Pencil} label="Edit project details" run={() => { setDraft(basics()); setEditBase(p.version); setEditing(true); }} />}</div>
                {(p.summary || !brief) && <p>{p.summary || <span className="muted">No summary yet.</span>}</p>}
                {p.outcome ? <p><b>Done when:</b> {p.outcome}</p> : !brief && canWrite && !ended && <div className="actions"><button type="button" className="btn btn-ghost btn-sm" onClick={() => { setDraft(basics()); setEditBase(p.version); setEditing(true); }}>Add what “done” looks like</button></div>}
              </section>
            )}
          </>
        )}
        {!editing && <PageBrief project={p} base={base} />}
        {/* Until a decision: how ready it is for Execute, with the outline's parts and where each goes next. A client's
            quick fix has one quote, so none of those steps; a free account still asks for its first read */}
        {!editing && !isBench(p) && !p.archived && !ended && (prospect || !isQuickFix(p)) && <Readiness project={p} items={items} orgId={org.id} slug={org.slug} canWrite={canWrite} prospect={prospect} onEditBasics={() => { setDraft(basics()); setEditBase(p.version); setEditing(true); }} />}
        {!editing && decision && decisionsInForce(items).map((d) => <DecisionCard key={d.id} d={d} names={names} />)}
        {!editing && <KickoffCard project={p} items={items} base={base} closed={isClosed(stagesFor(org, p), p.stageId) || !["needs", "execution"].includes(currentLane(stagesFor(org, p), p.stageId, known(org))?.layer ?? "needs")} />}
      </section>
      {/* Side column: health, dates, flags, people, measures, project files, and archiving */}
      <aside>
        <div className="card stack-tight project-status" id="card-status">
          <h2 className="card-h">Status</h2>
          {!ended && !(p.health === "not_started" && !me.operator && !prospect) && <>
          <div className="fact-line">
            <span className="small muted">Health</span>
            {canWrite && (me.operator || access === "admin" || isOwnOrg(org.slug)) ? (
              <select className="fact-control" aria-label="Health" value={p.health} onChange={(e) => void save(p.version, { health: e.target.value })}>
                <option value="on_track">On track</option><option value="at_risk">At risk</option><option value="off_track">Off track</option><option value="not_started">Not assessed</option>
              </select>
            ) : <Health value={p.health} />}
          </div>
          {/* Health is an assessment, not activity: say who set it and when, so a stale one shows */}
          <p className="small muted">
            {p.assessedAt
              ? <>Assessed by {assessorName(p.assessedBy, names)}, {ago(p.assessedAt)}</>
              : p.health === "not_started" ? "Nobody has assessed health yet." : "Assessed before assessments were recorded."}
          </p>
          </>}
          {/* The target date: editors change it in place; clearing it leaves the project open-ended */}
          <div className="fact-line">
            <span className="small muted">Target date</span>
            {canWrite ? (
              <span className={`fact-date${p.targetDate ? "" : " is-empty"}`}>
                <DateInput className="fact-control" aria-label="Target date" value={p.targetDate ?? ""}
                  onCommit={(v) => void save(p.version, { targetDate: v || null })} />
                {/* An empty date says so in words: iPhone paints today's date in pale digits, which reads as one someone set */}
                {!p.targetDate && <span className="fact-none" aria-hidden="true">No date</span>}
              </span>
            ) : <span className={`small${p.targetDate ? "" : " muted"}`}>{p.targetDate ? dateLabel(p.targetDate) : "No date"}</span>}
          </div>
          {/* The workflow: this project's own choice, or the one its type or the organization's default gives it.
              The client's editors pick it while the project is in Needs; once work runs, only neon1 changes it */}
          {!isBench(p) && !ended && (workflowsOf(org).length > 1) && (
            <div className="fact-line">
              <span className="small muted">Workflow</span>
              {canWrite && !p.archived && (me.operator || !running) ? (
                <select className="fact-control" aria-label="Workflow" value={p.flow && p.flow !== flowOf(org, { template: p.template }).id ? p.flow : ""} onChange={(e) => void save(p.version, { flow: e.target.value || null })}>
                  <option value="">{flowOf(org, { template: p.template }).name} (default)</option>
                  {workflowsOf(org).filter((w) => w.id !== flowOf(org, { template: p.template }).id).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              ) : <span className="small">{flowOf(org, p).name}</span>}
            </div>
          )}
          {!isBench(p) && !ended && running && me.operator && canWrite && !p.archived && workflowsOf(org).length > 1 && <p className="helper">A change moves it to the matching lane.</p>}
          {/* Status updates are written where every update lives, with the health that goes with them */}
          <div className="actions">
            {canWrite && !ended && <Link className="btn btn-ghost btn-sm" to={`${base}/updates#status`}>Post an update</Link>}
            <Link className="btn btn-ghost btn-sm" to={`${base}/status-report`}>Status report</Link>
          </div>
          {p.flags.length > 0 && <div className="small"><span className="tag warn">Holds {p.flags.map((f) => FLAG_WORDS[f].toLowerCase()).join(", ")}</span></div>}
        </div>
        <CareHours items={items} today={todayIn(org.timeZone)} timeZone={org.timeZone} />
        {/* Project roles, with a fallback for people who left the organization */}
        <section className="card" id="people">
          <div className="card-head"><h2 className="card-h">People</h2>{canWrite && <Act icon={Pencil} label="Edit people" run={() => setPeopleOpen(true)} />}</div>
          {!isBench(p) && !p.archived && !decision && !isClosed(stagesFor(org, p), p.stageId) && !p.people.some(isApprover) && <p className="notice small">{mayName ? `No decision maker yet. You can approve ${isQuickFix(p) ? "the quote" : "options"}, or name a decision maker under People.`
            : admin ? `No decision maker yet. ${admin.charAt(0).toUpperCase()}${admin.slice(1)} can approve ${isQuickFix(p) ? "the quote" : "options"}.`
            : `No decision maker yet, and nobody can approve ${isQuickFix(p) ? "the quote" : "options"}. ${adminFix(org.name, me.operator)}`}</p>}
          {p.people.length === 0 ? (took.length === 0 ? <p className="muted small">No roles named yet.</p> : <>
            {/* No roles set: who has worked on it, as GitHub lists an issue's participants */}
            <div className="rows rows-people">
              {took.map((id) => (
                <div className="row" key={id}>
                  <Avatar id={id} name={names.get(id)!} />
                  <span>{names.get(id)}</span>
                  <span className="s">Took part</span>
                </div>
              ))}
            </div>
          </>) : (
            <div className="rows rows-people">
              {/* One row a person, with every role they hold: "Sponsor, decision maker" */}
              {[...new Set(p.people.map((x) => x.userId))].map((id) => (
                <div className="row" key={id}>
                  <Avatar id={id} name={names.get(id) ?? "?"} />
                  <span>{names.get(id) ?? (members.data ? "Former member" : "Name not loaded")}</span>
                  <span className="s">{p.people.filter((x) => x.userId === id).map((x, n) => (n ? ROLE_SHORT[x.role].toLowerCase() : ROLE_SHORT[x.role]) + (x.approves ? ", approver" : "")).join(", ")}</span>
                </div>
              ))}
            </div>
          )}
        </section>
        {/* Measures and the project's own files sit in this column, so the two columns end near each other */}
        {metrics.length === 0 && projectDocs.length === 0 ? (
          <section className="card project-empty-pair" aria-label="Measures and project files">
            <div id="card-measures"><h2 className="card-h">Measures</h2><p className="small muted">{noMeasures("None yet")}</p></div>
            <div id="card-files"><h2 className="card-h">Project files</h2><p className="small muted">None yet.{canWrite && <> <UploadButton target={{ projectId: p.id }} label="Upload" className="btn btn-ghost btn-sm inline-upload" /></>}</p></div>
          </section>
        ) : (
          <>
            <section id="card-measures" className={metrics.length ? undefined : "card"}>
              <h2 className={metrics.length ? "section-h" : "card-h"}>Measures <small>baseline → target</small></h2>
              {metrics.length === 0 ? <p className="small muted">{ended ? (unread ? "No readings were recorded." : "No measures were set.") : noMeasures("No measures yet")}</p> : <div className="scores">{metrics.map((m) => <MetricCard key={m.id} item={m} path={`/t/${org.id}/projects/${p.id}`} />)}</div>}
            </section>
            {/* Files for the project as a whole, not filed under one layer */}
            <section className="card" id="card-files">
              <h2 className="card-h">Project files <small>{projectDocs.length}</small></h2>
              {projectDocs.length ? <>
                <FileList docs={docs.filter((d) => !d.layer)} />
                {canWrite && <div className="actions file-acts"><UploadButton target={{ projectId: p.id }} label="Upload a project file" /></div>}
              </> : <p className="small muted">No project files yet.{canWrite && <> <UploadButton target={{ projectId: p.id }} label="Upload" className="btn btn-ghost btn-sm inline-upload" /></>}</p>}
            </section>
          </>
        )}
        {/* The project's own actions, named, at the column's foot. Each asks first and says what happens */}
        {mayWrite && (me.operator || access === "admin" || isOwnOrg(org.slug)) && (
          <div className="actions project-acts">
            {!p.archived && isBench(p) && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void switchWay()}><Shuffle size={14} aria-hidden="true" />Run on NEON's phases</button>}
            {/* Work under way is neon1's to shelve: a client archives what hasn't started or has closed */}
            {(p.archived || me.operator || clientMayArchive(stagesFor(org, p), p.stageId)) && <button type="button" className={`btn btn-sm ${p.archived ? "btn-ghost" : "btn-danger"}`} onClick={() => void archive()}>{p.archived ? <ArchiveRestore size={14} aria-hidden="true" /> : <Archive size={14} aria-hidden="true" />}{p.archived ? "Restore from archive" : "Archive"}</button>}
          </div>
        )}
      </aside>
      {/* Who's on the project and in what role; the decision maker approves options */}
      {/* Stays open until it saves, so a "Confirm it's you" check in the way never loses the choice */}
      <PeopleDialog open={peopleOpen} onClose={() => setPeopleOpen(false)} people={p.people} version={p.version} onSave={(list, version) => void save(version, { people: list }).then((done) => { if (done) setPeopleOpen(false); })} />
      {/* Keep mine saves the same change over their version; Take theirs drops it */}
      <ConflictDialog
        open={Boolean(conflict)}
        who={names.get(conflict?.current.updatedBy ?? "") ?? "Someone"}
        fields={conflictFields}
        onKeepMine={() => conflict && void save(conflict.current.version, conflict.patch)}
        onTakeTheirs={() => { if (conflict && ("summary" in conflict.patch || "outcome" in conflict.patch)) setEditing(false); setConflict(undefined); refresh(); }}
        onClose={() => setConflict(undefined)}
      />
    </div>
  );
}


// Project roles, short, for the People list
const ROLE_SHORT: Record<Project["people"][number]["role"], string> = {
  decision_maker: "Decision maker",
  sponsor: "Sponsor",
  lead_engineer: "Engineer",
  tech_contact: "Tech contact",
  stakeholder: "Stakeholder",
  observer: "Observer",
};
// Project roles in plain words
const ROLE_NAMES: Record<Project["people"][number]["role"], string> = {
  decision_maker: "Decision maker",
  sponsor: "Sponsor",
  lead_engineer: "Engineer",
  tech_contact: "Tech contact",
  stakeholder: "Stakeholder",
  observer: "Observer",
};


/** Add, remove, and set roles for the people on a project. Like the item panel, it works against the
 * version it opened with: a clean list follows newer versions, an edited one stays and says so */
function PeopleDialog({ open, onClose, people, version, onSave }: { open: boolean; onClose: () => void; people: Project["people"]; version: number; onSave: (people: Project["people"], version: number) => void }) {
  const { org } = useOrg();
  const me = useSession();
  // Owner policy: only a client admin names or changes the decision maker (the API also asks them to
  // confirm it's them); everyone else edits the other roles around it. In neon1's own organization
  // neon1 is the client, so its operators name the decision maker there too
  const { mayName } = useOrg();
  // The decision maker or a client admin lets a sponsor, stakeholder, or tech contact approve changes and purchases up to an amount
  const mayLimit = mayName || people.some((x) => x.userId === me.user.id && x.role === "decision_maker");
  const members = useMembers(org.id);
  const [base, setBase] = useState({ people, version });
  const [draft, setDraft] = useState(people);
  const dirty = JSON.stringify(draft) !== JSON.stringify(base.people);
  // Opening starts from the newest list; only the open/close change resets the draft
  useEffect(() => {
    if (!open) return;
    setBase({ people, version });
    setDraft(people);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  // A newer project while open: an untouched list follows it, an edited one is kept
  useEffect(() => {
    if (open && !dirty && version !== base.version) {
      setBase({ people, version });
      setDraft(people);
    }
  }, [open, dirty, people, version, base.version]);
  const active = members.data?.filter((m) => m.status !== "deactivated") ?? [];
  // Naming the first approver leaves the right with a sponsor who had it as an admin: their box comes on, to untick if that's meant
  const admins = new Set(active.filter((m) => m.status === "joined" && m.access === "admin" && !m.neon1).map((m) => m.userId));
  const change = (next: Project["people"]) => setDraft(keepApprovers(draft, next, admins));
  const name = (uid: string) => active.find((m) => m.userId === uid)?.name || active.find((m) => m.userId === uid)?.email || "Former member";
  const addable = active.filter((m) => !draft.some((d) => d.userId === m.userId));
  return (
    <Dialog open={open} onClose={onClose} label="People on this project" settingsHeader protectDraft>
      {dirty && version > base.version && <p className="notice newer" role="status">Someone changed this project while you edited. Your list is kept. Save asks which to keep.</p>}
      {!mayName && <p className="small muted">Only an admin of this organization can change who approves.</p>}
      <fieldset><legend>Project roles</legend>
      <div className="people-edit">
        {draft.map((d, i) => {
          // Without the right to name, an approver's row stays as it is, and nobody else can become one
          const locked = !mayName && isApprover(d);
          return (
            <div key={d.userId} className="pe-row">
              <span>{name(d.userId)}</span>
              <select aria-label={`Role for ${name(d.userId)}`} value={d.role} disabled={locked} onChange={(e) => change(draft.map((x, j) => (j === i ? { ...x, role: e.target.value as typeof d.role, ...(holdsLimit(e.target.value) ? {} : { approves: undefined, approveUpTo: undefined }) } : x)))}>
                {ProjectRole.options.map((r) => <option key={r} value={r} disabled={!mayName && r === "decision_maker" && d.role !== r}>{ROLE_NAMES[r]}</option>)}
              </select>
              <button className="btn btn-ghost btn-sm" disabled={locked} onClick={() => setDraft(draft.filter((_, j) => j !== i))} aria-label={`Remove ${name(d.userId)}`}>Remove</button>
              {holdsLimit(d.role) && (mayName || mayLimit || d.approves || d.approveUpTo) && <div className="pe-more">
                {holdsLimit(d.role) && (mayName || d.approves) && (
                  <label className="check"><input type="checkbox" checked={Boolean(d.approves)} disabled={!mayName} aria-label={`${name(d.userId)} approves options, changes, and purchases`}
                    onChange={(e) => change(draft.map((x, j) => (j === i ? { ...x, approves: e.target.checked, approveUpTo: undefined } : x)))} /> Approver</label>
                )}
                {holdsLimit(d.role) && !d.approves && (mayLimit || d.approveUpTo) && (
                  <label className="pe-limit">Approves up to $
                    <input inputMode="numeric" defaultValue={d.approveUpTo ?? ""} disabled={!mayLimit} placeholder="0" aria-label={`Approval limit in dollars for ${name(d.userId)}`}
                      onChange={(e) => { const n = Math.round(Number(e.target.value.replace(/[$,\s]/g, ""))); setDraft(draft.map((x, j) => (j === i ? { ...x, approveUpTo: n > 0 ? Math.min(n, 10_000_000) : undefined } : x))); }} />
                  </label>
                )}
              </div>}
            </div>
          );
        })}
        {addable.length > 0 && (
          <select aria-label="Add a person" value="" onChange={(e) => e.target.value && change([...draft, { userId: e.target.value, role: mayName && !draft.some(isApprover) ? "decision_maker" : "stakeholder" }])}>
            <option value="" hidden>+ Add someone…</option>
            {addable.map((m) => <option key={m.userId} value={m.userId}>{m.name || m.email}</option>)}
          </select>
        )}
      </div>
      </fieldset>
      <div className="actions">
        <button className="btn btn-primary" onClick={() => onSave(draft.map((x) => ({ ...x, ...(holdsLimit(x.role) ? { approves: Boolean(x.approves) } : {}), approveUpTo: x.approveUpTo ?? (base.people.find((b) => b.userId === x.userId)?.approveUpTo ? null : undefined) })) as unknown as Project["people"], base.version)}>Save</button>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}


/** A measure: latest reading (or the baseline), the range, and progress toward the target */
function MetricCard({ item, path, today = "", onReading }: { item: Item; path: string; today?: string; onReading?: (value: number, at: string) => Promise<boolean> }) {
  // Fields are validated on read, so a malformed record can't break the page
  const m = MetricFields.parse(item.fields);
  const latest = m.readings.at(-1);
  const pct = metricProgress(m);
  const lines = measureLines(m);
  // The reading being typed, and the edit panel (opened from the title, like every item)
  const [value, setValue] = useState("");
  // A reading can be dated earlier, for a result found later; never in the future
  const [on, setOn] = useState(today);
  const [readingError, setReadingError] = useState<string>();
  const [savingReading, setSavingReading] = useState(false);
  const [open, setOpen] = useItemRoute(item.id);
  return (
    <div className="card metric" id={`item-${item.id}`}>
      <div className="card-head">
        <button data-content="" type="button" className="item-open small" onClick={() => setOpen(true)}>{item.title}</button>
        <DeleteItem item={item} path={path} label="Measure" />
      </div>
      <ItemPanel item={item} label="Measure" path={path} open={open} onClose={() => setOpen(false)} />
      {latest && <div className="val">{withUnit(latest.value, m.unit)}</div>}
      <div className="range">{lines.head}</div>
      {lines.detail && <div className="range">{lines.detail}</div>}
      {limitBreached(m) && <div className="small warn-text" role="status">{m.limit === "max" ? "Over" : "Under"} the limit</div>}
      {/* The trend once there's something to trend; a lone starting dot says nothing */}
      {latest && <Trend baseline={m.baseline} target={m.target} readings={m.readings} unit={m.unit} />}
      {latest && pct !== undefined && <div className="progress" role="img" aria-label={`${Math.round(pct * 100)} percent of the way`}><i style={{ width: `${pct * 100}%` }} /></div>}
      {/* Editors log a reading, dated today unless they pick an earlier day */}
      {onReading && (
        <form className="reading-add" onSubmit={(e) => {
          e.preventDefault();
          // A reading that isn't a number says so and keeps the text, rather than doing nothing (EP-08)
          const bad = numberProblem(value, { required: true });
          setReadingError(bad);
          const n = optionalNumber(value);
          if (bad || !n.ok || n.value === undefined || savingReading) return;
          // The box clears only after the reading is saved, and only if it still holds what was sent
          const sent = value;
          setSavingReading(true);
          void onReading(n.value, on && on <= today ? on : today).then((saved) => { setSavingReading(false); if (saved) setValue((now) => (now === sent ? "" : now)); });
        }}>
          <input aria-label={`${m.unit ? `New reading, ${m.unit},` : "New reading"} for ${item.title}`} inputMode="decimal" placeholder="New reading" value={value} onChange={(e) => { setValue(e.target.value); setReadingError(undefined); }} aria-invalid={readingError ? true : undefined} aria-describedby={readingError ? `reading-err-${item.id}` : undefined} />
          <input type="date" aria-label={`Date of the reading for ${item.title}`} value={on} max={today} onChange={(e) => setOn(e.target.value)} />
          <button className="btn btn-ghost" disabled={savingReading}>{savingReading ? "Adding…" : "Add"}</button>
          {readingError && <span id={`reading-err-${item.id}`} className="small late" role="alert" style={{ flexBasis: "100%" }}>{readingError}</span>}
        </form>
      )}
    </div>
  );
}


// --- Layer tabs ---------------------------------------------------------------------


// A group and roughly how many rows tall it is, so two columns end near each other
type Weighed = { node: ReactNode; weight: number };
const groupWeight = (kind: ItemKind, count: number) => (count ? 2 + count * (kind === "metric" ? 3 : 1) : 1);


/** Groups in two columns on a wide screen, the first half then the rest, so the reading order is the same in one column */
function Columns({ parts }: { parts: Weighed[] }) {
  const list = parts.filter((x) => x.node);
  const total = list.reduce((n, x) => n + x.weight, 0);
  // The cut that leaves the two columns closest in height
  let at = list.length, best = Infinity, sum = 0;
  list.forEach((x, i) => {
    sum += x.weight;
    const gap = Math.abs(total - 2 * sum);
    if (i < list.length - 1 && gap < best) { best = gap; at = i + 1; }
  });
  if (!list.length) return null;
  return (
    <div className="kinds-cols">
      {[list.slice(0, at), list.slice(at)].filter((c) => c.length).map((c, i) => <div key={i}>{c.map((x) => x.node)}</div>)}
    </div>
  );
}


/** One layer's items, grouped by kind, with add forms for people who can write */
function LayerTab({ layer, project, items, docs, edits }: { layer: Layer; project: Project; items: Item[]; docs: DocumentRecord[]; edits: EditMarker[] }) {
  const { org, canWrite, prospect } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [settling, setSettling] = useState<Set<string>>(() => new Set());
  // Every item call goes through this project's API path
  const path = `/t/${org.id}/projects/${project.id}`;
  const decisions = items.filter((i) => i.kind === "decision");
  const replaced = (d: Item) => decisions.some((x) => (x.fields.supersedes as string[] | undefined)?.includes(d.id));
  // Quick edits (done, readings): on a conflict, say so and show the latest instead of a dialog
  // True once saved; on a failure the caller keeps what the person typed (EP-03)
  const patch = async (item: Item, body: Record<string, unknown>): Promise<boolean> => {
    let ok = false;
    try {
      await api(`${path}/items/${item.id}`, { method: "PATCH", body: { version: item.version, ...body } });
      ok = true;
    } catch (e) {
      if (clashed(e)) toast(`Someone changed "${item.title}" first. Showing the latest now. Your entry is still in the box.`);
      else toast(problem(e));
    }
    refresh();
    return ok;
  };
  // Keep a newly finished row in place through its short settle, unless motion is off
  const toggle = async (item: Item) => {
    const finishing = item.status !== "done";
    if (finishing && !lessMotion()) setSettling((now) => new Set(now).add(item.id));
    const saved = await patch(item, { status: finishing ? "done" : "open" });
    if (!saved || !finishing || lessMotion()) setSettling((now) => { const next = new Set(now); next.delete(item.id); return next; });
  };
  const settled = (id: string) => setSettling((now) => { const next = new Set(now); next.delete(id); return next; });

  // A phase the project has moved past: its empty groups fold away, except Requests, which stay open to anyone
  const lanes = stagesFor(org, project);
  const stageNow = currentLane(lanes, project.stageId, known(org))?.id ?? project.stageId;
  const finished = LAYERS.indexOf(layer) < phaseAt(lanes, stageNow, isClosed(lanes, stageNow));
  const folded = finished ? KINDS_IN(layer).filter((k) => k !== "request" && !items.some((i) => i.kind === k)) : [];
  // With more than one approved phase, a change says which one its cost is added to
  const inForce = phases(items);
  const phaseName = (i: Item) => inForce.length > 1 ? inForce.find((x) => x.items.some((y) => y.id === i.id))?.decision.title.replace(/^Approved: /, "") : undefined;
  // A change still waiting for initials isn't done or not done yet: no tick box until it is approved or dropped
  const waiting = new Set(initialsWaiting(items).filter((i) => i.kind === "change").map((i) => i.id));
  // The hourly rate a change's hours are worked at: its own phase's estimate, when that is the price in force
  const rateFor = (i: Item) => {
    const price = priceOf(((inForce.find((x) => x.items.some((y) => y.id === i.id)) ?? inForce.at(-1))?.decision.fields.terms ?? {}) as Parameters<typeof priceOf>[0]);
    return price?.kind === "estimate" ? price.rateCents : undefined;
  };
  const group = (kind: ItemKind) => {
    const list = items.filter((i) => i.kind === kind);
    const { open: openItems, done: doneItems } = partitionProjectItems(list, settling);
    const countable = list.filter((i) => i.status !== "cancelled");
    const doneCount = countable.filter((i) => i.status === "done").length;
    // What a row adds under its title, the same whether the step is open or finished
    const extraFor = (i: Item) => kind === "file_request" ? <FileAsk item={i} docs={docs.filter((d) => d.itemId === i.id)} />
                : kind === "discovery" && (!i.body.trim() || answers.has(i.id)) && canWrite ? <Answer id={i.id} question={i.title} onSave={(text) => void patch(i, { body: text, status: "done" }).then((ok) => { if (ok) answers.delete(i.id); })} />
                : kind === "handoff" ? <Accept item={i} path={path} project={project} />
                : kind === "change" ? <ChangeApproval item={i} path={path} project={project} phase={phaseName(i)} rateCents={DEMO ? undefined : rateFor(i)} effect={changeEffectWords(changePriceEffect(i, items), { quick, plain: DEMO })} />
                : kind === "care" && careTag(i) ? <span className="tag">{careTag(i)}</span>
                : isVendor(i) ? <span className="tag">vendor</span>
                : kind === "request" && i.fields.scope === "yes" ? <span className="tag warn">changes the agreed scope: goes into the next revision</span>
                : kind === "request" && i.fields.scope === "unsure" ? <span className="tag">may change the agreed scope</span>
                : undefined;
    // Viewers see only groups with content, plus Requests and Incidents, which they may add to
    const intake = kind === "request" || kind === "incident";
    if (!list.length && !canWrite && !intake) return null;
    // A quick fix keeps its few groups; any other appears once something is in it
    const quick = isQuickFix(project);
    if (quick && !list.length && !QUICK_GROUPS.has(kind)) return null;
    // Status updates are posted in Updates; this layer lists the ones there are
    if (kind === "update" && !list.length) return null;
    // Tasks live in Work, the one place to plan, add, and finish them; Execute counts them and links there
    if (kind === "task") return (
      <section className="kind-group headed" key={kind} id={groupAnchor(kind)}>
        <h2 className="section-h">Tasks <small>{countable.length ? `${doneCount}/${countable.length}` : 0}</small>{countable.length > 1 && <span className="progress kind-progress" aria-hidden="true"><i style={{ width: `${Math.round(100 * doneCount / countable.length)}%` }} /></span>}</h2>
        <Link className="btn btn-ghost btn-sm" to={`/o/${org.slug}/projects/${project.key}/work`}>{list.length ? "Open in Work" : "Plan the work"}</Link>
      </section>
    );
    return (
      <section className="kind-group headed" key={kind} id={groupAnchor(kind)}>
        {/* Checkable groups show done of total, like the tabs; options and records show how many */}
        <h2 className="section-h">{quick && kind === "option" ? "Quote" : KIND_LABEL[kind][1]} <small>{!CHECKABLE.has(kind) ? list.length : countable.length ? `${doneCount}/${countable.length}` : 0}</small>{CHECKABLE.has(kind) && countable.length > 1 && <span className="progress kind-progress" aria-hidden="true"><i style={{ width: `${Math.round(100 * doneCount / countable.length)}%` }} /></span>}</h2>
        {/* Anyone may add a request or report an incident; options come from neon1; everything else from editors */}
        {/* A quick fix has one quote, written in its own form, so it has no Add option */}
        {kind !== "update" && (intake || (canWrite && (kind !== "option" || (me.operator && !quick)))) && <AddItem key={path} kind={kind} template={project.template} path={path} taken={list.map((i) => i.title)} decided={Boolean(currentDecision(items).option)} />}
        {/* Options compare side by side, measures show as cards, everything else as rows */}
        {kind === "option" ? (
          <Options items={list} all={items} docs={docs} path={path} project={project} />
        ) : kind === "purchase" ? (
          <div className="item-list">{list.map((i) => <PurchaseRow key={i.id} item={i} path={path} project={project} receipts={docs.filter((d) => d.itemId === i.id)} onStatus={(status) => void patch(i, { status })} />)}</div>
        ) : kind === "metric" ? (
          list.length ? <div className="scores">{list.map((m) => (
            <MetricCard key={m.id} item={m} path={path} today={todayIn(org.timeZone)} onReading={canWrite ? (value, at) => {
              const f = MetricFields.parse(m.fields);
              // Kept in date order, so the latest reading is the newest day whatever order they were typed in
              return patch(m, { fields: { readings: [...f.readings, { at, value, note: "" }].sort((a, b) => a.at.localeCompare(b.at)) } });
            } : undefined} />
          ))}</div> : null
        ) : (
          <>
          <div className="item-list">{openItems.map((i) => (
            <ItemRow key={i.id} item={i} project={project} path={path} marker={edits.find((e) => e.recordId === i.id)} locked={kind === "handoff" && Boolean(i.fields.accepted)} settling={settling.has(i.id)} onSettled={() => settled(i.id)} onToggle={CHECKABLE.has(kind) && canWrite && !waiting.has(i.id) ? () => void toggle(i) : undefined}
              extra={extraFor(i)} />
          ))}</div>
        {doneItems.length > 0 && <details className="ag-group fold done-items" open={openItems.length === 0}>
            <summary><h3>{finishedLabel(doneItems)}</h3><Arr /></summary>
            <div className="fold-body item-list">{doneItems.map((i) => <ItemRow key={i.id} item={i} project={project} path={path} marker={edits.find((e) => e.recordId === i.id)} locked={kind === "handoff" && Boolean(i.fields.accepted)} onToggle={CHECKABLE.has(kind) && canWrite && !waiting.has(i.id) ? () => void toggle(i) : undefined} extra={extraFor(i)} />)}</div>
          </details>}
          </>
        )}
        {/* Once every handover step is done, the decision maker accepts them all with one signature */}
        {kind === "handoff" && <AcceptHandover steps={handoffSteps(list)} measures={items.filter((i) => i.kind === "metric")} path={path} project={project} />}
        {kind === "update" && canWrite && !project.archived && !isClosed(stagesFor(org, project), project.stageId) && <Link className="btn btn-ghost btn-sm" to={`/o/${org.slug}/projects/${project.key}/updates#status`}>Post an update</Link>}
      </section>
    );
  };

  // The groups in reading order, options apart: they compare side by side across the page
  const shown = KINDS_IN(layer).filter((k) => !folded.includes(k));
  const cut = shown.indexOf("option");
  const part = (kinds: ItemKind[]): Weighed[] => kinds.map((k) => ({ node: group(k), weight: groupWeight(k, items.filter((i) => i.kind === k).length) }));
  const files = docs.filter((d) => d.layer === layer);
  // Files sent for a request show with it, so the ones filed here are the others
  const asksFiles = items.some((i) => i.kind === "file_request") && KINDS_IN(layer).includes("file_request");
  // Every file filed under this layer of the project; anyone in the organization can add one
  const filed: Weighed = {
    weight: 3 + files.length * 1.5,
    node: (
      <section className="kind-group" key="filed" id="group-filed">
        <h2 className="section-h">{asksFiles ? "Other files" : "Files"} <small>{files.filter((d) => fileState(d) !== "receiving").length}</small></h2>
        <FileList docs={files} empty={asksFiles ? "No other files yet." : `No ${layerName(layer)} files yet.`} />
        <div className="actions file-acts"><UploadButton target={{ layer, projectId: project.id }} label={asksFiles ? "Upload other files" : `Upload ${layerName(layer)} files`} /></div>
      </section>
    ),
  };

  return (
    <div className="kinds">
      {/* Approved decisions sit at the top of Needs as read-only banners */}
      {/* The decision in force leads; ones it replaced wait under one fold */}
      {layer === "needs" && decisions.filter((d) => !replaced(d)).map((d) => <DecisionCard key={d.id} d={d} />)}
      {layer === "needs" && decisions.some(replaced) && (
        <details className="n1-fold n1-more decisions-earlier">
          <summary>Earlier {decisions.filter(replaced).length === 1 ? "decision" : `decisions (${decisions.filter(replaced).length})`}</summary>
          {decisions.filter(replaced).map((d) => <DecisionCard key={d.id} d={d} superseded />)}
        </details>
      )}
      {cut >= 0 && <Columns parts={part(shown.slice(0, cut))} />}
      {cut >= 0 && group("option")}
      <Columns parts={[...part(shown.slice(cut + 1)), filed]} />
      {/* A finished phase shows what it holds; its empty groups wait in one fold for anything added late */}
      {folded.length > 0 && canWrite && !project.archived && (
        <details className="n1-fold n1-more kinds-late">
          <summary>Add to {layerName(layer)}</summary>
          <Columns parts={part(folded)} />
        </details>
      )}
      {/* Execute ends with the money: hours logged against an estimate, then the project's invoices
          (Pay for the client, drafts and payments for neon1) */}
      {/* A new account has no hours or invoices: those open once neon1 and it are working together */}
      {(layer === "execution" || layer === "next") && !prospect && <ContractStates project={project} items={items} path={path} />}
      {layer === "execution" && !prospect && <Hours items={items} path={path} projectKey={project.key} over={isOver(project, stagesFor(org, project))} />}
      {layer === "execution" && !prospect && <Invoices items={items} docs={docs} path={path} project={project} />}
    </div>
  );
}


/** Under a "file needed" item: what's been sent so far, and an Upload that checks the item off */
function FileAsk({ item, docs }: { item: Item; docs: DocumentRecord[] }) {
  // Ready files count as sent; ones still in their malware check say so
  const sent = docs.filter((d) => d.uploaded);
  const checking = docs.filter((d) => d.state === "checking");
  return (
    <div className="file-ask">
      {sent.map((d) => <span key={d.id} className="tag client">{d.name}</span>)}
      {checking.map((d) => <span key={d.id} className="tag">{d.name} · checking</span>)}
      <UploadButton target={{ layer: "needs", projectId: item.projectId, itemId: item.id }} label={sent.length ? "Send another" : "Upload"} className="btn btn-ghost btn-sm" />
    </div>
  );
}


/** One item in a list: check it off, or tap it to open its panel with details and comments */
function ItemRow({ item, project, path, marker, onToggle, locked, extra, settling = false, onSettled }: { item: Item; project: Project; path: string; marker?: EditMarker; onToggle?: () => void; locked?: boolean; extra?: ReactNode; settling?: boolean; onSettled?: () => void }) {
  const { org } = useOrg();
  const me = useSession();
  const members = useMembers(org.id);
  const [open, setOpen] = useItemRoute(item.id);
  // Someone else's live marker on this item, if any
  const otherEditing = marker && marker.userId !== me.user.id ? marker : undefined;
  const owner = members.data?.find((m) => m.userId === item.assigneeId);
  const label = KIND_LABEL[item.kind][0];
  return (
    <div className={`item${settling && isFinished(item.status) ? " settling" : ""}`} id={`item-${item.id}`} onTransitionEnd={(e) => { if (e.target === e.currentTarget && e.propertyName === "opacity") onSettled?.(); }}>
      {/* A checkbox for checkable kinds, an empty cell otherwise */}
      {/* A step accepted with a signature stays ticked: the box shows it and no longer changes */}
      {locked ? <label className="item-check"><input type="checkbox" checked disabled aria-label={`Done and accepted: ${item.title}`} /></label> : onToggle ? <label className="item-check"><input type="checkbox" checked={item.status === "done"} onChange={onToggle} aria-label={`Done: ${item.title}`} /></label> : <span className="item-lead" />}
      <div>
        <button data-content="" type="button" className={`item-open title${item.status === "done" ? " is-done" : ""}`} onClick={() => setOpen(true)}>{item.title}</button>
        {waitsOn(item) && <div className="small muted">Waiting on {waitsOn(item)}</div>}
        {item.body && <div className="body clamp"><Listed text={item.body} /></div>}
        {otherEditing && <div className="small" style={{ display: "flex", gap: "var(--sp-1)", alignItems: "center", marginTop: "var(--sp-1)" }}><Avatar id={otherEditing.userId} name={otherEditing.name} editing size={18} /> {otherEditing.name} is editing</div>}
        {extra}
      </div>
      {/* Owner, due date, and status at a glance */}
      <span className="item-meta">
        {/* The facts are one group, so on a phone they sit under the title while Delete stays beside it */}
        <span className="item-facts">
        {/* Due date, in red once it has passed and the item isn't done; nothing falls late on a closed or ended project */}
        {item.dueDate && <Due date={item.dueDate} late={daysLate(item.dueDate, isFinished(item.status) || isOver(project, stagesFor(org, project)), clockDay(project, todayIn(org.timeZone), org.timeZone))} />}
        {/* A status update says how things stood and when */}
        {item.kind === "update" && <><Health value={String(item.fields.health ?? "on_track") as Project["health"]} /><span className="small muted">{dateLabel(item.createdAt)}</span></>}
        {item.kind === "risk" && <span className={`tag${riskRating(item.fields) === "High" && !isFinished(item.status) ? " warn" : ""}`}>{riskRating(item.fields)} risk</span>}
        {item.kind === "requirement" && <span className={`tag prio-${String(item.fields.priority ?? "should")}`}>{PRIORITY_WORDS[String(item.fields.priority ?? "should")]}</span>}
        {item.status !== "open" && item.status !== "done" && <span className="tag">{STATUS_WORDS[item.status] ?? item.status}</span>}
        {owner && <Avatar id={owner.userId} name={owner.name || owner.email} size={22} />}
        </span>
        <DeleteItem item={item} path={path} label={label} />
      </span>
      <ItemPanel item={item} label={label} path={path} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}


/** The inline form that adds an item of one kind. Each kind says what belongs in it, with an example
 * and one-tap starters; requests are a sentence of taps; requirements pick must, should, or could */
// A short, stable fingerprint of a draft's content, for its requestId (not security, just identity)
function hashText(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}


// After a decision, a request says whether it changes what was approved; a yes goes into the next revision
const SCOPE = [["yes", "Yes, it changes it"], ["no", "No"], ["unsure", "Not sure"]] as const;

/** A request being written, kept for this tab so Back or a reload doesn't lose it; sign-out clears it. `session` keeps
 * a resend after a reload from making a second copy of a need that already went */
interface KeptRequest { needs: Need[]; scope: "yes" | "no" | "unsure" | ""; session: string }

// Add an item of one kind
function AddItem({ kind, template, path, taken, decided, addLabel }: { kind: ItemKind; template?: string; path: string; taken: string[]; decided?: boolean; addLabel?: string }) {
  const { org } = useOrg();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  // The walkthrough neither reads nor keeps the visitor's own words
  const userId = useSession().user.id;
  const keptKey = kind === "request" && !LIVE ? `1neon.request.${path}.${userId}` : "";
  const [kept] = useState(() => (keptKey ? tab.json<KeptRequest>(keptKey) : undefined));
  const needs = useRef(kept?.needs ?? []);
  // Closed to a link until someone adds; extra holds the measure, option, and requirement fields
  const [open, setOpen] = useState(Boolean(kept));
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [extra, setExtra] = useState({ unit: "", baseline: "", target: "", cost: "" });
  const [priority, setPriority] = useState<"must" | "should" | "could" | "">("should");
  const [scope, setScope] = useState<"yes" | "no" | "unsure" | "">(kept?.scope ?? "");
  // A risk's rating and what's being done about it
  const [risk, setRisk] = useState<{ likelihood: Level | ""; impact: Level | ""; mitigation: string }>({ likelihood: "medium", impact: "medium", mitigation: "" });
  // A change's effect on the agreed time and cost; a care plan's included hours and renewal day
  const [change, setChange] = useState({ time: "", cost: "", amount: "" });
  const [care, setCare] = useState({ hours: "", renews: "" });
  const careBad = kind === "care" && care.hours.trim() && !(Number(care.hours) > 0) ? "Use a number of hours, such as 4." : "";
  const guide = guideFor(kind, template);
  const label = KIND_LABEL[kind][0];
  // One add at a time: a double click or a second Enter can't create the item twice
  const [adding, runAdd] = useSubmit();
  // The latest typed text, read after a send finishes, so a slow reply can tell whether the person kept
  // typing meanwhile (EP-06)
  const latest = useRef({ title, body });
  latest.current = { title, body };
  // A name for this open form's creates: each draft's requestId is it plus the draft's own content, so a
  // retry of the same draft (after a lost reply or a partial batch) is answered with the item already
  // made, while an edited draft counts as a new one (EP-04). A new form gets a new name
  const session = useRef(kept?.session ?? "");
  // The button that opened the form, brought back into view and focused once a request is sent: the form was taller than a phone
  const opener = useRef<HTMLButtonElement>(null);
  const [back, setBack] = useState(false);
  useEffect(() => {
    if (!back) return;
    setBack(false);
    opener.current?.focus({ preventScroll: true });
    opener.current?.scrollIntoView({ block: "center" });
  }, [back]);
  if (!session.current && open) session.current = Math.random().toString(36).slice(2, 12).padEnd(10, "0");
  const requestId = (d: unknown, n = 0) => `${session.current}-${n}-${hashText(JSON.stringify(d))}`;
  const forgetRequest = () => { if (keptKey) tab.drop(keptKey); needs.current = []; };
  const keepRequest = (next: Need[], answer = scope) => {
    needs.current = next;
    if (!keptKey) return;
    if (answer || next.some(begunNeed)) tab.setJson(keptKey, { needs: next, scope: answer, session: session.current } satisfies KeptRequest);
    else tab.drop(keptKey);
  };

  // Each need in a request becomes its own item, sent in order. A failure part-way says how many went,
  // keeps the form, and a retry resends the rest; the ones already sent are recognized, not repeated
  const sendAll = (drafts: { title: string; body: string; dueDate?: string; fields: Record<string, unknown> }[]) => runAdd(async () => {
    let sent = 0;
    try {
      for (const [n, d] of drafts.entries()) {
        await api(`${path}/items`, { method: "POST", body: { kind, ...d, requestId: requestId(d, n) } });
        sent++;
      }
      setOpen(false);
      forgetRequest();
      session.current = "";
      setScope("");
      setBack(true);
      toast(drafts.length > 1 ? `${drafts.length} requests sent` : `Request sent: ${drafts[0]?.title ?? ""}`);
    } catch (e) {
      toast(sent ? `${sent} of ${drafts.length} sent. ${problem(e)} Send again to finish. The ones already sent won't repeat.` : problem(e));
    }
    refresh();
  });
  // Send one item, then close the form, unless the person typed something newer while it was sending:
  // then the newer text stays, and the toast says the earlier version was added
  const send = (item: { title: string; body: string; fields: Record<string, unknown> }) => runAdd(async () => {
    const snapshot = { title, body };
    try {
      await api(`${path}/items`, { method: "POST", body: { kind, ...item, requestId: requestId(item) } });
      session.current = "";
      if (latest.current.title === snapshot.title && latest.current.body === snapshot.body) {
        setTitle("");
        setBody("");
        setOpen(false);
        setCare({ hours: "", renews: "" });
        setChange({ time: "", cost: "", amount: "" });
        setExtra({ unit: "", baseline: "", target: "", cost: "" });
        setRisk({ likelihood: "medium", impact: "medium", mitigation: "" });
        setPriority("should");
      } else {
        toast(`Added "${item.title}". Your newer text is still here.`);
      }
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  });

  // On an empty group, starters show even while closed, so the common answers are one tap away
  if (!open) {
    // A named button stands alone where the page has one thing to ask for
    if (addLabel) return <button ref={opener} type="button" className={kind === "incident" ? "btn btn-ghost btn-sm" : "btn btn-primary"} onClick={() => setOpen(true)}>{addLabel}</button>;
    return (
      <div className="add-row">
        <Act icon={Plus} label={`Add ${label.toLowerCase()}`} run={() => setOpen(true)} />
        {guide && kind !== "request" && !taken.length && <Starters kind={kind} template={template} taken={taken} onPick={(s) => { setTitle(s); setOpen(true); }} />}
      </div>
    );
  }
  // Requests are built as one guided sentence
  if (kind === "request") return (
    <>
      {decided && <div className="line scope-q"><span className="small">Does this change what was approved?</span><Pick label="Changes what was approved" options={SCOPE} value={scope} onChange={(v) => { setScope(v); keepRequest(needs.current, v); }} /></div>}
      <RequestBuilder initial={needs.current.length ? needs.current : undefined} onChange={keepRequest} busy={adding} timeZone={org.timeZone} onSubmit={(ds) => void sendAll(decided && scope ? ds.map((d) => ({ ...d, fields: { ...d.fields, scope } })) : ds)} onCancel={() => { forgetRequest(); setScope(""); setOpen(false); }} />
    </>
  );

  // Measure numbers follow the one rule in lib/measures.ts: blank is unset, anything else must be a
  // number, and a problem shows under its field and stops the add rather than dropping the value (EP-08)
  const numBad = kind === "metric" ? { baseline: numberProblem(extra.baseline), target: numberProblem(extra.target) } : {};
  const num = (s: string) => { const n = optionalNumber(s); return n.ok ? n.value : undefined; };
  const costBad = kind === "option" ? priceTextProblem({ cost: extra.cost }) : undefined;
  // The figure an approved change adds to the price. Words alone are billed by nothing
  const amountBad = kind === "change" && change.amount.trim() && !/^\$?[1-9][\d,]*$/.test(change.amount.trim()) ? "Use whole dollars, such as 900." : "";
  // Measures, options, and requirements carry extra fields; every kind gets a title and details
  const submit = () => {
    if (numBad.baseline || numBad.target) {
      document.getElementById(numBad.baseline ? "add-now" : "add-target")?.focus();
      return;
    }
    const fields: Record<string, unknown> = {};
    if (kind === "metric") Object.assign(fields, { unit: extra.unit, baseline: num(extra.baseline), target: num(extra.target) });
    if (kind === "option") Object.assign(fields, { cost: extra.cost });
    if (kind === "requirement") Object.assign(fields, { priority: priority || "should" });
    if (careBad || costBad || amountBad) return;
    if (kind === "change") Object.assign(fields, { time: change.time.trim(), cost: change.cost.trim(), amount: change.amount.trim() ? Number(change.amount.replace(/[$,\s]/g, "")) : undefined });
    if (kind === "care") Object.assign(fields, { ...(care.hours.trim() ? { hours: Number(care.hours) } : {}), ...(care.renews ? { renews: care.renews } : {}) });
    if (kind === "risk") Object.assign(fields, { likelihood: risk.likelihood || "medium", impact: risk.impact || "medium", mitigation: risk.mitigation.trim() });
    void send({ title: title.trim(), body, fields });
  };
  return (
    <form className="card add-form" onSubmit={(e) => { e.preventDefault(); if (title.trim() && (kind !== "risk" || risk.mitigation.trim())) submit(); }}>
      {guide && <p className="small muted hint">{guide.hint}</p>}
      {/* The title wraps as it grows; Enter adds the item, as a one-line field would */}
      <textarea rows={1} className="title-line" aria-label={`${label} title`} placeholder={guide ? `e.g. ${guide.title}` : label} value={title} onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) { e.preventDefault(); if (title.trim() && kind !== "risk") submit(); } }} maxLength={160} required autoFocus />
      {guide && !title && <Starters kind={kind} template={template} taken={taken} onPick={setTitle} />}
      {/* Requirements: how much it matters, as three chips */}
      {kind === "requirement" && (
        <div className="line"><span className="small muted">This is a</span><Pick label="Priority" options={PRIORITY} value={priority} onChange={setPriority} /></div>
      )}
      {/* Risks: how likely, how bad, and what's being done about it */}
      {kind === "risk" && (
        <>
          <div className="line"><span className="small muted">Likelihood</span><Pick label="Likelihood" options={LEVELS} value={risk.likelihood} onChange={(v) => setRisk({ ...risk, likelihood: v })} /></div>
          <div className="line"><span className="small muted">Impact</span><Pick label="Impact" options={LEVELS} value={risk.impact} onChange={(v) => setRisk({ ...risk, impact: v })} /></div>
          <textarea aria-label="Mitigation" placeholder="What we're doing about it" value={risk.mitigation} onChange={(e) => setRisk({ ...risk, mitigation: e.target.value })} rows={2} maxLength={2000} required />
        </>
      )}
      {/* Changes: what it does to the agreed time and cost; either one sends it to the decision maker */}
      {kind === "change" && (
        <div className="add-pair">
          <input aria-label="Effect on time" placeholder="Effect on time, e.g. one more week" value={change.time} onChange={(e) => setChange({ ...change, time: e.target.value })} maxLength={120} />
          <input aria-label="Effect on cost" placeholder="Effect on cost, e.g. about 6 hours" value={change.cost} onChange={(e) => setChange({ ...change, cost: e.target.value })} maxLength={120} />
          <input aria-label="Added cost in dollars" placeholder="Added cost in dollars, e.g. 900" inputMode="numeric" value={change.amount} onChange={(e) => setChange({ ...change, amount: e.target.value })} aria-invalid={amountBad ? true : undefined} />
        </div>
      )}
      {amountBad && <p className="small late" style={{ margin: 0 }}>{amountBad}</p>}
      {/* Care: hours included each month and the day the month renews, when the plan includes hours */}
      {kind === "care" && (
        <div className="add-pair">
          <input aria-label="Hours included each month" placeholder="Hours included each month" inputMode="decimal" value={care.hours} onChange={(e) => setCare({ ...care, hours: e.target.value })} aria-invalid={careBad ? true : undefined} />
          <label className="small muted add-date">Renews<input type="date" aria-label="Renews" value={care.renews} onChange={(e) => setCare({ ...care, renews: e.target.value })} /></label>
        </div>
      )}
      {careBad && <p className="small late" style={{ margin: 0 }}>{careBad}</p>}
      {(!guide || guide.body) && <textarea aria-label="Details" placeholder={guide?.body ? `${guide.body} (optional)` : "Details (optional)"} value={body} onChange={(e) => setBody(e.target.value)} rows={2} />}
      {/* Measures need a unit, a baseline, and a target; options need a cost */}
      {kind === "metric" && (
        <div style={{ display: "grid", gap: "var(--sp-2)", gridTemplateColumns: "1fr 1fr 1fr" }}>
          <input aria-label="Unit" placeholder="Unit, e.g. hours" value={extra.unit} onChange={(e) => setExtra({ ...extra, unit: e.target.value })} />
          <input id="add-now" aria-label="Now" placeholder="Now" inputMode="decimal" value={extra.baseline} onChange={(e) => setExtra({ ...extra, baseline: e.target.value })} aria-invalid={numBad.baseline ? true : undefined} aria-describedby={numBad.baseline ? "add-now-err" : undefined} />
          <input id="add-target" aria-label="Target" placeholder="Target" inputMode="decimal" value={extra.target} onChange={(e) => setExtra({ ...extra, target: e.target.value })} aria-invalid={numBad.target ? true : undefined} aria-describedby={numBad.target ? "add-target-err" : undefined} />
        </div>
      )}
      {numBad.baseline && <p id="add-now-err" className="small late" style={{ margin: 0 }}>Now: {numBad.baseline}</p>}
      {numBad.target && <p id="add-target-err" className="small late" style={{ margin: 0 }}>Target: {numBad.target}</p>}
      {kind === "option" && <input aria-label="Cost" placeholder="Cost, e.g. $3,500 to $4,200 estimate" value={extra.cost} onChange={(e) => setExtra({ ...extra, cost: e.target.value })} />}
      {costBad && <p className="small late" style={{ margin: 0 }}>{costBad}</p>}
      <div style={{ display: "flex", gap: "var(--sp-2)" }}>
        <button className="btn btn-primary" type="submit" disabled={!title.trim() || adding || (kind === "risk" && !risk.mitigation.trim())}>{adding ? "Adding…" : "Add"}</button>
        <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}


// Requirement priority, in MoSCoW order, and the short word each row shows
const PRIORITY = [["must", "must have"], ["should", "should have"], ["could", "nice to have"]] as const;
const PRIORITY_WORDS: Record<string, string> = { must: "must", should: "should", could: "nice" };
// A risk's likelihood and impact share three levels
type Level = "low" | "medium" | "high";
const LEVELS = [["low", "Low"], ["medium", "Medium"], ["high", "High"]] as const;


/** An unanswered discovery question answers in place: one short box, saved as the answer */
function Answer({ id, question, onSave }: { id: string; question: string; onSave: (text: string) => void }) {
  const [text, setText] = useState(() => answers.get(id) ?? "");
  return (
    <form className="answer" onSubmit={(e) => { e.preventDefault(); if (text.trim()) onSave(text.trim()); }}>
      <textarea aria-label={`Answer: ${question}`} placeholder="Answer in your own words. A real example helps most." value={text} onChange={(e) => { setText(e.target.value); if (e.target.value.trim()) answers.set(id, e.target.value); else answers.delete(id); }} rows={2} maxLength={2000} />
      {text.trim() && <button className="btn btn-primary btn-sm" type="submit">Save answer</button>}
    </form>
  );
}


/** A 1 to 5 bar; cost and effort are inverted so more bars always means better */
// Scores are 1 to 5 where 5 is always the better end; each shows as a plain word
const SCORE_WORDS = {
  Cost: ["Highest", "High", "Medium", "Low", "Lowest"],
  Quality: ["Basic", "Fair", "Good", "Very good", "Best"],
  Effort: ["Heaviest", "Heavy", "Medium", "Light", "Lightest"],
} as const;


/**
 * The written price split into what's paid once and what repeats, and a first year when both are
 * known. Only shown when the price reads cleanly (lib/cost.ts); the written price above stays the
 * terms, so this says what it assumes and leaves out
 */
function CostSplit({ cost }: { cost: string }) {
  const parts = parseCost(cost);
  // A one-time price alone is already written above it
  if (!parts?.recurring.length) return null;
  const year = firstYear(parts);
  const per = (r: Recurring) => `${money(r)} a ${r.per}`;
  return (
    <dl className="cost-split small">
      {parts.oneTime && <div><dt>One-time</dt><dd>{money(parts.oneTime)}</dd></div>}
      {parts.recurring.length > 0 && <div><dt>Recurring</dt><dd>{parts.recurring.map(per).join(" + ")}</dd></div>}
      {year && <div><dt>First year</dt><dd>{money(year)}<span className="muted"> · one-time plus 12 months, USD, before tax</span></dd></div>}
    </dl>
  );
}


/** One score as a word, with five bars where filled bars mean better */
function Meter({ label, value }: { label: keyof typeof SCORE_WORDS; value: number }) {
  const word = SCORE_WORDS[label][Math.min(5, Math.max(1, value)) - 1];
  return (
    <div className="meter">
      <span>{label}</span>
      <b className={value >= 4 ? "good" : value <= 2 ? "weak" : ""}>{word}</b>
      <span className="bar" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= value ? "on" : ""} />)}</span>
    </div>
  );
}


/**
 * One decision as it was agreed: the terms copied at approval, who approved and when. Older decisions
 * made before terms were copied say so plainly rather than showing today's option as the agreement
 */
function DecisionCard({ d, names, superseded }: { d: Item; names?: Map<string, string>; superseded?: boolean }) {
  const f = d.fields as { approvedBy?: string; approvedAt?: string; optionVersion?: number; approverName?: string; code?: string; initials?: string; reason?: string; signature?: { typedName: string; at: string; hash: string }; terms?: { title: string; body?: string; cost?: string; timeline?: string } };
  const by = f.approverName || names?.get(String(f.approvedBy)) || "a member";
  return (
    <div className={`decision${superseded ? " superseded" : ""}`} id={`item-${d.id}`}>
      <b>{d.title}</b>
      {Boolean(d.fields.adds) && <span className="tag" style={{ marginLeft: "var(--sp-2)" }}>added to the earlier approval</span>}
      {superseded && <span className="tag" style={{ marginLeft: "var(--sp-2)" }}>replaced by a later decision</span>}
      {/* The decision's code is for the record, so it sits in the tooltip rather than the line */}
      <div className="small muted" title={f.code ? `Decision ${f.code}` : undefined}>by {by} · {ago(String(f.approvedAt))}{f.code ? "" : ` · option version ${String(f.optionVersion)}`}{f.signature ? ` · signed "${f.signature.typedName}"` : ""}{f.initials ? ` · initialed ${f.initials} for items neon1 buys` : ""}</div>
      {f.terms ? (
        <div className="small" style={{ margin: "var(--sp-1) 0 0" }}>
          {(f.terms.cost || f.terms.timeline) && <div className="mono">Agreed: {[f.terms.cost, f.terms.timeline].filter(Boolean).join(" · ")}</div>}
          {f.terms.body && <div style={{ margin: "var(--sp-1) 0 0", whiteSpace: "pre-wrap" }}><Listed text={f.terms.body} /></div>}
          <PriceBasis terms={f.terms as Priced} />
        </div>
      ) : (
        <p className="small muted" style={{ margin: "var(--sp-1) 0 0" }}>Recorded before 1NEON kept approved terms, so only the option and version are on record.</p>
      )}
      {f.reason && <p className="small" style={{ margin: "var(--sp-1) 0 0" }}><b>Why it changed:</b> {f.reason}</p>}
      {d.body && <p className="small" style={{ margin: "var(--sp-1) 0 0" }}>Conditions: {d.body}</p>}
    </div>
  );
}


/**
 * The proposal strip above the options: the issued revision, where it stands (its price check, what
 * changed since, scope changes waiting), and its actions: read or download it, ask for a refresh, or for
 * neon1, issue the next revision. Earlier revisions stay listed, grayed, and open
 */
function ProposalStrip({ all, docs, path, project, decider }: { all: Item[]; docs: DocumentRecord[]; path: string; project: Project; decider: boolean }) {
  const { org, canWrite } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [issuing, setIssuing] = useState(false);
  const [note, setNote] = useState("");
  const issueDay = todayIn(org.timeZone);
  // The last day its prices can be approved: a month from today unless neon1 says otherwise
  const usual = plusDays(issueDay, PRICE_CHECK_DAYS);
  const [goodUntil, setGoodUntil] = useState(usual);
  const [busy, run] = useSubmit();
  const revs = revisions(all);
  const cur = revs.at(-1);
  const base = `/o/${org.slug}/projects/${project.key}`;
  const decided = cur && all.some((i) => i.kind === "decision" && i.fields.proposalId === cur.id);
  const stale = cur && !decided && priceCheckDue(cur.p, todayIn(org.timeZone));
  const changes = cur ? changedSince(cur.p, all) : undefined;
  const scopeAsks = all.filter((i) => i.kind === "request" && i.fields.scope === "yes" && !isFinished(i.status) && (!cur || i.createdAt > cur.p.issuedAt));
  const mayIssue = me.operator && canWrite && !project.ended;
  // A quick fix calls its one revision a quote, has no Word copy, and issues from the quote form
  const quick = isQuickFix(project);
  const word = quick ? "Quote" : "Proposal";
  const issue = () => run(async () => {
    try {
      const r = await api<Item>(`${path}/proposals`, { method: "POST", body: { note, goodUntil: goodUntil || undefined } });
      toast(`Issued ${r.title.replace(/-r/, " r")}`);
      setIssuing(false);
      setNote("");
      setGoodUntil(usual);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  });
  const askRefresh = () => run(async () => {
    try {
      await api(`${path}/proposals/${cur!.id}/refresh`, { method: "POST" });
      toast("neon1 is asked to refresh the prices");
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  });
  const docx = async () => {
    try {
      await downloadDocx(cur!.p, cur!.p.snapshot, org.slug, { fictional: DEMO ? FICTIONAL : undefined });
    } catch (e) {
      toast(problem(e));
    }
  };
  const named = (n: Item[]) => n.map((o) => o.title).join(", ");
  // Approved without a numbered proposal (agreed in person): the decision is the record, so there is no draft to issue
  // Nor once the project ended with nothing issued: nothing more will be
  if (!cur && (currentDecision(all).option || project.ended)) return null;
  return (
    <div className={`card proposal-strip${stale ? " faded" : ""}`} data-tour="proposal">
      {project.grew && <div className="small muted">Grew from a quick fix {dateLabel(project.grew.at)}{project.grew.name ? ` by ${project.grew.name}` : ""}.{project.grew.note ? ` ${project.grew.note}` : ""}</div>}
      {cur ? (
        <>
          <div><b>{word} {proposalRef(cur.p.number, cur.p.rev)}</b> <span className="small muted">issued {dateLabel(cur.p.issuedAt)}{cur.p.issuerName ? ` by ${cur.p.issuerName}` : ""} · estimates checked {dateLabel(cur.p.issuedAt)}, recheck after {dateLabel(cur.p.checkBy)}</span></div>
          {cur.p.note && <div className="small">What changed: {cur.p.note}</div>}
          {stale && !project.ended && <div className="small"><span className="tag warn">prices may have changed</span> Approval waits until neon1 refreshes the prices.{cur.p.refreshAsked ? ` ${cur.p.refreshAsked.name} asked for a refresh ${ago(cur.p.refreshAsked.at)}.` : ""}</div>}
          {changes?.any && <div className="small">Changed since r{cur.p.rev}{changes.edited.length ? `: ${named(changes.edited)} edited` : ""}{changes.added.length ? `${changes.edited.length ? ";" : ":"} ${named(changes.added)} added` : ""}{changes.removed.length ? `; ${changes.removed.map((o) => o.title).join(", ")} taken back` : ""}. {mayIssue ? "Issue the next revision to share it for approval." : "neon1 issues the next revision for approval."}</div>}
        </>
      ) : (
        quick
          ? <div><b>Quote</b> <span className="small muted">not issued yet. {mayIssue ? "Write the price, then Quote and issue. That freezes a numbered copy for the client to approve." : "neon1 issues the quote, then you approve it here."}</span></div>
          : <div><b>Proposal draft</b> <span className="small muted">not issued yet. {mayIssue ? "Issuing freezes a numbered copy the client approves from." : "Options can be read now and approved once neon1 issues it."}</span></div>
      )}
      {/* Edited copies the client (or neon1) filed against a revision, each comparable with it */}
      <MarkupList docs={docs} all={all} path={path} />
      {scopeAsks.length > 0 && <div className="small"><span className="tag warn">{scopeAsks.length} {scopeAsks.length === 1 ? "request changes" : "requests change"} the agreed scope</span> {mayIssue ? "Answer with the next revision." : "neon1 answers with the next revision."}</div>}
      <div className="acts">
        <Link className="btn btn-ghost btn-sm" to={`${base}/proposal${cur ? "" : "?draft=1"}`} {...NEW_TAB}>{cur ? `Read the ${word.toLowerCase()}` : "Preview the draft"} <ExternalLink size={14} aria-hidden="true" /></Link>
        {cur && !quick && <button type="button" className="btn btn-ghost btn-sm" onClick={() => void docx()}>Download Word</button>}
        {!quick && cur && mayIssue && (changes?.any || scopeAsks.length > 0 || stale) && <Link className="btn btn-ghost btn-sm" to={`${base}/proposal?draft=1`} {...NEW_TAB}>Preview r{cur.p.rev + 1} <ExternalLink size={14} aria-hidden="true" /></Link>}
        {!quick && mayIssue && (!cur || changes?.any || stale || scopeAsks.length > 0 || cur.p.refreshAsked) && <button type="button" className="btn btn-primary btn-sm" onClick={() => setIssuing(true)}>{cur ? `Issue r${cur.p.rev + 1}` : "Issue the proposal"}</button>}
        {stale && decider && !project.ended && cur && !cur.p.refreshAsked && <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void askRefresh()}>Ask neon1 to refresh</button>}
        {revs.length > 1 && <span className="small muted">Earlier: {revs.slice(0, -1).map((r, i) => <span key={r.id}>{i ? ", " : ""}<Link className="faded-link" to={`${base}/proposal?r=${r.p.rev}`} {...NEW_TAB}>r{r.p.rev}</Link></span>)}</span>}
      </div>
      <Dialog open={issuing} onClose={() => setIssuing(false)} label="Issue the proposal" title={cur ? `Issue revision ${cur.p.rev + 1}?` : "Issue the proposal?"} settingsHeader protectDraft>
        <p className="small muted">This freezes the proposal as it is now, gives every option an ID, and tells the client. Earlier revisions stay readable.</p>
        <fieldset><legend>Prices</legend>
          <label htmlFor="iss-good">Good until</label>
          <input id="iss-good" type="date" value={goodUntil} min={issueDay} max={plusDays(issueDay, PRICE_HOLD_MAX_DAYS)} onChange={(e) => setGoodUntil(e.target.value)} />
        </fieldset>
        <fieldset><legend>Issue note</legend>
          <label htmlFor="iss-note">What changed (optional)</label>
          <textarea id="iss-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} placeholder={cur ? "e.g. prices rechecked. Option B adds a scanner" : "e.g. first issue"} />
        </fieldset>
        {!all.some((i) => i.kind === "option" && (i.status === "proposed" || i.status === "approved")) && <p className="small">Share an option with the client first. Nothing can be issued yet.</p>}
        <div className="actions">
          <button className="btn btn-primary" disabled={busy || !all.some((i) => i.kind === "option" && (i.status === "proposed" || i.status === "approved"))} onClick={() => void issue()}>{busy ? "Issuing…" : "Issue"}</button>
          <button className="btn btn-ghost" onClick={() => setIssuing(false)}>Cancel</button>
        </div>
      </Dialog>
    </div>
  );
}


/** Options side by side: draft, shared for approval, approved; approving one from the issued revision records a decision */
function Options({ items, all, docs, path, project }: { items: Item[]; all: Item[]; docs: DocumentRecord[]; path: string; project: Project }) {
  const { org, access, canWrite } = useOrg();
  const me = useSession();
  const members = useMembers(org.id);
  const names = new Map(members.data?.map((m) => [m.userId, m.name || m.email]) ?? []);
  // Only the named decision maker (or, with none named, a client admin) sees Approve
  const decider = canApprove({ userId: me.user.id, operator: me.operator, strongSession: false }, access, project.people, isOwnOrg(org.slug)).ok;
  const deciders = approversOf(project.people).map((x) => names.get(x.userId) ?? "the decision maker");
  const approver = deciders.length ? deciders.join(" or ") : adminWords({ name: org.name, own: isOwnOrg(org.slug), operator: me.operator, members: members.data });
  const toast = useToast();
  const refresh = useRefresh(org.id);
  // The option waiting on approval, the conditions being typed, and initials when neon1 buys something
  const [approving, setApproving] = useState<Item>();
  const [conditions, setConditions] = useState("");
  // Why the decision changes, when one is already in force: required, signed, and kept with it
  const [reason, setReason] = useState("");
  const [sign, setSign] = useState<SignValue>({ typedName: "", consent: false });
  const signed = useAgreementSigned();
  const qc = useQueryClient();
  // A first-time client on a quick fix signs neon1's service agreement in the same dialog as the
  // approval: two calls, two signed records (the agreement first). Only an admin of the client signs
  // the agreement (the API says so too); anyone else keeps the usual link to read it
  const oneScreen = isQuickFix(project) && !signed && !me.operator && access === "admin";
  const [agreeRead, setAgreeRead] = useState(false);
  const [agree, setAgree] = useState<AgreeValue>(() => emptyAgree(org.name));
  // Why the agreement step failed, shown in the dialog (nothing is approved when it fails)
  const [agreeError, setAgreeError] = useState<string>();
  const agreement = useQuery({ queryKey: ["agreement", org.id], enabled: oneScreen && !currentDecision(all).decision, queryFn: () => api<{ edition: string; hash: string }>(`/t/${org.id}/agreement`) });
  // Which option the typed conditions belong to: reopening the same one keeps them (after a lost
  // reply, say), and another option starts blank
  const [draftFor, setDraftFor] = useState<string>();
  // The revision on screen when the approver began, sent with the approval: one issued since is read first
  const [readRev, setReadRev] = useState<string>();
  const startApprove = (o: Item) => { if (draftFor !== o.id) { setConditions(""); setReason(""); setSign({ typedName: "", consent: false }); setDraftFor(o.id); } setAgreeRead(false); setAgreeError(undefined); setReadRev(revisions(all).at(-1)?.id); setApproving(o); };
  // The option open in its panel (details, comments, and for neon1 the edit fields)
  const [openId, setOpenId] = useState<string>();
  const opened = items.find((o) => o.id === openId);
  // The issued revision options are approved from, and whether it's past its price check
  const cur = revisions(all).at(-1);
  const stale = cur && priceCheckDue(cur.p, todayIn(org.timeZone));
  const inRev = (o: Item) => cur?.p.snapshot.options.find((x) => x.id === o.id);
  // A quick fix: one quote, written and issued by neon1 in the compact form, approved like any option
  const quick = isQuickFix(project);
  const word = quick ? "Quote" : "Proposal";
  const mayQuote = quick && me.operator && canWrite && !project.ended && !currentDecision(all).decision;
  const needsMethod = quick && !isOwnOrg(org.slug) && !hasPayMethod(org) && !me.operator && items.some((o) => o.status === "proposed") && !currentDecision(all).decision;
  if (!items.length) return <>{mayQuote && <QuoteForm path={path} cur={cur} />}<GrowFix all={all} path={path} project={project} /><ProposalStripMaybe all={all} docs={docs} path={path} project={project} decider={decider} /></>;
  // After a decision, the other options can still be chosen instead, but quietly. Choosing one changes
  // the decision: the one in force is replaced and stays on record. Once the handover is accepted the
  // work is finished, and its decision stays
  const decided = items.some((o) => o.status === "approved");
  const live = decisionsInForce(all);
  const finished = !!project.ended || all.some((i) => i.kind === "handoff" && Boolean(i.fields.accepted));
  // An option an earlier change replaced: approved once, no longer the decision in force
  const isLive = (o: Item) => live.some((d) => d.fields.optionId === o.id);
  const replacedOpt = (o: Item) => o.status === "approved" && live.length > 0 && !isLive(o);
  const nameOf = (d: Item) => `${d.fields.code ? `${String(d.fields.code)} ` : ""}${d.title.replace(/^Approved: /, "")}`;
  // What approving the option on screen replaces: nothing when it adds a phase to what's approved
  const replaces = approving ? replacedBy(approving, all) : [];
  const inForce = replaces.at(-1);
  const adding = Boolean(approving) && live.length > 0 && !inForce;
  // What it was issued as adding to has since been replaced or revised
  const baseGone = (o: Item) => Boolean(o.fields.adds) && live.length > 0 && !live.some((d) => d.id === o.fields.adds);
  const addsPhase = (o: Item) => Boolean(o.fields.adds) && !replacedBy(o, all).length;
  // Move an option between draft, proposed, and declined
  const setStatus = async (o: Item, status: string) => {
    try {
      await api(`${path}/items/${o.id}`, { method: "PATCH", body: { version: o.version, status } });
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  // An approved option's revised copy still in the works (not yet approved in its place)
  const revisedBy = (o: Item) => all.find((i) => i.kind === "option" && i.fields.revises === o.id && i.status !== "approved" && i.status !== "declined");
  // A revised copy of the approved option: the same terms as a draft, opened for editing. The approved
  // one stays the decision until the client approves the copy in a new revision
  const revise = async (o: Item) => {
    // One revision for one press, however many times it is pressed
    if (revising.has(o.id)) return;
    revising.add(o.id);
    const f = OptionFields.parse(o.fields);
    try {
      const copy = await api<Item>(`${path}/items`, { method: "POST", body: { kind: "option", title: o.title.endsWith("(revised)") ? o.title : `${o.title} (revised)`.slice(0, 160), body: o.body, status: "draft", fields: { ...f, recommended: f.recommended, revises: o.id, adds: undefined } } });
      toast("Revision started. Edit the terms, share it, then issue the next revision for approval.");
      refresh();
      setOpenId(copy.id);
    } catch (e) {
      toast(problem(e));
      revising.delete(o.id);
    }
  };
  // Approve the exact version on screen; if it changed meanwhile, the API refuses and we say so
  const approve = async () => {
    // One signature at a time, so a second press can't send it again
    if (approveSent) return;
    approveSent = true;
    try { await signAndApprove(); } finally { approveSent = false; }
  };
  const signAndApprove = async () => {
    const o = approving;
    if (!o) return;
    // First-time client on one screen: sign the service agreement first, with the same typed name. If
    // that fails, nothing is approved and the dialog stays open with the reason
    if (oneScreen && agreement.data) {
      try {
        await api(`/t/${org.id}/agreement/sign`, { method: "POST", body: { edition: agreement.data.edition, hash: agreement.data.hash, typedName: sign.typedName.trim(), consent: agreeRead, ...agreeBody(agree) } });
        setAgreeError(undefined);
        // The organization's record carries the signature, which the approval checks
        await qc.invalidateQueries({ queryKey: ["org", org.id] });
      } catch (e) {
        setAgreeError(problem(e));
        return;
      }
    }
    setApproving(undefined);
    try {
      // A lost reply is never sent again: it says so and the page re-reads. Only "Confirm it's you" sends this once more (lib/api.ts)
      await api(`${path}/items/${o.id}/approve`, { method: "POST", body: { version: o.version, proposal: readRev, conditions, reason: inForce ? reason.trim() : "", signature: { typedName: sign.typedName.trim(), consent: sign.consent } } });
      toast(`${inForce ? "Changed to" : "Approved"}: ${inRev(o)?.code ?? ""} ${o.title}`);
      setDraftFor(undefined);
    } catch (e) {
      if (e instanceof HttpError && e.status === 409 && e.body.error === "conflict") toast("The proposal or that option changed since you opened it. Review it again, then approve.");
      else {
        // Closing "Confirm it's you" brings the signed form back as it was
        if (e instanceof HttpError && e.body.error === "fresh_auth_required") setApproving(o);
        toast(problem(e));
      }
    }
    refresh();
  };
  // Why a shared option can't be approved yet, in words, or undefined when it can
  const held = (o: Item) => {
    const snap = inRev(o);
    if (!cur) return quick ? "neon1 issues the quote before it can be approved" : "neon1 issues the proposal before an option can be approved";
    if (!snap) return `not in ${word} ${proposalRef(cur.p.number, cur.p.rev)} yet. neon1 adds it in the next revision`;
    if (snap.version !== o.version || baseGone(o)) return `changed since r${cur.p.rev}. neon1 issues the next revision`;
    if (stale) return "prices may have changed. Ask neon1 to refresh";
    return undefined;
  };
  // Why a replaced option can't be chosen again yet: its approval moved it past the issued revision,
  // so neon1 confirms it, with today's prices, in the next one
  const heldAgain = (o: Item) => {
    const snap = inRev(o);
    if (!cur || !snap || snap.version !== o.version) return "neon1 confirms it in the next revision of the proposal";
    if (stale) return "prices may have changed. Ask neon1 to refresh";
    if (o.fields.adds && live.length && !addsTo(o, all)) return "what it added to was replaced, so ask neon1 for a new option";
    return undefined;
  };
  const a = approving && OptionFields.parse(approving.fields);
  const aCode = approving && inRev(approving)?.code;
  const neon1Buys = a?.purchases.filter((x) => x.buyer === "neon1") ?? [];
  // A change, in money and hours, before it's signed: what was already invoiced for the decision in
  // force (it counts toward the new option), the hours logged so far, and the deposit asked now. The
  // same rules the API applies, so the dialog never promises a figure the invoice won't show
  const change = approving && a && inForce ? (() => {
    const next = { id: "next", title: approving.title, fields: { terms: a, supersedes: replaces.map((d) => d.id), code: aCode, ...(replaces.length < live.length && inForce.fields.adds ? { adds: inForce.fields.adds } : {}) } };
    const ids = lineage(next, all);
    const pool = all.filter((i) => !(i.kind === "invoice" && i.status === "draft" && i.fields.type === "deposit" && InvoiceFields.parse(i.fields).lines.some((l) => ids.has(l.ref ?? ""))));
    const price = priceOf(a);
    const invoiced = billedOn(next, pool);
    const deposit = depositLines(next, undefined, pool).reduce((n, l) => n + lineCents(l), 0);
    const ceiling = price?.kind === "fixed" ? price.totalCents : price?.highCents;
    const was = inForce.fields as { code?: string; approvedAt?: string; approverName?: string };
    return { was: replaces.map(nameOf).join(" and "), many: replaces.length > 1, when: String(was.approvedAt ?? "").slice(0, 10), by: was.approverName, price, invoiced, deposit, hours: hoursLogged(phaseItems(next, all)), over: ceiling !== undefined && invoiced > ceiling };
  })() : undefined;
  return (
    <>
      <ProposalStrip all={all} docs={docs} path={path} project={project} decider={decider} />
      {/* neon1 writes and issues a quick fix's quote here, until the client approves it */}
      {mayQuote && <QuoteForm key={items.find((o) => o.status === "draft" || o.status === "proposed")?.version} path={path} cur={cur} option={items.find((o) => o.status === "draft" || o.status === "proposed")} />}
      <GrowFix all={all} path={path} project={project} />
      {/* The one thing that stands between a decision maker and Approve, said before they press it */}
      {!signed && decider && !decided && items.some((o) => o.status === "proposed") && <AgreementNeeded />}
      {/* A quick fix is held on the saved card at handover and charged once neon1 issues the reviewed invoice, so one is saved before approving */}
      {needsMethod && <PayMethodCard id="quick-pay" lead="Nothing is taken until neon1 issues the final invoice, after you accept the fix." />}
      <div className="options">
        {items.map((o) => {
          // Fields are validated on read, so a malformed option can't break the board
          const f = OptionFields.parse(o.fields);
          const code = inRev(o)?.code;
          const why = o.status === "proposed" ? held(o) : undefined;
          return (
            <article key={o.id} id={`item-${o.id}`} className={`card option${f.recommended ? " rec" : ""}`}>
              <div className="card-head">
                <span style={{ display: "flex", gap: "var(--sp-1)", flexWrap: "wrap", alignItems: "center" }}>
                  {/* One quote has nothing to be recommended over, so a quick fix doesn't say it */}
                  {f.recommended && !quick && <span className="tag rec">recommended</span>}
                  {replacedOpt(o) ? <span className="tag" title="Approved once, then the decision changed to another option">replaced</span> : <span className={`tag${o.status === "approved" ? " client" : ""}`}>{STATUS_WORDS[o.status]?.toLowerCase() ?? o.status}</span>}
                  {f.adds && <span className="tag" title="What's already approved stays in force">adds to the work</span>}
                  {code && <span className="opt-code" title="This option's ID in the issued proposal">{code}</span>}
                </span>
                <DeleteItem item={o} path={path} label="Option" />
              </div>
              {/* Terms, assessment, and actions each start level across the options, however long one's terms run */}
              <div className="option-terms">
              <h4 aria-level={2}><button data-content="" type="button" className="item-open" onClick={() => setOpenId(o.id)}>{o.title}</button></h4>
              {/* The card shows the first paragraph; the panel and the proposal show every detail */}
              {o.body && <p className="small muted" style={{ marginTop: 0, whiteSpace: "pre-wrap" }}>{o.body.split(/\n\s*\n/)[0]}</p>}
              {/* Revised terms say what they change from the option they replace, so the client sees the difference at a glance */}
              {f.revises && (() => {
                const was = all.find((i) => i.id === f.revises);
                const diff = was ? termChanges(OptionFields.parse(was.fields), f, was, o) : [];
                return <div className="notice revised-terms"><p className="small" style={{ margin: 0 }}><b>Revised terms for {was ? `${inRev(was)?.code ?? ""} ${was.title}`.trim() : "an approved option"}.</b> {diff.length ? "What changes:" : "Nothing differs yet from the approved terms."}</p>{diff.length > 0 && <ul className="small" style={{ margin: "var(--sp-1) 0 0", paddingLeft: "var(--sp-4)" }}>{diff.map((d) => <li key={d}>{d}</li>)}</ul>}</div>;
              })()}
              {f.cost && <p className="mono small" style={{ margin: "0 0 var(--sp-2)" }}>{f.cost}{f.timeline ? ` · ${f.timeline}` : ""}{DEMO && <span className="tag" style={{ marginLeft: "var(--sp-1)" }}>illustrative</span>}</p>}
              {(f.hours || f.outsideCosts) && <p className="small muted" style={{ margin: "0 0 var(--sp-2)" }}>{[f.hours && `neon1's time: ${f.hours}${f.rateCents && f.pricing === "estimate" && !DEMO ? ` at ${wholeDollars(f.rateCents)} an hour` : ""}`, f.outsideCosts && `Paid directly: ${f.outsideCosts}`].filter(Boolean).join(" · ")}</p>}
              {f.purchases.length > 0 && <p className="small muted" style={{ margin: "0 0 var(--sp-2)" }}>To buy: {f.purchases.map((x) => `${x.name}${x.estimate ? ` (${x.estimate})` : ""}${x.buyer === "neon1" ? ", neon1 buys" : ""}`).join("; ")}</p>}
              <CostSplit cost={f.cost} />
              {/* The reason behind the recommendation, or when a different option is the better pick */}
              {f.why && <p className="small option-why"><b>{f.recommended ? "Why neon1 recommends it" : "When to pick it"}:</b> {f.why}</p>}
              {/* The price is never a bare number: what kind it is, the hours behind it, when it's paid */}
              <PriceBasis terms={f} />
              </div>
              {/* Cost, quality, and effort, scored so more bars is always better: neon1's own judgment.
                  A quick fix has one quote and nothing to compare it with, so it has no scores */}
              {!quick && isRated(f) && <div className="assess">
                <p className="assess-h">neon1's assessment</p>
                <Meter label="Cost" value={f.costScore} />
                <Meter label="Quality" value={f.qualityScore} />
                <Meter label="Effort" value={f.effortScore} />
              </div>}
              {/* The decision maker approves a proposed option of the issued revision; editors move drafts along */}
              <div className="option-acts">
                {o.status === "proposed" && decider && !why && !finished && <button className={`btn ${decided && !addsPhase(o) ? "btn-ghost" : "btn-primary"}`} disabled={needsMethod} onClick={() => startApprove(o)}>{f.revises && live.some((d) => d.fields.optionId === f.revises) ? "Approve the revised terms" : addsPhase(o) ? "Approve this addition" : decided ? "Choose this instead" : quick ? "Approve the quote" : "Approve this option"}</button>}
                {o.status === "proposed" && decider && !why && !finished && needsMethod && <span className="small muted">{access === "admin" ? "Save a card or bank account above first." : `An admin of ${org.name} saves a card or bank account first.`}</span>}
                {o.status === "proposed" && decider && why && !finished && <span className="small muted">Approval waits: {why}.</span>}
                {/* A replaced option can be chosen again, once neon1 confirms it in a fresh revision */}
                {replacedOpt(o) && decider && !finished && (heldAgain(o) ? <span className="small muted">Going back to it waits: {heldAgain(o)}.</span> : <button className="btn btn-ghost" onClick={() => startApprove(o)}>Go back to this option</button>)}
                {o.status === "proposed" && !decider && !decided && <span className="small muted">{approver ? `Waiting on ${approver}` : "Nobody can approve yet"}</span>}
                {/* Sharing an option and taking it back are neon1's to do; the client approves */}
                {canWrite && me.operator && o.status === "draft" && !quick && <button className="btn btn-ghost" onClick={() => void setStatus(o, "proposed")}>Share with client</button>}
                {canWrite && me.operator && o.status === "proposed" && <button className="btn btn-ghost" onClick={() => void setStatus(o, "draft")}>Back to draft</button>}
                {/* Terms change after approval (a smaller deposit, a new date): a revised copy goes out in the
                    next revision, and the client approves it in place of this one */}
                {canWrite && me.operator && isLive(o) && !finished && !revisedBy(o) && <button className="btn btn-ghost" onClick={() => void revise(o)}>Revise terms</button>}
                {revisedBy(o) && <span className="small muted">Revised terms: <button data-content="" type="button" className="linkish" onClick={() => setOpenId(revisedBy(o)!.id)}>{revisedBy(o)!.title}</button> ({STATUS_WORDS[revisedBy(o)!.status]?.toLowerCase() ?? revisedBy(o)!.status})</span>}
              </div>
              <OptionStory option={o} all={all} quick={quick} />
            </article>
          );
        })}
      </div>
      {/* What the scores mean, once for all the options */}
      {!quick && items.some((o) => isRated(OptionFields.parse(o.fields))) && <p className="small muted assess-rubric">
        <b>neon1's assessment</b>, from 1 to 5, where more filled bars is always better. <b>Cost</b>: the total cost. <b>Quality</b>: how fully it meets the agreed requirements. <b>Effort</b>: your team's effort to adopt and run it. The written price on each option is the price you'd accept{DEMO ? ". Every figure in this demo is illustrative" : ""}.
      </p>}
      {opened && <ItemPanel item={opened} label="Option" path={path} open onClose={() => setOpenId(undefined)} />}
      {/* Approval restates exactly what's being accepted, so nobody recalls terms from another screen */}
      <Dialog open={Boolean(approving)} onClose={() => setApproving(undefined)} label={quick ? "Approve the quote" : "Approve option"} title={inForce ? `Change to ${aCode ?? "this option"}?` : quick ? "Approve the quote?" : `Approve ${aCode ?? "this option"}?`} settingsHeader protectDraft>
        {approving && a && (
          <dl className="terms-list">
            <dt>{quick ? "The fix" : "Option"}</dt><dd><b>{approving.title}</b>{aCode && <span className="opt-code"> · {aCode}</span>}</dd>
            {cur && <><dt>From</dt><dd>{word} {proposalRef(cur.p.number, cur.p.rev)}, issued {dateLabel(cur.p.issuedAt)}</dd></>}
            <dt>Price</dt><dd>{a.cost || "not stated"}<CostSplit cost={a.cost} />{priceOf(a) && <div className="small muted">{priceMeaning(priceOf(a)!, !DEMO)}</div>}</dd>
            {/* After a change with money already invoiced, the change box below says what's asked now */}
            {priceOf(a) && !(change && change.invoiced > 0) && <><dt>When you pay</dt><dd>{paymentPlan(priceOf(a)!).map((l) => <div key={l}>{l}</div>)}</dd></>}
            {a.timeline && <><dt>Timeline</dt><dd>{a.timeline}</dd></>}
            {a.hours && <><dt>neon1's time</dt><dd>{a.hours}</dd></>}
            {a.outsideCosts && <><dt>Paid directly by you</dt><dd>{a.outsideCosts}</dd></>}
            {a.ifEndedEarly && <><dt>If it ends early</dt><dd>{a.ifEndedEarly}</dd></>}
            {a.purchases.length > 0 && <><dt>To buy</dt><dd>{a.purchases.map((x, i) => <div key={i}>{x.name}{x.estimate ? `, ${x.estimate}` : ""}: {x.buyer === "neon1" ? "neon1 buys it, paid back at cost" : "you buy it"}</div>)}</dd></>}
            {a.result && <><dt>Result to check</dt><dd>{a.result}</dd></>}
          </dl>
        )}
        {/* A further phase says what stays in force beside it */}
        {adding && (
          <div className="change-box">
            <p style={{ margin: "0 0 var(--sp-1)" }}><b>This adds to {live.map(nameOf).join(" and ")}</b>, which {live.length > 1 ? "stay" : "stays"} in force.</p>
            <p className="small" style={{ margin: 0 }}>Its price is on top of what you already approved, and it's invoiced on its own.</p>
          </div>
        )}
        {/* A change says what it replaces and what happens to the money before anyone signs */}
        {change && (
          <div className="change-box">
            <p style={{ margin: "0 0 var(--sp-1)" }}><b>This replaces {change.was}</b>{change.when ? `, approved ${dateLabel(change.when)}` : ""}{change.by ? ` by ${change.by}` : ""}. {change.many ? "Those decisions stay" : "That decision stays"} on record, marked replaced.</p>
            <ul className="small">
              <li>{change.invoiced > 0 ? `${dollars(change.invoiced)} already invoiced for it counts toward this option. Nothing is billed twice.` : "Nothing has been invoiced for it yet."}</li>
              {change.price?.kind === "estimate" && change.hours > 0 && <li>{hoursText(change.hours)} already logged count toward this option's hours, and its high end still caps the total.</li>}
              {change.price && <li>{change.deposit > 0 ? `Deposit asked now: ${dollars(change.deposit)}${change.invoiced > 0 ? ", the difference" : ""}.` : change.invoiced > 0 ? "No new deposit: what was already invoiced covers it." : "No deposit is asked."}</li>}
              {change.over && <li>Invoiced so far is more than this option costs. The difference comes back as a credit at handover.</li>}
              <li>Work already done stays on record. neon1 goes through the earlier option's open tasks and purchases with you before removing any.</li>
            </ul>
          </div>
        )}
        {inForce && (
          <fieldset><legend>Approval conditions</legend>
            <label htmlFor="why">Reason (required)</label>
            <textarea id="why" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000} placeholder="e.g. the move date came forward, so we need the smaller option first" />
          </fieldset>
        )}
        {!inForce && <fieldset><legend>Approval conditions</legend>
          <label htmlFor="cond">Conditions (optional)</label>
          <textarea id="cond" value={conditions} onChange={(e) => setConditions(e.target.value)} maxLength={2000} placeholder="e.g. only if the work happens after 6pm" />
        </fieldset>}
        {inForce && <fieldset><legend>Conditions</legend><label htmlFor="cond">Conditions (optional)</label>
          <textarea id="cond" value={conditions} onChange={(e) => setConditions(e.target.value)} maxLength={2000} placeholder="e.g. only if the work happens after 6pm" />
        </fieldset>}
        {neon1Buys.length > 0 && <p className="small">Signing also agrees that neon1 buys {neon1Buys.map((x) => x.name).join(" and ")} for you and is paid back at cost, with the receipt.</p>}
        {/* A first-time client on a quick fix reads and signs the agreement here, above the one name box */}
        {oneScreen && (
          <section className="notice agreement-inline" aria-labelledby="agree-h">
            <h3 id="agree-h" style={{ margin: "0 0 var(--sp-1)" }}>First, neon1's service agreement</h3>
            <p className="small" style={{ margin: "0 0 var(--sp-1)" }}>You sign it once for {org.name}, and it covers every project. In short:</p>
            <ul className="small" style={{ margin: "0 0 var(--sp-1)", paddingLeft: "var(--sp-4)" }}>
              <li>Each approved quote fixes the scope and price of that work.</li>
              <li>Invoices are due in 15 days. Paying doesn't depend on, or count as, accepting the work, and what neon1 makes for you is yours once you've paid.</li>
              <li>You review the work within 10 business days of handover, and silence never counts as acceptance.</li>
              <li>Either of us can end the agreement with 14 days' written notice.</li>
            </ul>
            <p className="small" style={{ margin: "0 0 var(--sp-1)" }}><a href={`${BASE_PATH}/o/${org.slug}/agreement`} target="_blank" rel="noopener noreferrer">Read the full agreement (opens in a new tab)</a></p>
            <AgreeFields id="approve-agree" value={agree} onChange={setAgree} />
            <label className="sign-consent">
              <input type="checkbox" checked={agreeRead} onChange={(e) => setAgreeRead(e.target.checked)} /> I have read neon1's service agreement{agreement.data ? `, edition ${agreement.data.edition},` : ""} and agree to it for {org.name}.
            </label>
            {agreeError && <p className="small warn-text" role="alert" style={{ margin: "var(--sp-1) 0 0" }}>The agreement was not signed, so nothing was approved. {agreeError}</p>}
          </section>
        )}
        {signed || oneScreen ? <SignBox id="approve-sign" value={sign} onChange={setSign} /> : <AgreementNeeded />}
        <p className="small muted">{inForce ? "Signing replaces the decision in force with this option's scope and price under your service agreement. 1NEON keeps both decisions, your reason, and your signature. None of it can be edited afterwards." : `Signing approves ${quick ? "this quote's" : "this option's"} scope and price under your service agreement. 1NEON keeps a copy of these terms with your signature, who signed and when. None of it can be edited afterwards.`} Invoices follow as the {word.toLowerCase()} says.</p>
        {oneScreen && agreement.isError && <p className="small warn-text" role="alert">The service agreement didn't load, so this can't be signed yet. <button data-content="" type="button" className="linkish" onClick={() => void agreement.refetch()}>Try again</button></p>}
        <div className="actions">
          <button className="btn btn-primary" disabled={(!signed && !(oneScreen && agreeRead && agreeReady(agree) && agreement.data)) || !signReady(sign) || (Boolean(inForce) && reason.trim().length < 3)} onClick={() => void approve()}>{inForce ? `Sign and change to ${aCode ?? ""}` : quick ? (oneScreen ? "Sign both and approve the quote" : "Sign and approve the quote") : `Sign and approve ${aCode ?? ""}`}</button>
          <button className="btn btn-ghost" onClick={() => setApproving(undefined)}>Cancel</button>
        </div>
      </Dialog>
    </>
  );
}

/** An option's history from the records: added, each revision it was issued in, approved and signed,
 * replaced, revised, and billed. Folded, with the latest moment in its summary */
/** What revised terms change from the option they replace, one line each: "Deposit up front: 20%, was 50%" */
type OptionFieldsT = ReturnType<typeof OptionFields.parse>;
function termChanges(was: OptionFieldsT, now: OptionFieldsT, wasItem: Item, nowItem: Item): string[] {
  const out: string[] = [];
  const say = (label: string, a: string | undefined, b: string | undefined) => { if ((a ?? "") !== (b ?? "")) out.push(b ? `${label}: ${b}${a ? `, was ${a}` : ""}` : `${label}: removed (was ${a})`); };
  const pct = (x?: number) => `${x ?? 50}%`;
  if (was.depositPercent !== now.depositPercent && pct(was.depositPercent) !== pct(now.depositPercent)) say("Deposit up front", pct(was.depositPercent), pct(now.depositPercent));
  say("Price", was.cost, now.cost);
  say("Timeline", was.timeline, now.timeline);
  say("neon1's time", was.hours, now.hours);
  if (!DEMO && was.rateCents !== now.rateCents) say("Hourly rate", was.rateCents === undefined ? undefined : wholeDollars(was.rateCents), now.rateCents === undefined ? undefined : wholeDollars(now.rateCents));
  say("Paid directly", was.outsideCosts, now.outsideCosts);
  say("If it ends early", was.ifEndedEarly, now.ifEndedEarly);
  say("Target result", was.result, now.result);
  const buys = (f: OptionFieldsT) => f.purchases.map((x) => `${x.name}${x.estimate ? ` (${x.estimate})` : ""}`).join("; ");
  say("To buy", buys(was) || undefined, buys(now) || undefined);
  if (wasItem.title.trim() !== nowItem.title.replace(/\s*\(revised\)\s*$/, "").trim()) out.push(`Name: ${nowItem.title}`);
  if (wasItem.body.trim() !== nowItem.body.trim()) out.push("The description is reworded (open it to read)");
  return out;
}

// An option's history across revisions
function OptionStory({ option, all, quick = false }: { option: Item; all: Item[]; quick?: boolean }) {
  // A quick fix's history names its revisions as quotes, as the rest of its screens do
  const moments = optionHistory(option, all).map((m) => (quick ? { ...m, text: m.text.replace(/\bProposal (\d)/g, "Quote $1") } : m));
  if (moments.length < 2) return null;
  const last = moments.at(-1)!;
  return (
    <details className="history option-story n1-fold n1-more">
      <summary><span>History · {last.text.split(". Why:")[0]}, {dateLabel(last.at)}</span></summary>
      <ol className="story">
        {moments.map((m, i) => <li key={i} className={`is-${m.tone}`}><time dateTime={m.at}>{new Date(m.at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time><span>{m.text}</span></li>)}
      </ol>
    </details>
  );
}

/** With no options shared yet, the strip shows only once there's a revision to talk about */
function ProposalStripMaybe(props: { all: Item[]; docs: DocumentRecord[]; path: string; project: Project; decider: boolean }) {
  return revisions(props.all).length ? <ProposalStrip {...props} /> : null;
}


/**
 * Grow into a project, for neon1 on an open quick fix that turned out bigger. It stays the same project
 * (key, quote, signature, hours, history) and takes a type, its lanes, and the full proposal. The approved
 * quote holds until the client approves a revised proposal
 */
function GrowFix({ all, path, project }: { all: Item[]; path: string; project: Project }) {
  const { org, canWrite } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [busy, run] = useSubmit();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<string>("tech_support");
  const [note, setNote] = useState("");
  if (!me.operator || !canWrite || growRefusal(project, all, stagesFor(org, project))) return null;
  const decided = Boolean(currentDecision(all).decision);
  const grow = () => run(async () => {
    try {
      await api(`${path}/grow`, { method: "POST", body: { version: project.version, type, note } });
      toast(decided ? "Now a project. Revise terms on the quote, then issue the next revision." : revisions(all).length ? "Now a project. Change the options, then issue the next revision." : "Now a project. Add options and issue the proposal.");
      setOpen(false);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  });
  return (
    <div className="small muted grow-fix" style={{ margin: "0 0 var(--sp-3)" }}>
      Bigger than a quick fix? <button data-content="" type="button" className="linkish" onClick={() => setOpen(true)}>Grow into a project</button>
      <Dialog open={open} onClose={() => setOpen(false)} label="Grow into a project">
        <h2>Grow {project.key} into a project?</h2>
        <p className="small muted">{project.key} keeps its quote, signature, hours, and history, and gets a full proposal with no hour cap. {decided ? "The approved quote holds until the client approves a revised one." : "The client approves the proposal you issue."}</p>
        <label htmlFor="grow-type">Type</label>
        <select id="grow-type" value={type} onChange={(e) => setType(e.target.value)}>
          {SERVICE_TYPES.map((t) => <option key={t} value={t}>{templateById(t).name}</option>)}
        </select>
        <label htmlFor="grow-note">Why (optional)</label>
        <textarea id="grow-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} placeholder="e.g. the print server has to be replaced" />
        <div className="actions">
          <button className="btn btn-primary" disabled={busy} onClick={() => void grow()}>{busy ? "Growing…" : "Grow into a project"}</button>
          <button className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
        </div>
      </Dialog>
    </div>
  );
}

/**
 * Quote and issue, for neon1 on a quick fix: what the fix is, and its price as hours at a rate (never
 * billed past the high end) or a fixed amount, with nothing up front. One press writes the quote onto
 * the project's one option and issues the revision the client approves from. Once issued it folds to a
 * line with Change the quote; a quote past its price check opens again, to be issued afresh
 */
function QuoteForm({ path, cur, option }: { path: string; cur?: ReturnType<typeof revisions>[number]; option?: Item }) {
  const { org } = useOrg();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [busy, run] = useSubmit();
  const f = option ? OptionFields.parse(option.fields) : undefined;
  // Issued as it stands, and within its price check: nothing to do until neon1 wants to change it
  const issued = Boolean(cur && option && cur.p.snapshot.options.some((x) => x.id === option.id && x.version === option.version));
  const stale = Boolean(cur && priceCheckDue(cur.p, todayIn(org.timeZone)));
  const [open, setOpen] = useState(!issued || stale);
  const [title, setTitle] = useState(option?.title ?? "The fix");
  const [body, setBody] = useState(option?.body ?? "");
  const [pricing, setPricing] = useState<"estimate" | "fixed">(f?.pricing === "fixed" ? "fixed" : "estimate");
  const [rate, setRate] = useState(f?.rateCents ? String(f.rateCents / 100) : "");
  const [low, setLow] = useState(String(f?.hoursLow ?? QUICK_FIX_HOURS.low));
  const [high, setHigh] = useState(String(f?.hoursHigh ?? QUICK_FIX_HOURS.high));
  const [price, setPrice] = useState(f?.pricing === "fixed" && priceOf(f)?.kind === "fixed" ? String((priceOf(f) as { totalCents: number }).totalCents / 100) : "");
  const [timeline, setTimeline] = useState(f?.timeline ?? "");
  // The typed numbers ("$150", "1,200") as numbers; NaN for text that isn't one, undefined for blank
  const num = (v: string) => { const n = optionalNumber(v.replace(/[$,\s]/g, "")); return n.ok ? n.value : NaN; };
  const q: Omit<QuoteInput, "title" | "body" | "note"> & { title: string } = pricing === "fixed"
    ? { title, pricing, priceCents: Math.round((num(price) ?? 0) * 100), timeline }
    : { title, pricing, rateCents: Math.round((num(rate) ?? 0) * 100), hoursLow: num(low), hoursHigh: num(high), timeline };
  // What's wrong with it, in words, before it's sent: the same rules the API applies
  const problemText = !title.trim() ? "Name the fix."
    : pricing === "fixed" ? (!(num(price)! > 0) ? "Give the fixed price." : undefined)
    : !(num(rate)! > 0) ? "Give the hourly rate."
    : !(num(high)! > 0) || !(num(low)! > 0) ? "Give the fewest and the most hours."
    : num(low)! > num(high)! ? "The fewest hours can't be more than the most."
    : num(high)! > QUICK_FIX_MAX_HOURS ? `A quick fix is up to ${QUICK_FIX_MAX_HOURS} hours. For more, grow it into a project.`
    : undefined;
  // The price as the client will read it, worked out the way the API will write it
  const preview = problemText ? undefined : priceOf(quoteFields(q));
  const send = () => run(async () => {
    try {
      const r = await api<{ issued: Item }>(`${path}/quote`, { method: "POST", body: { ...q, title: title.trim(), body, optionId: option?.id, version: option?.version } });
      toast(`Issued ${r.issued.title.replace(/^Proposal/, "Quote")}. The client can approve it now.`);
      setOpen(false);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  });
  if (!open) {
    return (
      <p className="small muted" id="quote" style={{ margin: "0 0 var(--sp-3)" }}>
        The quote is issued and waiting on the client. <button data-content="" type="button" className="linkish" onClick={() => setOpen(true)}>Change the quote</button>
      </p>
    );
  }
  return (
    <form className="card quote-form" id="quote" style={{ display: "grid", gap: "var(--sp-3)", marginBottom: "var(--sp-4)" }} onSubmit={(e) => { e.preventDefault(); if (!problemText) void send(); }}>
      <h3 style={{ margin: 0 }}>{cur ? "Change the quote" : "Quote and issue"}</h3>
      <div><label htmlFor="q-title">The fix</label><input id="q-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} placeholder="e.g. Fix the front desk printer" /></div>
      <div><label htmlFor="q-body">What neon1 will do (optional)</label><textarea id="q-body" rows={2} value={body} onChange={(e) => setBody(e.target.value)} maxLength={8000} placeholder="e.g. reinstall the driver and set the printer up again on the office network" /></div>
      {/* Hours at a rate (capped at the high end) or one fixed price */}
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", gap: "var(--sp-4)", flexWrap: "wrap" }}>
        <legend className="small" style={{ marginBottom: "var(--sp-1)" }}>Price</legend>
        <label style={{ display: "flex", gap: "var(--sp-1)", alignItems: "center" }}><input type="radio" name="q-pricing" checked={pricing === "estimate"} onChange={() => setPricing("estimate")} /> Estimate: hours at a rate</label>
        <label style={{ display: "flex", gap: "var(--sp-1)", alignItems: "center" }}><input type="radio" name="q-pricing" checked={pricing === "fixed"} onChange={() => setPricing("fixed")} /> Fixed price, for a small, well-defined job</label>
      </fieldset>
      {pricing === "estimate" ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(6.875rem, 1fr))", gap: "var(--sp-3)" }}>
          <div><label htmlFor="q-rate">Rate an hour ($)</label><input id="q-rate" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} placeholder="e.g. 150" /></div>
          <div><label htmlFor="q-low">Fewest hours</label><input id="q-low" inputMode="decimal" value={low} onChange={(e) => setLow(e.target.value)} /></div>
          <div><label htmlFor="q-high">Most hours</label><input id="q-high" inputMode="decimal" value={high} onChange={(e) => setHigh(e.target.value)} /></div>
        </div>
      ) : (
        <div style={{ maxWidth: "13.75rem" }}><label htmlFor="q-price">Fixed price ($)</label><input id="q-price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="e.g. 450" /></div>
      )}
      <div style={{ maxWidth: "20rem" }}><label htmlFor="q-when">When (optional)</label><input id="q-when" value={timeline} onChange={(e) => setTimeline(e.target.value)} maxLength={80} placeholder="e.g. this week" /></div>
      {/* The price as the client will see it, and that nothing is asked up front */}
      <p className="small" role="status" style={{ margin: 0 }}>
        {preview ? <><b>{priceLine(preview)}</b>. {preview.kind === "estimate" ? `Billed for the hours worked, never past ${wholeDollars(preview.highCents)}, ` : "Billed "}once the client accepts the fix. Nothing up front.</> : <span className="muted">{problemText}</span>}
      </p>
      <div className="actions">
        <button className="btn btn-primary" type="submit" disabled={busy || Boolean(problemText)}>{busy ? "Issuing…" : cur ? "Issue the new quote" : "Quote and issue"}</button>
        {cur && issued && !stale && <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>}
      </div>
    </form>
  );
}


/**
 * A purchase in Execute: what, the estimate and actual cost, who buys it, the agreement when neon1 buys,
 * and its receipt. Bought or installed without a receipt is flagged, not blocked
 */
function PurchaseRow({ item, path, project, receipts, onStatus }: { item: Item; path: string; project: Project; receipts: DocumentRecord[]; onStatus: (status: string) => void }) {
  const { org, access, canWrite } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [open, setOpen] = useState(false);
  const [initials, setInitials] = useState("");
  const f = PurchaseFields.parse(item.fields);
  const decider = canApprove({ userId: me.user.id, operator: me.operator, strongSession: false }, access, project.people, isOwnOrg(org.slug), f.amount).ok;
  const ready = receipts.filter((d) => d.uploaded);
  const needsReceipt = (item.status === "bought" || item.status === "done") && !receipts.length;
  const unagreed = f.buyer === "neon1" && !f.agreed && item.status !== "cancelled";
  const waitsOnAgreement = unagreed && !project.ended;
  const agree = async () => {
    try {
      await api(`${path}/items/${item.id}/agree`, { method: "POST", body: { version: item.version, initials } });
      toast(`Agreed: neon1 buys ${item.title}`);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  return (
    <div className="item" id={`item-${item.id}`}>
      <span className="item-lead" />
      <div>
        <button data-content="" type="button" className={`item-open title${item.status === "done" ? " is-done" : ""}`} onClick={() => setOpen(true)}>{item.title}</button>
        <div className="purchase-meta">
          {f.estimate && <span className="muted">Estimate {f.estimate}</span>}
          {f.actual && <span>Paid {f.actual}{f.vendor ? ` at ${f.vendor}` : ""}</span>}
          <span className={`tag${f.buyer === "neon1" ? " warn" : ""}`}>{f.buyer === "neon1" ? "neon1 buys, paid back at cost" : "you buy"}</span>
          {f.from && <span className="opt-code">{f.from}</span>}
          {f.agreed && <span className="small muted">Agreed by {f.agreed.name} ({f.agreed.initials}), {dateLabel(f.agreed.at)}</span>}
          {unagreed && project.ended && <span className="small muted">Not agreed before the project ended</span>}
          {needsReceipt && <span className="tag warn">receipt missing</span>}
          {ready.map((d) => <span key={d.id} className="tag client">{d.name}</span>)}
        </div>
        <ApprovalHistory item={item} />
        {waitsOnAgreement && decider && (
          <form className="line" onSubmit={(e) => { e.preventDefault(); if (initials.trim()) void agree(); }}>
            <label className="small" htmlFor={`ini-${item.id}`}>Your initials to agree neon1 buys it, paid back at cost:</label>
            <input id={`ini-${item.id}`} value={initials} onChange={(e) => setInitials(e.target.value.toUpperCase())} maxLength={8} style={{ width: "5rem" }} autoComplete="off" />
            <button className="btn btn-ghost" disabled={!initials.trim()}>Sign with initials</button>
          </form>
        )}
        {waitsOnAgreement && !decider && <p className="small muted" style={{ margin: "var(--sp-1) 0 0" }}>Waiting on the decision maker's initials before neon1 buys it.</p>}
        <div className="file-ask"><UploadButton target={{ layer: "execution", projectId: item.projectId, itemId: item.id }} label={receipts.length ? "Add another receipt" : "Attach the receipt"} className="btn btn-ghost btn-sm" /></div>
      </div>
      <span className="item-meta">
        <span className="item-facts">
        {canWrite ? (
          <select aria-label={`Where ${item.title} stands`} value={item.status} onChange={(e) => onStatus(e.target.value)} className="sel-sm">
            {/* Waiting for initials, it can only be dropped */}
            {(project.ended && f.buyer === "neon1" && item.status === "cancelled" ? ["cancelled"] : unagreed && item.status === "open" ? ["open", "cancelled"] : ["open", "bought", "done", "returned", "cancelled"]).map((s) => <option key={s} value={s}>{statusWord("purchase", s)}</option>)}
          </select>
        ) : <span className="tag">{statusWord("purchase", item.status)}</span>}
        </span>
        <DeleteItem item={item} path={path} label="Purchase" />
      </span>
      <ItemPanel item={item} label="Purchase" path={path} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}


/** Under a handover step: who accepted it and when, or Accept for the decision maker */
function Accept({ item, path, project }: { item: Item; path: string; project: Project }) {
  const { org, access } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);
  const [sign, setSign] = useState<SignValue>({ typedName: "", consent: false });
  const f = HandoffFields.safeParse(item.fields);
  const accepted = f.success ? f.data.accepted : undefined;
  if (accepted) return <p className="accepted-note">Accepted by {accepted.name}, {dateLabel(accepted.at)}{accepted.note ? `: ${accepted.signature ? accepted.note.replace(/[.\s]+$/, "") : accepted.note}` : ""}{accepted.signature ? `, signed "${accepted.signature.typedName}"` : ""}{accepted.quote && <span className="accepted-quote">“{accepted.quote.text}” {accepted.quote.mayQuote ? "neon1 may quote this, without names." : "Not for publishing."}</span>}</p>;
  const decider = canApprove({ userId: me.user.id, operator: me.operator, strongSession: false }, access, project.people, isOwnOrg(org.slug)).ok;
  // A step already ticked waits for the one signature under the list; this accepts a step that isn't
  // done yet, on its own, which also marks it done
  // A cancelled step is never put to the client
  if (!decider || isFinished(item.status)) return null;
  // After an ending with nothing handed over, an unfinished step has nothing to accept
  if (project.ended && !project.handover) return null;
  const accept = async () => {
    try {
      const r = await api<{ held?: string }>(`${path}/items/${item.id}/accept`, { method: "POST", body: { version: item.version, note, signature: { typedName: sign.typedName.trim(), consent: sign.consent } } });
      toast(r.held === "held" ? "Accepted. The price is held on your card until neon1 sends the final invoice." : `Accepted: ${item.title}`);
      setOpen(false);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  return open ? (
    <form className="accept-form" onSubmit={(e) => { e.preventDefault(); if (signReady(sign)) void accept(); }}>
      <input aria-label="What you checked (optional)" placeholder="What you checked (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
      <SignBox id={`accept-${item.id}`} value={sign} onChange={setSign} />
      <div className="line">
        <button className="btn btn-primary btn-sm" disabled={!signReady(sign)}>Sign and accept</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  ) : <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>Check it and accept</button>;
}


/**
 * Under the handover steps, for the decision maker: once every step is done, one signature accepts
 * them all (each step keeps its own signed record). Until then it says how many steps are left
 */
function AcceptHandover({ steps, measures, path, project }: { steps: Item[]; measures: Item[]; path: string; project: Project }) {
  const { org, access } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [note, setNote] = useState("");
  // The steps as they stood when the form was opened. The signature is for these, also when the page refreshes under it
  const [signing, setSigning] = useState<{ id: string; version: number }[]>();
  const [busy, setBusy] = useState(false);
  const [quote, setQuote] = useState<QuoteValue>({ text: "", mayQuote: false });
  const [sign, setSign] = useState<SignValue>({ typedName: "", consent: false });
  const waiting = steps.filter((i) => !i.fields.accepted);
  const left = steps.filter((i) => !isFinished(i.status)).length;
  const decider = canApprove({ userId: me.user.id, operator: me.operator, strongSession: false }, access, project.people, isOwnOrg(org.slug)).ok;
  if (!steps.length || !waiting.length) return steps.length ? <p className="accepted-note handover-all">The handover is accepted: every step is signed for.</p> : null;
  // A measure with a starting number is taken again before the handover, so the result is a before and after
  const again = me.operator ? measures.filter((m) => { const f = MetricFields.safeParse(m.fields); return f.success && f.data.baseline !== undefined && !f.data.readings.length; }) : [];
  if (again.length) return <p className="small muted handover-all">Measure again before handover: {again.map((m) => m.title).join(", ")}. <Link to={`/o/${org.slug}/projects/${project.key}/observation`}>Add the reading</Link></p>;
  if (!decider) return null;
  // A quick fix's one step is the fix itself, and accepting it says so in those words
  const quick = isQuickFix(project);
  if (left && project.ended) return null;
  if (left) return <p className="small muted handover-all">{quick ? "When neon1 marks it fixed, check it and accept it here with one signature." : steps.length === 1 ? "When the step is done, you can accept the handover with one signature." : <>When all {steps.length} steps are done, you can accept the handover with one signature. {left} to go.</>}</p>;
  const accept = async () => {
    setBusy(true);
    try {
      const r = await api<{ held?: string }>(`${path}/handover/accept`, { method: "POST", once: true, body: { steps: signing, note, quote: quoteInput(quote), signature: { typedName: sign.typedName.trim(), consent: sign.consent } } });
      toast(r.held === "held" ? "Accepted. The price is held on your card until neon1 sends the final invoice." : "Handover accepted");
      setSigning(undefined);
    } catch (e) {
      // The steps changed: close the form and clear the signature, so the current ones are read before signing again
      if (clashed(e)) {
        setSigning(undefined);
        setSign({ typedName: "", consent: false });
      }
      toast(problem(e));
    }
    setBusy(false);
    refresh();
  };
  return (
    <div className="handover-all card">
      {quick
        ? <p style={{ margin: 0 }}><b>neon1 says it's fixed.</b> Check that it works, then accept it with one signature.{hasPayMethod(org) && !(project.ended && !project.handover) && <> Accepting holds the price on {heldOn(org)} until neon1 sends the final invoice.</>}</p>
        : <p style={{ margin: 0 }}><b>Every step is done.</b> Accept the handover with one signature: it signs for {waiting.length === steps.length ? (steps.length === 1 ? "the one step" : `all ${steps.length} steps`) : `the ${waiting.length} ${waiting.length === 1 ? "step" : "steps"} not yet accepted`}, {project.ended ? "each step on its own record." : "and neon1 prepares the final invoice."}</p>}
      {signing ? (
        <form className="accept-form" onSubmit={(e) => { e.preventDefault(); if (signReady(sign) && !busy) void accept(); }}>
          <input aria-label="What you checked (optional)" placeholder="What you checked (optional)" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
          <QuoteFields id="accept-handover" value={quote} onChange={setQuote} />
          <SignBox id="accept-handover" value={sign} onChange={setSign} />
          <div className="line">
            <button className="btn btn-primary btn-sm" disabled={!signReady(sign) || busy}>{quick ? "Sign and accept the fix" : "Sign and accept the handover"}</button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSigning(undefined)}>Cancel</button>
          </div>
        </form>
      ) : <div className="actions" style={{ marginTop: "var(--sp-2)" }}><button type="button" className="btn btn-primary btn-sm" onClick={() => setSigning(waiting.map(({ id, version }) => ({ id, version })))}>{quick ? "Accept the fix" : "Accept the handover"}</button></div>}
    </div>
  );
}


/** A small trash button on a row or card: deletes after the same are-you-sure as the item's panel.
 * Shown only to people who may delete it (see useMayDelete) */
function DeleteItem({ item, path, label }: { item: Item; path: string; label: string }) {
  const may = useMayDelete(item);
  const remove = useDeleteItem(path);
  if (!may) return null;
  return <span className="item-delete"><Act icon={Trash2} label="Delete" tone="danger" title={`Delete ${item.title}`} run={() => void remove(item, label)} /></span>;
}
