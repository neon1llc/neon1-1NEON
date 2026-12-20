# SEC-E08: An engineering group stands up one 24x7 security operation from three regional teams, in five staged deliverables

Brennan Ashworth Engineering Group (7,400 staff, engineering and construction, about 40 active project sites, three regional IT teams and a Houston headquarters), security readiness, very involved, full workflow, 2027-03-01 to 2028-04-14.

After a Gulf Coast project office sat compromised for eleven days, a Houston engineering group wants one security operation that watches around the clock. Pradeep reviews the threat landscape, roadmaps in sprints, then builds the CISO dashboard, device onboarding and behaviour analytics, threat hunting, and response automation, each with its own acceptance. A rule disables an executive's account, field laptops go dark, and a change fight over licensing follows. Detection time falls from days to hours.

Replay: 588 events, 572 calls; 532 native, 0 workaround, 40 gap, 16 outside 1NEON; 34 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni | super | lead_engineer |  |
| Margo Haldane, Chief Information Security Officer | admin | sponsor, decision_maker | Houston, in by 7:30, travels to project sites two weeks a month and answers from airports. Terse; one decision per message; no calls after 5. |
| Tobias Nwosu, Security Operations Manager | editor | day_to_day_owner, soc_manager | Runs a six-person shift roster, in at 6:30, leaves at 3, on call by phone. Writes in lists and counts. Out the week of July 19. |
| Priyanka Raghunathan, Senior Detection Engineer | editor | detection_engineer | Owns the SIEM rules. Works late mornings to evening and long after on a hard problem. Careful, explains her reasoning, hates a false positive. |
| Gordon Easley, Director of IT Operations | editor | it_operations | Owns endpoints, servers and change windows, Tuesday and Thursday nights only. Skeptical of anything that might reboot a laptop. Replies in one line. |
| Fatima Al-Sayegh, Director of Risk, Compliance and Internal Audit | editor | governance_owner, audit_liaison | Prepares the audit committee book three weeks before each quarterly meeting. Formal. Wants a metric defined before she will report it. |
| Yuki Tanabe, Incident Response Lead | editor | incident_response, threat_hunter | Works 10 to 7, often reads logs at home in the evening. Curious, opinionated about what counts as evidence. On leave the week of August 30. |
| Dwayne Kessler, Field IT Manager, Project Sites | editor | field_it | Drives between project trailers, answers from his truck in the evening, reads on his phone only. Practical, blunt, protective of his four technicians. |
| Lowell Pritchard, Vice President, Finance | viewer | budget_holder | Reads costs only. Pays by ACH on the 10th and 25th. Every invoice over $10,000 needs a purchase order number or it comes back. |
| Ivan Sorokin, Support Engineer, Stratalog | outside 1NEON | siem_vendor | Works the SIEM vendor's ticket queue in Austin. Answers in a day or two, formal, quotes the license terms. |
| Hannah Cobb, Overnight Shift Lead, Nightwatch Security Services | outside 1NEON | managed_soc | Runs the overnight watch for the managed SOC. Replies by email between shifts, mornings Eastern time. |

## Sources

- **S1** [PwC India, client case study](https://www.pwc.in/case-studies/helping-larsen-and-toubro-build-a-future-ready-cyber-defense.html) (large)
  1. "Larsen & Toubro Limited (L&T) aimed to build and centralise 24x7 security operations."
  2. "conducting threat landscape reviews, engaging in use case workshops, and roadmapping sprints"
  3. "The deployment of a Chief Information Security Officer (CISO) dashboard brought cybersecurity metrics to the fingertips."
  4. "The onboarding of a large number of devices and integration of User and Entity Behaviour Analytics (UEBA) dashboards"
  5. "Through threat-hunting initiatives, PwC assisted in identifying and mitigating threats"
  6. "reducing mean time to detection (MTTD) and mean time to response (MTTR)."
  7. "security orchestration, automation, and response (SOAR) implementation"
  8. "log stoppage automation, streamlined incident response processes and increased cybersecurity resilience."

## Log

### Mon, Mar 1, 2027

- 9:42 AM Pradeep Tathineni: Margo phones after the board risk committee asks why a Gulf Coast project office was compromised for eleven days without anyone at headquarters knowing. `GET /me` **(gap)** not recorded: member.signedin. [S1:1]
- 9:58 AM Pradeep Tathineni: `POST /orgs` "Brennan Ashworth Engineering Group"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects` "One 24x7 security operation" [S1:1]
- 11:36 AM Margo Haldane: She opens the invitation on her phone in the car between the Westheimer office and a lunch with the general counsel. `GET /me`
- 11:37 AM Margo Haldane: `GET /t/{org}/projects/{project:main}`
- 11:58 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items` "Give us one security operation that watches every office, site and laptop, day and night" [S1:1]
- 12:40 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Eleven days is the number the board remembers. If I walk into the June committee without a plan with dates, I will not be asked again whether to trust this d..."
- 2:12 PM Tobias Nwosu: `GET /me`
- 2:14 PM Tobias Nwosu: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 2:31 PM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Six analysts across two shifts, nobody on nights. After 6 pm the alerts go to Nightwatch, who can read them but cannot touch an endpoint. I would like to sto..."

### Tue, Mar 2, 2027

- 9:20 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Tobias, I will not recommend a console until I have read your last year of incident tickets and sat with the night watch. Margo, a roadmap with dates is poss..." [S1:2]
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What do the three regions already see, who answers after hours, and how long did the last incidents take?" [S1:2]
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Headquarters"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Gulf Coast"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Mountain West"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Mid-Atlantic"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stratalog SIEM: licensed for 1.5 TB a day, receiving about 0.3 TB from 640 sources" [S1:4]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Endpoint tools: three antivirus consoles, about 6,900 laptops and desktops, 410 servers"
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nightwatch Security Services: managed watch, 6 pm to 6 am and weekends, under a 2023 contract"
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "About 40 project sites: trailers with a firewall, an access point and 20 to 80 field laptops"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Microsoft 365 and 14 cloud accounts that hold project models and client drawings"
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No automatic blocking, isolation or account lock is switched on without the owner's written yes" [S1:6]
- 12:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "SIEM source list, endpoint inventories, the Nightwatch contract, and twelve months of incident tickets"
- 4:46 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/stream` "Pradeep, I have told Gordon, Priyanka, Yuki, Fatima and Dwayne to expect your invitation and to answer you the same day. Lowell Pritchard in Finance should o..."

### Wed, Mar 3, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 9:50 AM Gordon Easley: Gordon opens the invitation at his desk with the Wednesday patch report still on the other monitor. `GET /me`
- 9:52 AM Gordon Easley: `GET /t/{org}/projects/{project:main}/items/{item:fr}/comments`
- 10:20 AM Gordon Easley: `POST /t/{org}/docs` "endpoint-inventory-feb2027.xlsx"
- 10:21 AM Gordon Easley: `POST /t/{org}/docs/{doc:epinv}/done?p={project:main}`
- 10:24 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:fr}/comments` "Inventory is from the February patch cycle, one sheet per region. Mid-Atlantic's tab is the weakest, they still count by asset tag, not by serial."
- 11:20 AM Priyanka Raghunathan: `GET /me`
- 11:44 AM Priyanka Raghunathan: `POST /t/{org}/docs` "stratalog-source-list-0301.csv"
- 11:45 AM Priyanka Raghunathan: `POST /t/{org}/docs/{doc:srcs}/done?p={project:main}`
- 11:51 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:asiem}/comments` "The 640 are mostly network gear. Of the 410 servers, 47 send logs, and I added those by hand. No laptop reports here at all, so a phishing click is invisible..."
- 1:05 PM Yuki Tanabe: `GET /me`
- 1:22 PM Yuki Tanabe: `POST /t/{org}/docs` "ir-tickets-mar2026-feb2027.csv"
- 1:22 PM Yuki Tanabe: `POST /t/{org}/docs/{doc:tix}/done?p={project:main}`
- 1:30 PM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:fr}/comments` "137 tickets, 22 of them real compromises. The 'detected' column is when I found out, not when it began, so treat the delays as a floor. The August office is ..." [S1:6]

### Thu, Mar 4, 2027

- 9:30 AM Fatima Al-Sayegh: Fatima joins from the Houston office and reads the whole request before writing a word, as she does with every audit item. `GET /me`
- 9:41 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The audit committee meets June 22 and the book goes out June 1. I can report a number only if its definition and its source are written down. 'Detection time..." [S1:3]
- 5:10 PM Dwayne Kessler: Dwayne signs in from his truck outside a Beaumont project trailer at the end of the day. `GET /me`
- 5:18 PM Dwayne Kessler: `POST /t/{org}/projects/{project:main}/items/{item:afield}/comments` "My four people cannot sit in front of a console. Anything on the field laptops has to install itself and keep working with no signal for a week. If it slows ..."

### Fri, Mar 5, 2027

- 10:40 AM Lowell Pritchard: `GET /me`
- 10:42 AM Lowell Pritchard: `GET /t/{org}/projects/{project:main}`
- 11:03 AM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I am reading this for cost only. The SIEM license is already paid through 2028 whether we use it or not, so please tell me which parts of whatever you propos..."

