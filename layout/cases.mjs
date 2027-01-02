// layout/cases.mjs - The screens the layout and visual checks open: each route, as the people who see it, on the MATRIS fixture.
// Add a case here with every new screen or state; docs/matris.md says what each record shows.


// People in apps/api/src/fixtures/matris.ts and seed.ts, by what they may do; MATRIS people are aliases of the preview's operator
export const PEOPLE = {
  operator: "hello@neon1.tech",
  admin: "hello+matris.ndojj@neon1.tech",
  arranged: "hello+matris.jhittemi@neon1.tech",
  editor: "hello+matris.fthise-dojj@neon1.tech",
  // The editor again, by what the project gives them: they approve its options
  decider: "hello+matris.fthise-dojj@neon1.tech",
  viewer: "hello+matris.icalderon@neon1.tech",
  suspended: "hello+matris.shill@neon1.tech",
  prospect: "noor@calderbuildingsupply.example",
  // Invited, and hasn't pressed Accept
  invited: "hello+matris.tortiz@neon1.tech",
  nobody: "",
};

// Addresses inside the MATRIS sample organization
const O = "/o/matris";
const P = (key, rest = "") => `${O}/projects/${key}${rest}`;
// One address opened as several people gives one case per person
const each = (as, list) => as.flatMap((who) => list.map(([name, path, more]) => ({ name: `${who}-${name}`, as: who, path, ...more })));


/** Screens that show someone something different by who they are */
const SHARED = [
  ["home", `${O}/workspace`],
  ["projects", `${O}/projects`],
  ["projects-board", `${O}/projects?view=board`],
  ["projects-timeline", `${O}/projects?view=timeline`],
  ["overview", P("TANK-1", "/overview")],
  ["overview-dates", P("MORPH-1", "/overview")],
  ["overview-overdue", P("SRC-1", "/overview")],
  ["work-list", P("TANK-1", "/work?layout=list")],
  ["work-board", P("TANK-1", "/work?layout=board")],
  // The board on its first recorded day, with the date line docked under it
  ["work-past", P("TANK-1", "/work?layout=board&past=first")],
  ["plan", P("TANK-1", "/plan")],
  ["updates", P("MORPH-1", "/updates")],
  ["neon", P("MORPH-1", "/execute")],
  ["files", `${O}/documents`],
  ["people", `${O}/people`],
  ["settings", `${O}/settings`],
  ["me", "/me"],
];

/** Screens where one reader is enough: the layout is the same for everyone who reaches it */
const ONCE = [
  ["work-search", P("TANK-1", "/work?layout=list&q=cabinet")],
  ["work-done", P("TANK-1", "/work?layout=list&status=done")],
  ["work-ordered", P("TANK-1", "/work?layout=sheet&order=title")],
  ["work-sheet", P("TANK-1", "/work?layout=sheet")],
  ["work-calendar", P("TANK-1", "/work?layout=calendar")],
  ["work-timeline", P("TANK-1", "/work?layout=timeline")],
  ["work-filtered", P("TANK-1", "/work?layout=list&priority=high,urgent")],
  ["work-archived", P("TANK-1", "/work?layout=list&archived=include")],
  ["work-inbox", P("TANK-1", "/work?inbox=1")],
  ["work-list-long", P("PWR-1", "/work?layout=list")],
  ["work-board-long", P("PWR-1", "/work?layout=board")],
  ["work-calendar-long", P("PWR-1", "/work?layout=calendar")],
  ["work-target-timeline", P("APOC-1", "/work?layout=timeline")],
  ["work-timeline-long", P("PWR-1", "/work?layout=timeline")],
  ["work-empty", P("ROOF-1", "/work?layout=list")],
  ["plan-long", P("PWR-1", "/plan")],
  ["plan-empty", P("ROOF-1", "/plan")],
  ["page", P("NOTE-1", "/page")],
  ["page-done", P("MOUSE-1", "/page")],
  ["needs", P("SRC-1", "/needs")],
  ["needs-outline", P("KEY-1", "/needs")],
  ["observe", P("SENT-1", "/observe")],
  ["normalize", P("LINK-1", "/normalize")],
  ["normalize-care", P("ORA-1", "/normalize")],
  ["overview-request", P("NEB-1", "/overview")],
  ["overview-paused", P("CYPH-1", "/overview")],
  ["overview-closed", P("ZION-1", "/overview")],
  ["overview-quote", P("DOZER-1", "/overview")],
  ["proposal", P("SRC-1", "/proposal")],
  ["proposal-approved", P("MORPH-1", "/proposal")],
  ["closeout", P("ZION-1", "/closeout")],
  ["status-report", P("MORPH-1", "/status-report")],
  ["welcome", `${O}/workspace`, { welcome: true }],
  ["invoice", P("MORPH-1", "/execute"), { follow: 'a[href*="/invoices/"]' }],
  // Answering a dispute with more than it is about, and the line that says so
  ["invoice-answer", P("MORPH-1", "/execute"), { follow: 'a[href*="/invoices/"]', click: 'button:text-is("Answer the dispute")', type: "999999" }],
  ["agreement", `${O}/agreement`],
  ["new-project", `${O}/projects/new`, { focus: ".cp-name" }],
];

