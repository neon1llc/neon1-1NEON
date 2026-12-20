# BLK-E03: A one-employee charity gala gets a journey map first, then pays for the build

Lantern Street Health Foundation (1 full-time employee, a volunteer gala chair, a volunteer treasurer, 9 board members), blank, simple, established workflow, 2027-03-02 to 2027-11-19.

A Kansas City charity that brings health care to people living without housing runs one black-tie gala a year on one employee and volunteers. The director signs up free, gets a scoped guest journey map and digital plan, then chooses a paid build. A tax-season treasurer, a board that loses its quorum, a lapsed price check, a text-to-give number that never clears and a wrong file slow it down, but the gala beats last year's attendance by 15 percent.

Replay: 173 events, 167 calls; 160 native, 0 workaround, 7 gap, 6 outside 1NEON; 2 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Ruth Ann Delgado, Executive Director | admin | sponsor, decision_maker | The foundation's only full-time employee. Phone first; at her laptop in the office Tuesday to Thursday, on the outreach van Mondays and Fridays. Writes long, warm sentences and apologizes for slow replies. Away July 5 to 9. |
| Gordon Pruitt, Gala Chair (volunteer) | editor | stakeholder, tech_contact | Retired regional bank vice president. Evenings and Saturday mornings on an iPad. Short lines with counts in them; distrusts anything he can't print. |
| Wanda Sorensen, Board Treasurer (volunteer CPA) | editor | stakeholder | Runs her own tax practice, so nothing before April 16. Evenings from a home desktop. Asks what a number is made of before she will comment on it. |
| Tamsin Rourke, Event producer, Rourke and Vale Events | outside 1NEON | vendor | Hired by the board for room, stage, catering and run of show. Sends vendor deadlines by email to Ruth Ann; never on 1NEON. |
| Bernard Achterberg, Banquet manager, Crossroads Ballroom | outside 1NEON | vendor | Holds the room. Wants a final headcount 15 days out and answers by phone only. |
| Elliot Marsh, Board Chair | outside 1NEON | decision_maker | Retired hospital administrator. Chairs the board meeting on the third Tuesday of each month, none in July or August. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Central time evenings and some mornings on a laptop. Says what a price is made of and what is not in it. |

## Sources

