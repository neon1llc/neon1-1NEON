# MOD-E05: Forty-two depots, one Excel master and an Access file: an assessment, a roadmap, then four waves

Kettleman Oil Supply (210 staff, 42 depot warehouses in 11 states, HQ Kansas City), modernization, involved, established workflow, 2027-03-02 to 2027-12-17.

A Kansas City fryer-oil supplier tracks oil on hand at 42 depots in an Excel master and an Access database that one departed analyst built. Pradeep sells a fixed six-week assessment, delivers a signed roadmap, then moves the depots onto a hosted inventory platform in four waves. An analyst resigns mid-build, a hauler-ticket change is added, and the old files are retired.

Replay: 350 events, 334 calls; 314 native, 4 workaround, 17 gap, 15 outside 1NEON; 1 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dolores Marchetti, Chief Operating Officer | admin | sponsor, decision_maker | Visits depots Tuesday to Thursday and reads on her phone, usually before 7 am or after 8 pm; in the Kansas City office Mondays and Fridays |
| Wendell Haas, Director of Supply Chain | admin | sponsor, tech_contact | At his desk 6:30 to 3:30, prefers the phone to writing, at the Lenexa warehouse every Wednesday |
| Priyanka Nair, Controller | editor | stakeholder, approver | Month-end close takes the first week of every month; answers in one batch around lunch |
| Faye Lindqvist, Supply Chain Analyst | editor | tech_contact, user | Started August 2026 and inherited the Access file; at her desk 8 to 5; gives notice in August |
| Luis Ortega, Regional Warehouse Manager, South | editor | user, stakeholder | Runs 18 depots from a truck; phone only, 5 am to 1 pm; writes short lines |
| Gretchen Boone, Regional Warehouse Manager, North | editor | user, stakeholder | Runs 24 depots; laptop in the evenings, on the road in the daytime; out the week of July 12 |
| Hamid Soltani, Temporary Supply Chain Analyst | editor | user | Staffing-agency contractor from August 30; 8 to 4:30 at the Kansas City office; asks before he touches anything |
| Garrett Pomeroy, Former Supply Chain Analyst | outside 1NEON | stakeholder | Built the Access file, left in May 2026 for a restaurant group in Wichita; answers calls on Saturday mornings |
| Naveen Rao, Solution Architect, Stowline Partners | outside 1NEON | vendor | The platform reseller's architect; works Pacific time, answers within two days |
| Ingrid Solheim, Independent Data Modeling Consultant | outside 1NEON | vendor | Hired by neon1 for a formula and report review; invoices Pradeep, not Kettleman |
| Rosalind Greer, Dispatch Supervisor, Greenpath Hauling | outside 1NEON | vendor | Hauls used oil for the North region; sends weigh tickets by email each morning |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Waypost Advisors, case study](https://waypostadvisors.com/case-studies/legacy-system-overhaul-unlocks-operational-efficiency-and-inventory-visibility/) (mid)
  1. "A fast-growing restaurant oil management company was running its supply chain on Excel and Access"
  2. "Inventory across 42 warehouse locations was manual, inconsistent and slow"
  3. "Staff turnover and undocumented processes made changing anything risky."
  4. "Waypost led a six-week discovery with on-site interviews and process mapping"
  5. "Full supply chain assessment with prioritized roadmap"
  6. "A strategic software partner then audited the legacy systems’ technical structure"
  7. "a data modeling expert examined formulas, report logic and integrations"
  8. "The modernized infrastructure is scalable and has greatly reduced daily manual work."

## Log

### Tue, Mar 2, 2027

- 2:10 PM Wendell Haas: Wendell emails neon1 after a third late month-end: the oil on hand at every depot lives in an Excel master and an Access file, and nobody in finance trusts the total. [S1:1]
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:22 PM Pradeep Tathineni: Pradeep calls Wendell for twenty minutes, then sets up the organization before the day is out. `POST /orgs` "Kettleman Oil Supply"
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 3:51 PM Pradeep Tathineni: `POST /t/{org}/projects` "Oil on hand at 42 depots: assessment, roadmap, and the move off Excel and Access"

### Wed, Mar 3, 2027

- 7:04 AM Wendell Haas: Wendell opens the invitation at his desk before the 7 o'clock truck-dispatch call. `GET /me`
- 7:09 AM Wendell Haas: `GET /t/{org}/projects/{project:main}`
- 7:33 AM Wendell Haas: `POST /t/{org}/projects/{project:main}/items` "Oil on hand at our 42 depots is counted by hand and nobody can say what is in the tanks" [S1:2]
- 7:52 AM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I am not asking for new software today. I want someone outside to tell me what the old files really do, because the person who built half of it is gone and t..." [S1:1]
- 11:47 AM Priyanka Nair: `GET /me`
- 12:06 PM Priyanka Nair: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "My side of it: I rebuild oil on hand from 42 tabs every month and book an adjusting entry for the difference. February was $38,400 and I could not tell the a..."
- 2:21 PM Faye Lindqvist: `GET /me`
- 2:39 PM Faye Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I can run the Access macros and I can not tell you what four of them do. Garrett built it and left in May without writing anything down, so I am careful not ..." [S1:3]
- 5:35 PM Pradeep Tathineni: `GET /me`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thanks all. Wendell, I want the master workbook and the Access file exactly as they are today, nobody tidying first. Faye, a copy made while nobody has Acces..."
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Excel master and the Access file, exactly as they are today"

### Thu, Mar 4, 2027

- 8:40 PM Dolores Marchetti: Dee opens the invitation from a hotel in Oklahoma City after a day at the Tulsa and Norman depots. `GET /me`
- 8:52 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "There is no approved budget for a new system this year and I will not sign for one on a hunch. I will sign for a price to find out what we have, if it comes ..."

### Fri, Mar 5, 2027

- 7:30 AM Wendell Haas: `GET /me`
- 7:41 AM Wendell Haas: `POST /t/{org}/docs` "Oil-Master-v31-2027-03-04.xlsx"
- 7:42 AM Wendell Haas: `POST /t/{org}/docs/{doc:master}/done?p={project:main}`
- 9:10 AM Faye Lindqvist: `GET /me`
- 9:14 AM Faye Lindqvist: `POST /t/{org}/docs` "inventory-main-2027-03-05.accdb"
- 9:15 AM Faye Lindqvist: `POST /t/{org}/docs/{doc:access}/done?p={project:main}`
- 9:31 AM Faye Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Both are there. I copied the Access file at seven this morning before anyone logged in, because it locks up when two people have it open and the last time th..." [S1:1]

### Mon, Mar 8, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:14 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How does a count get from a depot floor into the master workbook?"
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "At each of the 42 depots, who counts and in what unit?" [S1:2]
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What do the Access macros and the hidden sheets in the master actually do?"
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Oil-Master workbook, version 31" [S1:1]
- 5:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access database inventory-main" [S1:1]
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every depot's oil on hand is known by 9 a.m. the next business day"

### Tue, Mar 9, 2027

- 6:10 AM Luis Ortega: Luis opens the invitation on his phone in the truck between the Beaumont and Port Arthur depots. `GET /me`
- 6:24 AM Luis Ortega: `POST /t/{org}/projects/{project:main}/items/{item:dcount}/comments` "South is 18 depots and they count Fridays. Houston and Beaumont do gallons off the tank gauge, the rest do cases. The lead takes a photo of the sheet and tex..." [S1:2]
- 7:20 PM Gretchen Boone: `GET /me`
- 7:44 PM Gretchen Boone: `POST /t/{org}/projects/{project:main}/items/{item:dcount}/comments` "North is 24 depots, counted Mondays. The Tulsa lead quit two weeks ago and a driver has been doing the sheet since, so I would not trust Tulsa at all right n..." [S1:2]

### Wed, Mar 10, 2027

- 6:40 AM Wendell Haas: `GET /me`
- 6:52 AM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:dflow}/comments` "Monday and Friday sheets reach Faye by text or email, she keys them in Tuesday and Saturday, and I get a total Wednesday if nothing looks wrong. If something..." [S1:2]
- 7:05 AM Wendell Haas: Wendell tells Pradeep by phone that Dee signs for the company, and names the people on the project himself. `PATCH /t/{org}/projects/{project:main}`

### Thu, Mar 11, 2027

- 4:50 PM Pradeep Tathineni: `GET /me`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dmacro}/comments` "First read of both files. The master has a hidden sheet called Adj with 212 hand-typed adjustments, three links to a path on C:\Users\gpomeroy that no longer..." [S1:7]
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Opened both files, listed every tab, macro, link and hidden sheet"
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rules that live only in the Access queries and one hidden sheet get lost in a move" [S1:3]

