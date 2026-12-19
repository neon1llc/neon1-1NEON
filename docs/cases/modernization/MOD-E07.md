# MOD-E07: Application 11 of 19: a county fleet's work orders leave a 2004 desktop program, garage by garage, before snow

Larkin County Fleet Services (210 staff, 3 sites (North Yard, South Yard, courthouse Motor Pool), 1,184 vehicles and machines), modernization, very involved, established workflow, 2027-01-11 to 2027-12-17.

A Colorado county's cloud program lists its fleet work-order system as one of 19 legacy applications and plans to copy it to a cloud server unchanged. The fleet director hires Pradeep to move it properly while a program office, two vendors and the finance department each move their own pieces. Three garages cut over in turn, a fuel-file change, a screen-reader audit, an analyst's leave and an early October storm all land inside the plan.

Replay: 575 events, 559 calls; 544 native, 2 workaround, 14 gap, 15 outside 1NEON; 3 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Renee Castellano, Fleet Services Director | admin | sponsor, decision_maker | Garage walks mornings, reads on her phone; at her courthouse desk Monday and Thursday afternoons; takes the week of June 21 off |
| Gwen Pruitt, Cloud Program Manager, County IT | editor | stakeholder, approver | 8 to 5 on weekdays, runs the program's Tuesday sync, answers within the hour; no email on Fridays after 3 |
| Marisol Quintero, Fleet Systems Analyst | editor | tech_contact, user | The only person who has edited FleetTrack's stored procedures; 7:30 to 4, courthouse desk; on leave August 2 to 27 |
| Dwayne Okafor, Shop Foreman, North Yard | editor | user, stakeholder | On the floor from 6, shared shop PC in the parts cage, never answers during a plow call-out; writes short lines |
| Abel Tran, Parts Clerk and Service Writer, South Yard | editor | user, tech_contact | 6:30 to 3 at the counter PC with three barcode scanners, reads messages after close; covers Marisol's duties in August |
| Wes Hadley, Senior Mechanic, South Yard | editor | user | Works heavy equipment, reads on a shop tablet on breaks, mid-morning or lunch, and rides along to other garages when asked |
| Tomás Varga, Finance Systems Administrator | editor | stakeholder, approver | Month-end close fills the first five business days of every month; the county ledger takes his evenings in January |
| Fiona Lindgren, ADA and Section 508 Coordinator | editor | stakeholder, reviewer | Tests with a screen reader and writes up findings the same day; in the office Tuesday to Thursday, glances at messages on Monday mornings |
| Tasha Boyd, Fleet Liaison, Sheriff's Office | editor | user, stakeholder | Patrol shifts on rotating days, answers from her phone, anything about the patrol cars is handled by her alone |
| Caleb Whitfield, Program Director, Halvorsen Group (the county's cloud integrator) | viewer | observer | Reads project status before the Tuesday sync; has no part in the work and cannot change anything |
| Leland Kaplan, Support Lead, Ridgeway Software (FleetTrack's maker) | outside 1NEON | vendor | Holds the annual FleetTrack support contract, which ends August 31; answers email within a week |
| Odessa Reyes, Integrations Engineer, Kestrel Fuel Systems | outside 1NEON | vendor | Sends the nightly fuel-card file; announces format changes by email to a support alias nobody reads |
| Priti Raman, Solutions Engineer, Tidewater Telematics | outside 1NEON | vendor | Owns the vehicle odometer and engine-hours feed; works Eastern time, answers by afternoon |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Guidehouse, case study](https://guidehouse.com/case-studies/technology/agency-streamlines-operations-with-cloud-first-modernization) (large)
  1. "a patchwork of 19 legacy applications"
  2. "Each one was built on a different programming language and infrastructure"
  3. "multiple contracts being implemented separately"
  4. "Lack of stakeholder visibility into the overall process"
  5. "In this multi-year project"
  6. "gathering feedback from the business daily"
  7. "identifying dependencies, roadblocks, and risks early in the planning interval (PI)"
  8. "The client now has a single source of truth to manage vast amounts of data for decision making."

## Log

### Mon, Jan 11, 2027

- 3:41 PM Renee Castellano: Renee comes out of the county leadership meeting where the cloud program listed FleetTrack as application 11 of 19, and emails neon1 from her phone in the courthouse hallway. [S1:1]
- 4:26 PM Pradeep Tathineni: `GET /me`
- 4:40 PM Pradeep Tathineni: After a twenty-minute call with Renee, Pradeep sets up the organization before dinner. `POST /orgs` "Larkin County Fleet Services"
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects` "FleetTrack work orders: off the 2004 desktop program, garage by garage" [S1:1]

### Tue, Jan 12, 2027

- 8:12 AM Renee Castellano: Renee opens the invitation on her phone in the North Yard truck lot before the morning huddle. `GET /me`
- 8:19 AM Renee Castellano: `GET /t/{org}/projects/{project:main}`
- 8:41 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items` "The cloud program wants to copy FleetTrack to a hosted server as it is, and I do not think a copy fixes anything" [S1:1]
- 8:58 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I can not spend until the commissioners see a number, and they will not look at one before April. Whatever you do before then has to be something I can expla..."
- 10:30 AM Marisol Quintero: Marisol opens her invitation at the courthouse desk after the 7:30 backlog of overnight import errors. `GET /me`
- 10:44 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "FleetTrack is Visual Basic 6 with an Access front end over SQL Server 2008. The fuel file, the telematics feed and the ledger posting each come in a differen..." [S1:2]
- 3:50 PM Pradeep Tathineni: `GET /me`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Renee, understood on the commissioners. Marisol, before anyone tidies anything I want the database structure and four sample interface files, with no driver ..."
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The FleetTrack database structure, its stored procedures, and one sample of each interface file"

### Wed, Jan 13, 2027

- 2:30 PM Renee Castellano: Renee and Pradeep talk for forty minutes while she drives between garages; she wants the three shop leads in before anyone else and asks that the program office see everything.

### Thu, Jan 14, 2027

- 8:04 AM Marisol Quintero: `GET /me`
- 8:21 AM Marisol Quintero: `POST /t/{org}/docs` "fleettrack-structure-and-procedures-2027-01-14.zip" [S1:2]
- 8:22 AM Marisol Quintero: `POST /t/{org}/docs/{doc:sprocs}/done?p={project:main}`
- 8:38 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "The scripts are in the zip and the four samples will follow after lunch, because I am blanking plates by hand. There are 71 stored procedures and I can only ..."
- 1:47 PM Marisol Quintero: `POST /t/{org}/docs` "interface-file-samples-blanked-2027-01-14.zip"
- 1:48 PM Marisol Quintero: `POST /t/{org}/docs/{doc:samples}/done?p={project:main}`
- 5:20 PM Renee Castellano: `GET /me`
- 5:31 PM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Add Gwen Pruitt from the program office, Tomás Varga from Finance, Fiona Lindgren for accessibility, Tasha Boyd for the Sheriff, and my three shop people: Dw..." [S1:4]

### Fri, Jan 15, 2027

- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:28 PM Pradeep Tathineni: `POST /t/{org}/members/invite` [S1:4]

### Tue, Jan 19, 2027

- 8:35 AM Gwen Pruitt: Gwen opens the invitation first thing Tuesday, the day after the county holiday, with the program's weekly sync two hours away. `GET /me`
- 8:42 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I am glad Renee brought you in before the third quarter plan hardened. The program has three contracts running separately for hosting, the ledger move and th..." [S1:3]
- 9:12 AM Tomás Varga: `GET /me`
- 9:30 AM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "My part is the monthly parts posting. FleetTrack writes a fixed-width file, I load it into LedgerPoint by hand after close, and any unit number that is not i..."
- 11:05 AM Dwayne Okafor: Dwayne opens the invitation on the shared PC in the North Yard parts cage after the morning plow check. `GET /me`
- 11:11 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Do not change the plow screen. Eleven bays, four of us on it at once, and we know where everything is. If the new one is slower than the old one during a sto..."
- 3:40 PM Abel Tran: `GET /me`
- 3:47 PM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "At the South Yard counter I scan the part and the work order number, and if the scanner beeps twice it means FleetTrack did not take it and I write it on a p..."

### Wed, Jan 20, 2027

- 9:50 AM Fiona Lindgren: `GET /me`
- 10:08 AM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Anything the county puts in front of staff has to work with a keyboard and a screen reader, and I test it before it goes live, not after. I have never been s..."
- 4:35 PM Tasha Boyd: Tasha opens the invitation at the end of a patrol shift in the Sheriff's substation lot. `GET /me`
- 4:49 PM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Eighty-six patrol and unmarked units are in FleetTrack and the vehicle assignments are not public. I need to know who in the program can see them before they..."

### Thu, Jan 21, 2027

- 10:20 AM Wes Hadley: `GET /me`
- 12:05 PM Caleb Whitfield: Caleb opens the read-only invitation in his Halvorsen office to see what the county has hired outside the program. `GET /me` [S1:4]
- 12:12 PM Caleb Whitfield: `GET /t/{org}/projects/{project:main}`
- 5:05 PM Pradeep Tathineni: `GET /me`

### Fri, Jan 22, 2027

- 9:18 AM Renee Castellano: `GET /me`
- 9:24 AM Renee Castellano: Only an admin can name who decides on the project, so Renee does it herself from her phone before the Friday garage walk. `PATCH /t/{org}/projects/{project:main}` [S1:4]

### Mon, Jan 25, 2027

- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How does a repair get from a mechanic's notes to a posted cost, in each of the three garages?" [S1:7]
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which of the 19 programs on the cloud list touch fleet data, and who holds each contract?" [S1:1]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What do the 71 stored procedures decide that nobody wrote down?" [S1:2]
- 4:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What must a keyboard-only and screen-reader user be able to do on day one?"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "FleetTrack: Visual Basic 6 and Access over SQL Server 2008 R2, 1,184 units, 38,000 work orders" [S1:2]
- 5:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ridgeway Software support contract, ends August 31" [S1:3]
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Halvorsen's hosting plan: the courthouse basement server room closes August 31" [S1:3]

### Tue, Jan 26, 2027

- 8:55 AM Marisol Quintero: `GET /me`
- 9:10 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:dproc}/comments` "The ones I know: the service interval rules, the part costing, and the auto-close after 30 days. The ones I do not know have names like spUpdWO3 and spFix_De..."
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read all 71 stored procedures, matched each interface sample to the table it feeds"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dproc}/comments` "First pass. Eleven procedures are dead code, nine feed the monthly ledger file, and one called spPMDue recalculates every service date each night using which..." [S1:2]

### Thu, Jan 28, 2027

- 8:40 AM Tasha Boyd: Pradeep spends the morning at the courthouse Motor Pool with Tasha, Renee and the two mechanics who service the patrol cars. `GET /me`
- 2:05 PM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:dflow}/comments` "At the Motor Pool a patrol car's repair has the deputy's badge number on it for the take-home log. Anyone who can open a work order can see which deputy driv..."
- 3:50 PM Pradeep Tathineni: `GET /me`
- 4:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Deputy badge numbers and patrol assignments sit in every copy of the work-order data"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Motor Pool walk with Tasha and Renee: four repairs traced, patrol-car work orders read with the deputy fields covered"

### Tue, Feb 2, 2027

- 7:35 AM Abel Tran: Pradeep drives to the South Yard in Ordway and spends the day at the parts counter with Abel and Wes. `GET /me`
- 12:10 PM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:dflow}/comments` "Pradeep watched the beep-twice routine today. Three parts that scanned fine to the screen never reached the work order, and I only knew because the shelf cou..."
- 12:42 PM Wes Hadley: `POST /t/{org}/projects/{project:main}/items/{item:dflow}/comments` "I write what I did on the back of a work order and Abel types it in later. If I am under a grader at four o'clock it gets typed the next morning and half of ..."
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "South Yard counter day with Abel and Wes: scanner logs read, parts-to-work-order matching timed for an afternoon"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three barcode scanners at the South Yard counter, serial cable to one PC" [S1:2]

