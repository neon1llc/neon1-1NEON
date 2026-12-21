# NET-E03: A packaging distributor leaves a provider that won't hand over its own network

Sebago Packaging Supply (104 staff, 55 PC users, 3 sites), network systems, simple, established workflow, 2027-04-12 to 2027-10-29.

A Maine packaging distributor waits four days on a ticket for dead warehouse scanners and learns its provider of 21 years keeps the diagram and every admin login. Three weeks before the renewal notice date, the operations manager signs up free to compare providers. Pradeep walks both buildings, proposes a takeover with a staged switch and wireless refresh, and the president signs. Cutover, a stubborn circuit transfer, two build weekends, a change order, handover and a monthly care plan follow.

Replay: 150 events, 144 calls. 139 native, 2 workaround, 3 gap, 6 outside 1NEON. 10 access events missing.

Access records: 1. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Colleen Pelletier, Operations Manager | admin | sponsor, tech_contact | At her desk in the Cumberland Street office 6:45 to 3:30, Monday to Friday. Writes short, direct sentences and keeps a list of what Casco Bay owes her. Away Aug 9 to 13. |
| Ray Cormier, President | admin | decision_maker | Second-generation owner, phone only. Reads before 6:30 in the morning and after 8 at night, on the plant floor in between. Travelling to a supplier trade show in Atlanta April 26 to 29. |
| Marcel Gagnon, Warehouse and Facilities Supervisor | editor | tech_contact, process_owner | On the Warren Avenue dock 5:30 to 2:00, Monday to Friday, at the dock PC or a rugged tablet. Writes times and counts, never opinions. |
| Dawn Rioux, Accounts Payable | viewer | stakeholder | At her desk 8 to 4:30, Monday to Friday. Pays vendors by ACH on the Friday run and needs a purchase order number on every invoice. |
| Dennis Ouellette, Account Manager, Casco Bay Computer Services | outside 1NEON | incumbent_vendor | Sebago's provider since 2006. Answers by phone, never in writing, and says the portal has what Sebago needs. |
| Gil Dumont, Owner, Northern Lights Cabling | outside 1NEON | cabling_contractor | Low-voltage contractor with a two-person crew. Quotes by text photo, works weekends for the dock, bills Sebago directly. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Answers a free account's chat on weekday evenings from his own laptop. Says plainly what a limit is and what the ways around it cost. |

## Sources

