# WFA-E10: Closings keep moving through a title-platform outage

Keystone Settlement Services of Will County (4 title offices, 6 lenders, 18 outside parties, about 40 staff), workflow automation, chaos, core, established workflow, 2027-01-04 to 2027-11-04.

A four-office title company has staff retyping closing files between lender spreadsheets, a title platform and email. neon1 maps the manual process, starts on a Core path, then moves to Established. A decider changes, the process owner resigns, retries repeat notices, a vendor cap and an outage stop the queue, and the last invoice is disputed and credited.

Replay: 290 events, 280 calls. 266 native, 5 workaround, 13 gap, 6 outside 1NEON. 0 access events missing.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Elena Ruiz, Operations Lead | editor | tech_contact | Mon to Fri 8:00 to 5:00 Central at the Joliet office; strong with spreadsheets, thin on APIs; reads on a desktop with two monitors |
| Miles Grant, Managing Partner | admin | decision_maker | Business days 9:00 to 5:30 Eastern; signs from the office in Chicago on a laptop; leaves at the end of January and moves to the board |
| Dana Whitcomb, Director of Closing Operations | admin | sponsor, process_owner | Mon to Fri 7:30 to 4:30 Central; owns the closing policy; resigns in early June and leaves on June 25 |
| Ruth Okafor, Senior Closer | editor | stakeholder | Tue to Sat 8:30 to 5:00 Central; works from a phone between signings with the text size turned up for low vision |
| Gus Lindholm, Compliance Reviewer | viewer | observer | Reads on Thursdays only; comments but does not edit |
| Nathan Brandt, Chief Financial Officer | admin | decision_maker | Business days 8:00 to 5:00 Central; becomes decision maker on January 20; away Sep 13 to 17 |
| Priscilla Hale, Closing Operations Manager | editor | process_owner | Starts June 28 as Dana's replacement; Mon to Fri 8:00 to 4:30 Central; inherits a partial runbook |
| Rhett Voss, Contract Systems Analyst | editor | stakeholder | Joins June 16 to cover Pradeep's sick week, leaves June 25; Mon to Fri 9:00 to 4:00 Central |
| Harlan Tate, Loan Operations, Northgate Lending | outside 1NEON |  | A lender contact who never signs in; replies by email and a vendor portal during Eastern business hours |
| Cora Beck, Deputy Clerk, Will County Recorder | outside 1NEON |  | A county clerk with no login; answers the phone 8:30 to 4:30 Central |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons and evenings on a laptop; solo, so after-hours calls wait until the next morning |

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

### Mon, Jan 4, 2027

- 8:20 AM Elena Ruiz: Elena emails Pradeep the first request from the Joliet office: closings that wait on a lender spreadsheet are retyped three times, and nothing says who owns the file. [S1:1]
- 12:40 PM Pradeep Tathineni: `GET /me`
- 12:52 PM Pradeep Tathineni: `POST /orgs` "Keystone Settlement Services of Will County"
- 1:04 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects` "Closings keep moving when the title platform doesn't"
- 1:21 PM Pradeep Tathineni: A second click on Create sends the same request again; the same idempotency key brings back the same project. `POST /t/{org}/projects` "Closings keep moving when the title platform doesn't"
- 2:05 PM Miles Grant: `GET /me`
- 2:40 PM Dana Whitcomb: `GET /me`
- 2:50 PM Ruth Okafor: `GET /me`
- 2:58 PM Gus Lindholm: `GET /me`
- 3:02 PM Elena Ruiz: `GET /me`
- 3:30 PM Miles Grant: `PATCH /t/{org}/projects/{project:main}`
- 3:45 PM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Closing files wait on a lender spreadsheet and get retyped three times" [S1:1]
- 4:10 PM Elena Ruiz: `POST /t/{org}/docs` "lender-status-sample-redacted.pdf" **(gap)** not recorded: doc.uploaded.
- 4:10 PM Elena Ruiz: `POST /t/{org}/docs/{doc:redact}/done?p={project:main}`
- 4:25 PM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I blacked out names, loan numbers and account digits on the sample before attaching it. The timing is what matters: Northgate's status lands around 10, and w..." [S1:1]

### Tue, Jan 5, 2027

- 10:35 AM Miles Grant: `POST /t/{org}/projects/{project:main}/stream` "I timed one intake myself this morning with Elena watching: 32 minutes from a complete intake to the file sitting in the title system. I will log that as the..."
- 10:50 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:51 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mins}` [S1:5]
- 11:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:turn}`
- 11:30 AM Miles Grant: `POST /t/{org}/projects/{project:main}/items` "Baseline recorded from 20 synthetic closing files"

### Thu, Jan 7, 2027

- 12:15 PM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items` "Northgate's spreadsheet says one thing and the title platform another"
- 12:40 PM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items/{item:conflict}/comments` "I need to know which one wins when they disagree, because I am the one standing in front of the buyer." [S1:1]
- 2:20 PM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:conflict}/comments` "Platform is the record and the lender sheet is a courtesy copy. Write that down somewhere Ruth can see it before the next closing."
- 3:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "x"
- 3:15 PM Gus Lindholm: `POST /t/{org}/projects/{project:main}/items` "Re-key the Henley payoff by hand"

