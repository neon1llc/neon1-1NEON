# CDA-E10: Research nonprofit outgrows its free account and moves its archive and AI search to the cloud

Open Shore Research (58 staff, 6 partner labs), cloud devops ai, chaos, full -> established workflow, 2027-01-04 to 2028-12-31.

A coastal research nonprofit has 46 working items on a free account when it hits the 50-item limit, converts, and asks neon1 to move its archive and AI search to the cloud. The director goes on leave, a flood and a vendor failure interrupt the work, hours pass the estimate, an invoice goes overdue and is partly disputed, and the account is suspended for inactivity before it is recommissioned.

Replay: 248 events, 237 calls. 231 native, 2 workaround, 15 gap, 0 outside 1NEON. 0 access events missing.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Ellen Park, Executive Director | admin | sponsor, decision_maker | Reads and answers on her phone, usually before 8 a.m. Eastern; no laptop in the field. |
| Mateo Silva, Data Engineer | editor | tech_contact, stakeholder | Works from a laptop in Eastern or Pacific time; can edit but cannot approve spend. |
| Nora Bell, Research Librarian | editor | stakeholder | Uses a screen reader; Spanish is her first language. |
| Imani Okafor, Partner Lab Coordinator, Accra | viewer | stakeholder | Phone only, Ghana time, limited English; cannot approve spend. |
| Luis Romero, Field Station Manager | editor | stakeholder | Satellite internet, Pacific time; uploads fail on weak links. |
| Dana Cho, Interim Director of Operations | admin | decision_maker | Appears in March 2027 as interim decision maker when Ellen is on leave. |
| Dev Malik, Subcontractor, Cedar Ridge Systems | viewer | observer | Subcontractor on neon1's side; reads only, removed when the cover ends. |
| Rafi Green, Board Secretary | outside 1NEON | stakeholder | Has no account; uses Ellen's phone for signatures once. |
| Saira Chen, Account manager, model hosting vendor | outside 1NEON |  | Vendor contact outside the portal. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [U.S. Government Accountability Office, audit report on a failed system replacement (GAO-24-107223, September 2024)](https://www.gao.gov/products/gao-24-107223) (large)
  1. "In 2013, the Bureau tried to modernize a critical IT system it uses to track oil and gas activities."
  2. "BLM declared it a failure in 2021."
  3. "the new system required an additional 564,770 hours of labor to complete tasks in 2021 alone"
  4. "costing over $19 million in lost productivity"
  5. "Interior could not use the new system as the system of record"
  6. "relying instead on paper records"
  7. "the system cost at least $40 million—triple BLM's original estimate"
  8. "was fully deployed 4 years later than planned"
  9. "BLM did not have an approved baseline for the system until over 2 years into the effort"
  10. "BLM has started a new initiative intended to replace the system"

## Log

### Mon, Jan 4, 2027

- 8:12 AM Ellen Park: Ellen signs up from her phone before 8:15 a.m. Eastern. The lab archive of 41 years of field data sits on two aging servers and an AI search pilot is half built. `POST /auth/signup` "Ellen Park"
- 8:20 AM Ellen Park: `GET /me`
- 8:41 AM Ellen Park: `POST /t/{org}/projects` "Research archive and AI search"
- 9:10 AM Ellen Park: `POST /t/{org}/members/invite`
- 9:18 AM Ellen Park: `POST /t/{org}/members/invite`
- 9:24 AM Ellen Park: Ellen tries to make the board secretary an administrator so he can sign for her when she travels. A free account never has a second admin. `POST /t/{org}/members/invite` [S1:2]
- 9:30 AM Ellen Park: `POST /t/{org}/members/invite`
- 11:02 AM Mateo Silva: `GET /me`
- 12:20 PM Nora Bell: `GET /me`
- 5:45 PM Imani Okafor: `GET /me`
- 5:47 PM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Search should answer from our notebooks and say which page it used"

### Tue, Jan 5, 2027

- 6:55 AM Imani Okafor: `POST /t/{org}/projects/{project:main}/items` "Please make the field data available to Accra without emailing zip files" [S1:3]
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req2}/triage`

### Wed, Jan 6, 2027

- 9:10 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Which servers hold the field data, and when were they last backed up?"
- 11:17 AM Mateo Silva: `POST /t/{org}/projects/{project:main}/items` "What do partner labs in Accra, Dakar and Lima need to read, and how do they get it today?"
- 1:24 PM Nora Bell: `POST /t/{org}/projects/{project:main}/items` "Which notebooks are scanned, which are only paper?"
- 3:31 PM Mateo Silva: `POST /t/{org}/projects/{project:main}/items` "List every dataset by year and size"
- 5:10 PM Nora Bell: `POST /t/{org}/projects/{project:main}/items` "Photograph the shelf of paper notebooks for the catalog" [S1:4]
- 7:17 PM Mateo Silva: `POST /t/{org}/projects/{project:main}/items` "The two servers are eight years old and one fan alarm has been ignored since autumn"

### Thu, Jan 7, 2027

- 9:24 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Nobody has ever tried to restore the weekly tape"
- 11:31 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Restricted station coordinates must not appear in search answers"
- 1:10 PM Nora Bell: `POST /t/{org}/projects/{project:main}/items` "Every answer cites a file and page"
- 3:17 PM Nora Bell: `POST /t/{org}/projects/{project:main}/items` "Spanish and French questions work as well as English"
- 5:24 PM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Grant reporting is due June 30 and cannot pause for migration" [S1:5]
- 7:31 PM Mateo Silva: `POST /t/{org}/projects/{project:main}/items` "Satellite link at the field station cannot carry large uploads in the day"

### Fri, Jan 8, 2027

- 9:10 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Write down who owns each dataset"
- 11:17 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Check the licence on each partner lab's shared data"
- 1:24 PM Mateo Silva: `POST /t/{org}/projects/{project:main}/items` "Inventory the AI pilot's cloud bills for the last six months"
- 3:31 PM Mateo Silva: `POST /t/{org}/projects/{project:main}/items` "What does the AI pilot do when a source is missing?"
- 5:10 PM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Collect the retention rules from the two main funders" [S1:6]
- 7:17 PM Nora Bell: `POST /t/{org}/projects/{project:main}/items` "Scanned notebooks have no index and OCR quality varies by year"

### Sat, Jan 9, 2027

- 9:24 AM Nora Bell: `POST /t/{org}/projects/{project:main}/items` "List the staff who use the pilot weekly"
- 11:31 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Draft the short guide for partner labs"
- 1:10 PM Nora Bell: `POST /t/{org}/projects/{project:main}/items` "Screen reader users can run every search step"
- 3:17 PM Mateo Silva: `POST /t/{org}/projects/{project:main}/items` "Ask Luis what the station network can sustain"
- 5:24 PM Nora Bell: `POST /t/{org}/projects/{project:main}/items` "Which datasets include personal details of survey respondents?" [S1:7]
- 7:31 PM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Check which cloud region the funder rules allow"

### Sun, Jan 10, 2027

- 9:10 AM Mateo Silva: `POST /t/{org}/projects/{project:main}/items` "One researcher holds the only copy of the 2009 tide dataset"
- 11:17 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "The board meets in May and wants a plain cost figure"
- 1:24 PM Nora Bell: `POST /t/{org}/projects/{project:main}/items` "Collect sample questions staff ask the archive"
- 3:31 PM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Which questions should never be answered by AI?"

### Tue, Jan 12, 2027

- 9:15 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "The server share and the tape drive" [S1:8]
- 10:15 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "The AI pilot's vendor account"
- 11:15 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "The partner lab sharing sheet"
- 12:15 PM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "The notebook scan folders"
- 2:20 PM Mateo Silva: Mateo is refused at the 50-item limit and posts the list in a comment instead. `POST /t/{org}/projects/{project:main}/items` "The shared restricted-coordinates list"
- 2:40 PM Ellen Park: `POST /t/{org}/projects/{project:main}/items` "Partner lab contacts with the data they hold"

### Wed, Jan 13, 2027

- 8:05 AM Ellen Park: A partner lab emails a request to the intake address while the project is at the limit. Nothing is created and nobody is told. **(gap)** Email intake is not kept when a free project is at its item limit.. [S1:9]
- 3:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Email intake from partner labs while the free project is full" (workaround) Only neon1 can keep a request once a free project is full..

### Thu, Jan 14, 2027

- 8:29 AM Ellen Park: `POST /t/{org}/projects` "Grant reporting calendar"
- 8:31 AM Ellen Park: `POST /t/{org}/projects` "Internal records and retention"
- 9:30 AM Nora Bell: Nora is refused a fourth live project on the free account. `POST /t/{org}/projects` "Library catalog cleanup"

### Mon, Jan 18, 2027

- 3:21 PM Pradeep Tathineni: `GET /me`
- 3:23 PM Pradeep Tathineni: After a short call neon1 turns the free account into a client account. Seats and item limits lift. `POST /prospects/{org}/promote` [S1:10]
- 3:25 PM Pradeep Tathineni: The core project moves to the Full workflow. It lands in the nearest lane. `PATCH /t/{org}/projects/{project:main}`

### Tue, Jan 19, 2027

- 7:50 AM Ellen Park: `POST /t/{org}/members/invite`
- 8:10 PM Luis Romero: `GET /me`

### Wed, Jan 20, 2027

- 7:40 AM Ellen Park: `PATCH /t/{org}/projects/{project:main}`
- 10:05 AM Pradeep Tathineni: Pradeep names Imani decision maker by mistake for the Accra data. neon1 proposes and never names the client's decider. `PATCH /t/{org}/projects/{project:main}`
- 10:07 AM Imani Okafor: Imani, a viewer, tries to add a task and is refused. `POST /t/{org}/projects/{project:main}/items` "Test the sharing link from Accra" [S1:1]

### Thu, Jan 21, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Rebuild everything in a private cloud"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Lift the servers as they are and keep the AI pilot where it is"
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Fri, Jan 22, 2027

- 7:35 AM Ellen Park: Ellen tries to decline A herself on cost. The board will not see a number above $30,000. `PATCH /t/{org}/projects/{project:main}/items/{item:oa}`
- 7:41 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "No to A and no to B. A is too big for the board. B still gives answers with no source, which is the thing we asked to fix."
- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:oa}` [S1:2]
- 9:07 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ob}`

### Mon, Jan 25, 2027

- 2:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Public cloud for data and search, with restricted coordinates kept off the AI"
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Tue, Jan 26, 2027

- 6:40 AM Imani Okafor: Imani, who cannot approve spend, tries to approve C from her phone. `POST /t/{org}/projects/{project:main}/items/{item:oc}/approve`
- 7:45 AM Ellen Park: Ellen tries to approve before the service agreement is signed. `POST /t/{org}/projects/{project:main}/items/{item:oc}/approve`
- 7:52 AM Ellen Park: `GET /t/{org}/agreement` [S1:3]
- 8:03 AM Ellen Park: Rafi, the board secretary, is on Ellen's phone and types his own name. The portal wants the name on the account. `POST /t/{org}/agreement/sign` **(gap)** {edition:agr} is not bound by an earlier call.
- 8:09 AM Ellen Park: `POST /t/{org}/agreement/sign`
- 8:15 AM Ellen Park: Rafi types his name again to approve. Wrong name, refused. `POST /t/{org}/projects/{project:main}/items/{item:oc}/approve`
- 8:18 AM Rafi Green: Rafi, the board secretary, has no account. He is holding Ellen's phone in a taxi and reads the typed-name box aloud before she takes the phone back. **(gap)** A person without an account cannot be named as a signer's delegate, so a borrowed phone is the only way a second person helps with a signature..
- 8:21 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items/{item:oc}/approve`
- 10:17 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` [S1:4]
- 10:20 AM Ellen Park: Ellen tries to record her own payment. Only neon1 records payments. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Wed, Jan 27, 2027

- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Jan 28, 2027

- 7:30 AM Ellen Park: Ellen changes her mind about case studies after the board meets. No case study, no naming. `PUT /t/{org}/agreement/choices`

### Tue, Feb 2, 2027

- 7:30 AM Ellen Park: Nora finds donor email addresses in the 2016 correspondence scans. Ellen flags the project. `PATCH /t/{org}/projects/{project:main}` [S1:5]

### Wed, Feb 3, 2027

- 9:12 AM Nora Bell: Nora uses a screen reader and writes in her second language. The comment is short on purpose. `POST /t/{org}/projects/{project:main}/items/{item:req1}/comments` "My screen reader reads every citation as link, link, link. Please put the word Source in front of each one, in text, so I can tell where an answer comes from."
- 9:14 AM Imani Okafor: Imani writes from her phone in Accra, limited English. `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Link from phone ok? I try Friday. Zip not open on phone."

