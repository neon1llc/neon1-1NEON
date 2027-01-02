// layout/exceptions.mjs - What the layout check lets pass, each with the reason it is right as it is.


/** Computed values that come from something other than a spacing step on purpose */
export const OFF_TOKEN = [
  // The page's side margins on a wide window: the shared column's (--col-in), as wide as the window leaves it
  { selector: ".content, .top, .readonly-bar, .toc-in", props: ["padding-left", "padding-right"] },
  // neon1.tech's shared stylesheet (shared/neon1.css) owns these and the site draws them the same way
  { selector: ".n1-logo, .n1-logo *", props: ["border-radius", "font-size"] },
  // The room around the shared login and its row of links comes from the site's frame: it centers the group in the window, and the row ends at its words
  { selector: "main.signin:has(> .n1-login), .n1-links", props: ["padding-top", "padding-bottom", "margin-bottom", "column-gap"] },
  { selector: ".n1-login, .n1-login *", props: ["border-radius", "font-size", "padding-top", "padding-bottom", "padding-left", "padding-right", "margin-top", "row-gap", "column-gap"] },
  { selector: ".legal, .legal *", props: ["padding-top", "padding-bottom", "margin-top", "margin-bottom", "row-gap", "column-gap"] },
  { selector: ".pi-name", props: ["border-radius"] },
  // The page starts beside the mini rail, at the rail's own width
  { selector: ".shell.mini > .main", props: ["padding-left"] },
  // Play it back's date line stands at the bottom of the window, so a short board leaves whatever is left above it
  { selector: ".wk > :has(+ .pb)", props: ["margin-bottom"] },
  // Its first and last days stand under the ends of its slider, past the buttons on each side
  { selector: ".pb-ends", props: ["padding-left", "padding-right"] },
  // An event starts where the words of the updates around it start: their avatar, then a gap
  { selector: ".stream .s-event", props: ["padding-left"] },
  // Tucks the last row's hairline under the card's clipped edge, whichever column the row lands in
  { selector: ".tile :is(.updates, .feed, .glance ul, .todo)", props: ["margin-bottom"] },
  // Runs past the screen's bottom edge on an iPhone, whose browsers draw the page under their toolbar
  { selector: ".side, .tabbar", props: ["padding-bottom"] },
  // A timeline's pinned name draws its own line over its row's, so the marks passing under the name pass under the line too
  { selector: ".wk-tl-row > .wk-tl-title, .wk-tl-gh > span", props: ["margin-top"] },
  // Brings a one-line title to the height of a fingertip
  { selector: ".wk-title", props: ["padding-top", "padding-bottom"] },
  // A shut fold's line under its heading has no ink and takes no room, so it eases in (styles/entry/public.css)
  { selector: ".ag-group.fold > summary", props: ["margin-bottom"] },
  // A date that wraps adds no height to its row: one line, taken back
  { selector: ".ag-group time", props: ["margin-bottom"] },
  // Half of what its first line leaves around it, so a tick or a face sits on that line's middle
  { selector: ".ready-steps .tick, .ready-path .tick, .stream .av, .bell-list .dot, .item-check > input", props: ["margin-top"] },
  // The first line stands level with the fingertip-tall button at its end, however many lines follow
  { selector: ".s-words", props: ["padding-top", "padding-bottom"] },
  { selector: ".item .title.item-open, .ct-rest > a", props: ["padding-top"] },
  // Takes its line's height, whatever the height of the button in it
  { selector: ".act-slot, .page-text ul[data-type=taskList] li > label", props: ["margin-top", "margin-bottom"] },
  // The open menu keeps every icon and name where the rail had it, measured from the rail's own width
  { selector: ".side :is(.head-acts, .foot-acts)", props: ["row-gap", "column-gap"] },
  { selector: ".side .org", props: ["padding-left", "padding-right"] },
  // A closed dropdown keeps its arrow's place: the inset twice, and the arrow's own width between
  { selector: "select", props: ["padding-right"] },
  { selector: ".side :is(.brand, .nav a, .nav button, .site-link)", props: ["padding-right"] },
  { selector: ".top-brand", props: ["row-gap", "column-gap"] },
  // The walkthrough bar's own height, measured, keeps the page and its cards clear of it
  { selector: "#root, .live-card-back", props: ["padding-top", "padding-bottom"] },
  // Pushed to the foot of a card that is as tall as its neighbour, and of a menu that is as tall as the screen
  { selector: ".option-acts, .side .out-group", props: ["margin-top"] },
];