### Mon, Mar 15, 2027

- 9:25 AM Faye Lindqvist: `GET /me`
- 9:41 AM Faye Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:dmacro}/comments` "Garrett is at a restaurant group in Wichita now and has not answered two of my texts. I did find out the 7.6 is pounds per gallon, because the weigh tickets ..." [S1:3]

### Tue, Mar 16, 2027

- 8:10 AM Wendell Haas: `GET /me`
- 8:18 AM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:dmacro}/comments` "Garrett will talk to Pradeep this Saturday at nine. I told him it is a conversation and he will not be on the hook for anything. He was not thrilled."

### Sat, Mar 20, 2027

- 10:20 AM Garrett Pomeroy: Pradeep and Garrett talk fifty minutes on Saturday: a 2.2 percent shrink on used oil, 7.6 pounds per gallon, and why the macro zeroes negatives after a depot once showed minus 400 gallons. [S1:7]

### Mon, Mar 22, 2027

- 4:20 PM Pradeep Tathineni: `GET /me`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dmacro}/comments` "Garrett's list, written down. Used oil gets 2.2 percent off for water and solids before it is counted. Negative on-hand is zeroed because a missed receipt on..." [S1:3]
- 4:47 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dmacro}`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nightly backup, a password on Access, one page per formula"
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A six-week assessment of all 42 depots, ending in a roadmap you can sign" [S1:5]
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stowline's reseller loads the depots from the master as it stands"

