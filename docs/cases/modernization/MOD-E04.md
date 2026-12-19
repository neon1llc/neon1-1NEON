# MOD-E04: Retiring a 2008 ERP: eighteen years of data into Intacct, and the orders that still had to become invoices

Hartsock Industrial Service (140 staff, 5 branches, Columbus HQ), modernization, involved, core workflow, 2027-02-02 to 2027-08-27.

A 56-year-old Ohio industrial service company is moving finance to Sage Intacct after eighteen years on one SQL Server ERP. Pradeep scopes a fixed-price data migration, rehearses it three times, and discovers that acquired-company history and a Salesforce-to-invoice hand-keying step were never in the price. Two change orders, a voided invoice, and a duplicate-order scare later, the old server is retired and billing runs from Intacct.

Replay: 350 events, 342 calls; 323 native, 4 workaround, 16 gap, 7 outside 1NEON; 1 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Gareth Pruitt, IT Manager | admin | sponsor, tech_contact | Runs a two-person IT team and the SQL server himself. At his desk 7 to 4, answers fast before 11 and slowly after. Out May 24 to 28 on a fishing trip with no signal. |
| Lorraine Beck, VP Finance and CFO | admin | decision_maker | Phone-first, 7:30 to 5. Disappears into month-end close for the last two business days and the first five of every month. Signs only after reading. Away April 12 to 16 at her daughter's wedding. |
| Tamika Oyelaran, Billing and AR Supervisor | editor | stakeholder | Supervises two billing clerks, 7 to 4 at the billing desk. The last business day and the first three of every month are invoice run and collections, and she writes nothing. The exceptions are July 1 and 6, when she is watching the new system. |
| Priya Raman, Salesforce Administrator | editor | tech_contact | Works Monday to Thursday, 8 to 5, mostly from home on a laptop. Does not work Fridays. Owns the Salesforce sandbox and its refresh schedule. |
| Owen Fitzgerald, Sage Intacct implementation consultant, partner firm | outside 1NEON | stakeholder | Billed to Hartsock directly. Works from Cleveland, 8 to 5, talks to Pradeep by phone and shared screen. Never on 1NEON. |
| Walt Dombrowski, Retired contractor who wrote JobTrac's custom stored procedures | outside 1NEON | stakeholder | Retired in 2019, lives in Sarasota in winter, answers a landline in the evening and never email. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern weekdays. Hartsock days are Tuesday and Thursday. On other days he answers between other clients' work, and runs rehearsals and the cutover when the plan needs him. |

## Sources