### Mon, Mar 8, 2027

- 9:06 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:11 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:tix}/download?p={project:main}`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Median time from first compromise to detection (MTTD), hours" [S1:6]
- 10:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Median time from detection to containment (MTTR), hours" [S1:6]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Devices and servers sending logs to the SIEM, out of about 7,300" [S1:4]
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Fatima, the definition is in the two metric items now: first evidence of compromise to detection, and detection to containment, both as medians of the 22 rea..."
- 12:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nightwatch cannot act on an alert, so every night incident waits for a person to wake up"
- 12:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Field laptops that reach the network only by cellular may never finish an agent install"

### Tue, Mar 9, 2027

- 11:33 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Added a spreadsheet of what each rule actually fires on. Of 212 rules, 80 are the vendor defaults and I disabled 31 of those last year because they flooded t..."
- 2:44 PM Hannah Cobb: Hannah emails the overnight run book to Tobias, who forwards it to Pradeep with one line: this is all they have.

### Wed, Mar 10, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/docs` "nightwatch-overnight-runbook-2023.pdf"
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:nwrun}/done?p={project:main}`
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:asoc}/comments` "Tobias forwarded Nightwatch's run book and I filed it here. It has three phone numbers for the security team and one of them is for a person who left in 2025."

### Thu, Mar 11, 2027

- 9:15 AM Tobias Nwosu: `GET /me`
- 9:18 AM Tobias Nwosu: `GET /t/{org}/projects/{project:main}/items/{item:asoc}/comments`
- 9:22 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:asoc}/comments` "I called the leaver's number to be sure. It rings through to Gordon's old desk phone. Fixed the list this morning, 6 names now, and added my cell and Yuki's."

### Fri, Mar 12, 2027

- 3:40 PM Margo Haldane: Margo reads from a Dallas airport gate on her way to the Mountain West regional review. `GET /me`
- 3:42 PM Margo Haldane: `GET /t/{org}/projects/{project:main}/items/{item:rsoc}/comments`
- 3:44 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:rsoc}/comments` "Nobody told the board the night watch cannot act. I will say it plainly at the June committee, so please write the fix in a way I can read aloud."

### Mon, Mar 15, 2027

- 9:31 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Mar 16, 2027

- 10:02 AM Yuki Tanabe: Yuki finishes writing the August timeline at home and uploads it before the morning stand-up. `POST /t/{org}/docs` "gulfcoast-office-compromise-timeline.pdf"
- 10:02 AM Yuki Tanabe: `POST /t/{org}/docs/{doc:aug}/done?p={project:main}`
- 10:11 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "A contractor's password was phished on August 12, used from Bucharest on the 13th, and the office file server was copied out over the next nine days. We lear..."
- 12:48 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:aug}/download?p={project:main}`
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Yuki, the timeline is exactly the sort of thing a hunt would have caught on day two: a sign-in from a country nobody works in, then a share being read at 3 a..." [S1:5]

### Wed, Mar 17, 2027

- 10:09 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:asiem}/comments` "Ivan at Stratalog confirmed the UEBA module is in our 2024 tier and has never been switched on. It needs 30 days of identity logs before it scores anything, ..."
- 10:40 AM Ivan Sorokin: Ivan answers Priyanka's ticket SR-48812 with the license terms attached: 1.5 TB a day, a 10 percent grace for three days a month, then a tier jump charged for the whole year. [S1:4]

### Thu, Mar 18, 2027

- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Onboarding every endpoint could push the SIEM past its daily license and trigger a priced tier jump" [S1:4]
- 2:03 PM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:rlic}/comments` "A price jump that applies to the whole year is something I need two months' warning on, not a notice. If volume might cross the line, I want a date and a dol..."

### Fri, Mar 19, 2027

- 10:25 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:mttr}/comments` "I recounted the 22. For three of them the containment step was a laptop re-image that sat on Gordon's list over a weekend. That waiting counts toward contain..."
- 11:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mttr}`
- 11:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mttr}/comments` "Tobias is right. With the weekend waits counted the median is 34 hours, not 31, and I have changed the baseline. Fatima, this is the figure the committee wil..."

### Mon, Mar 22, 2027

- 9:34 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/events` "Scoping session: Margo, Tobias, Fatima, Priyanka and Pradeep, Houston" [S1:2]

### Wed, Mar 24, 2027

- 4:55 PM Pradeep Tathineni: The session runs forty minutes over: Margo wants the dashboard first, Priyanka wants onboarding first, and Fatima wants detection time defined before either. [S1:2]
- 5:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every number the committee sees names its source and who reads it, and is reproducible by Fatima's team"
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The night watch can follow a written response that Tobias has approved, without waking anyone for the first four steps" [S1:7]

### Thu, Mar 25, 2027

- 10:19 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "I can sign that list for the first four steps. Account disables for executives and the controller's group go through me by phone, not by a playbook."

### Fri, Mar 26, 2027

- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: threat landscape review, use-case workshops and a sprint-based roadmap, nothing built" [S1:2]
- 12:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: roadmap, the CISO dashboard, onboarding of the devices and behaviour analytics, nothing after" [S1:3]
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: all five pieces, each separately accepted, through to a measured MTTD and MTTR" [S1:7]

### Mon, Mar 29, 2027

- 10:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I had $128,000 on B this morning, which left out the second onboarding wave for the Mid-Atlantic office. It is $131,000 now. A and C were right."
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Tue, Mar 30, 2027

- 9:55 AM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "Is the SIEM license overage in the $214,500? If the volume tips us into the next tier, who pays, and does that come out of this price or the security operati..."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "No, Lowell. The license is Stratalog's and sits in Margo's operating budget. I will stage volume so you hear about a possible crossing 60 days before it happ..."
- 11:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optc}` "Everything in B, plus an eight-week threat-hunting program with Yuki's team, a SOAR platform with the first twelve playbooks, and automatic detection of sile..."
- 12:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Wed, Mar 31, 2027

- 9:45 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "I like that each piece is accepted separately, because the committee can record it as five closed actions. Could the dashboard acceptance be tied to my team ..." [S1:3]
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "Yes. I will write that into the dashboard deliverable: Fatima's team recomputes three metrics from raw data and gets the same figure before it is accepted."

### Thu, Apr 1, 2027

- 11:30 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "My team of six cannot hunt on top of the queue. Does Yuki's eight weeks include backfilling analyst time, or are we expected to find the hours?"
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "I do the queries and the write-ups. Yuki and one analyst give me about six hours a week, and I will schedule around the queue instead of asking for a free af..."

### Fri, Apr 2, 2027

- 8:20 AM Margo Haldane: `POST /t/{org}/events` "Margo at the Mountain West site reviews, mostly offline"

### Mon, Apr 5, 2027

- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Wed, Apr 7, 2027

- 9:06 AM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "PO 4500218831 is open for $214,500 against security capital, and the first invoice can go against it. Anything above that figure comes back to me in writing ..."

### Thu, Apr 8, 2027

- 8:48 AM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:optc}/approve` **(gap)** expected 201, got 403: Only this project's decision maker can approve. An admin can name one on the project..
- 9:03 AM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "It would not take my signature, which is probably right. For the record I approve C at $214,500 under PO 4500218831, and Margo's signature is the one that co..."
- 10:02 AM Margo Haldane: `GET /t/{org}/projects/{project:main}`
- 10:11 AM Margo Haldane: Margo signs from her desk right after the Thursday risk meeting, with a coffee going cold. `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:28 AM Margo Haldane: `POST /t/{org}/agreement/sign`
- 10:34 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:optc}/approve`
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 11:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 11:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 11:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Apr 9, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Threat landscape review and roadmap"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "CISO dashboard" [S1:3]
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Device onboarding and behaviour analytics" [S1:4]
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Threat hunting" [S1:5]
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Response automation and silent-source detection" [S1:8]
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Measurement and handover" [S1:6]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Threat landscape review and a ranked, dated roadmap" [S1:2]
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "CISO dashboard that Fatima's team can recompute" [S1:3]
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Devices onboarded and behaviour-analytics dashboards live" [S1:4]
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Hunt reports and a hunt runbook Yuki's team can repeat" [S1:5]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Twelve playbooks and silent-source detection in production" [S1:7]
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Measured detection and containment times and the handover pack" [S1:6]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/events` "Thursday check-in: Margo, Tobias, Priyanka, Fatima and Pradeep"

### Mon, Apr 12, 2027

- 9:26 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Review the threat landscape: the 22 compromises, current attacks on engineering firms, and what each region can see"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Interview the three regional IT leads, the night watch and the field technicians"
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sort the 137 tickets by attack path and by hour of discovery"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Use-case workshop 1: identity, email and cloud, April 27" [S1:2]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Use-case workshop 2: laptops, servers and the field, May 11" [S1:2]
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roadmapping sprint 1: the first twenty use cases and what each needs from the SIEM" [S1:2]
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roadmapping sprint 2: the second twenty, and the cost of the first forty" [S1:2]
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roadmapping sprint 3: quarters, owners, dollars, and the page for the committee book" [S1:2]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff pack, parts and deliverables, the Thursday meeting series and the first interview requests"

