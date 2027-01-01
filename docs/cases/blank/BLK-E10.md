# BLK-E10: A flood outgrows the HOA's empty work board

Birch Run HOA (74 homes, 9 board members, 4 outside trades), blank, chaos, full workflow, 2027-01-02 to 2028-09-15.

A homeowners association starts a free account in the night of a flood and hires neon1 when insurance, three repair sites and volunteer turnover swamp its board. A contractor fails, a second flood and a lost supplier change the order, and the board finds what a board of 1NEON cannot prove: a vote, a shared retainer, or a deleted file.

Replay: 220 events, 214 calls. 171 native, 21 workaround, 22 gap, 6 outside 1NEON. 0 access events missing.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Tessa Bell | admin | stakeholder | Volunteer secretary. Chromebook, no project software before this. Writes careful, apologetic sentences and asks before she changes anything. |
| Marisol Vega | admin | sponsor, decision_maker | Volunteer HOA president. Evenings only, Android phone, Spanish-first. Short, direct lines. |
| Ken Wu | admin | decision_maker | Elected treasurer in March. Spreadsheet-proficient, limited daytime hours, gives amounts to the dollar. |
| Rafael Cruz | editor | tech_contact | Gate and pump volunteer. Phone only with weak data service, Spanish-first, works nights. Short lowercase lines. |
| Joy Park | viewer | stakeholder | Resident with low vision. iPhone with VoiceOver. Reads status reports and handover steps. |
| Lila Stone | editor | stakeholder | Board volunteer on a shared family laptop. Keeps resident notices away from payment records. |
| Pradeep Tathineni | super | lead_engineer | One-person practice. Out sick April 1 and 2. Says plainly what a limit is. |
| Sal Venn | editor | lead_engineer | Venn Field Services subcontractor. Android tablet, three weeks on site. Terse. |
| Dennis Aldridge | editor | stakeholder | Former property manager, left the HOA in February. Still holds old logins and a browser tab on the clubhouse tablet. |
| Nia Brooks | outside 1NEON | records | Insurance adjuster. Email only, never on weekends. |

## Sources