### Thu, Feb 4, 2027

- 10:15 AM Gwen Pruitt: `GET /me` [S1:1]
- 10:32 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:dapps}/comments` "Of the 19, FleetTrack touches four: the ledger move that Finance owns, the identity change that will retire the shop logins, the hosting lift, and the new ma..." [S1:3]

### Tue, Feb 9, 2027

- 7:20 AM Dwayne Okafor: Pradeep spends Tuesday at the North Yard in Larkin Falls, where a snow squall has half the plow trucks out; Dwayne keeps one eye on the radio. `GET /me`
- 2:30 PM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:dflow}/comments` "Plow work orders are opened from a printed sheet taped inside the cage. Hours on a plow come off the dash by hand and Hector types them in when he gets back...."
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "North Yard day with Dwayne, the plow cage and the call-out sheet, two repairs traced start to finish"
- 5:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The new system must never be cut over while the plows are running" [S1:7]

### Thu, Feb 11, 2027

- 10:25 AM Leland Kaplan: Leland Kaplan answers Pradeep's email about the data dictionary after nine days: he can send a summary of the table layout and has no source for the reports. [S1:3]
- 3:40 PM Pradeep Tathineni: `GET /me`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aridge}/comments` "Leland answered. Ridgeway will send a one-page table summary and nothing else: no report source, no rights to the 2004 code beyond what the county's license ..." [S1:3]
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Leland's reply read, call with Marisol about what the county owns and what Ridgeway does"

### Tue, Feb 16, 2027

- 11:05 AM Caleb Whitfield: `GET /me` [S1:4]
- 11:12 AM Caleb Whitfield: `GET /t/{org}/projects/{project:main}`
- 1:30 PM Gwen Pruitt: Gwen puts Pradeep on the program's Tuesday sync for fifteen minutes; four owners hear for the first time that FleetTrack's server, ledger file and telematics feed all change in the same quarter. [S1:7]
- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Program sync, the dependency list drawn for the four owners, follow-ups written" [S1:7]
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kestrel Fuel Systems: nightly fuel-card file, pushed to our server by SFTP at 2:10 a.m." [S1:7]

### Wed, Feb 17, 2027

- 12:45 PM Odessa Reyes: Odessa Reyes confirms on a call that Kestrel can send the same file to a new address and warns it plans a version 2 layout this summer. [S1:2]

### Thu, Feb 18, 2027

- 2:50 PM Priti Raman: Priti Raman walks Pradeep through the Tidewater feed: a daily engine-hours and odometer reading per unit, and a note that a replaced engine computer resets hours to zero. [S1:2]
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tidewater Telematics: daily odometer and engine-hours feed for 940 units" [S1:2]
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Calls with Odessa and Priti, both sample feeds loaded into a scratch table, the engine-reset case reproduced"

### Tue, Feb 23, 2027

- 12:00 PM Tomás Varga: `GET /me`
- 12:14 PM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:dapps}/comments` "The ledger move is not optional and not mine to delay. The old LedgerPoint account structure closes at year end, so whatever FleetTrack posts after January m..."

### Wed, Feb 24, 2027

- 4:12 PM Pradeep Tathineni: `GET /me`
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "LedgerPoint posting file: fixed-width, one file a month, loaded by hand by Tomás" [S1:2]
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tomás on the ledger file, last November's rejected batch replayed to find the bad unit"

### Thu, Feb 25, 2027

