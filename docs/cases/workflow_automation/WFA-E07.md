# WFA-E07: Eight districts, one approval path, and the 60-hour wait at Eagle Narrows

Northwoods Educational Purchasing Cooperative (9 staff at one co-op office, 8 member school districts, about 14,000 students), workflow automation, very involved, established workflow, 2027-01-25 to 2027-12-13.

A purchasing cooperative for eight rural school districts approves requisitions eight different ways, and an auditor's letter says three districts can't prove who approved what. Pradeep maps the real paths from a year of exports, builds one approval chain with a table of site exceptions, notifications and evidence, and pilots it at the slowest district. A board delay, a split purchase, a fiscal-year cutover and a vendor handover to the co-op's managed IT firm follow.

Replay: 596 events, 572 calls; 561 native, 3 workaround, 13 gap, 19 outside 1NEON; 49 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Renee Lindqvist, Executive Director | admin | sponsor, decision_maker | Mon to Thu 7:30 to 4:00 at the co-op office in Rhinelander; Fridays she drives to a member district and reads on her phone in the car; reads whole threads on Sunday evening; signs up to $15,000, the board above that; away Jun 21 to 25 and Oct 11 to 15 |
| Marguerite Aho, Business Manager, Cooperative Office | editor | process_owner, stakeholder | Tue to Fri 8:00 to 4:30; closes the books on the last three working days of each month and does not answer then; out Apr 19 to 30 for surgery |
| Dwayne Kettleson, Purchasing Coordinator | editor | process_owner, tech_contact | Mon to Fri 7:00 to 3:30 at a two-monitor desk; visits districts on Wednesdays; types lowercase and short |
| Pilar Echevarria, Technology Coordinator (part-time) | editor | tech_contact, stakeholder | Mon to Thu 9:00 to 3:00; raises every ticket to Kestrel herself; asks about licences first; on leave Oct 11 to 22 |
| Hal Dombrowski, Business Manager, Pine Lake Area Schools | editor | stakeholder, process_owner | Mon to Fri 7:15 to 4:30 at the district office; loud on the phone, polite in writing; defends the local approval limit; district board meets the second Monday |
| Imogen Fairweather, Business Manager (part-time), Eagle Narrows School District | editor | stakeholder, process_owner | Tuesdays and Thursdays 8:00 to 3:00 only; the district has no business official the other days; phone off while she is in the classroom building |
| Cal Fenske, Director of Buildings and Grounds and acting business official, Cranberry Flats Schools | editor | stakeholder | In the buildings most of the day, reads on a phone at 6:30 am and after 4; approves by calling the secretary; gone Nov 20 to 28 for deer season |
| Naomi Ruhl, District Secretary and buyer, Tamarack Bay Schools | viewer | observer, stakeholder | Mon to Fri 7:30 to 3:30 on the front-office PC; submits most of her district's requisitions on paper or by phone |
| Bridget Quade, Board Treasurer (volunteer, retired CPA) | viewer | observer | Reads PDFs in the evening and answers by 9; the co-op board meets the fourth Thursday of the month |
| Ellis Vang, Consultant, Kestrel Managed IT | outside 1NEON | it_vendor | Not on 1NEON; runs the co-op's Microsoft 365 tenant from a ticket queue and changes the tenant only on Wednesday nights |
| Marlene Pruitt, Account Manager, Great Lakes Paper and Janitorial | outside 1NEON | supplier | Not on 1NEON; calls the co-op office Mondays and Thursdays about unpaid invoices |
| Fiona Kessler, Audit Senior, Schaefer and Kunz LLP | outside 1NEON | auditor | Not on 1NEON; works the co-op's fiscal-year audit in October and asks for samples by email |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons and evenings on a laptop; keeps each district's rules in a test of its own and writes the test before the rule |

## Sources

- **S1** [Accenture, case study](https://www.accenture.com/en/case-studies/about/turning-process-friction-into-flow) (large)
  1. "Attempting to understand those variances was difficult—not knowing where to look, how, why, and what was different."
  2. "Conversations with teams that influenced the differences often became subjective and emotional."
  3. "we detected 14,000 ways a requisition could pass through the system."
  4. "to address their unusually high 60-hour average requisition approval cycle time."
  5. "reduced the cycle time by 75 percent to just 15 hours."
  6. "track KPIs across 50 countries and 16 market units."
  7. "detect errors, outliers, delays, and non-compliance"
  8. "Implementing smart notifications to reduce manual effort and drive correct behavior"
  9. "invoices approved by the due date increased by 23 percent."

## Log

### Mon, Jan 25, 2027

- 9:52 AM Renee Lindqvist: Renee emails Pradeep after Ellis Vang at Kestrel gave her his name: eight districts, one purchasing policy, and an audit letter she can't answer. [S1:1]
- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:31 AM Pradeep Tathineni: After a short reply to Renee, Pradeep opens the organization before Thursday's call. `POST /orgs` "Northwoods Educational Purchasing Cooperative"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects` "One approval path for eight districts"

### Tue, Jan 26, 2027

- 7:41 AM Renee Lindqvist: Renee opens the invitation at her desk before an 8 o'clock call with a superintendent. `GET /me`
- 7:46 AM Renee Lindqvist: `GET /t/{org}/projects/{project:main}`
- 8:03 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items` "We buy for eight districts and can't say how any purchase got approved" [S1:1]
- 8:11 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The board wants an answer by its spring meeting. They don't want a new rule from me, they want to see that the rule works, and right now I would be handing t..."
- 8:31 AM Marguerite Aho: `GET /me`
- 8:42 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Here's what I can count. Last fiscal year the co-op processed 1,864 requisitions for the eight districts, and 38 percent of vendor invoices were paid after t..." [S1:4]
- 9:18 AM Dwayne Kettleson: `GET /me`
- 9:24 AM Dwayne Kettleson: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 9:26 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "requisitions reach me as paper, email, a google form, and a phone call from cal. i retype all of it into the po register. i have never once been told who app..."

### Wed, Jan 27, 2027

- 9:34 AM Pilar Echevarria: `GET /me`
- 9:49 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The co-op office is on Microsoft 365 and Kestrel runs the tenant. The districts are a mix: five are on Microsoft, two are on Google, and Eagle Narrows has bo..."
- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thanks all. Before I suggest anything I want to see what actually happened last year, not what each district believes happened. Dwayne, I'll ask for the expo..."

### Fri, Jan 29, 2027

- 1:00 PM Pradeep Tathineni: Pradeep, Renee and Marguerite talk for 70 minutes by video: eight districts, an October audit letter, a fiscal year that starts July 1, and a board that meets on the fourth Thursday.

### Mon, Feb 1, 2027

- 12:12 PM Pradeep Tathineni: `GET /me`
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What happens between a teacher's requisition and a purchase order at each district?" [S1:1]
- 12:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "LedgerLine, fund accounting at all eight districts and the co-op"
- 12:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The co-op PO register, one Excel workbook on Dwayne's desktop"
- 12:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Microsoft 365 tenant for the co-op, administered by Kestrel Managed IT"
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eight different requisition forms"
- 1:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Twelve months of requisitions and POs from each district, names and vendor bank details removed"
- 1:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Co-op purchasing policy, each district's board policies, and last October's audit letter"

### Tue, Feb 2, 2027

- 8:06 AM Dwayne Kettleson: `GET /me`
- 8:09 AM Dwayne Kettleson: `GET /t/{org}/projects/{project:main}/items/{item:frexp}/comments`
- 8:38 AM Dwayne Kettleson: `POST /t/{org}/docs` "pinelake-reqs-fy26.csv"
- 8:39 AM Dwayne Kettleson: `POST /t/{org}/docs/{doc:pine}/done?p={project:main}`
- 8:52 AM Dwayne Kettleson: `POST /t/{org}/docs` "loonriver-reqs-fy25.csv"
- 8:53 AM Dwayne Kettleson: `POST /t/{org}/docs/{doc:loon}/done?p={project:main}`
- 9:20 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:frexp}/comments` "pine lake and loon river are in. 3 more by friday. one thing, loon river's came out of ledgerline with a fy25 stamp, they pulled the wrong year and i didnt c..."
- 11:34 AM Pradeep Tathineni: `GET /me`
- 11:41 AM Pradeep Tathineni: Pradeep opens the Loon River file, sees every date is from July 2024 to June 2025, and takes it off the project so nobody counts it. `DELETE /t/{org}/docs/{doc:loon}?p={project:main}`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:frexp}/comments` "Thanks Dwayne. I took the Loon River file off because it covers fiscal 2025. Could you ask them for July 2025 to January 2027 instead, same columns?"

### Wed, Feb 3, 2027

- 8:18 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/stream` "Pradeep, the business managers at Pine Lake, Eagle Narrows and Cranberry Flats should be able to see this and tell you where you have it wrong. Can they have..."
- 11:15 AM Pradeep Tathineni: `GET /me`
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Invited. A heads-up for everyone: anyone with an account on this project can open every item and file on it, so a finding about one district is visible to al..."
- 11:49 AM Pradeep Tathineni: Pradeep wants the findings for each district visible only to that district's own manager. 1NEON gives everyone on a project the same view, so he writes the findings in neutral words. **(gap)** Everyone invited to a project sees every item, comment and file. The cooperative's districts compete for the same shared contracts and don't want each other reading their late-requisition lists..