### Thu, Feb 4, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open the cloud account, turn on billing alerts and an encrypted bucket in the lab's own name"
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy the field data in nightly batches that survive the station's satellite link"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rebuild the search with citations and a refusal when there is no source"
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keep restricted coordinates out of the index" [S1:6]
- 11:07 AM Pradeep Tathineni: The first reply was lost on a hotel connection; Pradeep sends the same request again and gets the same item back. `POST /t/{org}/projects/{project:main}/items` "Keep restricted coordinates out of the index"

### Fri, Feb 5, 2027

- 8:12 AM Pradeep Tathineni: Pradeep tightens the task title from his desk, so the copy open on his laptop is now a version behind. `PATCH /t/{org}/projects/{project:main}/items/{item:t1}` "Open the cloud account, billing alerts and an encrypted bucket"
- 8:30 AM Pradeep Tathineni: Stale edit: the screen still shows an old version of the task. The portal asks to re-read. `PATCH /t/{org}/projects/{project:main}/items/{item:t1}` "Open the cloud account, billing alerts and encrypted bucket in the lab's own name"
- 12:05 PM Mateo Silva: Mateo tries to log his own hours against neon1's estimate. Only neon1 logs time. `POST /t/{org}/projects/{project:main}/items` "Two hours helping with the bucket policy"

