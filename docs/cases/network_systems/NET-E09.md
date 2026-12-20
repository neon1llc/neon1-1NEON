# NET-E09: Lantern Yard replaces its flat coworking network without closing the building

Lantern Yard (13 staff, 90 active members, two floors), network systems, very involved, custom workflow, 2027-01-04 to 2027-09-24.

A coworking business hires neon1 for a staged network refresh after member calls and front desk terminals repeatedly drop. Its own clearance and pilot gates prevent a premature rollout. An incumbent's withheld configuration, an AP return, a missed cable route, and a payment-terminal failure require a revised schedule. The team accepts the segmented network, learns to operate it, and retains an unfunded cable drop as an explicit exception.

Replay: 453 events, 418 calls; 353 native, 14 workaround, 55 gap, 31 outside 1NEON; 4 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Engineer | super | lead_engineer | Works scheduled blocks around other engagements, morning survey and agreed evening windows. Laptop. |
| Ada Bell, General Manager | admin | decision_maker, sponsor | Front desk coverage weekdays 7 to 4, phone between member arrivals. Releases payments on Thursdays. |
| Milo James, Facilities Coordinator | admin | tech_contact | One or two administrative hours most weeks, phone-first, spreadsheets comfortable. Away Apr 19 to 23. |
| Tessa Varga, Member Volunteer | editor | stakeholder | Uses a screen reader and writes from laptop midday. Tests only volunteer sessions. |
| Noah Reed, Cabling Contractor | outside 1NEON | vendor | Insured contractor, evening work booked weeks ahead. Sends certification by email. |
| Evelyn Price, Landlord Manager | outside 1NEON | outside approver | Weekday replies only, requires written route and coverage. |
| Omar Reyes, ISP Technician | outside 1NEON | vendor | Ticket queue weekdays; no authority over LAN. |
| Cal Ward, Incumbent MSP Account Lead | outside 1NEON | vendor | Will answer contract emails; cannot release credentials without owner consent. |

## Sources

- **S1** [U.S. Government Accountability Office, government audit report](https://www.gao.gov/products/gao-22-104206) (large)
  1. "several phases are delayed"
  2. "poor documentation"
  3. "insufficient staff expertise"
  4. "without meeting defined exit criteria"
  5. "had not defined service level agreements"
  6. "cybersecurity shortfalls"

## Log

### Mon, Jan 4, 2027

- 9:08 AM Ada Bell: Ada asks for a 30-minute call after three tenants threaten to move desks. Nobody has an accurate map of the installed APs. [S1:2]
- 10:17 AM Pradeep Tathineni: `GET /me`
- 10:23 AM Pradeep Tathineni: `POST /orgs` "Lantern Yard"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:02 AM Ada Bell: `GET /me`
- 11:12 AM Ada Bell: `PUT /t/{org}/workflows` [S1:4]
- 11:25 AM Ada Bell: `POST /t/{org}/projects` "Lantern Yard network refresh"
- 11:31 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items` "Refresh the building Wi-Fi without closing member rooms"
- 11:38 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Keep July 30 in view. August is when tours for the fall membership drive start, and I need the meeting rooms then."
- 1:13 PM Milo James: `GET /me`
- 1:16 PM Milo James: `GET /t/{org}/projects/{project:main}`
- 1:21 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The cabinet sheet is taped to the door, dated 2024. It shows eight radios. I counted eleven from the ceiling tiles without lifting any." [S1:2]

### Tue, Jan 5, 2027

- 10:11 AM Pradeep Tathineni: The free introductory call confirms a 500 Mbps circuit, one location, and a board ceiling of $8,500 for hardware and cabling.
- 10:44 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:51 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:4]
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Current ISP handoff and incumbent topology" [S1:2]
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which rooms lose calls and when?"
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Guest access and building appliance are on uncertain segments" [S1:6]
- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Introductory call, preparation and request review"

### Wed, Jan 6, 2027

- 12:14 PM Tessa Varga: `GET /me`
- 12:18 PM Tessa Varga: `GET /t/{org}/projects/{project:main}/items/{item:complaints}/comments`
- 12:23 PM Tessa Varga: `POST /t/{org}/projects/{project:main}/items/{item:complaints}/comments` "The quiet room would be missing from a complaint count. I stopped booking it for calls in November. Please spell out room names on the measurement sheet."
- 12:29 PM Tessa Varga: `POST /t/{org}/projects/{project:main}/items/{item:flat}/comments` "My laptop sees the desk printer on the guest network. I did not try printing because that would affect staff." [S1:6]

### Thu, Jan 7, 2027

- 8:19 AM Milo James: `GET /me`
- 8:26 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:complaints}/comments` "Seventeen complaints collected by Ada since December 1. Six name the booth. Event room is only populated evenings, so weekday readings there are misleading."
- 8:41 AM Milo James: `POST /t/{org}/docs` "circuit-summary-redacted.txt"
- 8:42 AM Milo James: `POST /t/{org}/docs/{doc:circuit}/done?p={project:main}`
- 8:49 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:topology}/comments` "The 500 Mbps plan and modem model are in the redacted note. Northline still has to tell us who controls bridge mode."

### Mon, Jan 11, 2027

- 1:12 PM Evelyn Price: Evelyn replies that the building requires a drawn ceiling route, insurance proof and an agreed weekday access window before tiles can be lifted.
- 2:18 PM Milo James: `GET /me`
- 2:26 PM Milo James: `POST /t/{org}/projects/{project:main}/items` "Landlord route and insured contractor clearance" [S1:4]
- 2:32 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:landlord}/comments` "Evelyn says weekdays only. I've asked whether Thursday at 6:30 is acceptable, as the desk opens at seven."

### Tue, Jan 12, 2027