- 10:55 AM Fiona Lindgren: `GET /me`
- 11:20 AM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:d508}/comments` "I sat with Marisol and tried FleetTrack with the screen reader. The work order screen reads as one unlabeled box, the parts grid has no headers, and nothing ..."
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Screen-reader session with Fiona on FleetTrack, her ten tasks written out as the test list"

### Tue, Mar 2, 2027

- 9:20 AM Marisol Quintero: `GET /me`
- 9:48 AM Marisol Quintero: `POST /t/{org}/docs` "fleettrack-masked-extract-3000-orders-2027-03-02.zip"
- 9:48 AM Marisol Quintero: `POST /t/{org}/docs/{doc:masked}/done?p={project:main}`
- 10:02 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Three thousand work orders across all three garages, badge numbers replaced with a hash and the Sheriff units left out completely. I also added the oldest 20..."
- 5:15 PM Tasha Boyd: `GET /me`
- 5:24 PM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rpii}/comments` "I opened the masked file and looked for anything from the take-home log. Clean, but two work orders have a deputy's first name in the free text. Marisol, ple..."

### Wed, Mar 3, 2027

- 3:35 PM Pradeep Tathineni: `GET /me`
- 3:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "All three garages open, work, and close a work order in one system"
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A scanned part lands on the right work order or is refused out loud"
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The next service date uses the larger of the telematics hours and the shop's hours, and a reset to zero is flagged" [S1:2]
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fiona's ten tasks can be done by keyboard and screen reader alone"
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sheriff units show no deputy name or badge to anyone outside the Sheriff's role"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The monthly ledger posting carries fund and cost center, and one bad unit rejects one line" [S1:8]

### Thu, Mar 4, 2027

- 3:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No garage goes live between November 1 and April 15" [S1:7]
- 3:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The basement server room closes August 31 and Ridgeway's support ends the same day" [S1:3]

### Tue, Mar 9, 2027

- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The server room closes August 31 before the last garage can leave FleetTrack" [S1:7]
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Marisol is the only person who can change a FleetTrack rule or read its jobs"
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kestrel's new file layout arrives with one email to an alias nobody reads" [S1:2]
- 4:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The new screens fail Fiona's test and a garage waits on the fix"
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` [S1:7]
- 4:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` [S1:7]
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` [S1:7]
- 4:44 PM Pradeep Tathineni: Gwen asked for one view that shows each of the four program contracts beside the date it changes FleetTrack; 1NEON has no field for a date that belongs to someone else's contract. **(gap)** The four program contracts each move a date that FleetTrack depends on, but those dates live on items in other people's plans and nothing here shows when one of them changes.. [S1:7]

### Wed, Mar 10, 2027

- 11:02 AM Gwen Pruitt: `GET /me` [S1:7]
- 11:15 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rhost}/comments` "The read-only copy is possible but Halvorsen will want it in writing as a change to their task order, and Caleb says that takes about three weeks. I will put..." [S1:7]

### Thu, Mar 11, 2027

- 9:40 AM Marisol Quintero: `GET /me`
- 9:55 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:rmar}/comments` "I would like it in writing that I am not the one blamed if a rule I explained turns out wrong. Half of what I know I learned by breaking something in 2011 an..."
- 4:22 PM Pradeep Tathineni: `GET /me`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rmar}/comments` "Marisol, that is fair and I will say it the same way to Renee: every rule is recorded as what FleetTrack does today, with your name only on the explanation, ..."

### Tue, Mar 16, 2027

- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/docs` "fleettrack-assessment-2027-03-16.pdf" [S1:2]
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:assess}/done?p={project:main}`
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dproc}/comments` "The assessment is up. 71 procedures sort into 38 rules the shops depend on, 22 that only keep the old structure alive and 11 dead. Eight of the 38 rules disa..." [S1:2]
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Assessment written: 38 rules listed in plain words, the eight that disagree with practice marked"

### Wed, Mar 17, 2027

- 7:25 AM Dwayne Okafor: `GET /me`
- 7:31 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:dproc}/comments` "The plow clock thing is on me. Grader hours and plow hours are kept apart on purpose, because a truck that sits idling at a rest stop should not count the sa..."

### Thu, Mar 18, 2027

- 9:12 AM Renee Castellano: `GET /me`
- 9:20 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:dproc}/comments` "I read the 38 rules over breakfast and recognised about thirty. The other eight I want walked through by the person who set each one up, even if that means I..."
- 4:25 PM Pradeep Tathineni: `GET /me`
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dproc}/comments` "Renee, the eight are Dwayne's plow clock, two from Abel's counter, three Marisol patched between 2011 and 2016, one from Tomás's old account codes and one th..."
- 6:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dproc}`
- 6:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dflow}`

### Tue, Mar 23, 2027

- 1:30 PM Gwen Pruitt: At the Tuesday sync Gwen raises the read-only server copy; Caleb says Halvorsen can write the change order by April 9 but not promise a date before then. [S1:3]
- 5:40 PM Pradeep Tathineni: `GET /me`
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lift FleetTrack to the county tenancy, repair the ledger file and the reset rule, and stop"
- 6:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A hosted web application for work orders, built garage by garage, with FleetTrack beside it until the last one is live" [S1:5]
- 7:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Buy a fleet-management product and have Pradeep configure and migrate it"
- 7:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Options priced and written, hours counted against the 38 rules and three garages"

### Wed, Mar 24, 2027

- 3:32 PM Pradeep Tathineni: `GET /me`
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:5]
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "The proposal is up with three options for FleetTrack. Everyone on this project can read it, including Caleb. I would like each of you to look at what the opt..." [S1:4]

### Thu, Mar 25, 2027

- 8:25 AM Renee Castellano: `GET /me`
- 8:36 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "B says nine months and the dates inside it say April 26 to November 19, which is seven. I would rather the commissioners see one number that is right."
- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 5:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Renee, you are right and it is fixed: seven months, same dates. I copied it from my first draft that began in March. The $92,000 and the five payments have n..."
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 5:52 PM 1NEON: The decision pass runs once after revision 2 goes out and starts its clock for Renee; nothing is due yet. `JOB reminders`

### Fri, Mar 26, 2027

- 9:50 AM Gwen Pruitt: `GET /me`
- 10:04 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The program is multi-year and I have to be able to say where FleetTrack's replacement runs when an auditor asks in 2029. I need it in our tenancy under our i..." [S1:5]
- 4:42 PM Tomás Varga: `GET /me`
- 4:55 PM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Anything over $50,000 goes through the commissioners' consent agenda and a Purchasing contract before I can open a purchase order. The assessment fits under ..."
- 6:30 PM Pradeep Tathineni: `GET /me`
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gwen's written yes that the new system may run in the county's cloud tenancy under the program's identity group" [S1:7]

### Mon, Mar 29, 2027

- 8:35 AM Fiona Lindgren: `GET /me`
- 8:50 AM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I do not want a vendor's accessibility statement. I want to run the ten tasks on each garage's real screens myself before Renee signs a cutover. If that is i..."
- 11:12 AM Tasha Boyd: `GET /me`
- 11:20 AM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Under B the Sheriff role has to be proven before the Motor Pool goes first, since the patrol cars are the whole Motor Pool. I would like to sit with the role..."

### Tue, Mar 30, 2027

