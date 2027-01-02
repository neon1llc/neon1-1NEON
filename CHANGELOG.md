# Changelog

1NEON releases use `v0.MINOR.PATCH` until the first complete release, v1.0.0 (see neon1's [versioning standard](https://neon1.tech/knowledge/standards/versioning/)). Each release is tagged on the commit that shipped it, once it's live. A patch fixes, rewords, or polishes what exists (copy, layout, styling, UI states); a minor release needs a capability people didn't have before. Numbering follows this from the release after v0.29.0 (2026-11-29); earlier minor numbers stay as tagged. [MILESTONES.md](MILESTONES.md) groups the releases.

## v0.36.0

### Added
- neon1's search on All clients finds an invoice by its number, as copied off a check, and opens it.
- neon1 can reverse a payment it recorded by hand, such as a check that was returned unpaid, with a reason. The payment stays on the invoice with the reversal beside it, and the amount is owed again, due 15 days later or on the invoice's own day if that is later. You and your accounts-payable address are told, and a saved card or bank account is charged only after the usual notice.
- A refund made in Stripe shows on the invoice, the client's page, exports, and the option's history, in full or in part, and the client and the accounts-payable address are told. A refunded amount isn't owed again. A deposit refunded before the final invoice is billed by the final. When a refund fails or is canceled, it no longer counts and neon1 is told.

### Changed
- Every icon, logo, bullet, check box, and arrow beside words stands on one line: a capital's middle when the words have a capital or a number, a lowercase letter's middle when they don't. The page reads the words, so nobody picks. The line check measures them all in Chrome's and Safari's engines. On a phone, the check box of a to-do is level with its title.
- The service agreement is edition 2.9. It and the proposal now say how a change is agreed: with initials, or as an option in the next revision. They said every change became a new revision. An earlier signature from 2.5 on still covers new approvals.
- The line under the top bar runs on every change of page, and stays as a thin line in the theme's color the rest of the time.
- Keeping your own edit over a change the client just approved says first that it ends that approval. Issuing a proposal with no shared option, and recording a handover a second time, say so first. Clearer words for neon1 on the projects list, a change waiting for initials, and Updates.
- Issuing an invoice, and sending a notice to pay or of ending, now ask first. The invoice question names what the project already invoiced.
- Search on All clients finds every client's projects.
- The place check's list of US cities and towns is now neon1's own, built from US government data (USGS and the Census Bureau), and knows more places.
- Neo's Project tab says that it can be wrong. What people write in their work reaches it as their words only, and an earlier answer counts only if Neo gave it.
- Each change to dev is checked on the screens and walkthroughs it reaches, so a finished one goes to dev the same day. Everything is checked every night, and first for sign-in, payments, privacy, saved records, and shared packages.
- `npm run offline:twice` presses every control twice and lists what the second press does.

### Fixed
- A change approved with an amount and not yet on an issued invoice is named under Invoices and again before the final is issued.
- Two credits on one paid invoice each show their own share of what goes back, in Invoices and on record, whichever is recorded first.
- A change approved with an amount stays under Invoices, with what is left of it, until issued invoices bill all of it. That holds when a progress invoice bills part of it and after the final invoice. A final issued before v0.36.0 still settles the changes approved before it.
- A final invoice drafted before a change was approved isn't issued until it is made again, with the change or without it.
- An invoice isn't issued for a change that was dropped, or edited and not approved again. One typed line can't bill two approved changes, or part of one without starting with its title.
- Reversing a payment asks whether the bank returned it or it was recorded by mistake. One recorded by mistake no longer changes what an earlier refund was for.
- A sign-in that ran out after 5 minutes says so after a reload, with the email filled in.
- The legal name and mailing address typed on the service agreement come back after a reload in the same tab. They are cleared when you sign or sign out.
- The email about an approval no longer shows the record's version number, and the one about waiting decisions doesn't count the service agreement as a decision, as Home doesn't.
- Closing the welcome offer counts as an answer, so it isn't asked again on another device.
- Picking a date and leaving the field at once saves it once. It saved twice, and the second save said someone else had changed the record.
- A change's added dollars can be typed as it is written, not only afterwards, and on a fixed price a change approved in words alone is named under Invoices as on no invoice yet.
- Pressing twice no longer closes the window the first press opened, or reaches a button that moved under the pointer. "Keep active" pressed twice stays on.
- A sheet of a few rows, as after choosing Overdue, ends in one line. It drew two, a pixel apart.
- Check boxes in a page's list keep their own rows at the smallest text size. They ran over one another.
- An invitation's box appears whole, and a missing invoice says Not found in a heading.
- The daily email before a holiday weekend names the work due on the first day back. It counted a federal holiday as a working day.
- The arrow after an outbound link stands on the middle of its words, and a page zoomed in by hand on an iPhone stays where you put it after a touch.
- "Invite your team" is no longer ticked off by neon1's own account, so a client on their own is still asked.
- For neon1, the Invoices count includes drafts, which are listed under it. The question before issuing says what it issues, such as "this final invoice".
- A client's quick fix no longer shows the steps to an agreed proposal, which it doesn't have.
- Voiding an invoice names it in the question. For neon1, Settings says "Their choices" under a client's agreement, and an organization with nobody invited says so on People.
- On a phone, a finished tour leaves the page where it started, the Move file window fits the screen, and neither the tour nor your profile promises the Mini menu, which phones don't have. Deleting a file now says it was deleted. After adding or changing a calendar event, the day stays in view, and removing one says Delete, as its button does. A file that is refused for what it is no longer offers Retry.
- On a free account, Edit on a saved first read request opens it for editing instead of asking to save it, and a project's "Request a first read" link lands on the form.
- While neon1 resets an organization, its pages say so, and they update by themselves when it has finished.
- A project can't be archived while an invoice on it is still open, and an ended project no longer offers to ask neon1 for new prices.
- Money a bank takes back from a part-paid invoice is due 15 days later, as a reversed payment is, and the rest keeps the invoice's day. The accounts-payable address is told, and a saved card or bank account gives its usual notice before it is charged for it.
- A refund on a card hold that was charged for less than it held is noticed.
- Hours on an ended project count up to the day it ended where the organization is, and the message says that day in words.
- An ended project no longer offers a quote, a new proposal, or accepting a step that was never handed over.
- Someone invited back after being deactivated keeps their name and title.
- Addresses pasted with names, as a mail program copies them, are invited as the addresses alone.
- An ended project no longer counts down its parts and due dates as if work were still running, and dates in the ending and pause messages read as words.
- neon1's Needs you now lists a first read a client has asked for until it has options, and a paused project once the reason for the pause is cleared.
- A paused project says so on its first screen.
- A message no longer covers a dialog's buttons, and a slow first screen says it is loading.
- A request you are writing is still there after Back or a reload, until you send it, cancel it, or sign out.
- Pressing twice no longer opens or changes what moved under the pointer when the first press closed something.
- Reloading partway through a walkthrough keeps your place.
- An invoice typed by hand counts toward the approved price, so a deposit, progress, or final invoice can't ask for the same money again. Approved changes, purchases, and care plans are billed as before. A typed line that takes money off says whether it is a discount or takes off earlier billing.
- Home lays out correctly on an upright iPad, and pressing an approval twice no longer reports the change as edited.
- A taken organization name is explained, and a refused try no longer uses up a client number.
- Small faults people meet: doubled punctuation on void invoices and failed uploads, the Retry button's place, "seen never" for someone who hasn't signed in, a bare "2 added" in updates, CSV files tagged XLS, and answers to requests cut short.
- A project in Trash that is very large downloads with everything else, instead of stopping the download.
- A free account's replies by email count against the same limit as its messages in 1NEON.
- After an organization removes neon1's access, its chat and its suspended people no longer show in neon1's lists.
- A suspended organization or person gets no outline tips.
- On a phone, a longer message at the bottom of the screen uses the screen's width, and a long file name on a request wraps instead of pushing the page sideways.
- Closing a project's page while its last words are still being sent asks first.
- Notifications name neon1 where they said "Someone", a posted status update no longer shows a to-do status, owner, and due date, and stray asterisks are gone from the Files help.

## v0.35.2 - 2027-01-01

### Changed
- In production, clearing a test organization and undoing that run in the worker, apart from the page that asked.

## v0.35.1 - 2027-01-01

### Changed
- In production the API reads its own secrets when it starts, as it already does on dev, so its settings no longer hold them. Releases before v0.35.0 can't be restored from here.

## v0.35.0 - 2027-01-01

### Changed
- Neo's Project tab, which is still not turned on, is free to use: 40 questions a day for each person, and one monthly limit for everyone that starts again on the 1st. Free accounts share a smaller part of it.
- A large organization's download arrives a page at a time, so its size no longer stops it.
- Clearing a test organization, and undoing that, can run apart from the page that asked, which follows along and says how it went. One runs at a time in each organization, and one that was cut short carries on where it stopped.
- Every service 1NEON calls has a time limit, so one that stops answering no longer holds up a page or the minute's other work.
- The API can read its own secrets when it starts instead of holding them in its settings, and stored sessions, sign-in steps, and the counters that name a network or an email address get a key of their own. Terraform's `read_secrets` turns it on, in a later step than the release that brings this code.
- The privacy policy, terms, and help follow these changes.
- Libraries and shared packages are up to date.

### Fixed
- A project with invoices, payments, or approvals on record can no longer be moved to Trash, and a client can trash only a project neon1 has not worked on.
- After a project is ended, nothing new is approved, agreed, quoted, or proposed on it, what was approved can't be edited away, and accepting a step that was never done or handed over drafts no final invoice.
- When neon1 answers a dispute and some of the amount stays owed, that part is due 15 days after the answer. It used to be overdue at once, from the invoice's first due date. The rest of the invoice keeps its date. The notice to pay, a pause, and the overdue reminder follow the same days, a notice to pay no longer counts for what fell due after it, and the answer's email, the invoice, the calendar, and Home name the amount and its day.
- A charge to a saved card or bank account gives the usual three business days' notice after neon1 answers a dispute, or voids the credit it answered with. It used to be charged as soon as neon1 answered when its day had come. The answer says the amount and the day, and neon1's own Charge shows a day first while a disputed part isn't due yet. Voiding a credit that had settled an invoice gives the same notice to a charge the bank never answered, and no longer brings a later charge day forward.
- The records download lists what is owed of an answered dispute and its day beside each invoice.
- A sign-in try that can't be counted is asked to wait a minute and keeps its place, where it used to go through without counting toward the limits. Confirming it's you with a passkey can be asked to wait the same way. Nobody is signed out.
- A draft invoice can no longer be issued for too little because an invoice it took off was voided while the draft was being made, while the New invoice form was open, or after the draft's lines were changed. A draft made after a void is never refused because of it, whatever the servers' clocks say.
- A save whose answer is lost on the way back is not made twice, and a count goes up once.
- A charge's result and the notice about it are saved together, so one can't arrive without the other.
- The notice about a comment quotes that comment, or nothing when it is gone.
- In Settings, a blueprint whose workflow is gone shows its lines without internal lane names.
- Closing Play it back, and a client's details in Clients, eases the page back into place, where it moved in one frame. Closing a work item's panel puts the focus back on the item.
- A sentence that loses some of its words, such as the count of what's yours elsewhere, fades to its new wording.
- Deleting an account also removes its link to the sign-in account when the person last signed in long ago.

### Removed
- AI credit: the balance, the free allowance, and adding more. Nobody could buy any in 1NEON, so nobody loses anything.

## v0.34.1 - 2027-01-01

### Fixed
- "This wasn't me" removes what was added to your account in the last seven days at once, also where bright signs in with it, and ends your sign-ins in both. **Sign out everywhere** ends bright's at once too. If a part of it can't finish, admins and neon1 are told then, and again once it has.

## v0.34.0 - 2027-01-01

### Added
- neon1.tech's visitor monitoring runs inside the portal, keeping only the shape of a screen: no words, names, images, or record IDs.
- Home's calendar has **Subscribe**: a private address a calendar app reads your dates from and keeps current. It holds what you may see, decided at each read, as titles and dates with a link back, and no amounts. Making one takes a second step. The address is shown once, listed in Account safety beside your devices, and stops at once when you turn it off, replace it, sign out everywhere, or leave the organization. For a client's own people.
- A day on Home's calendar has **Add to calendar** on each dated thing. It makes a calendar file with that one date: a title, the day or the time in the organization's time zone, and the link back to 1NEON. An invoice is named by its number, never its amount. The file is a copy and doesn't follow later changes.
- **Play it back**, in a project's Work: a date line under the board shows it as it stood on any past day, and Play runs the project from its first day to today. Marks are decisions, approvals, deliveries, and dates that moved. It reads the activity already recorded, shows only work you can open today, and no amounts. The closeout record links to it.
- A short walkthrough shows a project's page being written: a heading, a line, and a checklist, and where Overview shows how it starts.
- Every request to the API is counted by how automated it looks, in hourly totals that name no one. Nothing is refused, and an answer waits a tenth of a second at most for its count.

### Fixed
- After writing on a project's page, Overview shows how it starts at once, where it could show the page as it was before.
- On signing in, the first screen no longer lands below the sign-in page for a moment as that fades.
- Sign-up has a line again between what's needed and what's optional.
- From the keyboard, **Download everything** and a download of your own data leave you where you were, instead of back at the top of the page.
- **Send a message** opens neon1.tech's message form, where it landed beside it folded.
- With less motion on, a card's bottom fade shows, and a page printed right after a press has no pale text.
- The alert that Stripe's payments can't be read says automatic charges are paused meanwhile. Four production alarms reach neon1's phone with the email: server errors, a stuck outbox, timed passes that aren't running, and a failed charge or payment check. The others stay email only.

### Changed
- AI credit says Neo in a project draws on it. bright no longer uses AI credit, so its name is gone from that line. A line in your history from when it did stays.
- The privacy policy, terms, and help follow bright's change, and the help is shorter to read. AI credit and its refunds are now in the terms' 1NEON section.

## v0.33.0 - 2026-12-31

### Added
- Bringing back someone who never accepted their invitation says they are invited again and that no email goes out, where it said they were back. An invitation's "email sent" says when. The invitation screen names itself in the browser tab.
- When neon1 resets a lost sign-in, the date goes in your security history and you get an email saying it was done.
- neon1 is reminded 7 days and 1 day before its answer to an account deletion request is due, and again if the day passes.
- Coming up shows each invoice still owed on its due day, to everyone on the project and not only the person asked to pay. It opens the invoice.
- On a computer, a board or timeline pans when the mouse rests near its edge or corner, faster the nearer the edge. A card or bar you are dragging pans it at once; one only pressed, not yet moved, leaves it still. The zoom list turns resting-mouse panning off, and so does reduced motion.
- Preferences has **cookies: manage**, which opens the same privacy panel as neon1.tech: security, privacy, sessions, and preferences, with a way to the optional choices for the public pages.

### Fixed
- The website's forms check in the background that a person is sending. When it isn't sure, it asks for a short puzzle or an emailed code.
- One sender can send ten messages a day through each form, so nobody can use up a form's day alone.
- A timeline opens with no marker mostly hidden beside the item names, where a phone could show one too narrow to press.
- When the connection drops before any of 1NEON's files arrive, the page says it didn't finish loading and offers to try again, where it used to stay blank. Trying again keeps your place.
- A long reply by email to a chat posts in the chat, where one over 2,000 characters was refused.
- In January, a time from the evening of December 31 shows the year it happened in.
- An empty file says it is empty, where the upload said "That must be at least 0." A number that has to be more than a limit says "more than", where it said "at least".
- On opening, a suspended account's page, or any page while 1NEON is paused, no longer moves down as its banner arrives.
- In Firefox, a project card held on the board moves again, where the browser dragged its link instead.
- A project card dragged a long way stays under the pointer.
- Accepting the whole handover signs only for the steps you were shown. If one was added or changed since, it asks you to review them again first.
- An approval sent while neon1 was issuing the next revision of the proposal asks you to read that revision first.
- A purchase neon1 buys is billed at its receipt, never above it, also when the cost was typed without a dollar sign, and its cost stays once an invoice bills it.
- An invoice that would come to nothing, or less, isn't issued. A payment by hand, or money sent back, can't be dated ahead.
- A fixed price needs its dollar sign, so its deposit and invoices can be worked out from it.
- An answered dispute stays on its invoice. neon1 hears when a payment was refunded at Stripe and the invoice doesn't show it.
- A card or bank account is kept only when whoever saved it is still an admin of the organization when Stripe confirms it.
- The answer to an invoice dispute, on the invoice and in its email, says what to do if you don't agree with it.
- A final invoice names the deposit it takes off and the day it was paid. A change's cost in hours also says its dollars, and Billing tells a change approved with an amount from one still waiting for a revised option. The dispute form says the rest stays due and where the answer comes. A change waiting for initials has no tick box.
- Before you initial a change, its row says what your initials do to the price: add its amount, work its hours inside the estimate, or wait for a revised option.
- The email that says an organization is back also says when it, or your account there, is still suspended, and what you can do until it's recommissioned.
- Going back to a section you already opened shows it at once, without waiting for its refresh.
- When sign-in can't be reached, 1NEON says so and keeps you signed in, where it used to show the sign-in page.
- Stripe's keys are read again after a read that failed when the API started. One failed read used to leave online payment off until the API restarted.
- A record's locked copy that can't be saved is tried until it is. It used to be dropped after about four hours of failures.
- neon1 is alerted when the timed passes (automatic charges, overdue marks, reminders) stop or keep skipping steps.
- A link to a card lands on it in the same place every time, where a card or list that arrived a moment later could leave it lower or off the screen.
- On opening 1NEON, the bars are drawn once, and their names, buttons, and counts arrive with the page.
- Opening a page from the Pages sheet with the keyboard keeps your place.
- With the menu collapsed to icons, pressing the organization with the keyboard moves you into the list, and Escape brings you back. A screen reader hears a different name for each table on a sample.
- On a client's board, the bar keeps Display and "Request something" on one row at every computer width.
- The project board's tools keep one row at every computer width, in every theme, with "Request something" beside them.
- Whoever can approve a proposal or quote can say yes at its end too, not only at the top. On a small phone at large text, the buttons above it no longer push the page sideways.
- A purchase you agreed to reads "Agreed by" with your name, then your initials, as an approved change does.
- Search no longer finds a short word inside a longer one: "ill" had listed Billing, and "age" had listed outage. Four letters or more still match inside, so "mail" finds email.
- Neo doesn't call work left open in a closed project stuck, and a source number leads to the project its sentence names.
- The notifications list and Home's View panel fade out as they close, instead of vanishing.
- "Confirm it's you" says which code box is for your authenticator app, and at large text on a phone its button goes under the box so all six digits show. Checkboxes on a project's Page no longer touch, and the privacy page's tables have no pale bands at their edges.
- A step waiting on "Confirm it's you" is given up when you go back or someone else signs in, and only one waits at a time. The box says when a code is asked for: when your last one is over 10 minutes old.
- A status report says what is asked of you: approvals, files, and payments. Blocked work that is past its date says so, on the page and in Word.
- A new project without a name says so under the box and puts the cursor there. An invitation names the address that isn't an email. A dispute says when its amount is too high.
- Your own copy of something you approved shows your initials in the bell and no longer counts as unread.
- Pages has an icon that reads as a page, in the top bar and beside Edit in Pages, and search finds it.
- An approval, invitation, or other step that asks to confirm it's you now finishes by itself once you do. It had closed the signed form and said to try again. Closing the check brings the signed form back.
- Sending a request says it was sent and returns to the button. On a phone it had left you partway down the list with no word.
- A quote waiting on a card or bank account tells an editor that an admin saves it, where it had told them to save one they can't.
- Someone who can only view sees "Nothing written here yet." on an empty page, values in line with their names in an item's panel, and no note about saving a card.
- Paid AI credit is added even when Stripe's notice never arrives. A refund or a dispute takes the credit back, and a refund that fails or a dispute that is won returns it. The history shows each.
- A free account sends up to 10 invitations a day and 30 a month.
- Pressing "This wasn't me" ends the links in earlier security emails too. A number confirmed for texts is announced by email, as other sign-in changes are. A sign-up is completed with the answers sent from the network that confirms it.
- Anyone who edits can mark a project as holding sensitive data. Only an admin or neon1 can clear a mark.
- In a chat with neon1, the "who?" list keeps its arrow beside the word instead of over it, and pressing send before choosing opens the list.
- Home's "Needs you" leads with what is late. An overdue invoice had stood under work due next week, off a phone's screen.
- Choosing a day in Home's calendar brings what's on it into view. It had opened past the card's end, so the press seemed to do nothing.
- A card on Home keeps its place when Home redraws. A card scrolled partway jumped to its top, most visibly while leaving the page.
- Search lists only what holds the words typed. "inv" had led with "Billing server off the basement". An invoice shows its amount and where it stands, and results no longer move down for "Searching…".
- An item's panel names its title once, with its menu beside the close button.
- Dialogs, side panels, and phone sheets ease out as they close, as they ease in.
- The words beside a signature's checkbox stay beside it, "Confirm it's you" is said once, and an invoice's disputed amount keeps to one line.
- The project board's tools keep one row on a 1440px window. The View menu's key shows its colors, and the mark around a section a link opens stands clear of its words.
- A payment from Stripe is dated by the day it was paid where the organization is, including one paid late in the evening. Money that arrives on an invoice voided while its payment page was open is recorded as such, and neon1 is told. After a bank takes back a payment, the balance counts money already sent back for a credit, and the invoice lists it. Nothing is charged automatically while an organization is being reset.
- An organization keeps at least one admin who has joined. A reply by email follows the page's rules during a reset and after neon1's access was removed. A request to recommission one account is listed for that person, the admins, and neon1. An archived project's files are moved or removed only once it is unarchived.
- Reminders go out on business days, so not on a federal holiday, and a suspended organization isn't reminded of decisions it can't make. A deletion that fails is logged each time it's tried.
- Correcting logged hours warns near an estimate's high end, as logging them does.
- Moving logged hours from one piece of work to another warns when that takes the second near its estimate's high end.
- An overpaid invoice's share for work, and a status report's budget, count sales tax on neither side, and leave out credits made on a voided invoice. A fixed price with tax on its invoices says "before sales tax".
- With more than one piece of work, each estimate under Hours says what one alone does: sales tax, changes not in its price yet, hours at no charge, and how near the high end it is.
- Confirming it's you with a passkey while signed in shows as a confirmation in the account's activity, not a new sign-in, and sends no notice of one.
- Search offers Billing details only to those who can open them.
- Neo reads the whole of 1NEON's help, not only the start of its longer sections, and knows whether a client or a free account is asking. It had said a client's editor can reopen a closed project, and missed how long a price holds.
- Neo inside 1NEON no longer lists a finished project as stuck, says when a project marked for sensitive data is left out, and ends a long answer at a whole sentence. A follow-up no longer carries an earlier failure as if it were an answer, and a first question in a large organization is answered with what there was time to read.
- An older refund is called a refund on the invoice and in the list. "More" dates on a project's Overview fold with the same arrow as every other list.
- A page keeps saving to Files after its file is moved to another project, and a free account can save a page to Files, also at its file limit.
- With Controls or Content at 150%, the project board's tools take a second row instead of standing on each other, the bottom bar and the work tools fit a 320px phone, and a long "back" button ends in dots.
- On a small phone, Neo's tabs no longer reach over each other when they wrap, and a project's name on the timeline keeps clear of its menu button.
- In Home's View menu, a row keeps its square corners when the keyboard is on it.
- Scrolling a project's page on a phone keeps the writing tools under the top bar, not behind it. The settings list and the example's index do the same at every Controls size.
- The layout menu's word stands in the middle of its box on a phone.
- In an item's panel, a value a person can only read has its name above it, like the fields around it. A card with nothing under its title no longer ends in an empty strip.
- At the largest text on a phone, a notification keeps its gap beside the picture, Contact's details stand under their names instead of breaking mid-word, and the sample project's bar no longer stacks three rows. On the agreement page, the text starts clear of the card above it.
- In an item's panel, a long part or deliverable takes a second line. It had run under the dropdown's arrow.
- At the largest text on a phone, the work timeline fits the window and its names keep their own rows, and a page's checkboxes no longer touch.
- On a touch screen, a tap anywhere on the menu's organization row opens the list. Before, the row's top and bottom edges did nothing.
- On a phone, the figures at the top of a proposal, a status report, and a closeout are evenly spaced.
- The dark mode switch's dimmer icon is easier to see, most of all while the switch is held down.
- An invoice's address with its number taken off opens the project's billing.
- On a phone, the search button above Projects keeps its icon's size when text is enlarged.
- At the largest text, a project's People, Status, and Project files cards keep names, roles, values, and buttons apart. They had run over each other.
- Small muted words, and the three dots that open a row's menu, stay readable while the pointer is on them, in every theme. A new check puts every button, link, and field through each of its states in all twelve looks, and holds back a change that breaks one.
- `docs/api.md` lists every route. It left out 17, among them all 14 for pages, and its check now stops when a route can't be read.
- Preferences no longer draws a box around the size sliders, which had crowded their labels.
- In Matrix's dark mode, the arrow on "Close all" and the line of an open fold show clearly.
- The search icon stays in place when the text size changes on an open page.
- On a phone, the workflows fold in Settings keeps its arrow beside its name.
- A tour's words use the portal's own font, and its styles load with the first tour, so every page starts a little lighter.
- A dispute that reaches 1NEON before the payment it is about is applied once that payment is recorded. One that Stripe shows but never sent word of is told to neon1.
- When a credit that had settled an invoice is voided, the invoice gets its payment terms again from that day, and a reminder of its own.
- neon1 alone fills in the actual cost of what it buys, from the receipt.
- An answer from Neo never costs more than was set aside for it, and a charge that can't be saved the first time is tried once more.
- An edited chat message is held to what a new one is.
- Wrong authenticator codes stop only the browser they were typed in, so your other ones carry on.
- You get the "New sign-in" email when a sign-in made on one browser is used on another.
- An invitation withdrawn or sent again before its email went out isn't emailed, and a chat reply isn't emailed to someone removed meanwhile.
- Files wait their turn to be checked however many there are, and a deleted file's late upload is removed too.
- An organization with many long pages can be reset and restored.
- The day an archive ends is the organization's own day, on the page and in its emails.
- A minute's work that fails or runs out of time never holds up the rest, and the log says what was left out.

### Changed
- An invitation waits for your yes: after signing in you see who invited you and where, and choose **Accept**. Until then the organization stays closed to you. Already in another one, you find the invitation in the organization list.
- Someone invited who also filled in the sign-up form can set up their own organization instead, or as well.
- A push to `main` no longer deploys. Production takes two runs started by hand: one passes every check, plans, and prints an approval, and one ships exactly that plan and those files. A deploy never deletes what holds people's data or sign-ins.
- The service agreement is edition 2.8: an invoice is due on the day it names, neon1 sends your data on request if your portal is suspended or closed, and a deletion leaves a record that it was made. An earlier signature from 2.5 on still covers new approvals.
- Sign-in checks passkeys more closely.
- Each sign-in starts from a clean page.
- A proposal or quote waiting on your approval has a button to it at the top of the document. A free account's project has a button to request a first read.
- Files has links to its invoices, proposals, and uploaded files at the top.
- A project's card moves on the board as the work does, in every workflow: to Decide when neon1 issues the first proposal, to the first Execute lane when an option is approved, and to Hand over when the handover is accepted. Only quick fixes did this before. A card never moves back or closes by itself, and one whose workflow has no such lane stays where it is.
- The portal's one 2,500-line stylesheet is now 12, one for each area, with 70 repeated rules merged. On Home, the words in a Numbers cell line up with the cells beside it when one holds a second line.
- An open board or list of projects shows a project's change within about 20 seconds, without a reload.
- A page that crashes tells 1NEON's own API: the error's type, the line of code, the page's pattern, and the browser's name. No message, address, or person, and nothing from the demo. On dev only, until the privacy page says so. Three in five minutes sends an alarm.
- Shared credits package 0.7.1.
- With motion turned off, the loading line stays still too.
- Every API route is tested with odd but valid input, made from its own schema, and must answer in plain words.
- Projects, in one organization and across all clients, say the next move under who it's waiting on: what neon1 asked for, an option to choose, or what finishes the lane.
- A thin line along the top bar shows that a page is loading, and sections open with fewer waits.
- The free read of a project's outline is called a **first read**, not an assessment, so it no longer shares a name with neon1's paid assessment. Requests already sent and past activity keep the words they were written with.
- Email about a free account comes from **1NEON**, not "1NEON Trial". The address, trial@, is the same.
- Work approved beside what's already approved is a **piece of work**. "Phase" now only means Needs, Execute, Observe, or Normalize.
- The menu, sign-in, preferences, colors, email layout, and design checks come straight from neon1's shared packages; the copies kept here are gone. The spacing around paragraphs in emails follows the shared layout.

## v0.32.1 - 2026-12-30

### Fixed
- Sign out and Preferences at the foot of the menu keep their name and icon when pressed. With the pointer still on one, it had turned into a solid block, in every theme.
- An approval, invitation, or other step that asks to confirm it's you now finishes by itself once you do. It had closed the signed form and said to try again. Closing the check brings the signed form back.

## v0.32.0 - 2026-12-29

### Added
- A project's Overview answers **Have the dates held?**: its finish and each deliverable since the work was approved, how far each has moved, and who moved it. An edit to a deliverable now records the old and new date.
- The audit trail says who downloaded the organization's data, who took a file from Trash, and who signed out. An organization's admins see them in the history they download.
- neon1.tech's forms can use neon1's human check, off in production for now. Where it is on, a form sent by a script or a headless browser is asked for it, and signing in passes the browser.
- Your profile has **Your data**: a download of your profile, devices, sign-in history, messages, and activity, and a way to ask neon1 to delete your account. neon1 answers by email; nothing is deleted by itself.
- A sign-in nobody uses ends: after 14 days with **remember me**, or 4 hours without it. An open page nobody touches doesn't count as use.
- Every API route says who may use it, in one table (`apps/api/src/lib/allowed.ts`). A route without a line stops the API from starting, and `docs/api.md` is written from the same table.
- The audit trail has a second copy in its own bucket, which the API can't read, change, or delete. Entries are locked for 90 days and kept a year. `scripts/check-audit-copy.mjs` compares a day of the table with it.
- Pages and invoices have a History fold that says who changed what, and when. A page's edits, renames, and an invoice draft's edits are now recorded; draft edits stay with neon1.
- A short link such as `/1NEON/#billing-details` opens that card in your own organization, after sign-in if needed, and carries no organization name.
- Cards inside a project have their own links, and search opens them: Overview cards, each group on the NEON tabs, hours, and invoices.
- `scripts/rebuild-sign-ins.mjs` makes everyone's sign-in account again from the backed-up tables if the user pool is lost. It shares its steps with `reset-sign-in.mjs`, which now marks a person's bright record last, so a run that stops partway is seen and finished by the next.
- The restore drill can restore from an AWS Backup (`--from backup`), and `apps/api/src/scripts/open-restored.ts` opens a restored table through the API's own code. First run on dev, December 29, 2026: passed.
- Failed sign-ins, wrong confirmation codes, and refused requests are on the audit trail, one entry a day per person with a count, kept 90 days. Your own show under Recent activity, and neon1 is alerted to a burst.

### Changed
- A dropdown keeps its arrow beside a long choice, links in notices are readable in every theme, and Neo's tabs stay on one row on a phone.
- Icons, dots, and arrows stand on the middle of the words beside them on every screen, and a new check measures each one. The outbound arrow, the round menu buttons, and Home's card packing come from the shared portal package instead of copies.
- Preferences matches neon1.tech: every choice has its (i), and an iPhone keeps its place when the panel closes.
- Sign-in and security emails call it your neon1 account, the one sign-in that also opens bright. A 1NEON account is what you have in 1NEON.
- The contact form takes Tutoring as a topic.
- Sign-in tries are limited by address and by network, codes and passkeys alike, and the screen says how long to wait.
- Sign-in is by emailed code, passkey, or Google only, and passkeys always ask for a face, fingerprint, or device PIN. When one can't, the screen says what to do.
- The API can seal authenticator secrets with a key of their own before they're stored. It is off until each environment turns on `seal_totp`, in a later apply than this release (`infra/README.md`).
- A rollback to v0.31 or earlier is refused: its worker deletes contact messages and account deletion requests that are still waiting to be sent.
- Files a client's people add can be documents, pictures, data, media, and archives, not programs or scripts.
- Archiving, resetting, or making an organization a potential waits for money: a bank payment on its way, or, for a potential, an open invoice. A free account gets no invoice or quote it has no way to pay.
- New invoice asks whether a credit is a Discount or a Refund, and picks neither. When money is owed back it says so, and Refund fills it in.
- A change or purchase approved with initials, and an accepted handover step, can't be deleted, and an accepted step's words stay as signed. A purchase nobody needs any more can be marked Cancelled. Each approval is also kept in the locked records.
- A new place for a project within its own lane is no longer news on the activity feed.
- Saving billing details changes only what you changed, so two people editing at once don't undo each other.
- The walkthroughs run on the player shared with bright (`@neon1llc/portal/walkthrough`): thoughts sit in a box under the person's name, and the view keeps each step, what it is about, and its result in sight. The walkthrough check now fails on a step a visitor couldn't see.
- The notification bell breathes for about seven seconds when something new arrives, then holds a steady tint while it is unread. Before, it never stopped, which kept an open page drawing 60 frames a second.
- Terraform: the API module is split into files by purpose, each environment's values are in its `terraform.tfvars`, and CI lints it (`scripts/check-infra.sh`). Plans are the same as before.
- A deleted file's name leaves storage with its last copy, 90 days after the delete. It had stayed there for good. The activity record still names it, for up to three years.
- AI credit entries end after seven years. Credit a person bought is carried forward, never lost.
- Signing in with a passkey 1NEON didn't add now says so on screen, with the way to remove it and sign out everywhere. It was only an email before.

### Fixed
- A new free account's Home no longer says you've outlined a project whose outline is still empty.
- Pressing Save again on a slow connection, or retrying after a lost reply, no longer adds a second comment, calendar event, copied item, label, deliverable, part, or invoice draft.
- In the walkthroughs, what a person is thinking also keeps off buttons, such as Continue and Sign in.
- An address neon1 blocked gets no emailed code from the contact, feedback, and bug report forms. They refused its message, but only after the code went out.
- An organization's people get an email when it's deleted, reset, or restored. It says what that means for the person reading, until when it can be undone, and how to reach neon1 for someone who can't open it. It reaches people a reset shut out, and a turned-off organization's people too. Before, they were shut out with no word.
- Someone who joins within a minute of being invited no longer gets a second email saying they were invited.
- The read-only page check opens written pages without an error, and no longer has the tour prompt over every page.
- A run of partial credits ends at exactly the invoice's tax. Rounding could leave a cent that nothing could clear.
- A discount line that names an earlier credit is new money off, instead of passing the earlier one on.
- A credit is refused when a bank payment on its way would leave the client having paid more than the invoice asks.
- A grown quick fix whose revised proposal is approved after its charge day shows a new day first, with the usual notice.
- A charge Stripe refuses outright is tried once more, then stops and tells neon1. If the fault is 1NEON's own key, the charge waits and neon1 is told.
- A payment that arrives for records deleted since is reported to neon1 instead of being dropped.
- Recording a payment no longer changes the amount while it's being typed.
- A private chat question still asks who the answer is for, however many public messages came since.
- A client is never told about a draft of neon1's when moving or copying work above it, and what neon1 said on a draft option stays private after that option is deleted.
- A free account that neon1 keeps, or that has paid work, shows no closing date and can't use up its one extension. Keep now also calls off a deletion that has only just begun.
- Invoice and project numbers go on after a real organization is reset, so none is given twice.
- A receipt or markup no longer marks its purchase or proposal done. Only a request for a file is.
- A page saved while its editor was closing keeps its preview and search words.
- Decision reminders stop once a project is closed or ended.
- The contact form refuses an address neon1 blocked, as sign-up does.
- When neon1 changes the name on its own account, every organization it works in shows the new name, history included.
- On an iPhone, reloading a page opened from a card link keeps where you had scrolled, rather than going back to the card.
- The guided walkthrough's length reads about four minutes everywhere, as measured. It said three.
- In the walkthroughs, dialogs stand over the whole page instead of being cut off by a card or covered by the bars, the change of terms gives the reason it needs before she signs, and Noor's thoughts carry her own name.
- A dialog's "Discard your changes?" keeps the same margins as the rest of the dialog.
- The FAQs page says its introduction once. A second copy of it, with a "Summary" list, showed above the search box.
- Signing out a device or everywhere, or pressing This wasn't me, while neon1's form check is down still makes your browsers prove your email on neon1's forms again. The request is kept and retried until the check is back.
- A contact form message is saved before it is emailed and removed once the email is taken, so a mail outage delays it instead of losing it. Before rolling back past this, check that no `OUTBOX` row starting `M#` is waiting: older code would remove it unsent.
- On an iPhone, going Back to 1NEON from another page returns to where you left it. It had opened at the top.
- On a phone, a link to a card opens at that card every time. It could stay at the top of the page.
- On a phone, a request's decision ("Duplicate of ...") shows all its words in the work list and on cards instead of cutting off the end.
- In a browser with no saved preferences, Preferences shows the theme your account is using. Changing a size there no longer switches the theme.
- While you type to Neo on a phone, the chat window's buttons stay clear of its top edge, and the source links in the operator's Timers list are tall enough to tap.
- The walkthrough's Start and next buttons center what is in them.
- On Home, a new account's "Request assessment" form always shows in full. It was squeezed under "Next step", down to its title on a small phone, which hid the note it asks for.
- In the walkthroughs, what a person is thinking hangs from the pointer and moves with it, and the page makes room for it. It keeps off buttons, such as Continue and Sign in, and off the label or heading a step is about.

## v0.31.1 - 2026-12-29

### Changed
- After 1NEON spells itself out on the sign-in and folds back, its rings pulse once. Each run plays to its end before a press starts another.

### Fixed
- On an iPhone in DuckDuckGo with its forced dark mode on, the sign-in keeps its box and its own colors. That browser had repainted half of each page.

## v0.31.0 - 2026-12-29

### Added
- Back, Forward, and reload keep your place on public pages too, including pages that rewrite their own address. Scroll memory is now the one every neon1 product shares. A section picked from the menu reopens where you left it, and pressing the one you're on goes to its top.
- When any section in a group is open, an arrow under the group closes them all and returns to the top of it.
- Home, Settings, and profile cards have their own addresses, and search opens them. Opening a Home card that is switched off switches it on.
- A next phase of work can add to what's approved instead of replacing it. Each phase keeps its own price, deposit, hours, changes, and signature.
- More than one person can approve: under People, an admin ticks Approver for a sponsor, stakeholder, or tech contact, who keeps their role. Naming the first approver no longer takes the right from the project's sponsor when they had it as an admin.
- One person is asked to pay an invoice: the billing contact an admin chooses in Settings, else the member whose email gets the invoices, else the project's approver, else the first admin. Everyone else sees that it's due and who has it, and can still pay it.
- neon1 sets how long a proposal's prices hold when it issues one. A month is still the usual.
- A vendor can be saved as one under Systems and accounts, and stays off the access a proposal asks for.
- A read-only page check for releases ([docs/page-check.md](docs/page-check.md)): it sees neon1's own and test organizations for up to an hour, changes nothing, can't open a client's, and emails neon1 when one is opened in production.

### Changed
- In dialogs and Preferences, close buttons and switches are centered on the words beside them.
- Organizations hear "Signed in" only when someone actually signs in, not when they come back on a session they already had.
- Editing the time or cost of an approved change or purchase says first that it ends the approval, then tells whoever approved it. The approval that ended stays on record, and an approval shows the wording it was given for.
- A proposal is prepared for the person who asked. On a request neon1 writes down for someone, it names them.
- On a closed project the client has Report a problem. neon1 reopens it.
- The examples beside each kind of entry fit the kind of project.
- The portal, its emails, proposals, and walkthroughs speak as neon1. The service agreement is edition 2.7, with the same terms; a 2.5 or 2.6 signature still covers approvals.
- Shorter 1NEON help.
- The menu is narrower, and its parts line up at every Controls size: the organization picker and the rows share both edges, and the logos, icons, and names share their columns.
- Sign out and Preferences sit beside neon1 at the menu's foot. Each says its name on the first press and acts on the second.
- What was called 1NEON settings is now Preferences, with a sliders icon. The cog is now the organization's Settings.
- On a phone, where the top bar has too little room for the organization's name, "?" moves into the menu as Help for this page.
- On a desktop, everything keeps at least 1.5 inches from the window's sides, the top bar included, and the page is a quarter smaller. Phones are unchanged.
- The Controls and Content sizes move icons, badges, dots, progress bars, arrows, and avatars with the words beside them. A card's title always stays larger than the text under it.
- The project's Overview, Page, Updates, Work, and Plan buttons follow Controls.
- Small buttons, checkboxes, and links on a desktop measure at least 24px, however small the size settings.
- An item's title no longer collapses in its panel on a short window.
- In dark mode, the sign-in card, dialogs, menus, and pop-ups have a soft glow in the theme's color instead of a black shadow.
- Sign-in codes and security notices come from "neon1 Security", since bright uses the same codes. The address is unchanged.

### Fixed
- On a touch screen, Home's calendar keeps each day a full target: a card placed too narrow for seven of them is drawn wider. In a narrow card, the list under it puts each kind below its title.
- Closing preferences keeps the page where you were. In a walkthrough it no longer steps back off the walkthrough.
- A proposal's expected purchases no longer end in two periods.
- On a proposal, the two sides of "What each of us will do" get equal width.
- A long email address in a proposal's acceptance box wraps inside the box.
- Opening the menu puts the keyboard on the page you're in, and the menu shows a shadow where more rows lie above or below. Both had stopped working.
- Where the menu has to scroll, its edge no longer shaves the last pixels off a row.
- The hourly and daily passes (automatic charges, payment checks, reminders, suspensions, check-ins) go money first and can run apart from the mail (`split_passes`, turned on once this code is live), and one that is cut short goes on from the organization it stopped at instead of skipping the rest until the next hour or day.
- An alarm for errors the API logs, and one for any failed automatic charge, payment check, or record copy.
- Home opens about a second sooner on a slow phone: on an emulated Pixel 7 on Slow 4G its main content shows at about 2.4 s, down from 3.3 s. Its data and page code start downloading as soon as the session answers, it is drawn once instead of several times, and the help sheet's words come after the first screen.
- When 1NEON takes over a second to open, the first screen comes in with one short fade instead of two longer ones.
- The bell for new notifications fades a tint instead of repainting itself, so a page left open uses less of the device.
- Lists start on their heading's line, stacked cards, notices, and the next step start their words on one column, and the timeline key's gaps match.
- Contact messages, reports, and requests are emailed straight to neon1 when the alert service is down, slow, or can't send.
- A locked copy of a signed or paid record that can't be saved waits and is tried again, instead of only being logged.
- Another site's page can't ask for a form's challenge in a visitor's name.
- A pass that emails people never writes to the same organization twice after it is cut short, and two overlapping runs send a held bug report once.
- A closeout record opened before the final invoice says "Price so far", not "Final price", and both reports say when a change without a set amount isn't in the price.
- A closed or ended project no longer asks the client to accept, choose, or initial anything, and nothing on it shows as late. Unpaid invoices stay.
- Cancelled, declined, and duplicate work no longer counts as done or open, and offers nothing to accept.
- A fully credited invoice that nobody paid reads "credited", not "paid".
- The hours card says what was billed past the high end, and no longer mentions a fixed price where none was agreed.
- Client people are addressed directly about who can approve, and viewers aren't offered actions they can't take.
- A proposal no longer asks for files already sent, or prints unanswered questions as what was learned.
- Closeout records and status reports list only what's still open.
- An option nobody rated shows no scores.
- Care plan hours leave out free fixes and work done before the plan began.
- A purchase invoice says a receipt is in Files only when one is.
- A file asked of one person is no longer asked of everyone else.
- A change already billed, or on a finished project, no longer reads "Not in this price yet".
- With every project archived, 1NEON says so instead of "No projects yet".
- A risk is listed for its owner under Needs you only when its review is due soon.
- neon1 can give a later "Free fixes through" date when recording a handover, so the page shows the period that was promised.
- The hours list names an invoice only when that invoice charges those hours, and otherwise just says "billed".
- A fixed price with more than one dollar amount in it can't be saved, since only the first would be billed. A repeating fee written after the total, like $4,800 fixed + $85/month, still can.
- Proposals, quotes, their Word copies, and the hours and price cards say that any sales tax that applies is added on the invoice.
- The project list and board say a project is waiting on the client while an issued option waits for their choice, even before the card reaches Decide.

## v0.30.2 - 2026-12-29

### Fixed
- The menu's top row fits at every Controls size: the light and dark switch is no longer cut off with Controls under 100%, on phones over 110%, or when Sign out opens to its name.
- A closeout record's final price, on the page and in Word, includes the changes agreed along the way and takes off credits. Before, it repeated the first approved price.
- An earlier phase that was invoiced to its end stays in both prices after a later one is approved.
- A status report's approved price includes agreed changes, and its invoiced and paid figures leave out care plan months and purchases passed on.

## v0.30.1 - 2026-12-29

What bright needs before it opens. neon1-aws-core's github stack goes first, then bright's production stack: this release's plan reads the sign-in client id it publishes.

### Changed
- A code email asked for at bright names bright and links to it.
- The terms and the cookie notice cover bright now that it opens. Nobody has to accept the terms again.
- Shorter help answers.

### Fixed
- Deleting an unconfirmed sign-up or a free organization keeps a sign-in account bright also uses. If that can't be checked, nothing is deleted and the next run tries again.
- Resetting a lost passkey (`scripts/reset-sign-in.mjs`) keeps the person's place in bright, and works for someone who uses only bright.

## v0.30.0 - 2026-12-28

[Every change in this release](https://github.com/neon1llc/neon1-1NEON/blob/v0.30.0/docs/releases/v0.30.0.md).

### Added
- An email when a new browser signs in, with "This wasn't me" to sign every device out.
- Your devices and Recent activity under Security, with Sign out and Sign out everywhere.
- Remove a passkey from Settings.
- With a passkey, sensitive steps take it; an emailed code no longer approves them.
- After "This wasn't me", agreement, payment, and people changes wait 24 hours or for a passkey, and admins are told.
- neon1's own sign-in needs a passkey to open client work.
- Email addresses can't be changed from outside 1NEON, and only sign-ins made through 1NEON count.
- The contact form on neon1.tech can use a human check and an emailed code, off unless a dev switch turns it on.
- A message to the contact, bug, or feedback form whose hidden spam trap was filled now arrives marked "possible spam" instead of being dropped, so a browser's autofill can't lose it.
- neon1 can let a client's email domain through if a public blocklist ever catches it.
- The public forms and the check each take at most five requests a second.
- The restore drill runs on production with `--env prod`: copies are restored, checked, and deleted. First run: table back in 4 minutes.
- Work, a new view of a project: list, board, timeline, and calendar, with priorities, labels, sub-items, relations, deliverables, and parts. Plan shows deliverables and their due dates.
- Updates, shared pages, and saved views. Search finds work, people, and files.
- Built-in and custom workflows, project types by service, and quick fixes that can grow into projects.
- Change approvals, risks, care hours, a status report, and a closeout record.
- Free accounts can invite two people and sign neon1's service agreement.
- Billing details for organizations, credits marked as a discount or a refund, and automatic charges with notice.
- Bank disputes and returns show on the invoice, and neon1 records money it sends back.
- Settings: themes, size, and billing details.
- Neo's Project tab, which answers about your work from AI credit, is built and not yet turned on.
- For neon1: clients, chat, suspensions, access that can be turned off, and pausing all of 1NEON.
- A failed automatic payment tells accounts payable when it will be retried and how to stop it.

### Changed
- Releases v0.29.1 and earlier can't be restored by a rollback.
- **Download everything** includes your billing details and your chat with neon1.
- Opening 1NEON shows its background alone until the session answers, then the whole screen; the word "Loading…" no longer comes and goes first.
- Deleting a quiet free account now finishes by removing its sign-in.
- "This wasn't me" says that it removes sign-in methods added in the last seven days, and a removed one says why it no longer works.
- On a desktop (mouse, 1024px and wider) everything is 25% larger, and the Controls and Content sliders scale from that new 100%. Phones and print are unchanged.
- Sign-in, the FAQs, the legal pages, and the sample project take neon1.tech's own footer and, but for the sample project, its bar, from the site's shared file. Sign-in stands over the landing's background in the theme in use. 1NEON's own pages (FAQs, sample project, service agreement) are linked under the sign-in card.
- Privacy, terms, and cookie pages are built from the corpus export, so each shows its summary, and a check fails if a page drops a block.
- The Privacy page is now Privacy in 1NEON, one part of the privacy policy. Sign-up, the footer, and the agreement link to the whole policy.
- A saved card or bank account is named only to admins and neon1. Everyone else sees only that one is saved.

### Fixed
- The accounts-payable address also hears when a charge is scheduled or a payment fails.
- Money sent back on a credit now emails the client, like other invoice and payment news.
- A status report no longer lists work as past due while its project is paused.
- Files lists invoices and proposals before uploads, and work that is late but not yours sits under Project delays.
- A payment the bank takes back reopens its invoice with the invoice's terms from that day, not already overdue.
- A phone held sideways: long statuses and names stay in their rows, the Clients table's heads don't collide, and small links have full-size tap areas.
- Going from dark to light, Neo's button turns white as gently as the page does.
- A disputed invoice says whether an agreed credit is already off the balance, and shows one deadline.
- Home, project boards, and status reports say what is late and whose move it is; a free account's draft no longer says it waits on neon1.
- Files counts uploads apart from invoices and proposals. Alert counts on All clients carry words, and All clients projects can be ordered by what needs attention.
- Sign-in leads with the email field, a phone's sign-up asks for what's needed first, and the demo opens without the tour.
- Escape pressed while search is still loading now cancels it, so it doesn't open afterwards.
- The plan screen on iPhone no longer grows by a few pixels below the deliverables after a turn of the phone or a print.
- Payments, credits, and invoices stay correct through double presses, lost replies, and changes made at the same moment.
- A quick fix is never charged automatically before you accept the work, and a charge held by a pause or turn-off waits for a new day with notice.
- Messages, emails, and saves are no longer duplicated, lost, or silently skipped.
- Phone layout, offline, and dark theme faults.
- Walkthroughs and the sample project show an estimate's two-week invoice, and say texts start once texting is on.
- Escape pressed more than once no longer closes a form with unsaved changes.
- The Neo walkthrough scrolls a field out of Neo's way when his button has stepped aside for it, instead of stopping.
- A reset that stops partway can be resumed, stops edits until it ends, and alerts neon1.

### Security
- Drafts, what neon1 wrote on them, chat reports, and private messages stay with neon1.
- Sign-up and invitations refuse blocked, temporary, and malicious email addresses, and offer a review request.
- Free accounts with work, a hold, or a turn-off aren't deleted early. Deleting an organization removes its sign-in accounts.
- A reported sign-in also holds resetting, archiving, and restoring a project, and issuing, sending, and voiding an invoice.
- Adding or removing a sign-in method takes a confirmation from the last ten minutes, and waits while a reported sign-in is held.
- "This wasn't me" also removes sign-in methods added in the last seven days, and holds moving a project to Trash.
- Someone's suspension or turned-off sign-in shows only to them, their admins, and neon1.

## v0.29.6 - 2026-12-27

### Changed
- The privacy policy and cookie notice match the website's new editions.

## v0.29.5 - 2026-12-27

- Changing sign-in methods asks you to confirm it's you again.
- Form and chat limits count one home connection as one sender.

## v0.29.4 - 2026-12-26

### Fixed
- An invite link's email address no longer reaches access logs. 1NEON takes it out of the address once the sign-in form has it.

## v0.29.3 - 2026-12-25

### Changed
- The privacy policy and cookie notice describe neon1.tech's new visitor monitoring and access logs. 1NEON itself isn't monitored.

## v0.29.2 - 2026-12-25

### Fixed
- Booking links go to calendly.com/book-neon1/initial. The old link stopped working.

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