- 9:44 AM Cal Ward: Cal supplies an inventory PDF dated 2024. The incumbent will retain admin credentials and declines to release its controller backup under the current support agreement. [S1:2]
- 11:09 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Controller rebuild may be necessary" [S1:2]
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:topology}/comments` "Keep Cal's PDF as historical context. I will identify the uplink ports from the actual equipment and build a clean configuration. Do not reset any existing c..." [S1:2]

### Wed, Jan 13, 2027

- 6:13 PM Ada Bell: A 44-person evening event has three simultaneous west-wall call failures. Ada collects the times on paper before opening a floor check the next morning.

### Thu, Jan 14, 2027

- 8:06 AM Ada Bell: `GET /me`
- 8:12 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items` "West wall calls fail near the start of the evening event"
- 8:19 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:west}/comments` "Nobody asked for credit this time. The organizer wants written confirmation of our plan before reserving the room again in March."

### Tue, Jan 19, 2027

- 9:27 AM Pradeep Tathineni: Pradeep walks the building with Milo. They find -78 dBm at the booth wall and -75 dBm in the quiet room using the same laptop and channel. [S1:2]
- 11:09 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Booth call baseline"
- 11:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quiet room reading and reproducibility"
- 11:29 AM Pradeep Tathineni: Readings have to be marked on an external floor plan; a room-by-room heat map would expose the blind area beside the metal cabinet. **(gap)** Record RF readings by floor-plan location, device and timestamp with repeat survey comparison..
- 11:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Physical radio inventory and labelled switch ports" (workaround) Detailed serial, firmware and port relationships remain in the client's inventory.. [S1:2]
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Guest devices cannot reach staff printer or building controller"
- 11:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Door and camera paths retain vendor support" [S1:6]
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Desk terminal reaches processor before opening"
- 12:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Completed ten-minute calls in problem rooms"
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Initial building walk and baseline summaries"

### Wed, Jan 20, 2027

- 12:38 PM Tessa Varga: `GET /me`
- 12:45 PM Tessa Varga: `POST /t/{org}/projects/{project:main}/items/{item:quietbase}/comments` "My reader says Q-R on Milo's map as separate letters. A text table with the full room name and test point will be easier to compare."

### Thu, Jan 21, 2027

- 10:12 AM Omar Reyes: Northline confirms it can permit bridge mode in a scheduled ISP ticket, but the company will troubleshoot the demarcation only.
- 11:03 AM Milo James: `GET /me`
- 11:11 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:terminal}/comments` "Northline ticket LY17 covers the modem only. Ada has the terminal support number; I'll have the old patch lead labelled so she can get back to the original s..."

### Fri, Jan 22, 2027

- 9:22 AM Noah Reed: Noah looks at the closet without lifting tiles. Two bundles have identical labels. He quotes a trace visit before committing to the new route. [S1:2]
- 11:33 AM Milo James: `GET /me` [S1:2]
- 11:38 AM Milo James: `POST /t/{org}/projects/{project:main}/items` "Trace and label eleven existing runs before cable quote" **(gap)** not recorded: task.assigned.
- 11:54 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:trace}/comments` "LL on the old spreadsheet can mean lower lobby or left lounge. Noah wants a second person in the room to confirm each audible trace."

### Mon, Jan 25, 2027

- 10:08 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inventory}/comments` "Two ceiling labels transpose J4 and J7. Treat them as unidentified until Noah confirms the patch end. Neither gets a management address reserved yet." [S1:2]
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:4]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reuse existing radios and replace only the edge"
- 10:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Client-owned managed gateway, radios and staged migration" [S1:3]
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:managed}/comments` "Ongoing ISP support and controller subscription belong to Lantern Yard. During the 30-day defect period I reply within one business day. The desk needs a pho..." [S1:5]

### Tue, Jan 26, 2027

- 8:18 AM Ada Bell: `GET /me`
- 8:25 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:managed}/comments` "The two amounts total $8,100 from my equipment allowance. I have a separate services budget for $6,400. Do not commit the contractor until Evelyn answers."
- 8:37 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}`
- 11:45 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin. [S1:4]
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keep member access during business hours"
- 12:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:4]

### Wed, Jan 27, 2027

- 8:43 AM Milo James: `GET /me` [S1:3]
- 8:48 AM Milo James: `GET /t/{org}/projects/{project:main}`
- 8:54 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:managed}/comments` "I know how to trace a patch lead. I have never restored an AP controller. Reserve time for me to do one restore while you're present." [S1:3]

### Thu, Jan 28, 2027

- 9:06 AM Ada Bell: `GET /me`
- 9:09 AM Ada Bell: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:24 AM Ada Bell: `POST /t/{org}/agreement/sign`
- 9:29 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:managed}/approve` [S1:4]
- 11:18 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:23 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:deposit}` **(gap)** not recorded: invoice.updated.
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:deposit}/issue`

### Fri, Jan 29, 2027

- 10:11 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin. [S1:4]
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:4]
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Evelyn's ceiling route approval"

### Tue, Feb 2, 2027

- 10:21 AM Noah Reed: Noah traces J4 and J7 at accessible jacks without lifting ceiling tiles. J4 serves the quiet room and J7 feeds the booth; the closet labels are reversed. [S1:2]
- 11:33 AM Milo James: `GET /me`
- 11:40 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:trace}/comments` "Noah swapped the two paper tags at the patch panel. J4 is now tagged Quiet room, west desk. Three paths still disappear above the closed tiles." [S1:2]
- 11:48 AM Milo James: `POST /t/{org}/docs` "accessible-jacks-trace.csv" **(gap)** expected 201, got 400: Files can only answer a "file needed" item, a purchase, or a proposal in the same project..
- 11:48 AM Milo James: `POST /t/{org}/docs` "accessible-jacks-trace.csv" (workaround) Upload the trace to project Files after the task attachment is rejected..
- 11:49 AM Milo James: `POST /t/{org}/docs/{doc:trace}/done?p={project:main}`

### Thu, Feb 4, 2027

