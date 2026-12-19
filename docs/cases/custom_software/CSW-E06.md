# CSW-E06: A traveling Scrum trainer trades five subscriptions for one back office on a fixed price

Pell Agile Training (Principal trainer, a part-time bookkeeper, a part-time coordinator, one associate trainer), custom software, involved, full workflow, 2027-02-01 to 2028-01-14.

A solo Certified Scrum Trainer teaches fourteen courses a year in other people's cities and holds them together with five subscriptions and her own Sunday nights. She signs up free, tries a cheaper fix, becomes a client, and signs a fixed price built in three slices with Xero kept as the book. A late deposit, nine test invoices in her real books, a wrong invoice amount and three misprinted certificates later, her coordinator and bookkeeper run it without her.

Replay: 350 events, 341 calls; 323 native, 4 workaround, 14 gap, 9 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Lead engineer | super | lead_engineer |  |
| Marisol Pell, Principal and Certified Scrum Trainer | admin | sponsor, decision_maker | Teaches about fourteen courses a year, Monday to Thursday in the course city's hours, so she writes before class, at lunch or after nine at night. Desk days are Fridays and some Mondays in Asheville. Away teaching Feb 8-11 Denver, Mar 22-25 Chicago, Apr 19-22 Raleigh, May 17-20 Seattle, Jun 14-17 Austin, Sep 13-16 Toronto, Oct 18-21 Amsterdam. Vacation Aug 2-13. |
| Lucille Obrecht, Part-time bookkeeper | editor | finance, stakeholder | Tuesdays and Thursdays, 9 to 2 Eastern, and nothing else. Keeps the books in Xero for six small clients. Away Aug 16-20. |
| Pilar Contreras, Course coordinator | editor | process_owner, user | Mondays, Wednesdays and Fridays, 8 to 1 Eastern, from her kitchen. Books venues, flights and hotels, answers registrants. Writes in lowercase and short bursts. |
| Marcus Feld, Associate trainer | viewer | stakeholder, user | Co-teaches six courses a year, mostly reads in the evening from wherever he is teaching. Joins the project in July. |
| Gil Narvaez, Catering and events manager, Denver hotel | outside 1NEON | vendor | Hotel business hours Mountain time |
| Odalys Reyes, Registrar, certifying body | outside 1NEON | vendor | Answers by email within two business days |
| Priscilla Ng, Outside CPA | outside 1NEON | advisor | Busy January to April, then answers within the day |

## Sources

