# NET-E10: Seven stores, three cutovers, a flooded riser, and two years of stops and restarts

Cinder & Reed Retail (127 staff, seven stores), network systems, chaos, established -> full workflow, 2027-01-04 to 2029-03-02.

A seven-store retailer hires neon1 to replace Wi-Fi, camera uplinks and payment-terminal network segments. The incumbent provider withholds configurations, a mall landlord blocks a cable route, a storm floods a riser, the hour cap is reached, and the sponsor resigns. The project pauses twice, changes workflow and decision maker, disputes two bills, and is accepted with one step left open and a final balance paid nine months late.

Replay: 718 events, 668 calls. 645 native, 15 workaround, 21 gap, 37 outside 1NEON. 0 access events missing.

Access records: 1. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dana Voss, Director of Store Operations | admin | sponsor | Travels between Eastern and Central time, answers in bursts from airports, leaves the company October 2, 2027 |
| Eli Ward, Finance and Facilities Manager | editor | decision_maker | Phone only, reads the first two lines of anything, resigns May 8, 2028 |
| Rae Lin, Store Systems Coordinator | editor | tech_contact | Screen-reader user on an Android phone and a laptop, works store hours, may test but not change the provider's controller |
| Morgan Pike, Store 03 Manager | editor | stakeholder | Reads updates on a shared Android phone at the service desk, on the floor from 6 am |
| Jules Mercado, Vice President, Operations | admin | sponsor, decision_maker | Appointed December 4, 2027, laptop, will not restart any store without a dated approval |
| Sol Park, Account engineer, Northline Network Services | outside 1NEON | vendor | Incumbent provider, replies only by ticket, refuses password and controller exports |
| Terry Knox, Facilities director, mall landlord for Store 04 | outside 1NEON | observer | Email only, needs a marked drawing and two business days for any review |
| Imani Cole, Dispatcher, Relay Cabling | outside 1NEON | vendor | Two-person night crew, no portal account, sends arrival times and test reports to Rae |
| Pradeep Tathineni | super | lead_engineer | One engineer, Eastern time, out sick May 1 to May 10, 2027 |

## Sources

- **S1** [Vermont State Auditor, audit report](https://auditor.vermont.gov/sites/auditor/files/documents/Final%20ADS%20Report%2005.30.2023.pdf) (large)
  1. "only one of the six projects delivered the expected IT system on time and within budget"
  2. "more than two years after it was expected"
  3. "$2 million or 95 percent"
  4. "contractor eventually stopped working"
  5. "problems identified during testing"
  6. "splitting it into two projects and hiring new contractors"
  7. "changes to development/deployment approaches"
  8. "additional security requirements"

## Log

### Mon, Jan 4, 2027

- 7:10 AM Dana Voss: Dana calls from a gate at O'Hare. Store 06 lost its camera feeds twice during Saturday's rush and the manager kept a paper incident log.
- 9:27 AM Pradeep Tathineni: `GET /me`
- 9:31 AM Pradeep Tathineni: `POST /orgs` "Cinder & Reed Retail"
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/members/invite` [S1:5]
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects` "Seven-store network refresh: Wi-Fi, camera uplinks, payment segments"
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 06 lost camera feeds twice in Saturday's rush" (workaround) A request taken by phone is typed by Pradeep and shows him as author. The caller, the channel and her time zone are prose.. [S1:5]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rcam}/comments` "Called Dana back at 10:35 Eastern. Seven stores, not one. She will not send passwords or camera clips and I will not ask for them: nothing of that kind belon..." [S1:8]

### Tue, Jan 5, 2027

- 8:43 AM Rae Lin: `GET /me`
- 8:44 AM Rae Lin: Rae opens her invitation on the laptop at the Store 01 back office, screen reader on. `GET /t/{org}/projects/{project:main}`
- 8:50 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 06 cameras dropping, switch labelled SW-B"
- 9:00 AM Morgan Pike: `GET /me`
- 9:02 AM Morgan Pike: Morgan opens the invitation on the shared phone at the Store 03 service desk. `GET /t/{org}/projects/{project:main}`
- 9:07 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items` "Add a fourth register at Store 08 while you are at it"
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rcam2}/triage`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rcam}/triage`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rreg}/triage` [S1:7]

### Wed, Jan 6, 2027

- 3:12 PM Dana Voss: `GET /me`
- 3:16 PM Dana Voss: Dana signs in from a hotel in Columbus, an hour ahead of the stores. `GET /t/{org}/projects/{project:main}`
- 3:19 PM Dana Voss: `GET /t/{org}/projects`
- 3:21 PM Dana Voss: Dana is looking for the Store 08 opening and the electrician both jobs will need. The list shows one project. **(gap)** Store 08 lives in another system. Nothing here can show that it shares an electrician and a weekend closure with this work.. [S1:6]
- 3:24 PM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:rcam}/comments` "Can the refresh use the electrician already booked for Store 08's opening? He is on site two weekends in March and I would rather not pay a second call-out."

### Thu, Jan 7, 2027

- 7:42 AM Morgan Pike: `GET /t/{org}/projects/{project:main}`
- 7:46 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items` "Store 03: no checkout Wi-Fi outage before 22:30 or after 04:30"
- 12:07 PM Rae Lin: `GET /me`
- 12:08 PM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 12:11 PM Rae Lin: Rae tries to add Store 03's night manager, who has to witness the till test and has no company login. `POST /t/{org}/members/invite` [S1:5]
- 12:14 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:rwin3}/comments` "I cannot invite the night manager myself, it says only an admin can. He only needs to see one test on one night. Dana, can you add him, read only?"
- 12:16 PM Rae Lin: The night manager will get a full member seat or nothing. **(gap)** Access is by organization membership. A witness for one night becomes a standing member until someone remembers to remove him..

### Fri, Jan 8, 2027

- 9:00 AM Sol Park: Northline answers Rae's ticket: no full VLAN export, per contract. One redacted PDF per store, on request. [S1:4]
- 9:40 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Northline will not export the VLAN map: one redacted PDF per store" (workaround) An outside provider's refusal is a constraint with a ticket number typed in. The topology it concerns has nowhere to live..
- 1:38 PM Pradeep Tathineni: `GET /me`
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:knl}/comments` "I asked Sol two specific things before any cutover: which VLAN the Store 01 payment terminals are on, and which switch port feeds register 3. Until those are..."
- 1:43 PM Pradeep Tathineni: The two answers, when they come, will be sentences in a comment. **(gap)** There are no VLAN, port or address fields. Topology is whatever a PDF and a comment say.. [S1:8]

### Mon, Jan 11, 2027

- 3:55 PM Rae Lin: `GET /me`
- 3:58 PM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 4:03 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 01 AP-01, serial ending 8841, firmware 4.2.7" (workaround) An asset is a title and a paragraph. Serial, firmware, support date and location are not fields, so Rae keeps the lifecycle list in a spreadsheet..

### Tue, Jan 12, 2027

- 7:21 PM Morgan Pike: `GET /me`
- 7:25 PM Morgan Pike: Morgan covered a shift at Store 01 and marks up its floor plan: a dead spot behind the metal stock cage. `POST /t/{org}/docs` "store-01-floor-plan-dead-spot-marked.pdf" [S1:2]
- 7:25 PM Morgan Pike: `POST /t/{org}/docs/{doc:plan1}/done?p={project:main}`
- 7:29 PM Morgan Pike: `POST /t/{org}/projects/{project:main}/items` "Survey the stock cage dead spot at Store 01"

### Wed, Jan 13, 2027

- 6:55 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 01 stock cage: signal strength"
- 4:35 PM Rae Lin: `POST /t/{org}/docs` "store-01-survey-overlay-export.pdf"
- 4:35 PM Rae Lin: `POST /t/{org}/docs/{doc:heat1}/done?p={project:main}`
- 4:38 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:tsurv1}/comments` "The survey app's overlay is uploaded as a PDF. To a screen reader it is one image called page 1. I typed the two numbers that matter into a metric, the pictu..." (workaround) Readings cannot be pinned to a floor plan. The heat map stays in the survey tool and its PDF export is an unlabeled image..
- 4:40 PM Rae Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:tsurv1}`

### Thu, Jan 14, 2027

- 12:09 PM Dana Voss: `GET /me`
- 12:12 PM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 12:15 PM Dana Voss: `POST /t/{org}/projects/{project:main}/items` "Guest Wi-Fi stays separate from payment terminals at all seven stores" [S1:8]
- 1:01 PM Pradeep Tathineni: `GET /me`
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stores 02 and 06 carry cameras and guest Wi-Fi on one uplink"
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week of January 11: intake calls, Store 01 walk with Rae by video, Northline ticket, options drafting"

### Fri, Jan 15, 2027

