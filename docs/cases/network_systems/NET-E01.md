# NET-E01: A beach shop's tangled back room gets a rack, a UPS and a phone move

Coquina Cove Outfitters (6 staff, 1 shop), network systems, simple, core workflow, 2027-05-03 to 2027-06-25.

A kayak and beach-gear shop in Dunedin, Florida has power strips daisy-chained across its back room and a phone company that is retiring its copper lines. Pradeep quotes a capped quick fix: wall rack, UPS, managed network, and a phone move to VoIP on the shop's closed Mondays. The number transfer is rejected over an old business name and slips three weeks.

Replay: 207 events, 197 calls; 177 native, 4 workaround, 16 gap, 10 outside 1NEON; 5 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dana Pruitt, Owner | admin | sponsor, decision_maker | In the shop Tuesday to Saturday, 9:30 to 6:30, Sunday 10 to 6; Mondays are paperwork at home. Answers on her phone between customers and again after 8 in the evening |
| Luis Carrero, Store Manager | editor | tech_contact | Wednesday to Sunday, 9:30 to 6:30, front-counter PC; short on time, writes in fragments, takes lots of phone photos |
| Marguerite Oyelaran, Bookkeeper (part-time) | editor | stakeholder | Tuesday and Thursday mornings, 9 to 1, from her office in Clearwater; pays bills by ACH on those mornings and mails checks on Thursdays |
| Ted Hollis, Property Manager, Gulfview Plaza | outside 1NEON | stakeholder | Landlord's property manager; answers email in batches, usually two days late; not on 1NEON |
| Colby Rainey, Onboarding Rep, Kestrel Voice | outside 1NEON | stakeholder | VoIP provider's number-porting contact; works the carriers' port queue Monday to Friday, not on 1NEON |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [FortiTech, case study](https://www.fortitech.com.au/blog/streamline-your-retail-business-network-with-tp-link-omada-and-apc-solutions-an-it-support-business-case-study/) (small)
  1. "small retail business"
  2. "6U wall-mounted network rack"
  3. "unorganised cables routing to unknown places, multiple power board and extensions"
  4. "complete control and monitoring capabilities over their network from anywhere, at any time"
  5. "migrated the client from a legacy phone system to a modern VoIP system, with minimal downtime"
  6. "installed an APC branded UPS within the network rack"
  7. "encased the cabling in conduit along the wall"
  8. "The business owner was over the moon with the improvements made to their equipment"

## Log

### Mon, May 3, 2027

- 9:48 AM Dana Pruitt: Dana leaves Pradeep a voicemail from her kitchen: Saturday's rush, card readers and phones died at once when a power strip chain tripped, and the phone company is shutting down copper lines. [S1:3]
- 10:52 AM Pradeep Tathineni: `GET /me`
- 11:04 AM Pradeep Tathineni: Pradeep calls Dana back for ten minutes, hears the story, and sets the shop up before he forgets who said what. `POST /orgs` "Coquina Cove Outfitters"
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects` "Back-room rack, power and phone move"
- 11:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 12:41 PM Dana Pruitt: Dana opens the invitation on her phone at the kitchen table, shop closed as it is every Monday. `GET /me`
- 12:44 PM Dana Pruitt: `GET /t/{org}/projects/{project:main}`
- 12:58 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items` "Power strips keep tripping and our phone lines are going away" [S1:1]
- 1:12 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The letter from the phone company came in April and I stuck it in the drawer. It says the copper lines on our street are retired on or after June 15 and we h..."
- 2:20 PM Pradeep Tathineni: `GET /me`
- 2:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thanks Dana. I can come by Wednesday around 1:30 when it's quiet. Could you or Luis take photos of the back room before then, and photograph that phone compa..." **(gap)** no email to dana.
- 2:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Photos of the back room: power strips, cable ends, the phone box and the cable modem"
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The phone company's letter about retiring the copper lines"

### Tue, May 4, 2027

- 9:08 AM Marguerite Oyelaran: Marguerite starts her Tuesday morning with the forwarded note from Dana and opens the invitation from her office in Clearwater. `GET /me`
- 9:12 AM Marguerite Oyelaran: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 9:26 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "For the books I'd like the equipment and the labor on invoices I can match to a receipt, and one number up front for the budget. Dana says the shop can't spe..."
- 9:10 PM Dana Pruitt: Dana finally finds the letter on the drawer shelf after closing the shop Tuesday night. `GET /me`
- 9:17 PM Dana Pruitt: `POST /t/{org}/docs` "copper-line-retirement-notice.jpg"
- 9:19 PM Dana Pruitt: `POST /t/{org}/docs/{doc:notice}/done?p={project:main}`

### Wed, May 5, 2027

- 9:44 AM Luis Carrero: Luis gets in at 9:30 Wednesday, makes coffee, and does the photos before the first rental walks in. `GET /me`
- 9:48 AM Luis Carrero: `GET /t/{org}/projects/{project:main}/items/{item:photos}/comments`
- 9:56 AM Luis Carrero: `POST /t/{org}/docs` "backroom-wide.jpg" [S1:3]
- 9:57 AM Luis Carrero: `POST /t/{org}/docs/{doc:wide}/done?p={project:main}`
- 10:02 AM Luis Carrero: `POST /t/{org}/docs` "power-strips-behind-shelf.jpg"
- 10:03 AM Luis Carrero: `POST /t/{org}/docs/{doc:strips}/done?p={project:main}`
- 10:09 AM Luis Carrero: `POST /t/{org}/docs` "old-phone-box-and-modem.jpg"
- 10:10 AM Luis Carrero: `POST /t/{org}/docs/{doc:phonebox}/done?p={project:main}`
- 10:16 AM Luis Carrero: `POST /t/{org}/projects/{project:main}/items/{item:photos}/comments` "Three photos, couldn't move the shelves. Some cables go through a hole behind the kayak paddles to the front counter and I have no idea where they end. The r..."
- 1:32 PM Pradeep Tathineni: Pradeep spends an hour and three quarters in the back room with Luis, tracing cables with a tone generator while rentals come and go out front. Line 3 on the phone box rings no handset.
- 5:48 PM Pradeep Tathineni: `GET /me`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walk-through of the back room and front counter, tracing cables, before any quote"
- 6:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Back room: cable modem, two unlabeled switches and four power strips in a chain" [S1:3]
- 6:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Phone system: three analog lines, a Panasonic key system and five handsets" [S1:5]
- 6:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Front counter: register PC and two card readers, one of them on Wi-Fi"
- 6:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The number transfer slips and the old lines are shut off first"
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Landlord's OK to mount a rack and run conduit on the back-room wall" [S1:7]

### Thu, May 6, 2027

- 10:10 AM Pradeep Tathineni: Pradeep prices it Thursday morning from the photos and his notes: one rack, a UPS, a managed network and the phone move, all on the shop's closed Monday. `POST /t/{org}/projects/{project:main}/quote` "One wall rack on a UPS, a managed network, and the phones moved to VoIP" [S1:2]
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "The quote is up for Dana to read: 9 to 12 hours at $105 an hour, never past 12 without a written OK, plus equipment at cost that you approve one item at a ti..."
- 11:38 AM Marguerite Oyelaran: On her Thursday morning run, Marguerite reads the quote before mailing the week's checks. `GET /me`
- 11:41 AM Marguerite Oyelaran: `GET /t/{org}/projects/{project:main}/items/{item:fix}/comments`
- 11:52 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "If it runs the full twelve hours that's $1,260 before equipment. What does the equipment come to, roughly, so I can tell Dana what the whole thing could cost?"
- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rack UPS, 1000 VA, 2U" [S1:6]
- 1:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "6U wall-mount rack with hinged front" [S1:2]
- 1:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Omada router, 8-port PoE switch and one ceiling access point" [S1:4]
- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cat6 cable, 12-port patch panel, jacks and patch leads"
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Surface conduit, fittings, straps and masonry anchors" [S1:7]
- 1:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Four desk phones and a cordless handset, from Kestrel Voice"
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "Marguerite, my estimate for the five equipment items is about $1,380, so roughly $1,260 of labor plus $1,380 of parts is the most this should cost, around $2..."
- 8:35 PM Dana Pruitt: Dana gets to the quote Thursday night after cashing out, the shop's busiest week since March. `GET /me`
- 8:38 PM Dana Pruitt: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 8:41 PM Dana Pruitt: `GET /t/{org}/projects/{project:main}/items/{item:fix}/comments`
- 8:57 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "The numbers make sense to me and to Marguerite. What I can't have is no phones for a day, even a Monday, because tour bookings come in by voicemail all week...."

### Fri, May 7, 2027

- 9:50 AM Pradeep Tathineni: `GET /me`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "The old lines stay live until the new service has your numbers, so there's no day without phones. The only gap is a few minutes on a Monday morning when the ..." [S1:5]
- 12:20 PM Dana Pruitt: On her lunch break Dana texts Ted Hollis at Gulfview Plaza asking permission to mount a small rack on the back-room wall and run white conduit to the front counter, as Pradeep's two sentences say.
- 9:08 PM Dana Pruitt: Friday night after closing, Dana sits in the stockroom with her phone and the quote. `GET /me`
- 9:12 PM Dana Pruitt: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:24 PM Dana Pruitt: `POST /t/{org}/agreement/sign`
- 9:31 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:fix}/approve` **(gap)** no email to op.
- 9:36 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:fix}/comments` "Signed and approved. Ted hasn't answered yet. I'll go through the equipment items on Sunday night, I want to see what each one is before I put my initials on..."

