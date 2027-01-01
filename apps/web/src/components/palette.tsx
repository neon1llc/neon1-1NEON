// apps/web/src/components/palette.tsx - Search and commands: one box to jump to any page, project, item,
// person, or file, and start common actions. Opens with Ctrl K or ⌘K, or the search button (both in lib/usesearch.ts and the frame). Built on cmdk
// (MIT). Items, people, and files come from the same reads their pages use, so a person finds only what
// their organization shows them (Linear's and GitHub's command palettes: results grouped by type).


import { allowed, InvoiceFields, invoiceState, invoiceTotal, type Item, money, todayIn, isOwnOrg, isOver, isProspect, stagesFor, type DocumentRecord, type ItemKind, KIND_LAYER, type Project } from "@1neon/domain";
import { useQueries, useQuery } from "@tanstack/react-query";
import { Command } from "cmdk";
import { ArrowLeftRight, CalendarDays, CalendarRange, CircleDot, CircleHelp, Clock, FilePenLine, FilePlus2, FileText, Flag, Folder, FolderInput, FolderPlus, Home, Kanban, LayoutDashboard, ListTodo, Mail, Plus, Settings, UserPlus, UserRound, UserRoundCheck, Users } from "lucide-react";
import { Fragment, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { lazyChunk } from "../lib/lazychunk.ts";
import { useLocation, useNavigate } from "react-router";
import { qk } from "../lib/hooks.ts";
import { STEP_EMPTY, STEP_PLACEHOLDER, type ActionId } from "../lib/palette-actions.ts";
import { matches, rank } from "../lib/palette-rank.ts";
import { read } from "../lib/reads.ts";
import { STATE_WORDS } from "../lib/invoice-words.ts";
import { orgRead } from "../lib/home-reads.ts";
import type { AllProjects, Me, MemberRow, OrgSummary, ProjectDetail } from "../lib/types.ts";
import { recents } from "../lib/recent.ts";
import { spotsFor } from "../lib/spots.ts";
import { projectSpots } from "../lib/project-spots.ts";
import { ActionsProvider, useActions, type ActionsData, type ActionsValue, type ActionsWays } from "./palette-ctx.ts";
import { Avatar, Dialog, layerSlug } from "./ui.tsx";
import { useMaybeOrg } from "../lib/context.ts";
import { useWrite } from "./write-context.ts";


// What an item is, in a word or two, beside its title
const KIND_WORD: Partial<Record<ItemKind, string>> = { discovery: "Question", asset: "System", file_request: "File needed", constraint: "Constraint", proposal: "Proposal", signoff: "Sign-off", handoff: "Handover", care: "Care plan" };
const kindWord = (k: ItemKind) => KIND_WORD[k] ?? k.charAt(0).toUpperCase() + k.slice(1);
// Records that only log money or hours stay out of search; their projects and invoices are found
const UNSEARCHED = new Set<ItemKind>(["time", "payment"]);
// Each group shows its best few; typing more narrows it
const PER_GROUP = 8;

/** The stretch of a long text around the first word typed, so the palette's own ranking sees the match */
// A line of the body around the first typed word it holds, so a match found in the text shows why
const near = (words: string[], text: string) => { const low = text.toLowerCase(); const at = Math.min(...words.map((w) => low.indexOf(w)).filter((n) => n >= 0), Infinity); return Number.isFinite(at) ? text.slice(Math.max(0, at - 40), at + 80) : ""; };

/** A title with the letters typed in bold (weight only, no fill), so a row shows why it matched */
function Marked({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "ig"));
  return <>{parts.map((x, i) => (i % 2 ? <mark key={i}>{x}</mark> : <Fragment key={i}>{x}</Fragment>))}</>;
}

