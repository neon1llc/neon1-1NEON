# BLK-E08: Three merged nuclear-services entities get one procedure system, and 1,100 people have to use it on a Monday

Marrow Creek Nuclear Group (1,140 staff at three sites after a merger of three entities), blank, very involved, full workflow, 2027-01-11 to 2027-10-26.

Three nuclear-services companies merged into one group, each at its own site, each with its own way of keeping procedures, one still on paper. Pradeep runs the program that replaces roughly 3,000 documents with one system: six weeks of interviews, a vendor choice, an inventory, a documentation standard, waves of migrated procedures, learning rooms and a single go-live Monday. Scope grows twice, a readiness check comes back amber, and Monday is kept.

Replay: 549 events, 509 calls. 505 native, 0 workaround, 7 gap, 37 outside 1NEON. 3 access events missing.

Access records: 18. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Program lead | super | lead_engineer | Works Marrow Creek in early-morning and late-afternoon sittings around other clients. Answers comments the same working day and keeps the plan on the project page. |
| Harriet Voss, Chief Operating Officer | admin | sponsor, decision_maker | In at 7:15, reads 1NEON on her phone between meetings and at 9 pm. Chairs the integration steering committee. Away July 26 to 30. |
| Tobias Renner, Director of Integration | admin | decision_maker, tech_contact | Desk 8 to 6 at group office, drives to a site two days a week. Writes long, careful messages. Away March 29 to April 2. |
| Priya Raman, Head of Quality and Regulatory Compliance | editor | stakeholder | Regulator liaison. Reads everything twice and answers in numbered points. Off the grid for the inspector's visit April 20 to 22. |
| Gerald Okafor, Head of Site, Oak Flats Decommissioning | editor | stakeholder | In the plant by 6:30, on the phone from the field, writes three-word comments. Reads at lunch. |
| Lucinda Marsh, Head of Waste Services, Pine Hollow | editor | stakeholder | Shift pattern covers 7 to 7. Direct, fast, replies in the evening from her phone. On leave May 17 to 21. |
| Dwayne Kessler, Head of Operations, Tidewater Fuel Services | editor | stakeholder | Thirty years in the paper binders and says so. Reads 1NEON on the office PC after the 3 pm shift change. Knee surgery April 26, back May 10. |
| Mina Castellano, Procurement Lead | editor | stakeholder | Monday to Thursday 8 to 4:30. Wants a purchase order on every invoice and three quotes over $25,000. Pays on the 1st and 15th. |
| Colm Ferris, Change and Communications Manager | editor | stakeholder | Runs the town halls and the intranet page. Cheerful, writes in short paragraphs, works from whichever site has the session that day. |
| Sunita Bhalla, IT Security Lead | editor | tech_contact | Owns sign-on, access groups and the restricted-records rules. Replies to tickets at 8 am and 4 pm and not between. |
| Aaron Whitlock, Solution consultant, Meridian Process Systems | outside 1NEON | vendor | The vendor's tailoring lead. Emails in the afternoon Pacific time and promises dates on Thursday calls. |
| Delia Prout, Manager, Keystone Records Scanning | outside 1NEON | supplier | Runs the bureau that scans Tidewater's paper. Starts at 7 am, answers on the floor by phone. |
| Hugh Tarrant, Independent assurance reviewer to the board | outside 1NEON | reviewer | Part-time reviewer. Reads the readiness evidence on Fridays and reports to the board audit committee. |

## Sources

- **S1** [Capgemini, case study](https://www.capgemini.com/gb-en/wp-content/uploads/sites/5/2026/02/Global-Nuclear-Company-Case-Story.pdf) (large)
  1. "three separate business entities"
  2. "each of which operated at one site"
  3. "different ways of working"
  4. "First, they spent six weeks interviewing department heads"
  5. "approximately 3000 documents"
  6. "more than 150 procedures"
  7. "more than 1000 staff"
  8. "change management was required"
  9. "single source of truth for documents and processes"
  10. "learning rooms"

## Log

### Mon, Jan 11, 2027

- 8:42 AM Pradeep Tathineni: Tobias Renner phoned Friday on a former colleague's word. Three companies merged in the fall, and the board wants one place for procedures by mid-year. Pradeep agrees to scope it. `GET /me` [S1:1]
- 8:51 AM Pradeep Tathineni: `POST /orgs` "Marrow Creek Nuclear Group"
- 9:09 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects` "One procedure system for three sites" [S1:9]
- 4:20 PM Tobias Renner: `GET /me`
- 4:33 PM Tobias Renner: `GET /t/{org}/projects/{project:prog}`
- 4:58 PM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items` "Three companies, three ways of keeping procedures, one Monday in July" [S1:1]
- 5:20 PM Tobias Renner: `POST /t/{org}/docs` "document-registers-three-sites.xlsx" [S1:5]
- 5:20 PM Tobias Renner: `POST /t/{org}/docs/{doc:regs}/done?p={project:prog}`
- 7:41 PM Harriet Voss: `GET /me`
- 7:55 PM Harriet Voss: `POST /t/{org}/projects/{project:prog}/items/{item:ask}/comments` "I need one place where a shift supervisor at any of the three sites can open the current procedure and know it is the current one. I do not care what the too..." [S1:9]

### Tue, Jan 12, 2027

- 8:18 AM Priya Raman: `GET /me`
- 8:40 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:ask}/comments` "Three things the inspector will ask on day one: 1) who approved this revision, 2) when, 3) which copy is controlled. Any system that cannot answer all three ..."
- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:11 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:prog}`
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:ask}/triage` [S1:5]
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/chat` "Tobias, Pradeep at neon1. Before I price anything I want an hour with you and Priya on what the inspector looks at and which site is hardest. Thursday at 4 p..."

### Thu, Jan 14, 2027

- 4:00 PM Tobias Renner: The Thursday call runs seventy minutes with Priya. Priya says the regulator will inspect Tidewater first because its records are paper, and Tobias admits nobody has counted the documents.
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "What does each site keep, and where does it live?" [S1:3]
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Who approves a procedure today, and at what level?" [S1:3]
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`

### Fri, Jan 15, 2027

- 9:12 AM Tobias Renner: `GET /me`
- 9:30 AM Tobias Renner: `POST /t/{org}/members/invite`
- 2:45 PM Gerald Okafor: `GET /me`
- 2:52 PM Gerald Okafor: `POST /t/{org}/projects/{project:prog}/items/{item:approve}/comments` "Oak Flats has two signatures on a decommissioning step for a reason. If we go to one signature to match Pine Hollow I am the one who answers for it." [S1:3]
- 6:40 PM Lucinda Marsh: `GET /me`
- 6:48 PM Lucinda Marsh: `POST /t/{org}/projects/{project:prog}/items/{item:keep}/comments` "Our package is old but every waste procedure in it has a named owner and a review date. Whatever you pick, do not make my people re-type forty procedures int..."

### Mon, Jan 18, 2027

- 4:22 PM Dwayne Kessler: Martin Luther King Day. Most offices are shut but the Tidewater shift runs. Dwayne first opens 1NEON on the plant office PC after the 3 pm change. `GET /me`
- 4:40 PM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:keep}/comments` "I have kept those binders for thirty years and I know where every page is. I will help, but nobody is taking a binder off a shift supervisor's desk until the..." [S1:3]

### Tue, Jan 19, 2027

- 8:55 AM Colm Ferris: `GET /me`
- 9:10 AM Colm Ferris: `POST /t/{org}/projects/{project:prog}/items/{item:ask}/comments` "People have been through a merger, two reporting changes and a badge swap since October. Whatever we launch needs a plan for how it feels on a Monday, not ju..." [S1:8]
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Go-live is Monday, July 12, all three sites on the same day" [S1:9]
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Every controlled procedure keeps its owner, revision, approver and date" [S1:6]
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "This project page holds the plan, never a controlled procedure" [S1:6]
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Nobody has counted what exists, so every estimate is a guess" [S1:5]

### Wed, Jan 20, 2027