### Tue, Apr 13, 2027

- 11:42 AM Tobias Nwosu: `GET /me`
- 11:46 AM Tobias Nwosu: `GET /t/{org}/projects/{project:main}/items/{item:tint}/comments`
- 11:51 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:tint}/comments` "I can give you Thursday the 22nd and Friday the 23rd for the shift leads. Hannah wants to be interviewed after her own shift, so about 9 am Eastern. She aske..."
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tint}/comments` "I do not record. I take notes by hand and send each person their own page afterward, so they can strike anything they would not want a manager to read."

### Thu, Apr 15, 2027

- 10:10 AM Priyanka Raghunathan: `GET /me`
- 10:12 AM Priyanka Raghunathan: `GET /t/{org}/projects/{project:main}/items/{item:w1}/comments`
- 10:18 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "Before the workshop I will bring the alerts that fired in the last 90 days with the outcome beside each. Most are not useful, and I think the group should se..."

### Mon, Apr 19, 2027

- 9:44 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s1}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sorting the 137 tickets with Yuki, first pass on attack paths"

### Thu, Apr 22, 2027

- 9:03 AM Hannah Cobb: Hannah is interviewed at 9 am Eastern from the Nightwatch operations floor in Charlotte after a long night and tells Pradeep what happens when an alert is real at 3 am. [S1:1]
- 1:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tint}/comments` "Nightwatch interview, Hannah Cobb. The watch phones Tobias, then Yuki, then Gordon, and if nobody answers in 20 minutes they email and wait. In March it took..."
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tint}/comments` "Mid-Atlantic interview, Corvane console. Their team of two can search 14 months of data but sends nothing anywhere, so Houston has never seen their alerts."

### Fri, Apr 23, 2027

- 5:15 PM Dwayne Kessler: `GET /me`
- 5:18 PM Dwayne Kessler: `GET /t/{org}/projects/{project:main}/items/{item:tint}/comments`
- 5:21 PM Dwayne Kessler: `POST /t/{org}/projects/{project:main}/items/{item:tint}/comments` "My interview is Monday at the Port Arthur trailer. Come in boots, we keep the laptops in a locked cabinet that smells of diesel, and you can see why nothing ..."

### Mon, Apr 26, 2027

- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Interviews at Houston, Gulf Coast regional team, Port Arthur trailer: notes written up"

### Tue, Apr 27, 2027

- 9:40 AM Pradeep Tathineni: Workshop 1 meets in the Houston 9th floor room from 9 to 4 with Priyanka's alert log on the wall. By lunch they have stricken eleven rules nobody can defend. [S1:2]
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/docs` "workshop1-identity-email-cloud-usecases.xlsx" [S1:2]
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:ws1}/done?p={project:main}`
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "Workshop 1 produced 23 use cases, 9 of which the 2021 detection list already has but nobody turned on. The sheet is attached. Priyanka and Yuki disagree abou..."
- 6:20 PM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "I want impossible-travel as a score. We have 140 engineers who fly between Houston and Calgary, and last quarter it would have raised 600 alerts and caught o..."

### Wed, Apr 28, 2027

- 8:22 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "The one real thing was August. A score is fine if it adds up with a sign-in from a new country plus a mailbox rule, but then please tell me which score and w..."

### Fri, Apr 30, 2027

- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s1}`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status April 30: interviews done, 23 use cases from workshop 1, sprint 1 closed"

### Mon, May 3, 2027

- 9:35 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s2}`
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Workshop 1 preparation and the use-case sheet, then the status page"

### Tue, May 4, 2027

- 11:12 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items` "Mid-Atlantic's Corvane antivirus renews July 1 for $96,000 unless cancelled by May 15"
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rcorv}/comments` "Thank you for catching the date, Gordon. I did not know about it and it changes the order: we need the agent decision before workshop 2 is written up, not af..."

### Thu, May 6, 2027

- 2:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Decide the one endpoint agent that every region will run and report to the SIEM"

### Fri, May 7, 2027

- 9:55 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:tagent}/comments` "Ironvale ran on my test group of 30 including Dwayne's four for a week. Drawing software load went up 3 percent and cellular check-in worked. Sentrix cannot ..."

### Mon, May 10, 2027

- 10:20 AM Dwayne Kessler: `POST /t/{org}/projects/{project:main}/items/{item:tagent}/comments` "It stayed quiet on my four technicians' machines and still checked in from a trailer with one bar. I can sell that to them. Corvane, no. Two of mine uninstal..."

### Tue, May 11, 2027

- 9:05 AM Pradeep Tathineni: Workshop 2 meets by video in the morning because Gordon cannot leave a Gulf Coast outage. Dwayne joins from a trailer and the audio drops every few minutes. [S1:2]
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/docs` "workshop2-endpoints-servers-field-usecases.xlsx"
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:ws2}/done?p={project:main}`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w2}/comments` "Workshop 2 gave 19 more use cases, 11 for servers and 8 for the field laptops. The field set is deliberately small: a laptop that has not checked in for seve..."

### Wed, May 12, 2027

- 10:48 AM Margo Haldane: `GET /me`
- 10:51 AM Margo Haldane: `GET /t/{org}/projects/{project:main}/items/{item:tagent}/comments`
- 10:55 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:tagent}/comments` "Ironvale is the standard. Gordon, you have my yes to cancel Sentrix at term and renew Corvane for six months only. Do not tell the regions until Gordon has s..."
- 11:30 AM Gordon Easley: `PATCH /t/{org}/projects/{project:main}/items/{item:tagent}`
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Fri, May 14, 2027

- 3:12 PM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:rcorv}/comments` "Renewed Corvane for six months at $48,000 on May 14, a day early. The vendor tried to bundle a three-year term and I said no twice."
- 3:20 PM Gordon Easley: `PATCH /t/{org}/projects/{project:main}/items/{item:rcorv}`
- 4:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Workshop 2 sheet, endpoint agent comparison, second use-case list"

### Mon, May 17, 2027

- 9:50 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s3}`

### Tue, May 18, 2027

- 11:08 AM Pradeep Tathineni: `POST /t/{org}/docs` "threat-landscape-review-draft2.pdf"
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:tlr}/done?p={project:main}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tls}/comments` "Draft 2 is attached. Sixty-one percent of the cases began with a stolen or phished sign-in, 18 percent with an exposed remote service, and the rest with a ma..."

### Wed, May 19, 2027

- 1:34 PM Fatima Al-Sayegh: `GET /t/{org}/docs/{doc:tlr}/download?p={project:main}`
- 1:58 PM Fatima Al-Sayegh: `GET /t/{org}/projects/{project:main}/items/{item:tls}/comments`
- 2:02 PM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:tls}/comments` "The review is readable by a non-technical committee, which I did not expect. Page 9 lists 'significant' incidents without a definition, though. I need one li..." [S1:2]

### Thu, May 20, 2027

- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tls}/comments` "Added to page 9: significant means a confirmed unauthorized access to data or systems that needed more than one working day to contain. Nine of the 22 meet it."

### Fri, May 21, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Threat landscape review, draft 2, and the ranking of 42 use cases"

### Mon, May 24, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rank the 42 use cases and write the quarter-by-quarter roadmap with owners and dollars" [S1:2]

### Wed, May 26, 2027

- 3:10 PM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:trank}/comments` "I scored mine and Yuki scored his and they are within a point on 38 of 42. We still disagree on use case 17, the mailbox forwarding rule, which I rated low a..."

### Thu, May 27, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trank}/comments` "It goes in as number 6 with a note that two people rated it differently and why. The August mailbox rule is the reason I side with Yuki, but the book records..."
- 3:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trank}`

### Fri, May 28, 2027

- 11:02 AM Pradeep Tathineni: `POST /t/{org}/docs` "roadmap-and-committee-page-v1.pdf"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:road}/done?p={project:main}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo's written acceptance of the threat review and the roadmap"

### Tue, Jun 1, 2027

- 7:34 AM Fatima Al-Sayegh: The committee book goes to the board secretary three weeks early. Fatima uses the roadmap page marked draft and tells Pradeep she will swap it in on June 15.

### Wed, Jun 2, 2027

- 10:15 AM Margo Haldane: `GET /me`
- 10:17 AM Margo Haldane: `GET /t/{org}/projects/{project:main}`
- 10:19 AM Margo Haldane: `GET /t/{org}/docs/{doc:road}/download?p={project:main}`
- 11:41 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:so1}/comments` "Page 3 is the only page the committee will read twice. Please move the dollars next to the quarters, and take 'adversary tradecraft' out of the heading."

### Thu, Jun 3, 2027

- 12:05 PM Pradeep Tathineni: `POST /t/{org}/docs` "roadmap-and-committee-page-v2.pdf"
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:road2}/done?p={project:main}`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:so1}/comments` "Version 2 moves the dollars beside the quarters and uses the heading 'What an attacker did last year, and what we will watch for'. Version 1 is still in the ..."

