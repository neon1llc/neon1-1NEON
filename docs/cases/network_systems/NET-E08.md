# NET-E08: Nine leased server rooms collapse into three sites, with a lab-proven fabric and a training program for forty-odd people

Prairie Crown Brands (11 brands, 1,900 staff, nine leased server rooms in KS, MO, NE, IA and OK), network systems, very involved, full workflow, 2027-01-25 to 2028-03-10.

A Kansas holding company of eleven brands runs nine server rooms, three on leases that end this year. Its architect had started Cisco ACI but could not say that Multi-Pod in Kansas City and Multi-Site to Omaha would work together. Pradeep designs it, proves it in a reseller's lab, supervises the build and four migration waves, writes the runbooks and trains the staff. A carrier MTU limit, a tenth room, a freight peak and a typo'd PO bend the plan.

Replay: 643 events, 621 calls. 609 native, 7 workaround, 5 gap, 22 outside 1NEON. 0 access events missing.

Access records: 13. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Engineer | super | lead_engineer | Works Prairie Crown mornings and early evenings around other clients, from a laptop. Takes the night windows from his desk with Sven and Dale on the phone and writes them up the next morning. |
| Ruth Kessler, Chief Information Officer | admin | sponsor, decision_maker, signer | Central, 7:30 to 5:30. Reads 1NEON on her phone between board and brand meetings and answers in two or three lines. Out Aug 16 to 20 and Dec 27 to Jan 4. |
| Dale Weidner, Director of Infrastructure | admin | tech_contact, stakeholder | Central, 7 to 5, on call nights. Owns the rooms, the lease calendar and the change board. Blunt, gives counts and dates, hates surprises. Out Jun 21 to 25. |
| Priya Ramanathan, Senior Network Architect | editor | tech_contact, stakeholder | Central, 8 to 5. Started the ACI rollout two years ago and is proud of it, careful and exact, writes long comments with port numbers. Out Sep 27 to Oct 1. |
| Beth Aguilar, Information Security Manager | editor | stakeholder | Central, 8 to 4:30. Chairs the change board and holds the payment-card scope. Asks for evidence, never opinions. |
| Tomas Reyes, Corporate Real Estate Manager | editor | stakeholder | Central, 8 to 5, on the road to the leased buildings two days a week. Answers from his phone and keeps every lease date in his head and on a spreadsheet. |
| Marcus Tillery, Corporate Controller | viewer | billing_contact | Central, 8 to 4:30. Pays on the 5th and 20th and nothing is released without a PO number on the invoice. Closes the quarter on the 8th business day. |
| Ivy Brandvold, Procurement Manager | editor | stakeholder | Central, 8 to 5. Cuts every PO, chases every backorder with the reseller, and reads comments in the morning only. |
| Noreen Castellano, VP Operations, Prairie Packaging | editor | stakeholder | Central, 6 to 3, on the Topeka plant floor. Protects her label-printing lines above everything and says so. Reads comments at shift change. |
| Gus Haldane, IT Manager, Plains Freight Lines | editor | stakeholder | Central, 5 to 3 in Omaha, with a phone on at night for dispatch. Dispatch runs 24 hours and its busy season is Nov 15 to Jan 5. Short sentences, skeptical of anything that touches dispatch. |
| Olu Adeyemi, IT Lead, Wichita Print Works | editor | stakeholder | Central, 7 to 4 in Wichita, runs a two-person team and the plant's press network. Friendly, thorough, a little anxious about the cutover nights. |
| Dena Pruitt, Service Desk Manager | editor | stakeholder | Central, 7:30 to 4:30. Her team takes every call from the eleven brands the morning after a window and will own the runbooks day to day. |
| Sven Lindahl, Field Engineer, Lakeshore Integrators | outside 1NEON | vendor | Lakeshore's lab engineer. Runs the lab, racks and cables, and stands in the room for night windows. Works for the reseller, never signs in to 1NEON. |
| Carla Whitfield, Site Manager, Meridian Kansas City North | outside 1NEON | vendor | Colo site manager. Books escorts and cage access by email, answers within a day, closed on weekends except for scheduled windows. |
| Wes Parrish, Account Manager, Lakeshore Integrators | outside 1NEON | vendor | The reseller's rep. Quotes hardware, relays Cisco lead times, and apologizes by email. |
| Hal Brubaker, Property Manager, Topeka and Tulsa buildings | outside 1NEON | landlord | Landlord's agent for two of the leased buildings. Slow to answer, quick to quote a holdover rate. |

## Sources

- **S1** [WWT, vendor case study](https://wwt.com/case-study/wwt-delivers-first-of-its-kind-aci-multi-site-multi-pod-integration-during-data-center-migration) (large)
  1. "consolidate more than 50 data center facilities into three"
  2. "two separate technologies with differing use cases"
  3. "The customer needed them to work together but was not confident it could be done."
  4. "The company's business stakeholders deemed the project too risky to keep in-house"
  5. "any network downtime leading up to, during or after migration would cost the organization millions of dollars each minute"
  6. "Such application and workload sprawl created little standardization across facilities"
  7. "Because we had proven the solution in the ATC, we were able to confidently hit the ground running"
  8. "WWT provided an on-site training workshop for more than 40 of the customer's engineers"
  9. "The engineer's familiarity with both the solution and the customer's people and processes proved valuable"
  10. "By reducing their data center footprint, the customer was able to realize substantial cost savings."

## Log

### Mon, Jan 25, 2027

- 9:12 AM Ruth Kessler: After the board approves consolidation, Ruth emails Pradeep: nine leased server rooms have to become three, three leases end this year, and nobody in-house will own the whole move. [S1:1]
- 4:41 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `POST /orgs` "Prairie Crown Brands"
- 5:07 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects` "Nine server rooms to three sites on one ACI design"

### Tue, Jan 26, 2027

- 8:02 AM Ruth Kessler: `GET /me`
- 8:05 AM Ruth Kessler: `GET /t/{org}/projects/{project:main}`
- 8:31 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items` "Nine leased server rooms have to become three before the leases end" [S1:1]
- 8:44 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The board's question was whether we do this with our own people. Dale says we cannot take nine rooms and keep dispatch and the print lines running, so the an..." [S1:4]
- 9:20 AM Dale Weidner: `GET /me`
- 9:33 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Topeka ends September 30, Tulsa and the old Kansas City basement end December 31. Hal quoted me a holdover of 150 percent of rent if we are still in a room o..."
- 5:12 PM Pradeep Tathineni: `GET /me`
- 5:15 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 6:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Ruth, Dale: Pradeep here. Can we have an hour with Priya on Thursday? Bring the ACI design as it stands today, any lease letters, and the list of rooms as Da..."

### Thu, Jan 28, 2027

- 11:05 AM Pradeep Tathineni: An hour on video with Ruth, Dale and Priya. Priya shows the HQ fabric; Ruth asks if it can stretch to a Kansas City colo and Omaha. Priya has never seen the two ACI options run together. [S1:2]
- 4:09 PM Ruth Kessler: `GET /me`
- 4:18 PM Ruth Kessler: `POST /t/{org}/members/invite`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Intake: the first call, reading the board packet Ruth sent and setting up the page"

### Fri, Jan 29, 2027

- 8:10 AM Priya Ramanathan: `GET /me`
- 8:14 AM Priya Ramanathan: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 8:39 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "To be exact: the HQ fabric is eight leaves and four spines and carries three brands in production. I have not been able to show that a second pod in colo and..." [S1:3]
- 9:22 AM Beth Aguilar: `GET /me`
- 9:35 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Two things from my side. The Wichita web store takes card payments through the print plant's network, so that segment stays in PCI scope wherever it lands. A..."
- 10:50 AM Tomas Reyes: `GET /me`
- 11:04 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Dale gave you the three that end this year. The others: Wichita and Omaha are ours or month to month, Lenexa and Olathe are closets inside brand offices, Des..."
- 11:22 AM Tomas Reyes: `POST /t/{org}/docs` "lease-summary-nine-rooms-jan-2027.pdf"
- 11:22 AM Tomas Reyes: `POST /t/{org}/docs/{doc:leases}/done?p={project:main}`
- 12:40 PM Ivy Brandvold: `GET /me`
- 12:52 PM Ivy Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The ACI switches in the HQ hall came through Lakeshore on PO PC-25-0771 in 2025, and there is $212,000 of the Cisco quote left unspent on that PO that I woul..."
- 1:15 PM Marcus Tillery: `GET /me`

### Mon, Feb 1, 2027

- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What does each brand run in its room, and what happens to it if the room goes dark?" [S1:6]
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The room list, the last ACI configuration export and every circuit bill from the carrier"

### Tue, Feb 2, 2027

- 8:14 AM Dale Weidner: `GET /me`
- 8:25 AM Dale Weidner: `POST /t/{org}/members/invite`
- 9:02 AM Dale Weidner: `POST /t/{org}/docs` "server-rooms-dale-list-feb-2027.xlsx"
- 9:02 AM Dale Weidner: `POST /t/{org}/docs/{doc:rooms}/done?p={project:main}`
- 9:14 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:freq1}/comments` "That is my list as of last week. Column F is racks, column H is who we believe pays the power. I am not certain about Des Moines or the second floor at Wichi..."

### Wed, Feb 3, 2027

- 8:06 AM Noreen Castellano: `GET /me`
- 8:18 AM Noreen Castellano: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Packaging prints labels for grocery customers off the Topeka room. If the label server is down for an hour the line stops and the trucks leave empty. Please ..." [S1:5]
- 10:30 AM Gus Haldane: `GET /me`
- 10:44 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Plains dispatches 400 trucks a day from the Omaha room and nothing in it has a second copy. An hour down is trucks sitting at docks with drivers on the clock..." [S1:5]

### Thu, Feb 4, 2027

- 7:48 AM Olu Adeyemi: `GET /me`
- 8:02 AM Olu Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Wichita has two rooms: the ground floor one next to the presses and an old one on the mezzanine that holds the web store and the card terminals. I run both w..."
- 9:20 AM Dena Pruitt: `GET /me`
- 9:33 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "My desk takes the calls when anything is down for any brand, and nobody has ever told me a room was being moved in advance. I would like the list of which br..."

### Fri, Feb 5, 2027

- 10:10 AM Priya Ramanathan: `GET /me`
- 10:33 AM Priya Ramanathan: `POST /t/{org}/docs` "apic-export-hq-sanitized-feb-2027.json"
- 10:33 AM Priya Ramanathan: `POST /t/{org}/docs/{doc:apic}/done?p={project:main}`
- 10:41 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:freq1}/comments` "The export is the HQ fabric only, tenants, bridge domains, contracts and the two APIC controllers' settings. I took out the SNMP strings and the LDAP bind pa..."
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Room list and lease summary read against Dale's spreadsheet, questions for each brand"