- **S1** [On Now Digital, case study](https://www.onnowdigital.com/case-study-data-migration) (mid)
  1. "With 55+ years in business"
  2. "After using the same ERP system for more than a decade"
  3. "There was a lot of trepidation going into this,"
  4. "Clean and reformat the existing data to match the new data structure"
  5. "Over the course of a year, we extracted and reformatted every data point"
  6. "We were able to design a custom integration that syncs sales orders"
  7. "we would have been stuck invoicing out of the old system"
  8. "Our client didn’t need to hire additional employees"
  9. "migrating years of legacy data required more time"

## Log

### Tue, Feb 2, 2027

- 9:12 AM Gareth Pruitt: Gareth Pruitt emails neon1: finance is moving to Sage Intacct this year, and a company founded in 1971 has eighteen years of ERP data nobody on his two-person IT team has time to untangle. [S1:1]
- 9:51 AM Pradeep Tathineni: `GET /me`
- 9:58 AM Pradeep Tathineni: After a short reply to Gareth, Pradeep opens the organization before they talk. `POST /orgs` "Hartsock Industrial Service"
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/members/invite`

### Wed, Feb 3, 2027

- 7:48 AM Gareth Pruitt: Gareth opens his invitation at his desk before the 8 o'clock server check. `GET /me`
- 7:52 AM Gareth Pruitt: `GET /t/{org}/projects`
- 8:10 AM Gareth Pruitt: `POST /t/{org}/projects` "Retire JobTrac: history into Intacct, orders into invoices"
- 8:34 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items` "Move eighteen years of JobTrac data into Intacct without losing an invoice"
- 8:52 AM Gareth Pruitt: `POST /t/{org}/docs` "jobtrac-tables-and-row-counts.xlsx"
- 8:53 AM Gareth Pruitt: `POST /t/{org}/docs/{doc:schema}/done?p={project:main}`
- 9:21 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I'll be straight: I'm nervous about this one. The sheet lists 412 tables and I can tell you what maybe forty of them do. If the move goes wrong it's the bill..." [S1:3]
- 12:40 PM Pradeep Tathineni: `GET /me`
- 12:44 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thanks Gareth. Forty is a fine start, most of the 412 will turn out to be empty or temporary. I'll need a restored copy of last night's backup on a machine t..."

### Thu, Feb 4, 2027

- 8:35 AM Tamika Oyelaran: Tamika opens her invitation at the billing desk, coffee in hand, before the clerks start. `GET /me`
- 8:38 AM Tamika Oyelaran: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:55 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Here is how a bill gets made today. Priya's team closes the order in Salesforce, a clerk prints it, Dee or Marisol keys it into JobTrac, JobTrac prints the i..." [S1:7]
- 9:20 AM Priya Raman: Priya opens her invitation on her home laptop between two Salesforce tickets. `GET /me`
- 9:41 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "On my side a closed-won deal makes an Order record with its lines. There's a field called JobTrac Order No that the clerks type in after they key it, so I kn..."
- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "JobTrac ERP database, SQL Server 2008 R2" [S1:2]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sage Intacct, sandbox and production tenants"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Salesforce production org and the sandbox Priya refreshes"
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What makes an invoice today, from the Salesforce order to the printed page?" [S1:7]
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which of the 412 tables does anyone still read?" [S1:2]
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who wrote JobTrac's custom stored procedures, and can anyone still ask them?" [S1:2]
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receivables aging and the trial balance tie to the penny on the cutover date"
- 11:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every open sales order carries across with its Salesforce number"
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Last three year-end trial balances and receivables agings, as printed"
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dwalt}/comments` "Gareth, does anyone have a phone number for the person who wrote these? Nine of them touch receivables and I'd rather ask than guess."

### Fri, Feb 5, 2027

- 8:15 AM Gareth Pruitt: `GET /me`
- 8:22 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:dwalt}/comments` "Walt Dombrowski. He retired in 2019 and he doesn't do email. I found a landline on an old contractor form and I'll try it tonight, but he spends winters in S..."

### Mon, Feb 8, 2027

- 8:02 AM Lorraine Beck: Lorraine opens her invitation on her phone in the parking lot, before the Monday finance meeting. `GET /me`
- 8:06 AM Lorraine Beck: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:21 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "One rule before you price anything: I am not adding headcount for this. Tamika's two clerks can't come off the billing run for a month, so whatever you propo..." [S1:8]

### Tue, Feb 9, 2027

- 12:10 PM Gareth Pruitt: Gareth restores last night's backup to a scratch server and sends Pradeep the 14 GB file by SFTP over his lunch hour. Nothing about the copy is recorded in 1NEON. **(gap)** A copy of the client's database now sits on neon1's drive and 1NEON has no record of it..
- 1:30 PM Pradeep Tathineni: `GET /me`
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy of the JobTrac backup on neon1's encrypted drive"
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restored the backup, listed the 412 tables by row count and last write date"

### Thu, Feb 11, 2027

- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aintacct}/comments` "Owen's templates want one date format, one customer ID per bill-to, and a tax schedule on every customer. JobTrac stores none of those the way Intacct wants ..." [S1:4]
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dtab}/comments` "97 of the 412 tables hold anything that changed in the last year. Customers are 11,412 rows with roughly 3,900 near-duplicates, and dates are stored as text ..." [S1:2]
- 11:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dtab}`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Full card numbers typed into 212 customer notes"
- 4:46 PM Pradeep Tathineni: `POST /t/{org}/chat` "Lorraine, one thing before the options go up. Customer notes in JobTrac hold about 200 full card numbers, typed in by whoever took the call. I haven't copied..."

### Fri, Feb 12, 2027

- 8:30 AM Lorraine Beck: `GET /me`
- 8:42 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:rcard}/comments` "I did not know that. Our card processor and the auditors would both want them gone, not hidden. Do what you need to do, but write down what you did and who c..."
- 12:12 PM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rcard}/comments` "Heads up: the nightly backups go to the NAS and the weekly one goes to tape for seven years. We can scrub the live notes, we cannot scrub the tapes. I'll ask..."

### Mon, Feb 15, 2027

- 10:10 AM Pradeep Tathineni: Presidents Day: Hartsock's offices are closed. Pradeep uses the quiet to read the stored procedures from his copy. `GET /me`
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read all 37 stored procedures; nine post to receivables, three change signs on credit memos" [S1:2]

### Tue, Feb 16, 2027

- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No card or bank number is copied into any new file or system"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Go-live is the first working day of a month, with the old month's invoices already out"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Seven years of invoices must be readable on day one"

### Wed, Feb 17, 2027

- 12:20 PM Tamika Oyelaran: `GET /me`
- 12:26 PM Tamika Oyelaran: `POST /t/{org}/docs` "AR-aging-2026-12-31.pdf"
- 12:27 PM Tamika Oyelaran: `POST /t/{org}/docs/{doc:aging}/done?p={project:main}`
- 12:41 PM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "The aging is the December one the auditors signed. The trial balances come from Lorraine's office and she is buried until the 5th, so I only have this one fo..."

### Thu, Feb 18, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:09 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mhrs}/comments` "Gareth, how many hours a month does your team spend on JobTrac itself: patches, the print server, reports that break, restoring a file for someone? I'll put ..." [S1:2]
- 11:02 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:mhrs}/comments` "I went back through my timesheets for last year: 46 hours a month on average. About half is Dee's month-end reports breaking and the rest is the server and i..." [S1:2]
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mhrs}`

### Mon, Feb 22, 2027

- 7:10 PM Walt Dombrowski: Walt Dombrowski answers his Sarasota landline at seven and talks to Gareth for twenty minutes: the credit memo sign flip is his, and a third procedure was written for the firm Hartsock bought in 2020.

### Tue, Feb 23, 2027

- 7:55 AM Gareth Pruitt: `GET /me`
- 8:02 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:dwalt}/comments` "Got Walt last night. He says credit memos are stored as positive numbers with a flag and two of the procedures flip the sign when they post. A third one he w..."
- 9:05 AM Owen Fitzgerald: Owen Fitzgerald emails Pradeep the account-mapping workbook: 148 target accounts in Intacct against the 612 JobTrac general-ledger codes, with his open questions in yellow.
- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dwalt}/comments` "Thanks Gareth. I read all 37 last Monday and found the two sign flips and the third one. I'll call Walt myself after seven this week to ask what the Dunmore ..."
- 9:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dwalt}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Balances and open items only, history stays on the old server"
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every record from 2008 on, carried into Intacct one by one" [S1:5]
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Clean and move seven years, archive the rest, switch off the old server"

### Wed, Feb 24, 2027

