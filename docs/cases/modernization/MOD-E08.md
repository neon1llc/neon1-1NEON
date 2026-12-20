# MOD-E08: Twenty-two years of member dues leave Oracle Forms in four pieces, and the renewal season will not wait

Mid-Continent Radiologic Technologists Society (14 staff, 6,300 members, 11 state chapters, Omaha NE office), modernization, very involved, full workflow, 2027-02-01 to 2028-03-10.

A professional society in Omaha runs members, dues, continuing-education credits, insurance enrollment and its books on an Oracle Forms system from 2005 that costs $41,800 a year to keep supported. The finance director, membership manager, treasurer and a retired contract developer each own a piece. Pradeep reverse engineers it, then moves finance, integrations and members in turn, through a surgery, a wrong upload of member data, a duplicate renewal run and a support renewal deadline.

Replay: 553 events, 536 calls; 524 native, 6 workaround, 7 gap, 16 outside 1NEON; 15 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Marguerite Oyelaran, Executive Director | admin | sponsor, decision_maker | Phone first, in the Omaha office Tuesday to Thursday, visits chapters the first week of most months, at the April convention April 12 to 16, on leave August 16 to 20 |
| Calvin Brandt, Director of Finance | editor | stakeholder, approver, user | Reads at 7 am, closes the books in the first six business days of every month and takes no meetings then, fiscal year runs July to June |
| Joy Nakagawa, Membership Services Manager | editor | stakeholder, approver, user | 8 to 4:30 with four staff on the phone lines, no changes during renewal season from October 15 to January 15, out the week of November 22 |
| Hollis Weatherby, Board Treasurer (volunteer, CPA) | editor | approver, stakeholder | Evenings and Saturday mornings around a day job at a regional accounting firm, unavailable March 15 to April 15 for tax season |
| Teodora Lindqvist, Contract Developer, retired from the vendor that wrote the system | editor | tech_contact, sme | Twelve paid hours a month from Duluth, Tuesday and Thursday mornings only, hip surgery June 28 to July 23 |
| Brent Kowalczyk, IT Coordinator | editor | tech_contact, user | The society's only IT person, also answers the help desk, works 7:30 to 4 and leaves his phone off after hours |
| Anika Rao, Continuing Education and Credentials Coordinator | editor | stakeholder, user | Drowning in April convention registrations and the December credit audit, part time on Fridays in summer |
| Gerald Maddox, Group liability insurance broker | outside 1NEON | vendor | Takes enrollment files by the 5th of each month and answers within two days |
| Denise Koehler, Treasury Management Officer, the society's bank | outside 1NEON | vendor | Handles the lockbox and card gateway setup, answers by the next business day |
| Marcus Bellweather, Audit partner, outside CPA firm | outside 1NEON | auditor | Fieldwork in late August, replies in batches on Fridays |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [ARC Business Solutions, case study](https://arcbus.com/case-studies/case-study---legacy-application-modernization) (large)
  1. "a not-for-profit professional association"
  2. "critical member services and financial processes"
  3. "The platform incurred significant licensing and support costs"
  4. "Requirements were established and refined through ongoing collaboration with business units and subject matter experts"
  5. "Reverse engineering requirements from application screens, source code, and data is considerably more time-consuming"
  6. "Business participation and availability are critical."
  7. "Legacy-system SME availability should be treated as a key project dependency."
  8. "Early estimates should be treated as forecasts rather than commitments."
  9. "Automated testing requires deliberate investment but delivers long-term value."

## Log

### Mon, Feb 1, 2027

- 9:12 AM Marguerite Oyelaran: Marguerite finishes the board packet and emails neon1 from the Omaha office after the treasurer, Hollis, suggests an outside engineer before the next support renewal. [S1:1]
- 10:48 AM Pradeep Tathineni: `GET /me`
- 11:31 AM Pradeep Tathineni: A twenty-five minute call with Marguerite. She wants to know what an assessment costs before the March board meeting. Pradeep sets up a project page while she talks. `POST /orgs` "Mid-Continent Radiologic Technologists Society"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects` "Retire the 2005 member and accounting system, one piece at a time" [S1:2]

### Tue, Feb 2, 2027

- 8:22 AM Marguerite Oyelaran: Marguerite opens the invitation on her phone at the Tuesday office huddle. `GET /me`
- 8:25 AM Marguerite Oyelaran: `GET /t/{org}/projects/{project:main}`
- 8:51 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items` "Our member records and our books run on a program only one retired woman understands" [S1:2]
- 9:08 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The board set aside $6,500 for an assessment, and no more than that until they see what it finds. I would rather you stopped at the number than went over it."
- 4:14 PM Calvin Brandt: Calvin opens his invitation at 4:15 after the January close, ahead of the 1099 run. `GET /me`
- 4:19 PM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The Oracle support and database licence renews every December 1 at $41,800. That is eleven percent of what we collect in dues, and it buys us a phone number ..." [S1:3]

### Wed, Feb 3, 2027

- 9:33 AM Joy Nakagawa: Joy sits down with her coffee before the phones open and finally reads the invitation. `GET /me`
- 9:41 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Renewals are my whole fall. If the new thing changes how a late fee is worked out or how a chapter rebate is shown, my team learns it from angry members. I w..." [S1:2]
- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The member and accounting system: Oracle Forms 10g screens over an Oracle 11g database"
- 12:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Oracle support and database licence, renews December 1 at $41,800" [S1:3]
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Intake calls with Marguerite, Calvin and Joy, set up the page, read the old vendor manual"

### Thu, Feb 4, 2027

- 8:12 AM Brent Kowalczyk: Brent opens the invitation at his desk right after unlocking the closet server room. `GET /me`
- 8:17 AM Brent Kowalczyk: `GET /t/{org}/projects/{project:main}/items/{item:asys}/comments`
- 8:29 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:asys}/comments` "There is a nightly export job on the server I did not set up and have never opened. The server is a 2012 Dell with one of two disks already flagged by the co..."
- 9:03 AM Teodora Lindqvist: Teodora signs in from Duluth on Thursday, her paid morning, with the old design binder open on the kitchen table. `GET /me`
- 9:14 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:asys}/comments` "I wrote the dues and ledger posting forms myself in 2006. I can give you twelve paid hours a month, Tuesday and Thursday mornings. In the afternoon I am look..." [S1:7]
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The only person who can read the posting forms has twelve hours a month" [S1:7]
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What does each department actually do in the system in a normal week?" [S1:4]
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The database structure, the Forms source modules and one sample of every file that leaves the system" [S1:5]

### Fri, Feb 5, 2027

- 8:47 AM Calvin Brandt: `GET /me`
- 8:58 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Finance posts dues receipts and the bank file every morning, runs the trial balance on the fifth business day, and exports the ledger to Excel because the Fo..." [S1:4]
- 9:41 AM Joy Nakagawa: `GET /me`
- 9:50 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "My team looks members up by licence number, changes chapters, takes card payments over the phone and prints receipts. A lapsed member has a grace window that..." [S1:4]

### Mon, Feb 8, 2027

- 9:22 AM Brent Kowalczyk: `GET /me`
- 9:36 AM Brent Kowalczyk: Brent dumps the Oracle schema with the export tool from the server closet, scrubs nothing because it holds no rows, and uploads the script. `POST /t/{org}/docs` "schema-structure-only.sql" [S1:5]
- 9:36 AM Brent Kowalczyk: `POST /t/{org}/docs/{doc:schema}/done?p={project:main}`
- 9:44 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Schema is up: 412 tables, 37 PL/SQL packages. The Forms source is on a shared drive the vendor left and I cannot open the .fmb files without their licence. T..."