- **S12** [UK National Audit Office, public auditor audit report](https://www.nao.org.uk/wp-content/uploads/2019/05/Progress-delivering-the-Emergency-Services-Network.pdf) (large)
  1. "transition from Airwave to ESN was not likely to happen on time"
  2. "programme needed to be reset"
  3. "five causes of the delay"
  4. "different versions of the technical standards"
  5. "Disagreement on the accountability for systems integration and technical design"
  6. "no effective process for signing off software"
  7. "delayed approving the business case"
  8. "sponsors ... expressed concerns about the cost increases"

## Log

### Sat, Jan 2, 2027

- 3:18 AM Marisol Vega: The clubhouse alarm texts Marisol that water is crossing the floor. She calls Tessa, the volunteer secretary, because the board has nowhere to write it down.
- 3:26 AM Tessa Bell: Tessa opens a free 1NEON account on her Chromebook before she has a plan, so she can write the flood down somewhere. `POST /auth/signup` "Tessa Bell"
- 3:27 AM Tessa Bell: `GET /me` **(gap)** not recorded: member.joined.
- 3:31 AM Tessa Bell: `POST /t/{org}/projects` "Birch Run maintenance requests"
- 3:40 AM Tessa Bell: `POST /t/{org}/projects/{project:maint}/items` "Water across the clubhouse floor, alarm text at 3:18 am" (workaround) A request has no caller, channel or time of call, so Tessa types them into the body of the request.. [S12:1]
- 3:44 AM Rafael Cruz: Rafael finds the entrance gate dead and props it open with a maintenance bar. His phone has no data, so he calls Tessa.
- 3:50 AM Tessa Bell: Tessa uploads Rafael's and her own phone photos from the night, each close to the 10 MB limit. `POST /t/{org}/docs` "IMG_2031-clubhouse-floor.jpg"
- 3:51 AM Tessa Bell: `POST /t/{org}/docs` "IMG_2032-clubhouse-utility.jpg"
- 3:52 AM Tessa Bell: `POST /t/{org}/docs` "IMG_2033-gate-motor.jpg"
- 3:53 AM Tessa Bell: `POST /t/{org}/docs` "IMG_2034-pond-overflow.jpg"
- 3:54 AM Tessa Bell: `POST /t/{org}/docs` "IMG_2035-parking-lot-water.jpg"
- 4:12 AM Tessa Bell: Tessa starts one project for the whole flood so the board has one place to look. `POST /t/{org}/projects` "Flood recovery: clubhouse, gate and pond"
- 4:26 AM Tessa Bell: `POST /t/{org}/projects/{project:flood}/items` "Entrance gate dead after the flood, propped open" [S12:1]
- 4:40 AM Tessa Bell: `POST /t/{org}/projects` "Birch Run volunteer cleanup"
- 4:51 AM Tessa Bell: The board asks Tessa to add the directors who need to see the work. `POST /t/{org}/members/invite`
- 4:53 AM Tessa Bell: `POST /t/{org}/members/invite`
- 5:02 AM Marisol Vega: `GET /me`
- 5:06 AM Ken Wu: `GET /me`
- 5:10 AM Marisol Vega: `POST /t/{org}/projects/{project:flood}/items` "Board cannot run this through Tessa's account alone: call neon1 at opening time" (workaround) A decision made outside a meeting has no record type, so Marisol records hers as a status update.. [S12:3]
- 8:03 AM Marisol Vega: Marisol presses the request-a-call button, then phones Pradeep when she gets no answer. `POST /t/{org}/requests` **(gap)** no email to op.
- 8:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Three shared areas, board meets Wednesday January 6" (workaround) A request taken by phone has no field for who called, which channel, or the exact words used, so Pradeep types them into the body..
- 8:41 AM Pradeep Tathineni: `GET /me`
- 8:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Insurer claim form, blank"
- 9:12 AM Tessa Bell: Tessa finds the insurer PDF in an email thread from the former property manager and uploads it as it is. `POST /t/{org}/docs` "insurer-claim-form-from-dennis-email.pdf"
- 9:12 AM Tessa Bell: `POST /t/{org}/docs/{doc:insurer}/done?p={project:flood}`
- 9:26 AM Pradeep Tathineni: Pradeep opens the file and finds resident account and routing numbers on the last page. `GET /t/{org}/docs/{doc:insurer}/download?p={project:flood}`
- 9:28 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:insurer}?p={project:flood}`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Resident account and routing numbers were in an uploaded insurer PDF" [S12:3]
- 9:43 AM Pradeep Tathineni: Pradeep tells Tessa to use the insurer's blank form, never the resident ledger, and flags the project before anything else arrives. `PATCH /t/{org}/projects/{project:flood}`
- 10:07 AM Tessa Bell: Tessa checks the file list first and sees one slot left, so she keeps the other photos on her phone. `POST /t/{org}/docs` "insurer-claim-form-blank.pdf"
- 10:07 AM Tessa Bell: `POST /t/{org}/docs/{doc:blankform}/done?p={project:flood}`
- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Which of the three areas does the insurer cover, and what is excluded?"
- 11:02 AM Tessa Bell: `POST /t/{org}/projects/{project:flood}/items` "Water at the gate motor, from Rafael's voice memo (Spanish, 19 seconds)" (workaround) A comment or incident holds text and files, not a voice memo, so the original recording stays on Tessa's phone with her transcript beside it.. [S12:3]
- 11:44 AM Pradeep Tathineni: Pradeep confirms this is recovery coordination, not one of the service types, and lets the board name its own work. `PATCH /t/{org}/projects/{project:flood}`
- 12:10 PM Tessa Bell: `POST /t/{org}/projects/{project:flood}/items` "Water pump, $3,500: safe to buy before the board meets?" [S12:4]
- 12:42 PM Marisol Vega: `POST /t/{org}/projects/{project:flood}/items` "The gate stays manually guarded until a licensed electrician checks the motor" (workaround) The electrician has no account, so the dependency is a sentence in a constraint instead of a person who owes a sign-off with a date.. [S12:6]
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Can the clubhouse reopen before drying is complete?"
- 1:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Board decision: can the clubhouse reopen before drying is complete?"
- 4:37 PM Lila Stone: Lila wants to post a resident notice without exposing names or balances. She is not on the account, so she drafts it in a local document.

### Sun, Jan 3, 2027

- 8:20 AM Nia Brooks: The insurer's adjuster emails Pradeep for dated photographs and a licensed water-mitigation report. Nia does not work weekends.
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Dated photographs of the damage in all three areas"
- 8:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Licensed water-mitigation report"
- 9:14 AM Tessa Bell: `POST /t/{org}/docs` "mitigation-report-crew.pdf" (workaround) The free account's 50 MB of file space is full (five phone photos and the forms), so the report is emailed to Pradeep and uploaded by him after promotion..
- 9:20 AM Tessa Bell: `POST /t/{org}/projects/{project:flood}/items/{item:mitreq}/comments` "The upload said the account's file space is full. I am emailing the PDF to Pradeep and I am sorry for the extra step." (workaround) Nothing links an emailed attachment to the request it answers..
- 10:03 AM Pradeep Tathineni: Marisol phones Pradeep: the board approved a $51,000 maximum on Sunday night and wants him to start. `POST /prospects/{org}/promote`
- 10:06 AM Pradeep Tathineni: `PATCH /t/{org}/members/{user:marisol}` "President"
- 10:07 AM Pradeep Tathineni: `PATCH /t/{org}/members/{user:ken}` "Director"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/members/invite` [S12:4]
- 10:20 AM Pradeep Tathineni: Pradeep uploads the PDF Tessa emailed, now that the account has no ceiling. `POST /t/{org}/docs` "mitigation-report-crew.pdf"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:mitig}/done?p={project:flood}`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Baseline: three areas as found January 3"
- 1:20 PM Ken Wu: `POST /t/{org}/projects/{project:flood}/items` "The board can authorize $8,000 for safety work before a full vote" (workaround) Approval limits have no field beside a purchase or proposal, so Ken writes the rule as a constraint and people have to remember to look.. [S12:8]
- 3:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "A: Dry out and secure the clubhouse only"
- 3:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "B: Repair everything at once"
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move`
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/proposals`

### Mon, Jan 4, 2027

- 9:31 AM Ken Wu: `PATCH /t/{org}/projects/{project:flood}/items/{item:opta}`
- 9:34 AM Ken Wu: `POST /t/{org}/projects/{project:flood}/items/{item:optb}/comments` "Option A leaves out the town permit, so the east wall cannot be dried legally. Option B is about $8,000 over our emergency cap and we cannot vote money we do..."
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:flood}/items/{item:opta}`
- 10:04 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:flood}/items/{item:optb}`
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "D: Stabilise first, then repair in the order the insurer allows" [S12:2]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/proposals`
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move` **(gap)** not recorded: project.moved.
- 2:16 PM Marisol Vega: Marisol emails the proposal link and her note to all nine directors and sets the vote for Wednesday evening.

### Tue, Jan 5, 2027

- 8:40 AM Nia Brooks: Nia writes that the insurer will not assess anything until the HOA authorizes destructive moisture testing.
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Insurer approval for destructive moisture testing" (workaround) Nia has no account, so her approval is a task Pradeep follows by email and marks by hand.. [S12:6]
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Pike Pump & Trench: new pump and install" (workaround) A quote's expiry is a sentence in the notes. Ken keeps the date in his spreadsheet because nothing warns the board before it lapses.. [S12:1]
- 1:55 PM Marisol Vega: `POST /t/{org}/projects/{project:flood}/items/{item:pump2}/comments` "I am not buying this before the board votes. Leave it open. I am adding the vote as a task for tomorrow."

### Wed, Jan 6, 2027

- 6:20 PM Marisol Vega: `GET /me`
- 6:45 PM Ken Wu: `POST /t/{org}/projects/{project:flood}/items/{item:optd}/comments` "Board vote tonight, six directors present of nine: approve emergency drying and stabilising, not the gate replacement and not landscaping. We took it by a sh..." (workaround) A vote is a comment. Who voted, how, and whether there was a quorum are not recorded anywhere a later reader can check.. [S12:7]
- 6:52 PM Marisol Vega: `POST /t/{org}/projects/{project:flood}/items/{item:optd}/approve` [S12:5]
- 7:21 PM Lila Stone: `POST /t/{org}/projects/{project:flood}/items/{item:pump2}/comments` "Dennis told me one of the directors texted Edwin tonight to go ahead and order the pump. I do not know who." **(gap)** expected 201, got 403: Accept the invitation to open this organization.. [S12:4]
- 7:26 PM Lila Stone: `PATCH /t/{org}/projects/{project:flood}/items/{item:pump2}` **(gap)** expected 400, got 403: Accept the invitation to open this organization.. [S12:4]

### Thu, Jan 7, 2027

- 8:15 AM Ken Wu: `POST /t/{org}/projects/{project:flood}/items/{item:pump2}/comments` "Confirmed by phone with Marisol at 8:10 am: no purchase was approved last night, and nobody may tell Edwin to order. Lila's message stands corrected." (workaround) Ken enters his phone summary as a comment. The conflicting text and its correction sit side by side with nothing to mark which one holds..
- 10:25 AM Marisol Vega: `GET /me`
- 10:28 AM Marisol Vega: Marisol opens the agreement on Rafael's shared tablet at the gate. `GET /t/{org}/agreement`
- 10:32 AM Marisol Vega: Marisol types the name on the tablet's login by mistake. `POST /t/{org}/agreement/sign` **(gap)** {edition:agr} is not bound by an earlier call.
- 10:38 AM Rafael Cruz: `GET /me`
- 10:40 AM Rafael Cruz: Rafael, signed in on his own tablet, tries the agreement too. `POST /t/{org}/agreement/sign` **(gap)** {edition:agr} is not bound by an earlier call.
- 11:06 AM Marisol Vega: Marisol signs from her own phone at lunch, with the board's authority in the January 6 minutes. `POST /t/{org}/agreement/sign`
- 11:15 AM Marisol Vega: The January 6 approval goes through now that the agreement is signed. `POST /t/{org}/projects/{project:flood}/items/{item:optd}/approve` [S12:7]
- 12:01 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:flood}`
- 12:06 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:flood}/invoices/{invoice:dep}` (workaround) The drafted deposit is 30 percent of the estimate's low end, $11,700. The agreement says 30 percent of the board's $51,000 maximum, so Pradeep edits the draft.. [S12:8]
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:dep}/issue` [S12:8]
- 12:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move` **(gap)** not recorded: project.moved.
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move`

