// apps/web/src/live/play.tsx - Opens /1NEON/live: the shared walkthrough player (@neon1llc/portal/walkthrough) over the portal, and what it
// needs from 1NEON: how to move, save, and restore it, how the client comes in for one chapter, and the links and words around the controls.


import { LiveBar, Player, type Host, type Show, type Words } from "@neon1llc/portal/walkthrough";
import { createRoot } from "react-dom/client";
import { OutLink } from "@neon1llc/portal/out-link";
import { endTour } from "../components/help.tsx";
import { devUser, liveEngine } from "../lib/api.ts";
import { pageScroller } from "@neon1llc/portal/edge";
import { tab } from "@neon1llc/ui/browser-store";
import { lessMotion } from "../lib/motion.ts";
import { clearCache, navigate, refreshAll, REWIND } from "../lib/nav.ts";
import { forgetScroll } from "../lib/scrollmemory.ts";
import { clearStep, session } from "../lib/signin.ts";
import { PRIVACY_POLICY } from "../lib/site.ts";
import { NOOR } from "./journey.ts";
import { opening } from "./opening.ts";
import { S } from "./scenario.ts";
import { PRADEEP } from "./seed.ts";
import { SHORTS } from "./shorts.ts";
import { FULL } from "./story.ts";
import { FULL_LENGTH, PLAY, PROJECT, remember } from "./where.ts";
import "@neon1llc/portal/walkthrough.css";
import "./live.css";
import "../styles/split/public-work.css";
import "../styles/split/public.css";
import "../styles/split/home-public-work.css";


// --- The portal, as the player sees it ---------------------------------------------------

type Engine = NonNullable<Awaited<ReturnType<typeof liveEngine>>>;
let engine: Engine | undefined;

/** The page showing; its query stays (the invite link's ?email= fills the sign-in), less the walkthrough's own ?play= */
const here = () => {
  const q = new URLSearchParams(location.search);
  q.delete("play");
  return (location.pathname.replace(/^\/1NEON\/live/, "") || "/") + (q.size ? `?${q}` : "");
};

const host: Host = {
  here,
  navigate,
  async ready() { engine = (await liveEngine())!; await engine.whenReady(); },
  // Whoever is signed in belongs with the data: a chapter played again starts with the same person
  snapshot: () => ({ data: engine!.snapshot(), who: devUser.get() }),
  restore(saved, path) {
    const s = saved as { data: ReturnType<Engine["snapshot"]>; who: string };
    // A sign-in left partway (a code step, a typed email) or a dialog closed under React would
    // otherwise greet the replay: forget the step and remount the app
    clearStep(session());
    dispatchEvent(new Event(REWIND));
    engine!.restore(s.data);
    devUser.set(s.who);
    clearCache();
    navigate(path);
  },
  refresh: refreshAll,
  // Whoever's screen it is: the sign-up story's Noor, neon1 when its side shows, a teammate, or the client's decision maker
  who: () => {
    const at = devUser.get();
    return at === PRADEEP ? "neon1" : at === NOOR || PLAY.show === "free" ? "Noor" : at === S.colleague.email ? S.colleague.first : S.owner.first;
  },
  // A single chapter remembers its chapter, so a refresh plays that chapter again
  remember: ({ show, section, alone }) => remember({ show: show as typeof PLAY.show, at: section, ...(alone ? { focus: true } : {}), scenario: S.id }),
  calm: lessMotion,
  // What scrolls is the page, or the body where an iPhone needs it to (lib/edge.ts)
  scroller: () => pageScroller() === window ? document.scrollingElement! : document.body,
  base: "/1NEON/live",
  menu: { links: ".side a[href], .tabbar a[href]", button: [".tabbar .menu-btn", ".top .menu-btn"], open: ".side.open", scrim: ".scrim" },
  beside: ".driver-popover, .live-desk-file",
  tidy() { endTour(); for (const el of document.querySelectorAll(".live-desk-file")) el.remove(); },
  store: () => localStorage, speedKey: "1neon.liveSpeed",
  // Neo's button steps aside while it would cover a field (the site's shared/chat.js); scroll the field clear of it, as a person would
  clear(t) {
    if (t !== ".n1chat-launch" || !document.querySelector(".n1chat-launch.n1chat-tucked")) return false;
    pageScroller().scrollBy({ top: 120, behavior: lessMotion() ? "auto" : "smooth" });
    return true;
  },
  // One chapter on its own: signed out, she thinks why she's here, signs in, and walks to its page
  enter(sec, path) {
    devUser.set("");
    clearCache();
    // Signing out forgets the pages she left open, so the menu opens each section at its front
    forgetScroll();
    navigate("/");
    return sec.why ? opening(`${sec.id}-in`, `${S.owner.first} opens 1NEON and signs in`, sec.why, path) : undefined;
  },
};