- 10:42 AM Ada Bell: Ada releases the $1,600 bank transfer on her Thursday accounts run, referencing the deposit and the board's services authorization.
- 12:08 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:deposit}/payments`

### Fri, Feb 5, 2027

- 9:38 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin. [S1:6]
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Draw isolated network and management access"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:door}/comments` "The vendor says its appliance has one routed uplink. Leave that cable and address untouched until their technician observes the new firewall test." [S1:6]
- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Logical network design and vendor dependency review"

### Mon, Feb 8, 2027

- 11:28 AM Evelyn Price: The landlord refuses the proposed event-room ceiling path because it crosses rated separation. She will consider the existing conduit and wants a traced sketch. [S1:4]
- 12:37 PM Milo James: `GET /me`
- 12:43 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:ceiling}/comments` "Insurance certificate accepted. The event room penetration is refused. Noah has been asked to measure the existing conduit, including room for the pull bend." [S1:4]
- 12:52 PM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:ceiling}` [S1:1]

### Tue, Feb 9, 2027

- 10:12 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two route alternatives remain after clearance refusal" [S1:4]
- 10:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:design}/comments` "The alternate route avoids any fresh penetration. Keep the event room out of the purchase quantities until Noah determines conduit capacity."

### Thu, Feb 11, 2027

- 10:54 AM Noah Reed: Noah identifies two usable conduit paths and one obstructed bend. Existing event-room cable passes certification but cannot readily be doubled. His revised quote is $3,100.
- 12:28 PM Milo James: `GET /me`
- 12:33 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:ceiling}/comments` "The shorter route saves $100 now. Noah will submit the marked-up plan himself so I don't accidentally promise work outside his insurance."

### Tue, Feb 16, 2027

- 9:19 AM Evelyn Price: Evelyn signs the revised route sketch and certificate for the two existing pathways. She specifies no new hole at the event-room wall; weekdays after 8 pm only. [S1:4]
- 11:29 AM Milo James: `GET /me`
- 11:34 AM Milo James: `POST /t/{org}/docs` "ev-price-route-clearance.pdf" (workaround) The clearance is uploaded against the landlord file request. The related signoff cannot take an attachment..
- 11:35 AM Milo James: `POST /t/{org}/docs/{doc:clearance}/done?p={project:main}`
- 11:41 AM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:ceiling}` (workaround) Milo attaches external consent and marks the signoff done; it cannot bind Evelyn's authority to the permitted route.. [S1:4]
- 11:48 AM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:trace}`

### Wed, Feb 17, 2027

- 8:39 AM Ada Bell: `GET /me`
- 8:44 AM Ada Bell: `GET /t/{org}/docs/{doc:clearance}/download?p={project:main}`
- 8:52 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:ceiling}/comments` "Approved for those two paths, totaling $3,100. I will put the event room request back before the board if its present cable stops meeting the tests." [S1:4]
- 11:42 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/docs` "lantern-logical-design-v1.pdf" (workaround) Design evidence lives in project Files because the design task cannot take a file directly.. [S1:6]
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:design}/done?p={project:main}`
- 11:57 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:design}`
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Revised cable routing and policy design"

### Thu, Feb 18, 2027

- 9:16 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gateway, PoE switch and eight radios"
- 9:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Insured cable remediation and certification"
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First year of client-owned controller service" [S1:5]
- 11:32 AM Ada Bell: `GET /me`
- 11:41 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:hardware}/comments` "Grayline's invoice is $4,832 including freight. The $68 difference stays in reserve for failed hardware. Please use my billing contact on the account."
- 11:53 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:hardware}`
- 11:59 AM Ada Bell: `POST /t/{org}/docs` "grayline-order-0218.pdf"
- 12:00 PM Ada Bell: `POST /t/{org}/docs/{doc:order}/done?p={project:main}`

### Tue, Feb 23, 2027

- 11:49 AM Milo James: `GET /me`
- 11:56 AM Milo James: Milo counts seven new APs in the carton. The eighth is back-ordered, while the supplier's packing slip shows all eight. `POST /t/{org}/projects/{project:main}/items` "Radio missing from first shipment"
- 12:06 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:hardware}/comments` "Rack fittings and switch are here. Grayline has a second tracking reference for the eighth ceiling radio, but the carrier has no scan yet."

### Wed, Feb 24, 2027

- 10:16 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot exit requires isolated guest and desk tests" [S1:4]
- 10:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stage gateway and spare controller profile on isolated bench" [S1:3]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Feb 26, 2027

- 11:13 AM Milo James: Grayline admits the eighth AP was left at its warehouse and ships it at no charge. Milo receives it and records the count.
- 11:21 AM Milo James: `GET /me`
- 11:26 AM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:missingap}`

### Tue, Mar 2, 2027

- 9:37 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:bench}`
- 1:16 PM Pradeep Tathineni: A radio fails power-up using two verified switch ports and a known-good injector. Other seven operate. The failed unit has no lamp even after the vendor's reset sequence.
- 1:28 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 1:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Radio fails independent PoE test during staging"
- 1:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bench wiring, update and PoE fault isolation"

### Thu, Mar 4, 2027

- 9:12 AM Ada Bell: `GET /me`
- 9:19 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:rma}/comments` "Supply desk confirmed return authorization. It wants me to pay the $17 shipment, reimbursable after inspection. I can wait for the replacement rather than bu..."
- 9:28 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items` "Return freight on faulty radio"

### Mon, Mar 8, 2027

- 11:11 AM Milo James: `GET /me` [S1:6]
- 11:16 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:bench}/comments` "I set up Lantern Yard's controller account using Ada's approval and our password manager. Please confirm my recovery address works before we revoke the tempo..."
- 11:24 AM Milo James: Facilities stores temporary controller access in its password manager and restricts it to the installer until July acceptance. **(gap)** Track temporary equipment access, named owner, expiration, and revocation evidence without storing the credential itself.. [S1:6]

### Thu, Mar 11, 2027

