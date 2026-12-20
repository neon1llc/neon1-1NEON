# CSW-E01: One searchable register replaces two spreadsheets and a drawer of job folders

Tannery Row Paper Conservation (9 staff, 1 lab), custom software, simple, core workflow, 2027-01-11 to 2027-03-09.

A nonprofit paper-conservation lab in Troy, New York tracks its objects in a registrar's intake sheet, a bench schedule and blue job folders that disagree. Pradeep builds a fixed-price searchable register with a custody log. The import finds 41 conflicting records, the bench asks for photos on every move, and the treasurer's check comes in short. The lab's two point people take it over.

Replay: 181 events, 177 calls; 167 native, 1 workaround, 9 gap, 4 outside 1NEON; 4 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Marguerite Oyelaran, Executive Director | admin | sponsor, decision_maker | Phone-first. Mornings in the lab, afternoons with funders. At a conservation conference February 4 and 5. |
| Hollis Brandt, Lab Operations Manager | editor | tech_contact, process_owner | At the bench from 7:15 to 4:00. Reads messages at lunch and before he leaves. Short answers. |
| Nadia Szymanski, Registrar | editor | tech_contact, process_owner | Part-time, Monday to Thursday, 8:30 to 1:30. Writes long, careful comments. |
| Teodor Vance, Senior paper conservator | viewer | stakeholder | Uses an iPad at the bench. Types little, between treatments. |
| Walter Achterberg, Board treasurer (volunteer) | viewer | stakeholder | Retired accountant. Reads in the evening. Cuts checks the first Thursday of the month. |
| Dale Pruitt, Support rep, the old job-costing vendor | outside 1NEON | vendor | Answers by email within two business days. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [XRAY, case study](https://www.xray.tech/case-study/ccaha) (small)
  1. "Departments using separate, unlinked project tracking spreadsheets, leading to inconsistencies in key project information."
  2. "A non-user-friendly interface that was difficult to search and had little workflow visualization capability."
  3. "a centralized, searchable database that replaces separate departmental spreadsheets and duplicate entry in physical project folders"
  4. "Digital logging of object movement increases staff accountability and makes location history more transparent."
  5. "A mix of analog and digital processes, increasing user error and workflow bottlenecks."
  6. "designate a point person (or multiple people) to actively participate in the system’s development and make timely decisions throughout the process"
  7. "Through XRAY’s mentorship and hands-on training, they have gained the confidence and expertise needed to manage and adapt the system effectively."
  8. "Trying to use a project management system as an asset tracking tool led to compromises that created inefficiencies for both core functions."

## Log

### Mon, Jan 11, 2027

- 10:08 AM Marguerite Oyelaran: Marguerite phones Pradeep after a client's framed map showed in the vault on one sheet and on bench 3 on the other. Hollis lost most of Friday looking for it. [S1:1]
- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:26 AM Pradeep Tathineni: `POST /orgs` "Tannery Row Paper Conservation"
- 11:33 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:47 AM Pradeep Tathineni: `POST /t/{org}/projects` "Object register"
- 12:50 PM Marguerite Oyelaran: Marguerite opens the invite on her phone in the parking lot after a funder lunch. `GET /me`
- 12:53 PM Marguerite Oyelaran: `GET /t/{org}/projects/{project:reg}`
- 1:09 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/items` "One list that says where every object is" [S1:1]
- 2:02 PM Pradeep Tathineni: `GET /me`
- 2:04 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.viewed.
- 2:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:ask}/triage`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:ask}/comments` "Thanks, Marguerite. Before I talk to Hollis and Nadia tomorrow, could each of them upload the sheet they keep, exactly as it is today? I'll work from copies ..."
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Both spreadsheets, exactly as they are today"
- 3:42 PM Hollis Brandt: Hollis reads the invite at the bench computer just before he leaves, with the afternoon wash still in the sink. `GET /me`
- 3:44 PM Hollis Brandt: `GET /t/{org}/projects/{project:reg}`
- 3:55 PM Hollis Brandt: `POST /t/{org}/projects/{project:reg}/items/{item:d1}/comments` "Friday I had the bench sheet, the intake sheet and four blue folders open for that map. Folder said vault, bench sheet said bench 3, and it was in the framin..." [S1:1]

### Tue, Jan 12, 2027

- 8:52 AM Nadia Szymanski: Nadia was off Monday. She opens the invite first thing Tuesday, before her coffee is done. `GET /me`
- 8:54 AM Nadia Szymanski: `GET /t/{org}/projects/{project:reg}`
- 9:12 AM Nadia Szymanski: `POST /t/{org}/docs` "intake-log-2026.xlsx"
- 9:14 AM Nadia Szymanski: `POST /t/{org}/docs/{doc:intake}/done?p={project:reg}`
- 9:21 AM Nadia Szymanski: `POST /t/{org}/projects/{project:reg}/items/{item:sheets}/comments` "That is my intake log as of last night, 412 rows. The owner columns have names, phone numbers and home addresses, so please keep it inside this project. Ever..." [S1:5]
- 12:12 PM Hollis Brandt: Hollis grabs the first bench file he finds on the shared drive, at lunch, with a sandwich in the other hand. `POST /t/{org}/docs` "bench-schedule-2025-archive.xlsx"
- 12:13 PM Hollis Brandt: `POST /t/{org}/docs/{doc:benchold}/done?p={project:reg}`
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:38 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:benchold}/download?p={project:reg}`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:sheets}/comments` "Hollis, the bench file has 140 rows and every date is from 2025. Is there a current one on the bench computer? No hurry, tomorrow is fine."

### Wed, Jan 13, 2027

- 12:05 PM Hollis Brandt: `GET /me`
- 12:08 PM Hollis Brandt: Hollis reads Pradeep's note, opens the file he sent, and sees the 2025 dates for himself. `DELETE /t/{org}/docs/{doc:benchold}?p={project:reg}`
- 12:11 PM Hollis Brandt: `POST /t/{org}/docs` "bench-schedule-current.xlsx" (workaround) A wrong upload can only be deleted and sent again as a new file. Nothing links the replacement to the file it replaced.. [S1:5]
- 12:12 PM Hollis Brandt: `POST /t/{org}/docs/{doc:bench}/done?p={project:reg}`
- 12:15 PM Hollis Brandt: `POST /t/{org}/projects/{project:reg}/items/{item:sheets}/comments` "Sorry, I grabbed last year's archive. This one is off the bench computer, 377 rows, it's what I look at all day."
- 3:41 PM Pradeep Tathineni: `GET /me`
- 4:05 PM Pradeep Tathineni: Pradeep lines the two sheets up by ID in a scratch workbook: 412 on the intake log, 377 on the bench schedule, 349 in both, and 41 of those disagree on location or due date. [S1:1]
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Where do the two sheets disagree?" [S1:1]
- 4:30 PM Pradeep Tathineni: Pradeep sees owner names, phone numbers and home addresses in the intake log and marks the project as holding personal data. `PATCH /t/{org}/projects/{project:reg}`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:disc}/comments` "Nadia, Hollis: the project is now marked as holding personal data, which means owner details stay in the files here and on the register's own database. Nothi..."
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Registrar intake log (Nadia)" [S1:1]

