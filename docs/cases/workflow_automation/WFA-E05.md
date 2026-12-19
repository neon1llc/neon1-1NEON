# WFA-E05: Reference chasing stops eating Lena's week, after the build mails twelve strangers

Bayline Event Staffing (30 staff, one Annapolis office, about 560 seasonal candidates a year), workflow automation, involved, established workflow, 2027-01-19 to 2027-07-12.

An Annapolis event-staffing office chases two referees for every seasonal candidate by hand, and is still living down a homemade flow that sent a professor eleven emails. Pradeep assesses the process and builds five-day chasers on a clean sheet, then mails twelve strangers himself while testing. The pilot exposes status typing, weekend sends and a 64-row burst that silently stops the chasers. Lena and Marcus take over in April; a lapsed login stops them again in May.

Replay: 350 events, 330 calls; 318 native, 4 workaround, 9 gap, 19 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dana Whitlock, Managing Director | admin | sponsor, decision_maker | Phone-first in the car on campus days (Tuesday and Thursday); at her desk Monday and Wednesday from 7:45; reads whole threads on Sunday night; away Mar 26 to Apr 2; signs anything up to $10,000 herself |
| Marcus Obi, Operations Manager | editor | process_owner, tech_contact | 7:30 to 4:00 Monday to Friday on a desktop; terse, numbers his points; holds the Zapier login and the Outlook templates; has distrusted anything he can't read since last April |
| Lena Brandt, Onboarding Administrator | editor | exceptions_owner, stakeholder | Monday to Thursday 8:30 to 5:00 on two screens; counts everything; does the reference sort at 8:45 every morning; sick Mar 10 to 12 |
| Tomás Reyes, Campus Recruiting Lead | editor | stakeholder, process_owner | On campus Tuesdays and Thursdays 9 to 3 with an iPad and a folding table; signs in from his phone in the evening after load-out; writes short and fast |
| Jaylen Cho, Event Coordinator | viewer | observer | Tuesday to Saturday 9 to 5:30 once events start; reads on his phone between venues; asks the direct question |
| Gail Hennessey, Professor of Hospitality Management, Chesapeake State | outside 1NEON | referee | Not on 1NEON; a referee for many students; answers email within the hour on weekdays, never before 8 |
| Wes Dunmore, Consultant, Dunmore Computing | outside 1NEON | it_vendor | Not on 1NEON; runs Bayline's Microsoft 365 tenant from a ticket queue and makes tenant changes only on Thursday nights |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons and evenings on a laptop; writes a test beside every automation he builds |

## Sources

- **S1** [Solvaa, client case study](https://solvaa.co.uk/case-study-summerley-recruitment-saves-22500-per-year-after-swapping-stress-for-strategy-led-automation/) (small)
  1. "With just an hour of strategic assessment of the process and coaching on using Zapier"
  2. "relied on their team to personally monitor follow-ups for approximately 500 candidates every season"
  3. "Providing two referees is a requirement for each candidate"
  4. "Some recipients received more than ten emails asking for the same information!"
  5. "There would be three follow-ups in total, after which the administrator would follow up with a phone call to try to get the reference."
  6. "use a combination of Google Sheets and Google Calendar to trigger the emails as they play nicer with Zapier"
  7. "the Zap first checks that the row still exists in the spreadsheet (using the ID)"
  8. "The team could adjust the five days between follow-ups to just a few minutes to check that their approach worked."
  9. "adding a lot of rows to the Google Sheet at once might cause a bottleneck"
  10. "has saved a full day a week in administration costs"

## Log

### Tue, Jan 19, 2027

- 9:42 AM Dana Whitlock: Dana emails Pradeep from her desk after Wes Dunmore says last April's reference flow needs more than a patch. A professor got eleven requests in two days and wrote to Dana directly. [S1:4]
- 3:05 PM Pradeep Tathineni: On a 35-minute call Dana says Lena watches follow-ups for about 560 candidates a season. Pradeep asks to talk with Marcus, Lena and Tomás before he writes any price. [S1:2]
- 4:12 PM Pradeep Tathineni: `GET /me`
- 4:20 PM Pradeep Tathineni: `POST /orgs` "Bayline Event Staffing"
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 4:47 PM Pradeep Tathineni: `POST /t/{org}/projects` "Sign-up to cleared: the candidate lifecycle" [S1:3]

### Wed, Jan 20, 2027

- 8:12 AM Dana Whitlock: Dana opens the invitation at her desk before the 8:30 stand-up. `GET /me`
- 8:20 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items` "Chasing referees takes a day of Lena's week and we have been burned once" [S1:3]
- 8:38 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:ask}/comments` "Gail Hennessey teaches hospitality at Chesapeake State and sends us her best students every year. She got eleven copies of the same reference request in two ..." [S1:4]
- 11:48 AM Marcus Obi: Marcus signs in from the operations desk after the morning dispatch run. `GET /me`
- 11:57 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:ask}/comments` "Owen built that flow in two afternoons and nobody but Owen could read it. I'm fine with help. I am not fine with a second thing that breaks and that none of ..."
- 1:21 PM Lena Brandt: `GET /me`
- 1:40 PM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:ask}/comments` "What I do: 1. A candidate's row has two referee emails. 2. I send the request from the Outlook template and type the date in column M. 3. Every morning I sor..." [S1:2]

### Thu, Jan 21, 2027

