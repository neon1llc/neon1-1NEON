# BLK-E07: A 58-person youth nonprofit splits across two sites before its old lease ends

Tamarack Youth and Family Services (58 staff, moving from one building to an administration HQ and an after-school site), blank, very involved, established workflow, 2027-01-12 to 2027-11-19.

A Portland nonprofit has outgrown its building. Administration moves to a 13,000 sq. ft. suite and after-school programming to a ground-floor site, both built by one landlord, with the old lease ending September 30. Pradeep coordinates the board committee, the landlord's property and construction teams, and the trades on one sequence. A late permit, a ceiling conflict with the cabling, a failed licensing inspection and a furniture backorder squeeze the move into the last week.

Replay: 543 events, 494 calls; 473 native, 16 workaround, 5 gap, 49 outside 1NEON; 6 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Engineer | super | lead_engineer | Coordinates around other clients: mid-morning and late-afternoon sittings, site walks on Tuesdays and Thursdays, answers Tamarack within the working day. |
| Renata Villanueva, Executive Director | admin | sponsor | Reads on her phone between funder meetings: early morning, a gap around nine, and evenings. Away July 19 to 23. Warm, brief, decides people questions fast and money questions slowly. |
| Thaddeus Brennan, Board Treasurer, chairs the Facilities Committee | admin | decision_maker | Branch manager at a credit union by day. Reads at 6 am, at lunch and in the evening, signs on his phone. Committee meets the second Thursday at 6 pm. Wants every question as a dollar figure. |
| Imelda Castañeda, Director of Operations | admin | tech_contact | At her desk 8 to 5:30, Monday to Friday. Writes in short lists and holds the lease files. Day-to-day owner of the move. |
| Joon-ho Pak, Director of After-School Programs | editor | stakeholder | Mornings in the office, 2 to 6 pm with the children at the program site. Summer camp runs to August 20. Careful about anything that touches child safety. |
| Bettina Hale, Finance Manager | editor | stakeholder | Tuesday to Friday, 8 to 4. Accounts payable pays by ACH on Fridays and needs a purchase order number on every invoice. |
| Priscilla Nyland, Office Manager and move captain | editor | stakeholder | 7:30 to 4 on site. Types fast from her phone with no capitals. Holds keys, the furniture inventory and the packing plan. |
| Cordell Ashworth, Property Manager, Holman Property Group | outside 1NEON | landlord | Landlord's property manager for both buildings. Answers email within a day, never on weekends. |
| Yvette Marchetti, Project Manager, Holman Construction | outside 1NEON | landlord_builder | Runs the landlord's tenant-improvement builds from the site trailer. Weekly owner meeting Tuesdays at 9:30. Pricing arrives as a PDF change order. |
| Dewey Lindgren, Owner, Northline Low Voltage | outside 1NEON | trade | Cabling and audio-visual contractor. Replies from the field by text and a photo, quotes in a day. |
| Angela Reed, Account Executive, Hollis and Reed Office Interiors | outside 1NEON | trade | Furniture dealer. Quotes on Thursdays, lead times come from the manufacturer's portal. |
| Tyrell Booker, Operations Lead, Three Rivers Moving | outside 1NEON | trade | Books weekend crews three weeks ahead, confirms by phone the day before. |
| Marisol Quintero, Licensing Specialist, state child care licensing | outside 1NEON | regulator | Inspects on appointment, Tuesday to Friday daytime. Writes findings on the visit form and leaves a copy. |

## Sources

- **S1** [Cresa, case study](https://www.casestudies.com/company/cresa/case-study/cresas-pm-team-instrumental-in-delivering-hq-space-for-one-of-oregons-oldest-non-profits) (large)
  1. "had outgrown its headquarters"
  2. "split after-school programming and administration into two locations"
  3. "a new 13,000 sq. ft. HQ on a tight timeline"
  4. "worked closely with Boys & Girls Aid leadership and the landlord’s property management and construction teams"
  5. "coordinate trade partners"
  6. "open, flexible, full of natural light, and welcoming for families"
  7. "ample meeting space and Portland-themed rooms"
  8. "a bright, colorful, and functional facility"

## Log

### Tue, Jan 12, 2027

- 10:02 AM Pradeep Tathineni: Monday's call with Renata and Imelda ended in a yes to start, so Pradeep sets the workspace up on Tuesday morning. `GET /me`
- 10:11 AM Pradeep Tathineni: `POST /orgs` "Tamarack Youth and Family Services"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects` "New administration HQ: Holman Building, third floor" [S1:3]
- 11:07 AM Pradeep Tathineni: `POST /t/{org}/projects` "After-school program site: Division Annex, ground floor" [S1:2]

### Wed, Jan 13, 2027

- 8:14 AM Imelda Castañeda: `GET /me`
- 8:19 AM Imelda Castañeda: `GET /t/{org}/projects/{project:hq}`
- 8:41 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items` "We have to be out of Alberta Street by September 30 and our new floor isn't built yet" [S1:1]
- 8:58 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:ask}/comments` "What I can't see from where I sit is who actually owes whom a date. Holman's property people send me one thing, their construction people send me another, an..."
- 5:46 PM Renata Villanueva: `GET /me`
- 5:58 PM Renata Villanueva: `POST /t/{org}/projects/{project:hq}/items/{item:ask}/comments` "The board said yes to two sites because the families told us the old building felt like a clinic. I want people to walk into something open and full of light..." [S1:6]

### Thu, Jan 14, 2027

- 6:52 AM Thaddeus Brennan: `GET /me`
- 6:57 AM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:ask}/comments` "The committee has $624,000 of landlord allowance for the suite and a reserve line I'd rather not touch. Whatever you propose, tell me the dollar figure that ..."
- 1:20 PM Joon-ho Pak: `GET /me`
- 1:47 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items` "The Division site has to be licensed and ready the first day of afternoon care, September 7" [S1:2]
- 3:30 PM Priscilla Nyland: `GET /me`
- 3:44 PM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items/{item:ask}/comments` "i have the furniture list from the 2019 move and a lot of it is not coming with us. 22 of the 31 desks are the old laminate ones. i can walk the floor with w..."

### Fri, Jan 15, 2027

- 9:15 AM Bettina Hale: `GET /me`
- 9:33 AM Bettina Hale: `POST /t/{org}/projects/{project:hq}/items/{item:ask}/comments` "For payables: every invoice has to carry a purchase order number or it sits. If Holman, the cabling company and the furniture dealer each send me one, I'd li..."
- 11:02 AM Pradeep Tathineni: `GET /me`
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:ask}/triage`
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:pask}/triage`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Both leases, Holman's work letter and the first test-fit plan"

### Tue, Jan 19, 2027

- 8:09 AM Imelda Castañeda: Tuesday after the MLK holiday; Imelda is the first one at her desk and has Pradeep's note to name the deciders. `GET /me`
- 8:26 AM Imelda Castañeda: `PATCH /t/{org}/projects/{project:hq}`
- 8:34 AM Imelda Castañeda: `PATCH /t/{org}/projects/{project:prog}`
- 9:05 AM Imelda Castañeda: `POST /t/{org}/docs` "holman-lease-and-work-letter-third-floor.pdf"
- 9:06 AM Imelda Castañeda: `POST /t/{org}/docs/{doc:lease}/done?p={project:hq}`
- 9:21 AM Imelda Castañeda: `POST /t/{org}/docs` "alberta-street-lease-2019-with-amendment.pdf"
- 9:22 AM Imelda Castañeda: `POST /t/{org}/docs/{doc:oldlease}/done?p={project:hq}`
- 9:40 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:files}/comments` "Both leases are in. Holman's architect sends the test-fit as a drawing set and I only have the second sheet, so I've asked Cordell for the whole thing."

### Wed, Jan 20, 2027

- 8:47 AM Priscilla Nyland: `GET /me`
- 8:55 AM Priscilla Nyland: `POST /t/{org}/docs` "staff-roster-with-home-addresses.xlsx"
- 8:56 AM Priscilla Nyland: `POST /t/{org}/docs/{doc:roster}/done?p={project:hq}`
- 9:03 AM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items/{item:files}/comments` "oops that was the wrong sheet, it has everyone's home address on it. taking it down now, the seat count one is coming"
- 9:04 AM Priscilla Nyland: `DELETE /t/{org}/docs/{doc:roster}?p={project:hq}`
- 9:19 AM Priscilla Nyland: `POST /t/{org}/docs` "seats-by-team-and-furniture-inventory.xlsx"
- 9:20 AM Priscilla Nyland: `POST /t/{org}/docs/{doc:seats}/done?p={project:hq}`

