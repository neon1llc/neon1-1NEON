// apps/web/src/pages/workspace.tsx - Home inside an organization: the greeting with the View menu, and
// the cards on an arrangeable grid. By default Home shows three things: what needs you, what's coming up,
// and each project's latest update, plus the setup and suggestion cards while they apply. Everything else
// (overdue and blocked, projects at a glance, by layer, numbers, quick links, who's away, recent
// activity, the charts, the guide) is offered under View, in four groups: To do, Movement, Visuals,
// Shortcuts. Every organization offers the same cards, each with its own empty state. Each card has its
// own preset sizes and shows more as it grows (components/home-grid.tsx).


import { GuideCard, KeepCard, NextStep, ProspectNote } from "../components/prospect.tsx";
import { KIND_LAYER, LAYERS as LAYER_KEYS } from "@1neon/domain/src/plain.ts";
import type { ItemKind } from "@1neon/domain";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CircleCheck, CircleHelp, FilePlus2, FileUp, Folder, FolderPlus, Kanban, ListTodo, MessageSquare, PenLine, Play, Receipt, Settings, UserPlus } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router";
import { LinksCard, wantsLinks } from "../components/links-card.tsx";
import { ComingUp } from "../components/coming-up.tsx";
import { Loading, Problem, Stale } from "../components/reads.tsx";
import { useHelp } from "../components/help.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { ago, gist, Arr, Changes, dateLabel, daysLate, Due, Health, layerName, layerSlug, useToast } from "../components/ui.tsx";
import type { Project } from "@1neon/domain";
type HealthT = Project["health"];
import { api } from "../lib/api.ts";
import { problem, useMembers } from "../lib/hooks.ts";
import { calendarRead, insightsRead, needsInsights, workspaceRead } from "../lib/home-reads.ts";
import { noun } from "../lib/plural.ts";
import { failureOf, hidesData, read } from "../lib/reads.ts";
import type { Me } from "../lib/types.ts";
import { FaceForm, faceAskDismissed, setFaceAsk } from "../components/org-face.tsx";
import { HomeGrid, type Counts, type Tile } from "../components/home-grid.tsx";
import { HomeViews, type Group, type ViewRow } from "../components/home-views.tsx";
import { HomeWait, keepBoxes, keptBoxes, measureBoxes, firstRowBoxes } from "../components/home-wait.tsx";
import { useHomeLayout } from "../lib/home-layout.ts";
import { atLeast, compact, presetOf, reconcile, tidy, COLS, type Breakpoint, type Size } from "@neon1llc/portal/card-grid";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { dayName, dueSummary, groupNeeds } from "../lib/needs.ts";
import { caughtUp, lateElsewhere, projectNews } from "../lib/attention.ts";
import { Act } from "../components/act.tsx";
import { useOrg, useSession } from "../lib/context.ts";
import "../styles/split/home-public-work.css";
import "../styles/split/home.css";


// The words and icon for each kind of thing waiting on someone
const ACTION = {
  pay: { label: "See and pay", icon: Receipt },
  issue: { label: "Check it", icon: Receipt },
  choose: { label: "Compare options", icon: CircleCheck },
  approve: { label: "Review and approve", icon: PenLine },
  accept: { label: "Review and accept", icon: PenLine },
  review: { label: "Review it", icon: CircleCheck },
  answer: { label: "Answer it", icon: Receipt },
  upload: { label: "Upload file", icon: FileUp },
  do: { label: "Open", icon: ListTodo },
} as const;

// Preset sizes, rows of 24px (heights are written in steps of 40px rows and scaled): S small, M medium,
// T tall, L large, W wide, B a bar across the page. Each card has its own set for the wide grid (12
// columns) and for a phone (4 columns), each preset with its own layout: more detail as it grows, the
// vital part as it shrinks. The first is the card's default; the smallest and largest bound a free resize
const sz = (key: string, w: number, h: number): Size => ({ key, w, h: Math.round(h * 1.4) });
const none: Counts = { urgent: 0, suggested: 0, general: 0 };
const cnt = (urgent = 0, suggested = 0, general = 0): Counts => ({ urgent, suggested, general });
const RANK: Record<Group, number> = { todo: 0, movement: 1, visuals: 2, shortcuts: 3 };
type Keep = { free: boolean; held?: boolean; deleteOn?: string };

// The charts' numbers (GET /t/:tid/insights)
interface Charts {
  projects: number;
  byHealth: Record<string, number>;
  weeks: { week: string; done: number }[];
  // doneUnknown: finished before completion times were recorded (absent from older API versions)
  work: { open: number; overdue: number; onTime: number; late: number; doneUnknown?: number };
  decisions: { count: number; avgDays: number | null };
  measures: { count: number; reached: number };
}
// Health words and their colors, in the order people read them
const HEALTH = [
  ["on_track", "On track", "var(--ok)"],
  ["at_risk", "At risk", "var(--amber)"],
  ["off_track", "Off track", "var(--red)"],
  ["not_started", "Not assessed", "var(--muted)"],
] as const;

/** One card Home can show: what it is, where it groups in the View menu, what a hidden one holds */
interface Card extends Omit<Tile, "sizes"> {
  // Presets for the wide grid (12 columns) and for a phone (4 columns), each designed for its width
  sizes: Record<Breakpoint, Size[]>;
  group: Group;
  when: boolean;
  // Offered in View but off until someone turns it on
  off?: boolean;
  // Repeats what another card already shows, so its counts don't make the View button say "!"
  mirror?: boolean;
  // Holds one card over another now, so outside Arrange it is as tall as both: capped, only the last would shrink, down to its title
  stacked?: boolean;
  // A card put away somewhere of its own (the profile, or this browser) says whether it shows and how to toggle
  shown?: boolean;
  toggle?: (show: boolean) => void;
}