- 9:18 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:risk1}/comments` "The registers are my doing and they are not complete. Pine Hollow's lists records by the folder, not the document, so expect that number to go up when someon..." [S1:5]
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "A system that works and a site that will not use it" [S1:10]

### Thu, Jan 21, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "A: Program lead from interviews to go-live and hypercare" [S1:4]
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "B: Requirements, vendor and standard only"
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "C: Hourly at $150, 560 to 700 hours"

### Fri, Jan 22, 2027

- 9:35 AM Tobias Renner: `GET /me`
- 9:52 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:opta}/comments` "The steering committee will ask why a fixed $91,800 for something the vendor says they can configure in weeks. What do you do that the vendor does not?"
- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:opta}/comments` "The vendor tailors a tool. I make sure the three sites agree what goes into it, that the regulator's questions are answered from one screen, and that nobody ..." [S1:3]

### Mon, Jan 25, 2027

- 8:30 AM Tobias Renner: `POST /t/{org}/members/invite`
- 10:12 AM Mina Castellano: `GET /me`
- 10:30 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:optc}/comments` "Procurement here. Anything over $50,000 for services needs three quotes or a sole-source memo signed by the COO, and every invoice has to carry the PO number..."
- 4:02 PM Sunita Bhalla: `GET /me`
- 4:20 PM Sunita Bhalla: `POST /t/{org}/projects/{project:prog}/items/{item:req2}/comments` "Good. Restricted decommissioning records have their own access group and no outside tool can hold them. I will tell you which tools are allowed to see which ..."

### Tue, Jan 26, 2027

- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Procedures migrated and reviewed under the new standard" [S1:6]
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Documents inventoried with a keep, merge or retire decision" [S1:5]
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 6:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`

### Wed, Jan 27, 2027

- 9:05 AM Harriet Voss: `GET /me`
- 9:18 AM Harriet Voss: `POST /t/{org}/projects/{project:prog}/items/{item:opta}/comments` "I am choosing between A and B. If I take B, who owns the migration and the Monday? Tobias already has two jobs."
- 6:02 PM Pradeep Tathineni: `GET /me`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:opta}/comments` "If you take B, I stop on May 7 with a standard and a tool picked, and the migration lands on Tobias and three site heads in the same weeks they are running p..."

### Thu, Jan 28, 2027

- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/proposals`
- 5:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`

### Fri, Jan 29, 2027

- 9:20 AM Mina Castellano: `GET /me`
- 9:41 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:opta}/comments` "A is a sole-source memo for the COO or three quotes, and Tobias tells me you are the only one in the room. I will draft the memo, but I need your rate card a..."
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:opta}/comments` "The three prices are already in this proposal and the rate is $150. I will send my rate card and two references from past engagements in Mina's format by Mon..."

### Mon, Feb 1, 2027

- 12:00 PM Harriet Voss: Integration steering committee, Monday at noon by video. Five of six vote yes on Option A. Dwayne abstains and asks that Tidewater's shift supervisors are heard before anything is decided for them.
- 12:48 PM Harriet Voss: `GET /me`
- 12:49 PM Harriet Voss: `GET /t/{org}/projects/{project:prog}`
- 12:52 PM Harriet Voss: `GET /t/{org}/agreement`
- 1:06 PM Harriet Voss: `POST /t/{org}/agreement/sign`
- 1:14 PM Harriet Voss: `POST /t/{org}/projects/{project:prog}/items/{item:opta}/approve` **(gap)** no email to op.
- 5:45 PM Pradeep Tathineni: `GET /me`
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices`
- 6:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:dep}/issue`

### Tue, Feb 2, 2027

- 9:25 AM Mina Castellano: `GET /me`
- 9:44 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:opta}/comments` "The deposit invoice came in without a PO number. I opened PO MC-27-0206 for this program this morning, so please reissue it with that on it and I will releas..."
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:dep}/void`
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:dep2}/issue`
- 6:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/labels` "Oak Flats"
- 6:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/labels` "Pine Hollow"
- 6:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/labels` "Tidewater"
- 6:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/labels` "Group-wide"
- 7:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "Interviews and requirements" [S1:4]
- 7:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "Vendor choice"
- 7:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "Content and standard" **(gap)** expected 201, got 409: Overlaps Vendor choice, Mar 15 to Apr 16. Pick dates after Apr 16.. [S1:5]
- 7:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "Content, standard, build and test" [S1:5]
- 7:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "Readiness and learning rooms" [S1:10]
- 7:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "Go-live and hypercare" [S1:2]
- 8:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Requirements baseline and process framework" [S1:9]
- 8:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Vendor assessment and recommendation"
- 8:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Document inventory with a decision for every document" [S1:5]
- 8:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Documentation standard and governance workflows"
- 8:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Procedures migrated in three waves" [S1:6]
- 8:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Business readiness plan, assessed" [S1:2]
- 8:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Training pack and learning rooms" [S1:10]
- 8:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Audit and regulator document generator, go-live report"
- 9:10 PM Pradeep Tathineni: `POST /t/{org}/events` "Program call, Thursdays"
- 9:22 PM Pradeep Tathineni: `POST /t/{org}/events` "Integration steering committee, first Monday"

### Wed, Feb 3, 2027

- 9:08 AM Tobias Renner: `GET /me`
- 9:20 AM Tobias Renner: `GET /t/{org}/projects/{project:prog}`
- 9:51 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items` "Book the department heads and the Tidewater shift supervisors for six weeks of interviews" [S1:4]
- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Oak Flats: five department heads, decommissioning plan and radiological records" [S1:4]
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Tidewater: shift supervisors on the floor, then the three binder holders" [S1:4]
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Pine Hollow: waste package owners and the two shift leads" [S1:4]
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Group functions: HR, finance, legal, IT security and communications"

### Thu, Feb 4, 2027

- 9:18 AM Colm Ferris: `GET /me`
- 9:39 AM Colm Ferris: `POST /t/{org}/projects/{project:prog}/items/{item:book}/comments` "The note went out at 8:10 under Harriet's name and the supervisors' note is on the break-room boards at Tidewater. Eleven of fourteen heads have a slot alrea..."
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:book}/comments` "Thank you, Colm. For the three in budget season I will take any half hour before March 5, including the Friday afternoons, and I can come to them."
- 6:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:book}`

### Mon, Feb 8, 2027

- 5:40 PM Pradeep Tathineni: Oak Flats conference room, five one-hour interviews back to back from 8 am. Gerald sits in on the first and last. The records office keeps a hand-drawn index for the decommissioning plan set. `GET /me` [S1:3]
- 6:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Oak Flats: what the five department heads said" [S1:3]
- 6:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:iv1}`
- 6:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Oak Flats interviews and notes"
- 7:42 PM Gerald Okafor: `POST /t/{org}/projects/{project:prog}/items/{item:oakfind}/comments` "Engineering's draft folder is not a secret, it is what keeps us from losing a revision. If the new system makes drafts disappear, they will go back to the sh..."

### Tue, Feb 9, 2027

- 4:05 PM Dwayne Kessler: `GET /me`
- 4:18 PM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:iv2}/comments` "Tomorrow's 3 pm change is Building 2. Supervisor Lyle Carver has been on those binders twenty-six years. Be straight with him and he will be straight with you."

### Wed, Feb 10, 2027

- 3:35 PM Pradeep Tathineni: Tidewater Building 2 at the 3 pm change. Lyle Carver walks Pradeep through the fuel-handling binder, page by page. Nobody has asked what they do when two pages show different revisions. `GET /me` [S1:2]
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/docs` "tidewater-building2-binder-two-revisions.jpg" [S1:2]
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:binder}/done?p={project:prog}`
- 6:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Tidewater: two revisions of one fuel-handling procedure sit in the same binder" [S1:3]

### Thu, Feb 11, 2027

