# MOD-E06: A 2011 trading platform that only runs in Internet Explorer moves in five phases, and every group keeps a way back

Tamarack Industrial Resale (58 staff, HQ and warehouse in Painesville OH, second warehouse in Youngstown, yard in Columbus), modernization, involved, full workflow, 2027-02-02 to 2028-03-31.

A surplus-equipment dealer in Ohio runs purchasing, inventory, sales and accounting on one program from 2011 that only one Brisbane contractor can support. Pradeep assesses it free as a prospect, proposes five fixed phases with a way back for each user group, advises against swapping the database, and moves one group at a time over a year. A bad backup, a failed cutover, a year-end freeze and three change orders follow. A care plan covers the backlog.

Replay: 350 events, 337 calls; 330 native, 1 workaround, 7 gap, 12 outside 1NEON; 2 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Lead engineer | super | lead_engineer | Works Tamarack in early mornings, lunch and evening sittings around other clients; answers comments the same day; keeps the phase plan on the project page. |
| Garrett Lindahl, Systems and Operations Manager | admin | sponsor, tech_contact | The only technical person on staff. At his desk 6:45 to 4:30 Eastern, pulled to the warehouses all day, answers from his phone and reads comments at lunch. Out the week of Aug 16 for a hospital stay. |
| Dennis Okafor, Owner and President | admin | decision_maker, signer | Founded the company in 1998. Phone-first, reads 1NEON on his laptop after 4, signs from the office. Fishing trip Aug 9 to 13 with no signal. Wants the price and the date and little else. |
| Priscilla Haddad, Purchasing Manager | editor | user_group_lead | Runs three buyers and enters every purchase order herself on a desk PC. 7:30 to 4. Direct, blunt, protective of her buyers' routine. |
| Tomasz Wrona, Warehouse Supervisor, Youngstown | editor | user_group_lead | On the Youngstown floor 5:30 to 2, comments from a rugged phone at the break table, types short and in fragments. Not at a desk until after the lunch lull. |
| Beth Ann Corley, Controller | editor | user_group_lead, approver | Careful and slow to say yes. In the office 8 to 5, closes the books on the 10th of each month and the year in January; pays invoices on the second and fourth Thursday. |
| Jerome Whitfield, Sales Manager | editor | user_group_lead | On the road to buyers Tuesday to Thursday, replies from his phone in the evening, wants everything faster and with more features. |
| Callum Ward, Contract developer who maintains YardLedger, Brisbane | outside 1NEON | incumbent_vendor | Eleven to fourteen hours ahead of Ohio, so answers arrive overnight. Wrote the program in 2011 and is the only one who knows it. |
| Ivan Petrov, Contract database administrator | outside 1NEON | advisor | Part-time DBA Tamarack has used for six years. Proposes moving the database engine; talks to Dennis by phone, never signs in. |

## Sources