### Tue, Feb 9, 2027

- 10:05 AM Teodora Lindqvist: `GET /me`
- 10:18 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "I still have the Forms Builder on my old laptop and I can open the .fmb files there and export them as XML. It will take two of my mornings. The rebate logic..." [S1:5]
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read the schema, mapped 412 tables to six modules, listed the 37 packages Teodora needs to explain" [S1:5]

### Wed, Feb 10, 2027

- 9:10 AM Pradeep Tathineni: Anika asked Joy how she can get on the project page; Hollis asked Marguerite the same after the board finance call. `POST /t/{org}/members/invite`

### Thu, Feb 11, 2027

- 9:38 AM Teodora Lindqvist: `GET /me`
- 9:49 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Three rules that are in no screen. A lapsed member keeps benefits 45 days. Late fees step from $15 to $30 at day 31. A chapter gets $6 back per paid member, ..." [S1:5]
- 10:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}/items/{item:disc1}/comments` [S1:4]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Teodora, can you point me at where the $6 lookup is read? I will check it against last year's chapter report before I trust it." [S1:5]
- 10:48 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "PKG_DUES_POST, procedure CHAPTER_REBATE, line 410 or so. It reads a table called CHAPTER_RATE_HIST that nobody has edited since 2016, so I believe the $6 is ..."

### Fri, Feb 12, 2027

- 9:27 AM Anika Rao: Anika joins between convention registration calls. `GET /me`
- 9:36 AM Anika Rao: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "I record CE credits by hand from the state board's monthly spreadsheet, then the system adds them to each member's transcript overnight. In December I run th..." [S1:4]

### Sat, Feb 13, 2027

- 9:02 AM Hollis Weatherby: Hollis opens the invitation Saturday morning with his weekend coffee. `GET /me`
- 9:09 AM Hollis Weatherby: `GET /t/{org}/projects/{project:main}`
- 9:21 AM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:alic}/comments` "The board will want to see the cost of doing this next to the $41,800 we stop paying. Please show it as a three-year number, not a monthly one." [S1:3]

### Tue, Feb 16, 2027

- 11:41 AM Pradeep Tathineni: `GET /me`
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Teodora's first call: package walk through PKG_DUES_POST and the ledger journal procedures" [S1:5]
- 11:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fr1}`

### Wed, Feb 17, 2027

- 10:11 AM Teodora Lindqvist: Teodora exports the Forms modules from her old laptop and mails Brent a zip she cannot attach here; he strips the config files before uploading. [S1:5]

### Thu, Feb 18, 2027

- 9:20 AM Brent Kowalczyk: `GET /me`
- 9:34 AM Brent Kowalczyk: `POST /t/{org}/docs` "forms-modules-as-xml.zip" [S1:5]
- 9:34 AM Brent Kowalczyk: `POST /t/{org}/docs/{doc:forms}/done?p={project:main}`
- 9:41 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "The modules are up as XML. I left out the environment folder because it has the database password in a text file, which I have now asked the vendor's old con..."
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A database password sits in a plain text file in the code folder"
- 12:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fr1}` [S1:5]

### Tue, Feb 23, 2027

- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Traced a paid dues receipt from the Membership form through posting to the ledger, then three more by hand" [S1:5]
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A lapsed member keeps benefits for 45 days and the late fee steps from $15 to $30 on day 31" [S1:5]
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The chapter rebate of $6 per paid member is worked out on the October 1 chapter code" [S1:5]

### Wed, Feb 24, 2027

- 10:03 AM Calvin Brandt: `GET /me`
- 10:15 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items` "The auditor must be able to see twenty-two years of ledger history and who posted each entry" [S1:4]
- 10:26 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items` "No finance cutover in the first six business days of a month"
- 11:05 AM Joy Nakagawa: `GET /me`
- 11:14 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items` "Nothing changes for members or my staff between October 15 and January 15" [S1:6]

### Thu, Feb 25, 2027

- 10:20 AM Anika Rao: `GET /me`
- 10:33 AM Anika Rao: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "The state board sends credits as a spreadsheet with a different column order each month. I fix it by eye before the import, and twice a year someone's 2.5 cr..." [S1:6]

### Fri, Feb 26, 2027

- 11:03 AM Pradeep Tathineni: `GET /me`
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read the CE credit and insurance packages, listed the four feeds in and out of the system" [S1:5]
- 11:19 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:disc1}`
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Mar 2, 2027

- 9:44 AM Teodora Lindqvist: `GET /me`
- 10:02 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:req1}/comments` "One more case. If a member dies, the spouse is billed nothing and the record is closed by hand with a code 9 that Joy's team knows. The package does not hand..." [S1:7]
- 11:15 AM Pradeep Tathineni: `GET /me`
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Business days to close the books each month"
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Days for Joy's team to run the October renewal batch and fix its errors"
- 11:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Annual Oracle support and licence cost" [S1:3]
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walked the nightly bank file and the lockbox format through to the cash receipts form with Teodora's notes"

### Wed, Mar 3, 2027

- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The four feeds that leave or enter the system"
- 11:10 AM Denise Koehler: Denise phones back: the lockbox file layout has not changed since 2014, but the bank is retiring that format in the first quarter of 2028 and wants a new file definition signed.

### Thu, Mar 4, 2027

- 9:30 AM Gerald Maddox: Gerald emails the enrollment file spec as a PDF. It wants SSN last four, birth date and licence number for every insured member, a reminder of how much personal data crosses this system.
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Insurance, bank and CE files carry birth dates, SSN fragments and licence numbers"
- 10:25 AM Brent Kowalczyk: `GET /me`
- 10:38 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:rpii}/comments` "Agreed on masked samples. I have been pulling real extracts to my desktop for the auditor every August, and I should stop doing that."

### Tue, Mar 9, 2027

- 11:02 AM Pradeep Tathineni: `GET /me`
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Compared Teodora's rules with six months of dues postings, found 11 receipts the rules do not explain" [S1:5]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Why do 11 dues receipts from last fall post to the wrong chapter?" [S1:5]

### Wed, Mar 10, 2027

- 10:01 AM Joy Nakagawa: `GET /me`
- 10:30 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Nine of the eleven are members who moved states in September and called to change chapters. Dolores told her staff to key the new chapter but leave the old c..." [S1:4]

### Thu, Mar 11, 2027