- 8:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Gateways, access points and camera uplinks at seven stores" [S1:5]
- 8:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: A plus seven new camera recorders"
- 8:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Stores 02 and 06 only"
- 8:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 2:41 PM Eli Ward: `GET /me`
- 2:44 PM Eli Ward: Eli opens the proposal on his phone between two vendor calls. `GET /t/{org}/projects/{project:main}`
- 2:48 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:o2}/comments` "Seven recorders is a number I am not taking to the owners. No to this, and no to anything that has the word recorder in it. The ones we have stay."
- 2:50 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:o1}/comments` "No to A as written too, it lists switches like you are buying them. And C fixes two stores and leaves five. Three no's. Send one I can sign."
- 4:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:o1}`
- 4:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:o2}`
- 4:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:o3}`

### Mon, Jan 18, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "D: Seven stores on the existing recorders, client-purchased switches" [S1:7]
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:7]
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` **(gap)** not recorded: project.moved.
- 3:16 PM Eli Ward: `GET /me`
- 3:20 PM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 3:23 PM Eli Ward: Eli taps approve to see what happens and types Dana's name in the box, since she is the one who hired neon1. `POST /t/{org}/projects/{project:main}/items/{item:o4}/approve`
- 3:26 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:o4}/comments` "It will not take my approval. Says only the decision maker can approve and I am apparently not that. I typed Dana's name because she is the sponsor, is that ..."
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:o4}/comments` "Yes, and the portal was right to stop it. An approval carries the name of the person approving, never someone else's. Dana has to name you the decision maker..."

### Tue, Jan 19, 2027

- 8:07 AM Dana Voss: `GET /me`
- 8:10 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 8:13 AM Dana Voss: `GET /t/{org}/agreement`
- 8:19 AM Dana Voss: `POST /t/{org}/agreement/sign`
- 8:22 AM Dana Voss: `PATCH /t/{org}/projects/{project:main}`
- 11:30 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 11:33 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:o4}/approve` [S1:7]
- 12:10 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:13 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 12:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` **(gap)** not recorded: project.moved.

### Wed, Jan 20, 2027

- 10:15 AM Eli Ward: Eli sends $10,000 by ACH and asks finance to cut a check for the other $5,660, because the ACH limit on that account is ten thousand a day. [S1:3]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Fri, Jan 22, 2027

- 2:18 PM Pradeep Tathineni: `GET /me`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Mon, Jan 25, 2027

- 1:06 PM Rae Lin: `GET /me`
- 1:10 PM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 1:15 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 02 rack: 24-port switch carrying 2 access points, 1 PoE switch, 3 cameras" [S1:5]

### Tue, Jan 26, 2027

- 9:30 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Label every drop at Store 02 before anyone touches the rack"

### Wed, Jan 27, 2027

- 3:58 PM Dana Voss: `GET /me`
- 4:02 PM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 4:05 PM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:rwin3}/comments` "Before anyone books nights: Store 08 opens the weekend of March 20 and takes the same cabling crew. Line the seven windows up against that or we will double-..." [S1:4]

### Thu, Jan 28, 2027

- 10:00 AM Terry Knox: Terry Knox rejects the first Store 04 drawing. The cable crosses a fire door. He wants an alternate route marked on the mall's own plan.
- 10:41 AM Pradeep Tathineni: `GET /me`
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 04 cable route needs the mall's written approval" (workaround) The landlord's approval is an email Pradeep summarises. Its scope, validity dates and the work it gates are not recorded as such.. [S1:2]

### Mon, Feb 1, 2027

- 11:18 AM Pradeep Tathineni: `GET /me`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/docs` "store-04-route-rev2-two-penetrations-firestop.pdf"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:route2}/done?p={project:main}`

### Tue, Feb 2, 2027

- 9:02 AM Dana Voss: `GET /me`
- 9:05 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 9:08 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "To be clear for everyone: Eli approves cost and scope. Only Terry approves the route at the mall. Eli, do not tell the crew it is fine because the money is a..." [S1:4]

### Wed, Feb 3, 2027

- 11:00 AM Sol Park: Sol sends the Store 01 VLAN PDF. The switch management address and the trunk's native VLAN are blacked out. [S1:4]
- 11:32 AM Rae Lin: `GET /me`
- 11:35 AM Rae Lin: `POST /t/{org}/docs` "northline-store-01-vlan-redacted.pdf"
- 11:35 AM Rae Lin: `POST /t/{org}/docs/{doc:vlan1}/done?p={project:main}`

### Thu, Feb 4, 2027

- 2:10 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 05 LTE failover: 74 seconds to reconnect, target is 45" [S1:5]

### Fri, Feb 5, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 05 failover is 29 seconds slower than the accepted option assumed"

### Mon, Feb 8, 2027

- 1:00 PM Imani Cole: Imani Cole quotes $8,400 for six night visits with certified test reports. Store 04 is excluded until the landlord approves a route.
- 1:36 PM Pradeep Tathineni: `GET /me`
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Relay Cabling: six night visits with certified test reports" [S1:5]

### Tue, Feb 9, 2027

- 8:38 AM Eli Ward: `GET /me`
- 8:40 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 8:43 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:pcab}/comments` "Fine on Relay. And Store 07 gets its cameras replaced under this, that was in what I signed. The manager there has been promised."
- 10:12 AM Dana Voss: `GET /me`
- 10:15 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 10:18 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:pcab}/comments` "It was not. I read option D again this morning: cabling and uplinks, existing recorders and cameras stay. Eli, nobody promised Store 07 cameras but you. Came..." [S1:7]
- 10:20 AM Dana Voss: Dana goes to agree the Relay purchase herself to end the argument. She made Eli the decision maker three weeks ago. `POST /t/{org}/projects/{project:main}/items/{item:pcab}/agree` **(gap)** expected 403, got 400: Only items neon1 buys for you need your agreement..
- 1:30 PM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 1:32 PM Eli Ward: Eli tries next. The portal answers that only things neon1 buys need agreeing; Relay is Cinder & Reed's own contract. `POST /t/{org}/projects/{project:main}/items/{item:pcab}/agree`
- 1:34 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:pcab}/comments` "It says I do not need to agree to something we are buying ourselves. So for the record in words: Relay only, no cameras. I will tell Store 07 myself." [S1:4]

### Wed, Feb 10, 2027

- 7:16 AM Rae Lin: `GET /me`
- 7:20 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 02 freezer aisle: signal strength"

### Thu, Feb 11, 2027

- 7:45 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:msig2}/comments` "I went back to repeat the Store 01 cage reading and the cage is full of pallets now. I cannot recreate the empty-store number, so the two baselines are not t..."

### Fri, Feb 12, 2027

- 3:00 PM Terry Knox: Terry approves the corrected Store 04 route, for work between 11 pm and 3 am only.
- 3:26 PM Pradeep Tathineni: `GET /me`
- 3:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:kmall}` "Approved by Terry Knox February 12 for route revision 2 only, 11:00 pm to 3:00 am. Any change to the drawing voids it." [S1:7]
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Weeks of January 18 to February 12: Store 02 inventory, mall drawings, failover analysis, seven-store design"

### Mon, Feb 15, 2027

- 9:09 AM Pradeep Tathineni: `GET /me`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Store 01 cut over"
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Store 02 cut over"
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Store 03 cut over" [S1:5]
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Store 06 cut over"
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Stores 04, 05 and 07 cut over"
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 01 night: close 21:00, work 21:30 to 04:00, rollback owner Rae"
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 03 night: close 22:00, work 22:30 to 04:30, rollback owner Morgan" [S1:5]

### Tue, Feb 16, 2027

- 8:19 AM Dana Voss: `GET /me`
- 8:20 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 8:23 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:tc03}/comments` "Stores 01 and 02 nights are approved. Store 03 is barred the whole week of inventory, March 29 to April 4. Do not ask Morgan, I am telling you."

### Wed, Feb 17, 2027

- 2:03 PM Eli Ward: `GET /me`
- 2:05 PM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 2:09 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items` "Two more camera drops at Store 01 while the crew is there" [S1:4]
- 3:27 PM Pradeep Tathineni: `GET /me`
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two extra camera drops at Store 01" [S1:7]
- 3:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rdrops}/triage`

### Thu, Feb 18, 2027

- 9:12 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 9:14 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:chdrops}/approve-change`

### Mon, Feb 22, 2027

- 11:38 AM Rae Lin: `GET /me`
- 11:40 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 11:44 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Board status badge: screen reader skips its second line on Android" [S1:8]
- 11:46 AM Rae Lin: Rae finds out a card is waiting on her only when someone tells her. **(gap)** The second line of the badge is not announced on Android..

### Tue, Feb 23, 2027

