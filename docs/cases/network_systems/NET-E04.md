# NET-E04: Twenty-seven bank offices cut over to SD-WAN in after-hours windows with a vetted technician pool

Penwick Savings Bank (310 staff, 27 offices in southwest Virginia), network systems, involved, core workflow, 2027-02-02 to 2027-06-25.

A Virginia savings bank must move 27 offices to new SD-WAN edge devices before its MPLS contract ends June 30. Its managed-service provider cannot price the field work to that date. Pradeep coordinates: a capped estimate, a vetted technician pool from a staffing firm, a window and an evidence packet for every office. A quarter-end freeze, a bad firmware image, three late carrier circuits and an invoice without a PO slow it, and all 27 offices close with proof.

Replay: 350 events, 337 calls; 332 native, 0 workaround, 6 gap, 12 outside 1NEON; 11 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Renata Okafor, Vice president, network and infrastructure | admin | sponsor, decision_maker | Eastern, 7:30 to 5. Lives in steering meetings, answers from her phone in two lines, approves on her phone between them. |
| Marcus Tellefsen, Network engineer | editor | tech_contact, stakeholder | Eastern, 8 to 5, then on the phone during every window. Types lowercase from a car, gives counts and device names. |
| Priya Raman, Branch operations manager | editor | stakeholder | Eastern, 8 to 5:30. Works the phone to 27 branch managers, reads email between calls, answers in full sentences. |
| Gwen Halloran, Vendor risk and compliance officer | editor | stakeholder, compliance | Eastern, 9 to 5, in the office Monday to Thursday. Clears people one by one and wants the document, not a summary. |
| Tom Beckwith, Controller | viewer | billing_contact | Eastern, 8 to 4:30. Accounts payable runs on the 15th and the 30th and nothing goes out without a PO number. |
| Josie Rankin, Field operations lead, Lantern Field Staffing | editor | vendor | Eastern, 7 am to 7 pm, then a dispatch phone until the last technician texts done. Uploads from her phone. |
| Colby Strand, Account manager, Ironpath Managed Services | outside 1NEON | vendor | Ironpath's account manager. Calls and emails, never signs in. |
| Andre Whitlock, Lead field technician, Lantern Field Staffing | outside 1NEON | field_technician | On site in the windows. Texts Josie photos and a one-line status; never signs in. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern hours on a laptop. Watches every window from his desk with Marcus on the phone, and writes the day up the next morning. |

## Sources