- **S1** [Danubio, case study](https://www.danub.io/case-studies/custom-back-office-for-a-one-person-consultancy) (small)
  1. "one-person global operation"
  2. "specific workflows"
  3. "built on React and Laravel with PostgreSQL"
  4. "used the custom back-office console daily from 2018 to 2023"
  5. "five years of continuous, day-to-day use"
  6. "calendars, students, finances, travel, and feedback all lived in one place"
  7. "five SaaS subscriptions meant five logins, five sources of truth"
  8. "a constant reconciliation tax"
  9. "Xero owned the financial source of truth"
  10. "per-course NPS rollups"

## Log

### Sun, Jan 31, 2027

- 9:10 PM Marisol Pell: Sunday night at her desk in Asheville, Marisol matches the Phoenix roster against the registration site, the mailing list, the survey tool, her calendar and Xero, one tab at a time. [S1:7]

### Mon, Feb 1, 2027

- 9:20 AM Marisol Pell: Monday desk day. Phoenix certificates went out nine days after class with two names misspelled, and the Denver hotel was paid its deposit twice. She finds neon1 through a trainers' forum and signs up. `POST /auth/signup` "Marisol Pell" [S1:1]
- 9:26 AM Marisol Pell: `GET /me`
- 9:51 AM Marisol Pell: `POST /t/{org}/projects` "One back office for every course" [S1:6]
- 10:12 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items` "Run a course from the first registration to the last certificate in one place" [S1:7]
- 10:31 AM Marisol Pell: `POST /t/{org}/docs` "phoenix-jan-roster-and-followups.xlsx"
- 10:32 AM Marisol Pell: `POST /t/{org}/docs/{doc:phx}/done?p={project:main}`
- 10:40 AM Marisol Pell: `POST /t/{org}/docs` "xero-sales-invoices-2026.csv"
- 10:40 AM Marisol Pell: `POST /t/{org}/docs/{doc:xero}/done?p={project:main}`
- 10:58 AM Marisol Pell: `POST /t/{org}/members/invite`
- 4:35 PM Pradeep Tathineni: `GET /me`
- 4:39 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 4:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Marisol, Pradeep at neon1. The account is free: three people, 50 items, 10 files, and nothing is built or billed until you and I agree on it. I marked the..."

### Tue, Feb 2, 2027

- 8:55 AM Lucille Obrecht: Tuesday is Lucille's first day of the week at the kitchen table, between two other clients' ledgers. `GET /me`
- 9:18 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Before anything else: Xero is the book. If another system makes an invoice number, I undo it by hand and then the March close is late. Every Thursday I key t..." [S1:9]

### Wed, Feb 3, 2027

- 8:10 AM Pilar Contreras: Wednesday morning, kitchen table, between a Seattle hotel quote and a Chicago room block. `GET /me`
- 8:33 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "i book the venue, the rooms and the flights, and answer anyone who writes to the course email. the venue contract lives in my email, the flights in marisol's..." [S1:6]
- 8:20 PM Pradeep Tathineni: First call with Marisol, Wednesday evening, fifty minutes from her kitchen. She walks the five tools in the order a course uses them and Pradeep writes the monthly cost beside each. [S1:7]

### Thu, Feb 4, 2027

- 8:42 AM Pradeep Tathineni: `GET /me`
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The five tools a course passes through, $181 a month" [S1:7]
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Where the numbers for last year disagree" [S1:8]
- 9:20 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:tools}/comments` "Add one thing to that list: Marisol is the only Xero subscriber, so anything that connects to Xero needs her to click approve on her own login. I can see the..." [S1:9]

### Fri, Feb 5, 2027

- 8:48 AM Pilar Contreras: `POST /t/{org}/docs` "denver-roster-with-payments.xlsx"
- 8:48 AM Pilar Contreras: `POST /t/{org}/docs/{doc:pbad}/done?p={project:main}`
- 10:20 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:pbad}/download?p={project:main}`
- 10:29 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:pbad}?p={project:main}`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Pilar, I deleted the Denver file you just sent. It has a column with the last four digits of each person's card and their phone number, and I don't need eith..."
- 12:02 PM Pilar Contreras: `POST /t/{org}/docs` "denver-roster-names-employers.xlsx"
- 12:03 PM Pilar Contreras: `POST /t/{org}/docs/{doc:pgood}/done?p={project:main}`
- 12:11 PM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "sorry, i export the whole sheet every time because it is faster than picking columns. new one is names, employer, course. the card digits are only there so i..."
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One page per course, with roster, agenda, venue, travel, money and feedback" [S1:6]
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Xero stays the book, and every invoice number comes from Xero" [S1:9]
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No card numbers, bank details or passwords in anything we build"
- 5:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every course ends with a survey and a score on one screen" [S1:10]

### Tue, Feb 9, 2027