### Fri, Jan 8, 2027

- 9:08 AM Ken Wu: `GET /me`
- 9:12 AM Ken Wu: Ken starts the ACH from the invoice on Friday; it clears after the weekend. `POST /t/{org}/projects/{project:flood}/invoices/{invoice:dep}/pay` **(gap)** expected 200, got 503: Online payment isn't set up yet. Pay by check, Zelle, or bank transfer, as the invoice says.. [S12:8]

### Sun, Jan 10, 2027

- 8:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:dep}/payments` (workaround) The ACH Ken started stays pending with no cleared date, so Pradeep types the payment in on Monday when the bank shows it.. [S12:8]
- 10:06 AM Tessa Bell: `POST /t/{org}/projects` "Birch Run monthly maintenance" (workaround) Maintenance and the contracted repairs share one account and one member list, so only the project name separates the HOA's own work from neon1's..
- 10:21 AM Tessa Bell: Tessa moves the old spreadsheet onto the maintenance project so the board can find it, without noticing its balances tab. `POST /t/{org}/docs` "resident-ledger-2026.xlsx"
- 10:21 AM Tessa Bell: `POST /t/{org}/docs/{doc:ledger}/done?p={project:internal}`
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects` "Birch Run gate: motor, power and guard"
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects` "Birch Run drainage: pond and pump" [S12:4]
- 11:56 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:flood}` "Flood recovery: clubhouse and the board's overview"
- 2:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:gate}/relations` [S12:4]

### Mon, Jan 11, 2027

- 6:10 PM Lila Stone: `GET /me`
- 6:22 PM Lila Stone: `POST /t/{org}/projects/{project:flood}/items/{item:optd}/comments` "Resident notice drafted: water is off in the clubhouse until further notice, no names and no balances. Marisol, please read it before it goes to the mailing ..."
- 7:05 PM Rafael Cruz: `GET /me`
- 7:12 PM Rafael Cruz: `POST /t/{org}/projects/{project:flood}/items/{item:motor}/comments` "gate motor todavia mojado. no prende. puse la barra otra vez. nadie sin llave pasa"

### Tue, Jan 12, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Gate: licensed electrician to test the motor and control box"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Electrician sign-off on the gate motor" (workaround) The electrician has no account, so the sign-off is a signoff item that Pradeep ticks after an email.. [S12:6]
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/relations`