### Thu, Jan 21, 2027

- 2:20 PM Imelda Castañeda: Cordell Ashworth emails Imelda the full drawing set from Holman's architect and she forwards it to Pradeep the same afternoon. `POST /t/{org}/docs` "test-fit-rev-a-third-floor-full-set.pdf"
- 2:21 PM Imelda Castañeda: `POST /t/{org}/docs/{doc:testfit}/done?p={project:hq}`

### Fri, Jan 22, 2027

- 11:10 AM Pradeep Tathineni: `GET /me`
- 11:14 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:lease}/download?p={project:hq}`
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "The Alberta Street lease ends September 30 and holdover is 150 percent of $14,200 a month" [S1:3]
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Holman builds the third floor, but only after the city issues the building permit"
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Anything over the allowance is Tamarack's, and any change the tenant asks for is priced by Holman"
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Who decides what, and what counts as a yes?" [S1:4]
- 5:35 PM Renata Villanueva: `GET /me`
- 5:48 PM Renata Villanueva: `POST /t/{org}/projects/{project:hq}/items/{item:whodecides}/comments` "Anything under $5,000 Imelda can say yes to. Up to $15,000 it's me. Above that it goes to Thad's committee, and I won't sign above $15,000 just because the s..."

### Sat, Jan 23, 2027

- 6:51 AM Thaddeus Brennan: `GET /me`
- 6:58 AM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:whodecides}/comments` "Two things to add. The committee only decides at a meeting or by email with at least three of its five answering, so a yes at 7 pm Thursday is real and a tex..." (workaround) 1NEON has one decision maker per project and one approval. A committee quorum or a spending ladder can only be written in comments..

### Mon, Jan 25, 2027

- 9:40 AM Joon-ho Pak: `GET /me`
- 9:58 AM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items` "How does a child get from the school bus to a parent at 6 pm?"
- 10:15 AM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:pickup}/comments` "For the license, the specialist will want to see the sign-in and sign-out routine working, the fenced yard, hot water, and one adult for every ten children i..."

### Tue, Jan 26, 2027

- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:whodecides}/comments` "Thank you both. I'll write it as a ladder: Imelda to $5,000, Renata to $15,000, the Facilities Committee above that, and Holman's change orders initialed bef..."
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Holman Building, third floor: 13,000 sq. ft., built by the landlord"
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Alberta Street, 9,100 sq. ft., Tamarack's home since 2013"
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Division Annex, ground floor, 5,300 sq. ft., with a fenced yard"
- 5:12 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:holdover}/comments` "$233 a day is a number the committee understands. If we're out on October 3 instead of September 30 that's about $700, which I'd rather spend on the movers. ..."

### Thu, Jan 28, 2027

- 11:44 AM Pradeep Tathineni: `GET /me`
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "What does the building have to hold on the first Monday?" [S1:7]
- 5:08 PM Renata Villanueva: `POST /t/{org}/projects/{project:hq}/items/{item:rooms}/comments` "We want the meeting rooms named for Portland things staff and families know: Burnside, Hawthorne, Sellwood, the Tilikum. The boardroom seats 16 and needs a s..." [S1:7]

### Fri, Jan 29, 2027

- 8:50 AM Imelda Castañeda: `GET /me`
- 9:12 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:rooms}/comments` "Counseling rooms need white-noise and a door that locks from the inside. The training room has to split in two for the foster-parent classes, so a movable wa..."

### Mon, Feb 1, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Every administration desk, phone and the boardroom work on the first Monday" [S1:8]
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "The old building is empty, cleaned and returned by September 30"
- 11:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "A door system that lets staff in by card and lets the front desk release the lobby"
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Meeting rooms with names families know on the doors and the room-booking calendar"
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Days past September 30 that Tamarack still pays rent on Alberta Street"

### Tue, Feb 2, 2027

- 10:08 AM Pradeep Tathineni: `GET /me`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/move`
- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 2:30 PM Pradeep Tathineni: Pradeep walks the Division annex with Joon and Cordell. The old teller line is bare slab, the drive-up lane is where the yard will go, and the water heater is in a closet shared with the next tenant. [S1:2]

### Wed, Feb 3, 2027

- 12:45 PM Imelda Castañeda: Cordell emails the first Holman schedule for both buildings and Imelda forwards it to Pradeep without reading past the dates. `GET /me`
- 12:52 PM Imelda Castañeda: `POST /t/{org}/docs` "holman-ti-schedule-rev1-both-buildings.pdf"
- 12:53 PM Imelda Castañeda: `POST /t/{org}/docs/{doc:sched1}/done?p={project:hq}`

### Thu, Feb 4, 2027

- 11:02 AM Pradeep Tathineni: `GET /me`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "The building permit comes late and the whole floor moves with it"
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Furniture for 34 desks takes 14 weeks to build once it is ordered"
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "The new address is inspected once and a failed finding costs a week the children don't have" [S1:2]
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/docs` "facilities-committee-one-pager-feb-11.pdf"
- 12:11 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:onepager}/done?p={project:hq}`

### Mon, Feb 8, 2027

- 1:30 PM Dewey Lindgren: Dewey Lindgren of Northline Low Voltage walks the shell with Pradeep and Yvette's superintendent, counting ceiling heights and pointing at where the cable tray would go. [S1:5]

### Tue, Feb 9, 2027

- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Northline Low Voltage: structured cabling, door readers and boardroom audio-visual" [S1:5]
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Hollis and Reed Office Interiors: workstations, task chairs, boardroom and training tables" [S1:5]
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Three Rivers Moving: weekend crew, crates and a truck with a liftgate" [S1:5]

### Wed, Feb 10, 2027

- 2:10 PM Dewey Lindgren: Dewey texts a photo of his tape measure across the corridor ceiling and says the cable tray wants six inches more than the grid leaves. Pradeep asks him to put that in the quote notes.

### Thu, Feb 11, 2027

- 7:15 PM Thaddeus Brennan: The Facilities Committee meets Thursday at six. Four of five attend and ask for two things in writing: a ceiling on what neon1 can spend, and a date the permit can't pass.

### Fri, Feb 12, 2027

- 6:46 AM Thaddeus Brennan: `GET /me`
- 6:55 AM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:ask}/comments` "Committee wasn't uncomfortable with the plan. They were uncomfortable that nobody could say what it costs to be wrong. I'd like a proposal where I can see a ..."

### Tue, Feb 16, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:50 AM Pradeep Tathineni: Joon and Pradeep call Marisol Quintero at state licensing about the new address. She says she can inspect the week of August 30 and gives them her new-site checklist.
- 2:14 PM Joon-ho Pak: `GET /me`
- 2:20 PM Joon-ho Pak: `POST /t/{org}/docs` "licensing-new-site-checklist-school-age.pdf"
- 2:21 PM Joon-ho Pak: `POST /t/{org}/docs/{doc:licchk}/done?p={project:prog}`
- 2:38 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:pickup}/comments` "Marisol's list is 31 pages but five lines worry me: hot water no hotter than 120 at a child's hand sink, a fence and a gate with a latch out of reach, an exi..."

### Wed, Feb 17, 2027

- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "A child may not be cared for at the Division address until the state has licensed it"

### Thu, Feb 18, 2027

- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:51 AM Pradeep Tathineni: `POST /t/{org}/docs` "northline-cabling-and-av-quote-2027-02-17.pdf" (workaround) Dewey sends the quote by email and Pradeep uploads it for him; a vendor who isn't a member can't put a file on the page himself..
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:nlquote}/done?p={project:hq}`
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:northline}/comments` "Northline's quote is $63,900 for 238 cable drops, the door readers' wiring, and boardroom and training-room audio-visual. Dewey notes the tray over the corri..."