### Thu, Jan 14, 2027

- 8:40 AM Nadia Szymanski: `GET /me`
- 8:58 AM Nadia Szymanski: `POST /t/{org}/projects/{project:reg}/items/{item:disc}/comments` "IDs are year, a dash, then a running number: 2019-044. I started writing 2019-44 around 2020 and Hollis has always put a letter on sets, like 2022-117B. I th..." [S1:5]
- 9:09 AM Nadia Szymanski: `POST /t/{org}/projects/{project:reg}/items/{item:d2}/comments` "I do intake, about eight new objects a week, Monday to Thursday mornings. Hollis and Teo carry things between the vault, the benches and the framing room, th..." [S1:4]
- 1:15 PM Teodor Vance: Teo opens the invite on his iPad at the bench, gloves off, while a leaf caster dries. `GET /me`
- 1:24 PM Teodor Vance: `POST /t/{org}/projects/{project:reg}/items` "A waiting-on-owner status for objects"
- 1:31 PM Teodor Vance: `POST /t/{org}/projects/{project:reg}/items` "A date for each treatment step on each object"
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:wait}/triage`
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:steps}/triage`
- 3:50 PM Hollis Brandt: `POST /t/{org}/projects/{project:reg}/items/{item:disc}/comments` "I timed myself Wednesday on three objects picked at random: 9, 14 and 10 minutes. Two of them were on a different shelf than either sheet said."
- 4:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:metric}` "Minutes to find where one object is" [S1:2]
- 5:40 PM Teodor Vance: `POST /t/{org}/projects/{project:reg}/items/{item:steps}/comments` "Fine. Then when I move something I'd like to write what I did in the note, in my own words, and have it stay with the object. Can the note be as long as I need?"

### Fri, Jan 15, 2027

- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Tidy and lock one shared spreadsheet" [S1:3]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "A small web register with a log of every move" [S1:4]
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Buy a hosted collections database" [S1:8]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/proposals`
- 11:41 AM 1NEON: The hourly decision pass runs once after the proposal goes out and finds nothing to send yet. `JOB reminders`