### Tue, Mar 23, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "The proposal is up with three options. B is the one I recommend: six weeks, seven depots visited, a roadmap at the end. No rush on Dee's side before the 26th..."
- 9:41 AM 1NEON: The hourly decision pass runs once after the proposal goes out and starts its clock; nothing is due yet. `JOB reminders`
- 5:30 PM Wendell Haas: `GET /me`
- 5:41 PM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Does the seven include Tulsa? Whoever is in that depot this month has no idea what they are doing, and I would rather you see it as it is than after we fix it."

### Wed, Mar 24, 2027

- 12:05 PM Priyanka Nair: `GET /me`
- 12:18 PM Priyanka Nair: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Accounts payable pays nothing without a purchase order on the invoice. When Dee signs, tell me the same day and I will cut the PO that afternoon so the depos..."
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Wendell, Tulsa is one of the seven. Priyanka, understood, I will message you the moment it is signed and put your PO number on the deposit invoice before it ..."

### Fri, Mar 26, 2027

- 9:02 AM 1NEON: Three business days after the proposal went out, the decision reminder pass runs and Dee, named the decision maker, is still unanswered. `JOB reminders`
- 9:10 AM Dolores Marchetti: `GET /me`
- 9:22 AM Dolores Marchetti: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:51 AM Dolores Marchetti: `POST /t/{org}/agreement/sign`
- 10:03 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 10:12 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed. I want the depots seen in the order of how much oil moves through them, not in the order that is easiest for you to drive."
- 1:30 PM Pradeep Tathineni: `GET /me`
- 1:34 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.

### Mon, Mar 29, 2027

- 12:10 PM Priyanka Nair: Priyanka comes back to the portal on Monday after a weekend of quarter-end accruals. `GET /me`
- 12:19 PM Priyanka Nair: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The PO is 41-2208 and it covers the full $13,300 so you will not need another one for this piece. Quarter close ends Thursday, so please do not expect me to ..."
- 1:20 PM Pradeep Tathineni: `GET /me`
- 1:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 1:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 1:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Assessment and roadmap" [S1:4]
- 1:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Written assessment of both files, with every rule listed"
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Prioritized roadmap with a price per wave" [S1:5]
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Depot visit"
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Needs Faye"
- 2:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "On-site interviews and process mapping at seven depots" [S1:4]
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lenexa depot, with Wendell"
- 2:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tulsa depot, where a driver is filling in as lead"
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Houston depot, tank gauges and drum scale"
- 2:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Beaumont depot, with Luis"
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Line-by-line audit of both files: formulas, macros, queries, hidden sheets" [S1:7]
- 3:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Unit and cutoff survey of all 42 depots"
- 3:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Platform options: fit and price, with the reseller's own look at the old structure" [S1:6]
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Assessment and roadmap, written up"
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 3:22 PM Pradeep Tathineni: Pradeep sees June on the board where the roadmap is due in May, and fixes the date he typed wrong. `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:road}`

### Tue, Mar 30, 2027

- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One row per depot: unit counted, count day, who counts, who keys it"

### Wed, Mar 31, 2027

- 8:30 AM Pradeep Tathineni: Pradeep spends Wednesday at the Lenexa depot with Wendell and follows one Monday count sheet from the carbon copy at the dock to the cell in the master workbook. [S1:4]
- 5:45 PM Pradeep Tathineni: `GET /me`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vlenexa}/comments` "A Lenexa count passes through five hands: the dock lead writes the carbon sheet, a driver photographs it, Wendell's assistant texts it on, Faye keys it, and ..."
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lenexa depot walk with Wendell, one count traced from the dock to the master"
- 6:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vlenexa}`

### Tue, Apr 6, 2027

- 11:30 AM Pradeep Tathineni: At Tulsa, Darnell Webb, the driver filling in as lead, counts totes beside Pradeep for two hours: the sheet says 61, the floor has 47. [S1:2]
- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vtulsa}/comments` "Tulsa's sheet said 61 totes and the floor has 47. Darnell is doing his best with a sheet nobody trained him on, and the Adj tab already carries four correcti..." [S1:2]
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tulsa depot: floor count against the sheet, interview with the driver who has been counting"
- 5:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vtulsa}`