### Wed, Jan 13, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Insurer may refuse the claim if drying starts before its adjuster sees the wall" [S12:3]

### Thu, Jan 14, 2027

- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Drying scope grows: the utility room subfloor is wet to the stud line" (workaround) A change has no field for the cap it stays under, so the headroom is written in the body..
- 11:30 AM Marisol Vega: `POST /t/{org}/projects/{project:flood}/items/{item:chg1}/approve-change` **(gap)** not recorded: change.approved. [S12:5]

### Fri, Jan 15, 2027

- 8:50 AM Rafael Cruz: `POST /t/{org}/docs` "gate-motor-nameplate.jpg"
- 8:50 AM Rafael Cruz: `POST /t/{org}/docs/{doc:plate}/done?p={project:flood}`
- 4:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:flood}/items/{item:elecok}`

### Mon, Jan 18, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Insurer, restoration crew and town calls"
- 9:10 AM Tessa Bell: `POST /t/{org}/projects/{project:flood}/items` "Tessa tries to log her volunteer hours"

### Tue, Feb 2, 2027

- 12:30 PM Dennis Aldridge: `GET /me`
- 12:40 PM Dennis Aldridge: `POST /t/{org}/projects/{project:flood}/items/{item:pump2}/comments` "I still have the insurer's online login. If the claim needs a password reset it comes to my old address, so tell Nia to copy Tessa from now on."

### Tue, Feb 9, 2027

- 10:12 AM Marisol Vega: `POST /t/{org}/projects/{project:flood}/items/{item:optd}/comments` "The insurer approved destructive testing in writing today. Pradeep, you can book the moisture inspection." [S12:6]
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:flood}/items/{item:testok}`