### Mon, Feb 8, 2027

- 12:40 PM Mateo Silva: Mateo pastes the bucket policy, the account IDs and the change window into a comment because the cloud console is outside 1NEON. **(gap)** Cloud account changes, change windows and evidence live outside 1NEON and are copied in by hand..

### Tue, Feb 9, 2027

- 2:03 PM Mateo Silva: The pilot vendor's invoice for January arrives as a PDF and nobody can say what the March invoice will be. **(gap)** Cost baseline and budget alerts are not tied to the cloud account's real bill..

### Wed, Feb 10, 2027

- 7:30 PM Luis Romero: `POST /t/{org}/projects/{project:main}/items` "Station uploads that complete without a retry" [S1:7]

### Thu, Feb 11, 2027

- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The station network speed test and the dish contract"
- 8:05 PM Luis Romero: Luis uploads the test from the station on a weak satellite link. `POST /t/{org}/docs` "station-speed-test-feb.csv"
- 8:09 PM Luis Romero: `POST /t/{org}/docs/{doc:speed}/done?p={project:main}`

### Fri, Feb 12, 2027

- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add a week of retries for the station uploads"
- 8:30 PM Luis Romero: Luis says yes on the item. He is not the decision maker, so it does not count. `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Sat, Feb 13, 2027

- 7:25 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change` [S1:8]

