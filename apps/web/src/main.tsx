// apps/web/src/main.tsx - Web app entry: data cache, toasts, and the route table under /1NEON.


// First, before any schema runs: Zod without eval, which the CSP forbids
import "./lib/zod-config.ts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, createHashRouter, Navigate, Outlet, redirect, RouterProvider, useLocation, useNavigationType } from "react-router";
import { RouteError } from "./components/reads.tsx";
import { AskProvider, ToastProvider } from "./components/ui.tsx";
import { AllLayout, OrgLayout, PlainLayout, Root } from "./components/shell.tsx";
import { NotFound } from "./pages/not-found.tsx";
import { BASE_PATH, DEMO, devUser, LIVE, pickPerson, PREVIEW, shortPath } from "./lib/api.ts";
import { loadPreferences } from "./lib/preferences.ts";
import { setPublicNeo, type PublicNeo } from "./lib/public-neo.ts";
import { applyHead, headFor } from "./lib/head.ts";
import { keepEdgeStill } from "@neon1llc/portal/edge";
import { keepTypingInView } from "./lib/keyboard.ts";
import { aimDropdowns, applyMotion, keepPageWithAddress, quietSkippedTransitions } from "./lib/motion.ts";
import { siteFrame } from "./components/site-frame.tsx";
import { setCache, setNavigate } from "./lib/nav.ts";
import { keyFirstEntry, useEntryScroll } from "./lib/scrollmemory.ts";
import { takeInviteEmail } from "./lib/invite.ts";
import { startEarly } from "./lib/early.ts";
import { firstReads, meRead } from "./lib/home-reads.ts";
import { offline } from "./lib/reads.ts";
import { arrived } from "./components/arrive.tsx";
import { crashPlace } from "./lib/crash.ts";
import { settled } from "./lib/settled.ts";
// The first screen's styles. The order matters: a later sheet wins a tie
import "./styles/entry/base.css";
import "./styles/entry/controls.css";
import "./styles/entry/frame.css";
import "./styles/entry/cards.css";
import "./styles/entry/projects.css";
import "./styles/entry/home.css";
import "./styles/entry/money.css";
import "./styles/entry/settings.css";
import "./styles/entry/pages.css";
import "./styles/entry/public.css";
import "./styles/entry/talk.css";
import "./styles/entry/states.css";
import "./styles/side.css";
import "./styles/dialog.css";
import "./styles/sentinel.css";
import "@neon1llc/tokens/styles/pairs.css";
import "@neon1llc/portal/menu.css";
import { NewDay } from "./lib/newday.tsx";
import { keyboardSemantics } from "./lib/keys.ts";
import { startInkCenter } from "@neon1llc/portal/ink-center";
import { tab } from "@neon1llc/ui/browser-store";


// iPhone browsers: the body scrolls and the page stays still, so nothing scrolls by under their bars
keepEdgeStill();
// Phones: what's being typed stays in view above the keyboard
keepTypingInView();
keyboardSemantics();
// iPhone browsers apply :active (a pressed row's highlight) only once a page listens for touches
document.addEventListener("touchstart", () => {}, { passive: true });
// Quick tab changes cut a slide short; that is expected, never an error
quietSkippedTransitions();
// The profile's "Reduced" motion choice, kept in this browser, marks the page before anything draws
applyMotion();
// How folds, dropdowns, and what a press changes move. Nothing of it shows before the first press, so it loads after the page
void import("./lib/press-motion.ts");
// A dropdown's list opens above when there's no room below, with its arrow turned up
aimDropdowns();


// An invite link's email leaves the address before anything else reads or sends it (lib/invite.ts)
takeInviteEmail();


// The entry the app opened on gets a key of its own before the router reads it, so its scroll is never shared (lib/scrollmemory.ts)
keyFirstEntry();