### Fri, Jan 8, 2027

- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walked the Joliet intake with Elena and timed each handoff" (workaround) Minutes per item and elapsed days are typed in by hand; the portal has no timer or elapsed-time report to measure a file from intake to entry.. [S1:4]
- 3:10 PM Dana Whitcomb: `PATCH /t/{org}/projects/{project:main}/items/{item:time1}`
- 3:20 PM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items` "Approve the Core checklist for a closing file"
- 4:00 PM Miles Grant: `PATCH /t/{org}/projects/{project:main}/items/{item:check}`

### Sat, Jan 9, 2027

- 4:05 PM Harlan Tate: Northgate sends an addendum to its closing instructions by email: wires over $250,000 now need a second approver at the title company, and the status sheet changes its column order.
- 4:20 PM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Copy Northgate's addendum rules into the checklist and compare each column by hand" [S1:7]

### Sun, Jan 10, 2027

- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: lender status and search results land in one place, entered once" [S1:3]
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Option A plus a fallback queue for when the title platform is down"
- 6:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: a tighter paper checklist and no new queue" [S1:3]
- 6:40 PM Pradeep Tathineni: Pradeep tries to start the work before anything is approved; the portal asks for a reason first. `POST /t/{org}/projects/{project:main}/move`

### Mon, Jan 11, 2027

- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:3]
- 6:30 PM Miles Grant: Miles tries to approve A from the train, before anyone has signed the service agreement. `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 7:02 PM Miles Grant: `GET /t/{org}/agreement`
- 7:08 PM Miles Grant: `POST /t/{org}/agreement/sign`

### Tue, Jan 12, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add the Elgin office to the first batch and drop the Aurora wire log"
- 10:40 AM Ruth Okafor: Ruth marks the change done to get the batch started; it needs the decision maker's initials first. `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`
- 11:05 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 2:30 PM Miles Grant: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Wed, Jan 13, 2027

- 7:20 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items` "Northgate allows 75 status checks an hour" [S1:6]
- 7:35 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items` "Copy each lender status by hand after the 75-an-hour cap and log who checked it"
- 8:20 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "If we are billed by the hour with no ceiling I cannot defend this to the partners. Put a number on the worst case before Miles signs anything."
- 9:05 AM Miles Grant: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Not B. The fallback queue is the most useful part, but I will not pay for it before we see A working. Same answer on C: it saves nothing on the retyping." [S1:2]
- 9:30 AM Pradeep Tathineni: Miles declines all three as written, and Pradeep marks each one declined. `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`
- 9:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 9:32 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optc}`
- 9:40 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:caplog}/comments` "By 9:30 Joliet had used about sixty of the seventy-five. Naperville started at the same moment. We need to decide who gets the polls before ten."

### Thu, Jan 14, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A, revised: one shared queue at all four offices, capped at $60,000" [S1:9]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 11:15 AM Elena Ruiz: Northgate's retry sends the same notice twice and two closers act on it. `POST /t/{org}/projects/{project:main}/items` "Northgate status notice arrived twice" [S1:8]
- 11:16 AM Elena Ruiz: Her browser resends the form a minute later; the repeat is recognized and no second request appears. `POST /t/{org}/projects/{project:main}/items` "Northgate status notice arrived twice"
- 2:00 PM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:dupnote}/comments` "Freeze the Northgate queue until someone reconciles what was acted on. Elena, count the files touched between 9:02 and 9:30 and post the list here." [S1:2]
- 4:45 PM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:dupnote}/comments` "Four files were touched twice. Two closers each sent the payoff request, and the lender wired nothing extra. I have them in a sheet and will attach it."
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mapped the Naperville and Aurora handoffs on paper" [S1:4]