### Mon, Feb 22, 2027

- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "A: technology and the move only; Holman and Imelda run the rest" [S1:3]
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "B: one sequence for both buildings, from the permit to accepted handover files" [S1:4]
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "C: hourly, called on when Imelda needs it, $150 an hour"
- 5:20 PM Imelda Castañeda: `GET /me`
- 5:31 PM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:optb}/comments` "I read B twice. I don't want to be the person who says A is enough. When Holman sent me the schedule I thought I understood it, and I understood one line of it."

### Wed, Feb 24, 2027

- 7:48 AM Renata Villanueva: `GET /me`
- 7:55 AM Renata Villanueva: `POST /t/{org}/projects/{project:hq}/items/{item:optb}/comments` "$36,000 is more than I hoped and less than a month of holdover plus a mistake with the kids' site. I'm for B if Thad can see it as a fixed figure and the boa..."

### Thu, Feb 25, 2027

- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:optb}/comments` "Thad, the fixed figure is $36,000 and it only moves with a change you or Imelda initial first. The network equipment is bought at cost, about $17,500 in thre..."

### Fri, Feb 26, 2027

- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/move`
- 10:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:opta}`
- 10:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:optb}`
- 10:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:optc}`
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/proposals`
- 10:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/move`

### Tue, Mar 2, 2027

- 6:38 AM Thaddeus Brennan: `GET /me`
- 6:49 AM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:optb}/comments` "I took B to two committee members at lunch. Their question was the same as mine: if Holman's permit is a month late, do we still owe you the 30 percent at su..."
- 12:20 PM Pradeep Tathineni: `GET /me`
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:optb}/comments` "The third payment is tied to the day Holman hands over the space with cabling and audio-visual in, not to a calendar date, so a late permit moves my payment ..."

### Wed, Mar 3, 2027

- 9:32 AM Renata Villanueva: `GET /me`
- 9:40 AM Renata Villanueva: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:58 AM Renata Villanueva: `POST /t/{org}/agreement/sign`

### Fri, Mar 5, 2027

- 12:14 PM Pradeep Tathineni: `GET /me`
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/stream` "The committee packet for Thursday is in the project files. It's two pages: the $36,000, the equipment at cost, the vendors' quotes beside it, and the three d..."

### Thu, Mar 11, 2027

- 8:39 PM Thaddeus Brennan: The committee voted four to one at its Thursday meeting. The one asked for a second quote on cabling and was told Northline is the only firm Holman's building already accepts. `GET /me`
- 8:48 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:optb}/approve`

### Fri, Mar 12, 2027

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:16 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:hq}`
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:dep}/issue`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/stream` "Thad, thank you for signing last night. The deposit invoice is out: $10,800, 30 percent of the fixed price. Bettina, it needs a purchase order number before ..."

### Mon, Mar 15, 2027

- 10:25 AM Pradeep Tathineni: `GET /me`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/move`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/parts` "Plans and permit"
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/parts` "Holman builds the floor"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/parts` "Fit-out and cutover"
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/parts` "Move and return"
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/deliverables` "Permit issued and the plan baselined"
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/deliverables` "Floor handed back with cabling pathways in"
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/deliverables` "Network, phones, doors and boardroom live"
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/deliverables` "Alberta Street empty and returned"
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/deliverables` "Handover files accepted"
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/labels` "Waiting on Holman"
- 12:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/labels` "Committee"
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/labels` "Technology"
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Review Holman's drawing set rev B against the room list and the cabling quote"
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Walk Alberta Street and tag what leaves, what stays and what is thrown out"
- 12:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Furniture order: 34 workstations, task chairs, boardroom and training tables"
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Agree where the cable tray runs over the corridor with Holman and Northline"
- 1:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Door readers and fobs: where each one goes and who holds a fob"
- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Move plan: crates, the order floors empty, the freight door reservation"
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Crate labels: one color per floor team, one number per desk"
- 1:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/relations`

### Tue, Mar 16, 2027

- 8:44 AM Bettina Hale: `GET /me`
- 8:51 AM Bettina Hale: `POST /t/{org}/projects/{project:hq}/items/{invoice:dep}/comments` "Approved by the committee so it goes in Friday's ACH batch. Purchase order is TY-2027-0112 and I've written it on my copy. Please put it on the follow-up inv..."

### Wed, Mar 17, 2027

- 3:18 PM Pradeep Tathineni: `GET /me`
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "A: licensing, the build-out and technology for the Division site" [S1:2]
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "B: technology and the move only; Joon runs the licensing"
- 4:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:popta}`
- 4:17 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:poptb}`
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/proposals`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`

### Thu, Mar 18, 2027

- 9:12 AM Imelda Castañeda: `GET /me`
- 9:19 AM Imelda Castañeda: `GET /t/{org}/projects`
- 9:36 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:t1}/comments` "I can see both projects in the list, but I can't see in one place everything that is waiting on Holman, in either building, by date. That's the list I'd put ..." (workaround) A client can't build their own saved view across both projects. Saved views are neon1's tool, so Pradeep builds it and shares it.. [S1:4]
- 12:25 PM Pradeep Tathineni: `GET /me`
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/views` "Waiting on outside parties, HQ" (workaround) A shared view belongs to one project, so the two buildings need two views and Imelda opens both..
- 12:46 PM Pradeep Tathineni: `POST /t/{org}/views` "Waiting on outside parties, Division site"
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:t1}/comments` "Imelda, I've made one shared view for each building, sorted by due date, listing every open or blocked sign-off and task. They can't be merged into one list ..."

### Fri, Mar 19, 2027

- 2:02 PM Bettina Hale: `GET /me`

### Mon, Mar 22, 2027

- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:dep}/payments`

### Fri, Mar 26, 2027

- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Rev B against the room list: eleven differences listed for Yvette, kitchen and server room first"
- 3:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:t1}`

### Tue, Mar 30, 2027

- 2:15 PM Yvette Marchetti: Holman Construction submits the permit set to the city's development services bureau and emails Pradeep and Imelda the confirmation number with a review estimate of four weeks. [S1:4]
- 3:02 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Holman closes the corridor ceiling: grid raised six inches or the tray moves to the wall" (workaround) The answer is owed by Yvette, who isn't a member, so the item can't be assigned to her or remind her; it sits as an open sign-off with her name in the title text.. [S1:4]

### Thu, Apr 1, 2027

- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Status, April 1: permit submitted March 30, review expected to finish April 27"

### Fri, Apr 2, 2027

- 9:20 AM Renata Villanueva: `GET /me`
- 9:31 AM Renata Villanueva: `POST /t/{org}/projects/{project:prog}/items/{item:popta}/comments` "I'm leaning to A, but Holman hasn't given us their number for the annex and I won't sign for the kids' site before I see it. Joon, tell me if the license dat..."
- 3:42 PM Joon-ho Pak: `GET /me`
- 3:55 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:popta}/comments` "I'd rather wait two weeks and sign once. The license is inspected in August and nothing in April changes that, as long as somebody is reading Marisol's list ..."

### Thu, Apr 8, 2027

- 8:10 PM Thaddeus Brennan: The Facilities Committee meets on the second Thursday, April 8. Hollis and Reed's furniture quote of $212,600 is on the agenda and Angela Reed answers questions by phone for ten minutes.

### Fri, Apr 9, 2027

- 7:52 AM Thaddeus Brennan: `GET /me`
- 7:58 AM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:t3}/comments` "Committee approved Hollis and Reed at $212,600 last night, four to zero with one absent, with the order to be placed before April 12. Delivery is their probl..."
- 10:35 AM Imelda Castañeda: `GET /me`
- 10:48 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items` "Hollis and Reed: 34 workstations, task chairs, boardroom and training-room tables"
- 11:20 AM Angela Reed: Angela Reed emails the manufacturer's order acknowledgement: fourteen weeks from April 12, ship week of July 19, delivery to Holman's freight door booked later. [S1:5]

### Wed, Apr 14, 2027

- 3:48 PM Yvette Marchetti: Yvette Marchetti emails the guaranteed prices for both builds: $668,400 for the third floor and $171,400 for the annex, each over its allowance, with the change-order terms. [S1:4]
- 4:20 PM Pradeep Tathineni: `GET /me`
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/docs` "holman-guaranteed-price-third-floor-2027-04-13.pdf"
- 4:27 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:gmphq}/done?p={project:hq}`
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/docs` "holman-guaranteed-price-division-annex-2027-04-13.pdf"
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:gmpprog}/done?p={project:prog}`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Committee accepts Holman's guaranteed price of $668,400, $44,400 over the $624,000 allowance"
- 5:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Renata accepts Holman's price for the annex, $171,400, $12,400 over the $159,000 allowance"

### Thu, Apr 15, 2027

- 9:30 AM Yvette Marchetti: Yvette answers the corridor question by email: raise the grid six inches for $6,820 with no added days, or run the tray on the wall for $5,300 and four more days.
- 10:12 AM Pradeep Tathineni: `GET /me`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Holman change order 1: raise the corridor ceiling six inches so the cable tray fits" (workaround) A landlord's change order is not neon1's change, but the change record is the nearest thing: its price and days are Holman's, and the committee's approval is recorded as agreeing to it.. [S1:5]
- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:ceiling}`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/stream` "Holman answered the ceiling question and needs a yes before it files its permit revision on Thursday. Thad, it's $6,820 and costs no days. I know it's over y..." [S1:4]

### Fri, Apr 16, 2027

- 6:44 AM Thaddeus Brennan: `GET /me`
- 6:52 AM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:co1}/comments` "I've sent the committee the two prices and the four days. I'll tell you tonight where it stands, and I'll initial it only after three of the five have answer..."