### Wed, Apr 7, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aaccess}/comments` "I opened the Drivers table. It holds 212 rows with licence numbers and home addresses, and the file is on Faye's laptop and on my encrypted drive. Nothing in..."
- 9:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Drivers' licence numbers and home addresses sit in the Access file and every copy of it"
- 1:10 PM Wendell Haas: `GET /me`
- 1:16 PM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:rdrv}/comments` "I called HR. The licence numbers went in for the insurer's driver check in 2022 and nobody took them out. They want their own export first, then it comes out..."

### Thu, Apr 8, 2027

- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tvisits}/comments` "Omaha counts correctly and still disagrees with the master: the lead counts cases, the master wants gallons, and the conversion lives in a cell nobody at the..."

### Fri, Apr 9, 2027

- 7:20 AM Luis Ortega: `GET /me`
- 7:31 AM Luis Ortega: `POST /t/{org}/docs` "south-depots-units-and-count-days.xlsx"
- 7:32 AM Luis Ortega: `POST /t/{org}/docs/{doc:south}/done?p={project:main}`
- 10:01 AM Faye Lindqvist: `GET /me`
- 10:05 AM Faye Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:rdrv}/comments` "Done this morning with Wendell next to me. HR has their export, the Drivers table is dropped from the live file, and I compacted the database so the old rows..."
- 10:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rdrv}`
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 9"

### Mon, Apr 12, 2027

- 11:10 AM Ingrid Solheim: Pradeep emails Ingrid Solheim the formula and macro export with every row of driver data stripped; she starts on the report logic that Monday and quotes twelve hours. [S1:7]

### Tue, Apr 13, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tvisits}/comments` "Des Moines is the model depot: a tablet at the scale, a lead who rechecks every sheet, and a count that matches the books except for the cases-to-gallons con..."
- 8:35 PM Gretchen Boone: `GET /me`
- 8:48 PM Gretchen Boone: `POST /t/{org}/docs` "north-depots-units-and-count-days.xlsx"
- 8:49 PM Gretchen Boone: `POST /t/{org}/docs/{doc:north}/done?p={project:main}`
- 8:58 PM Gretchen Boone: `POST /t/{org}/projects/{project:main}/items/{item:fr2}/comments` "North is in. Eleven of my 24 write gallons, nine do cases and four do pounds off the hauler's slip. I filled in the count day too and it is Monday everywhere..."

### Wed, Apr 14, 2027

- 4:40 PM Luis Ortega: `POST /t/{org}/projects/{project:main}/items/{item:vhou}/comments` "Houston is closed tomorrow. Brays Bayou came over the lot this morning and there is two feet in the tote room. Come when I tell you the drums are dry, not be..."
- 4:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vhou}`

### Thu, Apr 15, 2027

- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Fri, Apr 16, 2027

- 10:30 AM Pradeep Tathineni: Pradeep rides the Beaumont route with Luis from five that morning and watches him read a tank gauge, write the gallons on his hand and text a photo of the gauge to Faye.
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vbmt}/comments` "Beaumont's tank gauge is accurate and the count is wrong anyway, because the gauge reads in inches and the master converts with a table last updated in 2023,..." [S1:4]
- 5:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vbmt}`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Beaumont route with Luis, tank gauge tables compared to the master's conversion sheet"

### Mon, Apr 19, 2027

- 9:30 AM Ingrid Solheim: Ingrid Solheim sends her review by email: the Omaha, Memphis and Tulsa summary ranges stop at row 400, and used oil through the Lenexa cross-dock has the 2.2 percent shrink taken twice. [S1:7]
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/docs` "formula-and-report-review-solheim.pdf"
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:ingrid}/done?p={project:main}`
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:taudit}/comments` "Ingrid found three things that explain part of February. Summary ranges on three tabs stop at row 400 and Omaha has 412 rows, the shrink is taken twice for o..." [S1:7]

### Tue, Apr 20, 2027

- 10:00 AM Pradeep Tathineni: Houston's drums are dry and Luis texts Pradeep at six that morning; Pradeep drives down and spends the day at the depot with the tank gauge and the floor scale.
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vhou}/comments` "Houston is the only depot that weighs used oil on its own scale, and the scale prints a ticket that nobody enters anywhere. The weights come into the master ..." [S1:4]
- 5:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vhou}`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Houston depot: drum scale, tank gauge tables and the flood-damaged count room"

### Wed, Apr 21, 2027