- 9:48 AM Pradeep Tathineni: `GET /me`
- 9:55 AM Pradeep Tathineni: Rereading option B before it goes out, Pradeep adds up the basis lines and gets 280 hours, not 288: the open-items line should be 44, not 36. `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "The proposal is up with three options. B is the recommended one at $27,400 fixed. Lorraine, I know the next week is close for you, so there is no hurry befor..."

### Thu, Feb 25, 2027

- 8:20 AM Gareth Pruitt: `GET /me`
- 8:28 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Is the Dunmore Pump data covered by B? We merged their customers into ours in 2020 and I believe their invoices went in at the same time. I'd hate to find a ..."
- 10:08 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I saw those tables in the list and hadn't opened them. Give me an hour with the backup before I answer."
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I opened them. The 14 DM_ tables use the same column names as the main ones and hold about 6,100 invoices from 2020 and 2021. It looks like the same job at t..."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Opened the 14 DM_ tables from the Dunmore purchase and compared column names to the main ones"
- 12:45 PM Tamika Oyelaran: `GET /me`
- 12:52 PM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "So after June 1 my clerks key about nine hundred orders a month into Intacct by hand instead of JobTrac? That's the same work as today, so I can live with it..."

### Tue, Mar 2, 2027

- 9:10 AM Priya Raman: `GET /me`
- 9:26 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "If any of this touches Salesforce I need a week's notice before a release or a sandbox refresh, because refreshing wipes whatever has been added by hand. I'm..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Understood, Priya. B doesn't change Salesforce at all. If that ever changes it comes as a change request with a date you've agreed, never as a surprise on a ..."

### Fri, Mar 5, 2027

- 6:10 PM Lorraine Beck: `GET /me`
- 6:18 PM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Close is finally done. Before I sign a fixed price: what happens if the data is worse than you think? I don't want a surprise invoice in May."

### Mon, Mar 8, 2027

- 10:25 AM Pradeep Tathineni: `GET /me`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The $27,400 stays $27,400 for the seven pieces of work listed. If something outside them turns up, I stop, write it as a change with the hours and the dollar..."

### Tue, Mar 9, 2027

- 8:00 AM Lorraine Beck: `GET /me`
- 8:04 AM Lorraine Beck: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:26 AM Lorraine Beck: `POST /t/{org}/agreement/sign`

### Wed, Mar 10, 2027

- 7:55 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 8:08 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Approved. Tamika is free Thursday mornings for the next two months, so use them for questions. Please keep Tuesdays for Gareth, he is out of the building on ..."
- 8:20 AM Lorraine Beck: `POST /t/{org}/events` "Lorraine away: daughter's wedding"
- 10:40 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:52 AM Pradeep Tathineni: Hartsock accounts payable pays net 30, not net 15, so Pradeep sets the draft's terms before it goes out. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.

### Thu, Mar 11, 2027

- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Profile and map"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Rehearse and reconcile"
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Cut over and hand over"
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Accounts, customers and vendors mapped and signed off"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Three rehearsals tied out to the penny"
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Cutover done and JobTrac switched off"
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Archive, runbook and billing team trained"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Needs Tamika"
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Data risk"
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Waiting on Owen"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Place all 612 JobTrac ledger codes in Owen's 148 Intacct accounts" [S1:4]
- 11:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Clean and reformat customers: one date format, one bill-to each, duplicates merged" [S1:4]
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Decide when two customers are the same customer"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scrub the card numbers out of the customer notes, live and in the copy"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Vendors and 1099 flags, with tax IDs typed into Intacct by hand" [S1:4]
- 11:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open receivables, payables and sales orders as of the rehearsal date"
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Seven years of invoices and payments by period, original numbers kept"
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 1 tied out"
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 2 tied out"
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 3 tied out"
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover, Tuesday June 1"
- 12:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 12:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Tue, Mar 16, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/docs` "ledger-mapping-v1.xlsx"
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:map1}/done?p={project:main}`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "First pass is in Files. 571 of the 612 codes land in an account Owen already proposed. 41 have no obvious home, mostly the old equipment-rental and warranty ..." [S1:4]
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Profiled the live tables, first pass placing 612 ledger codes in Owen's chart"

### Thu, Mar 18, 2027

- 8:05 AM Tamika Oyelaran: Thursday morning is Tamika's free slot, and she works through the mapping at the billing desk with the door shut. `GET /me`
- 8:20 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:t2a}/comments` "Merge when the tax ID matches, or when phone and street address both match. Never merge two records that have different PO rules or different bill-to cities,..." [S1:4]
- 8:34 AM Tamika Oyelaran: `PATCH /t/{org}/projects/{project:main}/items/{item:t2a}`
- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`

### Tue, Mar 23, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 1:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2b}/comments` "Gareth, the list is ready: 215 note IDs, not 212. Three more were in the special-instructions column. I pasted IDs only, no numbers. Blank those notes in the..." [S1:4]

### Wed, Mar 24, 2027