### Sun, May 9, 2027

- 10:05 PM Dana Pruitt: Sunday night Dana goes through the five equipment items one at a time on her phone, as she said she would. `GET /me`
- 10:11 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rack}/agree`
- 10:14 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ups}/agree` (workaround) Each of the five equipment purchases needs its own sign-in confirmation and its own initials; Dana repeats it five times..
- 10:18 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:omada}/agree`
- 10:21 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:cable}/agree`
- 10:24 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:conduit}/agree`

### Mon, May 10, 2027

- 10:34 AM Pradeep Tathineni: `GET /me`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Monday window"
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Install day, Monday May 17" [S1:2]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mount the 6U rack and run the conduit to the front counter" [S1:2]
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pull new Cat6, end it at a labeled patch panel, remove the old strips" [S1:3]
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Set up the Omada router, switch and ceiling access point, and put them with the modem on the UPS" [S1:4]
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the shop number and three lines to VoIP" [S1:5]
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover Monday morning: handsets, a test call from every one, old key system unplugged" [S1:5]
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write down what's in the rack, which port goes where, and who to call" [S1:4]
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Signed number-transfer letter, with the account name exactly as the phone bill prints it"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Insurance certificate for Gulfview Plaza"
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/events` "Install day at Coquina Cove, shop closed"
- 11:51 AM Pradeep Tathineni: `POST /t/{org}/events` "Phone cutover at Coquina Cove, shop closed"