### Mon, Feb 8, 2027

- 7:40 AM Ivy Brandvold: `GET /me`
- 7:58 AM Ivy Brandvold: `POST /t/{org}/docs` "carrier-invoices-nov-dec-jan.pdf"
- 7:58 AM Ivy Brandvold: `POST /t/{org}/docs/{doc:circuits}/done?p={project:main}`
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "HQ hall, Overland Park: eight ACI leaves and four spines, the room that stays" [S1:6]
- 6:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Topeka plant room: label servers and the file store, lease ends September 30" [S1:6]
- 6:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wichita ground floor: the press network and two file servers"
- 7:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wichita mezzanine: web store and card terminals over the break area"
- 7:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Omaha dispatch room: Plains Freight's trucking systems, no second copy" [S1:6]
- 7:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Old Kansas City basement: the legacy finance servers, lease ends December 31" [S1:6]
- 7:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tulsa: call center servers plus regional warehouse scanners, lease ends December 31"
- 7:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lenexa and Olathe: two closets, one rack each, inside brand offices"
- 8:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Des Moines: a four-person brand's servers in a rented back office"
- 8:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read the APIC export, built the room-by-room table, wrote nine asset pages"

### Wed, Feb 10, 2027

- 8:03 AM Olu Adeyemi: `GET /me`
- 8:07 AM Olu Adeyemi: `GET /t/{org}/projects/{project:main}/items/{item:aw2}/comments`
- 8:15 AM Olu Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:aw2}/comments` "The card terminals reach the processor through a firewall pair that Beth's auditor looks at every year. If that firewall moves, the auditor wants the new rul..."
- 8:51 AM Beth Aguilar: `GET /me`
- 9:02 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:aw2}/comments` "Correct. I need the segmentation shown on paper, one diagram of what touches card data, and a test from outside the segment, before the web store moves. That..."
- 4:31 PM Pradeep Tathineni: `GET /me`
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aw2}/comments` "Understood. I'll build the segmentation diagram with Olu and Beth before the Wichita wave is scheduled, and the web store goes in the wave with the most slac..."

### Thu, Feb 11, 2027

- 8:41 AM Tomas Reyes: `GET /me`
- 8:50 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atul}/comments` "Hal told me Tulsa will quote a month-to-month holdover only after the lease ends, not before. So we cannot lock a fallback in advance. If you want one, we ha..."
- 11:35 AM Hal Brubaker: Hal emails Tomas a one-line note: Tulsa and Topeka will not discuss extensions until 60 days before each lease ends, and holdover is 150 percent of rent per month.

### Fri, Feb 12, 2027

- 8:22 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:atop}/comments` "The Topeka core is two Catalyst 4500s from 2013 and I do not want to be the person who powers one off, because one of them has been up 1,900 days. We should ..."

### Tue, Feb 16, 2027

- 9:52 AM Priya Ramanathan: `GET /me`
- 10:05 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:ahq}/comments` "The HQ fabric runs on release 5.2(7) with two controllers. Every guide I can find for stretching a fabric assumes you start from three, so I think we are one..."
- 4:55 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fourteen circuits on the carrier's invoices and thirteen rooms and sites that use them" [S1:6]

### Wed, Feb 17, 2027

- 8:12 AM Ivy Brandvold: `GET /me`
- 8:20 AM Ivy Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "That circuit is billed to a building in Emporia, Kansas. I will ask accounts payable which cost center it was coded to, but I cannot promise anyone remembers."
- 9:11 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Emporia is where Prairie Packaging had a small warehouse before 2018. I thought we closed it. If there is a switch there I want to know before somebody at th..."
- 4:48 PM Pradeep Tathineni: `GET /me`
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A tenth room we have not found yet"

### Thu, Feb 18, 2027

- 9:29 AM Noreen Castellano: `GET /me`
- 9:40 AM Noreen Castellano: `POST /t/{org}/projects/{project:main}/items/{item:risk1}/comments` "I asked our old warehouse lead. He says the Emporia building was sold in 2019 but the new owner let us leave a rack in the back office for a year, and he can..."

### Fri, Feb 19, 2027

- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Matched carrier circuits to rooms, call with Priya on the APIC export, notes to Dale"

### Mon, Feb 22, 2027

- 9:05 AM Gus Haldane: `GET /me`
- 9:16 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:aom}/comments` "Omaha has a 100 meg circuit and a backup on a cable modem. If you move us to a colo you have to tell me where the second path comes from, because the cable m..."

### Wed, Feb 24, 2027

- 3:22 PM Noreen Castellano: `GET /me`
- 3:30 PM Noreen Castellano: `POST /t/{org}/projects/{project:main}/items/{item:risk1}/comments` "Our former warehouse lead went to Emporia. There is a rack in a back office with one switch and a firewall, both blinking, and the new owner's receptionist d..."
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Emporia: carrier call, Noreen's lead and a list of what could be in the closet"

### Thu, Feb 25, 2027

- 8:07 AM Dale Weidner: `GET /me`
- 8:10 AM Dale Weidner: `GET /t/{org}/projects/{project:main}/items/{item:risk1}/comments`
- 8:18 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items` "Emporia back office: one firewall and one switch behind a receptionist's desk"
- 8:40 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:aemp}/comments` "Pradeep, I know I said nine. Ten. I should have told you before you read it in a thread."
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aemp}/comments` "It is better to find it now than in December, Dale. I will plan on ten rooms, but I am not going to price Emporia until someone has seen what is plugged into..."

### Mon, Mar 1, 2027

- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What can the HQ fabric do today, and what would it need to be one design with a colo and Omaha?"

### Tue, Mar 2, 2027

- 9:04 AM Priya Ramanathan: `GET /me`
- 9:12 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "That matches what I read. My worry is the part between the pods: a Multi-Pod design wants a routed network between them with multicast and a large MTU, and a..." [S1:2]
- 4:24 PM Pradeep Tathineni: `GET /me`
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "Yes, and that is the first thing the lab has to show. I will ask the carrier for the MTU it can promise end to end, in writing, before we spend anything on h..."

### Wed, Mar 3, 2027

- 10:15 AM Tomas Reyes: `GET /me`
- 10:25 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atop}/comments` "Hal's firm has confirmed in writing that nothing in the Topeka building may be left after September 30, including cabling. Take that to mean racks, patch pan..."

### Thu, Mar 4, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Discovery notes for all ten rooms, controller count and inter-pod questions"

### Mon, Mar 8, 2027

- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The HQ hall and the colo in Kansas City run as one fabric, with one policy and one set of controllers" [S1:2]
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Omaha is its own fabric, joined to Kansas City by an orchestrator, and survives a Kansas City failure" [S1:2]
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The network between the pods carries 9,150-byte frames and multicast, confirmed by the carrier in writing"
- 6:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The card-data segment stays segmented and Beth's auditor sees the new rule set before it carries a payment"
- 6:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every window has a written rollback and a change record signed by Beth before it starts"
- 6:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Plains Freight takes no change from November 15 to January 5" [S1:5]
- 6:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Topeka is empty by September 30, Tulsa and the old Kansas City basement by December 31"
- 7:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Packaging's label line moves only Tuesday to Thursday between 10 pm and 4 am, with 14 days of notice"
- 7:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A visit to the colo cage needs an escort booked three working days ahead through Carla"
- 7:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pods and sites have never been shown working together on this equipment" [S1:3]
- 7:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The carrier cannot give us a 9,150-byte path between Overland Park and the colo"
- 7:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Spine switches and optics arrive late"
- 8:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dale holds every reason a room is set up the way it is"

### Tue, Mar 9, 2027

- 8:12 AM Dale Weidner: `GET /me`
- 8:22 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:risk5}/comments` "That is accurate and uncomfortable. I will take the photographs. I cannot take the week of June 21, my daughter's graduation is in Denver and I am not moving..."
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monthly cost of rooms, circuits, power and support contracts" [S1:10]
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Leased rooms emptied and returned"
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "People who can run a change on the fabric without me" [S1:8]