- **S1** [Capmation, case study](https://capmation.com/portfolio/modernizing-a-legacy-system-with-zero-downtime-capmation) (mid)
  1. "runs its entire operation — purchasing, inventory, sales, and accounting — through a single platform called DataFlo"
  2. "the business had spent years building workarounds instead of better processes"
  3. "Only one outside team, in a distant time zone, could support it"
  4. "The system ran on Internet Explorer-only code that could fail at any time"
  5. "The inventory photo archive — roughly 28,000 items — had no backup"
  6. "Migrate users in batches, so any group could fall back if something broke"
  7. "New user groups came online roughly every 3 months over about a year."
  8. "the switch carried real risk of breaking downstream processes, with no reliable way to test every edge case"
  9. "an iPad app that captures counts and photos directly against each item, on the spot"
  10. "Phase 5 shifted into ongoing backlog work — prioritized enhancements, integrations, and optimizations"

## Log

### Tue, Feb 2, 2027

- 9:08 AM Garrett Lindahl: A Windows update overnight broke Internet Explorer mode on a third desk PC and Priscilla could not enter purchase orders. Garrett searches for someone who can modernize without a weekend cutover. `POST /auth/signup` "Garrett Lindahl" [S1:4]
- 9:19 AM Garrett Lindahl: `GET /me`
- 9:36 AM Garrett Lindahl: `POST /t/{org}/projects` "YardLedger replacement without a weekend cutover" [S1:1]
- 9:49 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items` "Everything we do runs on one 2011 program that only works in Internet Explorer" [S1:1]
- 10:02 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Callum Ward in Brisbane is the only person who can change YardLedger. When I email him at 3 pm Ohio time I get the answer at breakfast the next day, and he c..." [S1:3]
- 10:21 AM Garrett Lindahl: `POST /t/{org}/docs` "priscilla-pc-ie-mode-error.png" [S1:4]
- 10:21 AM Garrett Lindahl: `POST /t/{org}/docs/{doc:ie}/done?p={project:main}`
- 5:38 PM Pradeep Tathineni: `GET /me`
- 5:44 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 6:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 6:09 PM Pradeep Tathineni: `POST /t/{org}/chat` "Garrett, Pradeep at neon1. The page is free while we find out whether I fit: three people, 50 items, 10 files. Can you do a call tomorrow at 10:30 your time?..."

### Wed, Feb 3, 2027

- 10:30 AM Garrett Lindahl: Pradeep, Garrett and Priscilla talk for 50 minutes. Priscilla describes the paper pick list she prints because long POs crash the screen, and the vendor-terms spreadsheet beside it. [S1:2]
- 11:52 AM Garrett Lindahl: `POST /t/{org}/members/invite`
- 12:41 PM Pradeep Tathineni: `GET /me`
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Where does each department work around YardLedger today?" [S1:2]
- 1:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "YardLedger: purchasing, inventory, sales and the general ledger in one program" [S1:1]
- 1:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The inventory photo archive" [S1:5]
- 5:48 PM Priscilla Haddad: Priscilla opens the invite on her desk PC after the last purchase orders of the day go out. `GET /me`
- 5:55 PM Priscilla Haddad: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Priscilla, purchasing. The PO screen drops anything over about forty lines, so for scrap lots I enter in two halves and add them up on a calculator. I will n..." [S1:2]

### Thu, Feb 4, 2027

- 6:15 AM Dennis Okafor: Dennis reads the invite on his phone in the truck outside the Youngstown warehouse and calls Garrett to say he will log in tonight.
- 4:47 PM Dennis Okafor: `GET /me`
- 4:55 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Dennis. I started this company in 1998 with two trucks and YardLedger came with the 2011 growth. I do not need it to be pretty. I need purchase orders to go ..." [S1:1]

### Fri, Feb 5, 2027

- 9:20 AM Garrett Lindahl: `GET /me`
- 9:31 AM Garrett Lindahl: `POST /t/{org}/docs` "photo-archive-folder-listing.csv" [S1:5]
- 9:31 AM Garrett Lindahl: `POST /t/{org}/docs/{doc:listing}/done?p={project:main}`
- 9:44 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:arch}/comments` "The listing is every folder under /photos on the colo server, 27,940 item folders. The only copy I know of is the one on that server's second disk, which is ..." [S1:5]

### Mon, Feb 8, 2027

- 7:42 AM Priscilla Haddad: `GET /me`
- 7:51 AM Priscilla Haddad: `POST /t/{org}/docs` "vendor-terms-sheet.xlsx" [S1:2]
- 7:51 AM Priscilla Haddad: `POST /t/{org}/docs/{doc:terms}/done?p={project:main}`
- 8:06 AM Priscilla Haddad: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "That is the terms sheet: 74 vendors, net 30, net 45 or cash on pickup. YardLedger has a terms box but it holds one value, so the real terms live in this spre..." [S1:2]
- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How does a machine get from the truck to a listing and a sale?" [S1:2]
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How does a sales order become an invoice, a payment and a line in the books?" [S1:2]

### Tue, Feb 9, 2027

- 12:20 PM Garrett Lindahl: `GET /me`
- 12:34 PM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Tomasz says his people write counts on clipboards and a lead hand keys them at 2. About one line in twenty gets corrected on Thursday when Dennis's weekly va..." [S1:2]

### Wed, Feb 10, 2027

- 6:35 AM Callum Ward: Overnight in Brisbane Callum answers Garrett's request for documentation: there is a 14-page technical note from 2014 and he will walk the schema by phone for two billable hours. [S1:3]
- 7:41 AM Garrett Lindahl: `GET /me`
- 7:49 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items` "Tuesday night's Windows updates broke IE mode on Priscilla's and Jerome's PCs" [S1:4]
- 7:58 AM Priscilla Haddad: `GET /me`
- 8:03 AM Priscilla Haddad: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Blank page right after login. I wrote the Thursday freight list by hand and my buyer is calling vendors from it. Whatever Garrett does, it has to be done bef..." [S1:4]
- 9:30 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Uninstalled the update on both machines and paused updates for 35 days. They are in as of 9:20. The pause only buys March, and I can only do it once." [S1:4]
- 12:12 PM Pradeep Tathineni: `GET /me`
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Pausing was the right move. I would not spend any more of your time hardening IE mode, because it is what we are leaving, and I will write the first phase so..."

### Thu, Feb 11, 2027

- 3:30 PM Ivan Petrov: Ivan tells Dennis by phone that the clean way to modernize is to move the database to PostgreSQL at the same time and drop the SQL Server licence. [S1:8]
- 5:10 PM Dennis Okafor: `GET /me`
- 5:17 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Ivan says we should move the database to Postgres while we are at it and stop paying Microsoft. Can you price that as one of the choices so I can see what it..." [S1:8]

### Fri, Feb 12, 2027

- 12:25 PM Pradeep Tathineni: `GET /me`
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copies of the photo archive that live somewhere other than the colocation server" [S1:5]
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours a week spent keying the same thing twice" [S1:2]
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours from reporting a fault to having it fixed" [S1:3]
- 1:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Feb 16, 2027

- 7:34 AM Pradeep Tathineni: Monday was Presidents' Day; Pradeep spent it on another client's cutover. Tuesday morning he writes up what the three weeks of listening added up to. `GET /me`
- 7:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A group can go back to YardLedger for ten working days after it moves" [S1:6]
- 7:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Totals, tax and freight on every PO and invoice match YardLedger to the cent"
- 8:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Purchase orders for the Thursday freight go out by 3 pm every weekday"
- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One contractor in Brisbane knows how YardLedger works" [S1:3]
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One disk failure loses 28,000 items of photographs" [S1:5]
- 8:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "IE mode can stop working in any Windows update" [S1:4]
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Feb 17, 2027

- 5:26 PM Pradeep Tathineni: `GET /me`
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Five phases at a fixed price, one group at a time" [S1:7]
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: The same phases, hourly at $160, 1,000 to 1,300 hours"
- 6:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Option A, and the database moved from SQL Server to PostgreSQL" [S1:8]

### Thu, Feb 18, 2027

- 5:05 PM Dennis Okafor: `GET /me`
- 5:12 PM Dennis Okafor: `GET /t/{org}/projects/{project:main}/items/{item:optc}/comments`
- 5:31 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "Ivan figures the Microsoft licence is about nine thousand a year and says Postgres makes that zero. Your sheet says you recommend against it. Why am I paying..." [S1:8]

### Fri, Feb 19, 2027

- 12:18 PM Pradeep Tathineni: `GET /me`
- 12:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "You asked and it is priced, Dennis. The licence is real but on AWS it is about $6,000 a year more than Postgres, not nine. Against that is $45,000 more for m..." [S1:8]
- 3:40 PM Ivan Petrov: Ivan calls Dennis again from a job site and says any competent shop can do the migration in a month. Dennis tells Garrett he wants to hear Pradeep and Ivan in the same room next week. [S1:8]

### Mon, Feb 22, 2027

- 8:15 AM Priscilla Haddad: `GET /me`
- 8:24 AM Priscilla Haddad: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Purchasing first is fine with me if my three buyers get to go back to the old screen. I do not care how clever the new one is on day one, I care that Thursda..." [S1:6]
- 12:40 PM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Who buys the six tablets, and is the app a plain website or something that has to live in the App Store? I would rather not be the person who manages a fleet..." [S1:9]
- 5:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Tamarack buys the tablets, about $5,200 for six with cases, and I set them up. The app is a web app saved to the home screen, so there is no store or fleet t..." [S1:9]

### Tue, Feb 23, 2027

- 5:20 PM Dennis Okafor: `GET /me`
- 5:34 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I talked to Ivan with Garrett on the line. He still likes Postgres but he agreed nobody can prove the procedures. I am leaning to A. Fifteen percent up front..."

### Wed, Feb 24, 2027

- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Yes, $27,600 on signing. The rest is four bills, each after a group has run ten working days without going back. The people who will use each phase should re..."
- 12:20 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Thu, Feb 25, 2027

- 7:20 AM Garrett Lindahl: `GET /me`
- 7:28 AM Garrett Lindahl: `POST /t/{org}/members/invite`
- 7:36 AM Garrett Lindahl: Dennis will sign for the company, and a free account has one admin only until neon1 promotes it. Garrett makes Dennis an admin now that the page is a client's. `PATCH /t/{org}/members/{member:dennis}`
- 8:34 AM Beth Ann Corley: `GET /me`
- 8:41 AM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Beth Ann, accounting. I will not say yes to the accounting phase until we have run one full month-end close in both systems and every aging bucket agrees. I ..."
- 2:12 PM Tomasz Wrona: `GET /me`
- 2:20 PM Tomasz Wrona: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Tomasz, Youngstown yard. Aisle 14 and the whole back lot have no wifi. If the tablet cannot count offline and send later it is a clipboard with extra steps a..." [S1:9]
- 5:45 PM Pradeep Tathineni: `GET /me`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Offline counting is a must, Tomasz. I will take a tablet to Youngstown before I write the screen and walk aisle 14 myself. Counts and photos are kept on the ..." [S1:9]

### Fri, Feb 26, 2027

- 6:10 PM Jerome Whitfield: `GET /me`
- 6:18 PM Jerome Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Jerome, sales. I want to quote a buyer from my phone while I'm standing in their yard, with the photos and the price on the screen. Is that in here or does i..."

### Mon, Mar 1, 2027

- 8:25 AM Pradeep Tathineni: `GET /me`
- 8:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Jerome, phase three replaces the order screens, and a phone quote is not in the fixed price. It is the first thing on the backlog list. If it matters more th..."
- 8:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:47 AM Garrett Lindahl: `GET /me`
- 8:55 AM Garrett Lindahl: Garrett names the people on the project before Dennis signs, since only the decision maker the project names can approve. `PATCH /t/{org}/projects/{project:main}`
- 5:48 PM Dennis Okafor: `GET /me`
- 5:53 PM Dennis Okafor: `GET /t/{org}/projects/{project:main}`
- 5:58 PM Dennis Okafor: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 6:12 PM Dennis Okafor: `POST /t/{org}/agreement/sign`
- 6:21 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`

### Tue, Mar 2, 2027

- 7:48 AM Pradeep Tathineni: `GET /me`
- 7:55 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 8:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Thank you, Dennis. The deposit bill is drafted at $27,600. Beth Ann, does your payables run need a purchase order number on it, and which Thursday would it g..."
- 8:41 AM Beth Ann Corley: `GET /me`
- 8:52 AM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Put PO TIR-27-0098 on every bill for this job. The March 11 run closed yesterday, so a bill dated today goes out on the 25th. I do not pay without the number."
- 12:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Mar 3, 2027

- 12:15 PM Pradeep Tathineni: Pradeep spends a lunch sitting turning the signed option into dated parts, deliverables and tasks. `POST /t/{org}/projects/{project:main}/parts` "Foundation"
- 12:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Phase 1 Purchasing" [S1:7]
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Phase 2 Inventory" [S1:7]
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Phase 3 Sales and System" [S1:7]
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Phase 4 Accounting and Tracking" [S1:7]
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Phase 5 Backlog" [S1:10]
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Foundation: AWS account, two backups and a proven restore"
- 12:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Phase 1: purchasing live for all three buyers"
- 1:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Phase 2: inventory, aisle and bay, item lookup and the tablets"
- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Phase 3: sales orders and system pages live"
- 1:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Phase 4: accounting and tracking live, YardLedger retired"
- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Foundation"
- 1:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Purchasing"
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Painesville yard"
- 1:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Youngstown yard"
- 1:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Sales"
- 1:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Accounting"
- 1:42 PM Pradeep Tathineni: `POST /t/{org}/events` "Thursday check-in: Pradeep and Garrett, 25 minutes"
- 1:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open the AWS account in Tamarack's own name with billing alerts" [S1:5]
- 2:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy the 28,000-item photo archive to two other places" [S1:5]
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prove a restore: open ten random items from each copy and the database backup" [S1:5]
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move both servers from the colocation to AWS on a Saturday night"
- 2:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 2:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff: parts, deliverables, labels, the Thursday call and the first five tasks"

### Thu, Mar 4, 2027

- 7:00 AM Callum Ward: At 7 am Ohio and 10 pm Brisbane, Callum walks Pradeep and Garrett through the schema for two billable hours on a recorded call, and mentions three nightly jobs nobody had listed. [S1:3]
- 12:44 PM Pradeep Tathineni: `GET /me`
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:risk1}/comments` "Three jobs run at night that no one listed: one re-prices unsold stock by age at 3 am, one posts freight accruals at 2, and one emails Dennis's weekly valuat..." [S1:3]
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Schema walkthrough with Callum, notes and the list of nightly jobs"
- 3:08 PM Garrett Lindahl: `GET /me`
- 3:15 PM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:risk1}/comments` "I did not know about the 3 am re-pricing. For two years I have been telling Dennis the Thursday valuation is wrong because the yard keys things late. It was ..." [S1:2]