### Tue, May 11, 2027

- 9:42 AM Ted Hollis: Ted Hollis emails Dana: rack and conduit are fine if nothing goes through the fire wall, the conduit is painted white, and Pradeep's company sends him an insurance certificate.
- 8:44 PM Dana Pruitt: Dana reads Ted's email on the stockroom stool after closing and moves it to 1NEON so Pradeep sees it. `GET /me`
- 8:52 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:landlord}/comments` "Ted says yes to the rack and the conduit, nothing through the fire wall, paint it white, and he wants an insurance certificate from you. He says he'll look a..."

### Wed, May 12, 2027

- 10:18 AM Pradeep Tathineni: `GET /me`
- 10:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:landlord}`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:landlord}/comments` "Thanks Dana. My insurer sends the certificate the same day; I'll mail it to Ted's office and attach a copy here. The anchors go into the block wall on the ba..."
- 11:10 AM Pradeep Tathineni: Pradeep orders the rack, UPS, Omada devices and cabling from B&H on one order; the conduit he'll buy locally.
- 10:20 PM Dana Pruitt: Wednesday night Dana finally orders the five phones from Kestrel Voice, after Colby's email with the transfer letter sat unread for a day. `PATCH /t/{org}/projects/{project:main}/items/{item:handsets}`

### Thu, May 13, 2027

- 10:44 AM Pradeep Tathineni: `POST /t/{org}/docs` "certificate-of-insurance-gulfview-plaza.pdf" (workaround) A signoff item takes no files, so the certificate hangs on a separate file-needed item..
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:coi}/done?p={project:main}`
- 1:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rack}` [S1:4]
- 1:32 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ups}` [S1:6]
- 1:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:omada}`
- 1:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cable}`
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/docs` "bh-photo-order-receipt.pdf"
- 1:42 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:bh}/done?p={project:main}` (workaround) One order covers four purchases, but a receipt file attaches to one purchase. The rack carries it and the other three point to it in their notes..
- 6:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Omada router, switch and access point set up on the bench, VLAN for the card readers, remote access turned on" [S1:4]
- 8:40 PM Dana Pruitt: Dana signs the transfer letter on her phone at the shop's closing time and sends a photo of the wall sign, thinking the name on the door is the name on the account. `POST /t/{org}/docs` "number-transfer-letter-signed.pdf" [S1:5]
- 8:41 PM Dana Pruitt: `POST /t/{org}/docs/{doc:loa1}/done?p={project:main}`