- 8:40 AM Priya Raman: `GET /me`
- 9:05 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:binderfind}/comments` "1) I need the real procedure number and the building today, not blanked. 2) I will pull the binder myself before the inspector does. 3) Nobody blames Lyle, t..." [S1:3]
- 5:30 PM Dwayne Kessler: An ice storm closes the Tidewater access road overnight. The plant runs a skeleton crew and Dwayne cancels the Friday supervisor sessions for Buildings 1 and 3.
- 7:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:iv2}/comments` "Buildings 1 and 3 are off for the ice. I have moved them to February 17 and 18, which pushes Pine Hollow by a day. Nothing else on the baseline date moves yet."
- 7:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:iv2}`

### Tue, Feb 16, 2027

- 10:12 AM Mina Castellano: `GET /me`
- 10:26 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:opta}/comments` "Monday was a holiday so the batch ran this morning. The deposit under PO MC-27-0206 is paid, $18,360, ACH."
- 5:35 PM Pradeep Tathineni: `GET /me`
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:dep2}/payments`

### Wed, Feb 17, 2027

- 3:30 PM Pradeep Tathineni: Tidewater Buildings 1 and 3, rescheduled supervisor sessions from the 3 pm change. Building 3 has no binder at all; its supervisor works from photocopies his team made last summer. `GET /me` [S1:2]
- 6:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Tidewater: what the supervisors said in all three buildings" [S1:3]
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "A procedure must be readable at Tidewater when the network is down"
- 6:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Tidewater interviews, three buildings, and the binder photo"

### Thu, Feb 18, 2027

- 4:30 PM Dwayne Kessler: `GET /me`
- 4:48 PM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:req3}/comments` "That is the one that matters to me. If the screen is dark during an outage and a supervisor cannot read a step, I will pull every binder back myself." [S1:3]
- 6:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:iv2}`

### Mon, Feb 22, 2027

- 3:15 PM Pradeep Tathineni: Pine Hollow, Monday afternoon in the shift briefing room. Lucinda has laid out the waste package printouts by owner. Eleven of the forty procedures have no review date at all. `GET /me`
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Pine Hollow: forty procedures, eleven of them with no review date" [S1:3]
- 7:48 PM Lucinda Marsh: `GET /me`
- 8:02 PM Lucinda Marsh: `POST /t/{org}/projects/{project:prog}/items/{item:pinefind}/comments` "Eleven undated is on me and I would rather you wrote it down than someone else found it. Give me the list and I will have every owner put a date on it before..."

### Wed, Feb 24, 2027

- 3:20 PM Pradeep Tathineni: Group office, Oak Flats. Back-to-back with HR, legal and finance in the third-floor conference room. HR keeps the training record in a spreadsheet and wants to know who has read which revision. `GET /me`
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Reading a new revision must be recorded against the person and the revision" [S1:9]
- 5:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Decommissioning records are kept for the life of the site, other documents for seven years"

### Thu, Feb 25, 2027

- 8:48 AM Sunita Bhalla: `GET /me`
- 9:05 AM Sunita Bhalla: `POST /t/{org}/projects/{project:prog}/items/{item:req5}/comments` "Retention per document type means three groups of access too: open to staff, restricted decommissioning, restricted fuel handling. Sign-on has to map to thos..."
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Pine Hollow session, group functions interviews, retention and training requirements"

### Fri, Feb 26, 2027

- 12:20 PM Gerald Okafor: Friday lunch call to Pradeep. Gerald says two of his department heads are on rotation at the other site the week of March 8 and he wants the Oak Flats requirements read back before they leave.
- 5:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:iv4}`
- 5:57 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:iv3}`

### Mon, Mar 1, 2027

- 12:00 PM Harriet Voss: Steering committee, first Monday, noon by video. It hears the interview summary, asks for a vendor shortlist by March 15 and wants the revision rule settled before the baseline goes out.
- 5:35 PM Pradeep Tathineni: `GET /me`
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Steering committee decision: one revision rule for the group"

### Tue, Mar 2, 2027

- 9:12 AM Gerald Okafor: `GET /me`
- 9:19 AM Gerald Okafor: `GET /t/{org}/projects/{project:prog}/items/{item:revrule}/comments`
- 9:30 AM Gerald Okafor: `POST /t/{org}/projects/{project:prog}/items/{item:revrule}/comments` "Numbers with a date is fine for Oak Flats. Keep our two-signature approval on anything that touches a decommissioning step and I will not argue the rest."
- 6:50 PM Lucinda Marsh: `POST /t/{org}/projects/{project:prog}/items/{item:revrule}/comments` "Letters are older than most of my staff but numbers are fine. I only need the owner field kept and the old letter shown beside the new number for the first y..."

### Wed, Mar 3, 2027

- 4:45 PM Dwayne Kessler: `GET /me`
- 5:03 PM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:revrule}/comments` "Tidewater dates are what Lyle trusts. A number plus a date on the page is the same thing in a different order, and the supervisors can live with that."

### Thu, Mar 4, 2027

- 9:35 AM Harriet Voss: `GET /me`
- 9:50 AM Harriet Voss: `PATCH /t/{org}/projects/{project:prog}/items/{item:revrule}` "Decided March 4: a number and a date on every revision, the old Pine Hollow letter and the old Oak Flats number shown beside it for twelve months, two signat..."
- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/docs` "requirements-baseline-final.docx" [S1:3]
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:base3}/done?p={project:prog}`

### Fri, Mar 5, 2027

- 9:15 AM Priya Raman: `GET /me`
- 9:24 AM Priya Raman: `GET /t/{org}/projects/{project:prog}/items/{item:req1}/comments`
- 9:38 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:req1}/comments` "I opened requirements-baseline-final and it is still version 0.3 with the cover note from before the revision rule. 1) It is named final 2) it has the letter..."
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:req1}/comments` "That was my upload, the wrong file under the right name. I am taking it down now and putting up 0.4 with the rule from March 4. Dwayne, please tell the super..."
- 5:52 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:base3}?p={project:prog}`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/docs` "requirements-baseline-v0-4-review.docx" [S1:3]
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:base4}/done?p={project:prog}`
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Baseline draft, the wrong-file correction and notes to Dwayne's supervisors"
- 6:55 PM Pradeep Tathineni: The wrong-file baseline had to be deleted outright. The history of 0.3, 0.4 and 0.5 now lives only in the file names Pradeep chose. **(gap)** A file in 1NEON has no versions, so replacing the baseline means deleting it and uploading again, and the history is lost..

### Mon, Mar 8, 2027

- 9:22 AM Dwayne Kessler: `GET /me`
- 9:30 AM Dwayne Kessler: `GET /t/{org}/projects/{project:prog}`
- 9:41 AM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:req1}/comments` "Told all three buildings on Friday. Lyle burned the printout in the break room stove, which I did not ask for but was not sad to see."
- 4:55 PM Tobias Renner: `GET /me`
- 5:15 PM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items` "Tobias is the only person who can say yes for all three sites in the same week" [S1:2]

### Tue, Mar 9, 2027

- 9:05 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:req1}/comments` "v0.4 answers my three questions and the revision rule is right. I still want the inspector's request, the 'show me every procedure approved in the last year'..."
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Priya's sign-off on the requirements baseline v0.5" [S1:6]
- 6:40 PM Pradeep Tathineni: `POST /t/{org}/docs` "requirements-baseline-v0-5-for-signature.docx" [S1:3]
- 6:40 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:base5}/done?p={project:prog}`

### Wed, Mar 10, 2027

- 8:50 AM Lucinda Marsh: `GET /me`
- 9:10 AM Lucinda Marsh: `POST /t/{org}/projects/{project:prog}/items/{item:basesign}/comments` "Section 6 keeps the owner field and the old letters. I have nothing else, and I am out on the floor until Friday."
- 4:30 PM Gerald Okafor: `POST /t/{org}/projects/{project:prog}/items/{item:basesign}/comments` "Read back with both rotation heads before they left. Two small wording changes on decommissioning steps, otherwise Oak Flats signs."

### Thu, Mar 11, 2027

- 9:25 AM Priya Raman: `GET /me`
- 9:42 AM Priya Raman: `PATCH /t/{org}/projects/{project:prog}/items/{item:basesign}` "Signed March 11 by Priya for Quality and Regulatory Compliance. The inspector's test case is test 14 in the baseline. Gerald's two wording changes are in v0.5."
- 5:55 PM Pradeep Tathineni: `GET /me`
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Six weeks of interviews done: 41 conversations and 63 requirements, 9 of them musts" [S1:4]
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Baseline v0.5, Priya's test case, committee packet and the week's calls"

### Fri, Mar 12, 2027

- 8:40 AM Harriet Voss: `GET /me`
- 8:58 AM Harriet Voss: `POST /t/{org}/projects/{project:prog}/items/{item:upd1}/comments` "Forty-one conversations in six weeks is more than the last integration consultant did in six months. Colm, I want what supervisors said at Tidewater in the f..." [S1:8]
- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 5:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/deliverables/{deliverable:d1}` [S1:9]