### Sun, Feb 14, 2027

- 10:13 AM Pradeep Tathineni: Pradeep changes the time after the approval. The agreement no longer stands. `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`
- 10:15 AM Pradeep Tathineni: He tries to close the change without a fresh agreement and is refused. `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`

### Mon, Feb 15, 2027

- 7:20 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`

### Tue, Feb 16, 2027

- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Restricted"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` [S1:9]
- 11:44 AM Ellen Park: `POST /t/{org}/projects/{project:grant}/items` "Report calendar for the NSF progress report"
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Wed, Feb 17, 2027

- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Copy the archive"
- 10:25 AM Pradeep Tathineni: The second part overlaps the first by two weeks and is refused. `POST /t/{org}/projects/{project:main}/parts` "Search rebuild"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Search rebuild"

### Thu, Feb 18, 2027

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Archive in the cloud with a restore that works" [S1:10]
- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Search that cites its source"

### Fri, Feb 19, 2027

- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Account, bucket and alerts; reading the pilot vendor's contract"

### Fri, Feb 26, 2027

- 5:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First nightly batch and the station retry design"

### Mon, Mar 1, 2027

- 10:20 AM Pradeep Tathineni: The pilot vendor releases a new model and the answers change overnight. Nobody can say which version answered which question. **(gap)** Model and evaluation versions are not recorded with the questions and answers that were tested..

