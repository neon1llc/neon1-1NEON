# Design

1NEON inherits its design from neon1.tech. The one design source is `neon1-site/docs/DESIGN.md` and the pages beside it in `neon1-site/docs/design/`: tokens, looks, links, components, patterns, copy, the review checklist, and the test matrix. Read those first. This page lists only what the portal adds. `shared/neon1.css` is loaded before this app's styles.

`apps/web/src/styles/app.css` adds, built on the parent's steps:

- `--fs-title`: the page title, 22 to 30px.
- `--fs-input`: the size of a text field, one step, and 16px on a touch screen so iOS never zooms the page.
- On a desktop (1200px and wider, with a mouse) the root is 106.6667%, so `--fs-md` reads as 16px and every step and rem space grows with it. It is the only change to the root size.
- Shape and status: `--r` 14 for cards, `--r-sm` 10 for controls, and `--red`, `--amber`, `--ok` for status in both looks.
- Layer greens `--l1` to `--l4`, each at least 4.5:1 against its badge text, for Needs, Execute, Observe, Normalize.
- The shell: side rail, a 53px mini rail on a phone, sticky top bar, and a phone bottom tab bar. Rows shorten with the window's height so the open menu fits without scrolling. Neo docks beside the rail (`.n1chat-right`).
- Cards, the board, and forms.

Words for a screen (window, section, section area, card, card head, card group) are defined in the site's `docs/design/patterns.md`; use them in reviews and issues.

What the portal adds for them:

