// apps/web/src/components/Help.tsx - Guidance: the welcome tour on first sign-in, the "?" help
// sheet on every page, and the short spotlight tours both start. Tours use driver.js (MIT).


// Straight from schema-free domain modules, not the package barrel, so the first download carries no Zod (vite.config.ts)
import type { User } from "@1neon/domain";
import { nameProblem } from "@1neon/domain/src/forms.ts";
import { useQueryClient } from "@tanstack/react-query";
import type { Driver, DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { api, DEMO, LIVE } from "../lib/api.ts";
import type { Me, OrgResponse } from "../lib/types.ts";
import { Dialog, useToast } from "./ui.tsx";
import { lessMotion } from "../lib/motion.ts";
import { limitedProspect } from "../lib/prospect.ts";
import { settled } from "../lib/settled.ts";


// --- What each page is for --------------------------------------------------------


/** One step of a spotlight tour: the element it points at (by data-tour name) and two short lines */
export interface Step {
  at: string;
  title: string;
  text: string;
  // Another selector for the same element, where a page doesn't own it (the site's chat launcher)
  also?: string;
  // The words to say when `also` stands in
  alsoText?: string;
}


/** A page's guidance: what it's for in one line, a few how-tos, and its spotlight tour */
interface Guide {
  title: string;
  purpose: string;
  howto: string[];
  tour: Step[];
}


// The pages that have guidance; every signed-in route maps to one
export type PageKey = "home" | "projects" | "project" | "newproject" | "people" | "files" | "settings" | "me" | "contact" | "all" | "proposal" | "invoice" | "agreement" | "clients" | "allsettings" | "needs" | "execute" | "observe" | "normalize" | "statusreport" | "closeout";


// The words come from neon1-corpus (corpus/1neon/page-help.md) through scripts/help.mjs. The tours point at
// data-tour names that pages put on their elements. A free account's own people see less on some pages, so their help differs
interface Guides { pages: Record<PageKey, Guide>; free: Partial<Record<PageKey, { purpose?: string; howto: string[] }>> }

// Every page's words are 23 KB, so they come once the first screen is in, or when first asked for if that is sooner.
// A download that fails is asked for again the next time
let words: Promise<Guides> | undefined;
const guides = () => (words ??= import("../help/guides.json").then((m) => m.default as unknown as Guides, (e: unknown) => { words = undefined; throw e; }));


/** The guide for the page at this path */
export function pageKey(path: string): PageKey {
  if (path.startsWith("/all/me")) return "me";
  if (path.startsWith("/all/clients") || path.startsWith("/all/prospects")) return "clients";
  if (path.startsWith("/all/settings")) return "allsettings";
  if (path.startsWith("/all")) return "all";
  if (path.startsWith("/me")) return "me";
  if (path.startsWith("/contact")) return "contact";
  if (/\/projects\/new$/.test(path)) return "newproject";
  if (/\/projects\/[^/]+\/proposal$/.test(path)) return "proposal";
  if (/\/projects\/[^/]+\/invoices\//.test(path)) return "invoice";
  if (/\/projects\/[^/]+\/status-report$/.test(path)) return "statusreport";
  if (/\/projects\/[^/]+\/closeout$/.test(path)) return "closeout";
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
  // A step that lands on the element the step before it spotlighted is dropped, so a stand-in never repeats it
  let prev: HTMLElement | undefined;
  return steps.flatMap((s) => {
    // On screen means laid out and inside the viewport; the phone menu slides its items off to the left
    // The step's own element first; `also` only stands in when that one is off screen
    const shown = (e: HTMLElement) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth;
    };
    const own = [...document.querySelectorAll<HTMLElement>(`[data-tour="${s.at}"]`)].find(shown);
    const el = own ?? (s.also ? [...document.querySelectorAll<HTMLElement>(s.also)].find(shown) : undefined);
    if (!el || el === prev) return [];
    prev = el;
    return [{ element: el, popover: { title: s.title, description: (!own && s.alsoText) || s.text } }];
  });
}


// The tour on screen, if any; `quiet` ends it without counting it as finished
let current: { d: Driver; quiet: boolean } | undefined;
// Counts starts and ends, so a tour ended while driver.js is still loading never appears
let turn = 0;

/** End a tour that's showing without marking it done (the walkthrough rewinding past it) */
export function endTour() {
  turn++;
  if (!current) return;
  current.quiet = true;
  current.d.destroy();
}

/** Run a spotlight tour: everything else is shaded, one short popover at a time.
 * driver.js loads with the first tour, so it stays out of the entry */
export function runTour(steps: Step[], onDone?: () => void) {
  const list = visible(steps);
  if (!list.length) {
    onDone?.();
    return;
  }
  const mine = ++turn;
  void import("driver.js").then(({ driver }) => {
    if (mine === turn) drive(driver, list, onDone);
  });
}

// Run a guided tour over the given steps, then call onDone
function drive(driver: typeof import("driver.js").driver, list: DriveStep[], onDone?: () => void) {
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


// Where the bar has no room for "?" it's a row in the menu (lib/barfit.ts), so those steps point at the Menu button
const HELP_IN_MENU = { also: ".tabbar .menu-btn, .top .menu-btn" };

// The welcome tour: the frame first (menu, search, help), then this page's own steps, then where to replay it
const FRAME: Step[] = [
  // With the menu tucked away (a desktop's default), Home points at the 1NEON mark and Projects at the menu button
  { at: "nav-home", also: ".top-brand", title: "Home", text: "Start here. It shows what needs you." },
  { at: "nav-projects", also: "[data-tour=menu]", title: "Projects", text: "A project is one piece of work, with its requests, tasks, results, and files. Most move through Needs, Execute, Observe, and Normalize, which makes the result the normal way you work." },
  { at: "menu", also: ".tabbar .menu-btn", title: "Menu", text: "Every page. The sliders at its foot set theme, size, and motion. Choose Mini on your profile to keep the menu's icons on screen." },
  { at: "search", title: "Search", text: "Find any project, task, person, or file, or start something new." },
  { at: "help", ...HELP_IN_MENU, title: "Help", text: "Tap ? on any page for a short guide to it.", alsoText: "In Menu, Help for this page is a short guide to any page." },
];
const LAST: Step = { at: "help", ...HELP_IN_MENU, title: "You're set", text: "Replay this tour anytime from ? or from your profile.", alsoText: "Replay this tour anytime from Help for this page, in Menu, or from your profile." };

// The round button at the bottom right: Neo, who also answers about an organization's projects and how to use 1NEON where that is on
function chatStep(trin: boolean, operator: boolean): Step {
  const asks = trin ? "Neo about neon1, and on the Project tab about your projects and how to use 1NEON" : "Neo about neon1";
  const talk = operator ? "chat with the client" : "message neon1";
  return { at: "neo", also: ".n1chat-launch", title: trin ? "Neo and chat" : "Chat", text: `Ask ${asks}, or ${talk}.` };
}

// Where Neo answers from the organization's work, Home and a project say how to ask
const TRIN_TIP = "Ask Neo, from the round button at the bottom right (Project tab), what's stuck, what was decided, or what's next.";


// --- Help sheet, welcome dialog, and the context that opens them ------------------


// Opens the help sheet and starts the welcome tour from anywhere in the frame
const HelpCtx = createContext<{ open: () => void; welcomeTour: () => void }>({ open: () => undefined, welcomeTour: () => undefined });
export const useHelp = () => useContext(HelpCtx);


/** Provides the "?" sheet and the welcome tour, and offers the tour once per sign-in until it's done */
export function HelpProvider({ me, children }: { me: Me; children: ReactNode }) {
  const qc = useQueryClient();
  const toast = useToast();
  const loc = useLocation();
  const [sheet, setSheet] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const key = pageKey(loc.pathname);
  const [help, setHelp] = useState<Guides>();
  useEffect(() => { void settled(qc).then(guides).then(setHelp).catch(() => undefined); }, [qc]);
  // The sheet or the tour, once its words are here
  const withWords = useCallback((then: (g: Guides) => void) => {
    guides().then((g) => { setHelp(g); then(g); }, () => toast("Help didn't load. Check your connection and try again."));
  }, [toast]);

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
      // Not saved: the offer simply comes back next time. A typed name is said, so it isn't taken as kept
      if (named.name) toast("Your name didn't save. Add it in your profile.");
    }
  }, [me, qc, name, toast]);

  // The organization in view, if any (Trin works inside one)
  const orgId = me.orgs.find((o) => o.slug === /^\/o\/([^/]+)/.exec(loc.pathname)?.[1])?.id;
  const withTrin = Boolean(me.trin && orgId);

  // The whole tour; finishing or closing it counts as done, since ? brings it back
  const welcomeTour = useCallback(() => {
    setSheet(false);
    setWelcome(false);
    withWords((h) => setTimeout(() => runTour([...FRAME, chatStep(withTrin, me.operator), ...h.pages[key].tour, LAST], () => void saveTour("done")), 250));
  }, [key, saveTour, me.operator, withTrin, withWords]);

  // Offer the tour once per browser session while it's new or postponed
  useEffect(() => {
    // The interactive demo opens on the person's own work; the tour stays under Help. The walkthrough shows the offer as part of its story
    if (me.user.tour === "done") return;
    try {
      const offered = sessionStorage.getItem("1neon.tour-offered");
      // In the demo only the browser checks ask for the offer, to check the window itself
      if (offered === "1" || (DEMO && !LIVE && offered !== "ask")) return;
    } catch {
      // No storage: offer it anyway
    }
    // Someone who followed a link to one item came for that item: the tour waits for the next visit
    if (window.location.hash.startsWith("#item-")) return;
    // Someone who opened the new-project form came to write: the offer never lands on top of it
    if (window.location.pathname.endsWith("/projects/new")) return;
    // The flag is set when the offer shows, so a remount before then doesn't swallow it
    const t = setTimeout(() => {
      try { sessionStorage.setItem("1neon.tour-offered", "1"); } catch { /* no storage */ }
      setWelcome(true);
    }, 700);
    return () => clearTimeout(t);
  }, [me.user.tour]);

  const value = useMemo(() => ({ open: () => withWords(() => setSheet(true)), welcomeTour }), [welcomeTour, withWords]);
  // The organization in the address, once loaded, says whether this person sees the free-account page
  const nameError = name.trim() ? nameProblem(name, { neon1: me.operator }) : undefined;
  const free = limitedProspect(orgId ? qc.getQueryData<OrgResponse>(["org", orgId])?.org : undefined, me.operator);
  const merged = help && { ...help.pages[key], ...(free ? help.free[key] : undefined) };
  const g = merged && withTrin && (key === "home" || key === "project") ? { ...merged, howto: [...merged.howto, TRIN_TIP] } : merged;
  return (
    <HelpCtx.Provider value={value}>
      {children}
      {/* The help sheet: what this page is for, a few how-tos, and its tour */}
      {g && <Dialog open={sheet} onClose={() => setSheet(false)} label={`Help: ${g.title}`} title={g.title} className="sheet" settingsHeader>
        <h2>{g.purpose}</h2>
        {/* What you can do leads: the tours sit right under what the page is for, then the list */}
        <div className="actions help-tours">
          {g.tour.length > 0 && <button className="btn btn-primary" onClick={() => { setSheet(false); setTimeout(() => runTour(g.tour), 250); }}>Tour this page</button>}
          <button className="btn btn-ghost" onClick={welcomeTour}>Full tour</button>
        </div>
        <ul className="howto">{g.howto.map((h) => <li key={h}>{h}</li>)}</ul>
        <p className="small muted"><Link to="/faqs" onClick={() => setSheet(false)}>FAQs</Link> · {!loc.pathname.startsWith("/all") && <><Link to="/contact" onClick={() => setSheet(false)}>Contact neon1</Link> · </>}<Link to="/example" onClick={() => setSheet(false)}>Sample project</Link> · <a href="/1NEON/live">Walkthrough</a></p>
      </Dialog>}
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
        {/* The tour first, full width; the two ways to put it off side by side under it, quiet */}
        <div className="welcome-acts">
          <button className="btn btn-primary" onClick={() => (nameError ? setNameLeft(true) : welcomeTour())}>Start the tour</button>
          <button className="btn" onClick={() => { setWelcome(false); void saveTour("later"); }}>Remind me later</button>
          <button className="btn" onClick={() => { setWelcome(false); void saveTour("done"); }}>Skip</button>
        </div>
        <p className="small muted">You can replay it anytime from {document.querySelector(".top .help-btn[hidden]") ? <><b>Help for this page</b> in Menu</> : <><b>?</b> at the top right</>}, or from your profile.</p>
      </Dialog>
    </HelpCtx.Provider>
  );
}