- 6:40 AM Dwayne Okafor: `GET /me`
- 6:46 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "North Yard last and not after October. Good. If I hear one word about starting us in the fall I will be at Renee's door."
- 12:10 PM Wes Hadley: `GET /me`
- 12:22 PM Wes Hadley: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Tablets in a heavy equipment bay get grease on them. Whatever you put in front of me has to work with gloves on and survive being dropped off a fender, or I ..."
- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:assess}/issue`

### Wed, Mar 31, 2027

- 10:40 AM Marisol Quintero: `GET /me`
- 10:52 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I am going to ask the question nobody else will. When this is live, am I the person who owns it, or does my job go away with FleetTrack?"
- 1:05 PM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Marisol, you own it. Your title is not changing and Abel is named as your backup in the handover, which is the first time in nineteen years this department h..."

### Thu, Apr 1, 2027

- 9:42 AM 1NEON: Three business days after the proposal goes out, the decision reminder pass runs and Renee, named the decision maker, has not yet answered. `JOB reminders` [S1:7]

### Fri, Apr 2, 2027

- 4:50 PM Abel Tran: `GET /me`
- 5:02 PM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Backup for Marisol is fine with me if somebody sits with me and does not just hand me a binder. I can fix a scanner and I know every part number, but I have ..."

### Tue, Apr 6, 2027

- 9:10 AM Fiona Lindgren: `POST /t/{org}/docs` "fiona-ten-tasks-test-list-and-fleettrack-results-2027-04-06.pdf"
- 9:10 AM Fiona Lindgren: `POST /t/{org}/docs/{doc:tasks508}/done?p={project:main}`
- 9:22 AM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:d508}/comments` "The ten tasks are in the file with the result of each one against FleetTrack. Please read task 7, which is closing a work order with a part that was returned..."

### Thu, Apr 8, 2027

- 2:15 PM Renee Castellano: `GET /me`
- 2:24 PM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Purchasing has put this on the commissioners' consent agenda for April 20. If it comes off consent because someone wants to talk about it, it slips to May 4 ..."

### Fri, Apr 9, 2027

- 3:30 PM Caleb Whitfield: Caleb sends Gwen Halvorsen's change order for a read-only copy of FleetTrack's server through November 30, priced at $3,900 and billed to the county's hosting task order. [S1:3]

### Tue, Apr 13, 2027

- 10:05 AM Gwen Pruitt: `GET /me`
- 10:20 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rhost}/comments` "Halvorsen's change order for the read-only copy is signed on our side. FleetTrack's server stays reachable in the county tenancy until November 30, and I hav..." [S1:7]
- 10:31 AM Gwen Pruitt: `PATCH /t/{org}/projects/{project:main}/items/{item:sghost}` (workaround) Gwen's approval of the hosting standards is a status she sets on a work item; there is no signed record that names the sheet she approved or the date..
- 5:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rhost}`

### Tue, Apr 20, 2027

- 1:40 PM Renee Castellano: The commissioners take the Fleet Services contract on the consent agenda at their morning meeting and pass it without discussion in the same vote as three road culverts. [S1:5]

### Wed, Apr 21, 2027

- 8:15 AM Renee Castellano: `GET /me`
- 8:26 AM Renee Castellano: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:48 AM Renee Castellano: `POST /t/{org}/agreement/sign`
- 9:02 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve` [S1:5]
- 9:12 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed. The commissioners passed it yesterday with the culverts and nobody asked a question, which tells me they did not read it. I will be reading every sta..."
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:38 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.

### Thu, Apr 22, 2027

- 9:20 AM Tomás Varga: `GET /me`
- 9:33 AM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Purchasing opened PO 21-0467 for the full $92,000 this morning and the assessment PO is 27-0388 for $4,830. Put the right one on each invoice or my payables ..."
- 4:48 PM Pradeep Tathineni: `GET /me`
- 4:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 5:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Foundation: tenancy, data and the three interfaces" [S1:7]
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Motor Pool pilot"
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "South Yard"
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "North Yard before the snow"
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Retire FleetTrack and hand over"
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The application running in the county tenancy, with FleetTrack's history and the 38 rules in plain words"
- 5:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Fuel, telematics and ledger files and the counter scanners running without anyone repairing them" [S1:2]
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Motor Pool live"
- 5:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "South Yard live"
- 5:54 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "North Yard live before November 1"
- 5:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Accessibility test record for all three garages, run by Fiona on the real screens" [S1:8]
- 6:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Runbook, rule list and handover pack for Marisol and Abel"
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Motor Pool"
- 6:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "South Yard"
- 6:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "North Yard"
- 6:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Waiting on another contract" [S1:3]
- 6:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Needs Fiona's run"
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stand up the application in the county tenancy under the program's identity group" [S1:7]
- 6:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sign-in through the county identity group, and the five roles"
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Audit log sent to the program's log store, and nightly backups with a restore test"
- 6:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Load FleetTrack's units, parts and 17 years of work orders into the new data model"
- 6:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kestrel fuel file importer, reading columns by name" [S1:2]
- 7:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tidewater telematics importer with the reset-to-zero rule" [S1:2]
- 7:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ledger posting with fund and cost center, one rejected line at a time" [S1:8]
- 7:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Counter scanner service that refuses a bad scan out loud and keeps the line"
- 7:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Work order screens for Fiona's ten tasks"
- 7:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sheriff role with deputy fields hidden from every other role"
- 7:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The 38 rules written in plain words, each one agreed by the person who set it"
- 7:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Motor Pool go-live, Monday July 26"
- 7:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "South Yard go-live, Monday September 13"
- 7:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "North Yard go-live, Monday October 18" [S1:7]
- 8:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 8:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 8:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 8:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` [S1:7]

### Mon, Apr 26, 2027

- 7:22 AM Gwen Pruitt: `GET /me` [S1:7]
- 7:30 AM Gwen Pruitt: `GET /t/{org}/projects/{project:main}/deliverables` [S1:4]
- 7:41 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:tten}/comments` "The tenancy request is in the program's queue and Halvorsen's team says five business days. If it takes seven I will chase it. I flagged it as waiting on ano..." [S1:7]

### Tue, Apr 27, 2027

- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tten1}`

### Wed, Apr 28, 2027

- 11:45 AM Odessa Reyes: Marisol forwards the new contact names to Kestrel's integrations desk; Odessa confirms in a reply that Marisol and Pradeep are now on the notice list for any file change. [S1:3]

### Fri, Apr 30, 2027

- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week one: the plan is on the page and the tenancy is waiting on Halvorsen" [S1:4]

### Mon, May 3, 2027

- 8:05 AM 1NEON: The first business day after the assessment invoice's due date of April 29, the overdue pass runs and finds it unpaid. `JOB overdue`
- 10:30 AM Tomás Varga: `GET /me`
- 10:41 AM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:tledg}/comments` "The assessment invoice sat in the warrant batch of April 30 and missed it because the PO line was blank. I fixed that this morning and it pays on Wednesday's..."

### Wed, May 5, 2027

- 1:15 PM Pradeep Tathineni: `GET /me`
- 1:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:assess}/payments`
- 1:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tten1}`
- 1:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tenancy scaffolding, county identity group sign-in, five roles, first week's design notes"

### Thu, May 6, 2027

- 3:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tten}`

### Mon, May 10, 2027

- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdata}/comments` "First rehearsal load of the masked file is done. 1,184 units came across, 41 of them with no owning site, and 212 parts exist twice under two spellings. I ha..."

### Tue, May 11, 2027

- 8:50 AM Marisol Quintero: `GET /me`
- 9:05 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:tdata}/comments` "Of the 41 homeless units, 30 are trailers we sold at auction in 2019 and never removed. Nine are real and belong to South Yard. Two I have never seen in my l..."
- 6:45 PM Abel Tran: `GET /me`
- 6:58 PM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:tdata}/comments` "I went down the duplicate parts list at the counter this afternoon. The shelf label wins every time, so I marked 190 and left 22 for Wes, because those are h..."

### Wed, May 12, 2027

- 10:20 AM Tasha Boyd: `GET /me`
- 10:29 AM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:tdata}/comments` "The unit with a Sheriff plate is an unmarked car we retired last year and should be in the surplus sale, not on a work order list. Do not bring it across and..."

### Fri, May 14, 2027

- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal loads two and three, duplicate parts merged with Abel's list, 30 sold trailers set aside"

### Tue, May 18, 2027

