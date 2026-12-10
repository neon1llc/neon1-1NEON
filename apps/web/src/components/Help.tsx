// apps/web/src/components/Help.tsx - Guidance: the welcome tour on first sign-in, the "?" help
// sheet on every page, and the short spotlight tours both start. Tours use driver.js (MIT).


import { nameProblem, type User } from "@1neon/domain";
import { useQueryClient } from "@tanstack/react-query";
import { driver, type DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { api } from "../lib/api.ts";
import type { Me, OrgResponse } from "../lib/types.ts";
import { Dialog } from "./ui.tsx";
import { lessMotion } from "../lib/motion.ts";
import { limitedProspect } from "../lib/prospect.ts";


// --- What each page is for --------------------------------------------------------


/** One step of a spotlight tour: the element it points at (by data-tour name) and two short lines */
export interface Step {
  at: string;
  title: string;
  text: string;
  // Another selector for the same element, where a page doesn't own it (the site's chat launcher)
  also?: string;
}


/** A page's guidance: what it's for in one line, a few how-tos, and its spotlight tour */
interface Guide {
  title: string;
  purpose: string;
  howto: string[];
  tour: Step[];
}


// The pages that have guidance; every signed-in route maps to one
export type PageKey = "home" | "projects" | "project" | "newproject" | "people" | "files" | "settings" | "me" | "contact" | "all" | "proposal" | "invoice" | "agreement" | "prospects" | "needs" | "execute" | "observe" | "normalize";


// Plain words, one idea per line. The tours point at data-tour names that pages put on their elements
export const GUIDES: Record<PageKey, Guide> = {
  home: {
    title: "Home",
    purpose: "Your starting point: what needs you, and what changed lately.",
    howto: ["Needs you lists what's waiting on you, most pressing first. A waiting decision is also emailed after 3 and 7 business days.", "With projects waiting for an assessment, ask for one under Next step.", "On the calendar, choose a day to see it. Editors add leave, closures, meetings, and care plan dates.", "View holds the other cards: To do, Movement, Visuals, and Shortcuts. A count on View means a hidden card holds something.", "Badges count what a card holds: red is urgent, amber suggested, green to know.", "Arrange, under View: hold a card to move it, drag its edge to resize, or open its gear. A preset size ends where the card's content ends; a size you drag is kept, and the content rearranges to fit it. Tidy up repacks everything."],
    tour: [
      { at: "next-step-ask", title: "Next step", text: "Outline a project, then ask for an assessment of up to three. Add a note, then send. You can edit or withdraw it until it goes." },
      { at: "needs-you", title: "Needs you", text: "Things waiting on you: approvals, tasks, and files to send. Open one to act on it." },
      { at: "coming-up", title: "Calendar", text: "Work due, milestones, targets, and your events. Choose a day to see or add. Past, Overdue, Upcoming, and Repeated open below." },
      { at: "glance", title: "Projects at a glance", text: "Each project's stage, health, progress, late work, and what's next." },
      { at: "weekly", title: "Finished per week", text: "Items finished each week for the last eight weeks." },
      { at: "get-to-know", title: "Get to know 1NEON", text: "A way to message me, a sample project, a walkthrough, the demo, and the FAQs. Hide it when you're done." },
      { at: "get-started", title: "Get started", text: "A short setup checklist. It goes away when done." },
      { at: "activity", title: "Activity log", text: "What people did lately, newest first, with each edit's changes. Scroll inside it for more." },
    ],
  },
  projects: {
    title: "Projects",
    purpose: "Every project, as a list, a board by stage, or a timeline.",
    howto: ["Switch between List, Board, and Timeline.", "Search, filter by phase, or sort the list.", "On the Board, editors and admins hold a card or use its Move to menu. Moving past Decide without an approved option asks for a reason.", "Editors and admins start a New project, and archive or restore one from its row menu."],
    tour: [
      { at: "new-project", title: "New project", text: "A name and how you like to see the work." },
          { at: "project-list", title: "Your projects", text: "Each row shows the stage, health, and target date." },
      { at: "board-column", title: "Stages", text: "Columns run left to right, from the first call to care after handover." },
      { at: "board-card", title: "Projects", text: "Hold a card to move it to another stage, or open it to see the work." },
    ],
  },
  project: {
    title: "Project",
    purpose: "One project, seen the way you work. Overview says what it is and where it stands.",
    howto: ["The NEON path under the name shows the phase and stage it's in. Tap a phase to open its work.", "Pick how to look at it: Overview, Page to write together, Updates to talk it through, Board to move cards, or Timeline to plan by dates. Everyone sees the same work, and your pick is remembered.", "Updates is the conversation: write to everyone on the project. Each person gets it by email and can reply to that email.", "Start with Next step.", "Once an option is approved, Kickoff lists what's still to settle. Each line opens the place to settle it.", "Each NEON layer has its own help. Tap an item's title for its status, owner, due date, details, and comments.", "Until a decision, Ready for Execute shows what's left to outline. Everything in it is optional.", "Editors and admins post a status update under Updates, with the project's health.", "A client admin names the decision maker under People."],
    tour: [
      { at: "lenses", title: "Ways to look at it", text: "Overview, Page, Updates, Board, or Timeline. Same work, your choice." },
      { at: "next-step", title: "Next step", text: "What has to happen now, and who it's waiting on." },
      { at: "readiness", title: "Ready for Execute", text: "0 to 100% before work starts: six outline parts, the assessment, options, and a decision." },
      { at: "layers", title: "The NEON path", text: "Needs: what's wanted. Execute: the work. Observe: the results. Normalize: making it the normal way you work. The filled phase is where the project is." },
    ],
  },
  needs: {
    title: "Needs",
    purpose: "What's wanted, the options, and the decision.",
    howto: ["Anyone here can add a request and comment.", "Send a file neon1 asked for with Upload beside it.", "Compare options, then Read the proposal for the full terms. A quick fix has one quote instead.", "To approve, type your name as your signature. That's for the decision maker, or a client admin if none is named, once your organization signs the service agreement."],
    tour: [{ at: "next-step", title: "Next step", text: "What has to happen now, and who it's waiting on." }, { at: "layers", title: "The NEON path", text: "Needs, Execute, Observe, and Normalize. The filled phase is where the project is; tap any to open its work." }],
  },
  execute: {
    title: "Execute",
    purpose: "The work: tasks, purchases, hours, and invoices.",
    howto: ["Tap an item's title for its owner, due date, details, and comments.", "You buy listed purchases in your organization's name and attach the receipt. neon1 buys one only after the decision maker initials it, and bills it at cost.", "neon1 logs hours. On an estimate, they're shown against its range.", "Open an invoice to read, print, or pay it, or to dispute part of it.", "A change that moves the agreed time or cost waits for the decision maker's initials.", "Delivery and review shows the handover, your review date, the defect period, and anything neon1 is waiting on."],
    tour: [{ at: "next-step", title: "Next step", text: "What has to happen now, and who it's waiting on." }, { at: "layers", title: "The NEON path", text: "Needs, Execute, Observe, and Normalize. The filled phase is where the project is; tap any to open its work." }],
  },
  observe: {
    title: "Observe",
    purpose: "Whether it worked: measures, checks, and incidents.",
    howto: ["Editors and admins add a dated reading to a measure, shown against its starting number and target.", "Tick a check once it's tested."],
    tour: [{ at: "next-step", title: "Next step", text: "What has to happen now, and who it's waiting on." }, { at: "layers", title: "The NEON path", text: "Needs, Execute, Observe, and Normalize. The filled phase is where the project is; tap any to open its work." }],
  },
  normalize: {
    title: "Normalize",
    purpose: "Handover, training, and care.",
    howto: ["Tick handover steps as they're done.", "When neon1 records the handover, please review within 10 business days. The decision maker signs once to accept, and silence never counts as acceptance. Check it and accept takes one step early.", "A care plan shows the hours used this month against the hours it includes.", "After handover, Closeout record is one page of what was agreed, accepted, and left open. Print it or download it as Word.", "How did it go? is optional. neon1 quotes it only if you tick the box, without names."],
    tour: [{ at: "next-step", title: "Next step", text: "What has to happen now, and who it's waiting on." }, { at: "layers", title: "The NEON path", text: "Needs, Execute, Observe, and Normalize. The filled phase is where the project is; tap any to open its work." }],
  },
  newproject: {
    title: "New project",
    purpose: "Start a project on one screen.",
    howto: ["Only the name is required.", "Pick how you like to see the work: Page, Updates, Board, Timeline, or NEON (it opens on its current phase). Anyone can switch later, and every project has an Overview.", "More about it holds the kind of work (Quick fix among them), what done looks like, an example, a target date, and measures.", "Ask for a quote or a proposal from inside the project."],
    tour: [{ at: "wizard", title: "One screen", text: "A name and how you like to see the work. You can change everything later." }],
  },
  people: {
    title: "People",
    purpose: "Who's in this organization, and what each person can do.",
    howto: ["Admins invite by email, resend an invitation, change access, and deactivate or reactivate people.", "Inviting and access changes ask you to confirm it's you.", "A suspended account reads only. Its owner, or an admin, can ask to recommission it."],
    tour: [
      { at: "invite", title: "Invite people", text: "Type their email. They get a link and sign in with a code." },
      { at: "people-list", title: "Access", text: "Change what someone can do, or deactivate them." },
    ],
  },
  files: {
    title: "Files",
    purpose: "Every file shared in this organization.",
    howto: ["Choose where to file before you upload: the organization, a project, or one of its layers.", "Up to 100 MB each.", "To write instead, open Pages with the pen at the top. A page can be saved here as a copy.", "Move refiles a file. Whoever uploaded it, or an admin, can delete it.", "To mark up a proposal, upload your edited Word copy here."],
    tour: [{ at: "upload", title: "Upload", text: "Drop a file here, or choose one." }],
  },
  settings: {
    title: "Settings",
    purpose: "Your organization: its details, agreement, data, workflows, and blueprints.",
    howto: ["See your organization's details. Admins can change where it's based, its website, and its LinkedIn company page.", "Read the service agreement and see your case study and client list choices.", "Admins download a copy of everything under Your data.", "Open Core, Established, or Full to see its lanes. Duplicate one to make a workflow of your own, then add, rename, reorder, limit, or hide its lanes.", "Choose the default workflow, and a different one for any project type.", "Under Blueprints, pick a type in a workflow to see what each lane asks. Duplicate a blueprint, change it, and link it to a workflow of your own."],
    tour: [{ at: "stages", title: "Lanes", text: "Each row is a column on the board, under its NEON phase." }],
  },
  me: {
    title: "Your profile",
    purpose: "Your details, preferences, notifications, security, and sign out.",
    howto: ["Add your LinkedIn, business page, and website, if you like. People in your organizations see them.", "Most changes save by themselves. Phone and text settings have their own Save.", "Choose what reaches you by email or text under Notifications.", "Add a passkey, authenticator app, or text codes under Security. Admin actions need one.", "Under Help, replay the tour or bring back Get to know 1NEON. Sign out is below."],
    tour: [{ at: "passkey", title: "Two-step verification", text: "Add a passkey, authenticator app, or text codes. Admins need one to manage people and settings." }],
  },
  contact: {
    title: "Contact",
    purpose: "Chat, email, call or text, send a message, or book a call.",
    howto: ["Chat is shared with everyone in your organization. Turn on private to keep a message between you and me.", "Write about a project in that project, so it stays together."],
    tour: [],
  },
  all: {
    title: "All clients",
    purpose: "Every client's projects on one read-only board.",
    howto: ["Switch between List and Board.", "Open a client or a project to make changes. Archived projects are left out."],
    tour: [{ at: "board-column", title: "Read only", text: "Look across clients here. Changes happen inside each client." }],
  },
  proposal: {
    title: "Proposal",
    purpose: "The proposal or quote as one document.",
    howto: ["You can read a draft. Approval opens once neon1 issues it, and earlier revisions stay readable.", "Print or save as PDF. An issued proposal also downloads as Word.", "To suggest changes, comment on the option or quote.", "Approve on the project's Needs tab."],
    tour: [],
  },
  invoice: {
    title: "Invoice",
    purpose: "What's billed, what's paid, and what's left.",
    howto: ["Pay online by bank transfer or card. 1NEON never sees your card or bank details.", "For check, Zelle, or wire, put the invoice number in the memo.", "If a line looks wrong, choose Dispute part of this invoice. The rest stays due on its date.", "Print or save it as a PDF. Once it's paid in full, it's your receipt."],
    tour: [],
  },
  agreement: {
    title: "Service agreement",
    purpose: "neon1's terms for all work with your organization.",
    howto: ["An admin signs at the bottom with a typed name, before the first approval, giving the legal name and mailing address.", "Choose about anonymized case studies and neon1's client list. Nothing is selected for you.", "An admin can change either choice later on this page.", "Signatures lists each signature and its edition, with a copy to download."],
    tour: [],
  },
  prospects: {
    title: "Potentials",
    purpose: "Free accounts and clients you made potentials, with recommission requests and every suspension above them.",
    howto: ["Promote makes one a client. You can also suspend, keep, or delete an account, and pause sign-up.", "Recommission lifts a suspension; Set aside closes a request without lifting it.", "The chat inbox here lists potentials only."],
    tour: [],
  },
};


// A free account's own people see less on these pages, so their help differs
export const FREE: Partial<Record<PageKey, { purpose?: string; howto: string[] }>> = {
  home: { howto: ["Outline up to three projects, then ask for an assessment under Next step.", "On the calendar, choose a day to see it or add to it.", "Your account shows how long it's kept, with Keep it 30 more days and Download a copy.", "View shows or hides any card; Arrange moves and resizes them; Tidy up repacks them."] },
  project: { howto: ["The NEON path shows the phase it's in; tap a phase to open its work.", "Pick how to look at it: Overview, Page, Updates, Board, or Timeline. Everyone sees the same work.", "Updates is the conversation: write to everyone on the project. Each person gets it by email and can reply to that email.", "Start with Next step.", "Each NEON layer has its own help. Tap an item's title for its status, owner, due date, details, and comments.", "Ready for Execute shows what's left to outline. Everything in it is optional.", "Post a status update under Updates, with the project's health."] },
  needs: { purpose: "What's wanted.", howto: ["Add requests and the details behind them. Tap an item's title to comment.", "Options and approvals start once we're working together."] },
  execute: { purpose: "The work: tasks, milestones, and changes.", howto: ["Tap an item's title for its owner, due date, details, and comments."] },
  normalize: { howto: ["Tick handover steps as they're done."] },
  people: { howto: ["Inviting people starts once we're working together."] },
  files: { howto: ["Choose where to file before you upload: the organization, a project, or one of its layers.", "10 files, 10 MB each and 50 MB in all.", "Whoever uploaded a file, or an admin, can delete it."] },
  settings: { purpose: "Your organization: its details, data, and workflows.", howto: ["Admins can change where it's based, its website, and its LinkedIn company page.", "Admins download a copy of everything under Your data.", "Workflows open up once we're working together."] },
};


/** The guide for the page at this path */
export function pageKey(path: string): PageKey {
  if (path.startsWith("/all/me")) return "me";
  if (path.startsWith("/all/contact")) return "contact";
  if (path.startsWith("/all/prospects")) return "prospects";
  if (path.startsWith("/all")) return "all";
  if (path.startsWith("/me")) return "me";
  if (path.startsWith("/contact")) return "contact";
  if (/\/projects\/new$/.test(path)) return "newproject";
  if (/\/projects\/[^/]+\/proposal$/.test(path)) return "proposal";
  if (/\/projects\/[^/]+\/invoices\//.test(path)) return "invoice";
  const tab = /\/projects\/[^/]+\/(needs|execute|execution|observe|observation|normalize|next)$/.exec(path)?.[1];
  if (tab) return tab === "execution" ? "execute" : tab === "observation" ? "observe" : tab === "next" ? "normalize" : (tab as PageKey);
  if (/\/projects\/[^/]+/.test(path)) return "project";
  if (path.endsWith("/agreement")) return "agreement";
  if (path.endsWith("/projects")) return "projects";
  if (path.endsWith("/people")) return "people";
  if (path.endsWith("/documents")) return "files";
  if (path.endsWith("/settings")) return "settings";
  return "home";
}


// --- Spotlight tours ---------------------------------------------------------------


/** Only steps whose element is on screen right now; phones and desktops show different elements */
function visible(steps: Step[]): DriveStep[] {
  return steps.flatMap((s) => {
    // On screen means laid out and inside the viewport; the phone menu slides its items off to the left
    const el = [...document.querySelectorAll<HTMLElement>(`[data-tour="${s.at}"]${s.also ? `, ${s.also}` : ""}`)].find((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth;
    });
    return el ? [{ element: el, popover: { title: s.title, description: s.text } }] : [];
  });
}


// The tour on screen, if any; `quiet` ends it without counting it as finished
let current: { d: ReturnType<typeof driver>; quiet: boolean } | undefined;

/** End a tour that's showing without marking it done (the walkthrough rewinding past it) */
export function endTour() {
  if (!current) return;
  current.quiet = true;
  current.d.destroy();
}

/** Run a spotlight tour: everything else is shaded, one short popover at a time */
export function runTour(steps: Step[], onDone?: () => void) {
  const list = visible(steps);
  if (!list.length) {
    onDone?.();
    return;
  }
  const d = driver({
    steps: list,
    showProgress: list.length > 1,
    progressText: "{{current}} of {{total}}",
    nextBtnText: "Next",
    prevBtnText: "Back",
    doneBtnText: "Done",
    popoverClass: "n1-tour",
    overlayOpacity: 0.6,
    stagePadding: 6,
    stageRadius: 10,
    // With reduced motion the spotlight jumps instead of gliding, and the page doesn't smooth-scroll (AP-07)
    animate: !lessMotion(),
    smoothScroll: !lessMotion(),
    onDestroyed: () => {
      const was = current;
      current = undefined;
      if (!was?.quiet) onDone?.();
    },
  });
  current = { d, quiet: false };
  d.drive();
}


// The welcome tour: the frame first (menu, search, help), then this page's own steps, then where to replay it
const FRAME: Step[] = [
  { at: "nav-home", title: "Home", text: "Start here. It shows what needs you." },
  { at: "nav-projects", title: "Projects and files", text: "Every project as a list, a board by stage, or a timeline; each keeps its needs, work, results, and files together." },
  { at: "menu", title: "Menu", text: "Every page. Choose Mini on your profile to keep the menu's icons on screen." },
  { at: "search", title: "Search", text: "Jump to any page or project, or start something new." },
  { at: "help", title: "Help", text: "Tap ? on any page for a short guide to it." },
];
const LAST: Step = { at: "help", title: "You're set", text: "Replay this tour anytime from ? or from your profile." };

// The round button at the bottom right, named for what it holds here: Neo where its signed-in model is on, Trin inside an organization that has it
function chatStep(neo: boolean, trin: boolean, operator: boolean): Step {
  const asks = [neo && "Neo about 1NEON", trin && "Trin about your projects"].filter(Boolean).join(", ");
  const talk = operator ? "write in the chat" : "message me";
  return { at: "neo", also: ".n1chat-launch", title: trin ? "Trin and chat" : "Chat", text: asks ? `Ask ${asks}, or ${talk}.` : `${talk[0]!.toUpperCase()}${talk.slice(1)}.` };
}

// Where Trin is on, Home and a project say how to ask it
const TRIN_TIP = "Ask Trin, from the round button at the bottom right, what's stuck, what was decided, or what's next.";


// --- Help sheet, welcome dialog, and the context that opens them ------------------


// Opens the help sheet and starts the welcome tour from anywhere in the frame
const HelpCtx = createContext<{ open: () => void; welcomeTour: () => void }>({ open: () => undefined, welcomeTour: () => undefined });
export const useHelp = () => useContext(HelpCtx);


/** Provides the "?" sheet and the welcome tour, and offers the tour once per sign-in until it's done */
export function HelpProvider({ me, children }: { me: Me; children: ReactNode }) {
  const qc = useQueryClient();
  const loc = useLocation();
  const [sheet, setSheet] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const key = pageKey(loc.pathname);

  // The person's tour choice is kept with their account, so it follows them to every device
  const [name, setName] = useState("");
  const [nameLeft, setNameLeft] = useState(false);
  const saveTour = useCallback(async (tour: NonNullable<User["tour"]>) => {
    const cur = qc.getQueryData<Me>(["me"]) ?? me;
    // A name typed in the welcome dialog is saved with the choice, so people show by name to others
    const named = !cur.user.name && name.trim() && !nameProblem(name, { neon1: cur.operator }) ? { name: name.trim() } : {};
    try {
      const user = await api<User>("/me", { method: "PATCH", body: { version: cur.user.version, tour, ...named } });
      qc.setQueryData(["me"], { ...cur, user });
    } catch {
      // Not saved: the offer simply comes back next time
    }
  }, [me, qc, name]);

  // The organization in view, if any (Trin works inside one)
  const orgId = me.orgs.find((o) => o.slug === /^\/o\/([^/]+)/.exec(loc.pathname)?.[1])?.id;
  const withTrin = Boolean(me.trin && orgId);

  // The whole tour; finishing or closing it counts as done, since ? brings it back
  const welcomeTour = useCallback(() => {
    setSheet(false);
    setWelcome(false);
    setTimeout(() => runTour([...FRAME, chatStep(Boolean(me.neo), withTrin, me.operator), ...GUIDES[key].tour, LAST], () => void saveTour("done")), 250);
  }, [key, saveTour, me.neo, me.operator, withTrin]);

  // Offer the tour once per browser session while it's new or postponed
  useEffect(() => {
    if (me.user.tour === "done") return;
    try {
      if (sessionStorage.getItem("1neon.tour-offered")) return;
    } catch {
      // No storage: offer it anyway
    }
    // The flag is set when the offer shows, so a remount before then doesn't swallow it
    const t = setTimeout(() => {
      try { sessionStorage.setItem("1neon.tour-offered", "1"); } catch { /* no storage */ }
      setWelcome(true);
    }, 700);
    return () => clearTimeout(t);
  }, [me.user.tour]);

  const value = useMemo(() => ({ open: () => setSheet(true), welcomeTour }), [welcomeTour]);
  // The organization in the address, once loaded, says whether this person sees the free-account page
  const nameError = name.trim() ? nameProblem(name, { neon1: me.operator }) : undefined;
  const free = limitedProspect(orgId ? qc.getQueryData<OrgResponse>(["org", orgId])?.org : undefined, me.operator);
  const merged = { ...GUIDES[key], ...(free ? FREE[key] : undefined) };
  const g = withTrin && (key === "home" || key === "project") ? { ...merged, howto: [...merged.howto, TRIN_TIP] } : merged;
  return (
    <HelpCtx.Provider value={value}>
      {children}
      {/* The help sheet: what this page is for, a few how-tos, and its tour */}
      <Dialog open={sheet} onClose={() => setSheet(false)} label={`Help: ${g.title}`} className="sheet">
        {/* A visible way out beside Escape and the backdrop (AP-03); the dialog returns focus to the ? button */}
        <button type="button" className="icon-btn sheet-close" onClick={() => setSheet(false)} aria-label="Close help">×</button>
        <p className="eyebrow">Help · {g.title}</p>
        <h2>{g.purpose}</h2>
        <ul className="howto">{g.howto.map((h) => <li key={h}>{h}</li>)}</ul>
        <div className="actions">
          {g.tour.length > 0 && <button className="btn btn-primary" onClick={() => { setSheet(false); setTimeout(() => runTour(g.tour), 250); }}>Tour this page</button>}
          <button className="btn btn-ghost" onClick={welcomeTour}>Full tour</button>
        </div>
        <p className="small muted"><Link to="/faqs" onClick={() => setSheet(false)}>FAQs</Link> · <Link to={loc.pathname.startsWith("/all/") ? "/all/contact" : "/contact"} onClick={() => setSheet(false)}>Contact neon1</Link> · <Link to="/example" onClick={() => setSheet(false)}>Sample project</Link> · <a href="/1NEON/live">Walkthrough</a></p>
      </Dialog>
      {/* First sign-in: offer the tour, with remind-me and skip */}
      <Dialog open={welcome} onClose={() => setWelcome(false)} label="Welcome to 1NEON">
        <p className="eyebrow">Welcome to 1NEON</p>
        <h2>New here? Take the 1-minute tour.</h2>
        {!me.user.name && (
          <div style={{ margin: "var(--sp-3) 0" }}>
            <label htmlFor="welcome-name">Your name</label>
            <input id="welcome-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" placeholder="First and last name" onBlur={() => setNameLeft(true)} onFocus={() => setNameLeft(false)} aria-invalid={nameLeft && nameError ? true : undefined} aria-describedby={nameLeft && nameError ? "welcome-name-error" : undefined} />
            {nameLeft && nameError && <p className="small field-error" id="welcome-name-error" role="status">{nameError}</p>}
          </div>
        )}
        <div className="actions stack-sm">
          <button className="btn btn-primary" onClick={() => (nameError ? setNameLeft(true) : welcomeTour())}>Start the tour</button>
          <button className="btn btn-ghost" onClick={() => { setWelcome(false); void saveTour("later"); }}>Remind me next time</button>
          <button className="btn btn-ghost" onClick={() => { setWelcome(false); void saveTour("done"); }}>Skip</button>
        </div>
        <p className="small muted">You can replay it anytime from <b>?</b> at the top right, or from your profile.</p>
      </Dialog>
    </HelpCtx.Provider>
  );
}