// A walkthrough moves through many pages on its own. Each move replaces the address instead of adding
// to the history, so the browser's Back leaves the walkthrough for the page that linked to it, rather
// than stepping back through pages the story visited (which also pulled the page out from under it)
if (LIVE) {
  // A panel's own entry (preferences, privacy) stays a real one: replaced instead, closing it would step back off the walkthrough
  const push = history.pushState.bind(history), replace = history.replaceState.bind(history);
  history.pushState = (data: unknown, unused: string, url?: string | URL | null) => {
    const panel = data && typeof data === "object" && ("n1s" in data || "amp" in data);
    (panel ? push : replace)(data, unused, url);
  };
}


// Data stays fresh for 10 seconds. Only a dropped connection retries on its own (twice); an HTTP answer
// or a malformed reply is shown at once, with the page's own Try again
const queries = new QueryClient({
  defaultOptions: { queries: { staleTime: 10_000, retry: (n, e) => n < 2 && offline(e) } },
});


// Pages load on first visit, so the sign-in screen doesn't download the whole app, the sample project,
// or the legal texts first. Each module is fetched once; while it loads, the page in view stays put
const page = <K extends string>(load: () => Promise<Record<K, () => React.ReactNode>>, name: K) => () =>
  load().then((m) => ({ Component: m[name] }));

// The profile is drawn before its cards ask for anything, so their reads, and the credit card's code, start as it is opened
const meReads = () => {
  if (!pickPerson) for (const path of ["/me/security", "/me/credits"]) startEarly(path);
  void import("./components/ai-credit.tsx").catch(() => undefined); // asked for again when the card draws
  return null;
};

// One page serves the four legal documents
const legal = (doc: "privacy" | "terms" | "cookies" | "agreement") => () =>
  import("./pages/legal.tsx").then(({ Legal }) => ({ Component: () => <Legal doc={doc} /> }));


// One scroll memory for every page, signed in or not: Back, Forward, and reload return to where each history entry was
// left, and a new page opens at its top. A project counts as one page, whatever its tab
function ScrollPlace() {
  const loc = useLocation();
  const parts = loc.pathname.split("/");
  const section = parts.slice(0, parts[3] === "projects" && parts[4] && parts[4] !== "new" ? 5 : 4).join("/");
  useEntryScroll(loc.key, section, loc.hash, useNavigationType());
  return <Outlet />;
}