### Mon, Mar 15, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:41 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:prog}`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Score three tools against the 63 requirements"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Three written quotes for scanning Tidewater's paper" [S1:5]
- 10:30 AM Mina Castellano: `GET /me`
- 10:48 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:scanq}/comments` "I will send the request to all three tonight on our letterhead so the quotes come back comparable. Keystone has done Tidewater's old boxes before and will sa..."

### Tue, Mar 16, 2027

- 5:15 PM Aaron Whitlock: Aaron emails Pradeep the vendor's standard pricing and a cover note: the tool is 'configure, not code' and eight weeks from signed order to a tailored test system.

### Wed, Mar 17, 2027

- 6:05 PM Pradeep Tathineni: `GET /me`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Eight weeks from signed order to a tailored test system is the whole build window" [S1:10]
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/relations` **(gap)** expected 201, got 409: Records can't be related..

### Mon, Mar 22, 2027

- 10:10 AM Pradeep Tathineni: Monday at the group office. Meridian's scripted demo, two hours, with Gerald, Lucinda, Priya and Sunita watching. The offline copy takes eleven clicks and prints with a diagonal watermark. `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Meridian demo: passes Priya's test 14, the offline copy needs a shorter path" [S1:6]

### Tue, Mar 23, 2027

- 9:40 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:demo1}/comments` "Test 14 passed without anyone clicking twice, which is why I am leaning to Meridian. I still need to see what happens to the audit trail when someone edits a..."
- 3:30 PM Pradeep Tathineni: Halyard's demo, by video from the Tidewater conference room. Dwayne and two supervisors join. Halyard cannot produce a dated offline copy and offers a PDF export instead. `GET /me`
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Halyard demo: clean screens, no offline copy with an expiry"

### Wed, Mar 24, 2027

- 4:20 PM Dwayne Kessler: `GET /me`
- 4:36 PM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:demo2}/comments` "Ruth Odom said the screens were nice and then asked what she prints when the lights flicker. They had no answer. That is the whole demo for me."

### Thu, Mar 25, 2027

- 5:25 PM Pradeep Tathineni: Ostrander's demo and a reference call with a utility records manager. The utility took fourteen months to load its first 400 procedures and says the tool is strong but the vendor is slow to change it. `GET /me`
- 6:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Ostrander demo and reference call: strong audit trail, fourteen months to load 400"

### Fri, Mar 26, 2027

- 10:30 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:scanq}/comments` "Quotes are in: Keystone $0.11 a page and three weeks, the Knoxville bureau $0.14 and four weeks, the national chain $0.09 and nine weeks. Only Keystone makes..."
- 6:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:scanq}`
- 6:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Three demos, two reference calls, the scanning quotes and the requirement matrix"

### Mon, Mar 29, 2027

- 9:20 AM Tobias Renner: Tobias is away for a week with his family. Priya holds his signing authority for anything under $25,000, per his email, and Harriet for the rest.

### Tue, Mar 30, 2027

- 5:40 PM Sunita Bhalla: `GET /me`
- 5:58 PM Sunita Bhalla: `POST /t/{org}/projects/{project:prog}/items/{item:demo1}/comments` "Meridian supports our single sign-on and maps groups to three access levels, but the restricted fuel-handling group needs its own tenant. Aaron says that is ..."

### Thu, Apr 1, 2027

- 5:50 PM Pradeep Tathineni: `GET /me`
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/docs` "vendor-assessment-three-tools.xlsx"
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:assess}/done?p={project:prog}`
- 6:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:score}` "Meridian 54 of 63, Halyard 41, Ostrander 58 but five months. Meridian's gaps are the offline shortcut and the fuel-handling tenant, both priced and both fixa..."

### Fri, Apr 2, 2027

- 4:20 PM Aaron Whitlock: Aaron sends the tailoring statement of work: the offline shortcut, workflows, access groups and a document generator are in, the fuel-handling tenant is a separate $18,000 licence.

### Mon, Apr 5, 2027

- 12:00 PM Harriet Voss: First Monday, noon steering committee. Pradeep presents three tools. Dwayne asks about the offline copy twice. Six to nothing for Meridian, with the fuel-handling tenant held for Sunita.
- 6:15 PM Pradeep Tathineni: `GET /me`
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Committee's yes to Meridian, with the separate fuel-handling tenant"
- 6:45 PM Pradeep Tathineni: The six-to-nothing vote lives only in the sentence Pradeep typed into the signoff. Nobody can see who voted how or who abstained on earlier decisions. **(gap)** A committee's vote is typed into the body of a signoff, with no record of each voter..

### Tue, Apr 6, 2027

- 9:30 AM Tobias Renner: `GET /me`
- 9:37 AM Tobias Renner: `GET /t/{org}/projects/{project:prog}/items/{item:vendorsign}/comments`
- 9:48 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:vendorsign}/comments` "Back and caught up. I read the assessment on the plane and I agree with Meridian, but I want the fuel-handling licence in a separate line so Mina can answer ..."

### Wed, Apr 7, 2027

- 10:08 AM Sunita Bhalla: `POST /t/{org}/projects/{project:prog}/items/{item:vendorsign}/comments` "Security review is complete. Single sign-on and the three groups pass. Restricted fuel handling stays in its own tenant and I will keep the admin key for it,..."

### Thu, Apr 8, 2027

- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/waiting`

### Fri, Apr 9, 2027

- 8:55 AM Harriet Voss: `GET /me`
- 9:10 AM Harriet Voss: `PATCH /t/{org}/projects/{project:prog}/items/{item:vendorsign}` "Signed April 9 by Harriet on the group's contract: Meridian licence, tailoring and the separate fuel-handling tenant. Committee vote six to nothing on April 5."
- 9:25 AM Aaron Whitlock: Aaron confirms receipt of the signed order at 9:20 Pacific and starts the eight-week clock on Monday April 12. The test system is promised for June 7.

### Mon, Apr 12, 2027

- 9:45 AM Pradeep Tathineni: `GET /me`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/waiting/clear`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/docs` "vendor-recommendation-committee-packet.pdf"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:vpacket}/done?p={project:prog}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:prog1}/issue`

### Tue, Apr 13, 2027

- 10:20 AM Mina Castellano: `GET /me`
- 10:36 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:vendorsign}/comments` "Meridian's invoice references the PO but the fuel-handling licence is on a second PO, MC-27-0311, so please tell Aaron not to bill it against the first."

### Thu, Apr 15, 2027

- 4:45 PM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:vendorsign}/comments` "The April 15 batch ran at 3 and included your progress invoice, $22,950 under MC-27-0206. It will show in your account on the 16th."

### Fri, Apr 16, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:prog1}/payments`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Meridian chosen and signed, build clock started April 12" [S1:5]

### Mon, Apr 19, 2027

- 8:50 AM Delia Prout: Keystone's truck takes 212 Tidewater binders and 38 boxes from Buildings 1 to 3 at 6:40 am. Delia logs every box against Dwayne's index and the first scan batch starts at noon. [S1:5]
- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Inventory the three registers against what the sites really hold" [S1:5]

### Tue, Apr 20, 2027

- 11:05 AM Priya Raman: The regulator's inspector arrives at Tidewater for three days. Priya is in the field and off her phone until Thursday evening.

### Wed, Apr 21, 2027

- 6:15 PM Delia Prout: Keystone's count at day three: 11,400 pages scanned and indexed. Building 3 sent no binder, only photocopies, and Delia flags 220 pages that look like two revisions. [S1:5]

### Thu, Apr 22, 2027

- 6:40 PM Pradeep Tathineni: `GET /me`
- 6:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Building 3 has no binder and 220 photocopied pages in two revisions" [S1:5]
- 8:30 PM Priya Raman: `GET /me`
- 8:48 PM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:risk4}/comments` "1) The inspector asked to see the plan for a single system and was glad to hear July. 2) He asked how an inspection request is answered today and I told him ..."

### Fri, Apr 23, 2027

- 6:10 PM Pradeep Tathineni: `GET /me`
- 6:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:risk4}/comments` "Understood on the pack. It is not in the vendor's statement of work, so I will write what it needs and put a price on it before it lands on Aaron or on us. T..."

### Mon, Apr 26, 2027

- 9:30 AM Dwayne Kessler: Dwayne's knee surgery is at 7 am. Ruth Odom, the Building 2 supervisor, takes over his program duties until May 10 and has a limit set in writing by Tobias.

