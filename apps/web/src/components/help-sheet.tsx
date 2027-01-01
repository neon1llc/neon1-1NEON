// apps/web/src/components/help-sheet.tsx - What "?" opens: every page's words and the sheet that shows them, and the welcome
// offer. It loads once the first screen is in, or when first asked for if that is sooner (help.tsx).


import { nameProblem } from "@1neon/domain/src/names.ts";
import { useState } from "react";
import { Link } from "react-router";
import words from "../help/guides.json";
import type { Step } from "../lib/tour.ts";
import { Dialog } from "./ui.tsx";


/** A page's guidance: what it's for in one line, a few how-tos, and its spotlight tour */
interface Guide {
  title: string;
  purpose: string;
  howto: string[];
  tour: Step[];
}


// The pages that have guidance; every signed-in route maps to one
type PageKey = "home" | "projects" | "project" | "newproject" | "people" | "files" | "settings" | "me" | "contact" | "all" | "proposal" | "invoice" | "agreement" | "clients" | "allsettings" | "needs" | "execute" | "observe" | "normalize" | "statusreport" | "closeout";


// The words come from neon1-corpus (corpus/1neon/page-help.md) through scripts/help.mjs. The tours point at
// data-tour names that pages put on their elements. A free account's own people see less on some pages, so their help differs
interface Guides { pages: Record<PageKey, Guide>; free: Partial<Record<PageKey, { purpose?: string; howto: string[] }>> }
const GUIDES = words as unknown as Guides;


/** The guide for the page at this path */
function pageKey(path: string): PageKey {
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


/** The steps of the tour of the page at this path */
export const pageTour = (path: string) => GUIDES.pages[pageKey(path)].tour;


// Where Neo answers from the organization's work, Home and a project say how to ask
const TRIN_TIP = "Ask Neo, from the round button at the bottom right (Project tab), what's stuck, what was decided, or what's next.";


/** The help sheet: what this page is for, a few how-tos, and its tour */
export function HelpSheet({ open, onClose, path, free, trin, onTour, onFull }: { open: boolean; onClose: () => void; path: string; free: boolean; trin: boolean; onTour: () => void; onFull: () => void }) {
  const key = pageKey(path), g = { ...GUIDES.pages[key], ...(free ? GUIDES.free[key] : undefined) };
  const howto = trin && (key === "home" || key === "project") ? [...g.howto, TRIN_TIP] : g.howto;
  return (
    <Dialog open={open} onClose={onClose} label={`Help: ${g.title}`} title={g.title} className="sheet" settingsHeader>
      <h2>{g.purpose}</h2>
      {/* What you can do leads: the tours sit right under what the page is for, then the list */}
      <div className="actions help-tours">
        {g.tour.length > 0 && <button className="btn btn-primary" onClick={onTour}>Tour this page</button>}
        <button className="btn btn-ghost" onClick={onFull}>Full tour</button>
      </div>
      <ul className="howto">{howto.map((h) => <li key={h}>{h.replaceAll("**", "")}</li>)}</ul>
      <p className="small muted"><Link to="/faqs" onClick={onClose}>FAQs</Link> · {!path.startsWith("/all") && <><Link to="/contact" onClick={onClose}>Contact neon1</Link> · </>}<Link to="/example" onClick={onClose}>Sample project</Link> · <a href="/1NEON/live">Walkthrough</a></p>
    </Dialog>
  );
}


/** First sign-in: offer the tour, with remind-me and skip. `onName` gets the name typed here while it's a good one */
export function Welcome({ open, onClose, ask, neon1, onName, onStart, onPutOff }: { open: boolean; onClose: () => void; ask: boolean; neon1: boolean; onName: (name: string) => void; onStart: () => void; onPutOff: (tour: "later" | "done") => void }) {
  const [name, setName] = useState("");
  const [nameLeft, setNameLeft] = useState(false);
  const problemOf = (typed: string) => (typed.trim() ? nameProblem(typed, { neon1 }) : undefined);
  const nameError = problemOf(name);
  return (
    <Dialog open={open} onClose={onClose} label="Welcome to 1NEON">
      <p className="eyebrow">Welcome to 1NEON</p>
      <h2>New here? Take the 1-minute tour.</h2>
      {ask && (
        <div style={{ margin: "var(--sp-3) 0" }}>
          <label htmlFor="welcome-name">Your name</label>
          <input id="welcome-name" value={name} onChange={(e) => { setName(e.target.value); onName(problemOf(e.target.value) ? "" : e.target.value.trim()); }} maxLength={80} autoComplete="name" placeholder="First and last name" onBlur={() => setNameLeft(true)} onFocus={() => setNameLeft(false)} aria-invalid={nameLeft && nameError ? true : undefined} aria-describedby={nameLeft && nameError ? "welcome-name-error" : undefined} />
          {nameLeft && nameError && <p className="small field-error" id="welcome-name-error" role="status">{nameError}</p>}
        </div>
      )}
      {/* The tour first, full width; the two ways to put it off side by side under it, quiet */}
      <div className="welcome-acts">
        <button className="btn btn-primary" onClick={() => (nameError ? setNameLeft(true) : onStart())}>Start the tour</button>
        <button className="btn" onClick={() => onPutOff("later")}>Remind me later</button>
        <button className="btn" onClick={() => onPutOff("done")}>Skip</button>
      </div>
      <p className="small muted">You can replay it anytime from {document.querySelector(".top .help-btn[hidden]") ? <><b>Help for this page</b> in Menu</> : <><b>?</b> at the top right</>}, or from your profile.</p>
    </Dialog>
  );
}