- **S1** [PCG IT, managed service provider case study](https://pcgit.com/portfolio-item/resolving-it-inefficiences-improving-network-reliability/) (small)
  1. "Slow responses to user tickets"
  2. "Excessive tech turnover"
  3. "No ownership of their network from the MSP"
  4. "They had been with their current managed service provider (MSP) for over 20 years."
  5. "we worked closely with the client's current MSP for the needed documentation and to create a cutover date."
  6. "We also drafted a detailed roadmap so the client would know what to expect."
  7. "we invested 60 to 90 days to get to know the client's workflows and their corporate culture."
  8. "Replacing aging switches that were at the end of their life with no support"
  9. "Improving the wireless in both buildings"

## Log

### Mon, Apr 12, 2027

- 9:44 AM Colleen Pelletier: The ticket Marcel opened Thursday at 6:12 for the dead dock scanners gets its first answer from Casco Bay at 9:40 this morning, four days later. Colleen is already at her desk. [S1:1]
- 12:07 PM Colleen Pelletier: A lunch call with Dennis ends with the news that a third technician since January starts on the 19th. Colleen takes a tip from the packaging distributors' group and signs up for a free account. `POST /auth/signup` "Colleen Pelletier" [S1:2]
- 12:12 PM Colleen Pelletier: `GET /me`
- 12:33 PM Colleen Pelletier: `POST /t/{org}/projects` "Compare providers before the July 1 renewal" [S1:3]
- 12:51 PM Colleen Pelletier: `POST /t/{org}/projects/{project:main}/items` "Slow answers, a new technician every few months, and no diagram of our own network"
- 1:36 PM Colleen Pelletier: `POST /t/{org}/members/invite`
- 8:38 PM Pradeep Tathineni: `GET /me`
- 8:42 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`

### Tue, Apr 13, 2027

- 6:02 AM Marcel Gagnon: Marcel opens the invitation on the dock PC after the first trailer is unloaded. `GET /me`
- 6:14 AM Marcel Gagnon: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Scanners drop at the far end of aisles 9 through 14 and by door 4. Thursday's ticket sat from 6:12 until Monday 9:40. I counted seven separate dropouts in Ma..." [S1:1]
- 6:51 AM Colleen Pelletier: `GET /me`
- 7:03 AM Colleen Pelletier: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Our agreement with Casco Bay renews July 1 for twelve months unless we give written notice 60 days before, which makes the deadline Friday April 30. We have ..." [S1:4]
- 7:19 AM Colleen Pelletier: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I asked Dennis on Monday for a network diagram and the admin logins for the switches and the firewall. He said those stay in Casco Bay's portal and we can 'r..." [S1:3]

### Wed, Apr 14, 2027

- 6:22 AM Ray Cormier: Ray reads the invitation on his phone with his coffee, before the plant walk. `GET /me`
- 6:31 AM Ray Cormier: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Colleen told me about the four days. Twenty-one years with one outfit and I can't tell you what we own. What has to be decided, and by when?" [S1:4]
- 7:48 PM Pradeep Tathineni: `GET /me`
- 7:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 7:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What do you own, and what does Casco Bay hold?"
- 8:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thursday at 7 works. Ray, the one date that matters is April 30, so I'll have a written comparison to you by the 21st. Colleen, please ask Dennis in an email..."

### Thu, Apr 15, 2027

- 4:18 PM Pradeep Tathineni: `GET /me`
- 4:26 PM Pradeep Tathineni: Pradeep and Marcel spend 7 to 9:30 in the Warren Avenue closet and on the dock, then Colleen walks him through the office: switches with dead fans, consumer routers acting as access points. `POST /t/{org}/projects/{project:main}/items` "Warren Avenue closet: four SG300 switches and two unmanaged boxes" [S1:8]
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cumberland Street office: two switches and three consumer access points" [S1:9]
- 4:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who holds what: circuit, firewall, registrar, wireless admin" [S1:3]
- 8:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Walked both buildings. The scanner trouble at the dock is real coverage, one access point where there should be six, on top of switches with no support. Noth..."
- 8:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Apr 16, 2027

- 12:05 PM Colleen Pelletier: Dennis answers Colleen's email with a one-page PDF: circuit speed and public IP. No diagram, no logins, and a line that credentials are 'available through our portal to active clients'. `GET /me` [S1:3]
- 12:14 PM Colleen Pelletier: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "That PDF is everything Dennis sent. He says logins are for 'active clients', which is what we have been for 21 years. I'm not sure what that tells us about w..."

### Tue, Apr 20, 2027

- 7:04 PM Pradeep Tathineni: `GET /me`
- 7:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Switches are cut over on Sundays only, never while the dock is loading"
- 7:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sebago holds every account, circuit and login by the cutover date" [S1:3]
- 7:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Take over from Casco Bay on July 1, then replace the switches and fix the wireless in both buildings" [S1:6]
- 7:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Take over on July 1 and run the network as it is for 90 days, then decide"
- 8:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Renew with Casco Bay and write what you need into a service schedule" [S1:4]
- 8:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:21 PM Pradeep Tathineni: `POST /t/{org}/docs` "sebago-network-roadmap-v1.pdf" [S1:6]
- 8:22 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:road}/done?p={project:main}`
- 8:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Wed, Apr 21, 2027

- 6:44 AM Colleen Pelletier: `GET /me`
- 7:06 AM Colleen Pelletier: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Ray and I read all three last night. His question, and mine: is the $1,350 a month on top of the $11,760, and does the $3,800 for cabling go to you or straig..."
- 7:36 PM Pradeep Tathineni: `GET /me`
- 7:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Yes, the $1,350 a month is on top, and it is not in A, B or C's price. The $11,760 is one fixed price for the takeover and two stages. Care is what covers wa..."

### Thu, Apr 22, 2027

- 6:12 AM Ray Cormier: `GET /me`
- 6:19 AM Ray Cormier: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I'm for A. I fly to Atlanta Monday for the supplier show and the notice date is Friday. Can I sign Monday before I leave and still make the 30th?"
- 4:54 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: Colleen phones Pradeep from the supply closet at 3:40. Ray is for A, she wants to know who signs and what gets billed first, and she does not want Casco Bay to hear anything until it is settled. `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Wait for Ray's signature Monday, then send the notice that day by email and certified mail so Casco Bay has it before April 30. Ray signs the service agreeme..."
- 5:07 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 5:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Apr 23, 2027

- 6:41 AM Colleen Pelletier: `GET /me`
- 6:47 AM Colleen Pelletier: A free account only lets her invite editors, so Ray joined as one. Now that Sebago is a client she makes him an admin before Monday, so he can sign. `PATCH /t/{org}/members/{user:ray}` (workaround) A free account can't invite an admin, so the president joined as an editor and had to be raised after the account became a client..
- 4:12 PM Pradeep Tathineni: `GET /me`
- 4:19 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I corrected the 'if it stops early' line on A. My first amounts added up to $10,560, not $11,760. Nothing else about the option changed."
- 4:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walk-through of both buildings, asset notes, pricing, three options and the roadmap"

### Mon, Apr 26, 2027

- 6:02 AM Ray Cormier: `GET /me`
- 6:06 AM Ray Cormier: `GET /t/{org}/agreement`
- 6:14 AM Ray Cormier: `POST /t/{org}/agreement/sign`
- 6:20 AM Ray Cormier: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve` (workaround) Ray is told the option changed after it was issued, and can't sign until Pradeep issues the next revision; his flight leaves at 9 and the notice is due Friday..
- 6:24 AM Ray Cormier: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "It won't let me approve. It says the option changed after it was issued. I leave for the airport at 7:45 and land at 11, so someone needs to tell me what to do." **(gap)** no email to op.
- 7:21 AM Pradeep Tathineni: `GET /me`
- 7:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 7:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Ray, that was my mistake. I fixed a line after I had issued the proposal and didn't issue it again. Revision 2 is up now and you can approve it from your pho..." **(gap)** no email to ray.
- 8:04 AM Ray Cormier: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 8:16 AM Ray Cormier: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Signed at the gate. Colleen, send the notice today. I'm in the show hall Tuesday and Wednesday and I'll check my phone between booths."
- 8:41 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Tue, Apr 27, 2027

- 6:52 AM Colleen Pelletier: `GET /me`
- 7:14 AM Colleen Pelletier: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Notice of non-renewal went to Dennis by email at 6:58 this morning, and the certified letter goes out with the 10:30 mail. The receipt is on the white form o..." [S1:4]
- 7:31 AM Colleen Pelletier: `POST /t/{org}/members/invite`
- 1:35 PM Dennis Ouellette: Dennis phones Colleen at 1:30 and offers ten percent off to stay another year, with 'a dedicated technician this time'. She says it is decided and asks again for the diagram and logins. [S1:2]

### Wed, Apr 28, 2027

- 8:31 AM Dawn Rioux: Dawn opens her invitation between the morning mail and the payables batch. `GET /me`
- 8:44 AM Dawn Rioux: `POST /t/{org}/projects/{project:main}/items/{invoice:dep}/comments` "I can pay this on the May 7 ACH run once I have a W-9 and a letter with your bank details. Colleen gave me PO 7741 in the hall. Please put it on any invoice ..."

### Mon, May 10, 2027

- 9:22 AM Pradeep Tathineni: `GET /me`
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Casco Bay hands over the diagram, the switch and firewall configurations, and the license list" [S1:5]
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the internet circuit, the firewall contract and the domain into Sebago's name" [S1:3]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover: Casco Bay's last day June 30, neon1's first July 1" [S1:5]
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Casco Bay releases the firewall configuration or the circuit late"

### Mon, May 24, 2027

- 10:41 AM Colleen Pelletier: `GET /me`
- 10:52 AM Colleen Pelletier: At 10:20 Dennis emails a folder: a drawing dated 2016, configurations for two of Warren Avenue's four switches, and nothing on the firewall. `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Dennis sent a folder ten days after the date he gave me. There's a network drawing dated 2016, configurations for two of Warren Avenue's four switches, and n..." [S1:5]
- 7:31 PM Pradeep Tathineni: `GET /me`
- 7:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "It's a start, not a handover. The drawing shows three switches in the Warren closet and you have four, so it predates the last one. I've written to Dennis an..."

### Tue, Jun 1, 2027

- 10:30 AM Pradeep Tathineni: Twenty minutes with Dennis and Colleen on the phone: Casco Bay's last day is Wednesday June 30, neon1's first is Thursday July 1, and the logins change hands at 5:30 that evening. [S1:5]

### Wed, Jun 9, 2027

- 1:31 PM Marcel Gagnon: `GET /me`
- 1:36 PM Marcel Gagnon: `POST /t/{org}/projects/{project:main}/items` "Warren Avenue network down 22 minutes during the afternoon pick" [S1:2]

### Wed, Jun 30, 2027

- 5:29 PM Pradeep Tathineni: `GET /me`
- 8:21 PM Pradeep Tathineni: The dock closes at 5:30 and Pradeep changes the firewall and switch logins with Casco Bay's technician on the phone. Four label printers at the dock office have static addresses in Casco Bay's range. `POST /t/{org}/projects/{project:main}/items` "Cutover evening: new logins on the firewall and four switches, wireless and DHCP checked, four dock label printers re-addressed, monitoring pointed at neon1"
- 8:27 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cut}`
- 8:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cut}/comments` "Done by 8:10. The firewall and every switch are on logins that Colleen and Ray hold, and Casco Bay's access is closed. The four label printers at the dock of..."