- 9:18 AM Ada Bell: `GET /me`
- 9:25 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:subscription}`

### Mon, Mar 15, 2027

- 12:53 PM Milo James: Grayline sends the replacement radio and confirms the $17 freight reimbursement. Milo verifies all eight units are present and lists the replacement date in the local register.
- 1:01 PM Milo James: `GET /me`
- 1:09 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:rma}/comments` "Grayline issued credit for the shipping label, so the hardware total is back to $4,832. Pradeep can fit the replacement at the next bench session."
- 1:14 PM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:freight}`

### Tue, Mar 16, 2027

- 11:07 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:19 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rma}` "Replacement powers up on known-good injector and switch. It joins the bench controller and passes reboot. Freight reimbursement acknowledged March 15."
- 12:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bench policy allows only intended guest destinations" [S1:6]
- 12:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:bench}`
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Replacement validation and recovery profile bench test"

### Thu, Mar 18, 2027

- 9:22 AM Ada Bell: `GET /me`
- 9:33 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:pilotgate}/comments` "May 13 at 8:30 pm is free. The March event organizer has renewed, so do not use that rehearsal night. Reserve May 20 as the fallback slot." [S1:1]

### Tue, Mar 23, 2027

- 11:26 AM Noah Reed: Noah schedules two evenings in April for the marked routes. His certificate expires March 31; renewed insurance must arrive before his first visit.
- 1:54 PM Milo James: `GET /me` [S1:4]
- 2:03 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:ceiling}/comments` "The insurance document runs out before the visit. Evelyn will accept the same route sketch with the new certificate attached. No tile lifting until she replies." [S1:4]

### Tue, Mar 30, 2027

- 12:46 PM Evelyn Price: Evelyn acknowledges renewed insurance and permits April 7 and 8, between 8:30 and 10:30 pm. No member possessions may be moved. [S1:4]
- 1:17 PM Milo James: `GET /me`
- 1:25 PM Milo James: `POST /t/{org}/docs` "renewed-insurance-and-access.pdf" (workaround) Renewed insurance is attached to the landlord file request, with signoff correspondence in the separate item..
- 1:26 PM Milo James: `POST /t/{org}/docs/{doc:renewal}/done?p={project:main}`

### Wed, Apr 7, 2027

- 4:31 PM Ada Bell: `GET /me`
- 4:39 PM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:cabling}/comments` "West desks are booked until eight. Noah can wait in the loading corridor, and I left a note for the cleaning supervisor to open the closet."
- 9:41 PM Noah Reed: Noah finds the tagged closet path to the booth stops at a sealed junction. He closes the tiles and measures a second accessible path; no new penetration is made. [S1:2]

### Thu, Apr 8, 2027

- 9:26 AM Milo James: `GET /me`
- 9:33 AM Milo James: `POST /t/{org}/projects/{project:main}/items` "Booth run meets a sealed junction above closet" [S1:2]
- 9:41 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:sealed}/comments` "We had two crew slots and now only the second is certain. I marked the hidden junction on the sketch in orange, with its location written out for Tessa."
- 11:17 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Use existing spare booth pathway with later crew slot" [S1:1]
- 11:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pilotgate}` [S1:4]
- 12:18 PM Ada Bell: `GET /me`
- 12:27 PM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:reroute}/comments` "Move to the fallback evening. I need the May 13 room booking released today. The event room has a private dinner on the 20th, so keep the outage on the booth..."
- 12:32 PM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:reroute}/approve-change` [S1:4]

### Mon, Apr 12, 2027

- 10:22 AM Evelyn Price: Evelyn authorizes the alternative booth path on the amended sketch for April 14. The existing event-room conduit remains prohibited for a new drop. [S1:4]
- 12:03 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:13 PM Pradeep Tathineni: `POST /t/{org}/docs` "booth-alternate-route-approved.pdf" (workaround) Approved route sketch goes in project Files; the change cannot hold a document link..
- 12:14 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:reroute}/done?p={project:main}`
- 12:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Re-route review, rack preparation and pilot configuration"

### Wed, Apr 14, 2027

- 10:12 PM Noah Reed: Noah completes the replacement run from the closet to the booth and closes the ceiling. Both new runs pass cable certification; he sends the map and readings.

### Thu, Apr 15, 2027

- 9:54 AM Milo James: `GET /me`
- 10:03 AM Milo James: `POST /t/{org}/docs` "reed-cable-certification.csv"
- 10:04 AM Milo James: `POST /t/{org}/docs/{doc:cert}/done?p={project:main}`
- 10:13 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:sealed}/comments` "Booth spare is marked B2 and tests pass. Keep the old run connected until cutover. I am away next week, so the spare patch leads are in the labelled drawer."
- 10:19 AM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:sealed}`
- 10:28 AM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:reroute}`
- 11:44 AM Ada Bell: `GET /me`
- 11:52 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:cabling}`
- 12:01 PM Ada Bell: `POST /t/{org}/docs` "reed-paid-invoice.pdf"
- 12:02 PM Ada Bell: `POST /t/{org}/docs/{doc:cablebill}/done?p={project:main}`

### Wed, Apr 21, 2027

- 12:27 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pilotgate}` [S1:4]
- 12:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fallback patch path tested before live gateway swap" [S1:6]

### Tue, Apr 27, 2027

- 12:48 PM Milo James: `GET /me`
- 12:57 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:fallback}/comments` "Back from leave. Old uplink is violet, new is green. I can identify them by the sleeve text even in the unlit closet. I asked Ada for a headlamp."

### Tue, May 4, 2027

- 10:13 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:bench}/comments` "Milo restored the spare configuration to a blank profile from the owner account and checked the eight radios' settings. The production site still has its ori..." [S1:3]
- 10:39 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fallback}`
- 10:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dry-run rollback and client restore practice"

### Tue, May 11, 2027

- 12:18 PM Tessa Varga: `GET /me`
- 12:24 PM Tessa Varga: `POST /t/{org}/projects/{project:main}/items/{item:pilotgate}/comments` "I have six volunteer test bookings for Friday midday. Each caller has the same ten-minute script. Please put room names first and numbers in a separate column."

### Thu, May 13, 2027

- 10:51 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pilotgate}/comments` "Precheck uses the still-live old system this evening's bench slot. May 20 cutoff is 10:30 pm for our local work, with no overnight unattended experiment." [S1:4]
- 11:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot rehearsal and preflight test sheets"

