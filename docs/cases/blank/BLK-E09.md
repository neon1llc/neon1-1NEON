# BLK-E09: A volunteer arts society runs a year of gathering work on a free account and its own lanes

Juniper Flats Arts Society (about 25 volunteer leads, roughly 300 shift volunteers, no paid staff), blank, very involved, custom workflow, 2026-11-11 to 2027-07-30.

A volunteer-run regional arts gathering ends its year with 20 of 25 leads staying and five jobs empty. The president signs up for a free account and builds the whole next year there: three projects, a lane set Pradeep saves for them, and three seats that keep changing hands as leads quit. A storage theft, a medical contract, fire restrictions, the 50-item cap, and a 10-file ceiling push the work into chat and workarounds. After the gathering, the leads write down what only they knew.

Replay: 507 events, 465 calls. 452 native, 8 workaround, 8 gap, 39 outside 1NEON. 0 access events missing.

Access records: 18. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Wren Calloway, President and event director | admin | sponsor, decision_maker | Paralegal in Denver. Works the society from her lunch break and after 7 pm. Writes numbered, careful sentences. Offline on the land May 28 to Jun 14 except two evenings in town (May 29 and Jun 6). Away Dec 24 to Jan 2. |
| Corinne Abara, Treasurer | editor | stakeholder | CPA in Colorado Springs. Evenings after 8 pm. Buried in client returns Feb to Apr 15. Gives amounts to the cent and distrusts round numbers. |
| Beckett Ruiz, DPW lead (Department of Public Works) | editor | tech_contact | Industrial electrician in Pueblo. Phone only, on job sites, short lowercase lines. Steps down Mar 8 when the baby comes. |
| Priya Nair, DPW lead from March | editor | tech_contact | Mechanical engineer at a utility in Boulder. Reads at lunch, asks a question before she changes anything. Hands the seat on May 20. |
| Salome Whitehorse, Volunteer coordinator | editor | stakeholder | School secretary in Walsenburg. Reads after 4 pm and on weekends. Warm, short, one exclamation point a message at most. |
| Pradeep Tathineni | super | lead_engineer | Answers a free account's chat on weekday evenings Eastern and on weekends. Says plainly what a limit is. |
| Calvin Moltke, Landowner, Moltke Ranch | outside 1NEON | records | Rancher. Calls back after dark, never answers email. |
| Hank Obregon, Fire chief, Aguilar volunteer fire district | outside 1NEON | records | Answers the phone on weekday mornings. Decides fire restrictions. |
| Tessa Linde, Owner, Summit Rescue Medical | outside 1NEON | records | Sends contracts as PDFs on Sundays. Changes her rate once a year. |
| Rafael Quintana, Owner, Quintana Portable Services | outside 1NEON | records | Quotes by text. Needs the count two weeks out. |
| Noor Haddad, Account manager, Gatehouse Tickets | outside 1NEON | records | Replies within a business day. Bills per ticket after the fact. |
| Jules Pemberton, Chair, art grants committee | outside 1NEON | records | Runs the grant rounds from a laptop in Fort Collins. Emails the president after 9 pm. |
| Lorna Fitch, Insurance broker, Fitch Special Events | outside 1NEON | records | Weekdays 9 to 4. Binds coverage only against a signed application. |

## Sources

- **S1** [Apogaea Inc. (volunteer board), 2019 Afterburn Report, volunteer nonprofit afterburn report](https://apogaea.com/wp-content/uploads/2022/03/2019-apogaea-afterburn-report.pdf) (small)
  1. "Of the 25 individual leads who submitted Ember reports in 2019, 20 indicated a willingness to continue in their leadership position next year"
  2. "An important focus in 2019 was to document key processes and nurture a healthy hand-off and transition process and culture."
  3. "Apogaea had a contractual and permitted population limit of 2,000 and budgeted 1,400 tickets."
  4. "Actual ticket sales were 1,402 (up from 1,295 in 2018)."
  5. "The departments that reported fewer volunteers than needed included DPW, BAMF, and Rangers"
  6. "Availability of volunteers, especially those who support work weekend and must make the round trip 2 times or more, has remained a challenge."
  7. "lost approximately $11,665 in equipment due to a break-in theft from our storage a few months before the event"
  8. "The budget for the 2019 event was based on 2018 revenue $175,966.94 and our total expenses were just under this at $174,135.46."
  9. "Placement found homes for 44 registered theme camps."
  10. "we had 314 unique users listed in the volunteer database as of June 4th"

## Log

### Tue, Nov 10, 2026

- 7:41 PM Wren Calloway: After the November board meeting runs long, Wren decides the year's work cannot live in the leads' inboxes again. A regional arts network told her neon1's free account exists. `POST /auth/signup` "Wren Calloway" [S1:2]
- 7:49 PM Wren Calloway: `GET /me`
- 7:58 PM Wren Calloway: `POST /t/{org}/projects` "Juniper Flats Gathering 2027" [S1:3]
- 8:07 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Twenty of twenty-five leads are staying, and five jobs have nobody" [S1:1]
- 8:21 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:afterburn}/comments` "What worries me more than the five empty jobs is that the people leaving took their notes with them, or never wrote any. Last year three leads explained thei..." [S1:2]
- 8:36 PM Wren Calloway: `POST /t/{org}/chat` "Hello, I'm Wren, president of an all-volunteer arts society that runs one four-day gathering a year on leased ranch land. We have 25 leads, no staff, and eve..."

### Wed, Nov 11, 2026

- 4:44 PM Pradeep Tathineni: Pradeep reads the sign-up notice when chat hours open on Wednesday evening. `POST /t/{org}/chat` "Hi Wren, Pradeep at neon1. Your account is free: three people, 50 open items in a project, 10 files, three projects. Lanes are set for the whole account in S..."

### Thu, Nov 12, 2026

- 7:20 PM Wren Calloway: Thursday evening. Wren has the afterburn summary open in another window and works through it with the invitation emails half written. `GET /me`
- 7:22 PM Wren Calloway: `GET /t/{org}/projects/{project:main}`
- 7:31 PM Wren Calloway: `POST /t/{org}/docs` "afterburn-summary-2026.pdf" [S1:1]
- 7:31 PM Wren Calloway: `POST /t/{org}/docs/{doc:afterburn}/done?p={project:main}`
- 7:44 PM Wren Calloway: The society's only two other people who touch money and the generators are Corinne and Beck. They get the two seats a free account allows. `POST /t/{org}/members/invite`
- 7:58 PM Wren Calloway: `POST /t/{org}/projects` "Leads and handoffs" [S1:2]

### Sat, Nov 14, 2026

- 9:12 AM Beckett Ruiz: Saturday morning at a job site in Pueblo. Beck opens the invitation on his phone during the coffee break. `GET /me`
- 9:15 AM Beckett Ruiz: `GET /t/{org}/projects/{project:main}/items/{item:afterburn}/comments`
- 9:21 AM Beckett Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:afterburn}/comments` "dpw was short again. we had 9 people on strike weekend and needed 22. i'll write up who did what and what broke" [S1:5]
- 8:40 PM Corinne Abara: Saturday night, Corinne reads the invitation at her kitchen table after finishing a client's property-tax file. `GET /me`
- 8:44 PM Corinne Abara: `GET /t/{org}/projects/{project:main}`
- 8:58 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items` "Close the 2026 books and post actuals against budget" [S1:8]

### Sun, Nov 15, 2026

- 1:12 PM Wren Calloway: Sunday afternoon. Wren sits down with the board calendar and types the dates the whole year hangs on. `GET /me`
- 1:19 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Ticket sale opens at 7 pm Mountain" [S1:3]
- 1:26 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Work weekend on the land"
- 1:33 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Gathering: gates 9 am Thursday to 6 pm Sunday" [S1:3]
- 1:41 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Land walked and released by Calvin"

### Mon, Nov 16, 2026

- 7:55 PM Wren Calloway: `GET /me`
- 8:02 PM Wren Calloway: Monday night. Wren finally writes the lane list the way the society actually thinks about its year, and sends it to Pradeep. `POST /t/{org}/chat` "Lanes for us, in order: Debrief (afterburn read, every lead confirmed or replaced). Plan and budget (budget passed at a public board meeting). Land, permits,..."

### Tue, Nov 17, 2026

- 4:38 PM Pradeep Tathineni: Pradeep reads the lane list on Tuesday evening and opens the account's settings, which only he can do in a free account. `GET /t/{org}`
- 4:52 PM Pradeep Tathineni: `PUT /t/{org}/workflows` (workaround) A free account's admin can't open lane settings, so Pradeep saves the society's own lanes for her and tells her in chat.. [S1:2]
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/chat` "Done: your nine lanes are saved as 'Gathering year' and both projects now sit in Debrief. You can move a project between lanes yourself, and every move is on..."

### Wed, Nov 18, 2026

- 12:04 PM Wren Calloway: Wednesday lunch hour. She opens the board for the first time with the new lanes on it. `GET /me`
- 12:06 PM Wren Calloway: `GET /t/{org}/projects/{project:main}`
- 12:17 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Gate: wristband stock, radios, counter clickers" [S1:2]
- 12:24 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Rangers: training binder and the shift sheet" [S1:5]
- 12:31 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Medical and fire (BAMF): the contract and the incident plan"
- 12:38 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Placement and sound: the camp map and sound levels" [S1:9]
- 7:47 PM Corinne Abara: Wednesday night, after closing out a client's payroll tax filing. `GET /me`
- 7:52 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:books}/comments` "Of the three open reimbursements, $4,118.72 is DPW's radio rental and $2,300 is the fire standby. Nobody has sent me a receipt for the $1,450 in ice. I will ..." [S1:8]
- 8:09 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items` "Money moves only with two names on it"