### Fri, Jan 15, 2027

- 9:10 AM Elena Ruiz: `POST /t/{org}/docs` "northgate-duplicate-notices-0114.xlsx" **(gap)** not recorded: doc.uploaded. [S1:8]
- 9:10 AM Elena Ruiz: `POST /t/{org}/docs/{doc:dups}/done?p={project:main}`
- 9:30 AM Pradeep Tathineni: Staff reconcile the four files and the freeze is lifted. `PATCH /t/{org}/projects/{project:main}/items/{item:dupnote}`

### Sat, Jan 16, 2027

- 10:35 AM Cora Beck: The Will County recorder's office closes for a staff retreat and moves two scheduled recordings to the following Tuesday.
- 11:50 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Two closings move because the recorder's office is closed" [S1:2]

### Tue, Jan 19, 2027

- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta2}`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 10:05 AM Miles Grant: Miles approves from an older copy of the option on his phone and the portal says it has changed. `POST /t/{org}/projects/{project:main}/items/{item:opta2}/approve`
- 10:50 AM Miles Grant: He signs as Mike, the name his partners use, which is not the name on his profile, and the portal refuses the signature. `POST /t/{org}/projects/{project:main}/items/{item:opta2}/approve`
- 11:00 AM Miles Grant: `POST /t/{org}/projects/{project:main}/items/{item:opta2}/approve` **(gap)** not recorded: decision.created.
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` **(gap)** not recorded: project.moved.
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:9]
- 3:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`
- 3:40 PM Pradeep Tathineni: A second tab saves its own copy of the draft from before the note was added, and the portal refuses it. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` [S1:9]

### Wed, Jan 20, 2027

- 9:00 AM Miles Grant: Miles tells the partners he is moving to the board on January 30 and that Nathan Brandt, the CFO, will sign for Keystone from now on.
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 10:15 AM Nathan Brandt: `GET /me`
- 10:30 AM Gus Lindholm: Gus, who can only read and comment, tries to name the new decider and is refused. `PATCH /t/{org}/projects/{project:main}`
- 11:00 AM Miles Grant: Miles names Nathan as decision maker and moves himself to observer. `PATCH /t/{org}/projects/{project:main}` **(gap)** not recorded: project.updated.
- 11:20 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/stream` "Nathan now signs for Keystone. Miles stays on as a reader until the end of the month, but he no longer approves anything on this project." [S1:8]

### Thu, Jan 21, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Built the first queue sheet from the Joliet sample"

### Fri, Jan 22, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Mon, Jan 25, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hold wire releases until a second approver clears them" [S1:7]
- 1:20 PM Miles Grant: Miles, still in the habit, tries to approve it. `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 3:45 PM Nathan Brandt: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Thu, Jan 28, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wrote the one-page intake and the owner column" [S1:4]

### Fri, Jan 29, 2027

- 2:40 PM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items` "Closers and the lender disagree on who confirms a wire"
- 3:05 PM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items/{item:conflict2}/comments` "When I released the Marlowe funds on the sheet alone, the buyer's bank asked me for a number I did not have. I would rather wait an hour than explain that ag..." [S1:2]
- 3:40 PM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:conflict2}/comments` "Both rules work for different lenders. Northgate's sheet really is the confirmation. The two smaller lenders send nothing until the next day."
- 4:10 PM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:conflict2}/comments` "I am leaving both instructions here as written and not picking one. Nathan, this is yours to decide when you have read the thread." [S1:2]

### Wed, Feb 3, 2027

- 9:20 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Move the Joliet lender statuses into the shared queue each morning"
- 9:40 AM Elena Ruiz: `PATCH /t/{org}/projects/{project:main}/items/{item:morning}`

### Thu, Feb 4, 2027