- 9:10 AM Priti Raman: On a call with Pradeep and Marisol, Priti agrees to add a flag to the daily feed whenever Tidewater sees an engine computer change, so the county need not infer it from a drop in hours. [S1:2]
- 4:35 PM Pradeep Tathineni: `GET /me`
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ttide}/comments` "Priti will add an engine-change flag to the feed from June 7. Until then the importer treats any drop in hours as a reset, holds the unit's schedule on its l..." [S1:2]

### Thu, May 20, 2027

- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A test file from Tidewater loaded twice and 61 plows showed double engine hours" [S1:2]

### Tue, May 25, 2027

- 9:25 AM Dwayne Okafor: `GET /me`
- 9:36 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:trules}/comments` "I wrote the plow clock on paper and gave it to Marisol. A plow earns hours only when the blade is down or the spreader is on, and idling counts a quarter. Pu..."

### Thu, May 27, 2027

- 10:40 AM Tomás Varga: `GET /me`
- 10:52 AM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:tledg}/comments` "The new cost center code has to go on the work order itself, not only on the monthly file, because the Sheriff's repairs charge to a different fund than the ..."

### Fri, May 28, 2027

- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Put fund and cost center on every work order, with a one-time fix for the open ones"
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fuel and telematics importers built and run on a month of real files, 4,120 fuel lines accepted and 17 rejected"

### Tue, Jun 1, 2027

- 8:10 AM Renee Castellano: `GET /me`
- 8:22 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 8:30 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Approved at $1,470. Tomás should have said it in February and I should have asked him, so the cost is mine, not Pradeep's problem. Both of you, please get th..."

### Wed, Jun 2, 2027

- 10:05 AM Tasha Boyd: `GET /me`
- 10:48 AM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:tsher}/comments` "I sat with Pradeep for an hour and logged in as a mechanic, a clerk and myself. The mechanic cannot see a badge anywhere, even in the history. I still want t..."
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 5:56 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsher}` "Mechanics, clerks and shop leads see unit, problem, parts and labor. Only the Sheriff role sees badge and assignment, in the work order and in its history. F..."

### Thu, Jun 3, 2027

- 11:30 AM Marisol Quintero: `GET /me`
- 11:52 AM Marisol Quintero: `POST /t/{org}/docs` "motor-pool-open-work-orders-FULL-with-badges-2027-06-03.xlsx" [S1:4]
- 11:52 AM Marisol Quintero: `POST /t/{org}/docs/{doc:wrong}/done?p={project:main}`
- 12:15 PM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Oh no. That is the open Motor Pool list straight from FleetTrack, not the masked one. It has the badge column. Please delete it, I clicked the wrong file in ..."
- 12:34 PM Pradeep Tathineni: `GET /me`
- 12:38 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:wrong}?p={project:main}`
- 12:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "An unmasked Motor Pool work order list with deputy badges was on the project for 46 minutes"
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rpii}/comments` "Added a rule to our own habits after this morning: a file with the word FULL or a badge column never goes up here, and Marisol sends it by courier to me on t..."
- 4:20 PM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rpii}/comments` "Thank you for telling me inside the hour. I checked the file activity myself and I am satisfied. My captain wants the same line about who looked at a file wr..."

### Tue, Jun 8, 2027

- 11:15 AM Fiona Lindgren: `GET /me`
- 12:40 PM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:tscreen}/comments` "First run of the work order screen with the screen reader, six findings. Focus jumps to the top after adding a part, the parts table has no row headers, an e..." [S1:6]
- 5:35 PM Pradeep Tathineni: `GET /me`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tscreen}/comments` "All six are mine and all six are fair. I will fix them in the order you listed and tell you when each is on the test copy, not all at the end, so you can che..." [S1:6]

### Wed, Jun 9, 2027

- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Accessibility fixes one to four on the work order screen, each rechecked with the reader"

### Thu, Jun 10, 2027

- 10:25 AM Wes Hadley: `GET /me`
- 12:05 PM Wes Hadley: `POST /t/{org}/projects/{project:main}/items/{item:tscreen}/comments` "I held Pradeep's test tablet with a grease glove today and the back button is a pinhead. A work order opens fine. Closing it takes four taps, and two of them..."
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six rugged tablets with glove-size buttons for the Motor Pool and South Yard bays"
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tscreen}/comments` "Wes, thank you. I am making the close button the largest control on the screen and moving it away from the edge. The tablet purchase is on the project for To..."

### Tue, Jun 15, 2027

- 9:30 AM Tomás Varga: `GET /me`
- 9:44 AM Tomás Varga: `PATCH /t/{org}/projects/{project:main}/items/{item:ptab1}`

### Thu, Jun 17, 2027

- 2:15 PM Gwen Pruitt: Gwen's security reviewer finishes the tenancy review and sends back three findings: one open port, an unnamed storage container, and an audit log with a seven-day retention. [S1:7]
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tten2}/comments` "Gwen's reviewer found three things in the tenancy and all three are mine: a test port left open, a storage container with no owner tag, and a seven-day audit..."
- 5:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tten2}`

### Tue, Jun 22, 2027

- 11:20 AM Fiona Lindgren: `GET /me`
- 12:45 PM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:tscreen}/comments` "Second run. Five of the six are fixed and announced the way I wanted. The date picker still needs a mouse to choose a month, which is a small thing for you a..."
- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tscreen}/comments` "Replaced the date picker with three labelled boxes for day, month and year that also accept a typed date. Fiona, your turn Thursday."

### Wed, Jun 23, 2027

- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The first full ledger test file rejected 214 of 3,880 lines for a unit the new system did not know" [S1:2]

### Thu, Jun 24, 2027

- 12:10 PM Fiona Lindgren: `GET /me`
- 1:05 PM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:tscreen}/comments` "All six pass, and tasks one through nine pass end to end with the reader. Task ten, reading the due list, still needs a column header on the mobile view, whi..."
- 3:30 PM Marisol Quintero: `GET /me`
- 3:44 PM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:trules}/comments` "All 38 rules are written in plain words and every one has the initials of the person who agreed it. Thirty-one agreed as written, five changed their wording,..." [S1:8]

### Fri, Jun 25, 2027

- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tscreen}`
- 3:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trules}`
- 3:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tdata}`
- 3:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tfuel}`
- 3:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ttide}`
- 3:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tledg}`
- 3:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tscan}`
- 3:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsher}`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Part one is done: the application runs in the county tenancy and the four files arrive without help" [S1:4]

### Mon, Jun 28, 2027

- 2:05 PM Pradeep Tathineni: `GET /me`
- 2:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 2:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Tue, Jul 6, 2027

- 8:30 AM Pradeep Tathineni: `GET /me`
- 8:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Motor Pool: two 90-minute sessions for the mechanics and the service writer, then a half day at the bays" [S1:6]
- 4:55 PM Tasha Boyd: `GET /me` [S1:6]
- 5:08 PM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:train1}/comments` "The mechanics liked the card with the picture of the close button. They hated that the unit lookup wants six characters before it suggests anything, because ..." [S1:6]

### Thu, Jul 8, 2027

- 10:20 AM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:train1}/comments` "Second session better. The plate search suggests from the first two letters now, and the mechanic who has never touched a computer closed his own work order ..."
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Motor Pool training sessions one and two, plate search changed after the first, cards printed"

### Tue, Jul 13, 2027

- 7:25 AM Marisol Quintero: `GET /me`
- 7:38 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:tfuel}/comments` "The fuel file rejected every line since Monday night. Kestrel renamed the unit column to equip_id and split site into yard and bay, and the old FleetTrack im..." [S1:2]
- 8:20 AM Pradeep Tathineni: `GET /me`
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kestrel's version 2 fuel file arrived four weeks early and three nights of fills were rejected" [S1:2]
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read Kestrel's version 2 fuel file and replay the three rejected nights"
- 9:20 AM Gwen Pruitt: `GET /me` [S1:3]
- 9:31 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "I am going to ask the uncomfortable question: Kestrel changed a file layout on a contract the county signed, so why is the county paying you to absorb it? I ..." [S1:3]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Gwen, fair. My price covered the three files as they were sampled in February, and a new layout is new work. The county can still ask Kestrel for the nine ho..."