### Thu, Nov 19, 2026

- 12:21 PM Wren Calloway: `GET /me`
- 12:28 PM Wren Calloway: `GET /t/{org}/projects/{project:main}/items/{item:books}/comments`
- 12:36 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:books}/comments` "Thank you. I'll ask Beck for the radio receipts and chase the ice vendor myself. If the ice has no receipt by Thanksgiving, we write it off to the 'unreceipt..."

### Fri, Nov 20, 2026

- 9:44 AM Beckett Ruiz: Friday morning. Beck reads between two panel installs and answers the radio question. `GET /me`
- 9:48 AM Beckett Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:books}/comments` "radio receipt is in my truck. 4118.72 is right. i'll photo it sat. the repeater on the hill is still ours, owned not rented"
- 9:55 AM Beckett Ruiz: `POST /t/{org}/projects/{project:main}/items` "DPW again short at strike: 9 people for 22 jobs" [S1:5]

### Sun, Nov 22, 2026

- 12:30 PM Wren Calloway: Sunday afternoon, with the family dinner still two hours off. `GET /me`
- 12:36 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Info Booth: the lost-and-found log and the survival guide"
- 12:43 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Center Camp cafe: urns, tent, ice honor box"
- 12:51 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Art grants: the application form and last year's winners"

### Mon, Nov 23, 2026

- 7:09 PM Corinne Abara: `GET /me`
- 7:15 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:books}/comments` "Ice receipt is still missing. I'm moving the $1,450 to 'unreceipted' as Wren said, and I'll bring the stub photos to the December meeting so the board sees i..."

### Sat, Nov 28, 2026

- 9:14 AM Beckett Ruiz: `GET /me`
- 9:20 AM Beckett Ruiz: Saturday after Thanksgiving. Beck finally has the truck parked and a photo of the receipt. `POST /t/{org}/docs` "radio-rental-receipt-2026.jpg"
- 9:20 AM Beckett Ruiz: `POST /t/{org}/docs/{doc:radios}/done?p={project:main}`

### Sun, Nov 29, 2026

- 8:14 PM Corinne Abara: `GET /me`
- 8:21 PM Corinne Abara: `PATCH /t/{org}/projects/{project:main}/items/{item:books}` [S1:8]

### Wed, Dec 2, 2026

- 12:12 PM Wren Calloway: Wednesday lunch hour with a sandwich at her desk. The five empty jobs are the first thing on her list. `GET /me`
- 12:15 PM Wren Calloway: `GET /t/{org}/projects/{project:main}`
- 12:24 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Find a gate co-lead who can start by the January board meeting" [S1:1]
- 12:31 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Replace the radio pool lead and find the repeater key" [S1:1]
- 12:38 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Ask the Info Booth lead for a successor and the survival guide source file" [S1:2]
- 12:45 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Name a historian and someone for the volunteer thank-yous"
- 12:52 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Rangers: find a trainer and a second lead" [S1:5]

### Thu, Dec 3, 2026

- 8:05 PM Corinne Abara: Thursday night. Corinne has the budget spreadsheet open next to a client's quarterly filing. `GET /me`
- 8:11 PM Corinne Abara: `POST /t/{org}/docs` "budget-2027-v1.xlsx" [S1:8]
- 8:12 PM Corinne Abara: `POST /t/{org}/docs/{doc:budget}/done?p={project:main}`
- 8:19 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items` "Budget 2027, version one, for the December meeting" [S1:8]
- 8:34 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:budget}/comments` "I held every line within $400 of last year except land and medical, which are going up. Total expenses come to $168,940.00, so we are budgeting $560 under re..." [S1:8]

### Fri, Dec 4, 2026

- 8:36 PM Corinne Abara: `GET /me`
- 8:41 PM Corinne Abara: `PATCH /t/{org}/projects/{project:main}/items/{item:books}`

### Sat, Dec 5, 2026

- 8:18 AM Wren Calloway: Saturday morning at the kitchen table with coffee, before the grocery run. `GET /me`
- 8:22 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:budget}/comments` "Two questions before Wednesday. Is the $15,000 for the land still the number, and did you put the generator replacement anywhere? Beck says one transfer swit..."
- 2:24 PM Beckett Ruiz: `GET /me`
- 2:30 PM Beckett Ruiz: Beck writes his strike notes at home after a day off the job site, with the receipts finally sorted. `POST /t/{org}/projects/{project:leads}/items` "DPW 2026: what broke, what held, who was there" [S1:5]
- 8:16 PM Wren Calloway: `GET /me`
- 8:18 PM Wren Calloway: `GET /t/{org}/projects/{project:leads}/items/{item:dpwretro}/comments`
- 8:21 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items/{item:dpwretro}/comments` "Beck, thank you, this is exactly what I could not get from anyone last year. Ask Priya to email me her number and I will bring her to the January meeting. I ..."

### Mon, Dec 7, 2026

- 12:08 PM Wren Calloway: `GET /me`
- 12:14 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "The lease caps the land at 2,000 people on any day" [S1:3]
- 12:23 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Land lease for 2027 signed by Calvin and by two officers"
- 12:31 PM Wren Calloway: Wren puts the monthly public meeting in the shared calendar so the leads stop asking which Wednesday it is. `POST /t/{org}/events` "Public board meeting, December"

### Tue, Dec 8, 2026

- 8:30 PM Calvin Moltke: Calvin calls Wren back from the ranch after dark: $16,500 for 2027, road prep and the water truck as before, and he wants to see the 2,000 number in writing.
- 8:46 PM Wren Calloway: `GET /me`
- 8:52 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:leasesign}/comments` "Calvin called at 8:30 tonight. The land is $16,500, up $1,500, and he will not talk about the hillside road until June. I'll tell Corinne to change her line ..."
- 9:13 PM Corinne Abara: `GET /me`
- 9:16 PM Corinne Abara: `GET /t/{org}/projects/{project:main}/items/{item:budget}/comments`
- 9:20 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:budget}/comments` "Updated: land at $16,500.00, so expenses are $170,440.00 and we are $1,028.60 under revenue. The transfer switch is a $640 repair and sits under DPW. It's no..." [S1:8]

### Wed, Dec 9, 2026

- 8:10 PM Wren Calloway: The December public meeting runs from seven until ten past nine. The board votes 4 to 1 for budget version one and agrees to hold the contingency vote for January.
- 8:36 PM Wren Calloway: `GET /me`
- 8:44 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "December board: budget one passed 4 to 1, land is $1,500 more" [S1:8]
- 8:46 PM Wren Calloway: The 4 to 1 vote lives in the minutes and in Wren's sentence above. Nothing in 1NEON records who voted, or which version of the budget they were shown when they did. **(gap)** The board's approval of budget one is a line in a comment, with no record of who voted or which file they had in front of them..
- 8:51 PM Wren Calloway: Wren moves the year out of Debrief. Three of five jobs are unfilled, but the plan can start without them and she says so. `POST /t/{org}/projects/{project:main}/move`

### Fri, Dec 11, 2026

- 10:40 AM Lorna Fitch: Lorna Fitch emails Wren the 2027 renewal quote: event cover, liability, directors and officers, and property come to $8,610. She will bind them only against a signed application.
- 12:05 PM Wren Calloway: `GET /me`
- 12:14 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Sign the insurance application and send it to Lorna"
- 12:22 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Ask Chief Obregon for the 2027 fire plan and standby crew"

### Sat, Dec 12, 2026

- 9:35 AM Hank Obregon: Chief Obregon answers Wren's voicemail on Saturday morning: fire restrictions are set by the district every spring, and last year's Stage 1 came on May 28.
- 9:56 AM Wren Calloway: `GET /me`
- 10:02 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:firestandby}/comments` "Spoke to the Chief. He decides on restrictions himself, usually in the last week of May, and he wants a call the day he does. Stage 2 would mean no open flam..."

### Sun, Dec 13, 2026

- 8:07 PM Corinne Abara: `GET /me`
- 8:12 PM Corinne Abara: Sunday night after her own holiday-card list. She checks Wren's new insurance task. `GET /t/{org}/projects/{project:main}/items/{item:insurance}/comments`
- 8:21 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:insurance}/comments` "I can sign as second officer, but I will not sign anything until the application lists the real headcount. Last year it said 1,200 and the gate count was 1,302."

### Tue, Dec 15, 2026

- 12:03 PM Wren Calloway: `GET /me`
- 12:09 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:rangerlead}`
- 12:12 PM Wren Calloway: The January meeting is on the 13th, not the 12th. She had the wrong Tuesday in her head. `PATCH /t/{org}/projects/{project:main}/items/{item:rangerlead}`

### Thu, Dec 17, 2026

- 1:28 PM Wren Calloway: `GET /me`
- 1:34 PM Wren Calloway: A first-year volunteer from the gate crew, Lena Ostrowski, agrees at the post office line to co-lead gate. `PATCH /t/{org}/projects/{project:main}/items/{item:gatelead}`

### Fri, Dec 18, 2026

