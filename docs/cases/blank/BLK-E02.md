# BLK-E02: A festival's 167-row sheet becomes one shared page on a free account

Redbud Hollow Arts Foundation (3 staff, 2 summer interns, about 200 volunteers on 8 committees), blank, simple, core workflow, 2027-02-09 to 2027-10-14.

A thirty-year-old world music festival loses the manager who ran it and is left with a 167-row sheet and 58 pages of notes. The executive director signs up for a free account and builds the plan as one shared page. A 50-item cap, a three-person limit, a visa that never arrives, and a quiet spring that nearly deletes the account force workarounds. After the festival the Streets chair writes down what the notes never held.

Replay: 155 events, 152 calls. 138 native, 4 workaround, 11 gap, 2 outside 1NEON. 1 access event missing.

Access records: 3. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Engineer | super | lead_engineer | Answers a free account's chat on weekday evenings from his own laptop. Says plainly what a limit is and what the ways around it cost. |
| Teddy Vance, Executive director | admin | sponsor, decision_maker | Office desktop Tuesday to Friday mornings, phone only in festival weeks. Writes long run-on lines and numbers everything. Out Mar 18 to Apr 7 for surgery and Jun 28 to Jul 9 on vacation. |
| Joaquin Reyes, Marketing specialist | editor | stakeholder | Part-time, Monday, Wednesday, and Thursday from the library or a coffee shop on a laptop. Leads with counts, dates, and print specs. Away Mar 22 to Apr 4. |
| Hollis Brandt, Streets Committee chair | editor | tech_contact | Retired county road engineer who winters in Tucson until mid-April. Evenings on an old tablet. Short blunt lines with measurements. Moves away for good on Oct 31. |
| Marisol Teague, Incoming Streets Committee chair | editor | stakeholder | Teaches middle school, so reads on her phone after 4 pm and on weekends. Asks a question before she touches anything. |
| Odessa Lindqvist, Volunteer coordinator | outside 1NEON | records | Seasonal contractor from June 1 to Sept 30. Keeps shifts in her own spreadsheet and emails Teddy after 6 pm. |
| Imani Cho, City special events coordinator | outside 1NEON | records | Answers email within two business days. The permit counter closes at 4 pm. |

## Sources