### Thu, Jul 15, 2027

- 8:15 AM Renee Castellano: `GET /me`
- 8:26 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 8:33 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Approved. Gwen is right that Kestrel should know it cost us, so I will send their account manager the invoice line with a note. I do not expect them to pay i..."
- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:29 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg2}`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kestrel version 2 reader, three nights replayed, 3,140 fuel lines posted against the right units"

### Tue, Jul 20, 2027

- 8:40 AM Fiona Lindgren: `GET /me`
- 11:55 AM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:mpool}/comments` "I ran my ten tasks in the Motor Pool break room with the real data and the real tablets. They pass, and the two mechanics who watched me asked whether the sc..." [S1:8]

### Wed, Jul 21, 2027

- 3:10 PM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:mpool}/comments` "I logged in as Sheriff, as clerk, and as a mechanic and compared 20 patrol car work orders. No badge shows outside my role, and the free-text hold works. I a..."

### Thu, Jul 22, 2027

- 4:20 PM Pradeep Tathineni: `GET /me`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Renee's signed go for the Motor Pool cutover on Monday July 26" [S1:7]

### Fri, Jul 23, 2027

- 8:50 AM Renee Castellano: `GET /me`
- 9:05 AM Renee Castellano: `PATCH /t/{org}/projects/{project:main}/items/{item:sgmp}` (workaround) Renee's signature on each garage's cutover is a status on a work item, so nothing stops a garage going live without it and the record has no typed name..
- 9:12 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:sgmp}/comments` "Go. I will be at the Motor Pool at seven on Monday with coffee and I would like every complaint on the first day, written down, even the ones that turn out t..."

### Mon, Jul 26, 2027

- 7:15 AM Tasha Boyd: `GET /me`
- 7:42 AM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:mpool}/comments` "Day one at the Motor Pool. Nineteen work orders opened and closed with no paper, two tablet freezes that cleared on their own, and one mechanic who typed a d..." [S1:6]
- 4:50 PM Pradeep Tathineni: `GET /me`
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Motor Pool day one: 19 work orders, no paper, two tablet freezes that cleared themselves, one held note. I will post each morning for the first two weeks wha..." [S1:6]

### Tue, Jul 27, 2027

- 7:30 AM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:mpool}/comments` "Yesterday's complaint: the parts search sorts by part number and the mechanics ask for the part by what it does. Today's fix from Pradeep is already in, and ..." [S1:6]

### Wed, Jul 28, 2027

- 8:20 AM Dwayne Okafor: Dwayne drives down from the North Yard to stand in the Motor Pool bays for an hour, because he does not believe a screen can be faster than a clipboard. `GET /me`
- 1:05 PM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:mnorth}/comments` "I watched four work orders closed at the Motor Pool. Faster than my sheet by a wide margin, I will say that. But their engines do not have plow hours, so tel..." [S1:6]
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three patrol cars showed their 5,000-mile service due 800 miles early after cutover"

### Thu, Jul 29, 2027

- 9:35 AM Marisol Quintero: `GET /me`
- 9:48 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:rmar}/comments` "My surgery is Monday the second and I will be out four weeks, no phone and no email until I say. Abel has done two of the nightly repairs with me watching an..."
- 10:20 AM Marisol Quintero: `POST /t/{org}/events` "Marisol away: surgery and recovery, not reachable"

### Mon, Aug 2, 2027

- 3:45 PM Pradeep Tathineni: `GET /me`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two half days with Abel on the nightly repairs, written as a card he can use alone"

### Tue, Aug 3, 2027

- 8:30 AM Renee Castellano: `GET /me`
- 8:41 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/approve-change`
- 8:50 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "Approved. I wrote the risk about one person in February and then planned as though the risk were somebody else's. Abel, you are not on your own and I have to..."

### Wed, Aug 4, 2027

- 3:20 PM Abel Tran: `GET /me`
- 3:33 PM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "Pradeep and I did the first half day at my counter after close. I now know how to read a rejected line, hold a night's schedule and restart the telematics jo..."

### Thu, Aug 5, 2027

- 9:40 AM Tomás Varga: `GET /me`
- 9:57 AM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:tledg}/comments` "July's Motor Pool posting loaded this morning: 1,962 lines in, nine rejected with the unit and the reason beside each, fixed in twenty minutes. In November t..." [S1:8]
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Abel's two half days: nightly repair card, rejected-line reading, schedule hold, telematics restart"

### Tue, Aug 10, 2027

- 8:05 AM Tasha Boyd: `GET /me`
- 8:19 AM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items` "Add the deputy take-home log to each patrol car's record, with a mileage check each month"

### Wed, Aug 11, 2027

- 7:40 AM Abel Tran: `GET /me`
- 8:02 AM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:ttide}/comments` "Tidewater's file did not come last night, their server was down for patching. I used the card, held the service schedules at yesterday's readings, called Pri..." [S1:7]

### Thu, Aug 12, 2027

- 8:20 AM Renee Castellano: `GET /me`
- 8:34 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "No. The Sheriff owns that log and the records officer would want a legal review the program has not budgeted. Tasha, put it on the list for after handover an..."
- 8:41 AM Renee Castellano: `PATCH /t/{org}/projects/{project:main}/items/{item:chg4}`
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Renee's written yes to Ridgeway's three-month extension, $5,200, FleetTrack support through November 30" [S1:3]

### Tue, Aug 17, 2027

- 8:45 AM Renee Castellano: `GET /me` [S1:5]
- 8:58 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:sgrid}/comments` "The program is multi-year and my fleet shops cannot be. $5,200 is cheap against a morning with no way to fix the old program, so I am saying yes and Gwen sho..." [S1:5]
- 9:03 AM Renee Castellano: `PATCH /t/{org}/projects/{project:main}/items/{item:sgrid}`

### Wed, Aug 18, 2027

- 10:10 AM Gwen Pruitt: `GET /me`
- 10:22 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:sgrid}/comments` "Purchasing has Leland's quote and the signature page. Ridgeway says it countersigns by the 26th, which is five days before the old contract ends, and that is..." [S1:3]

### Thu, Aug 19, 2027

- 4:20 PM Pradeep Tathineni: `GET /me`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Motor Pool parts cost within one percent of FleetTrack for four weeks, counted every Monday" [S1:8]

### Mon, Aug 23, 2027

- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ckmp}` "Counted every Monday since July 26: 0.4, 1.3, 0.7 and 0.5 percent. The 1.3 was the week the three patrol cars had the wrong service dates and a fuel line was..." [S1:8]

### Tue, Aug 24, 2027

- 8:40 AM Wes Hadley: `GET /me`
- 8:52 AM Wes Hadley: `POST /t/{org}/projects/{project:main}/items/{item:tscan}/comments` "Pradeep came to the counter today with three new USB scanners and threw out the cable bundle and the driver disc. They read a part on the first beep and a ba..."
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three USB barcode scanners for the South Yard counter"
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "South Yard counter: scanner service installed, 12 bad scans replayed on purpose, Wes's bay test"

### Fri, Aug 27, 2027

- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Motor Pool is live and four weeks clean; South Yard starts Monday" [S1:4]

### Mon, Aug 30, 2027

- 8:15 AM Marisol Quintero: `GET /me`
- 8:28 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "Back, and tired. I read Abel's card and the incident notes from August. He did three things I would have done and one I would not, which is hold the schedule..."
- 4:35 PM Pradeep Tathineni: `GET /me`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`

### Tue, Aug 31, 2027

- 1:20 PM Gwen Pruitt: The basement server room shuts at five with FleetTrack's old server carried out last; Halvorsen's read-only copy answers in the tenancy and Ridgeway's extension came signed on the 26th. [S1:3]

### Wed, Sep 1, 2027