- **S1** [GTN Solutions, staffing case study](https://gtnsolutions.net/blog/banking-case-study/) (small)
  1. "after-hours onsite smart-hands work, tech to bring laptop with Putty & Zoom installed and RJ45 console cable"
  2. "The MSP was unable to create a pricing solution that coincided with the client’s desired timeline/budget for a companywide SDWAN Network Upgrade."
  3. "GTN was given a 2-week lead time."
  4. "The project required 4-5 technicians to show up on-time to designated locations 5 days a week"
  5. "GTN wrote up a Statement of Work (SOW) that was approved by the client for the MSP that met all the requirements."
  6. "Within the 2 weeks given, GTN had over 50+ technicians onboarded (passed background/drug screen)"
  7. "The work windows for the SDWAN upgrade were tight and technicians had to be on time to prevent further delays."
  8. "For the following 4+ months, GTN staffed 20-25 sites per week to work with the client engineer team to perform the upgrades."
  9. "challenging task scheduling resources for the number of sites in scope but you did an excellent job in managing them"
  10. "SDWAN cutover: 229 out of 241 – 95% Complete"

## Log

### Tue, Feb 2, 2027

- 9:12 AM Renata Okafor: Ironpath tells Renata it cannot price the site visits to her June 30 date. She forwards the chain to Pradeep with one line: can you own the field side. [S1:2]
- 9:48 AM Pradeep Tathineni: `GET /me`
- 9:55 AM Pradeep Tathineni: `POST /orgs` "Penwick Savings Bank"
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects` "SD-WAN field cutover, 27 offices"
- 11:21 AM Renata Okafor: `GET /me`
- 11:41 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items` "Cut 27 offices over to the new SD-WAN before the MPLS contract ends June 30" [S1:2]
- 11:58 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Cardinal ends the MPLS circuits June 30 and the renewal is eleven months at the old price. My steering group meets the 17th and wants one plan and one number..."
- 4:48 PM Pradeep Tathineni: `GET /me`

### Wed, Feb 3, 2027

- 8:52 AM Marcus Tellefsen: `GET /me`
- 9:11 AM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "27 offices, 29 devices, because bedford and pulaski each have a second circuit. the new edge routers sit at ironpath's depot in greensboro and ship about fou..."
- 10:04 AM Priya Raman: `GET /me`
- 10:09 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Lobbies close at 5 and drive-ups at 6, and on Thursdays and Fridays eight of the drive-up lanes stay open until 9 for payday. Eleven branches have a vault al..."
- 12:38 PM Gwen Halloran: `GET /me`
- 12:45 PM Gwen Halloran: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "A vendor alone in a branch with the network closet is physical access to customer data, so our vendor-risk policy applies. Anyone entering after hours needs ..." [S1:6]
- 1:12 PM Tom Beckwith: `GET /me`
- 1:20 PM Tom Beckwith: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Anything you bill needs a PO number printed on it or AP sends it back. Renata, tell me the ceiling once you have one and I'll open the PO for it. We pay on t..."
- 5:02 PM Pradeep Tathineni: `GET /me`
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The site list: all 27 offices with address, hours, device and circuit at each"

### Thu, Feb 4, 2027

- 8:41 AM Marcus Tellefsen: `GET /me`
- 9:02 AM Marcus Tellefsen: `POST /t/{org}/docs` "penwick-site-list-v3.xlsx"
- 9:03 AM Marcus Tellefsen: `POST /t/{org}/docs/{doc:sitelist}/done?p={project:main}`
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who can be in each office after closing, and who holds the vault alarm code?"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "29 edge devices at 27 offices, 2 offices with a second circuit"
- 5:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ironpath's staging: devices configured at their depot, shipped about four a week" [S1:3]
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Work windows are 6 to 11 pm on weekdays, and some branches cannot give even that" [S1:7]
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quarter-end change freeze: Monday March 29 through Friday April 2" [S1:7]
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every technician has a background check and drug screen on file with Gwen before the first night" [S1:6]
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A technician brings a laptop with a terminal program and video calls, and a console cable" [S1:1]
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each office closes with a before and after photo, a console log and a speed test"
- 6:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Devices arrive late or with the wrong image" [S1:3]
- 6:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cardinal's new circuits are not live at the rural offices on the cutover night" [S1:2]
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First call with Renata, a read of Ironpath's email chain, the site list read and Priya's and Gwen's constraints written down, windows and freeze mapped"

### Fri, Feb 5, 2027

- 10:40 AM Colby Strand: On a call with Renata and Pradeep, Colby Strand says their field contractor found no one and the quote is sixteen weeks at about forty percent over budget. [S1:2]

### Mon, Feb 8, 2027

- 8:20 AM Priya Raman: `GET /me`
- 8:33 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "I phoned all 27 managers. Nineteen will come out at night for a day's notice, six want the visit on a Saturday so they are not away from family on a school n..."

### Tue, Feb 9, 2027

- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: neon1 coordinates the field work with a vetted technician pool from a staffing firm" [S1:4]
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: neon1 builds the schedule and the evidence form, the bank's engineers do the visits"
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Ironpath's revised quote, with their own field contractor"

### Wed, Feb 10, 2027

- 10:19 AM Gwen Halloran: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Can I see the staffing firm's screening vendor and what it covers before we sign? I need seven years of address history and a five-panel screen, and the repo..."
- 11:44 AM Tom Beckwith: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "If the price is hours at a rate with a top, the PO is for the top. Lantern's invoices to us are a separate PO, so please don't fold their cost into yours."
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Renata, the top is 150 hours at $120, which is $18,000, and I can't bill past it without your written OK to a change. Gwen, I'll get the vendor, the panel an..." **(gap)** no email to renata, gwen, tom.

### Thu, Feb 11, 2027

- 4:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`
- 4:04 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 4:06 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optc}`

### Fri, Feb 12, 2027

- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Tue, Feb 16, 2027

- 2:02 PM Josie Rankin: Pradeep phones three staffing firms. Josie Rankin at Lantern says they can have vetted technicians within two weeks of a signed statement of work, and asks for the window calendar first. [S1:3]

### Wed, Feb 17, 2027

- 5:27 PM Tom Beckwith: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "PO 27-0418 is open against neon1 for $18,000. Put that number on every invoice, including the one for the deposit."

### Thu, Feb 18, 2027

- 9:02 AM Renata Okafor: `GET /me`
- 9:06 AM Renata Okafor: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:17 AM Renata Okafor: `POST /t/{org}/agreement/sign`
- 9:24 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 12:42 PM Pradeep Tathineni: `GET /me`
- 12:46 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Feb 19, 2027

- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Mon, Feb 22, 2027

- 9:38 AM Pradeep Tathineni: `GET /me`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lantern Field Staffing statement of work, approved by the bank before any technician is scheduled" [S1:5]
- 10:41 AM Josie Rankin: `GET /me`
- 10:52 AM Josie Rankin: `POST /t/{org}/docs` "lantern-sow-penwick-v1.pdf"
- 10:52 AM Josie Rankin: `POST /t/{org}/docs/{doc:sow1}/done?p={project:main}`
- 11:03 AM Josie Rankin: `POST /t/{org}/projects/{project:main}/items/{item:sow}/comments` "Version one is up. I priced it on five technicians a night but only for the nights Pradeep's calendar schedules, so we are not paying people to wait. Screeni..." [S1:4]

### Tue, Feb 23, 2027

- 10:36 AM Gwen Halloran: `POST /t/{org}/projects/{project:main}/items/{item:sow}/comments` "Clause 4 says Lantern screens 'to industry standard'. I need it to name the screening vendor, seven years of address history, a five-panel urine screen, and ..." [S1:6]

### Wed, Feb 24, 2027

- 8:44 AM Josie Rankin: `POST /t/{org}/docs` "lantern-sow-penwick-v2.pdf"
- 8:45 AM Josie Rankin: `POST /t/{org}/docs/{doc:sow2}/done?p={project:main}`
- 2:14 PM Gwen Halloran: `POST /t/{org}/projects/{project:main}/items/{item:sow}/comments` "Clause 4 now says what I asked. Legal looked at the indemnity paragraph and has no change. From compliance, this is fine to sign."
- 4:40 PM Renata Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:sow}` [S1:5]
- 4:44 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:sow}/comments` "Approved. Lantern has the green light from the bank; please start onboarding and send Gwen the first reports by next week."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Vetting tracker: every technician, the screening report number, and the date Gwen cleared them" [S1:6]