### Tue, Jun 8, 2027

- 11:27 AM Tobias Nwosu: `GET /t/{org}/projects/{project:main}/items/{item:so1}/comments`
- 11:30 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:so1}/comments` "Read both versions. Version 2 is right. One correction: the roadmap says the night watch phones the on-call analyst, and as of June 1 it phones the shift lea..."

### Wed, Jun 9, 2027

- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roadmap versions 1 and 2, committee page edits and Fatima's source check"

### Thu, Jun 10, 2027

- 10:22 AM Margo Haldane: `PATCH /t/{org}/projects/{project:main}/items/{item:so1}` "Version 2 accepted on June 10. Tobias's night-watch correction goes in before the committee on June 22. I read the figures against Fatima's sources and they ..."

### Mon, Jun 14, 2027

- 11:55 AM Fatima Al-Sayegh: `GET /t/{org}/projects/{project:main}/items/{item:so1}/comments`
- 11:58 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:so1}/comments` "Swapped the draft page in the book this morning. The board secretary asked why the committee page has a split-decision note on use case 6, and I told her it ..."

### Tue, Jun 22, 2027

- 6:40 PM Margo Haldane: The audit committee meets at 4 pm and approves the plan for one operation with a single detection-time target, then asks Margo to report it at every meeting. [S1:1]

### Wed, Jun 23, 2027

- 9:15 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:so1}/comments` "The committee voted yes last night. Detection time under 8 hours is now the target in the book, and they want to hear it at every meeting. That is a real num..."

### Fri, Jun 25, 2027

- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:2]
- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/issue`

### Mon, Jun 28, 2027

- 9:38 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Agree the eight panels with Margo and Fatima: name, formula, source, who reads it" [S1:3]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the panels on the SIEM and feed detection and containment times from the ticket system" [S1:3]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ticket feed for detection and containment times" [S1:6]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Forward 120 pilot devices so the device and silent-source panels show something real" [S1:4]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fatima's team rebuilds three dashboard figures from raw data and gets the same answer" [S1:3]
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roadmap acceptance, invoice, and the panel specification outline"

### Wed, Jun 30, 2027

- 11:05 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:t2a}/comments` "For containment time I need the clock to start when the alert is created, not when an analyst opens it. Otherwise the night shift's 19-hour wait vanishes fro..."
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2a}/comments` "Agreed, and that is how the baseline of 34 hours was counted. I will write it on the panel page as 'from alert created to attacker no longer able to use the ..."

### Thu, Jul 1, 2027

- 8:55 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:t2a}/comments` "I want the first screen to be five things I can say in one breath at a committee. If there are eight panels, rank them, because I will only look at the top f..."

### Tue, Jul 6, 2027

- 9:42 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2b}`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Panel pages for the eight panels and Margo's ranking"

### Wed, Jul 7, 2027

- 3:18 PM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:t2feed}/comments` "The ticket system stores three times in the server's local time and one in UTC, and nobody remembers which. I will not sign the mapping until I have checked ..."

### Fri, Jul 9, 2027

- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status July 9: panels agreed, ranked top five, ticket feed waiting on Yuki's check"

### Mon, Jul 12, 2027

- 10:02 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:t2pilot}/comments` "Pilot is on 118 of 120. Two laptops are in a repair queue and I am not touching them. I used the Tuesday window and nobody rebooted, which is the only way I ..."

### Tue, Jul 13, 2027

- 12:24 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items` "A phone-sized view of the first screen for Margo, readable in a taxi"

### Wed, Jul 14, 2027

- 9:30 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:chgphone}/approve-change`
- 9:41 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:chgphone}/comments` "Approved at $1,920, under Lowell's five thousand. I looked at the old committee page on my phone in the car and could not find the second figure."

### Fri, Jul 16, 2027

- 10:50 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:t2feed}/comments` "Checked 34 tickets. Alert-created and detected are UTC, first-evidence is Central, contained is whatever the analyst's laptop was set to. I wrote a conversio..."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/docs` "ticket-time-fields-mapping-signed.pdf"
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:tmap}/done?p={project:main}`
- 11:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2feed}`

### Mon, Jul 19, 2027

- 10:10 AM Tobias Nwosu: `POST /t/{org}/events` "Tobias on vacation, Gulf of Mexico fishing trip"

### Tue, Jul 20, 2027

- 9:36 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ticket feed mapping, panel queries for detection time and devices reporting"

### Wed, Jul 21, 2027

- 4:18 PM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:t2b}/comments` "The silent-source panel lists 33 sources as quiet, and 29 of them are printers that were retired in 2024. I can suppress them by name, but a better fix is fo..."

### Thu, Jul 22, 2027

- 9:12 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:t2b}/comments` "Delete the records. I do not want a suppression list that outlives the equipment. Send me the 29 and I will do it Thursday night."

### Mon, Jul 26, 2027

- 10:44 AM Priyanka Raghunathan: `POST /t/{org}/events` "Priyanka out sick"
- 11:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2b}/comments` "Priyanka, rest up. The two panels that need your queries move to next Monday and nothing else on the page changes. Panel 5 on open alerts I will draft agains..."
- 12:04 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2b}`
- 12:11 PM Hannah Cobb: Hannah asks by email whether the night watch will see the dashboard. Tobias answers that it will be on a shared screen in the SOC room and on a read-only tablet in Charlotte.

### Tue, Jul 27, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/payments`

### Fri, Jul 30, 2027

- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status July 30: dashboard draft shows real figures for 118 pilot devices, two panels delayed a week"

### Mon, Aug 2, 2027

- 9:25 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open-alerts panel against pilot data, phone layout and Margo's first screen"

### Tue, Aug 3, 2027

- 4:48 PM Margo Haldane: `GET /t/{org}/projects/{project:main}`
- 4:55 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:t2b}/comments` "The phone view is good. The detection-time figure says 74 hours in red, and I will be standing next to the board chair when he sees it. Can it also show the ..."

### Wed, Aug 4, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2b}/comments` "It will show 74 now, the target of 8 and the date as 'measured from February 2028', and I will not show a projected date I cannot defend. A red number with a..."

### Mon, Aug 9, 2027

- 10:16 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:t2b}/comments` "Silent sources and open high alerts are in. 29 retired printers are gone, 4 sources are really quiet: two Calgary switches, the Port Arthur access point and ..."
- 10:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2b}`

### Tue, Aug 10, 2027

- 9:44 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:t2chk}/comments` "My analyst rebuilt devices reporting and silent sources and both match to the unit. Detection time is off. The dashboard says 74 hours and our spreadsheet sa..."
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2chk}/comments` "Send me the four tickets where the two of us differ by more than three hours. I suspect the conversion table, because those are the four where the first-evid..."

### Wed, Aug 11, 2027

- 11:08 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:t2chk}/comments` "Tickets 31, 58, 90 and 112. All four cross midnight, and you have found it, I am afraid."
- 1:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2chk}/comments` "It was my mistake. My conversion treated the date and the time separately, so a first-evidence time after 6 pm Central landed on the wrong day. With it fixed..."
- 1:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mttd}`
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A conversion error I made moved the baseline by five hours, and the board has seen 74"

### Thu, Aug 12, 2027

- 9:38 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:rbase}/comments` "Five hours does not change the story, and I would rather tell them the baseline moved than have them find it. It goes on the September page as a footnote tha..."
- 10:03 AM Fatima Al-Sayegh: `PATCH /t/{org}/projects/{project:main}/items/{item:t2chk}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Conversion fix, rebuild of the detection-time panel, and the baseline note for the book"

### Fri, Aug 13, 2027

- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo's written acceptance of the CISO dashboard" [S1:3]

### Mon, Aug 16, 2027

- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status August 16: dashboard complete and checked, waiting for Margo's acceptance"

### Wed, Aug 18, 2027

- 3:42 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:so2}/comments` "I used it on the chair this morning, from the phone, and he asked for the page to be sent to every audit committee member. I will accept on Friday after I ha..."

### Fri, Aug 20, 2027

- 10:12 AM Margo Haldane: `PATCH /t/{org}/projects/{project:main}/items/{item:so2}` "Accepted on August 20. Fatima's team matched all three figures. I want a seventh panel on contractor accounts moved up to the second screen, which I will ask..."
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3}/issue`

### Mon, Aug 23, 2027

- 9:41 AM Lowell Pritchard: `GET /t/{org}/projects/{project:main}`
- 9:44 AM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{invoice:m3}/comments` "The invoice came back from AP because the purchase order number is not on the lines, and the note says it follows. A note is not a line. It also adds $1,920 ..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3}/void`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3b}/issue`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1: headquarters, 410 servers and the identity logs, August 23 to September 3" [S1:4]
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2: Gulf Coast and Mid-Atlantic offices, September 7 to 17, and the Corvane cutover" [S1:4]
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 3: Mountain West and the remaining offices, September 20 to October 1" [S1:4]
- 11:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 4: about 1,900 field laptops over cellular, October 4 to 15" [S1:4]
- 11:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Switch on behaviour analytics for sign-ins, mailboxes and administrators, then tune it" [S1:4]
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1 plan, window schedule with Gordon, and the agent policy for headquarters"