- 8:15 AM Gretchen Boone: `GET /me`
- 8:24 AM Gretchen Boone: `POST /t/{org}/projects/{project:main}/items/{item:dcount}/comments` "Greenpath's weigh tickets for used oil never match what my depots log, by three or four percent either way. Before you size anything, could you put the ticke..."
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Compare Greenpath weigh tickets with depot logs for the first quarter"
- 8:30 PM Dolores Marchetti: `GET /me`
- 8:41 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 8:49 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Approved from the hotel in Little Rock. If Greenpath is off by that much we are either losing oil or paying for oil we do not have, and I want to know which."

### Thu, Apr 22, 2027

- 5:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tvisits}`
- 5:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Memphis depot visit and the write-up of all seven depots' count paths"

### Thu, Apr 29, 2027

- 10:00 AM Naveen Rao: Nine days after he promised it, Naveen sends Stowline's technical audit of the Access structure: the customer table has about 1,300 duplicate restaurants and no item master at all. [S1:6]
- 3:35 PM Pradeep Tathineni: `GET /me`
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/docs` "stowline-technical-audit-of-the-access-structure.pdf"
- 3:43 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:stowline}/done?p={project:main}`
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tplat}/comments` "Stowline's audit arrived nine days late. It confirms there is no item master, about 1,900 oil and packaging names for what is probably 640 real items, and ab..." [S1:6]
- 4:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:assess}`
- 4:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:road}`
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 29"

### Mon, May 3, 2027

- 4:30 PM Pradeep Tathineni: `GET /me`

### Tue, May 4, 2027

- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "The tickets are right and our logs are wrong. Depots under-report used oil by 3.8 percent on average because the shrink is applied once by the hauler and onc..."
- 4:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`

### Tue, May 11, 2027

- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:28 PM Pradeep Tathineni: `POST /t/{org}/docs` "kettleman-assessment-2027-05-11.pdf" [S1:5]
- 3:28 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:assessment}/done?p={project:main}`
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/docs` "kettleman-roadmap-2027-05-11.pdf" [S1:5]
- 3:37 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:roadmap}/done?p={project:main}`
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:troad}/comments` "Both documents are up. The assessment lists 27 rules the old files apply without anyone typing them, and the roadmap puts the depots in four waves: six aroun..." [S1:5]

### Wed, May 12, 2027

- 7:15 AM Wendell Haas: `GET /me`
- 7:41 AM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:troad}/comments` "I read all 27. Number 19, zeroing negatives, is going to upset Priyanka because it has been hiding missed receipts for four years. I would sooner she hear it..."
- 7:55 AM Luis Ortega: `POST /t/{org}/projects/{project:main}/items/{item:troad}/comments` "Southern depots can not take new tablets before June 15, hurricane prep eats the floor staff until then. And August is the worst month for my route drivers, ..."
- 12:20 PM Priyanka Nair: `GET /me`
- 12:33 PM Priyanka Nair: `POST /t/{org}/projects/{project:main}/items/{item:troad}/comments` "Rule 19 explains a lot, and I would rather hear it now. The 3.8 percent used-oil gap is roughly $19,000 a quarter at our credit rate, so wave one has to prod..."
- 7:50 PM Dolores Marchetti: `GET /me`
- 8:02 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:troad}/comments` "I read it on the plane. I like that it stops after each wave, but I can not take four open-ended pieces to the board. Give me one price for the whole thing a..."
- 8:40 PM Gretchen Boone: `POST /t/{org}/projects/{project:main}/items/{item:troad}/comments` "I am out the week of July 12 for my sister's wedding and I will not be reachable. Nothing can start in the north that week, and I want Tulsa to have a real l..."

### Thu, May 13, 2027

- 3:45 PM Pradeep Tathineni: Pradeep and Wendell go through the 27 rules on a call; Wendell agrees to sign that the list is complete once Faye has checked the three Excel tabs she keys herself. [S1:5]
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wendell's written yes that the list of 27 rules in the assessment is complete"

### Fri, May 14, 2027

- 9:05 AM Faye Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:sgrules}/comments` "Checked my three tabs against the list. Rule 12, the Friday cutoff for Sioux Falls, was missing and Pradeep has added it, so I think it is complete now."
- 1:30 PM Wendell Haas: `PATCH /t/{org}/projects/{project:main}/items/{item:sgrules}` (workaround) A written sign-off is only a work item the assignee marks done; there is no signature, date, or locked record of who agreed to what list..
- 2:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:taudit}`
- 2:07 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:troad}`
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Review calls with Wendell, Priyanka, Luis and Gretchen, and the last rewrite of the roadmap"
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 2:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`

### Mon, May 17, 2027

- 12:10 PM Priyanka Nair: `GET /me`
- 12:16 PM Priyanka Nair: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "The change needs its own PO and the original one only covers $13,300. I cut 41-2208-A for $1,520 this morning, so put both numbers on the final invoice and i..."
- 1:25 PM Pradeep Tathineni: `GET /me`
- 1:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin1}` **(gap)** not recorded: invoice.updated.
- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin1}/issue`
- 1:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` (workaround) A project that has finished one agreed piece of work and starts a second goes back through Propose and Decide by moving a stage backwards; there is no second phase..
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fix the three formula errors and stop there"
- 2:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Platform and the six Kansas City depots only"
- 2:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "All 42 depots in four waves, with a check between each" [S1:5]