### Mon, Mar 8, 2027

- 6:52 AM Garrett Lindahl: `GET /me`
- 7:04 AM Garrett Lindahl: `PATCH /t/{org}/projects/{project:main}/items/{item:taws}`
- 7:09 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:taws}/comments` "The account is open under Tamarack with my work email. Root login is in the office safe and on my phone's authenticator. The billing alert is $1,500 and Prad..."
- 5:38 PM Pradeep Tathineni: `GET /me`
- 5:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tarch}`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tarch}/comments` "First copy started tonight to AWS storage. At the line's real speed of about 33 Mbit it will run through Friday, and I have asked Garrett to keep the home dr..." [S1:5]

### Fri, Mar 12, 2027

- 12:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tarch}` [S1:5]

### Mon, Mar 15, 2027

- 9:20 AM Pradeep Tathineni: Monday after the clocks changed, Pradeep opens ten random item folders from the AWS copy: three of them hold photographs that will not open. `GET /me` [S1:5]
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The restore test found photographs that will not open in the archive itself" [S1:5]
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "The full scan is done: 1,964 of 27,940 item folders have at least one photo that is empty or cut off. The earliest damage is September 2019, so I think a fai..." [S1:5]

### Tue, Mar 16, 2027

- 12:10 PM Garrett Lindahl: `GET /me`
- 12:18 PM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "The colocation replaced a failed disk in September 2019 and I remember the ticket. Nobody checked the photos afterward, and the person who would have is the ..."
- 5:55 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Seven percent of the archive is gone and we only found it because we looked. Can any of it be recovered, and what does that cost? I would rather know the num..."