### Wed, Mar 10, 2027

- 9:08 AM Marcus Tillery: `GET /t/{org}/projects/{project:main}`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Requirements, constraints, risks and the three metrics written up from the discovery notes"

### Thu, Mar 11, 2027

- 8:05 AM Ruth Kessler: `GET /me`
- 8:12 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "Marcus has the $58,300 and I trust it. The number the board will ask about is the other one, how many months until the saving pays for this. Can the proposal..."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "Yes. The saving at the target is about $26,400 a month, so a program near $215,000 is paid back in a little over eight months after the last room is out. I w..."

### Mon, Mar 15, 2027

- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Design, a lab proof, a supervised build and four migration waves, runbooks and training, fixed at $214,500" [S1:4]
- 6:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Design and lab proof only, the migration run by Prairie Crown's own staff, fixed at $64,000" [S1:4]
- 6:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Lakeshore's turnkey migration at their quoted $338,000, with a standard design"

### Tue, Mar 16, 2027

- 9:19 AM Priya Ramanathan: `GET /me`
- 9:23 AM Priya Ramanathan: `GET /t/{org}/projects/{project:main}/items/{item:opta}/comments`
- 9:30 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "If the lab is a real test and not a demo, I am for A. I would want to be in the room when it is built, with my own hands on the controllers, because I am the..." [S1:7]
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Priya, you will build it with me. The lab week is two of your days plus Sven's, and I would like you to write down what surprises you, because that list beco..." [S1:7]

### Wed, Mar 17, 2027

- 10:09 AM Gus Haldane: `GET /me`
- 10:20 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "I do not like C. Our dispatch would have no controller of its own in Omaha, and if the stretch to Kansas City flaps then my trucks stop. Option A keeps Omaha..." [S1:5]
- 11:48 AM Wes Parrish: Wes emails Ivy and Ruth to say Lakeshore can match Option C's scope under the Multi-Site design if Prairie Crown asks, but it would need another quote and another six weeks.

### Thu, Mar 18, 2027

- 9:06 AM Dale Weidner: `GET /me`
- 9:15 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "B is the one I want to say yes to, because I am proud. And I know I cannot do nine rooms and my day job. Two of those rooms would slip a month each and Topek..."
- 10:31 AM Ruth Kessler: `GET /me`
- 10:40 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I have been told twice this month that doing it ourselves is the cheap way. The board decided it is too risky to keep in-house, so I am not taking B to them." [S1:4]
- 11:14 AM Beth Aguilar: `GET /me`
- 11:25 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I can say yes to A only if it includes the evidence I asked for on the card segment, the written rollback for every window, and a named person on the phone w..."
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "It does, Beth. The segmentation diagram, the outside test and the rollback page per window are line items in the plan, and I am the named person on every cal..."

### Fri, Mar 19, 2027

- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Options A, B and C priced, Lakeshore's quote read line by line, answers to Gus and Beth"

### Mon, Mar 22, 2027

- 5:33 PM Pradeep Tathineni: `GET /me`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Tue, Mar 23, 2027

- 9:48 AM Marcus Tillery: `GET /me`
- 9:55 AM Marcus Tillery: `GET /t/{org}/projects/{project:main}/contract`

### Wed, Mar 24, 2027

- 11:02 AM Ruth Kessler: `GET /me`
- 11:10 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items` "The board's yes to $214,500 plus the outside costs, from Ruth's report on April 1" (workaround) A board's own approval is recorded as a sign-off item closed by hand, with no amount, no committee and no signature..

### Thu, Mar 25, 2027

- 10:30 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:board}/comments` "Dale and I walk through this on Wednesday. If the committee asks about Emporia I will say it is outside the price and Pradeep will price it when someone has ..."

### Thu, Apr 1, 2027

- 4:12 PM Ruth Kessler: `GET /me`
- 4:20 PM Ruth Kessler: `PATCH /t/{org}/projects/{project:main}/items/{item:board}`
- 4:34 PM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:board}/comments` "Approved nine votes to none, with Gus's brand abstaining over the Omaha dates. The minute line is in my packet and I will send it to Marcus on Monday with th..."

### Fri, Apr 2, 2027

- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Proposal wording, the payback arithmetic with Marcus's ledger and the board packet check"

### Mon, Apr 5, 2027

- 9:57 AM Ruth Kessler: `GET /me`
- 10:05 AM Ruth Kessler: `PATCH /t/{org}/projects/{project:main}`

### Tue, Apr 6, 2027

- 9:11 AM Ruth Kessler: `GET /me`
- 9:20 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/move`
- 9:41 AM Ruth Kessler: `GET /t/{org}/agreement`
- 9:58 AM Ruth Kessler: `POST /t/{org}/agreement/sign`
- 10:12 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 5:08 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 5:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Wed, Apr 7, 2027

- 9:35 AM Marcus Tillery: `GET /t/{org}/projects/{project:main}`
- 9:41 AM Ivy Brandvold: `GET /me`
- 9:52 AM Ivy Brandvold: `POST /t/{org}/projects/{project:main}/items` "Order a third APIC controller, two spines and optics against PO PC-25-0771" [S1:7]

### Thu, Apr 8, 2027

- 5:46 PM Pradeep Tathineni: `GET /me`
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Apr 9, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Design and lab proof"
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Build the three sites"
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Training and runbook drafts" [S1:8]
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Waves 1 and 2"
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Waves 3 and 4"
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Operations handover and care"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Design and lab proof: a test report both pods and both sites passed" [S1:7]
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Three sites built: HQ joined to the colo pod, Omaha joined by the orchestrator"
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Two workshops delivered and a practical test passed by every person who will run a change" [S1:8]
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Topeka, Wichita ground floor, Lenexa, Olathe and Des Moines emptied and returned"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Every remaining room emptied: the card segment, Tulsa, the KC basement, Emporia and Omaha dispatch"
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Operations package: runbooks, alert owners, a rebuild exercise and acceptance by each brand" [S1:9]
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Colo pod"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Omaha site"
- 10:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "HQ pod"
- 10:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Window"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Lease date"
- 11:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Lab"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/events` "Wednesday check-in: Pradeep, Dale, Priya and Ruth, 30 minutes"
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the fabric design: addressing, tenants, the pod link, the site link and the orchestrator"
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Get the carrier's MTU and multicast promise in writing for both circuits"
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Book Lakeshore's lab for the week of May 17 and agree what is in it"
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Photograph and label every rack in the ten rooms with Dale"
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Mon, Apr 12, 2027

- 9:10 AM Pradeep Tathineni: Kickoff call, Pradeep, Ruth, Dale and Priya, 45 minutes. Pradeep walks the parts and what the lab week has to prove before any room moves; Ruth asks that the first post go to the whole team. [S1:7]
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Kickoff notes for everyone: six parts, six deliverables, and the order is fixed by the leases. Lab week is May 17. The first room moves in August and it is a..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Proposal changes, signing, the part and deliverable plan and kickoff"

### Wed, Apr 14, 2027

- 9:26 AM Dale Weidner: `GET /me`
- 9:35 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "I did Lenexa and Olathe this morning and the racks are cleaner than I feared. Olathe has a switch with a sticky note that says do not touch, and I did not to..."

### Thu, Apr 15, 2027

- 9:56 AM Tomas Reyes: `GET /me`
- 10:05 AM Tomas Reyes: `POST /t/{org}/events` "Topeka lease ends: nothing may remain, including cabling"
- 10:12 AM Tomas Reyes: `POST /t/{org}/events` "Tulsa and the KC basement leases end"
- 10:21 AM Gus Haldane: `GET /me`
- 10:30 AM Gus Haldane: `POST /t/{org}/events` "Plains Freight busy season: no change of any kind" [S1:5]

### Tue, Apr 20, 2027

- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Wed, Apr 21, 2027

- 9:15 AM Wes Parrish: Wes emails Ivy the written quote for the controller, spines and optics, with Cisco's current ship estimate: the larger spines are nine weeks out and the optics are three.
- 9:31 AM Ivy Brandvold: `GET /me`
- 9:40 AM Ivy Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:order1}/comments` "Nine weeks lands the spines in the third week of June. I can place the order today against the old PO, but the PO ends June 30 and I do not know a way to ext..."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:order1}/comments` "Order the controller, the two spines and the optics now. If the lab finds we need something else it comes in a second order and I will tell you the same day,..."

### Thu, Apr 22, 2027

- 10:05 AM Ivy Brandvold: `PATCH /t/{org}/projects/{project:main}/items/{item:order1}`
- 11:20 AM Sven Lindahl: Sven confirms by email that Lakeshore's lab can hold the full build the week of May 17, on the same 5.2(7) release as HQ, and offers to image the HQ controllers for the lab copy. [S1:7]