### Thu, Feb 25, 2027

- 9:26 AM Josie Rankin: `POST /t/{org}/docs` "lantern-vetting-tracker-0225.xlsx" [S1:6]
- 9:26 AM Josie Rankin: `POST /t/{org}/docs/{doc:vet1}/done?p={project:main}`
- 9:35 AM Josie Rankin: `POST /t/{org}/projects/{project:main}/items/{item:vet}/comments` "31 people have applied or been referred so far, all in Virginia and North Carolina. Twelve have started the screening and I've sent Gwen the first batch of r..." [S1:6]
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lantern statement of work read against Gwen's questions, vetting checklist drafted, tracker set up with Josie, screening report format agreed with Gwen"

### Fri, Feb 26, 2027

- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Mon, Mar 1, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Saturday window"
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Carrier pending"
- 9:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Drive-up lanes"
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 1: pilot" [S1:8]
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 2"
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 3"
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 4"
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 5"
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "All 27 offices cut over, each with its evidence packet"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Window calendar for 27 offices in five waves, drive-up and alarm constraints set against each" [S1:8]

### Tue, Mar 2, 2027

- 9:12 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`

### Wed, Mar 3, 2027

- 2:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:kits}` [S1:1]
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/docs` "monoprice-order-receipt-0303.pdf"
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:kitrec}/done?p={project:main}`

### Thu, Mar 4, 2027

- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Franklin Road branch cutover, Tuesday March 16" [S1:7]
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cave Spring branch, Wednesday March 17" [S1:7]
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Operations center in Salem, Thursday March 18: two devices and the wire room" [S1:7]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Main Street Roanoke, Monday March 22"
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Vinton, Tuesday March 23"
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Daleville, Wednesday March 24, first of two that night"
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Troutville office, Wednesday March 24 from 8:30, second technician"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Salem Main Street branch, Thursday March 25"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bedford, Friday March 26: main circuit and the 25 meg backup"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot and wave 2 tasks written, technician briefing and the site runbook drafted" [S1:4]

### Tue, Mar 9, 2027

- 4:08 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:labels}`

### Wed, Mar 10, 2027

- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Technician orientation on Zoom: the laptop check, the console cable, the evidence packet, who to call" [S1:1]

### Thu, Mar 11, 2027

- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keyholder calls, alarm call-in list, kit cables bench-tested, orientation run twice and three technicians sent back to retry the console step"

### Fri, Mar 12, 2027

- 4:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, March 12: pool of sixteen cleared, kits bought, pilot in four days" [S1:6]
- 4:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:orient}`