- 7:45 PM Marisol Pell: Tuesday evening in a Denver hotel after day two. Seventeen people in the room, the projector bulb died at lunch, and the hotel sent a second deposit invoice. `GET /me`
- 7:58 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Your numbers are right and the Phoenix mess is in them: Lucille caught that Xero had one customer for four people from the same bank. I would rather the cour..."
- 8:20 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:rq1}/comments` "Two things only I know. A private note on a student, like who asked me not to be called on, must never show up on anything a venue or the certifying body can..." [S1:2]

### Fri, Feb 12, 2027

- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Glue the tools you have and keep one master sheet" [S1:7]
- 6:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One back office for the whole course, built in three slices" [S1:3]
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move to a course-business platform"
- 6:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Marisol, my vote is B, but only if you are willing to start it in April and let Pilar and Lucille test with real courses. If you're not, A is a fair way to f..."

### Sat, Feb 13, 2027

- 8:35 PM Marisol Pell: Saturday night, home from Denver two days, laundry in the dryer. `GET /me`
- 8:52 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "$18,400 is more than I paid my last car mechanic and my accountant combined. Help me see it against what I spend now: $181 a month is about $2,200 a year, bu..."

### Tue, Feb 16, 2027

- 9:10 AM Lucille Obrecht: The Tuesday after Presidents' Day, Lucille opens the page between two reconciliations. `GET /me`
- 9:28 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Pricing aside, I can tell you what it is worth to me. Forty minutes a course for payouts, plus the half hour a month I spend unwinding the employer invoices ..." [S1:8]

### Wed, Feb 17, 2027

- 8:32 AM Pilar Contreras: `GET /me`
- 8:47 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "the thing i would use every day is the page for one course. last week i answered the same question about the denver parking four times from four places. i do..."

### Fri, Feb 19, 2027

- 9:15 AM Marisol Pell: Friday desk day. She tries a month of the numbers on the back of a Phoenix invoice and comes out less sure. `GET /me`
- 9:34 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Let me try A's cheaper half first: could Pilar and I use one master sheet for the Chicago course in March, with nothing connected? I'd like to see whether th..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Yes, and it costs you nothing. Make one sheet with a tab per course, and put every change to the roster on a new row with the date. If the sheet drifts from ..."

### Mon, Mar 1, 2027

- 8:05 PM Marisol Pell: Monday evening after a week of rosters in one sheet. Chicago starts in three weeks, and the sheet and the registration site already disagree by six people. `GET /me`
- 8:26 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Chicago has 19 registered and the sheet shows 25. Six people swapped seats or dropped and I updated the sheet and forgot the registration site. That is exact..."
- 8:30 PM Marisol Pell: `POST /t/{org}/requests`

### Tue, Mar 2, 2027

- 9:02 AM Pradeep Tathineni: `GET /me`
- 9:11 AM Pradeep Tathineni: `POST /t/{org}/chat` "Wednesday at 7:30 works. Before then, decide which slice you would be sorriest to lose if I stopped after it, because I'll write the price for each slice int..." **(gap)** no email to marisol.

### Wed, Mar 3, 2027

- 8:48 PM Pradeep Tathineni: Wednesday evening call, fifty-five minutes. She'd miss the course page least and money most. Pradeep says money cannot come first, because it hangs off the course page. [S1:6]

### Thu, Mar 4, 2027

- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Only Marisol can let a program into Xero, and she teaches Monday to Thursday"

### Tue, Mar 9, 2027

- 3:15 PM Priscilla Ng: Marisol shows Priscilla the option over the phone. Priscilla's only condition: the chart of accounts and invoice numbering stay exactly as they are through the March close and the April filing. [S1:9]

### Fri, Mar 12, 2027

- 9:25 AM Marisol Pell: Friday desk day. She has told Priscilla and slept on it twice. `GET /me`
- 9:41 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I want B, with the ending rule written the way you put it. Priscilla's only ask is that her books stay as they are through April, so I'd rather you not touch..."
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:52 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 5:03 PM Pradeep Tathineni: Pradeep opens the project settings. The free page ran on the default lanes; a managed build with three slices and a care period needs lanes for baseline, kickoff, measure, train and care. `PATCH /t/{org}/projects/{project:main}`
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Marisol, the page now runs on the Full lanes instead of the free account's. Nothing you wrote moved, and the options stay where they are. You will see baseli..."
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Days from the last class day to every certificate sent"
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours to put one course's survey results together" [S1:10]
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Mar 16, 2027

- 10:35 AM Lucille Obrecht: `GET /me` [S1:7]
- 10:52 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "The Denver hotel's refund of the second deposit came in the mail as a $1,250 check made out to Pell Agile Trng, which is not the name on the bank account or ..." [S1:7]

### Wed, Mar 17, 2027

- 10:20 AM Pilar Contreras: `GET /me`
- 10:41 AM Gil Narvaez: Pilar phones Gil Narvaez at the Denver hotel, who voids the check and cuts a new one to the right legal name, with the duplicate invoice number written on the stub.
- 10:58 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "called gil at the hotel, he is mailing a new check today with both invoice numbers on the stub. he said their system only has the old nickname because that i..."

### Wed, Mar 24, 2027

- 10:40 PM Marisol Pell: Wednesday night in a Chicago hotel, after day three. Four people swapped in, two dropped, and she updated the sheet on her phone in the hallway. `GET /me`
- 10:52 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Chicago, day three: the registration site says 19, the sheet says 21, and the survey tool will email twenty-three people tomorrow because I never took anyone..." [S1:8]

### Fri, Mar 26, 2027

- 10:08 AM Marisol Pell: Friday desk day, back in Asheville since Thursday night. She reads the proposal at the kitchen counter with Priscilla's note beside her. `GET /me`
- 10:19 AM Marisol Pell: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:41 AM Marisol Pell: `POST /t/{org}/agreement/sign`
- 10:53 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 11:12 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed. Pilar and Lucille, please read this page before Monday and tell Pradeep if a slice is in the wrong order for you. The deposit check will come from my..."
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:36 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:opta}`
- 4:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optc}`
- 4:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Slice one: courses and calendar"
- 5:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Slice two: money and Xero"
- 5:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Slice three: feedback and certificates"
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Handover and training"
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Course page, roster and calendar live" [S1:6]
- 5:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Invoices and payments tied to Xero"
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Survey, score and certificates" [S1:10]
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Handover pack and accounts in the company's name"
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Needs Marisol"
- 6:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Money and Xero"
- 6:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Course page"
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open the hosting account in the company's name"
- 6:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The back office rests on one trainer who is in a classroom four days a week"

### Mon, Mar 29, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/events` "Marisol teaching in Raleigh"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/events` "Marisol teaching in Seattle"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/events` "Marisol teaching in Austin"
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Course page: dates, agenda, venue and one roster" [S1:6]
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Swaps, drops and the waitlist on one roster"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two people with one name, and four people on one invoice"
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Calendar for Marisol and Pilar, one entry per course day"
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Travel list per course: flights, rooms and ground" [S1:6]
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bring across 212 registrations and three years of courses"
- 11:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Slice one walk-through with Pilar and Lucille"