### Wed, Mar 17, 2027

- 7:40 AM Callum Ward: Callum reads Garrett's question at breakfast and says he made a USB copy of the photos in 2018 before a server move. He posts the drive to Ohio, marked as documents. [S1:3]
- 12:44 PM Pradeep Tathineni: `GET /me`
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Repair the photo archive from the 2018 drive and old listing thumbnails" [S1:5]
- 1:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Dennis, I cannot promise the number of photos back until Callum's drive arrives. The $6,200 is for the matching and the repair work, and it is the same wheth..."
- 6:20 PM Dennis Okafor: `GET /me`
- 6:31 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Thu, Mar 18, 2027

- 12:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p1}`
- 12:07 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p0}`
- 12:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d0}`
- 1:40 PM Ivan Petrov: Ivan hears about the damaged photos from Dennis and says his backups are fine. The nightly job he set up in 2021 has said 'completed with warnings' every night since November. [S1:8]

### Fri, Mar 19, 2027

- 12:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The nightly database backup has said 'completed with warnings' since November"
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Archive scan, damage report, backup restore tests on a spare server"
- 5:50 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "I have paid Ivan four hundred a month for backups for six years. I want to know before the move whether anything on that server is actually safe, and I do no..."

### Mon, Mar 22, 2027

- 8:15 AM Pradeep Tathineni: `GET /me`
- 8:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "No fight needed, Dennis. Last night's backup restores cleanly, and I have taken a fresh full copy to AWS today as well. From the move on, AWS takes a snapsho..."

### Thu, Mar 25, 2027

- 9:10 AM Beth Ann Corley: `GET /me`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Mon, Mar 29, 2027

- 10:20 AM Garrett Lindahl: The parcel from Brisbane clears customs after six days and Garrett signs for it at the front desk. The drive is labelled in Callum's handwriting, 'Tamarack photos Aug 2018'. `GET /me`
- 10:31 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "The drive is here and it spins up. I left it plugged into the office server room laptop with a note not to touch it. Pradeep, come Thursday and take it home." [S1:5]

### Thu, Apr 1, 2027

- 12:45 PM Pradeep Tathineni: Pradeep drives to Painesville on his lunch day, takes the drive and a copy of the damaged-folder list, and spends the evening matching them. `GET /me`

### Tue, Apr 6, 2027

- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Done matching. The 2018 drive had 1,402 of the 1,964 damaged folders in good shape, and old listing-page thumbnails gave 309 more at lower quality. 253 folde..." [S1:5]
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Matching damaged folders against the 2018 drive and thumbnails, repair run, loss list"

### Wed, Apr 7, 2027

- 12:12 PM Pradeep Tathineni: `POST /t/{org}/docs` "archive-items-with-no-usable-photo.csv" [S1:5]
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:loss}/done?p={project:main}`
- 12:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:5]
- 12:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trestore}`

### Sat, Apr 10, 2027

- 7:05 PM Pradeep Tathineni: Saturday night, after the Youngstown trucks are in, Pradeep starts the move of both servers to AWS with Garrett on the phone from his kitchen. `PATCH /t/{org}/projects/{project:main}/items/{item:tcloud}`
- 9:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tcloud}/comments` "9:45 pm. Both servers are up in AWS, the database is restored from the 6 pm snapshot, and the program answers on the new address. The old colocation boxes ar..."

