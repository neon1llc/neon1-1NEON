// apps/web/src/live/where.ts - Which show /1NEON/live plays, and where in it. ?play= names a short
// demo or one chapter of the whole project, played on its own; a refresh partway through picks up
// where it was. Read
// once at load, before the in-browser API seeds, so the seed and the player agree.


import { tab } from "@neon1llc/ui/browser-store";
import { DEFAULT_SCENARIO, SCENARIO_IDS, type ScenarioId } from "../lib/scenarios.ts";


// The short demos, by the id their ?play= link uses (their sections live in shorts.ts)
// "preview" is the short outcome-first tour the bare /1NEON/live opens with
// "free" starts a free account from the sign-in screen, before any call
export const SHORT_IDS = ["preview", "free", "invite", "passkey", "authenticator", "texts", "calendar", "page", "playback", "trin"] as const;
export type ShortId = (typeof SHORT_IDS)[number];

// The whole project's id, for the saved place; ?play=full asks for it from the start
export const PROJECT = "project";
const FULL = "full";
// How long the whole project takes at the default speed, said on its intro card and wherever another
// walkthrough offers it. The browser check times it and fails when this stops being true
export const FULL_LENGTH = "about 20 minutes";

/** What to play: a show, and optionally the section of it to start at */
export interface Play {
  show: ShortId | typeof PROJECT;
  at?: string;
  /** A link to one chapter (from the FAQs): that chapter plays on its own, not the rest of the story */
  focus?: boolean;
  /** Which made-up engagement the walkthrough follows (?scenario=); the first when none is named */
  scenario: ScenarioId;
}


// The saved place, per tab, so a refresh resumes rather than replaying from the top
const KEY = "1neon.live";

/** Remember the section now playing; a refresh of a page deep in the playback comes back to it */
export function remember(p: Play) {
  tab.setJson(KEY, p);
}

// Is this one of the short demos?
const isShort = (id: string | null | undefined): id is ShortId => SHORT_IDS.includes(id as ShortId);


/**
 * Decide once per page load. A ?play= link wins: a short demo, "full" for the whole project, or a
 * section of it. Otherwise a page deep inside the playback (the address moves as the story
 * navigates) or a reload is a refresh, so it resumes at the saved section; a visit to the bare
 * /1NEON/live starts the short preview.
 */
export const PLAY: Play = (() => {
  const q = new URLSearchParams(location.search);
  const param = q.get("play");
  // A scenario named in the link wins, then the one a refresh saved, then the first
  const named = q.get("scenario");
  const pickScenario = (saved?: string): ScenarioId => (SCENARIO_IDS.find((id) => id === named) ?? SCENARIO_IDS.find((id) => id === saved) ?? DEFAULT_SCENARIO);
  if (isShort(param)) return { show: param, scenario: pickScenario() };
  if (param === FULL) return { show: PROJECT, scenario: pickScenario() };
  if (param) return { show: PROJECT, at: param, focus: true, scenario: pickScenario() };
  // The story's sign-in is at the bare address too, so a reload there is told apart from a first visit
  const deep = !/^\/1NEON\/live\/?$/.test(location.pathname) || (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "reload";
  if (deep) {
    const saved = tab.json<Play>(KEY);
    if (saved && (saved.show === PROJECT || isShort(saved.show))) return { ...saved, scenario: pickScenario(saved.scenario) };
  }
  return { show: "preview", scenario: pickScenario() };
})();