- 5:52 PM Tomás Reyes: Tomás signs in from the parking lot at Chesapeake State after tearing down the fair table. `GET /me`
- 6:01 PM Tomás Reyes: `POST /t/{org}/projects/{project:chain}/items/{item:ask}/comments` "Kids fill in the form on my iPad and name their two referees right there, usually a professor and a manager. 37 signed up today. I text Lena the count and sh..."

### Fri, Jan 22, 2027

- 3:31 PM Pradeep Tathineni: `GET /me`
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:ask}/comments` "Thank you all. I'll write down every step from the fair iPad to a cleared candidate, and I want to see the old flow and last season's sheet. Marcus, you'll b..."
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "What happens between a fair iPad and a cleared candidate?"
- 4:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Candidate tracker 2027, an Excel workbook on SharePoint"
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Cognito Forms job-fair sign-up form"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Zapier account, on Marcus's own login"
- 4:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "references@ shared mailbox in Microsoft 365"
- 4:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "The April flow Owen built in Power Automate" [S1:4]
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Screenshots of the old flow and the eleven emails Prof. Hennessey got" [S1:4]
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Last season's tracker with every name and email blanked"

### Mon, Jan 25, 2027

- 8:44 AM Lena Brandt: `GET /me`
- 8:52 AM Lena Brandt: `POST /t/{org}/docs` "old-flow-screens-and-eleven-emails.pdf" [S1:4]
- 8:53 AM Lena Brandt: `POST /t/{org}/docs/{doc:pa}/done?p={project:chain}`
- 9:04 AM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:fr}/comments` "Owen left in September so these are the screens I could still open. The trigger says 'When a row is modified', and the same flow writes 'Last emailed' back i..."
- 10:20 AM Marcus Obi: `GET /me`
- 10:31 AM Marcus Obi: `POST /t/{org}/docs` "tracker-2026-names-blanked.xlsx"
- 10:32 AM Marcus Obi: `POST /t/{org}/docs/{doc:trk}/done?p={project:chain}`
- 10:41 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:fr2}/comments` "2026 had 587 candidates and 1,174 referees. Median 19 days from sign-up to the second reference arriving, and 41 requests were still open on June 1 when the ..." [S1:3]

### Tue, Jan 26, 2027

- 2:26 PM Pradeep Tathineni: `GET /me`
- 2:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:flow}/comments` "Tomás, when a kid names two referees on the iPad, are both emails required fields, and what stops a typo like a space inside the address? Lena has been fixin..." [S1:3]
- 6:08 PM Tomás Reyes: `GET /me`
- 6:14 PM Tomás Reyes: `POST /t/{org}/projects/{project:chain}/items/{item:flow}/comments` "Both are required but it only checks for an @ sign. Kids type gmail.con, or put both referees in one box with a comma. Maybe one in six is wrong. I don't see..."

### Wed, Jan 27, 2027

- 1:05 PM Pradeep Tathineni: The assessment hour: Marcus, Lena and Tomás share a screen while Lena replays her morning sort and Pradeep reads the old flow's trigger. Dana joins by phone for the last ten minutes. [S1:1]

### Thu, Jan 28, 2027

- 2:20 PM Pradeep Tathineni: `GET /me`
- 2:31 PM Pradeep Tathineni: The tracker holds dates of birth, phone numbers and a column where referees' remarks about a student are pasted in. `PATCH /t/{org}/projects/{project:chain}`
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:pa}/comments` "Why eleven: the trigger fired on every change to a row, and the flow's own write-back of 'Last emailed' counted as a change. Each of Lena's edits to the row,..." [S1:4]
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Assessment hour on a screen share, plus reading the old flow and last season's tracker" [S1:1]
- 3:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Signing season: March 1 to April 10 brings seven in ten candidates"
- 3:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "A referee hears from us four times at most, then a person phones" [S1:5]
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "A reminder stops the moment its reference arrives" [S1:7]
- 3:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Each referee has an ID that survives sorting" [S1:3]
- 3:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Event staff see who is cleared and never what a referee wrote"
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "A referee gets a pile of emails again" [S1:4]
- 4:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Recruiters keep their own spreadsheets and the shared one goes stale"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "What a referee says about a student gets seen by the wrong people"
- 4:34 PM Lena Brandt: `GET /me`
- 4:40 PM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:flow}/comments` "I timed this week with a stopwatch app, Monday to Thursday. 14.5 hours on sorting, sending, retyping the date and phoning. Thursday was the worst, 4.25, beca..." [S1:2]

### Fri, Jan 29, 2027

- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Hours a week spent chasing references" [S1:10]
- 3:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Days from sign-up to the second reference arriving" [S1:3]
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Requests still open after 20 days"

### Mon, Feb 1, 2027

- 2:42 PM Pradeep Tathineni: `GET /me`
- 2:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "A: references only, from a named referee to a cleared candidate" [S1:6]
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "B: the whole lifecycle, from sign-up to a first shift"
- 3:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "C: coaching only, with Lena building it at the keyboard" [S1:1]
- 3:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/proposals`

### Tue, Feb 2, 2027

- 10:14 PM Dana Whitlock: Dana reads the proposal on her phone in an Orlando hotel after the first day of the staffing association meeting. `GET /me`
- 10:22 PM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:opta}/comments` "A looks right to me and B scares me. A day of Lena's week is about $300 with her pay and taxes, so $5,200 is seventeen weeks. Marcus, tell me what you think ..."