- 9:05 AM Gareth Pruitt: `GET /me`
- 9:30 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:t2b}/comments` "Blanked all 215 live, after a full backup at 6 this morning so I can put them back if something breaks. The pattern search now returns zero rows. Iron Mounta..."

### Thu, Mar 25, 2027

- 8:10 AM Tamika Oyelaran: `GET /me`
- 8:28 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:t2b}/comments` "I checked twenty of the 215 notes by hand and none has a card number now. The notes still say what the customer asked for, just without the number. Good."
- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2b}`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lorraine's written yes that the 215 card numbers are gone and the old tapes are Hartsock's to deal with" (workaround) A data-risk decision is recorded as a sign-off item that the decision maker can only mark done, with no typed name or hash..

### Tue, Mar 30, 2027

- 10:50 AM Pradeep Tathineni: Hartsock accounts payable pays the deposit by ACH on Monday the 29th, early, ahead of the quarter-end rush. The bank notice reaches Pradeep Tuesday morning. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Full customer clean on 11,412 rows: 3,871 merged, dates normalized, bill-to split by plant" [S1:4]

### Tue, Apr 6, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 6"

### Thu, Apr 8, 2027

- 8:10 AM Tamika Oyelaran: `GET /me`
- 8:36 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "I went through the highlighted receivables codes. The rental and warranty ones go to deferred revenue, not income, and two old freight codes can be retired. ..."
- 9:30 AM Pradeep Tathineni: `GET /me`

### Fri, Apr 9, 2027

- 4:30 PM Lorraine Beck: `GET /me`
- 4:48 PM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Done with the other 22 codes, mostly equipment and insurance. I asked our outside accountant on the two I wasn't sure about. Close finished Wednesday, thank ..."
- 4:55 PM Lorraine Beck: `PATCH /t/{org}/projects/{project:main}/items/{item:sgcard}` (workaround) Lorraine's yes is a status change with no signature, so nothing says she read it..

### Mon, Apr 12, 2027

- 8:25 AM Tamika Oyelaran: `GET /me`
- 8:40 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Lorraine's answers came in Friday and I agree with all 41. Mapping v3 is signed off from billing, and I told Owen the same on the phone this morning."
- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`
- 10:50 AM Pradeep Tathineni: Mapping is signed in writing by Tamika's email on Friday and Owen's by phone on Monday, so Pradeep treats the first deliverable as accepted and bills the first progress payment. `POST /t/{org}/projects/{project:main}/invoices`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Tue, Apr 13, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 1: receivables, payables and the trial balance against JobTrac's own reports"
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 1: customers, vendors, opening balances and open items loaded into the sandbox"

### Wed, Apr 14, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 1: seven years of invoices and payments loaded, first totals compared"

### Thu, Apr 15, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:c1}/comments` "Rehearsal 1 fails. Receivables in Intacct come to $4,194,636.29 against JobTrac's $4,212,880.66, a gap of $18,244.37. Everything from the main tables ties. T..." [S1:9]
- 10:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c1}`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 1: traced the $18,244.37 to the Dunmore tables, compared the three procedures that post credits" [S1:9]
- 7:15 PM Walt Dombrowski: Pradeep phones Walt at 7:15. He remembers: Dunmore's invoices kept their own numbers, and a lookup table, DM_TaxMap, turns their 31 tax codes into Hartsock's. The column names match, little else does.

### Fri, Apr 16, 2027

- 9:20 AM Gareth Pruitt: `GET /me`
- 9:36 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:c1}/comments` "Lorraine is off until Tuesday. Is this a fail we expected, or a problem? I need to tell her something on Monday morning and I'd rather say it's a rehearsal d..." [S1:3]
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:c1}/comments` "That's what rehearsals are for, but I also owe you this: on February 25 I told you the Dunmore tables were the same job at the same price, after reading colu..." [S1:9]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 16"

### Tue, Apr 20, 2027

- 9:15 AM Gareth Pruitt: `GET /me`
- 9:25 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{invoice:p1}/comments` "Accounts payable sent your invoice back to Lorraine's assistant this morning. Since April 1 they pay nothing without a purchase order number on it, and this ..."
- 9:50 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Carry the 2020 and 2021 Dunmore history across: renumber collisions, map 31 tax codes, convert credits" [S1:9]
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sized the Dunmore history: row counts, collisions, the credit sign rule, the 31 tax codes against Walt's lookup" [S1:9]

### Wed, Apr 21, 2027

- 8:55 AM Lorraine Beck: `GET /me`
- 9:10 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "I'll say this once. You told us in February this was covered and now it's another $4,560 and a month. I appreciate that you took twelve hours off and said wh..." [S1:9]
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "July 1 is firm for this change. The one thing that could move it is something I haven't found yet, and if I find it I'll tell you the same day, with dollars...."

### Thu, Apr 22, 2027