- 10:15 AM Teodora Lindqvist: `GET /me`
- 10:26 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "The other two are a typo in the 2019 chapter table that I never fixed. A chapter called Eastern Dakotas has two codes. Please do not copy that into the new s..." [S1:5]
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:disc2}`
- 8:48 PM Marguerite Oyelaran: The board meets Thursday evening. Marguerite tells them the assessment finishes in two weeks and the plan goes to the April 8 meeting. Hollis says he will be away for tax season until April 15.

### Fri, Mar 12, 2027

- 8:20 AM Marguerite Oyelaran: `GET /me`
- 8:26 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The board is fine with an options paper on April 8 but wants one thing clear first: what if you are not available in the middle. Please say how the work surv..."
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Fair question. Everything I learn goes on this page the day I learn it, the data stays in the society's own accounts, and each part ends with a written runbo..."

### Tue, Mar 16, 2027

- 11:42 AM Pradeep Tathineni: `GET /me`
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:8]
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sized the finance, member, integration and validation work from the form and package counts"

### Wed, Mar 17, 2027

- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Move the Oracle database and Forms to a cloud server as they are" [S1:8]
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Four parts: finance, integrations, member services, then validation" [S1:8]
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Buy an association management package and move the data into it"

### Thu, Mar 18, 2027

- 11:32 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I summed the four parts last night and my first total of $162,000 left out the validation week. It is $168,000: finance $52,000, integrations $34,000, member..."

### Tue, Mar 23, 2027

- 11:11 AM Calvin Brandt: `GET /me`
- 11:25 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The finance part has to include the 1099s and the grant tracking, or I keep a spreadsheet for both and nothing is saved. Is that in the $52,000?"
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The 1099s are in because the ledger package prints them. Grant tracking is in as fund codes on every entry, not a separate module. A real grant report is a c..."

### Wed, Mar 24, 2027

- 11:48 AM Joy Nakagawa: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 12:03 PM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I am fine with the timeline only if I can run a week of real members through the new screens before anything is switched. Staff first, then the 200 members w..." [S1:6]
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wrote the options paper, the three-year costs and the part-by-part schedule"

### Thu, Mar 25, 2027

- 10:20 AM Anika Rao: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Please check the convention. Registration is in the same database and I get 900 sign-ups in April. If anything moves before April 16 next year I am in trouble."
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Convention registration is not in any of the four parts and stays on the old screens until the 2028 convention is over. I will put that in the proposal as a ..."

### Mon, Mar 29, 2027

- 12:25 PM Pradeep Tathineni: `GET /me`
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:8]
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:8]

### Wed, Mar 31, 2027

- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:assess}/issue`

### Thu, Apr 1, 2027

- 10:18 AM Marguerite Oyelaran: `GET /me`
- 10:24 AM Marguerite Oyelaran: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 10:39 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I will take B to the board on April 8 as the choice. I need you to say plainly that $168,000 is not a promise for the member part, because that is what Holli..." [S1:8]
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Plainly: the finance, integration and validation figures are fixed. The $64,000 for member services assumes the rules list is complete, and I think it is abo..." [S1:8]

### Thu, Apr 8, 2027

- 8:55 PM Marguerite Oyelaran: The April 8 board meeting runs ninety minutes. They approve option B up to $168,000, subject to Hollis reading the proposal himself and the finance part being chosen by him and Calvin. [S1:8]

### Mon, Apr 12, 2027

- 9:03 AM Marguerite Oyelaran: Marguerite leaves for the convention in Kansas City. She will be on the exhibit floor until Friday and answers only text messages.

### Wed, Apr 14, 2027

- 11:20 AM Calvin Brandt: `GET /me`
- 11:28 AM Calvin Brandt: Calvin cuts the assessment check after the tax-deadline rush at the Omaha office is over. `GET /t/{org}/projects/{project:main}`

### Sat, Apr 17, 2027

- 9:35 AM Hollis Weatherby: `GET /me`
- 9:41 AM Hollis Weatherby: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 10:12 AM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I read it twice this morning. Three years on B is about $201,000 against $194,000 for A, so the money case is a wash until year four. What B buys is not depe..." [S1:8]
- 10:40 AM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Any change over $5,000 I want to see before Marguerite signs it. A line in her approval will do, I do not need to be sent the whole file."

### Tue, Apr 20, 2027

- 10:31 AM Marguerite Oyelaran: `GET /me`
- 10:42 AM Marguerite Oyelaran: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 11:05 AM Marguerite Oyelaran: `POST /t/{org}/agreement/sign`
- 11:11 AM Pradeep Tathineni: `GET /me`
- 11:12 AM Marguerite Oyelaran: `PATCH /t/{org}/projects/{project:main}`
- 11:24 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve` [S1:8]
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:assess}/payments`
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Mon, Apr 26, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Foundation and the rules book"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Finance"
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Integrations"
- 10:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Member services" **(gap)** expected 201, got 409: Overlaps Finance, Jun 1 to Jul 16. Pick dates after Jul 16..
- 10:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Member services" (workaround) Parts cannot overlap, so this part is filed under the go-live window and the build tasks carry their own June to September dates..
- 11:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Validation and handover"
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The rules book: every rule, where it came from, and a test for it"
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Finance live: ledger, history, dues posting, bank file, 1099s"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Four feeds as documented jobs with a way to see when one fails"
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Member services live: records, renewals, chapter rebates and CE transcripts"
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Validation report, five runbooks and the signed-off retirement of Oracle"
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Rules"
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Finance"
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Members"
- 12:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Integrations"
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/events` "Wednesday status: Pradeep, Marguerite, Calvin and Joy, 30 minutes"
- 12:18 PM Pradeep Tathineni: `POST /t/{org}/events` "Teodora's paid mornings: Tuesday and Thursday, 9 to 12" [S1:7]

### Tue, Apr 27, 2027

- 9:44 AM Brent Kowalczyk: `GET /me`
- 9:58 AM Pradeep Tathineni: Pradeep creates the first tasks for Brent and Calvin while Brent is still reading the Foundation page. `POST /t/{org}/projects/{project:main}/items` "Open the society's own cloud account with billing alerts"
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Make a masked copy of the member and ledger data for testing"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the rules book from the packages, Teodora's answers and Joy's examples" [S1:4]
- 10:34 AM Teodora Lindqvist: `GET /me`
- 10:47 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:trules}/comments` "I took this one and I will say now that I will not finish it in the month with my hours. I can do the dues and rebate rules in May. The ledger journal rules ..." [S1:7]
- 12:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trules}` **(gap)** expected 200, got 400: Choose someone who is in this organization..
- 12:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Explain the dues and rebate rules to Pradeep, one session per package"

### Wed, Apr 28, 2027

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Calvin and Hollis choose the ledger package in writing"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff: parts, deliverables, labels, calendar, first four tasks, the ledger shortlist"

### Tue, May 4, 2027

- 10:31 AM Teodora Lindqvist: `GET /me`
- 10:48 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:tteo}/comments` "Session one done. PKG_DUES_POST has 31 paths and Pradeep followed twelve of them with me. The dues-after-death rule and the student rate that converts six mo..." [S1:7]
- 11:40 AM Calvin Brandt: `GET /me`
- 11:52 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:sgled}/comments` "I want the nonprofit ledger at $6,000 a year. It does fund accounting without a consultant, prints the 1099s, and the other one wanted $14,000 to set up. Hol..."

### Thu, May 6, 2027

- 10:52 AM Brent Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:taws}`

### Sat, May 8, 2027

- 9:28 AM Hollis Weatherby: `GET /me`
- 9:39 AM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:sgled}/comments` "I use the same package for two other nonprofit clients and my auditors read its export without complaint. Yes from me."

### Mon, May 10, 2027

- 11:05 AM Calvin Brandt: `PATCH /t/{org}/projects/{project:main}/items/{item:sgled}` (workaround) Calvin's and Hollis's agreement on the ledger package is two comments and a status change on a work item; no signed record names the package they chose..

### Wed, May 12, 2027

- 11:22 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: The deposit arrives by ACH from the society's operating account, eight days before the invoice is due. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Thu, May 13, 2027

- 10:41 AM Brent Kowalczyk: `GET /me`
- 11:03 AM Brent Kowalczyk: Brent runs the masking script, then drags the wrong file from his desktop. The unmasked member export is on the page. `POST /t/{org}/docs` "members-masked-sample.csv"
- 11:03 AM Brent Kowalczyk: `POST /t/{org}/docs/{doc:wrong}/done?p={project:main}`
- 11:41 AM Pradeep Tathineni: Pradeep opens the file to start the field mapping and sees real names and birth dates in the first rows. `GET /t/{org}/docs/{doc:wrong}/download?p={project:main}`
- 11:47 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:wrong}?p={project:main}` [S1:6]
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The unmasked member export was on the project page for 44 minutes"
- 12:10 PM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I had two files named almost the same in one folder. That is on me. I have renamed the real one on my desktop to ZZ-REAL and moved it off the share."
- 12:36 PM Marguerite Oyelaran: `GET /me`
- 12:44 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Thank you for telling me the same day. Under our policy 44 minutes with two people who already have access is not a breach, but I want it written down for th..."
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "From now on the masking script writes a file ending in .masked.csv and Brent sends it to me by a link that expires in a day. I have added a line to the risk ..."