- **S1** [Write Design Group, nonprofit festival documentation case study](https://www.writedesigngroup.com/ourwork/lotus-documentation) (small)
  1. "needed to document processes for planning and executing its annual festival"
  2. "requiring coordination among staff, volunteers, venues, vendors, and local government"
  3. "plan, prepare, and lead the execution of the four-day event"
  4. "a master spreadsheet listing most of the tasks related to the festival, example files used for previous festivals, and notes capturing knowledge from exiting staff"
  5. "The challenge, then, wasn’t a lack of commitment or expertise, but the absence of shared systems"
  6. "reviewed the master spreadsheet with the executive director, adding notes and identifying gaps"
  7. "Master timeline of 167 tasks, which exports dates, assignments, notes, and links to related documents to a project management tool"
  8. "Template for other committees to document their responsibilities"
  9. "facilitating the capture and transfer of knowledge year to year"
  10. "volunteers support such activities as setup and teardown, artist hospitality and transportation, ticket sales, traffic and crowd control, and merchandise"

## Log

### Tue, Feb 9, 2027

- 10:51 AM Teddy Vance: Wendell ran nine festivals and left in December: 58 pages of notes and a 167-row sheet. A state arts alliance director mentioned neon1's free account, so Teddy signs up before her 11 o'clock call. `POST /auth/signup` "Teddy Vance" [S1:4]
- 10:58 AM Teddy Vance: `GET /me`
- 11:09 AM Teddy Vance: `POST /t/{org}/projects` "Festival 2027" [S1:1]
- 11:41 AM Teddy Vance: Teddy types the part Wendell never wrote down: the four days, and who answers for what. `POST /t/{org}/projects/{project:plan}/pages/main/sync` "Redbud Hollow World Music Festival 2027: read me first One page for everything between now and the last barricade going back to the county garage. The 2026 m..." **(gap)** not recorded: page.updated. [S1:5]
- 7:12 PM Pradeep Tathineni: Pradeep reads the sign-up notice and answers in chat hours, a little after seven. `POST /t/{org}/chat` "Hi Teddy, Pradeep at neon1. Your account is free and stays that way: three people, 50 open items in a project, 10 files. If a limit blocks the festival, writ..."

### Wed, Feb 10, 2027

- 9:12 AM Teddy Vance: Joaquin and Hollis are the two people who touch the most rows. Teddy confirms with an emailed code, since she has no passkey yet. `POST /t/{org}/members/invite` [S1:2]
- 9:36 AM Teddy Vance: The master sheet goes up first, untouched, so every row she moves can be checked against it. `POST /t/{org}/docs` "master-tasks-2026.xlsx" [S1:4]
- 9:36 AM Teddy Vance: `POST /t/{org}/docs/{doc:sheet}/done?p={project:plan}`
- 9:52 AM Teddy Vance: `POST /t/{org}/docs` "wendell-notes-2026.docx" [S1:4]
- 9:52 AM Teddy Vance: `POST /t/{org}/docs/{doc:notes}/done?p={project:plan}`
- 1:48 PM Joaquin Reyes: Joaquin opens the invitation at the library between a print quote and a call to the radio station. `GET /me`

### Thu, Feb 11, 2027

- 10:02 AM Teddy Vance: Thursday is her clear morning. She works down the master sheet by due date and types each row as she reads it. `GET /me`
- 10:06 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Lineup announcement"
- 10:11 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Volunteer sign-up opens"
- 10:15 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Festival: Thursday through Sunday" [S1:3]
- 10:24 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Pull sponsor list and send renewal letters"
- 10:31 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Contract stage and sound company"
- 10:38 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Sign Saturday headliner contract"
- 10:44 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Open vendor applications"
- 10:52 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Confirm ticket platform and set prices"
- 11:03 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Renew liability insurance certificate"
- 11:11 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Sign Friday and Sunday artist contracts"
- 11:20 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Hire the summer interns"
- 11:27 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Order tent rental, three 40 by 60"
- 8:50 PM Hollis Brandt: Hollis opens the invitation on his tablet in Tucson after dinner, in the one hour a day he sits down with it. `GET /me`

### Fri, Feb 12, 2027

- 9:38 AM Teddy Vance: `GET /me`
- 9:41 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Reserve artist hotel block, 14 rooms, three nights"
- 9:49 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Count porta-potties against last year's 38" [S1:10]
- 9:57 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Close vendor applications and send booth map"
- 10:06 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "File the state arts grant interim report"
- 10:14 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Book first aid and a paramedic on site" [S1:10]
- 10:22 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Rain on Saturday strands the street fair"
- 10:31 AM Teddy Vance: Going through the sheet with Joaquin and Hollis on the phone this week is the first thing she wants done, so it gets a row. `POST /t/{org}/projects/{project:plan}/items` "Go through Wendell's notes row by row with Joaquin and Hollis" [S1:6]
- 10:44 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Which 2026 jobs were never on the sheet?" [S1:6]
- 10:49 AM Teddy Vance: Needs says an option must be approved before work moves on. She is buying nothing, so she moves the plan to Execute and types why. `POST /t/{org}/projects/{project:plan}/move` (workaround) The first lane of Core waits on an approved option, which a self-run plan never has, so she has to type a reason to leave it..

### Tue, Feb 16, 2027

- 10:15 AM Teddy Vance: Monday was Presidents Day and the office was shut. Teddy picks up the rest of the sheet on Tuesday. `GET /me`
- 10:19 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Send the closure application to the city" [S1:2]
- 10:27 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items/{item:closure}/comments` "Last year's folder says Aug 11 for this one. Hollis, does that match anything in the notes, or did Wendell just file it that day?"
- 10:36 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Pay artist deposits, half on signing"
- 10:44 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Order the generator and fuel for both stages"
- 10:52 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Hold the July board meeting for budget sign-off"

### Wed, Feb 17, 2027

- 10:04 AM Joaquin Reyes: Wednesday at the library, with a print quote waiting in the other tab. `GET /me`
- 10:13 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items/{item:lineup}/comments` "Reveal needs six acts signed to read as a lineup, and we have two. If Saturday slips I'd rather move the date than announce half."
- 10:21 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Write the 2027 marketing plan"
- 10:30 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Get print bids for posters, rack cards, and banners"
- 10:38 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Design the lineup poster to the printer's specs"
- 10:49 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Collect artist bios and photos"
- 11:02 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Press release to regional outlets"
- 11:11 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Lineup reveal posts for all four days"

### Thu, Feb 18, 2027

- 9:58 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Volunteer recruitment flyers for libraries and schools"
- 10:06 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Build the festival web page and map"
- 10:15 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Pitch the regional arts magazine for a preview"
- 10:26 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Order volunteer shirts, 220 in four sizes"
- 10:34 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Book radio and newspaper spots"
- 10:45 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items` "Hire a photographer for Friday's workshops"
- 8:33 PM Hollis Brandt: Thursday evening in Tucson, tablet on the arm of the couch, after the news. `GET /me`
- 8:37 PM Hollis Brandt: `GET /t/{org}/projects/{project:plan}/items/{item:closure}/comments`
- 8:41 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items/{item:closure}/comments` "Wendell's notes p. 31 say the application goes in late summer. That's not a date. I'll ask the city what the lead time is once I'm home." [S1:2]
- 8:52 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Redraw the traffic control map for Elm and Fifth"
- 9:03 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Mail the first closure letter to 31 businesses"
- 9:11 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Request sheriff's detail for Saturday's closure"
- 9:19 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Rent 60 barricades from the county garage"
- 9:26 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Order cones, vests, and flashlights"
- 9:34 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Recruit 18 traffic volunteers" [S1:10]

### Mon, Feb 22, 2027

- 8:38 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Pace the closure and photograph each corner"
- 8:47 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Collect last year's incident notes from the sheriff"
- 8:55 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Draft the Streets Committee duties list" [S1:8]
- 9:06 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Meet the Elm Street businesses at the library"
- 9:14 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items` "Confirm the church lot for volunteer parking"

### Wed, Feb 24, 2027

- 9:41 AM Teddy Vance: `GET /me`
- 9:44 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Collect W-9s from all 41 vendors"
- 9:52 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Confirm the library rooms for Friday workshops"
- 10:01 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Ask the county about water and power at the meadow"
- 10:10 AM Teddy Vance: The next row down in the sheet, sorted by due date, is the artists' shuttle van. `POST /t/{org}/projects/{project:plan}/items` "Book artist shuttle van and drivers" **(gap)** expected 201, got 409: A new account holds up to 50 items in a project. Email hello@neon1.tech, and we'll make room once we're working together.. [S1:10]
- 10:17 AM Teddy Vance: `GET /t/{org}/chat`
- 10:19 AM Teddy Vance: `POST /t/{org}/chat` "The 51st row bounced with 'a new account holds up to 50 items in a project.' The sheet has 117 more rows. Is there a way to bring them all over?" [S1:7]
- 6:41 PM Pradeep Tathineni: Pradeep reads it when chat hours open, after his own day, and answers with what the limit counts. `POST /t/{org}/chat` "That's the free limit, and it counts open work only: finished or cancelled items make room. For now keep rows 51 and up as a CSV in Files and move each one i..."

### Fri, Feb 26, 2027

- 9:52 AM Teddy Vance: Two hours on the phone with Joaquin and Hollis, the sheet open on one screen and Wendell's notes on the other. `POST /t/{org}/projects/{project:plan}/items/{item:never}/comments` "Eleven jobs in the notes have no row anywhere: generator fuel runs, radio charging, hospitality sandwiches, the meadow gate key, Saturday trash pickup, the A..." [S1:6]
- 9:58 AM Teddy Vance: `PATCH /t/{org}/projects/{project:plan}/items/{item:walk}` [S1:6]

### Wed, Mar 3, 2027

- 10:20 AM Joaquin Reyes: `GET /me`
- 10:34 AM Joaquin Reyes: Joaquin puts his dates on the shared page, as he said he would, so the poster and the press list follow one calendar. `POST /t/{org}/projects/{project:plan}/pages/main/sync` "Redbud Hollow World Music Festival 2027: read me first One page for everything between now and the last barricade going back to the county garage. The 2026 m..." **(gap)** not recorded: page.updated. [S1:9]

### Fri, Mar 5, 2027

- 10:08 AM Teddy Vance: `GET /me`
- 10:15 AM Teddy Vance: She sorts the remaining 117 rows by due date and saves them as a CSV, so nothing in the sheet is lost. `POST /t/{org}/docs` "master-timeline-rows-51-167.csv" [S1:7]
- 10:15 AM Teddy Vance: `POST /t/{org}/docs/{doc:parked}/done?p={project:plan}`
- 10:24 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items/{item:fest}/comments` "Rows 51 to 167 are in the CSV under Files, sorted by due date, with dates, owners, notes, and the links from the old sheet. Tell me which one you need next a..." [S1:7]

### Thu, Mar 11, 2027

- 10:42 AM Joaquin Reyes: `GET /me`
- 10:51 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items/{item:mktplan}/comments` "Plan is final at $6,200 across print, radio, newspaper, and ads. About 61 percent of it is spent before the May 4 reveal, so the reveal date matters more tha..."
- 10:53 AM Joaquin Reyes: `PATCH /t/{org}/projects/{project:plan}/items/{item:mktplan}`

### Tue, Mar 16, 2027

- 10:05 AM Teddy Vance: Surgery is Thursday. She wants the leave on the calendar before anyone has to ask where she is. `POST /t/{org}/events` "Teddy out: knee surgery and recovery"

### Wed, Mar 17, 2027

- 1:55 PM Teddy Vance: `GET /me`
- 2:31 PM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items/{item:sound}/comments` "Lamar's countersigned copy came back yesterday: both stages, four days, $11,400, half due on load-in. Check goes out through Gwen while I'm out."
- 2:48 PM Teddy Vance: `PATCH /t/{org}/projects/{project:plan}/items/{item:sound}`

### Wed, Mar 24, 2027

- 3:05 PM 1NEON: Seven days with nobody changing anything. Teddy is recovering, Joaquin is on a family trip, Hollis is offline in Tucson. `JOB quiet`

### Wed, Mar 31, 2027

- 3:05 PM 1NEON: Fourteen quiet days. The second check-in goes out to all three people on the account. `JOB quiet`

### Wed, Apr 7, 2027

- 3:05 PM 1NEON: Day 21. The final notice says the account and its files are deleted in nine days unless someone changes something or keeps it. `JOB quiet`

### Thu, Apr 8, 2027

- 9:10 AM Teddy Vance: Day 22 of surgery leave. Teddy opens the laptop on her first morning back, and the final notice from yesterday is under 140 other emails. `GET /me`
- 9:18 AM Teddy Vance: She reads the notice twice and finds the button that keeps the account for 30 more days. `POST /t/{org}/keep`
- 9:31 AM Teddy Vance: `POST /t/{org}/chat` "Back from surgery. The email said everything would be deleted on the 16th, so I pressed Keep. Did I lose anything, and can I press it again later?"
- 9:41 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items/{item:headliner}/comments` "Gwen signed the Saturday contract on the 29th while I was out. The agent has the pages, and the deposit check goes out on the 20th."
- 9:44 AM Teddy Vance: `PATCH /t/{org}/projects/{project:plan}/items/{item:headliner}`
- 9:58 AM Teddy Vance: She writes down where things stand after three weeks of nobody touching the page, so the next person doesn't have to ask. `POST /t/{org}/projects/{project:plan}/pages/main/sync` "Redbud Hollow World Music Festival 2027: read me first One page for everything between now and the last barricade going back to the county garage. The 2026 m..." **(gap)** not recorded: page.updated. [S1:9]
- 6:50 PM Pradeep Tathineni: `POST /t/{org}/chat` "Nothing was deleted, and Keep moved the date out 30 days. You get that button once. After that any real change by anyone on the account, an item or a comment..."

### Wed, Apr 14, 2027

- 10:20 AM Imani Cho: Hollis phones the special events counter. Imani Cho says closure applications come in 90 days ahead, with proof of insurance and a traffic control plan. The counter closes at 4 pm. [S1:2]
- 7:38 PM Hollis Brandt: Home from Tucson two days ago and back on the tablet after supper. `GET /me`
- 7:46 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items/{item:closure}/comments` "Asked the city. Application is due 90 days ahead, with the insurance certificate and my traffic map. Ninety days before Sept 11 lands on Sunday June 13, so t..." [S1:2]

### Thu, Apr 15, 2027

- 9:36 AM Teddy Vance: `GET /me`
- 9:38 AM Teddy Vance: `GET /t/{org}/projects/{project:plan}/items/{item:closure}/comments`
- 9:41 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items/{item:closure}/comments` "My mistake. I copied Aug 11 from last year's folder, and last year's closure was a different weekend. Moving it to June 11 now. Thank you for calling the city."
- 9:44 AM Teddy Vance: `PATCH /t/{org}/projects/{project:plan}/items/{item:closure}`
- 9:52 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "The city needs 90 days' notice for any street closure" [S1:2]
- 10:07 AM Teddy Vance: Two tent bids came in while she was out. She wants them side by side with a recommended pick, the way a quote is laid out. `POST /t/{org}/projects/{project:plan}/items` "Tent rental: Hoosier Canvas at $4,120" **(gap)** expected 201, got 403: Options are proposed by neon1. Add a request instead, and they'll come back as options..
- 10:15 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items/{item:tents}/comments` "Two bids for the same three tents. Hoosier Canvas $4,120, Valley Party Rental $4,890. Going with Hoosier, and the $2,060 deposit goes out Friday." (workaround) The bids and the pick live in a comment because options are neon1's alone..
- 10:21 AM Teddy Vance: Hoosier's invoice comes as a PDF: half on signing, half on delivery. She wants it logged against the festival budget with what is paid. **(gap)** Let a free account log a vendor's invoice against a budget line, with amount, due date, and paid or unpaid, as invoice items do for neon1: POST /t/{org}/projects/{pid}/invoices.

### Tue, May 4, 2027

- 8:01 AM Joaquin Reyes: Tuesday is not one of his days, but the reveal goes out at 7:45 on every channel: six acts and a map of the closed blocks. He checks the page first. `GET /me`
- 8:04 AM Joaquin Reyes: `PATCH /t/{org}/projects/{project:plan}/items/{item:lineup}`

### Tue, May 18, 2027

- 10:02 AM Teddy Vance: `GET /me`
- 10:11 AM Teddy Vance: Kalinda Brass's agent writes at 9:30 that the consulate has no appointment before July. `POST /t/{org}/projects/{project:plan}/items` "Kalinda Brass visa petition has not cleared"

### Thu, Jun 3, 2027

- 9:58 AM Teddy Vance: `GET /me`
- 10:05 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items/{item:visa}/comments` "Agent released the date this morning. The petition still isn't approved and they won't risk the tour. Los Hermanos Solano, a conjunto from San Antonio, are f..."
- 10:20 AM Teddy Vance: Odessa started Tuesday as volunteer coordinator. Teddy tries to give her an editor seat so she can work in the page. `POST /t/{org}/members/invite` **(gap)** expected 201, got 403: A free account is full at 3 people. Deactivate someone to make room.. [S1:10]
- 10:27 AM Teddy Vance: `POST /t/{org}/chat` "Our volunteer coordinator started Tuesday and I can't add her: 'A free account is full at 3 people.' She'll hold 74 shifts for 220 volunteers. What do you su..."
- 6:10 PM Odessa Lindqvist: After six, Odessa emails Teddy her first shift grid: 74 shifts for setup, hospitality, ticket tables, traffic corners, and merch, and 31 of them have no name yet. [S1:10]
- 7:05 PM Pradeep Tathineni: `POST /t/{org}/chat` "You're at three: you, Joaquin, and Hollis. Either Odessa keeps her own sheet and sends you the count each Friday, or you deactivate someone who isn't working..."

### Fri, Jun 11, 2027

- 8:36 PM Hollis Brandt: Friday evening, after the drive to the courthouse square and back. `GET /me`
- 8:41 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items/{item:closure}/comments` "Delivered at 2:10. Imani stamped it received and gave me a checklist with three lines: traffic map, insurance certificate, $75 check. All three were in the e..."
- 8:43 PM Hollis Brandt: `PATCH /t/{org}/projects/{project:plan}/items/{item:closure}`

### Tue, Jun 15, 2027

- 10:05 AM Teddy Vance: `GET /me`
- 10:14 AM Teddy Vance: Solano signed on the 14th. Gwen and the treasurer approved the extra fees by email that night. `POST /t/{org}/projects/{project:plan}/items` "Swap the Saturday headliner to Los Hermanos Solano"
- 10:21 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items/{item:swap}/approve-change` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..
- 10:29 AM Teddy Vance: `PATCH /t/{org}/projects/{project:plan}/items/{item:swap}` **(gap)** expected 200, got 409: This change affects the agreed time or cost, so it waits for the decision maker's initials..
- 10:38 AM Teddy Vance: She clears the cost field so the change reads as ordinary work, and keeps the amount and the approval in the text. `PATCH /t/{org}/projects/{project:plan}/items/{item:swap}` "Five players from San Antonio. Fee is $3,800 over Kalinda Brass's, plus two more hotel rooms. Approved by Gwen Alder and the treasurer by email on June 14." (workaround) The cost moves out of the field so the change can close, so no report of changes with cost will ever list it..

### Tue, Jul 13, 2027

- 10:12 AM Teddy Vance: Back from vacation since Monday, the sheet's next rows still waiting in the CSV. `GET /me`
- 10:26 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "July status: permit filed, headliner swapped, 61 of 74 shifts staffed"
- 10:41 AM Teddy Vance: Enough spring rows have closed that there is room under 50 again, so the shuttle van row she couldn't enter in February goes in. `POST /t/{org}/projects/{project:plan}/items` "Book artist shuttle van and drivers" [S1:10]

### Wed, Sep 8, 2027

- 9:40 AM Teddy Vance: The Saturday forecast has moved to 60 percent. Thursday noon is the decision point the risk row named in February. `GET /me`
- 9:48 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items/{item:rain}/comments` "Forecast is 60 percent for Saturday evening. Renting two more 20 by 30 tents from Hoosier for Elm at $640, and Hollis is moving the vendor row under them. I ..." [S1:3]

### Thu, Sep 9, 2027

- 6:08 AM Hollis Brandt: Opening day. Hollis is at the county garage lot at 6, and the barricade truck is already there. `GET /me`
- 6:12 AM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/items/{item:barricades}/comments` "Truck came at 5:40 with 54 barricades, not 60. Foreman says the other six land Saturday noon. Two extra volunteers go to Fifth, and the east end gets the six..." [S1:10]

### Sat, Sep 11, 2027

- 10:47 PM Teddy Vance: Saturday, 8:40 pm. The Elm Street stage goes dark in the middle of the second set and the crowd keeps clapping time. `GET /me` [S1:3]
- 10:52 PM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Elm Street stage lost power for 11 minutes during the 8:40 set"

### Mon, Oct 4, 2027

- 11:02 AM Joaquin Reyes: Last Monday of his contract, at the coffee shop with the print invoices spread out. `GET /me`
- 11:11 AM Joaquin Reyes: `POST /t/{org}/projects/{project:plan}/items/{item:mktplan}/comments` "Final numbers for the file: reach of 41,600 across the posts, 1,180 visits to the ticket page from the poster code, and the Solano sticker strips cost $124. ..." [S1:9]
- 7:12 PM Hollis Brandt: Seven weeks before he moves to Tucson for good, Hollis sits down to write what Wendell never did. `GET /me`
- 7:18 PM Hollis Brandt: He follows the chair's template that Teddy set out in September: what we do, what can't move, what it costs, who to call, what went wrong. `POST /t/{org}/projects/{project:plan}/pages` "Streets Committee: closing Elm for the street fair" [S1:8]
- 7:52 PM Hollis Brandt: `POST /t/{org}/projects/{project:plan}/pages/{page:streets}/sync` "Streets Committee: closing Elm for the street fair What the committee does We close Elm Street between Fourth and Sixth from 4 pm Saturday to 6 am Sunday, ke..." **(gap)** not recorded: page.updated. [S1:9]

### Tue, Oct 5, 2027

- 9:20 AM Teddy Vance: `GET /me`
- 9:31 AM Teddy Vance: `POST /t/{org}/projects/{project:plan}/items` "Hand the barricade keys, the city contacts, and the closure plan to Marisol" [S1:9]
- 9:44 AM Teddy Vance: Joaquin's season is over and Hollis still has to hand over the Streets plan, so the third seat goes to Marisol. `PATCH /t/{org}/members/{user:joaquin}` (workaround) A seat can only be freed by deactivating a person, so the marketing history stays but Joaquin can no longer open it..
- 9:52 AM Teddy Vance: `POST /t/{org}/members/invite`

### Wed, Oct 6, 2027

- 4:41 PM Marisol Teague: Marisol reads the invitation after school and opens the runbook before she does anything else. `GET /me`
- 4:47 PM Marisol Teague: `GET /t/{org}/projects/{project:plan}/pages/{page:streets}`
- 4:58 PM Marisol Teague: `POST /t/{org}/projects/{project:plan}/items/{item:keys}/accept` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here.. [S1:9]

### Thu, Oct 14, 2027

- 9:02 AM Teddy Vance: `GET /me`
- 9:05 AM Teddy Vance: `GET /t/{org}/projects/{project:plan}`
- 9:09 AM Teddy Vance: The board has what it needs, and the plan has done what it was for this year. She closes the project and leaves it for the January review. `POST /t/{org}/projects/{project:plan}/move`