### Mon, Mar 15, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 10:58 AM Josie Rankin: `GET /me`
- 11:06 AM Josie Rankin: `POST /t/{org}/projects/{project:main}/items/{item:fr}/comments` "Andre Whitlock and Denise Brandt are on Franklin Road tomorrow. Andre has a kit from the pilot box and Denise has her own laptop, and both have run the pract..." [S1:4]
- 11:41 AM Marcus Tellefsen: `GET /me`
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot go or no-go list, bridge numbers sent to the four technicians and the three keyholders"

### Tue, Mar 16, 2027

- 5:52 PM Andre Whitlock: Andre Whitlock reaches Franklin Road at 5:50. The branch manager is held up on the alarm company's call-in until 6:35, so the technicians start at 6:50 with four hours ten minutes of window left. [S1:7]
- 10:33 PM Josie Rankin: `POST /t/{org}/docs` "franklin-road-cutover-evidence.pdf"
- 10:34 PM Josie Rankin: `POST /t/{org}/docs/{doc:fr}/done?p={project:main}`
- 10:35 PM Josie Rankin: Josie tries to hang Franklin Road's packet on the Franklin Road card. Files only attach to a file-needed item, so it goes in the project's files and she names the office in her comment. **(gap)** A document can't be attached to a task, so each office's evidence packet sits loose in the project files instead of on that office's card..
- 10:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fr}`

### Wed, Mar 17, 2027

- 9:50 AM Pradeep Tathineni: `GET /me`
- 10:10 PM Josie Rankin: `POST /t/{org}/docs` "cave-spring-cutover-evidence.pdf"
- 10:10 PM Josie Rankin: `POST /t/{org}/docs/{doc:cs}/done?p={project:main}`
- 10:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cs}`
- 10:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot nights one and two, Franklin Road and Cave Spring: bridge with Marcus and the evidence packets checked item by item"

### Thu, Mar 18, 2027