- 11:00 AM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items` "Add the payoff figure to the queue row before the closing" [S1:6]
- 11:20 AM Ruth Okafor: `POST /t/{org}/projects/{project:main}/relations`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joliet pilot day one, entering files beside the old path"

### Fri, Feb 5, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "lender-sheet"
- 10:10 AM Pradeep Tathineni: A second label with the same name is refused so the filter stays unambiguous. `POST /t/{org}/projects/{project:main}/labels` "lender-sheet"

### Sat, Feb 6, 2027

- 2:25 PM Nathan Brandt: `PUT /t/{org}/agreement/choices`

### Tue, Feb 9, 2027

- 3:30 PM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Northgate's signed copy of the wire addendum"
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot feedback session notes turned into queue fixes" [S1:4]

### Wed, Feb 10, 2027

- 11:15 AM Harlan Tate: Northgate's operations desk answers by email that the signed addendum will come from its legal group, and legal is on a two-week turnaround.
- 1:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fr1}`

### Thu, Feb 11, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joliet pilot week one: fixes from the closers' list" [S1:4]

### Wed, Feb 17, 2027

- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`
- 11:10 AM Pradeep Tathineni: The same afternoon, a staffing client of neon1's asks for candidates to be reassigned between applicant systems; Pradeep notes it in All clients and keeps it out of Keystone's project. `GET /all/projects` (workaround) Another client's staffing project hits an applicant-tracking reassignment problem the same week; neon1 sees it only in the shared All clients list and moves nothing between organizations..

### Thu, Feb 18, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walked the Naperville intake with its closers"

### Tue, Feb 23, 2027

- 9:50 AM Pradeep Tathineni: Pradeep tries to pause after four business days of waiting; the contract needs ten. `POST /t/{org}/projects/{project:main}/pause`

### Thu, Feb 25, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tuned the late-status filter and the column order" [S1:4]

### Tue, Mar 2, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/end-notice`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Onboarded Elgin with two closers at their desks"

### Wed, Mar 3, 2027

- 9:10 AM Nathan Brandt: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "I called Northgate's regional manager this morning. She says legal will send the signed copy by the 12th. Please do not stop anything on my account."

### Thu, Mar 4, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reviewed the Aurora wire log against the platform" [S1:4]

### Mon, Mar 8, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause`

### Tue, Mar 9, 2027

- 8:45 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/stream` "The queue stays on for Joliet and Naperville during the pause. Only the new wire rule waits. Please nobody add wire-rule tasks until Pradeep resumes." [S1:8]

### Fri, Mar 12, 2027

- 1:25 PM Elena Ruiz: Elena adds the wire-rule task during the pause because the lender says it starts Monday; the pause does not stop anyone adding work. `POST /t/{org}/projects/{project:main}/items` "Add the wire-rule task for the second approver anyway"
- 4:20 PM Harlan Tate: Northgate's legal group finally emails the signed addendum to Elena, two days after promised.

### Mon, Mar 15, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fr1}`
- 11:05 AM Gus Lindholm: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "The signed copy matches the email summary except for the wire threshold, which the signed version sets at $250,000 rather than the $200,000 in the email."

### Thu, Mar 18, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wire rule and the second-approver check"

### Sun, Mar 21, 2027

- 10:20 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Two document scanners for the Elgin office"

### Mon, Mar 22, 2027

- 9:15 AM Elena Ruiz: `PATCH /t/{org}/projects/{project:main}/items/{item:scan}`

### Tue, Mar 23, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second-approver field and the release gate" [S1:4]

### Wed, Mar 24, 2027

- 2:10 PM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:scan}/comments` "The reseller says the second scanner is back-ordered three weeks, and the first one arrived with a cracked feed tray." [S1:2]

### Mon, Mar 29, 2027

- 3:30 PM Pradeep Tathineni: Pradeep sees in All clients that Meridian Heating pays three separate jobs from one prepaid retainer, and nothing in 1NEON shows the shared balance. **(gap)** A retainer can be drawn down across several projects, but 1NEON keeps no shared balance, so each project's care plan is tracked on its own..
- 3:45 PM Pradeep Tathineni: `GET /all/projects` (workaround) Meridian's shared retainer is read only in All clients; the balance is tracked in a sheet outside 1NEON..

### Tue, Mar 30, 2027

- 11:05 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Will County's e-recording approval letter"
- 11:30 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Hold e-recording of the Ortega file until the county letter is here"
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Chased the recorder's approval letter and wrote it up"

### Thu, Apr 1, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rewrote the intake page after the pause lifted"

### Fri, Apr 2, 2027

- 9:50 AM Elena Ruiz: `PATCH /t/{org}/projects/{project:main}/items/{item:scan}`
- 4:20 PM Elena Ruiz: `POST /t/{org}/docs` "will-county-erecording-approval.pdf" **(gap)** not recorded: doc.uploaded.
- 4:20 PM Elena Ruiz: `POST /t/{org}/docs/{doc:letter}/done?p={project:main}`
- 4:30 PM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items/{item:hold}/comments` "The letter is attached to the county request now. I will keep Ortega on paper until Elena confirms it is the stamped version."