### Thu, Feb 4, 2027

- 6:36 AM Cal Fenske: Cal opens the invitation on his phone at 6:30 in the bus garage, before the buses leave. `GET /me`
- 7:24 AM Hal Dombrowski: `GET /me`
- 8:07 AM Imogen Fairweather: Imogen is in the district office on a Thursday, her second day of the week, with 14 emails waiting from Monday. `GET /me`
- 8:16 AM Imogen Fairweather: `GET /t/{org}/projects/{project:main}/items/{item:flow}/comments`
- 8:21 AM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "I'm in this office Tuesdays and Thursdays. A requisition that comes in on a Wednesday afternoon sits until I'm back, and everyone here knows it. I don't thin..." [S1:4]
- 7:20 PM Bridget Quade: Bridget reads the invitation after supper and before the evening news. `GET /me`

### Fri, Feb 5, 2027

- 7:52 AM Naomi Ruhl: `GET /me`
- 8:12 AM Dwayne Kettleson: `POST /t/{org}/docs` "stonyridge-reqs-2025-26.xlsx"
- 8:13 AM Dwayne Kettleson: `POST /t/{org}/docs/{doc:stony}/done?p={project:main}`
- 8:31 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:frexp}/comments` "stony ridge is up. fyi the second tab is their vendor list and i think it has bank routing numbers, they sent it as is. i didnt open it"
- 11:22 AM Pradeep Tathineni: `GET /me`
- 11:26 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:stony}?p={project:main}`
- 11:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 11:44 AM Pradeep Tathineni: Pradeep wants the file gone for good, not waiting in the trash for its retention period, because it holds routing numbers anyone on this project could reach. **(gap)** A deleted file stays recoverable in the trash for its retention period, and the people on the project can't tell it is still there..
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:frexp}/comments` "Dwayne, you did the right thing telling me. I've removed the file and marked this project as holding payment details so it's treated carefully from here. Ple..."

### Mon, Feb 8, 2027

- 8:40 AM Hal Dombrowski: `GET /t/{org}/projects/{project:main}/items/{item:flow}/comments`
- 12:30 PM Pradeep Tathineni: Pradeep and Hal talk for 50 minutes. Hal says two other districts can't be trusted with approvals, and Pine Lake won't ask the co-op to sign off on a box of copy paper. It gets loud twice. [S1:2]
- 1:21 PM Hal Dombrowski: `GET /t/{org}/projects/{project:main}/items/{item:flow}/comments`
- 1:25 PM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "To be clear after the call: Pine Lake approves anything under $2,500 locally and always has. We're also the district whose requisitions are not late. I won't..." [S1:2]

### Tue, Feb 9, 2027

- 12:15 PM Pradeep Tathineni: Pradeep calls Imogen at her desk in Eagle Narrows for 35 minutes and has her walk through one boiler repair requisition from the principal's first email.

### Wed, Feb 10, 2027

- 6:48 AM Pradeep Tathineni: At 6:50 Cal answers from the bus garage: he approves by phone call to the school secretary, who writes it in a notebook. He says the talk of his district being slow is unfair. [S1:2]
- 7:07 AM Cal Fenske: `GET /t/{org}/projects/{project:main}/items/{item:flow}/comments`
- 7:10 AM Cal Fenske: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "After our call I checked and the notebook has the date of every approval since 2019. It's on paper, but it isn't missing. I just never thought an auditor wou..."

### Thu, Feb 11, 2027

- 9:12 AM Naomi Ruhl: `GET /me`
- 9:16 AM Naomi Ruhl: `GET /t/{org}/projects/{project:main}/items/{item:flow}/comments`
- 9:20 AM Naomi Ruhl: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "Our requisitions are a carbon-copy pad. The principal signs the top copy, I put the yellow one in the school mail to Dwayne, and on a snow day it can sit for..."
- 11:41 AM Pradeep Tathineni: `GET /me`
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pine Lake: a Google Form to Hal's inbox, and a reply that says ok"
- 12:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eagle Narrows: an Excel sheet by email, approved on Tuesdays and Thursdays"
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cranberry Flats: Cal's phone call and a secretary's notebook"
- 12:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tamarack Bay: a carbon-copy pad signed by the principal"

### Fri, Feb 12, 2027

- 8:05 AM Dwayne Kettleson: `GET /me`
- 8:21 AM Dwayne Kettleson: `POST /t/{org}/docs` "stonyridge-vendors-removed.csv"
- 8:22 AM Dwayne Kettleson: `POST /t/{org}/docs/{doc:stony2}/done?p={project:main}`
- 8:30 AM Dwayne Kettleson: `POST /t/{org}/docs` "loonriver-reqs-fy26.csv"
- 8:31 AM Dwayne Kettleson: `POST /t/{org}/docs/{doc:loon2}/done?p={project:main}`
- 8:44 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:frexp}/comments` "loon river fy26 and stony ridge without the bank tab are both in. birch hollow, sugarbush and eagle narrows came in the mail as one zip, ill upload each monday"

### Tue, Feb 16, 2027

- 9:05 AM Dwayne Kettleson: `GET /me`
- 9:17 AM Dwayne Kettleson: `POST /t/{org}/docs` "birchhollow-sugarbush-eaglenarrows-exports.zip"
- 9:18 AM Dwayne Kettleson: `POST /t/{org}/docs/{doc:zip}/done?p={project:main}`
- 9:40 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:frexp}/comments` "zip is in. tamarack bay and cranberry flats dont have exports, theirs is paper and a notebook. naomi can photograph the pad pages and cal says he will read m..."
- 11:10 AM Pradeep Tathineni: `GET /me`
- 6:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six exports cleaned into one table, each requisition's approvers put in order and counted by sequence" [S1:3]

### Wed, Feb 17, 2027

- 12:35 PM Pradeep Tathineni: `POST /t/{org}/docs` "approval-paths-by-district.xlsx" [S1:3]
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:paths}/done?p={project:main}`
- 12:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "First pass over 1,519 requisitions from the six districts that sent exports. I count 131 different sequences of who approved what, and 27 of them were used e..." [S1:3]
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "The time from a requisition being written to the last approval, in hours on the clock: Pine Lake 14.9, Loon River 19.8, Birch Hollow 21.3, Sugarbush 29.0, St..." [S1:4]

### Thu, Feb 18, 2027

- 8:02 AM Naomi Ruhl: `GET /me`
- 8:15 AM Naomi Ruhl: `POST /t/{org}/docs` "tamarack-pad-pages-photos.pdf"
- 8:16 AM Naomi Ruhl: `POST /t/{org}/docs/{doc:pad}/done?p={project:main}`
- 8:24 AM Naomi Ruhl: `GET /t/{org}/projects/{project:main}/items/{item:atb}/comments`
- 8:27 AM Naomi Ruhl: `POST /t/{org}/projects/{project:main}/items/{item:atb}/comments` "That's the whole pad from last July to now, 85 pages. The ones with a coffee ring are the October order the audit letter asked about, the principal initialed..."

### Fri, Feb 19, 2027