### Fri, Apr 23, 2027

- 6:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`

### Mon, Apr 26, 2027

- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fabric design draft one: addressing plan, tenant list and the pod link"

### Tue, Apr 27, 2027

- 9:36 AM Priya Ramanathan: `GET /me`
- 9:40 AM Priya Ramanathan: `GET /t/{org}/projects/{project:main}/items/{item:t1}/comments`
- 9:45 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "I read draft one. You put the controllers for the second pod in the colo and I would put them at HQ, because if the colo link drops I still want to be able t..."
- 6:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Fair, but a cluster split across two pods is exactly what Cisco designs for, and the lab can show it. I will test both placements and we decide from the resu..."

### Wed, Apr 28, 2027

- 10:40 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "That is the answer I was looking for. I do not need to win, I need to see it fail the way I think it will or not."

### Fri, Apr 30, 2027

- 9:20 AM Pradeep Tathineni: The carrier's account rep calls Dale and says the Overland Park to colo path was built as a 1,500-byte service and can be re-provisioned to 9,000, never 9,150, for a one-time $1,800.
- 10:37 AM Dale Weidner: `GET /me`
- 10:45 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "The carrier says 9,000 and not 9,150, and wants $1,800 to change it. I told them I would call back after I asked you what the difference means to us."
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "The fabric adds about 50 bytes of its own, so 9,000 on the carrier means we set the fabric MTU lower and the lab will prove the lower number holds. Take the ..."
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Design draft two, the carrier MTU question and a call with Dale about the order form"

### Mon, May 3, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`

### Tue, May 4, 2027

- 5:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`

### Wed, May 5, 2027

- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/docs` "fabric-design-v2-pods-sites-orchestrator.pdf"
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:design2}/done?p={project:main}`
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Version two is up. Changes since draft one: the carrier's 9,000-byte limit, a third controller split two at HQ and one at the colo until the lab says otherwi..."

### Thu, May 6, 2027

- 9:01 AM Priya Ramanathan: `GET /me`
- 9:10 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "I found two things on page 14. The management subnet for the colo pod overlaps the one Lenexa uses today, and the bridge domain for Packaging's label servers..."
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Both are mine and both are real. The colo management subnet moves to the unused 10.44 range, and the label servers' bridge domain gets the brand name in fron..."

### Fri, May 7, 2027

- 9:21 AM Beth Aguilar: `GET /me`
- 9:30 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items` "Draw what touches card data today and what will touch it after the move"
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Design version two after Priya's page fourteen findings, and the lab bill of materials"

### Mon, May 10, 2027

- 5:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lab week: build both pods and the Omaha site, then run the fault list" [S1:7]
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Test the pod link: loss of the carrier path, controller placement and a split cluster"
- 6:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Test the site link: Omaha survives Kansas City and takes policy back after a flap"
- 6:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Test the MTU at 9,000 bytes with multicast on the real carrier numbers"

### Fri, May 14, 2027

- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Design v2 and v3, subnet fixes, the lab fault list and notes for Sven"

### Mon, May 17, 2027

- 8:05 AM Sven Lindahl: Monday at Lakeshore's lab in Lenexa. Sven has racked and cabled both pods and the Omaha pair on the shelf; Pradeep and Priya load HQ's configuration and bring up the first controller cluster by lunch. [S1:7]
- 4:02 PM Priya Ramanathan: `GET /me`
- 4:10 PM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:lab1}/comments` "First cluster formed across the pod link at 2:40 and I am annoyed it took less than I expected. The IPN routers needed an OSPF area that matches the spines' ..."
- 6:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lab day one: pods built, first cluster across the link, OSPF area fixed in the design"

### Tue, May 18, 2027

- 5:25 PM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:lab1}/comments` "Placement result: two controllers at HQ and one at the colo recovers policy in 41 seconds when I pull the pod link. The reverse, two at the colo, took four m..." [S1:7]
- 6:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lab1}/comments` "It was your preference for HQ that held up, Priya, not the original design. Two at HQ and one at the colo goes into the design as tested, with the two number..."
- 6:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lab1}`
- 6:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lab day two: controller placement runs, both orders, with Priya and Sven"

### Wed, May 19, 2027

- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "In the lab, Omaha's leaf lost its policy for ninety seconds after a five-minute site link flap" [S1:2]
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Cause found at 4:40 pm: the orchestrator pushed a template change while the link was down and then replayed it in the wrong order. The fix is a two-minute ho..."
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lab day three: site link tests, the replay fault and its fix"

### Thu, May 20, 2027

- 9:06 AM Gus Haldane: `GET /me`
- 9:15 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I read that three times. Ninety seconds on the lab is a number I would have found out on a Tuesday night in Omaha, and now it is a line on a page. This is th..." [S1:7]

### Fri, May 21, 2027

- 10:31 AM Dale Weidner: `GET /me`
- 10:40 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:lab3}/comments` "I stood behind Sven while he ran the big-frame test on the carrier's profile at 9,000 and then at 8,900. Nothing dropped either way, and Priya's counters on ..."
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lab days four and five: fault list, MTU on carrier numbers and the test report notes"
- 5:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lab}`

### Mon, May 24, 2027

- 5:09 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/docs` "lab-test-report-pods-and-sites-may-2027.pdf"
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:labrep}/done?p={project:main}`
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Priya and Dale sign the lab test report: 31 tests run, 30 passed, one found and fixed" (workaround) A signed acceptance of a lab test report is a sign-off item closed by hand, one person at a time, with no signature recorded.. [S1:7]

### Tue, May 25, 2027

- 8:31 AM Priya Ramanathan: `GET /me`
- 8:35 AM Priya Ramanathan: `GET /t/{org}/projects/{project:main}/items/{item:sign1}/comments`
- 8:40 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:sign1}/comments` "I have read all 31 tests and reproduced numbers 7, 12 and 19 on my own laptop from the logs. I will sign on Thursday after I read the OSPF note again, becaus..." [S1:7]

### Wed, May 26, 2027

- 5:06 PM Beth Aguilar: `GET /me`
- 5:15 PM Beth Aguilar: `POST /t/{org}/docs` "wichita-card-segment-diagram-v1.pdf"
- 5:15 PM Beth Aguilar: `POST /t/{org}/docs/{doc:cardseg}/done?p={project:main}`
- 5:30 PM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:t5}/comments` "Version one of the segment diagram is up. Olu found a printer that sits on the card VLAN and should not, so I have a note to take it off before any of this i..."

### Thu, May 27, 2027

- 9:16 AM Olu Adeyemi: `GET /me`
- 9:25 AM Olu Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:t5}/comments` "The printer is mine. It is the receipt printer for the web store pick station and it was put on the card VLAN in 2022 because it would not take a different a..."
- 4:45 PM Priya Ramanathan: `PATCH /t/{org}/projects/{project:main}/items/{item:sign1}`
- 4:55 PM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:sign1}/comments` "Signed for the network design. One note for the record: I did not expect to sign this, and I would not have if the lab had been a demonstration."
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Report review with Priya, the reproduction of tests seven, twelve and nineteen"

### Fri, May 28, 2027

- 9:01 AM Dale Weidner: `GET /me`
- 9:10 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:sign1}/comments` "Signed for the rooms and the carriers. The one thing I want written down is that Topeka's two old switches are not in the lab and I am not claiming the lab p..."
- 9:40 AM Dale Weidner: `PATCH /t/{org}/projects/{project:main}/items/{item:t4}`

### Tue, Jun 1, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The design held in the lab: 30 of 31 tests passed, the one fault is fixed and signed" [S1:7]
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lab report, sign-off page, card segment review with Beth and Olu"

### Wed, Jun 2, 2027

- 9:30 AM Ruth Kessler: `GET /me`
- 9:42 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/stream` "I read Pradeep's lab update and Gus's note beside it. Thank you all for what you put on this page, I could show it to the board as it is."

### Fri, Jun 4, 2027

- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) A progress invoice is typed from a part's name by hand and not drafted from the deliverable that was signed..
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Mon, Jun 7, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:47 AM Dale Weidner: `GET /me`
- 9:55 AM Dale Weidner: `POST /t/{org}/events` "Dale away: daughter's graduation in Denver"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rack the colo pod: six leaves, two spines, the third controller and the pod-link routers" [S1:9]
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build Omaha: a leaf pair, the site controllers and the second carrier path"
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Turn up and test the pod link and the site link at full MTU on the carrier's real circuits"
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Tue, Jun 8, 2027

- 9:30 AM Carla Whitfield: Carla confirms by email that Sven and a second Lakeshore technician are booked into cage 14 on June 14 to 16, and sends the building's rule on cardboard and pallets on the dock.

### Wed, Jun 9, 2027