- 9:18 AM Beckett Ruiz: Friday before the holiday. Beck reads Corinne's note about the switch in the truck cab. `GET /me`
- 9:21 AM Beckett Ruiz: `POST /t/{org}/projects/{project:main}/items` "Repair the generator two transfer switch"
- 4:56 PM Wren Calloway: `GET /me`
- 5:02 PM Wren Calloway: Friday evening. Wren records her own leave so no one expects answers while she is in Tulsa. `POST /t/{org}/events` "Wren away: family in Tulsa"

### Mon, Dec 21, 2026

- 7:08 PM Corinne Abara: `GET /me`
- 7:14 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:budget}/comments` "Final note before I go quiet for the holidays: the budget I sent is the one the minutes say passed. If anyone has a different copy, it is wrong, and the file..." [S1:8]

### Tue, Dec 29, 2026

- 10:05 AM 1NEON: Seven days since anyone changed anything. The first quiet-account check-in goes out. `JOB quiet`

### Sun, Jan 3, 2027

- 2:40 PM Wren Calloway: Sunday afternoon, back from Tulsa with the check-in email waiting. `GET /me`
- 2:48 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:boothlead}/comments` "The booth lead says she can still train someone for two hours before she moves on the 17th. I have one name, a retired teacher who has volunteered at greeter..."
- 8:19 PM Beckett Ruiz: `GET /me`
- 8:25 PM Beckett Ruiz: `PATCH /t/{org}/projects/{project:main}/items/{item:transfer}`

### Wed, Jan 6, 2027

- 12:25 PM Wren Calloway: `GET /me`
- 12:31 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:boothlead}`

### Sat, Jan 9, 2027

- 10:14 AM Wren Calloway: `GET /me`
- 10:20 AM Wren Calloway: Saturday morning. The regional Rangers network answers her email with two names and a training weekend in March. `POST /t/{org}/projects/{project:main}/items/{item:rangerlead}/comments` "Two Rangers from the regional network will come March 20 and 21 to train, and one of them will co-lead if we cover gas and a bed. That fills the second lead,..."
- 10:28 AM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:rangerlead}`
- 9:45 PM Corinne Abara: Corinne closes the 2026 bank reconciliation between W-2 forms for two clients. `GET /me`
- 9:52 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items` "Contingency transfer: the board vote is Wednesday" [S1:8]

### Wed, Jan 13, 2027

- 8:06 PM Wren Calloway: The January meeting finishes at nine. Twenty-two of twenty-five leads are named, the transfer passes, and Lena Ostrowski is confirmed as gate co-lead. [S1:1]
- 8:33 PM Wren Calloway: `GET /me`
- 8:40 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "January board: 22 of 25 leads named, $10,000 reserve transfer passed" [S1:1]
- 8:41 PM Corinne Abara: `GET /me`
- 8:46 PM Corinne Abara: `PATCH /t/{org}/projects/{project:main}/items/{item:reserve}`

### Fri, Jan 15, 2027

- 12:10 PM Wren Calloway: Friday lunch break at her desk, with a reply from the old radio lead in her inbox. `GET /me`
- 12:16 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:radiolead}/comments` "The old lead mailed the repeater key and the log book to my house. She won't come back, but she answered three questions by text about the battery and the an..."

### Sat, Jan 16, 2027

- 10:12 AM Beckett Ruiz: Saturday morning at the hardware store loading dock, between two deliveries. `GET /me`
- 10:19 AM Beckett Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:radiolead}/comments` "i'll hold radio pool till someone better turns up. repeater battery is 4 yrs old and the antenna mast needs a new guy wire"
- 10:36 AM Beckett Ruiz: `POST /t/{org}/projects/{project:main}/items` "The storage unit is shut with a nine-dollar padlock"

### Tue, Jan 19, 2027

- 12:08 PM Wren Calloway: Tuesday lunch. Calvin's lease draft arrived by mail on Monday and Wren scanned it at the office. `GET /me`
- 12:14 PM Wren Calloway: `POST /t/{org}/docs` "moltke-ranch-lease-2027-draft.pdf"
- 12:14 PM Wren Calloway: `POST /t/{org}/docs/{doc:lease}/done?p={project:main}`
- 12:26 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:leasesign}/comments` "The draft says $16,500 and 2,000 people, with the water truck billed separately at $2,000. It leaves out the dust on the county road, which was the neighbors..." [S1:3]
- 8:06 PM Corinne Abara: `GET /me`
- 8:09 PM Corinne Abara: `GET /t/{org}/projects/{project:main}/items/{item:leasesign}/comments`
- 8:12 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:leasesign}/comments` "Payment schedule I can live with: $8,250.00 on signing and $8,250.00 on May 1. I need the water truck as its own invoice in the same name, or the audit trail..."

### Sat, Jan 23, 2027

- 9:25 AM Beckett Ruiz: `GET /me`
- 9:31 AM Beckett Ruiz: `PATCH /t/{org}/projects/{project:main}/items/{item:transfer}`
- 9:38 AM Beckett Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:transfer}/comments` "switch is back and gen two ran at 80 percent load for an hour with no trip. gen one still smokes on cold start, i'll look at the injector"

### Mon, Jan 25, 2027

- 12:21 PM Wren Calloway: Monday lunch. The application is filled in and Corinne has already agreed to be second officer. `GET /me`
- 12:27 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:insurance}`
- 8:33 PM Corinne Abara: `GET /me`
- 8:40 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:insurance}/comments` "I signed. The application says 1,700 on the land at peak: 1,400 tickets, about 300 volunteers who may not hold one. If the gate count runs over that, the bro..."

### Wed, Feb 3, 2027

- 10:05 AM Lorna Fitch: Lorna Fitch emails the binder for 2027: event, liability, directors and officers, and property, in force from May 15. She notes the property cover lists only the equipment on the schedule Wren sent.
- 12:12 PM Wren Calloway: `GET /me`
- 12:18 PM Wren Calloway: `POST /t/{org}/docs` "insurance-binder-2027.pdf"
- 12:18 PM Wren Calloway: `POST /t/{org}/docs/{doc:binder}/done?p={project:main}`
- 12:24 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:insurance}`

### Sat, Feb 6, 2027

- 9:41 AM Beckett Ruiz: Beck drives to the storage lot Saturday morning and finds the hasp cut and the door open. The generators, two light towers, the radio base, and the cords are gone. [S1:7]
- 9:50 AM Beckett Ruiz: `GET /me`
- 9:58 AM Beckett Ruiz: `POST /t/{org}/projects/{project:main}/items` "Storage unit cut open overnight, about $11,400 of gear gone" [S1:7]
- 10:03 AM Beckett Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:theft}/comments` "sheriff deputy is coming at 1. values: generator 4800, towers 3600, radio base 1640, cords 1360. serial numbers for the gen and radio are in the equipment fo..."
- 10:34 AM Wren Calloway: Saturday morning at the grocery store. Wren reads Beck's note in the parking lot. `GET /me`
- 10:41 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:theft}/comments` "Beck, I'm sorry, and thank you for calling it in before you touched anything. Do not buy replacements yet. I'll call Lorna on Monday morning and ask what the..."
- 8:55 PM Corinne Abara: `GET /me`
- 8:58 PM Corinne Abara: `GET /t/{org}/projects/{project:main}/items/{item:theft}/comments`
- 9:02 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:theft}/comments` "Total is $11,400.00 and the deductible is $2,500.00, so the most the policy could pay is $8,900.00, and only if we can show purchase dates for each item. Bec..." [S1:7]

### Mon, Feb 8, 2027

- 10:15 AM Lorna Fitch: Lorna Fitch phones Wren Monday: property cover pays only for items on the schedule. The generator and radio base are listed. The light towers and cords are not.
- 12:01 PM Wren Calloway: `GET /me`
- 12:07 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:theft}/comments` "Lorna says the cover pays only for what's on the schedule. Generator and radio base are $6,440, less the $2,500 deductible, so $3,940.00 back. The towers and..."
- 7:32 PM Beckett Ruiz: `GET /me`
- 7:38 PM Beckett Ruiz: Beck gets the sheriff's report by email Monday afternoon and forwards it from his phone. `POST /t/{org}/docs` "sheriff-report-2027-02-06.pdf"
- 7:39 PM Beckett Ruiz: `POST /t/{org}/docs/{doc:police}/done?p={project:main}`
- 7:46 PM Beckett Ruiz: `PATCH /t/{org}/projects/{project:main}/items/{item:hasp}`

### Tue, Feb 9, 2027

- 8:14 PM Corinne Abara: `GET /me`
- 8:20 PM Corinne Abara: `POST /t/{org}/docs` "budget-2027-v2.xlsx" [S1:8]
- 8:21 PM Corinne Abara: `POST /t/{org}/docs/{doc:budget2}/done?p={project:main}`
- 8:33 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:budget}/comments` "Version two: replacement gear net of the insurance payout is $7,460.00, which puts expenses at $177,900.00 against revenue of $171,412.60. I am asking the bo..." [S1:8]

### Wed, Feb 10, 2027

- 7:35 PM Wren Calloway: The February meeting votes 5 to 0 to draw $7,500 from the reserve. Beck is told to buy used light towers and a second-hand generator, nothing new.
- 8:06 PM Wren Calloway: `GET /me`
- 8:12 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "February board: theft costs us $7,460 net, the reserve covers it"

### Thu, Feb 11, 2027

