// apps/web/src/lib/tour.ts - The short spotlight tours that help.tsx starts: their steps, driver.js (MIT), its styles, and the
// portal's look over them. All of it loads with the first tour, so none of it is in the first download.


import { driver, type Driver, type DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import "../styles/split/tour.css";
import { lessMotion } from "./motion.ts";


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

/** End a tour that's showing without marking it done */
export function end() {
  if (!current) return;
  current.quiet = true;
  current.d.destroy();
}

/** Run a tour over the given steps, one short popover at a time with everything else shaded, then call onDone */
export function run(steps: Step[], onDone?: () => void) {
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

/** The whole welcome tour, around the steps of the page it starts on */
export const welcomeSteps = (page: Step[], trin: boolean, operator: boolean): Step[] => [...FRAME, chatStep(trin, operator), ...page, LAST];