### Sun, Apr 11, 2027

- 9:20 AM Garrett Lindahl: `GET /me`
- 9:34 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:tcloud}/comments` "Walked the warehouse office on a Sunday: ran an order, a PO and an inventory lookup on the new address and everything showed what it showed Friday. I pushed ..."

### Mon, Apr 12, 2027

- 6:18 PM Jerome Whitfield: `GET /me`
- 6:26 PM Jerome Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:tcloud}/comments` "From the hotel in Akron YardLedger would not open all day, so I took notes on paper and read orders to Priscilla. Is that because of the move?"

### Tue, Apr 13, 2027

- 7:42 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:tcloud}/comments` "Yes, his laptop had the old address cached in its VPN profile. I sent him the new one at 6:50 this morning and he is in. I will check the other two road lapt..."
- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Server move to AWS: rehearsal, Saturday night cutover, Sunday checks, VPN profile fix"
- 1:16 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcloud}`

### Tue, Apr 20, 2027

- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Foundation is done a week late: servers in AWS, photographs backed up twice" [S1:6]

### Wed, Apr 21, 2027

- 6:40 PM Dennis Okafor: `GET /me`
- 6:50 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Good. Pay Callum his two hours and thank him for the drive; without it we'd have lost more. Tell me when the old servers are off so I can cancel the colocati..."

### Fri, Apr 23, 2027

- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Apr 26, 2027

- 8:25 AM Pradeep Tathineni: `GET /me` [S1:7]
- 8:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bring in the 74 vendors with each one's real payment terms" [S1:7]
- 8:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Purchase order screen: any number of lines, freight and tax the way YardLedger does them"
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receiving: the dock's count checked against the purchase order"
- 9:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sample of 200 purchase orders keyed in both systems, compared to the cent"
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Thu, Apr 29, 2027

- 7:50 AM Priscilla Haddad: `GET /me`
- 8:02 AM Priscilla Haddad: `POST /t/{org}/projects/{project:main}/items/{item:p1po}/comments` "I looked at your first screen with my buyers. It is clean but nobody can tell which line they are on at 150. Number the lines and keep the totals bar fixed t..."
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p1po}/comments` "Done by Monday: numbered lines, totals fixed at the bottom, and Ctrl-D copies the line above because you told me you re-key vendor part numbers. Your two lon..."

### Fri, Apr 30, 2027

- 7:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Vendor import, purchase order screen first pass, line numbering"

### Tue, May 4, 2027

- 7:30 AM Callum Ward: Callum answers Pradeep's written question from Friday: tax rounds per line on the extended price, half a cent up, and freight is spread by weight in a procedure called sp_AllocFrt. [S1:3]

### Wed, May 12, 2027

- 12:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:p1check}`
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p1check}/comments` "First run: 189 of 200 match, 11 are off by one cent. All eleven are orders with tax on more than one line, so I round once per order and YardLedger rounds pe..."

### Thu, May 13, 2027

- 9:20 AM Beth Ann Corley: `GET /me`
- 9:32 AM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:p1check}/comments` "A cent is a fail, I said so at the start. Fix it and run all 200 again from the beginning, not just the eleven. If a fix breaks one that passed I want to see..."

### Mon, May 17, 2027

- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p1check}/comments` "Rounding is per line now. Whole sample rerun this morning: 200 of 200 identical, including the 11. Beth Ann, the spreadsheet of both sets of totals is attach..."
- 1:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:p1check}`
- 1:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Purchasing group goes live on the new screens, Tuesday May 25"

### Mon, May 24, 2027