### Sun, Apr 18, 2027

- 8:21 PM Thaddeus Brennan: Four of five answered yes by Sunday evening; the fifth is on a flight. Tad opens the change on his phone from the couch. `POST /t/{org}/projects/{project:hq}/items/{item:co1}/approve-change` (workaround) Four committee members answered by email and Tad records the agreement alone; the other three yeses are in his comment, not on the record..

### Mon, Apr 19, 2027

- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:co1}/comments` "Thanks, Thad. I've sent Yvette the yes with your initials and the four committee names Thad listed. She'll price the lighting move in the same revision and s..."

### Tue, Apr 20, 2027

- 8:48 AM Renata Villanueva: `GET /me`
- 8:57 AM Renata Villanueva: `POST /t/{org}/projects/{project:prog}/items/{item:popta}/approve`
- 9:04 AM Renata Villanueva: `POST /t/{org}/projects/{project:prog}/proposals/{item:pprop1}/refresh`
- 9:10 AM Renata Villanueva: `POST /t/{org}/projects/{project:prog}/items/{item:pgmpsign}/comments` "I read Holman's annex price last night. $12,400 over is real money for us, but the fence and the water heater are in it and I'm not going to argue the kids o..."
- 1:30 PM Pradeep Tathineni: `GET /me`
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/proposals`

### Wed, Apr 21, 2027

- 6:12 PM Renata Villanueva: `GET /me`
- 6:20 PM Renata Villanueva: `POST /t/{org}/projects/{project:prog}/items/{item:popta}/approve`
- 6:34 PM Renata Villanueva: `PATCH /t/{org}/projects/{project:prog}/items/{item:pgmpsign}`

### Thu, Apr 22, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:16 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:prog}` **(gap)** not recorded: project.opened_sensitive.
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:pdep}/issue`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "License and plan"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "Holman builds the annex"
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "Fit-out and inspection"
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/parts` "Open and watch"
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Annex handed back with the yard fenced"
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "Network, check-in and doors working"
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "State license issued for the Division address"
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/deliverables` "First full week of care without a lost day"
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/labels` "License"
- 12:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/labels` "Waiting on Holman"
- 12:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Read Marisol's 31-page checklist against Holman's annex drawings, line by line"
- 12:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Book the fire marshal and the state inspection for the week of August 30"
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Check-in: four tablets, a sign-in routine and an authorized-pickup list for 64 children"

### Mon, Apr 26, 2027

- 3:15 PM Yvette Marchetti: Monday's call with Holman: the city's plans examiner has the permit set on a three-week pile and Yvette expects a correction notice, not a permit, by April 27.

### Tue, Apr 27, 2027

- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:riskpermit}/comments` "April 27 was the date and there's no permit. Holman expects a correction notice this week, which resets the review clock by about two weeks. I've told Angela..."

### Thu, Apr 29, 2027

- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Status, April 29: no permit yet, and every date after it has moved the same number of days"

### Mon, May 3, 2027

- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:pdep}/payments`
- 2:10 PM Yvette Marchetti: The city's correction notice arrives with five items: fire-alarm sheets missing, an accessible counter in the kitchen, a door width at the training room, and two sprinkler head locations.

### Tue, May 4, 2027

- 10:35 AM Imelda Castañeda: `GET /me`
- 10:51 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:riskpermit}/comments` "Yvette called me instead of emailing, which tells me how she feels about it. She says the kitchen counter is a wording problem and the door is a real 36 inch..."

### Fri, May 7, 2027

- 1:20 PM Yvette Marchetti: Holman resubmits the corrected permit set to the city on Friday afternoon and emails the confirmation to Imelda and Pradeep.

### Mon, May 10, 2027

- 10:08 AM Pradeep Tathineni: `GET /me`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Permit correction notice read, Holman's resubmittal checked against rev B, three-way call with Yvette and Dewey on the tray route"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:gmpsign}/comments` "For Thursday: Holman's guaranteed price is $668,400 and the corridor change order makes it $675,220. Against the $624,000 allowance that is $51,220 from the ..."
- 10:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:gmpsign}` "Committee accepts Holman's price of $675,220 with change order 1, $51,220 over the $624,000 allowance"

### Thu, May 13, 2027

- 8:20 PM Thaddeus Brennan: The committee meets on Thursday May 13 and votes four to one to accept Holman's price from the building reserve. The dissent is about the reserve, not the building.

### Fri, May 14, 2027

- 6:55 AM Thaddeus Brennan: `GET /me`
- 7:03 AM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:gmpsign}/comments` "Accepted, four to one, $51,220 from the reserve. The dissent wants the reserve back to $150,000 by December and I said we'd write it into next year's budget,..."
- 7:09 AM Thaddeus Brennan: `PATCH /t/{org}/projects/{project:hq}/items/{item:gmpsign}`

### Tue, May 18, 2027

- 3:35 PM Yvette Marchetti: The city issues the building permit. Yvette emails it with a revised schedule: mobilization June 2, substantial completion Friday, September 3, three weeks after the lease letter's August 13. [S1:3]
- 4:20 PM Pradeep Tathineni: `GET /me`
- 4:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/parts/{part:p4}`
- 4:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/parts/{part:p3}`
- 4:47 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/parts/{part:p2}`
- 4:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/deliverables/{deliverable:d2}`
- 5:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/deliverables/{deliverable:d3}`
- 5:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/deliverables/{deliverable:d1}`

### Wed, May 19, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Status, May 19: permit issued 21 days late, handback is September 3, move is the last weekend"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:t4}/comments` "The corridor tray question is closed and the grid is being raised. Dewey's pathway work starts the week of June 14 above Holman's rough-in. I'll mark this do..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:p1}/issue`

### Fri, May 21, 2027

- 2:50 PM Pradeep Tathineni: `POST /t/{org}/events` "Holman owner meeting, third floor and annex"
- 3:08 PM Pradeep Tathineni: `POST /t/{org}/events` "Last day nothing can move: Alberta Street keys back"
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/events` "Division annex opens to children"

### Wed, May 26, 2027

- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:pt1}`
- 3:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:pt1}/comments` "Done. Of Marisol's 31 pages, 24 are drawn correctly, 5 are to be built and tested at the end, and two I couldn't read from the drawings: the hot water temper..."

### Wed, Jun 2, 2027

- 8:40 AM Yvette Marchetti: Holman mobilizes on the third floor: dumpsters at the loading dock, demolition of the old tenant's ceiling, a sign-in sheet at the freight door that Imelda has been asked to photograph weekly. [S1:4]

### Fri, Jun 4, 2027

- 10:55 AM Bettina Hale: `GET /me`
- 11:08 AM Bettina Hale: `POST /t/{org}/projects/{project:hq}/items/{invoice:p1}/comments` "Paid in this morning's batch under PO TY-2027-0112, $7,200. I'll send you the remittance if you want it, otherwise the bank reference is the date."

### Mon, Jun 7, 2027

- 10:12 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:p1}/payments`
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Holman's owner meeting every Tuesday: minutes on this page the same day" [S1:4]