### Tue, Aug 24, 2027

- 10:35 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:rlic}/comments` "The 120 pilot machines averaged 0.31 GB a day, not 0.25. Across 7,000 that is 2.2 TB, and the license is 1.5. Even if I filter the noisy process events I do ..."
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rlic}/comments` "Lowell, this is your 60-day warning. At full volume we may cross 1.5 TB a day around the end of September. I will give you a measured figure after wave 1, wi..."

### Wed, Aug 25, 2027

- 4:20 PM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:rlic}/comments` "Thank you for the warning, it is what I asked for. I will want three numbers: what we pay at 1.5, what the next tier costs for the year, and what filtering c..."

### Thu, Aug 26, 2027

- 5:15 PM Gordon Easley: The first Thursday window opens at 9 pm. Gordon pushes the Ironvale agent policy to 400 headquarters laptops, then watches the help desk for twenty minutes before calling it clean.

### Fri, Aug 27, 2027

- 8:59 AM Gordon Easley: `GET /t/{org}/projects/{project:main}/items/{item:w1on}/comments`
- 9:02 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:w1on}/comments` "400 laptops overnight, 2 help desk tickets, both about a login prompt that appeared once. Two more windows and headquarters is done. The 31 servers in the ol..."

### Mon, Aug 30, 2027

- 9:30 AM Yuki Tanabe: `POST /t/{org}/events` "Yuki on leave, family trip to Kyoto"

### Tue, Aug 31, 2027

- 9:48 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdev}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1 windows, volume tracking sheet and the ingest filter draft"

### Thu, Sep 2, 2027

- 4:51 PM Priyanka Raghunathan: `GET /t/{org}/projects/{project:main}/items/{item:w1on}/comments`
- 4:55 PM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:w1on}/comments` "Volume after 1,900 devices is 0.92 TB a day, which is about half of my target. Something is wrong, because I would expect 0.6. I am going to compare one lapt..."

### Fri, Sep 3, 2027

- 9:12 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:w1on}/comments` "Found it. The agent sends every event twice: once through its own cloud connector and once through the forwarder Stratalog supplied. Same event ID, so I can ..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w1on}/comments` "Turn off the cloud connector on the policy, Gordon, and keep the forwarder only. I will draft the change for the Tuesday window and Priyanka confirms the dup..."
- 10:35 AM Ivan Sorokin: Ivan replies to Priyanka's ticket that duplicates count toward the daily cap and that he cannot credit the 1.9 TB already ingested, only the days after the fix. [S1:4]

### Tue, Sep 7, 2027

- 9:41 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:w1on}/comments` "Cloud connector off on all 1,283 headquarters machines last night. The 31 old-hall servers got their firmware update on Thursday and are reporting now. Headq..."
- 10:02 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w1on}`
- 10:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w2on}`

### Wed, Sep 8, 2027

- 11:20 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:w2on}/comments` "Daily volume has fallen to 0.58 TB with duplicates gone and 4,900 devices in. Projected for 7,000 devices the number is 1.29 TB, under the 1.5. I was pessimi..."
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rlic}/comments` "Lowell, update to my warning. Duplicates are fixed, and the full estate projects to 1.29 TB a day, so I no longer expect to cross 1.5. I will keep the weekly..."
- 2:12 PM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:rlic}/comments` "Good. If it passes 1.4, call me, do not write. A call at 4 on a Friday costs less than a surprise in November."

### Fri, Sep 10, 2027

- 10:44 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items` "Three Mid-Atlantic servers have sent traffic to a cryptocurrency mining pool since April"
- 6:55 PM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:inccoin}/comments` "Isolated at 6:40 pm with Gordon on the phone. The earliest connection is April 14, so these were running about five months before anyone saw them. That is a ..."

### Mon, Sep 13, 2027

- 7:47 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:inccoin}/comments` "Five months. Thank you, Yuki. I will take it to the chair this week as the first thing the program found, and as what the old setup would have missed."
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inccoin}/comments` "I have added it to the detection log as a 'found by new coverage' case, with its first-evidence date. It also counts against the baseline, so the median cann..." [S1:6]
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2 tracking, the mining-pool query and the incident write-up with Yuki"

### Tue, Sep 14, 2027

- 5:35 PM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:w2on}/comments` "Baltimore and Norfolk are cut over from Corvane. At 2:10 am the Norfolk rollout stopped on 90 laptops because the agent could not reach its console through t..."

### Wed, Sep 15, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w2on}/comments` "The Norfolk proxy blocks the agent's console address because it is new. I sent Gordon the address range and the port. This should be a one-line allow rule, n..."

### Fri, Sep 17, 2027

- 10:40 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:w2on}/comments` "Proxy rule added last night and the 90 Norfolk laptops are on. Wave 2 done, 2,104 machines. Mid-Atlantic has not touched Corvane since Tuesday."
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w2on}`

### Mon, Sep 20, 2027

- 10:06 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w3on}`
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdev}`

### Tue, Sep 21, 2027

- 1:30 PM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:mdev}/comments` "For the September book I will say 4,310 of about 7,300 devices report, and 'about' is the only word I dislike. Can the inventory be frozen at a number so the..."
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mdev}/comments` "Gordon's September 1 inventory is the denominator: 7,284 devices. New machines after that date are counted in the next quarter's page. I will write the date ..."

### Thu, Sep 23, 2027

- 9:05 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:tueba}/comments` "Thirty days of identity logs are in, and scoring starts today. I have set the alert level to 90 for the first week so Tobias's analysts see only the top of t..."

### Fri, Sep 24, 2027

- 10:00 AM 1NEON: The nightly pass finds the third milestone invoice two days past its net-30 date. `JOB overdue`

### Mon, Sep 27, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3b}/payments`
- 3:15 PM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items` "Behaviour analytics raised 412 alerts on Calgary engineers overnight and the queue is unusable"
- 3:44 PM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:rueba}/comments` "I am not going to defend this to six analysts on Monday. Four hours on closing alerts is four hours I am not looking at the two phishing reports that waited."

### Tue, Sep 28, 2027

- 10:05 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:rueba}/comments` "I told you in April it would do this and I should have turned the threshold up before Calgary flew. Travel allowance by group is in, and two signals are now ..."
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rueba}/comments` "The score for impossible travel stays on the dashboard as a number and stops paging anyone alone. That was the split decision in the workshop. Priyanka argue..."
- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rueba}`
- 6:20 PM Margo Haldane: The audit committee meets at 4 pm. Margo shows the dashboard, says 69 hours, not 74, and reports the five-month mining servers as the first thing found. The chair asks for a date for 8. [S1:6]

### Wed, Sep 29, 2027

- 9:20 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:rbase}/comments` "Done. I said 69 and why, and Fatima's footnote carried it. Nobody blinked. The chair asked when we will have a number under 8, and I said February, measured ..."
- 9:35 AM Margo Haldane: `PATCH /t/{org}/projects/{project:main}/items/{item:rbase}`

### Fri, Oct 1, 2027

- 10:12 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:w3on}/comments` "Calgary and Denver are in, 1,688 machines. Eleven laptops in Denver belong to a team that is in the field until the 12th and will be picked up by the field w..."
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w3on}`

### Mon, Oct 4, 2027

- 9:46 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w4on}`
- 5:40 PM Dwayne Kessler: `GET /me`
- 5:43 PM Dwayne Kessler: `GET /t/{org}/projects/{project:main}/items/{item:w4on}/comments`
- 5:46 PM Dwayne Kessler: `POST /t/{org}/projects/{project:main}/items/{item:w4on}/comments` "First day of the field wave. 212 laptops took the agent from the trailers. About 400 are not on a network at all this week, and one of my techs is on a pour ..."

### Thu, Oct 7, 2027

- 4:55 PM Dwayne Kessler: `POST /t/{org}/projects/{project:main}/items/{item:w4on}/comments` "Count so far is 931 of 1,930. The rest are offline, on leave, or in a truck somewhere between Baytown and Lake Charles. I cannot make them finish by the 15th..."

### Fri, Oct 8, 2027

- 10:25 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:tueba}/comments` "Behaviour dashboards are live and tuned: 9 alerts a day on average over the last week, 6 of them real work for Tobias's team. The first week it was 140. I wo..."
- 11:10 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:tueba}/comments` "I signed it. Nine a day I can run. I still do not trust the mailbox-forwarding score, but I have not seen it be wrong yet, which is not the same thing."
- 11:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tueba}`
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two more field waves and a cellular data allowance for the laptops that missed wave 4"
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chgfield}/comments` "I am not charging for the failed first push or for the two Norfolk rollbacks, which were mine to catch. This covers what no one could have known on April 8: ..."

### Mon, Oct 11, 2027

- 10:44 AM Lowell Pritchard: `GET /t/{org}/projects/{project:main}/items/{item:chgfield}/comments`
- 10:48 AM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:chgfield}/comments` "This is $9,600 against a PO of $214,500, which makes the PO short by that amount. I need to raise PO 4500218831-A for the addition before any invoice shows i..."