### Tue, May 18, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:5]
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "The roadmap is now a proposal with three options. The one I recommend is all 42 depots for $62,000, wave by wave, with a stop after any wave. Dee is in Kansa..."

### Wed, May 19, 2027

- 7:25 AM Luis Ortega: `POST /t/{org}/projects/{project:main}/items/{item:optf}/comments` "Tablets for 18 depots are a lot of money for places that count on a Friday and drive away. Will they work in the tote room where there is no signal and a flo..."
- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optf}/comments` "Luis, offline counting is a requirement for wave 1, not an extra: the tablet stores the count and sends it when it finds a signal, and Houston's scale ticket..."
- 8:20 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:optf}/comments` "If we stop after wave 1 I owe $26,000 in all, and the deposit counts toward it? Then yes, I can take that to the board, but the stop rule between waves goes ..."

### Fri, May 21, 2027

- 9:15 AM Dolores Marchetti: `GET /me`
- 9:40 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:optf}/approve` (workaround) Approving the build after the assessment replaces the assessment's decision and asks the signer why they are changing it, though nothing was reversed..
- 9:48 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:optf}/comments` "Signed. The board meets June 10 and I want the used-oil correction entry in Priyanka's hands before then."

### Mon, May 24, 2027

- 12:12 PM Priyanka Nair: `GET /me`
- 12:20 PM Priyanka Nair: `POST /t/{org}/projects/{project:main}/items/{item:optf}/comments` "PO 41-2377 for the $62,000. The deposit invoice can use it and so can every progress invoice after it, as long as each one names the wave it is for."
- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:09 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 1:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep2}` **(gap)** not recorded: invoice.updated.
- 1:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep2}/issue`
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 1:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Platform and the Kansas City depots"
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 2: twelve northern depots"
- 1:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Waves 3 and 4, then retire the old files"
- 1:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Platform live, item list cleaned, six Kansas City depots counting on tablets" [S1:8]
- 1:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Twelve northern depots live"
- 1:54 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Twelve southern depots live"
- 1:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "All 42 depots live, Excel and Access read-only"
- 2:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stowline tenant: depots, roles, units of measure and the 27 rules"
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reduce about 1,900 item names to about 640 real items"
- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Book the used-oil correcting entry from the weigh-ticket comparison"
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kansas City opening count, Saturday June 5"
- 2:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kansas City depots within 2 percent of the books for four weeks in a row"

### Tue, Jun 1, 2027

- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six rugged tablets for the Kansas City depots"
- 8:30 PM Gretchen Boone: `POST /t/{org}/events` "Gretchen away: sister's wedding, not reachable"

### Wed, Jun 2, 2027

- 8:10 AM Wendell Haas: `GET /me`
- 8:18 AM Wendell Haas: `PATCH /t/{org}/projects/{project:main}/items/{item:ptab}`
- 8:25 AM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:ptab}/comments` "Ordered six at $403 each with the cases. The vendor says they ship in a week, but their site said that two weeks ago about a different model."

### Mon, Jun 7, 2027

- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin1}/payments`

### Tue, Jun 8, 2027

- 3:50 PM Pradeep Tathineni: `GET /me`
- 4:00 PM Pradeep Tathineni: `POST /t/{org}/docs` "used-oil-correction-workpaper-q1.xlsx"
- 4:00 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:work}/done?p={project:main}`

### Wed, Jun 9, 2027

- 11:40 AM Priyanka Nair: `POST /t/{org}/projects/{project:main}/items/{item:tcorr}/comments` "Booked: $19,380 against the used-oil credit, effective March 31, with your workpaper behind it. The auditors will want to know why a depot count was wrong fo..."
- 11:44 AM Priyanka Nair: `PATCH /t/{org}/projects/{project:main}/items/{item:tcorr}`

### Mon, Jun 14, 2027

- 9:12 AM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:ptab}/comments` "The tablets did not ship. The vendor says the rugged cases are backordered and the new date is June 17, which means no opening count on the 5th and none this..."
- 3:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcount}` "Kansas City opening count, Saturday June 19"

### Thu, Jun 17, 2027

- 8:55 AM Priyanka Nair: Priyanka sends the $18,600 deposit by ACH from the bank portal and tells Wendell, but the portal has no way for her to say so. **(gap)** Priyanka pays by ACH and tells neon1 in a comment, but only neon1 can record a payment against an invoice, so the portal cannot show the client that it was received until neon1 does it by hand..
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep2}/payments`
- 1:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ptab}`

### Sat, Jun 19, 2027

- 10:30 AM Wendell Haas: Wendell, Faye and the six depot leads do the Kansas City opening count on Saturday with tablets for the first time; Pradeep is on the phone with Naveen for the sync problem at Lenexa's cold room.

### Mon, Jun 21, 2027

- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Opening count day: tablet sync at Lenexa's cold room, six depots loaded and checked against Friday's master"

### Mon, Jun 28, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, June 28: week two of the Kansas City parallel run"

### Tue, Jun 29, 2027

- 8:15 AM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:cpilot}/comments` "Lenexa's dock lead says the cross-dock double count is my team's fault: we scan the pallet in on one tablet and out on another. We will change who scans what..."

