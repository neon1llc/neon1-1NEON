# SEC-E07: Four energy sites and headquarters get one risk assessment, site plans, and a governance register

Harlan Basin Energy Partners (11 operating companies, about 1,400 staff; five locations in scope across Oklahoma, Texas and Kansas), security readiness, very involved, established workflow, 2027-02-02 to 2027-12-17.

A Tulsa energy group cannot tell its insurer or audit committee which sites could be knocked offline. Pradeep assesses a gas peaker, pipeline compressors, a product terminal, a wind farm and headquarters the same way, writes a remediation plan per site, carries the IT-side fixes, and builds the KPI board and governance register the committee reads. A firewall rule breaks a pipeline poll, a vendor modem surprises one site, and owning each accepted risk takes longer than fixing it.

Replay: 507 events, 486 calls; 430 native, 1 workaround, 60 gap, 16 outside 1NEON; 13 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dolores Whitcombe, Group Chief Information Officer | admin | sponsor, decision_maker | Tulsa office Monday to Thursday, 8 to 5. Travels the second week of each month. Reads on a phone between meetings and answers within the hour or not for two days. |
| Terrence Okoye, Director of Information Security | admin | day_to_day_owner, risk_owner | Runs a two-person team. Early riser, writes before 7:30. Out the week of August 16 for a family wedding. |
| Lena Hartwig, Operations Technology Manager, Cottonwood Power | editor | site_lead | On shift at the peaker Tuesday to Friday, laptop in the control room, short precise messages. Drops everything for a dispatch call. |
| Cormac Beale, SCADA Supervisor, Ridgeline Midstream | editor | site_lead | Rotating 12-hour shifts from the Woodward control room, phone only on nights. Types in fragments, never opens attachments on the SCADA workstation. |
| Raúl Echeverría, Terminal Manager, Bayou Gap Terminals | editor | site_lead | Port Arthur terminal, 6 to 3:30. Spring turnaround runs April 12 to 23, when he reads nothing. Talks more than he writes. |
| Hollis Brandt, Site Manager, Prairie Wind Services | editor | site_lead | Drives between two Kansas collector yards most days. Signs in from his truck in the evening. Defers to the turbine maker on anything past the fence. |
| Ngozi Adeyemi, Manager, Enterprise Risk and Internal Audit | editor | governance_owner, auditor_liaison | Prepares the audit committee book two weeks before each quarterly meeting. Formal, wants a register line for everything. |
| Walter Pruitt, Chief Financial Officer | viewer | budget_holder | Reads costs, not tasks. Pays by ACH on the 15th and 30th. Wants every invoice to name its milestone. |
| Imani Dufresne, IT Infrastructure Manager, Headquarters | editor | it_infrastructure | Tulsa headquarters, in at 7. Owns the firewalls and the domain. Changes only on Tuesday and Thursday nights. |
| Anton Pryce, Field Service Engineer, Aldous Controls | outside 1NEON | dcs_vendor | Maintains the plant control system at Cottonwood and Ridgeline from his own laptop. Replies to email in a day or two. |
| Mei-Lin Castellano, Remote Services Lead, Strandvik Wind Systems | outside 1NEON | turbine_vendor | Runs the turbine maker's monitoring center. Answers formal requests only, on the vendor's ticket queue. |
| Gideon Hargrove, Senior Broker, Hargrove and Lyle Insurance Brokers | outside 1NEON | insurance_broker | Sends renewal questions in batches before the carrier's deadline. |
| Sam Torvald, Service Manager, Cobalt Ridge Managed Services | outside 1NEON | managed_it | Runs the help desk and patching for headquarters and Prairie Wind's office network. Answers through tickets. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Accenture, case study in an analyst assessment (page 6)](https://www.accenture.com/content/dam/accenture/final/accenture-com/document-3/Accenture-Everest-Group-Cybersecurity-Services-PEAK-Matrix-Assessment-2024-Europe-Focus-on-Accenture.pdf) (large)
  1. "A multinational energy company in Europe with about 70 subsidiaries all over the world"
  2. "identifying and addressing technical vulnerabilities that could expose its IT/OT subsidiaries to cyberattacks"
  3. "assessing the potential business impact of data breaches or disruptions to critical infrastructure"
  4. "a cyber risk assessment based on international best practices"
  5. "the development and implementation of remediation plans"
  6. "the establishment of KPIs for cybersecurity monitoring"
  7. "the creation of a governance tool"
  8. "Developing dedicated initiatives in IT/OT security"

## Log

### Tue, Feb 2, 2027

- 10:08 AM Pradeep Tathineni: Dolores phones after the audit committee asks which of the group's eleven operating companies could be knocked offline. The insurer wants answers by March 31. `GET /me` **(gap)** not recorded: member.signedin. [S1:1]
- 10:19 AM Pradeep Tathineni: `POST /orgs` "Harlan Basin Energy Partners"
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects` "Group IT/OT risk program" [S1:8]
- 11:02 AM Dolores Whitcombe: She opens the invitation between the weekly operations call and a lunch with the CFO. `GET /me`
- 11:03 AM Dolores Whitcombe: `GET /t/{org}/projects/{project:main}`
- 11:14 AM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items` "Show the board which of our sites can actually be attacked, and what an outage would cost us" [S1:2]
- 11:31 AM Terrence Okoye: `GET /me`
- 11:33 AM Terrence Okoye: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 11:49 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Two of us cover eleven companies, so the plants only get a look when something breaks. I would rather the findings come from someone the plant managers can't..."

### Wed, Feb 3, 2027