### Thu, May 20, 2027

- 11:04 AM Omar Reyes: Omar confirms the ISP ticket is ready for the 8:30 pm window, and the existing demarcation settings can be restored unchanged.
- 1:07 PM Ada Bell: `GET /me`
- 1:19 PM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:pilotgate}/comments` "Dinner organizer confirmed the east side can stay on its current radios. Booth and quiet room are empty after eight, and the desk has a wired fallback." [S1:4]
- 8:37 PM Pradeep Tathineni: Pilot begins on the isolated new radios. The temporary gateway passes guest internet and staff access checks, but the desk terminal loses its vendor session. `GET /me` **(gap)** not recorded: member.signedin.
- 8:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Desk terminal session fails on pilot gateway" [S1:4]
- 8:58 PM Pradeep Tathineni: The old gateway is restored. Ada runs the approved terminal test and receives the expected test receipt at 8:57 pm. No member sale or real card data is involved.
- 9:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:terminalfail}/comments` "The terminal fails before authorization. Old path is restored. Hold the new staff policy until we have the processor's documented service endpoints rather th..." [S1:6]
- 9:13 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pilotgate}` [S1:4]
- 9:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot, terminal failure and restoration"

### Fri, May 21, 2027

- 9:24 AM Ada Bell: `GET /me`
- 9:31 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:terminalfail}/comments` "First sale this morning went through on the old setup. I opened processor ticket LY-61 and gave them only the terminal model and the error time."
- 12:09 PM Tessa Varga: `GET /me`
- 12:18 PM Tessa Varga: `POST /t/{org}/projects/{project:main}/items/{item:pilotgate}/comments` "I cancelled the volunteer retests and told callers the network was restored overnight. We need fresh bookings when the desk issue is resolved." [S1:4]

### Mon, May 24, 2027

- 10:48 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:terminalfail}/comments` "Processor supplied its supported endpoint list through Ada. Updated outbound policy on the bench. Keep denial logging for unexpected destinations and repeat ..." [S1:6]
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot paused until terminal retest" [S1:1]
- 11:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Processor connectivity diagnosis and bench retest"

### Thu, May 27, 2027

- 10:12 AM Ada Bell: `GET /me`
- 10:21 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:terminalfail}/comments` "Booked June 3 with the terminal support representative. Milo can stand beside the reader while I run their test. Please call off the rest if the receipt fails."
- 10:29 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:pilotgate}` [S1:4]

### Thu, Jun 3, 2027

- 8:39 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:57 PM Pradeep Tathineni: Processor confirms the vendor test succeeds on the new gateway. Guest cannot reach desk printer or appliance. Vendor observes unchanged door appliance operation. `PATCH /t/{org}/projects/{project:main}/items/{item:terminalfail}` [S1:6]
- 9:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:isolate}/comments` "Guest probes to the desk printer, appliance gateway and management address all fail as intended. DNS and internet pass. The appliance vendor retains its prio..."
- 9:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second pilot cutover and connectivity verification"

### Fri, Jun 4, 2027

- 9:33 AM Ada Bell: `GET /me`
- 9:40 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:terminal}/comments` "The desk opened on time. The reader and printer worked during opening checks and two member sales. I will ask the afternoon desk to repeat the vendor test."
- 12:14 PM Tessa Varga: `GET /me`
- 1:28 PM Tessa Varga: `POST /t/{org}/projects/{project:main}/items/{item:calls}/comments` "All six scripted calls finished. I used the marked positions, doors shut, with the borrowed laptop. Quiet room voice was clear and nobody had to move."
- 1:37 PM Tessa Varga: `POST /t/{org}/docs` "pilot-call-sample.txt" (workaround) Call sample sheet goes in Observe Files. There is no attachment on the metric itself..
- 1:38 PM Tessa Varga: `POST /t/{org}/docs/{doc:pilotcalls}/done?p={project:main}`
- 2:34 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 2:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:calls}`
- 2:54 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pilotgate}` [S1:4]

### Mon, Jun 7, 2027

- 9:42 AM Ada Bell: `GET /me`
- 9:49 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:pilotgate}/comments` "I accept the pilot on the basis of the Friday sheets and both desk shifts. Proceed with June 24 downstairs. Keep the old radios available until upstairs is c..." [S1:4]
- 12:08 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:4]
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:pilot}/issue`

### Thu, Jun 10, 2027

- 11:43 AM Ada Bell: `GET /me`
- 11:49 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{invoice:pilot}/comments` "Bank released $1,600 today. This is the second service payment. Our direct supplier receipts are in the equipment folder."
- 1:32 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:pilot}/payments`
- 1:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ground floor batch, retain east event room until retest"
- 2:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Upstairs batch, eight offices and existing event room run"
- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rollout maps, room schedules and test card preparation"

### Thu, Jun 17, 2027

- 12:18 PM Milo James: `GET /me`
- 12:25 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:down}/comments` "Member room list has been checked with the desk. I moved the two portable signs to the lobby. Boardroom projector uses wired Ethernet and must also be checked."

### Thu, Jun 24, 2027