- Home's cards keep the size they're given and scroll inside it, head held at the top (`.tile-body`); a card not yet placed fits its content up to its tallest preset (`pages/Workspace.tsx`).
- Nothing in a Home card scrolls sideways. The calendar's lists (Past, Overdue, Upcoming, Repeated) keep the date in a fixed column and wrap the title and its meta inside their own, with one gap between them on every row. A card's counts sit in its header after the title (`HomeGrid.tsx` draws them into the card's `data-count-host`, else its heading), never on its top edge. The calendar names its month once: the picker carries it in full and the heading is for screen readers.
- `components/Act.tsx` is the action button for a record's controls, and `components/MemberActs.tsx` holds the people dialogs a major one opens. `Arr` in `ui.tsx` is the one arrow.
- Control padding tokens `--ctl-px`, `--ctl-px-sm`, `--ctl-inset`, and `--t-hover` for highlight fades.
- On a phone the board pans in any direction inside itself (`.board`, `.lens-board`).
- `lib/keys.ts`: focus rings only while moving by keyboard (html[data-keys]), F6 between regions, `[` for the menu.
- `--sel-in`: a select's text and arrow insets, equal. Where Neo's signed-in model is off, the public Neo window carries Trin and the chat as tabs (`PublicTalk.tsx`).
- Trin, the project assistant (`Trin.tsx`), follows Notion AI's Q&A and GitHub Copilot Chat: starter questions, numbered sources under each answer, one line on what it reads, and a link to its FAQ instead of a disclaimer. Its help lives where people meet it: the welcome tour names the chat button by what it holds (`chatStep` in `Help.tsx`), and ? on Home and projects adds one line.

The look is `data-style` (sentinel, or absent for Matrix), `data-theme` (`awake`, `matrix`, or `device`), and `data-look`, painted by `lib/themepaint.ts` from the saved choice.

A component here overrides a step only where it must, with a comment saying why. `layout-contract.test.ts` fails when this stylesheet defines a base step of its own, uses a step that does not exist, or writes a text size as a number.

The wordmark (`Wm`, neon1.tech's `.wm` rule) is for branding only: the public bar's logo, the menu's neon1.tech link, and letterheads. Everywhere else "neon1" is plain text at the text's size.

The proposal, its Word file, and the invoice are neon1 documents and follow the site's document system (neon1-site `docs/design/documents.md`): section heads are green words over a green hairline (`.pp-bar`, no solid bar), tables are open (a green rule under small green column names, hairlines between rows, numbers right-aligned in tabular figures), and points keep the green arrow.

Long documents (the legal pages, the service agreement, a proposal) take the site's section index through `components/PageIndex.tsx`, which loads `shared/page-index.js`. It shows only on three or more sections over a screen and a half. Working screens such as Home and Board don't take it.

The public screens end in the site's legal strip (`shared/neon1.css`, `.legal`): theme choice, copyright and policy lines with backslashes between links, and "report bug \ feedback" level with Neo's launcher (`components/PublicFooter.tsx`). The dev and admin sign-ins copy this screen. References: GitHub's and Linear's sign-in pages, one panel over a quiet foot.

Notifications (`components/Bell.tsx`) follow GitHub's inbox and Linear's Inbox: one list, newest first, grouped by day in the organization's time zone (Today and Yesterday carry the clock time), each row led by the person's face and ending in the unread dot, the foot held at the bottom of the box; unread is bold with a dot and a tint; opening one reads only that one; "Mark all read" sits in the header; opening the list changes nothing. Every one links to the exact spot, and `lib/land.ts` scrolls there and marks it, as GitHub does for a linked comment. Primer's ActionList gave the row shape.

New project (`pages/NewProject.tsx`) leads with the kind of project (Blank and the services as cards, after Notion's template picker), then a name, a sentence, and a target date, with the rest folded under More about it, after Linear's and Plane's create-project dialogs. It asks for no view: a project opens on Overview.

Pages (`components/Write.tsx`, `PageEditor.tsx`) follow Plane's Pages and Notion: a quiet page at a reading measure, Markdown shortcuts as typed, one row of format icons for touch, and who else is here at the end of that row (Google Docs). The pen in the top bar opens them from anywhere, in the item panel's sheet, wide once a page is open and full screen on a phone. A project's lenses (`pages/Lenses.tsx`) take Notion's and Asana's view switch over one set of items: Overview first (Asana's and Linear's project overview: summary, status, people, measures), Page, Updates (Basecamp's message board; status updates with health are posted here, as in Linear), Work (below), and NEON (the four layers, opening on the layer of the project's stage). Next step shows above every lens. Overview says how it is going before it says what it is (Linear's project overview): Next step, then Plan and Due dates with a bar and the days left or late under each name, then Summary, the approved option, and Kickoff as ticks and dashes (the whole line is the link). A view that is still loading shows its shape, still and pale, and the other views load once the first settles. On NEON each list puts open items first and folds the finished ones under "4 done" (GitHub's task lists), with a short `.progress` bar beside the count; a ticked row settles for a moment, then moves. Delete shows on a row's hover or focus where there is a mouse, and lives in the item's panel on touch; deliverables, parts, and updates keep one `...` menu. The organization's stage board is the Board view of Projects (Linear's Projects page: list, board, timeline), not a separate menu entry.

Work (`work/WorkView.tsx`) follows Linear's issue list and GitHub Projects' saved views, with one line under the views for layout, search, Add filter, Display, and a client's Request something. On phones the views scroll sideways, search replaces the controls while open, the filter shows a count, and the request button takes the width below.

The address keeps the working view for links and Back, the layout is personal, and a saved view keeps filters, grouping, and order. Plane's Display options control grouping, order, row properties, and sub-items.

List and Spreadsheet fold finished and cancelled items under Done for the visit unless a grouping, state filter, or explicit order takes precedence. A finished child stays with its open parent.

On a touch screen every control the Work and Plan screens draw has a hit area of at least 44px: a short control keeps its look and is pressed through an invisible layer of that size (shell links, timeline bars and diamonds, small buttons), checked by `elementsFromPoint` at the corners and edges of the 44px box.

The five Work layouts (`work/layouts.tsx`) follow Plane's work items. While loading, each shows its own still rows, columns, or calendar, then the others load when the browser is idle.

- List aligns properties in columns like Linear's issue list. On a phone the title sits beside the state mark, with properties below and the owner at the right.
- Board follows Linear's groups, with a plus beside each heading to add a card and drag, Move to, or Alt with the left or right arrow to move one. A phone starts at the first active column and Back restores the scroll position.
- Spreadsheet follows GitHub Projects' table, with a fixed title column and headers that sort the rows. Editable cells show arrows on row hover or cell focus, and on touch only when pressed or focused.
- Calendar follows Google Calendar's month, with three lanes per week (two on a short screen), open work first, and a count of hidden open items that opens the day's list. Drag or Alt with the arrows changes dates, and phones list the days with work.
- Timeline follows GitHub Projects' roadmap, with the scale opening around today and separate labels for today and the target date. Bars, diamonds, and the key show an outline for To do, a partial fill for In progress, a check for Done, and the blocked mark.

Planning controls (`work/Labels.tsx`, `Relations.tsx`, `SubItems.tsx`, `Triage.tsx`, `LabelsManager.tsx`, `planning.css`) sit in the item panel, popovers, and the Work view, with no new menu entries. They follow Plane's labels (a project's own, with a parent and a color), work item relations (blocks, blocked by, relates to, duplicate of, and the reverse read on the other item), intake and archive (a request is accepted, snoozed, declined, or marked a duplicate; finished work is put away and restored), Linear's triage inbox (a tab of what is waiting, with a count, and four decisions on each) and relation menu (pick the kind, then search by title), and GitHub's label picker (type to narrow, check to add, make one from what was typed). A label's color is one of the existing status or layer tokens, never a free color. Anyone who can change work edits labels and relations; deliverables, parts, triage, and archive are neon1's. A failed write is a toast in the API's own words, and a stale one says what changed in one line.

The NEON path (`components/NeonPath.tsx`) is the portal's own name put to work: four phases across the top of every project, the current one lit, each a link into its work. It follows Salesforce's Path and HubSpot's deal stage bar (one row of chevrons, done checked, current filled, the rest quiet) and Linear's project milestones for the thin per-stage progress under each phase. It replaces the stage pill and the NEON lens. The full path, with stage, days, and progress, shows in the NEON view; above every other view it is one slim line of phase names with the current stage. Elsewhere the phase is plain metadata: a stage name in a list, one Phase filter on Projects, no letter badges or counts in the menu. The profile row sits at the menu's foot above the line, where GitHub, Linear, and Slack keep the account.

Plan (`plan/PlanLens.tsx`) sits between Work and NEON in the view switch and answers "what are we delivering, and when". Deliverables follow Plane's Modules page and Linear's project list: a card each with a due date, a bar and "3 of 8 done", and its items behind a fold (the arrow Coming up uses). Parts follow Plane's Cycles page, Linear's cycle progress, and GitHub Projects' iterations: the part running now heads the page with its dates ("Dec 8 to Dec 19"), "5 days left", and progress, then Upcoming and Past are compact rows, Past folded. The bar is the portal's own `.progress`; late is red and said in words ("3 days late"). One quiet line above both gives the roll-up, and the Overview carries one card for the current part and the deliverable due next. There is no burndown: an item doesn't record when it joined a part, so a chart would guess. A client reads the same plan with no controls and no empty scaffold; neon1 edits in the portal's dialogs, and deleting says how many items are affected.

Workflows and blueprints (`pages/SettingsWorkflows.tsx`, `packages/domain/src/workflows.ts`, `pairings.ts`) follow Jira's workflow schemes (one default workflow, then one per project type, then a project's own) and Linear's and Plane's statuses (your own names inside fixed groups; here the groups are the four phases). The three workflows and 24 blueprints that come with 1NEON are read-only and duplicated to change, as Jira's default workflow is. Automation follows a lane's step (Decide, Build, Hand over), never its name. Boards switch between Phases and Lanes (`components/BoardBy.tsx`), as Linear groups one list by status or by project. Linked and unlinked always pair the link icon with the word. The section is one fold in Settings, closed until asked for, as GitHub keeps advanced settings behind a summary line. A workflow that comes with 1NEON reads as a table (lane, what it stands for, done when, limit) with one line on when to pick it, not as disabled fields. Blueprints are one row per project type in the workflow shown, and a row opens its blueprint under itself (Primer's and Linear's settings lists). While changes wait, Save and Undo hold to the window's foot, as GitHub's and Linear's settings do.

Lists of projects answer "what needs me" first (Linear's project health, Asana's portfolio status): Projects sorts worst first on request, All clients always does under each client, and an open project past its target shows the date in red with the days late in words (`Target` in `ui.tsx`). A board card keeps its key on one line, chips wrap and shorten inside the card, and it says only how long it has been in its lane, since the column names the lane. A lane's limit is written out ("8 · limit 3"). Each row also says whose move it is (Asana's and Teamwork's "waiting on", Linear's project lead): Waiting on reads the records, never a guess (`waitingOn` in `lifecycle.ts`: paused, the client while its lane stands for a decision or neon1 has recorded a wait, else neon1), and Owner is one person (`ownerOf`: sponsor, else decision maker, else engineer). A client's list names people and says "You" for the reader; All clients says only neon1 or Client. A phone hides column names, so that cell reads "Waiting on neon1" there (`.on-phone`, `.off-phone`), and the owner stays on the project's Overview.

Search (`components/Palette.tsx`) follows Linear's and Raycast's palettes: every row starts with its place's icon, the letters typed are bold in the title, and with nothing typed the last five projects, items, and files opened here lead as Recent (`lib/recent.ts`, kept on the device per person and organization); it also follows GitHub's: once two letters are typed it lists projects, work items, people, and files in groups, read through the same organization reads their pages use, so nobody finds what their organization doesn't show them. Health filters Projects and All clients beside Phase, and both filters live in the address (`?layer=`, `?health=`), so a shared link, Back, and Forward keep them. Search also matches an item's details, and it closes when the page changes under it. The Timeline fits the open work and looks back a quarter at most, as a roadmap's quarter view does (GitHub Projects, Linear); an older start is cut square at the left edge and keeps its date, and a row with no target names only its lane.

Home, People, Files, Contact, Settings, and Potentials (`pages/Workspace.tsx`, `People.tsx`, `Documents.tsx`, `Contact.tsx`) answer "what needs me, and when". Needs you groups its rows under Late, Today, This week, Later, and No date, as Linear's My issues and GitHub's inbox do (`lib/needs.ts`); a row is one link whose layer covers it, with the verb only when it says more than Open and a quiet arrow otherwise, as Things' Today and Primer's ActionList have it. A count pill reads its word (`1 late`, `7 waiting`) where its card's head has room, by a container query on the tile, and the greeting adds the day and what is due. People is the Projects table with its own columns and one "..." menu; Files is one drop strip with a kind tag on each file; Contact lists each way in as a whole-row link (Primer's ActionList) over a week of answering hours worked out in Eastern time from one table (`lib/hours.ts`).