### Mon, Apr 5, 2027

- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hold}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Apr 6, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Four-office rollout plan and the cutover order" [S1:4]

### Thu, Apr 8, 2027

- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixed the duplicate row the late filter created"

### Sat, Apr 10, 2027

- 2:10 PM Pradeep Tathineni: After the first clean batch Pradeep clears the PII flag, since the sample files carry no real names. `PATCH /t/{org}/projects/{project:main}`

### Tue, Apr 13, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Queue builds for Aurora and Elgin"

### Fri, Apr 16, 2027

- 11:45 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Title platform down from 11:05 to 2:40; Joliet and Naperville closings ran on the fallback sheet" [S1:7]
- 3:10 PM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items/{item:out1}/comments` "I kept the buyers in the lobby with coffee and printed the lender confirmation while the platform was down. The title company's portal never came back before..."
- 3:40 PM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:out1}/comments` "Fallback worked for the seven. For the four that moved, someone has to tell the buyers' agents before five. Elena, can you call them?" [S1:2]
- 4:25 PM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:out1}/comments` "Called all four agents. Two were fine, one grumbled about the rate lock, and one wanted the lender to confirm in writing that the move would not cost them."
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Platform outage handled on the fallback sheet"

### Tue, Apr 20, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reviewed the lane remap with Elena before switching" [S1:4]

### Thu, Apr 22, 2027

- 9:30 AM Nathan Brandt: Nathan asks to move the project to the Established path himself and is told only neon1 can once work has started. `PATCH /t/{org}/projects/{project:main}`
- 2:05 PM Pradeep Tathineni: Pradeep moves the project from the Core path to the Established path after the outage showed the team needs a verify step. `PATCH /t/{org}/projects/{project:main}`
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rebuild the lane triggers by hand and compare every item's old and new lane"
- 3:20 PM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:remap}/comments` "I checked the late-status reminder and the Naperville filter. Both still fired on Thursday, so I think the remap held, but I could not prove it." [S1:2]
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Moved the items into the new lanes and rebuilt triggers by hand"

### Sat, Apr 24, 2027

- 9:30 AM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items` "A bank routing number was in a file uploaded last week" [S1:7]
- 10:00 AM Pradeep Tathineni: Pradeep sets the PII flag again and removes the file. `PATCH /t/{org}/projects/{project:main}`
- 10:30 AM Gus Lindholm: `POST /t/{org}/projects/{project:main}/items/{item:pii1}/comments` "For the record, which people opened the file between upload and removal? I can only say from the activity list who looked."
- 11:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pii1}`

### Tue, Apr 27, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cleaned up files that carried a stray bank number" [S1:4]

### Mon, May 3, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Part one: Joliet and Naperville"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Part two: Aurora and Elgin"
- 10:10 AM Pradeep Tathineni: A third part is entered with dates inside part two and refused. `POST /t/{org}/projects/{project:main}/parts` "Part three overlap"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Aurora wire log retired"
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Outage runbook v1"

### Tue, May 4, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open-queue report for each office"

### Thu, May 6, 2027

- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:7]
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lender-sheet matching rules for Northgate and two others" [S1:4]

### Tue, May 11, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Split the duplicate lender requests into one owner each" [S1:4]

### Wed, May 12, 2027

- 8:50 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Elgin lender statuses arrive late"
- 9:20 AM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items` "Statuses arrive after noon at Elgin"
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req3}/triage`

### Tue, May 18, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quick-fix review that grew into the title-search filter"

### Thu, May 20, 2027

- 10:15 AM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items` "Text me when a payoff figure changes"
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:text}/triage`

### Tue, May 25, 2027

- 11:00 AM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items` "A title-search filter that groups files by the county"
- 3:20 PM Nathan Brandt: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/approve-change`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walked Naperville through the new search filter" [S1:4]

### Sat, May 29, 2027

- 9:00 AM Pradeep Tathineni: Pradeep tries the old Core lane for a moved item; the Established path has no such lane. `POST /t/{org}/projects/{project:main}/move`