### Wed, Jul 7, 2027

- 8:40 AM Pradeep Tathineni: `GET /me`
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read Greenpath's daily weigh-ticket file into the platform automatically"

### Thu, Jul 8, 2027

- 7:50 AM Dolores Marchetti: `GET /me`
- 8:02 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 8:10 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Yes. Typing weights from a file into a screen is exactly what this project is supposed to end, and I will not pay a person to do it."

### Thu, Jul 15, 2027

- 5:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cpilot}`
- 5:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dee's written go for wave 2: the Kansas City depots held within 2 percent for four weeks"

### Fri, Jul 16, 2027

- 8:30 AM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:sgw2}` (workaround) The gate Dee agreed to is a work item she marks done; the platform records no signature and cannot stop wave 2 starting without it..
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Mon, Jul 19, 2027

- 8:10 AM Pradeep Tathineni: `GET /me`
- 8:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Twelve rugged tablets for the northern depots"
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read Greenpath's daily weigh-ticket file into the platform"

### Mon, Jul 26, 2027

- 10:00 AM Gretchen Boone: Brianna Cho starts as the permanent Tulsa depot lead and spends her first morning with Darnell and a tablet, learning why 47 totes became 61 on a sheet.

### Tue, Jul 27, 2027

- 8:40 PM Gretchen Boone: `POST /t/{org}/projects/{project:main}/items/{item:ptab2}/comments` "Tablets for my twelve depots arrive Friday and I have asked each lead to practice on three test counts before we use them for real. Tulsa will have Brianna's..."

### Fri, Jul 30, 2027

- 11:10 AM Wendell Haas: `PATCH /t/{org}/projects/{project:main}/items/{item:ptab2}`

### Tue, Aug 3, 2027

- 3:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Greenpath file reader built and tested on 40 days of real tickets, unmatched tickets listed"

### Fri, Aug 6, 2027

- 9:30 AM Faye Lindqvist: Faye tells Wendell in his office that she is leaving for a planning job at a grocery distributor; her last day will be August 27, and she has not told the depots yet.
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Faye leaves August 27 and the only person who knows the 27 rules goes with her" [S1:3]

### Mon, Aug 9, 2027

- 7:50 AM Wendell Haas: `GET /me`
- 8:02 AM Wendell Haas: `POST /t/{org}/projects/{project:main}/items/{item:rfaye}/comments` "The agency has two people who can start Monday the 30th. I will take the one who has used a warehouse system before, even if his Excel is worse than hers. Pl..."

### Tue, Aug 10, 2027

- 8:05 AM Gretchen Boone: `GET /me`
- 8:12 AM Gretchen Boone: `POST /t/{org}/projects/{project:main}/items/{item:tgp}/comments` "Monday's go-live went fine, but this morning the Greenpath file did not load at all and eleven of my depots showed as 100 percent off. Nobody counted wrong; ..."
- 12:30 PM Rosalind Greer: Rosalind Greer tells Pradeep by phone that Greenpath changed the CSV on Monday to add a tare-weight column and moved the depot code from column B to column D; nobody there thought to warn customers.
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tgp}/comments` "Fixed. Greenpath moved the depot code and added a tare column without telling anyone, and my reader trusted column positions. It now finds columns by their h..."
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Greenpath reader reads columns by header name, August 10 tickets reloaded and eleven depots rechecked"

### Thu, Aug 12, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`

### Tue, Aug 24, 2027

- 9:05 AM Faye Lindqvist: `GET /me`
- 9:18 AM Faye Lindqvist: `POST /t/{org}/docs` "what-faye-knows-about-the-depots.pdf"
- 9:18 AM Faye Lindqvist: `POST /t/{org}/docs/{doc:faye}/done?p={project:main}`
- 9:30 AM Faye Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:rfaye}/comments` "Thirty-one pages of everything I do on a Monday, which depot leads call late and who to ask when the tablet will not sync. I wrote down Sioux Falls' Tuesday ..." [S1:3]

### Fri, Aug 27, 2027

- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`