- 5:10 PM Sven Lindahl: Sven and Dale drive to Emporia. Behind the receptionist's desk: one firewall, one switch and a small server still running Packaging's returns feed for a grocery customer. [S1:9]
- 6:20 PM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:aemp}/comments` "It is a returns server. A grocery customer's retail stores still send us returns through a VPN that ends in this closet, about 70 messages a day, and the old..."

### Thu, Jun 10, 2027

- 10:02 AM Noreen Castellano: `GET /me`
- 10:10 AM Noreen Castellano: `POST /t/{org}/projects/{project:main}/items/{item:aemp}/comments` "That customer is one of my three biggest. If their returns stop we owe them credit memos by the day. I would not have thought of Emporia if you had asked me ..."
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bring Emporia in: map the returns feed and its VPN, move the server and close the closet" [S1:9]
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Racking plan for cage 14, Omaha rack elevations and the cabling sheet"

### Fri, Jun 11, 2027

- 9:31 AM Ruth Kessler: `GET /me`
- 9:40 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:co1}/comments` "I told the board an unfound room could happen. $9,800 is less than the credit memos for a week of lost returns, so I will approve it on Monday after Noreen c..."

### Mon, Jun 14, 2027

- 9:25 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:co1}/approve-change`
- 9:50 AM Sven Lindahl: At the cage Sven and his technician mount six leaves and the pod-link routers; the second UPS feed turns out to share a breaker with the first, which Carla's electrician separates before they finish. [S1:9]
- 5:08 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Emporia find: notes with Dale and Noreen, the change write-up and cage build sheet review"

### Tue, Jun 15, 2027

- 8:41 AM Dale Weidner: `GET /me`
- 8:50 AM Dale Weidner: `POST /t/{org}/docs` "colo-cage-14-build-sheet.xlsx"
- 8:50 AM Dale Weidner: `POST /t/{org}/docs/{doc:build}/done?p={project:main}`
- 9:12 AM Beth Aguilar: `GET /me`
- 9:20 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:b1}/comments` "Dale, tab 3 of the build sheet you just uploaded has the enable passwords for the pod routers typed in. Please take it down now and send the corrected one wi..."
- 9:31 AM Dale Weidner: `DELETE /t/{org}/docs/{doc:build}?p={project:main}`
- 9:36 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:b1}/comments` "Deleted. That was my mistake, the sheet is the one I use to keep track of what Sven reads out loud and I forgot the tab was in it. A clean copy follows after..."
- 2:05 PM Dale Weidner: `POST /t/{org}/docs` "colo-cage-14-build-sheet-clean.xlsx"
- 2:05 PM Dale Weidner: `POST /t/{org}/docs/{doc:build2}/done?p={project:main}`
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:b1}/comments` "Beth, the old passwords were only on the two pod routers and they were never connected to production. I have also set a rule on my side: a build sheet carrie..."

### Wed, Jun 16, 2027

- 5:30 PM Sven Lindahl: Sven finishes the leaves and sends photos of every cable run. The two spines are not here, so the spine ports are blanked and the leaves are powered but unjoined. [S1:9]

### Thu, Jun 17, 2027

- 9:15 AM Wes Parrish: Wes emails Ivy that the larger spines moved from nine weeks to thirteen: Cisco's allocation changed and they ship the week of July 12. He offers a smaller spine now at a lower speed. [S1:9]
- 10:03 AM Ivy Brandvold: `GET /me`
- 10:10 AM Ivy Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:order1}/comments` "Wes now says July 12 for the spines, four weeks later than April. He can sell us a smaller spine today for the same price and swap later, but then I would be..."
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:order1}/comments` "Do not buy the second pair. The colo pod can run on a loaner spine pair Lakeshore keeps for this, and Sven will bring it with the same release image. It mean..."
- 6:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:b1}`
- 6:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cage cabling photos checked one by one, spine delay options with Ivy and Wes"

### Mon, Jun 21, 2027

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`

### Wed, Jun 23, 2027

- 9:56 AM Priya Ramanathan: `GET /me`
- 10:05 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:b1}/comments` "With Dale out I walked the cage with Sven this morning and counted the cables twice. The cable on leaf 4 port 49 goes to leaf 5 port 49 on the sheet, and the..."
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:b1}/comments` "Good catch, it is my error on the sheet. The sheet is wrong, not the cable, and I will correct the sheet tonight. Sven, please leave that cable until the spi..."

### Tue, Jun 29, 2027

- 10:40 AM Sven Lindahl: The carrier turns up the Overland Park to colo circuit at 10 am. Sven's first large-frame test through it drops everything above 1,500 bytes. [S1:9]
- 3:41 PM Pradeep Tathineni: `GET /me`
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The pod link came up from the carrier at 1,500 bytes and not at 9,000 as ordered" [S1:2]
- 4:06 PM Dale Weidner: `GET /me`
- 4:15 PM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I have the order form in front of me with 9,000 and multicast in the notes, signed by the carrier's rep. I called the rep and he said the provisioning team d..."
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Open the ticket and ask for the engineer by name, not the queue. In the meantime Sven and I will build everything else so the pod is not waiting on the carri..."

### Thu, Jul 1, 2027

- 9:12 AM Tomas Reyes: `GET /me`
- 9:20 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atop}/comments` "Reminder from the lease side: Hal's walkthrough of Topeka is October 1, and he has told me twice that the cable ladder belongs to the landlord. I will confir..."

### Tue, Jul 6, 2027

- 9:15 AM Pradeep Tathineni: `GET /me`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Carrier ticket, cage cabling review by photo, Omaha build sheet and the loaner spine plan"

### Thu, Jul 8, 2027

- 8:46 AM Gus Haldane: `GET /me`
- 8:55 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:b2}/comments` "The second Omaha path from the other provider turns up on July 15. I want the site link built over that one and the cable modem left as the thing we cannot r..."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:b2}/comments` "Agreed. The site link rides the new provider and the old circuit stays as a second path in the design with a lower preference. I will show you a pull-the-cab..."

### Mon, Jul 12, 2027

- 4:50 PM Carla Whitfield: Carla signs for two Cisco boxes at the Meridian dock, the larger spines that Wes promised for the 12th, and leaves them in the staging cage for Sven.

### Tue, Jul 13, 2027

- 9:15 AM Sven Lindahl: The carrier's engineer re-provisions the pod link at 9,000 bytes on a different path. Sven's test passes, but round-trip time is 4 ms longer than in the lab and the lab report assumed 2.
- 5:24 PM Pradeep Tathineni: `GET /me`
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "The pod link is at 9,000 now but on a longer path, 6 ms and not 2. I need to rerun the controller recovery and policy timers with that number, and one rehear..."
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rerun the pod-link and site-link tests on the carrier's real paths and rewrite the pre-push checks" [S1:7]

### Wed, Jul 14, 2027

- 10:12 AM Ruth Kessler: `GET /me`
- 10:16 AM Ruth Kessler: `GET /t/{org}/projects/{project:main}/items/{item:co2}/comments`
- 10:20 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "I am not enjoying this one, but I understand it. Marcus will ask me why we pay for the carrier's mistake. Is there any way the carrier credit covers part?"
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "Dale can ask for a service credit on the circuit, which is the right place to recover the cost, and I will give him the dates and tickets. The $6,400 is time..."

### Thu, Jul 15, 2027

- 9:30 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:co2}/approve-change`

### Fri, Jul 16, 2027

- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pod link fixed at 9,000 bytes but on a longer path: two weeks lost, waves untouched"
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pod link retests with Priya over two evenings and the new pre-push check"

### Mon, Jul 19, 2027

- 9:20 AM Sven Lindahl: Sven drives to Omaha with a second technician. At Great Plains Exchange suite 6 they rack the leaf pair and the site controllers while Gus's team watches from a folding table. [S1:9]

### Tue, Jul 20, 2027

- 6:01 PM Priya Ramanathan: `GET /me`
- 6:10 PM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "Retested the controller recovery with 6 ms between pods. The pod link loss now takes 58 seconds to recover, not 41, and I do not like it, but HQ stays reacha..."

### Wed, Jul 21, 2027

- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "Agreed, 58 seconds is the number the runbook will carry. I changed the pre-push check so no window starts with the pod link reporting any error in the previo..."

### Thu, Jul 22, 2027

- 6:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:b1}` [S1:2]
- 6:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pod join night with Priya and Sven, orchestrator install and the test tenant"
- 7:10 PM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:b1}/comments` "The two pods are one fabric as of 6:14 this evening. I made a test tenant at HQ, moved its host to the colo and it kept its address. I want it in the log tha..."

### Mon, Jul 26, 2027

- 9:17 AM Gus Haldane: `GET /me`
- 9:25 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:b2}/comments` "We pulled the new provider's cable in Omaha at 10:05 this morning with Sven watching and traffic moved to the modem in three seconds. Then I put it back and ..."
- 5:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:b2}`

### Tue, Jul 27, 2027

- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pod join retests, Omaha build review, site link tests over the new provider"

### Wed, Jul 28, 2027

- 5:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p2}`
- 5:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p1}`
- 5:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d2}`

### Thu, Jul 29, 2027

- 10:02 AM Priya Ramanathan: `GET /me`
- 10:10 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:b3}/comments` "A Packaging test tenant now reaches HQ, the colo and Omaha under one policy, and the orchestrator shows both sites healthy. Dale and I read the large-frame r..."

### Fri, Jul 30, 2027