### Tue, Jun 1, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Part two rollout notes and the Elgin cutover"

### Thu, Jun 3, 2027

- 3:05 PM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items` "Closing-queue runbook"
- 3:30 PM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/stream` "I have accepted another position and my last day is June 25. Nathan has the notice. The runbook is only half written and I will finish what I can before I go."
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Part two checks at Naperville and Aurora"

### Fri, Jun 4, 2027

- 9:30 AM Pradeep Tathineni: Part two slips two weeks because Aurora's closers are out for the quarter-end rush. `PATCH /t/{org}/projects/{project:main}/parts/{part:p2}`
- 9:40 AM Pradeep Tathineni: Her second tab saves from the old copy; the part has changed. `PATCH /t/{org}/projects/{project:main}/parts/{part:p2}`

### Sun, Jun 6, 2027

- 11:00 AM Pradeep Tathineni: The Aurora wire log deliverable is dropped; Aurora keeps its own log in the platform. `DELETE /t/{org}/projects/{project:main}/deliverables/{deliv:log}?version=1`

### Tue, Jun 8, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Moved the carried work and dropped the Aurora log deliverable" [S1:4]

### Thu, Jun 10, 2027

- 10:00 AM Nathan Brandt: `POST /t/{org}/members/invite`
- 10:20 AM Priscilla Hale: `GET /me`

### Sat, Jun 12, 2027

- 10:15 AM Pradeep Tathineni: Open Harbor's donation system retries a failed card payment and records two gifts; Pradeep sees it in All clients and keeps it out of Keystone's project. **(gap)** 1NEON cannot reconcile a retried donation against the donor's bank record; the duplicate is matched by hand in a sheet..
- 10:30 AM Pradeep Tathineni: `GET /all/projects` (workaround) Open Harbor's duplicate donation shows only as a list row; no reconciliation tool exists..

### Tue, Jun 15, 2027

- 9:00 AM Pradeep Tathineni: Pradeep is sick from June 15 to 18; work this week goes to a subcontractor he trusts. `POST /t/{org}/events` "Pradeep out sick" **(gap)** not recorded: event.created.
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/members/invite`

### Wed, Jun 16, 2027

- 9:10 AM Rhett Voss: `GET /me`
- 11:40 AM Rhett Voss: `POST /t/{org}/projects/{project:main}/items/{item:remap}/comments` "I read the queue and the remap list. The Naperville filter is keyed to the old lane name and will fail the next time someone saves it." [S1:2]

### Thu, Jun 17, 2027

- 1:20 PM Rhett Voss: `POST /t/{org}/projects/{project:main}/items` "Re-save the Naperville filter on the new lane name"

### Tue, Jun 22, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover meeting with Dana before she left"

### Thu, Jun 24, 2027

- 8:40 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "The old platform vendor will not release our export"
- 9:05 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "The incumbent vendor withholds export access until the contract term ends"

### Fri, Jun 25, 2027

- 4:10 PM Nathan Brandt: On Dana's last afternoon Nathan names Priscilla as sponsor and takes Dana off the project. `PATCH /t/{org}/projects/{project:main}`
- 4:30 PM Nathan Brandt: `PATCH /t/{org}/members/{user:dana}`
- 4:40 PM Nathan Brandt: Rhett's access ends on the same afternoon, since Pradeep is back. `PATCH /t/{org}/members/{user:sub}`

### Mon, Jun 28, 2027

- 9:30 AM Priscilla Hale: `POST /t/{org}/projects/{project:main}/items/{item:book}/comments` "The runbook stops at step six. I do not know who authorizes a wire over the limit or what the fallback sheet should say. Elena, who did Dana ask before?"
- 10:10 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:book}/comments` "Dana always asked Nathan. I have put the wire rule into step seven but the platform-down page is still empty. I was never shown it." [S1:2]

### Tue, Jun 29, 2027

- 2:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:book}` "Daily steps for the queue are done. Wires over $250,000 need Nathan or a second approver. The platform-down page is still empty and has an owner now: Priscilla."
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook gaps found with Priscilla on her first day" [S1:4]

### Wed, Jun 30, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue` [S1:9]

### Fri, Jul 2, 2027

- 10:00 AM Pradeep Tathineni: The first wire is keyed at $40,000, more than the $30,000 owed, and the portal refuses it. `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments` [S1:9]