- 9:44 AM Dwayne Kettleson: `GET /me`
- 10:31 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:acf}/comments` "cal read me the notebook for 40 minutes. 260 lines, every one has a date and an amount, 19 have a second name beside cal's. i typed it into a sheet and sent ..."

### Mon, Feb 22, 2027

- 11:20 AM Pradeep Tathineni: `GET /me`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cranberry Flats notebook and Tamarack Bay pad typed into the table, all eight districts counted again" [S1:3]
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "All eight districts, 1,864 requisitions: 143 different approval sequences. Cranberry Flats averages 41.4 hours and Tamarack Bay 47.2, so the co-op as a whole..." [S1:4]

### Tue, Feb 23, 2027

- 8:20 AM Imogen Fairweather: `GET /me`
- 8:31 AM Imogen Fairweather: `GET /t/{org}/projects/{project:main}/items/{item:flow}/comments`
- 8:48 AM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "I'm not shocked by 60 hours, but I'd rather the other seven districts didn't read it with my name on it. Can the Eagle Narrows part be kept to me and the co-..."
- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "Fair, Imogen. I can't hide one comment from the other people on this project yet, so from now on the district numbers go in a workbook only the co-op office ..." (workaround) 1NEON can't show one district's findings only to that district, so Pradeep keeps district numbers in a file the co-op office holds and writes only causes on the shared page..

### Wed, Feb 24, 2027

- 9:10 AM Marguerite Aho: `GET /me`
- 9:19 AM Marguerite Aho: `POST /t/{org}/docs` "audit-management-letter-oct-2026.pdf"
- 9:20 AM Marguerite Aho: `POST /t/{org}/docs/{doc:letter}/done?p={project:main}`
- 9:34 AM Marguerite Aho: `POST /t/{org}/docs` "coop-purchasing-policy-2023.pdf"
- 9:35 AM Marguerite Aho: `POST /t/{org}/docs/{doc:policy}/done?p={project:main}`
- 9:44 AM Marguerite Aho: `GET /t/{org}/projects/{project:main}/items/{item:frpol}/comments`
- 9:48 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:frpol}/comments` "The letter names three districts whose files had no evidence of approval. The policy itself says three quotes over $10,000 and board approval over $50,000, b..." [S1:7]

### Thu, Feb 25, 2027

- 5:30 PM Bridget Quade: The co-op board meets in the evening. Renee tells it a consultant is mapping the approvals and will bring options in March.
- 8:14 PM Bridget Quade: `GET /me`
- 8:18 PM Bridget Quade: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 8:22 PM Bridget Quade: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Board's view from tonight: nobody objected to the idea, three of them asked if it costs more than a part-time hire. Please give me the price in a form I can ..."

### Fri, Feb 26, 2027

- 11:02 AM Pradeep Tathineni: `GET /me`
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The fiscal year starts July 1 and the chart of accounts resets that day"
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The co-op's own policy: three quotes over $10,000, board approval over $50,000"
- 11:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each district board owns its own local policy and the co-op can't take a limit away"
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No changes to a district's tenant between August 23 and September 3"
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every requisition is approved by someone whose authority is on one list"
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dollar limits and approvers live in one table, and a district edits only its own rows"
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "An approver who is away has a named delegate for named dates"
- 12:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A reminder at 24 hours and a nudge to the delegate at 48, in plain words" [S1:8]
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The flow flags what looks wrong: missing quotes, odd amounts, repeated vendors, late approvals" [S1:7]
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each approval records who, when, what amount and which rule"
- 1:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A business manager sees their own district's requisitions and none of the others"
- 1:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Districts keep approving by email and phone, and the flow becomes a second record nobody trusts"
- 1:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A delegate or an approver approves their own requisition"
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "July 1 and the opening of school land on the same weeks as the rollout"
- 2:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The platform asks for licences nobody budgeted"
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The approval record can be edited by the people it is about" [S1:7]

### Mon, Mar 1, 2027

- 11:08 AM Pradeep Tathineni: `GET /me`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours from a requisition being written to its last approval, across all eight districts" [S1:6]
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The same measure at the slowest district, Eagle Narrows" [S1:5]
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Share of vendor invoices approved by their due date" [S1:9]
- 12:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Requisitions with a complete approval record: who, when, amount and rule"
- 12:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Different approval sequences in use across the districts" [S1:3]

### Tue, Mar 2, 2027

- 8:22 AM Hal Dombrowski: `GET /me`
- 8:30 AM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:rq2}/comments` "A table I can edit for my own rows I can live with. What I won't live with is a flow that sends my department heads to the co-op for a $400 order, so please ..."
- 9:05 AM Cal Fenske: `GET /me`
- 9:08 AM Cal Fenske: `GET /t/{org}/projects/{project:main}/items/{item:rq3}/comments`
- 9:11 AM Cal Fenske: `POST /t/{org}/projects/{project:main}/items/{item:rq3}/comments` "I'm in a ladder or a boiler room until 4 most days. If the approval has to be a button on a phone I can do that at the bus garage, but I can't sit at a screen."
- 9:40 AM Imogen Fairweather: `GET /me`
- 9:44 AM Imogen Fairweather: `GET /t/{org}/projects/{project:main}/items/{item:rq3}/comments`
- 9:47 AM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:rq3}/comments` "This is the one I'd say yes to first. Our superintendent can approve while I'm out, but nobody has ever written that down, so I've been afraid to hand it to ..."

### Wed, Mar 3, 2027

- 8:35 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:rq1}/comments` "if there is one list i can finally stop guessing. right now i call the district when a name i dont know shows up, about once a week"
- 11:58 AM Pradeep Tathineni: `GET /me`
- 12:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rq2}/comments` "Hal, here's how it works: your department head submits, the table says that under $2,500 at Pine Lake the department head's own approval is the whole chain, ..."
- 12:25 PM Pradeep Tathineni: `POST /t/{org}/events` "Marguerite out for surgery"

### Thu, Mar 4, 2027

- 8:44 AM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:rq2}/comments` "Good. A copy for the register, and no wait. I'll stop writing to Renee about this until I see the first draft."
- 4:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:flow}` [S1:1]
- 4:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six constraints and requirements, five risks, five metrics written up with each district's rules in mind"

### Fri, Mar 5, 2027

- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, March 5: eight districts mapped, one outlier, three options next week"

### Mon, Mar 8, 2027

- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: one approval chain, the exceptions table, delegates and reminders, at all eight districts" [S1:7]
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Option A, plus the record the auditor reads, a dashboard for every district, and the flags" [S1:6]
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Pine Lake and Eagle Narrows only, at an hourly rate, and stop to decide"
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Mar 9, 2027

- 12:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`

### Thu, Mar 11, 2027

- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Sun, Mar 14, 2027

- 6:48 PM Renee Lindqvist: Renee reads the whole proposal on Sunday evening, as she does every week, with the dishes still in the sink. `GET /me`
- 6:59 PM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I'm leaning toward B because of the audit letter, but the board will ask why it is $17,000 more than A. I need one sentence for that which doesn't have the w..."

### Mon, Mar 15, 2027

- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Try this: A makes approvals faster. B also keeps the proof the auditor asked for and shows the board, month by month, whether the waiting has actually gone d..."

### Tue, Mar 16, 2027

- 9:55 AM Marguerite Aho: `GET /me`
- 9:57 AM Marguerite Aho: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 10:02 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Two money questions. Is the Power Automate seat per person or per flow, and who owns the licence if Pradeep stops? I don't want to find out in September that..."
- 11:20 AM Pilar Echevarria: `GET /me`
- 11:29 AM Pilar Echevarria: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 11:34 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I asked Kestrel. The seat is per person who owns or runs a flow, about $15 a month each, and every flow should be owned by a co-op account, never a personal ..."
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Per person who runs the flow, as Pilar says, and everything is built under a co-op account from the first day so there's nothing of mine to be left behind. T..."

### Wed, Mar 17, 2027

- 9:15 AM Hal Dombrowski: `GET /me`
- 9:22 AM Hal Dombrowski: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 9:26 AM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "If Pine Lake is a pilot district I want to choose the week it starts, not have it picked for me, and no go-live during state testing. Our dashboards should s..."

### Thu, Mar 18, 2027

- 12:44 PM Pradeep Tathineni: Rereading the options, Pradeep sees that the first line of Option B promised all eight districts by July 1, a date that can't hold with a two-district pilot and a fiscal-year reset on the same day.
- 12:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 1:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Correction to something I wrote on March 9: an earlier version of B said all eight districts live by July 1. That was wrong. The real order is two districts ..."
- 1:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Fri, Mar 19, 2027

- 8:30 AM Bridget Quade: `GET /me`
- 8:40 AM Bridget Quade: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 8:44 AM Bridget Quade: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I read B as a CPA would. My concern is the evidence store: who can write to it, who can delete from it, and can I show an auditor that nobody changed a line ..."
- 1:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Bridget, in the design the flow writes to the store and cannot read it back to change it. Only Marguerite and Kestrel can open it, deletion is switched off, ..." [S1:7]

### Mon, Mar 22, 2027

- 10:31 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/stream` "I'm taking B to the board on Thursday the 25th, with Marguerite beside me. If there are questions you can answer in two lines, please put them here by Wednes..."

### Tue, Mar 23, 2027

- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Two lines for the board: B costs $58,400 for a fixed scope and the co-op doesn't owe more unless it signs a change in writing. If the board stops after the p..."

### Fri, Mar 26, 2027

- 8:48 AM Renee Lindqvist: A freezing-rain storm closed Highway 47 on Thursday evening; only three of seven board members reached Rhinelander, and the vote was moved to a special meeting on April 8. `GET /me`
- 8:55 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/stream` "No quorum last night. The ice closed Highway 47 and we had three of seven. The special meeting is Thursday April 8 at 6:00 and I'll tell you the minute I know."
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Thu, Apr 1, 2027

- 9:12 AM Marguerite Aho: `GET /me`
- 9:25 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I'm out from April 19 for two weeks. If the board says yes on the 8th, I'd like the table of limits and approvers settled before I go, because I'm the only o..."

### Thu, Apr 8, 2027

- 7:12 PM Renee Lindqvist: The board votes at 6:00 pm. Six of seven are present, and the motion to engage Pradeep on Option B at $58,400 passes six to one.
- 7:41 PM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/stream` "The board approved B, six to one, with a request for a status at each quarterly meeting. I'll sign Monday after Marguerite files the resolution."

### Mon, Apr 12, 2027

- 8:12 AM Renee Lindqvist: `GET /t/{org}/projects/{project:main}/contract`
- 8:20 AM Renee Lindqvist: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:34 AM Renee Lindqvist: `POST /t/{org}/agreement/sign`
- 8:49 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 9:02 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed, with the board's resolution number 21-04 in the minutes Marguerite is attaching. Please start with the table, since she's out from the 19th."
- 12:18 PM Pradeep Tathineni: `GET /me`
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 12:38 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Pine Lake"
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Eagle Narrows"
- 1:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Cranberry Flats"
- 1:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Tamarack Bay"
- 1:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Birch Hollow"
- 1:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Loon River"
- 1:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Sugarbush"
- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Stony Ridge"
- 1:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Approval rule"
- 1:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Evidence"
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Board"
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "One path and the table"
- 1:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Form, flow and reminders"
- 1:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Pilot at Pine Lake and Eagle Narrows"
- 1:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "New fiscal year and the other six districts"
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Status boards, flags and the invoice watch"
- 2:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Handover to Kestrel Managed IT"
- 2:08 PM Pradeep Tathineni: The real plan has the build running a week into the pilot and the dashboards starting while the last districts go live. The parts have to follow each other, so the overlap goes into the task dates. **(gap)** Parts can't overlap, so a plan where build, pilot and rollout run side by side has to be flattened into a line..
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "One approval path and an exceptions table every district has signed"
- 2:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "A requisition flow that routes, reminds and escalates at all eight districts"
- 2:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "A status board for each district and one for the co-op"
- 2:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "An approval record the auditor can open for any month"
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "A runbook Kestrel and the co-op office have each used to fix something"

### Tue, Apr 13, 2027

- 12:12 PM Pradeep Tathineni: `GET /me`
- 12:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the chain on one page: requester, approver, delegate, and what happens at each dollar line"
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the exceptions table: one row per district for limit, approver, delegate and dates"
- 12:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kestrel: a co-op account to own every flow, a Power Automate environment, consent for the Teams and Outlook connectors"
- 1:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One requisition form that works on a phone, a front-office PC and a paper-to-keyed route"
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The chain flow: a new requisition finds its approver in the table and asks by Teams and by email" [S1:8]
- 1:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Delegates: an approver who is away hands the request to a named person for named dates"
- 1:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A reminder after a day and a nudge to the delegate after two" [S1:8]
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A purchase order is issued only from an approved record, and Dwayne's register fills itself"
- 1:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 2:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Wed, Apr 14, 2027

- 10:20 AM Pilar Echevarria: `GET /me`
- 10:30 AM Pilar Echevarria: `GET /t/{org}/projects/{project:main}/items/{item:tkest}/comments`
- 10:34 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:tkest}/comments` "Ticket is in with Kestrel as KMI-4471. Ellis's next windows are April 21 and 28, and he says the change advisory form needs Renee's name on it because it add..."
- 10:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tkest}`

### Thu, Apr 15, 2027

- 2:18 PM Marguerite Aho: `GET /me`
- 2:33 PM Marguerite Aho: `POST /t/{org}/docs` "district-limits-from-board-minutes.xlsx"
- 2:34 PM Marguerite Aho: `POST /t/{org}/docs/{doc:limits}/done?p={project:main}`
- 2:43 PM Marguerite Aho: `GET /t/{org}/projects/{project:main}/items/{item:ttable}/comments`
- 2:47 PM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:ttable}/comments` "All eight rows are in, from the board minutes I could find. Loon River's board voted $5,000 for the superintendent and I typed $7,500 from memory, so please ..."

### Fri, Apr 16, 2027

- 3:34 PM Marguerite Aho: On her last Friday before leave Marguerite has the board treasurer countersign the deposit check, and drops it in the mail to Pradeep on her way home.

### Wed, Apr 21, 2027

- 9:48 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:tkest}/comments` "Last night's window went to an emergency firewall change at another Kestrel client, so ours slides to Wednesday the 28th. I've given Ellis Renee's name for t..."
- 12:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tkest}`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The chain on one page, run against 40 requisitions from the exports to see where each lands"
- 5:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tchain}`

### Thu, Apr 22, 2027

- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Fri, Apr 23, 2027

- 1:05 PM Pradeep Tathineni: `POST /t/{org}/docs` "one-approval-path-draft-1.pdf"
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:chain}/done?p={project:main}`
- 1:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Draft 1 of the path is attached: a requester asks, the person in that district's row approves, anything over $10,000 needs three quotes, anything over $15,00..."

### Thu, Apr 29, 2027

- 9:12 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:tkest}/comments` "Ellis did it overnight. There is now an account called approvals@ that owns the flows, an environment named Northwoods Production, and the connectors for Tea..."
- 1:02 PM Pradeep Tathineni: Pradeep takes eight district representatives through the chain on a 75-minute video call. Hal gets his $2,500 row, Cal asks for a button he can tap on his phone, and nobody raises their voice. [S1:2]
- 2:24 PM Imogen Fairweather: `GET /t/{org}/projects/{project:main}/items/{item:tf2}/comments`
- 2:28 PM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:tf2}/comments` "Our superintendent, Dale Bergstrom, would be my delegate for Monday, Wednesday and Friday, every week. Please set it as a standing delegate, not something I ..."
- 3:37 PM Cal Fenske: `GET /t/{org}/projects/{project:main}/items/{item:tf1}/comments`
- 3:41 PM Cal Fenske: `POST /t/{org}/projects/{project:main}/items/{item:tf1}/comments` "Fine with me if it's a button on my phone and the secretary can see I pressed it. I'm not typing a reason every time. The notebook can stop the day this works."
- 4:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tkest}`
- 4:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Power Automate per-user seats for the three people who own or run a flow"

### Fri, Apr 30, 2027

- 12:08 PM Pradeep Tathineni: `GET /me`
- 12:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pine Lake's row: department heads to $2,500, then Hal" (workaround) A district's yes to its own row is recorded as a sign-off item that someone closes by hand, with no amount, no signer and no stamp..
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eagle Narrows: Imogen on Tuesdays and Thursdays, Dale Bergstrom on the other three days"
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cranberry Flats: Cal approves on a button, the secretary sees it"
- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tamarack Bay: the principal signs the pad, Dwayne keys the photo"
- 12:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Birch Hollow's two sequential approvers collapse to the larger one above $1,000"
- 1:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Loon River: the superintendent to $5,000, board policy 6.4"
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sugarbush: email chain replaced by the form, the principal keeps $1,500"
- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stony Ridge: needs a vote of its own board before the row is final"

### Mon, May 3, 2027

- 8:28 AM Hal Dombrowski: `GET /me`
- 8:31 AM Hal Dombrowski: `GET /t/{org}/projects/{project:main}/items/{item:sopl}/comments`
- 8:35 AM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:sopl}/comments` "The row is right: $2,500 at department heads, then me. Done on my side, and I'll say again that this is the first time one of these projects asked what we ha..."
- 8:36 AM Hal Dombrowski: `PATCH /t/{org}/projects/{project:main}/items/{item:sopl}`

### Tue, May 4, 2027

- 9:15 AM Imogen Fairweather: `GET /me`
- 9:24 AM Imogen Fairweather: `PATCH /t/{org}/projects/{project:main}/items/{item:soen}`
- 9:27 AM Imogen Fairweather: `GET /t/{org}/projects/{project:main}/items/{item:soen}/comments`
- 9:31 AM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:soen}/comments` "Dale has agreed and told his assistant. If he is in a board meeting he can't approve either, so I'd like one more name after him for the very urgent ones."
- 1:55 PM Marguerite Aho: `GET /me`