- 5:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:b3}`

### Mon, Aug 2, 2027

- 9:22 AM Ruth Kessler: `GET /me`
- 9:30 AM Ruth Kessler: `POST /t/{org}/events` "Ruth away: the family lake week, phone off"
- 9:55 AM Dena Pruitt: `GET /me`
- 10:05 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items` "Collect who is coming to each workshop and what they run" [S1:8]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the workshop and the practical test on the lab pair" [S1:8]

### Tue, Aug 3, 2027

- 10:15 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:tr0}/comments` "I have 44 names, not 42: two more brand finance people asked to come after reading the kickoff note. Eleven are from the service desk and I want them in the ..."

### Wed, Aug 4, 2027

- 5:22 PM Pradeep Tathineni: `GET /me`
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three sites now work as one fabric, and the first workshop is tomorrow" [S1:8]
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) The approved change is typed onto the invoice as a line by hand, with its PO number in the text..
- 6:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`

### Thu, Aug 5, 2027

- 9:00 AM Pradeep Tathineni: The first workshop at HQ: 27 people in the training room from nine to two. Priya runs the fabric half, Dena brings her service desk, and Pradeep takes questions with the lab pair on the projector. [S1:8]
- 4:11 PM Priya Ramanathan: `GET /me`
- 4:20 PM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:tr1}/comments` "I did the fabric half and I will say it was harder to explain than to build. The part about why a tenant moves without changing address made sense only when ..."
- 5:05 PM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:tr1}/comments` "My team stayed for the whole thing and four of them asked if they could run the practical test this week. One of them cried in the hall because someone final..."

### Tue, Aug 10, 2027

- 10:31 AM Gus Haldane: `GET /me`
- 10:40 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:tr1}/comments` "Omaha was 15 of my people and two Plains dispatch leads who sat in the back. I asked the question about what happens if the Omaha site link flaps while dispa..." [S1:8]

### Wed, Aug 11, 2027

- 5:19 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two workshops: 27 people at HQ on August 5 and 17 in Omaha on August 10, 44 in all" [S1:8]
- 5:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`

### Thu, Aug 12, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Workshop prep, Overland Park and Omaha days, practical tests and Dena's attendance sheet" [S1:8]

### Fri, Aug 13, 2027

- 9:56 AM Dena Pruitt: `GET /me`
- 10:05 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:tr2}/comments` "All three retests passed on the 12th. That makes 14, and I will make a list of who they are for the windows so my desk knows whose phone to call." [S1:8]
- 5:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`

### Mon, Aug 16, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1: the Lenexa and Olathe closets, Tuesday August 17, 10 pm to 2 am" (workaround) A change window is a task with a due date and a night's hours typed into the body..
- 9:26 AM Beth Aguilar: `GET /me`
- 9:35 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "Change board approved the window on Friday. I have the rollback page, the list of brands touched and Dale as the person who decides to stop. Dena's desk has ..."

### Tue, Aug 17, 2027

- 9:11 AM Dena Pruitt: `GET /me`
- 9:20 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/stream` "For everyone on the phones tomorrow: Lenexa and Olathe move tonight between 10 and 2. If either brand calls with a slow screen, tell them it is the move and ..."

### Wed, Aug 18, 2027

- 8:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w1}`
- 8:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The door badge readers at Olathe went dead for twelve minutes when the old switch was unplugged"
- 8:56 AM Dale Weidner: `GET /me`
- 9:05 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "The sticky note said do not touch and that is exactly what it meant. I wrote down what is on every port of that switch before I unplugged anything and still ..."
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Lesson for Topeka and the rest: before each window Dale and Sven look for powered devices that no config explains, with a meter and not by eye. The rollback ..."
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1 prep, the night on the phone with Sven and Dale, and the write-up"

### Fri, Aug 20, 2027

- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Mon, Aug 23, 2027

- 10:11 AM Dale Weidner: `GET /me`
- 10:20 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/dispute`

### Tue, Aug 24, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2a: Des Moines, Tuesday August 31, 10 pm to 2 am"
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Des Moines window and the second round of notice letters for Topeka"

### Wed, Aug 25, 2027

- 9:21 AM Ivy Brandvold: `GET /me`
- 9:30 AM Ivy Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "I entered PC-27-0151 for $6,400 this morning. Marcus can release it on the next payment run and I will tell him the PO was opened after the work, which is on..."

### Wed, Sep 1, 2027

- 8:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w2}`
- 8:26 AM Tomas Reyes: `GET /me`
- 8:35 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:ades}/comments` "Des Moines is empty. I sent the notice letter this morning and the landlord's agent wrote back that the break costs two months of rent, $3,800, which is less..."

### Thu, Sep 2, 2027

- 9:20 AM Priya Ramanathan: `POST /t/{org}/events` "Priya away: the Oregon wedding, back Monday"

### Tue, Sep 7, 2027

- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/dispute/resolve`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2b: Topeka plant room, Tuesday September 14, 10 pm to 4 am"
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Wed, Sep 8, 2027

- 9:21 AM Noreen Castellano: `GET /me`
- 9:30 AM Noreen Castellano: `POST /t/{org}/projects/{project:main}/items/{item:w3}/comments` "The grocery run for next week is in the system and the label line has to be up by 6 am on Wednesday. I told my night supervisor to call Dale if she sees a pr..."
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Topeka plan, rollback page and the window write-up for Beth's board"

### Thu, Sep 9, 2027

- 4:12 PM Beth Aguilar: `GET /me`
- 4:20 PM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:w3}/comments` "Board signed Topeka this afternoon. Two conditions added: the historian is paused by Noreen's staff before 10 pm, and Dale confirms the old core can power ba..."

### Fri, Sep 10, 2027

- 9:57 AM Dale Weidner: `GET /me`
- 10:05 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:w3}/comments` "I power-cycled the second Catalyst at lunch with Sven there. It took eleven minutes to come back and two of its ports needed to be reset by hand. I am glad I..."

### Wed, Sep 15, 2027

- 7:31 AM Pradeep Tathineni: `GET /me`
- 7:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Topeka's label printers lost their server at 1:20 am and the window was rolled back" [S1:5]
- 8:01 AM Noreen Castellano: `GET /me`
- 8:04 AM Noreen Castellano: `GET /t/{org}/projects/{project:main}/items/{item:inc4}/comments`
- 8:10 AM Noreen Castellano: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "My supervisor called me at 1:34 and I called Dale. The line missed forty minutes of the early run and the customer did not notice, but I would like the perso..."
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Noreen, I should have caught that the label software finds its server by broadcast. It was in Dale's photographs and not in the discovery. The bridge domain ..."
- 9:40 AM Dale Weidner: `GET /me`
- 9:50 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "I made the call to stop at 1:50. I should say that I was ready to push for another 15 minutes, and I did not because Pradeep asked what the rollback was. I a..."
- 10:11 AM Tomas Reyes: `GET /me`
- 10:20 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "I have nine working days of margin to September 30 and Hal's walkthrough on October 1. If Topeka slips a second time, the holdover starts on the first and th..."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Topeka window and rollback, then the incident write-up and the flood setting design"

### Fri, Sep 17, 2027

- 10:30 AM Sven Lindahl: At Lakeshore, Sven and Pradeep recreate the label server's broadcast discovery on the lab pair. With flooding set on the bridge domain the client finds its server, and they run it fifty times. [S1:7]
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2b again: Topeka, Tuesday September 21, 10 pm to 4 am, with flooding on the label bridge domain"
- 5:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w3}` "The 14th window was rolled back at 2:05 am after the label servers lost their print queue. Replaced by the 21st. Kept here because the plan, the notice and t..."

### Mon, Sep 20, 2027

- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Tue, Sep 21, 2027

- 9:36 AM Beth Aguilar: `GET /me`
- 9:45 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:w4}/comments` "Re-signed for tonight. The board asked whether the second try is a repeat of the same risk, and I told them the evidence from fifty lab runs is on this page ..."

### Wed, Sep 22, 2027

- 7:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w4}`
- 8:15 AM Noreen Castellano: `POST /t/{org}/projects/{project:main}/items/{item:w4}/comments` "Every printer found its server in the first minute and my supervisor said nothing, which is the best report she has ever given me. The line started on time a..."
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2c: the Wichita ground floor and the press network, Thursday September 23, 10 pm to 3 am"
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fifty lab runs of the label client with flooding on, then the night of the 21st"

### Fri, Sep 24, 2027

- 8:22 AM Olu Adeyemi: `GET /me`
- 8:30 AM Olu Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:w5}/comments` "Done by 1:40. The press controllers are on their own network for the first time since 2016 and the presses did not notice. I also found the UPS finally faile..."
- 9:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w5}`
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Topeka retry, Wichita ground floor, the label lab test and two nights on the phone"

### Tue, Sep 28, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:atop}/comments` "From Sven by phone, since he is not on this page: the Topeka racks, patch panels and the two Catalysts left on the truck at 3 pm today. The cable tray in the..."

### Wed, Sep 29, 2027

