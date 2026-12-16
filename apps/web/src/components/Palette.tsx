// apps/web/src/components/Palette.tsx - Search and commands: one box to jump to any page, project, item,
// person, or file, and start common actions. Opens with Ctrl K or ⌘K, or the search button. Built on cmdk
// (MIT). Items, people, and files come from the same reads their pages use, so a person finds only what
// their organization shows them (Linear's and GitHub's command palettes: results grouped by type).


import { allowed, type DocumentRecord, type ItemKind, KIND_LAYER, type Project } from "@1neon/domain";
import { useQueries, useQuery } from "@tanstack/react-query";
import { Command } from "cmdk";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { qk } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import type { Me, MemberRow, OrgSummary, ProjectDetail } from "../lib/types.ts";
import { Dialog, layerSlug } from "./ui.tsx";


// What an item is, in a word or two, beside its title
const KIND_WORD: Partial<Record<ItemKind, string>> = { discovery: "Question", asset: "System", file_request: "File needed", constraint: "Constraint", proposal: "Proposal", signoff: "Sign-off", handoff: "Handover", care: "Care plan" };
const kindWord = (k: ItemKind) => KIND_WORD[k] ?? k.charAt(0).toUpperCase() + k.slice(1);
// Records that only log money or hours stay out of search; their projects and invoices are found
const UNSEARCHED = new Set<ItemKind>(["time", "payment"]);
// Each group shows its best few; typing more narrows it
const PER_GROUP = 8;

/** The stretch of a long text around the first word typed, so the palette's own ranking sees the match */
const near = (words: string[], text: string) => { const at = text.toLowerCase().indexOf(words[0] ?? ""); return at < 0 || !words.length ? "" : text.slice(Math.max(0, at - 40), at + 80); };

/** Does every word typed appear somewhere in the text */
const matches = (words: string[], text: string) => { const t = text.toLowerCase(); return words.every((w) => t.includes(w)); };