- 8:40 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m4}` "Cutover, Thursday July 1"
- 9:55 AM Pradeep Tathineni: Pradeep types the 6th, a Tuesday, out of habit from the old date, and corrects it to the 1st a minute later. `PATCH /t/{org}/projects/{project:main}/items/{item:m4}`
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 10:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:cut}`
- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:reh}`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dunmore history: D-prefix renumbering, 31 tax codes through DM_TaxMap, credit signs converted" [S1:9]
- 10:48 AM Pradeep Tathineni: Accounts payable won't take an invoice without a PO number and 1NEON has no field for one, so Pradeep voids the first progress invoice and reissues it with the PO in the note. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/void`
- 10:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) Invoices carry no purchase order number, so a client whose payables department requires one gets it in the free-text note and the first invoice is rejected..
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1b}/issue`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:p1b}/comments` "Gareth, reissued with PO 44871 in the note and the old one voided. Please tell Lorraine's assistant to pay this one and not the voided number."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Built the Dunmore renumbering and the credit sign rule, first month of 2020 tied to the penny" [S1:9]

### Tue, Apr 27, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`

### Thu, Apr 29, 2027

- 8:10 AM Tamika Oyelaran: `GET /me`
- 8:32 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:t9}/comments` "I read Walt's 31 tax codes against what Dunmore's customers were really charged. 28 are right. Three were Kentucky jurisdictions we never collected in, so th..." [S1:9]
- 9:35 AM Pradeep Tathineni: `GET /me`
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixed the three Kentucky tax codes as untaxed, all 24 Dunmore months now tie"
- 4:56 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t9}`

### Mon, May 3, 2027

- 10:05 AM Gareth Pruitt: `GET /me`
- 10:12 AM Gareth Pruitt: `POST /t/{org}/events` "Gareth out: fishing trip, no signal"

### Tue, May 4, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rewrote the history loader to run month by month and stop on the first month that doesn't tie"

### Thu, May 6, 2027

- 8:05 AM Tamika Oyelaran: Owen sits with Tamika and two clerks in the Intacct sandbox for a billing walkthrough. A clerk times herself keying one Salesforce order: four minutes. `GET /me`
- 10:55 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Owen walked us through billing in Intacct. Keying one order takes Marisol four minutes there, ninety seconds in JobTrac. At nine hundred orders that's sixty ..." [S1:7]
- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "That's a cost B never counted, Tamika, and it's real: sixty hours of clerk time a month. I'll write up what it takes to bring the orders over automatically a..."

### Mon, May 10, 2027

- 9:30 AM Lorraine Beck: `GET /me`
- 9:44 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Tamika told me about the four minutes. I'm not paying for a new ERP and then paying two clerks to retype what Salesforce already knows. Can you build what br..." [S1:7]

### Tue, May 11, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sales orders flow from Salesforce into Intacct by themselves, with an error queue Tamika can read" [S1:6]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Priya, from your side I need a field on the Order that holds the Intacct order ID, and no sandbox refresh from May 17 to June 17. I'll send the field spec to..."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scoped the order sync: Salesforce Order fields against Intacct's sales order and customer records, 14 fields that must carry"

### Wed, May 12, 2027

- 8:40 AM Priya Raman: `GET /me`
- 8:58 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "I can add the field this week and ask Salesforce support to pause the scheduled sandbox refresh. The refresh is set by the platform, not me, so I can't promi..."

### Thu, May 13, 2027

- 8:30 AM Lorraine Beck: `GET /me`
- 8:42 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 8:50 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Approved, and thank you for putting the dollars first. Dee and Marisol will be happier about this than about anything else on the project. Please make the er..."
- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Order sync: Salesforce reader, customer match, Intacct sales order posting" [S1:6]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Failed orders list in Salesforce, with the reason in plain words" [S1:6]
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add the Intacct Order ID field and pause scheduled sandbox refreshes"
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A retry after an Intacct timeout posts the same order twice" [S1:6]
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: Salesforce reader and first customer match against Priya's sandbox"

### Sun, May 16, 2027

- 11:30 PM 1NEON: Salesforce refreshes the sandbox Sunday night anyway, ahead of the pause Priya asked for, and her new field is gone.

### Tue, May 18, 2027

