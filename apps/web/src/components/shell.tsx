// apps/web/src/components/shell.tsx - App frame: sign-in gate, sidebar with the organization
// chooser, top bar, and the org context.


import { keeps } from "@neon1llc/ui/prefs";
import { shortLink } from "../lib/spots.ts";
import { forgetScroll, useSectionPress } from "../lib/scrollmemory.ts";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, Suspense, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { lazyChunk } from "../lib/lazychunk.ts";
import { useMenuFit, useTapOutside } from "@neon1llc/ui/menufit";
import { Content, MenuList, MenuRow, MenuSep, Scrim, Shell, Side, SkipLink, TabBar, Top } from "@neon1llc/portal";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router";
// Straight from schema-free domain modules, not the package barrel, so the first download carries no Zod (vite.config.ts)
import type { Action } from "@1neon/domain";
import { actionOn, allowed, isOwnOrg, mayNameDecider } from "@1neon/domain/src/access.ts";
import { menuOf } from "@1neon/domain/src/plain.ts";
import { PROSPECT_FINAL_DAYS, PROSPECT_GRACE_DAYS, PROSPECT_LIMITS } from "@1neon/domain/src/prospect.ts";
import { api, type ConfirmAsk, DEMO as IN_DEMO, LIVE as IN_LIVE, devUser, askedToWait, HttpError, pickPerson, resetDemo, Unconfirmed } from "../lib/api.ts";
import { failureOf } from "../lib/reads.ts";
import { meRead, orgRead, startHomeReads } from "../lib/home-reads.ts";
import { passkeyAssertion } from "@neon1llc/portal/passkey";
import { SIGN_IN_METHODS } from "../lib/methods.ts";
import { drew, fade, lessMotion } from "../lib/motion.ts";
import { REWIND } from "../lib/nav.ts";
import { Arrive } from "./arrive.tsx";
import { onScreen, settled } from "../lib/settled.ts";
import { useLandOnHash } from "../lib/land.ts";
import { usePersisting } from "../lib/persist.ts";
import { barWait } from "../lib/bar-wait.ts";
import { cleanCode, clearStep, loadStep, ranOut, saveStep, session, UNKNOWN_PASSKEY } from "../lib/signin.ts";
import { invitedEmail } from "../lib/invite.ts";
import { applyHead, headFor } from "../lib/head.ts";
import { invitedHere, INVITED_TITLE } from "../lib/invitations.ts";
import type { Invitation, Me, OrgSummary } from "../lib/types.ts";
import { limitedProspect } from "../lib/prospect.ts";
import { Bell } from "./bell.tsx";
import { Offline } from "./glitch.tsx";
import { PublicLinks, SiteFrame } from "./site-frame.tsx";
import { useSiteTheme } from "../lib/sitetheme.ts";
import { paintTheme, setAccountTheme, watchTheme } from "../lib/themepaint.ts";
import { isSentinel, isDarkLook, lookFor, normalizeLook, onLookChange, resolveTheme, saveLook, sharedThemeChoice, styleChoice } from "../lib/style.ts";
import { PauseBar, PauseNotice, useStatus } from "./pause-bar.tsx";
import { FileText as FileIcon, Folder as FolderIcon, Home as HomeIcon, Menu as MenuIcon, Moon, Search as SearchIcon, Settings as SettingsIcon, Sun, Users as UsersIcon } from "lucide-react";
import { HelpProvider, useHelp } from "./help.tsx";
import { WriteProvider } from "./write.tsx";
import { ReportBug } from "./bug-report.tsx";
import { usePreviewedMenu } from "../lib/preview.ts";
import { rowCut } from "@neon1llc/portal/rowcut";
import { useHelpInMenu } from "../lib/barfit.ts";
import { LoadLine } from "@neon1llc/portal/load-line";
import { line } from "../lib/whole.ts";
import { PasskeyNote, showPasskeyNote } from "./passkey-note.tsx";
import { SuspendBar, useOpenAsks } from "./suspend.tsx";
import { useProspectEverywhere } from "../lib/useprospect.ts";
import { useSearch } from "../lib/usesearch.ts";
import { PreferencesButton } from "./preferences-button.tsx";
import { SignOutButton } from "./sign-out-button.tsx";
import { gate, Stale, type Read } from "./reads.tsx";
import { Arr, Avatar, ClientView, Icon, initials, Rings, useAsk } from "./ui.tsx";
import { prefs } from "../lib/prefs.ts";
import type { SignUpInfo } from "../lib/signup.ts";
import { Wm } from "./wordmark.tsx";
import { MeCtx, useSession, OrgCtx, type OrgCtxValue } from "../lib/context.ts";


// Search and its library load when first used
const Palette = lazyChunk(() => import("./palette.tsx").then((m) => ({ default: m.Palette })));
// Kept out of the first download: sign-up opens from the sign-in screen, the chat launchers draw once the
// account has loaded, and "Confirm it's you" waits for the first time the API asks (ConfirmWhenAsked)
const SignUp = lazyChunk(() => import("./sign-up.tsx").then((m) => ({ default: m.SignUp })));
const PublicTalk = lazyChunk(() => import("./public-talk.tsx").then((m) => ({ default: m.PublicTalk })));
// Few people are invited at any moment, so the invitation's parts load when one is
const InvitedStep = lazyChunk(() => import("./invitations.tsx").then((m) => ({ default: m.InvitedStep })));
const InvitationRows = lazyChunk(() => import("./invitations.tsx").then((m) => ({ default: m.InvitationRows })));
const NoOrganization = lazyChunk(() => import("./invitations.tsx").then((m) => ({ default: m.NoOrganization })));
const ConfirmDialog = lazyChunk(() => import("./confirm.tsx").then((m) => ({ default: m.ConfirmDialog })));

/** Mounts the confirm dialog on the first "1neon:confirm" ask and hands it that first ask, which fired before it was listening */
function ConfirmWhenAsked({ me }: { me: Me }) {
  const [first, setFirst] = useState<ConfirmAsk | undefined>(undefined);
  // One ask only: another made while the dialog loads isn't taken, so its request fails at once rather than waiting unheard
  const held = useRef<ConfirmAsk | undefined>(undefined);
  const from = useRef("");
  useEffect(() => {
    const ask = (e: Event) => {
      if (held.current) return;
      const detail = (e as CustomEvent<ConfirmAsk | null>).detail ?? { approve: false };
      detail.taken = true;
      held.current = detail;
      from.current = location.pathname;
      setFirst(detail);
    };
    addEventListener("1neon:confirm", ask);
    // Gone, or the dialog never loaded: the request is given up. Once the dialog has settled it, this does nothing
    return () => { removeEventListener("1neon:confirm", ask); held.current?.settle?.(false); };
  }, []);
  return first ? <Suspense fallback={null}><ConfirmDialog me={me} first={first} from={from.current} /></Suspense> : null;
}


// --- Session -----------------------------------------------------------------


/** The signed-in person and their organizations; a 401 here means "show sign-in" */
export function useMe() {
  return useQuery(meRead);
}




// The theme is painted by lib/themepaint.ts from the one saved choice (lib/style.ts); this file only tells it who is signed in
watchTheme();


/** Top-level gate: sign-in, error, first-visit redirect, then the app */
// Whether this browser was last signed in or out, for the background shown while the session loads
const LAST_KEY = "1neon.last";
// Whether sign-up was open at this browser's last look, so the sign-in draws the right wording at once
const SIGNUP_KEY = "1neon.signup";
const SIGNUP_SEEN = () => { const v = prefs.get(SIGNUP_KEY); return v === "open" ? true : v === "closed" ? false : undefined; };
// Remember me also keeps the email on this device, filled in next time; unticked, it's forgotten.
// Not in the demo or a walkthrough: there each sign-in types its own fictional email into an empty box
const EMAIL_KEY = "1neon.email";
const keepEmail = (email: string, remember: boolean) => { if (!IN_DEMO) prefs.set(EMAIL_KEY, remember && keeps("sessions") ? email : ""); };
const keptEmail = () => (IN_DEMO ? "" : prefs.get(EMAIL_KEY) ?? "");
const lastSeen = () => {
  return prefs.get(LAST_KEY);
};


// The app's frame for every page: header, menus, and the page below
export function Root() {
  // A walkthrough rewinding to a section's start remounts everything below, fresh
  const [epoch, setEpoch] = useState(0);
  useEffect(() => {
    const rewind = () => setEpoch((n) => n + 1);
    addEventListener(REWIND, rewind);
    return () => removeEventListener(REWIND, rewind);
  }, []);
  return <App key={epoch} />;
}


// Who this page was last drawn for, kept while the public pages are open
let lastPerson: string | undefined;