### Tue, Jun 8, 2027

- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:oac}/comments` "June 8, first owner meeting. Demolition is done and the floor is bare to the slab. Holman owes us the lighting drawings and the final door schedule by June 1..." [S1:4]

### Thu, Jun 10, 2027

- 7:50 PM Thaddeus Brennan: The Facilities Committee meets on June 10. It hears a ten-minute status, asks again about the holdover figure, and decides nothing.

### Mon, Jun 14, 2027

- 3:20 PM Dewey Lindgren: Northline's two-person crew starts the cable pathways above Holman's finished rough-in, working the corridor first. [S1:5]

### Tue, Jun 15, 2027

- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:oac}/comments` "June 15. Lighting drawings arrived, the door schedule didn't; Yvette says Thursday. The boardroom millwork choice is open on our side. I've asked Imelda and ..." [S1:4]

### Wed, Jun 16, 2027

- 9:35 AM Priscilla Nyland: `GET /me`
- 9:48 AM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items` "Can we keep the oak reception desk the Hendersons donated in 2013?" [S1:1]
- 12:30 PM Imelda Castañeda: `GET /me`
- 12:44 PM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:oakdesk}/comments` "I love it and it can't go in the lobby: it's four inches deeper than the accessible counter Holman is building and the door schedule has no room to swing aro..." [S1:6]

### Thu, Jun 17, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:oakdesk}/triage`

### Tue, Jun 22, 2027

- 1:10 PM Dewey Lindgren: Walk of the corridor with Pradeep and Yvette's superintendent: the tray fits under the raised grid with two inches to spare, and Dewey photographs every sleeve through the fire wall. [S1:5]
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:t4}`
- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Walked the corridor pathways with Yvette's superintendent and Dewey, photos of every fire-wall sleeve filed for the permit record"

### Mon, Jun 28, 2027

- 7:20 AM Yvette Marchetti: A heat advisory: 103 degrees on Monday and 106 on Tuesday. Holman sends its crews home at noon on both days and Northline stops at 1 pm.

### Tue, Jun 29, 2027

- 2:15 PM Angela Reed: Angela Reed calls Imelda and emails Pradeep: the task-chair maker has a backorder on the gas-lift cylinders. Twenty-two chairs ship September 17 instead of August 20. [S1:5]

### Wed, Jun 30, 2027

- 10:40 AM Pradeep Tathineni: `GET /me`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "22 task chairs arrive September 17, the week before the move" [S1:5]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:t3}/comments` "Angela, thank you for the call. The chairs are the only late piece. Could you price 22 loaner chairs through the first week of October, and tell me whether t..." [S1:5]

### Thu, Jul 1, 2027

- 9:30 AM Angela Reed: Angela replies in writing: desks and tables ship July 19 as ordered, and she can supply 22 loaner chairs through October 8 for $1,150, delivered with the desks.
- 11:12 AM Imelda Castañeda: `GET /me`
- 11:26 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:riskchair}/comments` "$1,150 is under my $5,000, so I'm saying yes to the loaner chairs. Priscilla, please plan for the old chairs to go to the dumpster on September 30 and not be..."

### Tue, Jul 6, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:hq}`
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:rackbuy}`
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:oac}/comments` "July 6, after the holiday weekend. Rough-in inspections are scheduled for the 13th and Holman believes they'll pass. Northline has 61 of 238 drops pulled, ah..."

### Thu, Jul 8, 2027

- 7:30 PM Thaddeus Brennan: The July 8 committee meeting runs six minutes. Tad reports the two change orders Holman has asked about and asks Imelda to hold them for the August agenda.

### Tue, Jul 13, 2027

- 2:35 PM Yvette Marchetti: The city's rough-in inspections of the third floor pass on the first visit, electrical and framing both, and Yvette tells the owner meeting afterward that the ceiling close-up can start July 19.

### Wed, Jul 14, 2027

- 10:30 AM Joon-ho Pak: `GET /me`
- 10:44 AM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items` "The yard needs shade or the children can't use it from 3 to 5 in September" [S1:6]
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:shade}/triage`

### Thu, Jul 15, 2027

- 8:50 AM Yvette Marchetti: Yvette's change order 1 for the annex arrives as a PDF: two shade sails on Holman's footings, $2,950, six working days if approved by July 23.
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Holman change order 1 for the annex: two shade sails on the yard fence posts" (workaround) Holman's change order for the annex is logged as a change item. Its price is Holman's and it needs Imelda's yes, not an increase to neon1's fee..

### Fri, Jul 16, 2027

- 9:12 AM Imelda Castañeda: `GET /me`
- 9:21 AM Imelda Castañeda: `POST /t/{org}/projects/{project:prog}/items/{item:pco1}/comments` "Joon has made the case and the number is under my line. Renata is away from Monday, so I'll sign this one now and tell her when she's back."
- 9:28 AM Imelda Castañeda: `POST /t/{org}/projects/{project:prog}/items/{item:pco1}/approve-change` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..

### Mon, Jul 19, 2027

- 8:30 AM Renata Villanueva: Renata starts her week away with her family and puts an out-of-office on her phone for the board and funders.

### Tue, Jul 20, 2027

- 3:18 PM Yvette Marchetti: Holman's mechanical engineer says the server closet needs its own cooling: a ductless unit and a condensate line, $5,900, eight working days, orders due before July 30.

### Wed, Jul 21, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Holman change order 2: a ductless cooling unit and condensate line for the server room" (workaround) Holman's second change order is held as a change item, and the approval comes from a committee email vote that 1NEON can't see..
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/stream` "Holman needs an answer by July 29 on a $5,900 cooling unit for the server room. Thad, I've written it up under change order 2. Imelda, please give the commit..."

### Thu, Jul 22, 2027

- 6:48 AM Thaddeus Brennan: `GET /me`
- 6:56 AM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:co2}/comments` "I don't like a $5,900 box for a closet, but I like a dead server room less. Asking the committee by email tonight. If they say no, I'd want Dewey to quote a ..."

### Fri, Jul 23, 2027

- 9:10 PM Thaddeus Brennan: The committee answers by email through Friday: three yes, one asks about the fan option, one doesn't reply. Tad counts three of five on Friday night and decides it is enough. `POST /t/{org}/projects/{project:hq}/items/{item:co2}/approve-change` (workaround) The committee's three yeses live in email and Tad's comment; the record shows only his initials..

### Mon, Jul 26, 2027

- 7:20 AM Renata Villanueva: `GET /me`
- 7:38 AM Renata Villanueva: `POST /t/{org}/projects/{project:prog}/items/{item:pco1}/comments` "Back. I'm fine with the shade sails and with Imelda signing them, but next time tell me first by text. I'd rather be disturbed on a beach than hear it from t..."
- 7:46 AM Renata Villanueva: `POST /t/{org}/projects/{project:prog}/items/{item:pco1}/approve-change`

### Wed, Jul 28, 2027

- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Cabling and audio-visual pass two: the raised corridor, the split training room and the boardroom floor boxes" [S1:5]
- 5:10 PM Thaddeus Brennan: `GET /me`
- 5:20 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:ch1}/comments` "I'm fine with $2,400 for Pradeep's hours because it's within what I said I'd initial. The $4,180 to Northline is Imelda's call and I've told her I have no ob..."
- 5:26 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:ch1}/approve-change`

### Tue, Aug 3, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:oac}/comments` "August 3. Ceiling close-up is 70 percent done and the finish paint starts Monday. Northline has 214 of 238 drops pulled and will terminate after the paint. H..."
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Change order 1 and 2 reviews, Dewey's second quote checked against the split-room drawing, July owner meetings"