- 2:18 PM Pradeep Tathineni: `GET /me`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/docs` "seven-store-baseline-sheet.xlsx"
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:base7}/done?p={project:main}`
- 2:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:klte}/comments` "The seven-store baseline sheet is up. One caution: the three register models report response time in different units, milliseconds, hundredths of a second an..." (workaround) Metrics take one number and one unit each. A sheet of seven stores by six measures lives in a spreadsheet.. [S1:5]

### Wed, Feb 24, 2027

- 4:28 PM Dana Voss: `GET /me`
- 4:30 PM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 4:33 PM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "The mall review ate two weeks. Move the target from May 15 to July 1. I would rather say it now than in May."
- 5:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` [S1:2]

### Thu, Feb 25, 2027

- 8:03 AM Eli Ward: `GET /me`
- 8:05 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 8:08 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "July 1 on paper, fine. In practice all seven windows are done before the July 4 weekend or we do not do them until after. No network work on a holiday weekend."

### Fri, Feb 26, 2027

- 6:37 AM Morgan Pike: `GET /me`
- 6:40 AM Morgan Pike: `GET /t/{org}/projects/{project:main}`
- 6:43 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items/{item:tc03}/comments` "Heads up, the sprinkler inspection for Store 03 just got booked for the same night as the cable work. Fire marshal picks the date, not us."

### Mon, Mar 1, 2027

- 10:00 AM Imani Cole: Imani confirms a crew for March 15. She cannot promise the same two technicians who walked the store. [S1:4]

### Tue, Mar 2, 2027

- 11:30 AM Sol Park: Sol warns by ticket that exporting the Store 01 controller will void Northline's support warranty for that site.

### Wed, Mar 3, 2027

- 9:18 AM Eli Ward: `GET /me`
- 9:20 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 9:23 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:knl}/comments` "Northline's gateway backup has never been restored by anyone as far as I can tell. I want a written restore procedure from them before Store 01. If they cann..." [S1:4]

### Thu, Mar 4, 2027

- 3:00 PM Sol Park: Sol returns a recovery PDF. It leaves out the admin password, as it should, and names a firmware release that expired last year.
- 3:38 PM Rae Lin: `GET /me`
- 3:40 PM Rae Lin: `POST /t/{org}/docs` "northline-store-01-recovery-sequence.pdf"
- 3:40 PM Rae Lin: `POST /t/{org}/docs/{doc:rec1}/done?p={project:main}`

### Fri, Mar 5, 2027

- 1:30 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Northline's Store 01 drawing has two ports reversed" [S1:5]

### Mon, Mar 8, 2027

- 8:38 AM Pradeep Tathineni: `GET /me`
- 8:40 AM Pradeep Tathineni: The chain now wants baselines compared, explicit tests and signed acceptance per store. Established has no lanes for those. Pradeep switches the project to Full. `PATCH /t/{org}/projects/{project:main}` [S1:7]
- 8:44 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The project moved to the Full workflow today"
- 1:13 PM Dana Voss: `GET /me`
- 1:15 PM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 1:18 PM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:tc01}/comments` "Since there are lanes for it now: Store 01 design belongs in Discover and the Store 02 survey in Baseline. One project lane for seven stores tells me nothing."
- 2:00 PM Pradeep Tathineni: The project is in one lane at a time. Store 01 is in Build tonight and Store 04 has not been approved by its landlord. **(gap)** Stage belongs to the project. Per-store progress is carried by deliverable names and task status.. [S1:6]

### Tue, Mar 9, 2027

- 9:28 AM Eli Ward: `GET /me`
- 9:30 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 9:33 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:tc03}/comments` "The Build column says limit three and there are three cards in it already. Does that mean Store 03 cannot start until one finishes? Nobody told me there was ..."
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tc03}/comments` "The limit is a warning on the board, not a lock. It came with the workflow. Three stores in Build at once is more than one engineer should run anyway, so I a..."

### Wed, Mar 10, 2027

- 8:10 AM Morgan Pike: Morgan texts Pradeep a photo of a cracked switch cabinet at Store 03. The staff roster on the wall behind it shows names and badge numbers. [S1:8]
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Photo of the Store 03 cabinet shows the staff roster and badge numbers" [S1:8]
- 12:16 PM Rae Lin: `GET /me`
- 12:20 PM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 12:23 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:iphoto}/comments` "I checked the shared downloads folder on the Store 03 office PC and the service desk phone. No copy on either. Morgan's own phone still has it, she is deleti..."

### Thu, Mar 11, 2027

- 10:09 AM Dana Voss: `GET /me`
- 10:10 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 10:13 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:iphoto}/comments` "Related: the access log sample Rae pulled last week has employee names in it. This project was only ever marked for payment data. Can it be marked for person..." [S1:5]
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` [S1:8]
- 11:07 AM Pradeep Tathineni: The flag is added. Nothing says when, why, or that the project ran nine weeks without it. **(gap)** Flags are a current value. The classification history is this comment thread..

### Fri, Mar 12, 2027

- 9:15 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:iphoto}/comments` "Dana and I agreed the rule this morning: no controller export and no access log goes into the portal, flagged or not. Summaries with the names taken out only."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "February 15 to March 12: seven cutover plans, baseline sheet, restore review, Store 01 port check, workflow move"

### Mon, Mar 15, 2027

- 9:40 PM Imani Cole: Relay's crew arrives at Store 01. The night manager's badge opens the loading door. The roof access key is not on its hook. [S1:4]
- 10:35 PM Imani Cole: The key turns up in the cash office. The crew certifies 11 of 12 drops and tags the failed one "R1-12 open."

### Tue, Mar 16, 2027

- 6:06 AM Rae Lin: `GET /me`
- 6:10 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Camera uplink was patched into the payment switch at Store 01" [S1:5]
- 6:14 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:ipatch}/comments` "The store tech and I moved the camera patch to port 18 on the camera switch. Register 3 then ran a $1 authorization and reversal on its original VLAN at 3:31..."
- 6:29 AM Morgan Pike: `GET /me`
- 6:30 AM Morgan Pike: `GET /t/{org}/projects/{project:main}`
- 6:33 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items` "Store 01 morning check: register 3 and all six cameras working" [S1:6]
- 10:13 AM Eli Ward: `GET /me`
- 10:15 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 10:18 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:k01}/comments` "Store 01 is complete as far as I am concerned. Leave the old access point boxed on site for two weeks in case this goes sideways. Do not let anyone recycle it."

### Wed, Mar 17, 2027

- 9:00 AM Sol Park: Northline's portal now flags Store 01 as third-party modified. Their nightly automatic backups for that store have stopped. [S1:4]
- 9:38 AM Pradeep Tathineni: `GET /me`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northline stopped backing up Store 01 after the cutover"

### Thu, Mar 18, 2027

- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 01 night and morning after: cutover, cancelled start, repatch, retest, R1-12 open run"
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:iports}/comments` "Store 01 took 12.25 hours more than I forecast, nearly all of it tracing ports that the provider's drawing had reversed. At this rate seven stores do not fit..." [S1:1]

### Fri, Mar 19, 2027

- 8:48 AM Dana Voss: `GET /me`
- 8:50 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 8:53 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:rlte}/comments` "If the hours get near the top, cut the lobby access point at Store 05 first. It is the least important thing on the list and nobody will miss it."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raise the hour cap from 420 to 480" [S1:7]

### Mon, Mar 22, 2027

- 9:03 AM Eli Ward: `GET /me`
- 9:05 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 9:08 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:chcap}/approve-change`
- 9:10 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:chcap}/comments` "Approved to 480. That is the last time I sign a higher number without a list of what got cut to pay for it."

### Tue, Mar 23, 2027

- 10:18 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue` [S1:3]

### Wed, Mar 24, 2027

- 9:10 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 9:13 AM Eli Ward: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/dispute` [S1:3]
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:p1}/comments` "The estimate you signed covers investigation, and finding the reversed ports is what kept a camera off your payment switch. But about three and a half of tho..."
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:c1}/issue`

### Thu, Mar 25, 2027

- 2:10 PM Pradeep Tathineni: Eli wires the $2,030 he does not dispute while finance looks at the credit. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments` [S1:3]

### Mon, Mar 29, 2027

- 8:39 AM Dana Voss: `GET /me`
- 8:40 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 8:43 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{invoice:p1}/comments` "The $500 credit is fair and I accept it for the company. Eli, pay the remaining $950 of that line this week. The work was real."
- 10:13 AM Pradeep Tathineni: `GET /me`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/dispute/resolve` [S1:3]

### Tue, Mar 30, 2027

- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`

### Thu, Apr 1, 2027

- 5:07 PM Pradeep Tathineni: `GET /me`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "March 19 to April 1: Store 02 uplink split and labels with Rae, failed start and retest write-up, Store 03 plan"

### Fri, Apr 2, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 01 is done. Store 04 waits on the mall, Store 03 on inventory week." [S1:1]