### Fri, May 14, 2027

- 9:50 AM Brent Kowalczyk: `POST /t/{org}/docs` "members-sample.masked.csv"
- 9:50 AM Brent Kowalczyk: `POST /t/{org}/docs/{doc:mask}/done?p={project:main}`
- 9:58 AM Brent Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:tmask}`
- 12:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`

### Tue, May 18, 2027

- 10:36 AM Teodora Lindqvist: `GET /me`
- 10:55 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:tteo}/comments` "The student rate: a student member converts to full dues six months after the graduation date on file. There is no graduation date for 214 of them. The packa..." [S1:5]
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tteo}/comments` "Four years from the join date is going into the rules book as the default, marked as a guess. Joy, can your team call the 214 and get real dates before renew..."

### Thu, May 20, 2027

- 10:44 AM Teodora Lindqvist: `POST /t/{org}/events` "Teodora away: hip surgery and recovery, mostly unreachable" [S1:7]
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Everything I must ask Teodora before June 28" [S1:7]

### Fri, May 21, 2027

- 11:12 AM Calvin Brandt: `GET /me`
- 11:25 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:con1}/comments` "Chart of accounts mapping will slip a week. We have 214 accounts and 41 fund codes, and nine of the accounts were opened by a grant and never closed."

### Tue, May 25, 2027

- 10:39 AM Joy Nakagawa: `GET /me`
- 10:52 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:req1}/comments` "I tested the 45-day grace with three real lapsed members and Pradeep's sheet gave the same fee as the screen in each. The fourth was a member with a refund p..." [S1:4]

### Thu, May 27, 2027

- 11:08 AM Pradeep Tathineni: `GET /me`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/docs` "rules-book-v1.pdf" [S1:5]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rules1}/done?p={project:main}`
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trules}/comments` "Version 1 is in Files: 58 rules. Joy and Calvin, please check the ones with your name on them by Friday. The ledger journal rules are my reading of the code,..."
- 11:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rules book v1: wrote 58 rules from the dues and ledger packages with Teodora and two member records" [S1:5]

### Fri, May 28, 2027

- 11:55 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:trules}/comments` "Rule 14 says the late fee starts after January 31. It starts after January 15. Rule 31 gives the chapter rebate for associate members, who get nothing. Every..."

### Tue, Jun 1, 2027

- 10:18 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d0}`
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trules}`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Map 214 accounts and 41 fund codes to the new chart of accounts"
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Load opening balances and 22 years of ledger history, with the posting user on every line" [S1:9]
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Post dues receipts and the bank file into the new ledger, with a test for each rule" [S1:9]
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Parallel close: May and June in Oracle and in the new ledger"
- 11:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Finance goes live Monday July 12"
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Thu, Jun 3, 2027

- 10:35 AM Teodora Lindqvist: `GET /me`
- 10:51 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "Journal 77. In 2009 I keyed an adjusting entry by hand to fix a rounding the vendor's patch introduced. If it is not carried over the 2009 trial balance is o..." [S1:5]

### Fri, Jun 4, 2027

- 12:08 PM Pradeep Tathineni: `POST /t/{org}/docs` "rules-book-v2.pdf" [S1:5]
- 12:08 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rules2}/done?p={project:main}`
- 12:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trules}`
- 12:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tteo}`

### Tue, Jun 8, 2027

- 11:30 AM Pradeep Tathineni: `GET /me` [S1:5]
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Chapter rebates carry unused amounts forward, with a minimum payout per chapter" [S1:5]
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Marguerite, this is over the $5,000 line you and Hollis set in April, so he should see it before you sign. I have not started the work and will not until you..."

### Wed, Jun 9, 2027

- 10:40 AM Teodora Lindqvist: `GET /me`
- 10:58 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "CHAPTER_CARRY is mine too. The $75 line was a board vote in 2012 and the minutes should say so. I would call Marguerite's predecessor if I were you, but I wo..." [S1:7]

### Thu, Jun 10, 2027

- 11:14 AM Calvin Brandt: `GET /me`
- 11:27 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:tpar}/comments` "May closed in both. Every account ties but two: a $412.18 difference on chapter rebates, which I think is rounding, and an unposted lockbox batch of $6,250 t..." [S1:9]
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tpar}/comments` "The $412.18 is not rounding. Oracle truncates the $6 rebate times the member count to dollars per chapter and the new ledger rounds to cents. I am matching O..."

### Sat, Jun 12, 2027

- 9:44 AM Hollis Weatherby: `GET /me`
- 9:52 AM Hollis Weatherby: `GET /t/{org}/projects/{project:main}/items/{item:chg1}/comments`
- 10:09 AM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "I would rather pay $7,800 now than learn about a $75 minimum from an angry chapter president in March. I have no objection and I have told Marguerite so by t..."

### Tue, Jun 15, 2027

- 10:20 AM Marguerite Oyelaran: `GET /me`
- 10:33 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 10:41 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Approved with Hollis's yes by text on Saturday. The date moving a week is fine, as long as it is still before the renewal notices."
- 12:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`
- 12:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Member records, chapter table and the lapsed-member rules in the new application"
- 12:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Renewal batch: notices, late fees, chapter rebates and carry-forward"
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lookup, chapter change and receipt screens: Joy's staff try each one"
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Thu, Jun 17, 2027

- 10:45 AM Teodora Lindqvist: `GET /me`
- 11:01 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "Refund of dues to a member who moves out of the profession mid-year is half after June 30 and none after September 30. That is in a package called PKG_REFUND..." [S1:7]

### Mon, Jun 21, 2027

- 11:35 AM Joy Nakagawa: `GET /me`
- 11:49 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tscr}/comments` "I sat with two of my phone staff on the first lookup screen. They want licence number first and name second, and a button to open the last receipt without sc..." [S1:6]

### Tue, Jun 22, 2027

- 9:55 AM Pradeep Tathineni: `GET /me`
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Loaded 22 years of history into the read-only table, carried journal 77, 2009 ties to the cent" [S1:9]
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:thist}`

### Thu, Jun 24, 2027

- 10:30 AM Teodora Lindqvist: `GET /me`
- 10:52 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "My last morning before the surgery. Open items are the refund edge cases for deceased members and the 2013 migration notes, and I have written down where I w..." [S1:7]
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "Thank you, Teodora. Everything on this list that is guessed instead of answered is marked in the rules book with a G, and Joy and Calvin have seen the list."

### Fri, Jun 25, 2027

- 3:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:thist}`
- 3:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Finance is on track for July 12. Teodora goes on leave Monday with 23 answers and 9 guesses." [S1:6]

### Mon, Jun 28, 2027

- 10:08 AM Marguerite Oyelaran: `GET /me`
- 10:14 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:rteo}/comments` "I know this is the risk we named in February and it has happened. Please tell me what I can do about nine guesses. I can call people but I do not know whom."
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rteo}/comments` "Two of the nine can be checked by Joy's staff against paper files, and Anika can settle another two with the state board. The other five I will test in a wee..."

### Thu, Jul 1, 2027

- 9:50 AM Calvin Brandt: `GET /me`

### Thu, Jul 8, 2027

- 10:42 AM Calvin Brandt: `GET /t/{org}/projects/{project:main}/items/{item:tpar}/comments`
- 11:05 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:tpar}/comments` "June is closed in Oracle and in the new ledger. Every account ties to the dollar and the audit tab shows who keyed each line. I am comfortable going live Mon..." [S1:9]
- 11:12 AM Calvin Brandt: `PATCH /t/{org}/projects/{project:main}/items/{item:tpar}`