### Mon, Feb 15, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices` [S12:8]
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p1}/issue` [S12:8]

### Thu, Feb 18, 2027

- 7:30 PM Ken Wu: `GET /me`
- 7:40 PM Pradeep Tathineni: Ken mails check 1104 for $7,000, not $10,000, without saying why. `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p1}/payments` [S12:8]

### Fri, Feb 19, 2027

- 9:00 AM Pradeep Tathineni: Pradeep tries the notice one business day after the due date. `POST /t/{org}/projects/{project:flood}/pay-notice` [S12:1]

### Sat, Feb 20, 2027

- 8:05 PM Ken Wu: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p1}/dispute` [S12:5]
- 8:12 PM Ken Wu: Ken opens a second dispute before the first is closed. `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p1}/dispute` [S12:5]

### Mon, Feb 22, 2027

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p1}/dispute/resolve` [S12:5]

### Tue, Feb 23, 2027

- 7:50 PM Ken Wu: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p1}/dispute` **(gap)** expected 200, got 409: neon1 answered a dispute on this invoice on February 22, 2027. If you don't agree with the answer, write to neon1 in the project's chat or by email, and neon1 c. [S12:5]

### Thu, Feb 25, 2027

- 9:00 AM Pradeep Tathineni: Pradeep sends the notice again now that the amount is clear; one is already out. `POST /t/{org}/projects/{project:flood}/pay-notice` [S12:1]