- 9:36 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I will work from documents, interviews, walkdowns and captures your own staff take. I won't run a scanner against anything that controls a turbine, a compres..." [S1:3]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What does each of the five locations run, and who answers the phone when it stops?" [S1:1]
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Headquarters"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Cottonwood"
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Ridgeline"
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Bayou Gap"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Prairie Wind"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Headquarters, Tulsa: 310 staff, domain, email, billing, trading desk and the corporate side of every plant link" [S1:1]
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cottonwood Power, Pawhuska: 220 MW gas peaker, distributed control system, plant historian, dispatch link to the grid operator"
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ridgeline Midstream, Woodward control room: 61 pipeline miles, six compressor stations, SCADA with a historian polled over cellular and radio"
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bayou Gap Terminals, Port Arthur: eight product tanks, truck loading rack, tank gauging, a ship-loading dock with a contractor's terminal"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prairie Wind Services, Kansas: 84 turbines on two collector yards, the turbine maker's remote monitoring, a small office network"
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nothing on an operations network is scanned or changed by me, and site visits happen in the windows each manager names" [S1:4]
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A network diagram, a device list and the list of outside logins for each location"
- 4:41 PM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/stream` "Pradeep, the four site leads and Ngozi in Risk should be able to see this and answer you directly. I've told Lena, Cormac, Raul and Hollis to expect your inv..."

### Thu, Feb 4, 2027

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:12 AM Imani Dufresne: Imani opens the invitation over a mid-morning coffee, between two help desk tickets about the VPN. `GET /me`
- 10:14 AM Imani Dufresne: `GET /t/{org}/projects/{project:main}/items/{item:fr}/comments`
- 10:37 AM Imani Dufresne: `POST /t/{org}/docs` "hq-network-diagram-nov2026.pdf"
- 10:38 AM Imani Dufresne: `POST /t/{org}/docs/{doc:hqdiag}/done?p={project:main}`
- 10:41 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fr}/comments` "Headquarters diagram is from last November, before the second internet circuit went in. The firewall export is on its way, I'm not sending it by email."
- 11:55 AM Lena Hartwig: `GET /me`
- 11:56 AM Lena Hartwig: `GET /t/{org}/projects/{project:main}/items/{item:acw}/comments`
- 12:11 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:acw}/comments` "The dispatch line is a leased circuit with a router the grid operator owns. We can't open it, only ask them. Aldous also has a modem on the DCS cabinet that ..."

### Fri, Feb 5, 2027

- 8:22 AM Cormac Beale: Cormac signs in on his phone at the end of a night shift, before sleeping. `GET /me`
- 8:26 AM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:arm}/comments` "Six stations, radio to five and cell modem to Station 4. Polls every 30 sec. Don't ask me for a diagram yet, mine is a whiteboard photo. Phone only on nights."
- 4:34 PM Hollis Brandt: `GET /me`
- 4:41 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:apw}/comments` "Strandvik's people connect from their center in Denmark and push firmware when they decide to. I get a text afterward. I don't have a say in how they get in ..."

### Mon, Feb 8, 2027

- 9:58 AM Raúl Echeverría: Raúl rings Dolores first to ask whether this is an audit of him. She says it is not, and he signs in. `GET /me`
- 10:02 AM Raúl Echeverría: `GET /t/{org}/projects/{project:main}/items/{item:abg}/comments`
- 10:20 AM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:abg}/comments` "The rack controller is a 2013 unit and the maker stopped answering when it was sold. It works, so nobody has dared touch it. Tank gauging belongs to a contra..."
- 11:05 AM Raúl Echeverría: `POST /t/{org}/docs` "bayougap-device-list-2019.xlsx"
- 11:06 AM Raúl Echeverría: `POST /t/{org}/docs/{doc:bgdev}/done?p={project:main}`
- 11:09 AM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:fr}/comments` "That device list is from 2019. We have since added the dock terminal and the camera system. I know it's stale, I would rather you hear it from me."
- 1:20 PM Ngozi Adeyemi: `GET /me`
- 1:26 PM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The audit committee meets May 18 and the book goes out May 4. I need each risk with an owner and a date, not a narrative. That is how the committee reads eve..." [S1:7]

### Tue, Feb 9, 2027

- 8:35 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Understood, Ngozi. Every finding gets one owner, one date and a score from the same scale at every location, and the KPIs stay short enough to sit on a singl..." [S1:6]
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every finding has one named owner, a due date and the same five-step scale at all five locations" [S1:4]
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No security change may cost a site its dispatch, a delivery window or a safety interlock" [S1:3]
- 4:10 PM Cormac Beale: `POST /t/{org}/docs` "ridgeline-control-room-whiteboard.jpg"
- 4:11 PM Cormac Beale: `POST /t/{org}/docs/{doc:rmwb}/done?p={project:main}`
- 4:14 PM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:fr}/comments` "Photo of the whiteboard we actually go by when a station drops off. It's what I have."

### Wed, Feb 10, 2027

- 8:08 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:11 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:rmwb}/download?p={project:main}`
- 8:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fr}/comments` "Cormac, the whiteboard photo shows two operators' cell numbers and a station gate code. I'm removing it from the folder now. Please send the layout drawing y..."
- 8:21 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:rmwb}?p={project:main}`
- 3:45 PM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:fr}/comments` "My bad. The gate code rolls every quarter anyway. Aldous gave me a station layout PDF in 2023, sending that."
- 3:52 PM Cormac Beale: `POST /t/{org}/docs` "ridgeline-station-layout-aldous-2023.pdf"
- 3:53 PM Cormac Beale: `POST /t/{org}/docs/{doc:rmlay}/done?p={project:main}`

### Thu, Feb 11, 2027

- 9:30 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:acw}/comments` "Aldous has a standing remote login into Cottonwood and Ridgeline from the laptop their engineer carries. The contract says nothing about a second factor. I'v..." [S1:2]
- 11:00 AM Pradeep Tathineni: Three calls back to back: Lena at ten, Raúl at half past eleven, Imani after lunch. Raúl walks the loading rack from memory, pacing the yard with his phone.
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Headquarters, Cottonwood and Bayou Gap are mapped well enough to price. Ridgeline waits on Cormac's rotation and Prairie Wind on Hollis driving between yards..."
- 5:36 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Both yards have a small office network that Cobalt Ridge looks after. The turbines sit on a separate fiber ring I never see, and Strandvik owns the switches ..."

### Fri, Feb 12, 2027

- 10:20 AM Sam Torvald: Sam Torvald emails Imani Cobalt Ridge's January patch report for headquarters and the two Prairie Wind offices: 19 percent of servers a month behind, 41 days for a critical fix. [S1:2]
- 10:48 AM Imani Dufresne: `POST /t/{org}/docs` "cobalt-ridge-patch-report-jan.pdf"
- 10:48 AM Imani Dufresne: `POST /t/{org}/docs/{doc:patch}/done?p={project:main}`
- 10:55 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fr}/comments` "Sam's report counts only machines he can reach. Eleven servers at the Wichita data room are on a different contract and aren't in it. I'll find out who patch..."
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Locations with a network diagram less than 12 months old" [S1:6]
- 12:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Outside parties with a way in whose owner and second-factor status are written down" [S1:6]
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Days from a critical vendor fix to its install on the office and headquarters Windows servers" [S1:6]
- 12:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Systems that matter to output with a restore somebody has actually tried this year" [S1:3]

### Tue, Feb 16, 2027

- 9:41 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:disc}`
- 10:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Unanswered insurer questions are priced as a no" [S1:5]
- 11:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Answer the 17 insurer questions that the current documents settle"
- 11:51 AM Gideon Hargrove: Gideon writes back that the carrier will take answers in two batches, the second by April 30, but any surcharge for blanks stays on the table until it sees them.

### Wed, Feb 17, 2027

- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: assess all five locations on one scale and write a remediation plan for each" [S1:5]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: assess, plan, carry the IT-side fixes and set the KPIs the committee reads" [S1:6]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Cottonwood and headquarters first, at an hourly rate, then decide"
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Feb 18, 2027

- 9:19 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`

### Fri, Feb 19, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 4:05 PM Dolores Whitcombe: `GET /me`
- 4:07 PM Dolores Whitcombe: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 4:19 PM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I lean to B, but anything over $50,000 needs Walter's name beside mine and he will ask what happens at each site in plain terms. Can you give him one paragra..."

### Mon, Feb 22, 2027

- 10:44 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Walter, in short: Cottonwood gets its dispatch link and vendor login reviewed. Ridgeline gets an inspector-ready record. Bayou Gap's old rack controller is i..."

### Tue, Feb 23, 2027

- 9:52 AM Walter Pruitt: `GET /me`
- 9:53 AM Walter Pruitt: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 10:30 AM Walter Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I can live with $68,000 if each payment is tied to something I can point at: a finished assessment, plans signed by the site, fixes verified. And I want the ..."
- 12:03 PM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Option B leaves out a register for the committee to keep after you leave. If I'm the one who owns the risk list afterward, I'd rather decide now what it live..." [S1:7]

### Wed, Feb 24, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Fair, Ngozi. The register is too large to fold in at this price without cutting the fixes. I'll leave it out of B and bring it back as a priced change once t..." [S1:7]

### Fri, Feb 26, 2027

