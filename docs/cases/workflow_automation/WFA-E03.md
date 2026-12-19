# WFA-E03: A won event deal sets up its own folder, board and draft invoice

Brightwater Event Co. (11 staff plus seasonal crews, Asheville), workflow automation, simple, established workflow, 2027-02-08 to 2027-05-07.

An event producer signs up as a prospect after a retreat went out with no vendor folder and an invoice three weeks late. A paid discovery maps the handoff and Gordon corrects what counts as signed. The build ties Pipedrive, Dropbox, Trello and QuickBooks together, then double-creates a board on its first live deal.

Replay: 150 events, 147 calls; 142 native, 2 workaround, 3 gap, 3 outside 1NEON; 11 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Marisol Teague, Owner and lead producer | admin | sponsor, decision_maker | On site at events Thursday to Sunday and answers from her phone. At her desk Monday mornings. Writes at night after load-out. |
| Gordon Pruitt, Operations and accounts manager | editor | process_owner | Tuesday to Friday, 8 to 4:30, two-screen desktop. Writes short and in numbers. On vacation March 15 to 19. |
| Tamsin Rowe, Sales and client coordinator | editor | process_owner | Monday to Thursday, 9 to 5, laptop. Works from home Wednesdays. Owns the sales sheet. Chatty, asks before she changes anything. |
| Hana Delacroix, Outside bookkeeper | outside 1NEON | stakeholder | Reconciles QuickBooks on the first Tuesday of the month. Never signs in; Gordon relays her rules. |
| Ruben Ayala, Meeting planner, Blue Ridge Dental Society | outside 1NEON | stakeholder | Brightwater's customer on the first live deal. Signs contracts by e-signature on his lunch break. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons on a laptop. Writes a test beside every automation he builds. |

## Sources

- **S1** [Step 7 Consulting, case study](https://step7consulting.com/work/case-study-event-mgmt-workflow-automation-zapier/) (small)
  1. "Sales opportunities lived in Excel spreadsheets, which often had inconsistent formatting or missing data."
  2. "Project information was stored in Word documents, with information often becoming more outdated with the passage of time."
  3. "Invoices were created manually in QuickBooks, and customer payments had to be manually associated with the project."
  4. "We mapped the entire documentation process, identified bottlenecks, and validated the automation design with the client."

## Log

### Mon, Feb 8, 2027

- 8:41 PM Marisol Teague: Back from the Harlan Biotech debrief, where no vendor folder had been made and the invoice went out three weeks late, Marisol follows a florist's referral and fills in the form. `POST /auth/signup` "Marisol Teague"
- 8:49 PM Marisol Teague: `GET /me`
- 8:58 PM Marisol Teague: `POST /t/{org}/projects` "Won deal to event ready"
- 9:14 PM Marisol Teague: `POST /t/{org}/projects/{project:disc}/items` "A signed deal should set the event up by itself" [S1:2]
- 9:36 PM Marisol Teague: `POST /t/{org}/docs` "brief-harlan-biotech-retreat.docx" [S1:2]
- 9:37 PM Marisol Teague: `POST /t/{org}/docs/{doc:brief}/done?p={project:disc}`

### Tue, Feb 9, 2027

- 7:44 AM Marisol Teague: Marisol brings in the two people who touch a deal after her, from her phone before the office opens. `POST /t/{org}/members/invite`
- 9:12 AM Gordon Pruitt: `GET /me`
- 9:15 AM Gordon Pruitt: `GET /t/{org}/projects/{project:disc}`
- 9:41 AM Gordon Pruitt: `POST /t/{org}/projects/{project:disc}/items` "QuickBooks Online, one invoice at a time" [S1:3]
- 10:29 AM Gordon Pruitt: `POST /t/{org}/projects/{project:disc}/items/{item:ask}/comments` "Harlan went out February 3 for the retreat that ran January 14. I could not start it until Tamsin's signed contract reached me, and then I had to find the de..." [S1:3]
- 3:55 PM Pradeep Tathineni: The new-prospect email reaches Pradeep at his desk; he reads the form and the request before replying. `GET /me`
- 4:11 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:disc}`
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Marisol, Gordon and Tamsin. I read the request, the Harlan brief and the invoice. The first step is a short call this week, then I'll tell you plainly whe..."
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items/{item:ask}/triage`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items` "What happens between a yes and the first vendor call?" [S1:4]
- 8:34 PM Marisol Teague: `GET /me`
- 8:41 PM Marisol Teague: `POST /t/{org}/projects/{project:disc}/items/{item:flow}/comments` "Tamsin takes the yes, makes a Word brief, and emails the contract. Gordon makes the folder and the invoice when the signed copy lands, and I make the Trello ..." [S1:2]

### Wed, Feb 10, 2027

- 10:07 AM Tamsin Rowe: `GET /me`
- 10:12 AM Tamsin Rowe: `POST /t/{org}/docs` "pipeline-2027-FINAL.xlsx" [S1:1]
- 10:13 AM Tamsin Rowe: `POST /t/{org}/docs/{doc:sheet1}/done?p={project:disc}`
- 10:19 AM Tamsin Rowe: `POST /t/{org}/projects/{project:disc}/items` "The sales sheet, pipeline-2027" [S1:1]
- 10:44 AM Tamsin Rowe: `POST /t/{org}/projects/{project:disc}/items/{item:flow}/comments` "ok so I move a row to Won when the client says yes on the phone, which is usually weeks before the signed contract comes back. Gordon wants it signed. I thin..." [S1:1]

### Thu, Feb 11, 2027

- 12:40 PM Pradeep Tathineni: Pradeep and Marisol talk for 35 minutes while she walks a load-in at the Grove Park ballroom. She names Pipedrive, Trello, Dropbox and QuickBooks, and says she might try Zapier herself.
- 1:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items` "Show me one deal being set up, by video or photos"