### Mon, Jul 12, 2027

- 9:20 AM Calvin Brandt: `GET /me`
- 9:31 AM Calvin Brandt: Calvin keys the first posting in the new ledger at 8:30, the Friday lockbox batch, with Pradeep on the phone. `PATCH /t/{org}/projects/{project:main}/items/{item:mfin}`
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The bank file rejected 38 receipts that had no chapter code"
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "The blank codes are all members who joined at the October convention and were never assigned one, because Oracle silently used the chapter of the person who ..." [S1:5]

### Tue, Jul 13, 2027

- 10:25 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Confirmed the 38. Thirty-six are in the state we guessed. Two live across a state line from their chapter, and I have put them where they asked to be."
- 10:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`

### Wed, Jul 14, 2027

- 2:02 PM Teodora Lindqvist: Teodora, three days after surgery, answers Pradeep's one question by text through her husband: deceased members get the full year refunded to the estate, never half. [S1:7]

### Fri, Jul 16, 2027

- 11:11 AM Pradeep Tathineni: `GET /me`
- 11:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mfin}`
- 11:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpost}`
- 11:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmap}`
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Mon, Jul 19, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bank lockbox and card batch jobs on the new file definition"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Insurance enrollment file to Gerald, built to his spec"
- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "State board credit import that reads columns by name and refuses a month with a missing one" [S1:9]
- 10:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ledger export that the auditor can read without Excel"

### Tue, Jul 20, 2027

- 11:02 AM Calvin Brandt: `GET /me`
- 11:15 AM Calvin Brandt: Denise sent the bank's new lockbox file definition as a PDF. Calvin saves it to the project instead of a shared drive nobody else can open. `POST /t/{org}/docs` "bank-lockbox-definition-2028.pdf"
- 11:15 AM Calvin Brandt: `POST /t/{org}/docs/{doc:lock}/done?p={project:main}`
- 11:22 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:tbank}/comments` "Denise says the old format ends March 31, 2028, and she will not run both after that. She also wants a signature from me on the new definition by October 29."

### Tue, Jul 27, 2027

- 10:12 AM Teodora Lindqvist: `GET /me`
- 10:30 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:rteo}/comments` "Back at the kitchen table with a walker. I read Pradeep's nine guesses. Six are right. Three are wrong, and the student conversion is one of them. I will wri..." [S1:7]

### Thu, Jul 29, 2027

- 10:20 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "The three wrong ones. Student conversion uses the graduation date or the join date plus five years, not four. A member over 65 pays half dues, and the age is..." [S1:7]
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "Thank you. The over-65 half rate is a new one, and it touches about 480 members. I am treating it as part of the existing renewal task rather than a change, ..." [S1:8]

### Tue, Aug 3, 2027

- 10:25 AM Pradeep Tathineni: `GET /me`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Teodora's three corrections into the rules book and the renewal task, new tests for the over-65 half rate"

### Wed, Aug 4, 2027

- 12:30 PM Gerald Maddox: Gerald's carrier rejects the first test file: it wants birth dates as MMDDYYYY with no separators and licence numbers left-padded to ten. He emails the rejection list the next afternoon.

### Thu, Aug 5, 2027

- 11:09 AM Brent Kowalczyk: `GET /me`
- 11:21 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:tins}/comments` "Gerald's carrier bounced 61 of the 1,140 rows for the date format and left-padding. He says the other 1,079 were fine, so the rule is the same for everyone a..."

### Tue, Aug 10, 2027

- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Wed, Aug 11, 2027

- 12:12 PM Marguerite Oyelaran: `GET /me`
- 12:20 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:tren}/comments` "Before I leave on the 16th: match Oracle's dollar truncation on the chapter rebate for this year's batch, and put the cents version in the notes for the next..."
- 12:31 PM Marguerite Oyelaran: `POST /t/{org}/events` "Marguerite on leave, phone off"

### Thu, Aug 12, 2027

- 10:44 AM Anika Rao: `GET /me`

### Fri, Aug 13, 2027

- 9:52 AM Anika Rao: `POST /t/{org}/projects/{project:main}/items/{item:tce}/comments` "Tried the import on April, May and June sheets. April caught the 25 that should be 2.5 and refused the file, which is what I wanted. May has a column renamed..."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tce}/comments` "Hours and Credits are the same column under two names, so I have added Hours to the accepted names and kept the refusal for anything I do not recognise. Send..."

### Tue, Aug 17, 2027

- 10:48 AM Joy Nakagawa: `GET /me`
- 11:02 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tscr}/comments` "With Marguerite out I am the one saying yes. The chapter change screen is good. The reinstatement screen still asks for the lapse date before the member's nu..." [S1:6]

### Fri, Aug 20, 2027

- 3:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tscr}`

### Tue, Aug 24, 2027

- 10:03 AM Marcus Bellweather: Marcus's audit team arrives for the August fieldwork. He asks Calvin who can see member birth dates now, and who looked at them last year. The old system keeps no record of either.
- 11:30 AM Calvin Brandt: `GET /me`
- 11:41 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:rpii}/comments` "Marcus wants a record of who opens a member's file and a monthly list he can sample. He says the auditors in other states now ask for it as a matter of cours..."

### Wed, Aug 25, 2027

- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Record who opens a member's file and send the auditor a monthly list"

### Thu, Aug 26, 2027

- 10:30 AM Hollis Weatherby: `GET /me`
- 10:42 AM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Under our $5,000 line so you do not need my sign-off, but I will say I wish we had asked for this in March. Marcus's other clients all have one."
- 11:20 AM Marguerite Oyelaran: `GET /me`
- 11:28 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 11:35 AM Anika Rao: `POST /t/{org}/projects/{project:main}/items` "Move convention registration to the new application as well"
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "I priced it so it is on the table. My advice is no. The convention is eight weeks after the last part is accepted and I would not move registration in the sa..."

### Fri, Aug 27, 2027

- 10:36 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "Anika, I understand, and the answer is not this year. Put it in the care list for after the 2028 convention. I am declining it so it does not sit on the boar..."
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg3}` (workaround) A change the decision maker turns down can only be marked cancelled; nothing records that she declined it or why except her comment..

### Wed, Sep 1, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Last year's October notices recreated and compared line by line with what Oracle printed" [S1:9]

### Thu, Sep 2, 2027

- 10:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "First run: 295 of 312 match to the cent, 17 do not. Eleven are the over-65 half rate I had on the wrong date, four are a reinstated member's back years, and ..." [S1:9]
- 10:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk1}`

### Tue, Sep 7, 2027

- 10:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk1}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "Second run after the three fixes: 311 of 312. The last one is a member whose chapter code was changed by hand in September 2020 and never matched the chapter..."
- 11:05 AM Joy Nakagawa: `GET /me`
- 11:18 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "She is a former chapter president who asked to stay in her old chapter after she moved. Dolores wrote it on her card. Tell me what to type and I will put a n..." [S1:6]
- 12:11 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk1}`

### Thu, Sep 9, 2027

- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg2}`

### Fri, Sep 10, 2027

- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:int}/issue`

### Mon, Sep 13, 2027

- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:40 AM Pradeep Tathineni: Building the member services bill, Pradeep sees his hours stop at March 24. He rebuilds one block a month from commits and the calendar, only where the history proves it. `POST /t/{org}/projects/{project:main}/items` "May 17 to 27: rules book version 1 with Teodora's answers. Rebuilt from commits and the calendar"
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "June 8 to 15, $412.18 parallel close difference and chapter carry-forward change"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "July 12 to 16: finance live week, 38 rejected receipts, lockbox jobs"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "August 24 to 26, member-file read log, auditor's monthly list"
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reinstatement screen asks for the lapse date before the member's number"
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lookup by licence number returns two people when a licence was reissued"
- 11:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tren}`

### Tue, Sep 14, 2027

- 9:48 AM Joy Nakagawa: `GET /me`
- 9:55 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tscr}/comments` "The staff week starts Monday the 20th. All four phone staff and two backups use only the new screens for every call, with Oracle open on the second monitor. ..." [S1:6]
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tscr}/comments` "I will fix the two screens before Monday and spend the afternoons on your notes. Please put the member's licence number on each one so I can replay the call ..."

### Fri, Sep 17, 2027

- 4:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsc1}`
- 4:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsc2}`

### Mon, Sep 20, 2027

- 5:40 PM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tscr}/comments` "Day one: 61 calls and 3 sticky notes. A caller with a hyphen in her last name finds nobody when we type it without the hyphen, and the old screen finds her."

### Tue, Sep 21, 2027

- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tscr}/comments` "The hyphen search is my mistake: I compared the text exactly. It is fixed and deployed as of 3:45, and it now ignores hyphens, spaces and case in last names ..."
- 5:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Last-name search ignores hyphens, spaces and case, as the old screens did"

### Wed, Sep 22, 2027

- 5:30 PM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tscr}/comments` "Day three: 54 calls and one note. Brenda says the chapter change screen is faster than Oracle by half a minute, and she timed it with her phone because she d..."

### Fri, Sep 24, 2027

- 4:15 PM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tscr}/comments` "That is the week: 287 calls and 9 notes, all but one fixed the same day. The open one is that a receipt prints the old chapter name for 24 hours after a chan..."
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A receipt shows the old chapter name for 24 hours after a chapter change"

### Mon, Sep 27, 2027

- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "September 1 to 7: 312 notices rechecked, two runs, fixes between them"
- 11:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tscr}`

### Tue, Sep 28, 2027

- 9:38 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items` "Copy the member database every night to a second region and restore it once to prove it"

### Thu, Sep 30, 2027

- 10:05 AM Brent Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:tbk}`

### Fri, Oct 1, 2027

- 3:20 PM Brent Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:tbk}`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Member services is ready for Tuesday. The staff week found 9 problems and 8 are fixed."

### Mon, Oct 4, 2027

- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Member services goes live Tuesday October 5"

### Tue, Oct 5, 2027

- 6:10 AM Pradeep Tathineni: Pradeep is at his desk at 6 am for the cutover, with Brent due in at 7:30 to watch the first calls. `PATCH /t/{org}/projects/{project:main}/items/{item:mmem}`
- 9:20 AM Joy Nakagawa: `GET /me`
- 9:44 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:mmem}/comments` "First hour: staff are in, 11 calls, no sticky notes. Brenda asked where the Oracle icon went and I told her it is still on her second monitor until the 15th."
- 10:10 AM Gerald Maddox: Gerald receives October's enrollment file from the new system and replies inside the hour that all 1,152 rows are accepted, the first time in months without a bounce.
- 3:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mmem}`
- 3:57 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trec}`

### Wed, Oct 6, 2027

- 10:20 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:tins}/comments` "October's file went to Gerald at 9:15 yesterday, 1,152 rows, and the carrier took all of them. The date format fix from August holds."
- 10:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tins}`

### Fri, Oct 8, 2027

- 11:12 AM Anika Rao: `POST /t/{org}/projects/{project:main}/items/{item:tce}/comments` "The state board's October sheet loaded without me touching it: 412 rows, and the import named one column it did not recognise instead of swallowing it. That ..." [S1:9]
- 11:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tce}`
- 11:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tlog}`

### Mon, Oct 11, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`

### Tue, Oct 12, 2027

- 11:30 AM Pradeep Tathineni: The integrations bill is two days past its due date. Calvin's ACH lands on the Tuesday after the long weekend and Pradeep records it. `POST /t/{org}/projects/{project:main}/invoices/{invoice:int}/payments`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:mem}/issue`

### Wed, Oct 13, 2027

- 9:50 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tren}/comments` "Ready for Friday. I am at my desk at seven with two of the phone staff in early, and I want to be the one who starts the batch with Pradeep on the phone, not..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tren}/comments` "Agreed, you press the button. It builds the notices, applies the late fee rules and sets the chapter rebates aside for Calvin to approve. Brent will be watch..."

### Fri, Oct 15, 2027

- 7:20 AM Joy Nakagawa: `GET /me`
- 7:34 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tren}/comments` "Pressed it at 7:26. The screen says 6,312 notices built and the progress bar is at a third."
- 8:05 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tren}/comments` "The log says finished at 7:41 and my screen shows 6,312 queued. Brent says the mail service has taken about 900 so far, so that is fine?"
- 8:50 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:tren}/comments` "No. The mail service says 9,418 sent and still going, and we only have 6,312 members. I am stopping the sender now."
- 8:58 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items` "Renewal notices went out twice to 3,106 members on October 15"
- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Cause found. The batch timed out waiting for the database at 7:41, the queue retried it as a new run, and my guard only checks for a run in progress, not one..."
- 12:40 PM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Phones lit up at 8:50. Eleven members asked if they owe twice and four chapter treasurers emailed me. Staff are telling everyone to ignore the second one, it..."
- 1:10 PM Marguerite Oyelaran: `GET /me`
- 1:22 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "I am sending a one paragraph note to every chapter treasurer this afternoon myself. Pradeep, I need to know by Monday that this cannot happen on the November..."
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "The fix is in: a season can hold only one finished batch for a member, and a second start asks Joy to type a reason. I replayed the failure on the masked cop..."

### Mon, Oct 18, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "October 15 double notices: cause, fix, three replays on the masked copy. Not billed"
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc3}`

### Wed, Oct 20, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Convention registration cannot leave Oracle before April 2028, and Oracle support ends December 1"
- 11:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Oracle renewal on December 1: full year, six months of the database alone, or nothing"

### Sat, Oct 23, 2027

- 9:30 AM Hollis Weatherby: `GET /me`
- 9:41 AM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Marguerite forwarded me the treasurer note. Two things: the guard should be tested in validation with a deliberate double start, and I want the retry setting..."

### Tue, Oct 26, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A deliberate double start of the renewal batch is refused, on a copy of the live data" [S1:9]
- 5:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk2}` [S1:9]

### Wed, Oct 27, 2027

- 5:08 PM Calvin Brandt: `GET /me`
- 5:15 PM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:sgora}/comments` "Oracle's rep called back after three tries. A full year is $41,800 or $4,000 a month with no support at all. The database licence alone, no Forms support, fo..."

### Thu, Oct 28, 2027

- 6:30 PM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:sgora}/comments` "$13,900 against $41,800 saves $27,900 this year and I will take it. I want Brent to confirm in writing that the Forms server can run six months with no patch..."

### Fri, Oct 29, 2027

- 9:00 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:sgora}/comments` "The Forms server sits behind the office firewall. I will take it off the internet entirely and only the three convention desks will reach it, over the wired ..."
- 9:20 AM Calvin Brandt: `GET /me`
- 9:35 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:tbank}/comments` "I signed Denise's new lockbox and card definition this morning and sent her the PDF. She runs the first file in the new format on November 8 and keeps the ol..."
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tbank}`
- 4:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "October 4 to 5: member services cutover at 6 am and the first day of calls"

### Tue, Nov 2, 2027

- 10:20 AM Marguerite Oyelaran: `GET /me`
- 10:34 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:sgora}/comments` "Yes to the six months at $13,900 and no to the full year. Calvin, please send the purchase order when your close is finished, and Brent, the server comes off..."