- 12:03 PM Wren Calloway: `GET /me`
- 12:09 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/move`

### Fri, Feb 12, 2027

- 12:00 PM Wren Calloway: `GET /me`
- 12:06 PM Wren Calloway: `POST /t/{org}/projects` "Art grants 2027" [S1:9]
- 12:14 PM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items` "Call for art grant applications opens"
- 12:22 PM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items` "Big round closes: projects from $600 to $6,000"
- 12:29 PM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items` "Seat the five-person panel and send each the scoring sheet"
- 8:50 PM Jules Pemberton: Jules Pemberton emails Wren late Friday: the panel scores blind, with names stripped, and the grant budget this year is $41,000 of ticket revenue.
- 8:56 PM Wren Calloway: `GET /me`
- 9:02 PM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items/{item:panel}/comments` "Jules writes that the panel scores blind and that the pot is $41,000, which is about 24 percent of ticket revenue. I'll hold the budget line in Corinne's she..."

### Thu, Feb 18, 2027

- 8:04 PM Corinne Abara: `GET /me`
- 8:10 PM Corinne Abara: Thursday night, three weeks into tax season, on a last look before she disappears into returns. `POST /t/{org}/events` "Corinne in tax season: Sundays only"

### Wed, Feb 24, 2027

- 4:10 PM Calvin Moltke: Calvin signs the lease at his kitchen table on Wednesday afternoon, two signatures from the society already on it, and hands it to the mail carrier.

### Fri, Feb 26, 2027

- 12:14 PM Wren Calloway: `GET /me`
- 12:20 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:leasesign}/comments` "The signed lease came back in today's mail. Land is $16,500 and 2,000 people, as agreed, and the second half is due May 1. Corinne, the deposit check goes ou..."
- 12:24 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:leasesign}`

### Mon, Mar 1, 2027

- 10:20 AM Beckett Ruiz: Monday morning at the job site. Beck's partner is on bed rest and the baby is due in three weeks. `GET /me` [S1:6]
- 10:26 AM Beckett Ruiz: `POST /t/{org}/projects/{project:leads}/items/{item:dpwretro}/comments` "i have to step down from dpw after march 8. baby is early and my partner is on bed rest. i can't do 4 trips to the land. priya says yes, she'll take the lead" [S1:6]
- 8:08 PM Wren Calloway: `GET /me`
- 8:11 PM Wren Calloway: `GET /t/{org}/projects/{project:leads}/items/{item:dpwretro}/comments`
- 8:15 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items/{item:dpwretro}/comments` "Beck, congratulations, and nobody should apologize. I'll write to Priya tonight, and you write down whatever only you know. We have one editor seat to hand o..."

### Sun, Mar 7, 2027

- 3:24 PM Beckett Ruiz: `GET /me`
- 3:30 PM Beckett Ruiz: Sunday afternoon, a week before the baby is due. Beck writes down what the DPW lead does, in the order it happens. `POST /t/{org}/projects/{project:leads}/items` "Hand DPW to Priya: keys, cords, switch, load test, and the radio" [S1:2]

### Mon, Mar 8, 2027

- 11:59 AM Wren Calloway: `GET /me`
- 12:05 PM Wren Calloway: Monday lunch hour. Wren frees the seat and invites Priya, in that order, since a free account can't hold four. `PATCH /t/{org}/members/{member:beck}` (workaround) A seat can only be freed by deactivating Beck, so he can no longer open the DPW record he wrote, and his name goes grey on everything he did..
- 12:12 PM Wren Calloway: `POST /t/{org}/members/invite`

### Tue, Mar 9, 2027

- 12:16 PM Priya Nair: Tuesday lunch at her desk at the utility. She has read Beck's notes by email for three months and finally gets to see the real thing. `GET /me`
- 12:21 PM Priya Nair: `GET /t/{org}/projects/{project:leads}/items/{item:dpwhand}/comments`
- 12:34 PM Priya Nair: `POST /t/{org}/projects/{project:leads}/items/{item:dpwhand}/comments` "Two things I can't tell from the list. Who owns the red trailer's keys, and is the repeater battery 12 volt or 24? I won't order anything until someone confi..."
- 12:41 PM Priya Nair: `POST /t/{org}/projects/{project:leads}/items/{item:dpwhand}/accept` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..
- 12:48 PM Priya Nair: `PATCH /t/{org}/projects/{project:main}/items/{item:radiolead}`
- 7:13 PM Wren Calloway: `GET /me`
- 7:20 PM Wren Calloway: Tuesday night. Wren notices that every week of May and June sits in one lane, and that the grant rounds don't pass through the same lanes at all. `POST /t/{org}/chat` "Two lane changes, if you can. First, 'Work weekend and event' hides the fact that the work weekend is a separate lift: split it into Work weekend and Gatheri..."

### Wed, Mar 10, 2027

- 4:41 PM Pradeep Tathineni: Pradeep reads it on Wednesday evening Eastern, after the day's own client work. `GET /t/{org}`
- 4:55 PM Pradeep Tathineni: `PUT /t/{org}/workflows` (workaround) Lane sets can only be changed by Pradeep for a free account, so every lane change waits for his evening, even a rename..
- 5:04 PM Pradeep Tathineni: `POST /t/{org}/chat` "Done. Gathering year now has Work weekend and Gathering days as two lanes, and Grant round is its own set. You can point the grants project at it yourself fr..."

### Thu, Mar 11, 2027

- 12:12 PM Wren Calloway: `GET /me`
- 12:16 PM Wren Calloway: She switches the grants project before the call opens, while it's still in its first lane and nobody has applied. `PATCH /t/{org}/projects/{project:grants}`

### Sat, Mar 13, 2027

- 10:45 AM Priya Nair: Saturday morning, after driving down to the storage lot with Beck's friend Dale and a clipboard. `GET /me`
- 10:52 AM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Walk the storage unit with Dale and list what is left" [S1:7]
- 11:01 AM Priya Nair: `POST /t/{org}/projects/{project:leads}/items/{item:dpwhand}/comments` "Walked the unit with Dale. Left: generator two, 18 cords (12 are 14 gauge), the transfer switch, 40 cones, the red trailer. Beck's friend Marcy has the trail..."
- 11:04 AM Priya Nair: `PATCH /t/{org}/projects/{project:main}/items/{item:inventory2}`

### Sun, Mar 14, 2027

- 7:02 PM Noor Haddad: Sunday 7 pm Mountain: Noor Haddad flips the Gatehouse sale page live, and the first orders come through at once.
- 7:08 PM Wren Calloway: `GET /me` [S1:4]
- 7:14 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:sale}/comments` "Live at 7:00 with 212 sold by 7:06. Last year closed at 1,295 and we budgeted 1,400, so I'll say the number out loud at every board meeting until June." [S1:4]
- 9:36 PM Corinne Abara: `GET /me`
- 9:42 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:sale}/comments` "Gatehouse shows 486 sold at $150.00, so $72,900.00 gross before their per-ticket fee. We need 914 more to reach the 1,400 in the budget, and I'm not counting..." [S1:4]

### Tue, Mar 16, 2027

- 1:10 PM Wren Calloway: `GET /me`
- 1:16 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:sale}`

### Thu, Mar 18, 2027

- 1:20 PM Priya Nair: `GET /me`
- 1:26 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Used light towers: two quotes before anything is bought" [S1:5]
- 1:34 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Repeater battery and a new guy wire for the hill mast"
- 1:41 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Retire the twelve 14-gauge cords and buy 16 in 12-gauge"

### Sun, Mar 21, 2027

- 4:45 PM Wren Calloway: Two Rangers from the regional network spend Saturday and Sunday training 11 volunteers in the church hall in Walsenburg. Wren brings the sandwiches. `GET /me` [S1:5]
- 4:52 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Rangers: eleven trained, two still short of the fourteen we need" [S1:5]

### Mon, Mar 29, 2027

- 12:22 PM Tessa Linde: Tessa Linde's 2027 contract reaches Wren as a PDF sent Sunday evening: 24-hour medical cover Wednesday to Sunday for $19,200, up from last year.
- 1:08 PM Wren Calloway: `GET /me`
- 1:14 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Medical contract with Summit Rescue, 24 hours Wednesday to Sunday"
- 1:22 PM Wren Calloway: `POST /t/{org}/docs` "summit-rescue-contract-2027.pdf"
- 1:22 PM Wren Calloway: `POST /t/{org}/docs/{doc:medical}/done?p={project:main}`
- 1:31 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:medical}/comments` "Corinne is in her busy season, so I'm reading this one myself. The rate is $19,200 against $17,500 budgeted, and Tessa says the extra is a second paramedic o..."
- 1:46 PM Wren Calloway: Wren has a second price from another medical company by phone, $16,400 for less hours, and wants both bids side by side with a recommended pick before the April meeting. **(gap)** Two medical bids can't be set next to each other with their prices and a recommended pick, so the comparison lives in one comment..
- 10:05 PM Corinne Abara: Monday night, three weeks into the worst of her season. She answers from her phone at the kitchen table. `GET /me`
- 10:09 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:medical}/comments` "$1,700.00 over is fine by me if the board agrees by email, but I need the second paramedic written into the contract, not just promised. Otherwise it is a $1..." [S1:8]

### Fri, Apr 2, 2027

- 4:30 PM Jules Pemberton: The big round closes at midnight tonight. By late afternoon Jules Pemberton counts 61 applications in.

### Sat, Apr 3, 2027

- 10:05 AM Wren Calloway: Saturday morning. Wren reads Jules's count before the weekend errands. `GET /me`
- 10:11 AM Wren Calloway: `PATCH /t/{org}/projects/{project:grants}/items/{item:bigclose}`
- 10:15 AM Wren Calloway: `POST /t/{org}/projects/{project:grants}/move`
- 10:26 AM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items` "Strip names from 61 applications and send the panel their packets"