### Fri, May 14, 2027

- 9:26 AM Pradeep Tathineni: Friday morning Pradeep sends the signed letter to Colby at Kestrel Voice and buys the conduit and fittings at Home Depot on the way to his other client. `GET /me`
- 9:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:conduit}`
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:port}`
- 2:41 PM Colby Rainey: Colby emails Pradeep: the carrier rejected the transfer because the customer name doesn't match its records, and asks for a new letter with the name as printed on the latest bill. [S1:5]
- 2:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:port}`
- 3:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:port}/comments` "I marked this done this morning when I sent it, which was premature. The carrier rejected it over the account name. Can someone send me the most recent phone..." **(gap)** no email to dana, marguerite.
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Transfer letter prepared and sent to the VoIP provider, rejection read and sorted"
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Monday is install day: I'm at the shop at 8 and done by 4, Dana opens the door. Please clear the floor in front of the back-room wall and leave the paddle ra..."
- 4:08 PM Pradeep Tathineni: `POST /t/{org}/docs` "homedepot-receipt-0514.jpg"
- 4:09 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:hd}/done?p={project:main}`

### Sun, May 16, 2027

- 6:55 PM Luis Carrero: Sunday after closing, Luis moves the end of the paddle rack and clears the floor, then sits on the stool and writes to Pradeep. `GET /me`
- 7:02 PM Luis Carrero: `POST /t/{org}/projects/{project:main}/items/{item:install}/comments` "Floor's clear and I put tape where the outlet is. The register PC is on the same strip as the old stuff, do you want it left on? I'm off Monday, Dana will be..."

### Mon, May 17, 2027

- 8:03 AM Pradeep Tathineni: Dana lets Pradeep in at 8:03, points out the breaker for the back room, and goes home to her Monday paperwork. [S1:2]
- 8:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:install}`
- 8:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mount}`
- 8:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:install}/comments` "Thanks Luis. I'll leave the register PC on its strip until the very last step and move it myself, so the shop never has to guess which plug is which."
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mount}/comments` "The block is harder than it looked in the photo, four anchors in and the rack is level. The conduit elbows I bought don't mate with the couplings, so I'm goi..." [S1:7]
- 12:44 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 12:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:conduit}`
- 12:55 PM Pradeep Tathineni: Running the new cable to the front counter, Pradeep finds the rental counter's card reader is still hanging on the Wi-Fi extender Luis mentioned. `POST /t/{org}/projects/{project:main}/items` "Wire the rental counter's card reader instead of leaving it on Wi-Fi"
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "50 ft Cat6, a keystone jack and a wall plate for the rental counter"
- 1:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:drop}/comments` "Dana, this adds about an hour and a quarter and $25 of parts on top of the quote. It fixes the reader that kept dropping. Your OK on the change and the parts..." **(gap)** no email to dana.
- 1:26 PM Dana Pruitt: `GET /me`
- 1:31 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:drop}/approve-change` **(gap)** no email to op.
- 1:36 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:dropparts}/agree`
- 1:40 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:drop}/comments` "Yes, do it. I've been walking over to that reader and holding the extender up like a lamp on windy Saturdays."
- 2:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dropparts}`
- 3:06 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:omadaset}` [S1:6]
- 3:09 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pull}`
- 3:11 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mount}`
- 3:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:install}`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/docs` "rack-after-front.jpg" [S1:2]
- 3:32 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:after}/done?p={project:main}`
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:install}/comments` "Rack, conduit, UPS and the new network are in, and the register and both card readers are on the UPS and tested. The old key system is plugged into the UPS t..."
- 6:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Install day: rack mounted, conduit run and painted, new Cat6 pulled and labeled, UPS and Omada devices in service, old strips removed"
- 6:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Counter drop: new cable to the rental counter reader, jack and plate"
- 6:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:drop}`
- 8:52 PM Dana Pruitt: After her Monday paperwork Dana drives to the shop in the evening just to look at the back room. `POST /t/{org}/projects/{project:main}/items/{item:install}/comments` "I stood in the back room for five minutes. Nothing on the floor, every cable is white and labeled, and the thing under the shelf is gone. I thought I walked ..." [S1:8]

### Tue, May 18, 2027

- 9:22 AM Marguerite Oyelaran: Tuesday morning Marguerite pulls the April phone statement from her files after Pradeep's note about the rejected transfer. `GET /me`
- 9:31 AM Marguerite Oyelaran: `POST /t/{org}/docs` "carrier-statement-april-2027.pdf"
- 9:32 AM Marguerite Oyelaran: `POST /t/{org}/docs/{doc:bill}/done?p={project:main}`
- 9:40 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:port}/comments` "The phone company still bills this as Coquina Cove Kayak Co, which is the name from before Dana incorporated in 2019. It's the same account number, they just..."
- 10:48 AM Pradeep Tathineni: With the install done and every receipt in, Pradeep bills the equipment separately from labor so Marguerite can match it to the receipts. `POST /t/{org}/projects/{project:main}/invoices`
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:parts}/issue`

### Wed, May 19, 2027

- 11:12 AM Luis Carrero: `GET /me`
- 11:20 AM Luis Carrero: `POST /t/{org}/projects/{project:main}/items/{item:omadaset}/comments` "Wi-Fi is good everywhere except the paddle corner. The handheld scanner keeps buffering when I'm checking in rentals there."
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:omadaset}/comments` "The metal paddle rack blocks the access point, so I moved it two feet on the ceiling and dropped its channel width from my laptop, no visit needed. Luis, try..." **(gap)** no email to luis. [S1:4]
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wi-Fi in the paddle corner: access point channel and power adjusted remotely"
- 7:10 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:omadaset}/comments` "Got the Omada app on my phone from home and I can see fourteen devices. Two I don't recognize, one is called something like iPhone-of-L. Is that the one that..." [S1:4]

### Thu, May 20, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:omadaset}/comments` "That's most likely Luis's phone joining the staff Wi-Fi from the parking lot. The other is the label printer. I'll put names on all of them so you can read t..."
- 10:05 AM Marguerite Oyelaran: On her Thursday run, Marguerite checks the equipment invoice against Home Depot's and B&H's receipts and schedules the ACH. `GET /me`
- 10:18 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{invoice:parts}/comments` "Every line matches a receipt. I scheduled the ACH for the full $1,395.45 this morning and it should reach you tomorrow."
- 8:30 PM Dana Pruitt: Dana signs the second transfer letter on her phone Thursday night, this time with Coquina Cove Kayak Co typed as the account holder. `POST /t/{org}/docs` "number-transfer-letter-corrected.pdf"
- 8:31 PM Dana Pruitt: `POST /t/{org}/docs/{doc:loa2}/done?p={project:main}`

### Fri, May 21, 2027

- 9:30 AM Pradeep Tathineni: Friday morning Pradeep sends the corrected letter to Colby, who files it and says the carrier's queue is long going into Memorial Day. `GET /me`
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:parts}/payments`
- 4:10 PM Colby Rainey: Colby emails that the carrier accepted the corrected letter and set the transfer for Monday, June 7, at 8 in the morning; the earliest slot before that was taken. [S1:5]
- 4:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:port}`
- 4:29 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cutover}`
- 4:33 PM Pradeep Tathineni: `PATCH /t/{org}/events/{event:cutover}`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, May 21"
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second transfer letter prepared and filed with the VoIP provider, no charge since the name mismatch was mine to catch"