### Tue, Mar 2, 2027

- 4:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restore test one: 31 GB restored in 2 hours 40 minutes from the bucket to a clean machine"

### Fri, Mar 5, 2027

- 5:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restore test, the trailing-space fix and notes" [S1:1]

### Fri, Mar 12, 2027

- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Citation format and the refusal rule; Nora's screen reader pass"

### Mon, Mar 22, 2027

- 7:45 AM Ellen Park: Ellen goes on leave for three weeks and names an interim. `POST /t/{org}/members/invite`
- 5:10 PM Dana Cho: `GET /me`
- 5:40 PM Ellen Park: `PATCH /t/{org}/projects/{project:main}`
- 6:17 PM Pradeep Tathineni: `POST /t/{org}/events` "Ellen on leave; Dana decides for Open Shore"
- 6:19 PM Pradeep Tathineni: Pradeep is away two days; the cover is a named subcontractor. `POST /t/{org}/events` "Pradeep away: two days off" [S1:2]

### Tue, Mar 23, 2027

- 8:30 AM Dana Cho: Dana makes Ellen a viewer for the length of her leave so nothing is approved by mistake from her phone. `PATCH /t/{org}/members/{user:ellen}`

### Sun, Mar 28, 2027

- 7:30 AM Ellen Park: Ellen, now a viewer, tries to ask for a file and is refused. `POST /t/{org}/projects/{project:main}/items` "The 2009 tide dataset from the field cabinet"

### Mon, Mar 29, 2027

- 9:22 AM Dana Cho: Dana tries to initial the change that is already agreed and done. `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Thu, Apr 1, 2027

- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Search answered a 2021 question from a 2018 file with no warning"

### Thu, Apr 8, 2027

- 11:48 AM Pradeep Tathineni: Pradeep tries an end notice before any waiting notice. Refused. `POST /t/{org}/projects/{project:main}/end-notice`
- 11:50 AM Pradeep Tathineni: A stale version from an old browser tab. `POST /t/{org}/projects/{project:main}/waiting` [S1:3]
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Thu, Apr 15, 2027

- 11:40 AM Pradeep Tathineni: Only five business days have passed. A pause for waiting needs ten. `POST /t/{org}/projects/{project:main}/pause`

### Mon, Apr 19, 2027

- 7:40 AM Ellen Park: Ellen, back from leave, tries to give herself an editor seat again. A viewer cannot. `PATCH /t/{org}/members/{user:ellen}`

### Fri, Apr 23, 2027

- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause`

### Mon, Apr 26, 2027

- 8:10 AM Dana Cho: Dana adds Pradeep's cover so he can read the restore log. `POST /t/{org}/members/invite`
- 3:45 PM Dev Malik: `GET /me` [S1:4]