### Mon, Apr 5, 2027

- 7:06 AM Morgan Pike: `GET /me`
- 7:10 AM Morgan Pike: `GET /t/{org}/projects/{project:main}`
- 7:13 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items/{item:tc03}/comments` "Inventory is finished. Receiving dock can close April 17 after 22:30. That is a Saturday, so Sunday open is at 8 not 6, you get ninety extra minutes."

### Tue, Apr 6, 2027

- 11:00 AM Imani Cole: Imani reports the replacement switch for Store 03 is back-ordered until May 3. The existing unit has a failing PoE port. [S1:4]

### Wed, Apr 7, 2027

- 9:16 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "May stores"
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Test the spare switch from Store 02 before Relay is booked again"

### Thu, Apr 8, 2027

- 2:14 PM Rae Lin: `GET /me`
- 2:15 PM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 2:19 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:tspare}/comments` "Tested it. The spare's firmware caps PoE at 65 watts total. Six cameras need about 78. It would run four and brown out the other two. Not usable." [S1:7]
- 2:21 PM Rae Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:tspare}`

### Fri, Apr 9, 2027

- 10:29 AM Dana Voss: `GET /me`
- 10:30 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 10:33 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:tspare}/comments` "Then buy a substitute that is in stock. I approve it, on one condition: the vendor confirms in writing it is supported through 2030. I am not doing this agai..."

### Mon, Apr 12, 2027

- 9:30 AM Sol Park: Sol refuses Rae temporary admin access for the Store 03 night. Every change goes through Northline's managed account, on their change-window form. [S1:4]
- 11:09 AM Rae Lin: `GET /me`
- 11:10 AM Rae Lin: `POST /t/{org}/events` "Supervised controller session with Northline, Store 03"
- 11:12 AM Rae Lin: The session exists because nobody at Cinder & Reed is allowed a login. **(gap)** Credentials and temporary access live entirely outside the portal. The project can only say a session happened.. [S1:8]

### Wed, Apr 14, 2027

- 3:38 PM Eli Ward: `GET /me`
- 3:40 PM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 3:43 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:tc03}/comments` "Dana's flight is delayed and I am not waiting on her. Proceed Saturday at 10 pm as planned. That is an instruction."
- 4:22 PM Rae Lin: `GET /me`
- 4:25 PM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 4:28 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:tc03}/comments` "I am saying the opposite. There is nobody rostered Saturday night who can witness the till test, and the processor will not accept a test without a manager's..." [S1:5]
- 4:56 PM Pradeep Tathineni: `GET /me`
- 5:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tc03}` (workaround) Two people with standing gave opposite instructions on one task. The portal shows both comments and no ruling, so Pradeep blocks the task and waits..

### Thu, Apr 15, 2027

- 8:20 AM Dana Voss: Dana lands and rules by email: Store 03 goes ahead April 17 only with a manager on site to witness the till test. Morgan volunteers.
- 9:09 AM Dana Voss: `GET /me`
- 9:10 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:tc03}/comments` "My ruling, so it is in one place: Store 03 proceeds April 17 with Morgan on site as witness. Without a witness it does not proceed. Eli, Rae was right about ..."
- 9:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tc03}`

### Sat, Apr 17, 2027

- 10:40 PM Imani Cole: Relay arrives on time. The fire marshal has not released the loading dock after the sprinkler inspection, and the crew waits in the van. [S1:4]

### Sun, Apr 18, 2027

- 8:09 AM Morgan Pike: `GET /me`
- 8:10 AM Morgan Pike: `GET /t/{org}/projects/{project:main}`
- 8:13 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items/{item:tc03}/comments` "Fire marshal cleared the dock at 5:40 this morning. Crew got 8 of 10 runs done before we opened at 8. The last two are the long ones to receiving."

### Tue, Apr 20, 2027

- 1:18 PM Rae Lin: `GET /me`
- 1:20 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 03 register latency after the patch" [S1:5]

### Wed, Apr 21, 2027

- 11:01 AM Eli Ward: `GET /me`
- 11:05 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 11:08 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:mlat3}/comments` "Two registers passing is enough. Register 3 has a line at it all day, skip that check and call the store done."
- 1:10 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:mlat3}/comments` "I cannot skip it. The processor's acceptance sheet has three lines for three terminals and I sign it. I will test register 3 at 2 pm Friday when the lane is ..." [S1:5]

### Fri, Apr 23, 2027

- 2:16 PM Rae Lin: `GET /me`
- 2:20 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Register 3 at Store 03: 318 ms and a 7-second payment retry after a Wi-Fi roam" [S1:5]
- 4:00 PM Sol Park: Sol finds the cause: a stale DHCP reservation points register 3 at the old access point, so it roams onto the guest SSID.

### Sat, Apr 24, 2027

- 10:40 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:iroam}/comments` "Watched Sol remove the reservation at 10:05 on a shared screen. Register 3 then completed five $1 authorizations and five reversals, walking between both acc..."
- 10:42 AM Rae Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:iroam}`

### Sun, Apr 25, 2027

- 10:50 PM Imani Cole: Relay returns to Store 03 and certifies the last two runs after 38 minutes of retesting. [S1:5]

### Mon, Apr 26, 2027

- 9:28 AM Morgan Pike: `GET /me`
- 9:30 AM Morgan Pike: `GET /t/{org}/projects/{project:main}`
- 9:33 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items` "Store 03 observation: 90 minutes, six cameras, three registers, stock scanner"

### Wed, Apr 28, 2027

- 5:12 PM Pradeep Tathineni: `GET /me`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April: Store 03 night, supervised controller session, roaming fault, two retest visits, Store 02 completion" [S1:5]
- 5:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April: Store 02 freezer aisle access point, camera switch, label audit of 22 drops"
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chcap}/comments` "130.25 hours logged as of today against the 480 cap. Three stores are live. Four are not, and one of those four needs a landlord."

### Thu, Apr 29, 2027

- 10:17 AM Dana Voss: `GET /me`
- 10:20 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 10:23 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "Move Store 06 ahead of Store 04. The mall now wants Relay's insurance certificate before any overnight work and that will take weeks." [S1:4]

### Sat, May 1, 2027

- 7:01 AM Pradeep Tathineni: `GET /me`
- 7:05 AM Pradeep Tathineni: `POST /t/{org}/events` "Pradeep out sick" (workaround) Leave is for members of the organization. neon1's own absence is a plain calendar event that moves no task and warns nobody.. [S1:2]

### Mon, May 3, 2027

- 9:08 AM Rae Lin: `GET /me`
- 9:10 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 9:13 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:tc01}/comments` "Can any of this keep moving without Pradeep? Northline gave us one console slot and it expires Wednesday. If we lose it they said the next one is in June."
- 1:37 PM Dana Voss: `GET /me`
- 1:40 PM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 1:43 PM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:tc01}/comments` "No. Nobody Pradeep hands this to gets on the production network without my security review, and I do not have time to review anyone this week. The slot expires." [S1:8]

### Tue, May 4, 2027

- 10:30 AM Pradeep Tathineni: Still sick, Pradeep calls Imani: passive cable runs only at Store 06. No controller logins, no camera configuration, no terminal tests.

### Mon, May 10, 2027

- 9:17 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tray cover left open above the Store 06 stock room"
- 3:09 PM Rae Lin: `GET /me`
- 3:10 PM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 3:14 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:itray}/comments` "Imani's tech closed the tray cover at 2:40 and I checked the fire barrier with the store's own checklist. Then I collected both temporary site badges from th..." [S1:4]
- 3:16 PM Rae Lin: Two badges issued for ten days, handed back at a loading dock. **(gap)** Badge issue and revocation live in the access vendor's console. The project has Rae's sentence..
- 3:18 PM Rae Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:itray}`

### Tue, May 11, 2027

- 7:20 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 06 recorder dropped six camera streams in the thunderstorm" [S1:5]
- 7:27 PM Morgan Pike: `GET /me`
- 7:30 PM Morgan Pike: Morgan is covering Store 06 for a manager on leave. `GET /t/{org}/projects/{project:main}`
- 7:36 PM Morgan Pike: `POST /t/{org}/projects/{project:main}/items/{item:istorm}/comments` "Moved the recorder onto the spare switch. Four pictures back, two still black, the two over the stock room. I wrote a 12 minute camera gap in the paper log, ..."

### Wed, May 12, 2027