- 5:05 PM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:p1go}/comments` "The new-screen shortcut is on four desks next to the old YardLedger one, so the way back is a double click. Windows updates stay paused on those four until P..."

### Tue, May 25, 2027

- 7:40 AM Priscilla Haddad: At 7:40 the three buyers open the new purchase order screen for the first time while Pradeep watches by phone, ready to switch them back. `GET /me` [S1:6]
- 8:20 AM Priscilla Haddad: `POST /t/{org}/projects/{project:main}/items/{item:p1go}/comments` "First PO out at 8:05, a 118-line scrap lot. Nobody had to look up where anything was. I am not saying it is perfect, I am saying my buyers did not complain b..."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Purchasing is on the new screens: 31 purchase orders on the first day"

### Fri, May 28, 2027

- 3:44 PM Priscilla Haddad: `POST /t/{org}/projects/{project:main}/items/{item:p1po}/comments` "A split shipment I entered from the carrier's invoice shows freight at zero on the PO. Two vendors got paperwork with no freight line. I fixed them by hand b..."

### Tue, Jun 1, 2027

- 7:55 AM Priscilla Haddad: After the long weekend three vendors phone Priscilla about freight on orders sent May 26 to 28. She counts seventeen POs. `GET /me`
- 8:03 AM Priscilla Haddad: `POST /t/{org}/projects/{project:main}/items/{item:p1go}/comments` "Seventeen POs went out with the wrong freight and three vendors called me this morning. My buyers want the old screen back until this is fixed, and I am tell..."
- 8:40 AM Pradeep Tathineni: Pradeep reads it on his phone at his other client's loading dock and tells Priscilla by text to go back to YardLedger now. Nobody waits for him. `GET /me` [S1:6]
- 8:52 AM Pradeep Tathineni:  **(gap)** The purchasing group's fall-back to YardLedger lives only in these comments and a text message. Nothing records which group went back, when, why, or which entries must be carried over. [S1:6]
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Purchasing is back on YardLedger: freight on split shipments was wrong on 17 orders" [S1:6]
- 9:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d1}`
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Freight allocation trace, phone with Priscilla and three vendors' paperwork"

### Wed, Jun 2, 2027

- 7:34 AM Callum Ward: Callum answers over breakfast: with no weights on a carrier invoice, sp_AllocFrt splits freight evenly, which the old screen hid by always asking for weights. [S1:3]
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Found it. YardLedger refuses to save a split shipment without weights, so freight was always allocated. My screen accepts the carrier's invoice with no weigh..."
- 2:10 PM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "I re-keyed the 17 orders into YardLedger with the right freight and Priscilla phoned the three vendors with corrected totals. One of them wants $212 back tha..."

### Fri, Jun 4, 2027

- 1:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p1check}/comments` "Reran the whole 200 and 40 new split shipments chosen by Beth Ann, with and without weights. 240 of 240 identical, and a split shipment with no weights now s..."

### Mon, Jun 7, 2027

- 8:05 AM Priscilla Haddad: `GET /me`
- 8:14 AM Priscilla Haddad: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "I watched Pradeep key six split shipments himself. Go again Tuesday at 7:30. If one goes wrong I am calling Garrett and not waiting for email."

### Tue, Jun 8, 2027

- 7:38 AM Priscilla Haddad: Second go-live. The four of them open the new screens at 7:35 with Pradeep on the phone and Garrett standing behind Priscilla's chair. `GET /me` [S1:6]
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Purchasing is on the new screens again, 38 orders and nothing wrong"
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second go-live, weights check, split-shipment sample, corrected totals to the vendors"

### Wed, Jun 23, 2027

- 9:05 AM Pradeep Tathineni: Ten working days after the second go-live, counting Juneteenth as a holiday: no group has gone back. `GET /me`
- 9:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) The ten-working-day hold before each phase's bill lives in the approval's conditions and in the invoice note. 1NEON cannot hold the invoice until the group has stayed on the new system, so Pradeep drafts each one by hand on the day. [S1:7]
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Tue, Jul 6, 2027

- 8:30 AM Pradeep Tathineni: Tuesday after the Fourth of July weekend, three months after Phase 1 began, Pradeep opens Phase 2 for the yards. `GET /me` [S1:7]
- 8:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tablet counting app that works with no signal and sends later" [S1:9]
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Inventory screens: receiving to the yard, locations, aisle and bay, condition"
- 9:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Item lookup by number, name or bay, with the photographs from the AWS copy" [S1:9]
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six rugged tablets with cases for the two yards" [S1:9]

### Wed, Jul 7, 2027

- 12:20 PM Garrett Lindahl: `GET /me`
- 12:31 PM Garrett Lindahl: `PATCH /t/{org}/projects/{project:main}/items/{item:buy1}`

### Thu, Jul 8, 2027

- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`

### Tue, Jul 13, 2027

- 10:00 AM Tomasz Wrona: Pradeep spends a morning in Youngstown with a borrowed tablet and Tomasz, counting pallets down aisle 14 where the steel roof kills every signal. [S1:9]
- 3:12 PM Tomasz Wrona: `GET /me`
- 3:20 PM Tomasz Wrona: `POST /t/{org}/projects/{project:main}/items/{item:p2tab}/comments` "Counted 30 pallets in 14 with no bars and it kept every one. Photo taking is slower with gloves, the button is too small. Make it the whole bottom of the scr..." [S1:9]
- 9:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Youngstown aisle 14 and back lot walk with Tomasz, tablet app first build"

### Tue, Jul 27, 2027

- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p2tab}/comments` "The photo button is now the whole bottom third of the screen and works with a glove on. Counts that sit on a tablet more than a day are flagged on the lookup..."

### Thu, Aug 5, 2027

- 5:15 PM Dennis Okafor: `GET /me`
- 5:24 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:p2tab}/comments` "I'm fishing in Ontario next week with no signal at all. Garrett decides anything that comes up, and if it is about money it waits for me."
- 5:40 PM Garrett Lindahl: `POST /t/{org}/events` "Dennis away, no signal"
- 5:46 PM Garrett Lindahl: `POST /t/{org}/events` "Garrett out for surgery and recovery"