- 11:01 AM Ada Bell: `GET /me`
- 11:07 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:down}/comments` "Downstairs clear from 8:30. The upstairs tenant has an overnight import, so leave their office network connected. Milo has the closure key for the meeting ro..."
- 8:32 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:39 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:down}`
- 9:52 PM Pradeep Tathineni: Downstairs radios move in two groups. Projector still works, guest isolation passes, and upstairs import remains connected. All three migrated radios report to the owner controller.
- 10:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:down}/comments` "Three additional radios join the new controller. Tested member internet, room reservation kiosk, lobby printer from staff, and projector. None of these devic..."
- 10:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ground floor room cutover and network acceptance tests"

### Fri, Jun 25, 2027

- 9:15 AM Milo James: `GET /me`
- 9:27 AM Milo James: `POST /t/{org}/docs` "ground-floor-port-and-room-results.csv" (workaround) Ground floor room results are stored in project Files; the batch task cannot hold the CSV.. [S1:2]
- 9:28 AM Milo James: `POST /t/{org}/docs/{doc:down}/done?p={project:main}`
- 9:35 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:down}/comments` "Lobby at -60 dBm, meeting rooms at -62 and -65 with doors shut. Projector showed the test slide and the desk has its normal receipt response. The event room ..."
- 9:43 AM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:down}`

### Mon, Jun 28, 2027

- 10:09 AM Ada Bell: `GET /me`
- 10:16 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:down}/comments` "Friday and Saturday had no desk trouble. The reservation kiosk reopened at seven. I accept the downstairs batch and confirm July 8 for upstairs after the hol..." [S1:4]

### Wed, Jul 7, 2027

- 12:25 PM Milo James: `GET /me`
- 12:32 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:up}/comments` "Upstairs import schedule changed to Tuesdays. Eight offices confirmed Thursday evening. The event room will be empty, but its AV table and wall jack share on..."

### Thu, Jul 8, 2027

- 8:32 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:38 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:up}`
- 9:47 PM Pradeep Tathineni: Three remaining APs and eight wired offices pass link and guest isolation. All old radios are unplugged and labelled for return, with the original gateway retained temporarily. [S1:6]
- 10:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:up}/comments` "Office 6 needed a corrected jack label. Its wired test now passes at 940 Mbps to a local test host. Event room only has one usable wall feed, shared with AV."
- 10:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Upper floor and event-room batch cutover"

### Fri, Jul 9, 2027

- 9:23 AM Milo James: `GET /me`
- 9:36 AM Milo James: `POST /t/{org}/docs` "upper-floor-office-results.csv" (workaround) Upstairs room and port results live in project Files rather than on the batch task..
- 9:37 AM Milo James: `POST /t/{org}/docs/{doc:up}/done?p={project:main}`
- 9:45 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:up}/comments` "All eight office occupants checked their usual wired or wireless connection this morning. Room 6's paper jack tag has been changed, and I put the corrected m..."
- 9:52 AM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:up}`
- 12:29 PM Tessa Varga: `GET /me`
- 1:43 PM Tessa Varga: `POST /t/{org}/projects/{project:main}/items/{item:calls}/comments` "Booth and quiet room still complete all six sample calls after the second batch. The same laptop read -61 dBm in the booth and -64 dBm in the quiet room."

### Mon, Jul 12, 2027

- 10:19 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:calls}`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:4]
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second dedicated wired AV feed requested in event room"

### Tue, Jul 13, 2027

- 9:28 AM Ada Bell: `GET /me`
- 9:33 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:avdrop}/comments` "One working jack is enough for the current room hire. Don't buy the extra drop. I will take the new requirement to our September board meeting with a separat..."
- 9:41 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:avdrop}`
- 9:52 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:up}/comments` "Both room sheets reviewed. I accept this batch. The extra AV drop is a separate board decision, and its absence does not prevent acceptance of the agreed work." [S1:4]
- 12:16 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 12:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:batches}/issue`

### Thu, Jul 15, 2027

- 10:24 AM Ada Bell: Ada reconciles the two supplier receipts and sends the $2,400 third service payment during Thursday accounts. The hardware and cabling budget has $568 left.
- 11:01 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:batches}/payments`
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Facilities response to network loss and gateway restore" [S1:5]
- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Milo restores approved controller backup without installer" [S1:3]
- 12:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Room results reconciliation and operations runbook drafting"

### Fri, Jul 16, 2027

- 12:49 PM Milo James: `GET /me`
- 12:57 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:runbook}/comments` "Northline will ask me for demarcation lights first. Grayline covers controller and hardware faults. I want the escalation page to say which timestamps to col..." [S1:5]

### Mon, Jul 19, 2027

- 11:27 AM Cal Ward: Cal confirms that the old radios may be returned to his company. He will remove his monitoring access when the client confirms migration, without releasing his old profile. [S1:2]
- 1:04 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:controller}/comments` "Do not delete the retained rollback profile until acceptance. Cal's account will stop receiving monitoring data. Milo needs the current port map and recovery..." [S1:6]
- 1:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Deliver labelled equipment register and room results"
- 1:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Client restores approved profile and owns recovery access"

### Thu, Jul 22, 2027

- 11:16 AM Milo James: `GET /me`
- 11:25 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "Restored the spare profile, but my first attempt used last March's backup. The instruction must start at the owner export with the date and approved config r..." [S1:3]
- 11:38 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:47 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:runbook}` "Check UPS, gateway uplink and device scope, preserve incident time and status before reboot. Follow ISP demarcation or controller support path. Recovery expo..."
- 12:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "Milo caught the stale backup before applying it. He selected July 9 on the second attempt and checked the guest zone against the test sheet. Ada still needs ..." [S1:3]
- 12:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook walk-through and restore coaching"

### Fri, Jul 23, 2027

- 9:44 AM Ada Bell: `GET /me`
- 9:51 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "I have to cover desk staff next week. Move my fallback drill to August 10 before early tours. Everything needed for members is working, so hold any more live..." [S1:1]
- 12:19 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move formal operating handover to August 10" [S1:1]
- 12:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:laterhandover}/comments` "The 30-day defect period starts on actual delivery. We can move the documentation walkthrough without changing your July subscription or equipment costs."

### Mon, Jul 26, 2027

- 9:21 AM Ada Bell: `GET /me`
- 9:27 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:laterhandover}/approve-change` [S1:4]
- 9:34 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}`
- 9:43 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:training}`

### Tue, Jul 27, 2027