// Routes. /o/:slug is one organization, /all is the operator's view across them (Projects, Clients, Settings), /me is the profile.
// A page that throws while rendering shows RouteError: inside the frame for signed-in pages, so the
// menu still works, and on its own for anything above that
const routes = [
    // Public pages: no sign-in needed, so they sit outside Root's gate
    { path: "privacy", lazy: legal("privacy"), errorElement: <RouteError /> },
    { path: "terms", lazy: legal("terms"), errorElement: <RouteError /> },
    { path: "cookies", lazy: legal("cookies"), errorElement: <RouteError /> },
    { path: "agreement", lazy: legal("agreement"), errorElement: <RouteError /> },
    { path: "not-me", lazy: page(() => import("./pages/not-me.tsx"), "NotMe"), errorElement: <RouteError /> },
    { path: "faqs", lazy: page(() => import("./pages/faqs.tsx"), "Faqs"), errorElement: <RouteError /> },
    { path: "example", lazy: page(() => import("./pages/example.tsx"), "Example"), errorElement: <RouteError /> },
    // Clickable design prototypes: local and dev builds only, left out of a production build
    ...(import.meta.env.DEV || import.meta.env.VITE_LAB ? [{ path: "lab/workflows", lazy: page(() => import("./lab/workflow-lab.tsx"), "WorkflowLab"), errorElement: <RouteError /> }] : []),
    // A text's short link opens the item it names, or Home once it has expired
    { path: "t/:code", loader: async ({ params }: { params: { code?: string } }) => redirect((await shortPath(params.code!)) ?? "/"), element: null, errorElement: <RouteError /> },
    { path: "faq", element: <Navigate to="/faqs" replace /> },
    { path: "help", element: <Navigate to="/faqs" replace /> },
    {
      path: "/",
      element: <Root />,
      errorElement: <RouteError />,
      children: [
        {
          path: "o/:slug",
          element: <OrgLayout />,
          children: [{ errorElement: <RouteError inFrame />, children: [
            { index: true, element: <Navigate to="workspace" replace /> },
            { path: "workspace", lazy: page(() => import("./pages/workspace.tsx"), "WorkspacePage") },
            { path: "workflow", element: <Navigate to="../projects?view=board" relative="path" replace /> },
            { path: "projects", lazy: page(() => import("./pages/projects.tsx"), "Projects") },
            { path: "projects/new", lazy: page(() => import("./pages/new-project.tsx"), "NewProject") },
            { path: "projects/:key", lazy: page(() => import("./pages/project.tsx"), "ProjectPage") },
            { path: "projects/:key/closeout", lazy: page(() => import("./pages/closeout.tsx"), "CloseoutPage") },
      { path: "projects/:key/status-report", lazy: page(() => import("./pages/status-report.tsx"), "StatusReportPage") },
            { path: "projects/:key/proposal", lazy: page(() => import("./pages/proposal.tsx"), "ProposalPage") },
            // One invoice's address with its number taken off: the project's billing, where its invoices are
            { path: "projects/:key/invoices", element: <Navigate to="../execute#billing" relative="path" replace /> },
            { path: "projects/:key/invoices/:iid", lazy: page(() => import("./pages/invoice.tsx"), "InvoicePage") },
            { path: "agreement", lazy: page(() => import("./pages/agreement.tsx"), "AgreementPage") },
            { path: "projects/:key/:tab", lazy: page(() => import("./pages/project.tsx"), "ProjectPage") },
            { path: "layer/:layer", lazy: page(() => import("./pages/projects.tsx"), "LayerRedirect") },
            { path: "people", lazy: page(() => import("./pages/people.tsx"), "People") },
            { path: "documents", lazy: page(() => import("./pages/documents.tsx"), "Documents") },
            // Insights now lives on Home as its Visuals cards; old links land on the charts
            { path: "insights", element: <Navigate to="../workspace#insights" relative="path" replace /> },
            { path: "settings", lazy: page(() => import("./pages/settings.tsx"), "Settings") },
          ] }],
        },
        { path: "all", element: <AllLayout />, children: [{ errorElement: <RouteError inFrame />, children: [{ index: true, element: <Navigate to="workflow" replace /> }, { path: "workflow", lazy: page(() => import("./pages/all-workflow.tsx"), "AllWorkflow") }, { path: "clients", lazy: page(() => import("./pages/clients.tsx"), "Clients") }, { path: "settings", lazy: page(() => import("./pages/all-settings.tsx"), "AllSettings") }, { path: "prospects", element: <Navigate to="/all/clients?kind=free" replace /> }, { path: "me", loader: meReads, lazy: page(() => import("./pages/me.tsx"), "MePage") }, { path: "contact", element: <Navigate to="/contact" replace /> }] }] },
        { element: <PlainLayout />, children: [{ errorElement: <RouteError inFrame />, children: [{ path: "me", loader: meReads, lazy: page(() => import("./pages/me.tsx"), "MePage") }, { path: "contact", lazy: page(() => import("./pages/contact.tsx"), "ContactPage") }, { path: "*", element: <NotFound /> }] }] },
      ],
    },
];
// A branch preview is one file, so its pages live in the address's fragment
// While the first page's module loads there is nothing to draw yet, so the router's own fallback is the empty one (it warns otherwise)
window.__n1app = true;
const held = [{ element: <ScrollPlace />, HydrateFallback: () => null, children: routes.map((r) => ({ ...r, HydrateFallback: () => null })) }];
const router = PREVIEW ? createHashRouter(held) : createBrowserRouter(held, { basename: BASE_PATH });
crashPlace(() => router.state.matches);


// The public chat is portaled to body, so follow the top bar's visible edge instead of the banner's old height
function keepNeoBelowTopBar() {
  let frame: number | null = null;
  const sizes = new ResizeObserver(() => update());
  const update = () => {
    if (frame !== null) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      const top = document.querySelector<HTMLElement>(".top");
      if (top) sizes.observe(top); // observing again is a no-op: the bar growing or shrinking (a banner, a font, the control size) moves its edge without a scroll or a DOM change
      if (top) document.body.style.setProperty("--neo-topbar-bottom", `${Math.max(0, top.getBoundingClientRect().bottom)}px`);
      else document.body.style.removeProperty("--neo-topbar-bottom");
    });
  };

  document.addEventListener("scroll", update, { passive: true, capture: true });
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update, { passive: true });
  const root = document.getElementById("root");
  if (root) new MutationObserver(update).observe(root, { childList: true, subtree: true });
  sizes.observe(document.body);
  void document.fonts?.ready.then(update);
  update();
}