### Tue, Aug 10, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:oac}/comments` "August 10. Paint is on the walls in the colors Renata chose, and the floor looks bright even before the carpet. Millwork for the boardroom arrives Thursday. ..." [S1:8]

### Fri, Aug 13, 2027

- 2:40 PM Yvette Marchetti: Holman gives the Division annex back on the original date. The fence is up, the sails are hung, and Joon walks through with Yvette's superintendent and a clipboard. [S1:2]
- 3:15 PM Joon-ho Pak: `GET /me`
- 3:30 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:pt2}/comments` "Walked it with Holman's superintendent. The yard is shady in the late afternoon, the light in the care room is better than I expected, and the hot water at t..." [S1:6]

### Mon, Aug 16, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Walk Marisol's list at the annex with Joon before anyone books the inspection" [S1:8]
- 2:30 PM Pradeep Tathineni: Pradeep and Joon test the four hand sinks with a probe thermometer: 131, 129, 127 and 118 degrees. Yvette's plumber says the heater was set for the kitchenette, not the children.
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Thermostatic mixing valve at the four hand sinks, set at or under 120 degrees" (workaround) The plumber who owes the fix is not a member of the page, so the task is mine to chase and has no assignee or reminder for Yvette's crew..

### Tue, Aug 17, 2027

- 10:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:hq}`
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:fwbuy}`
- 10:58 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:hq}`
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:wifibuy}`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:oac}/comments` "August 17. Terminations start Thursday and Holman's final clean is the week of August 30. The elevator inspection is booked for the 31st; if it fails, the fr..." [S1:4]

### Wed, Aug 18, 2027

- 9:10 AM Joon-ho Pak: `GET /me`
- 9:24 AM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:pcheck}/comments` "Fence and gate look right to me, but the latch is at my chest, not above a child's reach. I measured the gate latch at 38 inches and I think the form says 48..."
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:pcheck}/comments` "Good catch. Marisol's page does say 48 inches to the bottom of the latch. I'll ask Yvette's carpenter to move it this week and measure again with you before ..."

### Thu, Aug 19, 2027

- 9:50 AM Dewey Lindgren: Northline's crew cables the annex in one day: eleven drops, the front-door reader and the wall plates for the four tablets. Dewey leaves the labelled panel photo with Pradeep. [S1:5]

### Fri, Aug 20, 2027

- 11:15 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:prog}` **(gap)** not recorded: project.opened_sensitive.
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:annexbuy}`
- 4:05 PM Joon-ho Pak: The summer camp's last afternoon. Joon says goodbye to 61 children and spends the evening taping the Division floor plan on the care-room wall.

### Tue, Aug 24, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:pvalve}/comments` "Yvette's plumber installed the mixing valve Monday and the carpenter moved the gate latch to 49 inches. I tested the sinks this morning with Joon's probe: 11..."
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:pvalve}`

### Wed, Aug 25, 2027

- 1:30 PM Yvette Marchetti: The fire marshal's inspector visits the annex at two and clears it with one correction: the exit sign above the yard door is on the wrong side of the frame.

### Thu, Aug 26, 2027

- 8:12 AM Joon-ho Pak: `GET /me`
- 8:26 AM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:pt2}/comments` "Fire marshal's paper is in my hands except for the exit sign, which Holman's electrician moved yesterday. State inspection is Tuesday the 31st at 10 and Mari..."
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Status, August 26: annex built, hot water and latch fixed, fire marshal clear, state inspection Tuesday"

### Fri, Aug 27, 2027

- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Decision, August 27: one move weekend, September 25 and 26, no partial move" [S1:3]
- 1:02 PM Thaddeus Brennan: `GET /me`
- 1:10 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:mdays}/comments` "I read the decision on my lunch break. The one move weekend is right. If it goes to October 2, the committee has already heard the $700 and I won't ask anyon..."

### Tue, Aug 31, 2027

- 10:15 AM Marisol Quintero: State inspection at 10 with Marisol, Joon, Pradeep and Holman's superintendent. She measures a hand sink at 128 degrees and an unmarked gate latch on the yard side at 38 inches. [S1:2]
- 1:45 PM Joon-ho Pak: `GET /me`
- 1:58 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items` "The state inspector found two things: one sink at 128 degrees and a second latch at 38 inches"
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/waiting`
- 2:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:pinc1}/comments` "I've called Yvette, who is sending the plumber and the carpenter tomorrow at seven. The fifth sink wasn't on the list because Holman's drawing didn't show a ..."

### Wed, Sep 1, 2027

- 7:40 AM Yvette Marchetti: Holman's plumber resets the mixing valve and adds a second one at the staff-room sink. The carpenter raises the unmarked latch and re-hangs the gate hardware, finishing by noon.

### Thu, Sep 2, 2027

- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:pinc1}/comments` "Joon and I measured the five sinks at 114, 116, 117, 115 and 118 degrees, and both gate latches at 49 and 50 inches. Photos are on the file. Joon is writing ..."
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Second inspection preparation: sink and latch measurements with Joon, Holman calls, write-up for Marisol's visit, a Friday site visit"

### Fri, Sep 3, 2027

- 11:20 AM Marisol Quintero: Marisol re-inspects at 10:30 and finds every sink under 120 and both latches above 48 inches. She emails the license at 1:50 and says she's glad it was a small list. [S1:2]
- 2:40 PM Joon-ho Pak: `GET /me`
- 2:48 PM Joon-ho Pak: `POST /t/{org}/docs` "state-license-division-annex-school-age-2027-09-03.pdf"
- 2:49 PM Joon-ho Pak: `POST /t/{org}/docs/{doc:license}/done?p={project:prog}`
- 2:55 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:pinc1}/comments` "We have the license. I'm going to put it in a frame in the front hall and cry in the car. Thank you both, I'd braced for another week."
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/waiting/clear`
- 3:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:pinc1}`
- 3:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:pcheck}`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:pp1}/issue`
- 4:30 PM Yvette Marchetti: At four on Friday Holman hands the third floor back at substantial completion. Yvette signs the walk-through form with Imelda and Pradeep and lists 41 punch items for the next two weeks. [S1:3]

### Tue, Sep 7, 2027

- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Status, September 7: the floor is ours, 27 days to the move weekend" [S1:3]
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices`
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:p2}/issue`
- 3:10 PM Joon-ho Pak: Opening day at the Division annex: the buses pull to the curb at 2:35 and 64 children walk into a bright room that smells of new carpet. `GET /me` [S1:6]
- 3:25 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:pickup}/comments` "First afternoon done. 64 signed in by 3:05, every one signed out to a named adult, and a seven-year-old told me the yard is better than the old one. The tabl..." [S1:6]

### Wed, Sep 8, 2027

- 9:25 AM Angela Reed: Hollis and Reed's crew arrives at Holman's freight door at 10 for the first load: 34 workstations and the training-room tables, with the 22 loaner chairs on the second truck.
- 12:45 PM Priscilla Nyland: `GET /me`
- 12:58 PM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items/{item:t3}/comments` "first truck is up. desks are the right size but six are the light gray, not the slate we picked. the boardroom table has a scratch on one end about as long a..." [S1:8]
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:t3}/comments` "Photos received. I've sent Angela the order sheet beside Priscilla's photos and asked for a replacement for the table end and the six desk tops on the next t..."

### Thu, Sep 9, 2027

- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Network core racked and patched: firewall, core and floor switches, battery, 14 access points hung by Northline, first ping from every floor"

### Fri, Sep 10, 2027

- 10:20 AM Dewey Lindgren: Dewey's last cable terminations on the third floor: 238 of 238 drops tested and labelled, and the boardroom camera and two screens working with a laptop cable on the table. [S1:5]
- 2:00 PM Imelda Castañeda: `GET /me`
- 2:15 PM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:r4}/comments` "The signs for Burnside, Hawthorne, Sellwood and the Tilikum came from the sign shop yesterday and they look like a place families would know. The Tilikum is ..." [S1:7]

### Mon, Sep 13, 2027

- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Wi-Fi in the care room dropped for 12 minutes at 3:10 on the second afternoon"
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items/{item:pinc2}/comments` "Cause: the switch ran out of power for the two access points and the tablet dock at once, and I should have measured it on August 20. I've moved the dock to ..."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Wi-Fi power fault found and fixed on site, dock moved to its own injector, watched through pickup. My miss, not billed"

### Tue, Sep 14, 2027

- 3:40 PM Joon-ho Pak: `GET /me`
- 3:52 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:pinc2}/comments` "A full week, September 7 to 14, and no afternoon cancelled. One twelve-minute scare, which the staff handled on paper without a pause. I'd call the opening d..."
- 4:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:prog}/items/{item:pinc2}`

### Wed, Sep 15, 2027

- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/events` "Phone numbers move to the new system, 6 pm Friday"
- 11:38 AM Pradeep Tathineni: `POST /t/{org}/events` "Move weekend: Alberta Street to the third floor" [S1:3]
- 3:50 PM Dewey Lindgren: The fiber installer arrives at the demarc with the wrong splitter and has no spare. Dewey stays two hours, then books the next truck for Friday morning. [S1:5]

### Thu, Sep 16, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Doors, fobs and the lobby release: 20 minutes, Thursday September 23 at 12:15" [S1:6]
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Phones, the Tilikum boardroom and the training-room screens: 30 minutes, Thursday September 23 at 1:00" [S1:7]

### Fri, Sep 17, 2027

- 2:35 PM Bettina Hale: `GET /me`
- 2:48 PM Bettina Hale: `POST /t/{org}/projects/{project:hq}/items/{invoice:p2}/comments` "Progress 2 is in today's batch, $10,800 under PO TY-2027-0112. Thad signed the release this morning after he walked the floor last week."

### Mon, Sep 20, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:p2}/payments`
- 10:44 AM Tyrell Booker: Tyrell Booker confirms by phone with Pris and Pradeep: ten movers and two trucks at 7 on Saturday, one with a liftgate, crates delivered Thursday to each floor.
- 1:30 PM Priscilla Nyland: `GET /me`
- 1:42 PM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items/{item:t6a}/comments` "crates are labeled for 31 desks and the other three belong to people who start monday the 27th, so those crates ship empty. counselors have asked if their lo..."

### Tue, Sep 21, 2027

- 9:50 AM Pradeep Tathineni: `GET /me`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:oac}/comments` "September 21. 29 of Holman's 41 punch items are done. The twelve left include three door closers, the counseling room 2 lock, which is keyed backwards, and t..." [S1:4]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "A second fiber visit, a Friday-night phone cutover and a stand-by morning for the desk phones"
- 9:35 PM Thaddeus Brennan: `GET /me`
- 9:44 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:ch2}/comments` "The splitter wasn't your fault and I'd rather pay $1,800 than have the phones be the thing that goes wrong. Initialing now. Please keep it to the 12."
- 9:49 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:ch2}/approve-change`

### Wed, Sep 22, 2027

- 11:00 AM Pradeep Tathineni: `GET /me`
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Room-by-room test: 34 desks, five meeting rooms, the Tilikum and the server room, with the person who sits there"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:hchk}/comments` "Tested 34 desks with Priscilla. Three jacks were dead behind the finance row and Dewey patched them in 40 minutes. One phone had a wrong extension and one sc..."

### Thu, Sep 23, 2027

- 12:20 PM Imelda Castañeda: `GET /me`
- 12:34 PM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:train1}/comments` "Both sessions are done and 17 of us came. The lobby release trips up everyone: people press it twice and lock the door. We wrote a card for the front desk an..."
- 12:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:train1}`
- 12:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:train2}`

### Fri, Sep 24, 2027

- 9:20 AM Angela Reed: The chair maker's truck reaches Hollis and Reed's dock a day early. Angela delivers 20 of the 22 chairs at Holman's freight door at noon; the other two come October 6.
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:riskchair}/comments` "Twenty chairs are up and the 22 loaners are staying until the last two arrive. Angela says October 6 for the remaining pair and the six replacement desk tops..."
- 2:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:hchk}`
- 7:35 PM Pradeep Tathineni: At 6:40 the old provider releases the numbers and the new carrier takes them at 7:25. Pradeep and Imelda each call the main line from their own phones, and the third-floor desk phone rings.

### Sat, Sep 25, 2027

- 8:30 AM Priscilla Nyland: `GET /me`
- 4:20 PM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items/{item:t6}/comments` "floors 1 and 2 are unloaded, 172 crates, nothing broken. tyrell's guys are fast. we hit the freight door window at 2:40 and they had to wait for holman's tru..." [S1:5]
- 4:40 PM Pradeep Tathineni: Pradeep powers down the Alberta Street rack at 4:30 after a final backup, rolls it out to the truck and spends the evening on the third floor wiring desks to the numbered jacks.

### Sun, Sep 26, 2027

- 2:25 PM Tyrell Booker: The second truck's liftgate fails at 1:20 on Sunday with the server rack and 40 crates aboard. Tyrell sends a replacement truck from the yard and the unload finishes three hours late.
- 9:30 PM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items/{item:t6}/comments` "all of floor three and the server rack are in, the oak desk is in the training room and everyone's crates are by their desks. we finished at 9:15. the lobby ..."
- 9:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Move weekend: Alberta Street rack down, server rack and desks wired on the third floor, Sunday cutover checks"

### Mon, Sep 27, 2027

- 8:05 AM Renata Villanueva: `GET /me` [S1:6]
- 8:18 AM Renata Villanueva: `POST /t/{org}/projects/{project:hq}/items/{item:r1}/comments` "Walked in at 7:50 with my coffee and the whole floor was full of light and our people. A counselor stood at the window in Hawthorne and said it felt like a p..." [S1:6]
- 9:40 AM Imelda Castañeda: `GET /me`
- 9:52 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items` "Wi-Fi is weak in the kitchen and in Hawthorne, and the copier can't find the network"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:hinc1}/comments` "On my way. The Hawthorne access point is on the same channel as the one in the next suite, and the kitchen's sits behind a steel soffit. The copier's network..."
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:hinc1}/comments` "Channels set, the kitchen access point moved six feet to the open side of the soffit, and the copier is on a live jack. I walked the floor with a phone testi..."
- 2:45 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:hinc1}`

### Tue, Sep 28, 2027

- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Status, September 28: everyone is in the new suite and nothing is left in the old one that matters" [S1:3]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Monday after the move: Hawthorne and kitchen Wi-Fi, copier jack, a phone walk of every desk, three extensions corrected"

### Wed, Sep 29, 2027

- 12:40 PM Priscilla Nyland: `GET /me`
- 12:52 PM Priscilla Nyland: `POST /t/{org}/docs` "shredding-certificate-alberta-street-2027-09-29.pdf"
- 12:53 PM Priscilla Nyland: `POST /t/{org}/docs/{doc:shred}/done?p={project:hq}` (workaround) The file uploads, but the page has no proper place for a certificate proving old client files were destroyed..
- 1:05 PM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items/{item:r2}/comments` "shredder took the six locked bins at 11 and gave me the certificate, it's attached. the last desks went to the donation pickup at 2. tomorrow it's the cleane..."

### Thu, Sep 30, 2027

- 10:35 AM Imelda Castañeda: The Alberta Street landlord's manager walks the empty building with Imelda at ten. The old director's carpet is stained and he keeps $400 of the deposit; Imelda counts 61 keys onto the table. `GET /me`
- 10:48 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:mdays}/comments` "Keys are back at 10:50 on September 30, signed for, and the landlord accepted the building. He'll keep $400 of the deposit for the carpet and nothing else. S..."
- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:mdays}`

### Fri, Oct 1, 2027

- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Alberta Street walk-through support, key count, last equipment pickups and the old rack's wipe and recycling record"

### Mon, Oct 4, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:rhq}/issue`
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices`
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:rprog}/issue`

### Tue, Oct 5, 2027

- 9:30 AM Cordell Ashworth: Cordell Ashworth emails the building rules for the third floor: after-hours air-conditioning requests, freight door booking, visitor parking and the fob replacement fee. [S1:4]

### Wed, Oct 6, 2027