- **S1** [MJMeetings, case study](https://www.mjmeetings.com/case-study-nonprofit-event-success-with-world-outreach-foundation-kansas-city/) (small)
  1. "Planned mostly by one full-time staff and volunteers in the past"
  2. "the goal was to reach 500 while also elevating the overall experience"
  3. "MJMeetings worked with the Executive Director and the Gala Chair (a volunteer)"
  4. "A comprehensive planning timeline which highlighted all tasks, vendor deadlines and details"
  5. "An itemized budget document that allowed for tracking all revenues and expenses in real time"
  6. "attendance increased by 15% and the net financial gain was $70,000 over the previous year"
  7. "allowing for net financial gain even AFTER paying for consulting services provided by MJMeetings"
  8. "the organization is once again partnering with MJMeetings on the 2018 DWAM gala."

## Log

### Tue, Mar 2, 2027

- 9:38 AM Ruth Ann Delgado: Tamsin Rourke, who produced last year's gala, tells Ruth Ann to ask Pradeep about the online side. Ruth Ann fills in the sign-up form between clinic phone calls. `POST /auth/signup` "Ruth Ann Delgado" [S1:1]
- 9:47 AM Ruth Ann Delgado: `GET /me`
- 10:12 AM Ruth Ann Delgado: `POST /t/{org}/projects` "Lantern Ball 2027" [S1:2]
- 10:41 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:ball}/items` "Tickets, sponsors and seating all run through my inbox" [S1:1]
- 11:05 AM Ruth Ann Delgado: `POST /t/{org}/docs` "registration-2026.xlsx"
- 11:05 AM Ruth Ann Delgado: `POST /t/{org}/docs/{doc:reg26}/done?p={project:ball}`
- 12:20 PM Ruth Ann Delgado: `POST /t/{org}/projects/{project:ball}/items` "Last year's numbers: 452 at the door, 38 tables, 58 phone orders"
- 6:07 PM Pradeep Tathineni: `GET /me`
- 6:09 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:ball}` **(gap)** not recorded: project.viewed.
- 6:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items/{item:ask}/triage`
- 6:34 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Ruth Ann, Pradeep at neon1. This page is free while we find out whether I can help: three people, 50 items in a project, 10 files. Could we talk Thursday ..."

### Wed, Mar 3, 2027

- 9:58 AM Ruth Ann Delgado: `GET /me`
- 12:04 PM Ruth Ann Delgado: `POST /t/{org}/members/invite`

### Thu, Mar 4, 2027

- 4:44 PM Pradeep Tathineni: `GET /me`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items` "Where does a guest get stuck between the invitation and the door?"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/move`
- 8:05 PM Gordon Pruitt: Gordon opens the invitation on his iPad after dinner. `GET /me`
- 8:22 PM Gordon Pruitt: `POST /t/{org}/projects/{project:ball}/items/{item:ask}/comments` "Gordon Pruitt, gala chair. Last year's door list had 452 names and 31 people who were not on it. If whatever you build can't print a list I can carry, it is ..." [S1:3]

### Sat, Mar 6, 2027

- 8:36 AM Gordon Pruitt: `POST /t/{org}/docs` "seating-2025.xlsx"
- 8:36 AM Gordon Pruitt: `POST /t/{org}/docs/{doc:seat25}/done?p={project:ball}`
- 9:19 AM Gordon Pruitt: `POST /t/{org}/projects/{project:ball}/items/{item:stuck}/comments` "That upload was the 2025 seating chart, I grabbed the wrong folder on my iPad. Deleting it and sending 2026, which had 38 tables and 72 single seats."
- 9:20 AM Gordon Pruitt: `DELETE /t/{org}/docs/{doc:seat25}?p={project:ball}`
- 9:33 AM Gordon Pruitt: `POST /t/{org}/docs` "seating-2026.xlsx"
- 9:33 AM Gordon Pruitt: `POST /t/{org}/docs/{doc:seat26}/done?p={project:ball}`

### Tue, Mar 9, 2027

- 7:12 PM Wanda Sorensen: `GET /me`
- 7:31 PM Wanda Sorensen: `POST /t/{org}/projects/{project:ball}/items/{item:last}/comments` "I am a CPA, so March and the first half of April belong to my clients. I can read here but I can't decide anything before April 15. Please send me budget que..."

### Thu, Mar 11, 2027

- 9:20 AM Ruth Ann Delgado: `GET /me`
- 9:58 AM Ruth Ann Delgado: `PUT /t/{org}/requests/assessment` [S1:2]
- 10:44 AM 1NEON: `JOB requests`

### Fri, Mar 12, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:19 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:ball}`
- 4:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items` "A: guest journey map and a written plan for the online side"
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items` "B: one ticket page, nothing else"

### Mon, Mar 15, 2027

- 8:40 PM Gordon Pruitt: `POST /t/{org}/projects/{project:ball}/items/{item:opta}/comments` "If A is the map and the plan, I want one question answered in it: how do 500 people get in by 7:15 without a line down the hall? Last year it was 52 minutes ..."

### Tue, Mar 16, 2027

- 9:50 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:ball}/items/{item:opta}/comments` "I can sign up to $2,500 without the board, so A fits, and B wouldn't fix the thing that keeps me up at night. I would still like Wanda to read it first, even..."

### Wed, Mar 17, 2027

- 3:41 PM Pradeep Tathineni: `GET /me`
- 3:47 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 3:54 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/move`
- 4:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:ball}/items/{item:opta}`
- 4:08 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:ball}/items/{item:optb}`
- 4:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/proposals`
- 4:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/move`
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items/{item:opta}/comments` "Ruth Ann, in my draft I had the deposit at 30 percent out of habit. On a $2,400 job it should be half, so $1,200 now and $1,200 when you accept the handover...."

### Mon, Mar 22, 2027

- 9:40 PM Wanda Sorensen: `POST /t/{org}/projects/{project:ball}/items/{item:opta}/comments` "Read it on my phone between returns. $2,400 for about 22 hours is roughly $109 an hour, which I can defend to the board. What I want to know is who owns the ..."

### Wed, Mar 24, 2027

- 9:02 AM Pradeep Tathineni: `GET /me`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items/{item:opta}/comments` "Wanda, you do. The map, the plan and the budget sheet are files in the foundation's account, and none of them needs me to read them. What stays with me is ho..."
- 12:36 PM Ruth Ann Delgado: `GET /me`
- 12:38 PM Ruth Ann Delgado: `GET /t/{org}/projects/{project:ball}`
- 12:41 PM Ruth Ann Delgado: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 12:58 PM Ruth Ann Delgado: `POST /t/{org}/agreement/sign`
- 1:06 PM Ruth Ann Delgado: `POST /t/{org}/projects/{project:ball}/items/{item:opta}/approve`