### Thu, Jul 1, 2027

- 7:09 AM Pradeep Tathineni: `GET /me`
- 7:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Network care plan from July 1"
- 7:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 7:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:jul}/issue`

### Thu, Jul 15, 2027

- 6:51 AM Colleen Pelletier: `GET /me`
- 6:58 AM Colleen Pelletier: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}` "Casco Bay's letter of agency was signed on the 6th, and Spectrum moved the circuit and the firewall support contract to Sebago on July 14. Our name is on bot..." [S1:3]

### Mon, Aug 2, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:jul}/payments`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:aug}/issue`

### Wed, Aug 18, 2027

- 10:05 AM 1NEON: Colleen was away August 9 to 13, and the August invoice email sat unopened in her inbox. Dawn never saw it, and it passes its due date on the 17th. `JOB overdue`

### Mon, Aug 23, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:aug}/payments`

### Wed, Aug 25, 2027

- 2:30 PM Pradeep Tathineni: Sixty days in, Ray, Colleen and Marcel sit with Pradeep in the Cumberland Street conference room for the roadmap review. Ray picks Warren Avenue first, on Sunday September 12. [S1:7]

### Wed, Sep 1, 2027

- 8:41 AM Pradeep Tathineni: `GET /me`
- 8:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:sep}/issue`

### Sun, Sep 12, 2027

- 6:08 AM Pradeep Tathineni: `GET /me`
- 6:15 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 6:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:p1}`
- 4:25 PM Pradeep Tathineni: Sunday 6 to 3:40 with Marcel on site: Gil's crew pulls the last six drops, Pradeep swaps the four SG300s for two 48-port switches and hangs six access points. The uplink needs two SFP modules. `POST /t/{org}/projects/{project:main}/items/{item:p1}/comments` "Warren Avenue is cut over. The pallet came September 2 with eight of the ten access point boxes, and the other two for Cumberland Street are backordered to t..." [S1:9]
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Warren Avenue Sunday: two 48-port switches, six access points, uplink, then every scanner and label printer re-tested against Marcel's list"