### Wed, May 5, 2027

- 8:40 AM Cal Fenske: `POST /t/{org}/projects/{project:main}/items/{item:socf}/comments` "Row is right. My only request is that the secretary, Debbie, gets a copy when I approve, so she stops asking me twice."
- 8:41 AM Cal Fenske: `PATCH /t/{org}/projects/{project:main}/items/{item:socf}`
- 10:14 AM Pilar Echevarria: `PATCH /t/{org}/projects/{project:main}/items/{item:pur1}`

### Thu, May 6, 2027

- 9:22 AM Dwayne Kettleson: `GET /me`
- 9:32 AM Dwayne Kettleson: `GET /t/{org}/projects/{project:main}/items/{item:solr}/comments`
- 9:36 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:solr}/comments` "loon river called back. board policy 6.4 says $5,000 for the superintendent, same as the minutes. their business manager is fine with the row once its fixed ..."
- 9:41 AM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:solr}`
- 9:52 AM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:sosb}`
- 10:03 AM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:sobh}`
- 10:08 AM Naomi Ruhl: `GET /t/{org}/projects/{project:main}/items/{item:sotb}/comments`
- 10:12 AM Naomi Ruhl: `POST /t/{org}/projects/{project:main}/items/{item:sotb}/comments` "My principal read it and said yes, and I'm fine with Dwayne keying the photo. Please tell the sub who covers me if the pad copy is ever unreadable."
- 10:20 AM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:sotb}`
- 12:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eight rows of the exceptions table finished, Loon River corrected to $5,000, form fields drawn up"

### Tue, May 11, 2027

- 9:08 AM Dwayne Kettleson: `GET /me`
- 9:19 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:sosr}/comments` "stony ridge board voted last night, 5 to 0. principal to $2,000, business manager above that. i heard it from their clerk this morning and she is sending the..."
- 9:20 AM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:sosr}`
- 12:30 PM Pradeep Tathineni: `GET /me`
- 12:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ttable}`
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "All eight districts have signed their row of the exceptions table"
- 1:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`

### Wed, May 12, 2027

- 1:44 PM Pradeep Tathineni: `GET /me`
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Requisition form drawn on a phone and a front-office PC, account field changed to a pick list after Stony Ridge's fund codes broke the first version"
- 2:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tform}`

### Tue, May 18, 2027

- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The approval record: every decision copied to a store the approvers can't open, with a hash" [S1:7]
- 12:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Budget account lookup table that Marguerite edits, so the July 1 reset never touches the rules"
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Test plan with Dwayne's name on it before any real requisition touches the flow"
- 1:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Check 1: a $400 Pine Lake requisition is approved by its department head alone"
- 1:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Check 2: $11,200 with two quotes is flagged to the co-op office, not silently passed" [S1:7]
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Check 3: Imogen's Wednesday request goes to her delegate and the record shows who acted as whom"
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Check 4: a requester who is also the approver is routed to the next name up"
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Check 5: one reminder after a day, one nudge to the delegate after two, never a pile" [S1:8]
- 1:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Check 6: a requisition withdrawn halfway stops every later message and leaves its record"

### Wed, May 19, 2027

- 9:28 AM Marguerite Aho: `GET /me`
- 9:40 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:tacct}/comments` "I can have the new strings in by Friday June 11, but the state's file doesn't give me the final chart until the second week of June. If the lookup table has ..."

### Thu, May 20, 2027

- 10:12 AM Imogen Fairweather: `GET /me`
- 10:23 AM Imogen Fairweather: `GET /t/{org}/projects/{project:main}/items/{item:tform}/comments`
- 10:27 AM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:tform}/comments` "I tried the form on the office computer. It works, but it asks me for the vendor's phone number, and our staff don't know it. Can that be optional?"
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tform}/comments` "Done, Imogen. Phone number is optional now, and it fills in from the vendor list when the vendor is one the co-op already knows."

### Fri, May 21, 2027

- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Flow 1 built under approvals@: the table lookup, the Teams card with two buttons, the email twin"

### Tue, May 25, 2027

- 12:08 PM Pradeep Tathineni: `GET /me`
- 12:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tt1}`
- 12:53 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tt2}`

### Wed, May 26, 2027

- 1:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tt3}`
- 1:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tt4}`

### Thu, May 27, 2027

- 12:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tt5}` [S1:8]
- 1:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tt6}`

### Fri, May 28, 2027

- 9:30 AM Dwayne Kettleson: `GET /me`
- 9:52 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:ttest}/comments` "read all six results. i would not have thought to try check 4, so i tried it myself with my own name on both ends and it went to the next person up. signing it"
- 9:53 AM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:ttest}`

### Tue, Jun 1, 2027

- 12:15 PM Pradeep Tathineni: `GET /me`
- 12:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tf1}`
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/views` "Eagle Narrows: open work by due date"

### Wed, Jun 2, 2027

- 12:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tf2}`

### Thu, Jun 3, 2027

- 1:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tstore}`
- 1:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Flows 2, 3 and 4 and the approval store, with the six checks run twice on the copy"

### Fri, Jun 4, 2027

- 12:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tf3}`
- 12:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tf4}`

### Mon, Jun 7, 2027

- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Pine Lake and Eagle Narrows are live on the new form as of this morning. Every requisition at those two districts goes through the chain; the other six carry..."

### Tue, Jun 8, 2027

- 9:41 AM Imogen Fairweather: `GET /me`
- 9:52 AM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items` "Nine identical Teams messages for one $620 requisition, between 8:05 and 8:40" [S1:8]
- 10:26 AM Hal Dombrowski: `GET /t/{org}/projects/{project:main}/items/{item:out1}/comments`
- 10:30 AM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:out1}/comments` "We had no repeats at Pine Lake all morning, so whatever it is, it's something at Eagle Narrows. Still, one message per requisition is the whole promise and I..."
- 12:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:out1}/comments` "My mistake. The reminder ran its check every five minutes instead of once an hour, because the test copy's minute setting was still on the live table for Eag..." [S1:8]
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Duplicate Teams cards: reminder interval corrected on the live row, one-send rule added, headphone requisition checked by hand"
- 1:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:out1}`

### Wed, Jun 9, 2027

- 8:05 AM Dwayne Kettleson: `GET /me`
- 8:11 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:ttest}/comments` "morning list: 9 requisitions since yesterday, 7 approved, 2 waiting. pine lake 6 of 6 done under 10 hours. eagle narrows has 2 waiting on dale and both are f..." [S1:6]

### Thu, Jun 10, 2027

- 8:03 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items` "Dale Bergstrom approved his own $410 requisition at Eagle Narrows on Wednesday"
- 12:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:out2}/comments` "Found it. The check compares email addresses, and Dale's requisition came from d.bergstrom@ while the table has dbergstrom@, an alias for the same mailbox. I..." [S1:7]
- 2:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rk2}`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Self-approval by alias: check moved to account IDs, all 41 pilot requisitions replayed, two more alias cases found and held"
- 2:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:out2}/comments` "Replayed all 41. Dale's was the only one that went through; two others, from the Pine Lake art room and the Eagle Narrows library, were caught and sent to th..."
- 2:41 PM Imogen Fairweather: `GET /me`
- 2:44 PM Imogen Fairweather: `GET /t/{org}/projects/{project:main}/items/{item:out2}/comments`
- 2:48 PM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:out2}/comments` "I read the record. The camera is fine and I've told Dale not to approve anything he asks for, even when the system lets him. Thank you for telling me the num..."
- 2:49 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:out2}`

### Mon, Jun 14, 2027

- 12:18 PM Pradeep Tathineni: `GET /me`
- 12:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two weeks at Pine Lake and Eagle Narrows with no repeat message, no self-approval and nothing stuck"
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A second delegate behind the first, and each district enters its own away dates"
- 12:52 PM Renee Lindqvist: `POST /t/{org}/events` "Renee away, family trip"

### Wed, Jun 16, 2027

- 8:12 AM Renee Lindqvist: `GET /me`
- 8:20 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "This is what the pilot was for. It's under my $15,000 line and I'm gone from Monday, so I'm agreeing now rather than leaving it hanging." [S1:5]
- 8:22 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Thu, Jun 17, 2027