- 12:33 PM Milo James: `GET /me`
- 12:42 PM Milo James: `POST /t/{org}/docs` "lantern-network-register-redacted.csv" (workaround) Redacted register is delivered through project Files because the handover step cannot accept an attachment.. [S1:2]
- 12:43 PM Milo James: `POST /t/{org}/docs/{doc:register}/done?p={project:main}`
- 12:49 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:handoffmap}/comments` "Eight current APs listed with room and port, gateway and switch labelled, legacy radios flagged for return. The warranty dates and device serials stay in our..."
- 1:01 PM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:inventory}` "Redacted register and floor/port locations delivered July 27. Eleven old units identified and eight replacements commissioned; return labels on disconnected ..." (workaround) Inventory is a file attached to a general item. Room, hardware, warranty and port relationships cannot be queried as structured records.. [S1:2]

### Wed, Jul 28, 2027

- 11:19 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:27 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:accounts}` "Ada verified the supplier account, recurring $120 controller fee and recovery contact are in Lantern Yard's name. ISP and door appliance contracts already be..." [S1:6]
- 11:42 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:admin}` "Milo confirmed recovery with the client-owned administrator account. Ada can reset ownership through the recovery contact; installer permissions will be remo..." [S1:6]
- 12:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:handoffmap}`

### Thu, Jul 29, 2027

- 10:17 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/docs` "network-operator-guide.txt" (workaround) Text guide is saved in project Files. The runbook item has no direct file attachment.. [S1:5]
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:guide}/done?p={project:main}`
- 12:32 PM Tessa Varga: `GET /me`
- 12:39 PM Tessa Varga: `GET /t/{org}/docs/{doc:guide}/download?p={project:main}`
- 12:51 PM Tessa Varga: `POST /t/{org}/projects/{project:main}/items/{item:runbook}/comments` "Plain text works with my reader. The first two support numbers need their service names on the same line. I could identify the quiet room jack without using ..."

### Tue, Aug 3, 2027

- 12:29 PM Milo James: `GET /me`
- 12:38 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:runbook}/comments` "Power dipped Sunday and the APs recovered, but camera status took eleven minutes to reappear in the vendor portal. Doors worked. I called the appliance suppo..." [S1:5]
- 12:54 PM Milo James: `POST /t/{org}/projects/{project:main}/items` "Camera portal reports recovery eleven minutes after power event"
- 1:02 PM Milo James: UPS status and controller recovery time are copied into incident notes from their dashboards. The appliance support ticket stays in its vendor portal. **(gap)** Attach time-correlated external power, controller and camera service evidence to an incident without copying secrets..

### Thu, Aug 5, 2027

- 9:22 AM Ada Bell: `GET /me`
- 9:29 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:power}/comments` "The appliance vendor says its cloud heartbeat can take fifteen minutes to refresh after power restoration. Door logs showed no missed access. Keep their numb..." [S1:5]
- 9:37 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:power}` "Appliance provider confirmed heartbeat behavior; local door access unchanged. Retain vendor recovery contact, do not change its firmware. Record future out-o..."

### Fri, Aug 6, 2027

- 11:08 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:4]
- 11:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:runbook}` "Support card and text guide delivered with dates and named vendors. Revised escalation: collect UPS time, demarcation lights and scope; camera heartbeat may ..."

### Tue, Aug 10, 2027

- 9:06 AM Ada Bell: `GET /me`
- 9:31 AM Ada Bell: Before the first tour, Ada rehearses a terminal connection failure with a spare lead and vendor test mode. Milo finds the labelled patch location from the printed support card. [S1:3]
- 9:41 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "I can find the wired desk fallback and processor ticket steps without asking Milo. The afternoon desk will use the same fault card. The drill did not use a m..."
- 10:08 AM Milo James: `GET /me`
- 10:19 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:handoffrestore}/comments` "Second restore done with the July 9 export, without the installer touching the controls. Compared policy and radio count. Spare stayed off the building netwo..." [S1:3]
- 10:25 AM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:training}`
- 10:36 AM Milo James: Milo disables the installer invite from the controller owner account and tests that it no longer works. Recovery export and two owner access methods remain available. [S1:6]
- 10:45 AM Milo James: `PATCH /t/{org}/projects/{project:main}/items/{item:handoffrestore}`
- 10:58 AM Cal Ward: Cal confirms receipt of the eleven old radios and termination of his monitoring access. Lantern Yard retains the disconnected old gateway for a week as a labelled emergency spare.
- 11:14 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:29 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:docs}` "Register, route authorization, test results, policy revision and operator guide reviewed. Ada holds the vendor contacts and Milo holds the approved configura..."
- 11:38 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trained}` "Milo completed restore independently on spare; Ada demonstrated terminal fallback. Tessa reviewed accessible text guide before desk drill. Client will teach ..." [S1:3]
- 11:56 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:retired}` "Old APs returned, old monitoring terminated, stale topology stored as historical. One disconnected gateway retained until August 17; record its disposition i..."
- 12:11 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:removed}` "Milo revoked installer invites and confirmed access denied. No credentials in 1NEON. Any defect work will require a client-controlled temporary grant for tha..." [S1:6]
- 12:27 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:laterhandover}`
- 12:33 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hardware}` **(gap)** not recorded: purchase.updated.
- 12:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Desk fallback drill, documentation and operating transfer"
- 12:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Thu, Aug 12, 2027

- 9:41 AM Ada Bell: `GET /me`
- 9:47 AM Ada Bell: `GET /t/{org}/projects/{project:main}/contract`
- 9:58 AM Ada Bell: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:4]
- 12:26 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:33 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:final}` **(gap)** not recorded: invoice.updated.
- 12:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`
- 1:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monthly facilities checks and September defect review" [S1:5]
- 1:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:5]

### Tue, Aug 17, 2027

- 12:31 PM Milo James: `GET /me`
- 12:39 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Old gateway disconnected for a week with no rollback needed. It has been removed from inventory; the owner backup stays. Controller alerts show all eight ins..."

### Thu, Aug 19, 2027

- 10:06 AM Ada Bell: `GET /me`
- 10:14 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{invoice:final}/comments` "Released the last $800 today. Service ledger is $6,400 paid in four transfers. Equipment and cable were $7,932 net, with one annual $120 controller charge se..."
- 12:46 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 12:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`

### Tue, Aug 24, 2027

- 9:37 AM Milo James: `GET /me`
- 9:46 AM Milo James: `POST /t/{org}/projects/{project:main}/items` "One lobby AP loses its scheduled radio profile"
- 9:55 AM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:defect}/comments` "I did not restore the whole site. The lobby AP is online but has the wrong group. The desk moved two visitors closer to the meeting room while I looked at th..." [S1:5]
- 11:09 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:defect}/comments` "Compare the lobby group before changing the profile. You can move that one radio to the approved group while screen sharing; we'll repeat guest DNS, internet..." [S1:3]
- 12:12 PM Milo James: Milo restores the lobby AP's approved group with the controller owner login. Guest SSID reappears and the controlled laptop passes DNS and staff isolation. No other AP is restarted.
- 12:24 PM Milo James: `GET /me`
- 12:33 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:defect}/comments` "Lobby group corrected at noon. I joined the guest SSID, opened the test site and could not find the office printer. Kept the old group assignment in the vend..."
- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Defect investigation and guided lobby profile recovery"