### Mon, Apr 5, 2027

- 1:08 PM Wren Calloway: Monday. Wren is back at her desk with a short lunch hour and the grant packets on her mind. `GET /me`
- 1:14 PM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items/{item:panel}/comments` "All five panelists said yes. Two of them are artists who applied to the seed round in 2024 and will recuse on anything near their old collaborators, which Ju..."
- 1:19 PM Wren Calloway: `PATCH /t/{org}/projects/{project:grants}/items/{item:panel}`

### Thu, Apr 8, 2027

- 1:25 PM Priya Nair: `GET /me`
- 1:33 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items/{item:towers}/comments` "Two quotes in: $3,350 from a rental yard in Pueblo that also has six cones to throw in, and $2,900 from a contractor selling a pair he no longer needs. I'd t..." [S1:7]

### Sat, Apr 10, 2027

- 10:30 AM Wren Calloway: Saturday morning. Wren sits down for two hours with the long list of what the site needs before work weekend. `GET /me`
- 10:38 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "County special event permit: application, fee, and traffic plan"
- 10:45 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Rafael: 36 toilets and four hand-wash stations"
- 10:51 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Potable water for Wednesday and Saturday, 2,000 gallons"
- 10:58 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Ice order for Center Camp, Thursday and again Saturday"
- 11:05 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Neighbors' letter: dust, slow speeds, no parking on private drives"
- 11:12 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Radio channel plan and who signs for the 24 loan radios"
- 11:19 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Theme camps: registration closes May 1, placement meets May 8" [S1:9]
- 11:27 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Wristbands and counter clickers, ordered and counted"
- 11:35 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Survival guide: print 400 copies and cut a one-page gate quiz"
- 11:41 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Sound zones, plus a curfew at each stage"

### Sun, Apr 11, 2027

- 2:42 PM Corinne Abara: Sunday afternoon, the only time she gives the society in April. `GET /me`
- 2:49 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:towers}/comments` "The $2,900.00 pair is acceptable if Priya tests both lamps and the guy gives us a written bill of sale with his name on it. Check goes out only after the boa..."

### Wed, Apr 14, 2027

- 8:20 PM Wren Calloway: The April meeting votes to approve the pair of used light towers at $2,900 and the larger medical contract if the second paramedic is written into it.
- 9:02 PM Wren Calloway: `GET /me`
- 9:08 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "April board: towers approved at $2,900, medical goes up if the paramedic is in writing"

### Thu, Apr 15, 2027

- 9:12 PM Corinne Abara: Thursday night, the day after the filing deadline, when she finally sleeps six hours. `GET /me`
- 9:19 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:medical}/comments` "I'm back as of tonight. Tessa's paramedic clause is the only thing between me and signing, so send me the redline and I'll sign the same day."

### Fri, Apr 16, 2027

- 9:20 AM Hank Obregon: Chief Obregon calls Wren back on Friday morning: the district will stand by on Friday and Saturday nights if the site map and generator list reach him by May 1.
- 1:10 PM Wren Calloway: `GET /me`
- 1:17 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:firestandby}/comments` "The Chief will stand by two nights if he has the site map and generator list by May 1. Priya, can you draw the map and list every unit with its fuel type and..."

### Sat, Apr 17, 2027

- 12:05 PM Priya Nair: Saturday morning. Priya has the site drawing in her CAD program and exports the PDF. `GET /me`
- 12:12 PM Priya Nair: `POST /t/{org}/docs` "site-map-2027.pdf"
- 12:13 PM Priya Nair: `POST /t/{org}/docs/{doc:sitemap}/done?p={project:main}`
- 12:20 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items/{item:firestandby}/comments` "Map is up under Files. Four generators and three propane tanks, all on the east flat except the Center Camp unit. I marked the fire lanes in red and did not ..."

### Sun, Apr 18, 2027

- 4:23 PM Wren Calloway: `GET /me`
- 4:30 PM Wren Calloway: Sunday evening. Wren finishes the incident response plan with the medical lead's draft and uploads the Word file. `POST /t/{org}/docs` "incident-response-plan-2027.docx"
- 4:30 PM Wren Calloway: `POST /t/{org}/docs/{doc:irp}/done?p={project:main}`
- 4:36 PM Wren Calloway: `POST /t/{org}/projects/{project:grants}/move`

### Thu, Apr 22, 2027

- 1:20 PM Priya Nair: Thursday lunch. Priya tries to add the first draft of the work weekend crew roster. `GET /me`
- 1:26 PM Priya Nair: `POST /t/{org}/docs` "work-weekend-crew-roster.xlsx" **(gap)** expected 201, got 409: A new account holds up to 10 files. Email hello@neon1.tech, and we'll make room once we're working together..
- 1:33 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items/{item:cords}/comments` "The roster upload said the account holds up to ten files. Wren, which of the old ones can go? I'd say the first budget, since version two replaced it."

### Fri, Apr 23, 2027

- 1:05 PM Wren Calloway: `GET /me`
- 1:11 PM Wren Calloway: Wren checks that Corinne has the final budget and that version one is only the draft the board already replaced. `DELETE /t/{org}/docs/{doc:budget}?p={project:main}` (workaround) Making room for a roster means deleting the first budget, so the record of what the December meeting actually passed is gone..
- 1:12 PM Priya Nair: `GET /me`
- 1:18 PM Priya Nair: `POST /t/{org}/docs` "work-weekend-crew-roster.xlsx"
- 1:19 PM Priya Nair: `POST /t/{org}/docs/{doc:roster}/done?p={project:main}`

### Sat, Apr 24, 2027

- 4:30 PM Jules Pemberton: The panel finishes scoring on Saturday afternoon: nine big awards and fourteen seed awards, $41,000 in all, and 11 of the 23 are first-time applicants.

### Sun, Apr 25, 2027

- 9:42 AM Wren Calloway: `GET /me`
- 9:48 AM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items/{item:panel}/comments` "Jules reports nine big awards and fourteen seed ones, 11 of the 23 to first-time applicants. The numbers match the pot. I'll announce Monday and ask Corinne ..."
- 9:52 AM Wren Calloway: `PATCH /t/{org}/projects/{project:grants}/items/{item:panel}`
- 9:57 AM Wren Calloway: `POST /t/{org}/projects/{project:grants}/move`
- 10:04 AM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items` "Pay half of each big award on signing: nine checks"
- 10:11 AM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items` "Fourteen seed checks of $600 and a note to each artist"
- 10:20 AM Wren Calloway: Wren has been tracking 300 volunteer shifts in a loose sheet and wants it where everyone can see it. `POST /t/{org}/projects` "Volunteer shifts 2027" **(gap)** expected 201, got 409: A new account holds up to 3 projects. Email hello@neon1.tech, and we'll make room once we're working together..
- 10:28 AM Wren Calloway: `POST /t/{org}/chat` "The Volunteer shifts project was refused: a free account holds three projects and I already have the plan, the leads, and the grants. Salome is going to trac..."

### Mon, Apr 26, 2027

- 5:12 PM Pradeep Tathineni: Pradeep reads it Monday evening Eastern, after his own client calls. `POST /t/{org}/chat` "No fourth project on a free account, and I'd rather say so than invent a way around it. Put one item in the plan for each crew with its counts in the text, a..."

### Tue, Apr 27, 2027

- 1:20 PM Priya Nair: Tuesday lunch at her desk at the utility, with the DPW build list open next to a spreadsheet of her own. `GET /me`
- 1:26 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Strike list written on paper before work weekend, not on the last morning" [S1:5]
- 1:33 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Load-test generator two at the full camp draw"
- 1:40 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Rebuild or retire generator one, which smokes on a cold start"
- 1:47 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Fuel: 600 gallons of diesel and the propane tanks for fire art"
- 1:54 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Eight fire-lane signs, as the county condition requires"
- 2:02 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items` "Give each food camp its own breaker and a labeled drop"

### Wed, Apr 28, 2027

- 8:50 PM Corinne Abara: Wednesday night. Corinne reads the grant tasks from her phone between two clients' extension filings. `GET /me`
- 8:55 PM Corinne Abara: `POST /t/{org}/projects/{project:grants}/items/{item:bigchecks}/comments` "Big awards total $32,600.00, so the first halves are $16,300.00. Seed awards are $8,400.00. $24,700.00 leaves the account before the work weekend, and the re..." [S1:8]
- 9:02 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items` "One-page reimbursement form, due 30 days after the gathering" [S1:8]
- 9:09 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items` "Cash box floats for Center Camp and the ice honor box"
- 9:17 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items` "Paper binder for the ticket and cash reconciliation"

### Thu, Apr 29, 2027