### Tue, Jul 6, 2027

- 8:50 AM Dana Whitcomb: Dana's old login is used to add a note after she left; she is no longer a member. `POST /t/{org}/projects/{project:main}/items/{item:book}/comments` "Adding one more note to the runbook from my phone." [S1:2]
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Closer training sessions, two offices"

### Thu, Jul 8, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reviewed the first full month of live queues" [S1:4]

### Sun, Jul 11, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan: four hours a month of queue fixes"

### Tue, Jul 13, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan setup and the renewal rule" [S1:4]

### Wed, Jul 14, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Warranty fix: queue rows lost their owner after a rename" [S1:4]

### Thu, Jul 15, 2027

- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`

### Mon, Jul 19, 2027

- 9:00 AM Pradeep Tathineni: `POST /orgs/{org}/suspend`
- 9:30 AM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items/{item:book}/comments` "Trying to add a closing note while the organization is suspended."

### Tue, Jul 20, 2027

- 9:00 AM Pradeep Tathineni: `POST /orgs/{org}/recommission`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Post-suspension check of every queue"

### Sun, Jul 25, 2027

- 10:00 AM Pradeep Tathineni: Nathan asks to renew the care plan a month early and the renewal date moves to September 11. `PATCH /t/{org}/projects/{project:main}/items/{item:care}`

### Tue, Jul 27, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Export of the history for Nathan's records" [S1:4]

### Wed, Jul 28, 2027

- 9:30 AM Nathan Brandt: Nathan asks for everything the portal holds on the project, so the partners can keep a copy. `GET /t/{org}/export/history`

### Fri, Jul 30, 2027

- 10:00 AM Pradeep Tathineni: The September renewal is never signed, so the plan lapses. `PATCH /t/{org}/projects/{project:main}/items/{item:care}`

### Mon, Aug 2, 2027

- 10:30 AM Pradeep Tathineni: Pinecrest Dental's claims clearinghouse rejects a batch for a bad diagnosis code format; Pradeep notes it in All clients because 1NEON cannot check a claim before it goes out. **(gap)** 1NEON cannot validate a claim file against a payer's format, so rejected batches are found only when the clearinghouse reports them..

### Tue, Aug 3, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours review against the estimate range"

### Thu, Aug 5, 2027

- 2:00 PM Nathan Brandt: Nathan changes the case-study choice from no to later after the partners agree. `PUT /t/{org}/agreement/choices`
- 3:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours passed the top of the estimate; the cap absorbs the last 17"
- 3:10 PM Gus Lindholm: Gus tries to approve it; he can only comment. `POST /t/{org}/projects/{project:main}/items/{item:chg4}/approve-change`
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Checked the hours logged against the 480 ceiling"

### Fri, Aug 6, 2027

- 10:20 AM Nathan Brandt: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/approve-change`

### Tue, Aug 10, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rebuilt the status screen for phone use" [S1:4]

### Sat, Aug 14, 2027

- 12:10 PM Ruth Okafor: `POST /t/{org}/projects/{project:main}/items` "The status screen is too small to read on my phone" [S1:8]

### Tue, Aug 17, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Accessibility pass with Ruth on her phone"

### Thu, Aug 19, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Phone layout fixes for the closers' queue" [S1:4]

### Mon, Aug 23, 2027

- 7:40 PM Ruth Okafor: A wire sticks at Elgin at 6:40 on a Monday, and the only engineer is on Eastern time and off for the evening. `POST /t/{org}/projects/{project:main}/stream` "Elgin's 6 o'clock wire is stuck on the second approver and nobody is answering. Pradeep, the lender closes at 8." [S1:8]

### Tue, Aug 24, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "I saw this at nine. The second-approver field was blank because the wire was entered after the approver left. I set it and the wire released at 9:20. Next ti..."
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "After-hours contact sheet and the escalation page" [S1:4]

### Thu, Sep 2, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Watched Northgate's status feed for retries and cap errors"

### Tue, Sep 7, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shared dependency map for the lender portals"

### Thu, Sep 9, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` (workaround) Shared dependencies on a lender's portal are linked task to task; there is no shared dependency record across projects..