### Sat, May 29, 2027

- 6:41 PM Luis Carrero: A thunderstorm rolls over Dunedin at 2:15 on Memorial Day Saturday and the power blinks for a second while the shop is full of rental customers. `GET /me` [S1:6]
- 6:48 PM Luis Carrero: `POST /t/{org}/projects/{project:main}/items/{item:install}/comments` "Power blinked at 2:15 and the lights went off for a second. The register, both card readers and the router never flickered, the little box just beeped. First..." [S1:6]

### Thu, Jun 3, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Monday June 7 is the phone cutover. The transfer is set for 8; I'm there from 7:30 and Dana opens. Expect a few minutes with no ring while the numbers flip, ..."

### Fri, Jun 4, 2027

- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Five VoIP handsets registered and labeled with the extension and the old line number, ready for Monday" [S1:5]

### Mon, Jun 7, 2027

- 7:34 AM Pradeep Tathineni: Dana opens the back door at 7:34 with coffee for two and leaves the shop dark; the old key system still lights up on all three lines. `PATCH /t/{org}/projects/{project:main}/items/{item:cutover}` [S1:5]
- 8:44 AM Colby Rainey: Colby writes that the carrier released the numbers at 8:41, forty minutes after the slot, and the three lines are live on Kestrel Voice. [S1:5]
- 8:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cutover}/comments` "The numbers flipped at 8:41. All five handsets ring, and calls out and in work on every one. I'm leaving the old key system powered but unplugged from the wa..."
- 9:07 AM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:cutover}/comments` "The alarm panel is beeping LINE FAULT at me. Oh no. Line 3 was never a fax, that's the burglar alarm dialing out. Gulf Shield says they can't be here until t..." **(gap)** no email to op.
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Alarm panel moved off old line 3 onto a cellular communicator"
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:alarm}/comments` "Dana, my mistake for not asking what line 3 did when I saw it ring nothing. Please tell Gulf Shield the shop is on local siren tonight and to bring a cell co..."
- 11:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:port}`
- 11:51 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cutover}`
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Phone cutover: transfer watched, five handsets tested in and out, alarm line fault traced to line 3"
- 12:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:risk}`