- 8:20 AM Abel Tran: `GET /me`
- 8:36 AM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:msouth}/comments` "The counter is ready on my side. Scanners are in, shelf labels checked against the new location list, and the old pad of paper is going into the drawer inste..."

### Thu, Sep 2, 2027

- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "South Yard: eleven mechanics and the counter in three groups, Thursday and Friday before the Monday cutover"

### Tue, Sep 7, 2027

- 8:50 AM Fiona Lindgren: `GET /me`
- 11:40 AM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:msouth}/comments` "I ran the ten tasks at the Ordway counter. Nine pass. The counter's parts return flow does not say which line is being returned when the reader moves, and th..."
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:msouth}/comments` "Return flow now announces the part and its row, and moves focus to the line just returned. It is on the test copy, Fiona, and I would like your ear on it bef..."

### Wed, Sep 8, 2027

- 9:45 AM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:msouth}/comments` "Checked. The return flow reads the right line and the focus goes where it should. Task ten is still the tablet-view exception from June and I would rather it..."
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "South Yard goes live September 13 only with Renee's signature"

### Fri, Sep 10, 2027

- 8:40 AM Renee Castellano: `GET /me`
- 8:52 AM Renee Castellano: `PATCH /t/{org}/projects/{project:main}/items/{item:sgsouth}`

### Mon, Sep 13, 2027

- 7:20 AM Abel Tran: `GET /me`
- 9:10 AM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:msouth}/comments` "First morning. The scanners worked and the close button is a hit with Wes. The hydraulic hose crimp ticket did not print, though, and Wes was standing at the..." [S1:6]
- 10:05 AM Marisol Quintero: `GET /me`
- 10:18 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:msouth}/comments` "That ticket is one of the VB6 reports. It prints the hose spec, the crimp diameter and a bar code that the supplier's machine reads. I never listed it as a r..."
- 12:30 PM Pradeep Tathineni: `GET /me`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The hydraulic hose crimp ticket was a FleetTrack report nobody had listed, and South Yard could not print it"
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc6}/comments` "This one is my miss, not the county's. I read the procedures and the screens and I never opened the report folder. No charge for the ticket or for reading th..."

### Tue, Sep 14, 2027

- 9:25 AM Wes Hadley: `GET /me`
- 11:12 AM Wes Hadley: `POST /t/{org}/projects/{project:main}/items/{item:msouth}/comments` "The new crimp ticket printed at 9:40 and the supplier's machine read it first time. I used to hate this system and I still do a little, but I am telling you ..." [S1:6]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Crimp ticket rebuilt, the other 13 VB6 reports read and two more found that feed the state inspection"

### Thu, Sep 16, 2027

- 3:05 PM Marisol Quintero: `GET /me`
- 3:18 PM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:msouth}/comments` "Week one at South Yard is 2.3 percent off FleetTrack on parts cost, over the bar, and I think I know why. Returns to the shelf are counted as a credit here a..."
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "South Yard parts cost within one percent of FleetTrack for four weeks, returns counted the same way on both sides"

### Tue, Sep 21, 2027

- 9:15 AM Dwayne Okafor: `GET /me`
- 9:24 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:mnorth}/comments` "I ran last winter's 40 plow work orders through the new clock rule at my kitchen table with Pradeep on the phone. It matches 39. The odd one is Hector's grad..."
- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eight rugged tablets and two vehicle-bay mounts for the North Yard plow cage"

### Thu, Sep 23, 2027

- 10:30 AM Tomás Varga: `GET /me`
- 10:44 AM Tomás Varga: `PATCH /t/{org}/projects/{project:main}/items/{item:pnorth}`

### Tue, Sep 28, 2027

- 1:40 PM Gwen Pruitt: At the Tuesday sync the identity workstream announces that the county's shop logins will be retired on October 19 instead of November 8, a date nobody told the fleet project about. [S1:7]
- 2:15 PM Gwen Pruitt: `GET /me`
- 2:26 PM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:mnorth}/comments` "I should have caught this earlier. The identity change retires the shared shop logins on October 19, six days before North Yard's go-live, and Dwayne's cage ..." [S1:7]
- 4:55 PM Pradeep Tathineni: `GET /me`
- 5:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The identity workstream retires North Yard's shared shop logins on October 19, before the cage tablets are in daily use" [S1:7]
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` [S1:7]

### Thu, Sep 30, 2027

- 9:05 AM Gwen Pruitt: `GET /me` [S1:7]
- 9:18 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ridn}/comments` "The identity team agreed to hold the North Yard group until November 8 and my office will create the eleven accounts by October 15. It cost me a favor and a ..." [S1:7]
- 4:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ridn}`

### Mon, Oct 4, 2027

- 8:35 AM Dwayne Okafor: `GET /me`
- 8:41 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:pnorth}/comments` "Tablets are in the cage, eight in a box and two mounts that do not match the holes. Hector is going to drill them himself unless somebody stops him, so someb..."
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pnorth}`

### Fri, Oct 8, 2027

- 2:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cksouth}` "Counted every Monday since September 13 with returns netted the same way on both sides: 2.3 (recorded and not excused), 0.9, 0.6 and 0.4 percent. The last th..." [S1:8]
- 2:30 PM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:cksouth}/comments` "I am turning off entry in FleetTrack at the counter today, as agreed. I kept the pad in the drawer another week, but nobody has asked me for it since the fir..."

### Mon, Oct 11, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/issue`

### Tue, Oct 12, 2027

- 11:45 AM Dwayne Okafor: A storm no forecast had put on the calendar closes Larkin Falls under fourteen inches of wet snow on October 12, and every North Yard plow goes out for two days. `GET /me`
- 11:50 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:mnorth}/comments` "Seven of eleven bays are out on routes and the other four are fixing hydraulic hoses. Nobody here is learning a tablet this week, and if you try I will send ..."
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Wed, Oct 13, 2027

- 3:20 PM Renee Castellano: `GET /me` [S1:7]
- 3:34 PM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:mnorth}/comments` "Do not train them this week. Move North Yard to October 25 and keep the training for the 19th and 20th, and if the second week goes the same way, we stop and..."
- 4:50 PM Pradeep Tathineni: `GET /me`
- 5:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mnorth}` "North Yard go-live, Monday October 25"
- 5:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:csnow}` "Plow season. If any garage is not on the new system by October 29 it waits until April 2028 and keeps running FleetTrack beside it. October 12's storm took a..."

### Fri, Oct 15, 2027

- 2:15 PM Gwen Pruitt: `GET /me` [S1:7]
- 2:28 PM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ridn}/comments` "The eleven mechanic accounts exist. Nine are created with the right group and two have a badge number that does not match, which Records will correct Monday...."

### Mon, Oct 18, 2027

- 8:10 AM Dwayne Okafor: `GET /me`
- 8:28 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ridn}/comments` "Every one of my eleven signed in on the tablets this morning except Hector and Renaldo. Their badge numbers are swapped in the county list, so each of them o..."
- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ridn}/comments` "Thank you, Dwayne. Hector's and Renaldo's accounts are blocked from the work order screens until Records fixes the swap. I put a line in the rule list that t..."

### Tue, Oct 19, 2027

- 7:05 AM Wes Hadley: `GET /me`
- 7:30 AM Wes Hadley: `POST /t/{org}/projects/{project:main}/items/{item:mnorth}/comments` "Drove up to sit with the North Yard crew for the training morning, because Dwayne said he would not take a clerk's word about gloves. Told them the close but..." [S1:6]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "North Yard: four mechanics at a time in the cage, Tuesday and Wednesday, with Wes beside them"

### Wed, Oct 20, 2027

- 12:30 PM Fiona Lindgren: `GET /me`
- 2:05 PM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:mnorth}/comments` "All ten tasks pass at the North Yard cage, including task ten on the tablet view that was my exception since June. Pradeep fixed the column header last week ..." [S1:8]