### Fri, Feb 26, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/pause` [S12:1]

### Thu, Mar 4, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/pause` [S12:1]

### Sun, Mar 7, 2027

- 8:10 AM Ken Wu: `GET /me`
- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p1}/payments` [S12:8]

### Mon, Mar 8, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/resume` [S12:2]

### Sun, Mar 14, 2027

- 8:00 PM Joy Park: `GET /me`

### Mon, Mar 15, 2027

- 7:10 PM Marisol Vega: At the March 14 meeting the board elects Ken treasurer; Marisol names him the decision maker. `PATCH /t/{org}/projects/{project:flood}` [S12:5]
- 7:20 PM Pradeep Tathineni: Dennis left in February; Pradeep removes his seat. `PATCH /t/{org}/members/{user:dennis}`
- 7:25 PM Dennis Aldridge: Dennis's old browser tab on the clubhouse tablet tries to open the portal. `GET /me`

### Tue, Mar 16, 2027

- 10:00 AM Marisol Vega: `POST /t/{org}/projects/{project:flood}/items/{item:optd}/approve` **(gap)** expected 409, got 403: Only someone named to approve on this project can. An admin can name them under People.. [S12:5]

### Thu, Mar 18, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:drain}/items` "Pump pit and overflow channel clear before the March storm" [S12:4]

### Mon, Mar 22, 2027

- 8:15 PM Ken Wu: `POST /t/{org}/projects/{project:flood}/items/{item:pump2}/comments` "Edwin says his quote lapsed Thursday and the pump is $4,650 now. I will not approve it until I see the vote, and Marisol says there never was one for this." [S12:7]

### Tue, Mar 23, 2027

- 9:30 AM Ken Wu: `PATCH /t/{org}/projects/{project:flood}/items/{item:pump2}` [S12:4]
- 9:45 AM Pradeep Tathineni: Pradeep reopens it until the board answers. `PATCH /t/{org}/projects/{project:flood}/items/{item:pump2}` [S12:4]

### Sun, Mar 28, 2027

- 2:00 PM Pradeep Tathineni: `POST /t/{org}/events` "Board meeting: pump purchase and gate" **(gap)** not recorded: event.created. [S12:4]

### Mon, Mar 29, 2027

- 9:10 AM Pradeep Tathineni: The gym is double-booked; the meeting moves a day. `PATCH /t/{org}/events/{event:board}` **(gap)** not recorded: event.updated.

### Wed, Mar 31, 2027

- 8:30 PM Rafael Cruz: Rafael signs in from the pump house, one bar of signal. `GET /me`

### Thu, Apr 1, 2027

- 2:10 AM Rafael Cruz: `POST /t/{org}/projects/{project:drain}/items` "pump pit llena otra vez, agua sube" [S12:1]
- 2:40 AM Joy Park: `POST /t/{org}/projects/{project:drain}/items/{item:pit}/comments` "Joy here. I read Rafael's note with VoiceOver. I called Edwin's emergency line and he is bringing a trailer pump at six." [S12:4]
- 7:30 AM Marisol Vega: `POST /t/{org}/projects/{project:drain}/items/{item:pit}/comments` "Trailer pump is running. Rafael is on site. I told Edwin yes on the rental, $620 for the day. This is my own call under our $8,000 rule." (workaround) Marisol's yes under the safety rule is a comment; nothing records the rule she used.. [S12:7]