### Tue, Oct 12, 2027

- 10:12 AM Margo Haldane: `GET /t/{org}/projects/{project:main}/items/{item:chgfield}/comments`
- 10:20 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:chgfield}/approve-change`
- 10:34 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:chgfield}/comments` "Agreed at $9,600 with Lowell's written yes above. I would rather finish the field machines properly than count a number that is not true."

### Thu, Oct 14, 2027

- 3:02 PM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:chgfield}/comments` "PO 4500218831-A is open for $9,600 as of 3 pm today. Please put it on the line of the change, not in the note."

### Fri, Oct 15, 2027

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status October 15: 6,100 devices report, behaviour analytics tuned, field wave extended by agreement"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Waves 4b and 4c: the field laptops that missed the first push, October 18 to November 12"
- 11:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p6}`
- 11:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p5}`
- 11:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p4}`
- 11:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p3}`
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d3}`
- 11:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d4}`
- 11:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d5}`
- 11:23 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d6}`

### Mon, Oct 18, 2027

- 9:41 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:03 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w4b}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Behaviour dashboards sign-off pack, change request, field wave lists"

### Wed, Oct 20, 2027

- 4:40 PM Dwayne Kessler: `POST /t/{org}/projects/{project:main}/items/{item:w4b}/comments` "1,402 of 1,930. I am sending the cellular installer by text to the crew leads with a photo of the screen, because the technicians cannot be in 30 places. Thr..."

### Mon, Oct 25, 2027

- 10:19 AM Hannah Cobb: Hannah's account manager sends Tobias a draft amendment letting the night watch isolate a device, disable a user for an hour and block a sender, if each action is named in a playbook.

### Tue, Oct 26, 2027

- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nightwatch's signed amendment: named actions only, listed in a playbook, within the response authority Margo signs" [S1:7]

### Wed, Oct 27, 2027

- 11:02 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:soamend}/comments` "Legal has two objections. Nightwatch's liability cap is $500,000 and an isolated machine at a client bid could cost more. They also want a clause that Nightw..."

### Thu, Oct 28, 2027

- 10:30 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:soamend}/comments` "Accept the liability clause for playbook actions, but nothing touches a machine that Dwayne has flagged as in a bid week. That list is mine to update, and To..."

### Mon, Nov 1, 2027

- 9:38 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdev}`

### Wed, Nov 3, 2027

- 3:46 PM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:rlic}/comments` "Peak day this week was 1.37 TB, under the 1.4 you wanted me to phone about. The Tuesday patch run adds almost 0.1 TB to the whole estate at once, so the peak..."

### Thu, Nov 4, 2027

- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stratalog daily limit resets with the December 1 billing month"

### Mon, Nov 8, 2027

- 8:49 AM Dwayne Kessler: `POST /t/{org}/projects/{project:main}/items/{item:w4b}/comments` "1,738 of 1,930. The remaining 192 are 61 on long leave, 40 in the Alberta yard with no signal and 91 I cannot find. I have a list with names and asset tags f..."

### Tue, Nov 9, 2027

- 10:12 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:w4b}/comments` "I sent the 91 to the asset owners with a deadline of the 19th. Three of them turned out to be a project that ended in March, and the laptops are in a closet ..."

### Wed, Nov 10, 2027

- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Field wave tracking, the named list and the device-count reading for the committee"

### Fri, Nov 12, 2027

- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w4b}` "1,738 of 1,930 field laptops report. The other 192 are on a named list with their owners: leave, no signal, or not found. The device count is 6,884 of 7,284."
- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo, Tobias and Priyanka's written acceptance of device onboarding and behaviour analytics"
- 1:42 PM Margo Haldane: `GET /t/{org}/projects/{project:main}/items/{item:so3}/comments`
- 1:50 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:so3}/comments` "6,884 against a target of 6,500 is a pass. I do not want the 192 forgotten. Put the list on the first screen of the dashboard and let me see it each month."
- 2:15 PM Margo Haldane: `PATCH /t/{org}/projects/{project:main}/items/{item:so3}` "Accepted on November 12: 6,884 devices report, behaviour analytics is tuned, and the 192 missing laptops stay on the dashboard until they report."

### Mon, Nov 15, 2027

- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m4}/issue`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:5]
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt program: eight weeks, one hypothesis a week, each written up with what was searched and what was left behind" [S1:5]
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 1: mailbox forwarding rules and sign-ins from new countries, week of November 15" [S1:5]
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 2: service accounts that have not signed in for 90 days but still have rights" [S1:5]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 3: field laptops that call out on a fixed rhythm to an address nobody knows" [S1:5]
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Invoice for milestone 4, the hunt plan and the first three hypotheses"

### Tue, Nov 16, 2027

- 11:45 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "Found 9 mailboxes with a forwarding rule to a personal address, 8 of them benign: engineers sending drawings to themselves. The ninth belongs to a controller..."
- 12:10 PM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items` "A finance assistant's mailbox has forwarded everything to an outside domain since August 26"
- 1:02 PM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:incrule}/comments` "Rule removed, password reset, sessions revoked at 12:05 pm. 11 weeks of mail went out, including two supplier banking changes. I am checking with Accounts Pa..."
- 1:40 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:incrule}/comments` "I want the bank changes confirmed by phone with the suppliers today, and Fatima told before she hears it from anyone else. This is the first number the commi..."

### Wed, Nov 17, 2027

- 9:30 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:incrule}/comments` "Accounts Payable confirmed both banking changes were verified by phone in September and not paid to the new account. The rule has been there 83 days. Detecti..."
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:incrule}/comments` "The query that found it is now a scheduled alert with the same conditions, so the next one pages Tobias's team within an hour. That is the part of a hunt tha..." [S1:6]
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`

### Fri, Nov 19, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/docs` "hunt1-mailbox-rules-report.pdf"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:hunt1}/done?p={project:main}`

### Mon, Nov 22, 2027

- 9:08 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 1 write-up, the scheduled mailbox-rule alert and the incident notes"

### Tue, Nov 23, 2027

- 11:25 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "41 service accounts have not signed in for 90 days. 14 are in Domain Admins. Nobody in IT remembers creating six of them and two were made by a contractor wh..."
- 12:04 PM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "I can disable the 27 that are not admins on Thursday night. The 14 I will not touch until someone proves what breaks, because one of them may be the backup s..."

### Wed, Nov 24, 2027

- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fourteen dormant accounts in Domain Admins, six with no known owner"
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`

### Mon, Nov 29, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 4: remote-control tools that are not on the approved list, week of November 29"

### Tue, Nov 30, 2027

- 11:20 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "One laptop in the Port Arthur crew calls out every 300 seconds to an address in a hosting range, and has since October 9. I have not touched it because Dwayn..."
- 12:35 PM Dwayne Kessler: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "The bid is due Friday at noon and that laptop is on it. I can give you the machine on Friday at 12:30, not a minute before, and I will drive it to Houston my..."
- 1:02 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "Friday at 12:30. If the traffic goes to anything that looks like data leaving, call me and we take it earlier, bid or not. Otherwise the bid goes out first."

### Fri, Dec 3, 2027

- 3:30 PM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "Laptop imaged. It was a trojan that arrived through a pirated plug-in for the survey software, and had sent 600 MB of survey files to a hosting address over ..."
- 4:20 PM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items` "A Port Arthur survey laptop sent 600 MB of site survey files to an outside address from October 9"
- 4:48 PM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:incsurvey}/comments` "Legal says the refinery client's contract requires notice within 72 hours of knowing. The clock started this afternoon. I am drafting it now and Margo signs ..."
- 5:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`

### Mon, Dec 6, 2027

- 9:14 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:incsurvey}/comments` "Signed and sent to the refinery client's security contact at 8:40 this morning, inside the 72 hours. They replied within the hour and asked for the file list..."
- 9:52 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 5: contractor and vendor accounts still active after the agreement ended, week of December 6" [S1:5]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunts 3 and 4 write-ups, the survey laptop incident notes and Margo's refinery letter"

### Tue, Dec 7, 2027

- 11:05 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h4}/comments` "Twelve machines run a remote desktop tool nobody approved: nine engineering laptops, two servers and a plotter's PC. The server ones were set up by a vendor ..."
- 11:40 AM Gordon Easley: `POST /t/{org}/projects/{project:main}/items/{item:h4}/comments` "I will remove the 10 on laptops and the plotter on Thursday. The two servers I need the vendor to move to the approved gateway first, and that is a week of e..."
- 12:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`

### Thu, Dec 9, 2027

- 4:30 PM Fatima Al-Sayegh: `PATCH /t/{org}/projects/{project:main}/items/{item:soamend}` "Amendment signed by Nightwatch and by Margo on December 9. Named actions only, playbook-listed, with Margo's authority list attached and the bid-week exclusi..."