- 10:59 PM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items/{item:so}/comments` "so-1 was up by 10:10. so-2 booted on the wrong image and would not take its config, so i pushed the right one from the depot and that was 50 minutes. both do..."

### Fri, Mar 19, 2027

- 7:08 AM Marcus Tellefsen: `GET /me`
- 7:25 AM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items` "Operations center second device booted on the wrong image, 50 minutes lost on pilot night three"
- 10:17 AM Josie Rankin: `GET /me`
- 10:22 AM Josie Rankin: `POST /t/{org}/docs` "salem-operations-center-evidence.pdf"
- 10:23 AM Josie Rankin: `POST /t/{org}/docs/{doc:so}/done?p={project:main}`
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:so}`
- 11:47 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rqproof}` "Photo of the closet before anyone touches it and again when done, a photo of the label on each cable end, the console log showing the new firmware and its ha..."
- 12:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:riskdev}`
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add three Saturday afternoon windows for the eight offices that cannot be done on a weeknight" [S1:8]
- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Renata, this should have been in the first estimate. Priya told me about the Saturday offices in February and I priced weeknights only. The pilot showed what..."
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot night three at Salem on the bridge until the second device came up, the wrong-image fix with Marcus, three packets reviewed, risk updated"

### Mon, Mar 22, 2027

- 9:20 AM Renata Okafor: `GET /me`
- 9:40 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`
- 5:35 PM Andre Whitlock: Carla Whitt keeps the Main Street lobby lights on and waits with a thermos at the teller line. The technicians are in the closet by 6:20.
- 9:24 PM Josie Rankin: `POST /t/{org}/docs` "main-street-roanoke-evidence.pdf"
- 9:25 PM Josie Rankin: `POST /t/{org}/docs/{doc:ms}/done?p={project:main}`
- 9:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms}`

### Tue, Mar 23, 2027

- 9:18 PM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items/{item:vi}/comments` "vinton is on the new link. janice only had one of the two vault corridor keys so we waited 40 minutes for her husband to bring the other. started at 6:45, do..."
- 9:35 PM Josie Rankin: `POST /t/{org}/docs` "vinton-cutover-evidence.pdf"
- 9:35 PM Josie Rankin: `POST /t/{org}/docs/{doc:vi}/done?p={project:main}`
- 9:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vi}`
- 9:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2 nights one and two, Main Street and Vinton: bridge, packet checks, three unlabeled drops traced with Carla, 40 minutes lost to the second vault key"

### Wed, Mar 24, 2027

- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vi}`
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vi}/comments` "Josie, I marked Vinton done too soon last night. The packet has no console log; the page for the new firmware hash is missing. Can Andre send it from his lap..."
- 10:52 AM Josie Rankin: `POST /t/{org}/projects/{project:main}/items/{item:vi}/comments` "Andre still has the session saved on his laptop and is sending the log now. He says he forgot because the 40-minute wait threw the order off. I'll add the lo..."
- 11:10 AM Josie Rankin: `POST /t/{org}/docs` "vinton-console-log.txt"
- 11:10 AM Josie Rankin: `POST /t/{org}/docs/{doc:vilog}/done?p={project:main}`
- 11:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vi}`
- 6:40 PM Andre Whitlock: Daleville goes smoothly. At 8:30 the second team opens Troutville's box and finds no device, only the power brick and a packing slip for five units. [S1:7]
- 9:08 PM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items/{item:tr}/comments` "no device for troutville. the box has the power brick and a packing slip for five units, and ironpath says the sixth is still in greensboro. kaylee is on sit..."
- 9:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tr}/comments` "That one is mine. Marcus told me on March 11 that wave 2 got five of six and I read it as six by the 19th, so I put Troutville on the calendar without checki..."
- 10:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:da}`
- 10:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2 night three: Daleville packet checked, Troutville's missing device chased with Ironpath and the technician released"

### Thu, Mar 25, 2027

- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr}`
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr}`
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pradeep's laptop is the only copy of the calendar and the bridge numbers"

### Fri, Mar 26, 2027

- 9:58 AM Pradeep Tathineni: `GET /me`
- 10:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sm}`
- 9:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:be}`
- 9:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2 nights four and five: Salem Main Street from a borrowed laptop after mine would not start, then Bedford and the by-hand failover test"

### Mon, Mar 29, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Christiansburg branch, Monday April 5" [S1:7]
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Blacksburg, Tuesday April 6, a college-town branch with a student crowd until 6" [S1:7]
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Radford office, Wednesday April 7, first of two that night"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pulaski, Wednesday April 7, with a second carrier circuit Cardinal says goes live at 4 pm"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wytheville, Thursday April 8"
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rocky Mount, Saturday April 10, 1 to 6 pm"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Martinsville, Monday April 12"
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Danville, Tuesday April 13: the branch that sends wires to the operations center all afternoon" [S1:7]
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lynchburg loan office, Wednesday April 14"
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lynchburg Wards Road, Saturday April 17"
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lynchburg Boonsboro, Saturday April 17"
- 11:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Forest, Saturday April 17"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lexington, Monday April 19" [S1:7]
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Buena Vista, Tuesday April 20"
- 11:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Waynesboro, Saturday April 24" [S1:7]
- 12:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staunton, Saturday April 24"
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Covington, Saturday April 24, rural circuit from Cardinal"
- 12:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Clifton Forge, Saturday April 24, the other rural one"

### Tue, Mar 30, 2027

- 10:12 AM Josie Rankin: `GET /me`
- 10:20 AM Josie Rankin: `POST /t/{org}/projects/{project:main}/items/{item:vet}/comments` "Sixteen are still cleared, but two have taken full-time jobs starting in April, so for wave 3 I have fourteen. That is still two to a night for the five busi..." [S1:6]

### Wed, Mar 31, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, March 31: eight of 27 cut over, a quiet week for the field and a busy one for the calendar" [S1:8]
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Waves three to five written as 18 office tasks, weekly report to Renata, invoice backup, Friday shipping list checked against the next three weeks of windows" [S1:8]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`

### Thu, Apr 1, 2027

- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Mon, Apr 5, 2027

- 9:22 AM Pradeep Tathineni: `GET /me`
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 9:48 AM Tom Beckwith: `GET /me`
- 9:55 AM Tom Beckwith: `POST /t/{org}/projects/{project:main}/items/{invoice:p1}/comments` "AP returned this one on Friday. There's no PO number on it anywhere, and the deposit invoice had it in the note. I can't pay it until the number is on the in..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/void`
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1b}/issue`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:p1b}/comments` "Tom, sorry: the deposit invoice had the PO in its note because I added it by hand, and I did not do it for this one. The PO is now in the note on the new inv..."
- 5:48 PM Andre Whitlock: At Christiansburg the technicians find a space heater running in the old drive-up booth that holds the closet. The closet is 91 degrees when they unplug it.
- 10:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ch}`

### Tue, Apr 6, 2027

- 9:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:bb}`
- 10:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 3 nights one and two, Christiansburg and Blacksburg: bridge, heater found, packet checks, the invoice with no PO voided and reissued"