- 11:35 AM Dwayne Kettleson: `GET /me`
- 11:44 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:ttest}/comments` "ten days in. eagle narrows average so far is 22.4 hours, down from 60. pine lake 9.1. the long ones are all a wednesday where dale was in a meeting and had n..." [S1:5]
- 1:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second delegate and district-entered away dates built, tested with a chain of two names, both away"

### Tue, Jun 22, 2027

- 9:30 AM Imogen Fairweather: `GET /me`
- 9:37 AM Imogen Fairweather: `GET /t/{org}/projects/{project:main}/items/{item:chg1}/comments`
- 9:41 AM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "I entered my own away dates for July by myself this morning. It took two minutes and no email to Marguerite. Dale's second name is the assistant superintende..."

### Wed, Jun 23, 2027

- 12:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`

### Fri, Jun 25, 2027

- 12:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:men}` [S1:5]
- 12:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mall}`
- 12:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}`

### Mon, Jun 28, 2027

- 12:14 PM Pradeep Tathineni: `GET /me`
- 12:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`

### Tue, Jun 29, 2027

- 10:22 AM Marguerite Aho: `GET /me`
- 10:36 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:tacct}/comments` "The state sent the final chart of accounts at 4 pm yesterday, a week late. I typed the new strings into the table last night, 214 of them, and read them agai..."
- 10:37 AM Marguerite Aho: `PATCH /t/{org}/projects/{project:main}/items/{item:tacct}`

### Fri, Jul 2, 2027

- 9:05 AM Dwayne Kettleson: `GET /me`
- 9:19 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items` "19 requisitions since Thursday are stuck on 'account not found' at the two pilot districts"
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:out3}/comments` "Two things. The lookup table is missing 11 strings for fund 22, which is data Marguerite can add in minutes. And the chain should never stop quietly: it has ..."
- 12:44 PM Marguerite Aho: `GET /t/{org}/projects/{project:main}/items/{item:out3}/comments`
- 12:48 PM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:out3}/comments` "Fund 22 is my miss, the state's file lists it in a separate tab and I didn't see it. Adding the 11 now and I'll recheck the other tabs line by line this afte..."
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Unknown accounts now stop with a message to the requester and Dwayne; 19 requisitions released after Marguerite's fix"
- 2:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:out3}`

### Tue, Jul 6, 2027

- 12:10 PM Pradeep Tathineni: `GET /me`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/views` "Blocked or waiting, by district"
- 12:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Birch Hollow goes live: Dwayne trains the principal and the business office on Monday July 12"
- 12:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Loon River goes live on the form with the superintendent's $5,000 row"
- 12:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sugarbush replaces its email thread with the form, wave two, Monday August 2"
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stony Ridge, the first week with a $2,000 principal row its board voted"
- 1:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cranberry Flats: Cal's phone button, a copy to Debbie, and the notebook retired on August 9"
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tamarack Bay: the pad stays, Dwayne keys the photo, and the principal gets a phone button too"

### Mon, Jul 12, 2027

- 8:58 AM Dwayne Kettleson: `GET /me`
- 9:10 AM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:wbh}`
- 2:31 PM Dwayne Kettleson: `GET /t/{org}/projects/{project:main}/items/{item:wbh}/comments`
- 2:35 PM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:wbh}/comments` "birch hollow trained at 9, loon river at 1. both live. their business manager asked if she can still print the requisition for the file and i said yes, it pr..."
- 2:36 PM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:wbh}`
- 2:36 PM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:wlr}`

### Thu, Jul 15, 2027

- 10:44 AM Marguerite Aho: `GET /me`
- 10:53 AM Marguerite Aho: `GET /t/{org}/projects/{project:main}/items/{item:rq5}/comments`
- 10:58 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:rq5}/comments` "I've read the state's guidance for the first time since the audit. Anything bought with Title I money needs the program director's approval as well as the di..." [S1:7]
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Federal funds need a second approval: tag fund 22 and 41, ask the program director too"

### Mon, Jul 19, 2027

- 9:05 AM Renee Lindqvist: `GET /me`
- 9:14 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "I can't have the auditor sample federal money and find one approval. I agree. Please write the program directors a one-page note I can send under my name."
- 9:15 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Wed, Jul 21, 2027

- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Federal-fund tags, the second approval and its own line in the approval record, one check each for funds 22 and 41"

### Thu, Jul 22, 2027

- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Program directors entered into the table, a note for Renee to send, and funds 22 and 41 tested end to end"

### Mon, Jul 26, 2027

- 12:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg2}`

### Thu, Jul 29, 2027

- 11:10 AM 1NEON: `JOB overdue`
- 11:58 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/stream` "The reminder is right, we haven't paid the pilot invoice. I mailed the check on July 9 but it has never come to Pradeep, so I've cancelled it and will send t..."

### Mon, Aug 2, 2027

- 8:48 AM Dwayne Kettleson: `GET /me`
- 8:55 AM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:wsb}`
- 3:14 PM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:wsb}/comments` "sugarbush and stony ridge live as of 1 this afternoon. stony ridge's principal tried to approve a $2,400 order and it went up to the business manager like it..."
- 3:15 PM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:wsb}`
- 3:15 PM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:wsr}`

### Tue, Aug 3, 2027

- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`

### Thu, Aug 5, 2027

- 10:30 AM Marlene Pruitt: Marlene Pruitt calls the co-op office: Great Lakes Paper and Janitorial has put three districts on credit hold because the last four invoices were paid 12 to 19 days late. [S1:9]
- 11:12 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:minv}/comments` "Great Lakes put Cranberry Flats, Sugarbush and Birch Hollow on credit hold this morning. The approvals are faster now, but the vendor invoices are still sitt..." [S1:9]
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:minv}/comments` "The invoice watch in Option B is built for exactly this: each invoice is matched to its approved requisition, whoever holds it is reminded at five and at two..."

### Fri, Aug 6, 2027

- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "All eight districts are on the form and the chain"

### Mon, Aug 9, 2027

- 7:34 AM Cal Fenske: `GET /me`
- 7:38 AM Cal Fenske: `GET /t/{org}/projects/{project:main}/items/{item:wcf}/comments`
- 7:41 AM Cal Fenske: `POST /t/{org}/projects/{project:main}/items/{item:wcf}/comments` "Pressed the button on a $780 pump from the bus garage at 6:40 and it went through. Debbie got her copy before I got back to the shop. I'm not saying the note..." [S1:8]
- 9:20 AM Naomi Ruhl: `GET /me`
- 9:27 AM Naomi Ruhl: `GET /t/{org}/projects/{project:main}/items/{item:wtb}/comments`
- 9:31 AM Naomi Ruhl: `POST /t/{org}/projects/{project:main}/items/{item:wtb}/comments` "Sent my first eleven pad photos at 2:50. Three came out sideways on my phone and one is a thumb, I'm sorry. Dwayne rang me and I'll retake those."
- 1:02 PM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:wcf}`

### Tue, Aug 10, 2027

- 9:15 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:wtb}/comments` "keyed all eleven this morning, the retakes were fine. i think this works for tamarack bay until they get a scanner, but it does mean i am the only one who ca..."
- 9:16 AM Dwayne Kettleson: `PATCH /t/{org}/projects/{project:main}/items/{item:wtb}`

### Fri, Aug 13, 2027

- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms3}`
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, August 13: all eight districts are on one path, two weeks before school opens"

### Mon, Aug 23, 2027

- 12:12 PM Pradeep Tathineni: `GET /me`
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Row-level security: a district's people read their own rows, the co-op office and the auditor read all eight" [S1:6]
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One board per district: cycle time, requisitions waiting, invoices due in the next ten days" [S1:6]
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The co-op board: all eight districts side by side, with the same measures in the same order" [S1:6]
- 1:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Flags for the co-op office: missing quotes, repeated vendors, amounts just under a limit, late approvals" [S1:7]
- 1:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Invoice watch: match each vendor invoice to its requisition and remind whoever holds it at five and two days" [S1:9]
- 1:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 1:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Power BI viewer seats for Renee, Marguerite and the board treasurer"

### Tue, Aug 24, 2027

- 9:22 AM Pilar Echevarria: `GET /me`
- 9:30 AM Pilar Echevarria: `GET /t/{org}/projects/{project:main}/items/{item:trls}/comments`
- 9:35 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:trls}/comments` "Ticket KMI-4803 is in with the eight group names. Ellis can do it tomorrow night, but each of the district people has to be added to a group by hand, and I h..."
- 9:36 AM Pilar Echevarria: `PATCH /t/{org}/projects/{project:main}/items/{item:pur2}`
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trls}/comments` "Let's treat the 31 names as the first job. I'll send each district business manager a list of who in their building can see their board, and ask them to cros..."

### Thu, Aug 26, 2027

- 9:12 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:trls}/comments` "Ellis made the eight groups last night. Four districts have already sent back their list and one of them found a teacher who left in 2024 who still had a mai..."
- 1:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eight district groups, the filter that reads the viewer's group, and a test where each district's login sees only itself"