### Sat, Feb 13, 2027

- 10:12 PM Marisol Teague: After Saturday's load-out Marisol uploads the video Gordon filmed on his phone on Friday. `POST /t/{org}/docs` "gordon-sets-up-a-deal.mov" **(gap)** expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files..
- 10:19 PM Marisol Teague: `POST /t/{org}/projects/{project:disc}/items/{item:rec}/comments` "It says it only takes PDFs and pictures, so Gordon's video won't go up. In my words: Tamsin gets the yes and writes the brief in Word, Gordon makes the folde..."

### Tue, Feb 16, 2027

- 3:10 PM Pradeep Tathineni: Pradeep reads Marisol's typed steps on Tuesday, since Monday was a holiday and the office was closed. `GET /me`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/move`
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items` "Read the sheet, the Harlan brief and invoice, and Marisol's steps; first call with her"
- 4:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items` "Map the handoff and design the automatic version"
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/proposals`

### Wed, Feb 17, 2027

- 8:12 PM Marisol Teague: `GET /me`
- 8:20 PM Marisol Teague: `POST /t/{org}/projects/{project:disc}/items/{item:opt}/comments` "If we go ahead and build it, does the $1,200 come off? Gordon also wants to see a price for the build before I say yes to anything bigger, so I'd like to say..."
- 8:41 PM Marisol Teague: `POST /t/{org}/projects/{project:disc}/items/{item:opt}/approve` **(gap)** expected 201, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..

### Thu, Feb 18, 2027

- 12:50 PM Marisol Teague: `POST /t/{org}/chat` "I tried to approve the discovery last night and it says that opens once we're working together. Did I do something wrong? I'm on site until about 6."
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/chat` "You didn't do anything wrong. A new account can't sign for paid work until I move it across, and I'm doing that now. At your desk, sign the service agreement..."
- 4:22 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items/{item:opt}/comments` "Yes, $600 comes off the build price if you say yes within 60 days of the design being confirmed. I'll write that on the build proposal so Gordon can see it o..."

### Mon, Feb 22, 2027

- 9:33 AM Marisol Teague: Marisol finally has a Monday morning at her desk, three days after promotion, with no event until Thursday. `GET /me`
- 9:36 AM Marisol Teague: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:52 AM Marisol Teague: `POST /t/{org}/agreement/sign`
- 9:58 AM Marisol Teague: `POST /t/{org}/projects/{project:disc}/items/{item:opt}/approve`
- 2:44 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:disc}`
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/move`
- 2:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/invoices/{invoice:dep}/issue`
- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items` "Send ten real deals from last year, five won and five lost"
- 3:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items` "Export the QuickBooks products and services list"

### Wed, Feb 24, 2027