- 9:11 AM Tomas Reyes: `GET /me`
- 9:20 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atop}/comments` "Hal confirmed the ceiling tray is the landlord's. His walkthrough is October 1 at 10, and I will have the written statement in my hand so nobody can say we l..."

### Fri, Oct 1, 2027

- 4:40 PM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atop}/comments` "Hal walked the room for 40 minutes and signed the acknowledgement at 11:20. He charged $1,350 for two ceiling hangers that were bolted to the slab, which I w..."
- 5:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/issue`

### Mon, Oct 4, 2027

- 9:25 AM Pradeep Tathineni: `GET /me`
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 3a: the Wichita mezzanine with the web store and card terminals, Tuesday October 19, 10 pm to 4 am"
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 3b: Emporia, the returns server and its VPN, Wednesday October 20"

### Tue, Oct 5, 2027

- 9:57 AM Beth Aguilar: `GET /me`
- 10:05 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:w6}/comments` "The outside test is booked for October 12 with the auditor's scanner. I want every rule between the web store and the card processor read aloud to me before ..."

### Tue, Oct 12, 2027

- 4:22 PM Beth Aguilar: `GET /me`
- 4:30 PM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:w6}/comments` "The outside test of the new segment passed at 4:10 pm. 214 probes from the office tenant, none reached a card system. One finding: a test host in the dev ten..."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rule-by-rule read of the card segment with Beth before the outside test"

### Wed, Oct 13, 2027

- 8:31 AM Noreen Castellano: `GET /me`
- 8:40 AM Noreen Castellano: `POST /t/{org}/projects/{project:main}/items/{item:w7}/comments` "The grocery customer's IT replied that they can change the VPN peer on October 27 and not before, their own freeze starts the week of the 20th. I cannot make..."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`
- 5:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w7}` "Wave 3b: Emporia, the returns server and its VPN, Thursday October 28"

### Wed, Oct 20, 2027

- 8:02 AM Olu Adeyemi: `GET /me`
- 8:10 AM Olu Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:w6}/comments` "Web store and database are on the fabric. At 6:02 the morning batch to the card processor failed on a rule that still named the old subnet, and Beth and I fi..."
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Wichita card batch failed on a firewall rule that still named the old subnet"
- 9:15 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:inc5}/comments` "My finding, not Olu's: the rule check in my own change record compared subnets as text and missed that one. I have a new line in the template that lists ever..."
- 3:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w6}`
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/payments`

### Thu, Oct 21, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wichita mezzanine window, the card batch fix with Beth and Olu, segment evidence for the auditor"

### Tue, Oct 26, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 4a: Tulsa call center and warehouse servers, Tuesday November 9, 10 pm to 3 am"

### Wed, Oct 27, 2027

- 8:47 AM Gus Haldane: `GET /me`
- 8:55 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:aom}/comments` "I am sorry to write this. Retail pulled its holiday shipping forward and we had the busiest Monday of the year on October 25. I cannot take the Omaha window ..." [S1:5]
- 11:22 AM Ruth Kessler: `GET /me`
- 11:30 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:aom}/comments` "Gus, I understand and I would sooner pay rent on an empty suite than have a truck stuck. Pradeep, what does January do to the price and the dates?"
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the Omaha dispatch window from November 2 to January 11 and 12, behind Gus's freeze" [S1:5]

### Thu, Oct 28, 2027

- 9:25 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:co3}/approve-change`
- 10:02 AM Tomas Reyes: `GET /me`
- 10:10 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:aom}/comments` "Omaha's suite rent is $14,200 a month, so two more months is $28,400 I need to carry in Marcus's forecast, and I will tell him today. Gus is right to say no,..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Omaha replan, new dates for every brand and a note to Marcus on the extra rent"

### Fri, Oct 29, 2027

- 7:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Emporia VPN cutover on the customer's peer change, test messages and the Omaha replan"
- 8:05 AM Noreen Castellano: `POST /t/{org}/projects/{project:main}/items/{item:w7}/comments` "Seventy-one returns messages came through the new path last night and our customer's system accepted every one. I asked their IT to confirm in writing and th..."
- 8:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w7}`

### Mon, Nov 1, 2027

- 10:11 AM Tomas Reyes: `GET /me`
- 10:20 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atul}/comments` "It is the 60-day mark. I asked Hal for an extension on Tulsa and the KC basement and he said the same as in February, a month-to-month holdover at 150 percen..."
- 10:40 AM Hal Brubaker: Hal replies to Tomas by email: the buildings are already promised to a new tenant on January 15, and a holdover can only be offered if that tenant's start slips.

### Wed, Nov 3, 2027

- 5:15 PM Pradeep Tathineni: `POST /t/{org}/views` "Windows by date, with who is on the phone"

### Thu, Nov 4, 2027

- 9:10 AM Dena Pruitt: `GET /t/{org}/views`

### Tue, Nov 9, 2027

- 8:21 AM Beth Aguilar: `GET /me`
- 8:30 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:w8}/comments` "Board signed Tulsa. The clocks changed Sunday, so tonight's 10 pm is 4 am in Pradeep's calendar, and I would like him to confirm that before anyone starts th..."

### Wed, Nov 10, 2027

- 7:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w8}`
- 7:30 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:w8}/comments` "Tulsa was quiet. Three calls to my desk this morning, all agents whose headset beeped on first login, none about the network. I have started a list for the J..."
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tulsa window, Omaha replan, a second brief to Beth's board and the hours after midnight"

### Fri, Nov 12, 2027

- 9:16 AM Tomas Reyes: `GET /me`
- 9:25 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atul}/comments` "Hal's walkthrough is Monday. The call center's phone vendor says the handset cables run through the same conduit as our fiber and he will not remove them unt..."

### Mon, Nov 15, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 4b: the old Kansas City basement, the 2014 ledger server and the archive, Tuesday December 7, 10 pm to 3 am"
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restore one tape from each of the six sets before the library is unplugged"
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Tue, Nov 16, 2027

- 9:05 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atul}/comments` "Hal walked Tulsa this morning and refused to sign. The phone vendor's cables are still in the conduit and he will bill holdover from January 1 until they are..."
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:atul}/comments` "Understood, Tomas. Our fiber and racks are out and photographed, so Tulsa's hold-up is the phone vendor's cable and not the network. I will give you a one-pa..."

### Wed, Nov 17, 2027

- 8:11 AM Dena Pruitt: `GET /me`
- 8:20 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items` "Move a host or a whole tenant between pods and sites without changing its address"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read a fault: the five alarms that show up first and who is called for each" [S1:9]

### Thu, Nov 18, 2027

- 9:15 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:rb2}/comments` "I added the two numbers from the retest to the first alarm and moved the line about not touching the orchestrator during a flap to the top. I do not want any..."
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Alarm cards, runbook four and a morning at the service desk watching real tickets"

### Mon, Nov 22, 2027

- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbooks one and two, the Tulsa statement for Tomas and the basement window plan"

### Thu, Dec 2, 2027

- 8:31 AM Marcus Tillery: `GET /me`
- 8:40 AM Marcus Tillery: `POST /t/{org}/projects/{project:main}/items/{item:tape}/comments` "Four of six sets restored cleanly. Set 3 restored but the checksum differs from the log and set 5 would not read at all. The auditor wants both explained bef..." [S1:5]
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tape}/comments` "Marcus, the library does not leave the basement until you say so, and the window on the 7th moves the servers around it. If the library stays powered at a di..."

### Fri, Dec 3, 2027

- 9:25 AM Marcus Tillery: `POST /t/{org}/projects/{project:main}/items/{item:tape}/comments` "That works for me. The auditor will accept a second read of set 3 on a different drive and a letter about set 5 from the vendor, both by January 14, if the l..."
- 9:41 AM Tomas Reyes: `GET /me`
- 9:50 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:akc}/comments` "If the library cannot leave by December 31, I will ask Hal to let us hold one closet in the basement. He will say no, but I would rather he say no than that ..."
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tape fallback plan with Marcus and the basement window list for the guard"

### Mon, Dec 6, 2027

- 8:22 AM Beth Aguilar: `GET /me`
- 8:30 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:w9}/comments` "Signed. One extra line for the basement: the ledger server has local administrator passwords older than the staff who use it, and I want Dale to change them ..."

### Tue, Dec 7, 2027

- 9:10 AM Sven Lindahl: Sven loads the van at the old KC building at 8 pm. The guard does not have his name on the list Dale sent and calls the building manager, so the first rack is out at 9:05 and not 8:30. [S1:9]

### Wed, Dec 8, 2027

- 7:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w9}`
- 7:27 AM Dale Weidner: `GET /me`
- 7:35 AM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:w9}/comments` "Basement servers are up on the fabric, the library sits on one switch port and the ledger is readable from Marcus's desk. The guard had the wrong list becaus..."
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Basement window with Dale and Sven, the tape fallback and the ledger server checks"

### Thu, Dec 9, 2027

- 9:20 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "I ran runbook one on the lab pair with two of my team. Step 3 was where they stopped, because the screen in the orchestrator does not match the words, so I r..." [S1:8]
- 4:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb1}` "1. Check the pre-push list and write the window up for Beth. 2. Name the tenant, the source pod or site and the target. 3. In the orchestrator, open the temp..."

### Tue, Dec 14, 2027

- 8:57 AM Olu Adeyemi: `GET /me`
- 9:05 AM Olu Adeyemi: `POST /t/{org}/projects/{project:main}/items` "Can the Wichita press network get its own alert when a press controller loses its link?"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask2}/triage`

### Fri, Dec 17, 2027