### Thu, Mar 25, 2027

- 3:12 PM Pradeep Tathineni: `GET /me`
- 3:17 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:ball}` **(gap)** not recorded: project.viewed.
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/move`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/invoices/{invoice:dep}/issue`
- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items` "Walk last year's 452 registrations from invitation to payment"

### Tue, Mar 30, 2027

- 11:20 AM Ruth Ann Delgado: Tamsin emails Ruth Ann her vendor sheet: ballroom guarantee, sound and lights, printer proofs, the dessert count. Ruth Ann uploads it for Pradeep between calls. `POST /t/{org}/docs` "rourke-vale-vendor-dates-2027.pdf" [S1:4]
- 11:21 AM Ruth Ann Delgado: `POST /t/{org}/docs/{doc:vend}/done?p={project:ball}`

### Wed, Mar 31, 2027

- 4:36 PM Pradeep Tathineni: `GET /me`
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items` "The ballroom needs a final headcount by Friday, September 24" [S1:4]
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items` "Sound and lights load in Friday October 8, and the stage stays clear until 1 pm" [S1:4]

### Thu, Apr 1, 2027

- 10:24 AM Pradeep Tathineni: `GET /me`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items/{item:walk}/comments` "Walked all 452. 380 guests came on 38 table checks and 72 on 58 phone card orders. 11 of the checks arrived after the Thursday list was printed, which is mos..."
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:ball}/items/{item:walk}`
- 4:10 PM Ruth Ann Delgado: `POST /t/{org}/projects/{project:ball}/items/{item:walk}/comments` "I knew about the voicemails but not that it was nine. I deleted every one of them this afternoon and I feel a little sick. Would the new page fix that?"

### Mon, Apr 5, 2027

- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:08 AM Pradeep Tathineni: Ruth Ann's check reaches neon1's mailbox on Friday. Pradeep picks it up Monday morning and records it before he starts anything else. `POST /t/{org}/projects/{project:ball}/invoices/{invoice:dep}/payments`

### Tue, Apr 6, 2027

- 7:48 PM Gordon Pruitt: `GET /me`
- 7:55 PM Gordon Pruitt: Gordon spends an hour on video with Pradeep going through the door, the seating and last year's 52-minute line, then types up what he wants. `POST /t/{org}/projects/{project:ball}/items` "A seating chart I can move people around in on the night"

### Wed, Apr 7, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items/{item:seatreq}/triage`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items` "Registration walk, vendor sheet, the door and seating hour with Gordon, notes written up"

### Fri, Apr 16, 2027

- 8:14 PM Wanda Sorensen: `GET /me`
- 8:20 PM Wanda Sorensen: `POST /t/{org}/docs` "budget-2026-actuals.xlsx" [S1:5]
- 8:20 PM Wanda Sorensen: `POST /t/{org}/docs/{doc:bud26}/done?p={project:ball}`
- 8:38 PM Wanda Sorensen: `POST /t/{org}/projects/{project:ball}/items/{item:last}/comments` "I am out of April. This is 2026 with actuals, 64 lines: revenue $171,200, expenses $84,700, net $86,500. If a sheet is going to show money in and out as it h..." [S1:5]

### Mon, Apr 19, 2027

- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items/{item:stuck}/comments` "Draft one of the map, in words until the PDF: hear about it, decide, pay, say who you sit with and what you can't eat, get a confirmation and a reminder, che..."

### Tue, Apr 20, 2027

- 10:30 AM Ruth Ann Delgado: `GET /me`
- 10:44 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:ball}/items/{item:stuck}/comments` "Putting the seating question on the form is right. Sponsors always ask which table they are at when they pay, and I have been saying I will send that in Augu..."

### Wed, Apr 21, 2027

- 6:30 PM Pradeep Tathineni: Ruth Ann, Gordon, Wanda and Pradeep go through the map and the plan on a 70-minute video call. Wanda joins from her car after a client meeting. [S1:3]
- 9:20 PM Wanda Sorensen: `GET /me`
- 9:31 PM Wanda Sorensen: `POST /t/{org}/projects/{project:ball}/items/{item:last}/comments` "The sheet reads. One request: pledges on the night need their own row, because the auditors treat them as a different thing from tickets. Otherwise it ties t..." [S1:5]

### Thu, Apr 22, 2027

- 9:48 AM Pradeep Tathineni: `GET /me`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/docs` "journey-map-and-plan-2027.pdf"
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:plan}/done?p={project:ball}`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/docs` "budget-tracker-2027.xlsx" [S1:5]
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:track}/done?p={project:ball}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items` "Map and plan written, build priced in five pieces, budget tracker loaded with the 64 lines, walkthrough held"
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/items` "The map, the plan and the budget tracker are the foundation's files"
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:ball}/items/{item:ask}`
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/handover`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/move`
- 10:52 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:ball}` **(gap)** not recorded: project.viewed.
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/invoices/{invoice:fin}/issue`

### Tue, Apr 27, 2027

- 10:10 AM Ruth Ann Delgado: `GET /me`
- 10:22 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:ball}/handover/accept`

### Wed, Apr 28, 2027

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects` "Lantern Ball 2027: registration, sponsors and the night" [S1:2]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "A: build and run the online side of the night, in five pieces"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "B: tickets, tables and sponsors only"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/proposals`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`

### Mon, May 10, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/invoices/{invoice:fin}/payments`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:ball}/move`

### Tue, May 18, 2027

- 8:30 PM Elliot Marsh: Elliot Marsh gavels in the May board meeting with five of nine members present. With no quorum, the vote on the $6,800 build is carried to the June 15 meeting.

### Wed, May 19, 2027

- 9:19 AM Ruth Ann Delgado: `GET /me`
- 9:25 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:build}/items/{item:bopta}/comments` "We lost our quorum last night, five of nine, so the board can't vote until June 15. I am so sorry. Tamsin says the invitations go to the printer in late June..."
- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/waiting`

### Tue, Jun 15, 2027

- 8:50 PM Elliot Marsh: The board votes seven to one for the build after Wanda reads the fixed price against last year's net. Elliot signs the minute and tells Ruth Ann she can sign.

### Wed, Jun 16, 2027

- 10:20 AM Ruth Ann Delgado: `GET /me`
- 10:31 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:build}/items/{item:bopta}/approve`
- 10:34 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:build}/proposals/{item:prop1}/refresh`
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/proposals`
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/waiting/clear`

### Thu, Jun 17, 2027