### Tue, Jun 8, 2027

- 10:35 AM Dana Pruitt: Gulf Shield's technician arrives at 10:30, puts a cellular communicator in the alarm panel, and tests it with the monitoring center from the back room.
- 10:58 AM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:alarm}/comments` "The alarm man was in and out in forty minutes and the monitoring company says the panel reports in over the cell box. I tested the door contact myself."
- 2:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:alarm}`
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Call with Gulf Shield's technician and the monitoring center about the alarm panel, not billed"

### Wed, Jun 9, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What's in the rack, where each port goes, and who to call" [S1:4]
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/docs` "CoquinaCove-rack-and-lines.pdf"
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:book}/done?p={project:main}`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rack and port write-up, 20 minute app walkthrough with Dana and Luis, not billed so the job stays within what was approved"
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:docs}`
- 11:16 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:handover}` "The rack, UPS and network are in and labeled. All five phones and the three numbers work on VoIP, and the alarm reports over cellular. Dana and Luis can see ..."
- 11:20 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 8:30 PM Dana Pruitt: Wednesday evening, after closing the register, Dana goes through Pradeep's handover list at the stockroom desk, then walks into the back room with her phone to check each item. `GET /me`
- 8:34 PM Dana Pruitt: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 8:52 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:handover}/comments` "I called the shop number from my cell and all five phones rang, and I can see every device in the app from the stockroom. The alarm was on me too, I told you..."
- 9:01 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/handover/accept` **(gap)** no email to op. [S1:8]

### Fri, Jun 11, 2027

- 1:10 PM Pradeep Tathineni: `GET /me`
- 1:14 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 1:28 PM Pradeep Tathineni: The suggested final invoice stops at 12 hours, the quote's top, and leaves out the 1.25 hours of the counter drop Dana approved. Pradeep rewrites the line by hand. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:final}` **(gap)** not recorded: invoice.updated.
- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`

### Wed, Jun 16, 2027

- 11:02 AM Luis Carrero: Wednesday morning Luis takes a call on the cordless handset out on the kayak dock and the customer says they can hear themselves. `GET /me`
- 11:10 AM Luis Carrero: `POST /t/{org}/projects/{project:main}/items/{item:handover}/comments` "Echo on the cordless when I'm on the dock, the caller hears their own voice a half second late. Desk phones are fine."
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:handover}/comments` "The cordless base was set to the wrong codec for the dock's distance from the router. I changed it and called Luis's cell from the desk phone, and the echo i..."
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cordless handset echo on the dock: codec and base settings corrected"

### Thu, Jun 17, 2027

- 10:30 AM Marguerite Oyelaran: `GET /me`
- 10:41 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{invoice:final}/comments` "Dana signed check 4417 for $1,391.25 on Monday and I dropped it in the mailbox on my way in today. It was my slow week, not a dispute."

### Fri, Jun 18, 2027

- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quarterly check: UPS battery self-test, firmware on the router, switch and access point"

### Tue, Jun 22, 2027

- 1:05 PM Pradeep Tathineni: The check from Coquina Cove clears the mail Tuesday afternoon and Pradeep deposits it at the bank on his way home. `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`
- 1:20 PM Pradeep Tathineni: With the last invoice paid and the care visit on the calendar, Pradeep closes the job by hand: a quick fix does not close itself when its one final invoice is paid. `POST /t/{org}/projects/{project:main}/move` (workaround) Closing a paid quick fix is a manual card move..

### Thu, Jun 24, 2027

- 7:05 PM Dana Pruitt: `POST /t/{org}/projects/{project:main}/stream` "A tour company called the shop line yesterday and it was clear as anything. Luis put a sticker on the rack door that says do not unplug. Thank you both."