### Thu, Nov 4, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Teodora reads the finished rules book against the new code and signs each page" [S1:7]
- 9:50 AM Teodora Lindqvist: `GET /me`
- 10:25 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:tver}/comments` "Starting at rule 1 and going in order, so I do not skip the dull ones where the surprises hide. Today I got through 14, all match, and I changed the wording ..."

### Mon, Nov 8, 2027

- 8:05 AM Denise Koehler: Denise's team runs the first lockbox file in the new layout for Monday morning's mail: 214 checks, one scanned batch, and no reply needed unless something breaks.
- 8:40 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:tbank}/comments` "First file in the new format posted at 7:50. 214 items, 211 matched to a member and 3 carried an old account number that Denise's team re-keyed by hand. I to..."

### Tue, Nov 9, 2027

- 9:05 AM Calvin Brandt: `GET /me`
- 9:18 AM Calvin Brandt: `PATCH /t/{org}/projects/{project:main}/items/{item:sgora}` (workaround) Calvin's yes to the Oracle choice is a status change, so nothing records which option he chose or that the Executive Director agreed first..
- 9:30 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "October closed in three business days, and the sixth used to be the day I finished. I did not re-key one line into Excel and my wife saw me on the first Satu..."
- 3:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`
- 3:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`

### Fri, Nov 12, 2027

- 3:40 PM Calvin Brandt: Calvin sends the ACH for $42,000 from the society's operating account and keeps the $7,800 change line back, because the board's finance committee wants to see change orders in its minutes first.

### Mon, Nov 15, 2027

- 8:30 AM Marguerite Oyelaran: `GET /me`
- 8:45 AM Marguerite Oyelaran: Calvin tells Marguerite on a Monday call that the $7,800 change line has to wait for the finance committee, and she files the hold herself because she is the one who can. `POST /t/{org}/projects/{project:main}/invoices/{invoice:mem}/dispute` (workaround) A hold for board ratification has to be filed as a dispute, which tells the supplier something that is not true..
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:mem}/payments`

### Fri, Nov 19, 2027

- 10:10 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tsc4}/comments` "I am gone the week of the 22nd. Reina, my deputy, decides anything about members while I am out and she has heard every sticky note. Please do not touch a li..."

### Tue, Nov 23, 2027

- 9:10 AM Teodora Lindqvist: `GET /me`
- 9:55 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:tver}/comments` "Read 41 of the 61. The student rule and the member who dies match the old code. Rule 37 is wrong: the $75 chapter minimum applies once per calendar year, and..." [S1:6]
- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tver}/comments` "Thank you, I read that line three times and she is right. In October there was only one run, so nothing was paid wrong. The supplemental run is December 15, ..."
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The $75 chapter minimum applies once a year, not once per rebate run"

### Mon, Nov 29, 2027

- 9:20 AM Joy Nakagawa: `GET /me`
- 9:44 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tfix}/comments` "Back. I wrote the freeze to keep surprises away from my staff, not to pay a chapter wrong. Change that one line and nothing else, and tell me the minute it i..."

### Tue, Nov 30, 2027

- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tfix}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "November 23 to December 2: $75 chapter rule Teodora found, fixed during the freeze"

### Wed, Dec 1, 2027

- 9:20 AM Calvin Brandt: `GET /me`
- 9:36 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:sgora}/comments` "The six month database licence is active from today through May 31. Oracle's invoice was $13,900 as quoted, and Forms patches and the support line ended at m..."

### Thu, Dec 2, 2027

- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 3:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tfix}`
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tfix}/comments` "Live at 3:38 this afternoon. One line changed, and a new test replays the 2021 supplemental run, which paid nine chapters. Joy, nothing else in the member se..."

### Fri, Dec 3, 2027

- 9:25 AM Anika Rao: `GET /me`
- 9:50 AM Anika Rao: `POST /t/{org}/projects/{project:main}/items/{item:tce}/comments` "Starting the December credit audit with the state board's year-end sheet. Last year it took me eight working days, three of them re-typing columns, so I am k..."
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Working days to finish the December continuing-education credit audit"

### Tue, Dec 7, 2027

- 9:30 AM Teodora Lindqvist: `GET /me`
- 9:44 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:tver}/comments` "Rules 42 to 61 read. Rule 37 now matches. Rule 52 says a reinstated member owes back dues for the lapsed years only if the lapse was over a year, and the cod..."

### Thu, Dec 9, 2027

- 9:00 AM Calvin Brandt: `GET /me`
- 9:12 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:tlog}/comments` "Marcus asked for the whole FY2027 ledger as a flat file and the read log for August to November. If this opens in his audit software without me touching Exce..."

### Fri, Dec 10, 2027

- 9:05 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/stream` "The finance committee ratified the $7,800 change last night and Hollis has the minute line. Calvin, you can release the held amount whenever you are ready."
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tlog}`
- 3:50 PM Marcus Bellweather: Marcus works through his Friday batch of replies and tells Calvin the ledger file opened cleanly, with no exceptions, and that the read log is what he wanted for the management letter.

### Tue, Dec 14, 2027

- 9:20 AM Calvin Brandt: `GET /me`
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:mem}/dispute/resolve`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:mem}/payments`

### Wed, Dec 15, 2027

- 9:40 AM Joy Nakagawa: `GET /me`
- 10:55 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tfix}/comments` "The supplemental rebate run is done: 9 chapters crossed $75, one of them for the second time this year and it was paid once. Calvin has the list for the checks."

### Thu, Dec 16, 2027

- 9:05 AM Teodora Lindqvist: `GET /me`
- 9:22 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:tver}/comments` "All 61 read and signed. I have four wording notes in the margin that change no behaviour. I would not ask you to fix a rule I could not explain to a chapter ..."
- 3:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tver}`

### Fri, Dec 17, 2027

- 3:30 PM Anika Rao: `POST /t/{org}/projects/{project:main}/items/{item:m4}/comments` "The credit audit took a day and a half. 22 members were off by a few hours: 19 were my typing from the old days and 3 were the board's own mistakes. I signed..."

### Mon, Dec 20, 2027

- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m4}`

### Thu, Dec 23, 2027

- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "December 9 to 15: Marcus's files, supplemental run, ratified change"
- 9:58 AM Pradeep Tathineni: Pradeep takes the last week of December off and tells the society where the runbooks are. `POST /t/{org}/projects/{project:main}/stream` "I am out December 24 to January 2. Brent has the notes for the renewal batch and the nightly backup, and anything urgent goes by text to Marguerite, who call..."

### Thu, Dec 30, 2027

- 9:40 AM Teodora Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "My last Thursday. I have nothing left on the list and nothing in my head that is not on this page. If a year from now someone finds a rule in no book, tell t..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "Thank you, Teodora. You answered 34 questions in nine months and I can only name two that you got wrong, both from memory and both before you went to look. I..."

