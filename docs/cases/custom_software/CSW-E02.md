# CSW-E02: A one-person training practice writes down the console it wants, on a free shared page

Okafor Agile Training (1 trainer, 1 part-time operations assistant, 1 contract bookkeeper), custom software, simple, core workflow, 2027-03-01 to 2027-08-18.

A solo Certified Scrum Trainer who teaches in a different city almost every week runs her practice from five subscriptions and a spreadsheet. After 19 wrong certificates her assistant opens a free account, and the three of them spend a spring writing the console down as requirements on one shared page. Files hit limits, the account sits in the assistant's name, and she leaves in August. Renata ends by asking neon1 for help.

Replay: 159 events, 155 calls; 131 native, 3 workaround, 21 gap, 4 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Lupe Ortega, Operations assistant, 20 hours a week | admin | account_owner, tech_contact | Works Monday, Wednesday and Friday from about 9 to 2:30 at a home desk in Minneapolis. Writes tidy, complete sentences and lists. Away Apr 19 to 30. Last day Aug 13, for a full-time job at a university registrar's office. |
| Renata Okafor, Certified Scrum Trainer and owner | editor | sponsor, decision_maker | Teaches Monday and Tuesday most weeks, in a different city. Reads and writes on her phone in airports and hotel rooms, usually after 8 pm. Short sentences, numbers first. Teaching in Amsterdam and London Apr 19 to May 7. |
| Priya Raghunathan, Bookkeeper (contract) | editor | finance, stakeholder | Tuesdays and Thursdays, 9 to 1, at her own desktop. Long careful comments with invoice numbers and account names. Away Apr 16 to May 2 for the tax deadline and a family trip. |
| Farid Haddad, Returning student, Austin CSM | outside 1NEON | customer | Emails Renata directly. Needs a correct certificate for his employer's reimbursement. |
| Gareth Pym, Events manager, the Denver hotel | outside 1NEON | vendor | Answers email within a day. Phones when something is wrong. |
| Kiona Redcloud, Incoming part-time assistant | editor | incoming_assistant | Starts Aug 9, ten hours a week, a graduate student. Works from forwarded emails until Aug 17, when she gets a seat. Reads and writes from a laptop in the library. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Reads a free account's chat after his own day, weekday evenings Eastern. Says plainly what a limit is and what the way around it costs. |

## Sources