### Fri, Dec 10, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m4}/payments`
- 10:05 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h5}/comments` "Of 212 external accounts, 17 belong to contracts that ended: 6 by more than a year. One of them, from a mechanical subcontractor, signed in last Tuesday from..."
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:h5}/comments` "I suggest the 17 are disabled today and re-enabled only on the contract owner's written request. Fatima's team should own the end-date list, since Procuremen..."
- 11:30 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:h5}/comments` "I will take the list on, and I would like it to expire on its own: an account with no end date gets 90 days. Please write that down as a requirement so Procu..."
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every outside account has a contract end date, and one without a date expires after 90 days"
- 12:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`

### Mon, Dec 13, 2027

- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 6: password guessing against the VPN and the mail portal, week of December 13" [S1:5]
- 9:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mttd}`
- 9:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mttr}`

### Tue, Dec 14, 2027

- 9:40 AM Fatima Al-Sayegh: `GET /t/{org}/projects/{project:main}/items/{item:mttd}/comments`
- 9:44 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:mttd}/comments` "I cannot put 14 hours in the committee page as a result, only as a reading of seven cases. The three that were found by hunts are a different thing from the ..."
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mttd}/comments` "Yes. Four caught by alerts: median 3.5 hours. Three found by hunts: median 96 hours since first evidence, which is the point of hunting. The final measure wi..."
- 5:50 PM Margo Haldane: `GET /me`
- 5:53 PM Margo Haldane: `GET /t/{org}/projects/{project:main}/items/{item:mttd}/comments`
- 5:58 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:mttd}/comments` "The committee met at 4. I showed the alert-caught and hunt-caught split and the chair said it was the first time an incident report did not read like an apol..." [S1:6]

### Wed, Dec 15, 2027

- 11:12 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h6}/comments` "Slow guessing against the VPN from 340 addresses over six weeks, 12 targeted accounts and two with passwords of the form Season plus year. The two accounts w..."
- 11:44 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:h6}/comments` "Scheduled the query as a daily alert with a threshold of 5 distinct addresses against one account in 24 hours. It has been running since lunch and nothing ha..."

### Fri, Dec 17, 2027

- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 7: large copies of drawings and models off the project file shares, week of December 20" [S1:5]

### Tue, Dec 21, 2027

- 10:04 AM Yuki Tanabe: `GET /t/{org}/projects/{project:main}/items/{item:h7}/comments`
- 10:08 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h7}/comments` "One engineer copied 14 GB of a bridge drawing set to a personal cloud account the day before her resignation was entered. I have not looked at what was in it..."
- 10:41 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:h7}/comments` "This goes to Employee Relations and Legal from here, and the program stays out of it. Yuki, please send me the facts and not the person's name in any further..."
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:h7}/comments` "Understood. The hunt report names the pattern and the volume, and the departing employee goes to Fatima in a separate note. The saved search stays so the nex..."
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h7}`

### Wed, Dec 22, 2027

- 10:02 AM Tobias Nwosu: `POST /t/{org}/events` "Tobias on leave, Christmas week in Lagos"
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunts 5, 6 and 7 write-ups, scheduled searches and the contractor-account requirement"

### Mon, Jan 3, 2028

- 9:20 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 8: scheduled tasks and new services on the 410 servers, week of January 3" [S1:5]

### Tue, Jan 4, 2028

- 11:50 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h8}/comments` "Nothing malicious on 410 servers. Six have scheduled tasks nobody documented, and five are Gordon's own backup scripts. I am recording the null result and ke..."
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt 9, run by Yuki alone from the runbook: odd-hours administrator sign-ins"

### Wed, Jan 5, 2028

- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h8}`

### Thu, Jan 6, 2028

- 4:44 PM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:h9}/comments` "Ran it alone. Steps 1 to 6 are clear. Step 7 says to 'baseline the account' and does not say against what window, so I used 30 days and wrote that in. Found ..."

### Fri, Jan 7, 2028

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/docs` "hunt-runbook-v2-and-nine-reports.zip"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:huntpack}/done?p={project:main}`
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h9}`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo and Tobias's written acceptance of the hunt program and the runbook" [S1:5]
- 3:20 PM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:so4}/comments` "Four incidents the alerts missed, found by hunts, plus two cleanups. I am giving Yuki one day a week to keep doing it and I have told Margo I cannot promise ..."
- 4:04 PM Margo Haldane: `PATCH /t/{org}/projects/{project:main}/items/{item:so4}` "Accepted on January 7. One day a week of Yuki's time stays protected in her objectives. The hunt that found the finance mailbox rule alone justified the prog..."

### Mon, Jan 10, 2028

- 9:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m5}/issue`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:7]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stand up the response-automation platform and connect the SIEM, endpoint agent, directory, mail gateway and ticket system" [S1:7]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Playbooks 1 to 4: isolate a laptop, disable a user for an hour, block a sender, pull a phishing message from every mailbox" [S1:7]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Playbooks 5 to 8: two-signal sign-in alert, mailbox-rule removal, mining-pool block, new domain administrator" [S1:7]
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Playbooks 9 to 12: stale-account sweep, VPN guessing block, unapproved remote tool, survey-laptop quarantine" [S1:7]
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Silent-source detection: any log source quiet for more than an hour opens a ticket and tells a person" [S1:8]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo's signed authority list: who may disable which accounts, and the machines excluded in bid weeks"
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hunt acceptance pack, milestone 5 invoice and the platform connector plan"

### Wed, Jan 12, 2028

- 10:40 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:t5a}/comments` "Ivan says the platform runs five playbooks at once and queues the rest. Our worst day last year would have wanted nine. I think five is fine if the queue dra..."

### Fri, Jan 14, 2028

- 3:25 PM Ivan Sorokin: Ivan answers the ticket about concurrency with the license text and a sentence: runs above five are queued, not dropped, and a queue over twenty raises a warning in the console. [S1:7]

### Tue, Jan 18, 2028

- 9:08 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t5a}`
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pb1}`

### Wed, Jan 19, 2028

- 11:22 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items` "A thirteenth playbook that disables a contractor's accounts when the contract end date arrives"
- 12:05 PM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:chgcontr}/comments` "This is under the $5,000 line where I do not need to sign, but a PO is still needed. I will raise 4500218831-B. Fatima, do not tell Margo it is 'free', it is..."

### Thu, Jan 20, 2028

- 9:50 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:chgcontr}/approve-change`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add the ten unknown AWS accounts to the silent-source monitor"

### Fri, Jan 21, 2028

- 2:14 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:chgaws}/comments` "Not now. Fatima's team is already finding the owners of the ten accounts and I would rather they do it than pay you to. If the owners turn out to be nobody, ..."
- 2:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chgaws}`

### Mon, Jan 24, 2028

- 9:08 AM Margo Haldane: `GET /t/{org}/projects/{project:main}/items/{item:soauth}/comments`
- 9:12 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:soauth}/comments` "I have signed the groups. I added Finance Leadership to the excluded list after Fatima reminded me that her people are not in the Executive group and should be."
- 9:20 AM Margo Haldane: `PATCH /t/{org}/projects/{project:main}/items/{item:soauth}` "Signed January 24. Excluded: Executive, Controller's Group, Finance Leadership, Board Support, and any account Dwayne names for a bid week."

### Tue, Jan 25, 2028

- 3:48 PM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:pb1}/comments` "Playbooks 1 to 4 run in advice mode. In four days of test events they would have taken the right action 41 times and a wrong one twice, both on a shared lab ..."

### Fri, Jan 28, 2028

- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pb1}`

### Mon, Jan 31, 2028

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Platform connectors, playbooks 1 to 4 and the thirteenth playbook's list reader"

### Tue, Feb 1, 2028

- 7:20 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items` "The chief financial officer's account was disabled by a playbook at 6:50 this morning, the day before board papers"
- 7:41 AM Margo Haldane: `GET /t/{org}/projects/{project:main}/items/{item:incsoar}/comments`
- 7:45 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:incsoar}/comments` "I had a call from the CFO's assistant at 6:52 and had to explain that our new system had locked out the CFO. Please do not tell me again that it was in advic..."
- 8:30 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:incsoar}/comments` "My fault. Playbook 5 was set to automatic for sign-ins a week early because the test group looked clean, and I read the exclusion by group name, not group ID..."
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:incsoar}/comments` "Two failures, and the second is mine as the designer: exclusions that match a name will always break when someone renames a group. All exclusions now match t..."
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Playbook exclusions and automatic switches depend on names and a single person's judgment"
- 10:12 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:rsoar}/comments` "I will sign each switch myself and write the date in the playbook's own notes. I would rather be the slow part of this than the person who explains a second ..."

### Wed, Feb 2, 2028

- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:incsoar}`

### Thu, Feb 3, 2028

- 4:10 PM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:incsoar}/comments` "For the book I need a line that says the lock-out lasted 38 minutes, affected one executive, and was caused by the program itself. I would rather the committ..."

### Fri, Feb 4, 2028

- 10:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pb5}`

### Mon, Feb 7, 2028

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Game day with the night watch: eight scenarios, run at 2 am on a quiet Tuesday night" [S1:8]

### Tue, Feb 8, 2028