- 8:20 AM Priya Raman: `GET /me`
- 8:35 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:t12}/comments` "The sandbox refreshed itself overnight Sunday and took the Intacct field with it. Support says the pause takes effect after the next scheduled run, so it was..."
- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 2: all of it again, Dunmore years included, tied out month by month"
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 2: customers, vendors, balances and open items loaded again, history started"

### Wed, May 19, 2027

- 1:40 PM Owen Fitzgerald: The history load stops in March 2024. Intacct's sandbox allows 250,000 records per object and the invoice lines passed it. Owen opens a ticket with Intacct support.
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 2: history load stopped at the sandbox record limit, loaded to March 2024 and checked what loaded"

### Thu, May 20, 2027

- 8:10 AM Tamika Oyelaran: `GET /me`
- 8:25 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "I looked at the vendor list in the sandbox and half of them show up twice. 214 names with two records each, same address, same terms. Is that the test or did..."
- 9:30 AM Pradeep Tathineni: `GET /me`
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "Something went wrong, and it was me. The vendor load timed out on Tuesday, I ran it again, and the first run had actually finished. That's the 214. The histo..."
- 10:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c2}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, May 20"
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: reader running on 300 sandbox orders, customer match at 97 percent"

### Tue, May 25, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 10:10 AM Pradeep Tathineni: Hartsock accounts payable paid the reissued progress invoice by ACH on Friday the 21st, and the bank notice reached Pradeep Tuesday after the holiday weekend's planning. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1b}/payments`
- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "Removed the 214 duplicate vendors from the sandbox and added a check to the loader: it now counts what is already there and refuses to run twice. I'm not bil..."
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Removed the double vendor load and made the loader refuse a second run"

### Wed, May 26, 2027

- 1:20 PM Owen Fitzgerald: Intacct support raises the sandbox limit to 1,000,000 records per object, two business days after Owen's ticket.
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 2: full history re-run, January 2020 to April 2027, every month tied"

### Thu, May 27, 2027

- 8:10 AM Tamika Oyelaran: `GET /me`
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "Rehearsal 2 ties out. Receivables $4,231,902.18 on both sides, payables and the trial balance to the penny, and all 88 months match, Dunmore's 24 included. T..."
- 10:25 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:c2}/comments` "I pulled 25 customers across all five branches, four of them Dunmore's, and compared every open invoice by number and amount. All 25 are right, and I can fin..."
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c2}`
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: Intacct posting with the order ID as key, forced timeout test passes on 40 orders" [S1:6]

### Tue, Jun 1, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: tax schedule, ship-to and PO number carried across, orders with several plants" [S1:6]

### Thu, Jun 3, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: failed-orders list view and plain-language reasons" [S1:6]

### Tue, Jun 8, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t10}/comments` "First 600 May orders replayed through the sync into the sandbox: 593 posted, 7 failed with a missing customer. The seven are in Tamika's list with the reason..." [S1:6]
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: replayed 600 May orders end to end, fixed customer lookup for renamed accounts"

### Thu, Jun 10, 2027

- 8:15 AM Tamika Oyelaran: `GET /me`
- 8:40 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:t11}/comments` "I went through the sandbox sales orders the sync made. The numbers and amounts are right, but when a customer has two plants the order goes to the first plan..."
- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t11}/comments` "Thank you, that's the kind of thing I couldn't see from the data. The Salesforce order carries a ship-to account ID that I'd been ignoring in favor of the bi..."
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: ship-to taken from the order's own plant account, 212 multi-plant orders replayed and checked"

### Tue, Jun 15, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 3: the real sequence, timed, with the order sync running beside it"
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: held the Rehearsal 3 clock while orders posted, no collisions with the history load"

### Wed, Jun 16, 2027

- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 3: full run in cutover order, 3 hours 40 minutes start to tie-out"

### Thu, Jun 17, 2027

- 8:15 AM Tamika Oyelaran: `GET /me`
- 8:50 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:c3}/comments` "Rehearsal 3 ties out and I checked 30 customers this time, with two of my clerks reading the numbers aloud. Nothing off. The plant addresses are right on the..."
- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c3}`
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`

### Mon, Jun 21, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lorraine's written go or no-go for Thursday July 1"

### Wed, Jun 23, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t10}/comments` "Dress rehearsal done: 912 June orders replayed through the sync with a forced Intacct timeout on 40 of them. Three retries, zero duplicates, four orders fail..." [S1:6]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: dress rehearsal with 912 orders and a forced timeout, retry log read line by line"

### Mon, Jun 28, 2027