### Fri, Apr 2, 2027

- 7:00 AM Pradeep Tathineni: Pradeep is back two days later. `GET /me`
- 7:20 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 1:05 PM Sal Venn: `GET /me`
- 1:20 PM Sal Venn: `POST /t/{org}/projects/{project:drain}/items` "Replace the pump pit float switch and check the discharge hose" [S12:4]
- 1:30 PM Sal Venn: Sal tries to bill from his account. `POST /t/{org}/projects/{project:drain}/invoices` [S12:8]

### Thu, Apr 8, 2027

- 9:30 PM Ken Wu: `POST /t/{org}/projects/{project:flood}/items/{item:pump2}/comments` "Board voted yes on the pump and labour at $6,400, seven in favour, one against, one absent. Minutes go to Tessa." [S12:7]
- 9:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:flood}/items/{item:pump2}` **(gap)** not recorded: item.updated. [S12:4]

### Wed, Apr 21, 2027

- 6:00 PM Pradeep Tathineni: Sal's three weeks end; his seat goes. `PATCH /t/{org}/members/{user:sal}`
- 6:05 PM Sal Venn: `GET /me`
- 6:10 PM Sal Venn: `PATCH /t/{org}/projects/{project:drain}/items/{item:float}`
- 6:20 PM Pradeep Tathineni: Pradeep exports the audit history to see what Sal touched. `GET /t/{org}/export/history` (workaround) The export covers the whole organization, so one person's access cannot be pulled alone..

### Wed, May 5, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices` [S12:8]
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p2}/issue` [S12:8]

### Sat, May 8, 2027

- 6:00 PM Ken Wu: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p2}/pay` **(gap)** expected 200, got 503: Online payment isn't set up yet. Pay by check, Zelle, or bank transfer, as the invoice says.. [S12:8]

### Mon, May 10, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p2}/payments` [S12:8]

### Wed, May 12, 2027

- 9:00 AM Pradeep Tathineni: Pradeep types the check for $6,000 when only $5,000 is owed. `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p2}/payments` [S12:8]
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p2}/payments` [S12:8]

### Tue, May 25, 2027

- 10:00 AM Pradeep Tathineni: With the work now in trades and inspections, Pradeep defines the board's own stages. `PUT /t/{org}/workflows` [S12:2]
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:flood}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move` **(gap)** not recorded: project.moved.
- 10:30 AM Pradeep Tathineni: Pradeep removes Repair while the flood project sits in it. `PUT /t/{org}/workflows` [S12:2]
- 10:40 AM Pradeep Tathineni: He adds Rebuild instead. `PUT /t/{org}/workflows` [S12:2]
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move`

### Wed, May 26, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Coordination, May 3 to 25: insurer, town and trades" (workaround) Hours past the 340-hour high end log without any warning, so the cap is watched in Ken's spreadsheet.. [S12:8]
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Too long"

### Wed, Jun 2, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices` [S12:8]
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p3}/issue` [S12:8]

### Thu, Jun 3, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p3}/payments` [S12:8]

### Thu, Jun 10, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices` [S12:4]
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:cr1}/issue` [S12:8]

### Fri, Jun 11, 2027

- 9:00 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:flood}`

### Tue, Jun 15, 2027

- 11:00 AM Joy Park: `GET /me`
- 11:10 AM Joy Park: `POST /t/{org}/projects/{project:flood}/items` "Please read the pond fence notice aloud in the monthly mail"

### Wed, Jun 16, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move` [S12:6]

### Thu, Jun 17, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/items` "Town permit inspection, east wall" [S12:6]

### Thu, Jun 24, 2027