### Wed, Feb 3, 2027

- 10:27 AM Marcus Obi: `GET /me`
- 10:36 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:optc}/comments` "I'd start with C. The thing that hurt last year was a build nobody here could maintain, and in C Lena learns every step. If it's half done in March I can liv..."
- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:optc}/comments` "Fair point, Marcus. The trouble with C is 560 candidates start signing in the first week of March and Lena would be learning on live rows. In A you get each ..." [S1:8]

### Thu, Feb 4, 2027

- 9:22 AM Lena Brandt: `GET /me`
- 9:31 AM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:opta}/comments` "I want the wording of all four emails in front of me before any of it goes out, and I want the sheet to stop letting me type 'recieved' in the status column...."

### Fri, Feb 5, 2027

- 12:58 PM Pradeep Tathineni: `GET /me`
- 1:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:opta}/comments` "Lena, all four wordings are yours to approve before anything goes out, and the status column gets a drop-down so nobody types 'recieved'. The form writing it..."

### Mon, Feb 8, 2027

- 8:02 AM Dana Whitlock: `GET /me`
- 8:06 AM Dana Whitlock: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:31 AM Dana Whitlock: `POST /t/{org}/agreement/sign`
- 8:42 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:opta}/comments` "Marcus, I hear you, and I'm still going with A. I want your name next to the test plan before anything touches a real referee."
- 8:47 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:opta}/approve` [S1:6]

### Tue, Feb 9, 2027

- 2:33 PM Pradeep Tathineni: `GET /me`
- 2:41 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:chain}` **(gap)** not recorded: project.opened_sensitive.
- 2:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/move`
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/invoices/{invoice:dep}/issue`
- 3:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/parts` "Sheet and form"
- 3:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/parts` "Request and reminders"
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/parts` "Test and trial"
- 3:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/parts` "Everyone, then handover"
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/labels` "Zapier"
- 3:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/labels` "Sheet"
- 3:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/labels` "Wording"
- 3:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/labels` "Who sees what"
- 3:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/deliverables` "One reference sheet with an ID for every referee" [S1:3]
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/deliverables` "A request, three reminders and a call prompt that stop on their own" [S1:5]
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/deliverables` "A clearance sheet event staff can open"
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/deliverables` "A runbook Lena and Marcus have each used to fix something"
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Reference sheet: a row per referee, an ID, a status drop-down, a Remarks tab" [S1:6]
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Fix the 38 referee addresses typed wrong in this season's 233 rows"
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "The fair form refuses a bad address and writes its own row"
- 4:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Write the four emails and decide who can change them"
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Dunmore Computing lets the Zapier connection send as references@"
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Zap 0: a new row sends the request and puts a reminder on the calendar five days out" [S1:6]
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "First reminder: wake on the calendar event, look up the row, send only if it is still open" [S1:7]
- 4:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Second reminder, as a separate automation with its own test" [S1:5]
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Third reminder, then an email to Lena that says call this person" [S1:5]
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Clearance sheet for event staff, three columns and nothing else"
- 5:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Read the test plan and put your name to it before any real referee is emailed" [S1:8]
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Test 1: a new row sends the request, and a reminder at minute five" [S1:8]
- 5:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Test 2: mark the row received and watch the next reminder not go" [S1:7]
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Test 3: delete the row mid-run and see every later step stop"
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Test 4: let all three reminders pass and check the call prompt reaches Lena" [S1:5]
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/relations`
- 5:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/relations`

### Wed, Feb 10, 2027

- 8:09 AM Dana Whitlock: `GET /me`
- 8:17 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/stream` "Pradeep, can Jaylen Cho see this project? He coordinates the May and June events and needs to know who is cleared and when. He shouldn't be editing anything."
- 2:24 PM Pradeep Tathineni: `GET /me`
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 2:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/stream` "Invited Jaylen as a viewer. He can read, comment and approve, and he can open every file on the project, so nothing with a referee's remarks goes up here."
- 3:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tsheet}`

### Thu, Feb 11, 2027

- 4:44 PM Jaylen Cho: Jaylen signs in on his phone from the loading dock at the Tidewater Wine Weekend walk-through. `GET /me`
- 4:52 PM Jaylen Cho: `POST /t/{org}/projects/{project:chain}/items/{item:rq3}/comments` "This is the one I care about. For the wine weekend on May 14 I need 22 pourers who are 21 and cleared, and I'd like to see it by April 30 without asking Lena."
- 6:30 PM Tomás Reyes: `GET /me`
- 6:36 PM Tomás Reyes: The Eastern Shore Community College fair ran 10 to 2. Tomás puts the Patapsco fair on the shared calendar from his phone. `POST /t/{org}/events` "Tomás at Patapsco University fair"

### Fri, Feb 12, 2027