- 2:42 PM Hannah Cobb: Hannah's team ran the eight scenarios from Charlotte at 2 am Eastern and she emails the results mid-afternoon. Seven pass; the survey laptop waited twelve minutes on the old bid-week phone number. [S1:8]

### Wed, Feb 9, 2028

- 9:48 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:game}/comments` "Seven of eight clean. The eighth failed on Dwayne's number, which I had from September. Dwayne has sent the right one and I have written the two-minute limit..."
- 10:20 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:tstop}/comments` "The monitor paged at 3:12 am today. A Calgary firewall stopped sending logs after a power cut at the site, and Hannah's team opened the ticket within 4 minut..."

### Thu, Feb 10, 2028

- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m5}/payments`
- 10:15 AM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:pb9}/comments` "Switched playbooks 1 to 4 to automatic on Tuesday with my signature. Playbooks 5 to 12 stay in advice mode until I have seen two clean weeks, which is your d..."

### Fri, Feb 11, 2028

- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pb9}`
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tstop}`
- 11:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:game}`

### Mon, Feb 14, 2028

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Playbooks 5 to 13, the game day, the lock-out write-up and the silent-source monitor"

### Wed, Feb 16, 2028

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo and Tobias's written acceptance of response automation and silent-source detection" [S1:7]

### Thu, Feb 17, 2028

- 1:08 PM Margo Haldane: `GET /t/{org}/projects/{project:main}/items/{item:so5}/comments`
- 1:12 PM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:so5}/comments` "I will accept, with the lock-out noted in the record and not removed from it. The nine in advice mode need a date when they either go automatic or are droppe..."

### Fri, Feb 18, 2028

- 9:35 AM Margo Haldane: `PATCH /t/{org}/projects/{project:main}/items/{item:so5}` "Accepted on February 18, with the February 1 lock-out in the record. Playbooks 5 to 13 get a decision date of March 31 from Tobias, in the handover."
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m6}/issue`

### Tue, Feb 22, 2028

- 9:08 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:6]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Measure detection and containment over the 90 days after November 12, the way Fatima defined them in March" [S1:6]
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the security operations runbook: shifts, escalation, playbook authority and the monthly review"

### Thu, Feb 24, 2028

- 11:16 AM Yuki Tanabe: `GET /t/{org}/projects/{project:main}/items/{item:t6a}/comments`
- 11:20 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:t6a}/comments` "I counted 15 incidents with first evidence after November 12. Eleven were caught by an alert, four by a hunt. The survey laptop was first evidence in October..."
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t6a}/comments` "It is outside the window, and I would rather the number lose a good story than gain a bad rule. The hunt group is four incidents and I will say so in the rep..."

### Mon, Feb 28, 2028

- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mttd}`
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mttr}`
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdev}`

### Wed, Mar 1, 2028

- 9:40 AM Fatima Al-Sayegh: `GET /t/{org}/projects/{project:main}/items/{item:t6a}/comments`
- 9:44 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:t6a}/comments` "My analyst gets 4.1 hours for the alert-caught median, not 3.8. Ticket 148 has a first-evidence time of 11:40 and the program has 12:10. I do not know which ..."
- 10:30 AM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:t6a}/comments` "148 is mine. I wrote 11:40 in my notes and 12:10 in the ticket after the user's second email, which is when I understood what I was looking at. 11:40 is the ..."
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t6a}/comments` "Then Fatima is right and the figure is 4.1 hours. The target was under 8, so the story is the same, but 4.1 is what goes in the committee page, with Yuki's n..."
- 11:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mttd}`

### Thu, Mar 2, 2028

- 9:50 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:t6a}/comments` "Matches now, to the minute. I will present 69 to 4.1 hours for alert-caught detection and 34 to 5.2 for containment. The hunt group of four stays a separate ..."
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6a}`

### Fri, Mar 3, 2028

- 10:48 AM Pradeep Tathineni: `POST /t/{org}/docs` "measured-detection-and-containment-90-days.pdf"
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:meas}/done?p={project:main}`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/docs` "security-operations-runbook-v1.pdf"
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:soprun}/done?p={project:main}`
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6b}`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "90-day measurement with Fatima's recompute, detection figure corrected"

### Mon, Mar 6, 2028

- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tobias's six analysts and the night watch run the runbook with the dashboard open"

### Tue, Mar 7, 2028

- 4:11 PM Tobias Nwosu: `GET /t/{org}/projects/{project:main}/items/{item:train}/comments`
- 4:15 PM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:train}/comments` "Six analysts and Hannah's two night leads ran it. Step 4 of the isolate runbook said to call the owner and did not say what to do if the owner is on a plane...."
- 4:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:train}`

### Wed, Mar 8, 2028

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tobias's team holds the dashboard, the thirteen playbooks, the silent-source monitor and the runbook"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Yuki holds the hunt runbook, the saved searches and one protected day a week"
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Margo and Fatima hold the committee page, the measured figures and the list of 41 field laptops"

### Thu, Mar 9, 2028

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Mar 10, 2028

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m6}/payments`

### Mon, Mar 13, 2028

- 9:40 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What worked and what I would do differently on the 24x7 program"
- 10:21 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsdocs}` "The dashboard guide, thirteen playbook pages, the runbook, nine hunt reports and the committee page are in Files, and Tobias, Yuki, Priyanka and Fatima walke..."
- 10:31 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsacc}` "The platform, the dashboard and the forwarder accounts are registered to Brennan Ashworth. Nothing runs under my login or a personal address, and Priyanka ho..."
- 10:40 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsadm}` "Priyanka and Tobias hold admin on the SIEM and the response platform, and Gordon holds it on the endpoint console. My accounts there are read-only until Apri..."
- 10:50 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:53 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsold}` "Sentrix was cancelled at term and Corvane ends in March. The three antivirus consoles are down to one, and the 29 retired printer records and 41 dormant acco..."
- 11:01 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 11:04 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hstrain}` "Six analysts and two Nightwatch night leads ran eight scenarios on March 7, and Yuki ran a hunt from the runbook by herself in January."
- 11:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 11:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hsacs}` "My administrator rights are gone and my access is read-only through April 14, for the free questions. It is removed on April 15."
- 11:20 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.

### Tue, Mar 14, 2028

- 11:12 AM Tobias Nwosu: `PATCH /t/{org}/projects/{project:main}/items/{item:hand1}` "Playbooks 1 to 4 run automatically. Playbooks 5 to 13 stay in advice mode until March 31, when I decide each one and write the decision in its notes."

### Wed, Mar 15, 2028

- 12:02 PM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:hand1}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..
- 3:10 PM Yuki Tanabe: `POST /t/{org}/projects/{project:main}/items/{item:hand2}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..

### Thu, Mar 16, 2028

- 11:36 AM Fatima Al-Sayegh: `GET /t/{org}/projects/{project:main}/items/{item:hand3}/comments`
- 11:40 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:hand3}/comments` "The committee page for March 22 is built from the dashboard and each figure has the name of whoever recomputes it. The page has no figure I could not rebuild..."

### Fri, Mar 17, 2028

- 10:12 AM Margo Haldane: `GET /t/{org}/projects/{project:main}/contract` **(gap)** not recorded: contract.opened.
- 10:18 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:hand1}/accept`
- 10:24 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:hand2}/accept`
- 10:30 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/items/{item:hand3}/accept`
- 10:48 AM Margo Haldane: `POST /t/{org}/projects/{project:main}/handover/accept`
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Free questions and fixes through April 14, then $160 an hour with no monthly fee"

### Wed, Mar 22, 2028

- 6:30 PM Margo Haldane: The audit committee meets at 4 pm. Margo reads 69 to 4.1 hours and 34 to 5.2, and the chair moves to close the action. Fatima records it as done. [S1:6]

### Thu, Mar 23, 2028

- 9:05 AM Fatima Al-Sayegh: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The committee closed the action and asked for the same page every quarter. Please keep the query names fixed, because next March my analyst will not have you..."
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "They are fixed. The query names are in Priyanka's sheet and in the runbook appendix, and I added a line saying a renamed query is a change that Fatima's team..."

### Fri, Mar 31, 2028

- 4:14 PM Tobias Nwosu: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Decided today. Playbooks 5, 6, 7, 9, 10 and 13 go automatic. Playbook 8 stays advice, and playbook 12 for the survey laptops is permanent advice, because a b..."

### Tue, Apr 4, 2028

- 10:40 AM Priyanka Raghunathan: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The silent-source monitor flagged a Mid-Atlantic switch at 5:40 am today and the ticket reached Tobias's phone in six minutes. I saw nothing wrong with it, I..."

### Mon, Apr 10, 2028

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 9:58 AM Lowell Pritchard: `GET /t/{org}/projects/{project:main}`
- 10:02 AM Lowell Pritchard: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Final invoice paid and the three change POs are closed against the program. Total $230,820, which matches what the options said plus the three changes Margo ..."

### Thu, Apr 13, 2028

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Free period ends tomorrow. No open questions on my side, and the one question from Tobias about the Norfolk proxy was answered on April 6. After tomorrow I a..."

### Fri, Apr 14, 2028

- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