### Tue, Aug 17, 2027

- 11:35 AM Tomasz Wrona: `POST /t/{org}/projects/{project:main}/items/{item:p2inv}/comments` "Garrett is out this week and Dennis only got back and is buried, so I am telling you: the grades A through F on the screen are not what Wes's crew use. They ..."
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p2inv}/comments` "My mistake, I wrote the letters from the old condition codes in the database. Changing the screen to 1 through 6 in your crew's order and keeping the letters..."

### Tue, Aug 24, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p2tab}/comments` "I have a fever and the doctor says stay home till Thursday. The Painesville dry run with the tablets moves from today to Friday morning. Nothing else this we..."

### Fri, Aug 27, 2027

- 9:05 AM Tomasz Wrona: `GET /me`
- 1:44 PM Tomasz Wrona: `POST /t/{org}/projects/{project:main}/items/{item:p2tab}/comments` "Dry run at Painesville, 60 pallets, two tablets. Two guys counted the same coil and the system added both counts, so we have 40 tons of copper that is really..."
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two tablets counting the same coil added their counts together"

### Thu, Sep 2, 2027

- 10:10 AM Tomasz Wrona: `POST /t/{org}/docs` "aisle14-crane-wifi-test.jpg"
- 10:10 AM Tomasz Wrona: `POST /t/{org}/docs/{doc:wrong}/done?p={project:main}`
- 10:18 AM Tomasz Wrona: `POST /t/{org}/projects/{project:main}/items/{item:p2tab}/comments` "That picture I just put in Files is the Painesville crane aisle, not ours. Sent from the wrong folder on my phone. Deleting it."
- 10:21 AM Tomasz Wrona: `DELETE /t/{org}/docs/{doc:wrong}?p={project:main}`

### Tue, Sep 7, 2027

- 7:45 AM Tomasz Wrona: First morning of Phase 2: the Painesville lead hands put the clipboards in the drawer and count on tablets, with the old keying screen left open on the supervisor's desk. `GET /me` [S1:6]
- 2:20 PM Tomasz Wrona: `POST /t/{org}/projects/{project:main}/items/{item:p2tab}/comments` "Painesville did 412 count lines by noon and nobody keyed anything at 2. The aisle 14 counts in my yard sync when I walk to the office. Youngstown goes next T..."

### Tue, Sep 14, 2027

- 6:40 AM Tomasz Wrona: Youngstown goes on the tablets at 6:40 with Tomasz's six people; Garrett is on site for the first hour. `GET /me` [S1:6]
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Both yards are counting on tablets; the clipboards are in a drawer" [S1:7]

### Thu, Sep 16, 2027

- 6:05 PM Dennis Okafor: `GET /me`
- 6:14 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:p2inv}/comments` "Thursday's valuation is $41,300 lower than last week and we sold almost nothing. I do not mind a smaller number if it is true, but I need someone to tell me ..."

### Fri, Sep 17, 2027

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p2inv}/comments` "It is me. The 3 am aging job that Callum told us about now counts age from the day an item was entered, and the tablets enter things days earlier than the cl..."

### Tue, Sep 28, 2027

- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:7]
- 9:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`

### Thu, Sep 30, 2027

- 10:20 AM Beth Ann Corley: `GET /me`
- 10:41 AM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:p2inv}/comments` "The valuation moved $41,300 before the fix and I have only checked the days after it. I am holding $8,000 of this bill until I tie September line by line. De..."
- 5:42 PM Dennis Okafor: `GET /me`
- 5:50 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/dispute`

### Tue, Oct 5, 2027

- 8:35 AM Pradeep Tathineni: The October 4 start of Phase 3 slides a day while Pradeep waits on Beth Ann's September tie-out, then he opens the sales and system work. `GET /me` [S1:7]
- 8:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quotes and sales orders with the customer's photos from the item lookup" [S1:7]
- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Customers, credit holds and the three nightly jobs Callum told us about"
- 9:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sample of 150 quotes and 150 sales orders compared to the cent"

### Thu, Oct 7, 2027

- 7:10 PM Jerome Whitfield: `GET /me`
- 7:22 PM Jerome Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:p3q}/comments` "Quotes are still a desk thing. In February you said the phone one was later, and later is October now. Sellers who price on the spot are beating me on yard v..."

### Fri, Oct 8, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p3q}/comments` "I told you in March it is not in the fixed price, Jerome, and it is the first thing on the backlog. If you want it inside Phase 3 it pushes the go-live past ..."
- 5:20 PM Dennis Okafor: `GET /me`
- 5:29 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:p3q}/comments` "No change order and no delay. The phone quote goes on the list for after the last group moves, and I will pay for it under the care plan. Jerome, I know it h..."

### Thu, Oct 14, 2027

- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Tue, Oct 19, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read the rail salvage buyer's weekly order spreadsheet into sales orders"
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quote and order screens, customer records, the rail buyer's spreadsheet import"
- 6:05 PM Dennis Okafor: `GET /me`
- 6:13 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Wed, Oct 20, 2027

- 10:15 AM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:p2inv}/comments` "September's valuation now ties to YardLedger within $212 across 27,000 lines, and Pradeep's list explains every dollar of it. I am releasing the $8,000 on th..."

### Thu, Oct 21, 2027

- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/dispute/resolve`
- 7:40 PM Jerome Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:p3q}/comments` "I lost the Dayton press brake yesterday. My quote went Friday from the office and a competitor quoted from his phone in the yard on Thursday. That is the one..."