### Tue, Apr 27, 2027

- 5:30 PM Lucinda Marsh: `GET /me`
- 5:38 PM Lucinda Marsh: `GET /t/{org}/projects/{project:prog}/items/{item:inv}/comments`
- 5:48 PM Lucinda Marsh: `POST /t/{org}/projects/{project:prog}/items/{item:inv}/comments` "Pine Hollow's register lists 412 folders and I counted 1,163 documents inside them. I am logging each one with its owner tonight and tomorrow so you are not ..."

### Wed, Apr 28, 2027

- 6:45 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:inv}`
- 6:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:inv}/comments` "I moved the inventory to May 7 because Pine Hollow's folders turned out to be three times what the register said. The standard and the first wave keep their ..."

### Thu, Apr 29, 2027

- 5:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:m2}` [S1:5]

### Fri, Apr 30, 2027

- 9:20 AM Tobias Renner: `GET /me`
- 9:40 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:inv}/comments` "Harriet asked this morning why 3,000 became 3,400 in one month. I told her the registers lied, and I said I would stand behind you saying so in the packet."

### Mon, May 3, 2027

- 9:45 AM Pradeep Tathineni: `GET /me`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Document generator for the inspector: a pack of procedures by date, owner and approver" [S1:6]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Thirty-eight decommissioning records procedures added to the first system" [S1:5]
- 6:35 PM Gerald Okafor: `GET /me`
- 6:50 PM Gerald Okafor: `POST /t/{org}/projects/{project:prog}/items/{item:chg1}/comments` "They were on nobody's list because the engineering rule predates the merger. I would rather pay for them now than find a missing one in July with the inspect..." [S1:6]

### Tue, May 4, 2027

- 10:00 AM Mina Castellano: `GET /me`
- 10:18 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:chg2}/comments` "Two change orders in two days under the same PO. I can only add them to MC-27-0206 if the amendment is initialed by the person who signed it, so Harriet or T..."
- 6:30 PM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:chg1}/approve-change`

### Wed, May 5, 2027

- 9:55 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:chg2}/approve-change`
- 5:50 PM Pradeep Tathineni: `GET /me`
- 6:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Wave 1: Oak Flats, 52 procedures plus the 38 added decommissioning records procedures" [S1:6]
- 6:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Wave 2: Pine Hollow's forty waste procedures and the fourteen group-wide ones" [S1:6]
- 6:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Wave 3: Tidewater's sixty-one fuel-handling procedures from the scanned binders" [S1:6]
- 6:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/relations`
- 6:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Building 1: eighteen procedures, signed pages checked one by one" [S1:6]
- 7:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Building 2: twenty-six procedures, and the rule about the newer date" [S1:6]
- 7:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Building 3: seventeen procedures rebuilt from 129 current photocopied pages" [S1:6]

### Thu, May 6, 2027

- 9:10 AM Priya Raman: `GET /me`
- 9:35 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:w3}/comments` "Ruth and I finished the Building 3 photocopies yesterday. 129 pages are current, 91 are the old revision. I will put the 91 in the quality office drawer, not..."
- 5:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:risk4}`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Wave plan, change order write-ups and the Building 3 comparison with Priya"

### Fri, May 7, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/docs` "documentation-standard-v1-0-for-signature.docx" [S1:3]
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:standard}/done?p={project:prog}`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/docs` "governance-workflows-interim-and-future.pdf" [S1:3]
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:govflow}/done?p={project:prog}`
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Priya and Harriet sign the documentation standard and the two governance workflows"

### Mon, May 10, 2027

- 10:10 AM Dwayne Kessler: Dwayne back from surgery with a cane. He reads the weekend's messages from Ruth and says the supervisors have been told every day what week of the program it is.
- 4:10 PM Dwayne Kessler: `GET /me`
- 4:26 PM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:w3}/comments` "Back at my desk. Wave 3 is sixty-one procedures from my binders and I want a supervisor beside every one of them when it is approved. Ruth has volunteered Ly..."

### Tue, May 11, 2027

- 9:35 AM Priya Raman: `GET /me`
- 9:58 AM Priya Raman: `PATCH /t/{org}/projects/{project:prog}/items/{item:stdsign}` "Priya signed May 11 for Quality and Regulatory Compliance with one note: any procedure under two signatures keeps both on the tool's approval step, never one..."

### Wed, May 12, 2027

- 8:50 AM Harriet Voss: `GET /me`
- 9:08 AM Harriet Voss: `PATCH /t/{org}/projects/{project:prog}/items/{item:stdsign}` "Signed May 12 by Harriet after Priya on May 11. One template, one revision rule, interim workflow in force from today, the tool's workflow from July 12. Two ..."
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Standard signed, inventory at 3,412 documents, two changes agreed" [S1:5]
- 6:36 PM Pradeep Tathineni: `POST /t/{org}/views` "Waiting on a site head or the vendor"
- 6:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:m2}` [S1:5]

### Thu, May 13, 2027

- 4:10 PM Colm Ferris: `GET /me`
- 4:28 PM Colm Ferris: `POST /t/{org}/projects/{project:prog}/items/{item:upd3}/comments` "I have held eighteen team meetings since March and I am booked for twenty-nine more before July. The plant crews ask the same thing every time: will the scre..." [S1:8]

### Fri, May 14, 2027

- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Standard sign-off round, inventory reconciliation and the two change orders" [S1:5]

### Mon, May 17, 2027

- 9:20 AM Lucinda Marsh: Lucinda starts a week of leave at her sister's lake house. She hands her wave 2 sign-offs to her two senior owners in writing and answers nothing until Saturday.
- 5:40 PM Pradeep Tathineni: `GET /me`
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Sandbox acceptance run 1: two-signature approval across groups"

### Wed, May 19, 2027

- 3:30 PM Aaron Whitlock: Vendor opens the sandbox Wednesday as promised, with Oak Flats' fifty-two procedures loaded from the inventory sheet. The workflow editor is still the vendor's default.

### Thu, May 20, 2027

- 4:15 PM Gerald Okafor: `GET /me`
- 4:22 PM Gerald Okafor: `GET /t/{org}/projects/{project:prog}/items/{item:uat1}/comments`
- 4:34 PM Gerald Okafor: `POST /t/{org}/projects/{project:prog}/items/{item:uat1}/comments` "Ran step 14 of the vessel cutting procedure with Sunita as the second signer. It let her approve her own edit. That is exactly what two signatures are meant ..."
- 6:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:uat1}`
- 7:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "The sandbox lets one person be both signers on a decommissioning step"

### Fri, May 21, 2027

- 10:05 AM Priya Raman: `GET /me`
- 10:11 AM Priya Raman: `GET /t/{org}/projects/{project:prog}/items/{item:inc1}/comments`
- 10:20 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:inc1}/comments` "This is the standard's whole point and the reason I would sooner slip a week than go live with it. I am not logging it as a finding, it is a defect in a test..."
- 4:30 PM Aaron Whitlock: Aaron calls from Seattle. The approver rule is a setting not enabled for this tenant. The fix takes two days, but the workflow review slips the tailoring four days to June 11.
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/stream` "Meridian confirmed the author-as-second-signer problem is a tenant setting and not the product. The fix and a second test are in this week. The test system m..."
- 6:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}`

### Mon, May 24, 2027

- 9:50 AM Tobias Renner: `GET /me`
- 10:10 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:inc1}/comments` "I want the retest signed by Gerald and Sunita and a note to Harriet before the committee hears about it from Aaron. Four days is acceptable if nothing else m..."
- 6:20 PM Pradeep Tathineni: `GET /me`
- 6:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Offline copy for Tidewater: three clicks, a dated watermark and a one-hour expiry"

### Tue, May 25, 2027

- 4:05 PM Sunita Bhalla: `GET /me`
- 4:22 PM Sunita Bhalla: `POST /t/{org}/projects/{project:prog}/items/{item:inc1}/comments` "Retest with Gerald this afternoon: the author is greyed out as second signer and the tool shows why. I also tested a signer who left the group last month and..."
- 6:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:inc1}`
- 6:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:uat1}`

### Wed, May 26, 2027

- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Sandbox runs, the signer defect with Gerald and Sunita, and the stream note to the committee"

### Thu, May 27, 2027