// --- The links and words around the controls ---------------------------------------------

// Where a walkthrough link was clicked, saved by the page that linked here (main.tsx), so Exit can
// return to the very answer the visitor was reading; the referrer alone has no #fragment
const FROM_KEY = "1neon.liveFrom";

/** Exit: back where the visitor came from on neon1.tech (the same answer, when the linking page saved
 * it), or the site's home */
function exitTo(): { href: string; label: string } {
  const name = (path: string) => (/\/faqs|\/knowledge\//.test(path) ? "Back to the answer" : path.startsWith("/1NEON/example") ? "Back to the sample project" : "Back to where you were");
  try {
    const from = new URL(document.referrer);
    if (from.origin === location.origin && !from.pathname.startsWith("/1NEON/live")) {
      // The saved spot counts only when it's on the page the visitor really came from
      const saved = tab.text(FROM_KEY);
      const spot = saved && new URL(saved, location.origin).pathname === from.pathname ? saved : from.pathname + from.search;
      return { href: spot, label: name(from.pathname) };
    }
  } catch { /* no referrer */ }
  return { href: "/", label: "neon1.tech" };
}

const words: Words = {
  fiction: ["Fictional", "project"], exit: exitTo(), tryIt: "/1NEON/demo/",
  full: { id: PROJECT, href: "/1NEON/live?play=full", title: "The full story", blurb: "A whole project, from a first sign-in to ongoing care", length: FULL_LENGTH },
  shorts: SHORTS.map(({ id, title, blurb, length }) => ({ id, href: `/1NEON/live?play=${id}`, title, blurb, length })),
  endFoot: <>
    <p className="live-card-foot">Prefer to read? <a href="/1NEON/example">See the sample project</a>.</p>
    <p className="live-card-foot">Questions this didn't answer? <a href="/1NEON/faqs">Read the FAQs</a>, or <a href="/#contact">ask neon1</a>.</p>
    <p className="live-card-foot"><a href="/1NEON/cookies">Cookies</a> · <a href={PRIVACY_POLICY}>Privacy</a> · <a href="/1NEON/terms">Terms</a></p>
  </>,
  stopFoot: (show, chapter, title) => <p className="live-card-foot">
    If it keeps happening, <OutLink href={`mailto:hello@neon1.tech?subject=${encodeURIComponent(`1NEON walkthrough stopped: ${show}, chapter ${chapter} (${title})`)}`}>tell neon1</OutLink> and it gets fixed.
  </p>,
};


/** Puts the controls above the portal, outside #root so they stay reachable while it is inert. Nothing plays until Start */
export function play() {
  const show: Show = SHORTS.find((s) => s.id === PLAY.show) ?? FULL;
  // A reload partway resumes on a fresh copy, where what the address names (a project, an account) doesn't exist yet,
  // so the story is set up again from the front. A ?play= link starts on the page as it loaded
  const from = new URLSearchParams(location.search).has("play") ? show.path : (show.path ?? "/");
  const player = new Player(host, { ...show, path: from }, {
    at: PLAY.at, alone: PLAY.focus,
    intro: (title) => [
      `One part of a longer story, on its own: “${title}”. ${S.voice.previewIntro}`,
      "The story up to this point is set up first, out of sight, which takes a few seconds. Then she signs in and does this one thing.",
    ],
    recap: "It's one chapter of the full story, which plays every step of a project from the first sign-in to ongoing care.",
  });
  const layer = document.body.appendChild(document.createElement("div"));
  layer.className = "live-layer";
  createRoot(layer).render(<LiveBar player={player} words={words} />);
}