/** Findings that are the design: the rule, part of the address, and why */
export const EXCEPTIONS = [
  { rule: "grid-hole", at: "div#session", why: "Account is the last card, so it keeps its own height beside Help" },
  { rule: "center-vertical", at: "button.day", why: "A calendar day keeps its number at the top, with marks under it" },
  { rule: "center-horizontal", at: "button.cp-prop", why: "The icon's drawing starts 2px inside its box; a value ending in a wide letter like w reaches its own edge" },
  { rule: "center-horizontal", at: "button.day", why: "The number is centered; a lone 1 or 4 has more room on one side of its own drawing" },
  { rule: "center-horizontal", at: "span.tag.pl-decision", why: "A decision's words start at the padding and wrap on a phone, so the right margin is where the longest line happens to end" },
  { rule: "center-horizontal", at: "li.wk-cal-chip", why: "A chip is its dot and a title that is cut with an ellipsis at the chip edge, so the two margins differ by where the last letter ends; the dot and title both start at the padding" },
  { rule: "button-on-words", at: "button.act", detail: /covers "MATRIS tower inspection/, why: "The long file name is cut off with an ellipsis before the buttons; the check measures the hidden letters" },
  { rule: "stack-gap", at: "div.col.empty > header > h3 > span.nm", detail: /^12\.\d+px/, why: "Safari rounds a name turned on its side by a quarter pixel" },
  { rule: "touch-target", at: "button.day", detail: /^(2[89]|3\d|4[0-3])(\.\d+)?x(4[4-9]|[5-9]\d)/, why: "Seven days share a phone's width, so each is as wide as that leaves and 44px tall" },
  { rule: "touch-target", at: "button.page-item-open", why: "It is a link inside a sentence and keeps the line's height (WCAG 2.5.8)" },
  { rule: "touch-target", at: "div.legal", why: "neon1.tech's footer small print, spaced so no two targets meet (WCAG 2.5.8)" },
  { rule: "touch-target", at: "a.n1-logo", why: "neon1.tech's own site bar" },
  { rule: "gap-touching", at: "span.pal-t > mark", why: "Search bolds the letters typed, which can start or end inside a word" },
  { rule: "center-vertical", at: "button.page-item-open", why: "A page's item link sits on its sentence's baseline" },
  { rule: "stack-gap", at: "div.option-acts", why: "Options side by side keep their assessments and buttons on shared lines, so a shorter card has room above its own" },
  { rule: "stack-gap", at: "article.card.plan-card > p.plan-meta", why: "Deliverables side by side keep their dates and bars on shared lines, so a shorter summary has room under it" },
  { rule: "past-its-row", at: "div.fact-line > select.fact-control", why: "A borderless box at rest: it reaches past the line so its words and arrow end where the other facts end (--fact-out)" },
  { rule: "stack-gap", at: "div.main > header.top", detail: /^\d/, why: "A short window scrolls to what was opened, so the bar sticks while the notice above it scrolls away" },
  { rule: "stack-gap", at: "main#main.content", detail: /^6[04]px under .*where the gap is 0px/, why: "The same scroll seen from the page: the stuck bar lies over it, so its own height shows between the page and the notice" },
  { rule: "stack-gap", at: "section.wk > section.pb", detail: /^12\.(?:[0-3]\d?|4[0-2]?)px under .*where the gap is 12px/, why: "The room over Play it back is worked out to keep it at the foot of the window, so it can end a part of a pixel over" },
  { rule: "stack-gap", at: "section.wk > p.helper.wk-empty", detail: /^-/, why: "Play it back's line stays at the foot of the window, over what scrolls under it" },
  { rule: "stack-gap", at: "section.wk > section.wk-bd", detail: /^(?:-|\d{3,})/, why: "The same line stays at the foot of the window over a form opened above the board, so the board is measured from the line and not from the form" },
  { rule: "stack-gap", at: "main.signin", why: "The panel centers in the room above the footer, so what is left over is not a gap" },
];


/** Controls that rightly change nothing seen: parts of an address, named with the reason */
export const QUIET = [
  ".wk-cal-today", // the calendar is already on this month
];