### Tue, Apr 27, 2027

- 3:30 PM Dev Malik: Dev can open every project and every item in the organization. The cover only needed the restore log on one project. **(gap)** Access cannot be given to a subcontractor for one project or one task, only to the whole organization..

### Sun, May 9, 2027

- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/end-notice`

### Mon, May 10, 2027

- 8:20 AM Dana Cho: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "The 2009 to 2014 data keeps the funder rule of ten years. Please go on. Sorry for the silence; Ellen's leave ran into the audit."

### Tue, May 11, 2027

- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`

### Wed, May 12, 2027

- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`

### Fri, May 14, 2027

- 9:29 AM Dana Cho: Pradeep is back. Dana removes the cover's seat. `PATCH /t/{org}/members/{user:dev}` [S1:5]
- 9:30 AM Dev Malik: Dev opens the project link in an old email and is refused. `GET /t/{org}/projects/{project:main}`

### Tue, Jun 1, 2027

- 8:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause`

### Wed, Jun 2, 2027

- 9:10 AM Dana Cho: Dana moves the date from May 28 to September 15. `PATCH /t/{org}/projects/{project:main}`

### Mon, Jun 14, 2027

- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`

### Wed, Jun 16, 2027

- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects` "Flood recovery: restore the lab archive from the wet closet"
- 10:49 AM Pradeep Tathineni: The main project moves from Full to Established while the recovery project takes the flood work. `PATCH /t/{org}/projects/{project:main}` (workaround) Switching from Full to Established mid-project drops the card into the nearest Established lane with no record of where it was, and the Baseline lane's five tasks have no lane to sit in.. [S1:6]
- 10:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` **(gap)** not recorded: project.moved.

### Thu, Jun 17, 2027

- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:rec}/items` "The insurer's damage letter and the adjuster's photos"

### Fri, Jun 18, 2027

- 8:30 AM Dana Cho: `POST /t/{org}/docs` "insurer-damage-letter-june.pdf"
- 8:34 AM Dana Cho: `POST /t/{org}/docs/{doc:ins}/done?p={project:rec}`

### Sat, Jun 19, 2027

- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:rec}/items` "Replacement drive for the tape cabinet"

### Thu, Jun 24, 2027

- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:rec}/items/{item:pu1}` "Returned: the case was cracked on arrival. Replacement ordered." [S1:7]
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:rec}/items` "Replacement drive, second order"

### Mon, Jun 28, 2027

- 8:30 AM Dana Cho: Dana uploads a receipt that shows the full card number. `POST /t/{org}/docs` "receipt-with-card-number.pdf"
- 8:36 AM Dana Cho: `POST /t/{org}/docs/{doc:rcpt}/done?p={project:rec}`
- 9:49 AM Dana Cho: She deletes it herself and uploads one with the number covered. `DELETE /t/{org}/docs/{doc:rcpt}?p={project:rec}`

### Fri, Jul 2, 2027

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:rec}/relations`

### Thu, Jul 8, 2027

- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:rec}/items` "Recovery result: 38 of 41 years readable; 2011 to 2013 lost, tide gauge raw files only on wet tape" [S1:8]

### Sun, Jul 25, 2027

- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:rec}/handover`

### Mon, Aug 2, 2027

- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:rec}/end`

### Tue, Aug 3, 2027

- 10:20 AM Pradeep Tathineni: Someone adds work to the ended recovery project and is refused. `POST /t/{org}/projects/{project:rec}/items` "Add one more recovery note"
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Data copy resumed after the flood; batch sizes for the station"
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Search rebuild: retrieval and the date filter fix"

### Thu, Aug 5, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Search test set: 60 questions, 54 answered with the right source, 6 refused, 0 wrong" [S1:9]

### Fri, Aug 13, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Test set run and the refusal wording"

### Mon, Aug 16, 2027

- 2:38 PM Mateo Silva: Mateo drafts an option to switch models. Only neon1 writes options. `POST /t/{org}/projects/{project:main}/items` "Switch the model"

### Tue, Aug 24, 2027

- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The pilot vendor retires its model with two weeks' notice"

### Wed, Aug 25, 2027

- 10:30 AM Saira Chen: Saira at the model vendor says the old model will stay until September 10, then an email changes it to August 31. **(gap)** A vendor's support notice that changes a date lives in email and nobody sees that the plan depends on it..

### Fri, Sep 3, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move to the new model and rewrite the prompts"

### Thu, Sep 9, 2027

- 10:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restore test two: 29 minutes for the search index, 2 hours 31 minutes for the data" [S1:10]

### Fri, Sep 24, 2027

- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second restore test and the runbook draft"

### Tue, Oct 5, 2027

- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The nightly copy failed: who looks and what to do"

### Thu, Oct 28, 2027

- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook, alerts and the bucket access review"

### Tue, Nov 2, 2027

- 10:48 AM Pradeep Tathineni: The access review finds a former intern's key in the old pilot account and the vendor will not list who else has one. **(gap)** Third-party account access cannot be checked or revoked from 1NEON..

### Thu, Nov 18, 2027

- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access review follow-up and search tuning"

### Mon, Dec 6, 2027

- 10:27 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` [S1:1]
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`

### Tue, Dec 7, 2027

- 8:15 AM Dana Cho: Dana types a dispute amount larger than the invoice. `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/dispute`

### Fri, Dec 10, 2027

- 5:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Search tuning for Spanish and French questions"

### Mon, Dec 20, 2027

- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pay-notice`

### Thu, Dec 23, 2027

- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause` [S1:2]

### Tue, Dec 28, 2027

- 8:24 AM Dana Cho: Dana pays by card and the bank declines it; a second attempt works the next week. Nothing shows the first failure. **(gap)** A failed card or bank attempt is not visible on the invoice..

### Tue, Jan 4, 2028

- 10:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`
- 11:03 AM Dana Cho: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/dispute`

### Wed, Jan 5, 2028

- 10:16 AM Dana Cho: Dana sends the same dispute twice; the second is refused as already disputed. `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/dispute`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cr}/issue` [S1:3]
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/dispute/resolve`

### Thu, Jan 6, 2028

- 10:21 AM Pradeep Tathineni: Over-payment: more than is still owed. `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`

### Fri, Jan 7, 2028

- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`

### Mon, Jan 10, 2028

- 5:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Provider cost review and a smaller model for easy questions"

### Fri, Jan 14, 2028

- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Final restore test and handover notes" [S1:4]

### Fri, Jan 21, 2028

- 5:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Last search fixes before handover"

### Wed, Jan 26, 2028

- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover session with Mateo and Nora"

### Thu, Jan 27, 2028

- 10:18 AM Pradeep Tathineni: The logged hours now pass the 77 hours Ellen set as a stop; the portal bills only up to 77. `POST /t/{org}/projects/{project:main}/items` "Four hours past the high end the night before handover"

### Tue, Feb 1, 2028

- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Wed, Feb 2, 2028

- 9:44 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue` [S1:5]
- 9:48 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:50 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:52 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`

### Thu, Feb 3, 2028

- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 10:17 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 10:19 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}` [S1:6]

### Thu, Feb 10, 2028

- 9:07 AM Nora Bell: Nora tries to accept a handover step from her laptop. She is not the decision maker. `POST /t/{org}/projects/{project:main}/items/{item:h1}/accept`
- 9:30 AM Dana Cho: `POST /t/{org}/projects/{project:main}/items/{item:h1}/accept`
- 9:40 AM Dana Cho: `POST /t/{org}/projects/{project:main}/items/{item:h2}/accept`

### Fri, Feb 11, 2028

- 9:46 AM Dana Cho: `POST /t/{org}/projects/{project:main}/items` "French answers drop accents and fail to match"

### Mon, Feb 14, 2028

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Defect fix: accents in French answers"

### Sun, Feb 20, 2028

- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments` [S1:7]