- 3:44 PM Wren Calloway: Thursday after work. Wren drops the permit packet at the county counter with ten minutes to spare before it closes. `GET /me`
- 3:50 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:permit}/comments` "Filed at 3:50 with the lease, the binder, Priya's map, and the traffic plan. The $350 fee went on my own card and I'll hand Corinne the receipt. The clerk sa..."

### Sat, May 1, 2027

- 8:59 PM Corinne Abara: `GET /me`
- 9:05 PM Corinne Abara: Saturday night. The second half of the lease is due on the first, and Corinne has Calvin's check ready. `POST /t/{org}/projects/{project:main}/items/{item:leasesign}/comments` "Second lease payment of $8,250.00 went in the mail yesterday with Wren's signature next to mine. The $2,000.00 water-truck check went separately, as I asked." [S1:8]

### Sun, May 2, 2027

- 9:21 AM Wren Calloway: `GET /me`
- 9:27 AM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:neighbors}`
- 9:33 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Gate quiz, plus a vehicle count sheet Lena keeps"
- 9:40 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Center Camp tent: patch the old one or buy a new 20 by 40"
- 9:47 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Early-entry list for Wednesday: artists, theme camps, and crews"
- 9:54 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Art car safety walk with Priya, Wednesday and Thursday mornings"
- 10:01 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Leave No Trace crew: fourteen names for the last two days" [S1:5]
- 10:08 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Thank-you shirts and the Saturday supper for volunteers"
- 10:14 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Parking: the church lot in town for volunteers' second cars"

### Tue, May 4, 2027

- 1:30 PM Wren Calloway: The county clerk calls Wren at her desk on Tuesday: the permit is approved for 2,000 people, on condition of posted fire-lane signs and 24-hour medical.
- 1:36 PM Wren Calloway: `GET /me` [S1:3]
- 1:41 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:permit}` [S1:3]

### Thu, May 6, 2027

- 1:12 PM Wren Calloway: `GET /me`
- 1:18 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:wristbands}`
- 1:24 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Satellite phone charged, tested, and the call tree printed"
- 1:31 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Kidville fence, and a lost-child plan the gate and Rangers have read"
- 1:38 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Press note on the grant winners for the two county papers"
- 1:45 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Quiet hours and the neighbors' phone number on every gate sign"
- 1:52 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Canopies for the gate and the info booth, ten by ten, four of them"
- 1:58 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "A free water refill table by the gate for people who arrive dry" **(gap)** expected 201, got 409: A new account holds up to 50 items in a project. Email hello@neon1.tech, and we'll make room once we're working together..

### Sat, May 8, 2027

- 9:10 AM Wren Calloway: Saturday. The placement meeting runs six hours at the library and ends with 47 camps on the map, three more than last year. `GET /me` [S1:9]
- 9:18 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:camps}/comments` "47 camps are registered and placed. Eight asked for no neighbors and four asked for loud sound next to the quiet zone, so I'm calling those four tonight. The..." [S1:9]
- 9:24 AM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:camps}`
- 9:31 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Rangers: three more volunteers trained before May 15" [S1:5]
- 9:36 AM Wren Calloway: `POST /t/{org}/chat` "The plan stopped me at 50 items. Most of what's open are board updates and notes that have already done their job. If I mark those done, do they stay on the ..."
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/chat` "They stay, with their comments and dates, and they stop counting against the 50. Closing an item is the way to make room: finished and cancelled work both co..."

### Sun, May 9, 2027

- 10:04 AM Wren Calloway: `GET /me`
- 10:10 AM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:decupdate}`
- 10:11 AM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:janupdate}`
- 10:13 AM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:febupdate}`

### Mon, May 10, 2027

- 1:25 PM Priya Nair: `GET /me`
- 1:31 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items/{item:towers}/comments` "Drove to see the pair on Saturday. Both lamps run and both masts raise to 25 feet without binding. He signed a bill of sale with his license number on it, an..."
- 1:34 PM Priya Nair: `PATCH /t/{org}/projects/{project:main}/items/{item:towers}`
- 1:41 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items/{item:genone}/comments` "Rebuild kit is $380 and I can do it Saturday the 15th with Dale. I'd rather keep it as the spare than lean on it, so generator two carries the load test and ..."
- 9:15 PM Corinne Abara: `GET /me`
- 9:20 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:towers}/comments` "Check 1148 for $2,900.00 goes out tomorrow, Wren's name beside mine. The seller's bill of sale and the sheriff report both sit in Files for the insurance file." [S1:7]

### Wed, May 12, 2027

- 1:20 PM Wren Calloway: `GET /me`
- 1:26 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:tent}/comments` "A new Center Camp tent is $4,980 and a patch with 12-ounce canvas is $640. Dale's wife sews awnings for a living and quoted the patch herself. I'll put both ..."
- 8:20 PM Wren Calloway: The May meeting votes 4 to 1 to patch the old tent rather than buy a new one, and reads out that 1,226 tickets are sold against the 1,400 budgeted.
- 9:29 PM Wren Calloway: `GET /me`
- 9:35 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "May board: 1,226 tickets sold, tent patched, second paramedic going into the contract" [S1:4]

### Thu, May 13, 2027

- 9:10 AM Tessa Linde: Tessa Linde sends the revised contract on Thursday morning: the second paramedic on Saturday night is in section 4, at the same $19,200.
- 1:32 PM Wren Calloway: `GET /me`
- 1:38 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:medical}/comments` "Section 4 now names two paramedics from Saturday 6 pm to Sunday 6 am at the same total. Corinne and I signed it at lunch and I scanned it in. This was the la..."
- 1:41 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:medical}`
- 1:44 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:tent}`

### Fri, May 14, 2027

- 1:08 PM Wren Calloway: Friday lunch. The lease, the binder, the permit and the medical contract are all in, so Land, permits, vendors has met its exit. `GET /me`
- 1:14 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/move`
- 2:00 PM Rafael Quintana: Rafael Quintana texts Wren the delivery slot: Thursday the 27th if the road is graded, Friday the 28th if not, and he needs the final count by Monday.
- 2:12 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:toilets}/comments` "Rafael can deliver Thursday the 27th if Calvin grades the road by then, Friday if not. 36 toilets and four hand-wash stations, same as the permit says. I'm c..."
- 2:15 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:toilets}`

### Sat, May 15, 2027

- 9:40 AM Wren Calloway: Saturday. Three of last year's gate volunteers sign up for Rangers training, which makes fourteen. `GET /me` [S1:5]
- 9:46 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:rangers3}/comments` "Fourteen. Three of last year's gate crew said yes in one afternoon of phone calls, and the lead is giving them the Saturday training at the hall. Two of the ..." [S1:5]
- 9:49 AM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:rangers3}`
- 9:52 AM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:guide}`

### Mon, May 17, 2027

- 1:35 PM Priya Nair: Monday lunch. A letter from her manager sits in her mailbox: the plant outage moves up and she's assigned to it from May 17 to June 12. `GET /me`
- 1:42 PM Priya Nair: `POST /t/{org}/projects/{project:leads}/items/{item:dpwhand}/comments` "My plant outage starts today and runs to June 12, twelve-hour shifts with no weekends off. I can't be on the land for the work weekend or the event. Dale kno..." [S1:6]
- 8:44 PM Wren Calloway: `GET /me`
- 8:47 PM Wren Calloway: `GET /t/{org}/projects/{project:leads}/items/{item:dpwhand}/comments`
- 8:50 PM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items/{item:dpwhand}/comments` "Priya, thank you for saying it now and not on Friday. Dale is acting lead for work weekend and the four days. Salome needs your seat to keep the shifts in fr..."

### Wed, May 19, 2027

- 1:19 PM Priya Nair: `GET /me`
- 1:25 PM Priya Nair: `PATCH /t/{org}/projects/{project:main}/items/{item:radioplan}`
- 1:31 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items/{item:strikelist}/comments` "Strike list is written: 31 jobs, each with a tool and a map location, grease traps included. Dale has the paper copy and I laminated a second for the red tra..."
- 1:34 PM Priya Nair: `PATCH /t/{org}/projects/{project:main}/items/{item:strikelist}`

### Thu, May 20, 2027

- 1:15 PM Wren Calloway: `GET /me`
- 1:22 PM Wren Calloway: `PATCH /t/{org}/members/{member:priya}` (workaround) Priya has to be deactivated to free a seat, so the DPW lead who built the equipment list can no longer open her own record during the weeks she is least reachable..
- 1:29 PM Wren Calloway: `POST /t/{org}/members/invite`

### Fri, May 21, 2027

- 4:10 PM Salome Whitehorse: Friday after school lets out. Salome opens the invitation at her kitchen table with the volunteer sign-up export beside her. `GET /me`
- 4:14 PM Salome Whitehorse: `GET /t/{org}/projects/{project:main}`
- 4:26 PM Salome Whitehorse: `POST /t/{org}/projects/{project:main}/items` "Work weekend: 31 of 60 crew jobs have a name" [S1:6]
- 4:34 PM Salome Whitehorse: `POST /t/{org}/projects/{project:main}/items` "Shifts by crew for Thursday to Sunday: who holds each, and the empty slots" (workaround) One item per crew with counts in its text is the nearest thing to a shift table, and no one can see who holds which hour without opening Salome's own sheet..

### Sat, May 22, 2027

- 11:10 AM Wren Calloway: `GET /me`
- 11:18 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:wwrisk}/comments` "I called nine people from last year's list this morning and six said they'd do one day. We do need two-day people, so I'm offering the free ticket to next ye..." [S1:6]

### Sun, May 23, 2027

