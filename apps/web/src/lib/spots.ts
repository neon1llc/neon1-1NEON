// apps/web/src/lib/spots.ts - The cards and sections that have an address of their own, so search can open one
// directly and a link to it can be kept. A card that only shows while something is pending is left out: search
// must never offer a place that isn't there.

/** Who is looking: what decides whether a place exists for them. `admin` is an admin of the client organization */
export type Looking = { operator: boolean; admin: boolean; canWrite: boolean; prospect: boolean; own: boolean };
export type Spot = { to: string; title: string; page: "Home" | "Settings" | "Profile"; words?: string; for?: (who: Looking) => boolean };

// A Home card's address is its own id on the grid; one that is switched off is switched on by opening it
const home = (id: string, title: string, words?: string, show?: Spot["for"]): Spot => ({ to: `workspace#card-${id}`, title, page: "Home", words, for: show });

export const SPOTS: Spot[] = [
  home("needs", "Needs you", "waiting decisions approvals late", (w) => !w.prospect),
  home("next", "Next step", "assessment outline", (w) => w.canWrite && !w.operator && w.prospect),
  home("late", "Overdue and blocked", "late stuck"),
  home("coming", "Coming up", "calendar dates due events"),
  home("updates", "Project updates", "status news"),
  home("glance", "Projects at a glance", "health status"),
  home("layers", "Projects by phase", "needs execute observe normalize"),
  home("stats", "Numbers", "counts totals"),
  home("quick", "Quick links", "shortcuts"),
  home("away", "Away this week", "vacation out of office"),
  home("activity", "Activity log", "history audit changes"),
  home("pace", "Finished per week", "chart pace throughput"),
  home("health", "Project health", "chart on track at risk"),
  home("delivery", "Delivery", "chart overdue"),
  home("guide", "Get to know 1NEON", "guide tour help", (w) => !w.operator),
  { to: "settings#organization", title: "Organization", page: "Settings", words: "name client id address service agreement access" },
  { to: "settings#pay-method", title: "Card or bank account", page: "Settings", words: "payment billing autopay", for: (w) => !w.prospect },
  { to: "settings#billing-details", title: "Billing details", page: "Settings", words: "invoice address purchase order", for: (w) => !w.prospect && !w.own && (w.admin || w.operator) },
  { to: "settings#your-data", title: "Your data", page: "Settings", words: "export download zip" },
  { to: "settings#report-problem", title: "Something not working?", page: "Settings", words: "bug feedback report" },
  { to: "settings#stages", title: "Workflows and blueprints", page: "Settings", words: "lanes stages templates" },
  { to: "/me#preferences", title: "Preferences", page: "Profile", words: "motion theme" },
  { to: "/me#security", title: "Two-step verification", page: "Profile", words: "passkey authenticator security 2fa" },
  { to: "/me#devices", title: "Your devices", page: "Profile", words: "signed in browsers sessions sign out everywhere" },
  { to: "/me#notifications", title: "Notifications", page: "Profile", words: "email text alerts" },
];

/** The places this person has, each with its full address (`base` is the organization's, /o/slug) */
export const spotsFor = (who: Looking | undefined, base: string) =>
  SPOTS.filter((s) => (s.to.startsWith("/") ? true : Boolean(who) && (s.for?.(who!) ?? true))).map((s) => ({ ...s, to: s.to.startsWith("/") ? s.to : `${base}/${s.to}` }));

// The pages a short link can name, by what the menu calls them
const PAGES: Record<string, string> = { home: "workspace", projects: "projects", board: "projects?view=board", files: "documents", people: "people", settings: "settings", profile: "/me" };

/** A short link (/1NEON/#billing-details) names a page or a card with no organization in it, so it can be sent to
 * anyone and carries no client's name. It opens in the reader's own organization, whose slug is `slug` */
export function shortLink(hash: string, slug?: string): string | undefined {
  const name = hash.replace(/^#/, "");
  if (!name) return undefined;
  const to = PAGES[name] ?? SPOTS.find((s) => [`#${name}`, `#card-${name}`].some((end) => s.to.endsWith(end)))?.to;
  if (!to) return undefined;
  return to.startsWith("/") ? to : slug ? `/o/${slug}/${to}` : undefined;
}