- **S1** [Danubio, case study](https://www.danub.io/case-studies/custom-back-office-for-a-one-person-consultancy) (small)
  1. "Stitching together five SaaS subscriptions meant five logins, five sources of truth, and a constant reconciliation tax."
  2. "A general-purpose CRM wasn’t built for itinerant trainers."
  3. "Each course instance has one page that owns its full lifecycle: roster, day-by-day agenda, venue and travel logistics, financial breakdown"
  4. "Returning attendees moved from CSM to CSPO to advanced track work, sometimes years apart."
  5. "Software for a single user is a different design problem than software for many."
  6. "Workflow assumptions cannot be papered over with options panels because there is no one else for those options to serve."
  7. "The integrations had to be quiet and reliable."
  8. "Google Calendar drove the schedule. Xero owned the financial source of truth."
  9. "Certificate generation, invoice batching, and PDF exports ran on a cadence that matched his teaching weeks rather than a generic queue interval."
  10. "A learning platform didn’t know about hotel bookings or flight legs."

## Log

### Mon, Mar 1, 2027

- 8:05 AM Farid Haddad: Farid Haddad, who took Renata's CSM two years ago and CSPO in February, emails her that his employer rejected the Austin certificate because it shows January 11. [S1:4]
- 9:12 AM Lupe Ortega: Renata texted at 7 from a Phoenix hotel: nineteen of the 22 Austin certificates carry January's date. Lupe finds neon1's free account while the roster tab is still open. `POST /auth/signup` "Lupe Ortega" [S1:1]
- 9:21 AM Lupe Ortega: `GET /me`
- 9:34 AM Lupe Ortega: `POST /t/{org}/projects` "Practice console" [S1:3]
- 9:52 AM Lupe Ortega: She types what the practice runs on before she types anything else, so Renata sees the five subscriptions in one list. `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches about 30 workshops a year, in a different city nearly every week. Rosters, hotels, invoic..." **(gap)** not recorded: page.updated. [S1:1]
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Lupe, Pradeep at neon1. Your account is free and stays that way: three people, 50 open items in a project, 10 files. I only read the page when you ask me ..."

### Wed, Mar 3, 2027

- 9:05 AM Lupe Ortega: `GET /me`
- 9:11 AM Lupe Ortega: Wednesday is her first morning back at the desk, and the welcome from Monday evening is waiting in the chat. `GET /t/{org}/chat`
- 9:14 AM Lupe Ortega: `POST /t/{org}/chat` "Thanks Pradeep. Renata owns the practice and I only set this up for her, so she will be the one deciding things. Will it matter that the account is in my name?"
- 9:41 AM Lupe Ortega: Renata said on Monday night to put both of them on and not make her fill in a form. `POST /t/{org}/members/invite`
- 10:12 AM Lupe Ortega: The roster workbook goes up first, untouched, with all 31 of last year's class tabs. `POST /t/{org}/docs` "roster-master-2026-27.xlsx"
- 10:12 AM Lupe Ortega: `POST /t/{org}/docs/{doc:roster}/done?p={project:console}`
- 10:24 AM Lupe Ortega: `POST /t/{org}/docs` "certificates-austin-feb-2027.pdf"
- 10:24 AM Lupe Ortega: `POST /t/{org}/docs/{doc:badcerts}/done?p={project:console}`
- 10:33 AM Lupe Ortega: The roster has names, work emails and employers for 590 people, so she marks the project as holding personal data. `PATCH /t/{org}/projects/{project:console}`
- 10:48 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches about 30 workshops a year, in a different city nearly every week. Rosters, hotels, invoic..." **(gap)** not recorded: page.updated.
- 6:22 PM Pradeep Tathineni: `POST /t/{org}/chat` "Not yet. A free account has one admin, whoever signed up, so that's you for now. Renata and Priya join as editors, which is enough to write on the page and i..."
- 7:48 PM Renata Okafor: Home from Phoenix on Wednesday afternoon, Renata opens the invitation on her phone after dinner. `GET /me`
- 7:52 PM Renata Okafor: `GET /t/{org}/projects/{project:console}`
- 8:07 PM Renata Okafor: `POST /t/{org}/projects/{project:console}/items/{item:example}/comments` "Austin is the one that got caught, not the worst one. In Chicago in October a student was on the roster under two addresses and got two certificates. I tried..." [S1:2]

### Thu, Mar 4, 2027

- 9:18 AM Priya Raghunathan: `GET /me`
- 9:41 AM Priya Raghunathan: `POST /t/{org}/docs` "xero-sales-invoices-2026.csv" [S1:8]
- 9:41 AM Priya Raghunathan: `POST /t/{org}/docs/{doc:xero}/done?p={project:console}`
- 10:03 AM Priya Raghunathan: `POST /t/{org}/projects/{project:console}/items/{item:example}/comments` "Xero has Austin as 22 invoices at $1,150. 17 are paid and 5 are open as of this morning, $5,750 in all. The sheet's Paid column says 20 paid. I can't say whi..." [S1:8]
- 10:22 AM Priya Raghunathan: `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches about 30 workshops a year, in a different city nearly every week. Rosters, hotels, invoic..." **(gap)** not recorded: page.updated. [S1:8]

### Mon, Mar 8, 2027

- 9:10 AM Lupe Ortega: `GET /me`
- 9:30 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "One page per workshop that owns the whole class" [S1:3]
- 9:44 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "A roster that cannot be pasted in from the wrong class"
- 9:58 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "The calendar stays in Google Calendar and the console reads it" [S1:8]
- 10:15 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Xero stays the source of truth for money" [S1:8]
- 10:33 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Certificates built from the roster and dated from the class" [S1:9]
- 11:02 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Returning students keep their history" [S1:4]

### Tue, Mar 9, 2027

- 9:34 PM Renata Okafor: Night one of the Chicago class. Renata reads the new rows from her hotel bed, boots off, laptop closed. `GET /me`
- 9:41 PM Renata Okafor: `POST /t/{org}/projects/{project:console}/items/{item:r2}/comments` "Must. If the roster shows its class date at the top in letters I can read from the back of the room, I stop catching these by eye on Thursday night."

### Wed, Mar 10, 2027

- 9:25 AM Lupe Ortega: `GET /me`
- 9:40 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Google Calendar" [S1:8]
- 9:46 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Xero" [S1:8]
- 10:03 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Certificate-maker site" [S1:9]

### Fri, Mar 12, 2027

- 9:12 AM Lupe Ortega: `GET /me`
- 9:20 AM Lupe Ortega: `GET /t/{org}/projects/{project:console}`
- 9:27 AM Lupe Ortega: She counted the Phoenix week from her own timesheet and the texts Renata sent on the road. `PATCH /t/{org}/projects/{project:console}/items/{item:metric1}` "Hours per teaching week reconciling roster, Xero and certificates"
- 9:41 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Days from the last class day to certificates in students' inboxes" [S1:9]
- 9:10 PM Renata Okafor: Friday night at the kitchen table, back from Chicago since Wednesday, the Sunday fix-ups already on her mind. `GET /me`
- 9:14 PM Renata Okafor: `POST /t/{org}/projects/{project:console}/items/{item:metric1}/comments` "Nine is low. I lose Sunday evening to fix-ups before every class and none of that is in your count. Call it ten."

### Sun, Mar 14, 2027

- 7:50 PM Renata Okafor: The clocks went forward at 2 this morning. Renata is at the gate for the Seattle flight with a dead laptop battery and a phone. `GET /me`
- 8:04 PM Renata Okafor: She fixes Lupe's guess at her workshop count and types her own week, because nobody else knows what Sunday night is like. `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches 31 workshops in 2026 and 27 booked so far for 2027, in a different city nearly every week..." **(gap)** not recorded: page.updated. [S1:3]

### Mon, Mar 15, 2027

- 9:18 AM Lupe Ortega: `GET /me`
- 9:24 AM Lupe Ortega: `PATCH /t/{org}/projects/{project:console}/items/{item:metric1}` "Lupe five hours, Renata five (four in the week, one on Sunday evening), counted over the Phoenix week from our own notes."

### Tue, Mar 16, 2027

- 9:35 AM Priya Raghunathan: `GET /me`
- 9:52 AM Priya Raghunathan: `POST /t/{org}/projects/{project:console}/items` "Xero gets the same invoice twice" [S1:7]
- 10:08 AM Priya Raghunathan: `POST /t/{org}/projects/{project:console}/items/{item:r4}/comments` "From the books side: anything that creates invoices in Xero has to make drafts I approve, with numbers Xero hands out. If it types its own, we get Chicago in..." [S1:7]

### Wed, Mar 17, 2027

- 9:08 AM Lupe Ortega: `GET /me`
- 9:14 AM Lupe Ortega: `GET /t/{org}/projects/{project:console}`
- 9:31 AM Lupe Ortega: `PATCH /t/{org}/projects/{project:console}/items/{item:disc1}` "Renata teaches. Lupe does venues, travel, rosters and certificates. Priya does invoices and the month-end close. About one class a week from March to June an..."
- 9:46 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "What did the learning-platform trial miss?" [S1:10]

### Thu, Mar 18, 2027

- 8:15 PM Renata Okafor: Thursday evening in an airport hotel in Seattle, class day done, Renata answers from the bed with the phone propped on a pillow. `GET /me`
- 8:24 PM Renata Okafor: `POST /t/{org}/projects/{project:console}/items/{item:d3}/comments` "It was a 2024 trial: nice quiz pages, and it knew nothing about the hotel or the flight. I was still sorting those in a spreadsheet, so I quit after the seco..." [S1:10]

### Fri, Mar 19, 2027

- 9:22 AM Lupe Ortega: `GET /me`
- 9:30 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items/{item:r5}/comments` "Phoenix this week: I checked every date on all 18 certificates by hand before sending, 70 minutes with Renata on the phone. That is what a clean batch costs ..." [S1:9]
- 9:36 AM Lupe Ortega: `PATCH /t/{org}/projects/{project:console}/items/{item:d3}`
- 9:52 AM Lupe Ortega: Lupe exports Renata's whole 2027 calendar from Google Calendar so the page can show what the console would read. `POST /t/{org}/docs` "okafor-teaching-calendar-2027.ics" **(gap)** expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files.. [S1:8]
- 10:05 AM Lupe Ortega: She opens the .ics in a spreadsheet, keeps date, title and city, and saves a CSV instead. `POST /t/{org}/docs` "teaching-calendar-2027.csv" (workaround) Lupe converts the calendar to CSV by hand, which drops the times and the invitation details..
- 10:05 AM Lupe Ortega: `POST /t/{org}/docs/{doc:cal}/done?p={project:console}`

### Mon, Mar 22, 2027

- 9:15 AM Lupe Ortega: `GET /me`
- 9:28 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Hotel and flights sit next to the class they belong to" [S1:10]
- 9:41 AM Lupe Ortega: Lupe lists what she and Priya cannot answer for Renata, so the page does not pretend the questions are settled. `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches 31 workshops in 2026 and 27 booked so far for 2027, in a different city nearly every week..." **(gap)** not recorded: page.updated. [S1:5]

### Thu, Mar 25, 2027

- 9:30 AM Priya Raghunathan: `GET /me`
- 9:44 AM Priya Raghunathan: Priya exports every survey the practice has run since 2022, so the page can show what the feedback holds. `POST /t/{org}/docs` "survey-results-all-2026.xlsx" **(gap)** expected 201, got 400: A new account can add files up to 10 MB..
- 9:58 AM Priya Raghunathan: `POST /t/{org}/docs` "survey-results-csm-2026.csv" (workaround) Priya sends only the CSM classes and leaves out CSPO and estimation, so the page holds a third of the feedback..
- 9:58 AM Priya Raghunathan: `POST /t/{org}/docs/{doc:survey}/done?p={project:console}`

### Thu, Apr 1, 2027

- 9:22 AM Priya Raghunathan: `GET /me`
- 9:48 AM Priya Raghunathan: Quarter-end reconciliation turns up six classes where the roster sheet and the books disagree. `POST /t/{org}/projects/{project:console}/items` "Six classes show paid in the sheet and open in Xero" [S1:8]
- 10:05 AM Priya Raghunathan: `POST /t/{org}/projects/{project:console}/items/{item:r4}/comments` "Nine of the 14 seats were mailed checks that had not reached the bank. Five were paid and nobody told Lupe. I'm checking the last five now." [S1:8]

### Thu, Apr 8, 2027

- 9:34 AM Priya Raghunathan: `GET /me`
- 9:51 AM Priya Raghunathan: `PATCH /t/{org}/projects/{project:console}/items/{item:inc1}` "All 14 seats are paid: nine by checks that cleared this week, five already in the bank. Xero was right on every one and the sheet was wrong on five. The Paid..." [S1:8]

### Mon, Apr 12, 2027

- 9:20 AM Lupe Ortega: `GET /me`
- 9:33 AM Lupe Ortega: Lupe has a week at her sister's wedding in Tucson and a week after it. She puts it where the others will see. `POST /t/{org}/events` "Lupe away: sister's wedding, then a week off"
- 9:38 AM Lupe Ortega: `POST /t/{org}/events` "Renata teaching in Amsterdam and London" [S1:8]

### Tue, Apr 13, 2027

- 9:20 AM Priya Raghunathan: `GET /me`
- 9:42 AM Priya Raghunathan: `POST /t/{org}/docs` "subscriptions-2026-from-xero.xlsx"
- 9:42 AM Priya Raghunathan: `POST /t/{org}/docs/{doc:subs}/done?p={project:console}`
- 10:15 AM Priya Raghunathan: Before the tax deadline she totals what the five subscriptions cost, because Renata keeps saying the money is not the point and Priya wants the number on the page. `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches 31 workshops in 2026 and 27 booked so far for 2027, in a different city nearly every week..." **(gap)** not recorded: page.updated. [S1:1]
- 10:31 AM Priya Raghunathan: She wants the five vendor bills logged against the project, with amounts and paid dates, so the page can total them without a spreadsheet beside it. `POST /t/{org}/projects/{project:console}/invoices` **(gap)** expected 201, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here.. [S1:1]

### Tue, Apr 20, 2027

- 3:05 PM 1NEON: Seven days with nobody changing anything. Lupe is at the wedding, Priya is away, Renata is over the Atlantic. `JOB quiet`

### Tue, Apr 27, 2027

- 3:05 PM 1NEON: Fourteen quiet days. The second check-in goes to all three people on the account. `JOB quiet`

### Fri, Apr 30, 2027

- 2:20 PM Renata Okafor: It is 8:20 in the evening in a London hotel. Renata sees the check-in email while looking for a taxi receipt and opens the project on her phone. `GET /me`
- 2:31 PM Renata Okafor: `POST /t/{org}/projects/{project:console}/items/{item:r3}/comments` "Learned this week: my calendar shows a 9 am class in three zones and I misread one on Tuesday. The console has to show every class in the city's own time, an..." [S1:8]

### Mon, May 3, 2027

- 9:10 AM Lupe Ortega: `GET /me`
- 9:17 AM Lupe Ortega: `GET /t/{org}/chat`
- 9:20 AM Lupe Ortega: `POST /t/{org}/chat` "Two emails came while we were all away saying the account looks quiet. Renata commented on Friday from London. Is that enough to keep it, or do I press the k..."
- 9:44 AM Lupe Ortega: `PATCH /t/{org}/projects/{project:console}/items/{item:r3}` "Renata's calendar is always right. The console should never keep its own copy of her dates. Each class shows in the city's own time, with Renata's Central ti..." [S1:8]
- 6:35 PM Pradeep Tathineni: `POST /t/{org}/chat` "That is enough. An item, a comment, a file or a calendar entry counts as a real change and restarts the clock. Signing in does not. Renata's comment on Frida..."

### Tue, May 18, 2027

- 9:40 AM Gareth Pym: At 8:40 Denver time the hotel's events manager phones Renata in the lobby: the ballroom is a wedding rehearsal tonight and the 21 students go to the board room, 35 minutes late.

### Wed, May 19, 2027

- 9:12 AM Lupe Ortega: `GET /me`
- 9:38 AM Lupe Ortega: Renata's text from the airport at 6 this morning: Gareth moved us and nobody had the booking. Lupe finds the April 26 confirmation in her own inbox. `POST /t/{org}/projects/{project:console}/items` "Denver: Tuesday's room went to a wedding rehearsal" [S1:3]
- 9:05 PM Renata Okafor: `GET /me`
- 9:12 PM Renata Okafor: `POST /t/{org}/projects/{project:console}/items/{item:inc2}/comments` "I taught the first hour from the hallway while Gareth found chairs. The hotel's own email said Ballroom B and nobody checked it against the day. Venue confir..." [S1:3]

### Thu, May 20, 2027

- 9:27 AM Priya Raghunathan: `GET /me`
- 9:44 AM Priya Raghunathan: `POST /t/{org}/projects/{project:console}/items/{item:r2}/comments` "The Denver duplicate also made two Xero drafts: INV-1187 to his employer and INV-1192 to his Gmail. I voided 1192 this morning. That is the third double this..."

### Mon, May 24, 2027

- 9:16 AM Lupe Ortega: `GET /me`
- 9:40 AM Lupe Ortega: Memorial Day is next Monday, so Lupe writes up Denver while Renata's texts are still fresh. `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches 31 workshops in 2026 and 27 booked so far for 2027, in a different city nearly every week..." **(gap)** not recorded: page.updated.
- 9:58 AM Lupe Ortega: `PATCH /t/{org}/projects/{project:console}/items/{item:inc2}` "Confirmed by email on April 26 as Ballroom B. The confirmation sat in Lupe's inbox, not on any list Renata could open. Class started 35 minutes late in the b..."

### Fri, Jun 4, 2027

- 9:21 AM Lupe Ortega: `GET /me`
- 9:36 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "The survey is built in and each class gets a score"
- 9:49 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Somebody answers when it breaks in the middle of a teaching week" [S1:7]
- 10:02 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Invoices go out in a batch the week of the class" [S1:9]

### Mon, Jun 14, 2027

- 8:12 PM Renata Okafor: Monday night in a Boston hotel after day one, Renata has the list open beside her room-service dinner and decides she is done adding to it. `GET /me`
- 8:41 PM Renata Okafor: She wants the six things she would pay for first in one place, with no settings screens in any of them. `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches 31 workshops in 2026 and 27 booked so far for 2027, in a different city nearly every week..." **(gap)** not recorded: page.updated. [S1:6]
- 8:49 PM Renata Okafor: `PATCH /t/{org}/projects/{project:console}/items/{item:r10}`
- 8:56 PM Renata Okafor: `POST /t/{org}/projects/{project:console}/items/{item:r1}/comments` "Four things I would pay for before Christmas: this page, the roster, certificates and invoices. Survey, follow-ups and the rest can wait for a second round."

### Tue, Jun 15, 2027

- 9:38 PM Renata Okafor: Priya and Lupe both said the list is as long as it should get, so Renata tries to mark it as agreed before anyone adds a seventh thing. `POST /t/{org}/projects/{project:console}/items/{item:r1}/approve` **(gap)** expected 201, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..

### Tue, Jul 6, 2027

- 8:28 PM Renata Okafor: Monday was the observed holiday and the first quiet evening in a month. Renata is home, not on a plane, and wants a number. `GET /me`
- 8:36 PM Renata Okafor: `POST /t/{org}/projects/{project:console}/proposals` **(gap)** expected 201, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..
- 8:44 PM Renata Okafor: `GET /t/{org}/chat`
- 8:47 PM Renata Okafor: `POST /t/{org}/chat` "Pradeep, this is Renata, the one the console is for. We have agreed the first four rows. Is there a way to see a price from this list, or does that need a ca..."

### Wed, Jul 7, 2027

- 6:52 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Renata. The price comes from an assessment: you pick the project and write me a note, I read the rows, the page and the files, and I come back with option..."

### Mon, Jul 12, 2027

- 9:14 AM Lupe Ortega: `GET /me`
- 9:31 AM Lupe Ortega: Lupe was offered the registrar's office job on Friday and told Renata that evening. Her last day is August 13. `POST /t/{org}/projects/{project:console}/items` "Send the list to neon1 for an assessment"
- 9:44 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Priya confirms the 2026 numbers on the page"
- 10:02 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items` "Lupe leaves on August 13 holding the roster formulas"

### Wed, Jul 14, 2027

- 9:08 AM Lupe Ortega: `GET /me`
- 9:19 AM Lupe Ortega: Renata hired Kiona Redcloud, a graduate student, ten hours a week from Aug 9. Lupe wants her on the page before she leaves. `POST /t/{org}/members/invite` **(gap)** expected 201, got 403: A free account is full at 3 people. Deactivate someone to make room..
- 9:26 AM Lupe Ortega: She tries the other way round: make Renata the admin, since Renata owns the practice and Lupe is leaving. `PATCH /t/{org}/members/{user:renata}` **(gap)** expected 200, got 403: A free account has one admin; others are editors or viewers..
- 9:33 AM Lupe Ortega: `GET /t/{org}/chat`
- 9:37 AM Lupe Ortega: `POST /t/{org}/chat` "Two things bounced. I can't invite Kiona, because the account is full at 3 people, and I can't make Renata the admin. I leave August 13. What happens to the ..."
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/chat` "Both limits are real. Three people is the cap, and a free account has one admin who can't be swapped for Renata, by you or by me. What you can do on your las..."

### Mon, Aug 2, 2027

- 9:06 AM Lupe Ortega: `GET /me`
- 9:21 AM Lupe Ortega: The last two weeks go to writing down what lives in her head, starting with how a teaching week runs. `POST /t/{org}/projects/{project:console}/pages` "Workshop week runbook"
- 10:12 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/pages/{page:runbook}/sync` "Workshop week runbook How a teaching week runs today, written down by Lupe before she leaves. Times are Central. Three weeks before - Confirm the room in wri..." **(gap)** not recorded: page.updated. [S1:3]

### Thu, Aug 5, 2027

- 9:12 AM Priya Raghunathan: `GET /me`
- 9:20 AM Priya Raghunathan: `GET /t/{org}/projects/{project:console}`
- 9:58 AM Priya Raghunathan: `POST /t/{org}/projects/{project:console}/pages/{page:runbook}/sync` "Workshop week runbook How a teaching week runs today, written down by Lupe before she leaves. Times are Central. Three weeks before - Confirm the room in wri..." **(gap)** not recorded: page.updated.
- 10:21 AM Priya Raghunathan: Lupe stayed on late Wednesday for an hour to walk Priya through the runbook by phone. Priya wants it on record that she was handed it and that the money steps are hers. `POST /t/{org}/projects/{project:console}/items/{item:ho1}/accept` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..

### Mon, Aug 9, 2027

- 2:30 PM Kiona Redcloud: Kiona's first day. Lupe forwards her the roster workbook and the runbook as an email, since Kiona has no seat, and Kiona starts the Denver follow-ups from those.

### Tue, Aug 10, 2027

- 8:04 PM Renata Okafor: `GET /me`
- 8:09 PM Renata Okafor: `GET /t/{org}/projects/{project:console}`
- 8:14 PM Renata Okafor: `GET /t/{org}/chat`
- 8:26 PM Renata Okafor: Lupe has three days left. Renata writes the note herself instead of letting anyone polish it. `PUT /t/{org}/requests/assessment`
- 8:31 PM Renata Okafor: `POST /t/{org}/requests`
- 8:36 PM Renata Okafor: `PATCH /t/{org}/projects/{project:console}/items/{item:ms1}`
- 9:05 PM 1NEON: Thirty minutes after the last change to the assessment request, the scheduled pass sends it to neon1. `JOB requests`

### Wed, Aug 11, 2027

- 9:10 AM Lupe Ortega: `GET /me`
- 9:48 AM Lupe Ortega: `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches 31 workshops in 2026 and 27 booked so far for 2027, in a different city nearly every week..." **(gap)** not recorded: page.updated.

### Thu, Aug 12, 2027

- 7:00 PM Pradeep Tathineni: Pradeep and Renata talk for forty minutes. The page, the five subscriptions and Lupe's last day come up, and Pradeep says he will send options with prices in two weeks.
- 9:14 PM Pradeep Tathineni: `POST /t/{org}/chat` "Renata, thanks for tonight. I read the list and the runbook twice. Options and prices will come as a proposal by Aug 26. The account stays free until you app..."

### Fri, Aug 13, 2027

- 1:20 PM Lupe Ortega: `GET /me`
- 1:41 PM Lupe Ortega: `POST /t/{org}/projects/{project:console}/items/{item:k2}/comments` "My last day. The runbook is its own page, the roster workbook and the Xero export are in Files, and Kiona has both by email. I have not shared my sign-in wit..."
- 1:49 PM Lupe Ortega: `PATCH /t/{org}/projects/{project:console}/items/{item:k2}`
- 2:12 PM Lupe Ortega: Her last act as the account's only admin. It frees the seat for Kiona, and it leaves nobody at the practice who can manage people. `PATCH /t/{org}/members/{member:lupe}` (workaround) It works only because neon1's own seat counts as a second admin, and it leaves the account with no admin from the practice..

### Mon, Aug 16, 2027

- 8:18 PM Renata Okafor: `GET /me`
- 8:24 PM Renata Okafor: Lupe is gone since Friday. Renata tries to add Kiona herself, since Kiona has been working from forwarded emails for a week. `POST /t/{org}/members/invite` **(gap)** expected 201, got 403: Your access level doesn't allow that..
- 8:29 PM Renata Okafor: Monday night after the Atlanta day. The September target is not going to hold, and she would rather the page say so. `PATCH /t/{org}/projects/{project:console}`
- 8:41 PM Renata Okafor: `POST /t/{org}/projects/{project:console}/pages/main/sync` "Okafor Agile Training: one place for the back office Renata teaches 31 workshops in 2026 and 27 booked so far for 2027, in a different city nearly every week..." **(gap)** not recorded: page.updated.
- 8:47 PM Renata Okafor: `GET /t/{org}/chat`
- 8:51 PM Renata Okafor: `POST /t/{org}/chat` "I tried to add Kiona and it says my access doesn't allow it. Lupe stepped out on Friday and nobody here is an admin now. Can you add her?"

### Tue, Aug 17, 2027

- 6:30 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 6:36 PM Pradeep Tathineni: `POST /t/{org}/chat` "Kiona is added as an editor and the invitation is in her inbox. Until the account moves to a client account, adding or removing a person here goes through me..."

### Wed, Aug 18, 2027

- 10:12 AM Kiona Redcloud: Kiona opens the invitation between two lectures, in the library, on the laptop she already used to read the forwarded runbook. `GET /me`
- 10:26 AM Kiona Redcloud: `POST /t/{org}/projects/{project:console}/items/{item:k2}/comments` "I'm in. I read the runbook against the roster workbook this morning. 17 rows in the Denver follow-up tab have no class date, so I'll ask Renata before I send..."
