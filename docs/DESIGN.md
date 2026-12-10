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
- `components/Act.tsx` is the action button for a record's controls, and `components/MemberActs.tsx` holds the people dialogs a major one opens. `Arr` in `ui.tsx` is the one arrow.
- Control padding tokens `--ctl-px`, `--ctl-px-sm`, `--ctl-inset`, and `--t-hover` for highlight fades.
- On a phone the board pans in any direction inside itself (`.board`, `.lens-board`).
- `lib/keys.ts`: focus rings only while moving by keyboard (html[data-keys]), F6 between regions, `[` for the menu.
- `--sel-in`: a select's text and arrow insets, equal. Where Neo's signed-in model is off, the public Neo window carries Trin and the chat as tabs (`PublicTalk.tsx`).
- Trin, the project assistant (`Trin.tsx`), follows Notion AI's Q&A and GitHub Copilot Chat: starter questions, numbered sources under each answer, one line on what it reads, and a link to its FAQ instead of a disclaimer. Its help lives where people meet it: the welcome tour names the chat button by what it holds (`chatStep` in `Help.tsx`), and ? on Home and projects adds one line.

The look is `data-style` (sentinel, or absent for Matrix), `data-theme` (`awake`, `matrix`, or `device`), and `data-look`, painted by `lib/themepaint.ts` from the saved choice.

A component here overrides a step only where it must, with a comment saying why. `layout-contract.test.ts` fails when this stylesheet defines a base step of its own, uses a step that does not exist, or writes a text size as a number.

The wordmark (`Wm`, neon1.tech's `.wm` rule) is for branding only: the public bar's logo, the menu's neon1.tech link, and letterheads. Everywhere else "neon1" is plain text at the text's size.

Long documents (the legal pages, the service agreement, a proposal) take the site's section index through `components/PageIndex.tsx`, which loads `shared/page-index.js`. It shows only on three or more sections over a screen and a half. Working screens such as Home and Board don't take it.

The public screens end in the site's legal strip (`shared/neon1.css`, `.legal`): theme choice, copyright and policy lines with backslashes between links, and "report bug \ feedback" level with Neo's launcher (`components/PublicFooter.tsx`). The dev and admin sign-ins copy this screen. References: GitHub's and Linear's sign-in pages, one panel over a quiet foot.

Notifications (`components/Bell.tsx`) follow GitHub's inbox and Linear's Inbox: one list, newest first; unread is bold with a dot and a tint; opening one reads only that one; "Mark all read" sits in the header; opening the list changes nothing. Every one links to the exact spot, and `lib/land.ts` scrolls there and marks it, as GitHub does for a linked comment. Primer's ActionList gave the row shape.

Pages (`components/Write.tsx`, `PageEditor.tsx`) follow Plane's Pages and Notion: a quiet page at a reading measure, Markdown shortcuts as typed, one row of format icons for touch, and who else is here at the end of that row (Google Docs). The pen in the top bar opens them from anywhere, in the item panel's sheet, wide once a page is open and full screen on a phone. A project's lenses (`pages/Lenses.tsx`) take Notion's and Asana's view switch over one set of items: Overview first (Asana's and Linear's project overview: summary, status, people, measures), Page, Updates (Basecamp's message board; status updates with health are posted here, as in Linear), Board (Trello's columns, one-tap Start and Mark done), Timeline (Basecamp's schedule, by month with Today marked), and NEON (the four layers, opening on the layer of the project's stage). Next step shows above every lens. The organization's stage board is the Board view of Projects (Linear's Projects page: list, board, timeline), not a separate menu entry.

The NEON path (`components/NeonPath.tsx`) is the portal's own name put to work: four phases across the top of every project, the current one lit, each a link into its work. It follows Salesforce's Path and HubSpot's deal stage bar (one row of chevrons, done checked, current filled, the rest quiet) and Linear's project milestones for the thin per-stage progress under each phase. It replaces the stage pill and the NEON lens. The full path, with stage, days, and progress, shows in the NEON view; above every other view it is one slim line of phase names with the current stage. Elsewhere the phase is plain metadata: a stage name in a list, one Phase filter on Projects, no letter badges or counts in the menu. The profile row sits at the menu's foot above the line, where GitHub, Linear, and Slack keep the account.

Workflows and blueprints (`pages/SettingsWorkflows.tsx`, `packages/domain/src/workflows.ts`, `pairings.ts`) follow Jira's workflow schemes (one default workflow, then one per project type, then a project's own) and Linear's and Plane's statuses (your own names inside fixed groups; here the groups are the four phases). The three workflows and 24 blueprints that come with 1NEON are read-only and duplicated to change, as Jira's default workflow is. Automation follows a lane's step (Decide, Build, Hand over), never its name. Boards switch between Phases and Lanes (`components/BoardBy.tsx`), as Linear groups one list by status or by project. Linked and unlinked always pair the link icon with the word. The section is one fold in Settings, closed until asked for, as GitHub keeps advanced settings behind a summary line. A workflow that comes with 1NEON reads as a table (lane, what it stands for, done when, limit) with one line on when to pick it, not as disabled fields. Blueprints are one row per project type in the workflow shown, and a row opens its blueprint under itself (Primer's and Linear's settings lists). While changes wait, Save and Undo hold to the window's foot, as GitHub's and Linear's settings do.

Lists of projects answer "what needs me" first (Linear's project health, Asana's portfolio status): Projects sorts worst first on request, All clients always does under each client, and an open project past its target shows the date in red with the days late in words (`Target` in `ui.tsx`). A board card keeps its key on one line, chips wrap and shorten inside the card, and it says only how long it has been in its lane, since the column names the lane. A lane's limit is written out ("8 · limit 3"). Each row also says whose move it is (Asana's and Teamwork's "waiting on", Linear's project lead): Waiting on reads the records, never a guess (`waitingOn` in `lifecycle.ts`: paused, the client while its lane stands for a decision or neon1 has recorded a wait, else neon1), and Owner is one person (`ownerOf`: sponsor, else decision maker, else engineer). A client's list names people and says "You" for the reader; All clients says only neon1 or Client. A phone hides column names, so that cell reads "Waiting on neon1" there (`.on-phone`, `.off-phone`), and the owner stays on the project's Overview.

Search (`components/Palette.tsx`) follows Linear's and GitHub's command palettes: once two letters are typed it lists projects, work items, people, and files in groups, read through the same organization reads their pages use, so nobody finds what their organization doesn't show them. Health filters Projects and All clients beside Phase, and both filters live in the address (`?layer=`, `?health=`), so a shared link, Back, and Forward keep them. Search also matches an item's details, and it closes when the page changes under it. The Timeline fits the open work and looks back a quarter at most, as a roadmap's quarter view does (GitHub Projects, Linear); an older start is cut square at the left edge and keeps its date, and a row with no target names only its lane.

Depth comes from two tokens, `--lift-1` for a resting card and `--lift-2` for the one thing to act on (Next step), over a panel a clear step lighter than the page. `--shadow` equals `--lift-1`. Don't add a third level or a one-off shadow. These belong in `shared/neon1.css` once the site adopts them.


The measured UI audit (polish `ui-audit`, surfaces `1neon` and `1neon-preview`) excuses these, each a measurement limit rather than a layout: the band under the phone menu and tab bar (`--under`, padding-bottom), the auto top margin that pins the menu's foot group, the open chooser's `--org-in` padding measured from the rail's initials, the demo bar's clearance on `#root`, the chat button widening on hover, the menu's "Organization" label read mid-fade by axe, and People's stacked phone blocks, which have no shared columns. Anything else off the scale fails.