### Tue, Mar 30, 2027

- 10:12 AM Lucille Obrecht: `GET /me`
- 10:31 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:tnames}/comments` "Four people on one invoice is not rare. Last June a bank paid for nine, on one invoice with nine lines, and half of them had also registered themselves. If t..." [S1:8]

### Fri, Apr 2, 2027

- 9:20 AM Pilar Contreras: `GET /me`
- 9:37 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:tswap}/comments` "the swap that bites is when someone swaps to a course in another city. they paid for denver, now they want chicago, same money. i handle it with a note to lu..."

### Fri, Apr 9, 2027

- 10:05 AM Marisol Pell: Friday desk day, her last before Raleigh. The inbox has two certifying-body renewals and a rebooked flight to answer first. `GET /me`
- 10:19 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:host}/comments` "Not yet. I got as far as the hosting company's sign-up page and it wants a business address and a card, and the card on file is the old one. I'll have the ne..."

### Mon, Apr 12, 2027

- 9:00 AM 1NEON: `JOB overdue`
- 7:40 PM Marisol Pell: Monday night, packing for Raleigh with the reminder open on her phone. `GET /me`
- 7:52 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The deposit reminder reached me before the deposit did. Priscilla moved the money on Friday and the ACH goes out Wednesday morning, $5,520. Please don't read..."

### Wed, Apr 14, 2027

- 3:25 PM Pradeep Tathineni: The ACH lands Wednesday afternoon. Pradeep sees it in the neon1 account and nothing is built until it does. `GET /me`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Thu, Apr 15, 2027

- 9:45 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Fri, Apr 16, 2027

- 10:30 AM Marisol Pell: `GET /me`
- 10:48 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:host}/comments` "Done on the new card, on admin@pellagile.com, and I added you as a guest like you said. Seven days late. I'm sorry, the card replacement was a bank thing."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 11:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:host}`
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Repository, hosting, database and the course and person tables" [S1:3]

### Fri, Apr 23, 2027

- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 23: tables built, first course page next week"

### Mon, Apr 26, 2027

- 9:42 AM Pilar Contreras: Monday morning at the kitchen table with Chicago's roster open in two windows, the old sheet and the first page. `GET /me`
- 9:58 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:tpage}/comments` "chicago's page says 21 seats taken and the registration site said 19 when the course ran. i think the page counted the two people who dropped on tuesday. can..."

### Tue, Apr 27, 2027

- 10:08 AM Lucille Obrecht: `GET /me`
- 10:26 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:tnames}/comments` "I opened the bank's nine on the test page and they're all there under invoice 0388, with the two who had also registered on their own flagged. That alone is ..." [S1:8]

### Mon, May 3, 2027

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dry run of the 212 registrations: where the same person shows up twice" [S1:6]

### Wed, May 5, 2027

- 9:30 AM Pilar Contreras: `GET /me`
- 9:55 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:dry}/comments` "i went through the fourteen pairs. eleven are the same person, i know them from class. three i can't tell, two marias at the same hospital and one robert, so..."

### Fri, May 7, 2027

- 10:12 AM Marisol Pell: Friday desk day, one week before Seattle. Pilar showed her the roster page over a call on Wednesday. `GET /me`
- 10:31 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:tswap}/comments` "This is the first time the roster looks like my own head. While you're in there, can I search across my private notes for a word, like 'wheelchair' or 'veget..." [S1:2]
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tswap}`

### Mon, May 10, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Search every private note for a word"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tswap}/comments` "Marisol, that one isn't in the price. I have written it up as a change at $380 rather than slip it in. The page works without it, and the need you named, a w..."

### Wed, May 12, 2027

- 12:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tnames}`

### Fri, May 14, 2027

- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpage}`
- 11:12 AM Marisol Pell: `GET /me`
- 11:20 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:chgsearch}/comments` "Fair. I'll use the tags for Seattle and see whether I still want the search by the autumn. No need to price it again unless I ask."
- 11:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chgsearch}`

### Mon, May 17, 2027

- 9:50 PM Marisol Pell: Seattle, Monday evening after day one. She was at the hotel at 5:45 in the morning and the lobby was dark. `GET /me`
- 10:02 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:tcal}/comments` "The calendar put Seattle's first day at 9 in the morning Eastern. I arrived at the hotel at a quarter to six because the car Pilar booked off the page came a..."

### Wed, May 19, 2027

- 9:35 AM Pilar Contreras: `GET /me`
- 9:44 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items` "Seattle's first day was stored in Eastern time and the car came at 5:30"
- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "My mistake: I stored each time as one clock and showed it in Eastern, and I tested with Chicago, one hour apart. A course now keeps its own time zone, and ev..."

### Thu, May 20, 2027