### Wed, Apr 7, 2027

- 5:20 PM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items/{item:pu}/comments` "no test tone at pulaski at 5:20. cardinal's dispatcher says the technician is on the way and cant give a time. i'm holding the second team at radford so they..."
- 9:08 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pu}`
- 9:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ra}`
- 9:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Pulaski did not happen tonight: Cardinal never sent a technician and the circuit is dark. It moves to a May window, Marcus keeps asking for a test tone, and ..."

### Thu, Apr 8, 2027

- 10:06 AM Renata Okafor: `GET /me`
- 10:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:wy}`
- 10:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr}`
- 10:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 3 nights three and four: Radford checked, Pulaski waited out with Marcus and Cardinal's dispatcher, then Wytheville and Troutville bridged back to back"

### Sat, Apr 10, 2027

- 12:58 PM Andre Whitlock: Saturday, Rocky Mount. Dwight Ballard opens the back door at 12:45 and the technicians are patched in by 3:20, well inside a window that on weeknights would be gone. [S1:7]
- 4:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rm}`
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First Saturday window, Rocky Mount: bridge from 12:30 to 3:30, packet checked"

### Mon, Apr 12, 2027

- 9:25 AM Pradeep Tathineni: `GET /me`
- 9:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ma}`

### Tue, Apr 13, 2027

- 6:15 PM Andre Whitlock: Danville, 6:15 pm. The branch ran wires until 5:30 and the technicians wait for the lobby to clear. They start at 6:20 with Marcus on the line to the wire room. [S1:7]
- 8:48 PM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items/{item:dv}/comments` "danville is on the new link and the speed test is fine, but the wire room just called: danville's wire terminal cant reach them. ironpath's template left the..."
- 9:44 PM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items` "Danville wire terminal could not reach the wire room for 40 minutes after cutover"
- 9:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Gwen, this is the written report inside the 24 hours your vendor policy asks for: what failed, for how long, who fixed it. I'm asking Ironpath for the correc..."
- 10:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 4 nights one and two, Martinsville and Danville: bridge, Josie's evidence pack agreed, the wire VLAN found with Ironpath, incident written up"

### Wed, Apr 14, 2027

- 9:35 AM Gwen Halloran: `GET /me`
- 9:41 AM Gwen Halloran: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Received. I need to know whether any customer transaction was touched, and I want a wire terminal test added to the packet for every office that has one befo..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every office with a wire terminal tests it against the wire room before the technicians leave" [S1:7]
- 10:50 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I checked with the wire room: nothing was queued from Danville after the 5:30 cutoff, and the 8:50 ACH file went through on its retry. No customer was affect..."
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}` "The new device went live at 8:05 pm with Ironpath's standard template, which has the wire VLAN off. The terminal lost the wire room from 8:48 to 9:28. No cus..."

### Thu, Apr 15, 2027

- 10:50 AM Josie Rankin: `POST /t/{org}/docs` "wave4-weekday-evidence-pack.pdf"
- 10:51 AM Josie Rankin: `POST /t/{org}/docs/{doc:wave4a}/done?p={project:main}`
- 11:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dv}`
- 11:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ll}`

### Fri, Apr 16, 2027

- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lynchburg loan office on the bridge with the first wire terminal test, incident review with Marcus, Saturday pack list, Friday shipping list checked"

### Sat, Apr 17, 2027