### Tue, Aug 31, 2027

- 11:42 AM Pradeep Tathineni: `GET /me`
- 12:01 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mall}` (workaround) One measure across eight districts has to be squeezed into a note on a single reading, so the districts can't be charted side by side or sorted.. [S1:6]

### Wed, Sep 1, 2027

- 12:22 PM Pradeep Tathineni: `POST /t/{org}/views` "Approval record and the boards"

### Thu, Sep 2, 2027

- 9:44 AM Dwayne Kettleson: `GET /me`
- 9:52 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:tinv}/comments` "invoice watch ran on the real list this morning. 34 invoices, 6 due in five days and not approved. i walked the six to the people who had them and 5 got appr..."

### Fri, Sep 3, 2027

- 12:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tinv}` [S1:9]

### Wed, Sep 8, 2027

- 9:30 AM Hal Dombrowski: `GET /me`
- 9:39 AM Hal Dombrowski: `GET /t/{org}/projects/{project:main}/items/{item:tbd}/comments`
- 9:44 AM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:tbd}/comments` "I can see my own board first and the co-op's below it, the way I asked. What I didn't expect is that I can see how many requisitions each of the other distri..." [S1:6]
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tbd}/comments` "You're right, Hal. The district board was showing the co-op's totals as context. I've removed that panel from the eight district boards, and they now show th..."

### Fri, Sep 10, 2027

- 12:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:men}` [S1:5]
- 12:38 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tflag}` [S1:7]

### Tue, Sep 14, 2027

- 8:42 AM Dwayne Kettleson: `GET /me` [S1:7]
- 8:55 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items` "Three Cranberry Flats requisitions of $3,290 to the same vendor in nine days, $9,870 together" [S1:7]
- 9:20 AM Renee Lindqvist: `GET /me`
- 9:33 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:out4}/comments` "I haven't decided it's wrong. I want to hear from Cal before anyone else decides, and I'd ask the rest of you to keep this off the other districts' chat unti..." [S1:2]
- 11:48 AM Cal Fenske: `GET /me` [S1:2]
- 11:55 AM Cal Fenske: `GET /t/{org}/projects/{project:main}/items/{item:out4}/comments`
- 11:59 AM Cal Fenske: `POST /t/{org}/projects/{project:main}/items/{item:out4}/comments` "It was one order of surfacing for three buildings, and the vendor wanted a separate purchase order for each delivery. I wasn't hiding it under $10,000, I nev..." [S1:2]
- 12:42 PM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:out4}/comments` "If this was Pine Lake the board would already be asking questions. I'm not accusing Cal of anything, but the rule has to be written so nobody has to be trust..." [S1:2]
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:out4}/comments` "The flag did its job and did not accuse anyone, because it only said what was on the record. The fix isn't a verdict on Cal. The policy says $10,000 per purc..." [S1:7]

### Wed, Sep 15, 2027

- 8:10 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:out4}/comments` "Decision, for the record: requisitions to the same vendor from the same district within 30 days are added together for the quote and approval limits. Cal's t..." [S1:7]
- 1:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Orders to the same vendor within 30 days at one district are added together for the limits"

### Thu, Sep 16, 2027

- 8:25 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/approve-change`
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Thirty-day vendor sum added to the limits, a $12,000 order split four ways tested, flag wording softened"

### Fri, Sep 17, 2027

- 12:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tco}` [S1:6]
- 12:19 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tbd}`

### Mon, Sep 20, 2027

- 1:12 PM Fiona Kessler: Fiona Kessler emails Marguerite from Schaefer and Kunz: for the interim audit she wants 25 approvals from July and August, chosen by her, with who approved, when, and the amount at the time.

### Tue, Sep 21, 2027

- 9:50 AM Marguerite Aho: `GET /me`
- 9:59 AM Marguerite Aho: `GET /t/{org}/projects/{project:main}/items/{item:tstore}/comments`
- 10:03 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:tstore}/comments` "Fiona picked 25 requisition numbers and I'd like to give her the lines from the record, nothing else. I don't want her in this project or in the approvals li..." [S1:7]
- 12:28 PM Pradeep Tathineni: `GET /me`
- 12:46 PM Pradeep Tathineni: Pradeep wants to give the auditor a read-only view of one item for three weeks. 1NEON can only invite her as a member of the whole organization, so he sends a workbook through Marguerite instead. **(gap)** The only way to let an outside auditor read evidence is a full organization seat, which would show her every project, comment and invoice..
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/docs` "approval-record-sample-jul-aug-25-lines.xlsx"
- 1:31 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:sample}/done?p={project:main}`
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tstore}/comments` "The workbook is the 25 lines Fiona chose, straight from the record with the hash for each. Marguerite, please download it from the files and send it to her f..."
- 2:20 PM Marguerite Aho: `GET /t/{org}/docs/{doc:sample}/download?p={project:main}`

### Wed, Sep 22, 2027

- 4:15 PM Fiona Kessler: Fiona recomputes five of the hashes on her own laptop, finds all five match, and asks Marguerite for the policy page that sets the $10,000 line.

### Thu, Sep 23, 2027

- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "An auditor's sample of 25 approvals matches the record, hash for hash, and each has who, when, amount and rule"
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, September 23: for the board's quarterly meeting" [S1:6]
- 7:10 PM Bridget Quade: `GET /me` [S1:6]
- 7:16 PM Bridget Quade: `GET /t/{org}/projects/{project:main}/items/{item:u3}/comments`
- 7:22 PM Bridget Quade: `POST /t/{org}/projects/{project:main}/items/{item:u3}/comments` "I read this to the board tonight and they asked for a copy of the sample, which I said was Marguerite's to give. Two members said it's the first purchasing r..."

### Mon, Sep 27, 2027

- 12:08 PM Pradeep Tathineni: `GET /me`
- 12:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 12:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "When a requisition is stuck, a message repeats, an approver is away, or the board looks wrong"
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dwayne and Marguerite edit a row and export a month; each district admin enters their own away dates"
- 1:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kestrel holds the tenant side of every flow and has the ticket template"
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each district names who reads its board and tells Marguerite when that person leaves"

### Tue, Sep 28, 2027

- 10:30 AM Pilar Echevarria: `GET /me`
- 10:41 AM Pilar Echevarria: `POST /t/{org}/events` "Pilar on leave"
- 10:52 AM Renee Lindqvist: `POST /t/{org}/events` "Renee away, conference and a visit with family"

### Tue, Oct 5, 2027

- 9:20 AM Pradeep Tathineni: Pradeep runs a two-hour video session with Dwayne and Marguerite at the co-op office table. Each edits a district row and exports a month from the record while he watches without helping.
- 2:12 PM Dwayne Kettleson: `GET /me`
- 2:20 PM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:trn}/comments` "changed stony ridge's principal limit to $2,500 on the test copy and watched a $2,300 order go straight through. i did it all alone this time, pradeep just s..."
- 2:35 PM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:trn}/comments` "I exported September's lines in four minutes and got 388 rows. The step I'd have missed is choosing the district first, so please put that in bold on page 3." [S1:7]

### Wed, Oct 6, 2027

- 10:12 AM Ellis Vang: Ellis Vang from Kestrel joins a three-hour video session with Pilar and Pradeep: every flow, every connection, who owns what, and how he would open a ticket against each one.
- 2:38 PM Pilar Echevarria: `GET /t/{org}/projects/{project:main}/items/{item:rb}/comments`
- 2:42 PM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:rb}/comments` "Ellis says he can run the flows but wants a line for the licence renewal, because the premium seats lapse if the renewal is missed in the Microsoft portal an..."

### Thu, Oct 7, 2027

- 1:20 PM Imogen Fairweather: `GET /me`
- 1:33 PM Imogen Fairweather: `GET /t/{org}/projects/{project:main}/items/{item:trn}/comments`
- 1:37 PM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:trn}/comments` "I changed my own away dates on the call and Dale's second name after him, on the test copy. I'd like the printed page to say what to do if the button does no..." [S1:8]
- 1:55 PM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:trn}/comments` "I did mine, and it was easy, but I want it written down that Pine Lake's board owns that $2,500 and nobody at the co-op can change it without a note from me...." [S1:8]