### Mon, Sep 13, 2027

- 6:30 AM Marcel Gagnon: `GET /me`
- 6:41 AM Marcel Gagnon: `POST /t/{org}/projects/{project:main}/items/{item:p1}/comments` "First pick wave on the new wireless, 6:00 to 1:40, and not one scanner dropped. Aisles 9 to 14 and door 4 all held. One label printer in the dock office prin..." [S1:9]

### Mon, Oct 4, 2027

- 10:20 AM Gil Dumont: Gil's crew checks the Cumberland Street ceilings and finds five dead drops, in the east sales area and the conference room. He texts Pradeep a photo and a price of $960 for new runs.
- 4:41 PM Pradeep Tathineni: `GET /me`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:sep}/payments`
- 4:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Five dead cable drops in the east sales area and the conference room"

### Wed, Oct 6, 2027

- 6:40 AM Ray Cormier: `GET /me`
- 6:46 AM Ray Cormier: `POST /t/{org}/projects/{project:main}/items/{item:chg}/approve-change`

### Sun, Oct 17, 2027

- 6:12 AM Pradeep Tathineni: `GET /me`
- 4:18 PM Pradeep Tathineni: Sunday in the office: Gil's crew pulls five runs by 10, Pradeep replaces the two closet switches and hangs four access points, and every desk and the conference room are tested by 3:50. [S1:9]

### Mon, Oct 18, 2027

- 6:50 AM Colleen Pelletier: `GET /me`
- 7:02 AM Colleen Pelletier: `POST /t/{org}/projects/{project:main}/items/{item:chg}/comments` "The east sales area has full bars for the first time since I started here. Every ticket I've sent since July 1 got an answer inside half an hour, which I wou..." [S1:1]

### Tue, Oct 19, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:09 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:scan}`
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/docs` "sebago-network-diagram-and-runbook-v3.pdf" [S1:6]
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:diagram}/done?p={project:main}`
- 9:26 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:28 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}` "The circuit and firewall contract moved to Sebago on July 14, the domain on June 22, and the wireless dashboard and license portal are Sebago accounts with R..." [S1:3]
- 9:31 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}` "Ray and Colleen hold owner logins on the firewall, the switches and the wireless dashboard, kept in Sebago's password manager. My login is a named admin that..."
- 9:38 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}` "The diagram, the roadmap, the closet photos and the runbook are in Files. Colleen and Marcel walked through the diagram against both closets on October 19."
- 9:44 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:47 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}` "Marcel and two dock leads restarted the Warren Avenue closet from the sheet on the door, and Colleen opened a ticket from the dashboard and got an answer in ..."
- 9:51 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` [S1:8]
- 9:53 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}` "The four SG300 switches, the two unmanaged boxes and the five consumer routers are unplugged and on Marcel's recycling pallet. Casco Bay's access to the fire..."
- 9:57 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:59 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}` "My login on the firewall and the dashboard stays as a named admin while the care plan runs. Removing it is Ray's call, and the care plan page says how."
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Thu, Oct 21, 2027

- 6:35 AM Ray Cormier: `GET /me`
- 6:44 AM Ray Cormier: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:4]
- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:34 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Fri, Oct 29, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