/** One row: the place's icon, its title (marked), and its kind and key at the right edge */
function Row({ icon, title, words, meta }: { icon: ReactNode; title: string; words: string[]; meta?: ReactNode }) {
  return (
    <>
      <span className="pal-i" aria-hidden="true">{icon}</span>
      <span className="pal-t"><Marked text={title} words={words} /></span>
      {meta && <span className="small muted pal-m">{meta}</span>}
    </>
  );
}
const I = 16;

/** What an invoice says beside its title, which already names it: its amount, and where it stands */
function billWords(i: Item, items: Item[], today: string) {
  if (i.kind !== "invoice") return undefined;
  const f = InvoiceFields.safeParse(i.fields);
  return f.success ? `${money(Math.abs(invoiceTotal(f.data)))} · ${STATE_WORDS[invoiceState(i, items, today)]}` : undefined;
}


/** The palette for one organization (or none, on profile and All clients) */
// The icon each action carries
const ACTION_ICON: Record<ActionId, ReactNode> = {
  assign: <UserRoundCheck size={16} />, status: <CircleDot size={16} />, priority: <Flag size={16} />, due: <CalendarDays size={16} />, move: <FolderInput size={16} />,
  duplicate: <FolderInput size={16} />, hours: <Clock size={16} />, newItem: <Plus size={16} />, openWork: <ListTodo size={16} />, goWork: <Kanban size={16} />, goPlan: <CalendarRange size={16} />, goOverview: <LayoutDashboard size={16} />,
};

const ActionSource = lazyChunk(() => import("./palette-actions.tsx").then((m) => ({ default: m.ActionSource })));

/** The palette, with the actions of the project or item it was opened on (palette-actions.tsx) */
export function Palette(props: PaletteProps) {
  const { me, org, open, setOpen } = props;
  const loc = useLocation();
  const inOrg = Boolean(useMaybeOrg());
  // Actions load on a project's page, the one place they apply (the search itself is useful everywhere)
  const onProject = Boolean(org) && inOrg && /\/projects\/(?!new(?:\/|$))[^/]+/.test(loc.pathname);
  const [data, setData] = useState<ActionsData | null>(null);
  const ways = useRef<ActionsWays | undefined>(undefined);
  const value = useMemo<ActionsValue | null>(() => data && onProject ? {
    ...data,
    rows: (q) => ways.current?.rows(q) ?? [],
    pick: (a) => ways.current?.pick(a),
    choose: (r) => ways.current?.choose(r),
    back: () => ways.current?.back() ?? false,
  } : null, [data, onProject]);
  return (
    <ActionsProvider value={value}>
      <PaletteBody {...props} />
      {onProject && org && <Suspense fallback={null}><ActionSource me={me} org={org} open={open} setOpen={setOpen} publish={setData} ways={ways} /></Suspense>}
    </ActionsProvider>
  );
}

type PaletteProps = { me: Me; org?: OrgSummary; open: boolean; setOpen: (v: boolean) => void; onHelp: () => void; onTour: () => void };

