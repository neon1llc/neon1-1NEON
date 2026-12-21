# MOD-E02: A 1997 estimator goes on one shared page, and the owner needs a seat

Calloway Restoration Contractors (26 staff: 9 in the office, 17 in the field), modernization, simple, core workflow, 2027-03-02 to 2027-06-04.

The Access estimator Calloway has bid from since 1998 saves one person's work over another's, and a bid nearly goes out $11,300 low. The office manager signs up for a free account and writes what a replacement must do on one shared page with the senior estimator and a project manager. The three-seat limit keeps the owner off the page. She asks neon1 for help, the account becomes a client, and the owner buys a requirements pack.

Replay: 150 events, 146 calls. 139 native, 0 workaround, 7 gap, 4 outside 1NEON. 1 access event missing.

Access records: 1. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Wendy Szymanski, Office manager and estimating coordinator | admin | sponsor, tech_contact | Office desktop, Monday to Friday 7:30 to 4:00, lunch at her desk around 12. The only person who can open the old estimator file when it complains. Writes whole polite sentences and hates being told it should be easy. Out Apr 19 to 23 for her sister's wedding. |
| Gus Ferreira, Senior estimator | editor | stakeholder | In the office Monday and Wednesday mornings, on site walks Tuesday, Thursday and Friday with an iPad and a clipboard. 31 years of bids. Writes short and flat, rarely a capital letter, and trusts paper. Out May 17 to 21 at Lake Erie. |
| Thea Brandvold, Project manager | editor | stakeholder | On a site by 6:30 most days, reads her phone in the truck before that and writes comments from her laptop after 7 pm. Wants numbers by trade. |
| Rodney Calloway, President | admin | decision_maker | Prints his email and reads the paper in the truck. Calls Wendy instead of typing. Only comes onto 1NEON once the account is a client. Approves any bid over $250,000 and any spend that is more than a truck payment. |
| Karl Voss, Retired contractor who wrote the estimator | outside 1NEON | records | Lives in Naples, Florida. Returns calls after dinner and remembers the 1997 form better than the 2009 macros. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Answers a free account's chat on weekday evenings from his own laptop. Says plainly what a limit is and what the ways around it cost. |

## Sources