- 8:30 AM Sol Park: Sol finds water in the Store 06 riser and powers down the wet switch. He will not send the console log unredacted. [S1:4]
- 10:15 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:istorm}/comments` "The enclosure's moisture sensor did alert, at 6:31 last night, seventeen minutes before the switch died. Nobody gets those alerts. And the sensor only keeps ..."
- 10:18 AM Rae Lin: The alert that would have saved the switch went to a dashboard no one watches. **(gap)** No monitoring feed reaches the portal. Evidence is a phone photo taken before the sensor forgot.. [S1:5]
- 11:39 AM Pradeep Tathineni: `GET /me`
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 06 work is suspended until an electrician inspects the wet riser"

### Thu, May 13, 2027

- 1:57 PM Dana Voss: `GET /me`
- 2:00 PM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 2:03 PM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:kriser}/comments` "Electrician is booked for Tuesday May 18. The building owner wants our insurer's certificate before anyone goes in the shaft, I have asked the broker."

### Sat, May 15, 2027

- 7:26 AM Morgan Pike: `GET /me`
- 7:30 AM Morgan Pike: `GET /t/{org}/projects/{project:main}`
- 7:33 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items/{item:istorm}/comments` "Customers can check out fine. But with two cameras dark the cashiers are calling the stock room on a hand radio to ask if anyone is back there. That is our c..."

### Tue, May 18, 2027

- 3:00 PM Eli Ward: The electrician finds the riser insulation has failed. Dry-out and a new tray: $2,600 and ten days.
- 3:41 PM Pradeep Tathineni: `GET /me`
- 3:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 06 riser dry-out and replacement tray" [S1:3]

### Wed, May 19, 2027

- 9:13 AM Eli Ward: `GET /me`
- 9:15 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 9:18 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:priser}/comments` "Approved, $2,600, I signed the electrician's work order this morning. And no to the camera replacement he tried to add on. Same answer as February."

### Fri, May 21, 2027

- 5:27 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "May 10 to 21: Store 06 passive-run inspection, storm incident, riser isolation with Northline, Store 02 and 03 acceptance records" [S1:4]
- 5:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "May 10 to 21: Store 06 camera switch design, recorder move, six-stream verification on the spare switch"
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April 29 to May 21: Store 05 uplink design and failover analysis"
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April 29 to May 21: Store 07 terminal segment design, three register models"
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April 29 to May 21: port tracing at Stores 05, 06 and 07 against the provider drawings"

### Sat, May 22, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The hours will not cover seven stores" [S1:1]
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raise the cap from 480 to 520 hours"
- 3:17 PM Dana Voss: `GET /me`
- 3:20 PM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 3:23 PM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:ch520}/comments` "No to 520. I will not go back for more money twice in one quarter. Give me a reduced plan that finishes Stores 01, 02, 03 and 06 properly and parks the rest." [S1:7]
- 4:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ch520}`

### Mon, May 24, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause`
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reduced plan: finish Stores 01, 02 and 03, close Store 06 as is"
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:7]

### Tue, May 25, 2027

- 10:26 AM Eli Ward: `GET /me`
- 10:30 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 10:33 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:o5}/comments` "Declined. This leaves Store 06 with two dead cameras over the stock room. A reduced plan that does not restore the cameras we broke the uplink for is not a p..."
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:o5}`
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reduced plan: Stores 01, 02, 03 and 06 complete, camera restoration at 06 included" [S1:2]
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:6]

### Wed, May 26, 2027

- 9:10 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 9:13 AM Eli Ward: Eli signs the reduced plan. Because it replaces the decision he signed in January, the portal asks him to say why first. `POST /t/{org}/projects/{project:main}/items/{item:o6}/approve`
- 9:17 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:o6}/approve`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume` [S1:7]

### Fri, May 28, 2027

- 4:28 PM Pradeep Tathineni: `GET /me`
- 4:30 PM Pradeep Tathineni: Rae forwards Relay's $8,400 invoice to finance. It covers completed runs only and leaves out the Store 06 riser. `PATCH /t/{org}/projects/{project:main}/items/{item:pcab}`

### Tue, Jun 1, 2027

- 10:01 AM Pradeep Tathineni: `GET /me`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:3]
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`
- 2:19 PM Eli Ward: `GET /me`
- 2:20 PM Eli Ward: Eli tries the company card from his phone. The issuer refuses it, code 05, do not honor. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/pay` **(gap)** expected 200, got 503: Online payment isn't set up yet. Pay by check, Zelle, or bank transfer, as the invoice says.. [S1:3]

### Wed, Jun 2, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`
- 11:50 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 11:53 AM Eli Ward: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/dispute`

### Fri, Jun 4, 2027

- 4:06 PM Pradeep Tathineni: `GET /me`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:p2}/comments` "That line is not the electrician's work. It is the seven hours on May 11 and 12 isolating the wet switch with Northline and getting four streams back, which ..." [S1:4]
- 4:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 4:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:c2}/issue`

### Mon, Jun 7, 2027

- 9:16 AM Eli Ward: `GET /me`
- 9:20 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 9:23 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{invoice:p2}/comments` "OK. I remember the call. $250 credit accepted, sending the other $4,250 today."
- 10:09 AM Pradeep Tathineni: `GET /me`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/dispute/resolve` [S1:3]
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Thu, Jun 10, 2027

- 9:28 AM Pradeep Tathineni: `GET /me`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fire-stop sleeves and tray cover for Store 06, bought through Relay"
- 1:11 PM Eli Ward: `GET /me`
- 1:15 PM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 1:18 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:pfire}/agree`

### Fri, Jun 11, 2027

- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pfire}`
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/docs` "relay-cabling-receipt-firestop-materials.pdf"
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rcpt}/done?p={project:main}`
- 9:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:4]
- 9:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re}/issue`

### Thu, Jun 17, 2027

- 5:16 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "June 1 to 17: Store 06 camera switch after riser clearance, six streams verified, acceptance records for four stores"

### Fri, Jun 18, 2027

- 8:48 AM Dana Voss: `GET /me`
- 8:50 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 8:53 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "Bad news from the mall. Their lease renewal review is in October and they will not approve any new work at Store 04 before it. And the board wants to see tha..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting` [S1:2]

### Fri, Jun 25, 2027

- 4:58 PM Pradeep Tathineni: `GET /me`
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "June 18 to 25: handover drafts for Stores 01, 02, 03 and 06, diagrams, recovery steps"

### Mon, Jun 28, 2027

- 10:15 AM 1NEON: `JOB overdue`
- 11:02 AM Eli Ward: `GET /me`
- 11:05 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 11:08 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{invoice:re}/comments` "Saw the overdue notice for the $1,280. The check is in today's mail run. It was sitting on my desk under the electrician's invoice." [S1:3]

### Wed, Jun 30, 2027

- 2:16 PM Pradeep Tathineni: `GET /me`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re}/payments` (workaround) Eli emailed a photo of the check stub. Proof of payment is a note in the payment reference, not a file on the payment..

### Thu, Jul 1, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Final hours before the hold: Store 06 acceptance walk with Rae by video"

### Fri, Jul 2, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause` [S1:2]

### Mon, Jul 12, 2027

- 10:06 AM Dana Voss: `GET /me`
- 10:10 AM Dana Voss: `GET /t/{org}/projects/{project:main}`
- 10:13 AM Dana Voss: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "The board decides in October. Please hold Relay's slot if you can and do not end the project. I know what the agreement says about thirty days."

### Mon, Aug 2, 2027

- 9:29 AM Pradeep Tathineni: `GET /me`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/end-notice` [S1:2]

### Mon, Aug 9, 2027

- 1:17 PM Eli Ward: `GET /me`
- 1:20 PM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 1:23 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "Got the notice. The October board review is confirmed on the calendar, the 14th. Keep the agreement open until then. I am asking formally."

### Thu, Aug 12, 2027

- 9:40 AM Pradeep Tathineni: Pradeep decides not to end the project. The notice he sent ten days ago still shows as sent, with its clock running. **(gap)** An end notice can be sent and acted on. It cannot be withdrawn, so the withdrawal is a comment..
- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "I am withdrawing the intended ending. The project stays paused and stays open until Cinder & Reed gives a restart date or says there will not be one." [S1:6]

### Mon, Sep 6, 2027

- 10:39 AM Rae Lin: `GET /me`
- 10:40 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 10:44 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "A Store 05 cashier who left in August still has a working door badge" [S1:8]
- 12:10 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:ibadge}/comments` "The access vendor disabled the badge at 11:17. Their controller only exports 30 days of history, so I can prove the August 30 entry and nothing before it. Th..."
- 12:12 PM Rae Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:ibadge}`

### Sat, Oct 2, 2027

- 9:00 AM Dana Voss: Dana resigns from Cinder & Reed, twelve days before the board review. The HR announcement names no successor.

### Mon, Oct 4, 2027

- 9:17 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: HR asks neon1 by email to close Dana's portal access. She is the organization's only admin, and the portal refuses: an organization needs at least one. `PATCH /t/{org}/members/{user:dana}`
- 9:23 AM Pradeep Tathineni: Dana's account stays active after she has left the company, because closing it would leave no admin and HR has named no one else. **(gap)** The only way to close the last admin's access is to promote someone first. With no successor named, a former employee keeps a live admin login.. [S1:8]
- 1:11 PM Eli Ward: `GET /me`
- 1:15 PM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 1:18 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "Restart Store 04. I am the decision maker, it says so on the project. Dana leaving changes nothing."
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "I cannot restart on that. Your appointment came from Dana, HR's note says your interim authority ended with her, there is no sponsor, the mall has approved n..." (workaround) A decision maker's role has no end date and no link to who granted it. Pradeep checks authority by email with HR.. [S1:6]

### Tue, Oct 5, 2027

- 11:16 AM Rae Lin: `GET /me`
- 11:20 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 11:23 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:iphoto}/comments` "Found the access log PDF Dana mentioned in March on the shared drive. It has employee names on every row. I confirm it was never uploaded here. Deleting the ..."