- 4:41 PM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:insq}/comments` "Seventeen drafted. Three I answered yes on and Imani corrected to no after checking the firewall export, so the sheet is better than my first pass. Sending t..."
- 4:44 PM Terrence Okoye: `PATCH /t/{org}/projects/{project:main}/items/{item:insq}`

### Tue, Mar 2, 2027

- 10:30 AM Dolores Whitcombe: Dolores's calendar shows her in Houston for a utilities conference from the 8th to the 12th. She wants the signature done first. `POST /t/{org}/events` "Dolores at the utilities conference in Houston"

### Thu, Mar 4, 2027

- 10:05 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Thu, Mar 11, 2027

- 9:47 AM Walter Pruitt: Walter has twenty minutes between budget meetings and tries to settle it for Dolores while she is away. `GET /me`
- 9:52 AM Walter Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve` **(gap)** expected 201, got 403: Only this project's decision maker can approve. An admin can name one on the project..
- 9:58 AM Walter Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "It won't take my signature, I'm read-only, which I'd have chosen myself. For the record: I approve $68,000 for Option B as CFO, subject to Dolores's own sign..."

### Mon, Mar 15, 2027

- 9:34 AM Dolores Whitcombe: `GET /me`

### Tue, Mar 16, 2027

- 10:02 AM Dolores Whitcombe: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:19 AM Dolores Whitcombe: `POST /t/{org}/agreement/sign`
- 10:33 AM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 10:41 AM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed, with Walter's approval above as the second name. I want Cottonwood first because dispatch is where the money is, and I'll tell Lena this afternoon."
- 12:30 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 12:52 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 1:04 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Mar 17, 2027

- 10:10 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Inventory and kickoff"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Headquarters, Cottonwood and Ridgeline"
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Bayou Gap and Prairie Wind"
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Scored findings for all five locations" [S1:4]
- 10:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "A remediation plan for each location" [S1:5]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lena's written yes to a Cottonwood walkdown March 30 to April 1 and to the captures her staff take"
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cormac's yes to the Woodward control room visit April 6 to 8 and to configuration exports from the SCADA servers"
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raúl's yes to a terminal visit after the turnaround, April 27 to 29"
- 11:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hollis's yes to two days at the Kansas yards, and Strandvik's to describing how it connects"
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Strandvik may decline to say how its engineers reach the turbines" [S1:2]
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Option sign-off, kickoff pack and the five site permission requests"
- 6:06 PM Lena Hartwig: `GET /me`
- 6:08 PM Lena Hartwig: `GET /t/{org}/projects/{project:main}/items/{item:sgcw}/comments`
- 6:15 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:sgcw}/comments` "Yes to March 30 to April 1. The grid operator has a test dispatch on Wednesday the 31st at 2 and I'm in the control room for that, so take the morning with A..."
- 6:17 PM Lena Hartwig: `PATCH /t/{org}/projects/{project:main}/items/{item:sgcw}`

### Thu, Mar 18, 2027

- 9:50 AM Cormac Beale: Cormac is back on days this week and signs in from the control room's guest laptop. `GET /me`
- 9:55 AM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:sgrm}/comments` "April 6 to 8 works, I'm on days. Aldous wants a form signed before anyone opens the SCADA servers for exports, and their engineer has to be on the phone. Tha..."
- 10:02 AM Cormac Beale: `PATCH /t/{org}/projects/{project:main}/items/{item:sgrm}`
- 11:41 AM Anton Pryce: Anton Pryce answers Terrence's third email: Aldous will do exports under its standard form, with an engineer on the line, and he'll send the form Monday. He doesn't mention the Cottonwood modem. [S1:2]

### Fri, Mar 19, 2027

- 12:12 PM Raúl Echeverría: `GET /me`
- 12:19 PM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:sgbg}/comments` "April 27 to 29 is good, April 28 is the day a ship is due at the dock. I'll walk you through the rack controller myself and you can meet the gauging contract..."
- 12:21 PM Raúl Echeverría: `PATCH /t/{org}/projects/{project:main}/items/{item:sgbg}`

### Mon, Mar 22, 2027

- 6:44 PM Hollis Brandt: `GET /me`
- 6:52 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:sgpw}/comments` "Yards are fine, May 11 and 12 I'll be with you. On Strandvik I filed the request in their queue Friday and got an auto reply with a ticket number and nothing..."

### Tue, Mar 23, 2027

- 10:33 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cottonwood walkdown, March 30 to April 1"
- 10:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Trace the cellular modem on the DCS cabinet with Anton"
- 11:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Witness a restore of the plant historian from last night's backup"
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Export the firewall rules between the plant historian network and corporate"

### Wed, Mar 24, 2027

- 10:20 AM Imani Dufresne: `GET /me`
- 10:27 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:wkfw}/comments` "I pulled the headquarters side myself last night after the Tuesday change window. Lena has the plant side. Rule 14 lets any VPN user reach the historian on p..."
- 10:30 AM Imani Dufresne: `POST /t/{org}/docs` "hq-firewall-rules-cottonwood-export.txt"
- 10:31 AM Imani Dufresne: `POST /t/{org}/docs/{doc:hqfw}/done?p={project:main}`

### Fri, Mar 26, 2027

- 3:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sgrm}`
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Permissions chased, Aldous export form read, firewall export from headquarters checked line by line"

### Tue, Mar 30, 2027

- 10:18 AM Walter Pruitt: Walter's AP run on the 30th picks up the invoice that names its milestone. He pays by ACH and forwards the confirmation to Pradeep. `GET /t/{org}/projects/{project:main}/items/{invoice:dep}/comments` **(gap)** not recorded: invoice.opened.
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Wed, Mar 31, 2027

- 9:20 AM Pradeep Tathineni: Pawhuska, 9:20. Lena signs Pradeep in at the gate. Anton Pryce has driven down from Tulsa to be on the line for the DCS cabinet and keeps his own laptop shut on the table. [S1:2]
- 12:37 PM Pradeep Tathineni: Behind the cabinet door, taped inside, is the modem Lena has never seen used. Its light is on, the SIM is on Aldous's account and the shared password is written on a label. [S1:2]
- 3:41 PM Pradeep Tathineni: Pradeep writes it up on the plant's guest Wi-Fi from the break room. `GET /me` **(gap)** not recorded: member.signedin.
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cottonwood: a cellular modem Aldous fitted in 2019 stays powered on the DCS cabinet, and its shared password is on a label inside the door" [S1:2]
- 4:03 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:fcw1}/comments` "Unplugged at 4:05 and tagged. Anton says he wouldn't have done it without a ticket either, which is the point. If we trip on a bad night the plant manager ge..."
- 4:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cottonwood walkdown: control room, DCS cabinet with Anton, dispatch link and the historian zone"

### Thu, Apr 1, 2027

- 2:33 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:wkhist}/comments` "First restore failed after six hours. The backup was missing last night's key file, so the historian booted and wouldn't read its own data. Second try with T..."
- 2:41 PM Lena Hartwig: `PATCH /t/{org}/projects/{project:main}/items/{item:wkhist}`
- 3:20 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cottonwood: any VPN user can reach the plant historian on port 443, under rule 14, and no one remembers asking for it" [S1:2]
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cottonwood: the only copy of two turbine controller programs sits on a Windows 7 laptop with open USB ports" [S1:3]
- 4:02 PM Pradeep Tathineni: The configuration exports from the Cottonwood DCS are now in the evidence folder with the other four sites' files. Lena asks that only she, Terrence and Pradeep can open hers. **(gap)** Every person on the project can open every file in it; a site's exports can't be limited to named people..
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cottonwood days two and three: modem, historian restore witnessed, rule 14 traced, findings written"

### Fri, Apr 2, 2027

- 10:50 AM Anton Pryce: Aldous agrees to a replacement modem that powers on against a ticket, and quotes it at $1,150 plus a day of Anton's time. It will ship in three weeks. [S1:2]

### Mon, Apr 5, 2027