- 3:51 PM Pradeep Tathineni: `GET /me`
- 4:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Reference sheet built with IDs, status drop-down, Remarks tab and a tab for each Zap's test" [S1:6]
- 4:08 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tsheet}`

### Wed, Feb 17, 2027

- 8:25 AM Lena Brandt: `GET /me`
- 8:38 AM Lena Brandt: `POST /t/{org}/docs` "reference-emails-wording-v2.docx"
- 8:39 AM Lena Brandt: `POST /t/{org}/docs/{doc:words}/done?p={project:chain}`
- 8:46 AM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:twords}/comments` "All four are in the file, signed Lena at Bayline with my direct line. Each one says what we need, the date, and that it is reminder 1, 2 or 3 of 3, so nobody..." [S1:5]
- 10:02 AM Marcus Obi: `GET /me`
- 10:11 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:twords}/comments` "Reminder 2 says the student 'will not be placed' without a reply. We can't promise that. Change it to 'this may slow down their placement' and I'm fine with ..."
- 11:20 AM Lena Brandt: `PATCH /t/{org}/projects/{project:chain}/items/{item:twords}`
- 6:09 PM Tomás Reyes: `GET /me`
- 6:17 PM Tomás Reyes: `POST /t/{org}/projects/{project:chain}/items/{item:tform}/comments` "Typed gmail.con on purpose and it wouldn't let me submit. Kids will complain at the table and I'm delighted."

### Thu, Feb 18, 2027

- 3:42 PM Pradeep Tathineni: `GET /me`
- 3:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tform}`
- 4:35 PM Lena Brandt: `GET /me`
- 4:41 PM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:tclean}/comments` "All 38 are fixed. I phoned the last seven students, and one of them didn't know her referee's surname, so she is going to ask her manager and call me back."
- 4:44 PM Lena Brandt: `PATCH /t/{org}/projects/{project:chain}/items/{item:tclean}`

### Fri, Feb 19, 2027

- 2:20 PM Pradeep Tathineni: Pradeep emails Wes for the third time. Wes answers within the hour: the next change window is Thursday night, and a service sign-in needs a licence seat that Dana has to approve.
- 2:36 PM Pradeep Tathineni: `GET /me`
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Microsoft 365 seat for the Zapier service sign-in"

### Sun, Feb 21, 2027

- 9:10 PM Dana Whitlock: Dana catches up on the thread Sunday night, as she does every week. `GET /me`
- 9:16 PM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:pur1}/comments` "Six dollars a month is nothing, so yes. Wes can bill the seat to me directly and he doesn't need to ask again."

### Mon, Feb 22, 2027

- 2:05 PM Pradeep Tathineni: `GET /me`
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/waiting`
- 2:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tz0}`

### Wed, Feb 24, 2027

- 3:22 PM Pradeep Tathineni: `GET /me`
- 3:30 PM Pradeep Tathineni: Dana's check 4471 reaches the office with the Monday mail. Marcus walks it to the bank and photographs the stub for Pradeep. `POST /t/{org}/projects/{project:chain}/invoices/{invoice:dep}/payments`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Zap 0 built: row adds the request and a calendar event holding the row ID, tested from my own sender" [S1:6]
- 4:16 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tz0}`

### Thu, Feb 25, 2027

- 10:20 PM Wes Dunmore: In Thursday night's window Wes adds the licence seat and the Send As permission, then logs off before eleven.

### Fri, Feb 26, 2027

- 2:08 PM Pradeep Tathineni: `GET /me`
- 2:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "First reminder built: calendar trigger, row lookup by ID, a filter that ends the run when the row is gone" [S1:7]
- 2:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:tsend}/comments` "Send As is in, but Zapier's Outlook app wants a tenant admin to consent once before it can use it. Only Wes can click that, and his next window is Thursday M..."
- 2:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tsend}`

### Mon, Mar 1, 2027

- 2:40 PM Pradeep Tathineni: `GET /me`
- 2:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tz2}`

### Tue, Mar 2, 2027

- 10:14 AM Marcus Obi: `GET /me`
- 10:22 AM Marcus Obi: `PATCH /t/{org}/projects/{project:chain}/items/{item:pur1}`
- 10:31 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:pur1}/comments` "Seat is live. I also moved our Zapier plan up a tier on the company card, since the old one would run out of tasks by the second week of March."

### Wed, Mar 3, 2027

- 3:41 PM Pradeep Tathineni: `GET /me`
- 3:49 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tz3}`

### Thu, Mar 4, 2027

- 10:38 PM Wes Dunmore: On Thursday night Wes clicks the admin consent for Zapier's Outlook app and tells Pradeep by email that it is done.

### Fri, Mar 5, 2027

- 1:10 PM Pradeep Tathineni: `GET /me`
- 1:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/waiting/clear`
- 1:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tsend}`
- 1:33 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tz1}`
- 1:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Pilot group of real candidates on the automation"
- 1:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/move`

### Mon, Mar 8, 2027