- 9:35 AM Colm Ferris: `GET /me`
- 9:42 AM Colm Ferris: `GET /t/{org}/projects/{project:prog}`
- 9:55 AM Colm Ferris: `POST /t/{org}/projects/{project:prog}/items` "Learning rooms: drop-in at each site, six weeks from Tuesday, June 1" [S1:10]
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:rooms}/comments` "I will run the Tidewater rooms myself for the first two weeks because that is where I want to hear what breaks. Colm, can the Thursday room at Tidewater star..." [S1:10]

### Fri, May 28, 2027

- 10:00 AM Colm Ferris: `POST /t/{org}/projects/{project:prog}/items/{item:rooms}/comments` "Done. The Tidewater Thursday room is 2:30 to 5:30 so both shifts can catch it. The first recorded demo, about nine minutes on opening a procedure and printin..."

### Tue, Jun 1, 2027

- 9:40 AM Colm Ferris: The first learning room, Tuesday at Oak Flats. Fourteen people come, eleven with a question already written on paper. The recorded demo has 212 views by noon. [S1:10]
- 4:50 PM Pradeep Tathineni: `GET /me`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Wave 1 loaded in the sandbox, 90 procedures, learning rooms open" [S1:10]

### Thu, Jun 3, 2027

- 4:25 PM Gerald Okafor: `GET /me`
- 4:44 PM Gerald Okafor: `POST /t/{org}/projects/{project:prog}/items/{item:w1}/comments` "Twenty-six left to review and nine of the owners are on a rotation to Pine Hollow next week. I can finish by the 4th only if Priya takes the eleven that are ..."

### Fri, Jun 4, 2027

- 10:15 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:w1}/comments` "I took the eleven this morning, ten approved and one sent back to its owner because the equipment number is a typo. The other fifteen are Gerald's."
- 5:30 PM Gerald Okafor: `PATCH /t/{org}/projects/{project:prog}/items/{item:w1}` "Load, map and review for Oak Flats: 52 procedures and the 38 added records procedures. Approved by Gerald and Priya, the last on June 4. Two-signature rule h..." [S1:6]
- 6:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:m1}` [S1:6]

### Mon, Jun 7, 2027

- 9:25 AM Pradeep Tathineni: `GET /me`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 10:05 AM Lucinda Marsh: `GET /me`
- 10:11 AM Lucinda Marsh: `GET /t/{org}/projects/{project:prog}`
- 10:22 AM Lucinda Marsh: `POST /t/{org}/projects/{project:prog}/items/{item:w2}/comments` "I finally read wave 2 properly. Two of my senior owners reviewed nineteen procedures while I was on leave and did it right, with dates on the eleven. I am re..."

### Tue, Jun 8, 2027

- 4:40 PM Hugh Tarrant: Hugh Tarrant reads the first readiness evidence pack at home. He wants a score per site and per team, not a single number, and emails Tobias his three questions before the audit committee on the 25th.

### Wed, Jun 9, 2027

- 9:15 AM Tobias Renner: `GET /me`
- 9:21 AM Tobias Renner: `GET /t/{org}/projects/{project:prog}`
- 9:36 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items` "Readiness evidence for Hugh Tarrant: score by site, team and system" [S1:8]
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/docs` "business-readiness-scorecard-june-9.xlsx" [S1:8]
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:score1}/done?p={project:prog}`

### Thu, Jun 10, 2027

- 10:00 AM Colm Ferris: `POST /t/{org}/projects/{project:prog}/items/{item:readreq}/comments` "Evidence for Oak Flats and the group teams is in. Pine Hollow is half in because Lucinda's second shift lead is on days off. Tidewater has the sign-in sheets..."
- 11:40 AM Pradeep Tathineni: Colm exports the scorecards as PDF and emails them to Hugh every Friday, because Hugh is outside the group and has no way into the project. **(gap)** An outside reviewer can only be added as a member of the whole project, so Colm emails exports by hand..

### Fri, Jun 11, 2027

- 4:05 PM Aaron Whitlock: Friday afternoon, Pacific time. The tailored test system goes live as re-promised. Aaron emails the URL and the list of what is configured and what waits until after go-live.
- 5:55 PM Pradeep Tathineni: `GET /me`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Tailored system delivered June 11, readiness at amber on three of nine lines"

### Mon, Jun 14, 2027

- 9:30 AM Dwayne Kessler: `GET /me`
- 4:15 PM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:uat2}/comments` "Ruth and Lyle pulled the offline copy three times with the cable out. It printed, it was stamped, and it carried the date. Lyle asked if he could get his nam..."
- 6:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:uat2}`

### Tue, Jun 15, 2027

- 10:35 AM Lucinda Marsh: `GET /me`
- 7:10 PM Lucinda Marsh: `PATCH /t/{org}/projects/{project:prog}/items/{item:w2}` "Pine Hollow forty and the fourteen group-wide procedures approved June 15. Eleven undated procedures all carry a review date now, owner kept, old letters shown." [S1:6]
- 7:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:m1}` [S1:6]

### Wed, Jun 16, 2027

- 4:20 PM Pradeep Tathineni: `GET /me`
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Nine Tidewater procedures loaded under Pine Hollow's numbers in the trial load" [S1:6]
- 5:05 PM Delia Prout: Delia re-checks Keystone's index at the bureau: the column was swapped in the third batch only. She resends the corrected file the same evening and credits the re-index at no charge.

### Thu, Jun 17, 2027

- 9:25 AM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:inc2}/comments` "Ruth found it in four minutes because she knows the binder. I told her that is why the supervisors check, and not the screen."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:inc2}/comments` "Corrected index loaded this morning and the nine are back in the fuel-handling series with their dates. I checked all sixty-one against Keystone's batch list..."
- 10:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:inc2}`
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Trial load comparison with Ruth, corrected index and Hugh's scoring sheet"

### Mon, Jun 21, 2027

- 9:50 AM Sunita Bhalla: `GET /me`
- 9:57 AM Sunita Bhalla: `GET /t/{org}/projects/{project:prog}/items/{item:readreq}/comments`
- 10:12 AM Sunita Bhalla: `POST /t/{org}/projects/{project:prog}/items/{item:readreq}/comments` "End-to-end test of the fuel-handling tenant passed on Friday with five Tidewater accounts. One badge reader at Building 3 takes eight seconds to hand the sig..."

### Wed, Jun 23, 2027

- 6:05 PM Pradeep Tathineni: `GET /me`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/docs` "business-readiness-scorecard-june-23.xlsx"
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:score2}/done?p={project:prog}`

### Thu, Jun 24, 2027

- 9:55 AM Dwayne Kessler: `GET /me`
- 10:03 AM Dwayne Kessler: `PATCH /t/{org}/projects/{project:prog}/items/{item:w3a}`
- 10:07 AM Dwayne Kessler: `PATCH /t/{org}/projects/{project:prog}/items/{item:w3b}`
- 10:11 AM Dwayne Kessler: `PATCH /t/{org}/projects/{project:prog}/items/{item:w3c}`
- 10:15 AM Dwayne Kessler: `PATCH /t/{org}/projects/{project:prog}/items/{item:w3}` "Sixty-one Tidewater fuel-handling procedures compared with the paper by a supervisor and approved in the tool, the last on June 24. Building 3's 129 current ..." [S1:6]
- 5:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:m1}` [S1:6]

### Fri, Jun 25, 2027

- 10:20 AM Priya Raman: `GET /me`
- 10:40 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:w3}/comments` "Quality office check on all three waves: 205 procedures, no orphan owners, every revision carries a date and an approver. I am comfortable putting my name to..."
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices` [S1:6]
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:prog2}/issue`

