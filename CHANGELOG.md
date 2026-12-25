# Changelog

1NEON releases use `v0.MINOR.PATCH` until the first complete release, v1.0.0 (see neon1's [versioning standard](https://neon1.tech/knowledge/standards/versioning/)). Each release is tagged on the commit that shipped it, once it's live. A patch fixes, rewords, or polishes what exists (copy, layout, styling, UI states); a minor release needs a capability people didn't have before. Numbering follows this from the release after v0.29.0 (2026-11-29); earlier minor numbers stay as tagged.

## Unreleased

### Security

- One rule decides what a client may see, applied to every read: draft options and invoices, what was said on them, and chat flags stay with neon1.
- What was tried while a shared option was back in draft stays with neon1 after it's shared again.
- Closing notices restart after an account was turned off or held, and lifting a hold keeps a client's own extension.

### Added

- Nothing neon1 wrote or did on an invoice the client hadn't been shown, or on an option not yet shared, reaches the client: export, activity, notifications, workspace, comments, stream, or Trin, including drafts deleted earlier.
- Chat no longer tells members who reported a message, or that it was reported.
- A free account that is turned off or on hold isn't deleted, and gets a fresh final notice and its full wait once it's back. Logged hours or a draft invoice keep an account, and replying by email counts as activity.
- A charge whose day passed while an organization was turned off or archived waits for neon1, which sets a new day with notice.
- Pausing 1NEON now also stops deletions, inactivity suspensions, client reminders, and automatic charges; those dates move back by the paused time, and a charge that came due waits for neon1, then shows a new day with the usual notice.
- New invoice asks whether a credit is a discount or a refund, and each credit says which. A discount takes off its share of sales tax too.
- A charge held by a pause tells neon1, and the invoice says so. A quick fix that grew shows a new charge day when accepted late.
- Every credit on an invoice is a discount unless it's marked a refund. A refund typed by hand can be marked, carries its share of sales tax, and can't be given twice.
- A charge whose day passed before the work was accepted shows a new day first. Ending a project doesn't stop an accepted charge.
- The chat box keeps asking who a message is for while a private one is unanswered.
- Sign-up and invitations refuse blocked, temporary, and malicious email addresses, say why, and offer a review request.

### Changed
- Releases v0.29.1 and earlier can't be restored by a rollback, since they can delete free accounts that signed, were billed, or are on hold.
- neon1's **Charge** on an invoice that shows no charge day now schedules it three business days out and tells the client. A charge that failed with its retry isn't run again on the same card or account. The payment authorization (edition 1.1) states the same-day limit.
- A quick fix's same-day charge limit leaves out a change that the approved quote already includes. Help says a credited amount isn't billed again.
- Help says the final invoice comes at handover, and that someone with an approval limit can also initial a purchase neon1 makes.

### Fixed
- When something public follows a private chat message, the chat box asks who the next one is for, and the email about a private reply no longer says everyone can see it.
- On a quick fix, only a deposit is charged automatically before you accept the work, and a quick fix grown into a project keeps that until a revised proposal is approved.
- Money owed back is drafted even when the final invoice already exists, and voiding an invoice that carries a refund doesn't draft the refund again.
- A card hold is freed when the invoice isn't charged after all, and neon1's chat box asks who to send to when the private recipient has left.
- An answer to a private chat message stays private, so it doesn't go to the whole organization.
- The privacy policy, cookie notice, and help match the current editions.
- A quick fix is never charged automatically before the client accepts the work; the invoice says so and can still be paid.
- A credit on a voided invoice is refunded when a smaller option or fewer hours leave no bill for it to come off.
- A credit on a voided invoice that a replacement used only part of keeps the rest for the next one.
- While suspended, paused, or turned off, a client isn't stopped from "Pay another way", disputing, or removing the card. No automatic charge is made while turned off or paused.
- The "payment failed" email says when the card is tried again and how to stop it.
- Authenticator setup, sign-up when the person check fails to load, code errors after a missing passkey, and AI credit that fails to load no longer get stuck or go silent.
- A draft that asks for more than is left to bill is refused, and a changed option drops its unissued drafts.
- A credited amount is never billed again, after a full credit or after voiding the invoice it was on. A credit can be marked goodwill, so it doesn't reduce a refund owed.
- Offline, or if the Settings code can't load, pressing the gear no longer repeats without end.
- On the sign-in and public screens in Matrix, the logo and Neo's button only fade their glow when the mode changes, with no blink.
- In Settings, Matrix's light preview no longer glows.

### Security
- A save conflict shows a client no more of a record than the pages do: no tags, hold reasons, or other people's account notes.
- What neon1 wrote on a draft invoice stays with neon1 after the invoice is issued, in its comments, Updates, and the export.
- An account suspended for abuse stays out of chat when its organization is suspended too.
- Someone turned off, or in an organization turned off, gets no activity email: no work due, decision reminders, outline tips, chat replies, or project notices. Invoice, contract, and account notices still arrive.
- A STOP text always ends texts, even when the profile is saved at the same moment.
- Neo's links to the 1NEON guide open the help page instead of a page that isn't there.
- AI credit history shows every use, past the newest 500.
- Help says what happens to an open payment page, that drafts can be deleted, and where Neo sends you; the payables email says when something may still need sending.
- Bug-report screenshots are deleted after 90 days.
- Deleting an organization now also removes the sign-in accounts that belonged only to it; the deletion used to stall there.
- Signing out clears unsent chat drafts from the browser.
- A session signed out while a code is being checked stays signed out.
- Taking someone with an approval limit off a project needs the decision maker or an admin, and is recorded.
- A client can't raise neon1's access, or bring it back, by inviting neon1 again.
- Editing a calendar event can only link it to a project of the same organization, as adding one already did.

### Fixed
- The organization download includes the pages of projects in Trash.
- A double press, or sending again after a lost reply, no longer posts a chat message, project message, or status update twice, or creates a second organization.
- One message that can't be prepared no longer stops the others: it's tried again on its own. Messages behind a long queue are reached.
- A link with a badly formed `#` ending no longer breaks the page; the ending is read as plain text.
- A project measure of one spells its unit right: "1 box" and "1 entry", not "1 boxe" or "1 entrie".
- The stage chip on a project names the day the stage began in your time zone, not the UTC date.
- The end date for a suspension or turn-off can be tomorrow in your time zone; a US evening no longer skips it.
- An assessment request whose email went is never sent again because saving that failed, one cut off part-way is sent by a later pass, and one withdrawn while it was going shows as sent.
- A request for a call says it's still being sent until its email has gone, and can be asked again if it was cut off.
- The warning that hours are near an estimate's high end is tried again when saving or sending it fails.
- The payables address gets its copy of an invoice unless the same notice already goes there.
- One bug report or outline tip that fails no longer holds up the rest.
- Suspending with an end date that can't be read is refused instead of suspending with no end.
- Recommissioning an organization leaves its people's own requests open, and asking twice at once makes one request.
- AI credit counts only the part of a long text that is sent to be searched.
- Deleting text on a page is saved even when nothing was typed with it.
- A legal hold stops a deletion already under way, until it's lifted.
- Resetting an organization keeps edits made while it runs, and waits while a payment is on its way or money is held on a card.
- A card hold is never charged twice when saving the payment fails, and it's let go once the invoice is paid another way, voided, or won't be charged.
- Automatic charges wait while Stripe's payments can't be read.
- The final invoice is drafted once, when every handover step is accepted. An accepted or cancelled step can't be accepted again.
- An option can't be approved after its project has ended.
- A change that states only a dollar amount waits for the decision maker's initials, like any other cost.
- A change or a neon1 purchase can't be added already finished without the client's agreement, and one finished under it keeps its approved numbers until it's reopened.
- An option with a long description can be approved.
- The same payment recorded by hand twice is refused. A second one like it needs its own reference.
- Removing a saved card or bank account says so if an invoice is still set to be charged.
- A second admin can save a card or bank account right after another opened the page.
- A bank payment for AI credit that the bank refused no longer shows as on its way.
- A replaced file is kept until the new one is ready.
- Deleting a page's file while a new copy uploads removes both copies, as does deleting or resetting its organization.
- Saving part of a profile no longer clears its website.
- Renaming a page doesn't let you delete what someone else wrote.
- Changing workflows moves every project to a lane that exists, even one being edited at that moment, and never closes open work.
- When a decision maker leaves, they come off every project, even one being edited at that moment.
- A new free account is made whole or not at all, so signing in again finishes one that was interrupted.
- Someone joining or signing in is announced once.
- A free account's check-in email goes out once even when the account is edited at that moment.
- A restored test organization isn't archived again on the next pass.
- Turning an organization or account off refuses an end date it can't read, instead of turning it off for good.
- Chat mutes from outside the window no longer count toward a suspension.
- Restoring an archived organization or reset can't be undone by the purge running at the same moment, and a purge that has begun says so instead of restoring part of it.
- An assessment request saved just as it came due waits its new half hour and is emailed once.
- Scheduled emails, charges, and suspensions read each organization as it is at that moment.
- A scheduled email that fails is tried on the next pass, and one organization's failure no longer stops the others.
- A reply sent by email posts once, even when the mail is processed twice.
- Home opens sooner on a phone when you return to it.
- Neo says where to look for invoices, files, comments, chat, and proposals, which it doesn't read, instead of saying there are none.
- Home prints every card in full, without the menu, and a page printed from a dark theme no longer comes out with pale text.
- Answering a disputed invoice with a credit saves the credit and the answer together. If the save fails, neither is kept, so trying again can't credit the invoice twice.
- When the connection drops before Neo's answer arrives, asking again within 10 minutes, before reloading the page, gets an answer at no extra cost, up to twice. 1NEON no longer keeps a copy of the first one for this.
- A payment, a credit, or a void that reaches an invoice at the same moment as another no longer counts from the old balance: credits can't add up to more than the invoice, and an invoice that is paid in full is marked paid.
- While a saved card or bank account is being charged for an invoice, it can't be voided, credited, or disputed, and no other payment can be recorded or started. A charge made while a bank transfer clears now takes everything the transfer doesn't cover, and neon1 can charge what is left on an invoice whose charge took only part of it.
- When the answer to a card or bank charge is lost, 1NEON finds out from Stripe what happened before it charges again. The invoice opens up after 10 minutes, and says the charge isn't confirmed. Paying another way, recording a payment, and voiding check with Stripe first too.
- A Stripe payment page still open for an invoice is closed before the saved card or bank account is charged, and when the invoice is voided, credited, or disputed, or a payment is recorded on it, so nobody pays the old amount. An invoice has one payment page open at a time: a new one closes the one before. If someone has just paid on a page, all of these wait until that payment is recorded.
- A payment is recorded even when Stripe's notice of it never arrives. 1NEON checks Stripe every five minutes for payments it missed, bank transfers that cleared or failed included. If one can't be recorded for an hour, neon1 gets one alert with the client, invoice, and amount.
- A card or bank payment that neon1 already recorded by hand is not added a second time when Stripe's notice of it comes late. When 1NEON can't tell whether they are the same payment, neon1 gets an alert.
- neon1 can delete a draft invoice from the project's Invoices. A progress or final draft that took off an invoice voided since can't be issued, because it would ask for too little.
- Two invoices or credits issued in one project at the same moment no longer get the same number, and a draft can't be issued when an invoice since has billed the same hours or balance.
- An approval no longer shows an error when someone else saves the project at the same moment; it was already saved.
- The accounts-payable copy of an invoice says when the saved card or bank account is charged, so the team doesn't also pay it.
- Changing the time or cost of a change to approve records what it replaced in the activity.
- **Download everything** includes the organization's billing details (PO number, payables address, and tax ID).
- The loading words ("Loading…") wait 400ms before they fade in, so a load that takes less never flashes them.
- Outbound arrows beside a capital-led label (LinkedIn, Website, Report a bug) sit on the capital's midline, and the arrow's pixel rounding no longer lifts the arrow off its label; the ink check covers both and gates.
- At Controls 50 on a phone the top bar stays tall enough for its 44px buttons (they used to poke above the screen edge).
- At Controls 50 the phone tab bar keeps a 44px touch target on each tab.
- Pressing Enter in the label picker picks the label named exactly what you typed, else the first match, and does nothing when the search is empty.
- Neo's launcher no longer shows bottom left while the portal loads and then jumps to the right: it waits, then fades in on its side. A first-load check films the opening seconds of two screens (nothing saved, and two saved sizes) in CI.

- Chat stays with its organization, private messages stay private, and unsent text, choices and reasons are kept when a send or save fails.
- A second press never sends a second charge, signature or revision; date, money and number fields keep what you type; saves never write over someone else’s newer change.
### Added
- **Billing details** in Settings, for an organization's admins: a PO number shown on new invoices, an accounts-payable address that also gets issued and voided invoices, and a tax ID that only admins and neon1 see.
- **Download everything** includes the organization's chat with neon1 (`chat.csv`). Private messages between someone else and neon1 stay out, and the README says so.
- AI credit on your profile: what is left, and adding more by bank or card at cost, with the fee shown before you pay. The same prices and balance as bright. Adding credit from Neo's refusal or its low-balance link opens it.
- Search (Ctrl or ⌘ K) runs actions on the open item or project: **Assign to me**, **Set status**, **Set due date**, **Set priority**, **Move to project**, **Duplicate to project**, **Log hours** (neon1), **New work item**, and ways to Work, Plan, and Overview. Type to narrow them with the results; Esc or Backspace goes back a step. Readers see only the ways around.
- Neo's Project tab also answers how to do things in 1NEON, from the 1NEON guide and FAQ, with a link to where it found each answer. The Neo tab is the same public Neo everywhere; the signed-in Neo, its plans and tours, and its model setting are gone.
- Search (Ctrl or ⌘ K) runs actions on the open item or project: **Assign to me**, **Set status**, **Set due date**, **Set priority**, **Move to project**, **Log hours** (neon1), **New work item**, and ways to Work, Plan, and Overview. Type to narrow them with the results; Esc or Backspace goes back a step. Readers see only the ways around.
- Neo's Project tab is paid for from the same AI credit as bright: $0.75 free a month, then credit at cost. Each answer shows what it cost and what's left, and an empty balance links to Add credit. The old monthly dollar limits no longer apply once the balance is wired.
- **Settings**, a gear at the top of the menu and on the sign-in bar, sets theme (Sentinel, Matrix, or one of four new ones: Harbor, Ember, Dusk, Ink; each has a light and a dark side), light, dark or system, size (controls and content apart, each 50 to 150%; Neo's button follows the controls), and motion. The choice is one shared record across neon1.tech and 1NEON; **Use here only** keeps 1NEON's own.
- Home's Needs you leads with **Assigned to you**: your open work that is late or due within a week, soonest first, five rows and a link to the rest in Work. One email on business days names what is overdue or due tomorrow, on by default and off under **Work due** in the profile's Notifications.
- Work can move to another open project of the organization, from an item's menu (**Move to project**) or a board card's. A task, milestone, risk, check, incident, or request nobody has decided keeps its id, comments, files, and history, takes its sub-items along, and carries its labels by name; its deliverable, part, and relations to work that stays are left behind and counted in both projects' activity. Options, decisions, invoices, hours, changes, and purchases stay. Editors, admins, and neon1 move work; viewers read.
- Work can be duplicated from the same menus (**Duplicate to project**), into its own project or another open one. The copy takes the item's sub-items under new ids and its labels by name, starts as to do with no hours logged, keeps the dates and assignee, and has no deliverable, part, relations, comments, or files. Each project's activity says where it went; viewers can't duplicate.
- A quick fix that turns out bigger grows into a project (**Grow into a project**, neon1 only, until the fix is accepted). It keeps its key, quote, signature, hours, and history, and takes a type, its lanes, and the full proposal with no hour cap. The signed quote holds until the client approves revised terms in the next revision; hours already logged count toward them. MATRIS NIOBE-1 and case TSP-E11 show it.
- A free account's admin can sign neon1's service agreement, which approving an option needs. Options still come only from neon1.
- A free account's decision maker sees Approve, initials on a change, agreeing to a purchase, and Accept the handover, as the API and terms already allow, each after confirming it's them.
- A project's decision maker (the client's admins when none is named) can accept, snooze, decline, or mark a request a duplicate.
- Parts can run side by side.
- A constraint can block work, and work can show it's blocked by one.
- Anyone on a project, viewers too, can report an incident.
- All clients has three pages: **Projects** (the old All clients view, with Show test for test organizations), **Clients**, and **Settings**. Contact neon1 is gone from super's menu.
- Clients lists every organization with colored alert counts (off track or late, at risk, recommission requests), kind, tags, access, people, age, and last active, and opens a row to its dates and people. Filter by kind, access, or tag; search looks inside every organization (people, projects, work, pages, files, activity) and shows where each matched. Pick rows, or all shown after a filter, to tag, suspend, turn off, or open them together. Potentials folds in as the Free filter, its old address opens it, and New organization moves here.
- Access can be **Off** as well as Suspended, for an organization or one person: an Off organization shows only its message. Either can end on a date, and an hourly pass lifts it and records it.
- A person's activity, from their row in Clients.
- Settings holds **Pause 1NEON**: every organization reads only for everyone but neon1, with a message and optional end on the sign-in screen, every page, and neon1.tech (from a public status at `/1NEON/api/status`). It also pauses sign-up. Settings also holds free sign-up and a list of every timer, with where the public pages state it.
- A free account can invite two more people, as editors or viewers, after confirming it's them.
- Once every project is closed or archived, a client admin can remove neon1's access from neon1's row in People, and give it back. Both are recorded in the organization's activity, and while it's removed neon1 can't open the organization.
- Hours near an estimate's high end say so: from 80% a line and an amber bar on Hours and the status report, red at the end. Logging the hours that cross each line writes an activity line, sends neon1 its notice once, and tells the decision maker once at 80%; a revised option starts the count again.
- Hours can be logged at no charge, for a defect, warranty, or goodwill. They show on the bill as a no-charge line and count toward neither the bill nor the cap.
- Billing lists approved changes that aren't in the price yet, until a revised option brings them in.
- A measure's target can be a limit, at most or at least a number, and the card says when a reading crosses it. A reading can carry an earlier date.
- Work moved to a later part still counts on the part it left, as carried forward.
- Sensitive-data flags (personal, health, payment card) can be set from a project's Edit, and each change shows in the project's activity.
- Opening a file is recorded, and appears with sign-ins in notification choices.
- A password or key typed into an item's details or a comment brings a warning to share it in a password manager instead.
- New organization in Clients: neon1 names it and is its only person, so it stays private and nothing is emailed until someone is invited from People. A client with no projects yet shows in the list instead of disappearing.
- Zoom on every board (Projects, All clients, Work), beside its free pan: pinch on a phone or trackpad, Ctrl or Cmd with the wheel, or a percent menu with Fit. A mouse can drag the board by its empty space.
- The Projects board has the search, phase, and health filters the list has. One button clears every filter, and a view with no match says so and offers the same.
- A sweep in CI of every filter, sort, and grouping together on phones, every control in every state, and every zoom (`npm run layout:sweep`).
- A chaos test in CI. It reaches each screen the way people do (a theme saved and changed, a reload, Back, a resized or turned window, midnight, a lost connection, late styles), then loads it fresh and compares every visible element. Any difference fails the run (`npm run layout:chaos`).
- Layout checks in CI: every screen is measured as every kind of person, in five windows and all four looks, every control is pressed, and the main screens are compared with baseline pictures. Spacing, alignment, overlap, a dead control, or an unplanned change in look fails the run (`layout/README.md`).
- One row pattern for lists with row separators (Files, People): the icon or avatar sits beside the title, details sit under it on its left edge with one gap, and actions end the row or take a row of their own on a phone, with the same padding above and below so nothing touches a separator.
- People on a phone: avatar; name and access on one line; job title, email and last seen under the name; links on a line of their own; actions at the end. The access menu and the super tag line up from person to person.
- Round action buttons keep one size and grow leftward over their neighbors when pressed, lifted by a shadow, so nothing beside them moves. Escape, a press elsewhere, or doing the action puts the name away.
- Wide tables (notification choices, a work example's table, tables in a page) scroll sideways with a shadow on the side that has more, which goes away at that edge, and the keyboard scrolls them.
- Work items take a priority (urgent, high, medium, low, or none, the default), a start date beside the due date that can't come after it, and labels. A project's labels have a name, a color from the portal's own, and an optional parent label. Items made before this read as priority none with no labels.
- Sub-items: an item can sit under another, down five levels, and a parent shows how many of its sub-items are done. Cancelled ones aren't counted, and an item can't be put under itself or anything beneath it. neon1 can record estimated and logged hours on each item, and they add up through its parents to a proposal option.
- Relations between items: blocks, blocked by, relates to, and duplicate of. Each pair is stored once and reads from both items.
- Deliverables: named groups of a project's items with their progress, read by everyone on the project.
- Parts: a project's time-boxed slices of work, like sprints, each with a start and end day, a state (upcoming, current, past), and progress, read by everyone on the project. A project's parts don't share days, and items are planned into one. Only neon1 sets parts; removing one takes its items out of it.
- Work statuses add Backlog and Cancelled. Cancelled work is never open or overdue, and earlier items keep their status.
- Request triage, for neon1: accept, decline, snooze to a date, or mark a duplicate of another request. A snoozed request comes back as pending on its day.
- Saved views, for neon1: a named filter, grouping, and sort, kept per person in each organization.
- neon1 can archive done or cancelled work. It stays in the project and its export, marked as archived, and comes back on restore. Archived items can't be edited until restored.
- Clients read all of this in the API; editors change labels and relations, and only neon1 changes deliverables, parts, triage, hours, saved views, and the archive.
- Work, a new view of a project beside Overview, Page, and Updates, replaces Board and Timeline in the switch. It lists a project's work in sections, with state, labels, priority, assignee, due date, deliverable, part, and sub-item progress on each row; Board and Timeline are two of its layouts, and the layout you pick is remembered. Filter by state, priority, label, assignee, deliverable, part, and kind, or search; each filter is a pill you can remove, and the address keeps the view, so a link opens it. Display groups by state, priority, assignee, label, deliverable, part, kind, or parent, orders by priority, dates, state, title, or rank, and picks which properties show. neon1 saves views as tabs, with Discard, Save, and Save as new while a view has changes, and adds work at the end of a section. A client reads the same list, and asks for work with Request something.
- Work's other four layouts. Board has a column for each state (or priority, assignee, label, deliverable, or part), cards you drag or move from the card's menu or with Alt and the arrows. Spreadsheet is one dense row per item with a column for each property, headers that sort, and cells that edit in place. Calendar is a month of equal weeks with one chip or bar for each day and a count ("3 items") that opens the day's list, a tray for work with no date, and drag or Alt and the arrows to change a date; a phone gets the days that have work as a list. Timeline draws bars from start to due date by week, month, or quarter, with a diamond for a due date alone. Clients read all of them without changing anything.
- Plan, a new view of a project between Work and NEON, at `/plan`: its deliverables, each with a due date (red, with the days late, once past) and "3 of 8 done" over a bar, its items under a fold that open in place, and the open work that isn't in one; and its parts, with the one running now at the top (its dates, days left, progress) and Upcoming and Past as rows. A line above both says where they stand, and the project's Overview shows the current part and the deliverable due next. Clients read it and see nothing at all for what isn't planned; neon1 adds, edits, and deletes them (deleting says how many items are affected), adds open work to a part, and sees the API's reason when dates overlap. The old Board and Timeline addresses open Work, and a project can now store Work or Plan as the view it opens on.
- An item's panel takes labels (pick from the project's, or make one from what you type; a label can sit under another), relations (add by searching the project's items by title, with the reverse read on the other item), sub-items, priority, start date, and, for neon1, a part and a deliverable. An item says "Blocked by" while what blocks it is open. Anyone who can change work edits labels, relations, and sub-items; everyone else reads them. Manage labels, in the picker and the filter bar, renames, recolors, nests, and deletes them, with how many items carry each.
- Triage, for neon1, is the first tab in Work, with the count of requests waiting: accept, snooze to a day, mark a duplicate, or decline with a reason. Decided requests stay in the list under the Triage filter, and the person who asked reads the decision on the request. Archived rows read as archived in the list with Unarchive, and the panel's menu archives or restores, saying why when it can't.
- A write that fails says why in a toast, and one that lost to someone else's save says so in one line and shows the latest.
- In a project's Page, Make a to-do turns the selected words, or the line you're on, into a task on the project. The words become a chip that shows the task's status and opens it, and the task links back to the page.
- Search finds work items such as tasks and risks, people, and files, grouped by type.
- Projects and All clients filter by health.
- A blocked item says what it waits on, on the board, in Coming up, and in each phase's list. A late card says how late.
- Neo's Project tab answers in the interactive demo, as in the walkthrough. The demo's backup project has an open risk and a change waiting on approval.
- The demo's Harborline has a handed-over project in care, with its closeout record and this month's care hours, and a Workbench project whose page turns call notes into to-dos.
- Workflows: Core (one lane per NEON phase), Established (the nine lanes so far), and Full (seventeen) come with 1NEON, read-only. Duplicate one in Settings to make your own lanes under the four phases. Choose a default, a workflow per project type, or one for a single project. Lanes an organization had already changed are kept as a workflow of its own.
- Quick list, a fourth built-in workflow for small jobs and checklists: one open lane and Done. Its path shows only To do and Done, and page help lists it.
- Blueprints: what a project of each type starts with in each workflow: what each lane asks, its starter questions, measures, checks, and handover steps, who is on it and in what role, and a default target date. 1NEON's 24 can be read and duplicated; a copy stays unlinked until it is linked to a workflow of your own and a project type.
- Boards have a Phases / Lanes switch: every project under its NEON phase, or each workflow's own lanes. All clients always shows neon1's own lanes, whatever a client's are.
- Project types follow neon1's seven services, plus Blank: Cloud, DevOps, and AI replaces Cloud migration and AI assistant, and General tech support replaces Personal or home tech. Earlier projects keep their type.
- super can delete a client organization when it asks, from its Settings, by typing its name and recording who asked. Locked copies of its signatures and records are written first, and nothing is removed if they can't be.
- New project is one screen that starts with what kind of project it is: Blank or one of the services, as cards. Then a name, a sentence, and a target date; what done looks like, an example, the workflow, and measures sit under More about it. Quick fix is one of the kinds. There is no view to choose: every project has every view, and a new one opens on Overview, then on whichever view you used last.
- Kickoff, on a project's Overview once an option is approved: what's still to settle before the work is under way (done-when, decision maker, target date, first milestone, first risk, first update), read from the project's own records. It shows only what's open and goes away when all are settled or the project reaches Observe.
- A change that moves the agreed time or cost waits for the decision maker's initials before it can be marked done; editing its time or cost asks again. The approval is recorded and emailed.
- Care hours: a care plan can carry the hours it includes each month, shown against the hours logged this month on Overview and under Normalize.
- Closeout record, from Delivery and review once a project is handed over or ended: one page of what was agreed, approved changes, acceptance, results, files, what's still open, and care from here. Print it or download it as Word.
- Risks, under Execute: something that could stop the agreed result, with its likelihood, impact, what's being done about it, an owner, and a next review date. Open risks count as work, show on the calendar, and export in `risks.csv`.
- Status report, from a project's Overview: one page with the phase, health, latest update, what was done, what's next, what's needed from the client, blocked work, changes, risks, measures, and hours against the approved price. Print it or download it as Word.
- The NEON path leads every project: Needs, Execute, Observe, Normalize in one row, with the current phase lit, its stage and days there, and each phase's progress. Tap a phase to open its work. It replaces the stage pill and the NEON view.
- A project's Overview lists what is due next and the latest updates under the summary.
- Five views of one project: Overview first, then Page, Updates, Board, and Timeline. Each person's choice is remembered on their device. Status updates, with the project's health, are posted in Updates.
- Work filters: Deliverable and Part each have a None choice for work with neither, and it combines with the other filters, the address, and saved views.
- Saved views can be shared with a project (Share with everyone on this project when saving, or Share with the project in a tab's menu). Everyone on the project, clients included, sees them as tabs with a people icon and opens them read-only; only the one who made a shared view, or any neon1 admin, renames, unshares, or deletes it. Views from before stay personal.
- Parts that share a day are still refused, now in the form as you pick dates: it names the part and its dates (Overlaps Part 2, Jan 5 to Jan 19. Pick dates after Jan 19.), and the API's refusal carries that part.
- Shared pages, opened from the pen in the top bar or a project's Page view: several people write at once. Save to Files keeps one file per page and updates it in place; the file follows the page's name, shows a Page tag and Edit in Pages in Files, reads as a formatted page with its checklist boxes, and stays (as an ordinary file) if the page is deleted. Saved to Files and its time link back to the file; a trailing empty list line is left out of the file.
- Neo has a Project tab, beside its neon1 tabs. It answers questions about the organization's projects, items, and pages, with links to where it found each answer, and changes nothing. Each person can ask 40 questions a day, and a monthly cap bounds its cost; free accounts share a smaller part of it. It's off until a model is configured. The welcome tour, ? help on Home and projects, two FAQs, and a short walkthrough (Ask Neo about the work) show how to use it.
- Updates, a project's conversation: write to everyone on it, and see messages, status updates, comments on its items, and what changed in one stream, newest first. Everyone else gets each message by email and can answer by replying to that email; the answer posts as them, marked by email, only from their own address while they're still in the organization.
- MATRIS, Inc., a made-up returning client on dev that holds every state the portal knows: projects at the start, middle, and end of each way of working, overdue decisions, disputed invoices, files in every state, chat flags, and a suspended account. `npx tsx src/scripts/matris.ts --yes` puts it on dev or resets it; docs/matris.md maps each feature to where it lives.
- Suspensions. super can suspend an organization or one person's account, with an optional message for their banner. A suspended person can still sign in, read everything, edit their profile, and (unless suspended for abuse) write in the chat; every other change is refused. Nothing is deleted.
- Ask to recommission, on the banner and on People: anyone suspended can ask for their own account, and an admin can also ask for a colleague's or the whole organization. A reason is required, and super sees it in Potentials, with Recommission or Set aside.
- An organization nobody opens for 60 days is suspended automatically, after emails to its admins at 30, 45, and 53 days. Signing in counts. super can keep an organization off this clock. Free accounts keep their own clock.
- A third automatic chat mute within 30 days suspends that account for abuse.
- super can make a client a potential: it gets free-account limits and moves to Potentials, keeping its work and client ID, which promotion gives back. It is never deleted for being quiet.
- super's chat inbox lists every organization, not just those that wrote, with a search; in Potentials it lists potentials only. Choosing one opens that organization's own page, so each browser tab keeps its own.
- Board cards move the way Home cards do: hold one for half a second, mouse or finger, and the slot it will land in shows as a solid outline. Holding a card on a phone no longer opens the link preview.
- Home has its own preset sizes for a phone, designed for four columns, beside the desktop ones; a free resize stays between a card's smallest and largest preset.
- View's menu opens with a key to the badges. Tidy up and Reset are round buttons that open to their name; a second press acts.
- Home, rearranged: hold a card to pick it up (the hand closes), and the others glide out of its way. Drag an edge or corner to any size; it snaps to whole cells, and onto a card's preset sizes when close, with the landing cells outlined solid on a preset and dashed between. Each card has three or four presets, each laid out for its size. A gear at each card's corner opens its sizes and Hide. Tidy up, under View, repacks the cards with urgent ones first.
- Each card's badges count what it holds: red urgent, amber suggested, green to know. View's rows show them, and the View button totals them, as shown out of total when a hidden card holds some, with "!" when that includes something urgent.
- Your profile takes an optional LinkedIn address, business LinkedIn page, and website, shown to the people in your organizations on People. Organization settings take a LinkedIn company page. Home suggests adding your links until you do or hide the card.
- Notifications have Mark all read.
- Delivery and review on a project's Execute and Normalize pages: neon1 records the handover, which asks the client to review within 10 business days and starts the 30-day defect period, and records when it's waiting on the client, a pause, and an ending. Each is told to the client by email. Acceptance is still only the client's signature, never silence.
- A client can dispute part of an issued invoice, with the amount and why. neon1 answers on the invoice, and the undisputed amount stays due on its date.
- One reminder the business day after an invoice is due, when an undisputed amount is still owed.
- New project templates for Custom software (APP) and Modernization (MOD).
- Home is a grid of cards you can arrange. View, beside the greeting, shows or hides any card and counts what hidden cards hold: red for things that need action, plain for suggestions. Arrange moves cards by their grip and resizes them from the corner, settling on each card's preset sizes, with the cells it will take highlighted. A card shows more as it grows. The layout is saved to your profile, for each organization, wide and on a phone.
- New Home cards: Overdue and blocked, Projects by layer, and Shortcuts.
- Workbench: a project can run as one shared page for notes, to-dos, and files, open until someone marks it done, instead of on NEON's stages. Switch either way from the Overview, or choose it when approving an option. It shows on the Board in Build, tagged Workbench.
- In a project's Page, Add call notes starts a call's notes, and # links one of the project's items with its status.
- A Workbench project's Overview shows the opening of its page.
- Phase and health filters stay in the address, so links, Back, and Forward keep them.
- Search also finds work items by their details.

### Changed
- Corners come from one shared scale (tokens 0.1.14): 8px for controls, cards and boxes, 4px for small parts, 12px for dialogs, pill for pills; `scripts/radius-check.mjs` fails CI on a one-off value. Outbound arrows are checked on rendered ink (`layout/ink.mjs`, within 0.5px of the label's midline).
- Outbound arrows sit on the text's x-height midline (they sat about 1 pixel high), from the shared tokens (0.1.10).
- With the Mini menu on a phone, the Neo panel opens beside the icon rail instead of under it.
- The menu's Sentinel/Matrix switch is gone; Sentinel and Matrix are themes like the rest, chosen in Settings. The menu keeps its light/dark switch.
- On a desktop with a mouse, the top bar, menu rows, rail, icons, and logo grow with the window in the shared steps (bar 68px from 1200, 74px from 1600, 80px from 1900), and the page column widens with them, so a wide screen holds less empty space either side. Phones are unchanged.
- Home opens sooner on a slow phone: its reads start beside the organization's.
- Sign-in and the portal's frame open sooner on a phone: styles only some pages use now load with those pages (first stylesheet 50 to 37 KB gzip).
- Sign-up and sign-in field messages are amber in light mode too, not muted like other notes.
- Files lists every issued invoice, unpaid first, with its amount, project, and whether it's paid.
- A change waiting for your approval shows its whole description, not the first two lines.
- Create account can always be pressed: what's missing is said beside each field, and the first one gets focus.
- On Home, the View button's arrow follows the word, so it no longer reads as Back.
- On phones every project view shows its name.
- New project has a labeled box for the name and summary, and says so when the name is blank.
- A project's Next step says in plain words what neon1 is doing; a free account is pointed to the assessment request.
- Neo is marked AI in the chat window, and the neon1 tab says it is a person.
- 1NEON loads faster, most noticeably on a phone's first visit.
- The menu, top bar, page and phone tab bar are drawn from the pinned `@neon1llc/portal` parts (`lib/portal/`), checked like the shared stylesheets; the markup is unchanged.
- The menu-fit hook (`lib/menufit.ts`) is a copy of the pinned `@neon1llc/ui` package, checked like the shared stylesheets; no behavior change.
- Chore: the layout pictures of the search palette are taken in the phone or desktop window itself, so a card above it growing by a pixel no longer moves the search box.
- Chore: the layout checks sign in as the MATRIS people at their new test addresses (`matris.` tags), so the portal screens they open load again.
- Chore: a newer push replaces the older checks on the same branch or pull request. The dev deploy already queues one at a time and production release is never cancelled.
- The layout checks' copy of the site's shared stylesheets comes from the pinned `@neon1llc/tokens` package (`scripts/tokens.sh`) and is current with the site's, replacing the hand-pinned one.
- Infrastructure comments and docs name the renamed repository, `neon1-aws-core`.

- Terms of use 1.9 and privacy policy 4.2 match free invites, the approval confirmation, and removing neon1's access; new free accounts accept terms dated 2026-12-18.
- Search offers **Invite people** on free accounts.
- Approving an option, a change, or a purchase, accepting a handover step, and signing the service agreement need a confirmation from the last 10 minutes. A code sent by email works for these, as do a passkey, an authenticator app, and texted codes.
- The edit button on a project's summary says "Edit project details", since it also changes the name, target date, and sensitive-data flags.
- A signature needs the last name and the first name or its initial.
- A revised option issued after the last decision, and a change or purchase waiting on initials, now get reminders.
- Nothing falls late while a project is paused or after it ends, and an ended project takes no new work, or time after its end date.
- Business days skip US federal holidays.
- A second "waiting on you" or a repeat handover keeps the first date and adds its note.
- The inactivity clock holds while a project is paused, a care plan is open, or an invoice is issued, and counts any person's activity, not only sign-ins.
- Neo leaves out projects with sensitive-data flags and reads a project's constraints.
- Lanes say "Move on when" for their exit rule, and calendar times show the organization's time zone.
- A free account's item limit counts only open items.
- The full walkthrough shows Plan, Updates, Kickoff, and the closeout record, and neon1 records the handover before the client accepts it. The demo's backup project has a plan, sub-items, a blocked item, a shared view, and call notes, and the sample project shows Plan, Kickoff, and the closeout record.
- The ? help, the FAQs, and Neo's guide match the portal: phases and lanes, Work's five layouts, Plan, Workbench, and the words on its buttons. Notifications, the activity log, and the board say lane, not stage.
- A filter's title stays on its button ("Health") and its list starts with "Any health", so the mark in a list always means a real choice. Prompts such as "Choose an invoice" are no longer rows either.
- Fields and dropdowns keep one border, corner, and size at rest, open, focused, and filtered. In Safari the open arrow points at its list.
- A row's or card's "..." menu shows its whole list over the page, where a board or table used to cut it off.
- Search shows a result's whole title, on two lines if it needs them, and on a phone its kind and project sit under it. Needs you on a phone gives the project's name its own line, with the date under it.
- Board columns on a phone are sized to the room beside the icon rail, and Work's layouts are one dropdown where five buttons don't fit.
- On a phone, the chat window sits inside the content area: under the top bar, above the tab bar, beside the rail, with one gap on all four sides. While you type it ends above the keyboard.
- A late invoice under Needs you shows its due date and how many days late it is, like every other late row.
- Screens name neon1 as the one who reads, replies, and writes up options, and say what you get. "I" is left to messages from a person.
- Home's Needs you groups what waits on you by Late, This week, Later, and No date, and each row says whose project it is and when it's due.
- A project's Overview reads in the order people ask: next step, plan with progress bars, due dates, summary, the approved option, then kickoff. Status reads as facts and shows a field only when pressed.
- Work: views, search, filters, and Display share one line. Finished work folds under Done. Sub-items sit one step in under their parent in the list, spreadsheet, and timeline. The calendar shows how many more items a day holds, and the timeline says what its colors mean.
- Work on a phone: the board opens on the first column with work, the calendar opens on today with past days under Earlier, timeline names take two lines, and a row always shows its date, priority, and progress.
- Projects: filters take one line that scrolls sideways on a phone and are tinted when on. On the board, Move to is in each card's `...` menu and every column's first card starts level. The timeline shows whole project names and keeps the month in view.
- New project: the kinds of project sit beside the form on a wide screen and in two columns on a phone, and changing the kind keeps what you typed.
- Deliverables, parts, messages, people, and files on a phone keep their actions in one `...` menu.
- People is a table with email, last seen, and access in columns, and three lines a person on a phone.
- Contact lists every way to reach neon1 as one set of rows and draws the week's hours, with the next time I answer first.
- An item's panel reads as facts, name left and value right. Notifications group by day, and Help starts with the tours.
- Search opens with what you looked at last and things to do, marks the words that match, and Enter opens the first result.
- Proposal, invoice, closeout record, status report, and agreement share one toolbar: back on the left, Word and Print or PDF on the right.
- On a phone, the top bar shows the way back by name. On a desktop it shows the whole way.
- While a screen loads, its outline holds still in the shape of what's coming.
- One pattern for each job across the portal: two control heights (44px on touch), one segmented switch for views, one layout for card heads, one close button, one look for quiet, main, and destructive actions, and one gap from a card's head to its content.
- Add sits beside its section's name in every phase, whether or not the section holds anything yet. Tags in Work are one size, People's buttons stand level with the name, and Home cards that start level end level.
- A late date says how late in the same words everywhere, such as "Dec 13 · 3d late", and Home's Needs you gives each item its due date. A project's Overview lists them under Due dates.
- Work's board and spreadsheet say when a request is snoozed, declined, or a duplicate, as its list does. In the list and on the board, adding a task sits under the section's name.
- Options line up across: terms, neon1's assessment, and actions each start level, and a one-time price is written once.
- Your profile keeps the phone number with the text messages it's for, above the choices it turns on.
- People says invited, suspended, or deactivated beside the name. On a phone, Work's list keeps each date first and each owner at the end of the row.
- All clients remembers List or Board, and a link with `?view=board` opens the board, as on Projects.
- The arrow on an outbound link stays beside its last word and never starts a line.
- Home shows Project updates ahead of setup steps, and the calendar lists what's overdue first.
- People: Invite sits beside the title and opens its form there. Contract actions and their form sit inside the Delivery and review card. Counts shown twice on a screen show once.
- On a phone: message delete buttons no longer cover text, long file and task names end in an ellipsis, the calendar's counts take their own line, Display is an icon beside the layout switch, and the narrowest screens show every phase name whole.
- Help and Neo's portal guide are rebuilt from neon1-corpus `content-clean` (3d1ce03). The FAQ drops 24 answers the ? page help already gives (94 questions to 70), page help adds a few lines (a proposal's number and revision prompt, where Workbench is chosen, files shared across the organization), and the Knowledge Center cuts reach Neo. The guide is 116,695 of its 120,000 characters.
- The old Board and Timeline addresses, and a Board or Timeline you had chosen, open Work on that layout.
- Phases read as words everywhere outside the NEON view.
- A project's Needs leads with the decision in force, earlier ones under one fold.
- Needs you and Next step ask the decision maker for changes and purchases waiting on their approval.
- The NEON path says what each phase means beside its name, and the NEON view counts in words ("4 of 14 done").
- A finished phase shows its outcome and folds its empty groups. The proposal line goes once an option is approved.
- A client chooses a project's workflow only while it is in Needs. After that only neon1 changes it, and an operator sees what a change does.
- A project's Archive and Run as a Workbench are named buttons. Ready for Execute says only what each step needs.
- The project timeline fits the open work and looks back a quarter at most. A row with no target names only its lane.
- An organization's own lanes are called Custom until renamed.
- Coming up and Projects at a glance no longer show phase letters.
- The status report, closeout record, and export say lane.
- The welcome tour says what a project is and names the four phases, names what search finds, and reaches Home, Projects, and the menu on a desktop and on a phone.
- On a phone, All clients' tab bar has Projects and Potentials, the same places as its menu. The organization chooser lists All clients and the organizations only.
- Project types and contact topics use the services' full names: Security readiness and awareness, and General tech support. The contact route names the seven services, and older topic keys fold into them.
- Files: no phase letter badges. The filter reads All, Organization, Projects, then the four phases in words, and Projects counts every project file.
- All clients: the list has column names, puts off track, at risk, and late projects first under each client, and shows a late target in red with the days late. The Phases / Lanes switch shows with the Board only.
- Projects: the list's columns are Lane and Health, and it can sort worst first. A late target shows in red with the days late.
- Board cards keep the project key on one line and say only how long they have been in their lane. A lane's limit is written out ("8 · limit 3").
- Next step names the first item that is yours, with its due date, instead of a count.
- Settings: Workflows and blueprints is one fold. Core, Established, and Full each say when to pick them and read as a table. Blueprints are one row per project type that opens in place, and Save stays in view while changes wait.
- One set of words: phase for Needs, Execute, Observe, and Normalize; lane for a board column; health for how a project stands.
- Project lists say whose move each project is: Waiting on and Owner in Projects, Waiting on (neon1 or Client) in All clients.
- Demo data says "part 2" where it said "phase 2", so phase means only Needs, Execute, Observe, and Normalize.
- Help behind ? and the FAQs come from neon1's corpus, the one source for their words, so the portal and neon1.tech say the same thing.
- Neo's replies show lists inside lists as nested lists.
- The neon1 mark in the public bar, the menu, and email is drawn at the same weight as Neo's launcher.
- The menu's rows scroll between the 1NEON row and the neon1 row, which stay put; a shadow (a glow in the dark) marks an edge with more rows past it.
- Normalize reads with its plain meaning, "the normal way you work", on the NEON path, in the tour, and in the FAQ.
- Search sits beside the help button in the top bar, with its icon in the accent color.
- The Board's column headers drop their phase letter.
- All clients no longer carries the yellow read-only stripe; the client menu still marks it read only.
- NEON is quieter. A project shows the full path only in its NEON view; above Overview, Page, Updates, Board, and Timeline it is one slim line of phase names with the current stage. Next step shows on Overview and in the NEON view.
- Projects filters by phase with one menu in place of five buttons, shows each stage as plain text, and draws every Timeline bar in one colour.
- All clients opens as a list: each client with its projects, stage, standing, and target date. Board is the second view.
- Home cards fit what they hold. A preset size is a ceiling: the card ends where its content ends, grows for a line or two instead of scrolling, and only long lists scroll inside. A size dragged by hand is kept exactly. Cards side by side that nearly end together end together.
- Home cards lay out by their real width: lists take as many columns as fit, the calendar sits beside its list when the card is wide, and number strips fill their row. Overdue and blocked, Project updates, and Activity log gain a full-width size.
- On a project's layer pages both columns start level, each row's date, tags, owner, and Delete line up down the list, and a group with nothing in it is one line with its Add beside its name.
- Cards and bars cast the same deeper shadows as the site.
- On a phone, each project in the Projects list is two lines: its name with the menu beside it, then stage, standing, and target date. Search spans the screen.
- A project's Updates sit in a centred column on a wide screen.
- Settings cards share one width, and each card's heading rule spans it.
- On a phone, Projects keeps its title and New project on one line with the List, Board, Timeline switch spanning the next, and the Change button in Settings stays beside where the organization is.
- New project shows all five ways of working in one row on a wide screen. A project's Timeline sits in a centred column, and an invoice's dispute lines up with the invoice.
- Your profile sits above the line at the foot of the menu, over report a bug and feedback.
- Cards and panels stand off the page: a lighter surface and a soft two-step shadow in every look.
- Up, Down, Home, and End move between the menu's rows, and Contact neon1 and your profile sit under a new Account name. The small round controls at the top and foot get a 44px tap area on touch. The admin menu does the same, and Escape returns focus to its button.
- Status updates are posted in one place, Updates. Execute lists them with a Post an update link.
- The Project tab's opening line is shorter, and Summarize this project is offered only with a project in view.
- Neo always answers with the open project's summary in hand, and knows each project's stage.
- Home's ? guide is shorter. The tour and FAQs match the menu, View, and New project as they are, and a new FAQ names the six project views.
- The contact route also takes Modernization and General tech support as topics.
- The menu and rail no longer list the four layers: a project's layers are in its NEON view, and Projects filters by layer. Old layer addresses open Projects filtered to that layer.
- Files: Download, Move, and Delete are round action buttons under File and Actions headings, with an icon for files at the project or organization level and the layer's name on hover. A file can no longer show "malware check running" for days.
- People: actions have their own column, and opening one moves nothing. Resend, Tidy up, Reset, Mark all read, and Discard mine ask first.
- Home cards sit one gap apart, with no empty grid under a short card. The organization chooser's name and arrow are centered, and the Potentials list spaces its tags.
- The tab icon has no dark square behind it: brand green in a light browser, Matrix green in a dark one.
- The stage board is now the Board view of Projects, beside List and Timeline; the menu's Board entry and its old address lead there.
- A Workbench project's Overview no longer shows Ready for Execute or asks for a decision maker.
- Service agreement edition 2.5: payment follows the billing schedule and never depends on recorded acceptance, deposits (30% by default) are due before work begins, a 10-business-day review, client delays, a pause over an overdue amount after 7 days and 2 business days' notice, an ending for a delay on 14 days' notice, one confidentiality clause, and clearer limits and law. Approvals made under earlier editions keep those terms; the next approval needs a 2.5 signature.
- A fixed-price option can state what's due if it ends early. Changing case-study or naming choices asks the admin to confirm they're authorized.
- A deleted account's confirmed number is held 30 days as a keyed identifier, not the number, and a STOP reply releases the number.
- An item's panel has its own address (#item-<id>): it can be pasted, Back closes it, and links from Home, the calendar, the bell, and emails open it instead of only scrolling to the row.
- A project's stage is one control beside its key, listing every stage when pressed; the row of stage chips is gone. On phones, the views that aren't open show their icon, so all six fit.
- A task's status, owner, and due date save as soon as they change; title and details still wait for Save.
- Notifications are tagged with their kind (Files, Billing, Messages). Sign-ins no longer appear in the bell.
- On phones the top bar drops its Menu button (the tab bar has one) and keeps the page name on one line.
- A dropdown someone can't change (read-only for them) no longer shows its arrow, so it never promises a list that won't open.
- Home starts with three cards: Needs you, Coming up, and Project updates, plus Next step, setup, and suggestions while they apply. The rest (overdue and blocked, projects at a glance, by layer, numbers, quick links, who's away, recent activity, the charts, Get to know 1NEON) wait under View. Reset under View returns to these three.
- The View button counts only what hidden cards hold, once, so it no longer adds up the same item from several cards. Cards that repeat another card's items don't count.
- Get started goes once the tour, a first project, and inviting the team are done; a missing second sign-in step alone no longer keeps it (Security on your profile still asks).
- Delivery says "finished on time", the share of finished work that met its date.
- Every arrow that opens or closes something is now one short, bold arrow in two sizes, including questions, dropdowns, and Safari and iPhone dropdowns.
- neon1's role is named super everywhere it shows: People, your profile, and the emails it receives.
- A suspended free account can now sign in and read, as other suspensions do, instead of being turned away.
- On a desktop, a project's layer tabs and your profile spread over two balanced columns.
- Opening a notification marks only that one read; opening the list marks nothing. Unread ones are bold with a dot.
- Each notification, and its email, opens the exact thing: the person, file, calendar day, invoice, setting, or item, scrolled into view and highlighted.
- Signing the agreement records the organization's legal name and mailing address and the signer's authority, asks both choices with nothing selected, and each signature can be downloaded with its exact text.
- New options state a 30% deposit unless another share is agreed.
- The privacy policy and terms describe the chat with neon1, and the legal pages show when they were last updated.

### Removed
- The round start and done button under each card on a project's Board. Drag a card, or open it and set its status.
- The Matrix look's green block caret in text fields; fields use the browser's own caret.

### Fixed
- On a phone the Clients list reads cleanly: the arrow and the name share a line, the tags sit under the name, and "Open · 1 person · active yesterday" stays on one line instead of breaking inside "1 person".
- On a phone the Projects filters (phase, health, sort, archived) wrap onto a second line instead of scrolling sideways, so "Sort" is no longer hidden behind the edge fade.
- On the public pages (sign-in, FAQs, legal, the example), the "1NEON" button and the example's action buttons are the same 28px pill as the mode switch beside them, each with a 44px touch area; before they stood 37-44px tall with square-ish corners. On wide desktops the switch sits on the bar's middle line (2px high before). `layout/siblings.mjs` fails CI when controls in one row differ in height, corners, border or center.
- The phone chat window keeps its fit inside the content area again; the menu's gear has a full 44px press area; the portal accessibility check serves the pinned shared styles instead of the live site's.
- Home opens sooner on a phone: the session check starts before the script arrives, Home's reads start as soon as it answers, Home's page code downloads beside the script for someone last seen signed in, and Zod no longer loads with the first screen. On an emulated Pixel 7 on Slow 4G, Home's main content shows at about 3.4 s, down from 4.4 s. Home's cards are now measured in one pass, which halves the layout passes on load. A first-download size check (`scripts/web-build-budget.mjs`) now fails when the entry, its styles, or Home's code grow.
- At 400% zoom or with wider text spacing, invoices, proposals, hours, long addresses, and your profile fit the screen, and the top bar scrolls away to leave room for the page.
- Ticking off or reopening a task is announced to screen readers, and the payment window keeps keyboard focus while it pays.
- The outbox is no longer read whole on every write and every minute, which had cost millions of read units a night once a backlog built up. The worker also delivers up to 200 due rows a pass, eight at a time, instead of 25, so the queue keeps up.
- Keyboard: focus stays put when a button goes busy, turns into a form, or closes a panel; it's never left hidden under the top bar, the sticky names of a timeline, or Neo; and Tab out of Notifications closes the list.
- Screen readers: timeline project links start with their ID, and tables and their scrolling areas have their own names.
- A "Could" priority is easier to read: a dashed outline in place of faded text.
- A test organization's clock, moved forward, marks it active at the new time and skips the days before it; a quiet move places it on its calendar without running passes.
- Someone with an approval limit can no longer approve a change or purchase whose dollar amount they set themselves; the API records who set each amount and leaves those to the decision maker.
- Once a client admin removes neon1's access, inviting neon1's address no longer brings it back; only Restore, with its fresh confirmation, does.
- An archived project shows no next step, and nothing on its Overview can be changed until it's unarchived.
- Work left open on a closed or ended project no longer counts as overdue on Home, the calendar, or Coming up.
- An ended project shows when it ended, with no health, next step, or active phase.
- neon1's changes in Updates are signed by name.
- A project whose workflow has no Observe tab no longer says to add measures there.
- A long email address in a client's people on Clients, or in the agreement's signed notice and edition history, wraps on a phone instead of running past the edge.
- When a decision maker is deactivated, their projects no longer name them, and the project's activity says so.
- An invoice bills exactly the hours in its draft, and voiding it frees them for the next one.
- A purchase with the same title as an open one isn't added twice, and a closed change can't be approved.
- Pages save on a free account.
- The pencil beside an unanswered Outline question covered the words around it on a phone. It sits at the row's right end now, and the layout check fails any round button on top of words.
- The counts on Home's calendar stand a step from the month button they touched.
- The closeout record says the client's note once when one signature accepts every handover step.
- Plan counts only tasks, milestones, and changes as work that isn't in a deliverable.
- Coming up keeps each row's columns inside the card in Safari, and check boxes in a dialog stay square.
- Overview's cards keep one gap all the way down. Summary and Ready for Execute no longer touch.
- An invoice in dispute shows the disputed amount beside its state.
- While part of an invoice is in dispute, Next step, Home, the status report, and **Pay** ask only for the rest, as the overdue reminder does. With everything left in dispute, nothing is asked for until neon1 answers.
- A tab left open past midnight draws its dates again on the new day, once nothing is being typed.
- A screen whose data can't load says so and offers Try again, and a long wait says it's still loading. One whose code fails to download is fetched again, and Try again reloads the page for it.
- On a phone, short links that stand alone (Plan, View all, Choose what reaches you, Copy a link) take a full fingertip. They look the same.
- A person's color no longer changes from day to day.
- A theme change finishes on a phone instead of leaving borders animating.
- Escape no longer closes an item's panel over words you haven't saved.
- A client editor no longer sees controls the server would refuse: Delete on a page a colleague last wrote, Delete or Save on records and neon1's own items (revisions, invoices, payments, hours), and a state change on a step that was accepted and signed. One shared permission check, the API's own, now decides what the portal shows (Files, Pages, comments, People, and the work list, sheet, and item panel), so the two cannot drift.
- Ticks, faces, unread dots, and round buttons sit on the middle of their title's line everywhere. A project's Summary and Measures are cards like the rest of its Overview, with Summary edited from its head.
- Closed windows no longer draw a thin line on a project's Overview, and Safari no longer draws one beside the notification choices.
- The example page's contents list can't take keyboard focus while it is closed.
- Names on round action buttons are never cut, and a narrow Status card no longer runs past its edge.
- Menus, group headings, folds, the tour, and the walkthrough bar have 44px targets on a touch screen.
- Work's days late count from the organization's day, the same day that decides what is overdue, so a board card, a sheet row, a list row, and the calendar agree in every time zone.
- A proposal's revision line in Files starts with its number, not a stray dot.
- Home no longer sits blank while it loads: each card it will show waits in its place as a still card with its title, in the box it takes once loaded (the boxes from the last visit in this browser, else the cards' preset sizes), so the cards swap in without moving.
- A page that is still loading holds the screen, and Home's first wait reaches the bottom of the screen, so the room under the page for Neo's button no longer jumps down the screen when the page draws (the layout shift on the operator's Home).
- Home's first visit in a browser waits with only its first row of cards, at their columns and typical heights, instead of every card at its preset size, so no card jumps hundreds of pixels when Home loads; a later visit still waits with every card in its last box.
- Work's layout switch never runs past its bar: a narrow bar shows only the pressed layout's name, and one too narrow for it shows icons only, so a phone-width window with the side rail no longer scrolls sideways on Spreadsheet.
- Home's calendar days on a touch screen: each day's 44px target takes half the gap on each side, so the seven days tile the row with no dead strip and no overlap.
- Accessibility: the Board names its stages for screen readers again, an ungrouped Work list is no longer a second "Work" region, a status report's measures table scrolls by keyboard on a phone, a page's task boxes and the Board, Updates, Closeout record, and Open the page links are 24px targets (44px on touch), and a closeout row's date drops to its own line instead of widening the page.
- A person's first line on People is one height whether it holds an access menu or a tag, so the gap to the details under it is the same on every row, and the links under a person reach 44px on a touch screen.
- Home's calendar card no longer scrolls sideways on a phone or anywhere else: dates stay in their column and long titles wrap, with the same gap between a title and its kind on every row. A card's counts sit in its header beside the title instead of over its top edge, and the calendar shows its month once, in the picker.
- Work and Plan, first review: touch targets reach 44px, icons sit centered in list rows, Back steps through layouts, the triage popover is spaced on the scale, Plan reads the same in every style, and phone tabs and timeline titles keep one line.
- Work and Plan, second review: list rows are whole pixels tall and each state icon sits on its title's first line; the Calendar shows one chip or bar for each day and a count that opens the list; a board card wraps its deliverable, part, and labels instead of cutting them off; the slim NEON path, the breadcrumb, the timeline's bars and diamonds, and the skip link reach 44px on a touch screen; and an empty project reads cleanly in Work and Plan.
- Cancelled work no longer counts as open: not in a project's progress, its next steps and late work, the status report, the closeout record, or care plans.
- Projects on a phone: each project's facts sit one step under its name, and the menu no longer pushes them down.
- Home: Project updates links use the spacing scale and keep a 44px tap target.
- Home: the View button's arrow sits evenly inside the button.
- On a 320px screen the calendar's lists wrap instead of scrolling sideways.
- The calendar's line links and the workflow's project names are at least 24px tall to tap.
- With enlarged text spacing, the public pages' top bar fits a 320px screen.
- Report a bug's mark sits centered in its button.
- The profile's Text messages heading sits one gap above its first line.
- A to-do chip in a checklist line shows one status.
- Neo's page citations open the page.
- The search box closes when the page changes and opens empty.
- Timeline dates on bars are easier to read in the Matrix dark look.
- Small avatars hold two initials.
- The page editor injects no inline style, so the strict style policy holds on Page.
- A project's file counts match the files listed.
- In the Matrix and Sentinel dark looks, Neo's window could open light when the look was painted just after it appeared.
- On the Projects Timeline, a bar too short for its start date shows the date beside it instead of cutting it off; on a phone the grid lines stay inside each project's track; and Safari draws the Today line as a dashed line, not a dot.
- Ticking a change done before its approval, or saving any item the portal refuses for a reason of its own, shows that reason instead of "Someone changed it first."
- In an open dropdown list, the rule under a choice now follows the one picked (it sat under the first choice, so "Needs" was underlined while "Execute" was selected), each row is 44px tall on a phone, and a choice's text lines up with the text in the closed box.
- On a phone, a project's people show their names, an item's title takes the whole row with its date, status, and owner under it, and each person on People is one block with nothing off the edge.
- Home's calendar lists no longer draw a hairline beside each line.
- A sentence that ends with an organization's name keeps one period ("Private to MATRIS, Inc.").
- Walkthrough bar: the title centers on its arrow, and Start and the speed button sit even in their pills. The sample project's number columns line up under their headings, and its readiness counts share one column.
- "Back to sign-in" on sign-up is a full tap target, and "All" fits its box in the mini menu.
- Home: "Add your links" starts at its column's full width, on a phone too. Bug and feedback emails give the reference once.
- Accessibility: a removed person's row on People and a hidden card's name in Home's View menu are muted by color, so they keep their contrast. A Home card that scrolls can be reached and scrolled from the keyboard. Text links are a full tap target on touch screens.
- Count pills and Home's Arrange button sit on the spacing scale with even insets.
- Replaced decisions, earlier proposal revisions, and switched-off stages are muted by color instead of faded, so their text stays readable.
- Neo's Project tab isn't offered to a suspended person.
- An invoice's number columns have their headings over the numbers.
- Timeline's add field shows its whole hint on a phone, and small helper text sits on the type scale.
- Neo answers a question once when Enter and send land together (its walkthrough showed the second answer twice).
- Activity lines write dates out ("was due November 26, 2026"), and People says super once.
- A question Neo can't answer, or one stopped by the monthly limit, no longer counts against a person's 40 a day.
- Emails: one notification-settings line that opens Notifications on the profile, dates written out, a quote's subject that says it once, and an inactivity reminder that gives its date once.
- Icons sit evenly in buttons, the phone search button is centered, folded board columns hold their names, and prospect tags are spaced.
- Budget alerts also reach the inbox through neon1-notify.
- Deleting a free account also removes its sign-in records, queued notices, and waiting requests (a sign-in record made before this change goes once that person has signed in again). Its confirmed mobile number stays reserved for 30 days.
- Keyboard and screen reader basics in the signed-in portal: Tab stays inside an open dialog, Escape on the menu returns to the button that opened it, date fields and the page editor show focus, and the board has a heading and list. An automated check now audits the signed-in demo.
- In the walkthroughs, closing an item no longer leaves the walkthrough, and their steps follow the new Home and action buttons, so every story reaches its end again.
- Deleting a quiet free account now also removes its pending file checks, its reply-by-email addresses, and Neo's index of its work.
- On a phone, the organization list, Home's View menu, and Work's menus (Display, filters, labels, relations, triage) end on screen, above the tab bar or keyboard, and scroll inside themselves. A tap outside closes them and a swipe scrolls the page. View is narrower on phones, and opening the organization list on touch no longer opens the keyboard.
- A work item's label picker names its labels on a desktop again: its check boxes had stretched to the menu's width and pushed the names out of it.
- Coming up on Home: a title that wraps stays in its own row in Safari, level with its date and kind.
- An item opens every time it's pressed. After moving between a project's pages, a press could do nothing until a reload.
- The NEON path gives each phase the room its words need, so none is cut on a laptop; on a tablet the current phase keeps its words and the rest show their names.
- On a phone, a document's way back names the place alone ("Invoices", "Options"), so it's never cut.
- On phones the footer keeps the backslashes between its links.
- Home's cards keep their padding below the last line, and "Not now" on the business question can be undone from View.
- Booking links go to calendly.com/book-neon1/initial. The old link stopped working.
- neon1's own person, added to an organization automatically, shows a name instead of "No name yet".

## v0.29.1 - 2026-12-21

### Fixed
- Pay on an invoice opens Stripe's checkout again. Stripe stopped accepting the old way of naming payment methods (API 2026-09-30), so Pay failed with an error. A retry after a failed attempt no longer reuses that attempt's request key, so it can't be refused for an hour.

## v0.29.0 - 2026-11-25

### Added
- When a proposal is issued, whoever decides gets one email listing the options added, edited, and removed: every named decision maker, or with none named, the client's first admin, who is asked to name one or decide. Reminders go to the same people, and someone named later hears too. Clients no longer get an email for each option edit.
- While a decision waits on a client (choosing an option, accepting a handover, agreeing to a purchase, or signing the agreement), those asked to decide get an email when it's ready, then reminders on business days 3 and 7, with everything pending in one message. Reminders stop once it's answered, and neon1 is told after the second. Work is accepted only when someone records it.

### Changed
- Text notices and text sign-in confirmation are off while consent and STOP handling are fixed and tested. Email notices, passkeys, and authenticator apps work as before.
- The browser tab and home screen show the 1NEON rings. The tab icon follows the browser's light or dark.
- Each sign-in email's subject says when it was sent, so mail apps keep codes apart and the newest is clear.
- Sign-in downloads about a quarter less script: the FAQs, legal pages, and sample project load when opened.
- Names follow one rule on sign-up, your profile, and invitations: any language, with spaces, apostrophes, hyphens, and periods. Hidden characters, mixed alphabets in one word, and names that pass for neon1 or its staff are refused, with the reason under the field. A name saved earlier stays until you change it.

### Fixed
- On a project, People stays open until the change saves, so confirming it's you no longer loses who you picked.
- In Outlook's dark mode, the quiet text in 1NEON's emails is readable.
- On a phone, the profile's email and text notification switches stay on screen.
- Deleting a free account also removes its chat with neon1.
- Wide tables on the People page, the legal pages, and the sample project can be scrolled from the keyboard.
- The cookie notice lists every item the site and portal save.
- The menu's profile row shows your first name. A long one is cut with an ellipsis, so Sign out always stays inside the menu.

## v0.28.0 - 2026-11-24

### Added
- The service agreement, a proposal, and the legal pages show where you are: a section index at the right edge, or a thin line under the bar on a phone.
- The open menu's profile row ends in a Sign out button.
- A test holds the API's role to both plain and raw mail permissions, so a report with screenshots can't silently stop sending again.
- Service agreement edition 2.3: as a client admin signs, they choose about anonymous case studies (yes, decide later, no) and the client list (ask first, yes, no), and can change either on the agreement page. A 2.1 signature still covers approvals, with case studies at decide later until an admin chooses.
- A handover acceptance can carry a few words about the work, quoted only if the client ticks it.
- Before a handover, neon1 is reminded to take each starting number again.

### Changed
- Every portal page ends with room for Neo's button, so scrolled to the bottom it covers nothing.
- In dark looks, Neo's button in the portal has the same opaque ground as on neon1.tech, so page text no longer shows through it.
- The menu's Sign out takes two taps: the icon opens into a labeled button, which closes again after four seconds, on Escape, or on a tap elsewhere. The profile row's highlight now holds both.
- On a desktop (1200px and wider, with a mouse), reading text is 16px instead of 15px, and the rest of the type, controls, and spacing grow with it. Phones and tablets are unchanged.
- Production sign-in codes come from "1NEON Security" (security@notify.neon1.tech), the same sender as the sign-in method notices.

### Fixed
- Page help (?) matches each page again. The proposal, invoice, service agreement, and Potentials pages have their own, where the agreement used to show Home's. Free accounts see help for what they have, and quick-fix quotes are covered. Its closing links are shorter.
- On an iPhone, a tap on the status bar scrolls the portal to the top.
- On a phone, the mini rail's group rules stop inside the rail, inset the same on both sides as in the open menu.
- The menu's edge and rules, the top bar's line, and the tab bar's line share one color, `--frame-line`, in every look.
- On a touch screen the open menu's footer (neon1.tech and the style switch) stays in view while the rows scroll.

## v0.27.3 - 2026-11-24

### Changed
- The FAQ search marks your words in each matching question and answer, as the Knowledge Center search does.
- 1NEON help links outline examples to the What to write section of How 1NEON accounts work.
- Removed a one-time note about syncing legal wording that didn't belong in the repository.

## v0.27.2 - 2026-11-24

### Changed
- Neo's portal guide is rebuilt from neon1-corpus v0.52.9. The call request is "Ask me to email you" in the Next step and its dialog, and in the help. The Networks template is Networks, devices, and connected systems. Form errors say "Reword the note." without "please".

## v0.27.1 - 2026-11-24

### Changed
- Neo's portal guide is rebuilt from neon1-corpus v0.52.7, which renames the AI-use policy to How I work with AI.
- The release checks run faster: the walkthroughs run in three shards in Playwright's own image, and a release whose inputs match a passing dev run skips them.

## v0.27.0 - 2026-11-23

### Changed
- The demo and the sample projects use a made-up hourly rate, not neon1's, so hours and totals together don't reveal a real one. The rate is never printed. They show estimate totals and hours: the Hours panel, the option summary, the sample project page, the proposal footnote, the live walkthrough, and the rate field and rate-change history in the demo no longer print it.
- The demo's recommended option says its scope is clear enough for a fixed price, instead of saying the price is fixed because the work is well understood.
- The sample project for Harborline Outfitters is titled for what its chosen scope delivers, stock reconciliation and exception monitoring, and says the report shows where counts disagree rather than that they agree. Quillwork's proposal promises a month-end export wait within 10 minutes, not that exports no longer queue. A measure target reads "zero", "at most 5", or "at least 90", never "under 0".
- The interactive demo opens on Harborline Outfitters (Priya Raman and Tomas Greer), with the stock reconciliation project, instead of Acme Dental, so it matches the sample projects. The second sample client is Ridgeview Auto Group.
- Neo's portal guide is rebuilt from neon1-corpus v0.52.5, which says what neon1 covers and brings in, not what it refuses, and states no dollar figures. When Neo can't reply, it points to a person.

## v0.26.0 - 2026-11-23

### Changed
- A new option and a Quick fix quote default to an estimate. A fixed price stays available for a small, well-defined job, and the options list and the agreement (edition 2.1, signed again before the next approval) say the same. The sign-in screen leads with a Watch the walkthrough button for visitors. Neo's guide is rebuilt from neon1-corpus v0.52.3.
- A test organization is hidden from All clients and Prospects, gets no tip or quiet-prospect emails, and its requests to neon1 carry "[TEST]". Dev accepts an operator's plus-addresses.

## v0.25.0 - 2026-11-23

### Changed
- Neo's guide is rebuilt from neon1-corpus v0.52.0. The data table uses the AWS-owned encryption key, so reads make no KMS requests.
- The chat with Pradeep is a second tab, named neon1 (a person icon and "Replies by email", where Neo has its mark and "Instant answers") in the public Neo window wherever the signed-in Neo isn't shown: the interactive demo, and any environment without the signed-in Neo. Neo stays the first tab, as it has always been, with Pradeep beside it, a count on the tab and the launcher, and the launcher reading "ask Neo or neon1". In the demo the tab says the messages stay in your browser. Where the signed-in Neo is on, its panel still has the two tabs. The signed-in Neo stays off in dev and production until its planning is proven and a model is available.

### Added
- Chat protection against abuse, counted in the table so it costs nothing: a cooldown, a refusal of the same text again and of typing that fills the box, a three-message start for an account under 15 minutes old, per-person and per-network-address allowances, flags on obscenities and a free account's link, reports from members, and mute and ban for neon1 (a mute ends on its own). Five refused messages in an hour mute a person for a day and tell neon1. A free account's message may carry one link. A paused person can still read the chat and is told how long.
- Message me is on Home (in Get to know 1NEON and under Next step), in the FAQs, and in the invitation email. The launcher opens its label once a session to say "ask Neo or neon1".

### Changed
- The name neon1 is set as neon1.tech's wordmark where it is branding only: the public bar's logo, the menu's neon1.tech link, and the proposal and invoice letterheads (a Wm component, the shared .wm rule). Menus, search results, headings, body text, and tags keep plain neon1 at the text's size. Measured at 390 and 1440 in Chromium and WebKit in all four looks: the 1 against n, e and o within 0.5px.
- Shadows, the dialog dim, ink on a colored chip, and the calendar's office blue come from tokens (--shadow-pop, --shadow-float, --scrim, --on-color, --info) in every look, in place of per-rule colors. Error text uses the red and amber tokens.

### Fixed
- Every rail and menu highlight is one size: the 1NEON mark row and the neon1 row now light a pill as tall as a regular row (40px, 44px on touch; they were 40px on a phone's 44px rows), at the same inset and x as the buttons. Icons center in their pills in every row, collapsed and open, on phone and desktop.
- The neon1 circle at the foot of the rail is the same 28px as the rail's buttons and centered with them; it was 30px and sat 1px right of the column, which read as larger and off to one side.
- Tapping the 1NEON mark on the collapsed rail no longer leaves every row at the open menu's width with a cut-off highlight. Closing the menu now does nothing unless the menu is open, so no tap on the rail can start a close that nothing finishes; checked on the mark, rows, profile, Contact, back and forward on phone and desktop.
- On a phone's collapsed rail, tapping a row no longer leaves its highlight cut off against the rail's right edge. The tap started the open menu's close even though the menu was not open, which kept the rail's rows at the open menu's width until the next open. The highlight is now the same inset, rounded pill after a tap as at rest.
- On a phone, the line above "report a bug" spans the whole open menu again. Its rail-width rule had lost its Mini and collapsed scope, so it stayed 48px wide in the open menu; every divider now measures the same width as its neighbors in both states on phone and desktop.
- The open menu's light/dark switch is back at the right end of the 1NEON row, level with the layout switch below, while the pill still hugs the logo and name.
- Requesting an assessment no longer fails with "This record changed since you opened it." on an organization whose request record predates versions (one that had asked for a call in the first weeks): it saves, and the next save carries on from there. If another change really does land at the same moment, it says so in plain words. A call's wait now reads "Call requested Nov 19. You can ask again from Nov 26." on its own line below the buttons, so it no longer looks like the reason Request assessment is stuck, and the page tour no longer says to wait two weeks.
- In the open menu, the 1NEON mark row and the neon1 row light as rounded pills like the other rows, and each hugs its content with 6px before the mark and 6px after the name, in place of a square band running to the edge or the switch. The Mini rail's two rows light as rounded pills too.
- The open menu's bottom link reads "neon1" in the wordmark, without ".tech", and the 1's ink sits within 0.75px of the center of the mark and the layout switch (Chromium and WebKit, light and dark, Sentinel and Matrix); the lowercase letters were centered, which put the 1 about 1.5px low.
- The collapsed menu rail fits a desktop window of 560px or taller without scrolling. Its rows shared the height as if there were fourteen, but the rail has sixteen, so it scrolled below about 820px; the rows now shrink to fit (40px at the most, 24px at the least, where it scrolls). Touch screens keep their 44px rows.
- Confirming it's you with a passkey no longer fails with "Couldn't reach 1NEON" when no passkey works on the site (a passkey saved for another address, such as neon1.tech on dev). Cognito offered only an email code, and the API both emailed that code and lost its own session, so the check failed. The API now says so with a distinct step and sends no code, the dialog says "No passkey works on this site yet. Add one on your profile, or use a code.", and every failure in the dialog says what happened. The same fix keeps a code-only sign-in from failing the same way.
- The Motion and Menu choices in the profile center their labels in their pills. In Coming up, a long title or detail line scrolls sideways in place, with a fade at the edge where more is hidden, instead of ending in an ellipsis.
- Insights fits a 320 or 360px screen: the chart grid no longer holds a 300px minimum wider than the screen. A project address that does not exist now has a heading.
- More controls reach 44px on a touch screen: chips, the List and Timeline switch, project tabs, selects, date fields, summaries, row menus, icon buttons, standalone text buttons and list links. A task's tick box sits in a 44px label. Checkboxes and radios take the 16px field size too.
- The invitation walkthrough finds the invitation email's button by its new name, so the short walkthrough plays to its end card again.
- Emails wrap a long organization or person name inside the card instead of widening it on a phone, and the invite button reads "Accept the invitation". A notice, the invite, and the free-account check-in and closing emails name the organization once, under the title, not again in a table row or the plain text's first line. Pradeep's chat reply email speaks in the first person. Dark-mode links and buttons use the shared Matrix green (#6cffa8). Inbox previews no longer run into the body's first line. Right-to-left names and messages read correctly in every email.
- A new account lands in the look it signed in with (Sentinel light, as neon1.tech and the sign-in screen), in place of flipping to Matrix light on its first page. Accounts that already exist keep the theme they have.
- Text fields are 16px on a touch screen, so iPhone browsers no longer zoom the page in when a field takes focus. Every field had been 15px since the type scale change.
- A page that does not exist shows inside the portal's frame, with the menu, search, and help, so a signed-in person can go anywhere from it.
- On a touch screen every control has a 44px target: buttons and fields grow, and chips, row menus, icon buttons and the theme switch keep their drawn size and take the rest as hit area. The public footer's links are a row of 44px targets, and a public page ends with room under its last line so the Neo button no longer covers it.
- The Mini rail's mark sits in the middle of the rail's icons at every width, and on phones the rail's rows end at the rail, so no wide highlight shows over the page while a picker is open. Holding a rail button no longer lifts a wide preview of its row: the rail's lists end at the rail and its links give no iOS link preview.

## v0.24.0 - 2026-11-21

### Added
- Chat with Pradeep: Neo's floating panel has a second conversation, with Pradeep, opened from anywhere without leaving the page. Each organization shares one conversation with neon1 (members and Pradeep, with names). A small count on the launcher shows what is new. Messages send with Enter, unsent text is kept on the device, you can edit your own messages (neon1 keeps the earlier text), and a private toggle keeps one between you and Pradeep. neon1 gets an inbox of every organization in the same panel and is alerted by email (with the message) and, when its Pushover keys are configured, by a push without it. Members are emailed Pradeep's replies unless they are reading. Free accounts send up to 6 messages an hour and 20 a day, clients 20 and 100. See docs/chat.md.
- Answer a chat alert by replying to its email. The alert's Reply-To is a signed address on reply.neon1.tech that names the conversation, and a reply from one of neon1's own addresses posts into that organization's chat as Pradeep, with the quoted history cut. Anyone else, or an address that was not signed, is dropped.
- Matrix text fields have the site's green caret (shared/caret.js and shared/neon1.css from neon1.tech), dark green in light mode and Matrix green in dark. Sentinel is unchanged.

### Fixed
- Neo no longer tells a member they belong to no organization. Its reads of the person's own data are sent through the API as that person, and where the API is origin locked (dev and production) they left out the edge's secret, so every read was refused and Neo saw nothing. Neo's spend cap also counts Sonnet 4 tokens at Sonnet 4's prices when it runs on Sonnet 4.

### Changed
- Alerts to neon1 (a chat message, a contact form message, bug and feedback reports, assessment and call requests) go through the neon1-notify service: the email as before, and a phone push that names no client or sender (it now also announces a contact message or request). A chat push no longer carries the organization's name.
- The logo in every email is drawn from HTML borders, set as on the site (26px mark, "neon" at 1.3x, bold "1"), so it changes color with the text in dark mode, including in Gmail's apps. Outlook for Windows gets the image.
- Terms of use, the privacy policy, and the cookie notice state each retention schedule and repeated clause once, with no obligation, right, deadline, or number removed. The proposal and signing text no longer restate what the service agreement covers. The short walkthroughs and the full-account journey lose a third of their captions, and the sample stories lose their unused lines.
- The live walkthrough's captions and thoughts are about a third shorter, one idea each, with the story beats unchanged. Sign-in's link now reads "Create an account" in place of "Start for free", and "free" is named once per page (sign-up lead, Home note, FAQ limits). Short labels and buttons follow verb and object: "Confirm code", "Sign with initials", "Move project", "Show the problem", "Tour this page".
- No semicolons or dashes in the copy: sample and demo data, walkthrough captions, toasts, hints, proposal wording, and email subjects ("Invitation: Acme Dental, from Raj Patel"). The three sample stories open and close shorter, with what happened and what the client got. Sign-in no longer says "Start for free" in its lead line. The package description and README lose their slogan and "please".
- Shorter, plainer copy across the sample project, the FAQs, Contact, the help sheets and tours, sign-in and sign-up text, the assessment request, new-project hints, confirmations, the walkthrough's captions, and the invite, request, and check-in emails. The facts, limits, and retention periods are unchanged. The FAQ on changing your name now says the profile saves by itself.
- Sign-in and sign-up end with the shared footer of public pages in place of their own policy line.
- The sample project's contents are the Knowledge Center's "On this page" bar: it stays under the top bar, names the layer and card in view ("3 of 5 · EXECUTE / Updates", following the scroll) and opens the list of layers with their cards, replacing the sideways-scrolling row. On a wide screen (1420px and up) the same list stays open at the right of the page instead, as a Knowledge Center document's does. The sample project, the FAQs, and the legal pages share one footer of public pages (FAQs, Sample project, Cookies, Privacy, Terms, Service agreement) and the way back to neon1.tech, and the walkthrough's end card lists Cookies, Privacy, and Terms. On an iPhone those pages scroll as the document, so tapping the top of the screen returns to the top.
- The profile saves by itself. Name, title, time zone, menu and notices save a second after a toggle or list changes, and a text field saves when you leave it or after a minute without a change. Anything waiting also saves when you leave the profile or hide the page, a failure says so and offers Retry, and the Save button remains only for the phone and text consent, since saving a new number texts it.
- Home's Next step is two cards: Next step (how far each project is outlined, and Outline another project) and Request assessment (a muted intro, "I see you've outlined...", the note's prompt, the note, the projects, the button). The line under the note is fixed text; a problem with the note shows below it once the field is left, instead of replacing it, and a too-short note no longer repeats "A sentence or two". A free account no longer repeats its projects in Projects at a glance.
- Settings groups Organization, Your data, Something not working?, and Board stages under titled sections, with the organization's facts as labelled rows.
- neon1.tech's shared design now owns one type scale and one spacing scale (--fs-xs to --fs-3xl, --sp-0 to --sp-7, in rem). 1NEON inherits them and adds only portal-level steps. Every line names a step, the `--type` multiplier is gone, and a test fails when a size is written as a number. The app is about 10% smaller on a desktop, which is what 90% browser zoom used to show. Helper text is never larger than a card title.
- The open desktop menu shortens its rows with the window's height so the whole menu fits without scrolling down to about 700px high.

### Fixed
- On the sample project page: choosing another example cross-fades in Sentinel too (it was instant), the contents row shows each layer as a visible button and glides to its layer, and the top-left name is the portal's own mark and 1NEON, linking to the 1NEON entry page, on a phone as well.
- Text no longer stays enlarged after an iPhone is turned to landscape and back to portrait.
- One link rule in every look and mode, as on neon1.tech: a link that stays in 1NEON is underlined thinly at 55% and takes the full color on hover and focus, and a link that leaves is never underlined and nudges its arrow. The dark-only dimmed underlines and the sign-in and menu one-offs are gone; list-item titles and "Hide"-style text buttons follow the same rule.
- The Mini menu has a visible edge line on a phone and a stronger one on a wide screen, in light and dark; the phone's clipped drawer had hidden its own border.
- "Outside the US" shows in full in the State list in sign-up and Settings: the list is wide enough for it, and the city and state fields stack on a narrow card.
- Choosing Outside the US in sign-up, or in Settings, marks State and City and country with the required asterisk, since both are needed once it is chosen. State is also marked once a city is typed.
- Every link in Get to know 1NEON leaves the page with the outbound arrow, the sample project and FAQs included, and Contact's website link reads "Send a message" and opens the form on neon1.tech (/#contact?message=1).
- Outbound links are bold, never underlined, and in the page's own light or dark green in every look, as on neon1.tech; the arrow marks them and follows the same color.
- The top bar's mark, menu button, and wordmark share one center on whole pixels at every zoom level. The bar's bottom line is drawn inside its box so its content is an even 64px, and the mark's ink is 30px (the rings 32px) instead of 29px; before, the mark and the menu button sat up to 0.8px apart at some zooms.
- The 1NEON wordmark's capitals are centered on the top bar at every zoom level; they sat 0.5 to 1px high at 90% to 100%.

### Fixed
- Sign-up has its own address, /1NEON/?signup=1, however it is reached. "Start for free" on the sign-in screen opens it as a new history entry, Back returns to the sign-in screen and Forward to sign-up, and the link on neon1.tech lands on the same address. Arriving by the link, the way back to sign-in replaces the address instead of leaving the page. Finishing or restarting sign-up drops the query.
- Closing the phone menu starts in the frame of the tap and the rest of the page waits until the slide is over.

### Changed
- The help question "What can I upload?" gives the sizes and links to the terms of use for what not to upload, instead of repeating that list. Neo's portal guide is refreshed from neon1-corpus v0.51.4.
- "No account needed" is gone from the guided walkthrough's bar and page description. The call button reads "Book a 30-minute call" and the assessment is no longer called free in every line; "free" stays where it names the free account and its assessment. Neo's guide is refreshed from the corpus wording.

## v0.23.0 - 2026-11-20

### Fixed (audit, November 20)
- A bug report with screenshots reaches neon1: the API's role could send plain mail but not the raw message that carries attachments, so such reports waited in the table and never went out. The role now allows both (needs the infra apply on dev and prod). The sweep also logs why it failed.
- On a phone, the menu's organization picker is one icon box tall again, with even space above and below, instead of filling its 44px row and touching the line above. The rest of the row still takes the tap.
- Pages are centered with equal gutters on a wide screen (28px each at 1440), not pushed left with the spare room on the right.
- The search window takes the cursor, so typing goes in the box. Every window now puts focus on what asked for it, so a confirmation opens on Cancel and not on the destructive button.
- The page heading no longer shows a green box when a page loads.
- Past days on Home's calendar are readable on the light looks, the month is one tab stop with arrow keys between days, and an empty month is shorter. Layer hints, "set aside", and "report" meet 4.5:1.
- Touch screens get 44px buttons in the top bar, menu, and Mini rail. The two menu marks paint the same size, centered in their rows.
- An invoice's lines and hours fit a 320px phone.
- Notice emails open the item, project, or page they're about, not Home. The free account's final notice says "a final notice after three quiet weeks, deleted nine days later."
- The FAQ states a free account's file limits (10 files, 10 MB each, 50 MB in all), and the Files page says so where files go in. Start for free is described as available only while sign-up is open.
- A free account's Home has one right-column width and one gap between cards. Request assessment says why it is off, the single project is named instead of ticked, the outline tip no longer ends "and more", and counts read "1 project".
- A project's Overview keeps Measures and project level files in the right column, and its Edit button says what it edits.
- Small type (layer letters, notification count, chart dates, proposal codes) is on the type scale.

### Added
- Contact links to the contact form on neon1.tech, "Send me your case through the site", for writing out a need without an account.
- Home's Next step guides a project from first words to an assessment. It lists each open project with how far it's outlined (six parts: what it is, how it works today, what done looks like, who and what it touches, a measure, and timing and limits) and one tip for what would help most. Pick any or all of the projects (up to three), write a note, and request it. A project that could say more gets one last look first, which can be skipped. Anyone who'd rather talk first can book the 30-minute call from the same card.
- An assessment request is a saved draft. Requesting it saves the note and projects and locks the box; it goes to neon1 30 minutes after the last change, and never within an hour of the last email. Edit unlocks it and restarts the 30 minutes, and Withdraw stops it before it goes. A request edited after it went goes again as an update with everything as it stands. It can be edited and sent again as often as needed, so neon1 gets at most one email an hour per organization.
- Outline tips by email: when a project's outline is unfinished and nothing is waiting to go to neon1, its people get that project's top tips about 3 days after the last change and once more about 7 days after it, then nothing until something changes. On by default in a free account (from "1NEON Trial") and off in a client's (from "1NEON"), under Outline tips in the profile's Notifications. A free account's check-in holds them a day so the two never arrive together.
- Each project's Overview shows how ready it is for Execute, from 0% to 100%: the six outline parts, the assessment, options, and the decision. Each part says where to write it and where it goes once work starts (scope, the Verify checks, the Observe baseline and measure, the Normalize handover).
- The sample project starts with how it got ready: a Ready for Execute meter from the outline through the assessment, options, and the decision (60%, 70%, 80%, 100%), the six outline parts as that engagement wrote them, and a "From the outline" card at the top of Execute, Observe, and Normalize showing what each part became.
- "Get to know 1NEON" on Home links the sample project, the walkthrough, the demo, the FAQs, and (for free accounts) how free accounts work. Hide puts it away; the profile's Tutorial brings it back. The help sheet links the sample project and the walkthrough too.
- The sample data and the full walkthrough follow the outline. The demo's projects now carry believable outlines (most complete, two partly written, one just started), and the full walkthrough points out Ready for Execute after the project is created, when options arrive, and once she approves.

### Fixed
- Back, Forward, and reload return to where each history entry was left, however many steps back, even when the same page is in the history twice. Each entry's scroll is kept under its own key for this tab only, replacing the record kept per section; a new page opens at its top, and another tab of the same project keeps the scroll. The cookie notice lists the new item, and the website's scroll record too.
- The phone menu opens and closes without stutter: the page behind turns inert only once the menu has finished moving, instead of restyling the whole page in the frame it starts to move.
- Text fields are 16px on touch screens, so focusing one on an iPhone no longer zooms the page in.
- Contact gives the same working hours as the rest of neon1: Monday to Thursday 6pm to 9pm, Friday 6pm to 8pm, and weekends 8am to 8pm, Eastern time.
- Asking for an assessment can no longer flood neon1's inbox: requests are saved and emailed at most once an hour (see above). A call can be asked once a week; presses at the same moment or from a second tab send one call request, a retry after a lost reply gets the first answer back, and a call request whose email fails doesn't use up the week. The old cap of four a day reset at midnight UTC, which is the evening in the US.
- The walkthrough's mail viewer leaves out an email's dark-mode style block, which the page's policy refused.

### Changed
- Next step reads in the order of the ask: a short note on outlining, what the free assessment is, one line per project with Continue and a tip, then the note (required), the projects to include (chosen for you when there's one), and Request assessment. The request opens a last look listing what could still be added, with Submit request anyway; once submitted the request is locked with Edit and Withdraw, and the card says when it reaches neon1. A free account can also ask me to reach out for a call from the same card. A client's Next step stays simpler: the note, the projects, and the button.
- Help: Home's welcome tour and ? guide cover Next step and Get to know 1NEON, and a project's cover Ready for Execute. The FAQs answer what to do first in a free account, what an outline is, what Ready for Execute is, how to ask for the assessment, and whether a call comes first (it doesn't). Neo's guide is refreshed from the corpus branch docs/outline-readiness; regenerate it against the corpus release tag at release.
- An assessment request names its projects and needs a note, and neon1's email lists each project with what its outline still lacks.
- Needs you carries its count in its heading ("Needs you · 3 items"), and the separate line above it is gone.

### Fixed
- The menu's light/dark and Matrix/Sentinel switches no longer undo each other. Each switch kept its own copy of the look, so flipping the mode and then the family put the old mode back. Both now read the saved choice at every click and redraw together, and a slow change to light can't paint over a quicker pick made during it.
- The sample project switches between its three engagements in place: no page load, the scroll position kept, and Matrix's cross-fade (Sentinel changes at once). Back and forward still move between them.
- The sample project now applies the site's theme itself, so Neo's window has the right colors in Matrix dark, and a theme or mode change in another tab carries over at once.
- The sample project's top bar has the site's light/dark switch, like the other public pages, and its buttons keep to one line on a phone (there the bar shows "1NEON", Watch it, Demo, and the switch).
- Every theme change is painted from the one saved choice (family, mode, shared flag), read when the paint runs. The menu, the public bar, the sample project, the signed-in profile arriving, another tab, a page restored by Back, and a tab brought forward all ask for a repaint and can no longer paint an older pick over a newer one, however fast the switches are pressed.
- The sample project's title drops the Matrix prompt mark in Sentinel, which stays plain.
- The sample project and the walkthrough call the first call 30 minutes, the length of the free booking link, instead of twenty.

### Changed
- Desktop is 10% larger: at 100% zoom 1NEON now reads as it did at 110%, with type, buttons, fields, content widths, and dialogs scaled together (the 64px top bar matches neon1.tech). Phones keep their 15px base.
- A free account's Home arranges its cards in a grid: Next step beside Your free account on desktop, one column on a phone, 16px between every card.

### Changed
- Every email neon1 and 1NEON send uses one layout: a headline, a table of key facts, one action, and small print that says why it arrived and where to change that. The plain-text version has the same parts in the same order. It follows dark mode, stacks the table on a narrow phone, and carries a page language and title.
- Sender names say what the mail is: "neon1 Reach" (contact form), "neon1 Bugs", "neon1 Feedback", "1NEON Reach" (an important action in a free account, to neon1), "1NEON Trial" (other changes in a free account, and its check-in and closing notice), "1NEON" (a client's changes and invitations), "1NEON Billing" (invoices and payments), "1NEON Security" (sign-in codes and sign-in method notices), and "neon1 Alerts" (neon1's own copy of a client's changes). Dev puts "[DEV]" before the sender name and nowhere else. Cognito's codes come from "1NEON Security" through Terraform (`from_security`).
- Subjects say what happened, then who or where, and never carry the details: "Assessment requested — Kim Dental (NP-0002)", "Task added — FLOW-1 · Harborline", "Bug report BUG-2KNJ49 — Neo chat", "Contact message — Dana Kim (Kim Dental)".
- A free account's signup alert lists what they told neon1 (what they do, where, link, how they found neon1) as rows, and a change notice lists each recorded change under "What changed", instead of one long sentence.
- Asking for an assessment or a call sends one email to neon1 with a button to open the account; the contact, bug, and feedback emails have a button that opens a reply.
- Invitations, security notices, check-ins, and the closing notice reply to hello@neon1.tech, not the no-reply sender address.


## v0.22.1 - 2026-11-19

### Changed
- The free first call is 30 minutes: Home's Next step, the sign-in note, Contact, and the walkthrough say so, and Neo's guide follows the corpus.

## v0.22.0 - 2026-11-19

### Changed
- A free account's Next step asks for the free assessment, then links to booking the 15-minute call, instead of offering the assessment and the call as two separate requests. The sign-in note, the free-account note, the walkthrough, and the check-in email say the same.
- The walkthroughs, the preview, the sample project, and the free-account journey now follow three made-up engagements instead of one: a three-store retailer reconciling stock across its systems, a software company moving report workers to container tasks, and an architecture firm segmenting a new office network. Each has a rejected or set-aside option, a failed test, and an accepted limit, and the same names, hours, and prices appear on every page. `?scenario=` on the sample page and the playback picks one.
- The sample project shows real work: a stock exception report, a cost model, a canary and rollback log, an assistant evaluation, a network plan, a restore test, and an access review, each marked as running here or as an illustration, plus the figures its invoices come from.
- Not every proposal has three options: the sample shows one with two, one with a set-aside option, and prices that are fixed as well as estimated.
- A new project template, Networks and connected systems, starts with a sites-and-devices asset, a rule that guest and device traffic can't reach business systems, an outage measure, and a restore or failover check.
- The free-account journey follows a building-supply yard with an insurer's security questionnaire.
- Dev checks: the SMS tests follow the consent and destination-limit rules, the form-gate tests allow for a slow machine, and the walkthrough runner reads the shared mode and family settings and plays all three engagements.
- Profile notification checkboxes are 75% larger on touch devices and have a 44px tap target; desktop sizing stays compact.
- Neo's panel on unauthenticated 1NEON pages opens and closes from its bottom-left launcher; the demo also links back to sign-in above its policy links.
- On phones, the menu closes by sliding away or clipping to the Mini rail at a fixed width, avoiding row reflow during the transition. Focusing a text field keeps its label, described help, and form action above the keyboard together when they fit.
- The walkthrough's dark controls, narration cards, loading panels, chapter list, and thought bubbles use readable light text in Sentinel light mode; the mobile menu's Matrix and Sentinel toggle marks stay at their intended 14px size.
- Closing the mobile menu keeps its backdrop fading with the drawer, removing the flash of the page behind it.
- The menu family switch now uses the landing's Matrix rain mark and Sentinel briefcase mark, and a device-based account theme follows Sentinel by default.
- The 1NEON mark in the menu sits on the same visual centerline as the top-bar controls.
- The open menu now has the shared light/dark switch beside 1NEON and the Sentinel/Matrix switch beside neon1.tech. Sentinel is the site's default family, with light mode unchanged; choosing either axis carries across the site and portal.
- The desktop Mini rail uses the same compact width and icon alignment as mobile. In the expanded menu, the neon1.tech link stays on the left and the theme switch aligns with the mode switch; Report a bug and Feedback stay docked above the footer. Contact, FAQ, and walkthrough email and phone links use the same outbound arrow as other links, and open their handler without an extra browser tab.
- The profile no longer duplicates theme controls; its browser motion and menu preferences remain under Preferences.
- The 1NEON and neon1.tech menu marks center within their rows, from the viewport edge to each divider.
- “How free accounts work” uses the site's theme-aware outbound link style and opens in a new tab.
- The calendar month chooser uses organization-picker insets, keeps the current month pinned above the option divider and in chronological order, and places Previous and Next around the chooser.

## v0.21.0 - 2026-11-18

### Changed
- Matrix and Sentinel keep separate light or dark modes, with the four named looks shared with neon1.tech.
- Profile saves preserve the selected family, and profile and Contact navigation keep the All clients context.
- Email and text preferences remain side by side and scroll on narrow screens.
- Neo's mobile panel follows the app frame and Mini rail, grows its question field, and closes when another portal control is used.
- The landing theme switch chooses Matrix or Sentinel without changing light or dark mode. Mode switches say “light or dark.” Existing saved preferences remain readable.
- Matrix has Awake (light) and Plugged (dark). Sentinel has Providence (light) and Desert of the Real (dark), with a leaf-green palette based on #39AB56 and still presentation.
- Site and 1NEON public screens share the family and mode. The profile uses the same four names, and an unrelated profile save preserves the landing's family choice.

## v0.20.1 - 2026-11-17
- Dev passkeys belong to dev.neon1.tech, so a device no longer offers a neon1.tech passkey to the dev site or a dev one to production. Production is unchanged.

## v0.20.0 - 2026-11-17
- Report a bug, Feedback, and neon1.tech in the menu are links like the front page's: the theme's green, plain in awake, and in the dark underlined in a dulled green that turns full on hover, focus, or tap.
- The neon1.tech row lights like the 1NEON mark row: a sharp-edged band a menu row tall, in the Mini rail and the open menu alike.
- The neon1.tech row's text is bold like the 1NEON name.
- The neon1.tech row's text is the theme's green, as the 1NEON name above it: dark green in awake, matrix green in matrix.
- Opening the menu from the Mini rail no longer nudges its content 4px right: the open menu uses the rail's side padding, so icons, the mark, and the picker stay put as it widens.
- While the menu opens, a long organization name stays on one line in the picker (ending in an ellipsis) instead of wrapping out of its box.
- The organization picker's border is drawn over the menu behind it, exactly like the icon boxes', in awake and matrix.
- The open menu's organization picker keeps its place and space when the menu is taller than the screen (it was squeezed 6px tighter), so it matches the Mini rail's organization box exactly.
- The organization picker follows the menu's rhythm: an icon box tall, the same space above and below as between rows, and the icon boxes' border (gold only in All clients), and their corner. Its arrow is the site's drawn one in the accent, turning down as the list unrolls.
- The organization picker is as tall as a menu row, with the space above and below it that the Feedback box has to the rule under it; the Mini rail's organization box gets the same space.
- The "All clients · read only" banner is the top bar's height, so its bottom edge meets the menu's line under the 1NEON mark; on a phone the text wraps to two lines instead of overflowing.
- Switching from dark to awake, on the public screens and in Settings, is slow like eyes taking the light after the dark: the light screen comes up over the dark one in a long ease-out. Going dark stays quick. Reduced motion changes at once.
- With the Mini rail on, Neo's window sits in the content space: the gap to the rail matches the gap to the screen's right edge.
- In the dark theme the chosen menu row has a stronger halo, so chosen layers read apart.
- Neo's mark is the site logo's eight arcs, as on neon1.tech. The neon1.tech menu row's mark is the size of the other menu icons, with no fill.
- The neon1.tech row shows the site logo's mark in a round border, in the theme's logo green.
- The menu has a new order: your profile ends the Organization group, under Contact neon1, so it shows on the first screen and isn't mistaken for Report a bug. Report a bug and Feedback form their own untitled group under a rule, and neon1.tech sits last, centered with the bottom bar.
- Two edge to edge rules sit exactly on the top bar's bottom edge (under the 1NEON mark) and the bottom bar's top edge (above neon1.tech). The other rules stay inset.
- A group's name (Layers, Organization) sits in the middle of its rule, which parts around it as the menu opens and closes over it as the Mini rail returns.
- The Mini rail and the open menu follow each other row for row as either scrolls; opening or closing starts on the row at the top of the other. The default menu (no rail) always opens at its top.

## v0.19.0 - 2026-11-17
- The menu and the Mini rail no longer show a scroll bar in any theme; the page's own content keeps its bar.
- The Mini rail keeps its place when Settings, Contact neon1, or your profile opens, and after the full menu closes, instead of jumping to the top.
- The Mini rail answers a tap while the page is still coasting from a swipe.
- Every row of the Mini rail has the same 40px width with equal space either side of its icon, so the highlight on Home, the 1NEON mark, neon1.tech, and your profile sits evenly. The rail is 4px wider on a computer and 5px wider on a phone to make the room.
- Files has three placement levels. Organization level is the catch-all and shows no layer to pick. Choosing a project adds "in" and its layers, with Project level at the top for files that belong to the project as a whole. Files lists the levels as filters, shows where each file sits, and a project's overview lists its project level files. **Move** on a file re-files it between levels, to another project, or to another layer, later; the file's bytes are never touched, and a file answering a request stays with its project. Existing files keep their placement, and older organization files simply stop showing a layer, so nothing is changed or deleted.
- Insights puts the same gap above "How these are counted" as between the charts.
- Each section of the app (Settings, Contact, Documents, one project, and so on) keeps the scroll position you left it at. Moving from a scrolled Settings to Contact opens Contact at its top the first time, and returning to Settings puts you back where you were. This lasts for the tab, survives a reload, and is cleared on sign-out; a link to a spot on a page (#item-...) still goes to that spot. Works on desktop, phones, and iPhone, where the page body is what scrolls.
- Sign-in and create account in the dark theme no longer show the rain's grid, text, and pause buttons, which met the report and feedback links in the corner. The rain still follows the choice made on the landing page.
- "Feedback" sits beside "report a bug" everywhere it appears: the corner of sign-in and create account reads "report bug \ feedback" ("report" a plain muted word leading both, a bug before "bug", a speech bubble before "feedback"), the menu has a Feedback row under Report a bug, and the profile and Settings have a Feedback button beside Report a bug. Each opens neon1.tech's feedback page in a new tab.
- A feedback route takes comments, complaints, concerns, and suggestions from that page: a kind, where it is about, what they wrote, and an optional email, with the report form's gates. It mails feedback@neon1.tech with a reference (FDB-) and no screenshots.
- The report-a-bug and feedback forms have more gates. The site's policy loads nothing from outside neon1.tech, so a hosted bot check is not used there; instead the page asks for a one-time challenge when it opens (`GET /form-gate/:form`), solves a small proof of work in the background, and sends the answer with the form. The server refuses a send with no challenge, a made-up, wrong, stale, reused, or other form's one, or one answered faster than a person fills a form. Both routes also take JSON only, cap the body at 16 KB, accept a post only from neon1's own origin when the browser names one, drop control and direction-override characters from what was typed, and keep the page, theme, and window fields to the shapes a browser sends (the page only if it is a neon1.tech address).

## v0.18.0 - 2026-11-16

- Sign-in and create account carry "report a bug" in the page's bottom right corner, centered on Neo's button with its right edge on the theme switch's, as on neon1.tech's footer, and no longer in the links inside the form. In the dark theme the rain controls sit one row above it. The bug mark's gap to the text is the arrow's gap to the text, everywhere.
- Neo's 1NEON guide takes in the corpus's new hours (Monday to Thursday 6pm to 9pm, Friday 6pm to 8pm, weekends 8am to 8pm, Eastern) and "a few clients at a time", and the Engagement links, read from neon1-corpus v0.48.0.
- The interactive demo's landing has the sign-in's top bar (the neon1 logo on the left, the theme switch on the right) and opens in the awake or matrix theme you chose on neon1.tech. Neo sits at the bottom left there, and at the bottom right once you pick a person.
- The report form's "Where" list includes "1NEON live walkthrough".
- **Report a bug** in the menu, on your profile, in Settings, and under the sign-in links, in the demo too. It opens the site's report page in a new tab, on dev from dev and on production from production, and each takes its neighbours' look.
- Dropdowns show their focus border from the moment they are pressed or opened until focus leaves, and show the hand pointer over the whole box. The arrow uses the same heavier stroke as the neon1 site. Neo's links that leave the app open in a new tab with the northeast arrow. Dropdowns carry a brand-colour rule under their placeholder, and open folds under their header. Report a bug's mark is centred on the line and the outbound arrow is drawn exactly like the site's.
- The profile, Settings, and Contact show two columns on a wide window and one below about 760 px.
- On the profile, a changed theme or menu style says "Showing this now. Press Save to keep it.", the menu style previews at once, and leaving without saving puts both back.
- Links from 1NEON to the site are paths, never the production address, and a test fails the build on a new hardcoded one.
- The API names its SES configuration set when it sends mail (`SES_CONFIGURATION_SET`, set by Terraform to each environment's own). The sending identity's default set is production's, which dev's role may not use, so mail sent from dev was refused.
- Email shows times in the reader's own zone with UTC beside it, such as "Nov 15, 2026, 8:25 AM EST (13:25 UTC)". The zone is an IANA name from the browser, so daylight saving and leap days follow the calendar; the abbreviation flips between EST and EDT on its own. The contact form's mail to neon1 reads in New York time and shows the sender's local time. Anyone without a saved zone reads in New York time.
- Email now says who it is from by what sends it: "1NEON" only for the portal, "neon1" for the website (contact form, use-case requests, bug reports, from `requests@` and `bugs@` on notify.neon1.tech), and "neon1 alerts" kept for system mail. In dev the sender and the subject both start with "[DEV] " (replacing "1NEON dev"). Subjects carry one short tag and don't repeat the sender: `[request] Workflows · Dana`, `[bug] BUG-ABC123 · Neo chat · …`. Bug reports go to bugs@neon1.tech (set as `BUG_TO` in both environments; the API falls back to hello@ when it is unset).
- The profile has a Time zone setting; the browser's zone is saved at the first sign-in.

## v0.17.1 - 2026-11-16

- Switching the public screens to the dark theme, the bar's logo and Neo's button ease up smoothly to full brightness once instead of flickering, as on neon1.tech; the 1NEON mark and the other green parts keep their flicker.
- Dark theme: text is off-white with green kept for headings and links, links are underlined in running text, and fields and focus rings are easier to see.
- Dark theme: dropdowns, menus, and other controls now follow the dark theme.
- The site's report-a-bug form has a backend: `POST /1NEON/api/bug` mails hello@ with a reference id, and `POST /1NEON/api/bug/:ref/image` takes up to three PNG or JPEG screenshots (3 MB each, checked by their first bytes). Screenshots are kept under `t/_bugs/<reference>/` in the private, malware-scanned documents bucket and are never deleted. The report email reads like a tracker's issue (a left-aligned table of reference, where, time, reporter, page, theme, browser, and window, then what happened), with the screenshots shown inline and attached once the scan passes: a report with screenshots goes out within a minute or so of the scan, at most 15 minutes after it was made, with any screenshot that didn't scan clean named instead of attached. The form has the contact form's hidden field and hourly and daily limits.

## v0.17.0 - 2026-11-16

### Added
- New walkthrough, **From free account to client** (`/1NEON/live?play=free`): a made-up florist starts a free account, writes down a project, keeps the account 30 more days, and asks for an assessment; Pradeep reads the request, asks a question in her project, and promotes the account to a client from Potentials. The FAQs link it.
- Every walkthrough's sign-in now reads exactly as the real one: the site's awake or matrix theme, "New here? Start for free.", **Start for free** opening the real create-account form, and "Try it yourself · Or see how it works" under the panel.
- The walkthrough's pretend mail window names whose inbox it is, not always Maria's.

### Changed
- The privacy and data policy and the terms read from neon1-corpus v0.47.1: a suspended free account waits for review instead of being deleted, and Keep it adds 30 days. Neo's guide reads from the same release.
- Create account says what a free account holds before anything is typed, on one quiet line under the heading: up to 3 projects, kept 30 days after the last change. The numbers come from the same limits the API enforces.
- Create account's note under the optional fields ends "You can add these later." It stays on one line on a wide screen; narrower, that whole sentence moves to the next line rather than breaking mid-sentence.
- "How free accounts work" under Create account does the same: on a phone it moves to its own line whole instead of splitting.
- Sign-in and create account both end with "Try it yourself · Or see how it works": the demo and the guided walkthrough, side by side.
- Create account on a phone shows a faint horizontal line between the needed fields and the optional ones, the same line the wide layout runs between its two columns.
- In the light theme, "I agree to the terms of use" reads in the page's text color with the link in the brand green; the link had been pale green on white.
- **Keep it 30 more days** adds 30 days to the date already shown, so pressing it early no longer gives fewer days. It's still offered once.
- Deleting a free account happens in two steps. Its people are shut out at once; everything else goes a few minutes later, once any request or upload link already under way has run out. Pressing Delete says so, and Potentials shows "Being deleted" until it's done.
- Suspended free accounts are never deleted by the 30-day clock. Potentials lists them first, with how long each has been suspended, until neon1 resumes or deletes them.
- Potentials counts files (and their size) the way the file limit does, trashed projects included, and shows the date a quiet account would be deleted.

### Fixed
- A deletion keeps a record of everything it has to remove until every step is checked, so a pass cut short resumes from that record instead of from whatever rows are left.
- A quiet account's deletion checks every condition again on a fresh read (a hold, a suspension, a keep, or a change since the daily pass), and a change that lands while requests drain cancels it.
- Free-account limits (projects, items per project, files) hold under simultaneous requests: only one of several creates racing for the last place lands, and the others are asked to try again.
- On a phone, opening Neo or tapping its box no longer moves the page behind it.

## v0.16.3 - 2026-11-16

- On the sign-in and create-account screens, the space from the policies to "Or see how it works" now matches the space below it, with the line between them halfway.

## v0.16.2 - 2026-11-16

- The sign-in's Continue button takes the neon flicker with the other green parts when the theme changes.

## v0.16.1 - 2026-11-16

### Security
- The origin lock is on in production. neon1.tech sends the API's secret header, so requests to the API's own AWS address are refused.

## v0.16.0 - 2026-11-16

### Added
- A free account's Home shows the date it's kept until, with **Keep it 30 more days** (once) and **Download a copy**.
- Sign-in and the public pages (FAQs, Cookies, Privacy, Terms, agreement) follow neon1.tech's light or dark look, with the site's bar and a sun/moon switch, and move between each other with one short cross-fade.

### Changed
- Sign-up takes one name, a website as typed (never visited by the server), any US town, and places outside the US.
- Sign-in reads "Sign in to your 1NEON account. New here? Start for free." The FAQ says how to start a free account.
- Phone: the Menu tab always sits at the far right of the bottom bar.
- Legal pages and Neo's guide from neon1-corpus v0.46.2.

### Fixed
- Deleting a free account reaches its trashed projects and their files, stops without deleting anything else if a file or sign-in can't be removed, and finishes on the next daily pass. Each deletion leaves a receipt with no content.
- A free account being deleted can't be promoted, and a promotion or change that lands first stops the deletion.
- A free account's file limit counts files in trashed projects.
- A reminder the mail service refuses doesn't move the deletion clock; it's sent again the next day.

### Security
- The API can refuse requests that skip CloudFront (a secret header, off in production for now), and visitor addresses come from CloudFront's own header instead of one a caller could write.

## v0.15.1 - 2026-11-16

### Changed
- Sign-up: the organization's name is optional for **Something else**. Without one, the account is named for the person.
- Opening 1NEON from neon1.tech is one smooth fade.
- Legal pages and Neo's guide from neon1-corpus v0.46.1.

## v0.15.0 - 2026-11-15

### Added
- **Next step** on a free account's Home: ask neon1 for an assessment or a call, with an optional note.
- **Contact neon1** in the menu for every account: email, call or text, a booked call, and hours.
- "How did you find neon1?" on sign-up and the site's contact form, shown on Potentials.
- **Motion** on the profile: **Smooth** or **Reduced**, kept in this browser.

### Changed
- Sign-up asks "Which describes you best?" in place of "Organization / Area"; individuals give no organization name. Website and city are optional, with city and state as separate fields.
- Stronger form checks on sign-up, the contact form, Settings, and invites: a real mail domain that isn't a temporary mailbox, a first and last name, a website that answers, a real city in its state, minimum lengths, and no junk. Each problem shows under its own field.
- Required fields carry a green asterisk instead of "optional" labels.
- Smooth motion on one timing shared with neon1.tech: dialogs, menus, messages, folds, and sign-in steps ease in. Reduced motion turns it all off.
- Dropdowns have more room for their arrow; in Chrome and Edge, neon1's arrow turns toward where the list opens.
- Sign-in code emails start with "Your 1NEON sign-in code is …", so mail apps can offer one-tap copy.
- Sign-up fits on a wide screen in two columns, opens without a blink, and its wording says what the portal does.
- The contact route takes neon1.tech's new topics.
- Each production release also brings dev up to date.
- Legal pages and Neo's guide from neon1-corpus v0.46.0.

## v0.14.0 - 2026-11-15

### Added
- **Free-account sign-up opens in production** with the real Cloudflare Turnstile keys (`signup = true`).
- Sign-up asks where the business can be seen: its website or a public page (Google, Yelp, LinkedIn), or the city and state it's based in. One is required. Potentials shows them, any admin can change them in Settings without confirming it's them, and Home asks an organization's own admins for them until one is added (clients invited before this included). The demo's and live playback's sample organizations have places.
- The sign-up form links the Knowledge Center's "Free 1NEON accounts" guide.
- Each release's changelog entry is published as its GitHub release.

### Changed
- Sign-up and the new account's welcome line invite people to write down what their project needs, without advertising file uploads (still allowed within the limits).
- The operator page for prospects is now called Potentials. On a phone its four actions sit two by two, and "Promote to client" is now "Promote".
- The sign-up route's own throttle (1 a second, burst 5) is back, now that the deploy role may set up API log delivery (neon1-aws-infrastructure).
- Cut wording that repeats a table, list, or linked page.
- Legal pages and Neo's 1NEON guide come from neon1-corpus v0.45.0 (terms 1.5 and privacy 3.2, with free accounts and the website-or-place field).

### Fixed
- Production's outbox alarms no longer go off for dev. Both environments sent their outbox numbers to the same CloudWatch metric, so dev's stuck test emails set off the production alarms three times on 2026-11-15. The numbers now carry an `Env` label, and the production alarms watch `Env=prod` only.
- Notifications to @neon1.tech addresses (the operators) are allowed to send. SES refused them because it also checks the recipient's identity when it's verified in the account, and the API's role only covered notify.neon1.tech.

## v0.13.0 - 2026-11-15

### Added
- **Sign-up for prospects.** Visitors can make their own 1NEON account from the site and add their projects' needs and files before any call. The emailed code proves the address before anything is saved. A new account is a limited prospect: at most 3 projects, 50 items in a project, and 10 files (documents and pictures only, 10 MB each, 50 MB in all, malware scanned), and no inviting, signing, approvals, proposals, billing, Neo, or texts. neon1 joins each prospect's organization, so Pradeep hears about every sign-up, project, and file.
- Sign-up guards: an invisible Cloudflare Turnstile check, a hidden field, a minimum fill time, limits per address, per email, and per day, an API Gateway throttle on the sign-up route, and a switch that pauses sign-up. Unconfirmed sign-ups lose their sign-in account after a day. Sign-up stays off in production (`signup = false`) until the real Turnstile keys are in.
- Prospects page for neon1: who signed up, when, last change, projects, and files, with Promote to client (the next N1 client ID, limits lifted), Keep, Suspend, Resume, and Delete.
- Quiet prospects: kind check-ins after 7 and 14 days without a change, a final notice at 21 days, and deletion of the organization and its files on day 30, unless neon1 keeps it. Any real change restarts the clock. Clients are never deleted.
- Change limits for everyone (300 an hour, 2,000 a day per person; prospects 60 and 300), so no one account can run away with the portal.

### Fixed
- On an iPhone, the walkthrough's view of the portal drew its top bar partway down the page, over the cards, with an empty band above the page title. The bar now sits right under the walkthrough's narration, as it does elsewhere. The interactive demo (/1NEON/demo) had the same gap under its notice bar, now gone too. The walkthrough check now fails if the bar drifts from under the narration.
- The first chapter of a walkthrough says "Sign in to Home" instead of "Sign in", since it shows Home too.
- On a phone, a walkthrough scrolls a row that runs past the screen's edge (a project's tabs) to bring what Maria taps next into view, instead of her cursor drifting off screen to reach Execute.

### Changed
- **The demo's payment page looks like a real checkout.** Pay in the demo and the walkthroughs opens a stand-in laid out like a hosted payment page: who's paid and how much, the email, card details (with a one-tap test card) or a bank and an account, then Pay, a moment of processing, and a receipt with the way back. It still says it's a demo, and no money moves. The walkthroughs pay the deposit and the final invoice through it.
- Password managers recognize the sign-in's email field, so they offer the saved email and passkeys.
- **Remember me keeps the email filled in.** Ticked, the email you signed in with is saved on this device (`1neon.email`, listed in the cookie and storage notice) and filled in next time; unticked, it's cleared.
- Shorter, plainer wording in the README, docs, errors, emails, and walkthrough captions.
- The terms (1.4), the privacy and data policy (3.1), and the cookie and storage notice come from neon1-corpus v0.44.0.
- The sign-up route's own API throttle is left out for now (the deploy role can't change the API stage yet). Sign-up stays closed on prod, and the app's own limits still apply.

## v0.12.0 - 2026-11-15

### Changed
- **The privacy and data policy, the cookie and storage notice, and the terms come from neon1-corpus.** `node scripts/legal.mjs <ref>` copies them at a pinned corpus ref, so /1NEON/privacy, /1NEON/cookies, and /1NEON/terms match the Knowledge Center word for word. The privacy page becomes the privacy and data policy (edition 3.0): the contact form, Stripe payments, upload scanning, signatures, log periods, a retention table, the test environment on generated data only, downloads, deletion, client systems, and incidents. The terms catch up with the corpus (Download everything, the business address).
- **Contact form counters expire.** The per-sender hourly and daily counters behind the neon1.tech contact form's limits now expire a day after their first count (DynamoDB TTL), instead of staying in the table.
- **Dev runs on made-up data, never a copy of production's.** `apps/api/src/dev-sample.ts` empties dev and fills it with fictional organizations, people, projects, invoices, payment records, and one harmless file; the production-to-dev copy (`scripts/dev-data.mjs`) is gone. Dev still admits and mails only neon1's own people. For payments, dev takes Stripe test-mode keys only, so checkout, bank transfers, and webhooks can be tried end to end with test numbers; a live key on dev turns online payment off.
- **The board says what's open and what's finished.** A closed project shows "Closed" and the day it closed instead of its last health, so finished work never reads "On track". All clients counts each organization's projects as open and closed (it used to call every one "active"), and its introduction says it shows open and closed projects, archived ones left out. The project list and a project's page do the same.
- Cards and the project list say time in a stage in words ("4 days in Build", "new today"), not "4d".

### Fixed
- An invoice that asks for exactly what an issued deposit or final invoice already asks for (a double click, or a second request) can't be issued; the draft says which invoice already covers it.
- A credit can't be more than what's left on the invoice it reduces, alone or added to other credits, so a refund never exceeds what was invoiced. The closing refund credits the invoice with the most room and says if more is owed back on another.
- Two approvals sent at the same moment from two tabs no longer make two decisions (and two deposits): one is recorded and the other is told. The same holds for two hand-recorded payments on one invoice, which could together have come to more than was owed.
- **Download everything** is marked partial, with the reason, when a file arrives shorter or longer than 1NEON's record of it, or when a project is added, edited, or moved to Trash while the export runs. It used to call such an export complete.
- Two exports running at once in two tabs no longer delete each other's files: each builds in its own folder, and the leftovers of an export whose tab closed mid-way are cleared later without touching one still running.

### Tests
- Twelve commercial scenarios each have tests: revised terms keeping the signed ones, deposit share changes, duplicate drafts, late, failed, and pending bank transfers, cancellation after a deposit, refunds, a changed decision, two tabs at once, a client leaving, and Quick fix. Edited Word copies are tested to only suggest changes for neon1 to check, to never change signed terms, and to list what they couldn't match.

## v0.11.0 - 2026-11-14

### Added
- **A deposit share per option.** An option says how much is asked up front: the usual 50%, or what the client agreed (20%, or nothing). The proposal, the approval, and every deposit invoice follow it, including a second deposit draft made while the first is still a draft.
- **Revise terms after approval.** neon1 drafts revised terms from the approved option; the card says what changes ("Deposit up front: 30%, was 20%"), they go out in the next revision, and the client approves them in place of the original. Money already invoiced counts toward them, so only the difference is drafted.
- **Edited proposal copies.** A Word file carrying a proposal's ID (edited in Word, Google Docs, or Pages) is asked about on upload. Kept with that revision, it shows what changed word by word, maps each change to the option field it belongs to (deposit share, title, description, timeline, hours, result), and applies the checked ones, to a shared option directly or to revised terms for an approved one. Changes that fit no field are listed to answer by hand.
- **Option history.** Each option shows when it was added, issued in each revision, approved and signed (with the signed name and reason), replaced, revised, invoiced, and paid.
- **Pay from 1NEON.** The Pay button shows in neon1's own organization too, and neon1 can copy a client's pay link to send.
- Copies of what you sign (approvals, changes, the agreement, handovers) reach you by email and in the bell; billing in neon1's own organization reaches neon1.
- **Quick fix, for small jobs.** A project template for a fix of a few hours: neon1 sends one quote (a fixed price, or hours at a rate never billed past the most hours quoted) with **Quote and issue**, the client sees **Approve the quote** and signs once with nothing up front, then accepts one step, "Fixed and shown working", and neon1 prepares the one invoice. A first-time client signs the service agreement in the same dialog, as its own record. The card moves to Build on approval and to Hand over on acceptance, and notices say "Quote". Records, signatures, and invoices are kept like any project's.
- **A complete export.** Download everything now also holds projects in Trash, every comment, and the activity history, plus manifest.json listing every file with its size and SHA-256 checksum. The zip's name ends in -complete or -partial, README.txt's first line says which, and Settings lists anything missing with the reason. In Chrome, Edge, and Firefox the zip is built on disk as it goes, so a large export doesn't fill memory; elsewhere, an export over 1.5 GB asks first.
- Moving a project back to Decide or before once an option is approved asks for a reason, and Next step says when the board is behind what's been done ("An option is approved: move to Build").

### Changed
- Dev can hold a copy of production's data: `node scripts/dev-data.mjs --yes` (admin profile) replaces dev's table and documents with production's, leaving out queued messages, sessions, and sign-in links. Because that copy holds real clients, dev now admits only neon1's own people, sends mail only to them, and creates no dev accounts for anyone else.
- One way in for newcomers: the sign-in page offers "New here? See how it works", the guided walkthrough, and the sample project and demo are offered from it.
- The bakery's proposal says Instagram messages stay manual for now because automating them costs more than it saves for about six orders a night, not that they can't be read.
- Pay says it opens Stripe's hosted payment page.
- Proposals, previews, invoices, and documents open in a new tab.
- The export's decisions.csv says each decision's deposit share.
- Money boxes show a $ sign, the deposit box a % sign; new invoice lines come filled in from the approved option and can be changed or added to, with a running total.
- Forms and dialogs have even spacing between fields and buttons; date boxes keep their width on phones.
- On phones, the box being typed in, and the line being typed in a long one, stays above the keyboard as it wraps; scrolling away to read is left alone until the next keystroke. Dialogs stay in the part of the screen that's showing, and a panel's name and Close stay at its top.
- A typed signature has to read as the signer's name.

### Fixed
- On dev, where files aren't scanned, uploads are ready right away (marked "not scanned (test site)") instead of waiting on a scan that never runs. Anywhere scanning is on, a scan that hasn't finished after 30 minutes now fails the upload, where it used to wait six hours.
- On iPhone browsers (DuckDuckGo included), the strips above the top bar and below the tab bar are solid, so nothing scrolls by under the browser's own bars.
- An option panel no longer runs under the browser's top bar, out of reach of its Close button.
- **Check invoices** under Next step goes to the invoices again when pressed a second time.
- A new deposit draft no longer replaces a typed amount with the 50% suggestion.
- In the walkthrough, the deposit is due in 15 days, as on every invoice.
- A one-step handover no longer says "all 1 steps".

## v0.10.0 - 2026-11-13

### Added
- **Download everything.** An organization's admins can download a copy of all of it from Settings, any time, without asking neon1: one zip with every project's records, decisions and signatures, proposals, invoices, payments, and handover steps as JSON and CSV, every uploaded file as uploaded, and a README saying what each file holds.

### Changed
- Maria's bakery, in every walkthrough and the sample project, is re-estimated to match the Knowledge Center's proposal: account setup and discovery follow-up, training for each person, and two weeks of go-live support are now listed. Her chosen option is 22 to 28 hours, and the work took 24.5 hours.
- The privacy policy (edition 2.2, November 13) says which records a deletion request can't remove: signatures, issued invoices, and payments stay locked for seven years, and the rest is deleted with a written note of what remains.

## v0.9.0 - 2026-11-13

### Added
- **Change the decision.** After an option is approved, the decision maker can still choose another one, until the handover is accepted. The change asks why, shows what it replaces, what was already invoiced, the hours already logged, and the deposit asked now, and is signed like an approval. Nothing is billed twice: money invoiced for the earlier option counts toward the new one, an unissued deposit draft for it is replaced, and if what was invoiced comes to more than the new option can cost, accepting the handover drafts a credit for the difference. The earlier decision stays on record, marked replaced, with the reason on the new one. A replaced option can be chosen again once neon1 confirms it in the next revision. Everyone who follows decisions is told.
- Archive a project from the project list or the timeline, behind a quiet menu at the end of each row.
- A question before archiving a project or deactivating a person, saying what happens and how to undo it.

### Changed
- The walkthrough's narration sits in a band under the controls, above the page, so it never covers what's happening. Every walkthrough plays about 15% slower, and Maria's thoughts wait until the narration has had time to be read. Each says its new length: the preview about three minutes, the whole story about 17, and a chapter on its own a few minutes.
- The bakery example and the demo carry prices worked out from their hours, with a deposit and a final invoice.
- A project's stage says how long it's been there in words ("Decide for 4 days", "since today"), not "0d".

### Fixed
- On phones, the walkthrough's Start and end cards are centered on the screen.
- In DuckDuckGo on iPhone, the strip under the browser's toolbar no longer shows the page scrolling under the tab bar.
- Checkboxes keep their size: the consent box when signing was stretched across the dialog, squeezing its words into a narrow column on phones.
- A pressed link styled as a button, such as **Compare options** under Next step, kept a readable label.

## v0.8.0 - 2026-11-13

- `infra/envs/dev`: a dev backend for dev.neon1.tech/1NEON with its own Cognito pool (auth-dev.neon1.tech), table, and buckets; no texts, no malware scan, and a one-day lock on test records. The `dev` workflow ships the API and app there; `dev-sync` keeps the `dev` branch following main.
- Modules take a `boundary` (api, storage) and `retain_days` (records); production keeps its values. Sign-in code emails link to the environment's own portal, and contact form mail sent from dev says "[dev]" in its subject.

## v0.7.1 - 2026-11-13

### Fixed
- The emails shown in a walkthrough no longer make the browser log dozens of refused styles. Nothing looked wrong on screen: the styles were applied a moment later, as intended, but each one was first refused by the site's content policy as the email was read.

### Changed
- The walkthrough check that gates every release now applies the same content policy neon1.tech sends, so anything the live site would refuse fails the check before a release.

## v0.7.0 - 2026-11-13

### Added
- An option's price is now one of two kinds, and says which. A **fixed** price is the whole price for the work described. An **estimate** is a range of hours at an hourly rate: you pay for the hours worked, and the total never passes the high end unless you approve a change first.
- **How this adds up**, under every price: the work behind it line by line with the hours each piece should take, the expected total, and **When you pay** (the deposit at approval and the rest at handover). The approval restates the price, what kind it is, and when you pay before you sign. The proposal and its Word copy print the same breakdown.
- Each option says why neon1 recommends it, or when it's the right one to pick.
- **Hours**, under Execute: every entry neon1 logs, with its date, what the time went to, and how long it took, beside a bar showing the hours against the estimate and what they come to so far. Hours past the high end are listed and not billed. Only neon1 adds entries, and an entry stays as logged once an invoice bills it.
- An invoice for hours lists each entry it covers, so its total can be checked against the work, and the line that subtracts earlier invoices names them by number.
- Two walkthrough chapters, **Pay the deposit** and **Pay the final invoice**, so the full story shows both invoices and how each was worked out.
- A bank payment (ACH) shows on its invoice from the day it's started: "bank payment clearing", with the amount and the date. While it clears, **Pay** is gone and the invoice isn't counted as overdue, so nobody pays twice. If the bank refuses it, the invoice says so, is open again with **Pay again**, and both sides are told the same day. Before this, an invoice looked unpaid for the days a transfer took, and a refused one left no trace the client could see.
- When an estimate's hours come to less than the deposit, accepting the handover drafts a credit for the difference against the deposit invoice, so the refund the service agreement promises is on neon1's list to issue and not left to memory.
- **Accept the handover**: once every handover step is done, the decision maker accepts all of them with one signature. Each step is still signed for, and an accepted step stays done.
- **Needs you**, on Home, now lists invoices to pay (with the due date, overdue first), drafts for neon1 to issue, and a handover ready to accept.
- In the interactive demo and the walkthroughs, **Pay** opens a stand-in for the payment page that says no money moves, and lets you pay by bank or card to see each outcome. In the demo you can also play the bank and clear or refuse a transfer.
- FAQ answers: whether a price is fixed or an estimate, where the hours worked are listed, what happens if the work needs more or fewer hours than estimated, what happens if a bank payment doesn't go through, whether you get a receipt, whether paying by card or paying late costs more, and what to do if an invoice looks wrong.

### Changed
- The service agreement is edition 2.0. Its Paying section says how fixed prices and estimates are billed, that a deposit counts toward the final invoice, and that any difference is refunded if the work comes to less than a deposit paid. An organization that signed edition 1.0 signs 2.0 before its next approval, and its earlier signature keeps the text it was given.
- Deposits: half of a fixed price, or half of an estimate's low end. The final invoice on an estimate is the hours worked, less earlier invoices.
- Maple Street Bakery, the fictional client in every walkthrough and on the sample page, is rebuilt as one consistent example: a team of eight taking orders by email, voicemail, and Instagram; limits found before any option was written; three options priced as estimates with the hours behind each; a dry run on a past week of real orders; 21 hours logged against an estimate of 20 to 24; and a deposit and a final invoice that add up. Every figure is illustrative.
- The interactive demo offers an estimate beside a fixed price to choose from, and its project in progress shows hours, a paid deposit, and an open invoice worked out from those hours.
- The full story is 14 chapters and says about 13 minutes.
- **Next step** tells a client who has the work: "Build is with neon1. It's done when: all milestone tasks done. Then neon1 moves the project to Verify. Nothing needs you right now." It used to tell the client to move the project themselves. Moving a stage from Next step is offered to neon1.
- "Handoff" reads "handover" everywhere, and a finished step no longer offers its own signature beside the one that accepts them all.
- An email about an invoice or a payment opens that invoice, with **See the invoice**, where it used to open Home.
- Notices about payments name the payment page as their source, where they used to say "Someone".
- Progress counts skip records: hours, invoices, payments, decisions, and updates are never counted as work to finish.
- The interactive demo's history reads in order: each project was created before the stages it has passed, its proposal was issued the day it reached Decide, and each project's health says who assessed it and when.
- A walkthrough of one chapter sets the story up a second time by itself if the first setup stumbles, and only then shows a card.
- The demo bar's **Switch person** and **Start over** are as tall as the bar, so they're easy to tap on a phone.

### Fixed
- A project tab tapped just before another link (two quick taps on a busy phone) could leave the tab's page on screen under the link's address. The page shown now always matches the address, and a tab still slides to the next one.
- A walkthrough could stop partway in Safari while it set the story up out of sight, for the same reason. Setup now moves between pages without sliding, and a step that can't find what it needs says what the page showed instead.

## v0.6.0 - 2026-11-13

### Changed
- Every guided walkthrough now waits for you. It opens on a card that says who Maria is, what you'll see, and how long it takes, and nothing moves until you press **Start**. Coming back after a refresh, the card offers to continue where you left off or start from the beginning.
- Every walkthrough ends on a closing card that says what happened, with **Watch again**, the full story or the interactive demo, the other walkthroughs, help, and a way to get in touch.
- The narration is a line at the bottom of the screen, like subtitles, and screen readers hear each new line. The bar at the top keeps only the chapter's name and the controls.
- The full-screen chapter title between chapters is gone. Chapters follow one another without a cut.
- Maria gets everywhere the way a person does. She opens the menu and picks the page, including her profile, and she reaches the service agreement from a notice above her options and returns with **Back to your options**.
- Jumping ahead, or opening one chapter from help, shows a loading screen that names the chapter and fills a line while the story so far is set up. That setup takes about half the time it did.
- If a walkthrough can't play a step, it stops on a card that says so and offers to play the chapter again, start over, or try the demo, in place of looping.
- **Exit** returns to the page and the question you came from. The cookie and storage notice lists the one item this saves in your tab.
- Each walkthrough's stated length is now measured: the full story says about 11 minutes (it said 8), and the short ones say one to two minutes each. The FAQ says the same length, and a test keeps the two in step.

### Added
- A notice above the options tells a decision maker when the service agreement needs signing first, with a link to read and sign it and a button back to the options afterwards.
- A check that plays every walkthrough in a real browser, on a desktop and a phone screen, and stops a release if any of them doesn't reach its end. It also jumps between chapters, reloads partway, pauses and clicks around, turns the phone, and leaves the tab, and it fails when a walkthrough takes much longer or shorter than it says it does.
- A phone's screen stays lit while a walkthrough plays, and dims as usual once it's paused or over. Browsers without that ability behave as before.

### Fixed
- On phone browsers that float their controls over the page (DuckDuckGo on iPhone), the strip under the menu showed the page scrolling by. The menu, the dimmed backdrop behind it, and the walkthrough's cards and loading screen now reach the screen's edge, as the tab bar already did.
- The short walkthrough no longer redraws the page a moment after it opens.
- Maria's cursor no longer rests on top of the opening card.
- On a phone with the mini menu, the walkthrough picked the wrong menu item for People and Projects and stopped. It now finds each page by where its link leads.
- In the "Texts and text codes" walkthrough, the menu stayed open over the profile and the walkthrough stopped.
- A measure that starts at zero keeps its zero in the "Measure it" chapter.
- Pausing a walkthrough and closing its open dialog with Escape, then pressing Play, replays the chapter from its start, as clicking around already did.
- Changing tabs twice in quick succession no longer logs an error in the browser's console.

## v0.5.2 - 2026-11-12

### Fixed
- The two-minute walkthrough at /1NEON/live plays to the end again. Approving now needs a typed signature and a signed service agreement, and the short version stopped at the approval; Maria now signs both, as in the full story.

## v0.5.1 - 2026-11-12

### Changed
- Help matches the proposal as it works now: the proposal opens from **Read the proposal** and downloads as Word as well as PDF, and the approval lists its terms again, including anything to buy, before you sign.
- Help answers three more questions: how to suggest changes with a marked-up copy, who buys equipment or software (with receipts and paying back at cost), and what happens to a request made after approving. Searching help for markup, change order, reimburse, or an expired quote now finds them.
- The sample project shows the numbered proposal and option ID, the signed approval, the label printer bought with its receipt, and the handover accepted by the owner.
- Neo answers from the updated help (corpus v0.37.1).

## v0.5.0 - 2026-11-12

### Added
- Proposals are issued in numbered revisions, one proposal per project. neon1 issues a revision (the first is 0039-r1), which freezes a copy of everything the proposal shows; every option in it gets an ID such as 0039-r1-B, and the decision names it. Earlier revisions stay readable, marked as replaced, and none can be edited or deleted.
- Approving restates exactly what's being accepted: the option and its ID, the proposal it's from, the estimate, the timeline, neon1's time, what's paid directly, what's to buy, and the result to check. An option edited after its revision was issued waits for the next revision.
- A price check replaces expiry: a revision shows when its estimates were checked and when to recheck. After that date approval waits, the client can ask neon1 to refresh, and refreshing issues the next revision.
- Purchases in Execute, filled in from the approved option's expected purchases and marked with its ID. Each shows its estimate, what was paid and where, who buys it, and its receipt, with a flag when a bought item has no receipt yet. Items neon1 buys need the decision maker's initials, on the approval or afterwards, and are paid back at cost.
- Download a revision as a Word file. The proposal's ID travels in the file name, a document property, and the header on every page, so a marked-up copy uploaded to Files is recognized ("Is this a revision of Proposal 0039-r1?") and filed under Files → Proposals with the revision it answers.
- Constraints and assumptions, as their own list in Needs and their own section of the proposal.
- A request added after a decision asks whether it changes the agreed scope; one that does is flagged for the next revision.
- Handover steps can be checked and accepted by the decision maker, with a note on what they checked.
- neon1's service agreement, in 1NEON and at /1NEON/agreement. An admin of a client organization signs it once, with their typed name and a consent box, before the first option can be approved. The signature records the edition, a fingerprint of the exact text, the time, and where it came from.
- Approvals and handover acceptances are signed the same way. The approval records a fingerprint of the terms that were signed, the printed proposal and its Word copy show the signature, and initials for purchases come from the signed name.
- Invoices under Execute: a deposit invoice is drafted when a fixed-price option is approved and a final invoice when the handover is accepted. Reimbursement, progress, care plan, and credit invoices can be added too. neon1 checks a draft and issues it; issuing numbers it (such as INV-0039-01), sets its due date, and fixes its contents with a fingerprint. Clients never see drafts.
- An invoice page on neon1's letterhead, ready to print or save as a PDF, showing the lines, credits, payments, what is left, and how to pay.
- Pay online through Stripe Checkout, by bank transfer (ACH, preferred) or card. Stripe's signed webhook records the payment once, including bank payments that clear days later. Checks, Zelle, and wires are recorded by neon1. If the Stripe account can't take bank payments yet, Checkout offers card alone.
- Issued invoices and payments are permanent. A mistake is corrected with a credit or by voiding with a reason, and an invoice with payments can't be voided. A locked copy of every signature, issued invoice, and payment is kept for seven years.
- A Billing notification group (on by default) for signatures, issued and voided invoices, and payments.
- A "Pay an invoice" chapter in the walkthrough (/1NEON/live?play=pay): Pradeep issues the deposit, Next step tells Maria it's ready, she reads it on the letterhead and pays it by bank transfer. The full story also has her sign the service agreement and her approval, Pradeep finish his own handover steps, Maria sign her acceptance, and the final invoice paid in Care.
- Pay on the invoice page itself, as well as in the project's Invoices.
- The interactive demo's Backups that restore project has a deposit paid by bank transfer and an open progress invoice to pay.
- Help: what a proposal revision is, how to accept a handover step, and a new Invoices and paying section (where invoices are, how to pay, when they're sent, corrections, and the service agreement), each with a walkthrough link.

### Infrastructure
- A records bucket with S3 Object Lock (governance mode, seven years) for the locked copies.
- Stripe's restricted key and webhook signing secret are read from SecureString parameters (/1neon/prod/stripe/...). Terraform creates them with placeholder values and never sees the real ones; until they are set, online payment stays off.

### Changed
- Approving an option or accepting a handover step needs a typed signature; initials alone no longer approve. Neo can't approve on anyone's behalf and points to Approve instead.
- The help page explains invoices, paying, and the service agreement.
- The printed proposal shows the date its revision was issued, which no longer moves when an option is edited or approved, and only the acceptance recorded against that revision. Each printed page carries the proposal's ID and its page number, and a demo proposal says on every page that it's a fictional sample.
- Maria's walkthrough reads the numbered proposal, sees the approval restate the terms, buys the label printer from her option and attaches the receipt, marks Sam's training done, and accepts the last handover step. The runbook she receives is a full page instead of one line.

### Fixed
- A guided walkthrough no longer stops at "One moment…" for someone whose Projects page is set to Timeline. The walkthrough keeps its own List or Timeline choice, last organization, and loading background in memory, so it never reads or changes the visitor's own, and it opens a project from either layout.
- Before Start (with reduced motion on, or in a tab opened in the background), Back, On, and the chapter list start the walkthrough at the chosen chapter instead of throwing an error.
- Jumping to a later chapter sets it up behind a panel that names the chapter, so the earlier chapters' screens no longer flash past. The bar shows the new chapter and its neighbours from the moment it's chosen, and no thought from the skipped chapters carries over.
- The interactive demo keeps changes made in two tabs. Each change is applied on top of whatever another tab saved, under one lock shared by the browser's tabs, and is confirmed only once it's saved. Tabs opened together share the same starting data.
## v0.4.5 - 2026-11-12

### Added
- A closed project leads with the short version of its handover: what changed (the agreement as approved and the finished changes), the measured result before and now, who owns each system or account, and how much of the handoff checklist is done. Only the parts the project has are shown.

### Changed
- The Terms of use open with a short version, matching the Privacy policy. Nothing else in them changes.

## v0.4.4 - 2026-11-12

### Fixed
- In the interactive demo, Switch person starts the next person at their own home, instead of on a page from an organization they can't open.
- In a paused walkthrough, the messages in Maria's pretend inbox are buttons, so they open from the keyboard as well as with a click.

### Changed
- Help says how someone who has lost every second step gets back in: an email from the account's address, then a call to a phone number already on record and, where there is one, another admin's written OK, before anything is removed.

## v0.4.3 - 2026-11-12

### Changed
- The privacy, terms, and cookie pages name their Knowledge Center copies as the page for search engines to credit, so a search for neon1 shows the site instead of a portal screen.
- The portal lists neon1.tech's 192px matrix green icon first, the one search results show.

## v0.4.2 - 2026-11-12

### Changed
- Text messages have their own block under Notifications on your profile, apart from the email choices. The yes to texts and every kind of text start unticked, and the kinds stay off until you agree to texts. The email column keeps its defaults.

## v0.4.1 - 2026-11-12

### Fixed
- In DuckDuckGo on iPhone, the strip below the bottom tab bar shows the theme's background instead of the page scrolling underneath it (the v0.3.3 fix didn't take there). The tab bar is now solid rather than see-through.

### Changed
- The demo's sign-in screen is laid out like the real one: an "Interactive demo" heading with its line under it at the same size as the client portal's, the FAQs and policy links under the people, then a divider and the guided walkthrough link, where the real sign-in has the sample and the demo. The people's names and roles read a size larger.

## v0.4.0 - 2026-11-11

### Added
- **Read the full proposal**, under a project's options: discovery, goals, every shared option with what's in and out, neon1's hours, price, timeline, and outside costs, what each side will do, and the agreement, as one page in neon1's letterhead look. **Print or save as PDF** prints only the proposal. Once an option is approved, the page shows who approved which version and when; before that, it has signature lines.
- Options carry neon1's estimated hours, the costs paid directly to vendors, and the result the client can check. All three are copied into the decision when an option is approved.

### Changed
- The bakery's options in the walkthrough and the example are re-estimated from the actual work: about 3, 10, and 17 hours, with prices and timelines to match, and each lists what's included, what isn't, and what it depends on. In the walkthrough, Maria reads the full proposal before she approves.
- An option's card shows its first paragraph; the full details are in its panel and the proposal.

## v0.3.3 - 2026-11-11

### Fixed
- In DuckDuckGo on iPhone, the strip below the bottom tab bar shows the theme's background instead of the page scrolling underneath it, whether the browser's toolbar is showing or not.

## v0.3.2 - 2026-11-11

### Changed
- Text is set in Figtree, the typeface neon1.tech now uses, and emails ask for it too. JetBrains Mono stays for labels and codes.

## v0.3.1 - 2026-11-11

### Changed
- The tab icon is neon1's mark on a transparent background, matching the app's theme: brand green on awake, matrix green on Matrix. It replaces the rings.

## v0.3.0 - 2026-11-11

### Added
- Home's calendar shows a full month, headed by the month and year, with arrows back and forward, a Today button, and a jump to any month. Click a day to see what falls on it and add leave, an office closure, a meeting, a care plan call, or anything else that affects the work, once or repeating weekly or monthly.
- The calendar's lists fold the same way as the rest of 1NEON: Past and Repeated start closed, and Upcoming (formerly Later) starts open.
- Home has a "Projects at a glance" card, with each project's stage, health, progress, and next step, and an "Away this week" card listing who is on leave.
- A new "What is the calendar on Home?" walkthrough.

### Changed
- The 1NEON mark sits in the top bar beside the menu button, lined up with the mark inside the menu, in full and Mini mode, and both lead Home.
- Every change in the activity record says what changed ("status To do → Done; due Nov 3, 2026 → Nov 7, 2026") instead of just "Updated", for projects, work, people, stages, and calendar events. A save that changes nothing records nothing.
- The bell splits notifications into New and Earlier, so it is clear which ones you hadn't seen before opening it.
- On Home, Deciding opens the Decide stage on the Needs page and Building opens the Execute page, instead of both opening the board.
- Each FAQ walkthrough plays on its own, from signing in to the end of that topic, then stops. The bakery's earlier steps are set up out of sight first, so nothing unrelated plays on screen.
- Maria's thoughts stay up long enough to read, beside the part of the page they're about, and clear before the next step starts.
- The walkthrough cursor is a clean pointing hand over things you can click and a grabbing hand while dragging, in neon1's colors, with the arrow everywhere else.

## v0.2.4 - 2026-11-11

### Fixed
- Going Back from the invite demo's first look no longer leaves the welcome tour's shade and popover over the sign-in, and the replayed sign-in keeps the email the invite link filled in.
- The FAQ link into the full story's Needs chapter no longer goes off script on phones: catching up waits for the new project's page to open before Maria signs in and walks there.

## v0.2.3 - 2026-11-11

### Fixed
- On iPhone (Safari, DuckDuckGo, and Chrome), the sign-in box sits between the top bar and a bottom row that holds Neo's button and the rain controls, so neither covers the form or its border, and the browser's bottom toolbar stays dark like the top one instead of turning white.
- The 1NEON wordmark spells out as "1portal Needs Execute Observe Normalize", with a small gap between the words, and a tap on a phone opens it for a few seconds instead of leaving it open.
- In a walkthrough, the sign-in box centers in the screen below the walkthrough's bar instead of running off the bottom.
- Coming back to a walkthrough after switching apps or tabs plays on by itself, and time while the phone had the page frozen no longer counts against a step, so it doesn't go off script.
- Going Back a chapter in a walkthrough replays it from a clean start: a half-finished sign-in, a passkey added later, or a welcome tour already offered no longer send the invite and passkey demos off script.
- The browser's Back button inside a walkthrough returns to the page that linked to it (an FAQ, say) instead of stepping back through the pages the story visited.
- The passkey demo plays in browsers with no passkey support of their own.
- The sample project fits a 320px-wide phone without a sideways scroll.
- No more "blocked eval" errors logged on every page in Firefox and Safari.

### Changed
- The walkthrough's cursor is the plain arrow everywhere (an I-beam over text fields), with no pointing or grabbing hand.

## v0.2.2 - 2026-11-11

### Changed
- The privacy policy's Neo paragraph matches the website's word for word, and says plainly that Amazon Bedrock doesn't keep questions or answers, or use them to train models.

## v0.2.1 - 2026-11-11

### Changed
- Every guided walkthrough starts at the beginning: Maria on the sign-in screen with a thought about what she's come to do, the real email-code sign-in, and then the walk, menu by menu and tab by tab, to the page she needs. That includes the opening preview, the short demos, and links from the FAQs into the middle of the story.
- The sign-in box sits evenly between the walkthrough's bar and the bottom of the screen, and on phones it keeps clear of the rain controls.

### Fixed
- Pausing, changing the speed, or stepping Back and forth no longer makes a walkthrough stall, restart, and replay from the beginning. Time spent paused no longer counts against a step, a section's saved starting page is read once the page has settled, and pausing leaves an open notification list open.

## v0.2.0 - 2026-11-11

### Changed
- Next step and the Overview name the same current agreement: the decision no later approval replaced. Earlier approvals stay in Needs, marked replaced.
- Today, overdue, on time, the weekly counts, and a new reading's date follow the organization's calendar (Eastern time by default), so an evening in New York is still that day.
- A measure whose starting point already equals its target counts as reached by the same rule on its card and in Insights, using which direction is better.
- Every measure number (new project, Add measure, the item panel, and a reading) follows one rule: blank is unset, 0 is 0, and anything else must be a plain number. "1,5" or "1..2" shows a message under the field instead of being changed or dropped.
- Uploads run file by file. If some files don't make it, the rest still finish, the message says which, and Retry sends only those. An upload can be cancelled, and a stalled transfer stops with a message.
- Files that are still being checked for viruses update on their own, with Check again; archived projects show as unavailable for new uploads.
- Search opens with Ctrl+K (Cmd+K on a Mac) only; a bare "/" no longer does.
- Board cards can move up or down within their column from the same Move menu, without dragging.
- The help sheet has a Close button, the onboarding tour holds still with reduced motion, and toasts are read once and stay longer when they say more.

### Fixed
- Posting a status update starts from the project's current health, and says so when the chosen health differs.
- A slow save, comment, add, or workflow save no longer clears or closes over text typed while it was pending.
- Retrying a request with several needs after part of it failed, or after a lost reply, doesn't create the sent ones twice.
- A failed reading keeps the number in the box.
- A target date conflict shows both dates before Keep mine.
- Setting up an authenticator app ignores replies from a setup that was cancelled, and keeps errors in the dialog beside the code.
- The Enter that confirms an input method's candidate no longer adds an item or an action.
- Focus: arriving on a page puts it on the page title, each New project step announces itself, and Escape from the bell or the walkthrough lists returns to their button.
- On phones, Neo's launcher and window sit above the bottom tab bar, and the open menu keeps full-size rows and scrolls.
- Read-only board cards no longer mark their project links as disabled, and template cards show keyboard focus.
- Coming up and Insights refresh after changes like the rest of the organization's pages.

## v0.1.1 - 2026-11-10

### Fixed
- Emails in the walkthrough, such as the sign-in code, show their own layout on neon1.tech instead of plain text.

## v0.1.0 - 2026-11-10

The first tagged release. 1NEON had been live at neon1.tech/1NEON since 2026-11-06, deployed from main without version numbers; this entry records what that release holds.

### Added
- Sign-in by email with an emailed code or a passkey, and "Confirm it's you" with a passkey, an authenticator app, or a texted code before admin actions.
- Organizations, people with viewer, editor, and admin access, and invitations by email.
- Projects through Needs, Execute, Observe, and Normalize: requests, discovery questions, requirements, options with cost, quality, and effort, approvals with conditions, tasks and milestones, status updates, measures, files, handover, and care.
- Home, the board, Insights, search, notifications under the bell with per-kind email and text switches, and Default and Mini menus.
- Awake (light) and Matrix (dark) themes that follow a choice or the device.
- The interactive demo, a sample project, the guided walkthrough with a primer, the code sign-in, and five short demos, and FAQs that link into the walkthrough.
- Neo for signed-in people, off until its model is switched on.
- The contact route behind neon1.tech's form.

### Fixed
- Phone pages no longer zoom out when a project's tabs or the invite form are on screen.

## Before v0.1.0

1NEON shipped from main for several days before releases were tagged. These pre-releases mark the points in that history where a meaningful piece landed, on the commits as they are on main. They were tagged on 2026-11-10; the dates below are when each one shipped.

### v0.1.0-alpha.8 - 2026-11-10
- Neo for signed-in people, grounded in the 1NEON guide, and the contact route takes any number of topics or none.

### v0.1.0-alpha.7 - 2026-11-10
- Review fixes across new projects, Home, requests, Insights, and the outbox; route titles and descriptions; FAQs that link each answer; and a release that's fully checked before any AWS change.

### v0.1.0-alpha.6 - 2026-11-09
- A Watch it link on every FAQ the walkthrough can show, the contact form endpoint for neon1.tech, and plainer thoughts for the demo's client.

### v0.1.0-alpha.5 - 2026-11-09
- Notifications open what they're about, Default and Mini menus, items that edit, check off, and delete the same way, and Next step after each action.

### v0.1.0-alpha.4 - 2026-11-09
- A facet review of every page, search that offers only what you can do, one release workflow for infrastructure and app, and API routes split by feature.

### v0.1.0-alpha.3 - 2026-11-09
- Four short demos, the branded sign-in code email, and text notices in the portal.

### v0.1.0-alpha.2 - 2026-11-09
- A hardening pass: a durable outbox for notices and invitations, texted codes to confirm it's you, safer decisions and uploads, a full-history secret scan before deploys, and signed-in pages that load on first visit.

### v0.1.0-alpha.1 - 2026-11-08
- The earliest commit in the published history: the portal, the demo, and a walkthrough that holds up to jumps, pauses, and clicks.