- 9:05 AM Marcus Obi: `GET /me`
- 9:12 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:ttest}/comments` "Read it. Test 2 is the only one I care about, so don't mark it done until I've seen the screenshot with my own eyes."
- 2:15 PM Pradeep Tathineni: `GET /me`
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:tt1}/comments` "Copy of the sheet, three test rows with my own addresses, interval set to three minutes. Request arrived at once, reminder one at minute three, reminder two ..." [S1:8]
- 2:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tt1}`
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:tt2}/comments` "Marked the second row received before minute three and the reminder never sent; the run ended at the filter. Screenshot of the Zapier history is attached to ..." [S1:7]
- 2:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tt2}`

### Tue, Mar 9, 2027

- 12:02 PM Pradeep Tathineni: Pradeep turns Zap 0 on for the real form to watch rows get IDs at the fair, thinking its send step is off, then sets the shared interval to three minutes for tests 3 and 4. The fair is on. [S1:8]
- 12:41 PM Tomás Reyes: At the Tidewater College fair nine students finish the form on Tomás's iPad between 12:41 and 12:58. Each of their eighteen referees is asked at once.
- 1:09 PM Lena Brandt: Lena sees references@ Sent Items filling with the same four messages and phones Pradeep, who is at his desk with lunch. [S1:4]
- 1:13 PM Pradeep Tathineni: Pradeep switches Zaps 0 to 3 off from his phone and puts the interval back to five days. Seventy-two messages have reached eighteen referees in eleven minutes. [S1:4]
- 1:21 PM Lena Brandt: `GET /me`
- 1:31 PM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items` "Eighteen referees got the same request four times in eleven minutes" [S1:4]
- 1:42 PM Pradeep Tathineni: `GET /me`
- 1:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:out1}/comments` "This was mine. I made two mistakes: Zap 0 was live on the real form, and I typed the minutes into the one interval cell every row reads, instead of putting m..." [S1:8]
- 2:05 PM Marcus Obi: `GET /me`
- 2:10 PM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:out1}/comments` "That is exactly what Owen did, in a nicer font. I'm not signing the test plan, and I'm switching my Zapier login to read-only until I see how this can't happ..."
- 2:30 PM Dana Whitlock: `GET /me`
- 2:34 PM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:out1}/comments` "My condition was nothing to a real referee until the tests passed on our own addresses. Tell me tonight what you change so it can't be skipped, and Lena, ple..."
- 2:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:out1}/comments` "Changes: minutes apply only to rows with TEST in a Type column, a single paused cell stops every Zap, and live Zap 0 stays off until the pilot milestone. The..."
- 4:12 PM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:out1}/comments` "Apology sent to all 18 at 3:40. Three auto-replies, one 'is this a scam?' from a bakery owner, and one who wrote 'thanks for the four chances to answer'. I'l..."
- 6:20 PM Tomás Reyes: `GET /me`
- 6:26 PM Tomás Reyes: `POST /t/{org}/projects/{project:chain}/items/{item:out1}/comments` "Lena texted me at 1:30 and I had a line of kids at the table. Two of those referees are hotel managers I've worked with for years. I'm sorry for my part, I w..."
- 6:41 PM Pradeep Tathineni: `GET /me`
- 6:49 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:rk1}`

### Wed, Mar 10, 2027

- 7:52 AM Marcus Obi: `GET /me`
- 7:55 AM Marcus Obi: Lena texts Marcus at 7:10 that she has a fever and won't be in for the rest of the week. `POST /t/{org}/events` "Lena out sick"
- 2:08 PM Pradeep Tathineni: `GET /me`
- 2:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Minute timing can only run on rows typed TEST" [S1:8]
- 2:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:ms1}`
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Eighteen-referee mistake: Zaps off, the list, the apology text, and the TEST-row rule built and tried"

### Thu, Mar 11, 2027

- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:tt3}/comments` "Deleted a TEST row two minutes into its run and every later step stopped at the filter. A real row added at the same moment kept its five-day clock." [S1:7]
- 3:29 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tt3}`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:tt4}/comments` "All three reminders on a TEST row at minute gaps, then the call prompt reached Lena's address with the three dates. A real row added in the same minutes got ..." [S1:5]
- 3:47 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tt4}`

### Fri, Mar 12, 2027

- 8:58 AM Marcus Obi: `GET /me`
- 9:07 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:ttest}/comments` "Signed. I tried to break the TEST column with my own address and a real-looking row side by side, and I couldn't. Monday is fine with me, but one group only." [S1:8]
- 9:09 AM Marcus Obi: `PATCH /t/{org}/projects/{project:chain}/items/{item:ttest}`

### Mon, Mar 15, 2027

- 8:48 AM Lena Brandt: `GET /me`
- 9:02 AM Pradeep Tathineni: On a screen share Lena pastes the 22 candidates she has held since February 25 into the live sheet. Pradeep switches Zap 0 on, and watches the Zapier history without touching it. [S1:6]
- 10:25 AM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:ms1}/comments` "44 requests out in four minutes and none repeated. Three replies were in before I finished my coffee, and my sort now has a column that fills itself in."
- 11:10 AM Gail Hennessey: Gail Hennessey answers all three of her students' requests within the hour. Each message came once. [S1:4]
- 1:55 PM Pradeep Tathineni: `GET /me`
- 2:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:ms1}`

### Tue, Mar 16, 2027

- 10:52 AM Dana Whitlock: Dana reads it on her phone in the parking lot at Eastern Shore Community College before a dean's lunch. `GET /me`
- 10:58 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:ms1}/comments` "Gail emailed me at nine: 'Whatever you changed, thank you. I was asked once, answered once, and nobody wrote back to ask again.' I have it printed." [S1:4]

### Thu, Mar 18, 2027

- 6:40 PM Tomás Reyes: `GET /me`
- 6:48 PM Tomás Reyes: `POST /t/{org}/projects/{project:chain}/items/{item:rk2}/comments` "I'm keeping my own phone sheet for fair days because the form is slow when a line forms. Anything a referee emails straight to me goes in there, and I copy i..."

### Fri, Mar 19, 2027

- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:rk2}/comments` "Tomás, a reference that lands in your phone sheet never reaches the one the reminders read, so tomorrow's first reminders will go to anyone who answered you ..." [S1:7]
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Status, March 19: the pilot group is clean for four days; Saturday's first reminders are the real test"