- 9:00 AM Pradeep Tathineni: The inspection fails on a missing fire-stop; the project goes back to Repair. `POST /t/{org}/projects/{project:flood}/move`

### Thu, Jul 8, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move` [S12:6]

### Wed, Jul 14, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/move`

### Sun, Aug 1, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices` [S12:8]
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p4}/issue` [S12:8]

### Thu, Aug 5, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:p4}/payments` [S12:8]

### Sun, Sep 12, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/handover` **(gap)** not recorded: project.handover. [S12:4]

### Tue, Sep 14, 2027

- 8:00 PM Marisol Vega: `GET /me`

### Mon, Sep 20, 2027

- 8:00 PM Marisol Vega: Marisol, no longer the decision maker, tries to accept the handover. `POST /t/{org}/projects/{project:flood}/handover/accept` [S12:7]

### Tue, Sep 21, 2027

- 7:00 PM Ken Wu: `GET /me`
- 7:10 PM Ken Wu: `POST /t/{org}/projects/{project:flood}/handover/accept` [S12:7]

### Fri, Oct 22, 2027

- 9:00 AM Pradeep Tathineni: Thirty-one days with no sign-in and no change: the first notice goes to Tessa and Marisol. `GET /t/{org}/projects`

### Sun, Nov 7, 2027

- 9:00 AM Pradeep Tathineni: `GET /t/{org}/projects`

### Mon, Nov 15, 2027

- 9:00 AM Pradeep Tathineni: `GET /t/{org}/projects`

### Tue, Nov 23, 2027

- 9:00 AM Pradeep Tathineni: Sixty-two days quiet and eight since the last notice: the organization is suspended. `GET /t/{org}/projects`

### Wed, Nov 24, 2027

- 7:00 PM Tessa Bell: `GET /me`
- 7:10 PM Tessa Bell: `POST /t/{org}/recommission` **(gap)** expected 201, got 403: An admin can ask for the organization once it's suspended..

### Fri, Nov 26, 2027

- 9:00 AM Pradeep Tathineni: `POST /orgs/{org}/recommission` **(gap)** expected 200, got 409: Birch Run HOA isn't suspended..

### Wed, Mar 1, 2028

- 9:00 AM Pradeep Tathineni: `GET /t/{org}/export/trash`

### Sat, Mar 18, 2028

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices` (workaround) The 16 hours over the estimate's high end are credited by hand; nothing compared hours to the estimate.. [S12:8]
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:flood}/invoices/{invoice:cr2}/issue` [S12:8]

### Mon, Jul 31, 2028

- 9:00 AM Pradeep Tathineni: `GET /me`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects` "Birch Run catch basin: district easement"

### Tue, Aug 1, 2028

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:basin}/waiting` [S12:7]

### Thu, Aug 10, 2028

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:basin}/pause` [S12:1]

### Wed, Aug 16, 2028

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:basin}/pause` [S12:1]

### Sun, Aug 20, 2028

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:basin}/end-notice` [S12:1]

### Fri, Sep 15, 2028

- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:basin}/end` [S12:1]
- 9:10 AM Pradeep Tathineni: `GET /t/{org}/export/history`
- 9:20 AM Tessa Bell: `GET /me`
- 9:30 AM Tessa Bell: `POST /t/{org}/chat` "Thank you for the careful year. I printed the handover steps for the binder." **(gap)** not recorded: chat.sent.
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/chat` "Thank you, Tessa. Keep the insurer file with the binder and send me any new bank-statement requests by phone." **(gap)** not recorded: chat.sent.
- 10:10 AM Ken Wu: `GET /me`
- 10:20 AM Ken Wu: `GET /t/{org}/export/history`
- 10:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:flood}/contract`
- 10:50 AM Marisol Vega: `GET /me`
- 11:00 AM Pradeep Tathineni: `GET /t/{org}/export/trash`
- 11:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:flood}/contract`