- 12:45 PM Salome Whitehorse: `GET /me`
- 12:52 PM Salome Whitehorse: `POST /t/{org}/projects/{project:main}/items/{item:shifts}/comments` "Counts as of Sunday: gate 34 of 40 shifts filled, Rangers 15 of 16, Center Camp 22 of 30, info 11 of 12, medical support 9 of 14. DPW is the empty one: 6 of ..."
- 4:30 PM Beckett Ruiz: Beck texts Wren a photo of his daughter and offers to call people from home on Monday: he knows the DPW crew and no one else has the numbers.
- 8:33 PM Wren Calloway: `GET /me`
- 8:40 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:shifts}/comments` "Beck will phone the 22 people on his old DPW crew list Monday night, since he's the one who has their numbers. I'll send him the Friday and Monday strike slo..."

### Mon, May 24, 2027

- 5:30 PM Calvin Moltke: Calvin grades the hillside road on Monday and tells Wren by phone at nightfall that the toilet truck can make it Thursday.
- 9:12 PM Corinne Abara: `GET /me`
- 9:18 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:water}/comments` "Calvin's water truck invoice is $2,000.00 and is paid, check number 1161. Ice from the wholesaler is $1,380.00 for two deliveries. That's $20.00 under what I..." [S1:8]
- 9:20 PM Corinne Abara: `PATCH /t/{org}/projects/{project:main}/items/{item:water}`

### Tue, May 25, 2027

- 1:12 PM Wren Calloway: `GET /me`
- 1:18 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:ice}`

### Wed, May 26, 2027

- 9:05 AM Hank Obregon: Chief Obregon rings Wren on Wednesday morning: Stage 1 fire restrictions start Thursday at noon. No open fires outside the designated pits, and propane art needs his sign-off in person.
- 1:22 PM Wren Calloway: `GET /me`
- 1:28 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:firestandby}/comments` "Stage 1 starts tomorrow at noon. Fire art with propane needs the Chief's sign-off in person, which he will give Friday. Stage 2 would mean no flame at all an..."
- 1:36 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Fire restrictions rise to Stage 2 before the gates open"

### Thu, May 27, 2027

- 11:15 AM Wren Calloway: Thursday before the long weekend. She takes the afternoon off and moves the plan into the work weekend before she loses signal. `GET /me`
- 11:21 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/move`
- 11:29 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:wwrisk}/comments` "Driving down at noon. There's no signal past the second cattle guard, so I'll read this account from the diner in town on Saturday evening, and the sat phone..."
- 4:30 PM Rafael Quintana: Rafael Quintana's truck makes the hill on Thursday afternoon now that the road is graded. 36 units and four hand-wash stations go down in two trips.

### Fri, May 28, 2027

- 7:10 AM Calvin Moltke: Calvin opens the gate himself at seven on Friday morning, counts the first twelve trucks onto the land, and walks the hillside road with Wren.
- 5:05 PM Salome Whitehorse: Friday evening. Salome gets the day's crew counts by text relay from the hill and posts them from her kitchen. `GET /me`
- 5:12 PM Salome Whitehorse: `POST /t/{org}/projects/{project:main}/items/{item:shifts}/comments` "Friday on the land: 41 people. Kitchen, fire lanes, and setup have crews, but DPW is nine people for jobs that need twenty. Dale says the 14-gauge cords came..." [S1:5]

### Sat, May 29, 2027

- 8:10 PM Wren Calloway: Saturday evening. Wren drives 20 minutes into Aguilar for the diner's wifi, with two phone chargers and a stack of work weekend sheets. `GET /me`
- 8:17 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:wwrisk}/comments` "Saturday: 52 on the land and 11 more arriving Sunday. The people who live nearby stayed over, and the church floor held eight of the Denver crowd. We're two ..." [S1:6]
- 8:24 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:wwrisk}`

### Sun, May 30, 2027

- 9:40 PM Priya Nair: Sunday night after a twelve-hour outage shift. Dale phones Priya from the repeater hill at 9:40: the guy wire is up, the new battery is in, and both radio channels test clean. [S1:6]

### Mon, May 31, 2027

- 5:45 PM Calvin Moltke: A 45-minute hail storm on Memorial Day afternoon flattens two of the new canopies at the gate and knocks the info booth sign into the creek. No injuries.
- 8:14 PM Salome Whitehorse: `GET /me`
- 8:20 PM Salome Whitehorse: Monday evening, Dale's text relay about the storm comes through on her phone. `POST /t/{org}/projects/{project:main}/items/{item:canopies}/comments` "Hail on Monday took two of the four canopies at the gate. Wren says to buy two more at $120 each at the big box in Trinidad and keep the receipt. Corinne sai..."

### Wed, Jun 2, 2027

- 9:05 AM Hank Obregon: Chief Obregon drives the fire lanes on Wednesday morning, reads Priya's red lines against the signs on the stakes, and leaves Stage 1 where it is.
- 5:00 PM Tessa Linde: Summit Rescue's two ambulances and four paramedics reach the medical tent at five on Wednesday, in time for early entry and the first 270 arrivals.

### Thu, Jun 3, 2027

- 9:20 AM Salome Whitehorse: Thursday morning, gates open at nine. Salome's school secretary desk is quiet for once, so she moves the plan into the event lane herself. `GET /me`
- 9:24 AM Salome Whitehorse: `POST /t/{org}/projects/{project:main}/move`
- 7:30 PM Wren Calloway: Thursday night on the land: 812 people in 440 vehicles through the gate, up from 286 the night before. The fire crew gets its vehicle count, the way it asked, for the second year. [S1:3]

### Fri, Jun 4, 2027

- 5:12 PM Salome Whitehorse: `GET /me` [S1:10]
- 5:20 PM Salome Whitehorse: `POST /t/{org}/projects/{project:main}/items/{item:shifts}/comments` "As of Friday at five, 314 different people have signed up for a shift through the volunteer page, about a quarter of the people on the land. Gate and Rangers..." [S1:10]
- 10:30 PM Hank Obregon: Friday night: Stage 2 doesn't come. The Chief stands by with his crew while the fire conclave runs under the district's tags, and the Friday ceremony burns as planned.

### Sat, Jun 5, 2027

- 4:50 PM Salome Whitehorse: Saturday evening. A text arrives from the repeater hill about the afternoon: 98 degrees and eleven heat cases at the medical tent. `GET /me`
- 4:58 PM Salome Whitehorse: `POST /t/{org}/projects/{project:main}/items` "Eleven heat cases between 2 and 5 pm on Saturday, 98 degrees"

### Sun, Jun 6, 2027

- 8:00 PM Wren Calloway: Sunday at six, gates close. Final count is 1,387 tickets sold and about 1,290 through the gate. Wren and Corinne drive into Aguilar for the first working signal since Thursday. [S1:4]
- 8:32 PM Wren Calloway: `GET /me` [S1:4]
- 8:40 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Four days done: 1,387 tickets, 1,290 through the gate, Stage 1 held" [S1:4]
- 8:47 PM Corinne Abara: `GET /me` [S1:8]
- 8:55 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:floats}/comments` "Cash boxes counted out Sunday night by two people: Center Camp $183.00 over its float and the ice honor box $41.00 short. The ice box is short because the co..." [S1:8]
- 9:04 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/move`

### Tue, Jun 8, 2027

- 9:20 PM Wren Calloway: The June public meeting runs on a video call, with Wren on the diner's wifi and Corinne at her kitchen table. They report the numbers and nobody asks about the neighbors.

### Thu, Jun 10, 2027

- 5:05 PM Salome Whitehorse: `GET /me`
- 5:12 PM Salome Whitehorse: `POST /t/{org}/projects/{project:main}/items/{item:lnt}/comments` "Leave No Trace has 11 of the 14 names, and Beck's phone calls brought in seven of them. Three more are coming Saturday if the heat holds. The strike list is ..." [S1:5]

### Sat, Jun 12, 2027

- 6:40 PM Priya Nair: Saturday night. The outage ends two days early, and Priya reads the whole account from her couch, from the strike list to Wren's heat note.

### Sun, Jun 13, 2027

- 6:00 PM Calvin Moltke: Calvin walks the ranch with Wren on Sunday afternoon and finds one coil of baling wire by the creek. He signs the release at the kitchen table that evening.
- 7:30 PM Wren Calloway: `GET /me`
- 7:37 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:release}`
- 7:42 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/move`

### Tue, Jun 15, 2027

- 1:12 PM Wren Calloway: Tuesday lunch. After nine days on the land Wren is back at her desk with sunburn and a list. `GET /me`
- 1:14 PM Wren Calloway: `GET /t/{org}/projects/{project:main}`
- 1:22 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "Send the ember report form to every lead and chase the quiet ones" [S1:1]
- 6:44 PM Salome Whitehorse: Tuesday evening. Salome finishes the last of the volunteer thank-you notes and writes down what she did before she forgets. `GET /me`
- 6:52 PM Salome Whitehorse: `POST /t/{org}/projects/{project:leads}/items` "Volunteer coordination: how the sign-up page, the sheet, and the radio relay fit together" [S1:10]
- 7:05 PM Salome Whitehorse: `POST /t/{org}/projects/{project:main}/items/{item:shifts}/comments` "Final shift count: 331 of 372 shifts filled, 19 no-shows, 11 same-day swaps. DPW finished at 17 of 22 for strike, Center Camp and Rangers were full. I'm clos..."
- 7:07 PM Salome Whitehorse: `PATCH /t/{org}/projects/{project:main}/items/{item:shifts}`