/** The app under Root: the session check, then sign-in or the signed-in pages */
function App() {
  const me = useMe();
  // Whether this visit has shown sign-in (see below)
  const shownSignIn = useRef(false);
  const loc = useLocation();
  // Which location is on screen, for the check that keeps the page with the address (lib/motion.ts)
  useLayoutEffect(() => drew(loc.key), [loc.key]);
  const qc = useQueryClient();
  // Any call that hears 401 asks for a fresh session check; its 401 then shows sign-in below
  useEffect(() => {
    const check = () => void qc.invalidateQueries({ queryKey: ["me"] });
    addEventListener("1neon:signed-out", check);
    return () => removeEventListener("1neon:signed-out", check);
  }, [qc]);
  useEffect(() => {
    if (!me.data) { setAccountTheme(null); return; }
    // The account's theme is only the fallback until a shared choice exists, and arriving late never paints over one
    setAccountTheme(me.data.user.theme);
    paintTheme({ instant: true });
    return () => setAccountTheme(null);
  }, [me.data]);
  // First sign-in from a browser with no saved time zone: keep the browser's, so email shows times in
  // the person's own zone. Once per page load; the profile changes it, and a failure is simply skipped
  const sentZone = useRef(false);
  useEffect(() => {
    const u = me.data?.user;
    if (!u || u.timeZone || sentZone.current || IN_DEMO) return;
    sentZone.current = true;
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!zone) return;
    api("/me", { method: "PATCH", body: { version: u.version, timeZone: zone } }).then(() => qc.invalidateQueries({ queryKey: ["me"] }), () => undefined);
  }, [me.data, qc]);
  // Home's reads start as soon as the session answers, beside the Home page's code loading, not after the route renders
  const where = loc.pathname;
  useEffect(() => {
    if (!me.data || IN_DEMO) return;
    const slug = where === "/" ? (me.data.operator || loc.hash ? undefined : (me.data.orgs.find((o) => o.slug !== "neon1") ?? me.data.orgs[0])?.slug) : /^\/o\/([^/]+)\/workspace\/?$/.exec(where)?.[1];
    const home = slug ? me.data.orgs.find((o) => o.slug === slug) : undefined;
    if (home && !home.off) void startHomeReads(qc, me.data, home, where === "/" ? undefined : loc);
  }, [me.data, where, loc.search, loc.hash, qc]);
  // Remember whether this browser was last signed in, so a reload starts on the right background
  useEffect(() => {
    // An answer already here outlives the sign-in it came with, so the refusal is asked first
    const state = me.error instanceof HttpError && me.error.status === 401 ? "out" : me.data ? "in" : undefined;
    if (state) prefs.set(LAST_KEY, keeps("sessions") ? state : "");
    // Signed in, by this tab or another: a step left here is over
    if (state === "in") clearStep(session());
    if (state === "out") showPasskeyNote();
    // However the sign-in ended (Sign out everywhere, another tab, or time), the next person here gets none of its places
    if (state === "out") {
      forgetScroll();
      qc.removeQueries({ type: "inactive" });
    }
  }, [me.data, me.error, qc]);
  // Someone else signed in, here or from another tab: the page starts over as theirs, with nothing the last person left in it
  const now = me.data?.user.id, ended = me.error instanceof HttpError && me.error.status === 401;
  const changed = !pickPerson && !IN_LIVE && !ended && now !== undefined && lastPerson !== undefined && lastPerson !== now;
  // After paint, so a page with unsent edits has let go of its "Leave?" question
  useEffect(() => {
    if (changed) location.reload();
    else if (now && !ended) lastPerson = now;
  }, [changed, now, ended]);
  // Signed out on this visit: a later check (the tab regaining focus, a refresh of the session) keeps the
  // same sign-in on screen while it runs, so the form, what's typed, and the wordmark never start over
  if (me.error instanceof HttpError && me.error.status === 401) shownSignIn.current = true;
  else if (me.data) shownSignIn.current = false;
  // Said once, where the person would otherwise wonder why
  const unused = me.error instanceof HttpError && me.error.body.error === "signed_out_idle";
  if (changed) return <div className="content" aria-busy="true" />;
  if (me.isPending && shownSignIn.current) return <SignIn />;
  if (me.isPending) {
    // Mid sign-in (iOS often reloads the tab after a trip to the mail app): go straight back to the
    // code step while the session check runs; it hands over if the person turns out signed in
    if (loadStep(session())) return <SignIn />;
    // Nothing but the ground until the session answers, so the screen then arrives whole: the sign-in's ground unless
    // this browser was last signed in. A word such as "Loading" would be one more thing that comes and goes
    return <div className={lastSeen() === "in" ? "content" : "signin"} aria-busy="true" />;
  }
  // An ended sign-in always shows sign-in. Any other failure keeps an app already on screen (the frame
  // marks it as not refreshed); with nothing loaded yet it's the lost-signal screen, worded for a
  // server error when the API answered at all
  if (me.error && (me.data === undefined || failureOf(me.error) === "session")) {
    if (me.error instanceof HttpError && me.error.status === 401) return <SignIn unused={unused} />;
    return <Offline onRetry={me.refetch} server={me.error instanceof HttpError} />;
  }
  const data = me.data!;
  // The operator before their passkey: only their own profile, where one is used or added
  if (data.locked && !/^\/me(\/|$)/.test(loc.pathname)) return <PasskeyFirst me={data} />;
  // An invitation never takes over an organization they're already in, only a page that isn't open to them yet
  const invited = invitedHere(data, loc.pathname);
  if (invited) return <Invited me={data} invitations={invited} />;
  // Landing on /1NEON/: the operator starts at All clients, everyone else in their first client organization
  if (loc.pathname === "/" || loc.pathname === "") {
    const first = data.orgs.find((o) => o.slug !== "neon1") ?? data.orgs[0];
    // A short link keeps its destination through sign-in, which happens at this same address. neon1's own
    // organization is the operator's "own"
    const short = shortLink(loc.hash, (data.operator ? data.orgs.find((o) => o.slug === "neon1") ?? first : first)?.slug);
    // The app's ground stands in on the way there: over nothing at all, the sign-in would keep its room as it fades, and push the first screen below it
    const to = short ?? (data.operator ? "/all/workflow" : first && `/o/${first.slug}/workspace`);
    if (to) return <><div className="content" aria-busy="true" /><Navigate to={to} replace /></>;
    return <Suspense fallback={null}><NoOrganization me={data} /></Suspense>;
  }
  return (
    <MeCtx.Provider value={data}>
      <ClientView.Provider value={!data.operator}>
        <Arrive className="wake" style={{ height: "100%" }}>
          <Outlet />
        </Arrive>
      </ClientView.Provider>
    </MeCtx.Provider>
  );
}


function PasskeyFirst({ me }: { me: Me }) {
  return (
    <div className="content">
      <h1 className="page-title">Confirm it's you</h1>
      <p className="lead">Your account can open every organization, so it needs your passkey.</p>
      {me.unknownPasskey && <p className="helper warn" role="alert">{UNKNOWN_PASSKEY}</p>}
      <div className="actions">
        <button className="btn btn-primary" type="button" onClick={() => dispatchEvent(new CustomEvent("1neon:confirm"))}>Use passkey</button>
        <Link className="btn btn-ghost" to="/me#security">Add a passkey</Link>
      </div>
      <ConfirmWhenAsked key={me.user.id} me={me} />
    </div>
  );
}


// --- Sign-in -------------------------------------------------------------------


// The demo's people, each with what they can do; the buttons render in a dev build and in /1NEON/demo
const PEOPLE = [
  ["priya@harborlineoutfitters.example", "Priya Raman", "Harborline Outfitters' operations director: approves options and manages people"],
  ["tomas@harborlineoutfitters.example", "Tomas Greer", "Harborline Outfitters' inventory lead: adds requests, answers, and files"],
  ["hello@neon1.tech", "neon1", "The engineering side: every client, proposals, and the work"],
] as const;
// The demo signs in by picking a person; the live playback always shows the real sign-in instead
// (email, then a code from her email), answered in the browser
const PICKER = IN_DEMO && !IN_LIVE;
// Sign-up shows in the real portal and in every walkthrough, so a walkthrough's sign-in reads exactly as the
// real one does; the in-browser API answers it there (live/signin.ts). The demo's picker has no accounts to make
const SIGNUP_HERE = !PICKER;


// What the API answers at each sign-in step
export type Step = { step: "email" | "choose" | "code" | "totp" | "passkey" | "done" | "failed" | "removed" | "not_invited"; methods?: ("code" | "passkey")[]; options?: unknown; wrong?: boolean };


// The wordmark's letters, each with the rest of the word it stands for
const SPELLED = [["1", "portal"], ["N", "eeds"], ["E", "xecute"], ["O", "bserve"], ["N", "ormalize"]] as const;


// How long the wordmark's parts take, in milliseconds: how long a press keeps it open, the fold (.word's .6s transitions), and the
// rings' pulse, core to outer ring (ring-play in styles/entry/public.css)
const SPELL = 4600, FOLD = 600, PULSE = 2050;


/** 1NEON that spells itself out on one line, folds back, and then pulses its rings: once after load, then on hover, focus,
 * or a press. A run plays to its end before another can start. Its accessible name stays "1NEON", described by the full meaning */
function Wordmark() {
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  // A run is playing, or a mouse or the keyboard is holding the word open
  const state = useRef<"rest" | "held" | "running">("rest");
  const after = (ms: number, next: () => void) => { clearTimeout(timer.current); timer.current = window.setTimeout(next, ms); };
  // Fold back, then the rings; with less motion the word just folds
  const fold = () => {
    state.current = "running";
    setOpen(false);
    if (lessMotion()) { state.current = "rest"; return; }
    after(FOLD, () => {
      setPulse(true);
      after(PULSE, () => { setPulse(false); state.current = "rest"; });
    });
  };
  const run = () => {
    if (state.current === "running") return;
    state.current = "running";
    setOpen(true);
    after(SPELL, fold);
  };
  const hold = () => {
    if (state.current !== "rest") return;
    state.current = "held";
    setOpen(true);
  };
  const letGo = () => { if (state.current === "held") fold(); };
  // One unprompted run shortly after load, skipped for reduced motion
  useEffect(() => {
    if (lessMotion()) return;
    const start = window.setTimeout(run, 900);
    return () => { clearTimeout(start); clearTimeout(timer.current); };
  }, []);
  return (
      <h1 className={`n1-logo word${open ? " open" : ""}${pulse ? " pulse" : ""}`} tabIndex={0} aria-label="1NEON" aria-describedby="word-meaning"
        // Hover is a mouse's only: a tap on a phone fires a hover that never ends, so it opens through the
        // click's timed run instead. Focus opens it only from the keyboard, for the same reason
        onPointerEnter={(e) => e.pointerType === "mouse" && hold()} onPointerLeave={(e) => e.pointerType === "mouse" && letGo()}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && hold()} onBlur={letGo} onClick={run}>
        <span className="wm" aria-hidden="true">
          {/* The 1NEON mark beside the word, sized with it so it stays beside it when the word spells out */}
          <Rings />
          {SPELLED.map(([initial, rest], i) => (
            <span key={i} className="seg">
              <span className="init">{initial}</span>
              <span className="rest" style={{ "--n": rest.length } as CSSProperties}>{rest}</span>
            </span>
          ))}
        </span>
        <span id="word-meaning" className="sr">1 portal: Needs, Execute, Observe, Normalize</span>
      </h1>
  );
}


// "Email me a code instead" reloads the page first, which drops the passkey answer still in flight so it
// can't land on the code step or clear its cookie. The address rides this history entry, read once and only right away
const takeCodeNext = () => {
  const { codeNext, ...rest } = (history.state ?? {}) as { codeNext?: { email: string; remember: boolean; at: number } };
  if (codeNext) history.replaceState(rest, "");
  return codeNext && Date.now() - codeNext.at < 30_000 ? codeNext : undefined;
};