- 6:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`
- 6:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Venue time zones on the course page, calendar replay for Seattle and Denver"

### Fri, May 21, 2027

- 10:45 AM Pilar Contreras: `GET /me`
- 11:04 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:timport}/comments` "checked twenty rows against the registration site, eighteen right. two had the employer wrong because the site only keeps what the person typed. fine by me t..."
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:timport}`

### Mon, May 24, 2027

- 9:15 AM Pradeep Tathineni: Over coffee Pradeep counts the week and sees that Monday May 31 is Memorial Day: Pilar, Lucille and Marisol are all off and so is he. `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`

### Wed, May 26, 2027

- 10:10 AM Pilar Contreras: `GET /me`
- 10:22 AM Pilar Contreras: `POST /t/{org}/docs` "austin-venue-contract-signed.pdf"
- 10:23 AM Pilar Contreras: `POST /t/{org}/docs/{doc:austin}/done?p={project:main}`
- 10:31 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:ttravel}/comments` "first real use: austin's venue contract is on the course page with the room block and the hotel, and i did not have to write marisol a summary email. the fli..." [S1:6]

### Fri, May 28, 2027

- 12:00 PM Pradeep Tathineni: Walk-through at noon on a video call: Marisol from her desk, Pilar and Lucille from their kitchens. Pradeep shares the screen and Pilar drives, running Austin's page from registration to roster.
- 2:40 PM Lucille Obrecht: The walk-through ran on a Friday, so Lucille joined from her phone on a day she doesn't work and posts what she saw. `GET /me`
- 2:52 PM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "The roster page is right and the invoice list shows who belongs to which invoice. What I can't see yet is what was paid, because that waits on Xero. I won't ..."

### Thu, Jun 3, 2027

- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Marisol accepts slice one in writing" (workaround) A client's written yes to a slice is a sign-off item closed by hand, with no signature and no link to the invoice it releases..

### Fri, Jun 4, 2027

- 10:02 AM Marisol Pell: Friday desk day. She ran Austin's rosters from the page on Wednesday while Pilar watched, then spent an hour on the roster for the June 14 course. `GET /me`
- 10:15 AM Marisol Pell: `PATCH /t/{org}/projects/{project:main}/items/{item:so1}`
- 10:22 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:so1}/comments` "Accepted. I cancelled the scheduling page today, so that's $12 a month already, and I told Pilar to stop adding rows to the sheet. The registration site and ..." [S1:7]

### Mon, Jun 7, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Connect the back office to Xero, approved by Marisol" [S1:9]
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Invoice a course from its page: ask Xero for the number, read it back" [S1:9]
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Match payouts and bank deposits to invoices"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Money by course and by client"
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Fri, Jun 11, 2027

- 10:12 AM Marisol Pell: Friday desk day before Austin. Pradeep walked her through the Xero screen on the phone at ten. `GET /me`
- 10:30 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:txero}/comments` "Approved. Xero asked for my second factor and my phone was in the other room, which cost me ten minutes. The app can read customers and accounts and create i..." [S1:9]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:txero}`

### Wed, Jun 16, 2027

- 9:20 PM Marisol Pell: Wednesday night in an Austin hotel, after day two of the first course run from the new page. `GET /me` [S1:6]
- 9:33 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:tpage}/comments` "Austin ran from the page. Pilar moved Ayesha from Wednesday's group to Thursday's in one step and nobody emailed me a spreadsheet. The Sunday-night routine i..." [S1:6]

### Tue, Jun 22, 2027

- 10:02 AM Pradeep Tathineni: Pradeep wakes with a fever and a dead voice and stays in bed the whole Tuesday. The invoice work, due in ten days, waits a day.

### Wed, Jun 23, 2027

- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Flights, hotel and expense receipts captured against the course"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Marisol, this came out of Lucille's note that your expense reports are the biggest thing left in her Thursday. It is not in the fixed price, so it needs your..."

### Fri, Jun 25, 2027

- 10:20 AM Marisol Pell: `GET /me`
- 10:28 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 10:36 AM Marisol Pell: `POST /t/{org}/members/invite`

### Fri, Jul 2, 2027

- 5:30 PM Pradeep Tathineni: The invoice task was due today and isn't finished. Pradeep decides the Fourth is a long weekend and he'll use Friday afternoon to finish the draft path, not the live one. `PATCH /t/{org}/projects/{project:main}/items/{item:tinv}`

### Tue, Jul 6, 2027