### Tue, Oct 12, 2027

- 9:39 AM Eli Ward: `GET /me`
- 9:40 AM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 9:43 AM Eli Ward: `POST /t/{org}/projects/{project:main}/items` "Complete export of this project, and can the organization be erased afterwards" [S1:6]

### Wed, Oct 13, 2027

- 10:18 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `GET /t/{org}/export/history`

### Fri, Oct 15, 2027

- 2:06 PM Eli Ward: `GET /me`
- 2:10 PM Eli Ward: `GET /t/{org}/projects/{project:main}`
- 2:13 PM Eli Ward: `POST /t/{org}/projects/{project:main}/items/{item:rexp}/comments` "The export is enough for the board packet. I withdraw the erase request for now, they have not said no to a restart yet." [S1:6]
- 2:59 PM Pradeep Tathineni: `GET /me`
- 3:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rexp}/triage`

### Mon, Dec 6, 2027

- 9:07 AM Pradeep Tathineni: `GET /me`
- 9:10 AM Pradeep Tathineni: The board appoints Jules Mercado sponsor and decision maker on December 4. neon1 has to invite her, since no admin is left to do it. `POST /t/{org}/members/invite` [S1:5]
- 2:29 PM Jules Mercado: `GET /me`
- 2:30 PM Jules Mercado: Jules signs in from her laptop and reads eleven months of history in one sitting. `GET /t/{org}/projects/{project:main}`
- 2:38 PM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "I have read all of it. Before I authorize any field work I want a new outage forecast for Stores 04, 05 and 07 with dates I can put in front of store manager..."
- 3:02 PM Jules Mercado: Her first act as admin: closing Dana's login, sixty-five days after Dana left. `PATCH /t/{org}/members/{user:dana}`

### Tue, Dec 7, 2027

- 9:05 AM Jules Mercado: `PATCH /t/{org}/projects/{project:main}`
- 9:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restart: Stores 04, 05 and 07 on the February contractor price" [S1:4]
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 3:10 PM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 3:13 PM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:o7}/comments` "Declined. This leans on a contractor quote from February. I called Relay: that price is dead. I am not signing a plan whose biggest outside cost is a guess."
- 4:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:o7}`

### Wed, Dec 8, 2027

- 11:00 AM Imani Cole: Imani confirms the $8,400 quote lapsed in August. A new night-work estimate needs a fresh site survey. [S1:4]

### Fri, Dec 10, 2027

- 10:18 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restart: four sites, fresh contractor survey first"
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:6]

### Mon, Dec 13, 2027

- 9:27 AM Jules Mercado: `GET /me`
- 9:30 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:34 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:o8}/approve`
- 10:56 AM Pradeep Tathineni: `GET /me`
- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume` [S1:2]
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` [S1:2]

### Tue, Dec 14, 2027

- 10:05 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 10:08 AM Jules Mercado: `PUT /t/{org}/agreement/choices`
- 10:11 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:kmall}/comments` "One more thing for the file. I changed the naming answer from ask to no. The chain's name does not appear in anything public, case study or otherwise, and I ..."

### Wed, Dec 22, 2027

- 4:59 PM Pradeep Tathineni: `GET /me`
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "December 14 to 22: outage forecast for three stores, Store 04 route revision 3, Relay survey brief" [S1:4]

### Mon, Jan 10, 2028

- 9:07 AM Rae Lin: `GET /me`
- 9:10 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 9:14 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 04: last year's landlord approval is void" [S1:2]

### Tue, Jan 11, 2028

- 2:00 PM Terry Knox: Terry asks for proof that Relay's insurance names the mall. The certificate on file lists only Cinder & Reed.

### Wed, Jan 12, 2028

- 9:27 AM Rae Lin: `GET /me`
- 9:30 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:kmall2}/comments` "Terry will not look at the drawing until the insurance certificate names the mall as additional insured. I have asked Imani to ask her broker. This is the sa..."

### Fri, Jan 14, 2028

- 5:09 PM Pradeep Tathineni: `GET /me`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "January 3 to 14: Store 05 gateway and uplink configuration plan, Store 07 terminal VLAN plan" [S1:7]

### Wed, Jan 19, 2028

- 11:00 AM Imani Cole: Relay's broker sends an amended certificate. Terry clears the route for the night of February 2 and no other.
- 11:38 AM Rae Lin: `GET /me`
- 11:40 AM Rae Lin: `POST /t/{org}/docs` "relay-certificate-of-insurance-mall-named.pdf"
- 11:40 AM Rae Lin: `POST /t/{org}/docs/{doc:cert}/done?p={project:main}`
- 11:43 AM Rae Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:kmall2}` "Cleared by Terry Knox January 19 for route revision 3, the night of February 2 only, 11 pm to 3 am." (workaround) The approval is good for one drawing and one night. The constraint shows done, and nothing will reopen it when either changes..

### Thu, Jan 20, 2028

- 10:13 AM Pradeep Tathineni: `GET /me`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/events` "Store 04 night one: cable runs"

### Fri, Jan 28, 2028

- 5:16 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "January 17 to 28: Store 04 switch and access point design from the redacted backup, port plan"

### Wed, Feb 2, 2028

- 10:55 PM Imani Cole: Relay's crew reaches the mall. The security desk has no crew list. The first technician waits 47 minutes at the dock. [S1:4]

### Thu, Feb 3, 2028

- 8:19 AM Rae Lin: `GET /me`
- 8:20 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 8:24 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 04: five of six runs done, the sixth stops at a sealed fire compartment" [S1:5]
- 8:26 AM Rae Lin: Who was on the crew, when they arrived, and which runs were certified is in Imani's text messages. **(gap)** A night visit is a calendar event and a comment. Dispatch, arrival and per-run certification are outside the portal.. [S1:4]

### Sat, Feb 5, 2028

- 10:00 AM Sol Park: Sol sends the Store 04 switch backup with the shared secret redacted. The trunk port table is blank.

### Mon, Feb 7, 2028

- 1:26 PM Rae Lin: `GET /me`
- 1:30 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 04 switch: six ports in use, firmware 3.8"

### Fri, Feb 11, 2028

- 4:58 PM Pradeep Tathineni: `GET /me`
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "January 31 to February 11: Store 04 night one, compartment reroute drawing, switch configuration review"

### Sat, Feb 12, 2028

- 8:36 AM Morgan Pike: `GET /me`
- 8:40 AM Morgan Pike: Morgan is at Store 04 for a district managers' walk. `GET /t/{org}/projects/{project:main}`
- 8:44 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items` "Store 04 signal behind the refrigerated display"

### Tue, Feb 15, 2028

- 6:19 AM Rae Lin: `GET /me`
- 6:20 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 04 cutover: terminal retries rose to 9 percent, channel plan rolled back" [S1:5]

### Wed, Feb 16, 2028

- 10:07 AM Jules Mercado: `GET /me`
- 10:10 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 10:14 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:iretry}/comments` "Before the next overnight window I want a camera retention test at Store 04. The recorder console says 14 days. Our insurer's policy says 30. Somebody find o..."
- 11:26 AM Pradeep Tathineni: `GET /me`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 04 camera retention verified"

### Mon, Feb 21, 2028

- 9:03 AM Jules Mercado: `GET /me`
- 9:05 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:08 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:h7}/comments` "Insurer confirmed 30 days in writing and I have approved changing the recorder setting to 30. That is the setting. Proof that it actually holds 30 days comes..."

### Wed, Feb 23, 2028

- 10:50 PM Imani Cole: Relay returns for the rerouted sixth run. One technician is new and has not done the mall's site induction. Terry refuses the crew entry. [S1:4]

### Thu, Feb 24, 2028

- 8:28 AM Rae Lin: `GET /me`
- 8:30 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:icomp}/comments` "Second Store 04 night lost. New tech, no mall induction, turned away at the dock just before 11 pm. Imani says the induction is a 20 minute video he can do F..."