### Tue, Jan 19, 2027

- 12:20 PM Marguerite Oyelaran: Marguerite, back from Monday's holiday and a Tuesday morning in the lab, reads the proposal on her phone at lunch. `GET /me`
- 12:24 PM Marguerite Oyelaran: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 12:41 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "I like B. But the $41 a month: whose account is it, and who pays? I don't want something that only you can switch off, and I need our treasurer to see all th..."
- 12:52 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/items/{item:d3}/comments` "Three months from now, if a client calls about their map, whoever picks up the phone can say where it is before they hang up. And when a funder asks how we k..."

### Wed, Jan 20, 2027

- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "The account is the lab's, opened by you with the lab's card, and I get access as a guest while I build. When we hand over, my access ends and Hollis and Nadi..." [S1:6]
- 3:10 PM Dale Pruitt: Dale at the old job-costing vendor answers Hollis by email: the system runs through June, and its export has one row per invoice line, never one per object. [S1:2]
- 7:40 PM Walter Achterberg: Walter reads the proposal after supper at his dining table, with the lab's last two years of statements beside him. `GET /me`
- 7:46 PM Walter Achterberg: `GET /t/{org}/projects/{project:reg}/items/{item:optb}/comments`
- 7:58 PM Walter Achterberg: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "I have read all three. What is the three-year cost of B and of C? Who fixes it if you are unavailable, and does B need a maintenance contract? The finance co..." [S1:7]

### Thu, Jan 21, 2027

- 9:12 AM 1NEON: Three business days after the proposal went out with no answer, the decision reminder runs. `JOB reminders`
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "Three years: B is $4,800 plus about $1,476 of hosting, $6,276. C is $1,500 plus $5,400, $6,900, and more if you want notes on each move. B has no contract. T..." [S1:7]

### Tue, Jan 26, 2027

- 9:05 AM Marguerite Oyelaran: Marguerite sits down at the front-office laptop before the lab opens, with the printed proposal beside her. `GET /me`
- 9:11 AM Marguerite Oyelaran: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:24 AM Marguerite Oyelaran: `POST /t/{org}/agreement/sign`
- 9:32 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/approve` **(gap)** no email to op.
- 9:40 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "Signed. Walter says the finance committee is comfortable as long as the account stays ours and the guide is part of the handover. Hollis and Nadia are your t..."

### Wed, Jan 27, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:33 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`
- 9:46 AM Pradeep Tathineni: Thirty percent of the $4,800 is $1,440. The draft 1NEON made on approval already says so. `POST /t/{org}/projects/{project:reg}/invoices/{invoice:dep}/issue`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/deliverables` "Register live in the lab's own account"
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/deliverables` "Guide, training and handover" [S1:7]
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/labels` "Needs the lab"
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Open the hosting account in the lab's name"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Agree the record: fields, locations and stages"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Location list: vault shelves, benches 1 to 4, framing room, off-site storage" [S1:4]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Build search, the object page and the move log"
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Import both sheets and settle the conflicts" [S1:1]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/relations`
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Two people know every exception and one works four mornings a week"
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Staging walk-through with Hollis, Nadia and Teo"

### Thu, Jan 28, 2027

- 4:38 PM Marguerite Oyelaran: Marguerite is back from a funder's site visit and sets up the hosting account on the front-office laptop before she leaves. `GET /me`
- 4:40 PM Marguerite Oyelaran: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 4:58 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/items/{item:t1}/comments` "Account is made, on my own Gmail because the code for office@ never arrived. The card is the lab's. I'll move it to office@ as soon as Hollis sorts out that ..." [S1:6]

### Fri, Jan 29, 2027

- 11:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t1}/comments` "Thanks. Until the root email is the lab's, anything the board approved says the account belongs to you personally, and it leaves when you do. Please switch i..."

### Mon, Feb 1, 2027

- 12:20 PM Marguerite Oyelaran: Monday's mailbox is real. Marguerite changes the account's root email at her desk at lunch. `GET /me`
- 12:34 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/items/{item:t1}/comments` "Done. The root email is office@ now, Hollis is the second admin, and the sign-in codes go to both our phones. Pradeep, you're in as a guest."
- 2:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t1}`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Hosting set up, database and object record, first search page"
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Status, February 1"

### Tue, Feb 2, 2027