### Sun, Feb 27, 2028

- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Wed, Mar 1, 2028

- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Apr 14, 2028

- 9:30 AM Dana Cho: Partial acceptance: three of six steps, the rest left open. `POST /t/{org}/projects/{project:main}/items/{item:h3}/accept`
- 9:32 AM Ellen Park: `POST /t/{org}/projects/{project:main}/items/{item:def1}/comments` "Second one: a different folder shows the 2012 file for a 2013 question. Is this also free?"
- 9:34 AM Ellen Park: A request arrives after the defect period. It is not free. `POST /t/{org}/projects/{project:main}/items` "A new search problem after the 30 days"
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req4}/triage` [S1:8]
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan: six hours a month for search fixes, restore checks and model changes"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/issue`
- 9:44 AM Mateo Silva: Mateo, an editor, tries to dispute the care invoice. Only the decision maker or an admin may. `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/dispute`
- 9:46 AM Pradeep Tathineni: Pradeep checks that no dispute is left open on the care invoice. There is none. `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/dispute/resolve`

### Mon, Apr 17, 2028

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/payments` [S1:9]
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/events` "Monthly care check: restore sample, model version, bill"

### Wed, May 3, 2028

- 9:19 AM Dana Cho: The care plan's six hours are shared with the prepaid time of the earlier project and nobody can say how many hours are left. **(gap)** Prepaid hours do not roll up across projects or show a remaining balance..

### Fri, Jun 2, 2028

- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care: restore sample and vendor model change"

### Fri, Jun 30, 2028

- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care: extra hours for the new model's test set"

### Sat, Jul 1, 2028

- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`

### Wed, Jul 5, 2028

- 9:24 AM Dana Cho: Dana cancels the care plan; Ellen asks that Imani's team keep read access. `PATCH /t/{org}/projects/{project:main}/items/{item:care1}` "Ending the plan after June: Mateo runs the checks himself now." [S1:10]

### Thu, Jul 6, 2028

- 9:37 AM Dana Cho: `POST /t/{org}/projects` "Staging archive: old servers"

### Thu, Jul 20, 2028

- 9:03 AM Dana Cho: The staging project is archived once the servers are wiped. `PATCH /t/{org}/projects/{project:stage}`

### Tue, Aug 1, 2028

- 9:16 AM Dana Cho: `GET /t/{org}/export/history`
- 10:29 AM Imani Okafor: Imani, a viewer, tries to take the export. `GET /t/{org}/export/history`

### Wed, Aug 2, 2028

- 9:30 AM Dana Cho: Dana asks that Open Shore's data be deleted, but the invoices and the signed agreement must be kept for seven years. **(gap)** The portal cannot delete one organization's data while keeping the agreement and invoices..

### Fri, Nov 10, 2028

- 4:08 AM 1NEON: `JOB dormant` **(gap)** not recorded: access.suspended. [S1:1]
- 1:21 PM Pradeep Tathineni: The inactivity pass suspended Open Shore that morning, so Pradeep's suspension finds it already done. `POST /orgs/{org}/suspend` **(gap)** expected 409, got 200.

### Thu, Dec 14, 2028

- 9:34 AM Nora Bell: Nora asks to recommission the whole organization. Only an admin can. `POST /t/{org}/recommission`
- 9:36 AM Dana Cho: `POST /t/{org}/recommission`
- 9:38 AM Dana Cho: Dana sends the request twice; the second is refused. `POST /t/{org}/recommission`

### Tue, Dec 19, 2028

- 10:26 AM Pradeep Tathineni: `POST /orgs/{org}/recommission`

### Wed, Dec 20, 2028

- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retro: free to client, one flood, one overdue invoice, hours past the cap" [S1:2]

### Sun, Dec 31, 2028

- 9:05 AM Dana Cho: `GET /t/{org}/projects/{project:main}`