- **S1** [Konverge Digital Solutions, case study](https://www.konverge.com/our-work/case-study-duron/) (small)
  1. "No centralized, modern platform for project estimates"
  2. "Limited support for multiple users and data integrity"
  3. "replace its legacy estimator with a fully web-based solution"
  4. "Admin and estimator user roles for secure data entry and management."
  5. "Generate field work orders and summaries in PDF or CSV formats"
  6. "Data validation and change tracking"
  7. "Increased efficiency and accuracy in project estimates"
  8. "built in Microsoft Access 1997"
  9. "Manage rate libraries and reusable assemblies"

## Log

### Tue, Mar 2, 2027

- 8:14 AM Wendy Szymanski: Monday afternoon Gus and Wendy saved the same job in the Access estimator and the Larkin Hall bid came out $11,300 low. Wendy looks for something better before the 10 o'clock estimating meeting. `POST /auth/signup` "Wendy Szymanski" [S1:8]
- 8:19 AM Wendy Szymanski: `GET /me`
- 8:36 AM Wendy Szymanski: `POST /t/{org}/projects` "Replace the 1997 estimator" [S1:1]
- 9:02 AM Wendy Szymanski: She writes the read-me before the meeting so Gus and Thea can see what she is asking for. `POST /t/{org}/projects/{project:est}/pages/main/sync` "Replace the 1997 estimator: read me first Every estimate Calloway has bid since 1998 was built in one Access file on the S: drive, estimator.mdb, written by ..." **(gap)** not recorded: page.updated. [S1:8]
- 9:44 AM Wendy Szymanski: `POST /t/{org}/docs` "estimator-main-form.png"
- 9:44 AM Wendy Szymanski: `POST /t/{org}/docs/{doc:form}/done?p={project:est}`
- 10:12 AM Wendy Szymanski: `POST /t/{org}/docs` "workorder-stbrendan-parapet.pdf" [S1:5]
- 10:12 AM Wendy Szymanski: `POST /t/{org}/docs/{doc:wo}/done?p={project:est}`
- 10:30 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Larkin Hall Rev 2 saved over, total $11,300 low" [S1:2]
- 10:41 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "estimator.mdb on the S: drive, 61 MB, form from 1997, macros from 2009" [S1:8]
- 10:55 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Who touches an estimate between Gus's first walk and a signed contract?"
- 11:08 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "The 2009 macros do things nobody remembers" [S1:2]
- 7:21 PM Pradeep Tathineni: Pradeep reads the new sign-up after his own day and answers in the chat hours a free account gets, about 7:20 in the evening. `POST /t/{org}/chat` "Hi Wendy, Pradeep at neon1. The account is free and stays free: three people, 50 open items in a project, 10 files. The Larkin Hall item is the clearest thin..."

### Wed, Mar 3, 2027

- 7:47 AM Wendy Szymanski: Wednesday, 7:48. Gus is in the office until noon and Thea is on a roof tomorrow, so the invitations go out before the meeting. `GET /me`
- 7:55 AM Wendy Szymanski: `POST /t/{org}/members/invite` [S1:4]
- 8:07 AM Wendy Szymanski: She wants neon1 to see the real file, not a screenshot, so she tries to attach a copy of estimator.mdb itself. `POST /t/{org}/docs` "estimator-copy-0301.mdb" **(gap)** expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files..
- 8:09 AM Wendy Szymanski: `GET /t/{org}/chat`
- 8:12 AM Wendy Szymanski: `POST /t/{org}/chat` "I tried to attach a copy of estimator.mdb and it says that kind of file isn't allowed. Is there another way to get the real file to you, or do I just send sc..."
- 8:48 AM Gus Ferreira: Gus opens the invitation on the estimating desktop between calls with the brick supplier. `GET /me`
- 9:10 AM Gus Ferreira: `POST /t/{org}/projects/{project:est}/items/{item:larkin}/comments` "i had rev 2 open since friday on the second monitor. wendy saved her copy of the job number over mine monday and the program said nothing. caught it because ..." [S1:2]
- 9:18 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items/{item:larkin}/comments` "I put the 4,200 sf of tuck-pointing back from your paper and the bid went out Tuesday at the right number. I only know that because you keep paper. What woul..."
- 6:22 PM Pradeep Tathineni: `POST /t/{org}/chat` "Free accounts take PDFs, pictures, text, CSV and Word, Excel or PowerPoint files, not database files, and I wouldn't ask for the real one yet anyway. The mai..."

### Thu, Mar 4, 2027

- 6:21 AM Thea Brandvold: Thea reads the invitation on her phone in the truck at 6:20, ten minutes before the crew meeting at Larkin Hall. `GET /me`
- 8:08 AM Wendy Szymanski: Pradeep suggested exporting the tables. She does it from the Access ribbon and checks the row count before sending. `POST /t/{org}/docs` "rate-library-export-2027.csv" [S1:9]
- 8:08 AM Wendy Szymanski: `POST /t/{org}/docs/{doc:rates}/done?p={project:est}`
- 8:20 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Rate library: 212 labor, material and equipment rates" [S1:9]
- 8:33 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "38 assemblies, and a second copy of them in Gus's spreadsheet" [S1:9]
- 7:41 PM Thea Brandvold: Thea sits down with the laptop after dinner for the first time. `POST /t/{org}/projects/{project:est}/items/{item:larkin}/comments` "The work order the Larkin foreman got was printed off Rev 2, the low one. He started ordering mortar sand against it Monday. Somebody should check every work..." [S1:5]

### Fri, Mar 5, 2027

- 8:44 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items/{item:larkin}/comments` "I pulled the Larkin work order out of the truck folder myself Tuesday and reprinted it. About the other jobs, I can't tell you, and neither can the program, ..."
- 9:12 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Two roles: an admin who owns rates, estimators who build bids" [S1:4]
- 9:21 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Gus and I can both be in the same bid and neither erases the other" [S1:2]
- 9:33 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Every changed quantity or rate shows who, when, and from what to what" [S1:6]
- 9:46 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Numbers are checked as they are typed" [S1:6]

### Mon, Mar 8, 2027

- 7:58 AM Wendy Szymanski: Monday morning with Gus in until noon. She lines up three small jobs that will show how big this really is. `GET /me`
- 8:06 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Count last year's bids, wins, and jobs over $250,000"
- 8:14 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Write down the ten assemblies Gus prices from every week"
- 8:21 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Collect the last three work orders a foreman actually used" [S1:5]
- 10:02 AM Gus Ferreira: Gus is still at the desk at 10 before he drives out to the Fifth Avenue walk. `GET /me`
- 10:10 AM Gus Ferreira: `POST /t/{org}/projects/{project:est}/items/{item:ten}/comments` "the 31st is a long way off. i need them on paper before wednesday's meeting anyway and i can do it wednesday morning. whoever put the date on this can change..."
- 10:20 AM Wendy Szymanski: The 31st was a slip; she meant the 10th. `PATCH /t/{org}/projects/{project:est}/items/{item:ten}`

### Tue, Mar 9, 2027

- 7:28 PM Thea Brandvold: `POST /t/{org}/projects/{project:est}/items/{item:wos}/comments` "I have two of the three. The third was a kitchen addition whose work order went out by text because Access crashed that morning, so there is no printout to s..." [S1:5]

### Wed, Mar 10, 2027

- 7:41 AM Gus Ferreira: Wednesday is his office morning, the one he keeps for the estimating meeting. `GET /me`
- 7:55 AM Gus Ferreira: `POST /t/{org}/docs` "gus-assemblies.xlsx" [S1:9]
- 7:55 AM Gus Ferreira: `POST /t/{org}/docs/{doc:gusx}/done?p={project:est}`
- 8:12 AM Gus Ferreira: He types his own section into the page the way he would write it on the back of an envelope. `POST /t/{org}/projects/{project:est}/pages/main/sync` "Replace the 1997 estimator: read me first Every estimate Calloway has bid since 1998 was built in one Access file on the S: drive, estimator.mdb, written by ..." **(gap)** not recorded: page.updated.
- 8:35 AM Gus Ferreira: `POST /t/{org}/projects/{project:est}/items` "A rate has a year and a start date, and public jobs use the prevailing table" [S1:9]
- 8:44 AM Gus Ferreira: `POST /t/{org}/projects/{project:est}/items` "Alternates print as separate add and deduct totals"
- 8:58 AM Gus Ferreira: `POST /t/{org}/projects/{project:est}/items/{item:assemblies}/comments` "my 38 are in the spreadsheet i just put up. the access copy is out of date on about nine of them, mostly mortar and sand prices. whichever one wins, the new ..." [S1:9]
- 9:06 AM Gus Ferreira: He grabs the first rates file he finds in his own documents folder, which turns out to be three years old. `POST /t/{org}/docs` "rates-2019.csv"
- 9:06 AM Gus Ferreira: `POST /t/{org}/docs/{doc:old}/done?p={project:est}`
- 9:21 AM Gus Ferreira: `PATCH /t/{org}/projects/{project:est}/items/{item:ten}` "Repoint brick, per sf. Tuck-point mortar joints, per lf. Replace cracked brick, each. Parapet rebuild, per lf. Helical tie, each. Sealant joint, per lf. Clea..."

### Thu, Mar 11, 2027

- 8:02 AM Wendy Szymanski: Thursday, early. She opens the page before her coffee is cold to see what Gus left on Wednesday. `GET /me`
- 8:09 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items/{item:assemblies}/comments` "Gus, the CSV you added yesterday is the 2019 rate table, not this year's. I will leave it up until you are back in the office so you know which one I mean."
- 8:20 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Bids keep going out every week through June" [S1:7]
- 8:31 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Prevailing wage rates change on July 1 and some bids straddle the date"

### Fri, Mar 12, 2027

- 9:48 AM Wendy Szymanski: `GET /me`
- 9:55 AM Wendy Szymanski: `PATCH /t/{org}/projects/{project:est}/items/{item:count}` "From the bid log: 63 bids in 2026, 21 won, 11 of the 63 over $250,000. Spring is the busy part: 40 of the 63 were due between March and June." [S1:7]

### Mon, Mar 15, 2027

- 8:37 AM Gus Ferreira: Monday, back at the desk before the supplier's truck comes. `GET /me`
- 8:45 AM Gus Ferreira: `DELETE /t/{org}/docs/{doc:old}?p={project:est}`
- 8:52 AM Gus Ferreira: `POST /t/{org}/projects/{project:est}/items/{item:macros}/comments` "karl did the burden thing in a macro. when the rate changed in 2018 it took him two days and he flew up to do it, so it is not on any screen. that is the one..." [S1:2]

### Tue, Mar 16, 2027

- 4:40 PM Rodney Calloway: Wendy leaves a printout of the page on Rodney's desk. He reads it in the truck and tells her at the end of the day: nothing new unless it costs less than a truck payment and fixes Larkin.

### Wed, Mar 17, 2027

- 9:31 AM Wendy Szymanski: `GET /me`
- 9:40 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Years of corrupt-index repairs may have left bad numbers in old estimates"
- 10:02 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Gus decides it is not worth learning and keeps his spreadsheet"

### Mon, Mar 22, 2027

- 10:48 AM Gus Ferreira: Gus, in for the morning and heading to the school walk, answers Wendy's question from two weeks ago. `POST /t/{org}/projects/{project:est}/items/{item:touch}/comments` "you missed the architect. on public work they want a rate breakdown by trade in their own format, and that is a seventh report nobody has written down. last ..."
- 10:55 AM Wendy Szymanski: `GET /me`
- 11:03 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Rate breakdown by trade for public work, in the architect's format" [S1:5]

### Thu, Mar 25, 2027

- 7:12 PM Thea Brandvold: Thursday night, after a long day on the Larkin scaffold, Thea finally sits down with the page. `GET /me`
- 7:38 PM Thea Brandvold: `POST /t/{org}/projects/{project:est}/pages/main/sync` "Replace the 1997 estimator: read me first Every estimate Calloway has bid since 1998 was built in one Access file on the S: drive, estimator.mdb, written by ..." **(gap)** not recorded: page.updated. [S1:5]
- 7:52 PM Thea Brandvold: `POST /t/{org}/projects/{project:est}/items` "Work orders print one page per elevation, big enough for a truck dashboard" [S1:5]
- 8:03 PM Thea Brandvold: `POST /t/{org}/projects/{project:est}/items` "Hours budgeted by trade on every work order" [S1:5]
- 8:15 PM Thea Brandvold: `POST /t/{org}/projects/{project:est}/items` "A work order never shows markup, overhead or profit"

### Fri, Mar 26, 2027

- 9:36 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "A won bid exports to a CSV Marcy can import into QuickBooks" [S1:5]

### Thu, Apr 1, 2027

- 7:34 PM Karl Voss: Karl calls Wendy back from Naples after dinner. The burden macro multiplies by 1.41, adds 3 percent for scaffold past four drops, and rounds each line up to five dollars. He never told anyone. [S1:8]

### Fri, Apr 2, 2027

- 9:15 AM Wendy Szymanski: Good Friday, and the office is open. She writes down what Karl said while it is still in her notebook. `GET /me`
- 9:24 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items/{item:macros}/comments` "Karl called last night. Three things in the macros: burden at 1.41, a 3 percent scaffold charge past four drops, and every line rounded up to the next five d..." [S1:2]
- 9:41 AM Wendy Szymanski: `PATCH /t/{org}/projects/{project:est}/items/{item:macros}`

### Mon, Apr 5, 2027

- 9:44 AM Wendy Szymanski: `GET /me`
- 9:52 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Burden, rounding and the scaffold charge are settings an admin can read" [S1:6]

### Wed, Apr 7, 2027

- 8:44 AM Gus Ferreira: Wednesday morning at the desk, a bid for a church due Friday waiting under his coffee. `GET /me`
- 8:58 AM Gus Ferreira: `POST /t/{org}/projects/{project:est}/items/{item:settings}/comments` "the five dollar round up is why our bids always look tidy and why i never have to explain a total. keep it, but let me turn it off for a public bid where the..."
- 10:58 AM Wendy Szymanski: `GET /me`
- 11:05 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "Index corrupt on the Fifth Avenue bid, seventh repair since 2022" [S1:2]
- 11:30 AM Wendy Szymanski: `PATCH /t/{org}/projects/{project:est}/items/{item:badrows}` [S1:2]

### Mon, Apr 12, 2027

- 9:10 AM Wendy Szymanski: Rodney asked on Friday to see the page on his phone, not on paper. She goes to give him a seat. `POST /t/{org}/members/invite` **(gap)** expected 201, got 403: A free account is full at 3 people. Deactivate someone to make room..
- 9:15 AM Wendy Szymanski: `GET /t/{org}/chat`
- 9:18 AM Wendy Szymanski: `POST /t/{org}/chat` "I tried to add Rodney, our president, just to read the page, and it says a free account is full at 3 people. He is the one who has to say yes to anything we ..."
- 7:35 PM Pradeep Tathineni: `POST /t/{org}/chat` "The limit is three people, and you're three. Removing Gus or Thea to seat Rodney would lose the two who know the most, so I wouldn't. Print the page for him ..."

### Fri, Apr 16, 2027

- 8:55 AM Wendy Szymanski: `GET /me`
- 9:02 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "What has to come across from the old file, and what can stay behind?"
- 9:31 AM Gus Ferreira: Friday morning in the trailer at the Fifth Avenue site, on the iPad with the sun on the screen. `POST /t/{org}/projects/{project:est}/items/{item:migrate}/comments` "keep seven years. the surety company asked for a 2019 bid last fall and it took wendy a whole day to find it. anything older can stay in the old file read only."
- 10:20 AM Wendy Szymanski: `POST /t/{org}/events` "Wendy out: sister's wedding"
- 10:48 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "April 16: 12 requirements, 2 constraints, 3 risks, and Rodney is not on the page"

### Wed, Apr 21, 2027

- 8:52 AM Gus Ferreira: Wendy is away. Gus is in the office on a Wednesday with nobody to ask which version of the file is current. `POST /t/{org}/projects/{project:est}/items/{item:season}/comments` "the old file stays on the s drive until june 30 and i do not care how nice the new one is. i am not bidding out of anything i have not priced a real job in f..."

### Mon, Apr 26, 2027

- 8:48 AM Wendy Szymanski: Back from the wedding. The first thing on her desk is a bid log with Gus's handwriting in the margins. `GET /me`
- 9:05 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/pages/main/sync` "Replace the 1997 estimator: read me first Every estimate Calloway has bid since 1998 was built in one Access file on the S: drive, estimator.mdb, written by ..." **(gap)** not recorded: page.updated.
- 9:30 AM Wendy Szymanski: `GET /t/{org}/projects/{project:est}`
- 9:41 AM Wendy Szymanski: `GET /t/{org}/chat`

### Tue, Apr 27, 2027

- 9:21 AM Wendy Szymanski: She has read Home's Next step card twice. It will email neon1 half an hour after her last change. `PUT /t/{org}/requests/assessment`
- 10:02 AM 1NEON: Thirty minutes pass with no edit, so the request goes to neon1. `JOB requests`
- 7:25 PM Pradeep Tathineni: Pradeep reads the assessment request that evening, then the page, then the CSV exports and the macro list. `POST /t/{org}/chat` "I've read the page, the form screenshot and the macro list, and the three rate CSVs. I'll write up two or three options and have them on the page by Thursday..."

### Wed, Apr 28, 2027

- 9:07 AM Wendy Szymanski: `GET /t/{org}/chat`
- 9:11 AM Wendy Szymanski: `POST /t/{org}/chat` "Whatever makes sure Larkin Hall cannot happen again, and a number he can say yes to without needing to understand it. He asked me at the printer yesterday wh..."

### Thu, Apr 29, 2027

- 6:50 PM Pradeep Tathineni: Options are neon1's to write, so Pradeep sets the three paths side by side on the page where Wendy and Gus already read. `POST /t/{org}/projects/{project:est}/items` "A: keep the Access file, move its tables to a shared database" [S1:3]
- 7:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/items` "B: a web estimator that does what yours does, with the checks yours lacks" [S1:3]
- 7:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/items` "C: a boxed estimating package for four seats" [S1:1]
- 7:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/items/{item:optb}/comments` "I would not start with the build. A fixed-estimate requirements pack of 12 to 16 hours turns your 12 requirements into a screen list, a data map for the old ..."

### Fri, Apr 30, 2027

- 9:15 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items/{item:optc}/comments` "I sat through one of those package demos two years ago and it did not know what a drop of scaffold was. Gus left the room. If Rodney wants to rent instead, I..."

### Mon, May 3, 2027

- 9:03 AM Gus Ferreira: Monday in the office before the supplier call, the printed options on his desk from Wendy. `POST /t/{org}/projects/{project:est}/items/{item:optb}/comments` "b is the only one that lets me keep my own assemblies. fine by me if the first thing built is the bid sheet and the alternates and the work order comes second."
- 7:40 PM Thea Brandvold: `POST /t/{org}/projects/{project:est}/items/{item:opta}/comments` "A leaves the work order exactly as it is, and the work order is the thing I live with. I would not choose it even if it were free."

### Wed, May 5, 2027

- 3:10 PM Rodney Calloway: Rodney reads the options in the truck and tells Wendy to book a call: he will not spend $20,000 on a list, but he might spend $1,500 to find out what the list costs.
- 3:42 PM Wendy Szymanski: `POST /t/{org}/requests`

### Thu, May 6, 2027

- 7:08 PM Pradeep Tathineni: `POST /t/{org}/chat` "Friday at 10 works. I'll call Wendy's desk line and she can put Rodney on speaker. I'll bring the 12 to 16 hours written out so he can see where each one goes."

### Fri, May 7, 2027

- 10:00 AM Pradeep Tathineni: The call runs 35 minutes with Rodney on speaker. He asks who owns the code and what happens if Pradeep is out, then says yes to the pack and no to the build until he sees the number.
- 5:55 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/members/invite`

### Mon, May 10, 2027

- 4:25 PM Rodney Calloway: Wendy forwarded the invitation Friday. Rodney opens it Monday afternoon from the truck, on his phone, the first time he has seen the page on a screen. `GET /me`
- 5:34 PM Pradeep Tathineni: Rodney said yes to the pack and no to the build, so Pradeep writes the pack as its own option with the hours written out against the pieces. `POST /t/{org}/projects/{project:est}/items` "D: requirements pack for the new estimator" [S1:7]
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/proposals`

### Tue, May 11, 2027

- 8:58 AM Rodney Calloway: `GET /t/{org}/agreement`
- 9:20 AM Rodney Calloway: Wendy stands beside his desk while Rodney types his name on the agreement, his thumbs slow, reading each line aloud. `POST /t/{org}/agreement/sign`
- 9:31 AM Rodney Calloway: `POST /t/{org}/projects/{project:est}/items/{item:pack}/approve`
- 9:48 AM Pradeep Tathineni: Pradeep sees Rodney's approval come in and moves the project out of Needs, so the hours he logs have a lane to land in. `POST /t/{org}/projects/{project:est}/move`
- 10:02 AM Wendy Szymanski: Rodney signed between two phone calls. Wendy checks the page from her desk before lunch. `GET /me`
- 10:09 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items/{item:pack}/comments` "Gus is out the 17th through the 21st at Lake Erie, so anything you need from him has to happen this week or the week after. Karl said Wednesday evenings are ..."
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/items/{item:dated}/comments` "Gus, for a bid priced in May for work in August, which date picks the rate: the bid date, the start of the job, or each line's own date? And what does a line..."

### Wed, May 12, 2027

- 8:52 AM Gus Ferreira: Wednesday, in the office, the supplier's truck late. `GET /me`
- 9:04 AM Gus Ferreira: `POST /t/{org}/projects/{project:est}/items/{item:dated}/comments` "start of the scope picks the rate. a line that crosses july 1 splits at the day and thea tells you the day from her schedule. never the bid date, the bid dat..."
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/items` "Form screenshot, three CSV exports and the macro list read; 14 tables and 211 fields listed"
- 8:41 PM Pradeep Tathineni: Karl takes the call after dinner, Wendy at her kitchen table, Pradeep on his laptop. Going down the macro list, he remembers one more rule: a cleaning line under 500 sf prices as 500 sf. `POST /t/{org}/projects/{project:est}/items` "Call with Karl Voss and Wendy: macro list checked, the 500 sf cleaning minimum found" [S1:8]

### Thu, May 13, 2027

- 9:04 AM Wendy Szymanski: `GET /me`
- 9:10 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items` "A cleaning line under 500 sf prices as 500 sf, and the screen says so" [S1:6]

### Fri, May 14, 2027

- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/items` "Rate dating rules and the settings screen drafted from Gus's answer and Karl's four rules"

### Wed, May 19, 2027

- 5:48 PM Pradeep Tathineni: Gus is at the lake and Wendy is covering the phones, so Pradeep spends the quiet week on the screen list and the data map alone. `POST /t/{org}/projects/{project:est}/items` "Screen list for seven screens, and the data map for the old file: tables to new records, seven-year cut, ten spot checks"

### Thu, May 20, 2027

- 7:16 PM Thea Brandvold: Pradeep emailed Wendy the draft screen list on Wednesday. Thea reads her copy on Thursday night at the kitchen table, phone propped on the fruit bowl. `POST /t/{org}/projects/{project:est}/items/{item:wopage}/comments` "The work order screen is right except it takes crew size from the bid. Foremen set their own crew on Monday morning, so that line needs to be editable by me ..." [S1:5]

### Mon, May 24, 2027

- 9:12 AM Gus Ferreira: Back from Lake Erie and tan. First thing Monday is the printed screen list. `POST /t/{org}/projects/{project:est}/items/{item:alts}/comments` "the bid screen has alternates in the right place. one thing, give me a button for a deduct that is a percentage of the base, because half the schools ask for..."
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/items` "Build-versus-buy comparison, Gus's percentage deduct and Thea's crew-size edit added to the screen list"

### Tue, May 25, 2027

- 1:05 PM Pradeep Tathineni: `POST /t/{org}/docs` "requirements-pack-v1.pdf"
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:pack}/done?p={project:est}`
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/items` "Requirements pack: screens, data map, and a firm number for the build"
- 1:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:est}/items/{item:handover}`
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/handover`

### Thu, May 27, 2027

- 4:44 PM Rodney Calloway: Rodney reads the pack on paper in the truck, circles the build price twice, and tells Wendy he is satisfied with what it was supposed to be. `POST /t/{org}/projects/{project:est}/handover/accept` [S1:7]

### Fri, May 28, 2027

- 1:16 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:est}`
- 1:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:est}/invoices/{invoice:final}` **(gap)** not recorded: invoice.updated.
- 1:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/invoices/{invoice:final}/issue`

### Wed, Jun 2, 2027

- 3:08 PM Pradeep Tathineni: Monday was Memorial Day. Marcy at the bookkeeper's cut the check on Tuesday and Rodney's driver brought it by Wednesday. `POST /t/{org}/projects/{project:est}/invoices/{invoice:final}/payments`
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:est}/move`

### Thu, Jun 3, 2027

- 9:18 AM Wendy Szymanski: `GET /me`
- 9:25 AM Wendy Szymanski: `POST /t/{org}/projects/{project:est}/items/{item:handover}/comments` "Rodney says to ask for the build date in the week of July 12, once the new prevailing sheets are in and Gus has priced two real jobs on paper against the pac..."