- 10:10 AM Pradeep Tathineni: A storm closes the lab and the county roads. Hollis emails that nobody will be in, so Pradeep moves the walk-through to Thursday. `PATCH /t/{org}/projects/{project:reg}/items/{item:ms}`
- 4:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t4}`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/docs` "import-review-2027-02-03.xlsx"
- 5:11 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rev}/done?p={project:reg}`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t4}/comments` "Dry run of the import is in the file above. With the ID spellings fixed, 371 objects match across both sheets, 41 are only on the intake log and 6 are only o..." [S1:1]

### Wed, Feb 3, 2027

- 8:50 AM Nadia Szymanski: `GET /me`
- 9:20 AM Nadia Szymanski: `POST /t/{org}/projects/{project:reg}/items/{item:t4}/comments` "The 41 are objects that went home. Hollis only lists what is on the bench, so I'd import them as returned. The 6 worry me: anything in this building should h..." [S1:5]
- 10:02 AM 1NEON: The deposit invoice has been due on receipt since January 27. The overdue pass runs on Wednesday morning. `JOB overdue`

### Thu, Feb 4, 2027

- 11:00 AM Pradeep Tathineni: At eleven Pradeep shares his screen on the conference room TV. Hollis, Nadia and Teo each register a pretend object and move it to the framing room. [S1:4]
- 12:02 PM Hollis Brandt: `GET /me`
- 12:03 PM Hollis Brandt: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 12:09 PM Hollis Brandt: `POST /t/{org}/projects/{project:reg}/items/{item:ms}/comments` "Walkthrough done. Search is fast and the move note is the best part, Teo typed three lines with gloves in his other hand. The bench tag prints too small to r..."
- 12:20 PM Hollis Brandt: `POST /t/{org}/projects/{project:reg}/items` "A condition photo on every move out of the lab" [S1:4]
- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:photo}/triage`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "A condition photo on every move out of the lab"
- 3:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:ms}`

### Mon, Feb 8, 2027

- 10:10 AM Marguerite Oyelaran: Marguerite is back from the conference and reads the change on her phone before the staff meeting. `GET /me`
- 10:22 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/items/{item:chg}/comments` "I was away when this came in. $600 and another week: does Hollis need the photos before we go live, or can they wait? Walter will ask me that on Thursday."
- 11:40 AM Hollis Brandt: `GET /me`
- 11:48 AM Hollis Brandt: `POST /t/{org}/projects/{project:reg}/items/{item:chg}/comments` "Before. We lend framed pieces three or four times a year and every loan comes back with an argument about a scratch. Last year it cost us $1,100 in reframing..." [S1:4]
- 12:15 PM Pradeep Tathineni: Walter dated the deposit check Thursday and mailed it straight to Pradeep's post box. It arrives Monday. `POST /t/{org}/projects/{project:reg}/invoices/{invoice:dep}/payments`

### Tue, Feb 9, 2027

- 9:12 AM Marguerite Oyelaran: `GET /me`
- 9:20 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/items/{item:chg}/approve-change`
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t3}`
- 9:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/deliverables/{deliverable:pack}`
- 10:01 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}`
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}`
- 10:13 AM Pradeep Tathineni: Pradeep sees March on the board, a month past the week the change adds, and corrects it. `PATCH /t/{org}/projects/{project:reg}`

### Wed, Feb 10, 2027

- 8:48 AM Nadia Szymanski: `GET /me`
- 8:49 AM Nadia Szymanski: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 1:00 PM Nadia Szymanski: Nadia works through the review file at her desk all morning and uploads it on her way out at one. `POST /t/{org}/docs` "import-review-nadia.xlsx"
- 1:01 PM Nadia Szymanski: `POST /t/{org}/docs/{doc:nrev}/done?p={project:reg}`
- 1:10 PM Nadia Szymanski: `POST /t/{org}/projects/{project:reg}/items/{item:t4}/comments` "I settled 38 of the 50. Column H says which sheet I believed and why. Twelve are about where an object physically is and I can't tell from paper, so Hollis n..." [S1:1]
- 3:31 PM Hollis Brandt: `GET /me`
- 3:44 PM Hollis Brandt: `POST /t/{org}/projects/{project:reg}/items/{item:t4}/comments` "Walked the vault, the benches and the framing room with Nadia's list. Nine were where the bench sheet said, two were under dust sheets in framing. 2021-077, ..." [S1:1]

### Thu, Feb 11, 2027