### Sat, Mar 20, 2027

- 10:14 AM 1NEON: Saturday at 10:14 the first reminders go to 17 referees. Four had already answered Tomás by email and were never marked received, so they hear from Bayline again. [S1:7]

### Mon, Mar 22, 2027

- 8:55 AM Lena Brandt: `GET /me`
- 9:04 AM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items` "Four referees were reminded after they had answered, and the reminders went out on a Saturday" [S1:7]
- 9:15 AM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:late}/comments` "I checked each of the four. Three emailed Tomás directly at the fair and one replied to the old template address on Wednesday. None of them is in the Receive..."
- 10:20 AM Marcus Obi: `GET /me`
- 10:26 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:late}/comments` "Referees at the marinas will think we are desperate if we write on a Saturday. Everything should go out Monday to Friday at 9:30 and not a minute off it."
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:late}/triage`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Reminders go at 9:30 on business days, and stop when the status says Received" [S1:7]

### Tue, Mar 23, 2027

- 7:15 PM Tomás Reyes: `GET /me`
- 7:22 PM Tomás Reyes: `POST /t/{org}/projects/{project:chain}/items/{item:late}/comments` "Three of those four are mine. They emailed me their reference at the table and I put it in my phone sheet like always. I'll type Received into the real one t..."

### Wed, Mar 24, 2027

- 9:05 AM Dana Whitlock: `GET /me`
- 9:12 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:chg1}/comments` "This is the thing that would have bitten us in April. I'm agreeing now because I'm away from Friday, and I would rather it be built while Tomás's habits are ..."
- 9:16 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:chg1}/approve-change`
- 9:33 AM Dana Whitlock: `POST /t/{org}/events` "Dana away for Easter week"
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Status check added to each reminder's filter, tried on TEST rows with Received typed in" [S1:7]

### Thu, Mar 25, 2027

- 3:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:chg1}`

### Fri, Mar 26, 2027

- 10:02 AM Marcus Obi: `GET /me`
- 10:05 AM Marcus Obi: `GET /t/{org}/projects/{project:chain}` **(gap)** not recorded: project.opened_sensitive.
- 10:10 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/stream` "From Monday every new candidate goes in through the form or straight into the sheet. Personal trackers stop being updated on Friday April 9 and I will check...." [S1:2]

### Tue, Mar 30, 2027

- 3:10 PM Tomás Reyes: At 3:10 the Patapsco gym wifi comes back and the iPad syncs 64 forms it had saved offline, all inside one minute. [S1:9]
- 3:21 PM 1NEON: Zap 0 sends all 64 requests, but Google Calendar refuses the burst. 38 rows get no reminder booked, and Zapier mails its error digest to Marcus, who files it with the others. [S1:9]

### Thu, Apr 1, 2027

- 3:25 PM Pradeep Tathineni: `GET /me`
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Clearance sheet: name, event, cleared yes or no, kept filled by a fifth Zap"
- 3:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:tclr}`
- 5:50 PM Jaylen Cho: `GET /me`
- 5:57 PM Jaylen Cho: `POST /t/{org}/projects/{project:chain}/items/{item:rq3}/comments` "Opened it on my phone at the venue. Nine of my 22 pourers are cleared and thirteen show no, which is exactly what I needed to know before I called anyone."

### Mon, Apr 5, 2027

- 9:50 AM Lena Brandt: `GET /me`
- 9:58 AM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items` "38 of last Tuesday's 64 Patapsco candidates have no first reminder on the calendar" [S1:9]
- 10:10 AM Marcus Obi: `GET /me`
- 10:15 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:out2}/comments` "Zapier emailed me an error digest last Tuesday night and I filed it with the Monday ones nobody reads. I didn't open it. That is on me."
- 10:31 AM Dana Whitlock: `GET /me`
- 10:34 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:out2}/comments` "Back from Easter week to this. Is anyone getting more than one email, or is it silence for 38 candidates? Tell me which, because the first is worse."
- 3:12 PM Pradeep Tathineni: `GET /me`
- 3:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:out2}/comments` "Silence, Dana, not repeats. The burst hit Google Calendar's limit on creating events. When I designed Zap 0 I left out a queue step because Lena adds rows on..." [S1:9]
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Re-booked 38 reminders 20 seconds apart for tomorrow at 9:30, and a Delay After Queue step added to Zap 0" [S1:9]

### Tue, Apr 6, 2027

- 9:41 AM Lena Brandt: `GET /me`
- 9:46 AM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:out2}/comments` "All 38 first reminders went between 9:30 and 9:44 and not one doubled. I counted the Sent Items twice."
- 1:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:out2}`
- 5:20 PM Jaylen Cho: `GET /me`
- 5:27 PM Jaylen Cho: `POST /t/{org}/projects/{project:chain}/items/{item:rk3}/comments` "I opened the link Marcus sent the coordinators on March 12 to check a name, and it has a Remarks tab. One line says a student had 'a bad attitude at the fair..."

### Wed, Apr 7, 2027

- 8:40 AM Marcus Obi: `GET /me`
- 8:49 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:rk3}/comments` "No, he shouldn't. That was the old season link and I never took it down. I've turned the sharing off, and the sheet's activity shows three coordinators opene..."
- 8:56 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items` "The coordinators' old view link opens the Remarks tab beside names and birth dates"
- 9:10 AM Dana Whitlock: `GET /me`
- 9:16 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:out3}/comments` "I'll tell the three coordinators myself that they saw something they shouldn't have and ask them to keep it to themselves. Nobody touches that tab again exce..."
- 9:40 AM Lena Brandt: `GET /me`
- 9:44 AM Lena Brandt: `GET /t/{org}/projects/{project:chain}` **(gap)** not recorded: project.opened_sensitive.
- 9:50 AM Lena Brandt: Lena blanks the names on three referee replies so Pradeep has real wording for the runbook, and uploads them to the project. `POST /t/{org}/docs` "referee-replies-sample-names-blanked.pdf"
- 9:51 AM Lena Brandt: `POST /t/{org}/docs/{doc:rep}/done?p={project:chain}`
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:28 PM Pradeep Tathineni: Reading Lena's sample before he writes the runbook, Pradeep finds a referee's remark about a student's attitude. The page is open to Jaylen and to every other viewer. `DELETE /t/{org}/docs/{doc:rep}?p={project:chain}` (workaround) Every viewer can open every file on a project, so a file with a referee's remarks has to be deleted and kept somewhere else; there is no way to leave it for the three people who may read it..
- 3:36 PM Pradeep Tathineni: The runbook needs Lena's three sample replies, and Dana wants them kept where only Marcus, Lena and Tomás can open them. **(gap)** Let an admin or editor mark one file or item as visible only to named people, so a viewer's access to the project never includes it..
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:out3}/comments` "Lena, thank you for the sample, but a viewer here can open every file, and I should have said that after I told Dana. I've taken it down. The Remarks tab is ..."
- 3:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Remarks moved to a separate workbook with three people on it; every Zap re-pointed; old tab deleted"
- 4:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:rk3}`