### Wed, Aug 25, 2027

- 12:12 PM Tessa Varga: `GET /me`
- 12:24 PM Tessa Varga: `POST /t/{org}/projects/{project:main}/items/{item:defect}/comments` "Guest lobby login returned on my laptop today. The same printer discovery list is empty. I can join independently from the welcome card with the screen reader."
- 2:07 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 2:16 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:defect}` "Client restored correct radio group August 24, guest probes passed, volunteer retested August 25. No new payment. Before next controller update, check group ..."
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Add a radio-group check after the next scheduled controller update. Milo can handle it from the owner account. Today's defect correction is included, with 2...." [S1:5]

### Tue, Sep 7, 2027

- 12:36 PM Milo James: `GET /me`
- 12:45 PM Milo James: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Monthly owner check finished. All eight APs are in their assigned groups; current backup dated August 24 opens in the spare profile. No pending vendor cases ..." [S1:5]
- 12:58 PM Milo James: `POST /t/{org}/docs` "september-facilities-care-check.txt" (workaround) Monthly care report is uploaded to project Files; the care item cannot hold its own attachment..
- 12:59 PM Milo James: `POST /t/{org}/docs/{doc:care}/done?p={project:main}`

### Fri, Sep 10, 2027

- 9:39 AM Ada Bell: `GET /me`
- 9:48 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "No further defects reported by September 9. We will run the monthly check ourselves, with the supplier and ISP as first support contacts. Any future neon1 wo..." [S1:5]
- 9:57 AM Ada Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:care}` "Defect period completed September 9. Client-operated monthly check due first Tuesday of each month; next October 5. Ada owns renewal February 2028 and vendor..."

### Tue, Sep 14, 2027

- 12:12 PM Milo James: `GET /me`
- 12:21 PM Milo James: `GET /t/{org}/export/history`
- 12:34 PM Milo James: Milo exports project and organization records to the board drive. He checks the index, room results and invoice references in the downloaded archive; config secrets stay in the owner's vault. **(gap)** Record the browser-composed export as one audit-tier export.downloaded event when the archive finishes..

### Thu, Sep 16, 2027

- 10:17 AM Ada Bell: `GET /me`
- 10:24 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:avdrop}/comments` "September board declined the second event-room feed. The existing jack and wireless serve current bookings. Keep the route refusal and $310 estimate as a dec..."

### Fri, Sep 24, 2027

- 10:38 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Closeout: gate changes and restore ownership lessons" [S1:5]
- 10:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "Two repeats of the six-call room sample passed. This covers the measured points and times, not an all-day uptime guarantee. Facilities owns monthly checks, a..."
- 11:04 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:retro}`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Agreed work accepted, paid and defect review complete"
- 11:16 AM Ada Bell: `GET /me`
- 11:23 AM Ada Bell: `POST /t/{org}/projects/{project:main}/items/{item:west}/comments` "Last night's 34 attendees used the event room and adjoining lobby. Three volunteers completed their calls from the west wall with no interruption. I have not..."
- 11:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:who}` "Ada operates the desk, vendor accounts and member notices. Milo owns monthly network checks and coordinates trade access. Tessa volunteers for scripted membe..." [S1:2]
- 11:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:example}` "January 13 evening event lost three member calls while desk wired connection continued. The January 19 controlled booth and quiet-room measurements and subse..."
- 11:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:better}` "Agreed outcome: six completed sample calls, guest traffic isolated, payment fallback proven, client owns recovery. Evidence is in the room sheets, incident r..."
- 11:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:complaints}`
- 11:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:west}`
- 12:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:flat}` [S1:6]
- 12:07 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:controller}` [S1:2]
- 12:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:isolate}`
- 12:19 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:door}`
- 12:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:terminal}`
- 12:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:calls}`
- 12:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hours}`
- 12:42 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:defaultasset}` "See July 27 redacted register and route/port results. The detailed serial and warranty register remains with Lantern Yard." [S1:2]
- 12:52 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:defaultsecurity}` "Controlled guest laptop tests in bench, June pilot, both room batches and August defect retest could not reach staff printer or appliance. Normal DNS and int..." [S1:6]
- 1:04 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 1:09 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:defaultrestore}` "May 20 physical rollback, June 3 successful cutover, August 10 owner-only spare profile restore. Evidence in pilot and handoff records." [S1:3]
- 1:15 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 1:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:defaultoutages}` "Quarterly unplanned-outage rate cannot be measured reliably because no pre-refresh monitoring baseline exists. Use the agreed controlled room-call metric for..."
- 1:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ask}`
- 1:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Administrative closeout and delivery record reconciliation"
- 1:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:4]