- 10:14 AM Imani Dufresne: `GET /me`
- 10:21 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fcw2}/comments` "I can narrow rule 14 Tuesday night. The VPN has 212 accounts and I just found 31 that belong to people who left, some more than two years ago. I'm adding tha..."
- 11:01 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Headquarters: 31 of 212 VPN accounts belong to people who left, and nine people hold domain administrator rights with no second factor" [S1:2]
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Headquarters: eleven servers in the Wichita data room are on no one's patch list" [S1:2]
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Headquarters configuration review from Imani's exports: VPN accounts, administrators, patch list, backup jobs"

### Tue, Apr 6, 2027

- 9:15 AM Pradeep Tathineni: Woodward at 9:15. Cormac takes the day shift briefing first, then walks Pradeep through the six stations on a map he keeps pinned above the console. [S1:3]
- 3:48 PM Cormac Beale: `GET /me`
- 3:55 PM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:sgrm}/comments` "Aldous's engineer couldn't join today, his plane was late. Export of the SCADA servers is now tomorrow at 1. I'll stay on the phone with him."

### Wed, Apr 7, 2027

- 2:02 PM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:sgrm}/comments` "Export done, 1:20 to 3:40. Aldous pulled the server configs but not the Station 4 modem, he said that one belongs to the carrier's portal. I'll have to log i..."
- 2:10 PM Cormac Beale: `PATCH /t/{org}/projects/{project:main}/items/{item:sgrm}`

### Thu, Apr 8, 2027

- 3:36 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ridgeline: Station 4's cellular modem sits on a public address and answers a management login page" [S1:2]
- 4:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ridgeline: four Aldous engineers share one remote login to the SCADA servers, with no second factor" [S1:2]
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ridgeline: the incident plan has never been exercised and has no phone tree for losing the control room" [S1:3]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Woodward: three days with Cormac, the station map, SCADA export read, the carrier portal and the incident binder"

### Fri, Apr 9, 2027

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status April 9: three locations walked, 11 findings, three urgent, one already fixed" [S1:5]
- 5:14 PM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:fhq1}/comments` "Thirty-one old accounts. I would like Terrence to tell the HR director in person, not through a ticket. Walter will ask me on Monday whether anything got in."

### Tue, Apr 13, 2027

- 9:48 AM Imani Dufresne: `GET /me`
- 9:53 AM Imani Dufresne: `PATCH /t/{org}/projects/{project:main}/items/{item:fhq1}`
- 9:58 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fhq1}/comments` "HR confirmed 28 of the 31 last night. Three are contractors who might come back, so I disabled them and kept the records. Second factor is switched on for th..."

### Thu, Apr 15, 2027

- 11:55 AM Mei-Lin Castellano: Strandvik's answer comes through Hollis's ticket after three weeks: monitoring over a vendor VPN from its center, firmware pushed each quarter. It declines to say how many of its engineers can log in. [S1:2]
- 5:40 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:rstrand}/comments` "Their reply is two paragraphs, no names and no numbers. They say the contract's security clause is satisfied by their own certification. I forwarded it to Te..."

### Fri, Apr 16, 2027

- 10:03 AM Terrence Okoye: `GET /me`
- 10:12 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:rstrand}/comments` "Their certification covers their factory, not the connection they hold into our fence. I'm going to ask Dolores to write to their account director, because I..." [S1:2]

### Tue, Apr 20, 2027

- 10:21 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scoring method written down: likelihood, consequence in output lost, safety exposure and insurance, one table for all five locations" [S1:4]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/docs` "scoring-method-v1.pdf" [S1:4]
- 11:13 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:method}/done?p={project:main}`

### Wed, Apr 21, 2027

- 4:08 PM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:frm1}/comments` "Station 4 moved to the private plan Tuesday night, 1:10 to 1:50. Polling dropped for 31 seconds and my alarm board went amber. I'd rather you hear it from me..."
- 4:11 PM Cormac Beale: `PATCH /t/{org}/projects/{project:main}/items/{item:frm1}`

### Fri, Apr 23, 2027

- 7:15 AM Imani Dufresne: Last night was her change window. She narrowed rule 14 to the three historian users and gave the historian its own firewall interface, done after midnight. She writes it up at 7:15. `POST /t/{org}/projects/{project:main}/items/{item:fcw2}/comments` "Rule 14 now allows three named users and nothing else, and the historian has its own zone. Changed at 11:20 tonight, tested from my laptop and from Lena's. B..."
- 8:46 AM Terrence Okoye: The trading desk logs in at 7:30 and sees no output from Cottonwood since midnight. They bid the day-ahead market on yesterday's figures until Lena reads them a number by phone. `GET /me`
- 8:52 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items` "Cottonwood output stopped reaching the trading desk from 12:05 to 8:40 this morning" [S1:3]
- 9:20 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:incfeed}/comments` "My miss, the list I narrowed to was people, the feed runs as a machine. I added its address at 8:38 and the desk saw output at 8:40. I should have asked the ..."
- 10:09 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:incfeed}/comments` "Partly mine too: my finding said three users and didn't ask what else reads the historian. From now on every firewall change on a plant link gets a list of i..."
- 10:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:incfeed}`
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fcw2}`

### Mon, Apr 26, 2027

- 9:05 AM Pradeep Tathineni: Port Arthur at nine. The turnaround is over and the yard smells of paint. Raúl takes Pradeep to the loading rack's cabinet first and shows him a controller with a 2013 date sticker. [S1:2]

### Tue, Apr 27, 2027

- 3:18 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bayou Gap: the loading rack controller, tank gauging and the front-office PCs share one flat network" [S1:2]
- 3:49 PM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:fbg1}/comments` "Don't touch the gauging link until Delmar Gauge says yes, they own that box and if the feed stops, Tulsa sees tanks as empty and my customers can't nominate...."

### Wed, Apr 28, 2027

- 4:44 PM Raúl Echeverría: A tanker is two hours early and the dock goes live at noon. Raúl is on the radio for most of Wednesday and sends Pradeep to the office with a spare chair. `POST /t/{org}/projects/{project:main}/items/{item:abg}/comments` "Sorry about today. The ship came in early and you lost your dock afternoon. Thursday 8 to 10 is clear, before the first truck."

### Thu, Apr 29, 2027

- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bayou Gap: the dock contractor's laptop joins the terminal network through a wireless bridge nobody manages" [S1:2]
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bayou Gap: the camera recorder runs on its default login and can be reached from Tulsa"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Port Arthur: rack controller, gauging link, dock bridge and the camera recorder, with Raúl and one morning at the dock"

### Fri, Apr 30, 2027

- 10:24 AM Terrence Okoye: `GET /me`
- 10:30 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:rinsure}/comments` "Second batch went to Gideon at 10:15. Nineteen answered, five marked in progress with the finding numbers beside them. He thinks the carrier will take a 6 pe..." [S1:3]
- 10:33 AM Terrence Okoye: `PATCH /t/{org}/projects/{project:main}/items/{item:rinsure}`

### Mon, May 3, 2027

- 10:46 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:04 AM Pradeep Tathineni: `POST /t/{org}/docs` "committee-book-summary-prelim-may4.pdf" [S1:7]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:book}/done?p={project:main}`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status May 3: four locations walked, 22 findings, three urgent, Prairie Wind next week" [S1:7]
- 4:31 PM Ngozi Adeyemi: `GET /me`
- 4:44 PM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The summary page is good but the committee will want a line per finding with a named owner and a date. Where an owner hasn't accepted yet, I'll print 'owner ..." [S1:7]

### Tue, May 4, 2027