### Mon, Jan 3, 2028

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "1099s for 2027 printed from the new ledger and checked by Hollis before they are mailed"
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`

### Tue, Jan 4, 2028

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The renewal batch: how Joy starts it, why a second start is refused, and what to do after a timeout" [S1:9]
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Backups and a restore of the member database and the ledger, with the test Brent runs each quarter"

### Wed, Jan 5, 2028

- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "When a bank, card, insurance or credit file goes wrong"
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Month-end, year-end and what Marcus asks for in August"

### Thu, Jan 6, 2028

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who owns what: accounts, vendors, contract dates and where the logins live"
- 9:55 AM Brent Kowalczyk: `GET /me`
- 10:30 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "I followed it with the test copy and it works, but step 4 says check the mail service and does not say where. Put the console address and which number is the..."

### Mon, Jan 10, 2028

- 9:30 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:rb2}/comments` "Restored the nightly copy on the test server this morning, 24 minutes. Joy found her five members. I am putting the quarterly restore on my own calendar so i..."

### Tue, Jan 18, 2028

- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsc4}`
- 10:40 AM Calvin Brandt: `GET /me`
- 11:02 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:t1099}/comments` "Printed 61 forms from the new ledger this morning. Hollis has the PDF and the list of totals, and I put the old Oracle report beside it so he does not have t..."

### Wed, Jan 19, 2028

- 3:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsc4}`

### Sat, Jan 22, 2028

- 9:30 AM Hollis Weatherby: `GET /me`
- 10:12 AM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:t1099}/comments` "58 of 61 tie to last year's method to the dollar. Three do not: two vendors have no tax number on file, and one speaker's $2,400 honorarium is missing from t..."

### Mon, Jan 24, 2028

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t1099}/comments` "The 6125 mapping is mine. I mapped the two honoraria accounts in June and I put one on the wrong side of the 1099 flag. It is corrected and I checked all 214..."

### Tue, Jan 25, 2028

- 9:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d4}`

### Wed, Jan 26, 2028

- 8:58 AM Pradeep Tathineni: The board lens shows the validation deliverable overdue by a week. Pradeep typed January where he meant February. `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d4}`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every board report since July run again from the new systems and compared with the Oracle copy" [S1:9]

### Thu, Jan 27, 2028

- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chk4}/comments` "36 of 38 match to the cent. The two that differ are the chapter member counts for 2020 and 2021: the old report counted a student who converted to full dues ..."
- 4:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk4}`

### Fri, Jan 28, 2028

- 9:20 AM Marguerite Oyelaran: `GET /me`
- 9:38 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:chk4}/comments` "Seventeen members fewer than we told the board for two years is not a crisis, but I do not want chapters to find it from a spreadsheet. I will put it in the ..."
- 10:30 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:chk4}/comments` "I have the corrected counts for all eleven chapters and I am keeping the old ones beside them in case a treasurer calls. The student rule was the one thing i..."
- 3:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk4}`
- 3:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1099}`

### Mon, Jan 31, 2028

- 10:05 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:t1099}/comments` "Mailed 59 forms this morning and the two vendors with no tax number got the letter that asks for it. First time in years I mailed them on the 31st and not th..."
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "January 24 to 28: board reports compared, 1099 correction made"

### Tue, Feb 1, 2028

- 9:10 AM Joy Nakagawa: `GET /me`
- 9:28 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:tren}/comments` "The late fee ran at six this morning on its own: 412 members stepped to $30, 61 reinstated before it ran and were skipped. Dolores's former chapter president..."
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tren}`

### Wed, Feb 2, 2028

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Brent restores the member database and the ledger on his own, with Joy and Calvin watching" [S1:9]

### Tue, Feb 8, 2028

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joy's staff run a renewal batch on the test copy and read a failure aloud"
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Finance: ledger, 1099s, the bank file and the auditor's flat file belong to Calvin"
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Member services: records, renewals, rebates and the CE transcript belong to Joy"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The four feeds and the servers underneath belong to Brent"

### Wed, Feb 9, 2028

- 9:05 AM Calvin Brandt: `GET /me`
- 9:30 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/items/{item:hf1}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..

### Thu, Feb 10, 2028

- 9:20 AM Joy Nakagawa: `POST /t/{org}/projects/{project:main}/items/{item:hf2}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..

### Fri, Feb 11, 2028

- 8:50 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:hf3}/accept` **(gap)** expected 200, got 403: Only this project's decision maker can approve. An admin can name one on the project..
- 9:10 AM Marguerite Oyelaran: Marguerite reads the list of deliverables on the board and wants to sign each one, not just the project at the end, but finds no place for it. **(gap)** A deliverable has no accepted state, so the executive director cannot accept finance, member services and the feeds one at a time as they are done..

### Sat, Feb 12, 2028

- 9:40 AM Hollis Weatherby: `GET /me`
- 10:05 AM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:m3}/comments` "I took the whole project to the finance committee on Thursday. Six months of Oracle at $13,900 instead of $41,800, then nothing after May. The three-year fig..."

### Mon, Feb 14, 2028

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf1}`
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf2}`
- 9:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf3}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Feb 15, 2028

- 8:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s1}`
- 8:37 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:39 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s2}`
- 8:48 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:51 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s3}`
- 9:05 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:07 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s4}`
- 9:20 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:s5}/comments` "Oracle stays until May 31 for the convention. The old Forms server is off the internet and Marcus has its access list, so this step cannot honestly be done t..."
- 9:28 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s5}` (workaround) A handover step for something that has to stay running can only be cancelled, so the checklist reads as if retiring the old tool was never needed..
- 9:40 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:s6}`
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p4}`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Feb 17, 2028

- 9:30 AM Marguerite Oyelaran: `GET /me`
- 9:48 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:4]
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin2}/issue`

### Tue, Feb 22, 2028

- 9:15 AM Brent Kowalczyk: `GET /me`
- 9:34 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items` "The auditor's monthly read log did not send on February 3 and nobody noticed for 19 days"
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "My mistake. I left my own address on the alert when I handed the jobs over and the runbook says Brent. I have changed it, sent February's list to Calvin and ..."
- 3:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}`

### Thu, Feb 24, 2028

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Feb 25, 2028

- 3:50 PM Marcus Bellweather: Marcus sends Calvin his Friday batch: no findings on the new ledger, and one note recommending the society write down who may open the old Forms server until June.

### Mon, Feb 28, 2028

- 10:12 AM Anika Rao: `GET /me`
- 10:40 AM Anika Rao: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "Convention is six weeks away and I have 212 signed up on the old forms already. I am not asking again, I just want the care list to say that registration mov..."
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "February 15 to 22: handover, acceptance and the alert address mistake"

### Wed, Mar 1, 2028

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan: eight hours a month for fixes, the convention and retiring the Oracle licence"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/issue`

### Thu, Mar 2, 2028

- 9:20 AM Anika Rao: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Thank you for putting the registration move on the list with a price and a month. I now know I can stop asking until June."

### Fri, Mar 3, 2028

- 10:45 AM Brent Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:tins}/comments` "March's insurance file went to Gerald this morning on its own, 1,166 rows, with my address on the alert this time."

### Mon, Mar 6, 2028

- 9:10 AM Gerald Maddox: Gerald confirms the March file in two lines and mentions that three members changed carriers, which he handles on his side.

### Tue, Mar 7, 2028

- 4:30 PM Hollis Weatherby: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "I have no objection to eight hours a month through May, and I would like a note on this page before June saying what happens to the Oracle archive and who ca..."

### Thu, Mar 9, 2028

- 9:15 AM Calvin Brandt: `GET /me`
- 9:30 AM Calvin Brandt: `POST /t/{org}/projects/{project:main}/stream` "Denise confirms the old lockbox layout is switched off for us on March 31, nothing for us to do. The final invoice and the March care invoice are both paid t..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin2}/payments`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/payments`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What a part-by-part replacement cost, and what the one retired woman's twelve hours cost us"

### Fri, Mar 10, 2028

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "March 1 to 10: care plan, the convention list, retrospective"
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