### Thu, Oct 28, 2027

- 1:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Tue, Nov 9, 2027

- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p3check}/comments` "Beth Ann's 300 documents are done: 300 of 300 identical to the cent, including the credit holds and the customer-freight orders. The rail buyer's spreadsheet..."
- 12:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:p3check}`

### Tue, Nov 16, 2027

- 8:05 AM Jerome Whitfield: Go-live for sales and the inside desk. Jerome joins from his car in a Cincinnati lot while the desk staff, three people, take their first orders on the new screens at 8. `GET /me` [S1:6]
- 5:50 PM Jerome Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:p3q}/comments` "Wrote my first quote on the new screens from the Cincinnati lot, on my laptop in the car. It is clunky for a phone but the photos came in. I will stop compla..."
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sales and the inside desk are on the new system, and Phase 3 is live" [S1:7]

### Thu, Nov 18, 2027

- 12:05 PM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:p3s}/comments` "The three nightly jobs now show in one list with last run time and result, and mine goes red if one skips. I like it. Dennis got his Thursday valuation email..."

### Fri, Dec 3, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:7]
- 9:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/issue`

### Tue, Dec 7, 2027

- 8:00 AM Pradeep Tathineni: `GET /me` [S1:7]
- 8:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "General ledger, chart of accounts and journal entries on the new system" [S1:7]
- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payables, receivables and an aging report that stops showing paid invoices as open"
- 8:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "January month-end close run in both systems, every aging bucket matching"

### Wed, Dec 8, 2027

- 9:05 AM Beth Ann Corley: `GET /me`
- 9:18 AM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:p4check}/comments` "The auditors are in from December 20 and I do not want anything touching the ledger until my year-end close is signed, which is January 14 on a good year. St..."
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nothing touches accounting from December 20 to January 14"
- 12:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d4}`

### Thu, Dec 9, 2027

- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/payments`

### Tue, Jan 18, 2028

- 6:20 AM Callum Ward: Callum emails Garrett overnight: he is retiring on March 31 and will not renew the support arrangement. He offers two paid hours to sign off the notes before he goes. [S1:3]
- 11:30 AM Garrett Lindahl: `GET /me`
- 11:41 AM Garrett Lindahl: `POST /t/{org}/projects/{project:main}/items/{item:risk1}/comments` "Callum is retiring March 31. A year ago I would have panicked. Now I only need him for the January and February questions, and then I have the recorded walkt..." [S1:3]
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:risk1}/comments` "Then the old servers should go read-only on March 3, a month before Callum leaves, so any surprise still has a person to ask. I will book his two hours for t..."

### Thu, Jan 20, 2028

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rebuild the vendor tax-year report that only Callum's custom query produced"
- 10:10 AM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "I had forgotten the report existed until I went looking for it Monday. I cannot file 1099s without it, and I would rather pay for a day's work than do 61 ven..."
- 5:40 PM Dennis Okafor: `GET /me`
- 5:48 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/approve-change`

### Fri, Feb 4, 2028

- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ledger and journals, payables match, aging report, the 1099 vendor report"

### Fri, Feb 11, 2028

- 8:20 AM Beth Ann Corley: `GET /me`
- 3:15 PM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:p4check}/comments` "January closed in both systems. The trial balance ties, but three customer credit memos dated across month-end sit in different aging buckets and differ by $..." [S1:6]

### Mon, Feb 14, 2028

- 7:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p4check}/comments` "YardLedger ages a credit memo from the invoice date and mine from the memo date. Yours is the better rule, but you asked for a match. I made it a setting, de..."
- 9:02 AM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:p4check}/comments` "All five buckets and the trial balance tie to the cent. Yes to Tuesday. Switch the credit memo setting to my way in April, after one close on the old rule."
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:p4check}`

### Tue, Feb 15, 2028

- 8:10 AM Beth Ann Corley: Accounting's last group goes on the new ledger at 8 on Tuesday morning, a day after Valentine's Day closes the bank's cutoff, with YardLedger open read-write beside it. `GET /me` [S1:6]
- 4:30 PM Beth Ann Corley: `POST /t/{org}/projects/{project:main}/items/{item:p4ar}/comments` "First day: 47 payables entered and matched to receiving, and the aging report I opened at 4 shows paid invoices as paid. I did not open Excel once. Do not te..."

### Fri, Mar 3, 2028

- 9:30 AM Pradeep Tathineni: Ten working days after February 15, counting Presidents' Day: no group has gone back. Pradeep sets YardLedger to read-only on both servers with Garrett watching the console. `GET /me` [S1:6]
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 10:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`

### Mon, Mar 6, 2028

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbooks: restore a backup, add a user, read the three nightly jobs" [S1:10]
- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Where everything lives: AWS account, backups, the photo archive and Callum's notes"
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Tue, Mar 7, 2028

- 8:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Garrett restores a backup and adds a user on his own, with Priscilla and Beth Ann watching"
- 11:05 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 5:20 PM Dennis Okafor: `GET /me`
- 5:34 PM Dennis Okafor: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:6]

### Wed, Mar 8, 2028

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Mar 9, 2028

- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan: six hours a month for the backlog, starting with the phone quote" [S1:10]

### Thu, Mar 23, 2028

- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 1:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/issue`

### Thu, Mar 30, 2028

- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/payments`

### Fri, Mar 31, 2028

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What a way back at every step cost, and what it saved"
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