- 8:40 AM Nadia Szymanski: `GET /me`
- 9:18 AM Nadia Szymanski: `POST /t/{org}/projects/{project:reg}/items/{item:t4}/comments` "2021-077 is out at Whitcomb Framing on Lark Street, receipt 3318, so please import it as out with a vendor. Also I had the shelf wrong for 2020-031 in my fil..."
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t4}/comments` "Added a location called 'Out with a vendor', with fields for the vendor and the receipt number. 2021-077 is the first object to use it, so the register knows..." [S1:4]

### Fri, Feb 12, 2027

- 10:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t4}`
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:disc}`
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t2}`
- 10:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t2a}`

### Tue, Feb 16, 2027

- 11:05 AM Hollis Brandt: Presidents' Day was Monday and the lab was closed. Hollis starts Tuesday testing on the staging copy with a list of real objects. `GET /me`
- 11:06 AM Hollis Brandt: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 11:40 AM Hollis Brandt: `POST /t/{org}/projects/{project:reg}/items/{item:chk}/comments` "Registered 14 real objects and moved six. Finding a specific one took 1, 2 and 1.5 minutes on three I picked cold. Two problems: the log shows every move fiv..." [S1:4]
- 12:21 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}`
- 12:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:metric}`
- 12:32 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:chk}`

### Fri, Feb 19, 2027

- 7:40 PM Pradeep Tathineni: Hollis freezes both spreadsheets at four o'clock. That evening Pradeep loads the final import into the lab's live copy and checks the 418 against the review file. `PATCH /t/{org}/projects/{project:reg}/items/{item:t3}`
- 7:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Status, February 19"

### Thu, Feb 25, 2027

- 1:30 PM Nadia Szymanski: Tuesday and Thursday sessions at the lab, ninety minutes each. Nadia corrects a wrong 2019 ID herself in the second one. `GET /me` [S1:7]
- 1:42 PM Nadia Szymanski: `POST /t/{org}/projects/{project:reg}/items/{item:chk}/comments` "I fixed one of the old 2019-04 IDs myself in the session and the log kept my name and the time. That is the part I could never do on paper. I'll try the owne..."

### Fri, Feb 26, 2027

- 10:07 AM Pradeep Tathineni: `GET /me`
- 10:09 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/docs` "register-admin-guide.pdf" [S1:7]
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:guide}/done?p={project:reg}`
- 10:34 AM Pradeep Tathineni: Marguerite and Hollis both show as owners in the lab's hosting console. Pradeep's own access is a guest login that can read and deploy, nothing else. `PATCH /t/{org}/projects/{project:reg}/items/{item:h1}`
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h2}`
- 10:39 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h3}`
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h4}`
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h5}`
- 10:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h6}`
- 10:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:risk1}`
- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:ask}`
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:photo}`
- 10:54 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:chg}`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`
- 11:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices`
- 11:11 AM Pradeep Tathineni: The draft only carries the balance of the $4,800. The agreed $600 photo change isn't on it, so Pradeep adds that line himself. `PATCH /t/{org}/projects/{project:reg}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/handover`
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:fin}/issue`
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Fixes and questions through March 28"

### Mon, Mar 1, 2027

- 9:50 AM Marguerite Oyelaran: On Monday morning Marguerite goes through the guide at her desk with the register open beside it, then signs. `GET /me`
- 10:14 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:reg}/handover/accept` [S1:7]

### Tue, Mar 2, 2027

- 11:12 AM Hollis Brandt: `GET /me`
- 11:24 AM Hollis Brandt: `POST /t/{org}/projects/{project:reg}/items/{item:care}/comments` "Teo's note on 2021-077 stops in the middle of a sentence. He typed four lines when it went to the framer and the log only kept the first part." [S1:4]
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Move notes were cut at 255 characters: limit removed, Teo's note on 2021-077 restored from the form"
- 2:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:care}/comments` "My mistake, I left a limit from the staging copy in place. It's gone, and I put Teo's four lines back from the form he filled in. No charge for this one."

### Mon, Mar 8, 2027

- 11:30 AM Pradeep Tathineni: Walter's check for the balance arrives at Pradeep's post box on Monday. `GET /me`
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:fin}/payments`
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{invoice:fin}/comments` "Walter, the check is for $3,690 and the invoice is $3,960. I've recorded what arrived, so $270 is still open. Could you send the difference?"
- 7:55 PM Walter Achterberg: Walter reads Pradeep's note after supper with the check register open and finds the two digits he swapped. `GET /me`
- 8:04 PM Walter Achterberg: `POST /t/{org}/projects/{project:reg}/items/{invoice:fin}/comments` "I wrote 3,690 where it should be 3,960. I transposed the digits, I'm sorry. I've sent the $270 by Zelle tonight."

### Tue, Mar 9, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:fin}/payments`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`