- 9:00 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atul}/comments` "Hal's firm signed the KC basement acknowledgement on the 16th. Tulsa still has the phone vendor's cable. I will carry the January holdover through Marcus's f..."

### Mon, Dec 20, 2027

- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six more rooms are out. Omaha waits for January 11 and the tape library is still on one port"
- 4:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 5:05 PM Ruth Kessler: `GET /me`
- 5:12 PM Ruth Kessler: `GET /t/{org}/projects/{project:main}`

### Tue, Dec 21, 2027

- 9:02 AM Ruth Kessler: `GET /me`
- 9:10 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "Marcus ran December's costs and the number is now $39,400 a month with the rooms that are out. The board will like that, and I will tell them that Omaha is w..." [S1:10]

### Wed, Dec 22, 2027

- 4:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Month-end read of the budget, the Omaha rehearsal script and the December update"

### Thu, Dec 23, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "I am out from December 24 until January 3 with my phone on only for the Omaha rehearsal planning. Priya has the controller logins, Dale decides anything abou..."

### Mon, Jan 3, 2028

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 4c: Omaha dispatch, Tuesday January 11 and Wednesday January 12, 10 pm to 4 am"

### Tue, Jan 4, 2028

- 10:11 AM Gus Haldane: `GET /me`
- 10:20 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:w10}/comments` "My dispatch leads would like to understand what you will be doing at 1 am, not just that you will. Thirty of them work nights, and I would pay for an hour wi..." [S1:8]
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three one-hour sessions for Omaha's 30 dispatch leads on what the fabric is and what to do in a fault" [S1:8]

### Wed, Jan 5, 2028

- 9:45 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:co4}/approve-change`

### Thu, Jan 6, 2028

- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Omaha rehearsal at Lakeshore with Gus's two leads, the January plan and the dispatch card"

### Fri, Jan 7, 2028

- 3:21 PM Gus Haldane: `GET /me`
- 3:30 PM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:co4}/comments` "All three shifts came and 31 people sat through it, including the night yard supervisor who has not stayed after her shift in nine years. The card is on the ..." [S1:8]

### Mon, Jan 10, 2028

- 9:27 AM Tomas Reyes: `GET /me`
- 9:35 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:atul}/comments` "Tulsa is finally empty of cable and Hal signed on the 7th. The holdover came to $2,320, eight days at $290, and Marcus is paying it through facilities and no..."
- 10:02 AM Beth Aguilar: `GET /me`
- 10:10 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:w10}/comments` "Board signed both nights. Gus signs the stop, Pradeep signs the push and the dispatch servers do not get touched at all unless the scanner gateways answer a ..." [S1:5]

### Wed, Jan 12, 2028

- 7:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two yard scanner gateways in Omaha still pointed at the old dispatch address for 22 minutes"
- 7:57 AM Gus Haldane: `GET /me`
- 8:05 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:inc6}/comments` "My night lead read it off the card and did not wake me, which is the point. I will go through every device in the yard with a laptop this week and write down..."
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc6}/comments` "I should have asked for a list of devices with hand-typed addresses before the night, not just the servers. It is added to the pre-window checklist for anyth..."

### Thu, Jan 13, 2028

- 8:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w10}`
- 8:56 AM Marcus Tillery: `GET /me`
- 9:05 AM Marcus Tillery: `POST /t/{org}/projects/{project:main}/items/{item:tape}/comments` "The vendor's letter on set 5 arrived this morning and set 3 read back clean on a different drive. The auditor is satisfied, the tapes can go to Iron Mountain..."
- 4:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tape}`

### Fri, Jan 14, 2028

- 3:02 PM Tomas Reyes: `GET /me`
- 3:10 PM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:aom}/comments` "The Omaha suite's landlord has the keys and the walk-through letter, signed at 3:40 this afternoon. The rent stops with February. That is ten rooms."
- 3:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Omaha two nights, scanner incident, dispatch card, room closing notes"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) Two approved changes are typed onto the invoice as lines by hand, each with its own PO in the text..
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p4}/issue`

### Tue, Jan 18, 2028

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:10]

### Wed, Jan 19, 2028

- 9:07 AM Dena Pruitt: `GET /me`
- 9:15 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rb2}/comments` "My desk ran the five alarm cards on the lab pair on Tuesday and all five came out the same on the first try, except card four, where my newest person wanted ..." [S1:8]

### Thu, Jan 20, 2028

- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Before any window: the list of devices with hand-typed addresses, the power check and the stop rule"
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lose a pod link or a site link: what it looks like, who is paged and who decides"

### Fri, Jan 21, 2028

- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook three and four, the rebuild exercise on the lab pair with Priya"

### Mon, Jan 24, 2028

- 8:56 AM Priya Ramanathan: `GET /me`
- 9:05 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items` "The three controller clusters, the orchestrator and the pod and site links belong to Priya and Dale"
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dena's service desk takes the first call for every brand and runs the four runbooks"
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gus's Omaha site: second path, site link, dispatch card"
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Beth's change board: window template, card segment evidence, rule check"

### Tue, Jan 25, 2028

- 9:30 AM Priya Ramanathan: `POST /t/{org}/projects/{project:main}/items/{item:hf1}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..
- 10:02 AM Dena Pruitt: `GET /me`
- 10:10 AM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:hf2}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..

### Wed, Jan 26, 2028

- 8:47 AM Gus Haldane: `GET /me`
- 8:55 AM Gus Haldane: `POST /t/{org}/projects/{project:main}/items/{item:hf3}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..

### Thu, Jan 27, 2028

- 9:12 AM Beth Aguilar: `GET /me`
- 9:20 AM Beth Aguilar: `POST /t/{org}/projects/{project:main}/items/{item:hf4}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..

### Fri, Jan 28, 2028

- 9:50 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:50 AM Ivy Brandvold: `GET /me`
- 9:58 AM Ivy Brandvold: `POST /t/{org}/projects/{project:main}/items/{item:s1}/comments` "I checked each one against the contract: the Cisco partner portal, the three support agreements, the carrier accounts and Meridian's and Great Plains Exchang..."
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s1}`
- 4:15 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbooks three and four, four handoff pages and the rebuild exercise with Priya"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:s2}/comments` "Admin on the three controller clusters and the orchestrator is now held by Priya and Dale, with the sealed copy of the break-glass logins in Ruth's safe. My ..."
- 4:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s2}`

### Mon, Jan 31, 2028

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Priya, Dale and Dena's desk run a change and a fault from the runbooks, with me watching and saying nothing" [S1:9]
- 4:10 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s3}`
- 4:27 PM Dale Weidner: `GET /me`
- 4:35 PM Dale Weidner: `POST /t/{org}/projects/{project:main}/items/{item:s3}/comments` "I have the four runbooks, the alarm cards, the lab report and the segment evidence in Files, and I printed the alarm cards for the rack doors myself. The wal..."
- 4:50 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 5:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s4}` [S1:8]
- 5:12 PM Dena Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:s4}/comments` "Forty-four came to the workshops, 14 passed the practical, and 31 dispatch leads sat the Omaha sessions. I would like it written down that the practical test..." [S1:8]

### Tue, Feb 1, 2028

- 8:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:13 AM Tomas Reyes: `GET /me`
- 8:22 AM Tomas Reyes: `POST /t/{org}/projects/{project:main}/items/{item:s5}/comments` "All ten rooms have a landlord's signed acknowledgement in my folder, the old circuits are cancelled with the carrier's confirmation numbers, and the Emporia ..."
- 8:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s5}`
- 8:50 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s6}` "Read-only on the controllers and orchestrator through the care month, no access to the card segment, no copy of any password. I keep the lab pair at Lakeshor..."
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) The fixed price, what has been billed and the balance are worked out by hand and typed into one line..
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Wed, Feb 2, 2028

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover notes, ten step comments and the final reading of the lab report"

### Thu, Feb 3, 2028

- 9:07 AM Ruth Kessler: `GET /me`
- 9:15 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:3]
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan: six hours a month for the fabric, Olu's press alert and any tenant that changes"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/issue`

### Mon, Feb 7, 2028

- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p4}/payments`

### Thu, Feb 10, 2028

- 9:40 AM Olu Adeyemi: `POST /t/{org}/projects/{project:main}/items` "Care: press link alert for Wichita, with Olu on the phone"

### Mon, Feb 14, 2028

- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care: Olu's press alert, a tenant for the acquired print brand and the release review with Priya"

### Fri, Feb 18, 2028

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Tue, Feb 22, 2028

- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:10]
- 9:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`

### Mon, Mar 6, 2028

- 9:17 AM Ruth Kessler: `GET /me`
- 9:20 AM Ruth Kessler: `GET /t/{org}/projects/{project:main}/items/{item:care1}/comments`
- 9:25 AM Ruth Kessler: `POST /t/{org}/projects/{project:main}/items/{item:care1}/comments` "Renew the care plan for one more month, six hours is right while the first quarter of changes comes through. Marcus has the PO for April."

### Tue, Mar 7, 2028

- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/payments`

### Wed, Mar 8, 2028

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What it took to move nine rooms, and a tenth, onto one design that the staff can run" [S1:7]

### Thu, Mar 9, 2028

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