/** Sign-in on this page: email, then a code by email or a passkey, through the API */
function SignIn({ unused = false }: { unused?: boolean }) {
  // A step saved before a reload comes back if it's still answerable
  const [saved] = useState(() => loadStep(session()));
  // One that ran out says so once, with its email filled in
  const [stale] = useState(() => ranOut(session()));
  useEffect(() => { if (stale) clearStep(session()); }, [stale]);
  // A link for someone else starts their sign-in, not the last one again
  const [late, setLate] = useState(() => { const linked = new URLSearchParams(location.search).get("email") ?? invitedEmail(); return !linked || linked === stale ? stale : undefined; });
  // Invite links carry the email, so it's filled in already
  // ...or, with Remember me, the email this device signed in with last
  const [email, setEmail] = useState(() => saved?.email ?? late ?? new URLSearchParams(location.search).get("email") ?? invitedEmail() ?? keptEmail());
  // ...including a link followed while this page is already open
  const { search } = useLocation();
  useEffect(() => {
    const e = new URLSearchParams(search).get("email");
    if (e) setEmail(e);
  }, [search]);
  const [code, setCode] = useState("");
  // Remember me: keep the sign-in for 30 days and the email filled in; unchecked, the sign-in ends
  // when the browser closes and the email is forgotten
  const [remember, setRemember] = useState(true);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  const [at, setAt] = useState<Step>(() => (saved ? { step: saved.step, methods: saved.methods } : { step: "email" }));
  // Sign-up instead of sign-in, opened from the link below the form, or by ?signup=1 (the quiet-prospect
  // email's way back). The real portal only: the demo has no accounts to make
  const [signingUp, setSigningUp] = useState(() => !IN_DEMO && !saved && new URLSearchParams(location.search).get("signup") === "1");
  // Sign-up has its own address (/1NEON/?signup=1), so every way to it lands on that one link and Back and Forward move between it
  // and the sign-in screen: opening it adds a history entry, going back from it steps out of that entry (or, arriving by the link
  // itself, replaces the address), and finishing or restarting drops the query. The demo and walkthroughs keep their own routing
  const ownsAddress = !IN_DEMO && !IN_LIVE;
  const signupHere = () => new URLSearchParams(location.search).get("signup") === "1";
  const signupAddress = (on: boolean) => `${location.pathname}${on ? "?signup=1" : ""}${location.hash}`;
  const pushedSignup = useRef(false);
  const openSignUp = () => {
    if (ownsAddress && !signupHere()) { history.pushState(history.state, "", signupAddress(true)); pushedSignup.current = true; }
    setSigningUp(true);
  };
  const closeSignUp = () => {
    if (ownsAddress && signupHere()) {
      if (pushedSignup.current) { pushedSignup.current = false; history.back(); return; } // popstate below shows the sign-in screen
      history.replaceState(history.state, "", signupAddress(false));
    }
    setSigningUp(false);
  };
  // Back and Forward between the two addresses show the matching screen
  useEffect(() => {
    if (!ownsAddress) return;
    const follow = () => setSigningUp(!saved && signupHere());
    addEventListener("popstate", follow);
    return () => removeEventListener("popstate", follow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Whether sign-up is open, so the invitation note and the "Create an account" link show only when it is.
  // Asked once by the real portal; while closed (production until neon1 opens it) neither shows
  // The last answer is kept in this browser and used at once, so the page doesn't draw the closed
  // wording and then switch; with no answer yet (a first visit) that wording waits, hidden, for it
  const [signupOpen, setSignupOpen] = useState<boolean | undefined>(() => (!SIGNUP_HERE ? false : IN_LIVE ? true : SIGNUP_SEEN()));
  // The whole answer (with Turnstile's site key) is kept too and handed to the form, so "Start a free
  // account" draws the form at once instead of "One moment…" while it asks again
  const [signupInfo, setSignupInfo] = useState<SignUpInfo | undefined>(undefined);
  useEffect(() => {
    if (!SIGNUP_HERE) return;
    let live = true;
    // The form's code comes down beside the answer, so it's here before anyone presses
    void import("./sign-up.tsx");
    api<SignUpInfo>("/auth/signup").then((r) => {
      if (!live) return;
      setSignupInfo(r);
      setSignupOpen(r.open === true);
      // The walkthrough's answer is its own, never the real portal's
      if (!IN_LIVE) prefs.set(SIGNUP_KEY, r.open === true ? "open" : "closed");
    }, () => live && setSignupOpen((v) => v ?? false));
    return () => { live = false; };
  }, []);
  const [busy, setBusy] = useState(false);
  // The last call got no answer, so it may or may not have gone through
  const [unsure, setUnsure] = useState(false);
  const qc = useQueryClient();
  // The Managed Login callback sends people back here with a reason when sign-in can't finish
  const problem = at.step === "failed" || at.step === "removed" || at.step === "not_invited" ? at.step : new URLSearchParams(location.search).get("signin");
  // An answered passkey or code can take seconds to open the app, so the wait shows: after a moment
  // the mark lights ring by ring, and after a long one there's a way out
  const [answering, setAnswering] = useState(false);
  const [wait, setWait] = useState<"" | "on" | "slow">("");
  useEffect(() => {
    if (!answering) return;
    const on = window.setTimeout(() => setWait("on"), 400);
    const slow = window.setTimeout(() => setWait("slow"), 15_000);
    return () => { clearTimeout(on); clearTimeout(slow); setWait(""); };
  }, [answering]);
  // Why the last try stopped, when that's known
  const [why, setWhy] = useState<"cancelled" | "offline">();
  // 1NEON's own words when it refused for too many tries, or was too busy to count this one
  const [tooMany, setTooMany] = useState("");
  // Whether the answer being waited on is a passkey's, when an emailed code is the other way in
  const [byPasskey, setByPasskey] = useState(false);
  // Dev sign-in: remember the demo email and refetch everything as that person
  const pick = (e: string) => {
    devUser.set(e);
    void qc.resetQueries();
  };
  // One round trip to the API; a passkey step prompts the browser and answers right away
  const send = async (body: object, codeNext = false) => {
    setBusy(true);
    setUnsure(false);
    setWhy(undefined);
    setTooMany("");
    setAnswering((body as { op?: string }).op === "answer");
    setByPasskey(false);
    // The last answer's complaint goes while the next one is checked
    setAt((a) => (a.step === "failed" || a.step === "removed" || a.step === "not_invited" ? { step: "email" } : a.wrong ? { ...a, wrong: false } : a));
    // The bar's line runs until the answer is on screen: a finished sign-in's first reads are part of its wait
    const step = (asked: object, then?: (r: Step) => Promise<Step>) => barWait(api<Step>("/auth/step", { method: "POST", body: asked }).then(async (r) => {
      if (r.step !== "done") return then ? then(r) : r;
      clearStep(session());
      // Reset, not refreshed: the last person's answers must not draw while the new ones load
      await qc.resetQueries();
      return r;
    }));
    try {
      // Straight on to the code, without asking which way again
      let r = await step(body, async (first) => codeNext && first.step === "choose" && first.methods?.includes("code")
        ? api<Step>("/auth/step", { method: "POST", body: { op: "choose", method: "code" } }) : first);
      if (r.step === "passkey") {
        const value = await passkeyAssertion(r.options as never);
        setAnswering(true);
        setByPasskey(true);
        r = await step({ op: "answer", kind: "passkey", value });
      }
      setCode("");
      // Keep a step that waits on the person; finishing or failing forgets it
      if (r.step === "choose" || r.step === "code" || r.step === "totp") saveStep(session(), { email: ((body as { email?: string }).email ?? email).trim(), step: r.step, methods: r.methods });
      else clearStep(session());
      // Each step cross-fades into the next (lib/motion.ts), or switches at once with less motion
      if (r.step !== "done") fade(() => setAt(r));
    } catch (e) {
      // No answer within the deadline: stay on this step with the email kept, and check the session
      // (a safe read), which hands over to the app if the sign-in did finish. Nothing is resent
      if (e instanceof Unconfirmed) {
        setUnsure(true);
        void api("/me").then(() => qc.resetQueries(), () => undefined);
      } else if (askedToWait(e)) {
        // The step stays: a code already in hand still works once the wait is over
        setTooMany(e.body.message);
      } else {
        clearStep(session());
        setWhy(!navigator.onLine ? "offline" : (e as Error).name === "NotAllowedError" ? "cancelled" : undefined);
        setAt({ step: "failed" });
      }
    }
    setBusy(false);
    setAnswering(false);
  };
  useEffect(() => {
    const next = takeCodeNext();
    if (!next) return;
    setEmail(next.email);
    setRemember(next.remember);
    void send({ op: "start", email: next.email, remember: next.remember }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const codeInstead = () => { history.replaceState({ ...history.state, codeNext: { email: email.trim(), remember, at: Date.now() } }, ""); location.reload(); };
  // A code link from the email: take the code from the fragment, clear it from the address, and
  // answer at once. The link only works in the browser holding the sign-in that sent the code
  const [fromLink, setFromLink] = useState(false);
  useEffect(() => {
    const m = /^#code=(\d{6,8})$/.exec(location.hash);
    if (!m) return;
    history.replaceState(null, "", location.pathname + location.search);
    setFromLink(true);
    void send({ op: "answer", kind: "code", value: m[1] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // A fresh code was asked for, so the line above the box says so
  const [resent, setResent] = useState(false);
  // Start over with another email, forgetting the saved step
  const restart = () => { clearStep(session()); setLate(undefined); fade(() => { setAt({ step: "email" }); setCode(""); setResent(false); closeSignUp(); }); };
  // Sign-up answered like the first sign-in step: carry on at the emailed code, in the same state machine
  const signedUp = (r: Step, mail: string) => {
    keepEmail(mail, remember);
    setEmail(mail);
    setCode("");
    setResent(false);
    if (r.step === "choose" || r.step === "code" || r.step === "totp") saveStep(session(), { email: mail, step: r.step, methods: r.methods });
    fade(() => { setAt(r); pushedSignup.current = false; if (ownsAddress && signupHere()) history.replaceState(history.state, "", signupAddress(false)); setSigningUp(false); });
  };
  // Sign-in, the demo's person picker, and a walkthrough's sign-in all share neon1.tech's look, and stand in its frame over what is behind its
  // landing. That is dark in Matrix whatever the mode, so only a light Sentinel theme takes the light panel
  const [look] = useSiteTheme();
  // Asking for the email: the first step, and where a try that stopped comes back to
  const asking = at.step === "email" || at.step === "failed" || at.step === "removed" || at.step === "not_invited";
  const registering = !PICKER && signingUp && asking;
  return (
    <SiteFrame landing>
    <main id="main" className={`signin${look === "providence" ? " awake" : ""}`}>
      {/* The one login box every neon1 login shares (neon1-site docs/DESIGN.md "The login box"): its parts keep that order, and its look comes with the
          frame. Signing up widens it on a wide screen, so the form fits without scrolling */}
      <section className={`n1-login${registering ? " n1-wide signing-up" : ""}${wait ? " signing" : ""}`} aria-labelledby="login-name" data-landing-center="">
        <Wordmark />
        <h2 id="login-name" className="n1-name">{PICKER ? "Interactive demo" : registering ? "Start in 1NEON" : "Client portal"}</h2>
        {/* One line on this step, always there, so screen readers announce it as it changes */}
        <p className="n1-lead" role="status">
          {PICKER ? "A working copy of 1NEON with made-up clients. Everything you do stays in this browser."
            : registering ? <>Free. Outline a project, chat with neon1, and ask for a first read.
              {/* Before anything is typed: the project limit and how long it's kept (Pradeep: the other limits show in use) */}
              <span className="signin-limits">Up to {PROSPECT_LIMITS.projects} projects, kept {PROSPECT_FINAL_DAYS + PROSPECT_GRACE_DAYS} days after your last change.</span></>
            : wait ? "Signing you in…"
            : at.step === "choose" ? <>Signing in as <b>{email}</b></>
            : at.step === "code" ? <>{resent ? "A new code was sent" : "A code was sent"} to <b>{email}</b>.</>
            : at.step === "totp" ? "Type the code from your authenticator app."
            : late && at.step === "email" ? "Your sign-in ran out after 5 minutes. Start again with your email."
            : unused ? "You were signed out because 1NEON hadn't been used for a while."
            : "Sign in with your neon1 account."}
        </p>
        <PauseNotice enabled={!IN_DEMO && !IN_LIVE} />
        {problem === "not_invited" && <p role="alert">That email has no invite. Ask your organization's admin or neon1.</p>}
        {problem === "removed" && <p role="alert">That sign-in method can't be used after a reported sign-in. Use an emailed code.</p>}
        {unsure && <p role="alert">Couldn't confirm that finished. If a code arrives, use it, or try again.</p>}
        {tooMany && <p role="alert">{tooMany}</p>}
        {problem === "failed" && !tooMany && <p role="alert">{fromLink ? "That link works only in the browser where you asked for the code. Type the code there, or start again here." : why === "offline" ? "You're offline. Reconnect and try again." : why === "cancelled" ? "The passkey wasn't used. It has to ask for your face, fingerprint, or PIN. Try again, or use an emailed code." : "Sign-in didn't finish. Try again."}</p>}
        {wait === "slow" && <p role="alert">This is taking longer than usual. <button data-content="" className="linkish" type="button" onClick={() => location.reload()}>Try again</button>{byPasskey && <> or <button data-content="" className="linkish" type="button" onClick={codeInstead}>Email me a code instead</button></>}</p>}
        {at.wrong && <p role="alert">That code didn't match. Check it and try again.</p>}
        {/* The demo: no accounts, just pick who to be */}
        {PICKER && (
          <form className="demo-pick" aria-label="Demo people" onSubmit={(e) => e.preventDefault()}>
            <TabOnly />
            {PEOPLE.map(([e, name, role]) => (
              <button key={e} type="button" onClick={() => pick(e)}><b>{name}</b><span>{role}</span></button>
            ))}
          </form>
        )}
        {registering && (
          <Suspense fallback={null}><SignUp info={signupInfo} email={email} remember={remember} onStep={signedUp} onBack={() => fade(closeSignUp)} local={pickPerson && !IN_LIVE} /></Suspense>
        )}
        {/* Step 1: the email */}
        {!PICKER && !registering && asking && (
          <form name="signin" onSubmit={(e) => { e.preventDefault(); keepEmail(email.trim(), remember); void send({ op: "start", email: email.trim(), remember }); }}>
            <div className="n1-field">
              {/* A label that stays on screen, so it survives autofill and typed text (the placeholder doesn't) */}
              <label htmlFor="email">Email address</label>
              {/* "username" is what password managers look for to offer a saved sign-in (passkeys included, through "webauthn") */}
              <input id="email" name="username" type="email" required autoComplete="username webauthn" placeholder="you@company.com" aria-describedby="email-next" value={email} onChange={(e) => setEmail(e.target.value)} />
              {/* Remember me shows beside the label once the email looks like a real address; after the field, so Tab reaches it next */}
              <span className="n1-aside">
                <label aria-hidden={!emailOk}>
                  <input type="checkbox" aria-label="Remember me" disabled={!emailOk} checked={remember} onChange={(e) => setRemember(e.target.checked)} tabIndex={emailOk ? 0 : -1} />
                  remember me
                </label>
              </span>
            </div>
            <button className="n1-go" type="submit" disabled={busy}>{busy ? "One moment…" : "Continue"}</button>
            {/* What Continue leads to, worded the same whether or not the address has an account */}
            <p id="email-next" className="n1-hint">{SIGN_IN_METHODS}</p>
          </form>
        )}
        {/* Step 2a: a passkey or a code, when both are on offer */}
        {at.step === "choose" && (
          <form onSubmit={(e) => e.preventDefault()}>
            {at.methods?.includes("passkey") && <button className="n1-go" type="button" autoFocus disabled={busy} onClick={() => void send({ op: "choose", method: "passkey" })}>Use my passkey</button>}
            {at.methods?.includes("code") && <button className="n1-or" type="button" disabled={busy} onClick={() => void send({ op: "choose", method: "code" })}>Email me a code</button>}
          </form>
        )}
        {/* Step 2b: the emailed code, or an authenticator app's code */}
        {(at.step === "code" || at.step === "totp") && (
          <form onSubmit={(e) => { e.preventDefault(); void send({ op: "answer", kind: at.step, value: code.trim() }); }}>
            {/* Whose code this is, so a password manager picks the matching saved sign-in */}
            <input className="sr" type="text" name="username" autoComplete="username" value={email} readOnly tabIndex={-1} aria-hidden="true" />
            <div className="n1-field">
              <label htmlFor="code">Code</label>
              <input id="code" name="code" className="n1-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" required autoFocus value={code} onChange={(e) => setCode(cleanCode(e.target.value))} />
            </div>
            <button className="n1-go" type="submit" disabled={busy}>{busy ? "Checking…" : "Sign in"}</button>
          </form>
        )}
        {/* Other ways in: on a later step, a fresh code or another address; before that an account of your own, the demo, or the walkthrough, under the
            same names on every screen here. The demo, already one of them, offers the walkthrough in the same place */}
        {PICKER ? (
          <nav className="n1-more" aria-label="Another way to see it">
            <a href="/1NEON/live">Walkthrough</a>
            <a href="/1NEON/">Back to sign-in</a>
          </nav>
        ) : !registering && (asking ? (
          <nav className="n1-more" aria-label="Without an account">
            {SIGNUP_HERE && signupOpen && <button type="button" onClick={() => fade(openSignUp)}>Create an account</button>}
            <a href="/1NEON/demo/">Try it yourself</a>
            <a href="/1NEON/live">Walkthrough</a>
          </nav>
        ) : (
          <nav className="n1-more" aria-label="Another way in">
            {/* No email yet? Starting again with the same address sends a fresh code */}
            {at.step === "code" && <button type="button" disabled={busy} onClick={() => { setResent(true); void send({ op: "start", email: email.trim(), remember }); }}>Send a new code</button>}
            <button type="button" onClick={restart}>Use a different email</button>
          </nav>
        ))}
      </section>
      {/* Local builds also offer the demo people under the box */}
      {pickPerson && !IN_DEMO && (
        <div className="dev" aria-label="Local demo accounts">
          {PEOPLE.map(([e, name]) => (
            <button key={e} onClick={() => pick(e)}>{name}</button>
          ))}
        </div>
      )}
      <PublicLinks />
    </main>
    </SiteFrame>
  );
}


/** Signed in, with an invitation to answer first: the sign-in's own frame and box */
function Invited({ me, invitations }: { me: Me; invitations: Invitation[] }) {
  const [look] = useSiteTheme();
  // The tab names this screen, not the page waiting behind it, which gets its own name back once they're in
  useEffect(() => {
    document.title = INVITED_TITLE;
    return () => applyHead(headFor(location.pathname));
  }, []);
  return (
    <SiteFrame landing>
    <main id="main" className={`signin${look === "providence" ? " awake" : ""}`}>
      <PasskeyNote unknown={me.unknownPasskey} />
      {/* The box and the links under it come together, at their full height, so nothing moves once shown */}
      <Suspense fallback={null}>
        <section className="n1-login" aria-labelledby="login-name" data-landing-center="">
          <Wordmark />
          <InvitedStep me={me} invitations={invitations} />
        </section>
        <PublicLinks />
      </Suspense>
    </main>
    </SiteFrame>
  );
}


// --- Organization context ---------------------------------------------------------




/** Routes under /o/:slug: resolve the slug from the person's own list, then load the organization */
export function OrgLayout() {
  const me = useSession();
  const qc = useQueryClient();
  const { slug } = useParams();
  const summary = me.orgs.find((o) => o.slug === slug);
  // 1NEON paused as a whole reads only, like a suspension (components/pause-bar.tsx)
  const paused = Boolean(useStatus().data?.pause);
  // Opening on Home: its reads start now, beside the organization's, not after it
  const { pathname, search, hash } = useLocation();
  const home = pathname.endsWith("/workspace") && !summary?.off ? summary : undefined;
  useEffect(() => { if (home) void startHomeReads(qc, me, home, { search, hash }); }, [home, me, search, hash, qc]);
  // Signed in already: the site's chat link carries ?signup=1, which only a signed-out visitor needs
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get("signup") !== "1") return;
    q.delete("signup");
    history.replaceState(history.state, "", `${location.pathname}${q.size ? `?${q}` : ""}${location.hash}`);
  }, []);
  // Asked again every few seconds while the organization is being reset, and everything on screen once it has been
  const org = useQuery({ ...orgRead(summary?.id ?? ""), enabled: Boolean(summary) && !summary?.off, refetchInterval: (q) => (q.state.data?.org.resetting ? 4000 : false) });
  const resetting = Boolean(org.data?.org.resetting), wasResetting = useRef(resetting);
  useEffect(() => {
    if (wasResetting.current && !resetting) void qc.invalidateQueries();
    wasResetting.current = resetting;
  }, [resetting, qc]);
  // A 403 or 404 for an organization in my list means my access changed: refresh the list, which drops it
  const lost = org.isError && failureOf(org.error) === "unavailable";
  useEffect(() => {
    if (lost) void qc.invalidateQueries({ queryKey: ["me"] });
  }, [lost, qc]);
  // The suspension banner ends in "Ask to recommission" or in when it was asked, at different heights: the page waits to know which
  const asks = useOpenAsks(summary?.id ?? "", Boolean(org.data?.suspension) && !me.operator);
  // Still loading, or failed with nothing to show: say which, with Try again
  const wait = gate([org]);
  // Not in my list, or no longer mine: the same "not here", without saying whether it exists.
  // Turned off for this person: it stays in their list, and says so here (docs/clients.md)
  const stop = !summary || lost ? <NotMember /> : summary.off ? <Off name={summary.name} text={summary.off} /> : wait || !org.data || asks.isLoading ? wait ?? gate([asks]) ?? null : undefined;
  let value: OrgCtxValue | null = null;
  let banner: ReactNode;
  if (stop === undefined && summary && org.data) {
    const access = org.data.access;
    // A suspended person reads only (the API refuses the rest), so nothing offers a change
    const s = org.data.suspension;
    const held = (Boolean(s) || paused) && !me.operator;
    const subject = { userId: me.user.id, operator: me.operator, access, held };
    const may = (action: Action) => allowed(subject, action);
    value = { ...org.data, summary, may, mayName: mayNameDecider(subject, isOwnOrg(summary.slug)), mayOn: (ownerId, others, own) => may(actionOn(me.user.id, ownerId, others, own)), canWrite: may("write"), canAdmin: may("manage_people"), prospect: limitedProspect(org.data.org, me.operator) };
    banner = <>
      {s && <SuspendBar tid={summary.id} name={summary.name} s={s} operator={me.operator} admin={access === "admin"} me={me.user.id} />}
      {resetting && <div className="readonly-bar suspend-bar" role="status"><strong>Read only.</strong> <span>{summary.name} is being reset by neon1, so nothing can be changed until that finishes. It can take a few minutes, and this page updates by itself.</span></div>}
    </>;
  }
  // One frame from the first draw to the last: the same elements while the organization loads and once it has, so the bars are drawn once
  return (
    <OrgCtx.Provider value={value}>
      <Frame org={summary && !summary.off && !lost ? summary : undefined} reads={value ? [org] : undefined} banner={banner}>
        {value ? <Outlet /> : stop}
      </Frame>
    </OrgCtx.Provider>
  );
}

/** Pages outside any organization (the profile) still get the frame, search, and help */
export function PlainLayout() {
  return (
    <Frame>
      <Outlet />
    </Frame>
  );
}


/** The All clients view, operator only */
export function AllLayout() {
  const me = useSession();
  if (!me.operator) return <Frame><NotMember /></Frame>;
  return (
    <Frame all>
      <Outlet />
    </Frame>
  );
}


// An organization turned off for this person: its name and why, nothing else
function Off({ name, text }: { name: string; text: string }) {
  return (
    <div className="content">
      <h1 className="page-title">{name}</h1>
      <p className="lead">{text}</p>
      <Link className="btn btn-ghost" to="/">Go to my workspace</Link>
    </div>
  );
}


// One answer for missing and forbidden, so nobody learns which organizations exist
function NotMember() {
  return (
    <div className="content">
      <h1 className="page-title">Not here</h1>
      <p className="lead">That organization doesn't exist, or you don't have access to it.</p>
      <Link className="btn btn-ghost" to="/">Go to my workspace</Link>
    </div>
  );
}


// --- Frame: sidebar + top bar ----------------------------------------------------


// The top bar's content is set by the page in view
const Crumbs = createContext<(c: ReactNode) => void>(() => undefined);
/** The top bar's trail as data. A desktop shows the whole way (`full`); a phone shows only the way back: one link with the left arrow naming
 * the parent (`up`), or, on a top-level page, the organization's name alone (`short`). The title on the page already names the page.
 * `extra` (who else is here) shows at every width */
export function Trail({ full, up, short, extra }: { full: ReactNode; up?: { label: string; to: string }; short?: string; extra?: ReactNode }) {
  return (
    <span className="trail">
      <span className="trail-full">{full}</span>
      {up ? <Link className="trail-up" to={up.to} aria-label={`Back to ${up.label}`}><Arr /><span className="trail-word">{up.label}</span></Link> : short && <span className="trail-short">{short}</span>}
      {extra}
    </span>
  );
}

/** Pages set their breadcrumb trail and presence avatars in the top bar */
export function useTopBar(node: ReactNode, deps: unknown[]) {
  const set = useContext(Crumbs);
  useEffect(() => {
    set(node);
    return () => set(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}


/** One menu entry: its icon box and label line up with every other entry; picking it closes the full menu */
function Item({ to, icon, label, sub, end, tour }: { to: string; icon: ReactNode; label: string; sub?: string; end?: boolean; tour?: string }) {
  const press = useSectionPress();
  return (
    <MenuRow asChild icon={icon} title={sub ? `${label}: ${sub}` : label} label={<>{label}{/* A layer's plain subtitle rides on the same row, so every row keeps its height */}{sub && <small className="sub"><span className="sr">, </span>{sub}</small>}</>}>
      <NavLink to={to} end={end} data-tour={tour} onClick={press(to)} />
    </MenuRow>
  );
}


/** Menu, top bar, phone tab bar, and content area shared by every signed-in page. `reads` are the
 * layout's own queries, marked like the session when a refresh fails */
function Frame({ org, all, reads, banner, children }: { org?: OrgSummary; all?: boolean; reads?: Read[]; banner?: ReactNode; children: ReactNode }) {
  const me = useSession();
  const inOrg = useContext(OrgCtx);
  return (
    <HelpProvider me={me}>
      {/* Pages from anywhere in an organization: its button goes in the top bar */}
      <WriteProvider org={inOrg ? { id: inOrg.summary.id, name: inOrg.summary.name, canWrite: inOrg.canWrite, mayOn: inOrg.mayOn } : undefined}>
        {(pen) => <FrameBody org={org} all={all} reads={reads} banner={banner} pen={pen}>{children}</FrameBody>}
      </WriteProvider>
    </HelpProvider>
  );
}



/** Said in the demo once this browser refuses to save it: the demo still works, from memory */
function TabOnly() {
  const ok = usePersisting();
  if (ok) return null;
  return <span className="demo-tab-only" role="status">This demo lasts until you close or reload this tab.</span>;
}


/** The demo's strip above the portal: what this is, who you're being, and a way to start over */
function DemoBar() {
  const me = useSession();
  const qc = useQueryClient();
  // Back to the picker as someone else, starting from home: the page in view may belong to an
  // organization the next person can't open. Resetting first drops the last person's session, so
  // home waits for the next one instead of redirecting by the old one. The demo's data stays as it is
  const navigate = useNavigate();
  const switchPerson = () => { devUser.set(""); void qc.resetQueries(); navigate("/", { replace: true }); };
  // Start over forgets every change made on this device
  const ask = useAsk();
  const startOver = async () => { if (await ask({ title: "Start the demo over?", body: "Every change you made in this demo goes away.", yes: "Start over", danger: true })) void resetDemo(); };
  return (
    <div className="demo-bar" role="region" aria-label="Interactive demo">
      <span className="demo-tag">interactive demo</span>
      <span className="demo-note">You're {me.user.name || me.user.email}. Everything stays in this browser.</span>
      <TabOnly />
      <span className="demo-acts">
        <button data-content="" className="linkish" onClick={switchPerson}>Switch person</button>
        <button data-content="" className="linkish" onClick={startOver}>Start over</button>
      </span>
    </div>
  );
}

// The organization last in view, for the menu on pages outside one: the remembered one if it's still
// theirs, else their only one; someone in several with nothing remembered picks from the chooser
const LAST_ORG = "1neon.lastOrg";
function lastOrg(orgs: OrgSummary[]) {
  let slug: string | null = null;
  slug = prefs.get(LAST_ORG);
  return orgs.find((o) => o.slug === slug) ?? (orgs.length === 1 ? orgs[0] : undefined);
}
// What can take focus inside the menu, for moving focus into it when it opens
/** Where the rail was last scrolled to, kept across the frame remounting between pages */
let railScroll = 0;
// The row at the top of the rail, with how far down the rail it sat. The open menu's rows differ a little in
// height from the rail's (section labels), so it opens on this same row rather than at the same offset
let railAnchor: { key: string; y: number } | null = null;
const rowKey = (a: Element) => `${a.getAttribute("href") ?? ""}|${a.textContent?.trim() ?? ""}`;
function findAnchor(side: HTMLElement): { key: string; y: number } | null {
  const top = side.getBoundingClientRect().top;
  for (const a of side.querySelectorAll("a, button")) {
    const r = a.getBoundingClientRect();
    if (r.height > 2 && r.bottom - top > 1) return { key: rowKey(a), y: r.top - top };
  }
  return null;
}
/** Where the open menu should scroll so the rail's top row stays at the top */
function anchorScroll(side: HTMLElement): number {
  if (!railAnchor) return railScroll;
  const top = side.getBoundingClientRect().top;
  for (const a of side.querySelectorAll("a, button")) {
    if (rowKey(a) !== railAnchor.key) continue;
    const r = a.getBoundingClientRect();
    if (r.height > 2) return Math.max(0, side.scrollTop + (r.top - top) - railAnchor.y);
  }
  return railScroll;
}
const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled])";
// The "?" in the top bar, and on its row where the menu holds it
const HELP_MARK = <svg className="help-mark" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></svg>;


// The menu's switches use the same origin-wide family and mode as neon1.tech
function currentMenuLook(theme: string) {
  const current = resolveTheme(theme);
  return current === "device" ? lookFor(styleChoice() ?? "sentinel", matchMedia("(prefers-color-scheme: dark)").matches) : normalizeLook(current);
}


// The menu's light/dark switch; the theme itself is chosen in Preferences
function MenuThemeControls({ theme }: { theme: string }) {
  // It redraws from the saved choice on any change, here or in another tab
  const [look, setLook] = useState(() => currentMenuLook(theme));
  useEffect(() => {
    setLook(currentMenuLook(theme));
    return onLookChange(() => setLook(currentMenuLook(theme)));
  }, [theme]);
  const dark = isDarkLook(look);
  // Each click reads the saved choice afresh, so flipping one axis never puts back an old value of the other
  const pick = () => {
    const now = currentMenuLook(theme);
    const next = lookFor(isSentinel(now) ? "sentinel" : "matrix", !isDarkLook(now));
    // Saving announces the pick to this page and other tabs; the page repaints from the saved choice (lib/themepaint.ts)
    saveLook(next);
  };
  return (
    <>
      <button className="menu-theme-switch" type="button" role="switch" aria-checked={dark} aria-label="Dark mode" title={`Switch to ${dark ? "light" : "dark"} mode`} onClick={pick}>
        <Sun className="switch-sun" size={14} aria-hidden="true" /><Moon className="switch-moon" size={14} aria-hidden="true" /><span className="switch-knob" aria-hidden="true" />
      </button>
      <span className="sr" aria-live="polite">{sharedThemeChoice() ? "Shared theme preference active" : `Using your saved ${theme} theme`}</span>
    </>
  );
}


// The frame itself, inside the help context so the ? button and search can use it
/** Search's code may still be on its way when Escape is pressed; that press counts, so it doesn't open afterwards */
function EscapeCancels({ cancel }: { cancel: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") cancel(); };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [cancel]);
  return null;
}

// The side menu's rows wait for the first screen: closed, the menu is off the screen and out of reach, and its rows are a
// tenth of what a slow phone draws. Once drawn they stay, on every page after
let menuDrawn = false;

function FrameBody({ org, all, reads = [], banner, pen, children }: { org?: OrgSummary; all?: boolean; reads?: Read[]; banner?: ReactNode; pen?: ReactNode; children: ReactNode }) {  // The frame and its page are drawn: what waits for the first screen may start (lib/settled.ts)
  useEffect(onScreen, []);
  const me = useSession();
  // The session query itself, for marking the frame when a background check of it fails
  const meRead = useMe();
  const help = useHelp();
  // Where the bar has too little room for the page's name, "?" is a row in the menu instead (lib/barfit.ts)
  const helpButton = useRef<HTMLButtonElement>(null);
  const helpInMenu = useHelpInMenu(helpButton);
  // Asked for from that row: help opens once the menu has closed, so closing help returns focus to what opened the menu
  const helpAsked = useRef(false);
  // The person's choice: default opens the full menu from a button; mini also keeps the icon rail
  // on screen at every size. Either way the full menu opens over the page from the menu buttons
  // (the profile previews its pick here before it is saved: lib/preview.ts)
  const previewed = usePreviewedMenu();
  // Phones have the tab bar only: the icon rail is for tablet widths up (Material 3's compact window, shadcn's sidebar on mobile)
  const phone = useSyncExternalStore(
    (notify) => { const q = matchMedia("(max-width: 640px)"); q.addEventListener("change", notify); return () => q.removeEventListener("change", notify); },
    () => matchMedia("(max-width: 640px)").matches,
    () => false,
  );
  const mini = (previewed ?? menuOf(me.user.menu)) === "mini" && !phone;
  // Until it's known whether this is a new account, the panel stays away so it doesn't flash in. A new account never gets Neo, but it does get the panel with the chat with Pradeep in it
  const newAccount = useProspectEverywhere(me);
  // The organization in view, when this frame is inside one, for hiding what a new account can't do
  const [open, setOpen] = useState(false);
  const queries = useQueryClient();
  const [menuIn, setMenuIn] = useState(menuDrawn);
  const drawMenu = menuIn || open || mini;
  useEffect(() => {
    if (menuIn) return;
    if (drawMenu) { menuDrawn = true; setMenuIn(true); return; }
    let gone = false;
    void settled(queries).then(() => { if (!gone) { menuDrawn = true; setMenuIn(true); } });
    return () => { gone = true; };
  }, [menuIn, drawMenu, queries]);
  const side = useRef<HTMLElement>(null);
  // The rows between the 1NEON row and the neon1 row scroll on their own; the two rows stay put
  const scroller = useRef<HTMLDivElement>(null);
  // A shadow under the top row and over the bottom row whenever more rows lie that way
  const markEdges = () => {
    const sc = scroller.current, el = side.current;
    if (!sc || !el) return;
    el.classList.toggle("can-up", sc.scrollTop > 1);
    el.classList.toggle("can-down", sc.scrollTop + sc.clientHeight < sc.scrollHeight - 1);
  };
  useEffect(() => {
    const sc = scroller.current;
    if (!sc) return;
    // Rows that don't all fit take the height that puts the edge through the middle of one (portal rowcut.ts), open or collapsed alike
    const cut = () => {
      const el = side.current;
      if (!el) return;
      // Rows change height at once (only their colors take time), so each is read at its own height here
      el.style.removeProperty("--row-cut");
      const zero = sc.getBoundingClientRect().top - sc.scrollTop;
      const rows = [...sc.querySelectorAll<HTMLElement>(".org-full, .org-mini, .nav a, .nav button")].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 2);
      const row = rows.at(-1)?.height ?? 0;
      const fit = rowCut(row, rows.map((r) => r.top - zero), sc.scrollHeight, sc.clientHeight, !matchMedia("(pointer: coarse)").matches);
      if (fit) el.style.setProperty("--row-cut", `${fit}px`);
      markEdges();
    };
    cut();
    const watch = new ResizeObserver(cut);
    watch.observe(sc);
    // The mark's size follows Controls, as the rows do
    const mark = side.current?.querySelector(".brand .ico");
    if (mark) watch.observe(mark);
    return () => watch.disconnect();
  });
  const menuTrigger = useRef<HTMLButtonElement | null>(null);
  // Closing starts on the element itself: the drawer's class and the scrim's change in the frame of the tap, and the re-render that
  // follows (the whole shell, tens of milliseconds on a phone) waits until the slide is over, so it never holds up a frame of it
  const shutTurn = useRef(0);
  const shut = () => {
    // Only an open menu closes: on the collapsed rail the mark link and row taps call this too, and the class changes below are not
    // undone by a render when nothing was open, so they stuck the rail's rows at the open menu's width
    if (!side.current?.classList.contains("open")) return;
    const turn = ++shutTurn.current;
    side.current?.classList.remove("open");
    side.current?.classList.add("leaving");
    document.querySelector(".scrim")?.classList.add("closing");
    window.setTimeout(() => { if (turn === shutTurn.current) setOpen(false); }, 230);
  };
  // Opening again during the slide puts back what the early close changed
  useLayoutEffect(() => {
    if (!open) return;
    shutTurn.current++;
    side.current?.classList.add("open");
    side.current?.classList.remove("leaving");
    document.querySelector(".scrim")?.classList.remove("closing");
  }, [open]);
  const [scrimVisible, setScrimVisible] = useState(false);
  // The page behind the open menu turns inert only once the menu has finished moving, and stays so until it has finished
  // closing: changing inert restyles the whole page, and in the frame the menu starts to move that was a visible stutter
  const [behind, setBehind] = useState(false);
  const [search, setSearch] = useState(false);
  // The search box loads the first time it opens, then stays, keeping what was typed
  const [searched, setSearched] = useState(false);
  if (search && !searched) setSearched(true);
  // Loaded a moment after the page settles, so the first Ctrl+K opens at once and keeps what is typed right after it. A download that
  // fails, or is cut off by leaving the page, changes nothing here
  // Neo waits for the same moment: its code and the schemas it brings would otherwise delay the first screen
  const [ready, setReady] = useState(false);
  const cache = useQueryClient();
  useEffect(() => {
    let timer: number | undefined;
    let gone = false;
    void settled(cache).then(() => {
      if (gone) return;
      setReady(true);
      timer = window.setTimeout(() => void import("./palette.tsx").then(() => setSearched(true), () => undefined), 1200);
    });
    return () => { gone = true; window.clearTimeout(timer); };
  }, [cache]);
  useSearch(me.user.id, org?.id, setSearch);
  const [top, setTop] = useState<ReactNode>(null);
  const press = useSectionPress();
  const loc = useLocation();
  // Each page (a project counts as one, whatever its tab) eases in when you arrive
  const parts = loc.pathname.split("/");
  const section = parts.slice(0, parts[3] === "projects" && parts[4] && parts[4] !== "new" ? 5 : 4).join("/");
  useLandOnHash();
  // Every change of page runs the top bar's line, one already at hand too
  const fromPage = useRef(loc.pathname);
  useLayoutEffect(() => {
    if (fromPage.current === loc.pathname) return;
    fromPage.current = loc.pathname;
    line.arrive();
  }, [loc.pathname]);
  // The full menu closes after navigating, and on Escape
  useEffect(() => setOpen(false), [loc.pathname]);
  // Arriving on another page puts keyboard focus on its title, so a screen reader hears where it is and
  // the next Tab starts in the page. Only when focus would otherwise be lost (on the body, gone, or in the
  // menu that navigated); a link to a spot on the page (#item-...) and background refreshes keep theirs (AP-05)
  const firstSection = useRef(true);
  useEffect(() => {
    if (firstSection.current) { firstSection.current = false; return; }
    if (loc.hash) return;
    const t = window.setTimeout(() => {
      const at = document.activeElement;
      const lost = !at || at === document.body || !at.isConnected || Boolean(side.current?.contains(at)) || Boolean(at.closest(".tabbar"));
      const title = document.querySelector<HTMLElement>("#main h1, #main .page-title");
      if (!lost || !title) return;
      if (!title.hasAttribute("tabindex")) title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // A dialog opened over the menu (Settings) is on top, so this Escape is its own: it closes, and the menu stays for the next one
      if (document.querySelector("dialog[open]")?.matches(":modal")) return;
      e.preventDefault();
      shut();
      menuTrigger.current?.focus({ preventScroll: true });
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);
  // Offscreen means out of the focus order: the menu is inert while it's tucked away behind the menu
  // buttons, and while it's open as an overlay the page behind it is inert instead
  // Still moving out on a phone (the page behind is inert until it is over): the rows keep their size and labels meanwhile
  const leaving = !open && behind;
  const tucked = !open && !mini && !leaving;
  const trigger = useRef<HTMLElement | null>(null);
  // Keep the backdrop through the drawer's close transition so the page doesn't flash into view
  useEffect(() => {
    if (open) {
      setScrimVisible(true);
      return;
    }
    if (!scrimVisible) return;
    const drawer = side.current;
    const durations = drawer ? getComputedStyle(drawer).transitionDuration.split(",").map((value) => {
      const duration = Number.parseFloat(value) || 0;
      return value.trim().endsWith("ms") ? duration : duration * 1000;
    }) : [];
    const fallback = Math.max(0, ...durations) + 50;
    if (fallback <= 50) {
      setScrimVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setScrimVisible(false), fallback);
    return () => window.clearTimeout(timer);
  }, [open, scrimVisible]);
  useEffect(() => {
    if (open === behind) return;
    const t = window.setTimeout(() => setBehind(open), 220);
    return () => window.clearTimeout(t);
  }, [open, behind]);
  // Opening moves focus into the menu (to the page in view, or its first control) unless it's already
  // there; closing puts focus back on whatever opened it, if focus would otherwise be lost
  useEffect(() => {
    const el = side.current, sc = scroller.current;
    if (!el || !sc) return;
    if (open) {
      // The open menu starts on the same row the rail was showing at its top (the rows differ a little in height,
      // so the row is matched, not the offset); focusing the page in view must not scroll it (on the profile,
      // that link sits at the very bottom)
      sc.scrollTop = mini ? anchorScroll(sc) : 0;
      if (!el.contains(document.activeElement)) (el.querySelector<HTMLElement>("a[aria-current='page']") ?? el.querySelector<HTMLElement>(FOCUSABLE))?.focus({ preventScroll: true });
      return;
    }
    // Closing (or arriving) puts the rail on the row the open menu showed at its top, not at its top
    sc.scrollTop = mini ? anchorScroll(sc) : railScroll;
    railScroll = sc.scrollTop;
    // The width is still easing in; place the rail once more after layout settles
    if (mini) requestAnimationFrame(() => { sc.scrollTop = anchorScroll(sc); railScroll = sc.scrollTop; });
  }, [open]);
  // Once the menu has closed and the page is no longer inert, focus goes back to whatever opened it, if it would otherwise be lost
  useEffect(() => {
    if (open || behind) return;
    const el = side.current, back = trigger.current;
    trigger.current = null;
    const lost = !document.activeElement || document.activeElement === document.body || !!el?.contains(document.activeElement);
    // preventScroll: refocusing the opener must not drag the rail to it, away from the row the menu showed
    if (back?.isConnected && !back.closest("[inert]") && lost) back.focus({ preventScroll: true });
    if (!helpAsked.current) return;
    helpAsked.current = false;
    // A menu opened another way (the rail's organization box) has no opener to go back to: a menu button shows
    if (!document.activeElement || document.activeElement === document.body || el?.contains(document.activeElement)) [...document.querySelectorAll<HTMLElement>(".menu-btn")].find((e) => e.checkVisibility())?.focus({ preventScroll: true });
    help.open();
  }, [open, behind]);
  // The rail keeps its scroll through everything that remounts the frame (the profile and Contact neon1
  // sit outside the organization's pages, so reaching them rebuilds it) and through the open menu,
  // which always opens at its top: the position is kept here, saved while the rail is what shows
  useLayoutEffect(() => { if (scroller.current) scroller.current.scrollTop = railScroll; }, []);
  // Rail and open menu follow each other row for row (Mini only): scrolling either records the top row
  const keepRail = () => {
    markEdges();
    if (!mini || !scroller.current) return;
    if (!open) railScroll = scroller.current.scrollTop;
    railAnchor = findAnchor(scroller.current);
  };
  // A tap on the rail while the page is still coasting from a swipe only stops the coast on touch
  // screens, and the rail doesn't answer until the page is still. A short touch that stays put
  // on the rail is taken as a tap right there, so the rail answers first time
  useEffect(() => {
    const el = side.current;
    if (!el) return;
    let from: { x: number; y: number; at: number } | null = null;
    const down = (e: TouchEvent) => { const t = e.touches[0]; from = e.touches.length === 1 && t ? { x: t.clientX, y: t.clientY, at: e.timeStamp } : null; };
    const up = (e: TouchEvent) => {
      const t = e.changedTouches[0], f = from;
      from = null;
      if (!f || !t || el.classList.contains("open") || e.timeStamp - f.at > 500 || Math.hypot(t.clientX - f.x, t.clientY - f.y) > 10) return;
      const hit = (e.target as Element | null)?.closest<HTMLElement>("a[href], button:not(:disabled)");
      if (!hit || !el.contains(hit)) return;
      e.preventDefault(); // the browser's own click for this tap is dropped, so it never fires twice
      hit.click();
    };
    el.addEventListener("touchstart", down, { passive: true });
    el.addEventListener("touchend", up, { passive: false });
    return () => { el.removeEventListener("touchstart", down); el.removeEventListener("touchend", up); };
  }, []);
  // Remember the organization in view, so pages outside one (profile, FAQs) keep its menu and tabs
  useEffect(() => { if (org) prefs.set(LAST_ORG, org.slug); }, [org]);
  const navOrg = org ?? (all ? undefined : lastOrg(me.orgs));
  // A suspended person reads only, and the API refuses their questions, so Trin isn't offered
  const held = Boolean(useContext(OrgCtx)?.suspension) && !me.operator;
  const base = navOrg ? `/o/${navOrg.slug}` : "";
  // Home: the organization's Home, All clients' board for an operator there, or the app's landing
  const home = navOrg ? `${base}/workspace` : all ? "/all/workflow" : "/";
  return (
    <Shell mini={mini}>
      {/* First stop for the keyboard: straight to the page, past the menu and top bar. Focus moves in
          code, so the address never gains a #main that pages would read as a link to an item */}
      <SkipLink />
      {IN_DEMO && !IN_LIVE && <DemoBar />}
      {/* Scrim behind the full menu; a tap outside closes it */}
      {(open || scrimVisible) && <Scrim open={open} onClose={shut} />}
      {/* Start the drawer's exit on the selecting tap, before the route commits; modifier clicks keep this tab open */}
      <Side ref={side} onClickCapture={(event) => {
        const target = event.target;
        const link = target instanceof Element ? target.closest<HTMLAnchorElement>("a[href]") : null;
        if (open && link && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && link.target !== "_blank") shut();
      }} onTransitionEnd={(event) => {
        if (!open && event.target === event.currentTarget && ["width", "transform", "clip-path"].includes(event.propertyName)) setScrimVisible(false);
      }} open={open} leaving={leaving} inert={tucked} scrollRef={scroller} onScrollArea={keepRail}
        head={<>
          <Link className="brand" to={home} onClick={shut} title="Home" aria-label="1NEON, Home">
            <span className="ico mark" aria-hidden="true"><Rings /></span>
            <span className="lbl">1NEON</span>
          </Link>
          {/* Light or dark; the theme is chosen in Preferences, at the menu's foot */}
          {open && <span className="head-acts"><MenuThemeControls theme={me.user.theme} /></span>}
        </>}
        switcher={drawMenu && <>
        <div className="org-full"><OrgChooser current={org} all={all} shown={open} /></div>
        <button className="org-mini" type="button" onClick={(e) => {
          menuTrigger.current = e.currentTarget;
          setOpen(true);
          // This button gives way to the chooser, so a keyboard press (no click count) follows it there; Escape brings it back
          if (!e.detail) setTimeout(() => side.current?.querySelector<HTMLElement>(".org-full .org")?.focus(), 50);
        }} title={all ? "All clients" : navOrg?.name ?? "Choose an organization"}>
          <span className={all ? "ico three" : "ico"}>{all ? "All" : navOrg ? initials(navOrg.name) : "?"}</span>
          <span className="lbl">{all ? "All clients" : navOrg?.name ?? "Organizations"}</span>
        </button>
        </>}
        foot={drawMenu && <>
        {/* The menu's foot: the signed-in person (their profile; the way out is in the last row), then under one line the
            links out of 1NEON, the way to say something is broken and the way to say anything else (both in a new tab).
            The account sits at the foot of the menu, where GitHub, Linear, and Slack keep it */}
        <div className="out-group">
          <ul className="nav">
            <li className="who-row">
              <NavLink to={all ? "/all/me" : "/me"} className="who-link" title="Your profile" data-tour="nav-me">
                <span className="ico av-box"><Avatar id={me.user.id} name={me.user.name || me.user.email} size={24} /></span>
                <span className="lbl">{me.user.name.trim().split(/\s+/)[0] || me.user.email}</span>
              </NavLink>
            </li>
          </ul>
          <div className="gline" aria-hidden="true" />
          <ul className="nav">
            {helpInMenu && <li><button type="button" className="help-row" title="Help for this page" onClick={() => {
              // On the Mini rail there's no menu to close
              if (!side.current?.classList.contains("open")) { help.open(); return; }
              helpAsked.current = true;
              shut();
            }}><span className="ico" aria-hidden="true">{HELP_MARK}</span><span className="lbl">Help for this page</span></button></li>}
            <li><ReportBug kind="row" /></li>
            <li><ReportBug kind="feedbackRow" /></li>
          </ul>
        </div>
        </>}
        footer={drawMenu && <>
          <a className="site-link site-end" href="/" title="neon1.tech">
            {/* The site logo's mark (v5 set), drawn in the theme's accent inside a round border */}
            <span className="ico site-mark" aria-hidden="true">
              <svg viewBox="3 4 58 58"><path d="M6 6a24 24 0 0 1 24 24v30M6 12a18 18 0 0 1 18 18v30M6 18a12 12 0 0 1 12 12v30M6 24a6 6 0 0 1 6 6v30M34 6a24 24 0 0 1 24 24v30M34 12a18 18 0 0 1 18 18v30M34 18a12 12 0 0 1 12 12v30M34 24a6 6 0 0 1 6 6v30" /></svg>
            </span>
            <span className="lbl"><Wm /></span>
          </a>
          {/* The person's own two controls: round, and each says its name on the first press and acts on the second. They end where
              the light or dark switch ends in the top row */}
          {open && <span className="foot-acts"><SignOutButton /><PreferencesButton /></span>}
        </>}
      >
        {drawMenu && (navOrg || all) && <MenuList>
          {navOrg ? (
            <>
              <Item to={`${base}/workspace`} icon={<Icon name="workspace" />} label="Home" tour="nav-home" />
              <Item to={`${base}/projects`} icon={<Icon name="projects" />} label="Projects" end={false} tour="nav-projects" />
              <Item to={`${base}/documents`} icon={<Icon name="documents" />} label="Files" tour="nav-files" />
              <MenuSep>Organization</MenuSep>
              <Item to={`${base}/people`} icon={<Icon name="people" />} label="People" />
              <Item to={`${base}/settings`} icon={<Icon name="settings" />} label="Settings" />
            </>
          ) : (
            <>
              <Item to="/all/workflow" icon={<Icon name="projects" />} label="Projects" />
              <Item to="/all/clients" icon={<Icon name="people" />} label="Clients" />
              <Item to="/all/settings" icon={<Icon name="settings" />} label="Settings" />
            </>
          )}
        </MenuList>}
        {/* super is neon1, so All clients has no way to reach it */}
        {drawMenu && !all && <MenuList className="contact-nav">
          <MenuSep>Account</MenuSep>
          <Item to="/contact" icon={<Icon name="contact" />} label="Contact neon1" tour="nav-contact" />
        </MenuList>}
      </Side>
      <div className="main" inert={behind}>
        {/* 1NEON paused as a whole (components/pause-bar.tsx), then a suspension's banner (components/suspend.tsx) */}
        <PauseBar operator={me.operator} />
        {banner}
        {/* Top bar: the menu button (always: it costs no room), the page's crumbs, then the page's own buttons, search, and help */}
        <Top
          brand={!mini ? <Link className="top-brand" to={home} title="Home" aria-label="1NEON, Home"><span className="mark-box" aria-hidden="true"><Rings /></span><span className="lbl">1NEON</span></Link> : undefined}
          menuButton={<button className="icon-btn menu-btn" onClick={(e) => { if (open) shut(); else { menuTrigger.current = e.currentTarget; trigger.current = e.currentTarget; setOpen(true); } }} aria-expanded={open} aria-label="Menu" title="Menu" data-tour="menu"><MenuIcon size={18} /></button>}
          crumbs={top}
        >
          {pen}
          {org && <Bell tid={org.id} slug={org.slug} />}
          <button className="search-btn" aria-haspopup="dialog" onClick={() => setSearch(true)} data-tour="search" aria-label={`Search ${/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"}`}>
            <SearchIcon size={16} aria-hidden="true" />
            <span className="hide-sm">Search</span>
            {" "}
            <span className="kbd hide-sm" aria-hidden="true">{/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"}</span>
          </button>
          <button ref={helpButton} hidden={helpInMenu} className="icon-btn help-btn" onClick={help.open} data-tour="help" aria-label="Help for this page" title="Help for this page">{HELP_MARK}</button>
          <LoadLine line={line} />
        </Top>
        <Crumbs.Provider value={setTop}>
          <Content data-type="app">
            <PasskeyNote unknown={me.unknownPasskey} />
            <Stale reads={[meRead, ...reads]} />
            <Arrive className="page-in" key={section} whole>{children}</Arrive>
          </Content>
        </Crumbs.Provider>
      </div>
      {/* Phones: the main places as a tab bar at the bottom, within thumb reach */}
      <TabBar inert={behind}>
        {navOrg ? (
          <>
            <NavLink to={`${base}/workspace`} onClick={press(`${base}/workspace`)} data-tour="nav-home"><HomeIcon size={20} aria-hidden="true" /><span>Home</span></NavLink>
            <NavLink to={`${base}/projects`} onClick={press(`${base}/projects`)} data-tour="nav-projects"><FolderIcon size={20} aria-hidden="true" /><span>Projects</span></NavLink>
            <NavLink to={`${base}/documents`} onClick={press(`${base}/documents`)} data-tour="nav-files"><FileIcon size={20} aria-hidden="true" /><span>Files</span></NavLink>
          </>
        ) : all ? (
          // All clients: the same three places as its menu rows
          <>
            <NavLink to="/all/workflow" onClick={press("/all/workflow")}><FolderIcon size={20} aria-hidden="true" /><span>Projects</span></NavLink>
            <NavLink to="/all/clients" onClick={press("/all/clients")}><UsersIcon size={20} aria-hidden="true" /><span>Clients</span></NavLink>
            <NavLink to="/all/settings" onClick={press("/all/settings")}><SettingsIcon size={20} aria-hidden="true" /><span>Settings</span></NavLink>
          </>
        ) : (
          <NavLink to="/"><HomeIcon size={20} aria-hidden="true" /><span>Home</span></NavLink>
        )}
        <button type="button" className="menu-btn" onClick={(e) => { if (open) shut(); else { menuTrigger.current = e.currentTarget; trigger.current = e.currentTarget; setOpen(true); } }} aria-expanded={open}><MenuIcon size={20} aria-hidden="true" /><span>Menu</span></button>
      </TabBar>
      {searched && <Suspense fallback={search ? <EscapeCancels cancel={() => setSearch(false)} /> : null}><Palette me={me} org={org} open={search} setOpen={setSearch} onHelp={help.open} onTour={help.welcomeTour} /></Suspense>}
      <ConfirmWhenAsked key={me.user.id} me={me} />
      {/* One Neo everywhere: the public window, with Trin and the chat with neon1 as tabs after it */}
      {ready && !me.locked && (IN_DEMO || newAccount !== undefined) && (navOrg || me.operator) && <Suspense fallback={null}><PublicTalk org={navOrg ? { id: navOrg.id, name: navOrg.name, slug: navOrg.slug } : undefined} me={{ id: me.user.id, operator: me.operator }} demo={IN_DEMO} trin={Boolean(me.trin) && !held} /></Suspense>}
    </Shell>
  );
}

/** The organization switcher at the top of the sidebar: a button that shows a short list of links.
 * Tab and Enter work as everywhere; arrow keys move through the list, Escape closes it and returns
 * focus to the button, and focus leaving the chooser closes it */
function OrgChooser({ current, all, shown }: { current?: OrgSummary; all?: boolean; shown: boolean }) {
  const me = useSession();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useMenuFit(menu, open);
  useTapOutside(ref, open, useCallback(() => setOpen(false), []));
  // The list closes with the side menu, and each opening starts with an empty search
  useEffect(() => { if (!shown) setOpen(false); }, [shown]);
  useEffect(() => { if (!open) setQ(""); }, [open]);
  // With a mouse, opening puts focus on the search box, or the current organization, or the first
  // entry. On touch nothing takes focus, so no keyboard rises; the current organization is scrolled to
  useEffect(() => {
    if (!open) return;
    const list = menu.current;
    const here = list?.querySelector<HTMLElement>("[aria-current='true']");
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const scroller = list?.querySelector<HTMLElement>(".menu-scroll");
      if (here && scroller) scroller.scrollTop += here.getBoundingClientRect().top - scroller.getBoundingClientRect().top - (scroller.clientHeight - here.offsetHeight) / 2;
      return;
    }
    (list?.querySelector<HTMLElement>("input") ?? here ?? list?.querySelector<HTMLElement>("a, button"))?.focus();
  }, [open]);
  // Arrow keys step through the entries; Escape closes without leaving the frame's menu
  const keys = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") {
      // With the list closed, Escape is the menu's
      if (!open) return;
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      setOpen(false);
      toggle.current?.focus();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = [...(ref.current?.querySelectorAll<HTMLElement>(".menu a, .menu button:not(:disabled)") ?? [])];
    if (!items.length) return;
    e.preventDefault();
    const at = items.indexOf(document.activeElement as HTMLElement);
    items[(at + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
  };
  // People in one organization see its name, which goes to its Home, not a chooser, unless an invitation waits
  const invitations = me.invitations ?? [];
  const many = me.operator || me.orgs.length > 1 || invitations.length > 0;
  // Outside an organization (profile, FAQs): one organization reads as a way back to it; several, as a choice
  const only = !many ? me.orgs[0] : undefined;
  const label = all ? "All clients" : current?.name ?? (me.orgs.length === 1 ? me.orgs[0]?.name : undefined) ?? "Choose an organization";
  const sub = all ? "" : current?.clientId ?? (only ? "back to Home" : "");
  // Test organizations (the replayed cases) stay out of the list until searched for
  const list = me.orgs.filter((o) => (q ? (o.name + o.clientId).toLowerCase().includes(q.toLowerCase()) : !o.test || o.id === current?.id));
  return (
    <div ref={ref} style={{ position: "relative" }} onKeyDown={keys} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget && setOpen(false)}>
      {!all && only ? (
        <Link className="org" to={`/o/${only.slug}/workspace`} aria-current={pathname === `/o/${only.slug}/workspace` ? "page" : undefined}><b><span className="nm">{label}</span></b><small>{sub}</small></Link>
      ) : (
        <button ref={toggle} className={`org${all ? " all" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="org-list" disabled={!many}>
          <b><span className="nm">{label}</span><Arr /></b>
          <small>{sub}</small>
        </button>
      )}
      {open && (
        <div ref={menu} className="menu menu-fit" id="org-list" style={{ top: "calc(100% + 6px)", left: 0, right: 0 }}>
          {me.orgs.length > 6 && <input aria-label="Search organizations" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: "var(--sp-1)" }} />}
          {/* Search stays put; the entries scroll under it */}
          <div className="menu-scroll">
          {/* The operator can always jump to All clients. The chooser lists places to be, not pages */}
          {me.operator && (
            <>
              <Link to="/all/workflow" aria-current={all ? "true" : undefined} onClick={() => setOpen(false)}>
                All clients
              </Link>
              <hr />
            </>
          )}
          {list.map((o) => (
            <Link key={o.id} to={`/o/${o.slug}/workspace`} aria-current={o.id === current?.id ? "true" : undefined} onClick={() => setOpen(false)}>
              {o.name} <small>{o.clientId}</small>{o.showcase && <> <span className="tag client">Showcase</span></>}
            </Link>
          ))}
          {invitations.length > 0 && <>{list.length > 0 && <hr />}<Suspense fallback={null}><InvitationRows invitations={invitations} /></Suspense></>}
          </div>
        </div>
      )}
    </div>
  );
}