// Mount the app
// The live playback always starts at the person picker, from a fresh story
if (LIVE) devUser.set("");
// A link to a walkthrough remembers the exact spot it was clicked from (the answer it sits in), so
// the walkthrough's Exit comes back to that answer; the browser's referrer carries no #anchor
else addEventListener("click", (e) => {
  const a = e.target instanceof Element ? e.target.closest("a[href*='/1NEON/live']") : null;
  if (!a) return;
  const spot = a.closest("[id]:not(#root):not(#main)")?.id;
  tab.setText("1neon.liveFrom", location.pathname + location.search + (spot ? `#${spot}` : location.hash));
}, true);

// Each route's title, description, and indexing intent (lib/head.ts, docs/routes.md), kept current
// as the address changes
const head = () => applyHead(headFor(location.pathname));
head();
router.subscribe(head);

// Code outside React (the live playback) navigates through the same router
setNavigate((to) => void router.navigate(to));
// A transition's page that lands after a newer navigation is put right (lib/motion.ts)
keepPageWithAddress(
  () => ({ key: router.state.location.key, idle: router.state.navigation.state === "idle" }),
  () => {
    // The router's place carries the base path, and going somewhere adds it, so it comes off first
    const at = router.state.location;
    const pathname = at.pathname.startsWith(BASE_PATH) ? at.pathname.slice(BASE_PATH.length) || "/" : at.pathname;
    void router.navigate({ pathname, search: at.search, hash: at.hash }, { replace: true, state: at.state });
  },
);
setCache({ invalidateQueries: () => queries.invalidateQueries(), clear: () => queries.clear() });
// A write that got no answer may still have happened: re-read everything on screen (safe GETs) so the
// page shows the real outcome. The write itself is never sent again on its own
// Sign-in steps check their own outcome (re-reading the session here would reset the sign-in form)
addEventListener("1neon:unconfirmed", (e) => {
  if (!String((e as CustomEvent<{ path?: string }>).detail?.path).startsWith("/auth/")) void queries.invalidateQueries();
});

startInkCenter();
const draw = () => createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queries}>
      {/* Toasts and the are-you-sure dialog reach every page */}
      <ToastProvider>
        <AskProvider>
          <NewDay onNewDay={() => void queries.invalidateQueries()}><RouterProvider router={router} /></NewDay>
        </AskProvider>
      </ToastProvider>
    </QueryClientProvider>
  </StrictMode>,
);
// On a real visit the page has already asked for the session and Home (public/arrive.js), so the first paint waits
// a moment for those answers and is whole. In the demo it waits for the frame its public screens sit in, and for the
// session its own API in this browser answers, or the ground alone would show for a few frames first
// Never past this, so a slow or failed answer still gets the page's own waiting screen (a real visit's limit is in lib/home-reads.ts)
const DRAW_BY_MS = 2_000;
const session = DEMO && !LIVE ? queries.prefetchQuery(meRead) : undefined;
const reads = firstReads(queries, router.state.location.pathname.slice(BASE_PATH.length) || "/", location) ?? Promise.race([Promise.all([window.__n1frame, session]), new Promise((late) => setTimeout(late, DRAW_BY_MS))]);
void reads.then(draw);