- 9:26 AM Dolores Whitcombe: The audit committee book goes out at nine. Dolores reads Pradeep's page once on her phone in the parking lot and sends two words to Terrence: 'Good. Fix.' `GET /me`

### Tue, May 11, 2027

- 9:40 AM Pradeep Tathineni: Kansas, Yard 1, 9:40. Hollis meets Pradeep at the office trailer with two coffees. Strandvik's technician, on site for a gearbox inspection, says nothing about what he plugs in. [S1:2]

### Wed, May 12, 2027

- 4:09 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prairie Wind: Strandvik's vendor VPN ends on a router in the Yard 2 cabinet that Hollis can't log in to, one hop from the office network" [S1:2]
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prairie Wind: service technicians plug their own laptops into the yard office switch"
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prairie Wind: both yards' firewalls share one administrator password and have never been updated"
- 5:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prairie Wind: both yards, the office networks, a cabinet at Yard 2 and a long drive between"

### Thu, May 13, 2027

- 6:20 PM Hollis Brandt: `GET /me`
- 6:27 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:fpw2}/comments` "I told the technician about the guest port today. He said he's plugged into office switches for nine years and nobody ever asked. I'm putting the sign up Mon..."

### Fri, May 14, 2027

- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Score all 29 findings on one scale and read each location's list aloud with its manager"

### Mon, May 17, 2027

- 10:55 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:score}/comments` "Scores for Cottonwood and Headquarters are ready to read. Bayou Gap, Ridgeline and Prairie Wind follow on Tuesday and Wednesday. Raúl, I scored the rack cont..." [S1:4]
- 4:02 PM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:score}/comments` "High is fair for the rack controller. I think the camera recorder is more than low, it records who is at the fence at night, but I'll take your call."

### Tue, May 18, 2027

- 12:27 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fbg3}`

### Wed, May 19, 2027

- 4:14 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:score}/comments` "I read my five. The laptop one is a medium for me and I'm keeping it there. A summer restart without the programs costs more than the insurer thinks, so don'..."

### Thu, May 20, 2027

- 10:44 AM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:score}/comments` "Read mine on the phone, nights. I disagree with calling the shared Aldous login high instead of urgent, but I'll leave it if they get to name a person per en..."

### Fri, May 21, 2027

- 9:16 AM Pradeep Tathineni: `POST /t/{org}/docs` "scored-findings-all-locations-v1.xlsx" [S1:4]
- 9:17 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:scored}/done?p={project:main}`
- 9:29 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:score}`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status May 21: 29 findings scored, 4 urgent, 14 high, 9 medium, 2 low, plans start Monday" [S1:4]
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Five read-throughs, two rescored findings, the scored list exported and checked cell by cell"

### Mon, May 24, 2027

- 10:20 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Plans and agreed owners" [S1:5]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cottonwood fall outage, October 11 to 15"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write Cottonwood's plan: historian zone and restores, controller programs, DCS patching at the outage" [S1:5]
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write Ridgeline's plan: per-engineer vendor access, six stations on private links, the exercised incident page" [S1:5]
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bayou Gap plan, with prices: a firewall in front of the rack and gauging, the dock bridge removed, a camera login" [S1:5]
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prairie Wind plan and the letter for Dolores to send Strandvik" [S1:5]
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Headquarters plan: second factor everywhere, the patch cadence with Cobalt Ridge, plant links split from the office network" [S1:5]

### Tue, May 25, 2027

- 9:42 AM Terrence Okoye: `GET /me`
- 9:49 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:score}/comments` "I read all 29 and accept the list as our starting point. I want the four urgent ones and their dates on one page for Dolores every Friday until each is closed." [S1:6]

### Wed, May 26, 2027

- 10:30 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/views` "Urgent and high findings, still open, by location" **(gap)** not recorded: view.created. [S1:6]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/issue`

### Tue, Jun 1, 2027

- 10:27 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:plcw}`
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/docs` "plan-cottonwood-draft.pdf" [S1:5]
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:pcw}/done?p={project:main}`

### Wed, Jun 2, 2027

- 9:30 AM Lena Hartwig: `GET /me`
- 9:38 AM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:plcw}/comments` "The plan reads right to me. The laptop swap can't happen before the October outage, since the controllers restart afterward and Anton has to be here. I'd rat..."
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:plcw}`

### Tue, Jun 8, 2027

- 12:51 PM Pradeep Tathineni: One to three in Woodward's conference room. The dispatcher plays the pipeline operator, Cormac the SCADA lead, Terrence the incident commander. Pradeep reads out the injects. `POST /t/{org}/events` "Ridgeline tabletop: control room lost to a locked-out SCADA server" [S1:3]
- 4:30 PM Cormac Beale: `GET /me`
- 4:36 PM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:frm3}/comments` "Took us 22 minutes to find the number for the backup dispatcher, and she was on the retired supervisor's old line. New page names four people and two fallbac..."
- 4:41 PM Cormac Beale: `PATCH /t/{org}/projects/{project:main}/items/{item:frm3}`

### Thu, Jun 10, 2027

- 10:12 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:20 AM Pradeep Tathineni: The invoice for the second milestone fell due on the 9th. Walter's AP run isn't until Tuesday the 15th. `JOB overdue`
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:plrm}`
- 3:06 PM Dolores Whitcombe: Dolores writes to Strandvik's account director on Thursday, copying the group's procurement counsel. She asks for the names of every engineer who can reach her turbines. `PATCH /t/{org}/projects/{project:main}/items/{item:fpw1}` [S1:2]

### Tue, Jun 15, 2027

- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/payments`

### Thu, Jun 17, 2027

- 10:08 AM Raúl Echeverría: `GET /me`
- 10:16 AM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:plbg}/comments` "I read the Bayou Gap plan. $21,500 all in is more than my capital line allows this year. I can find $9,000 and the rest needs Walter, so I'd start with the f..."
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:plbg}/comments` "Phase one is $8,900 and fits your $9,000: the firewall at $5,700, a day of Delmar's technician at $1,900 and $1,300 of cabling. The new rack controller is th..."
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/docs` "plan-bayougap-priced.pdf" [S1:5]
- 11:32 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:pbg}/done?p={project:main}`
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:plbg}`

### Mon, Jun 21, 2027

- 10:48 AM Walter Pruitt: `GET /me`
- 10:55 AM Walter Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:plbg}/comments` "Phase two belongs in the October capital request. Raúl, get me a written quote from whoever now owns the controller maker by September 15, and tell me what h..."
- 11:40 AM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:score}/comments` "As of today seven of the 29 findings print as 'owner pending' in my draft. The committee chair circled that phrase last quarter on another report and asked w..." [S1:7]
- 12:22 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dolores accepts, in writing, that the grid operator's dispatch router at Cottonwood stays outside anything we can inspect" [S1:3]
- 12:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raúl accepts the rack controller's exposure until the firewall is in, and writes down the date that acceptance ends"

### Tue, Jun 22, 2027

- 8:58 AM Terrence Okoye: `GET /me`
- 9:07 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:frm2}/comments` "I'll own the Aldous shared login. They've named four engineers and I've asked for a ticket-gated session. Aldous will tell me by July 9 whether their remote ..."
- 3:16 PM Mei-Lin Castellano: Strandvik's account director answers Dolores's letter after twelve days: six named engineers, session logs kept 90 days, and the router in the Yard 2 cabinet stays where it is. [S1:2]

### Wed, Jun 23, 2027

- 10:30 AM Dolores Whitcombe: `GET /me`
- 10:38 AM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:fpw1}/comments` "Six names and ninety days of logs is more than we had. The router stays, so Cobalt Ridge puts a firewall between it and the office switch, and I'll review th..." [S1:2]
- 10:47 AM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:sgrouter}/comments` "Accepted. I will ask the grid operator for its annual test summary and file it in this project each March."
- 10:49 AM Dolores Whitcombe: `PATCH /t/{org}/projects/{project:main}/items/{item:sgrouter}`
- 2:28 PM Hollis Brandt: `GET /me`
- 2:35 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items` "A firewall for the Yard 2 cabinet between Strandvik's router and the office switch"