### Mon, Jun 28, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Cutover weekend, hour by hour: Friday 3 pm freeze to Monday 6 am live" [S1:6]
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Verification sample at Oak Flats: twenty procedures, Gerald and a radiological protection owner" [S1:6]
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Verification sample at Pine Hollow: twenty procedures, Lucinda and a shift lead" [S1:6]
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Verification sample at Tidewater: twenty procedures, Dwayne and a supervisor from each building" [S1:6]
- 6:20 PM Tobias Renner: `GET /me`
- 6:41 PM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:cutover}/comments` "Binders staying on the desk the first week is the right call and I will say so at the Thursday town hall. If anyone in a plant wants them gone, that is a Har..."

### Tue, Jun 29, 2027

- 10:25 AM Hugh Tarrant: Hugh's audit committee note, circulated Tuesday: amber on Tidewater training and one open vendor defect. Monday goes ahead only if the third assessment is green on both.
- 5:50 PM Pradeep Tathineni: `GET /me`
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Go or no-go for Monday, July 12: Harriet decides on the third readiness assessment"

### Wed, Jun 30, 2027

- 9:35 AM Colm Ferris: `GET /me`
- 9:58 AM Colm Ferris: `POST /t/{org}/projects/{project:prog}/items/{item:rooms}/comments` "Four weeks in: 611 drop-ins across the three sites, 87 percent of Tidewater supervisors have opened a real procedure, and the most common question is where t..." [S1:8]

### Thu, Jul 1, 2027

- 11:10 AM Mina Castellano: `GET /me`
- 11:28 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:gonogo}/comments` "The July 1 batch paid your June 25 invoice, $22,950, and I added the PO to the Meridian line for the fuel-handling licence that was missing it. Tell me if go..."

### Fri, Jul 2, 2027

- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:prog2}/payments`

### Sat, Jul 3, 2027

- 9:30 AM Sunita Bhalla: Saturday rehearsal, 9:30 am. Aaron on video, Sunita, Priya and Pradeep at the group office. A complete cutover from freeze to sample verification runs in six hours instead of the planned five.
- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Rehearsal: the inspector's document pack takes forty minutes to generate" [S1:6]
- 6:30 PM Priya Raman: `GET /me`
- 6:48 PM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:inc3}/comments` "Everything else in the rehearsal passed, and my sample of twenty was right. The pack is the one I promised the inspector, so I cannot sign the go until it is..."

### Tue, Jul 6, 2027

- 10:35 AM Aaron Whitlock: Tuesday after the holiday. Aaron's team ships a patch that limits the report to approved revisions. Pradeep reruns it Wednesday against the Oak Flats and Tidewater samples.
- 5:20 PM Pradeep Tathineni: `GET /me`

### Wed, Jul 7, 2027

- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:inc3}/comments` "Patch applied. A full year of approved procedures across all three sites now runs in three minutes ten seconds, and the output matches test 14 line for line...."

### Thu, Jul 8, 2027

- 9:25 AM Priya Raman: `GET /me`
- 9:40 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:inc3}/comments` "I ran it myself at 9:05, 3 minutes 22 seconds, and read thirty pages of it. Closed from my side."
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:inc3}`
- 10:20 AM Harriet Voss: The go or no-go meeting was moved from Friday to Thursday because Harriet flies Friday. Third assessment is green on training at 92 percent and on the vendor defect. Harriet says go.
- 10:55 AM Harriet Voss: `GET /me`
- 11:01 AM Harriet Voss: `GET /t/{org}/projects/{project:prog}/items/{item:gonogo}/comments`
- 11:12 AM Harriet Voss: `PATCH /t/{org}/projects/{project:prog}/items/{item:gonogo}` "Decided July 8: go for Monday, July 12. Tidewater training at 92 percent, the generator under four minutes and the rehearsal passed. Binders stay on desks fo..."
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Rehearsal Saturday, generator patch retest, go or no-go packet and cutover runbook"

### Fri, Jul 9, 2027

- 4:25 PM Pradeep Tathineni: `GET /me`
- 4:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:cutover}` "Friday 3 pm freeze started. Old systems read-only at 3:02. Meridian's final load is Saturday at 8 am Pacific. Sunday's verification is at 1 pm at the group o..."
- 4:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/deliverables/{deliverable:d7}`

### Sat, Jul 10, 2027

- 3:30 PM Aaron Whitlock: Saturday, Meridian's final delta load finishes at 11:40 am Pacific. 214 procedures, 3,412 documents and 1,140 people's accounts are in. Sunita switches the sign-on at 4 pm Eastern.

### Sun, Jul 11, 2027

- 4:20 PM Priya Raman: Sunday verification. Priya and the three site heads sample twenty procedures each. Fifty-nine of sixty are correct and the sixtieth has a revision date one day off, which Gerald fixes on his phone.
- 7:30 PM Priya Raman: `GET /me`
- 7:46 PM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:cutover}/comments` "Fifty-nine of sixty. The sixtieth was a one-day date error at Oak Flats and Gerald corrected it with the second signature on his phone. I am signing off on M..." [S1:1]

### Mon, Jul 12, 2027

- 6:15 AM Colm Ferris: Monday, July 12, 6:10 am at the Oak Flats gate. The first shift scans in and Colm stands at the entrance with a laminated card. By 8:45 about half of the site's day staff have opened the tool. [S1:7]
- 7:20 AM Pradeep Tathineni: `GET /me`
- 7:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:cvo}`
- 7:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:cvp}`
- 7:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:cvt}`
- 7:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:cutover}`
- 7:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 7:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Go-live Monday: one system for three sites" [S1:9]
- 9:10 AM Lucinda Marsh: `GET /me`
- 9:28 AM Lucinda Marsh: `POST /t/{org}/projects/{project:prog}/items/{item:golive}/comments` "Pine Hollow's night shift lead could not find the cask-handling procedure because the search defaulted to Oak Flats. I sent her the filter at 5:40 and she ha..."
- 4:10 PM Dwayne Kessler: `GET /me`
- 4:24 PM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:golive}/comments` "Building 2 asked for the offline copy nine times by 3 pm and Lyle had the log filled by 3:30. Not one binder was opened, though three supervisors kept theirs..."
- 5:50 PM Colm Ferris: `GET /me` [S1:7]
- 6:05 PM Colm Ferris: `POST /t/{org}/projects/{project:prog}/items/{item:golive}/comments` "By the 6 pm count 64 percent of on-site staff had opened the tool, 61 percent of them at Tidewater. The remaining plant crews start tomorrow after their brie..." [S1:7]
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices` [S1:2]
- 6:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:golive}/issue`

### Tue, Jul 13, 2027

- 10:10 AM Mina Castellano: `GET /me`
- 10:16 AM Mina Castellano: `GET /t/{org}/projects/{project:prog}/contract`
- 10:25 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:golive}/dispute` **(gap)** expected 200, got 403: The decision maker or an admin of your organization disputes an invoice..
- 10:41 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:gonogo}/comments` "The system would not let me hold the invoice myself. Tobias, please open the dispute on my behalf so it shows as held for the PO terms and not as late."
- 1:05 PM Tobias Renner: `GET /me`
- 1:12 PM Tobias Renner: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:golive}/dispute`
- 4:15 PM Hugh Tarrant: Hugh Tarrant visits Tidewater at the 3 pm change on Tuesday, sits with Ruth Odom for forty minutes and watches two supervisors print offline copies. He writes up the visit that night.

### Wed, Jul 14, 2027

- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "HR's read-and-understood record counted 212 acknowledgments twice"

### Thu, Jul 15, 2027

- 10:05 AM Aaron Whitlock: Aaron's team runs a dedupe on the acknowledgment table overnight Pacific time and sends the before and after counts. Pradeep checks twenty names from each old register against the screen.
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:inc4}/comments` "The 212 doubles are removed and nothing real was lost. I checked sixty names against the old spreadsheets and all sixty match. HR can export the record again."
- 5:45 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:inc4}`

### Fri, Jul 16, 2027

- 9:50 AM Tobias Renner: `GET /me`
- 10:12 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:golive}/comments` "Week one is done. Fourteen supervisors have asked me whether the binders can go and I said the answer comes after Hugh's report has gone to Harriet."

### Mon, Jul 19, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Week one: 46 questions, three real defects, no binder opened in anger" [S1:7]

### Tue, Jul 20, 2027

- 10:15 AM Hugh Tarrant: Hugh files his closing report with the audit committee at 10 am: readiness plan met on all nine lines, one note that Tidewater's training should repeat in October. He copies Tobias and Mina.
- 11:20 AM Mina Castellano: `GET /me`
- 11:36 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:gonogo}/comments` "Hugh's report is filed and in my folder, so the go-live invoice is released for the August 2 batch under MC-27-0206. Sorry about the hold, it is the way the ..."

### Wed, Jul 21, 2027