### Mon, Aug 30, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 1:05 PM Wendell Haas: `PATCH /t/{org}/members/{member:faye}`

### Tue, Aug 31, 2027

- 8:10 AM Hamid Soltani: Hamid's second day at the Kansas City office; he opens the invitation on a borrowed monitor while IT sets up his badge. `GET /me`
- 8:26 AM Hamid Soltani: `POST /t/{org}/projects/{project:main}/items/{item:rfaye}/comments` "I have read Faye's thirty-one pages twice. I understand the Monday routine and the Tulsa and Sioux Falls exceptions, but I do not yet know why the platform s..." [S1:3]

### Wed, Sep 1, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Train the temporary analyst, rewrite the rules page for a cold start"
- 8:15 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/approve-change`
- 8:21 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "Approved. I should have seen that coming when Wendell said she was leaving. Next time a key person gives notice, tell me the same day."

### Tue, Sep 7, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dee's written go for wave 3: the northern depots held within 2 percent for four weeks"
- 10:45 AM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:sgw3}`

### Thu, Sep 9, 2027

- 6:40 AM Luis Ortega: `POST /t/{org}/projects/{project:main}/items/{item:tgp}/comments` "Do the southern depots get the Greenpath file too? Houston and Beaumont use a different hauler, and I would rather learn that now than the day the used-oil w..."

### Tue, Sep 21, 2027

- 6:20 AM Luis Ortega: A tropical storm comes ashore near Port Arthur on Tuesday; Beaumont, Port Arthur and two other Gulf depots close for the week and Luis moves the route drivers inland.

### Wed, Sep 22, 2027

- 7:25 AM Luis Ortega: `POST /t/{org}/projects/{project:main}/items/{item:sgw3}/comments` "Four depots are shut and power is out at two. I am not putting tablets in a tote room with water in it. Give me until the Monday after they reopen and I will..."
- 2:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:w3}`
- 2:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p4}`

### Tue, Oct 5, 2027

- 9:05 AM 1NEON: A week after its due date, the overdue pass finds Progress 2 still unpaid and reminds the person it was addressed to. `JOB overdue`

### Fri, Oct 8, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Fri, Oct 15, 2027

- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`

### Mon, Oct 18, 2027

- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/issue`

### Wed, Oct 20, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Fri, Oct 22, 2027

- 11:00 AM Hamid Soltani: `GET /me`
- 11:12 AM Hamid Soltani: `POST /t/{org}/projects/{project:main}/items/{item:rrules}/comments` "The last twelve depots counted on tablets Monday and eleven are inside 2 percent already. Fort Smith is off because its scale was calibrated in pounds and th..."

### Fri, Oct 29, 2027

- 3:45 PM Pradeep Tathineni: `GET /me`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/docs` "excel-and-access-archive-manifest.pdf"
- 3:59 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:manifest}/done?p={project:main}`

### Fri, Nov 5, 2027

- 3:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/payments`
- 3:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:aaccess}`
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fort Smith scale units fixed, the two old files made read-only and copied to the archive with a restore test"

### Mon, Nov 8, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:44 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive. [S1:8]
- 9:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mhrs}` [S1:8]
- 9:56 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:01 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdep}`
- 10:08 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdays}`
- 10:19 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mvar}`

### Tue, Nov 9, 2027

- 11:35 AM Priyanka Nair: `GET /me`
- 11:48 AM Priyanka Nair: `POST /t/{org}/projects/{project:main}/items/{item:mdays}/comments` "October closed on the first business day and oil on hand matched the books. It is the first month in four years I did not book an adjusting entry for oil, an..." [S1:8]

### Fri, Nov 12, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monday tie-out: how to read an amber depot, load a Greenpath file, and add a depot"
- 10:25 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 10:38 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 10:52 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 11:06 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 11:20 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`

### Mon, Nov 15, 2027

- 9:50 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:57 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Fri, Nov 19, 2027

- 9:20 AM Dolores Marchetti: `GET /me`
- 9:41 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:8]

### Mon, Nov 22, 2027

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin2}/issue`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Free fixes through December 17, then hourly if you want me"

### Wed, Dec 1, 2027

- 9:30 AM Hamid Soltani: `GET /me`
- 9:41 AM Hamid Soltani: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Weekly report rounds a partly full tote up to a whole one, so Lenexa shows three totes more than the floor. The tablet count is right and only the Monday pag..."

### Thu, Dec 2, 2027

- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "My rounding. The page rounded a count of 11.5 totes up instead of showing it, and it is corrected and checked against Lenexa's floor count. No other depot wa..."
- 8:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monday page shows half totes instead of rounding up, all 42 depots rechecked"

### Fri, Dec 10, 2027

- 9:15 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin2}/payments`

### Fri, Dec 17, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