### Thu, Jun 24, 2027

- 4:05 PM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:sgrack}/comments` "I accept it until August 31 and not a day after. If Delmar hasn't found a slot by the 15th I'll tell Dolores myself."
- 4:06 PM Raúl Echeverría: `PATCH /t/{org}/projects/{project:main}/items/{item:sgrack}`
- 4:40 PM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:plhq}/comments` "Sam quotes $640 a month to bring the Wichita room into his patching. Splitting the plant links off the office network needs four Thursday windows, I'd start ..."

### Fri, Jun 25, 2027

- 9:20 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:plhq}/comments` "All five plans read. I accept them as the plans of record, and I'll carry them to Dolores's Thursday call as one list, not five." [S1:5]
- 10:12 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/docs` "remediation-plans-all-locations-v1.pdf" [S1:5]
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:plans}/done?p={project:main}`
- 10:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:plpw}`
- 10:39 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:plrm}`
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:plhq}`
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status June 25: five plans accepted, 14 findings closed or accepted, 15 open with owners and dates" [S1:5]

### Mon, Jun 28, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3}/issue`

### Tue, Jul 6, 2027

- 10:09 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "IT-side fixes" [S1:5]
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "IT-side exposure closed, each fix with its evidence" [S1:2]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second factor for every VPN user and administrator, with two sealed break-glass accounts" [S1:5]
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bring the eleven Wichita servers into patching and report them by name each month" [S1:5]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Clear out unused headquarters firewall rules and put an owner's name on every rule that stays" [S1:5]
- 11:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Split each plant link from the office network, one Thursday window at a time" [S1:2]
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cottonwood link, Thursday July 15 at 11 pm"
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ridgeline link, Thursday August 12 at 11 pm"
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Prove a restore for the historian, the SCADA servers and the nominations server, and keep the evidence" [S1:3]
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Label a guest port at each Prairie Wind yard, sign it, and put the yard firewall in front of Strandvik's router"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Delmar Gauge and Cobalt Ridge install the firewall in front of the Bayou Gap rack controller and the gauging link"
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A named account for each Aldous engineer and a session that opens only against a ticket"

### Thu, Jul 8, 2027

- 7:48 AM Imani Dufresne: `GET /me`
- 7:55 AM Imani Dufresne: `PATCH /t/{org}/projects/{project:main}/items/{item:fxmfa}`
- 8:01 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fxmfa}/comments` "181 VPN users now after the clean-up. Eleven are drivers who may not use a personal phone for work, so I ordered 14 hardware keys at $25 each. Everyone else ..."

### Fri, Jul 9, 2027

- 11:13 AM Anton Pryce: Anton tells Terrence that Aldous's remote tool can open a session only against a ticket from its 9.4 release, due September 1. Before then the best it can do is a named account for each engineer. [S1:2]
- 11:42 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:fxrm}/comments` "Aldous can do named accounts now and the ticket gate on September 1, not before. Cormac, I'd take the named accounts in August and accept the shared login un..."

### Mon, Jul 12, 2027

- 5:14 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:splitcw}/comments` "Machines that read the historian: the trading feed, the grid operator's weekly script, Aldous's backup agent and my own laptop. Four. If a fifth turns up on ..."

### Fri, Jul 16, 2027

- 7:20 AM Imani Dufresne: Thursday night's window ran from 11:10 to 12:25. She confirmed all four readers from their own consoles, and the trading desk's server gave her a fresh output reading at 12:22. `PATCH /t/{org}/projects/{project:main}/items/{item:splitcw}`
- 8:05 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:splitcw}/comments` "Done at 12:25. All four readers confirmed from their own consoles. The desk's server showed output at 12:22, so the April mistake did not repeat."
- 10:36 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3}/payments`
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Window preparation for the Cottonwood split: machine readers, rollback steps, a test script from the desk's own server"

### Tue, Jul 20, 2027

- 3:11 PM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items` "Firewall for the Bayou Gap rack controller and gauging link"

### Thu, Jul 22, 2027

- 10:20 AM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:fxbg}/comments` "Delmar's earliest day for the gauging link is August 26. Their tech covers three terminals and is out that week for a family matter, so it may slip. I'll kee..."

### Tue, Jul 27, 2027

- 10:44 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fxwich}/comments` "Eight of the eleven patched on Saturday. The database server for the nominations feed didn't come back from its reboot, so I rolled it back from the snapshot..."
- 10:46 AM Imani Dufresne: `PATCH /t/{org}/projects/{project:main}/items/{item:fxmfa}`

### Thu, Jul 29, 2027

- 4:36 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:fxpw}/comments` "Both guest ports are signed and labelled. The yard firewall went in Tuesday. Strandvik's technician plugged in at the guest port on his first visit, then ask..."
- 4:38 PM Hollis Brandt: `PATCH /t/{org}/projects/{project:main}/items/{item:fxpw}`

### Tue, Aug 3, 2027

- 7:58 AM Sam Torvald: At 3:40 this morning a Cobalt Ridge technician's account was tried from another continent. The second factor stopped it, his overnight desk locked the account, and he rings Terrence at eight. [S1:2]
- 8:12 AM Terrence Okoye: `GET /me`
- 8:20 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items` "A Cobalt Ridge technician's account was tried from overseas at 3:40 this morning and stopped at the second factor"
- 8:28 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:incmfa}/comments` "In April this would have been a login. Dolores, forward this to Walter, it's the cheapest answer to what we bought."
- 9:02 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:incmfa}`
- 9:31 AM Pradeep Tathineni: Pradeep is away August 9 to 13, the one week he has blocked off all year. Imani runs the Ridgeline window alone from his checklist. `POST /t/{org}/events` "Pradeep away, back Monday August 16"

### Wed, Aug 4, 2027

- 9:05 AM Terrence Okoye: `POST /t/{org}/events` "Terrence out, family wedding"

### Thu, Aug 5, 2027

- 7:36 AM Imani Dufresne: `GET /me`
- 7:44 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fxrules}/comments` "Of 340 rules, 96 haven't matched a packet in 400 days. I'm disabling them for 30 days before deleting. Eleven rules have no owner I can find, and those go to..."

### Fri, Aug 13, 2027

- 7:44 AM Cormac Beale: `GET /me`
- 7:51 AM Cormac Beale: `POST /t/{org}/projects/{project:main}/items` "Station 5 stopped reporting for 18 minutes after last night's link change at headquarters" [S1:3]
- 8:08 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:incrm}/comments` "I used Cormac's three readers and checked each one. The Station 5 radio gateway is managed from a fourth address that was on neither of our lists. I added th..."
- 8:22 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:incrm}/comments` "Pradeep is away, so I'm not rewriting his checklist. Imani, you ran it by the book and the book missed something. I'd rather learn that in August than in a s..."
- 8:24 AM Imani Dufresne: `PATCH /t/{org}/projects/{project:main}/items/{item:splitrm}`

### Mon, Aug 16, 2027

- 10:11 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:incrm}/comments` "Back today. The window checklist now asks each site for every device that manages a radio or modem, along with the servers that read data. Cormac, would a li..."
- 4:40 PM Cormac Beale: `POST /t/{org}/projects/{project:main}/items/{item:incrm}/comments` "A list that says radio gateway I'd have caught in two seconds. A list that says readers I didn't. Ask it that way at Bayou Gap too."
- 4:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:incrm}`

### Mon, Aug 23, 2027

- 2:03 PM Ngozi Adeyemi: `GET /me`
- 2:14 PM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items` "A register the committee can keep after you leave" [S1:7]