- 10:10 AM Lucille Obrecht: Tuesday after the long weekend. Lucille opens the page for the first time since the connection went in. `GET /me`
- 10:29 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:tinv}/comments` "Two things I need before you point this at our real books: invoices go in as drafts for me to approve, never approved, and the contact must be matched on the..."

### Thu, Jul 8, 2027

- 10:20 AM Lucille Obrecht: Thursday morning. Pradeep ran his first live-books test at nine from the road, saw nothing wrong on his screen, and left for a client lunch. `GET /me`
- 10:41 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items` "Nine test invoices are numbered and approved in the real books, INV-0431 to 0439" [S1:9]
- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Lucille, this is mine. The test ran on the live organisation with the status set to approved, because I copied it from the demo setup and never looked. I hav..."
- 1:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A second mistake in the live books would end the Xero connection"

### Fri, Jul 9, 2027

- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, July 9: Xero switched off after nine test invoices"

### Mon, Jul 12, 2027

- 7:10 PM Marcus Feld: Marcus opens the invitation in a Dallas hotel after a day of teaching a half-day workshop for another firm. `GET /me`
- 7:24 PM Marcus Feld: `POST /t/{org}/projects/{project:main}/items/{item:tpage}/comments` "I co-teach Toronto in September and I can see the roster here but not the dietary notes or who is a swap. Marisol keeps those in her head. I don't need her p..." [S1:2]

### Thu, Jul 15, 2027

- 10:08 AM Lucille Obrecht: `GET /me`
- 10:26 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:tmatch}/comments` "I watched the demo company take a payout and offer three suggestions. It got two right and one wrong where a bank paid two invoices in one transfer. If it su..." [S1:8]

### Mon, Jul 19, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A co-trainer's view: roster, rooms and travel without private notes"
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Drafts-only invoice path, the Xero switch for Lucille, payout suggestions"

### Fri, Jul 23, 2027

- 10:15 AM Marisol Pell: `GET /me`
- 10:26 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I was angry about the nine invoices for a day and then I read your note to Priscilla. She says it is fine and that she'd rather it happened in July than in D..."
- 10:35 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Tue, Jul 27, 2027

- 10:25 AM Lucille Obrecht: Tuesday: Lucille watches one real draft created for the June Austin invoice, checks it against her own, and says yes in the project. `GET /me`
- 10:44 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I watched the draft for Austin appear in Xero this morning: right customer by ID, right four lines, number blank until I approved it, and INV-0440 afterward...."
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`

### Fri, Jul 30, 2027

- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Marisol accepts slice two in writing" (workaround) A client's written yes to a slice is a sign-off item closed by hand, with no signature and no link to the invoice it releases..
- 5:02 PM Marisol Pell: Friday, her last day before a two-week vacation on the Portuguese coast. She reads the page from the airport lounge in Charlotte. `GET /me`
- 5:11 PM Marisol Pell: `PATCH /t/{org}/projects/{project:main}/items/{item:so2}`
- 5:18 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:so2}/comments` "Accepted from the gate. Lucille has the bills and Pilar answers the course email while I'm gone, with Marcus as the one name on Toronto. I've also cancelled ..." [S1:7]
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 5:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`

### Tue, Aug 3, 2027

- 10:12 AM Lucille Obrecht: Tuesday: Lucille checks the invoice that arrived Friday evening, because Marisol is somewhere off the Portuguese coast and has told her to watch the bills. `GET /me`
- 10:31 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:so2}/comments` "The progress invoice says $7,630. Forty percent of $18,400 is $7,360, so two digits are swapped. I haven't entered it as a payable and I won't let Marisol pa..."
- 11:22 AM Pradeep Tathineni: `GET /me`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/void`
- 11:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) A voided progress invoice cannot be reissued from the decision, so the replacement is drafted by hand with the same lines and the right amount..
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog2}/issue`
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:so2}/comments` "Thank you, Lucille, and sorry: I typed 763 for 736. The invoice is voided and the right one, $7,360, is issued with the same lines. Marisol, nothing to do ab..."

### Tue, Aug 10, 2027

- 3:05 PM Odalys Reyes: Odalys at the certifying body emails Pilar: from September attendance lists must be a UTF-8 file with each person's legal name exactly as on their registration, with every accent, and the course code.

### Wed, Aug 11, 2027

- 9:25 AM Pilar Contreras: `GET /me`
- 9:41 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items` "The certifying body's list and every certificate use the legal name, accents included" [S1:2]

### Mon, Aug 16, 2027

- 10:08 AM Marisol Pell: Monday desk day after two weeks away. Her inbox has 311 messages and she opens the project before any of them. `GET /me`
- 10:21 AM Pradeep Tathineni: Pradeep opens slice three the same morning. The survey builder, the score by course, the certificate and the certifying body's list are four tasks that wait on one list of questions. `POST /t/{org}/projects/{project:main}/items` "Survey builder: Marisol edits the questions, sent the afternoon of the last day" [S1:10]
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Score by course and by year, with the comments beside it" [S1:10]
- 10:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Certificates and the attendance list for the certifying body"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:02 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:tsurvey}/comments` "My questions, in my order: Would you recommend this course to a colleague, 0 to 10. What was the one thing you will do on Monday. Where did the pace lose you..." [S1:10]