### Mon, Sep 13, 2027

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/events` "Nathan away" **(gap)** not recorded: event.created.

### Tue, Sep 14, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retainer review across projects with Nathan" [S1:4]

### Fri, Sep 17, 2027

- 11:05 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Intake by phone from a seller's agent"

### Tue, Sep 21, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Intake by phone form and its paper twin"

### Tue, Sep 28, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dependency checks before the October window" [S1:4]

### Mon, Oct 4, 2027

- 9:45 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items` "Title platform vendor reports a breach window" [S1:7]
- 10:05 AM Elena Ruiz: `POST /t/{org}/docs` "platform-vendor-notice-sanitized.pdf" **(gap)** not recorded: doc.uploaded.
- 10:05 AM Elena Ruiz: `POST /t/{org}/docs/{doc:notice}/done?p={project:main}`
- 10:30 AM Pradeep Tathineni: Pradeep blocks the two tasks that read from the platform until the vendor says which closings were affected. `PATCH /t/{org}/projects/{project:main}/items/{item:morning}`
- 10:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:payoff}`
- 11:10 AM Priscilla Hale: `POST /t/{org}/projects/{project:main}/items` "The vendor's list of affected closings"
- 2:20 PM Gus Lindholm: `POST /t/{org}/projects/{project:main}/items/{item:breach}/comments` "I will need the vendor's notice and the list of affected files before I can say whether any buyer has to be told under our own rules." [S1:8]

### Tue, Oct 5, 2027

- 9:30 AM Nathan Brandt: `POST /t/{org}/projects/{project:main}/items/{item:breach}/comments` "Hold everything that reads the platform until Gus signs off. Priscilla, please make the call list for the closings in that window."
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Vendor breach notice: blocked affected files, checked records"

### Thu, Oct 7, 2027

- 4:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:morning}`
- 4:01 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:payoff}`
- 4:20 PM Pradeep Tathineni: Gus clears the incident after the vendor's list shows no Keystone closings were affected. `PATCH /t/{org}/projects/{project:main}/items/{item:breach}`

### Sat, Oct 9, 2027

- 10:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mins}` [S1:6]
- 11:20 AM Elena Ruiz: `POST /t/{org}/projects/{project:main}/items/{item:mins}/comments` "My own sheet says 24 minutes, because I count the lender call. Pradeep's 21 leaves the call out. Both are honest but they are not the same number."
- 11:40 AM Pradeep Tathineni: The after-measure totals disagree by three minutes depending on whether the lender call counts, and nothing in 1NEON records which method a reading used. **(gap)** Minutes per file and elapsed days are typed in by hand, and a reading carries no method or source, so two honest totals cannot be reconciled..
- 2:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:turn}` [S1:5]

### Tue, Oct 12, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "After-measure: 21 staff minutes and 3.0 business days"

### Thu, Oct 14, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "After-measure readings and the closing report" [S1:6]

### Sun, Oct 17, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:9]
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 9:45 AM Pradeep Tathineni: Pradeep tries to add a note to the final invoice after sending it; an issued invoice does not change. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` [S1:9]
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:23 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ha}` "The queue, intake page and saved views sit in Keystone's own 1NEON account; Priscilla and Elena are its owners."
- 10:24 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hb}` "Nathan and Priscilla hold admin access. Pradeep keeps a login on this project only."
- 10:26 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hc}` "The runbook and the one-page fallback sheet were read with Priscilla and Elena on October 12 and 14."
- 10:28 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:29 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hd}` "Ruth, Elena and the four offices' closers used the queue live; Priscilla ran the Thursday session in Aurora."
- 10:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:he}` "The lender-status spreadsheets at Joliet, Naperville and Elgin are retired. Aurora's wire log was dropped in June."
- 10:32 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf}` "neon1 holds no access to the title platform or the lender portals. Its login stays on this project only."

### Mon, Oct 18, 2027

- 10:00 AM Nathan Brandt: Nathan signs the acceptance with a nickname. `POST /t/{org}/projects/{project:main}/handover/accept`
- 10:08 AM Nathan Brandt: `POST /t/{org}/projects/{project:main}/handover/accept`

### Mon, Oct 25, 2027

- 9:40 AM Pradeep Tathineni: Pradeep tries to enter the client's dispute for them; only the client can. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/dispute`
- 10:05 AM Nathan Brandt: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/dispute` [S1:9]

### Sat, Oct 30, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Tue, Nov 2, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:9]
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cred}/issue`

### Thu, Nov 4, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/dispute/resolve` [S1:9]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