### Thu, Apr 8, 2027

- 2:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:out3}`

### Fri, Apr 9, 2027

- 9:38 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:rk2}/comments` "Counted at 8: Tomás's phone sheet had 11 rows that weren't in the main one, and two recruiters had 6 between them. Lena keyed all 17 in this morning. Persona..."

### Mon, Apr 12, 2027

- 9:25 AM Marcus Obi: `GET /me`
- 9:34 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items` "A Friday list of anyone 15 days in with no reply, sent to me and Lena"

### Tue, Apr 13, 2027

- 2:30 PM Pradeep Tathineni: `GET /me`
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:dig}/triage`
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Friday 8:00 email of every referee 15 days past their request, with the candidate's start date"
- 5:42 PM Tomás Reyes: At the Patapsco rematch fair, 52 forms arrive from the iPad in two minutes. Zap 0 takes them one every twenty seconds and finishes in 17 minutes. [S1:9]
- 7:08 PM Tomás Reyes: `GET /me`
- 7:11 PM Tomás Reyes: `GET /t/{org}/projects/{project:chain}` **(gap)** not recorded: project.opened_sensitive.
- 7:14 PM Tomás Reyes: `POST /t/{org}/projects/{project:chain}/items/{item:out2}/comments` "52 forms today and Lena's count says 52 rows and 52 calendar events. Nothing lost, and I didn't have to stand there and watch it." [S1:9]

### Wed, Apr 14, 2027

- 9:12 AM Dana Whitlock: `GET /me`
- 9:14 AM Dana Whitlock: `GET /t/{org}/projects/{project:chain}` **(gap)** not recorded: project.opened_sensitive.
- 9:18 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:chg2}/approve-change`
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Friday digest: filter on 15 days open, one table, sent to Marcus and Lena"

### Thu, Apr 15, 2027

- 3:30 PM Pradeep Tathineni: From one to three at Lena's desk Pradeep says nothing while she finds a stuck row, re-runs it, and explains to Marcus why the filter ended that run. [S1:7]
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Lena clears a stuck row alone, Marcus edits a wording, Tomás loads a fair drop"
- 3:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:zap}` "Zapier account, now owned by Dana's automation@ address"
- 4:01 PM Pradeep Tathineni: `POST /t/{org}/events` "Friday digest check: Marcus and Lena read the list together" (workaround) A weekly check is a calendar entry, so each Friday has no result, no owner who ticked it, and no history of what the list held..
- 4:40 PM Lena Brandt: `GET /me`
- 4:46 PM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items/{item:trn}/comments` "I fixed the stuck row without anyone speaking: the calendar event had lost its row ID, so the filter ended the run on purpose. I wrote in my notebook what to..." [S1:7]

### Fri, Apr 16, 2027

- 8:30 AM Marcus Obi: `GET /me`
- 8:38 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:chg2}/comments` "First digest arrived at 8:01 with six rows. One was a student who withdrew in March whose row nobody deleted, so he'd have been chased forever. We deleted it..."

### Mon, Apr 19, 2027