// Neo, the site's assistant window, answered from neon1's public pages through /chat/api on this
// origin. It takes the landing page's two looks: dark on the sign-in screen and in the Matrix theme
// (chosen, or "device" on a dark device), light in Awake. The html element's n1-dark class and the
// #root subtree are watched, so a theme change repaints it at once. Optional: if the site's module
// can't load, the portal works without it
const CHAT = "/shared/chat.js";
type ChatOptions = { className?: string; light?: () => boolean; watch?: Element[] };
type ChatWindow = PublicNeo;
// The demo's data never leaves the browser, so Neo (which answers from neon1's public pages only) shows in the demo
// but not in the walkthroughs, which make no calls, except the one about Trin, whose tab lives in that window
// (its answers there are scripted in the browser): bottom left on the picker, bottom right once a person is picked
// Neo's stylesheet comes with it, in the place it always had: after the site's own and before the app's, which adjusts it
const chatStyles = () => new Promise<void>((done) => {
  const link = document.createElement("link");
  link.rel = "stylesheet"; link.href = "/shared/chat.css";
  link.onload = link.onerror = () => done();
  const site = document.querySelector('link[rel="stylesheet"][href^="/shared/neon1.css"]');
  if (site) site.after(link); else document.head.prepend(link);
});
const mountChat = () => (keepNeoBelowTopBar(), Promise.all([import(/* @vite-ignore */ CHAT), chatStyles()])
  .then(([m]: [{ chat(opts: ChatOptions): ChatWindow }, void]) => {
    const neo = m.chat({
      className: "n1chat-portal n1chat-right",
      light: () => (document.querySelector(".signin") ? !!document.querySelector(".signin.awake") : !document.documentElement.classList.contains("n1-dark")),
      watch: [document.documentElement],
    });
    // Components that add a tab to it (the chat with Pradeep) reach it through lib/public-neo.ts
    setPublicNeo(neo);
    // The shared chat is mounted outside React. Close it at the portal boundary when a
    // different app control is used; this covers buttons and controls in React portals too.
    const dismissNeo = (event: Event) => {
      if (!(event.target instanceof Element) || event.target.closest(".n1chat, .n1chat-launch, .live-bar, .live-card")) return;
      if (!event.target.closest("button, a[href], input, select, textarea, [role=button]")) return;
      neo.close();
    };
    document.addEventListener("pointerdown", dismissNeo, true);
    document.addEventListener("click", dismissNeo, true);
    // Neither is it left open over what the keyboard has moved to (WCAG 2.4.11)
    document.addEventListener("focusin", (event) => {
      const el = event.target;
      const panel = document.querySelector(".n1chat:not([hidden])");
      if (!(el instanceof Element) || !panel || !document.documentElement.hasAttribute("data-keys") || el.closest(".n1chat, .n1chat-launch")) return;
      requestAnimationFrame(() => {
        const a = el.getBoundingClientRect();
        if (panel.contains(document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2))) neo.close();
      });
    });
  })
  .catch(() => undefined));
// neon1.tech's visitor monitoring, which keeps only the shape of a screen here: no words, names, or record IDs. It is the
// site's own script, with the site's choices and notice. The demo and walkthroughs are left out, as is any other host
function mountMonitoring() {
  if (!/(^|\.)neon1\.tech$/.test(location.hostname)) return;
  const meta = Object.assign(document.createElement("meta"), { name: "neon1-amplify", content: "/amplify/v1" });
  const styles = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/css/amplify-consent.css" });
  document.head.append(meta, styles);
  const script = "/js/portal-monitoring.js";
  void import(/* @vite-ignore */ script).catch(() => { /* the portal works without it */ });
}

// Neo and the preferences dialog wait for the first screen, so neither competes with it on a slow phone
void settled(queries).then(() => {
  arrived();
  void import("./lib/warm.ts").then((w) => w.warm()).catch(() => undefined);
  if (!LIVE) void mountChat();
  if (!LIVE && !DEMO) mountMonitoring();
  // Someone signed in still gets the site's frame, now, for the sign-in screen a session's end would bring
  void siteFrame();
  if ("requestIdleCallback" in window) requestIdleCallback(() => void loadPreferences(), { timeout: 8000 }); else setTimeout(() => void loadPreferences(), 4000);
});


// /1NEON/live: the controls above the portal and the card that introduces the walkthrough
if (LIVE) {
  void Promise.all([import("./live/where.ts"), import("./live/play.tsx")]).then(([{ PLAY }, { play }]) => {
    if (PLAY.show === "trin") void mountChat();
    play();
  });
}