/** The palette for one organization (or none, on profile and All clients) */
export function Palette({ me, org, prospect, open, setOpen, onHelp, onTour }: { me: Me; org?: OrgSummary; prospect?: boolean; open: boolean; setOpen: (v: boolean) => void; onHelp: () => void; onTour: () => void }) {
  const nav = useNavigate();
  // Operator commands stay in the All clients frame when it owns the current page
  const loc = useLocation();
  const all = loc.pathname.startsWith("/all/");
  const [q, setQ] = useState("");
  // Projects to jump to; fetched only while the palette is open
  const projects = useQuery({ queryKey: ["projects", org?.id], queryFn: () => read<Project[]>(`/t/${org!.id}/projects`, "array"), enabled: open && Boolean(org) });
  // Items, people, and files once two letters are typed, read as their own pages read them (shared cache)
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const deep = open && Boolean(org) && q.trim().length >= 2;
  const live = (projects.data ?? []).filter((p) => !p.archived);
  const details = useQueries({ queries: live.map((p) => ({ queryKey: qk.project(org?.id ?? "", p.id), queryFn: () => read<ProjectDetail>(`/t/${org!.id}/projects/${p.id}`, { project: "object", items: "array", docs: "array", edits: "array" }), enabled: deep, staleTime: 30_000 })) });
  const people = useQuery({ queryKey: qk.members(org?.id ?? ""), queryFn: () => read<MemberRow[]>(`/t/${org!.id}/members`, "array"), enabled: deep, staleTime: 30_000 });
  const files = useQuery({ queryKey: ["project", org?.id, "docs"], queryFn: () => read<{ docs: DocumentRecord[] }>(`/t/${org!.id}/docs`, { docs: "array", projects: "array" }), enabled: deep, staleTime: 30_000 });
  const searching = deep && (details.some((d) => d.isPending) || people.isPending || files.isPending);
  // The matches, best few per group; cmdk's own filter then ranks them against the words
  const found = useMemo(() => {
    if (!deep) return { items: [], people: [], files: [] };
    const keyOf = new Map(live.map((p) => [p.id, p.key]));
    const items = details.flatMap((d) => d.data?.items ?? [])
      .filter((i) => !UNSEARCHED.has(i.kind) && matches(words, `${i.title} ${kindWord(i.kind)} ${keyOf.get(i.projectId) ?? ""} ${i.body}`))
      // Title matches first, then matches only in the details
      .sort((a, b) => Number(!matches(words, a.title)) - Number(!matches(words, b.title)))
      .slice(0, PER_GROUP).map((i) => ({ i, key: keyOf.get(i.projectId) ?? "", near: near(words, i.body) }));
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

  // Ctrl K / ⌘K anywhere. A bare "/" did too, but a single-character shortcut catches speech input and
  // other character keys (WCAG 2.1.4, AP-11); the visible Search button and Ctrl K remain
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey) && !e.altKey && !e.isComposing) {
        e.preventDefault();
        setOpen(true);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [setOpen]);

  // Every choice closes the palette first
  const go = (fn: () => void) => () => {
    setOpen(false);
    setQ("");
    fn();
  };
  const base = org ? `/o/${org.slug}` : "";
  // The caller's access here; neon1's operator can do everything
  const access = me.orgs.find((o) => o.id === org?.id)?.access ?? org?.access;
  // A new account can't invite people, so the palette doesn't offer it
  const subject = { userId: me.user.id, operator: me.operator, access: me.operator ? "admin" as const : access };
  const canAdmin = allowed(subject, "manage_people") && !prospect;
  const canWrite = allowed(subject, "write");
  return (
    <Dialog open={open} onClose={() => setOpen(false)} label="Search" className="palette">
      <Command label="Search 1NEON" loop>
        <Command.Input value={q} onValueChange={setQ} placeholder="Search projects, work, people, and files, or type a command" autoFocus />
        <Command.List>
          {searching ? <Command.Loading>Searching…</Command.Loading> : <Command.Empty>Nothing matches. Try another word.</Command.Empty>}
          {/* Actions only for people who can take them: viewers read, only admins invite */}
          {org && canWrite && (
            <Command.Group heading="Do">
              <Command.Item onSelect={go(() => nav(`${base}/projects/new`))}>Start a new project</Command.Item>
              {canAdmin && <Command.Item onSelect={go(() => nav(`${base}/people`))}>Invite people</Command.Item>}
              <Command.Item onSelect={go(() => nav(`${base}/documents`))}>Upload a file</Command.Item>
            </Command.Group>
          )}
          {org && (projects.data?.length ?? 0) > 0 && (
            <Command.Group heading="Projects">
              {projects.data!.filter((p) => !p.archived).map((p) => (
                <Command.Item key={p.id} value={`${p.key} ${p.name}`} onSelect={go(() => nav(`${base}/projects/${p.key}`))}>
                  <span className="mono small muted">{p.key}</span> {p.name}
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {found.items.length > 0 && (
            <Command.Group heading="Work">
              {found.items.map(({ i, key, near: bit }) => (
                <Command.Item key={i.id} value={`item ${i.id} ${i.title} ${kindWord(i.kind)} ${key} ${bit}`} onSelect={go(() => nav(`${base}/projects/${key}/${layerSlug(KIND_LAYER[i.kind])}#item-${i.id}`))}>
                  <span className="pal-t">{i.title}</span> <span className="small muted">{kindWord(i.kind)} · {key}</span>
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {found.people.length > 0 && (
            <Command.Group heading="People">
              {found.people.map((m) => (
                <Command.Item key={m.userId} value={`person ${m.userId} ${m.name} ${m.title} ${m.email}`} onSelect={go(() => nav(`${base}/people#member-${m.userId}`))}>
                  <span className="pal-t">{m.name || m.email}</span> {m.title && <span className="small muted">{m.title}</span>}
                </Command.Item>
              ))}
            </Command.Group>
          )}
          {found.files.length > 0 && (
            <Command.Group heading="Files">
              {found.files.map(({ d, key }) => (
                <Command.Item key={d.id} value={`file ${d.id} ${d.name}`} onSelect={go(() => nav(`${base}/documents#doc-${d.id}`))}>
                  <span className="pal-t">{d.name}</span> {key && <span className="small muted">{key}</span>}
                </Command.Item>
              ))}
            </Command.Group>
          )}
          <Command.Group heading="Go to">
            {org && (
              <>
                <Command.Item onSelect={go(() => nav(`${base}/workspace`))}>Home</Command.Item>
                <Command.Item onSelect={go(() => nav(`${base}/projects?view=board`))}>Board</Command.Item>
                <Command.Item onSelect={go(() => nav(`${base}/projects`))}>Projects</Command.Item>
                <Command.Item onSelect={go(() => nav(`${base}/documents`))}>Files</Command.Item>
                
                <Command.Item onSelect={go(() => nav(`${base}/people`))}>People</Command.Item>
                <Command.Item onSelect={go(() => nav(`${base}/settings`))}>Settings</Command.Item>
              </>
            )}
            <Command.Item onSelect={go(() => nav(all ? "/all/me" : "/me"))}>Your profile</Command.Item>
            {me.operator && <Command.Item onSelect={go(() => nav("/all/workflow"))}>All clients</Command.Item>}
            {me.operator && <Command.Item onSelect={go(() => nav("/all/prospects"))}>Potentials</Command.Item>}
            {me.orgs.filter((o) => o.id !== org?.id).map((o) => (
              <Command.Item key={o.id} value={`switch ${o.name} ${o.clientId}`} onSelect={go(() => nav(`/o/${o.slug}/workspace`))}>Switch to {o.name}</Command.Item>
            ))}
          </Command.Group>
          <Command.Group heading="Help">
            <Command.Item onSelect={go(onHelp)}>Help for this page</Command.Item>
            <Command.Item onSelect={go(onTour)}>Take the tour</Command.Item>
            <Command.Item onSelect={go(() => nav("/faqs"))}>FAQs</Command.Item>
            <Command.Item value="contact neon1 email call text phone" onSelect={go(() => nav(all ? "/all/contact" : "/contact"))}>Contact neon1</Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </Dialog>
  );
}