- 2:40 PM Pradeep Tathineni: `GET /me`
- 2:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:mhours}` [S1:10]
- 2:55 PM Pradeep Tathineni: Lena can't give Pradeep her hours any other way, and he asks whether 1NEON can read the sheet's own count so nobody has to type it each week. `PATCH /t/{org}/projects/{project:chain}/items/{item:mstuck}` (workaround) Each reading is typed in by Pradeep from a count in Bayline's sheet, so the number is only as fresh as his last visit..

### Tue, Apr 20, 2027

- 2:12 PM Pradeep Tathineni: `GET /me`
- 2:20 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:chain}` **(gap)** not recorded: project.opened_sensitive.
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "When a reminder doesn't go, goes twice, or the Friday list is empty" [S1:5]
- 2:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:ha}` "Sheet, clearance sheet, Zapier and the form are on Bayline's Google and Zapier accounts. Dana holds the owner login for each, and the automation@ address is ..."
- 2:46 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:chain}` **(gap)** not recorded: project.opened_sensitive.
- 2:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:hb}` "Dana owns the sheets and the Zapier team. Marcus and Lena are admins on Zapier, and Wes has no Zapier access."
- 2:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:hc}` "The runbook is on this project and Lena has a printed copy by her screen. The Config tab labels every cell."
- 2:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:hd}` "Lena, Marcus and Tomás each ran their part alone on April 15: a stuck row, a wording change, a fair drop."
- 2:53 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:he}` "Owen's Power Automate flow is deleted from the tenant. The Excel tracker is read-only and the personal copies were archived on April 9."
- 2:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:hf}` "neon1 is out of the Zapier team and the sheets. Dana can invite Pradeep back for the care period."
- 2:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/invoices`
- 3:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/invoices/{invoice:fin}/issue`
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/move`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/handover`

### Thu, Apr 22, 2027

- 9:55 AM Dana Whitlock: `GET /me`
- 10:02 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/handover/accept` [S1:10]
- 3:12 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/move`
- 3:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Fixes and questions through June 30"

### Thu, May 6, 2027

- 11:10 AM 1NEON: `JOB overdue`
- 12:05 PM Dana Whitlock: `GET /me`
- 12:12 PM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{invoice:fin}/comments` "Accounts payable says the purchase order I gave them covers $4,315 and the digest change has no order at all. I'll get a second one cut. The first part is sc..."

### Thu, May 13, 2027

- 10:50 PM Wes Dunmore: On Thursday night Wes turns on tenant-wide security defaults for Bayline's Microsoft 365. He doesn't know a Zapier connection depends on the old sign-in.

### Fri, May 14, 2027

- 1:10 PM Pradeep Tathineni: Bayline's ACH for the first part of the final invoice posts to Pradeep's account. `POST /t/{org}/projects/{project:chain}/invoices/{invoice:fin}/payments`

### Tue, May 18, 2027

- 9:30 AM 1NEON: At 9:30 the Outlook connection can't refresh its sign-in. Zapier's alert goes to the automation@ inbox, which nobody reads yet, and none of the day's reminders leave references@. [S1:6]

### Thu, May 20, 2027

- 8:55 AM Lena Brandt: `GET /me`
- 9:03 AM Lena Brandt: `POST /t/{org}/projects/{project:chain}/items` "No reminders from Zapier since Tuesday morning, and Sent Items shows nothing at 9:30" [S1:7]
- 9:18 AM Marcus Obi: `GET /me`
- 9:24 AM Marcus Obi: `POST /t/{org}/projects/{project:chain}/items/{item:out4}/comments` "I checked automation@ and the alert is there from Tuesday at 9:31, unopened. Nobody looks at that box and I should have routed it to Lena and me when we move..."
- 1:42 PM Pradeep Tathineni: `GET /me`
- 1:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items/{item:out4}/comments` "Wes's security defaults on Thursday night revoked the old Outlook sign-in, and the connection died at its next refresh on Tuesday. I've reconnected it with t..."
- 2:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "Outlook connection reconnected under the service seat, alerts re-routed to Lena and Marcus, nine late reminders sent"
- 2:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:rb}` "1. Every weekday the 9:30 reminders leave references@ in a clump. If Sent Items has none since the day before, open Zapier's task history before anything els..."
- 2:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:out4}`

### Fri, May 28, 2027

- 12:40 PM Pradeep Tathineni: Bayline's second purchase order is cut. The second ACH, for the Friday digest change, arrives the day before Memorial Day weekend. `POST /t/{org}/projects/{project:chain}/invoices/{invoice:fin}/payments`

### Wed, Jun 2, 2027

- 5:35 PM Jaylen Cho: `GET /me`
- 5:41 PM Jaylen Cho: `POST /t/{org}/projects/{project:chain}/items/{item:rq3}/comments` "Wine weekend ran May 14 with 23 cleared pourers and I never had to ask Lena once. I've pulled the same sheet for the June 12 regatta, 31 cleared of 38 so far."

### Fri, Jun 4, 2027

- 2:10 PM Pradeep Tathineni: `GET /me`
- 2:19 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:mhours}` (workaround) Lena's own count has to be copied in by Pradeep, and the metric shows only the readings someone typed.. [S1:10]
- 2:27 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:mdays}` [S1:3]
- 2:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:chain}/items/{item:mstuck}`

### Thu, Jul 8, 2027

- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/items` "What we'd do the same and what we'd do differently" [S1:2]

### Mon, Jul 12, 2027

- 9:20 AM Dana Whitlock: `GET /me`
- 9:28 AM Dana Whitlock: `POST /t/{org}/projects/{project:chain}/items/{item:care}/comments` "Care period is over, nothing open, 412 candidates through. I'm not taking a monthly plan; Lena and Marcus will call you by the hour if they need to." [S1:10]
- 3:08 PM Pradeep Tathineni: `GET /me`
- 3:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:chain}/move`