### Tue, Aug 17, 2027

- 6:40 PM Marisol Pell: Tuesday evening, ACH set up from her business account. Lucille is away this week, so Marisol pays the corrected invoice herself. `POST /t/{org}/projects/{project:main}/items/{item:so2}/comments` "Paid the $7,360 this afternoon from the business account, ACH. Lucille is away and Priscilla confirmed the number against my invoice file. It should show Wed..."

### Wed, Aug 18, 2027

- 10:50 AM Pradeep Tathineni: `GET /me`
- 10:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog2}/payments`

### Wed, Aug 25, 2027

- 7:40 PM Marcus Feld: Wednesday evening, in a hotel bar in Denver after a client workshop. He opens the project on his phone. `GET /me`
- 7:52 PM Marcus Feld: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "I can see Toronto now: the roster, the room, who swapped, the flights. Marisol's private notes aren't on any screen I can open. That's what I wanted. Dietary..." [S1:2]
- 7:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg2}`

### Fri, Sep 3, 2027

- 11:10 AM Marisol Pell: `GET /me`
- 11:22 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:tscore}/comments` "I looked at last year's 148 answers by city. Chicago's score is 64 and Phoenix's is 41, and the Phoenix comments say the room was cold. I had that in my head..." [S1:10]
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsurvey}`

### Wed, Sep 8, 2027

- 9:28 AM Pilar Contreras: `GET /me`
- 9:45 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:tcert}/comments` "printed four test certificates from the toronto roster. they look right, the co-trainer line has marcus on it and the code matches odalys's format. i only tr..."

### Fri, Sep 10, 2027

- 4:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tscore}`
- 4:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcert}`

### Thu, Sep 16, 2027

- 8:15 PM Marcus Feld: Thursday night in Toronto, after the last class. Marcus checks the certificates on his tablet while Marisol packs the projector. `GET /me`
- 8:28 PM Marcus Feld: `POST /t/{org}/projects/{project:main}/items` "Boxes where the accents should be on three Toronto certificates" **(gap)** expected 201, got 403: Your access level doesn't allow that..
- 8:34 PM Marcus Feld: `POST /t/{org}/projects/{project:main}/items/{item:tcert}/comments` "I can not open an incident, my access is read-only, so writing it here: Zoë, José and Błażej printed with boxes and the list has question marks. Marisol sign..."

### Fri, Sep 17, 2027

- 9:03 AM Pilar Contreras: `GET /me`
- 9:08 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items` "Three Toronto certificates printed with boxes in place of the accents"
- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Pilar tried the plain names and I never ran the three with accents through the print path, which is my gap. The font has no glyph for them. I'm swapping it f..."
- 12:30 PM Pilar Contreras: `GET /me`
- 12:44 PM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "emailed the three reprinted certificates to zoë, josé and błażej with a short sorry, and sent odalys the fixed list. she wrote back in ten minutes that it pa..."
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Certificate font and UTF-8 list, reprint of three certificates, test with 40 names with accents"
- 5:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc3}`

### Mon, Sep 20, 2027

- 9:50 AM Marisol Pell: `GET /me`
- 10:05 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:tscore}/comments` "Toronto's survey went out at four on Thursday and 15 of 17 had answered by Friday noon. My usual is about two-thirds in two weeks. The score is 71, and I rea..." [S1:10]

### Fri, Sep 24, 2027

- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Marisol accepts slice three in writing" (workaround) A client's written yes to a slice is a sign-off item closed by hand, with no signature and no link to the invoice it releases..
- 5:02 PM Marisol Pell: `GET /me`
- 5:10 PM Marisol Pell: `PATCH /t/{org}/projects/{project:main}/items/{item:so3}`
- 5:16 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:so3}/comments` "Accepted. The registration site and the survey tool are cancelled at the end of this month, and Pilar owns the mailing list. That takes $181 a month down to ..." [S1:7]

### Mon, Sep 27, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Oct 1, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:31 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:8]
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 10:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}` [S1:10]

### Tue, Oct 5, 2027

- 10:05 AM Lucille Obrecht: `GET /me`
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lucille runs a Thursday on her own: payouts, matches, drafts and the off switch"
- 12:20 PM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:tr1}/comments` "My Thursday was forty minutes a course and today it was eleven for Toronto. The matching page does what you said, and I like that it leaves the odd one for m..."

### Wed, Oct 6, 2027

- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilar sets up a course from a blank page, books Amsterdam, and swaps two people"

### Tue, Oct 12, 2027

- 10:19 AM Pradeep Tathineni: `GET /me`
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What to do each course, each month and each January, written for someone who never met me" [S1:5]

### Fri, Oct 15, 2027

- 4:10 PM Pradeep Tathineni: `POST /t/{org}/docs` "pell-back-office-guide.pdf"
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:guide}/done?p={project:main}`