- 5:25 PM Pradeep Tathineni: `GET /me`
- 5:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:golive}/dispute/resolve`

### Thu, Jul 22, 2027

- 10:30 AM Priya Raman: The regulator's records office emails Priya for every procedure approved since April 1 and wants it by end of day. Last time this took Priya's team nine days.
- 4:50 PM Priya Raman: `GET /me`
- 4:57 PM Priya Raman: `GET /t/{org}/projects/{project:prog}/items/{item:golive}/comments`
- 5:08 PM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:golive}/comments` "The regulator asked this morning for every procedure approved since April 1. I ran the pack at 10:40, it was 3 minutes 8 seconds for 311 revisions, and I sen..." [S1:6]

### Fri, Jul 23, 2027

- 9:45 AM Harriet Voss: `GET /me`
- 9:51 AM Harriet Voss: `GET /t/{org}/projects/{project:prog}`
- 10:02 AM Harriet Voss: `POST /t/{org}/projects/{project:prog}/items` "Retire the paper binders at Tidewater on August 2"
- 3:35 PM Dwayne Kessler: `GET /me`
- 3:50 PM Dwayne Kessler: `POST /t/{org}/projects/{project:prog}/items/{item:binders}/comments` "I am ready. Thirty years of binders in a van is a strange thing to say yes to, but Lyle's log shows eighty-one offline copies and no one has needed a page th..."
- 4:20 PM Harriet Voss: `PATCH /t/{org}/projects/{project:prog}/items/{item:binders}` "Decided July 23 by Harriet before she left: binders leave Tidewater on August 2, kept for seven years in Keystone's storage, offline copies stay as the fallb..."

### Mon, Jul 26, 2027

- 9:00 AM Harriet Voss: Harriet is on a plane to a conference in Seville for the week. Tobias holds the group's decisions until Friday the thirtieth.
- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "The tool's administration runbook: groups, owners, reviews and the document pack"
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "The migration record: 205 procedures, 3,412 inventoried documents and who owns each" [S1:5]
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Training pack, recorded demos and the quick guides for supervisors" [S1:10]

### Tue, Jul 27, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/docs` "meridian-administration-runbook-v1.pdf"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:runbook}/done?p={project:prog}`
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/docs` "go-live-report-and-lessons.pdf"
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:report}/done?p={project:prog}` [S1:8]

### Wed, Jul 28, 2027

- 10:10 AM Sunita Bhalla: `GET /me`
- 10:30 AM Sunita Bhalla: `POST /t/{org}/projects/{project:prog}/items/{item:h1}/comments` "I added a person and removed a leaver from the runbook alone, no help, in under four minutes each. The fuel-handling tenant section needs the second admin's ..."
- 5:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:h1}`

### Thu, Jul 29, 2027

- 4:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:h2}`
- 4:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:h3}`
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Hypercare week two, the inspector pack on Thursday, runbook and the go-live report"

### Fri, Jul 30, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/handover`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices` [S1:6]
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:fin}/issue`

### Mon, Aug 2, 2027

- 10:20 AM Mina Castellano: `GET /me`
- 10:38 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:binders}/comments` "The August 2 batch included the go-live invoice, $13,770. On the final one, line three says document generator specification, but Meridian's statement of wor..."
- 2:30 PM Dwayne Kessler: The Keystone truck loads the Tidewater binders from the three buildings at 2:30 pm. Dwayne signs the transfer sheet and keeps the empty shelf label from Building 1 on his own desk.
- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:golive}/payments`
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:binders}/comments` "Mina is right: four of the sixteen hours were Meridian's own training for your report writers. I am crediting $600 against the final invoice, so it comes to ..."
- 6:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices`
- 6:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:cred}/issue`

### Wed, Aug 4, 2027

- 9:40 AM Tobias Renner: `GET /me`
- 9:46 AM Tobias Renner: `GET /t/{org}/projects/{project:prog}`
- 9:55 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:h2}/comments` "Priya, Sunita and I read the runbook against the live tenant yesterday and found one wrong screen name. Pradeep has already corrected it, so I am comfortable..."
- 5:25 PM Tobias Renner: `POST /t/{org}/projects/{project:prog}/handover/accept` [S1:6]

### Thu, Aug 5, 2027

- 9:05 AM Harriet Voss: `GET /me`
- 9:25 AM Harriet Voss: `POST /t/{org}/projects/{project:prog}/items/{item:h1}/comments` "I am back and have read Tobias's acceptance and Hugh's note. I will say plainly that I thought July 12 was a hope and not a date, and I was wrong."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Free fixes through August 29, then by the hour when you ask" [S1:6]
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`

### Wed, Aug 11, 2027

- 9:45 AM Lucinda Marsh: `GET /me`
- 10:02 AM Lucinda Marsh: `POST /t/{org}/projects/{project:prog}/items/{item:care}/comments` "One of my owners retired on Friday and nine procedures list her as owner. I changed four myself and the screen would not let me reassign the other five becau..."
- 6:10 PM Pradeep Tathineni: `GET /me`
- 6:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:care}/comments` "That is the runbook's rule working as written: a procedure under two signatures needs the new owner to accept before the old one is removed. I will walk you ..."

### Thu, Aug 12, 2027

- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Owner change for five two-signature procedures with Lucinda and the new owner. Care plan, not billed" [S1:6]

### Mon, Aug 16, 2027

- 10:15 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:care}/comments` "The August 16 batch paid the final invoice at $21,870 after the credit, under PO MC-27-0206. That closes the PO with $0 left."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:fin}/payments`

### Wed, Aug 18, 2027

- 4:40 PM Priya Raman: `GET /me`
- 4:58 PM Priya Raman: `POST /t/{org}/projects/{project:prog}/items` "After Tuesday's vendor update the approval screen shows the approver's name last"
- 6:15 PM Pradeep Tathineni: `GET /me`
- 6:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:ask2}/triage`

### Thu, Aug 19, 2027

- 3:10 PM Aaron Whitlock: Aaron admits the update changed the approval screen layout across all customers. His team restores the signer order for this tenant by Friday and adds a note to the next release checklist.

### Fri, Aug 20, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:ask2}/comments` "Meridian restored the order today and I confirmed on the live tenant with a test step: author first, second approver directly under it, nothing below the fol..."
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Approval screen defect after the vendor's update: triage, vendor call and live retest. Care plan, not billed"

### Mon, Aug 23, 2027

- 10:25 AM Priya Raman: `POST /t/{org}/projects/{project:prog}/items/{item:ask2}/comments` "Looked at it Friday and again this morning. The signer order is right and I added a line to the quality office checklist to look at that screen after every v..."
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "What I would keep and change the next time three sites have to become one" [S1:4]

### Wed, Sep 1, 2027

- 10:40 AM Tobias Renner: `GET /me`
- 10:58 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items` "HR wants a report of who has not read the latest revision, by manager" [S1:6]

### Thu, Sep 2, 2027

- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:ask3}/triage`

### Fri, Sep 3, 2027

- 9:35 AM Tobias Renner: `POST /t/{org}/projects/{project:prog}/items/{item:ask3}/comments` "Yes, up to four hours, under a new PO that Mina opened this morning, MC-27-0488. Please bill it against that and not the closed one."

### Wed, Sep 8, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Unacknowledged-revisions report by manager, built and tested with Sheena"
- 5:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:ask3}/comments` "The report is live in the tool and Sheena ran it for the Pine Hollow managers. It took 3.5 hours, so it will be on a $525 invoice referencing MC-27-0488."
- 6:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:ask3}`

### Thu, Sep 9, 2027

- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:care}/issue`

### Wed, Sep 15, 2027

- 11:20 AM Mina Castellano: `GET /me`
- 11:35 AM Mina Castellano: `POST /t/{org}/projects/{project:prog}/items/{item:ask3}/comments` "The care invoice, $525, went out in today's batch under MC-27-0488."
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:care}/payments`

### Tue, Oct 12, 2027

- 9:45 AM Colm Ferris: The October refresher at Tidewater, Hugh's suggestion, is held as a single learning room on Tuesday morning. Thirty-two supervisors and shift leads attend and only two had questions. [S1:10]
- 4:10 PM Colm Ferris: `GET /me`
- 4:26 PM Colm Ferris: `POST /t/{org}/projects/{project:prog}/items/{item:h3}/comments` "Refresher done. Thirty-two attended, two had questions, and the intranet page now shows the recorded demos as the first thing under Procedures." [S1:8]

### Tue, Oct 26, 2027

- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move` [S1:2]