- 10:02 AM Tamsin Rowe: `GET /me`
- 10:08 AM Tamsin Rowe: `POST /t/{org}/projects/{project:disc}/items/{item:t1}/comments` "Oops, the sheet I put up on the 10th was the January copy, so it is missing everything since the 22nd. I'm uploading the real one now and taking the old one ..." [S1:1]
- 10:11 AM Tamsin Rowe: `POST /t/{org}/docs` "pipeline-2027-feb24.xlsx" [S1:1]
- 10:12 AM Tamsin Rowe: `POST /t/{org}/docs/{doc:sheet2}/done?p={project:disc}`
- 10:14 AM Tamsin Rowe: `DELETE /t/{org}/docs/{doc:sheet1}?p={project:disc}`

### Thu, Feb 25, 2027

- 8:50 AM Gordon Pruitt: `GET /me`
- 8:55 AM Gordon Pruitt: `POST /t/{org}/docs` "qb-products-and-services.csv" [S1:3]
- 8:56 AM Gordon Pruitt: `POST /t/{org}/docs/{doc:items}/done?p={project:disc}`
- 9:03 AM Gordon Pruitt: `POST /t/{org}/projects/{project:disc}/items/{item:t2}/comments` "47 service lines in the list. Linens is there three times: Linens, Linens - rental and Linen rental 2025. I only bill from two of them, and Hana has never to..." [S1:3]
- 9:06 AM Gordon Pruitt: `PATCH /t/{org}/projects/{project:disc}/items/{item:t2}`
- 4:18 PM Tamsin Rowe: `POST /t/{org}/projects/{project:disc}/items/{item:t1}/comments` "Ten deals are in the new sheet, tabs Won and Lost. Three of the five lost ones never got a venue, so I can't tell you an event date for them." [S1:1]
- 4:20 PM Tamsin Rowe: `PATCH /t/{org}/projects/{project:disc}/items/{item:t1}`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/invoices/{invoice:dep}/payments`

### Fri, Feb 26, 2027

- 3:48 PM Pradeep Tathineni: `POST /t/{org}/docs` "handoff-map-draft-1.pdf" [S1:4]
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:map}/done?p={project:disc}`
- 3:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items` "Watched Tamsin take a call to a signed contract, then Gordon build its invoice; drew the first map"
- 4:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items/{item:flow}/comments` "Draft map is up: seven steps from yes to first invoice, four of them retyping. In the ten deals, 31 of 212 sheet rows have no usable event date, and 14 invoi..." [S1:4]

### Mon, Mar 1, 2027

- 9:58 AM Marisol Teague: `POST /t/{org}/projects/{project:disc}/items/{item:flow}/comments` "Step 5 is wrong, and that one's on me. I typed that I make the Trello board, but my lead on site makes it, usually the Wednesday before load-in, and it's the..." [S1:2]

### Tue, Mar 2, 2027

- 10:41 AM Gordon Pruitt: `GET /me`
- 10:49 AM Gordon Pruitt: `POST /t/{org}/projects/{project:disc}/items/{item:flow}/comments` "Step 4 says Won. I don't invoice at Won. I invoice when the signed contract is in and the deposit percent is on it, and Hana told me last year never to numbe..." [S1:3]
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/items` "Nothing starts at Won. The automation starts at Contract signed" [S1:4]

### Thu, Mar 4, 2027

- 12:35 PM Pradeep Tathineni: By phone at 7:45, before Marisol's load-in, Pradeep reads the design to Marisol, Gordon and Tamsin. Gordon corrects the invoice numbering rule and Tamsin asks for an alert when a date is missing. `POST /t/{org}/projects/{project:disc}/items` "Phone walk-through of the design with all three; wrote up Gordon's and Tamsin's corrections and priced the build"

### Mon, Mar 8, 2027

- 9:19 AM Marisol Teague: `GET /me`
- 9:35 AM Marisol Teague: `POST /t/{org}/projects/{project:disc}/items/{item:req}/comments` "I read the design on my phone Sunday night and it matches how we really work now. The one line I need in writing: the machine drafts the invoice and Gordon s..." [S1:4]
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/invoices`
- 2:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/invoices/{invoice:dfin}/issue`

### Thu, Mar 11, 2027

- 2:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/invoices/{invoice:dfin}/payments`

### Fri, Mar 12, 2027

- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:disc}/move` (workaround) The discovery and the build are one engagement, but the build's approval can't follow the discovery's in the same project, so a second project repeats the context and the credit is a hand-written line..
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/projects` "Contract signed to event ready"
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Invoices are made as drafts, and Gordon sends every one" [S1:3]
- 1:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Contract signed sets up the whole event"
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Folder and board only"
- 2:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/proposals`

### Mon, Mar 15, 2027

- 9:20 AM Marisol Teague: `GET /me`
- 9:34 AM Marisol Teague: `POST /t/{org}/projects/{project:build}/items/{item:oa}/comments` "$5,800 is a lot right after the $1,200, so I've read it three times. Is that the final number, and what do I pay every month once it runs?"

### Tue, Mar 16, 2027

- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items/{item:oa}/comments` "It's fixed at $5,800 and only changes if you approve a change, and the final invoice takes $600 off for the discovery. After that you pay Pipedrive, Zapier a..."

### Mon, Mar 22, 2027

- 9:48 AM Marisol Teague: Gordon is back from vacation this morning and Marisol reads the proposal again with him standing at her desk. `GET /me`
- 9:51 AM Marisol Teague: `GET /t/{org}/projects/{project:build}`
- 9:58 AM Marisol Teague: `POST /t/{org}/projects/{project:build}/items/{item:oa}/approve`
- 3:22 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:build}`
- 3:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:dep2}/issue`
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Pipedrive: stages through Contract signed, required fields, and who may move a deal there"
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Fix the 31 sheet rows with no usable event date"
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Cut the 47 QuickBooks service lines down to the ones you really bill"
- 4:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Linens: keep one line and retire the other two"
- 4:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Automation 1: Contract signed makes the Dropbox folder and the Trello board" [S1:4]
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Automation 2: the final-numbers card done drafts the QuickBooks invoice"
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Automation 3 and the alerts: a payment updates the deal, and a missing field emails Tamsin" [S1:1]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "One stage change could fire an automation twice"
- 4:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:metric}` "Minutes to set up one signed deal"

### Tue, Mar 23, 2027

- 11:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Pipedrive account set up, stages through Contract signed, required fields, and Tamsin as the only mover"
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:p1}`

### Wed, Mar 24, 2027

- 10:12 AM Tamsin Rowe: `POST /t/{org}/projects/{project:build}/items/{item:p2}/comments` "Fixed 22 of the 31 rows by calling or digging up the old email. Nine have no date because the client never came back, so I'm marking those Lost instead of gu..." [S1:1]
- 10:15 AM Tamsin Rowe: `PATCH /t/{org}/projects/{project:build}/items/{item:p2}`

### Thu, Mar 25, 2027

- 11:03 AM Gordon Pruitt: `GET /me`
- 11:05 AM Gordon Pruitt: `GET /t/{org}/projects/{project:build}`
- 11:11 AM Gordon Pruitt: `POST /t/{org}/projects/{project:build}/items/{item:p3}/comments` "Linens now has one line, Linens - rental, at $5.25. I hid 11 of the 47 under Do not use. The other 36 I want Hana to look at when she reconciles Tuesday the ..." [S1:3]

### Mon, Mar 29, 2027

- 1:45 PM Pradeep Tathineni: The check for the deposit, mailed March 25, reaches Pradeep's mailbox on Monday. `POST /t/{org}/projects/{project:build}/invoices/{invoice:dep2}/payments`

### Tue, Mar 30, 2027

- 10:05 AM Tamsin Rowe: `POST /t/{org}/projects/{project:build}/items/{item:z1}/comments` "When we sign a venue or a rental company I send two emails asking for a W-9 and the vendor contract. Could the folder have a Vendor contracts subfolder and t..."
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "A Vendor contracts folder and a W-9 checklist on every new board"
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items/{item:z2}/comments` "First test invoice drafted Linens at $4.50, the old line. Retired lines still matched by name, so I'm matching on the QuickBooks item ID now and the test pas..."

### Wed, Mar 31, 2027

- 9:36 PM Marisol Teague: `GET /t/{org}/projects/{project:build}`
- 9:41 PM Marisol Teague: `POST /t/{org}/projects/{project:build}/items/{item:chg}/approve-change`

### Tue, Apr 6, 2027

- 12:41 PM Ruben Ayala: On his lunch break Ruben signs the Blue Ridge Dental Society fall retreat contract by e-signature, and Tamsin gets the signed PDF in her inbox.
- 12:55 PM Tamsin Rowe: `POST /t/{org}/projects/{project:build}/items/{item:z1}/comments` "Moved Blue Ridge Dental to Contract signed at 12:52 and two Trello boards showed up, identical. The Dropbox folder only came out once, thank goodness."
- 2:18 PM Hana Delacroix: On her first-Tuesday reconcile, Hana okays Gordon's 36 other service lines by phone, and says drafted invoices are fine if numbers run in order and a voided number is never reused. [S1:3]
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items/{item:z1}/comments` "Pipedrive fires once when the stage changes and again when the signed PDF is attached to the deal. I added a check for a board already linked to the deal, re..."
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Duplicate Trello board on the first live deal: cause found, check added, tested twice"