- 1:40 PM Andre Whitlock: At Forest the branch manager's wallet, with the alarm code card in it, is on her kitchen table. She drives home and back, and the Saturday team starts thirty-five minutes late.
- 6:40 PM Josie Rankin: `POST /t/{org}/docs` "wave4-saturday-evidence-pack.pdf"
- 6:41 PM Josie Rankin: `POST /t/{org}/docs/{doc:wave4b}/done?p={project:main}`
- 7:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lw}`
- 7:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lb}`
- 7:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fo}`
- 7:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second Saturday: three offices on one bridge, Forest's late start, the Saturday pack read page by page"

### Mon, Apr 19, 2027

- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 17: 20 of 27 cut over, 74 percent" [S1:10]
- 9:20 AM Pradeep Tathineni: `GET /me`

### Tue, Apr 20, 2027

- 10:12 PM Josie Rankin: `POST /t/{org}/projects/{project:main}/items/{item:bv}/comments` "Denise had a fever, so Ravi Natarajan went with Andre tonight. His screen showed clear on the vendor's portal at 4 pm and the report to Gwen is still on its ..."
- 10:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 5 nights one and two, Lexington and Buena Vista: bridge, wire terminal test, and a note from Josie about who went that I read too late"

### Wed, Apr 21, 2027

- 9:30 AM Gwen Halloran: `GET /me`
- 9:34 AM Gwen Halloran: `POST /t/{org}/projects/{project:main}/items/{item:bv}/comments` "I clear by the report in my file, not a portal screen. Ravi was inside a branch last night without my clearance, which is a breach of clause 4. I'm logging i..." [S1:6]
- 9:41 AM Gwen Halloran: `POST /t/{org}/projects/{project:main}/items` "Buena Vista was cut over by a technician Gwen had not cleared"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 6: the late circuits"
- 11:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:co}`
- 11:28 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cf}`
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pu}`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cardinal test tones chased for three offices, Saturday group trimmed to two, the incident written up with Gwen"

### Thu, Apr 22, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A sixth window in May for the three offices Cardinal could not turn up" [S1:8]
- 10:15 AM Josie Rankin: `POST /t/{org}/docs` "wave5-weekday-evidence-pack.pdf"
- 10:16 AM Josie Rankin: `POST /t/{org}/docs/{doc:wave5a}/done?p={project:main}`
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:le}`
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:bv}`

### Fri, Apr 23, 2027

- 9:12 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Sat, Apr 24, 2027

- 1:08 PM Andre Whitlock: Saturday, last wave. Waynesboro's assistant manager is waiting at 12:50 and Ben Tolliver is already in Staunton. Both teams are cleared by name and work in parallel. [S1:8]
- 4:45 PM Josie Rankin: `POST /t/{org}/docs` "wave5-saturday-evidence-pack.pdf"
- 4:45 PM Josie Rankin: `POST /t/{org}/docs/{doc:wave5b}/done?p={project:main}`
- 4:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:wa}`
- 4:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:st}`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Saturday prep, roster checked against Gwen's list, two teams briefed, then the last Saturday: Waynesboro and Staunton on one bridge, both packets checked"

### Mon, Apr 26, 2027

- 9:50 AM Gwen Halloran: `POST /t/{org}/projects/{project:main}/items/{item:st3}/comments` "I read nine of the 24 packets against Lantern's roster and the nights worked. Every name matches a clearance except Buena Vista. Franklin Road's packet has n..."

### Tue, Apr 27, 2027

- 10:05 AM Josie Rankin: `POST /t/{org}/docs` "franklin-road-label-photos.jpg"
- 10:05 AM Josie Rankin: `POST /t/{org}/docs/{doc:frlab}/done?p={project:main}`

### Wed, Apr 28, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "All 24 packets read against the five-item form, Gwen's sample matched, retake list written, wave 6 plan and Cardinal's written commitment filed"

### Thu, Apr 29, 2027

- 10:00 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re}/issue`
- 11:02 AM Tom Beckwith: `GET /me`
- 11:10 AM Tom Beckwith: `POST /t/{org}/projects/{project:main}/items/{invoice:re}/comments` "I see the Monoprice receipt but not the Uline one. AP won't pay a reimbursement without every receipt behind it."
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/docs` "uline-order-receipt-0309.pdf"
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:linerec}/done?p={project:main}`

### Fri, Apr 30, 2027

- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 30: 24 of 27 cut over, 89 percent, with the last three booked for May 12 and 15" [S1:10]

### Mon, May 3, 2027

- 9:18 AM Priya Raman: `GET /me`

### Thu, May 6, 2027

- 9:03 AM 1NEON: `JOB overdue`
- 9:12 AM Tom Beckwith: `POST /t/{org}/projects/{project:main}/items/{invoice:p1b}/comments` "The reminder is just the system counting from April 5. It's in AP's queue and the next run is the 14th, so you will have it before the 15th."

### Mon, May 10, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`

### Wed, May 12, 2027

