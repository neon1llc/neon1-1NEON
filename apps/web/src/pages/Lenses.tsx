// apps/web/src/pages/Lenses.tsx - Ways to look at one project: its Overview (what it is, where it stands,
// who's on it), the shared Page (write it down), Updates (talk it through, components/Updates.tsx), Work
// (the items as a list, board, or timeline, work/WorkView.tsx), and NEON (the four layers, in Project.tsx).
// Every lens shows the same items, files, and decisions, so switching loses nothing; what's waiting on
// someone (the quote, the approval, the handover) shows above every lens the same way. Overview comes first
// and stands on its own, as in Asana's and Linear's project tabs; NEON is one view among peers, not the container.
// References: Notion's and Asana's views over one set of rows, Basecamp's Docs and Schedule, Trello's
// board, Linear's project page with its document, Plane's work item layouts.


import type { Project } from "@1neon/domain";
import { FileText, LayoutDashboard, Layers, ListChecks, MessagesSquare } from "lucide-react";
import { NavLink } from "react-router";
import { PageEditor } from "../components/PageEditor.tsx";
import { pagesPath } from "../components/Write.tsx";
import { useOrg } from "../components/Shell.tsx";
import { prefs } from "../lib/prefs.ts";


/** The lenses, in the order the switch shows them. Updates is the project's conversation and what changed.
 * NEON keeps the stored ID "steps", so saved choices need no migration. Work is the list, board, and timeline
 * in one place; the older "board" and "timeline" lenses live on as its layouts (see lensFor) */
export const LENSES = [
  { id: "overview", label: "Overview", hint: "What it is and where it stands", icon: LayoutDashboard },
  { id: "page", label: "Page", hint: "Write it down", icon: FileText },
  { id: "updates", label: "Updates", hint: "Talk it through", icon: MessagesSquare },
  { id: "work", label: "Work", hint: "List, board, and timeline", icon: ListChecks },
  { id: "steps", label: "NEON", hint: "Needs, Execute, Observe, Normalize", icon: Layers },
] as const;
export type Lens = (typeof LENSES)[number]["id"];

// A person's own lens for a project, remembered in this browser
const mine = (pid: string) => `lens:${pid}`;

/** What a stored or remembered lens name means now: the old board and timeline are Work, opening on that layout */
export function lensName(name: string | undefined | null): { lens: Lens; layout?: string } | undefined {
  if (name === "board" || name === "timeline") return { lens: "work", layout: name };
  return name && LENSES.some((l) => l.id === name) ? { lens: name as Lens } : undefined;
}

/** The lens a project opens on: this person's last choice, else the project's, else its Overview */
export function lensFor(p: Project): Lens {
  return (lensName(prefs.get(mine(p.id))) ?? lensName(p.lens) ?? { lens: p.workflow === "bench" ? "page" : "overview" }).lens;
}

/** The Work layout an older choice asked for (a remembered or stored Board or Timeline lens), if any */
export function impliedLayout(p: Project): string | undefined {
  return (lensName(prefs.get(mine(p.id))) ?? lensName(p.lens))?.layout;
}

/** Remember a person's lens for a project */
export function keepLens(pid: string, lens: Lens) {
  prefs.set(mine(pid), lens);
}


/** The view switch, the current one lit. NEON's phases open from the path above it (components/NeonPath.tsx), so it isn't listed here */
export function LensBar({ base, current, pid }: { base: string; current: Lens; pid: string }) {
  return (
    <nav className="lens-bar" aria-label="Look at this project as" data-tour="lenses">
      {LENSES.filter((l) => l.id !== "steps").map((l) => {
        const Icon = l.icon;
        return (
          <NavLink key={l.id} to={`${base}/${l.id}`} className={current === l.id ? "on" : ""} aria-current={current === l.id ? "page" : undefined} title={l.hint} onClick={() => keepLens(pid, l.id)}>
            <Icon size={16} aria-hidden="true" /><span>{l.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}


/** The project's shared page, open in place */
export function PageLens({ project: p }: { project: Project }) {
  const { org, canWrite } = useOrg();
  return (
    <section className="lens-page" aria-label="Project page">
      <PageEditor path={`${pagesPath(org.id, p.id)}/main`} canEdit={canWrite && !p.archived} project={{ id: p.id, page: "main", archived: p.archived }} placeholder="Write anything about this project: what you need, notes from a call, ideas, links. Everyone on it sees your words as you type." />
    </section>
  );
}