- 12:05 PM Angela Reed: Angela's crew delivers the last two chairs and the six slate desk tops, takes the six wrong ones, and collects the 22 loaner chairs from the third floor on the way out. [S1:5]
- 1:10 PM Priscilla Nyland: `GET /me`
- 1:22 PM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items/{item:riskchair}/comments` "all 22 new chairs are here and the loaners are gone. the six new desk tops are slate and the boardroom table end was replaced too. you can barely tell which ..."
- 2:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:riskchair}`

### Thu, Oct 7, 2027

- 11:40 AM Bettina Hale: `GET /me`
- 11:52 AM Bettina Hale: `POST /t/{org}/projects/{project:prog}/items/{invoice:pp1}/comments` "Division progress 1 is $5,040 under PO TY-2027-0131 and it's in tomorrow's batch. The reimbursement invoice for the annex equipment I'll pay with it if the r..."

### Mon, Oct 11, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:pp1}/payments`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:rprog}/payments`

### Tue, Oct 12, 2027

- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:gmpsign}/comments` "For Thursday's committee, the close-out figures. Holman's price with both change orders is $681,120 against the $624,000 allowance, so $57,120 from the reser..."
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/docs` "closeout-cost-summary-third-floor-2027-10-12.xlsx"
- 11:06 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:costsum}/done?p={project:hq}` (workaround) The cost summary is a spreadsheet Pradeep built by hand from the vendors' quotes and invoices; nothing in 1NEON holds Tamarack's own budget lines, commitments and payments..

### Thu, Oct 14, 2027

- 8:05 PM Thaddeus Brennan: The October 14 committee meets in the Tilikum, the first meeting in the new boardroom. Tad asks where the $57,120 sits in the books and Bettina answers from Pradeep's sheet.

### Fri, Oct 15, 2027

- 7:50 AM Thaddeus Brennan: `GET /me`
- 7:58 AM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{item:gmpsign}/comments` "The committee accepted the close-out figures last night. A request for next time: I want to see the allowance, what's committed and what's paid on one page a..." (workaround) Tad asks to see the budget as the work goes: allowance, committed, invoiced and paid for each vendor. 1NEON has no budget for the client's own spending..
- 10:30 AM Cordell Ashworth: Holman's architect sends the as-built drawing set for the third floor and the annex. Sheet A-5, the corridor ceiling plan, still shows the original grid height.
- 1:15 PM Pradeep Tathineni: `GET /me`
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/docs` "as-builts-third-floor-and-annex-rev-1.pdf"
- 1:31 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:asbuilt1}/done?p={project:hq}`
- 1:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "As-built drawings, warranties and manuals are filed, and sheet A-5 is corrected" [S1:4]
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Network, phones and door records are in Tamarack's name, and the admin logins are Imelda's" [S1:8]
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "The third floor: who to call, how to add a person, the lobby release and a network failure"
- 2:45 PM Pradeep Tathineni: `POST /t/{org}/docs` "third-floor-network-diagram-and-door-list-rev-1.pdf"
- 2:46 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:netdiag}/done?p={project:hq}`
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "The annex: sign-in and pickup, a Wi-Fi failure on paper, the yard door and the water temperature check"
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "The license, the key list and the network admin logins are Tamarack's and Joon holds them"

### Mon, Oct 18, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:fin}/issue`

### Tue, Oct 19, 2027

- 9:05 AM Bettina Hale: `GET /me`
- 9:18 AM Bettina Hale: `POST /t/{org}/projects/{project:hq}/items/{invoice:fin}/comments` "I can pay $7,200 of this now. The two changes are $4,200, and purchase order TY-2027-0112 was cut for $36,000 and has $0 left. Thad has to sign a PO amendmen..."
- 8:05 PM Thaddeus Brennan: `GET /me`
- 8:12 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:fin}/dispute` (workaround) Nothing is wrong with the invoice; Tamarack's accounts payable just needs a purchase order amendment first. The dispute route is the nearest way to say part of an invoice is on hold and why..

### Wed, Oct 20, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{invoice:fin}/comments` "Understood, Bettina. The $7,200 is plain and the rest waits for the amendment. No reminder from me before the 29th."

### Fri, Oct 22, 2027

- 1:30 PM Cordell Ashworth: The architect's corrected sheet A-5 arrives from Holman with the grid at its raised height, and Cordell forwards it with the final certificate of occupancy for the third floor.
- 2:05 PM Pradeep Tathineni: `GET /me`
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/docs` "as-builts-sheet-a5-corrected-rev-2.pdf"
- 2:13 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:asbuilt2}/done?p={project:hq}` (workaround) Sheet A-5 replaces one page of the as-built set. 1NEON can't make the new file a version of the old one, so both stay on the page and the old one says rev 1 in its name..
- 2:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:h1}`
- 5:05 PM Thaddeus Brennan: `GET /me`
- 5:12 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/items/{invoice:fin}/comments` "PO TY-2027-0112 is amended to $40,200 as of this afternoon. Bettina has the signed form, and the $4,200 can go out in the 29th batch."

### Mon, Oct 25, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:fin}/dispute/resolve`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/handover`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/move`

### Tue, Oct 26, 2027

- 9:25 AM Imelda Castañeda: `GET /me`
- 9:40 AM Imelda Castañeda: `POST /t/{org}/projects/{project:hq}/items/{item:h2}/comments` "Checked against the live floor with Priscilla. The fob list has 58 names and two of them left in September, which we disabled from the runbook card in four m..."
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:hq}/items/{item:h2}`

### Wed, Oct 27, 2027

- 9:20 PM Thaddeus Brennan: `GET /me`
- 9:31 PM Thaddeus Brennan: `POST /t/{org}/projects/{project:hq}/handover/accept` [S1:8]

### Fri, Oct 29, 2027

- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Fixes free through November 30, then by the hour when you ask"
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/move`
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/handover`
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:pfin}/issue`

### Mon, Nov 1, 2027

- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:fin}/payments`
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/invoices/{invoice:rhq}/payments`

### Tue, Nov 2, 2027

- 12:20 PM Joon-ho Pak: `GET /me`
- 12:34 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/items/{item:prun1}/comments` "We ran the paper fallback on Wednesday with the Wi-Fi off, 61 children, and sign-in took four minutes longer than the tablets. The runbook matches the room e..."
- 12:50 PM Joon-ho Pak: `POST /t/{org}/projects/{project:prog}/handover/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..

### Wed, Nov 3, 2027

- 9:10 AM Renata Villanueva: `GET /me`
- 9:22 AM Renata Villanueva: `POST /t/{org}/projects/{project:prog}/handover/accept`
- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/items` "Fixes free through November 30, then by the hour"
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`

### Fri, Nov 5, 2027

- 10:30 AM Bettina Hale: `GET /me`
- 10:44 AM Bettina Hale: `POST /t/{org}/projects/{project:prog}/items/{invoice:pfin}/comments` "The balance of $3,780 is in today's batch under PO TY-2027-0131. That closes the annex's purchase order with nothing left over."

### Mon, Nov 8, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/invoices/{invoice:pfin}/payments`

### Tue, Nov 9, 2027

- 8:48 AM Priscilla Nyland: `GET /me`
- 9:02 AM Priscilla Nyland: `POST /t/{org}/projects/{project:hq}/items` "The Sellwood screen flickers when someone plugs in a laptop and the doorplate on Burnside says Burnside Room 2" [S1:7]
- 1:20 PM Pradeep Tathineni: `GET /me`
- 1:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:ask2}/triage`

### Wed, Nov 10, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "Sellwood screen: cable swapped for one rated for the run, flicker gone, watched for two meetings. Care plan, not billed"
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items/{item:ask2}/comments` "Sellwood is fixed: the cable behind the wall was a short-run type and Dewey sent a longer-rated one. I'll leave the plate with the sign shop, whose email is ..."

### Fri, Nov 12, 2027

- 2:40 PM Pradeep Tathineni: `GET /me`
- 2:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/items` "What I'd keep and what I'd change next time a nonprofit has to move" [S1:1]

### Tue, Nov 16, 2027

- 10:25 AM Pradeep Tathineni: `GET /me`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:prog}/move`

### Fri, Nov 19, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:hq}/move`