### Tue, Aug 24, 2027

- 10:20 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:regreq}/triage` [S1:7]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A governance register of findings, owners, acceptances and KPI readings, reviewed monthly by Ngozi" [S1:7]

### Wed, Aug 25, 2027

- 8:47 AM Walter Pruitt: `GET /me`
- 8:55 AM Walter Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:chgreg}/comments` "$11,200 is over the $10,000 line Dolores and I set in March, so this is my second name again. I agree because the committee asked for it by name, and I want ..."
- 10:10 AM Dolores Whitcombe: `GET /me`
- 10:18 AM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:chgreg}/approve-change`
- 10:24 AM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:chgreg}/comments` "Approved at $11,200 with Walter's agreement above. Ngozi owns this once it's built, so she chooses what it looks like, not Terrence and not me."
- 11:36 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "A governance register Ngozi owns, with its first two quarters filled in" [S1:7]
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "KPIs, register and handover" [S1:6]
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Urgent and high findings still open across the five locations" [S1:6]
- 12:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Findings with an owner who has accepted them in writing" [S1:6]
- 12:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Vendor logins that open only against a ticket and close themselves" [S1:6]
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Minutes to reach the backup dispatcher and the vendor on call, measured at each quarterly tabletop" [S1:6]

### Mon, Aug 30, 2027

- 4:12 PM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:fxbg}/comments` "Delmar called today, the tech is back but the first day for the gauging link is September 14. My acceptance ends tomorrow, and I'm not going to quietly move ..."

### Tue, Aug 31, 2027

- 10:02 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dolores extends the rack controller's accepted exposure to September 30, because Delmar's first day is September 14"
- 12:48 PM Dolores Whitcombe: `GET /me`
- 12:55 PM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:sgrack2}/comments` "Yes through September 30, no further. If Delmar slips again I'll call their regional manager myself rather than sign a third time."
- 12:56 PM Dolores Whitcombe: `PATCH /t/{org}/projects/{project:main}/items/{item:sgrack2}`

### Tue, Sep 7, 2027

- 9:12 AM Terrence Okoye: Aldous released version 9.4 on the first. On Tuesday after Labor Day Anton enables ticket-gated sessions for Cormac's SCADA servers and watches the first test from his own desk. `POST /t/{org}/projects/{project:main}/items/{item:fxrm}/comments` "First gated session worked: Cormac opened a ticket at 9:02, Anton's session came up at 9:11 and closed itself at 9:48. No more shared password at Ridgeline. ..." [S1:2]

### Mon, Sep 13, 2027

- 7:32 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fxwich}/comments` "The last Wichita server, the nominations database, patched Saturday night on the quiet weekend we waited for. It rebooted in nine minutes. All eleven now app..."
- 7:33 AM Imani Dufresne: `PATCH /t/{org}/projects/{project:main}/items/{item:fxwich}`

### Wed, Sep 15, 2027

- 8:50 AM Raúl Echeverría: `GET /me`
- 8:58 AM Raúl Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:fxbg}/comments` "Firewall went in yesterday from 6 to 8:30 pm with Delmar's tech standing at the gauging box. The four minute feed never dropped. I watched it tick through th..."
- 9:01 AM Raúl Echeverría: `PATCH /t/{org}/projects/{project:main}/items/{item:fxbg}`
- 9:03 AM Raúl Echeverría: `PATCH /t/{org}/projects/{project:main}/items/{item:fbg2}`

### Thu, Sep 16, 2027

- 10:44 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:57 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fbg1}` [S1:2]
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bayou Gap firewall rules reviewed with Delmar, the install witnessed, a before and after of the network recorded"

### Tue, Sep 21, 2027

- 2:20 PM Anton Pryce: Anton swaps Cottonwood's old modem for the ticket-gated one during a routine visit. It powers on only when Lena's team opens a ticket, and it has its own login and a log. [S1:2]
- 4:30 PM Lena Hartwig: `GET /me`
- 4:36 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:fcw1}/comments` "Anton fitted the new modem this afternoon. I opened the first ticket myself to test it and it came up in four minutes. The old one is in my desk drawer with ..."
- 4:38 PM Lena Hartwig: `PATCH /t/{org}/projects/{project:main}/items/{item:fcw1}`

### Wed, Sep 29, 2027

- 8:41 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fxbk}/comments` "Restores proven: the historian in 38 minutes on Sept 22, the SCADA servers in 2 hours 10 on the 24th with Cormac, and the nominations server in 3 hours 20 on..."
- 8:42 AM Imani Dufresne: `PATCH /t/{org}/projects/{project:main}/items/{item:fxbk}`
- 3:10 PM Cormac Beale: Tuesday's tabletop at Cottonwood, run by Lena: backup dispatcher reached in nine minutes, Aldous's on-call engineer in seven. She photographs the times on the whiteboard with the numbers cropped out. [S1:3]

### Thu, Sep 30, 2027

- 10:05 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:6]
- 10:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}` [S1:6]
- 10:29 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}` [S1:6]
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m4}` [S1:6]
- 10:43 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m5}` [S1:6]
- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m6}` [S1:6]
- 10:57 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m7}` [S1:6]
- 11:03 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m8}` [S1:6]
- 11:22 AM Pradeep Tathineni: Ngozi wants the eight readings as a line for each KPI, quarter by quarter, in the committee book. The metric items hold the numbers and notes but draw no trend. **(gap)** A metric shows its latest reading and a list of notes; it draws no line over time and can't be exported as a chart..

### Fri, Oct 1, 2027

- 8:36 AM Terrence Okoye: `GET /me`
- 8:44 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:m5}/comments` "Eighteen to seven in five months. The seven are what I will say first in the committee's October meeting, and I'll say that four of them are on Aldous's cale..."
- 11:12 AM Dolores Whitcombe: Dolores spends Friday morning with Strandvik's first 90-day session log, 41 sessions from six engineers, and highlights two from a Sunday in a color Terrence will recognize. `POST /t/{org}/projects/{project:main}/items/{item:fpw1}/comments` "Read the first quarter of Strandvik's logs. Forty-one sessions, all by the six names, two on a Sunday that I asked Hollis about and he says were a storm call..." [S1:2]
- 11:13 AM Dolores Whitcombe: `PATCH /t/{org}/projects/{project:main}/items/{item:fpw1}`

### Wed, Oct 13, 2027

- 2:48 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:mscw}/comments` "Unit down since Monday at 6. Aldous patched the DCS Tuesday night and Anton installed the new engineering laptop on Wednesday. Both programs were copied to t..."

### Thu, Oct 14, 2027

- 3:11 PM Lena Hartwig: `PATCH /t/{org}/projects/{project:main}/items/{item:fcw3}`

### Fri, Oct 15, 2027

- 10:02 AM Lena Hartwig: `PATCH /t/{org}/projects/{project:main}/items/{item:mscw}`

### Tue, Oct 19, 2027

- 10:14 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every closed finding is tried again, from outside where it was found and with named accounts, and the result written beside it" [S1:5]

### Thu, Oct 21, 2027

- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:retest}/comments` "Retest found one that did not hold. One of the three contractor accounts disabled in April was switched back on October 6 by Cobalt Ridge's help desk for a r..." [S1:2]
- 3:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fhq1}` **(gap)** not recorded: risk.updated.

### Fri, Oct 22, 2027

- 7:58 AM Imani Dufresne: `GET /me`
- 8:07 AM Imani Dufresne: `POST /t/{org}/projects/{project:main}/items/{item:fhq1}/comments` "Disabled it and wrote to Sam that any account on the returning list needs my name and a second factor enrolled before it is switched on. He agreed in the tic..."
- 8:08 AM Imani Dufresne: `PATCH /t/{org}/projects/{project:main}/items/{item:fhq1}`

### Mon, Oct 25, 2027

- 10:33 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest of 22 closed findings: three nights, from outside and with named accounts, evidence filed under each number"
- 10:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:retest}`
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Oct 27, 2027

- 9:18 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:retest}/comments` "I read the evidence for the four urgent ones myself and spot-checked four others from my own desk. I accept the IT-side fixes as done, with the one reopened ..." [S1:5]

### Fri, Oct 29, 2027

- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m4}/issue`

### Mon, Nov 1, 2027

- 10:20 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the governance register with Ngozi, a sheet at a time, and fill the first two quarters" [S1:7]
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sheet for accepted risks with an end date, a reminder a month before it ends, and the name of whoever signed" [S1:7]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sheet for the eight KPIs, one row per reading, with the quarter and who measured it" [S1:6]
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One page per location for the committee: open urgent and high, accepted risks, last tabletop"

### Wed, Nov 3, 2027

- 3:22 PM Ngozi Adeyemi: `GET /me`
- 3:31 PM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:regacc}/comments` "The accepted-risks sheet needs a column for the date I'm reminded, and a second for who is told. The committee chair's rule is that nothing lapses without a ..." [S1:7]
- 3:38 PM Ngozi Adeyemi: Raúl's August 31 acceptance almost lapsed with nobody reminded. Ngozi wants a warning a month before every acceptance ends, and asks whether 1NEON can send it to the signer and the owner. **(gap)** A signed risk acceptance with an end date sends no reminder to its signer or owner before it ends, and nothing shows it as lapsed..

### Mon, Nov 8, 2027

- 3:12 PM Ngozi Adeyemi: `PATCH /t/{org}/projects/{project:main}/items/{item:regacc}`

### Fri, Nov 12, 2027

- 3:30 PM Ngozi Adeyemi: `PATCH /t/{org}/projects/{project:main}/items/{item:regkpi}`

### Mon, Nov 15, 2027

- 9:52 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m4}/payments`
- 10:30 AM Pradeep Tathineni: Ngozi's committee chair wants one row per location in the book, with each location's open findings, accepted risks and last tabletop. 1NEON has labels for sites but no roll-up by location. **(gap)** Labels can group findings by location, but nothing counts open and accepted findings per location or shows each location's last exercise on one page.. [S1:7]

### Tue, Nov 16, 2027

- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Site leads and Terrence's deputy run a window checklist and read a vendor session log, with the register open"
- 4:42 PM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:train}/comments` "Four of five leads ran the checklist start to finish. Hollis read a Strandvik session log aloud from the truck on speaker and found the Sunday session faster..."
- 4:43 PM Terrence Okoye: `PATCH /t/{org}/projects/{project:main}/items/{item:train}`

### Thu, Nov 18, 2027

- 11:09 AM Pradeep Tathineni: `POST /t/{org}/docs` "governance-register-v1.xlsx"
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:reg}/done?p={project:main}`
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:regpage}`

### Fri, Nov 19, 2027

- 2:06 PM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:reg}/comments` "I filled the third quarter myself on Tuesday and it took 90 minutes. I'll take it. The one thing I still want is for the location pages to print without me r..."
- 2:07 PM Ngozi Adeyemi: `PATCH /t/{org}/projects/{project:main}/items/{item:reg}`

### Mon, Nov 22, 2027

- 10:10 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A change on a plant link: who lists the readers, who tests, who can say stop" [S1:7]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A vendor session runs past its ticket, or a login appears that is not on the list" [S1:2]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each quarter: read the eight KPIs, run one tabletop, check which accepted risks end in the next 60 days" [S1:6]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:reg}/issue`

### Tue, Nov 23, 2027

- 8:48 AM Walter Pruitt: `GET /me`
- 8:55 AM Walter Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:chgreg}/comments` "Accounts payable bounced the register invoice. Procurement needs purchase order HB-27-3318 on anything over $10,000 and the invoice doesn't carry it, so I ca..."
- 9:20 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:reg}/void`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) A voided invoice can't be reissued from its own page, so the replacement is drafted again by hand with the PO number in the note..
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:reg2}/issue`

### Mon, Nov 29, 2027

- 9:14 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:reg2}/payments`
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m5}` [S1:6]
- 9:51 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m6}` [S1:6]
- 9:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m7}` [S1:6]
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Terrence's team holds the scored list, the five plans, the evidence folder and the register"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each site lead holds their own plan and has run the window checklist once with the register open"
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ngozi owns the register, and Dolores signs every accepted exposure and its end date"

### Wed, Dec 1, 2027

- 9:31 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:38 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t5}`
- 9:49 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 9:53 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6}`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Thu, Dec 2, 2027

- 8:26 AM Terrence Okoye: `GET /me`
- 8:29 AM Terrence Okoye: `GET /t/{org}/projects/{project:main}`
- 8:34 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:hand1}/accept`
- 8:41 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:t1}/accept`
- 8:47 AM Terrence Okoye: `GET /t/{org}/projects/{project:main}`
- 8:52 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:t2}/accept`
- 8:59 AM Terrence Okoye: `GET /t/{org}/projects/{project:main}`
- 9:03 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:t3}/accept`
- 9:11 AM Terrence Okoye: `GET /t/{org}/projects/{project:main}`
- 9:16 AM Terrence Okoye: `POST /t/{org}/projects/{project:main}/items/{item:t4}/accept`
- 2:50 PM Lena Hartwig: `GET /me`
- 2:58 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:hand2}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..
- 3:04 PM Lena Hartwig: `POST /t/{org}/projects/{project:main}/items/{item:hand2}/comments` "It won't take my signature, I'm an editor and not an admin. Dolores will have to sign for all four of us. I've told her that Cormac, Raúl and Hollis each did..."

### Fri, Dec 3, 2027

- 9:41 AM Dolores Whitcombe: `GET /me`
- 9:46 AM Dolores Whitcombe: `GET /t/{org}/projects/{project:main}`
- 9:53 AM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:hand2}/accept`
- 9:58 AM Dolores Whitcombe: `POST /t/{org}/projects/{project:main}/items/{item:hand3}/accept`
- 10:12 AM Dolores Whitcombe: She asks Pradeep how 1NEON will remind her in March to request the grid operator's test summary once he is gone. It won't, so she puts it in her own calendar. **(gap)** A promise made in a risk acceptance, like asking the grid operator for its annual test summary each March, is not an item that comes back on a date..

### Mon, Dec 6, 2027

- 10:40 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Tue, Dec 7, 2027

- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Re-checks and questions through January 5, then $160 an hour with no monthly fee"

### Thu, Dec 9, 2027

- 8:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What we would do the same, and what we would do differently"

### Wed, Dec 15, 2027

- 10:22 AM Walter Pruitt: `GET /me`
- 10:30 AM Walter Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:chgreg}/comments` "Final milestone is in this run. I tied all five payments to a milestone, which is what I asked for in February and almost didn't believe I'd get. The registe..."

### Thu, Dec 16, 2027

- 9:46 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