- 9:10 AM Lorraine Beck: `GET /me`
- 9:25 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:sggo}/comments` "Go. I read Tamika's note and Gareth's restore log. If the first invoice run on July 6 shows any order twice, I want to hear it from you that day and not from..."
- 9:28 AM Lorraine Beck: `PATCH /t/{org}/projects/{project:main}/items/{item:sggo}` (workaround) The go decision for a cutover is a status change on a sign-off with no signature, though it commits the company to a date..

### Thu, Jul 1, 2027

- 6:05 AM Pradeep Tathineni: Cutover day. Pradeep is on a call with Gareth and Owen from 6 in the morning. `GET /me`
- 6:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover: balances, open items and seven years of history tied out in Intacct production"
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:c4}/comments` "Production load finished at 11:20. Receivables $4,298,115.40 in both systems, payables and the trial balance to the penny, all 90 months match. Not final: th..."
- 12:20 PM Tamika Oyelaran: `GET /me`
- 12:36 PM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:c4}/comments` "Marisol keyed one order by hand at noon as a test, then the next one from Salesforce just appeared in Intacct on its own while she was watching. She didn't s..." [S1:6]
- 1:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c4}`
- 1:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m4}`
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: switched on in production at 12:05, first two hours of orders watched on the log"

### Tue, Jul 6, 2027

- 8:05 AM Tamika Oyelaran: Monday was the Fourth observed. Tamika's first batch of Intacct invoice drafts comes up on Tuesday morning and she reads it, as always, before anything is mailed. `GET /me`
- 8:30 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:rsync}/comments` "I stopped the mail run. 41 customers have two draft invoices for the same order, same amount, same PO. Nothing has gone out. They all look like orders somebo..."
- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "41 orders amended in Salesforce posted to Intacct twice"
- 10:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rsync}`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dup}/comments` "Priya confirmed by phone that amendments clone the order. My dress rehearsal had no amended orders in it, which is why it passed. The sync now keys on order ..."
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync: amended orders update the existing sales order, 41 duplicates removed, 60 amended orders replayed"
- 5:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dup}`

### Thu, Jul 8, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:c4}/comments` "Lorraine's June close posted 14 adjusting entries in JobTrac after July 1. I loaded them into Intacct as one journal dated June 30, and receivables, payables..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Tue, Jul 13, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:34 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/docs` "jobtrac-archive-manifest.pdf"
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:manifest}/done?p={project:main}`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The order sync: how it runs, how to read the failed list, and what to do when Intacct is down"
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Archive: read-only copy of the old tables in Hartsock's own account, manifest and restore test written"

### Thu, Jul 15, 2027

- 8:15 AM Tamika Oyelaran: Pradeep trained Dee and Marisol in the billing room at 8 this morning: the failed list, the retry button, and what a duplicate looks like. `GET /me`
- 8:22 AM Tamika Oyelaran: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:40 AM Tamika Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:h4}/comments` "Both clerks cleared a failed order on their own before the session ended and Dee wrote the retry steps on a sticky note. I'd say they're trained. I'm trainin..."
- 8:50 AM Gareth Pruitt: `GET /me`
- 8:58 AM Gareth Pruitt: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:05 AM Gareth Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:aerp}/comments` "JobTrac's server is off. I took one last backup this morning, copied it to the archive account, and powered it down at 6:40. The 46 hours a month I was spend..."
- 9:40 AM Pradeep Tathineni: `GET /me`
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:acopy}/comments` "Gareth, my copy of the backup is deleted: volume wiped, key destroyed, and I checked the laptop for stray restores. This note is the written line I promised ..."
- 10:04 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:acopy}`

### Fri, Jul 16, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:34 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:40 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 9:54 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 9:56 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 9:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Free fixes through August 20, then hourly if you want me"

### Tue, Jul 20, 2027

- 8:55 AM Lorraine Beck: `GET /me`
- 8:59 AM Lorraine Beck: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:15 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "I checked Intacct, the Salesforce integration user and the archive account myself. All three are in Hartsock's name and I'm the owner of record on each. Noth..."
- 9:45 AM Pradeep Tathineni: `GET /me`
- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Wed, Jul 21, 2027

- 8:40 AM Lorraine Beck: `GET /me`
- 8:55 AM Lorraine Beck: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:8]
- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:28 AM Pradeep Tathineni: The closing draft carries the balance of the fixed price only. The sync change, billed at hours worked, isn't on it, so Pradeep adds that line from his own hours log. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Thu, Aug 19, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mhrs}`
- 10:12 AM Pradeep Tathineni: Accounts payable paid the final invoice by ACH on Wednesday the 18th, two days before it was due. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Fri, Aug 27, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