### Fri, Feb 25, 2028

- 5:11 PM Pradeep Tathineni: `GET /me`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "February 14 to 25: Store 04 cutover and rollback, channel plan rework for the refrigerated aisle, retention test plan"

### Wed, Mar 1, 2028

- 11:13 AM Rae Lin: `GET /me`
- 11:15 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 11:18 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:ibadge}/comments` "The Store 05 cashier's badge is back. It shows in this quarter's roster export as active. The access vendor restored a backup last week and it brought her ba..."
- 11:20 AM Rae Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:ibadge}` (workaround) A closed incident is reopened by setting its status back. Nothing records that it recurred or links the second occurrence to the first..

### Fri, Mar 3, 2028

- 4:58 PM Pradeep Tathineni: `GET /me`
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "February 28 to March 3: Store 04 third night after induction, sixth run certified, terminals retested at under 1 percent retries"
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 04 acceptance record"

### Sat, Mar 4, 2028

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chcap}/comments` "446.5 hours logged. What is left, Store 05's uplink, Store 07's cutover and the tests, forecasts 38 hours. That would end around 484 against a cap of 480, so..." [S1:1]

### Thu, Mar 9, 2028

- 8:58 AM Jules Mercado: `GET /me`
- 9:00 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:03 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:rwin3}/comments` "No network work at any store from March 13 to 26, it is the spring promotion and every lane is open late. Store 05 moves to March 28. Store 07 moves to April..."

### Tue, Mar 28, 2028

- 10:40 PM Imani Cole: Store 05's uplink is replaced. The ISP's planned maintenance starts three hours early and drops the primary circuit in the middle of the test.

### Wed, Mar 29, 2028

- 7:08 AM Rae Lin: `GET /me`
- 7:10 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 05 failover on the production router: 41 seconds" [S1:5]
- 7:13 AM Rae Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:klte}`

### Fri, Mar 31, 2028

- 4:57 PM Pradeep Tathineni: `GET /me`
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "March 27 to 31: Store 05 uplink night, failover during the ISP outage, acceptance record"

### Wed, Apr 12, 2028

- 10:49 PM Rae Lin: `GET /me`
- 10:50 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 07: card terminals get no address after the VLAN change" [S1:5]

### Thu, Apr 13, 2028

- 9:30 AM Sol Park: Sol finds an old DHCP reservation on the ISP gateway still bound to terminal 2's address. He removes it under Northline's account.

### Fri, Apr 14, 2028

- 2:20 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:idhcp}/comments` "Retested all three after Sol's change. Terminals 1 and 3 pass. Terminal 2 gets an address now but takes 11 seconds to reconnect after it roams. Store is trad..."
- 5:29 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April 10 to 14: Store 07 cutover night, DHCP fault with Northline, two retests"

### Mon, Apr 17, 2028

- 11:07 AM Pradeep Tathineni: `GET /me`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 07 switch runs an unsupported firmware branch"

### Wed, Apr 19, 2028

- 9:39 AM Jules Mercado: `GET /me`
- 9:40 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:43 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:rfw7}/comments` "Approved: buy the firmware support. Declined: the second ISP circuit Northline's quote slipped in. That is outside what I signed and I am not discussing it u..."

### Sat, Apr 22, 2028

- 10:00 AM Sol Park: Northline's billing contact says the support SKU is discontinued and offers a replacement license for $1,900 more.

### Mon, Apr 24, 2028

- 1:09 PM Jules Mercado: `GET /me`
- 1:10 PM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 1:13 PM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:rfw7}/comments` "Rejected. Their $1,900 replacement license stops firmware updates in August. I would be paying extra for four months. Find one that covers the hardware we ac..."

### Wed, Apr 26, 2028

- 3:00 PM Sol Park: Sol obtains a two-year support quote direct from the manufacturer: $2,250, covering the installed model.
- 3:39 PM Pradeep Tathineni: `GET /me`
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Manufacturer support for the Store 07 switch, two years"

### Fri, Apr 28, 2028

- 10:17 AM Jules Mercado: `GET /me`
- 10:20 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 10:23 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:psup}/comments` "Approved at $2,250. Rae, do not take anyone's word for it: confirm the license shows on our vendor account, in our name."

### Wed, May 3, 2028

- 11:26 AM Rae Lin: `GET /me`
- 11:30 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 11:33 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:psup}/comments` "License is active on the Cinder & Reed vendor account through April 30, 2030. I saw it myself. Lifecycle spreadsheet updated, and yes it is still a spreadsheet."
- 12:59 PM Pradeep Tathineni: `GET /me`
- 1:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:psup}`
- 1:02 PM Pradeep Tathineni: Firmware end dates, support entitlements and renewal dates for seven stores are in Rae's spreadsheet. **(gap)** Assets have no lifecycle fields. Nothing in the portal will say in 2030 that this license is about to lapse..

### Mon, May 8, 2028

- 9:00 AM Eli Ward: Eli resigns, a month before final acceptance.
- 10:14 AM Jules Mercado: `GET /me`
- 10:15 AM Jules Mercado: `PATCH /t/{org}/members/{user:eli}`
- 10:18 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:chcap}/comments` "Eli has left the company as of today and his access is closed. I remain the decision maker. Please reissue the handover list with my name where his was."

### Wed, May 10, 2028

- 4:28 PM Pradeep Tathineni: `GET /me`
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April 17 to May 10: firmware update at Store 07, terminal 2 roaming retest (partial), handover set revision"
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chcap}/comments` "474.75 hours logged. 5.25 remain under the cap. A full Store 07 retest, three registers and six cameras under load, cannot be done in 5.25 hours."
- 4:54 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sixteen hours for the Store 07 retest: cap rises from 480 to 496" [S1:7]

### Thu, May 11, 2028

- 9:18 AM Jules Mercado: `GET /me`
- 9:20 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:23 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:ch496}/approve-change`

### Fri, May 12, 2028

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/issue`

### Fri, May 26, 2028

- 11:19 AM Pradeep Tathineni: `GET /me`
- 11:20 AM Pradeep Tathineni: Jules pays on the due date and asks Rae to schedule the final test. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/payments`

### Thu, Jun 1, 2028

- 8:57 AM Pradeep Tathineni: `GET /me`
- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Jun 2, 2028

- 7:29 AM Rae Lin: `GET /me`
- 7:30 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items` "Store 07 retest: three registers and six cameras pass" [S1:5]
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store 07 retest night and write-up"
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Final handover set assembled"
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ch496}/comments` "492 hours logged against the 496 cap, and I am stopping there. A second independent failover run at Store 05 would take about six hours and a new overnight w..."

### Mon, Jun 5, 2028

- 9:11 AM Jules Mercado: `GET /me`
- 9:15 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:18 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:klte2}/comments` "I would like a second failover run at Store 05 before I sign. One run during somebody else's outage is thin evidence."
- 10:59 AM Pradeep Tathineni: `GET /me`
- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:klte2}/comments` "It is thin, and I would rather say so than dress it up. A second run needs a priced change and a night the store agrees to. The one result we have is real, u..."

### Tue, Jun 6, 2028

- 10:05 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 10:08 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:klte2}/comments` "Then I decline the second run. I accept the 41 second result with the caveat written exactly as you put it: one run, during an ISP outage. Put that sentence ..."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Jun 9, 2028

- 8:56 AM Pradeep Tathineni: `GET /me`
- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/docs` "cinder-reed-handover-set-diagrams-tests-recovery.pdf"
- 9:06 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:hset}/done?p={project:main}`
- 9:09 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:09 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:11 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 9:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 9:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 9:16 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 9:17 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover` [S1:8]
- 10:13 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:16 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` (workaround) The drafted final invoice is rewritten by hand to show 492 hours less the deposit and three progress invoices. The draft's own arithmetic does not show that trail..
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Mon, Jun 12, 2028

- 9:26 AM Jules Mercado: `GET /me`
- 9:30 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:34 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/dispute` [S1:3]
- 2:09 PM Rae Lin: `GET /me`
- 2:10 PM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 2:13 PM Rae Lin: `POST /t/{org}/docs` "store-04-retest-summary-corrected-page-3.pdf"
- 2:14 PM Rae Lin: `POST /t/{org}/docs/{doc:ch5}/done?p={project:main}`
- 2:17 PM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:icomp}/comments` "Channel 5 was recording the whole time. It is in the recorder, it just was not in the summary PDF. I have uploaded a corrected page 3: a table of channels an..."

### Tue, Jun 13, 2028

- 10:16 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:fin}/comments` "The omission is mine, I built the summary. I will credit $300 for the report error. The other $900 of that line is the retest itself, which was done and passed."
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:c3}/issue`
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/dispute/resolve`

### Wed, Jun 14, 2028