// The organization's home
export function WorkspacePage() {
  const { org, summary, canWrite, canAdmin: admin, prospect } = useOrg();
  // Inviting and admin steps wait until neon1 and a new account are working together
  const canAdmin = admin && !prospect;
  const me = useSession();
  const help = useHelp();
  const qc = useQueryClient();
  const toast = useToast();
  const base = `/o/${summary.slug}`;
  // ?needs=all is the View all list: every waiting action (bounded by the API), not just the preview
  const [params] = useSearchParams();
  const showAll = params.get("needs") === "all";
  // Counts, waiting items, and activity in one call, refreshed every 30 seconds
  const ws = useQuery({ ...workspaceRead(org.id, showAll), refetchInterval: 30_000 });
  // The same reads Next step and the account card make (shared cache), so Home knows whether they have anything to show
  const asked = useQuery({ queryKey: ["requests", org.id], queryFn: () => read<{ projects: { decided?: boolean; outline?: { missing: unknown[] } }[]; assessment?: { sentAt?: string } }>(`/t/${org.id}/requests`, { projects: "array" }), enabled: canWrite && !me.operator });
  // The calendar's month in view, shared with Coming up, for what's overdue and due this week
  const cal = useQuery({ ...calendarRead(org.id), refetchInterval: 60_000 });
  // A layout saved only in this browser can also turn on charts
  const { hash } = useLocation();
  const { layout, change } = useHomeLayout(me, org.id);
  const showCharts = needsInsights(layout.shown, hash);
  const charts = useQuery({ ...insightsRead<Charts>(org.id), enabled: showCharts });
  // Adding a chart from View should leave the rest of the grid in place while its numbers load
  const [chartAddedIn, setChartAddedIn] = useState<string>();
  const keep = useQuery({ queryKey: ["keep", org.id], queryFn: () => read<Keep>(`/t/${org.id}/keep`, {}), enabled: prospect && !me.operator });
  useTopBar(<Trail full={<>{org.name}</>} short={org.name} />, [org.name]);
  const c = ws.data?.counts;
  const first = (me.user.name || "").split(" ")[0];
  // Home's "Where to find your business" ask, until it's answered or put away
  const [faceSkipped, setFaceSkipped] = useState(() => faceAskDismissed(org.id));
  const [arranging, setArranging] = useState(false);
  // The grid's width decides its columns: 12 with room, 4 on a phone or a narrow window
  const wrap = useRef<HTMLDivElement>(null);
  // A window this narrow can't hold the wide grid, so a phone starts on its own rather than drawing the other first
  const [bp, setBp] = useState<Breakpoint>(() => (window.innerWidth < 720 ? "narrow" : "wide"));
  const [wrapW, setWrapW] = useState(0);
  // How far the grid's top is above the screen's bottom when Home opens, for the wait's height (home-wait.tsx)
  const [fold, setFold] = useState(0);
  // Counts show once every read behind them has answered, so no badge flashes a wrong number first
  // (answered either way: a read that failed shows its card's own empty or problem line, never an endless wait)
  const ready = !ws.isPending && !cal.isPending && (!showCharts || chartAddedIn === org.id || !charts.isPending) && (!(canWrite && !me.operator) || !asked.isPending) && (!(prospect && !me.operator) || !keep.isPending);
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    // Set before the first paint, so a phone never shows the wide layout first
    const fit = () => setBp(el.clientWidth >= 720 || el.clientWidth === 0 ? "wide" : "narrow");
    fit();
    // The width and height below are for the wait alone: with the cards here, setting them would draw all of Home again
    if (ready) {
      const ro = new ResizeObserver(fit);
      ro.observe(el);
      return () => ro.disconnect();
    }
    setWrapW(el.clientWidth);
    // (by layout offsets, since the page's entrance rise moves the box a few pixels while it plays)
    let top = 0;
    for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
    setFold(Math.max(0, (window.visualViewport?.height ?? window.innerHeight) - top));
    const ro = new ResizeObserver(([e]) => { setBp((e?.contentRect.width ?? 0) >= 720 ? "wide" : "narrow"); setWrapW(el.clientWidth); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ready]);

  // Setup steps, each ticked off by the real state; the card goes once all are done
  const steps = [
    { done: me.user.tour === "done", label: "Take the 1-minute tour", act: <Act icon={Play} label="Start" run={help.welcomeTour} /> },
    ...(canWrite ? [{ done: !c || c.projects + (c.archived ?? 0) > 0, label: "Start your first project", act: <Link to={`${base}/projects/new`}>Start</Link> }] : []),
    ...(canAdmin ? [{ done: !c || (c.team ?? c.people) > 1, label: "Invite your team", act: <Link to={`${base}/people`}>Invite</Link> }] : []),
    ...(canAdmin ? [{ done: Boolean(me.factors?.any), label: "Add a second step for admin actions", act: <Link to="/me#security">Add</Link> }] : []),
  ];
  const setupLeft = steps.filter((s) => !s.done).length;
  // Setup is for a new organization: once the tour, a project, and the team are done, a missing second
  // step alone doesn't keep the card (the profile's Security asks for it)
  const settingUp = steps.some((s) => !s.done && !s.label.startsWith("Add a second step"));
  // The true count of waiting actions; the list may be a preview of it (older APIs sent no total)
  const n = ws.data?.waitingTotal ?? ws.data?.waiting.length ?? 0;
  const shown = ws.data?.waiting.length ?? 0;
  const glance = ws.data?.glance ?? [];
  const late = glance.filter((g) => g.overdue > 0 || g.blocked > 0);
  // Delivery uses the same overdue rule as each project's glance. Blocked work alone isn't overdue
  const deliveryOverdue = showCharts && charts.data ? charts.data.work.overdue : late.reduce((n, g) => n + g.overdue, 0);
  const lateCount = late.reduce((t, g) => t + g.overdue + g.blocked, 0);
  // A failure with nothing to show (or one that hides what was shown) replaces the cards, so no card
  // claims "all caught up" or "no activity" for data that never arrived
  const blocked = ws.isError && (!ws.data || hidesData(failureOf(ws.error)));
  const nextList = (asked.data?.projects ?? []).filter((p) => !p.decided);
  const k = keep.data;
  // This week on the calendar: work that's mine and open is a suggestion, events and targets are to know
  const today = cal.data?.today ?? new Date().toISOString().slice(0, 10);
  const weekEnd = new Date(Date.parse(today + "T12:00:00Z") + 7 * 86_400_000).toISOString().slice(0, 10);
  const week = (cal.data?.entries ?? []).filter((e) => !e.done && e.date >= today && e.date <= weekEnd);
  // Everything late, as the calendar's own Overdue counts it: earlier months, then this one
  const calOverdue = (cal.data?.overdue?.length ?? 0) + (cal.data?.entries ?? []).filter((e) => e.overdue && !e.done).length;
  const calCounts = cnt(calOverdue, week.filter((e) => e.source === "work" && e.mine).length, week.filter((e) => e.source !== "work").length);
  const waiting = ws.data?.waiting ?? [];
  // Late work the reader does not own (a neon1 target, someone else's task): listed apart, never "all caught up"
  const elsewhere = lateElsewhere(cal.data, lateCount, waiting);
  // Who each late row is with, by name (never an email address in a list)
  const members = useMembers(org.id);
  const ownerName = (id?: string) => (id ? members.data?.find((m) => m.userId === id)?.name : undefined);
  const clear = caughtUp({ loaded: Boolean(ws.data), calendarLoaded: Boolean(cal.data), waiting: n, late: Math.max(elsewhere.count, calOverdue) });
  const due = bp === "narrow" || shown < n ? { late: 0, week: 0 } : dueSummary(waiting, today);
  const lateBy = (w: (typeof waiting)[number]) => daysLate(w.dueDate, false, today);
  const pressing = waiting.filter((w) => w.overdue || w.failed || lateBy(w) > 0).length;
  const outlineTips = nextList.filter((p) => (p.outline?.missing.length ?? 0) > 0).length;
  const health = (h: string) => glance.filter((g) => !g.closed && g.health === h).length;
  const recentActs = (ws.data?.activity ?? []).filter((a) => Date.now() - Date.parse(a.at) < 86_400_000).length;
  const daysLeft = k?.deleteOn ? Math.ceil((Date.parse(k.deleteOn) - Date.now()) / 86_400_000) : undefined;

  // A profile flag the View menu flips (the guide and the links card are put away on the profile)
  const flag = (field: "guide" | "linksCard") => async (show: boolean) => {
    try {
      const cur = qc.getQueryData<Me>(["me"]) ?? me;
      const user = await api<Me["user"]>("/me", { method: "PATCH", body: { version: cur.user.version, [field]: show ? "shown" : "hidden" } });
      if (user) qc.setQueryData<Me>(["me"], (m) => (m ? { ...m, user } : m));
    } catch (e) {
      toast(problem(e));
    }
  };

  // Every card this person could have here, in default reading order
  // Until a card's read answers, its likely answer stands (Next step and the account card shown, Get started only
  // before the tour), so the wait shows the cards that will come
  const cards: Card[] = [
    // A free account with drafts and nothing waiting leads with them, not with an empty list
    { id: "needs", title: "Needs you", group: "todo", when: !(prospect && ws.data && n === 0 && elsewhere.count === 0 && nextList.length > 0), words: ["late", "waiting", ""], counts: cnt(pressing, Math.max(0, n - pressing)),
      sizes: { wide: [sz("M", 6, 7), sz("S", 3, 4), sz("L", 6, 14), sz("W", 12, 7)], narrow: [sz("M", 4, 9), sz("S", 2, 5), sz("L", 4, 14)] }, body: (v) => needsYou(v) },
    { id: "next", title: "Next step", group: "todo", stacked: prospect && nextList.length > 0, when: canWrite && !me.operator && (prospect || asked.isPending || nextList.length > 0 || Boolean(asked.data?.assessment)),
      // A client has no outline to finish: the number is the projects that can be sent, not work to do
      words: ["", "to do", prospect ? "to read" : "eligible"], counts: cnt(0, !prospect ? 0 : nextList.length ? outlineTips : 1, !prospect ? nextList.length : asked.data?.assessment ? 1 : 0),
      sizes: { wide: [sz("L", 6, 11), sz("M", 6, 8), sz("W", 12, 8)], narrow: [sz("M", 4, 13), sz("L", 4, 18)] }, body: () => <NextStep orgId={org.id} slug={summary.slug} prospect={prospect} /> },
    { id: "keep", title: "Your account", group: "todo", when: prospect && !me.operator && (keep.isPending || Boolean(k?.free && !k.held && k.deleteOn)),
      counts: daysLeft !== undefined && daysLeft <= 7 ? cnt(1) : cnt(0, 0, 1),
      sizes: { wide: [sz("M", 6, 5), sz("T", 4, 7), sz("W", 12, 3)], narrow: [sz("M", 4, 6), sz("T", 4, 8)] }, body: () => <KeepCard orgId={org.id} slug={summary.slug} canKeep={canWrite} /> },
    { id: "late", title: "Overdue and blocked", group: "todo", when: true, off: true, mirror: true,
      words: ["overdue", "blocked", ""], counts: cnt(late.reduce((t, g) => t + g.overdue, 0), late.reduce((t, g) => t + g.blocked, 0)),
      sizes: { wide: [sz("S", 3, 4), sz("M", 6, 5), sz("T", 4, 8), sz("W", 12, 5)], narrow: [sz("S", 2, 5), sz("M", 4, 6), sz("T", 4, 9)] }, body: (v) => overdue(v) },
    { id: "coming", title: "Coming up", group: "movement", when: true, words: ["overdue", "yours", "to know"], long: true, counts: calCounts,
      sizes: { wide: [sz("L", 6, 13), sz("W", 12, 13)], narrow: [sz("L", 4, 18)] }, body: () => <ComingUp tid={org.id} base={base} /> },
    { id: "updates", title: "Project updates", group: "movement", when: true, counts: cnt(0, 0, ws.data?.updates?.length ?? 0),
      sizes: { wide: [sz("M", 6, 7), sz("T", 4, 9), sz("L", 6, 11), sz("W", 12, 7)], narrow: [sz("T", 4, 9), sz("L", 4, 13)] }, body: () => projectUpdates() },
    { id: "face", title: "Where to find your business", group: "todo", when: admin && !me.operator && !org.place && !org.link, counts: cnt(0, 1),
      shown: !faceSkipped, toggle: (show) => { setFaceAsk(org.id, show); setFaceSkipped(!show); },
      sizes: { wide: [sz("M", 6, 8), sz("W", 12, 6)], narrow: [sz("M", 4, 11)] }, body: () => <FaceForm ask onDone={() => setFaceSkipped(true)} /> },
    { id: "links", title: "Add your links", group: "todo", when: !me.user.linkedin && !me.user.businessLinkedin && !me.user.website, counts: cnt(0, 1),
      shown: wantsLinks(me), toggle: flag("linksCard"),
      sizes: { wide: [sz("M", 6, 3), sz("S", 3, 4)], narrow: [sz("M", 4, 4), sz("S", 2, 6)] }, body: () => <LinksCard me={me} /> },
    { id: "setup", title: "Get started", group: "todo", when: ws.data ? settingUp : me.user.tour !== "done", words: ["", "left", ""], counts: cnt(0, setupLeft),
      sizes: { wide: [sz("M", 6, 5), sz("T", 4, 6), sz("W", 12, 3)], narrow: [sz("M", 4, 7)] }, body: () => getStarted() },
    { id: "guide", title: "Get to know 1NEON", group: "shortcuts", when: !me.operator, counts: none,
      // On for a new account until hidden; for everyone else, off until turned on
      shown: prospect ? me.user.guide !== "hidden" : me.user.guide === "shown", toggle: flag("guide"),
      sizes: { wide: [sz("M", 6, 8), sz("T", 4, 10), sz("W", 12, 5)], narrow: [sz("M", 4, 11)] }, body: () => <GuideCard me={me} prospect={prospect} /> },
    { id: "glance", title: "Projects at a glance", group: "visuals", when: true, off: true, mirror: true, words: ["off track", "at risk", ""], counts: cnt(health("off_track"), health("at_risk")),
      sizes: { wide: [sz("M", 6, 7), sz("T", 4, 8), sz("L", 6, 11), sz("W", 12, 7)], narrow: [sz("T", 4, 9), sz("L", 4, 14)] }, body: (v) => atGlance(v) },
    { id: "layers", title: "Projects by phase", group: "visuals", when: true, off: true, counts: none,
      sizes: { wide: [sz("S", 3, 4), sz("M", 6, 4), sz("B", 12, 3)], narrow: [sz("S", 2, 5), sz("M", 4, 4)] }, body: (v) => byLayer(v) },
    { id: "stats", title: "Numbers", group: "visuals", when: true, off: true, counts: none,
      sizes: { wide: [sz("B", 12, 2), sz("M", 6, 4), sz("S", 3, 6)], narrow: [sz("M", 4, 6), sz("S", 2, 8)] }, body: (v) => numbers(v) },
    { id: "quick", title: "Quick links", group: "shortcuts", when: true, off: true, counts: none,
      sizes: { wide: [sz("S", 3, 6), sz("M", 6, 5), sz("B", 12, 2), sz("L", 6, 9)], narrow: [sz("S", 2, 8), sz("M", 4, 7), sz("L", 4, 12)] }, body: (v) => quickLinks(v) },
    { id: "away", title: "Away this week", group: "movement", when: true, off: true, words: ["", "", "away"], counts: cnt(0, 0, ws.data?.away?.length ?? 0),
      sizes: { wide: [sz("S", 3, 4), sz("M", 6, 4)], narrow: [sz("S", 2, 5), sz("M", 4, 5)] }, body: () => awayWeek() },
    { id: "activity", title: "Activity log", group: "movement", when: true, off: true, words: ["", "", "today"], counts: cnt(0, 0, recentActs),
      sizes: { wide: [sz("M", 6, 8), sz("T", 4, 12), sz("L", 6, 12), sz("W", 12, 8)], narrow: [sz("M", 4, 10), sz("T", 4, 12), sz("L", 4, 15)] }, body: (v) => recent(v) },
    { id: "pace", title: "Finished per week", group: "visuals", when: true, off: true, counts: none,
      sizes: { wide: [sz("M", 6, 6), sz("W", 12, 6)], narrow: [sz("L", 4, 8)] }, body: () => pace() },
    { id: "health", title: "Project health", group: "visuals", when: true, off: true, mirror: true, words: ["off track", "at risk", ""], counts: cnt(health("off_track"), health("at_risk")),
      sizes: { wide: [sz("M", 6, 4), sz("S", 3, 5)], narrow: [sz("M", 4, 5)] }, body: () => healthBar() },
    { id: "delivery", title: "Delivery", group: "visuals", when: true, off: true, mirror: true, words: ["overdue", "", ""], counts: cnt(deliveryOverdue),
      sizes: { wide: [sz("M", 6, 4), sz("B", 12, 2)], narrow: [sz("M", 4, 6)] }, body: (v) => delivery(v) },
  ];
  const offered = cards.filter((x) => x.when);
  const isShown = (x: Card) => x.shown ?? (x.off ? (layout.shown ?? []).includes(x.id) : !layout.hidden.includes(x.id));
  const visible = offered.filter(isShown);
  // A card's size bounds it and anything more scrolls inside it (the page keeps scrolling past it). A card
  // the person hasn't placed fits its content, up to its tallest preset; a placed one keeps the size it was given
  // (each card's height as the grid measured it; the grid redraws itself when one changes)
  const fitH = useRef<Record<string, number>>({});
  const need = (id: string) => fitH.current[`${bp}.${id}`];
  const tallest = (x: Card) => Math.max(...x.sizes[bp].map((s) => s.h));
  // No card is taller than the section area (the window less the top bar and the phone tab bar), so a card's own scroll
  // always fits on screen beside the page's. Two cards in one place (`stacked`) are the exception. A row is 24px plus the
  // grid gap (.hg in styles/entry/home.css)
  const [winH, setWinH] = useState(() => window.visualViewport?.height ?? window.innerHeight);
  useEffect(() => {
    const vv = window.visualViewport;
    const on = () => setWinH(vv?.height ?? window.innerHeight);
    (vv ?? window).addEventListener("resize", on);
    return () => (vv ?? window).removeEventListener("resize", on);
  }, []);
  const topH = bp === "wide" ? 64 : 60, gapPx = bp === "wide" ? 16 : 12;
  const capRows = Math.max(6, Math.floor((winH - topH * (bp === "wide" ? 1 : 2) - 32 + gapPx) / (24 + gapPx)));
  const placed = () => compact(reconcile(layout[bp], visible.map((x) => {
    const s = x.sizes[bp][0]!;
    const h = need(x.id);
    return { id: x.id, w: s.w, h: h === undefined ? s.h : Math.min(h, tallest(x)) };
  }), COLS[bp]).map((c) => {
    const x = visible.find((v) => v.id === c.id)!, h = need(c.id);
    return { ...c, h: x.stacked && h !== undefined && !arranging && !isFree(x) ? h : Math.min(c.h, capRows) };
  }));
  // A finger needs 44px of each of the calendar's seven days (382px of card: the days, their gaps, the insets), so on a
  // touch screen a calendar placed narrower than that is drawn wider. Arranging shows the sizes as saved
  // When that takes more than half the grid (an upright iPad), nothing fits beside it, so every card takes the full row
  const cellsNow = () => {
    const cells = placed();
    if (bp !== "wide" || arranging || !matchMedia("(pointer: coarse)").matches) return cells;
    const drawn = atLeast(cells, "coming", 382, wrap.current?.clientWidth ?? 0, gapPx, COLS[bp]);
    return drawn !== cells && (drawn.find((c) => c.id === "coming")?.w ?? 0) > COLS[bp] / 2 ? compact(cells.map((c) => ({ ...c, x: 0, w: COLS[bp] }))) : drawn;
  };
  // A saved size that is one of the card's presets fits its content; any other was dragged by hand and is kept
  const isFree = (x: Card) => { const c = layout[bp]?.find((k) => k.id === x.id); return Boolean(c) && !presetOf(c!, x.sizes[bp]); };

  const setShown = (id: string, show: boolean) => {
    const x = offered.find((y) => y.id === id);
    if (x?.toggle) x.toggle(show);
    else if (x?.off) change((l) => ({ ...l, shown: show ? [...new Set([...(l.shown ?? []), id])] : (l.shown ?? []).filter((h) => h !== id) }));
    else change((l) => ({ ...l, hidden: show ? l.hidden.filter((h) => h !== id) : [...new Set([...l.hidden, id])] }));
  };
  // A link to a hidden card (#card-pace from search, #next-step from a notification) shows it again
  useEffect(() => {
    const id = hash.startsWith("#card-") ? hash.slice(6) : ({ "#next-step": "next", "#first-read": "next", "#coming-up": "coming", "#activity": "activity", "#insights": "pace", "#away": "away" } as Record<string, string>)[hash];
    const x = id ? offered.find((y) => y.id === id) : undefined;
    if (x && !isShown(x)) setShown(x.id, true);
  }, [hash]); // eslint-disable-line react-hooks/exhaustive-deps

  // Once Home settles, where each card sits is kept for this browser, so the next wait fills the same boxes
  const titleOf = (id: string) => cards.find((x) => x.id === id)?.title ?? "";
  useEffect(() => {
    if (!ready || blocked || arranging) return;
    const save = () => { const g = wrap.current?.querySelector<HTMLElement>(":scope > .hg:not(.hg-wait)"); if (g?.clientWidth) keepBoxes(org.id, measureBoxes(g, bp, g.clientWidth, titleOf)); };
    const t = window.setTimeout(save, 800);
    addEventListener("pagehide", save);
    return () => { window.clearTimeout(t); removeEventListener("pagehide", save); };
  });
  const rows: ViewRow[] = offered.map((x) => ({ id: x.id, title: x.title, group: x.group, shown: isShown(x), counts: x.counts ?? none, mirror: x.mirror }));
  // Tidy up: urgent cards first, then suggested, then the rest; cards holding urgent items lead their group
  const rank = (id: string) => { const x = offered.find((y) => y.id === id); return x ? RANK[x.group] * 2 - ((x.counts?.urgent ?? 0) > 0 ? 1 : 0) : 9; };

  function needsYou(view: string): ReactNode {
    // Small shows the count and the most pressing item; larger sizes list them, in two columns across the page
    const small = view === "S";
    // Work assigned to me that is late or due within a week, ahead of the heads; those rows leave the heads below, and the
    // rest of my work (later, no date) stays where it was
    const mine = small ? [] : ws.data?.assigned?.rows ?? [];
    const mineIds = new Set(mine.map((x) => x.itemId));
    const total = ws.data?.assigned?.total ?? 0;
    const only = ws.data?.assigned?.projects.length === 1 ? ws.data.assigned.projects[0] : undefined;
    // Under small heads by when, only those that hold something; a lone "No date" needs no head
    const groups = groupNeeds(small ? waiting : waiting.filter((w) => !mineIds.has(w.itemId)), today);
    const heads = !(groups.length === 1 && groups[0]!.when === "none") || mine.length > 0;
    // Late leads the card, ahead of work that only falls due soon
    const lateRows = groups.filter((g) => g.when === "late"), rest = groups.filter((g) => g.when !== "late");
    // One row: what waits, where it is, when, and the link that opens it
    const row = (w: (typeof waiting)[number]) => {
      const a = ACTION[w.action] ?? ACTION.do;
      const layer = KIND_LAYER[w.kind as ItemKind] ?? "needs";
      // A choice opens the options side by side; anything else opens the item itself
      const to = w.action === "choose" ? `${base}/projects/${w.projectKey}/needs#options`
        : w.action === "pay" || w.action === "answer" ? `${base}/projects/${w.projectKey}/invoices/${w.itemId}`
        : w.action === "issue" ? `${base}/projects/${w.projectKey}/execute#billing`
        : w.action === "accept" ? `${base}/projects/${w.projectKey}/normalize`
        : w.action === "review" ? `${base}/projects/${w.projectKey}/execute#contract`
        : w.action === "approve" ? `${base}/projects/${w.projectKey}/${layerSlug(layer)}#${w.kind === "change" ? "changes" : "purchases"}`
        : w.itemId.startsWith("quiet-") ? `${base}/projects/${w.projectKey}/updates#status`
        : w.itemId.startsWith("read-") ? `${base}/projects/${w.projectKey}/needs`
        : w.itemId.startsWith("resume-") ? `${base}/projects/${w.projectKey}/execute#contract`
        : `${base}/projects/${w.projectKey}/${layerSlug(layer)}#item-${w.itemId}`;
      const title = w.action === "choose" ? (w.count === 1 ? "Review 1 option" : `Choose one of ${w.count} options`) : w.title;
      // A button names the verb only when it says more than Open; the row itself is the press target
      const verb = a.label !== "Open";
      return (
        <li key={w.itemId}>
          <a.icon size={18} aria-hidden="true" className="todo-ico" />
          <span className="todo-t">{title}<small><span className="mono">{w.projectKey}</span><span className="todo-pn" title={w.projectName}>{w.projectName}</span>{w.dueDate && <span className="todo-due"><span className="todo-dot">· </span>due <Due date={w.dueDate} late={lateBy(w)} /></span>}</small></span>
          <Link className="todo-go" to={to} aria-label={`${a.label}: ${title}`}>
            {verb && <span className="todo-verb btn btn-ghost btn-sm" aria-hidden="true">{a.label}</span>}
            <Arr dir="right" className="todo-arr" />
          </Link>
        </li>
      );
    };
    const group = (g: (typeof groups)[number]) => (
      <Fragment key={g.when}>
        {heads && <h3 className={`todo-when w-${g.when}`}>{g.label}</h3>}
        <ul className="todo">
          {g.rows.map(row)}
        </ul>
      </Fragment>
    );
    return (
      <section className={`card needs v-${view}`} data-tour="needs-you" aria-busy={ws.isPending}>
        <h2 className="section-h">Needs you{ws.data && shown < n && !small && <small>showing {shown} of {n}</small>}</h2>
        {clear && <p className="empty-line"><Check size={18} aria-hidden="true" /> You're all caught up.</p>}
        {ws.data && n === 0 && !clear && elsewhere.count > 0 && <p className="muted">Nothing waits on you.</p>}
        {small && n > 0 ? (
          <p className="big-count"><b>{n}</b> {n === 1 ? "item waits" : "items wait"} on you{ws.data?.waiting[0] && <small>{ws.data.waiting[0].title}{lateBy(ws.data.waiting[0]) > 0 && `, ${lateBy(ws.data.waiting[0])}d late`}</small>}</p>
        ) : (
          <div className="todo-groups">
            {lateRows.map(group)}
            {mine.length > 0 && (
              <>
                <h3 className="todo-when">Assigned to you</h3>
                <ul className="todo">{mine.map((x) => row({ ...x, action: "do" }))}</ul>
                {total > mine.length && (only || !(shown < n || showAll)) && <p className="small">{only ? <Link to={`${base}/projects/${only}/work?assignee=${me.user.id}`}>See all {total} in Work</Link> : <Link to="?needs=all">See all {total}</Link>}</p>}
              </>
            )}
            {rest.map(group)}
          </div>
        )}
        {elsewhere.count > 0 && (small ? <p className="muted small">{elsewhere.count} late in your projects</p> : (
          <div className="todo-groups late-elsewhere">
            <h3 className="todo-when w-late">Project delays</h3>
            {elsewhere.rows.length === 0 ? <p className="muted small">{elsewhere.count} late or blocked in your projects.</p> : (
              <ul className="todo">
                {elsewhere.rows.slice(0, view === "M" ? 3 : 8).map((r) => (
                  <li key={r.key}>
                    <span className="todo-t">{r.projectKey ? <Link to={`${base}/projects/${r.projectKey}`}>{r.title}</Link> : r.title}<small>{r.projectKey && <span className="mono">{r.projectKey}</span>}<span className="todo-due">{r.projectKey && <span className="todo-dot">· </span>}{r.target ? "target " : ownerName(r.personId) ? `${ownerName(r.personId)}, ` : ""}<Due date={r.date} late={daysLate(r.date, false, today)} /></span></small></span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        {/* A preview says so and leads to the rest; the full list leads back */}
        {shown < n && !showAll && <p className="small"><Link to="?needs=all">View all {n}</Link></p>}
        {showAll && <p className="small">{shown < n ? `The first ${shown} of ${n}, most pressing first. ` : ""}<Link to=".">Back to the preview</Link></p>}
      </section>
    );
  }

  // Projects with overdue or blocked work: the totals when small, each project when larger, and each
  // project's late and blocked counts with its next date when tall
  function overdue(view: string) {
    const od = late.reduce((t, g) => t + g.overdue, 0), bl = late.reduce((t, g) => t + g.blocked, 0);
    return (
      <section className="card late">
        <h2 className="section-h">Overdue and blocked</h2>
        {late.length === 0 ? <p className="empty-line"><Check size={18} aria-hidden="true" /> Nothing overdue or blocked.</p>
          : view === "S" ? <p className="big-count"><span><b>{od}</b> overdue</span>{bl > 0 && <span><b>{bl}</b> blocked</span>}</p>
          : <ul className="updates">{late.map((g) => (
              <li key={g.key}><Link to={`${base}/projects/${g.key}`}><span className="s">{g.key}</span> {g.name}</Link> {g.overdue > 0 && <span className="tag warn">{g.overdue} overdue</span>} {g.blocked > 0 && <span className="tag warn">{g.blocked} blocked</span>}
                {view === "T" && g.next && <span className="muted small"> · next {dateLabel(g.next.date)}</span>}</li>
            ))}</ul>}
      </section>
    );
  }

  // How many live projects sit in each layer, as one bar: badges and counts when small, named when
  // medium, and in one line beside the bar across the page
  function byLayer(view: string) {
    const live = glance.filter((g) => !g.closed);
    const per = LAYER_KEYS.map((l) => ({ l, n: live.filter((g) => g.layer === l).length }));
    return (
      <section className={`card layers v-${view}`}>
        <h2 className="section-h">Projects by phase</h2>
        <div className="layers-body">
          <span className="layer-bar" role="img" aria-label={per.map((p) => `${p.n} in ${layerName(p.l)}`).join(", ")}>
            {per.map((p) => p.n > 0 && <i key={p.l} className={`lb-${p.l}`} style={{ flexGrow: p.n }} />)}
          </span>
          <ul className="layer-keys">
            {per.map((p) => <li key={p.l}><Link to={`${base}/projects?layer=${layerSlug(p.l)}`} aria-label={`${layerName(p.l)}: ${p.n}`}><i className={`lk lb-${p.l}`} aria-hidden="true" /><span>{layerName(p.l)}</span><b>{p.n}</b></Link></li>)}
          </ul>
        </div>
      </section>
    );
  }

  // Every live project: names and progress when tall and narrow; stage, health, and what's next when
  // larger; two columns across the page
  function atGlance(view: string) {
    const brief = view === "T";
    return (
      <section className={`card glance v-${view}`} data-tour="glance">
        <h2 className="section-h">Projects at a glance <small><Link to={`${base}/projects`}>All projects</Link></small></h2>
        {glance.length === 0 && (c?.archived
          ? <p className="muted small">All projects are archived. <Link to={`${base}/projects`}>See them on Projects</Link></p>
          : <p className="muted small">No projects yet.{canWrite && <> <Link to={`${base}/projects/new`}>Start one</Link></>}</p>)}
        <ul>
          {glance.map((g) => {
            const pct = g.total ? Math.round((g.done / g.total) * 100) : 0;
            return (
              <li key={g.key}>
                <Link to={`${base}/projects/${g.key}`} className="g-name"><span className="s">{g.key}</span> {g.name}</Link>
                {!brief && <span className="g-stage">{g.stage}</span>}
                <Health value={g.health} late={g.overdue} />
                <span className="g-bar" role="img" aria-label={g.total ? `${g.done} of ${g.total} done` : "No work yet"}><i style={{ width: `${pct}%` }} /></span>
                {!brief && (
                  <span className="g-meta">
                    {g.total ? `${g.done} of ${g.total} done` : "No work yet"}
                    {g.overdue > 0 && <span className="tag warn">{g.overdue} overdue</span>}
                    {g.blocked > 0 && <span className="tag warn">{g.blocked} blocked</span>}
                    {g.next ? <> · next: <Link to={`${base}/projects/${g.key}/${layerSlug(KIND_LAYER[g.next.kind as ItemKind] ?? "needs")}#item-${g.next.itemId}`}>{g.next.title}</Link> {dateLabel(g.next.date)}</> : g.targetDate && !g.closed ? <> · target {dateLabel(g.targetDate)}</> : null}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  function getStarted() {
    return (
      <section className="card" data-tour="get-started">
        <h2 className="section-h">Get started <small>{steps.length - setupLeft} of {steps.length}</small></h2>
        <ul className="checklist">
          {steps.map((s) => (
            <li key={s.label} className={s.done ? "done" : ""}>
              <span className="tick" aria-hidden="true">{s.done ? <Check size={14} /> : null}</span>
              <span>{s.label}</span>
              {!s.done && s.act}
            </li>
          ))}
        </ul>
      </section>
    );
  }

  // The headline numbers, each a way in: a strip across the page (its own labels say what it is), or a
  // titled card whose numbers reflow to its width
  function numbers(view: string) {
    const strip = (
      <nav className="stats" aria-label="Numbers">
        <Link to={`${base}/projects`}><b>{c?.projects ?? "–"}</b> {noun(c?.projects ?? 0, "project")}</Link>
        {/* Deciding opens Needs at its Decide stage; building opens the Execute layer, each listing just those projects */}
        <Link to={`${base}/projects?layer=needs`} title="Projects waiting on a decision"><b>{c?.deciding ?? "–"}</b> deciding</Link>
        <Link to={`${base}/projects?layer=execute`} title="Projects in Execute"><b>{c?.building ?? "–"}</b> building</Link>
        <Link to={`${base}/people`}><b>{c?.people ?? "–"}</b> people{c?.invited ? <small>{c.invited} invited</small> : null}</Link>
        <Link to={`${base}/documents`}><b>{c?.documents ?? "–"}</b> {noun(c?.documents ?? 0, "file")}</Link>
      </nav>
    );
    if (view === "B") return strip;
    return <section className="card numbers"><h2 className="section-h">Numbers</h2>{strip}</section>;
  }

  // Where people go and what they start from Home: the four most used when small, each with a line on
  // what it does when medium, a row beside the title across the page, and everything, grouped, when large
  function quickLinks(view: string) {
    type Q = { key: string; icon: typeof FolderPlus; label: string; note: string; to?: string; act?: () => void; when: boolean };
    const all: Q[] = [
      { key: "new", icon: FolderPlus, label: "New project", note: "Outline what you need", to: `${base}/projects/new`, when: canWrite },
      { key: "file", icon: FilePlus2, label: "Add a file", note: "Share documents and exports", to: `${base}/documents`, when: canWrite },
      { key: "invite", icon: UserPlus, label: "Invite someone", note: "Bring in your team", to: `${base}/people`, when: canAdmin },
      { key: "chat", icon: MessageSquare, label: "Message neon1", note: "Ask anything, right here", act: () => dispatchEvent(new Event("1neon:chat")), when: !me.operator },
      { key: "board", icon: Kanban, label: "Board", note: "Every project by lane", to: `${base}/projects?view=board`, when: true },
      { key: "projects", icon: Folder, label: "All projects", note: "Status and history", to: `${base}/projects`, when: true },
      { key: "settings", icon: Settings, label: "Settings", note: "Your organization", to: `${base}/settings`, when: admin },
      { key: "faqs", icon: CircleHelp, label: "FAQs", note: "Short answers", to: "/faqs", when: true },
    ].filter((q) => q.when);
    const list = view === "S" ? all.slice(0, 4) : view === "M" ? all.slice(0, 6) : view === "B" ? all.slice(0, 5) : all;
    const item = (q: Q) => {
      const inner = <><q.icon size={18} aria-hidden="true" /><span className="q-t">{q.label}{(view === "M" || view === "L") && <small>{q.note}</small>}</span></>;
      return <li key={q.key}>{q.to ? <Link to={q.to}>{inner}</Link> : <button type="button" onClick={q.act}>{inner}</button>}</li>;
    };
    if (view === "L") {
      const start = all.filter((q) => ["new", "file", "invite", "chat"].includes(q.key));
      const go = all.filter((q) => !start.includes(q));
      return (
        <nav className="card quick v-L" aria-labelledby="quick-h">
          <h2 className="section-h" id="quick-h">Quick links</h2>
          <p className="q-g">Start</p><ul>{start.map(item)}</ul>
          <p className="q-g">Go to</p><ul>{go.map(item)}</ul>
        </nav>
      );
    }
    return (
      <nav className={`card quick v-${view}`} aria-labelledby="quick-h">
        <h2 className="section-h" id="quick-h">Quick links</h2>
        <ul>{list.map(item)}</ul>
      </nav>
    );
  }

  function awayWeek() {
    return (
      <section className="card away">
        <h2 className="section-h">Away this week</h2>
        <ul className="updates">
          {(ws.data?.away ?? []).length === 0 && <li className="muted small">Nobody's away this week.</li>}
          {(ws.data?.away ?? []).map((a, i) => (
            <li key={i}><b>{a.name}</b> <span className="muted small">{dateLabel(a.date)}{a.endDate ? ` to ${dateLabel(a.endDate)}` : ""}{a.title && a.title !== a.name ? ` · ${a.title}` : ""}</span></li>
          ))}
        </ul>
      </section>
    );
  }

  // Each project's latest update; tall and narrow keeps the headline and health
  function projectUpdates() {
    const written = ws.data?.updates ?? [];
    const news = projectNews(written, ws.data?.glance, ws.data?.activity);
    return (
      <section className="card">
        <h2 className="section-h">Project updates</h2>
        <ul className="updates">
          {news.length === 0 && <li className="muted small">No updates yet.</li>}
          {written.map((u) => (
            <li key={u.projectKey}>
              <Link to={`${base}/projects/${u.projectKey}`}><span className="s">{u.projectKey}</span> {u.projectName}</Link>
              <span className="u-line">{!u.closed && <><Health value={u.health as HealthT} />{" "}</>}{u.closed && <span className="muted small">Closed </span>}{(!u.closed || u.closedAt) && <time>{ago(u.closed ? u.closedAt : u.at)}</time>}</span>
              <p>{u.title}</p>
              {u.body && <p className="muted small snip">{gist(u.body, 400)}</p>}
            </li>
          ))}
          {written.length === 0 && news.map((r, i) => (
            <li key={`${r.projectKey}${i}`}>
              {r.projectKey && <Link to={`${base}/projects/${r.projectKey}`}><span className="s">{r.projectKey}</span> {r.projectName}</Link>}
              {r.at && <span className="u-line"><time>{ago(r.at)}</time></span>}
              <p>{r.title}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  // What happened lately, newest first: all of it, scrolling inside the card; tall and narrow drops who and what changed
  function recent(view: string) {
    const brief = view === "T";
    return (
      <section className="card" id="activity" data-tour="activity">
        <h2 className="section-h">Activity log</h2>
        {ws.data && ws.data.activity.length === 0 && <p className="muted small">No activity yet.</p>}
        <ul className="feed">
          {ws.data?.activity.map((a) => (
            <li key={a.id}><span>{a.summary}{!brief && a.by && !a.summary.includes(a.by) && <small className="by">{a.by}</small>}{!brief && <Changes e={a} />}</span><time dateTime={a.at}>{ago(a.at)}</time></li>
          ))}
        </ul>
      </section>
    );
  }

  // A chart's read failed: say so in the card, the rest of Home carries on
  const noCharts = charts.isPending ? <Loading /> : <p className="muted small">Couldn't load these numbers. They'll appear on the next refresh.</p>;

  // Items finished per week for eight weeks, as columns with their counts
  function pace() {
    const d = charts.data;
    const weeks = d?.weeks ?? [];
    const max = Math.max(1, ...weeks.map((w) => w.done));
    const total = weeks.reduce((a, w) => a + w.done, 0);
    const unknown = d?.work.doneUnknown ?? 0;
    return (
      <section className="card chart" id="insights" data-tour="weekly" title="By the week each item was marked done; reopened and finished again counts the latest finish">
        <h2 className="section-h">Finished per week {d && <small>{total} in 8 weeks</small>}</h2>
        {!d ? noCharts : (
          <div className="cols" role="img" aria-label={weeks.map((w) => `Week of ${w.week}: ${w.done}`).join(", ")}>
            {weeks.map((w, i) => (
              <div key={w.week} className="wk">
                <span className={`v${w.done ? "" : " zero"}`}>{w.done}</span>
                <span className={`bar${i === weeks.length - 1 ? " now" : ""}`} style={{ height: `${(w.done / max) * 100}%` }} />
                <span className="x">{i % 2 === 1 ? new Date(w.week + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "\u00a0"}</span>
              </div>
            ))}
          </div>
        )}
        {unknown > 0 && <p className="muted small">{unknown} finished before finish dates were kept, so not counted here.</p>}
      </section>
    );
  }

  // Project health as one split bar, with words and counts
  function healthBar() {
    const d = charts.data;
    return (
      <section className="card chart" title="What the team last set on each active project">
        <h2 className="section-h">Project health</h2>
        {!d ? noCharts : (
          <>
            <div className="split" role="img" aria-label={HEALTH.map(([k, w]) => `${w}: ${d.byHealth[k] ?? 0}`).join(", ")}>
              {HEALTH.map(([k, , c]) => (d.byHealth[k] ?? 0) > 0 && <span key={k} style={{ flex: d.byHealth[k], background: c }} />)}
              {d.projects === 0 && <span className="empty-bar" />}
            </div>
            <ul className="keys">{HEALTH.map(([k, w, c]) => <li key={k}><i style={{ background: c }} />{w} <b>{d.byHealth[k] ?? 0}</b></li>)}</ul>
          </>
        )}
      </section>
    );
  }

  // How delivery is going: open and overdue work, the on-time rate, days to a decision, measures at target
  function delivery(view: string) {
    const d = charts.data;
    if (!d) return <section className="card"><h2 className="section-h">Delivery</h2>{noCharts}</section>;
    const due = d.work.onTime + d.work.late;
    const rate = due ? Math.round((d.work.onTime / due) * 100) : undefined;
    const strip = (
      <div className="stats" aria-label="Delivery">
        <span title="Items not done, not approved options, and not status updates"><b>{d.work.open}</b> open{d.work.overdue > 0 && <small className="warn">{d.work.overdue} overdue</small>}</span>
        <span title={due ? `${d.work.onTime} of ${due} finished on or before their due date` : "Nothing with a due date has finished yet"}><b>{rate === undefined ? "–" : `${rate}%`}</b> finished on time</span>
        <span title={`Average over ${d.decisions.count} decided`}><b>{d.decisions.avgDays ?? "–"}</b> days to decide</span>
        <span title="Measures at or past their target"><b>{d.measures.reached}/{d.measures.count}</b> at target</span>
      </div>
    );
    if (view === "B") return strip;
    return <section className="card numbers"><h2 className="section-h">Delivery</h2>{strip}</section>;
  }

  return (
    <>
      {/* The greeting wraps in its own column; the View menu holds the end of the row, level with the greeting's last line */}
      <div className="home-head">
        <div className="home-hi">
          <h1 className="page-title">{first ? `Hi, ${first}` : "Home"}</h1>
          {/* The day, and what is due when the list is whole; a phone's first card already says the numbers */}
          <p className="home-sub">{dayName(today)}{due.late > 0 && <> <i aria-hidden="true">\</i> <span className="due-late">{due.late}{elsewhere.count > 0 ? " of yours" : ""} late</span></>}{due.week > 0 && <> <i aria-hidden="true">\</i> {due.week} due this week</>}</p>
        </div>
        <HomeViews rows={rows} ready={ready} arranging={arranging} onToggle={(id) => {
          const row = rows.find((x) => x.id === id);
          if (!row) return;
          if (!row.shown && needsInsights([id])) setChartAddedIn(org.id);
          setShown(id, !row.shown);
        }}
          onArrange={() => setArranging(!arranging)} onReset={() => change(() => ({ hidden: [], shown: [] }))}
          onTidy={() => change((l) => ({ ...l, [bp]: tidy(placed(), rank, COLS[bp]) }))} />
      </div>
      {prospect && <ProspectNote />}
      <Stale reads={[ws]} />
      {arranging && (
        <div className="hg-bar" role="status">
          <span>Arranging Home</span>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setArranging(false)}>Done</button>
        </div>
      )}
      <div ref={wrap} className="home" aria-busy={(!blocked && !ready) || undefined}>
        {/* The grid waits for every read behind its cards, so it appears once, in place, and never reshuffles;
            until then each card it will show waits in its box (components/home-wait.tsx) */}
        {blocked ? <Problem error={ws.error} reads={[ws]} /> : !ready ? (wrapW > 0 && <HomeWait boxes={keptBoxes(org.id, bp, wrapW) ?? firstRowBoxes(cellsNow(), titleOf, bp, wrapW, COLS[bp], gapPx, 24, fold)} />) : (
          <HomeGrid tiles={visible.map((x) => ({ ...x, sizes: x.sizes[bp], counts: ready ? x.counts : undefined, fit: !arranging && !layout[bp]?.some((c) => c.id === x.id), free: isFree(x) }))} cells={cellsNow} bp={bp} arranging={arranging}
            onFit={(rows) => { for (const [id, h] of Object.entries(rows)) fitH.current[`${bp}.${id}`] = h; }}
            onChange={(next) => change((l) => ({ ...l, [bp]: next }))} onHide={(id) => setShown(id, false)} />
        )}
      </div>
    </>
  );
}