### Fri, Apr 9, 2027

- 2:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:z1}`
- 2:07 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:z2}`

### Tue, Apr 13, 2027

- 10:19 AM Gordon Pruitt: `GET /t/{org}/projects/{project:build}`
- 10:26 AM Gordon Pruitt: `POST /t/{org}/projects/{project:build}/items/{item:z2}/comments` "First real draft came up for Blue Ridge Dental: deposit 30 percent of $18,400, so $5,520, every line right. I read it, sent it from QuickBooks at 10:20, and ..." [S1:3]
- 11:41 AM Tamsin Rowe: `GET /t/{org}/projects/{project:build}`
- 11:48 AM Tamsin Rowe: `POST /t/{org}/projects/{project:build}/items/{item:z3}/comments` "The alert fired on the Greer wedding this morning because the date said October sometime. I fixed it before it reached Gordon, and that one would have drafte..." [S1:1]

### Fri, Apr 16, 2027

- 1:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:metric}`

### Tue, Apr 20, 2027

- 2:10 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:build}`
- 2:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Tamsin and Gordon each run a deal from Contract signed to a sent invoice, alone"

### Fri, Apr 23, 2027

- 3:15 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:build}`
- 3:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "When the machine says it stopped, or a board is missing"
- 3:27 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:ha}` "Pipedrive, Zapier and Trello are on a Brightwater company address. Dropbox and QuickBooks were already Brightwater's."
- 3:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:hb}` "Marisol is owner on all three new accounts. Tamsin and Gordon are users, and the owner logins are in the company password manager."
- 3:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:hc}` "The runbook is written here and a copy is in the Brightwater Dropbox under Admin."
- 3:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:hd}` "Tamsin ran a deal alone on Tuesday the 20th and Gordon on Thursday the 22nd. Both sent a draft invoice without me touching anything."
- 3:33 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:he}` "The Word brief template is retired and the old sales sheet is set to read-only. The three-copy brief folder is archived."
- 3:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:hf}` "My access to the three accounts is a guest seat that ends June 22, when the free fixes end."
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices` (workaround) The discovery credit is a hand-typed negative line, not a link to the first project's paid invoice, so the finance side can't see where $600 came from.. [S1:3]
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Fixes and questions through June 22"
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`
- 4:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/handover`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bfin}/issue`

### Mon, Apr 26, 2027

- 9:52 AM Marisol Teague: `GET /me`
- 10:09 AM Marisol Teague: `POST /t/{org}/projects/{project:build}/handover/accept`

### Fri, Apr 30, 2027

- 3:10 PM Gordon Pruitt: `POST /t/{org}/projects/{project:build}/items/{item:care}/comments` "Sent $2,000 by ACH today. I'm holding the last $1,940 until Hana sees the $600 credit line, because she reconciles Tuesday and wants it matched to the Februa..." [S1:3]
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bfin}/payments`

### Mon, May 3, 2027

- 10:32 AM Tamsin Rowe: `POST /t/{org}/projects/{project:build}/items/{item:care}/comments` "I renamed the Deposit % field in Pipedrive to Deposit pct on Friday so it matches the contracts. This morning's wedding deal made a board and a folder but no..."
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items/{item:care}/comments` "The rename broke the field match, and an empty match isn't a missing field to the alert. I've pointed it at the field's ID so a rename can't break it again, ..."
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Renamed Pipedrive field broke the invoice draft: re-pointed by ID, silent-run alert added"

### Tue, May 4, 2027

- 10:07 AM 1NEON: `JOB overdue`

### Wed, May 5, 2027

- 9:40 AM Gordon Pruitt: `POST /t/{org}/projects/{project:build}/items/{item:care}/comments` "Hana is fine with the credit line, it matches the February deposit. I sent the last $1,940 by ACH this morning."
- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bfin}/payments`

### Fri, May 7, 2027

- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`