- 3:30 PM Pradeep Tathineni: Jules sends $18,100. She tells Pradeep the other $16,980 waits until the insurer's retention evidence is in. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:fin}/comments` "Thank you for the $18,100. On the rest I have to be straightforward: the agreement does not tie payment to acceptance of a handover step. $16,980 is due June..."

### Fri, Jun 16, 2028

- 10:04 AM Jules Mercado: `GET /me`
- 10:05 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 10:07 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:h1}/accept`
- 10:09 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:h2}/accept`
- 10:11 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:h3}/accept`
- 10:13 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:h4}/accept`
- 10:15 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:h5}/accept`
- 10:17 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:h6}/accept`
- 10:20 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:h7}/comments` "Six steps accepted. This seventh one stays open. I will sign it when I hold an export that reaches back 30 days and the insurer's letter, and not before."

### Tue, Jun 20, 2028

- 6:36 AM Morgan Pike: `GET /me`
- 6:40 AM Morgan Pike: `POST /t/{org}/projects/{project:main}/items` "Store 03 register 2 takes 16 seconds to come back after the nightly reboot" [S1:5]

### Wed, Jun 21, 2028

- 8:28 AM Rae Lin: `GET /me`
- 8:30 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 8:34 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:ireb}/comments` "Reproduced it at 3 am. Northline's scheduled reboot brings the controller up before its DHCP reservation service is ready, so register 2 asks for an address ..."

### Fri, Jun 23, 2028

- 3:00 PM Sol Park: Sol moves the reboot to 2:30 am and delays the controller start until the reservation service answers.

### Sat, Jun 24, 2028

- 8:08 AM Rae Lin: `GET /me`
- 8:10 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:ireb}/comments` "Watched three restarts overnight after Sol's change. Register 2 came back in 7, 12 and 19 seconds. The 19 worries me a little but all three are inside what t..."
- 9:56 AM Pradeep Tathineni: `GET /me`
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Defect inside the 30-day period: Store 03 register 2 recovery after controller reboot, diagnosis with Rae and Northline"
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ireb}`

### Wed, Jul 5, 2028

- 10:15 AM 1NEON: `JOB overdue`

### Tue, Jul 11, 2028

- 9:16 AM Jules Mercado: `GET /me`
- 9:20 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:23 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items` "Store 07 terminal 2 is dropping again"

### Wed, Jul 12, 2028

- 9:09 AM Pradeep Tathineni: `GET /me`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rt7}/triage`
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects` "Store 07 terminal 2 drops after a processor firmware patch"
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/quote` "Diagnose and correct terminal 2 on the patched firmware"
- 2:00 PM Jules Mercado: `GET /t/{org}/projects/{project:fix}`
- 2:02 PM Jules Mercado: `GET /t/{org}/billing/method`
- 2:03 PM Jules Mercado: Saving a card normally opens Stripe's hosted page; a replay can't drive it, so dev's stand-in saves Stripe's test card. `POST /t/{org}/dev/pay-method` **(gap)** expected 200, got 404.
- 2:03 PM Jules Mercado: `POST /t/{org}/projects/{project:fix}/items/{item:qfix}/approve`

### Thu, Jul 13, 2028

- 4:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/items` "Terminal 2 roaming threshold reset after the processor patch; ten test authorizations with Rae"
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/invoices`
- 4:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/invoices/{invoice:qf}/issue` **(gap)** not recorded: payment.received.

### Mon, Jul 17, 2028

- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care: ten hours, used across Store 03 follow-ups and the Store 08 opening" (workaround) The retainer belongs to this project. Hours spent on Store 08 are logged here under a title that says so, because Store 08 has no project to log them on.. [S1:6]
- 1:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:r1}/issue`

### Wed, Jul 19, 2028

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:r1}/payments`

### Tue, Aug 1, 2028

- 9:15 AM Eli Ward: Eli, now consulting for the Store 08 fit-out, emails Pradeep asking to use two of the care hours there. His portal account was closed in May.
- 10:29 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Eli asked by email to draw two care hours for Store 08. He no longer works for Cinder & Reed and cannot direct this retainer. Jules, the hours are yours to a..."

### Wed, Aug 2, 2028

- 9:07 AM Jules Mercado: `GET /me`
- 9:10 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:13 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Use the two hours at Store 08, on my instruction, not his. And tell him to send requests through me."

### Fri, Aug 18, 2028

- 3:56 PM Pradeep Tathineni: `GET /me`
- 4:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care: Store 03 register 2 follow-up (4 hours) and Store 08 uplink review (2 hours)"

### Wed, Sep 13, 2028

- 9:58 AM Pradeep Tathineni: `GET /me`
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:r2}/issue`

### Fri, Sep 15, 2028

- 1:12 PM Pradeep Tathineni: `GET /me`
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:r2}/payments`

### Fri, Sep 29, 2028

- 3:59 PM Pradeep Tathineni: `GET /me`
- 4:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care: Store 08 opening week, gateway and payment segment checks"

### Fri, Oct 20, 2028

- 2:57 PM Pradeep Tathineni: `GET /me`
- 3:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care: final four hours, Store 03 switch firmware and Store 08 camera uplink"
- 4:09 PM Jules Mercado: `GET /me`
- 4:10 PM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 4:13 PM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "All twenty hours are used. I am not renewing: our new provider starts November 1 and takes over the monthly checks. Send me the closeout report when it is re..."

### Mon, Oct 23, 2028

- 9:18 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:care}` "Two blocks of ten hours, both paid, all twenty used by October 20. Not renewed at Jules's request."

### Tue, Nov 14, 2028

- 10:26 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:fin}/comments` "$16,980 of the final invoice has been overdue since June 24. I have not paused or ended anything over it because the work is finished and accepted. I am aski..."

### Wed, Nov 15, 2028

- 9:38 AM Jules Mercado: `GET /me`
- 9:40 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:43 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{invoice:fin}/comments` "You will have it when I have the ISP's diagnostic export for Store 05 and the insurer's retention letter. I know that is not what the agreement says. It is w..."

### Tue, Dec 19, 2028

- 9:57 AM Pradeep Tathineni: `GET /me`
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Dec 20, 2028

- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Closeout: seven stores live, 492 hours, one step and one balance open" [S1:1]

### Sun, Feb 11, 2029

- 8:00 AM 1NEON: Fifty-three days since anyone at Cinder & Reed signed in or neon1 changed anything. `JOB dormant` **(gap)** no email to jules. [S1:2]

### Sun, Feb 18, 2029

- 8:10 AM 1NEON: `JOB dormant` **(gap)** not recorded: access.suspended.

### Tue, Feb 20, 2029

- 9:30 AM Jules Mercado: Jules returns from two weeks of travel and signs in as usual. `GET /me`
- 9:34 AM Jules Mercado: `GET /t/{org}/export/history`

### Wed, Feb 21, 2029

- 10:15 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:rexp}/comments` "The export manifest still lists Relay's receipt as unavailable, failed virus scan. That receipt supports a $1,280 invoice I paid. I need the receipt, not a l..."
- 2:27 PM Pradeep Tathineni: `GET /me`
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/docs` "relay-cabling-receipt-firestop-materials-rescan.pdf" (workaround) A file that failed scanning cannot be re-scanned or replaced in place. Pradeep uploads a fresh copy from Relay as a new file..
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rcpt2}/done?p={project:main}`

### Thu, Feb 22, 2029

- 9:20 AM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 9:23 AM Jules Mercado: `POST /t/{org}/projects/{project:main}/items` "Delete the old Store 05 diagnostic copy in the ISP's portal"

### Tue, Feb 27, 2029

- 11:08 AM Rae Lin: `GET /me`
- 11:10 AM Rae Lin: `GET /t/{org}/projects/{project:main}`
- 11:13 AM Rae Lin: `POST /t/{org}/projects/{project:main}/items/{item:risp}/comments` "The ISP confirms the diagnostic copy is deleted, reference DX-88104. I am giving you the reference number only. I did not attach their confirmation because i..."
- 12:57 PM Pradeep Tathineni: `GET /me`
- 1:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:risp}/triage`

### Thu, Mar 1, 2029

- 10:20 AM Pradeep Tathineni: With the ISP export and the insurer's letter in hand, Jules wires the last $16,980, 250 days after it was due. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments` [S1:3]
- 11:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:fin}/comments` "Received, and the books close. Labor $71,340 for 492 hours, plus $1,280 at cost: $72,620 invoiced. Credits $1,050. Collected $71,570. Two care blocks of $1,4..." [S1:3]
- 1:27 PM Jules Mercado: `GET /me`
- 1:30 PM Jules Mercado: `GET /t/{org}/projects/{project:main}`
- 1:33 PM Jules Mercado: `POST /t/{org}/projects/{project:main}/items/{item:h7}/accept`
- 3:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