// Every screen checked, for each role that sees it
export const CASES = [
  ...each(["operator", "admin", "editor", "viewer"], SHARED),
  ...each(["operator"], ONCE),
  ...each(["operator"], [
    ["all-projects", "/all/workflow"],
    ["all-projects-board", "/all/workflow?view=board"],
    ["clients", "/all/clients"],
    ["clients-free", "/all/clients?kind=free"],
    ["clients-search", "/all/clients?q=supply"],
    ["all-settings", "/all/settings"],
    ["all-me", "/all/me"],
    ["me-new-device", "/me", { fresh: true }],
  ]),
  // The shell's overlays, opened by pressing what opens them
  ...each(["operator", "admin"], [
    // Play it back, open on today
    ["playback", P("TANK-1", "/work?layout=board"), { click: ".wk-add[aria-pressed]" }],
    ["item-panel", P("TANK-1", "/work?layout=list"), { click: ".wk-title >> nth=2" }],
    ["bell", `${O}/workspace`, { click: ".bell-btn" }],
    ["palette", `${O}/workspace`, { click: ".search-btn", type: "lock" }],
    ["palette-empty", `${O}/workspace`, { click: ".search-btn" }],
    ["chat", `${O}/workspace`, { click: ".n1chat-launch" }],
    ["chat-typing", `${O}/workspace`, { click: ".n1chat-launch", keyboard: ".n1chat-input:visible" }],
  ]),
  ...each(["admin"], [
    ["proposal", P("SRC-1", "/proposal")],
    ["agreement", `${O}/agreement`],
    ["new-project", `${O}/projects/new`, { focus: ".cp-name" }],
    ["contact", "/contact"],
    ["quote", P("DOZER-1", "/overview")],
    // Before a card is saved, the quote's step for it stands above the options
    ["quote-unsaved", P("DOZER-1", "/needs"), { unsaved: true }],
    // "Confirm it's you" before an approval, with an authenticator app and an emailed code
    ["confirm", P("DOZER-1", "/overview"), { confirm: true }],
    ["not-found", "/nowhere"],
  ]),
  // Whoever can approve gets the button above a proposal and at its end
  ...each(["decider"], [["proposal", P("SRC-1", "/proposal")]]),
  // Signed in with a passkey 1NEON didn't add
  ...each(["viewer"], [
    ["passkey-note", `${O}/workspace`, { passkey: true }],
    ["passkey-note-me", "/me", { passkey: true }],
  ]),
  ...each(["arranged"], [["home", `${O}/workspace`]]),
  // Subscribe: an address that is on (Jorgeus has one), and one just made, shown this once
  ...each(["arranged"], [["home-subscribed", `${O}/workspace`, { click: '#coming-up .cal-nav button:text-is("Subscribe")' }]]),
  ...each(["admin"], [["home-address", `${O}/workspace`, { strong: PEOPLE.admin, click: '#coming-up .cal-nav button:text-is("Subscribe")', then: '#coming-up .cal-sub button:text-is("Get the address")' }]]),
  ...each(["suspended"], [["home", `${O}/workspace`]]),
  ...each(["prospect"], [
    ["home", "/o/calder-building-supply-3f9a1c/workspace"],
    ["overview", "/o/calder-building-supply-3f9a1c/projects/NEED-1/overview"],
    ["settings", "/o/calder-building-supply-3f9a1c/settings"],
    ["people", "/o/calder-building-supply-3f9a1c/people"],
  ]),
  ...each(["invited"], [["first-sign-in", "/"]]),
  ...each(["nobody"], [
    ["sign-in", "/"],
    ["sign-up", "/?signup=1"],
    ["example", "/example"],
    ["faqs", "/faqs"],
    ["privacy", "/privacy"],
    ["terms", "/terms"],
    ["agreement", "/agreement"],
  ]),
];


/** The screens pictures.mjs compares: every operator screen, and what another person sees that an operator does not */
export const PICTURED = CASES.map((c) => c.name).filter((n) => /^(operator-|prospect-|suspended-|arranged-|invited-|nobody-sign)/.test(n) || ["editor-home", "editor-overview", "editor-neon", "viewer-home", "admin-quote"].includes(n));