### Wed, Oct 20, 2027

- 4:05 PM Marisol Pell: Wednesday evening in Amsterdam after day three, the first course taught from the new back office in another time zone. Pilar is asleep in Asheville and Marcus is teaching in Austin. `GET /me`
- 4:18 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "Amsterdam, day three: I swapped a seat from my phone in the hotel lift, the roster, the invoice and the survey all moved with it, and nobody wrote me. I have..."

### Fri, Oct 22, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:18 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:26 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:33 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:40 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:48 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:55 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 11:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 11:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 11:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 11:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 11:17 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Mon, Oct 25, 2027

- 10:02 AM Marisol Pell: Monday desk day, back from Amsterdam since Friday night. Lucille walked her through the guide Thursday and Pilar on Friday morning, each over a call. `GET /me`
- 10:20 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:5]
- 4:30 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 4:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Oct 29, 2027

- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes and questions through November 26, then hourly" [S1:4]

### Tue, Nov 9, 2027

- 10:05 AM Lucille Obrecht: Tuesday morning at her kitchen table, ten o'clock. Marisol swapped phones last night and reset her Xero security on the new one. `GET /me`
- 10:14 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The Thursday matching page says Xero has refused its connection, and the drafts I made yesterday are there but nothing new can be created. I haven't touched ..." [S1:9]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "That's it: when Marisol reset her Xero security, Xero cancelled every program she had approved, including ours. Nothing is wrong in the books, and it can onl..." [S1:9]
- 12:35 PM Marisol Pell: `GET /me`
- 12:44 PM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Approved again from the new phone, at 12:40, with Pradeep on the line. I'm glad it was a Tuesday and a fix inside the free month, and I'll tell Lucille befor..."

### Wed, Nov 10, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Mon, Nov 29, 2027

- 9:09 AM Pradeep Tathineni: `GET /me`
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/issue`

### Fri, Dec 3, 2027

- 8:40 AM Pilar Contreras: Friday morning, one course in the planning stage. The Raleigh caterer asked for a printable list of who eats what and Pilar has been copying it by hand. `GET /me`
- 8:55 AM Pilar Contreras: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "two small things for the february raleigh course: the venue contact's mobile number on the course page, and a one-page printout of dietary needs by day for t..."

### Mon, Dec 6, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care block: venue contact on the course page and the dietary printout by day"
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Both are live: the venue contact has its own field on every course, and the dietary page prints one sheet per day for the caterer. It took an hour and a half..."

### Wed, Dec 8, 2027

- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/payments`

### Tue, Dec 14, 2027

- 9:08 AM Lucille Obrecht: Tuesday, 9:08. The page won't load for Lucille and says the hosting account is suspended. The card on it expired on December 1. `GET /me`
- 9:19 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items` "The back office is down: the hosting account is suspended for an expired card"
- 9:42 AM Pradeep Tathineni: `GET /me`
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Marisol, the account is yours and only you can change the card. The hosting company's page says to update the payment method and the site comes back within m..."
- 10:20 AM Marisol Pell: `GET /me`
- 10:28 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Card updated at 10:15, the site came back at 10:19. That is my fault: the card was replaced in November and I fixed everything but this. I've moved the hosti..."
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care block: hosting outage on December 14, a renewal reminder and a check of the backups"

### Tue, Dec 21, 2027

- 10:24 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "December look: two small fixes, one outage, and the books are quiet"

### Wed, Jan 5, 2028

- 10:20 AM Priscilla Ng: Priscilla asks Marisol for a list of every 2027 course invoice with its Xero number and the course it belongs to, to tie to the ledger for the return. Marisol forwards it to Pradeep. [S1:9]
- 3:40 PM Pradeep Tathineni: `GET /me`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care block: year-end list of 2027 invoices by Xero number and by course, and the January dependency look"

### Thu, Jan 6, 2028

- 9:30 AM Lucille Obrecht: `GET /me`
- 9:52 AM Lucille Obrecht: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "I tied Pradeep's list to the ledger line by line: 31 invoices, all with Xero's numbers, plus the nine voided ones in July with the note beside them. It balan..." [S1:9]

### Tue, Jan 11, 2028

- 10:08 AM Pradeep Tathineni: `GET /me`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What worked and what I would do differently"

### Wed, Jan 12, 2028

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Jan 14, 2028

- 9:20 AM Marisol Pell: Friday desk day, the first of the year without a course on the road. She closes the old subscriptions' last invoices into a folder named for Priscilla. `GET /me`
- 9:34 AM Marisol Pell: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Ending the project here. I'll keep the care block for whatever comes up and ask Pilar and Lucille first. The Februarys are all set up and I have not opened a..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