### Fri, Oct 8, 2027

- 12:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb}` "1. A stuck requisition: open the morning list; the Reason column says waiting on whom, or account not found. 2. An approver is away: the district enters the ..."

### Tue, Oct 12, 2027

- 9:30 AM Fiona Kessler: Fiona Kessler is at the co-op office for three days of interim audit work and asks Marguerite for sixty more approvals, chosen at random from September.
- 11:06 AM Marguerite Aho: `GET /me`
- 11:17 AM Marguerite Aho: `GET /t/{org}/projects/{project:main}/items/{item:tstore}/comments`
- 11:22 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:tstore}/comments` "Fiona gave me sixty numbers this morning and I pulled all sixty from the record with page 3 of the runbook, no call to Pradeep. She found one amount typed di..." [S1:7]

### Wed, Oct 13, 2027

- 3:44 PM Ellis Vang: On Wednesday night Ellis moves ownership of each flow's connections to Kestrel's managed account and sets the renewal alert for the premium seats to go to Pilar and Marguerite.

### Thu, Oct 14, 2027

- 10:15 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:hk}/comments` "Ellis's note this morning says all nine flows now sit under Kestrel's managed account, with approvals@ as the named owner. Pilar's away, so I tried the ticke..."

### Mon, Oct 18, 2027

- 12:12 PM Pradeep Tathineni: `GET /me`
- 12:24 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ha}` "All nine flows, the lookup table, the approval record and the eight security groups belong to approvals@ in the co-op's tenant. Renee and Marguerite are its ..."

### Tue, Oct 19, 2027

- 12:05 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hb}` "Renee and Marguerite are owners of approvals@ and the Power Automate environment. Kestrel is the managed account. Pradeep has no owner or admin rights in the..."
- 12:25 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:32 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hc}` "The runbook is on this project and printed for the front desks at Eagle Narrows and Tamarack Bay. The Config sheet labels every cell. Ellis walked each flow ..."
- 12:48 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hd}` "Dwayne edited a limit and Marguerite exported a month on October 5. Imogen, Hal and Cal each entered their own away dates on October 7 and 12. Pilar is on le..."
- 1:10 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 1:17 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:he}` "Eagle Narrows' emailed Excel sheet, Pine Lake's Google Form, Loon River's sheet and Tamarack Bay's pad copy are retired. Cranberry Flats' notebook is kept as..."
- 1:32 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hk}`
- 1:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hg}`

### Wed, Oct 20, 2027

- 12:30 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:45 PM Ellis Vang: Wednesday night, Ellis removes Pradeep's guest account from the co-op tenant and the Power Automate environment, and confirms by ticket that nothing stopped.

### Thu, Oct 21, 2027

- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf}` "Ellis removed neon1 from the tenant and the Power Automate environment on October 20. neon1 keeps a login on this 1NEON project only."
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Fri, Oct 22, 2027

- 9:08 AM Renee Lindqvist: `GET /me`
- 9:20 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/stream` "I read the handover note last night and the runbook this morning. Pilar is back Monday and I'd like her to read the runbook with Ellis before I sign anything."

### Mon, Oct 25, 2027

- 9:32 AM Pilar Echevarria: `GET /me`
- 10:39 AM Pilar Echevarria: `GET /t/{org}/projects/{project:main}/items/{item:rb}/comments`
- 10:44 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:rb}/comments` "Read it twice and sat with Ellis for an hour. The runbook says the Config sheet but the tab in the workbook is named Settings, and Ellis says anyone new will..."
- 12:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb}` "1. A stuck requisition: open the morning list; the Reason column says waiting on whom, or account not found. 2. An approver is away: the district enters the ..."

### Tue, Oct 26, 2027

- 10:06 AM Marguerite Aho: `GET /me`
- 10:18 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items` "Post an approved requisition into LedgerLine so Dwayne stops retyping every PO"
- 11:22 AM Renee Lindqvist: Renee looks for a list of the invoices to find the one she wants to question, and has to open the project and scroll to it instead. **(gap)** There is no list of invoices across the organization; the director has to open the project to find the one she wants to question..
- 11:41 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/dispute`

### Wed, Oct 27, 2027

- 12:12 PM Pradeep Tathineni: `GET /me`
- 12:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 12:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cred}/issue`
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/dispute/resolve`
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Post an approved requisition into LedgerLine through its API, so no PO is keyed twice"

### Thu, Oct 28, 2027

- 9:38 AM Renee Lindqvist: `GET /me`
- 9:52 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/handover/accept`
- 10:05 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "Not this fiscal year. The LedgerLine licence needs a board vote of its own, and I would sooner see a full quarter of the new record before asking them for mo..."
- 12:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg4}`
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req2}/triage`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes and questions through December 10"

### Tue, Nov 9, 2027

- 10:12 AM Pilar Echevarria: `GET /me`
- 10:25 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items` "No Teams approval cards since Monday night, email approvals still arriving" [S1:8]
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:out5}/comments` "That matches the runbook's licence line. Please ask Ellis whether the premium seat on approvals@ was reassigned after the renewal, and tell him the email twi..."
- 11:48 AM Pilar Echevarria: `GET /t/{org}/projects/{project:main}/items/{item:out5}/comments`
- 11:52 AM Pilar Echevarria: `POST /t/{org}/projects/{project:main}/items/{item:out5}/comments` "Ellis found it in 40 minutes: the renewal dropped the premium seat and he put it back. Cards came back at 11:20 and he's added the renewal date to Kestrel's ..."
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Talked Pilar through a lapsed premium seat, then checked Monday night's requisitions against the email fallback"
- 12:16 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:out5}`

### Mon, Nov 15, 2027

- 8:46 AM Renee Lindqvist: `GET /me`
- 8:58 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items` "Birchwood Charter School joins the co-op on January 1, can Marguerite add it without calling you?"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req3}/triage`

### Wed, Nov 17, 2027

- 10:02 AM Marguerite Aho: `GET /me`
- 10:20 AM Marguerite Aho: `POST /t/{org}/projects/{project:main}/items/{item:req3}/comments` "Added Birchwood's row on the test copy first, $1,000 for the head teacher, then on the live table, and sent a test requisition that landed on the right perso..." [S1:7]

### Thu, Nov 18, 2027

- 5:48 PM Renee Lindqvist: At the board's November meeting, moved to the third Thursday for Thanksgiving, the board approves paying the final invoice. It is over the director's $15,000 line.

### Fri, Nov 19, 2027

- 11:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 5:30 PM Cal Fenske: `GET /me`
- 5:38 PM Cal Fenske: `GET /t/{org}/projects/{project:main}/items/{item:hd}/comments`
- 5:44 PM Cal Fenske: `POST /t/{org}/projects/{project:main}/items/{item:hd}/comments` "I'm gone for deer season from tomorrow until the 28th. I put my own dates in the table tonight and named the superintendent as my delegate, the way the runbo..."

### Tue, Nov 23, 2027

- 8:20 AM Dwayne Kettleson: `GET /me`
- 8:31 AM Dwayne Kettleson: `POST /t/{org}/projects/{project:main}/items/{item:hd}/comments` "cal's $1,140 boiler part came in yesterday while he was in the woods. the superintendent approved it in 3 hours from the card, and debbie had her copy. nobod..." [S1:8]

### Tue, Nov 30, 2027

- 11:10 AM Pradeep Tathineni: `GET /me`
- 11:28 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:minv}` [S1:9]
- 11:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mev}`
- 11:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mseq}` [S1:3]

### Wed, Dec 8, 2027

- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What we would do the same, and what we would do differently"

### Thu, Dec 9, 2027

- 8:35 AM Hal Dombrowski: `GET /me`
- 8:43 AM Hal Dombrowski: `GET /t/{org}/projects/{project:main}/items/{item:retro}/comments`
- 8:48 AM Hal Dombrowski: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "I came in as the loudest person against this, and I'm leaving it on record that the exceptions table is why. Please keep the district findings private in wha..."
- 9:20 AM Imogen Fairweather: `GET /me`
- 9:31 AM Imogen Fairweather: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "My Wednesday requisitions get approved on Wednesday now. That is the whole review from Eagle Narrows, and I haven't been embarrassed once since June." [S1:5]

### Fri, Dec 10, 2027

- 10:37 AM Renee Lindqvist: `GET /t/{org}/projects/{project:main}/items/{item:retro}/comments`
- 10:42 AM Renee Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "The board asked me last night whether it was worth $64,635, and I told them the number that matters to me: the auditor opened sixty approvals and found nothi..." [S1:7]

### Mon, Dec 13, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