### Thu, Oct 21, 2027

- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Renee's signature before the plow cage moves to the new system on October 25"

### Fri, Oct 22, 2027

- 7:25 AM Renee Castellano: `GET /me`
- 7:38 AM Renee Castellano: `PATCH /t/{org}/projects/{project:main}/items/{item:sgnorth}`
- 7:45 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/items/{item:sgnorth}/comments` "Go, on the understanding that if the weather turns I will say stop and nobody will argue. Dwayne, you have the last word on the plow bays, not me and not Pra..."

### Mon, Oct 25, 2027

- 6:55 AM Dwayne Okafor: `GET /me`
- 8:05 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:mnorth}/comments` "Monday was fine. Twenty-six work orders by lunch, the plow clock matched my sheet on all six plows that came in, and the tablet at bay nine went blank twice...." [S1:6]
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bay nine and bay ten tablets lose their connection twice an hour from the cage's far wall"

### Tue, Oct 26, 2027

- 9:10 AM Gwen Pruitt: `GET /me`
- 9:24 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:inc7}/comments` "My network team can add an access point inside the bay but the cable run needs the facilities crew, who are plowing. Best date they gave me is Thursday, and ..." [S1:7]

### Wed, Oct 27, 2027

- 7:45 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:inc7}/comments` "The hotspot at bay nine is working but the cable crew was called to a rollover on Route 9, so Thursday may not happen. We are fine. Hector says the banner is..." [S1:6]

### Fri, Oct 29, 2027

- 9:20 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:inc7}/comments` "The access point in bay nine is in and tested by my team with Dwayne's tablet at the far wall. Zero drops in two hours. The hotspot goes back to IT on Monday." [S1:7]
- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc7}`
- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "North Yard is live four days inside the snow line and all three garages are on the new system"

### Wed, Nov 3, 2027

- 9:15 AM Dwayne Okafor: `GET /me`
- 9:24 AM Dwayne Okafor: `POST /t/{org}/projects/{project:main}/items/{item:mnorth}/comments` "Week two. Two plows came in with 400 hours on the dash and the system flagged both against the 250-hour service, which is exactly what the old sheet never di..."

### Mon, Nov 8, 2027

- 9:35 AM Gwen Pruitt: The shop logins retire county-wide on the morning of November 8, and the North Yard cage tablets keep working because they already sign in with each mechanic's own account. `GET /me`
- 9:44 AM Gwen Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ridn}/comments` "The identity cutover for the shops went through this morning with 41 failed sign-ins county-wide and none from the North Yard. I am marking the risk closed o..." [S1:7]
- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ridn}`
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "North Yard parts cost within one percent of FleetTrack for the three Mondays since October 25" [S1:8]

### Wed, Nov 10, 2027

- 9:50 AM Fiona Lindgren: `GET /me`
- 10:12 AM Fiona Lindgren: `POST /t/{org}/docs` "accessibility-test-record-three-garages-2027-11-10.pdf" [S1:8]
- 10:13 AM Fiona Lindgren: `POST /t/{org}/docs/{doc:a11y}/done?p={project:main}`
- 10:28 AM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:d508}/comments` "The record is filed: ten tasks at each of the three garages, the 17 findings from February to October and how each was fixed, and no open exceptions. I will ..."

### Fri, Nov 12, 2027

- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cknorth}` "Counted every Monday since October 25: 0.8, 0.5, 0.7 and 0.4 percent. North Yard has been under the bar for all four weeks and FleetTrack entry stops today a..." [S1:8]
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:52 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive. [S1:8]
- 3:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mhrs}` [S1:8]
- 4:06 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 4:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mpm}`
- 4:20 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive. [S1:8]
- 4:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:msites}`
- 4:34 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive. [S1:8]
- 4:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdays}` [S1:8]
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p4}/issue`

### Mon, Nov 15, 2027

- 8:30 AM Marisol Quintero: `GET /me`
- 8:48 AM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:msites}/comments` "FleetTrack is read-only as of this morning and I have stopped the nightly jobs that fed it. Everything it used to know is now in one place, and I only have t..." [S1:8]
- 3:50 PM Pradeep Tathineni: `GET /me`
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The nightly files, the morning list and the rule book: what Marisol and Abel do and who to call"
- 4:15 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 4:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 4:28 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 4:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 4:41 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 4:47 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`

### Tue, Nov 16, 2027

- 8:20 AM Abel Tran: `GET /me`
- 8:34 AM Abel Tran: `POST /t/{org}/projects/{project:main}/items/{item:rb}/comments` "I walked the runbook this morning with the card I wrote in August beside it. Step 2 says call Priti's desk, but her desk number on the page is the old one fr..."
- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb}` "1. Each morning open the rejected-lines list: fuel, telematics, ledger and scanner each have their own tab, with the reason beside every line. 2. If Tidewate..."
- 3:40 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 3:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 3:53 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 3:59 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 4:06 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 4:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Wed, Nov 17, 2027

- 10:10 AM Tomás Varga: `GET /me`
- 10:24 AM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:cknorth}/comments` "This is a paper hold, not a quarrel with the work. Purchasing will not release a deliverable payment until the accessibility record is in the contract file, ..."
- 11:12 AM Renee Castellano: `GET /me`
- 11:25 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p4}/dispute`

### Thu, Nov 18, 2027

- 8:30 AM Fiona Lindgren: `GET /me`
- 8:41 AM Fiona Lindgren: `POST /t/{org}/projects/{project:main}/items/{item:d508}/comments` "Printed on county paper, signed, and walked to the contract clerk's desk myself with contract 21-0467 on the first page. She stamped it and said it was the f..."
- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p4}/dispute/resolve`

### Fri, Nov 19, 2027

- 8:25 AM Renee Castellano: `GET /me`
- 8:50 AM Renee Castellano: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:8]

### Mon, Nov 22, 2027

- 1:15 PM Pradeep Tathineni: `GET /me`
- 1:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 1:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 1:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Free fixes through December 17, then $105 an hour or four hours a month if you want it"

### Tue, Nov 23, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/payments`

### Tue, Nov 30, 2027

- 11:05 AM Gwen Pruitt: Halvorsen's change order ends today: the read-only FleetTrack server copy is set to be deleted at noon, after Marisol confirms the archive export, and Ridgeway's support ends at midnight. [S1:3]
- 2:20 PM Marisol Quintero: `GET /me`
- 2:33 PM Marisol Quintero: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The archive of FleetTrack's data is on the county drive with a read-only copy for Records. I opened the 2009 work order for the grader that nearly cost us a ..."

### Thu, Dec 2, 2027

- 9:10 AM Tomás Varga: `GET /me`
- 9:24 AM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "November's posting is off by three cents on 41 labor lines. The new file rounds each line half up and my ledger rounds the whole work order, so the monthly t..."

### Fri, Dec 3, 2027

- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Mine again. The posting now rounds once per work order the way Tomás's ledger does, and I re-ran November, which now ties to the cent. Added to the rule book..."
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ledger posting rounds once per work order, November re-run and tied to the cent"

### Tue, Dec 7, 2027

- 8:40 AM Tasha Boyd: `GET /me`
- 8:52 AM Tasha Boyd: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The captain asked me about the take-home log again and I told him it was a care item for next year. Could Pradeep send the price again in writing so I have s..."
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Same as August: 22 hours at $105, $2,310, plus the records officer's review which is on the county's side. It would be a separate piece of work after Decembe..."

### Tue, Dec 14, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p4}/payments`

### Thu, Dec 16, 2027

- 12:05 PM Tomás Varga: `GET /me`
- 12:12 PM Tomás Varga: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The final $6,000 is in the year-end batch so the PO closes in this fiscal year. Pradeep, please do not send anything else with the 21-0467 number on it, the ..."
- 3:40 PM Pradeep Tathineni: `GET /me`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Fri, Dec 17, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