// The command palette: go anywhere, run a command, or open help
function PaletteBody({ me, org, open, setOpen, onHelp, onTour }: PaletteProps) {
  // The page chosen can have another frame around it (one organization's, or all clients'), so the two fade as whole pictures
  const navigate = useNavigate(), nav = (to: string) => navigate(to, { viewTransition: true });
  // Operator commands stay in the All clients frame when it owns the current page
  const loc = useLocation();
  const all = loc.pathname.startsWith("/all/");
  const [q, setQ] = useState("");
  // Actions on the open item or project, when the palette was opened on one; a step (a status, a date, hours) takes the whole list
  const ax = useActions();
  const stepId = ax?.step ? JSON.stringify(ax.step) : "";
  // Each step starts with its own box: empty, or the description hours start with
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setQ(ax?.prefill ?? ""); }, [stepId]);
  // Projects to jump to; fetched only while the palette is open
  const projects = useQuery({ queryKey: ["projects", org?.id], queryFn: () => read<Project[]>(`/t/${org!.id}/projects`, "array"), enabled: open && Boolean(org) });
  // On All clients no organization is open, so neon1 searches every client's projects (the All projects page's own read)
  const every = useQuery({ queryKey: ["all-projects", false], queryFn: () => read<AllProjects>("/all/projects", { orgs: "array", projects: "array", stages: "array" }), enabled: open && !org && me.operator });
  // Items, people, and files once two letters are typed, read as their own pages read them (shared cache)
  const today = todayIn();
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const deep = open && Boolean(org) && q.trim().length >= 2;
  const live = (projects.data ?? []).filter((p) => !p.archived);
  // What this person opened lately here (lib/recent.ts), read again each time the palette opens. A project's page, an item's panel,
  // and a file's row each record themselves by their address, wherever the person came from
  const uid = me.user.id;
  const [last, setLast] = useState(() => (org ? recents(uid, org.id) : []));
  useEffect(() => { if (open && org) setLast(recents(uid, org.id)); }, [open, org, uid]);
  const recentOn = open && Boolean(org) && last.length > 0;
  const needDetail = new Set(last.filter((r) => r.k === "item").map((r) => r.pk));
  const details = useQueries({ queries: live.map((p) => ({ queryKey: qk.project(org?.id ?? "", p.id), queryFn: () => read<ProjectDetail>(`/t/${org!.id}/projects/${p.id}`, { project: "object", items: "array", docs: "array", edits: "array" }), enabled: deep || (recentOn && needDetail.has(p.key)), staleTime: 30_000 })) });
  const people = useQuery({ queryKey: qk.members(org?.id ?? ""), queryFn: () => read<MemberRow[]>(`/t/${org!.id}/members`, "array"), enabled: deep, staleTime: 30_000 });
  const files = useQuery({ queryKey: ["project", org?.id, "docs"], queryFn: () => read<{ docs: DocumentRecord[] }>(`/t/${org!.id}/docs`, { docs: "array", projects: "array" }), enabled: deep || (recentOn && last.some((r) => r.k === "file")), staleTime: 30_000 });
  const searching = deep && (details.some((d) => d.isPending) || people.isPending || files.isPending);
  // A read that failed leaves results out, which must not read as "nothing matches"
  const failed = [projects, every, ...details, people, files].filter((q) => q.isError);
  // The matches, best few per group; cmdk's own filter then ranks them against the words
  const found = useMemo(() => {
    if (!deep) return { items: [], people: [], files: [] };
    const keyOf = new Map(live.map((p) => [p.id, p.key]));
    const items = details.flatMap((d) => d.data?.items ?? [])
      .filter((i) => !UNSEARCHED.has(i.kind) && matches(words, `${i.title} ${kindWord(i.kind)} ${keyOf.get(i.projectId) ?? ""} ${i.body}`))
      // Title matches first, then matches only in the details; ties by title, so the same words list the same items
      .sort((a, b) => Number(!matches(words, a.title)) - Number(!matches(words, b.title)) || a.title.localeCompare(b.title))
      .slice(0, PER_GROUP).map((i) => ({ i, key: keyOf.get(i.projectId) ?? "", near: near(words, i.body), bill: billWords(i, details.find((d) => d.data?.project.id === i.projectId)?.data?.items ?? [], today) }));
    const ppl = (people.data ?? []).filter((m) => m.status !== "deactivated" && matches(words, `${m.name} ${m.title} ${m.email}`)).slice(0, PER_GROUP);
    const docs = (files.data?.docs ?? []).filter((d) => matches(words, d.name)).slice(0, PER_GROUP).map((d) => ({ d, key: d.projectId ? keyOf.get(d.projectId) : undefined }));
    return { items, people: ppl, files: docs };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deep, q, details.map((d) => d.dataUpdatedAt).join(), people.data, files.data, projects.data]);

  // Any change of place closes it (Back, Forward, an edited address), as Linear's does, and a closed palette
  // starts empty next time
  const here = useRef(loc.key);
  useEffect(() => { if (here.current !== loc.key) { here.current = loc.key; setOpen(false); } }, [loc.key, setOpen]);
  // The browser's own moves too, which can arrive before the router's (the frame may draw this palette anew)
  useEffect(() => {
    const shut = () => setOpen(false);
    addEventListener("popstate", shut);
    addEventListener("hashchange", shut);
    return () => { removeEventListener("popstate", shut); removeEventListener("hashchange", shut); };
  }, [setOpen]);
  useEffect(() => { if (!open) setQ(""); }, [open]);

  // The top row stays picked until the person moves (arrows or pointer), however the list changes under it: recents that wait on a
  // project read arrive late and would otherwise push in above the picked row, so Enter always opens the first
  const [pick, setPick] = useState("");
  const moved = useRef(false);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  useEffect(() => { moved.current = false; }, [open, q, stepId]);
  // A step's box takes the typing: the row tapped to enter it is gone, and focus with it
  useEffect(() => { if (stepId) root?.querySelector<HTMLInputElement>("[cmdk-input]")?.focus(); }, [stepId, root]);
  useEffect(() => {
    const list = root?.querySelector("[cmdk-list]");
    if (!open || !list) return;
    const top = () => {
      if (moved.current) return;
      const first = list.querySelector("[cmdk-item]")?.getAttribute("data-value");
      if (first != null) setPick(first);
    };
    const watch = new MutationObserver(top);
    watch.observe(list, { childList: true, subtree: true });
    top();
    return () => watch.disconnect();
  }, [open, q, root, stepId]);

  // Every choice closes the palette first
  const go = (fn: () => void) => () => {
    setOpen(false);
    setQ("");
    fn();
  };
  const write = useWrite();
  const base = org ? `/o/${org.slug}` : "";
  // The caller's access here; neon1's operator can do everything
  const access = me.orgs.find((o) => o.id === org?.id)?.access ?? org?.access;
  const subject = { userId: me.user.id, operator: me.operator, access: me.operator ? "admin" as const : access };
  const canAdmin = allowed(subject, "manage_people");
  const canWrite = allowed(subject, "write");
  // Cards and sections join once something is typed; only the ones this person's pages show
  // Cards and sections join once something is typed, only the ones this person's pages show: the organization's record says
  // what kind it is (the frame's own read, so it is usually here already). Narrowed here, as work and people are
  const record = useQuery({ ...orgRead(org?.id ?? ""), enabled: deep });
  const kind = record.data?.org;
  const spots = !words.length ? [] : spotsFor(kind ? { operator: me.operator, admin: access === "admin", canWrite, prospect: isProspect(kind), own: isOwnOrg(kind.slug) } : undefined, base)
    .filter((s) => matches(words, `${s.title} ${s.page} ${s.words ?? ""}`))
    .sort((a, b) => Number(!matches(words, a.title)) - Number(!matches(words, b.title))).slice(0, PER_GROUP);
  // Cards inside a project, from the projects already read: the open project's first. A word typed has to name the
  // card itself, so a project's name alone lists the project and not every card in it
  const openKey = /\/projects\/([^/]+)/.exec(loc.pathname)?.[1];
  const inside = !deep || !record.data ? [] : live.flatMap((p) => {
    const detail = details.find((d) => d.data?.project.id === p.id)?.data;
    if (!detail) return [];
    return projectSpots({ project: detail.project, items: detail.items, docs: detail.docs, over: isOver(detail.project, stagesFor(record.data!.org, detail.project)), canWrite: canWrite && !p.archived, prospect: isProspect(record.data!.org) })
      .filter((s) => { const named = `${s.title} ${s.words ?? ""}`; return words.some((w) => matches([w], named)) && matches(words, `${named} ${p.key} ${p.name}`); })
      .map((s) => ({ ...s, to: `${base}/projects/${p.key}/${s.to}`, key: p.key, name: p.name }));
  }).sort((a, b) => Number(b.key === openKey) - Number(a.key === openKey) || Number(!matches(words, a.title)) - Number(!matches(words, b.title))).slice(0, PER_GROUP);
  // The recents the current reads still return, in the order opened: a lost permission or a deleted item drops out
  const recentRows = last.flatMap((r) => {
    if (r.k === "project") { const p = live.find((x) => x.key === r.id); return p ? [{ ...r, title: p.name, meta: p.key, icon: <Folder size={I} />, to: `${base}/projects/${p.key}` }] : []; }
    if (r.k === "item") {
      const at = live.findIndex((x) => x.key === r.pk);
      const i = at < 0 ? undefined : details[at]?.data?.items.find((x) => x.id === r.id);
      return i ? [{ ...r, title: i.title, meta: `${kindWord(i.kind)} · ${r.pk}`, icon: <ListTodo size={I} />, to: `${base}/projects/${r.pk}/${layerSlug(KIND_LAYER[i.kind])}#item-${i.id}` }] : [];
    }
    const d = files.data?.docs.find((x) => x.id === r.id);
    return d ? [{ ...r, title: d.name, meta: d.projectId ? live.find((x) => x.id === d.projectId)?.key : undefined, icon: <FileText size={I} />, to: `${base}/documents#doc-${d.id}` }] : [];
  });
  return (
    <Dialog open={open} onClose={() => setOpen(false)} label="Search" className="palette">
      <Command ref={setRoot} label="Search 1NEON" loop value={pick} onValueChange={setPick} filter={rank} shouldFilter={!ax?.step}
        onKeyDown={(e) => {
          // A step steps back before anything closes: Escape, or Backspace in an empty box
          if (ax?.step && (e.key === "Escape" || (e.key === "Backspace" && !q))) { e.preventDefault(); e.stopPropagation(); ax.back(); return; }
          if (/^(Arrow(Up|Down)|Home|End|PageUp|PageDown)$/.test(e.key) || (e.ctrlKey && /^[npjk]$/i.test(e.key))) moved.current = true; }}>
        <Command.Input value={q} onValueChange={setQ} placeholder={ax?.step ? STEP_PLACEHOLDER[ax.step.id] : "Search projects, work, people, and files, or type a command"} autoFocus />
        <Command.List onPointerMove={() => { moved.current = true; }}>
          {ax?.step ? <Command.Empty>{STEP_EMPTY[ax.step.id]}</Command.Empty> : !searching && <Command.Empty>Nothing matches. Try another word.</Command.Empty>}
          {ax?.step && (
            <Command.Group heading={ax.heading}>
              {ax.rows(q).map((r) => (
                <Command.Item key={r.key || "none"} value={`step ${r.key || "none"} ${r.label}`} onSelect={() => ax.choose(r)}>
                  <Row icon={ACTION_ICON[ax.step!.id === "what" ? "hours" : ax.step!.id]} title={r.label} words={[]} meta={r.hint} />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {!ax?.step && failed.length > 0 && <p className="palette-failed helper" role="alert">Some of the search didn't load. <button data-content="" type="button" className="linkish" onClick={() => failed.forEach((q) => void q.refetch())}>Try again</button></p>}
          {!ax?.step && <>
          {/* What can be done to the open item or project leads, and narrows with the rest as words are typed */}
          {ax && ax.actions.length > 0 && (
            <Command.Group heading={`Actions · ${ax.heading}`}>
              {ax.actions.map((a) => (
                <Command.Item key={a.id} value={`action ${a.id} ${a.label}`} keywords={a.words.split(" ")} onSelect={() => ax.pick(a)}>
                  <Row icon={ACTION_ICON[a.id]} title={a.label} words={words} />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {/* With nothing typed, the last five things opened here lead, as long as the reads still return them */}
          {org && !q.trim() && recentRows.length > 0 && (
            <Command.Group heading="Recent">
              {recentRows.map((r) => (
                <Command.Item key={`${r.k}-${r.id}`} value={`recent ${r.k} ${r.id} ${r.title}`} onSelect={go(() => nav(r.to))}>
                  <Row icon={r.icon} title={r.title} words={words} meta={r.meta} />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {/* Actions only for people who can take them: viewers read, only admins invite */}
          {org && canWrite && (
            <Command.Group heading="Do">
              <Command.Item onSelect={go(() => nav(`${base}/projects/new`))}><Row icon={<FolderPlus size={I} />} title="Start a new project" words={words} /></Command.Item>
              {canAdmin && <Command.Item onSelect={go(() => nav(`${base}/people`))}><Row icon={<UserPlus size={I} />} title="Invite people" words={words} /></Command.Item>}
              <Command.Item onSelect={go(() => nav(`${base}/documents`))}><Row icon={<FilePlus2 size={I} />} title="Upload a file" words={words} /></Command.Item>
            </Command.Group>
          )}
          {org && (projects.data?.length ?? 0) > 0 && (
            <Command.Group heading="Projects">
              {projects.data!.filter((p) => !p.archived).map((p) => (
                <Command.Item key={p.id} value={`${p.key} ${p.name}`} onSelect={go(() => nav(`${base}/projects/${p.key}`))}>
                  <Row icon={<Folder size={I} />} title={p.name} words={words} meta={p.key} />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {!org && q.trim() && (every.data?.projects.length ?? 0) > 0 && (
            <Command.Group heading="Projects">
              {every.data!.projects.flatMap((p) => {
                const o = every.data!.orgs.find((x) => x.id === p.tenantId);
                return o ? [<Command.Item key={`${o.id}${p.key}`} value={`${p.key} ${p.name} ${o.name} ${o.clientId}`} onSelect={go(() => nav(`/o/${o.slug}/projects/${p.key}`))}>
                  <Row icon={<Folder size={I} />} title={p.name} words={words} meta={`${p.key} · ${o.name}`} />
                </Command.Item>] : [];
              })}
            </Command.Group>
          )}
          {found.items.length > 0 && (
            <Command.Group heading="Work">
              {found.items.map(({ i, key, near: bit, bill }) => (
                <Command.Item key={i.id} value={`item ${i.id} ${i.title} ${kindWord(i.kind)} ${key} ${bit}`} onSelect={go(() => nav(`${base}/projects/${key}/${layerSlug(KIND_LAYER[i.kind])}#item-${i.id}`))}>
                  <Row icon={<ListTodo size={I} />} title={i.title} words={words} meta={`${bill ?? kindWord(i.kind)} · ${key}`} />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {found.people.length > 0 && (
            <Command.Group heading="People">
              {found.people.map((m) => (
                <Command.Item key={m.userId} value={`person ${m.userId} ${m.name} ${m.title} ${m.email}`} onSelect={go(() => nav(`${base}/people#member-${m.userId}`))}>
                  <Row icon={<Avatar id={m.userId} name={m.name || m.email} size={24} />} title={m.name || m.email} words={words} meta={m.title} />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {found.files.length > 0 && (
            <Command.Group heading="Files">
              {found.files.map(({ d, key }) => (
                <Command.Item key={d.id} value={`file ${d.id} ${d.name}`} onSelect={go(() => nav(`${base}/documents#doc-${d.id}`))}>
                  <Row icon={<FileText size={I} />} title={d.name} words={words} meta={key} />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {inside.length > 0 && (
            <Command.Group heading="In projects">
              {inside.map((s) => (
                <Command.Item key={s.to} value={`${s.title} ${s.key} ${s.to}`} keywords={[s.name, ...(s.words?.split(" ") ?? [])]} onSelect={go(() => nav(s.to))}>
                  <Row icon={<CircleDot size={I} />} title={s.title} words={words} meta={`${s.key} · ${s.where}`} />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {spots.length > 0 && (
            <Command.Group heading="Sections">
              {spots.map((s) => (
                <Command.Item key={s.to} value={`${s.title} ${s.page}`} keywords={s.words?.split(" ")} onSelect={go(() => nav(s.to))}>
                  <Row icon={<CircleDot size={I} />} title={s.title} words={words} meta={s.page} />
                </Command.Item>
              ))}
            </Command.Group>
          )}
          <Command.Group heading="Go to">
            {org && (
              <>
                <Command.Item onSelect={go(() => nav(`${base}/workspace`))}><Row icon={<Home size={I} />} title="Home" words={words} /></Command.Item>
                <Command.Item onSelect={go(() => nav(`${base}/projects?view=board`))}><Row icon={<Kanban size={I} />} title="Board" words={words} /></Command.Item>
                <Command.Item onSelect={go(() => nav(`${base}/projects`))}><Row icon={<Folder size={I} />} title="Projects" words={words} /></Command.Item>
                <Command.Item onSelect={go(() => nav(`${base}/documents`))}><Row icon={<FileText size={I} />} title="Files" words={words} /></Command.Item>
                <Command.Item value="Pages" keywords={["write", "notes", "handbook", "document"]} onSelect={go(() => write.open())}><Row icon={<FilePenLine size={I} />} title="Pages" words={words} /></Command.Item>
                <Command.Item onSelect={go(() => nav(`${base}/people`))}><Row icon={<Users size={I} />} title="People" words={words} /></Command.Item>
                <Command.Item onSelect={go(() => nav(`${base}/settings`))}><Row icon={<Settings size={I} />} title="Settings" words={words} /></Command.Item>
              </>
            )}
            <Command.Item onSelect={go(() => nav(all ? "/all/me" : "/me"))}><Row icon={<UserRound size={I} />} title="Your profile" words={words} /></Command.Item>
            {me.operator && <Command.Item value="all clients projects" onSelect={go(() => nav("/all/workflow"))}><Row icon={<Folder size={I} />} title="All clients: Projects" words={words} /></Command.Item>}
            {me.operator && <Command.Item value="all clients organizations potentials free accounts" onSelect={go(() => nav("/all/clients"))}><Row icon={<Users size={I} />} title="Clients" words={words} /></Command.Item>}
            {me.operator && <Command.Item value="all clients settings pause sign-up timers" onSelect={go(() => nav("/all/settings"))}><Row icon={<Settings size={I} />} title="All clients: Settings" words={words} /></Command.Item>}
            {me.orgs.filter((o) => o.id !== org?.id).map((o) => (
              <Command.Item key={o.id} value={`switch ${o.name} ${o.clientId}`} onSelect={go(() => nav(`/o/${o.slug}/workspace`))}><Row icon={<ArrowLeftRight size={I} />} title={`Switch to ${o.name}`} words={words} /></Command.Item>
            ))}
          </Command.Group>
          <Command.Group heading="Help">
            <Command.Item onSelect={go(onHelp)}><Row icon={<CircleHelp size={I} />} title="Help for this page" words={words} /></Command.Item>
            <Command.Item onSelect={go(onTour)}><Row icon={<CircleHelp size={I} />} title="Take the tour" words={words} /></Command.Item>
            <Command.Item onSelect={go(() => nav("/faqs"))}><Row icon={<CircleHelp size={I} />} title="FAQs" words={words} /></Command.Item>
            {!all && <Command.Item value="contact neon1 email call text phone" onSelect={go(() => nav("/contact"))}><Row icon={<Mail size={I} />} title="Contact neon1" words={words} /></Command.Item>}
          </Command.Group>
          {/* Last, so what is already found stays where it is while the rest arrives */}
          {searching && <Command.Loading>Searching…</Command.Loading>}
          </>}
        </Command.List>
      </Command>
    </Dialog>
  );
}