### Thu, Jun 17, 2027

- 1:10 PM Wren Calloway: Thursday lunch. Salome's season is over and Priya is back from the outage with the DPW notes only she can write. `GET /me`
- 1:16 PM Wren Calloway: `PATCH /t/{org}/members/{member:salome}` (workaround) Salome's season is over, but the only way to seat Priya again is to deactivate her, so her volunteer notes and shift history are closed to her..
- 1:21 PM Wren Calloway: `PATCH /t/{org}/members/{member:priya}`

### Fri, Jun 18, 2027

- 11:20 AM Priya Nair: Friday morning, her first day back at her desk without a 12-hour shift. She reads Dale's pencil notes from the red trailer. `GET /me`
- 11:28 AM Priya Nair: `POST /t/{org}/projects/{project:leads}/items` "DPW from Dale's pencil notes and my own" [S1:2]
- 11:36 AM Priya Nair: `POST /t/{org}/projects/{project:leads}/items/{item:dpwhand}/comments` "Closing this out: the storage unit now has a disc lock and a light on a motion sensor, which the owner paid for. Dale kept the trailer keys, Marcy has the sp..."
- 11:38 AM Priya Nair: `PATCH /t/{org}/projects/{project:leads}/items/{item:dpwhand}`

### Mon, Jun 21, 2027

- 9:05 PM Corinne Abara: Monday night. With the June 15 estimated taxes finished, Corinne closes the gathering's books. `GET /me`
- 9:10 PM Corinne Abara: `POST /t/{org}/docs` "profit-and-loss-2027-june.xlsx" **(gap)** expected 201, got 409: A new account holds up to 10 files. Email hello@neon1.tech, and we'll make room once we're working together.. [S1:8]
- 9:22 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items` "Closing numbers: $190,970.00 in, $179,812.30 out, $11,157.70 net" (workaround) The final accounts live in an update's text and on Corinne's own drive, so the number the board votes on can't be opened beside the budget it was written against.. [S1:8]
- 9:30 PM Corinne Abara: Corinne also has twelve vendor invoices to match against the payments she signed, and nowhere to enter them with their dates. **(gap)** Vendor invoices can only be kept as comments and a sheet outside the account, with no due date or paid state..

### Thu, Jun 24, 2027

- 3:10 PM Calvin Moltke: Calvin mails the $2,000 land deposit back on Thursday with a note that next year's price will be set in January and that he'd like the road grader's name.

### Fri, Jun 25, 2027

- 1:15 PM Wren Calloway: `GET /me`
- 1:22 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:closing}/comments` "Corinne, I read it twice. The $7,500 back to the reserve is right, and the $2,000 deposit came in the mail, so please book that too. I'll read it into the mi..."

### Sat, Jun 26, 2027

- 10:40 AM Wren Calloway: Saturday morning at the kitchen table with the heat note, the shift counts, and Dale's pencil list beside her. `GET /me` [S1:2]
- 10:48 AM Wren Calloway: `POST /t/{org}/projects/{project:main}/items` "What 2027 taught us, in the order it hurt" [S1:2]
- 9:19 PM Priya Nair: `GET /me`
- 9:25 PM Priya Nair: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "Add one more: the Friday we lost two canopies, I only learned by reading the account. If a lead is off the land or the grid, someone should say it out loud a..."

### Sun, Jun 27, 2027

- 9:06 PM Corinne Abara: `GET /me`
- 9:12 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "Point two should say $4,960.00 of gear had no insurance cover because nobody sent Lorna the list. Next year's schedule goes to her with serial numbers before..."

### Thu, Jul 1, 2027

- 1:08 PM Wren Calloway: The ember form closes Wednesday. Of 25 leads, 24 have sent it. Wren reads the answers over her lunch hour. `GET /me` [S1:1]
- 1:15 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:ember}/comments` "24 of 25 leads sent reports and 18 want to stay, 6 are leaving. Info booth, the radio pool, Hugs, and Greeters are going; Center Camp cafe and the historian ..." [S1:1]
- 1:21 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:ember}`

### Sat, Jul 3, 2027

- 10:30 AM Wren Calloway: The weekend before July 4. Wren writes the six calls into the leads project as tasks, so each departing lead's answers get written down before they leave. `GET /me`
- 10:36 AM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Info Booth: what the departing lead taught the retired teacher" [S1:2]
- 10:44 AM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Radio pool: repeater, channel plan, and who signs for the loan radios" [S1:2]
- 10:52 AM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Greeters and Hugs: shift ladder, shirts, and the thank-you meal"

### Wed, Jul 7, 2027

- 1:10 PM Wren Calloway: Wednesday lunch after the long holiday weekend, with the July meeting a week away. `GET /me`
- 1:16 PM Wren Calloway: `POST /t/{org}/events` "Public board meeting, July: the year's numbers and next year's leads"
- 9:02 PM Corinne Abara: `GET /me` [S1:8]
- 9:09 PM Corinne Abara: `POST /t/{org}/projects/{project:main}/items/{item:reimburse}/comments` "Thirty days are up. 38 forms came in, four are still out, and the four total $2,216.40, mostly Center Camp ice. I'll hold them to the next quarter and note t..." [S1:8]
- 9:11 PM Corinne Abara: `PATCH /t/{org}/projects/{project:main}/items/{item:reimburse}`

### Fri, Jul 9, 2027

- 9:48 PM Jules Pemberton: Jules Pemberton counts the photos: 21 of the 23 funded artists have sent pictures of finished work on the land, and the two late ones both promise Monday.

### Sat, Jul 10, 2027

- 10:22 AM Wren Calloway: `GET /me`
- 10:29 AM Wren Calloway: `POST /t/{org}/projects/{project:grants}/items/{item:bigchecks}/comments` "Jules says all nine big artists reported and photographed, so the second halves go out this week: $16,300.00 total. Corinne, two signatures as before. I'll s..."
- 10:33 AM Wren Calloway: `PATCH /t/{org}/projects/{project:grants}/items/{item:seedchecks}`

### Mon, Jul 12, 2027

- 1:08 PM Wren Calloway: `GET /me`
- 1:14 PM Wren Calloway: `POST /t/{org}/projects/{project:grants}/move`

### Wed, Jul 14, 2027

- 8:25 PM Wren Calloway: The July meeting runs two hours. The board votes to keep the 1,400 cap, accepts the closing numbers, and asks Wren to confirm six departing leads' replacements by September. [S1:1]
- 9:14 PM Wren Calloway: `GET /me`
- 9:20 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/items/{item:closing}/comments` "The board accepted these numbers at 8:50 tonight with no changes, and the $7,500 is in the reserve again. Thank you, Corinne. This is the first year the whol..."

### Sat, Jul 17, 2027

- 10:40 AM Wren Calloway: `GET /me`
- 10:47 AM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Gate and vehicle counts, written with Lena over the phone" [S1:2]
- 10:55 AM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items` "Medical and fire: contract dates, the sat phone, and who calls the Chief"

### Tue, Jul 20, 2027

- 1:12 PM Wren Calloway: `GET /me`
- 1:18 PM Wren Calloway: `PATCH /t/{org}/projects/{project:main}/items/{item:hasp}`
- 1:21 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/move`

### Wed, Jul 21, 2027

- 1:24 PM Wren Calloway: `GET /me`
- 1:30 PM Wren Calloway: `POST /t/{org}/projects/{project:grants}/move`
- 8:14 PM Wren Calloway: `GET /me`
- 8:20 PM Wren Calloway: Wednesday night. With the books closed and the leads' notes written, Wren writes to Pradeep about whether any of this carries into 2028. `POST /t/{org}/chat` "The year is closed, and we ended with 1,387 tickets, a $7,500 reserve repaid, and a runbook for most departments. Can I copy this project's items into a 2028..."

### Thu, Jul 22, 2027

- 5:48 PM Pradeep Tathineni: Pradeep reads it on Thursday evening Eastern, after the day's work for a paying client. `POST /t/{org}/chat` "Congratulations, that's a good year to have on one page. There's no copy-a-project button today, so 2028 starts empty, with the runbooks in Leads and handoff..."

### Fri, Jul 23, 2027

- 1:19 PM Wren Calloway: `GET /me`
- 1:25 PM Wren Calloway: `POST /t/{org}/requests`

### Sat, Jul 24, 2027

- 9:34 AM Wren Calloway: `GET /me`
- 9:40 AM Wren Calloway: `POST /t/{org}/projects/{project:leads}/items/{item:artgrants}/comments` "Jules agreed to write a one-page version of the blind scoring process so next year's chair doesn't have to ask. It goes into this record, not Files, since Fi..."

### Mon, Jul 26, 2027

- 9:04 PM Corinne Abara: `GET /me`
- 9:10 PM Corinne Abara: `GET /t/{org}/projects/{project:main}/items/{item:closing}/comments`

### Thu, Jul 29, 2027

- 1:03 PM Wren Calloway: `GET /me`
- 1:08 PM Wren Calloway: Thursday lunch. The last open board question is whether to close the year's project, and nobody has objected. `GET /t/{org}/projects/{project:main}`
- 1:14 PM Wren Calloway: `POST /t/{org}/projects/{project:main}/move`