- 10:05 PM Josie Rankin: `POST /t/{org}/docs` "pulaski-cutover-evidence.pdf"
- 10:05 PM Josie Rankin: `POST /t/{org}/docs/{doc:pu}/done?p={project:main}`
- 10:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pu}`

### Fri, May 14, 2027

- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1b}/payments`

### Sat, May 15, 2027

- 3:12 PM Andre Whitlock: Saturday, the last offices. Dewayne from the bank's network team runs the bridge for Clifton Forge while Pradeep listens, the first one run without a neon1 voice on the line.
- 4:05 PM Josie Rankin: `POST /t/{org}/docs` "wave6-saturday-evidence-pack.pdf"
- 4:05 PM Josie Rankin: `POST /t/{org}/docs/{doc:wave6}/done?p={project:main}`
- 4:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:co}`
- 4:16 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cf}`
- 4:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg2}`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Revisits one and two: Pulaski tone checks and the failover test, then the last Saturday, Covington and Clifton Forge on parallel bridges"

### Mon, May 17, 2027

- 8:40 AM Renata Okafor: `GET /me`
- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, May 17: 27 of 27 offices cut over, 100 percent" [S1:10]
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Give Cardinal notice to release the 27 MPLS circuits, effective June 30"

### Wed, May 19, 2027

- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover night, from the 5:30 bridge to the packet check, for an office we haven't done yet"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/docs` "penwick-sdwan-as-built-binder.pdf"
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:binder}/done?p={project:main}`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Old routers counted against Cardinal's return list, decommission checklist drafted, as-built binder assembled, archive indexed, runbook written"

### Thu, May 20, 2027

- 9:18 AM Renata Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:release}`

### Fri, May 21, 2027

- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:runbook}` "1. Roster to the compliance officer by 3 pm; every name matched to a clearance. 2. Tone check on every circuit two days ahead, and again that afternoon. 3. I..."
- 10:20 AM Gwen Halloran: `GET /me`
- 10:26 AM Gwen Halloran: `GET /t/{org}/docs/{doc:wave6}/download?p={project:main}`
- 10:41 AM Gwen Halloran: `GET /t/{org}/docs/{doc:wave4a}/download?p={project:main}`

### Mon, May 24, 2027

- 9:45 AM Pradeep Tathineni: `GET /me`
- 9:46 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:46 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:47 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:47 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:48 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:49 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 9:51 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 9:53 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 9:54 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover note and acceptance walk-through prepared, the three open items closed"

### Wed, May 26, 2027

- 9:02 AM Renata Okafor: `GET /me`
- 9:08 AM Renata Okafor: `GET /t/{org}/projects/{project:main}`
- 9:21 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:9]
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, May 27, 2027

- 10:36 AM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items/{item:be}/comments` "found something testing the runbook on real gear: bedford's backup circuit takes about 90 seconds to take over, not the 11 i saw in march. i think the change..."

### Fri, May 28, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:36 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:final}` **(gap)** not recorded: invoice.updated.
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re}/payments`
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bedford failover timer found on the old value and reset with Ironpath, tested three times by hand"

### Fri, Jun 4, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two hours a month for the first quarter after cutover: firmware drift, new offices, packet questions"

### Wed, Jun 9, 2027

- 9:45 AM Gwen Halloran: `GET /me`
- 9:52 AM Gwen Halloran: `POST /t/{org}/projects/{project:main}/items/{item:co}/comments` "Page 3 of Covington's packet shows the console log from before the upgrade, with the old firmware hash. I think the wrong screenshot got filed on the Saturda..."
- 12:12 PM Josie Rankin: `POST /t/{org}/docs` "covington-console-log-after-upgrade.txt"
- 12:12 PM Josie Rankin: `POST /t/{org}/docs/{doc:colog}/done?p={project:main}`
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Covington packet corrected: after-upgrade log filed, hash checked against the device, archive index updated"

### Tue, Jun 15, 2027

- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`

### Tue, Jun 22, 2027

- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What we would do again, and what we would change, after 27 offices in nine weeks" [S1:8]
- 10:20 AM Marcus Tellefsen: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "i'd add: let the bank's engineer sit on the bridge from the first night, not the last. dewayne ran clifton forge fine and i wish he had done three more."
- 11:02 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "From the branch side: the call-in at 5:45 from the parking lot saved more time than anything else. I've put it in the keyholder sheet as the standing rule fo..."

### Fri, Jun 25, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:40 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/stream` "Cardinal confirmed the 27 circuits release on June 30 and the first firmware report from the care hours is due in July. Thank you, Pradeep, and please thank ..."