- 9:05 AM Ruth Ann Delgado: `GET /me`
- 9:14 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:build}/items/{item:bopta}/approve`
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`
- 3:41 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:build}` **(gap)** not recorded: project.viewed.
- 3:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bdep}/issue`
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/deliverables` "Tickets, tables and sponsors live" [S1:4]
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Ticket page opens" [S1:4]
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "A door list that prints and loads on the iPad"
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "The text-giving number may not clear carrier registration before October"
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Final headcount to the ballroom" [S1:4]

### Tue, Jun 29, 2027

- 11:12 AM Stripe: Ruth Ann tries to pay the $2,040 deposit by card on the invoice page. The purchasing card is over its limit after the printer, so it is declined. She says she will sort it out after her leave.

### Tue, Jul 6, 2027

- 9:00 AM 1NEON: `JOB overdue`

### Thu, Jul 8, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: Gordon phones Pradeep after a sponsor lunch: three table sponsors want their logo by their table and a link where they name their own guests, so Ruth Ann stops typing names. `POST /t/{org}/projects/{project:build}/items` "Sponsor logos on the page and a table-host guest link"

### Tue, Jul 13, 2027

- 10:05 AM Ruth Ann Delgado: `GET /me`
- 10:12 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:build}/items/{item:open}/comments` "I'm back, and I think I made a mess. The invitation cards went to the printer June 29 saying tickets open July 19, because you said about three weeks and I d..."
- 10:20 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:build}/items/{item:chg}/approve-change`

### Thu, Jul 15, 2027

- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:open}`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bdep}/payments`

### Mon, Jul 19, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:27 AM Pradeep Tathineni: Tamsin's email to last year's guests goes at 9 am and the first seat sells at 9:06. By the afternoon 23 seats are sold, nine of them tables. `PATCH /t/{org}/projects/{project:build}/items/{item:open}`

### Tue, Aug 24, 2027

- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:10 AM Pradeep Tathineni: The carrier portal still lists the foundation's giving number as pending, five weeks after the application, with no date for a review. `POST /t/{org}/projects/{project:build}/items/{item:textrisk}/comments` "The carrier still says pending after five weeks, so the mitigation we wrote in June applies: a QR code on every table card opens the same giving page, and it..."

### Fri, Sep 3, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "318 seats sold of the 500 goal, 28 ahead of last year" [S1:2]

### Fri, Sep 24, 2027

- 4:15 PM Bernard Achterberg: Ruth Ann phones Bernard Achterberg with the guarantee: 515. He writes it down and says anything past 540 will be turned away or charged at the plated rate. [S1:4]

### Sat, Oct 9, 2027

- 8:40 PM Tamsin Rourke: At 8:40 pm the ballroom's guest network drops for twelve minutes during the paddle raise. Tamsin's crew moves the auctioneer's laptop to the hard line and Gordon hands out paper pledge cards.

### Sun, Oct 10, 2027

- 10:05 AM Gordon Pruitt: `GET /me`
- 10:14 AM Gordon Pruitt: `POST /t/{org}/projects/{project:build}/items` "The giving page stalled for twelve minutes at the paddle raise"

### Thu, Oct 14, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/docs` "gala-results-2027.pdf"
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rep}/done?p={project:build}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Minutes from the first guest to the last guest at the door"
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:doorlist}`
- 10:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/items/{item:hc}`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "Fixes through November 13, then a check-in about 2028"
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/items` "The pages, the door list, the tracker and the Stripe account are the foundation's"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/handover`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`
- 11:05 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:build}` **(gap)** not recorded: project.viewed.
- 11:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:build}/invoices/{invoice:bfin}` **(gap)** not recorded: invoice.updated.
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/invoices/{invoice:bfin}/issue`

### Tue, Oct 19, 2027

- 10:12 AM Ruth Ann Delgado: `GET /me`
- 10:18 AM Ruth Ann Delgado: `GET /t/{org}/projects/{project:build}`
- 10:26 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:build}/handover/accept`

### Tue, Oct 26, 2027

- 8:20 PM Wanda Sorensen: `GET /me`
- 8:34 PM Wanda Sorensen: `POST /t/{org}/projects/{project:build}/items/{item:doormin}/comments` "Final numbers for the November board meeting: 520 guests against 452 last year, which is 15 percent more. Revenue was $262,300 and expenses $105,800, so we n..." [S1:6]

### Tue, Nov 2, 2027

- 10:40 AM Pradeep Tathineni: `GET /me`
- 10:48 AM Pradeep Tathineni: Wanda's tally for the board has the foundation netting $156,500 after every neon1 invoice, $9,650 in all. Ruth Ann signs the last check. `POST /t/{org}/projects/{project:build}/invoices/{invoice:bfin}/payments` [S1:7]

### Wed, Nov 17, 2027

- 10:02 AM Ruth Ann Delgado: `GET /me`
- 10:10 AM Ruth Ann Delgado: `POST /t/{org}/projects/{project:build}/items/{item:care2}/comments` "The board voted last night to run 2028 with the same people. Pradeep, can we sit down in January and start the map from what we learned? Tamsin also asked wh..." [S1:8]

### Fri, Nov 19, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:build}/move`