Depth comes from two tokens, `--lift-1` for a resting card and `--lift-2` for the one thing to act on (Next step), over a panel a clear step lighter than the page. `--shadow` equals `--lift-1`. Don't add a third level or a one-off shadow. These belong in `shared/neon1.css` once the site adopts them.


## One pattern per job

- **Two control heights:** `--ctl-h` (36px) for a button, field, or select, `--ctl-h-sm` (32px) for one in a row or a card head. Both become `--hit` (44px) on a touch screen. A control takes one of the three, never a number.
- **Choosing a view** is one segmented switch (`.switch`, `.lens-bar`, `.wk-layouts`), after Primer's SegmentedControl and Linear's view tabs: one track, a tinted pick, every part the same height. A narrow switch names only the pick and keeps its icons.
- **Buttons act and chips choose.** `.btn` is quiet, `.btn-ghost` is the usual action, `.btn-primary` is the one thing to do next, and `.btn-danger` is what can't be undone. A filter or an answer is a `.chip`.
- **A record's own actions** are round buttons (`Act.tsx`). Pressed, the name grows over its neighbors and nothing moves.
- **Adding** to a section is a round `+` beside the section's name, as in Linear's groups. The form opens under the name, except in Work's List where QuickAdd stays open above the rows.
- **A due date** is `Due` (`ui.tsx`): the date, and in red how far past it open work is. A late date never shows by color alone.
- **The same fact shows in every layout.** What the list says about a task (late, waiting, snoozed, a duplicate), the board and the spreadsheet say too.
- **What is compared lines up.** Cards side by side share rows (subgrid), so each part starts level.
- **A tag** in Work is one line of `--fs-xs` in `--sp-4`, with or without a color, and a long one ends in an ellipsis. An ellipsis needs a block, so a one-line name never sits in a flex box.
- **Closing** a window, panel, or day is one borderless cross (`.icon-act`, 18px).
- **A card's head** holds its title, count, and one action, centered on one line, over a rule that runs to the card's sides. Its words start on the card's edge. Words under it start one card padding down, and rows start on the rule (`--card-gap`).
- **An icon before words** sits `--sp-0` closer to its side, so both sides look equal.
- **A mark that opens a row** (a tick, a dot, a face) sits on the middle of the first line beside it, however many lines follow.
- **Two columns** of cards are two real columns, never CSS multi-column, so nothing jumps between them.
- **A number shows once.** A head's count is not repeated under it.
- **On a narrow phone** a control drops its words before it wraps, and its name stays for screen readers.


## Checks

`layout/` measures every screen at zero tolerance, presses every control, and compares pictures on every push; `layout/README.md` says how. What it lets pass is in `layout/exceptions.mjs`, each with its reason.

The item panel (`components/ItemPanel.tsx`) reads as facts, after Linear's issue page: status, owner, due, priority, start, part, and deliverable are one list of names and values with no box at rest (an empty date says "No date"), Save and Discard hold to the foot only while something typed is unsaved, and Delete sits in the "..." menu. The top bar's trail (`Trail` in `Shell.tsx`) shows only the way back on a phone. Every document (proposal, quote, invoice, status report, closeout) shares one toolbar (`DocTools` in `ReportFrame.tsx`): back on the left, Word and Print or PDF on the right.
