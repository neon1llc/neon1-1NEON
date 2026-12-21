# MOD-E09: Twenty years of Delphi and .NET, and a small reporting job nobody knew was doing the billing math

Plainsway Dispatch Software (41 staff, one office in Kansas City, 124 carrier customers), modernization, very involved, custom workflow, 2027-03-02 to 2027-12-16.

A Kansas City maker of a 20-year-old transportation management product asks Pradeep to find out what can be touched. A small reporting service turns out to hold billing math that exports, dashboards and reconciliation all lean on. The company's own lanes order the work: assess, map dependencies, contain, sequence, approve, build. Some components are left alone and written up instead.

Replay: 457 events, 436 calls. 421 native, 15 workaround, 7 gap, 14 outside 1NEON. 0 access events missing.

Access records: 14. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dana Whitlock, VP of Engineering | admin | sponsor, decision_maker | In the office by 8, standup at 8:30 sharp, leadership meeting Monday mornings. Reads comments on her phone between meetings. |
| Tomasz Brzezinski, Principal Engineer, Delphi | editor | tech_contact | Arrives 6:45, leaves 3:30. Short sentences. Distrusts anything that is not a command line. Away July 12-23. |
| Priya Raman, Senior Engineer, .NET and data | editor | tech_contact | Works from home in Lawrence, KS, 9 to 5:30. Writes long careful comments. Away August 9-20. |
| Lorraine Voss, Director of Customer Billing | editor | stakeholder | Unreachable on the 28th through the 3rd of each month: carrier invoicing close. Best on Tuesdays and Wednesdays. |
| Hector Alvarado, Support Manager | editor | stakeholder | On the phones until 11 most days. Answers in bursts after lunch. Speaks for the carriers who call in. |
| Beth Sorensen, Chief Financial Officer | viewer | stakeholder | Reads the project page on Thursdays before the budget review. Signs purchase orders over $25,000. |
| Neil Garrity, Chief Executive Officer | viewer | observer | Travels to carrier conferences. Looks at the page about once a month, usually from an airport. |
| Vince Amato, Former contractor, wrote the reporting service in 2014 | outside 1NEON | outside_vendor | Lives in Tucson, answers email in the evening when he answers at all. |
| Ruth Pell, Operations manager, Pell River Freight (carrier customer) | outside 1NEON | customer | Calls Hector, never writes. Reconciles her own invoices every Friday. |
| Kofi Mensah, Integrations engineer, FuelSync (fuel card vendor) | outside 1NEON | outside_vendor | Replies within a business day through the vendor support portal. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Softacom, case study](https://www.softacom.com/cases/phased-legacy-modernization-for-a-20-year-delphi-and-net-product/) (mid)
  1. "for more than 20 years"
  2. "used by more than 120 regional logistics providers"
  3. "analyzed more than 25 application modules"
  4. "over 15 external integrations"
  5. "a small reporting service turned out to contain business logic"
  6. "billing exports, customer dashboards, and internal reconciliation tools"
  7. "not every legacy component required immediate replacement"
  8. "document workflows and dependencies"

## Log

### Tue, Mar 2, 2027

- 9:12 AM Pradeep Tathineni: Pradeep signs in before the 10 o'clock call Dana asked for after her Friday email about the RouteLedger codebase. `GET /me`
- 9:21 AM Pradeep Tathineni: `POST /orgs` "Plainsway Dispatch Software"
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:02 AM Dana Whitlock: Dana opens the invitation on her phone after the engineering standup ran long. `GET /me`
- 12:07 PM Pradeep Tathineni: Pradeep and Dana spend forty minutes on a video call. RouteLedger first shipped in 2006, a Delphi desktop client over a Postgres database, and two engineers still know why it behaves as it does. [S1:1]

### Wed, Mar 3, 2027

- 6:48 AM Tomasz Brzezinski: Tomasz opens the invitation at 6:48 with the build server still warming up. `GET /me`
- 9:20 AM Priya Raman: `GET /me`
- 9:52 AM Dana Whitlock: Dana has read that a rewrite of everything is the usual answer and does not want it. She wants lanes that match how her team thinks: find what depends on what, then decide piece by piece. `PUT /t/{org}/workflows` [S1:7]
- 10:38 AM Pradeep Tathineni: `GET /me`
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects` "RouteLedger: map what depends on what, then modernize in order" [S1:3]
- 10:50 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:30 AM Dana Whitlock: `GET /t/{org}/projects/{project:main}`
- 11:41 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items` "A change that used to take an afternoon takes three weeks, and only two people can say why" [S1:1]
- 11:49 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Beth gave me up to $4,800 for the assessment, hourly. If it needs more she wants to see why first. Please don't pitch a rewrite; if you think that's the answ..."
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Intake call with Dana, wrote the assessment questions, set up the lanes and the project"

### Thu, Mar 4, 2027

- 8:20 AM Lorraine Voss: Lorraine accepts the invitation on Thursday, her first free hour after the February statements went out. `GET /me`
- 9:15 AM Beth Sorensen: `GET /me`
- 9:19 AM Beth Sorensen: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 9:31 AM Beth Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I can read this page but not change it, which is how I like it. I need one number at the end: what it costs to touch the parts worth touching, and what it co..."
- 1:02 PM Hector Alvarado: `GET /me`
- 1:12 PM Hector Alvarado: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 1:24 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "What I hear on the phones: carriers say the invoice screen and the dashboard total disagree by a few cents, and I can't tell them which is right. Support has..." [S1:6]
- 3:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dispatch client: Delphi 7, 11 modules" [S1:1]
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Settlement and billing: .NET Framework 4.8, 8 modules" [S1:3]
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Customer pages: ASP.NET Web Forms, 5 modules" [S1:2]
- 4:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tools and utilities: 3 modules"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Integrations: EDI, fuel cards, telematics, accounting, tax and mapping" [S1:4]
- 4:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "PostgreSQL 12, nine schemas, one production server"

### Fri, Mar 5, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nothing released from the 28th until the 3rd: carrier invoicing close"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Schema-only dump of all nine Postgres schemas, no row data"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Everything that runs on a schedule: Windows tasks, services and Postgres jobs"
- 11:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The integration list with owners and the contact at each partner, no keys"
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Support tickets from the last 12 months that mention billing, totals or dashboards"
- 11:30 AM Pradeep Tathineni: Pradeep decides the assessment's real product is a dependency record per component, not a slide deck: what it reads, what reads it, who knows it. [S1:8]

### Mon, Mar 8, 2027

- 8:36 AM Neil Garrity: Neil opens the invitation from the Dallas airport before his flight to a carrier conference. `GET /me`
- 8:44 AM Neil Garrity: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Two of our biggest carriers asked me at the last conference when they get the new dashboards. I told them this year. Please make that a true thing." [S1:2]
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Neil, I can't promise a date for the dashboards yet; I can promise to tell you in April whether they come first or wait. The order will depend on what they r..."

### Tue, Mar 9, 2027

- 7:20 AM Tomasz Brzezinski: `GET /t/{org}/projects/{project:main}/items/{item:fr2}/comments`
- 7:41 AM Tomasz Brzezinski: `POST /t/{org}/docs` "scheduled-jobs-three-servers.txt"
- 7:42 AM Tomasz Brzezinski: `POST /t/{org}/docs/{doc:jobs}/done?p={project:main}`
- 7:48 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:fr2}/comments` "Three servers. Fourteen scheduled tasks on APP1, six on APP2, nine services set to auto start on WEB1. The ones I can't name are marked with a question mark...."
- 9:25 AM Priya Raman: `POST /t/{org}/docs` "routeledger-schema-only-9-schemas.sql"
- 9:26 AM Priya Raman: `POST /t/{org}/docs/{doc:schema}/done?p={project:main}`
- 9:33 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Dump is up, from the restore copy. 214 tables, 61 functions, 38 triggers, and a schema called reporting that I've never opened. It has views and three stored..."
- 9:48 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:schema}/download?p={project:main}`
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walkthrough of the Delphi client with Tomasz at his desk, then read the scheduled job list"

### Wed, Mar 10, 2027

- 7:05 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:delphi}/comments` "Eleven modules, one build machine, Delphi 7 with a Pascal compiler I can't buy anymore. The print engine and the rate tables I would not touch. They work. Do..." [S1:1]
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which of the 27 modules write to a billing or settlement table, and which only read?" [S1:3]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What runs at night, who notices when it does not, and what would break first"
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which workflows exist only in Tomasz's or Priya's head?"
- 2:55 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:qtwo}/comments` "Rerunning month-end after a bad rate table is one. Onboarding a carrier with a custom fuel schedule is another. Both involve me editing rows and running a sc..."

### Thu, Mar 11, 2027

- 8:40 AM Dana Whitlock: `POST /t/{org}/docs` "integrations-sales-sheet-15-rows.xlsx" [S1:4]
- 8:41 AM Dana Whitlock: `POST /t/{org}/docs/{doc:integ}/done?p={project:main}`
- 8:47 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:fr3}/comments` "This is the sales sheet, not an engineering list. Fifteen rows and I know it is missing some. I put owners where I knew them and left the rest blank rather t..."
- 3:30 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:fr3}/comments` "Compared Dana's sheet with the outbound firewall rules. Two connections are not on it: a nightly SFTP to the bank for the ACH file, and a proxy to the old te..." [S1:4]
- 3:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fr3}` (workaround) Marking a file request done writes no activity line, so nothing records who closed it or when..

### Fri, Mar 12, 2027

- 12:12 PM Hector Alvarado: Hector exports the ticket log after the lunch rush and attaches the first thing the export gave him. `POST /t/{org}/docs` "tickets-billing-dashboard-12mo.csv"
- 12:12 PM Hector Alvarado: `POST /t/{org}/docs/{doc:tixbad}/done?p={project:main}`
- 3:05 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:tixbad}/download?p={project:main}` (workaround) The file holds driver phone numbers and two carriers' bank last-four digits. Anyone with project access could have opened it until Pradeep did, and there is no way to hold a file back for review..
- 3:09 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:tixbad}?p={project:main}`
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fr4}/comments` "Hector, the file had driver phone numbers and bank digits in the notes column, so I deleted it. Not your fault, the export does that. Please send it again wi..."

### Mon, Mar 15, 2027

- 2:40 PM Hector Alvarado: `POST /t/{org}/docs` "tickets-billing-dashboard-12mo-no-notes.csv"
- 2:41 PM Hector Alvarado: `POST /t/{org}/docs/{doc:tix}/done?p={project:main}`
- 2:49 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:fr4}/comments` "Redone without the notes column. 311 tickets. About a third are the few-cents difference calls, and most of those are carriers with a fuel schedule."
- 4:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fr4}` (workaround) Marking a file request done writes no activity line, so nothing records who closed it or when..

### Tue, Mar 16, 2027

- 10:12 AM Lorraine Voss: `GET /me`
- 10:19 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:netbill}/comments` "My team uses three things every close: the QuickBooks export, the accessorial summary that goes into every carrier's dashboard, and a set of three Access fil..." [S1:6]
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Internal reconciliation tools: three Access files and a macro workbook"
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Interviews with Lorraine and Hector, read the 311 tickets, started the module inventory"

### Wed, Mar 17, 2027

- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` (workaround) There is no dependency record. A relation says blocked by, which is not the same as reads from, writes to, or calls, so Pradeep puts the kind of dependency in the item body.. [S1:8]
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` (workaround) Reads and writes both become relates to..
- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` (workaround) Same: Delphi writes to Postgres, but 1NEON can only say blocked by..
- 3:10 PM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:qwrite}/comments` "Delphi writes loads, tenders, settlement entries, rate rows and fuel imports. It never writes an invoice. Invoices come from the .NET side. That part is clean."

### Thu, Mar 18, 2027

- 9:15 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:qnight}/comments` "Tracing the few-cents tickets. An invoice total in billing differs from the accessorial summary on loads with a fuel schedule. The difference is made by a st..."
- 10:02 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:qnight}/comments` "Found the caller. A Windows service on APP2 called ReportBridge, about 1,100 lines of C#, built in 2014. The tasks list calls it a reporting helper. It appli..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "ReportBridge: 2014 reporting service on APP2, 1,100 lines of C#, no tests" [S1:5]
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` (workaround) The billing export reads rb_load_totals, which 1NEON can only record as blocked by.. [S1:6]
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` (workaround) Customer dashboards read the same table; again only blocked by.. [S1:6]
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations` (workaround) The reconciliation tools read it as well.. [S1:6]
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three things that touch money all trust a service nobody has tested"
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Followed the few-cents tickets back to the reporting schema with Priya, wrote the ReportBridge entry"
- 3:40 PM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:rrb}/comments` "I did not know that service existed. Who wrote the rules into it, and is he reachable? If this is what the carriers have been calling about, that matters mor..." [S1:5]
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rrb}/comments` "Vince Amato, contractor, 2014. Priya has an old email address. I have asked Dana to forward a note rather than have me write to a stranger. The rules may als..."

### Fri, Mar 19, 2027

- 2:30 PM Dana Whitlock: Dana forwards a short note to Vince's last known address: two questions about a 2014 reporting service and an offer to pay for an hour of his time.

### Mon, Mar 22, 2027

- 10:20 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:rrb}/comments` "Found a 2014 email from Vince to my predecessor describing the fuel rounding and the $4.50 minimum accessorial. It says rule changes need a developer. We hav..."

### Tue, Mar 23, 2027

- 10:44 AM Pradeep Tathineni: `GET /t/{org}`
- 10:52 AM Dana Whitlock: Dana and Pradeep agree the plan needs a lane for containing a hidden risk before any sequencing. She makes the change herself so the team sees it came from them.
- 11:10 AM Dana Whitlock: `PUT /t/{org}/workflows` [S1:5]
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 12:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read ReportBridge's three procedures line by line, wrote 40 sample loads with expected totals"

### Wed, Mar 24, 2027

- 9:15 PM Vince Amato: Vince replies from Tucson at night: he remembers the surcharge rounding, not the minimum accessorial, and says the 2014 version had a bug he fixed by hand on the server and never committed. [S1:5]

### Thu, Mar 25, 2027

- 9:22 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:rbridge}/comments` "The version running on APP2 is not what is in source control. The deployed DLL has a different build date and the rounding differs by one case: half a cent r..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rbridge}/comments` "Then APP2 is the specification. Priya, please pull the deployed DLL and decompile it into a folder only we can read. I will write the tests from its behavior..."
- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Compared deployed and repo builds with Priya, wrote the ReportBridge rules as a test list"

### Mon, Mar 29, 2027

- 9:50 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:qtwo}/comments` "Four more only I know: the rate table reload order, how to unstick an EDI 214 batch, resetting a carrier's portal password, restoring the nightly dump to the..."

### Tue, Mar 30, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sorted all 27 modules, 17 integrations and 29 jobs into read, write and call by hand, found the four unnamed jobs"

### Wed, Mar 31, 2027

- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Working days from a small customer request to it running in production"
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Support calls a month about invoice versus dashboard differences" [S1:2]
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Engineers who can rerun month-end and onboard a carrier without help" [S1:8]

### Mon, Apr 5, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Snapshot rb_load_totals every night from April 5, read-only, kept 90 days" [S1:5]
- 3:45 PM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:tsnap}`
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Designed the nightly snapshot with Priya and wrote the first 18 ReportBridge rule tests"

### Tue, Apr 6, 2027

- 3:30 PM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:tsnap}`
- 3:36 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tsnap}/comments` "First two nights are in. 9,412 and 9,388 loads. The job runs at 2:40 am after ReportBridge finishes at 2:31, and I put a check on the row count so it complai..."

### Wed, Apr 7, 2027

- 11:05 AM Hector Alvarado: Ruth Pell phones Hector for the third time this quarter: her dashboard says $1,986.00 of accessorials for March and her own sheet says $2,402.00. [S1:6]
- 11:20 AM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:rrb}/comments` "Ruth at Pell River called again. Her contract moved the minimum accessorial to $6.00 in 2022 and the dashboard still shows $4.50 minimums. She has been payin..." [S1:6]
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lorraine decides whether and when Pell River's $6.00 minimum is corrected"

### Thu, Apr 8, 2027

- 10:18 AM Beth Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:mdays}/comments` "Seventeen days is the number that gets me to approve money. Please show me the same reading in the autumn, taken the same way, and I will not argue about the..."
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read the Web Forms pages and the four tools that talk to the customer database, listed each query"

### Fri, Apr 9, 2027

- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` (workaround) A lane's 'done when' line is words only. The project moves to Sequencing on Pradeep's say that the exit was met, with nothing recording which of the three exit conditions was checked..

### Mon, Apr 12, 2027

- 8:25 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:delphi}/comments` "Heard the word sequencing. If the order has Delphi near the front I am saying no now. Dispatchers will revolt, and the print engine has 20 years of carrier f..." [S1:7]
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:delphi}/comments` "It is not near the front. My draft says leave the Delphi client, the print engine and the EDI gateway as they are and write down how they work. Replacing wha..." [S1:7]

### Tue, Apr 13, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Rewrite RouteLedger on .NET 8 and Postgres 16 in one program" [S1:7]
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Dependency first, three parts, replace only what carries risk" [S1:7]
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Test and document ReportBridge and the workflows, replace nothing" [S1:7]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Part 1: freeze, test and record ReportBridge's three procedures"
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Part 2: replace the four Web Forms customer tools, one at a time"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Part 3: move the reconciliation tools off Access, write the workflow book"
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wrote the options paper, priced the three parts against the hours, built the leave-alone list"

### Wed, Apr 14, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:assess}/issue`
- 10:55 AM Dana Whitlock: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 11:20 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "B is what I would have asked for if I had known how to ask. The question I need to carry to Beth: what happens to the $52,800 if you find another ReportBridg..."
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Part 2 reads from tables Part 1 has already tested, so the hidden-logic risk is front-loaded. If a rule turns up in a page itself, I write it down as a chang..."

### Thu, Apr 15, 2027

- 9:28 AM Beth Sorensen: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 9:41 AM Beth Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Three years of the old way costs us more than $52,800 in engineer time alone, so B is fine by me. I need a purchase order number on every invoice, and anythi..."
- 10:50 AM Neil Garrity: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Dashboards in Part 2 means the carriers see something new by the fall. Good. Do not let it slip behind the fuel reconciliation stuff."
- 2:12 PM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:sgpell}/comments` "Agree to leave the rule alone for now and correct Pell River in the parallel run. I need the list of every carrier whose contract has moved off the 2014 numb..."
- 2:30 PM Lorraine Voss: `PATCH /t/{org}/projects/{project:main}/items/{item:sgpell}`

### Tue, Apr 20, 2027

- 10:08 AM Dana Whitlock: `GET /me`
- 10:44 AM Dana Whitlock: Beth signed the purchase order for $52,800 that morning, number PO-27-0418, and Dana carries it to her desk with the legal name Plainsway's contracts use. `GET /t/{org}/agreement`
- 10:52 AM Dana Whitlock: `POST /t/{org}/agreement/sign`
- 11:01 AM Dana Whitlock: `PATCH /t/{org}/projects/{project:main}`
- 11:12 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:36 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 12:05 PM Pradeep Tathineni: Approval history is just two signed lines and a note: nothing records that Beth's dollar threshold is a condition the next phase's changes have to be checked against. **(gap)** The $5,000 threshold Beth set lives only as text inside Dana's signed conditions. A later change over that amount is not checked against it..

### Thu, Apr 22, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff planning with Dana, Tomasz and Priya, set the three parts and the weekly meeting"

### Thu, Apr 29, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:assess}/payments`

### Mon, May 3, 2027

- 9:22 AM Pradeep Tathineni: `GET /me`
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Contain and map"
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Customer tools"
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Reconciliation and the workflow book"
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "ReportBridge rules as tests, with 90 days of recorded outputs" [S1:8]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Dependency map and the component decision register" [S1:8]
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Customer tools on a supported stack"
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The workflow book and one reconciliation report" [S1:8]
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "ReportBridge"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Customer pages"
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Reconciliation"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Left alone, documented"
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/events` "Plainsway weekly: Pradeep, Dana, Tomasz, Priya, 30 minutes"
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Decompile the deployed ReportBridge build and diff it against source control"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the ReportBridge rules as tests from the deployed build"
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "List every carrier whose contract has moved off the 2014 numbers"
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "ReportBridge tested and recorded: Part 1 done"

### Wed, May 5, 2027

- 10:35 AM Dana Whitlock: `GET /t/{org}/projects/{project:main}`
- 10:47 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Lorraine, I told legal you would need contract access for this. Whoever you ask, say it is for the billing rules project and send them to me."

### Mon, May 10, 2027

- 8:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:12 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Delphi dispatch client, print engine, EDI gateway: write how they work, change nothing" [S1:7]

### Tue, May 11, 2027

- 7:24 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:tleft}/comments` "First time anyone has asked me to write down why I left something alone. I will start with the print engine. It takes me four mornings." [S1:7]

### Wed, May 12, 2027

- 3:48 PM Pradeep Tathineni: Wednesday call with Dana, Tomasz and Priya: Priya's decompile is half done, Tomasz doubts the nightly snapshot survives Patch Tuesday.

### Thu, May 13, 2027

- 9:55 AM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`

### Fri, May 14, 2027

- 4:40 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Decompiled and diffed. Three differences between APP2 and the repo: the half-cent rounding, a hard-coded carrier id 4471 with its own fuel cap, and a try-cat..."
- 4:55 PM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`

### Mon, May 17, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "ReportBridge writes zero when it fails, and nothing downstream knows the difference"
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wrote the first 41 ReportBridge tests, found the zero-on-error path and the carrier 4471 cap"

### Tue, May 18, 2027

- 3:10 PM Lorraine Voss: `GET /t/{org}/projects/{project:main}/items/{item:rzero}/comments`
- 3:31 PM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:rzero}/comments` "Send me the 14 load numbers. If they are what I think, they are loads where a carrier was underbilled $4.50 or more. At 14 loads that is small, but I would r..."

### Wed, May 19, 2027

- 2:05 PM Lorraine Voss: `POST /t/{org}/docs` "carrier-contract-changes-since-2014.xlsx"
- 2:06 PM Lorraine Voss: `POST /t/{org}/docs/{doc:contracts}/done?p={project:main}` (workaround) The sheet has every carrier's negotiated rates in it and sits beside the engineers' files. Everyone on the project can open it..
- 2:14 PM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Nine carriers have contract changes since 2014 that ReportBridge never learned: six on the fuel schedule, two on the minimum accessorial, one on detention. P..."
- 2:20 PM Lorraine Voss: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`

### Thu, May 20, 2027

- 9:50 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:contracts}/download?p={project:main}`
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`

### Fri, May 21, 2027

- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 9:20 AM Pradeep Tathineni: Pradeep's May 31 due date fell on Memorial Day and in the close window, so nothing could be checked with Lorraine. He moves it to the Friday after.
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Mon, May 24, 2027

- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fuel surcharge rounding: 22 tests, one per fuel schedule in the 2014 table and the nine changed carriers" [S1:5]
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Minimum accessorial: 17 tests including the zero-on-error path and the $4.50 and $6.00 carriers"
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Detention rounding: 9 tests, including a load that crosses midnight Central and one that crosses the DST change"
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fuel surcharge tests: 22 written, 19 green on the recorded loads, 3 traced to carrier 4471's cap"

### Tue, May 25, 2027

- 10:28 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tfsc}/comments` "Carrier 4471 is a regional produce hauler that sales promised a fuel cap in 2016. It is in no contract file I can find, only in the code. I'd keep it and ask..."

### Wed, May 26, 2027

- 1:04 PM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:tfsc}/comments` "It's honored. Sales put it in an email, not a contract, and billing has been applying it by phone memory. Keep it. I will ask for an amendment so it is writt..."

### Thu, May 27, 2027

- 11:55 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items` "The nightly snapshot skipped May 26: the server rebooted for patches at 2:33 am"
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "The rerun reads the table as it stands at 8:15, which is the same one billing read, so the record is still right. What I don't like is the reboot window. Can..."
- 1:02 PM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I own the patch window. Moved to Saturdays at 11 pm starting June 5. APP2 only. The others wait until after close."
- 1:10 PM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`

### Tue, Jun 1, 2027

- 9:40 AM Pradeep Tathineni: June 1 is inside the close window. Pradeep opens nothing in billing and spends the day on the minimum accessorial tests.

### Wed, Jun 2, 2027

- 10:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmin}`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Minimum accessorial and detention tests written, 26 green, 9 left to explain with the zero path"

### Thu, Jun 3, 2027

- 10:12 AM Beth Sorensen: `GET /t/{org}/projects/{project:main}`
- 10:20 AM Beth Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "I see Part 1 ends June 25 and the first progress invoice follows. Please tell me by the 18th if it is not going to land, so I can move the accrual."

### Mon, Jun 7, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dependency map and component decision register: 27 modules, 17 integrations, 29 jobs" [S1:8]
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Filled the dependency map from the schema, the job list, the firewall rules and three days of interviews"

### Tue, Jun 8, 2027

- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Part 1 status, June 8"

### Wed, Jun 9, 2027

- 10:20 AM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:rzero}/comments` "I told Ruth we found why her numbers differ, and that it would be fixed with the carriers' contracts checked first. She asked if she gets back the difference..."
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:sgpell}/comments` "Lorraine, Ruth asked about getting the difference back. The invoices were right and she paid them, so there is nothing owed; the dashboard understated. That ..."
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/docs` "dependency-map-27-modules-17-integrations-29-jobs.xlsx" [S1:3]
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:depmap}/done?p={project:main}` (workaround) The map is a spreadsheet because 1NEON has no record for what reads or writes what. It will go stale the day someone changes a job, and nothing in the project will say so..
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tmap}/comments` "Draft map is up. Read your own rows. I have marked 4 of 27 modules as replace, 5 as wrap, 6 as refactor first, 12 as leave and document. Tell me where I have..."

### Thu, Jun 10, 2027

- 7:26 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:tmap}/comments` "The rate table loader is on your leave list and I agree. But the import tool for new carriers reads it twice and writes once, and that is not in your row. It..." [S1:7]
- 9:44 AM Kofi Mensah: Kofi at FuelSync answers the support ticket Priya filed: their file format has an 18-month-old change Plainsway's importer has been ignoring, and the new column is a surcharge adjustment. [S1:4]
- 10:30 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items` "FuelSync fuel card file: nightly SFTP, an extra surcharge adjustment column since 2025"
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fsync}/comments` "I am not touching the importer; it is Delphi and it is on the leave-alone list. Please write down the column and what it means in the workflow page for fuel ..."
- 3:15 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:tmap}/comments` "The accessorial disputes page is marked wrap. Carriers use it more than anything else on the site, and when it is down I get twelve calls in an hour. If you ..."
- 4:30 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tmap}/comments` "Row 19, the tax rate service client, is called by billing and by the Delphi tender screen, not only billing. Changing the service's response format would bre..." [S1:4]

### Fri, Jun 11, 2027

- 9:06 AM Pradeep Tathineni: `PATCH /t/{org}/docs/{doc:depmap}?p={project:main}`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tmap}/comments` "Corrected from your comments: the carrier import tool now writes to customers and reads the rate loader twice; the tax service has two callers; the disputes ..."
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmap}`
- 9:52 AM Pradeep Tathineni: Pradeep lists each of the 27 components with its decision. Four are replaced, five wrapped, six refactored first, twelve left alone and written up. Nobody can say who agreed to leave the twelve alone. **(gap)** Each of the 27 component decisions was agreed in comments or in Wednesday's call. The project holds one approval, for the whole plan, and no per-component record of who agreed.. [S1:7]
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Does anything write back into rb_load_totals besides ReportBridge?"

### Mon, Jun 14, 2027

- 3:20 PM Priya Raman: `GET /t/{org}/projects/{project:main}/items/{item:qwb}/comments`
- 3:25 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:qwb}/comments` "Yes. The macro workbook writes adjustment rows back into rb_load_totals when billing corrects a load by hand, about 40 a month. ReportBridge's next night the..." [S1:6]
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The reconciliation workbook edits ReportBridge's output table and ReportBridge reads the edits back" [S1:6]
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Tue, Jun 15, 2027

- 10:12 AM Dana Whitlock: `GET /t/{org}/projects/{project:main}/items/{item:rwb}/comments`
- 10:18 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:rwb}/comments` "Does this change the $52,800? Lorraine's tools were in Part 3 as a report, not as a rewrite of the way they write back."
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rwb}/comments` "Yes, by about $5,600. Making the new report accept adjustments and keep them apart from the output, with tests, is 46.5 hours I did not price. I'll write it ..."
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reconciliation adjustments get their own table and the new report reads them"

### Wed, Jun 16, 2027

- 4:05 PM Ruth Pell: Ruth Pell tells Hector on a Wednesday call that Pell River will not renew its dashboard add-on if the minimum accessorial is still $4.50 in September.

### Thu, Jun 17, 2027

- 9:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmin}`
- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tfsc}`
- 9:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tdet}`
- 9:25 AM Beth Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "$5,600 is over the $5,000 line I set, so I am reading it. It protects the number Lorraine signs under, which I care about. Approved from my side; Dana can sign."
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every ReportBridge test passes against the snapshot of every load, 73 nights"
- 10:40 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 10:52 AM Pradeep Tathineni: Beth's yes sits in a comment. When the auditor asks who okayed a change over her own limit, the answer is a comment and Dana's initials. **(gap)** Beth's approval of the change is a comment. Dana's initials are the only recorded signature, so the second approver the conditions asked for is not on the approval history..
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d4}`

### Mon, Jun 21, 2027

- 9:10 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "Ran the suite on all 73 nights this morning. 48 tests, 3,504 comparisons, 0 differences except the 14 zero-minimum loads and carrier 4471's cap, both expecte..."
- 10:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk1}`

### Tue, Jun 22, 2027

- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "If ReportBridge stops or the snapshot count drops: what to do before billing reads the table"
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Finished the ReportBridge suite, ran it with Priya, wrote the runbook and the Part 1 status"

### Wed, Jun 23, 2027

- 2:32 PM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "I read the runbook as the owner. Step 2 should say who decides a total is final: it is me, or Joanne when I am out. Please add her name."
- 3:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb1}` "1. Check the snapshot row count at 6:00. 2. If under 9,000 or any zeros, do not tell billing the totals are final. Lorraine, or Joanne Pruitt when she is out..."

### Thu, Jun 24, 2027

- 9:55 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "Part 1 is done from my side: tests, snapshot, runbook and the written dependency of each module on rb_load_totals. I'd like it to say the snapshot continues ..."

### Fri, Jun 25, 2027

- 10:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`

### Tue, Jun 29, 2027

- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Tue, Jul 6, 2027

- 9:15 AM Pradeep Tathineni: `GET /me`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "June close: QuickBooks export, accessorial summary and the reconciliation workbook agree with the recorded totals"

### Wed, Jul 7, 2027

- 3:10 PM Lorraine Voss: `GET /t/{org}/projects/{project:main}/items/{item:chk2}/comments`
- 3:20 PM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:chk2}/comments` "June reconciled. 43 hand corrections, and for the first time I can tell you which three were counted twice by the next night's run. The $212.40 difference be..."

### Thu, Jul 8, 2027

- 10:05 AM Lorraine Voss: `PATCH /t/{org}/projects/{project:main}/items/{item:chk2}`
- 10:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:40 AM Pradeep Tathineni: Pradeep notes that 'parallel' was a lane for Part 1's evidence and 'phase' is a lane for building, but one project can only sit in one lane, so Part 2 and the Part 1 evidence share the same card. **(gap)** Each part wants its own card in the lane its work is in (Part 1 in Parallel run while Part 2 is in Phase build). 1NEON moves the whole project.. [S1:7]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Load tracking page on .NET 8, shown beside the Web Forms page for the same load"
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Invoice view page: same layout, totals read from the invoice, not from rb_load_totals"
- 11:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Statement download: PDF through a supported library, byte for byte on totals"
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Carrier dashboards: the numbers Neil promised, on pages that read the invoice-matched totals"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 2:02 PM Tomasz Brzezinski: `POST /t/{org}/events` "Tomasz away: fishing trip, phone off"

### Fri, Jul 9, 2027

- 10:18 AM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:tload}`
- 10:30 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tload}/comments` "I would like to use the same masked sample for the design that Lorraine's team uses in the workbook. I will export 400 loads from the test restore tonight an..."
- 5:50 PM Priya Raman: Priya exports 400 loads from the test restore before dinner and uploads the file without checking the contact columns. `POST /t/{org}/docs` "load-sample-400.csv"
- 5:50 PM Priya Raman: `POST /t/{org}/docs/{doc:sample}/done?p={project:main}`

### Sat, Jul 10, 2027

- 9:20 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:sample}/download?p={project:main}`
- 9:27 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:sample}?p={project:main}`
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tload}/comments` "Priya, the sample had real dispatcher emails and a driver's cell in the contact columns. I opened it, deleted it, and it stays out of the project. Please run..."

### Mon, Jul 12, 2027

- 8:10 AM Tomasz Brzezinski: Tomasz leaves for two weeks of fishing in Minnesota with his phone off, after leaving his three written workflows and a sticky note on the build machine.
- 8:20 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:tleft}/comments` "Print engine, EDI gateway and carrier onboarding are written. Rate table reload is half done; it is on the build machine desktop in a file called REALLY-READ..."

### Wed, Jul 14, 2027

- 3:44 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items` "Brightline Haulage goes live Friday and the onboarding import fails on their fuel file"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:reqbl}/triage`

### Thu, Jul 15, 2027

- 10:36 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:reqbl}/comments` "Row 212 has a fuel step that is blank instead of zero. Tomasz's draft says to edit it to 0 before the load, and it does import after that. I wrote down the r..."
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ran the carrier onboarding import with Priya from Tomasz's draft, fixed row 212 and checked the first loads"
- 11:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:reqbl}`

### Tue, Jul 20, 2027

- 9:05 AM Priya Raman: Priya spends an hour with Pradeep on the load tracking page design and has no way to put her own time on the project; Plainsway's six hours a week each from her and Tomasz never appear. **(gap)** Priya's own hours on the project can't be logged here; only neon1 logs time, so Plainsway's side of the work, about 6 hours a week for each engineer, is invisible in the project..

### Wed, Jul 21, 2027

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Load tracking page: query design, status-event view, first screens"

### Mon, Jul 26, 2027

- 7:15 AM Tomasz Brzezinski: `GET /me`
- 7:33 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:reqbl}/comments` "Read the Brightline thread. Row 212 happens when a carrier's fuel step is blank instead of zero. I should have written that down in 2019. It is now in the bo..."

### Wed, Jul 28, 2027

- 9:45 AM Priya Raman: `POST /t/{org}/events` "Priya away: sister's wedding in Pune, then recovery"
- 2:24 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:tload}/comments` "Looked at the side-by-side with ten carriers' loads. The new page is faster and the status order matches. One difference: the old page showed delivered loads..."

### Thu, Jul 29, 2027

- 10:48 AM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:tload}`
- 10:55 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tload}/comments` "Moving this to August 6. The green was a one-line change, but I found that delivered with exceptions has a fourth color I had never seen, and I want it in be..."

### Fri, Jul 30, 2027

- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Load tracking release gate: Support has seen both pages for ten carriers and signs it"

### Tue, Aug 3, 2027

- 10:05 AM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:chkload}/comments` "Ran the side-by-side for ten carriers including two of our loudest. Delivered, exception, cancelled and the fourth color all match what dispatch sees. I'm co..."
- 10:30 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:chkload}/comments` "Confirmed with Priya: the load page shows no dollar amounts, so nothing on it comes from the reporting table. Fine from billing."
- 11:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkload}`

### Thu, Aug 5, 2027

- 9:05 AM Beth Sorensen: `GET /t/{org}/projects/{project:main}`
- 9:12 AM Beth Sorensen: `POST /t/{org}/projects/{project:main}/items/{invoice:p1}/comments` "Part 1 invoice is in AP's queue for the 12th, PO number matched. I noticed the page says Part 2 is on schedule; I will ask Dana the same question when it is ..."

### Fri, Aug 6, 2027

- 8:30 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tload}/comments` "Released at 8:20 this morning after the Thursday backup. The fourth color is in. Old page stays on the other IIS server for 30 days, behind a link only suppo..."
- 8:44 AM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:tload}`
- 3:10 PM Neil Garrity: `POST /t/{org}/projects/{project:main}/items/{item:tload}/comments` "Opened it from the Phoenix airport on my phone and it just loaded. The old one never did that. Tell Priya thank you from me."

### Tue, Aug 10, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Part 2 status, August 10"
- 11:31 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:tinv}/comments` "I can lend you Gareth from the Web Forms team for code review while Priya is away. Tell me when and I will move his standup."
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tinv}/comments` "Yes, please, Wednesday afternoon. He only needs to read the query and the totals code; he does not need to know ReportBridge exists."

### Wed, Aug 11, 2027

- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Invoice view page: totals from the invoice tables, both figures shown, read with Gareth"

### Thu, Aug 12, 2027

- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`

### Mon, Aug 16, 2027

- 7:55 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items` "Snapshot count was 6,214 on Monday morning, not 9,000: the Saturday patch window held APP2 longer than planned"
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I reran it at 9:40 and the count came back 9,262. Lorraine's step 2 stopped billing from reading the short table at 8, which is exactly what it was written f..."
- 9:55 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "My patch order. APP1 hung on a stuck update and I did not check it Saturday night. Next time I reboot APP2 only and APP1 waits until the 5th. Sorry."
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`

### Wed, Aug 18, 2027

- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Invoice view page finished, 31 sample invoices compared with the Web Forms page"

### Tue, Aug 24, 2027

- 9:25 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tinv}/comments` "Back, and read the invoice view code over the weekend. One finding: the page rounds the sum of lines, not each line, and the old page rounded each. On 3 of 3..."
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tinv}/comments` "Agreed, match the invoice as billing prints it. Per-line rounding then. I'll rerun the 31 and add 80 more from the Pell River and Brightline accounts."

### Wed, Aug 25, 2027

- 2:35 PM Ruth Pell: Hector walks Ruth through the new invoice view on a call: her March invoice $2,402.00 on one side and the dashboard figure $1,986.00 beside it, with the line that explains the $6.00 minimum. [S1:6]
- 3:02 PM Hector Alvarado: `GET /t/{org}/projects/{project:main}/items/{item:tinv}/comments`
- 3:10 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:tinv}/comments` "Ruth finally saw why the dashboard was wrong without me saying a word. She said it is the first time she has not had to take our word for it. She wants the i..."

### Thu, Aug 26, 2027

- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Invoice view release gate: 111 invoices match to the cent and Support has seen the both-figures line"
- 12:02 PM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:chkinv}/comments` "111 of 111, nothing off by a cent. I signed it in my head yesterday; here it is in writing. Release today is fine, my window opens Saturday."
- 12:20 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:chkinv}/comments` "Support signs. I'll tell the floor the invoice page has a new line with two numbers on it, and what it means."
- 12:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkinv}`
- 2:30 PM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:tinv}`

### Tue, Sep 7, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:40 AM Priya Raman: `GET /t/{org}/projects/{project:main}/items/{item:tstmt}/comments`
- 9:48 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:tstmt}/comments` "Statement template found something else. The old Crystal template rounds a carrier's total to whole dollars when a flag in the carrier record is set. Nine ca..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A second rule hiding in a report template: nine carriers' statements round to whole dollars" [S1:5]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Statement tool carries the whole-dollar rounding for nine carriers as a visible setting"

### Wed, Sep 8, 2027

- 10:12 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Fine. Is this a rule we should also expect in the dashboards? Please check before I explain a third one to Beth."
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "I read all five dashboard widgets' queries yesterday; they only sum and count. The rounding is a print-time rule, so it is the statements only. I would still..."
- 11:10 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Thu, Sep 9, 2027

- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Statement tool: PDF layout, whole-dollar setting, 54 past statements compared page by page"

### Fri, Sep 10, 2027

- 2:05 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:tstmt}/comments` "Called the nine carriers' billing contacts about the two figures on the PDF. Seven said fine, one wants it off the page, and Pell River's Ruth asked if she c..."

### Mon, Sep 13, 2027

- 11:22 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:sgpell}/comments` "Pell River: yes, turn the whole-dollar flag off, and apply the $6.00 minimum with the rest of the nine carriers' contract rules when the rules table goes in...."
- 11:35 AM Lorraine Voss: `PATCH /t/{org}/projects/{project:main}/items/{item:sgpell}`

### Tue, Sep 14, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Carrier rules table: ReportBridge reads minimums, fuel schedules and caps from a table instead of the 2014 numbers"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dashboards: five widgets, source and last-computed time on each"

### Wed, Sep 15, 2027

- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Statement release gate: 54 past statements match page by page, nine whole-dollar carriers show both figures"

### Thu, Sep 16, 2027

- 10:20 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:chkstm}/comments` "I read six statements, three of them whole-dollar. Both figures show and the larger one is the invoice. The page order matches. Billing signs."
- 2:35 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:chkstm}/comments` "Support signs. I printed one and held it next to the old one and could not tell them apart except for the second figure at the bottom."
- 3:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkstm}`
- 3:15 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:trules}/comments` "Rules table is in the test environment. 70 of 70 green. I changed the rounding source from a constant to a lookup and nothing else, and the diff is 58 lines...."

### Fri, Sep 17, 2027

- 9:10 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:trules}/comments` "I read the 58 lines. It is the smallest change anyone has made to that service. I do not like that it is in the service at all, but I like it better than a n..."

### Mon, Sep 20, 2027

- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Customer tools on a supported stack: Part 2 done"

### Tue, Sep 21, 2027

- 9:30 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:trules}/comments` "Deployed at 7:10 this morning. First run tonight; I will look at the snapshot at 6 and tell Lorraine before 8 either way."

### Wed, Sep 22, 2027

- 7:15 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:trules}/comments` "First night: 9,301 loads, no zeros, and the nine carriers' totals moved by the amounts Lorraine predicted. Pell River's accessorial for yesterday is now $6.0..."
- 7:40 AM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:trules}`

### Thu, Sep 23, 2027

- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dashboards: five widgets built, wired to the invoice-matched totals, compared with last month's invoices"

### Fri, Sep 24, 2027

- 10:25 AM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:tdw}/comments` "Walked three carriers through the dashboards. They like the last-computed time at the bottom of each box. One wants a CSV export of the disputes widget; I to..."
- 10:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tdash}`
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tdw}`
- 11:01 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tstmt}`
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`

### Mon, Sep 27, 2027

- 9:12 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "September close: export, summary and invoices agree to the cent for every carrier"

### Tue, Oct 5, 2027

- 9:36 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:chk3}/comments` "Not clean. 38 loads, 11 cents total, across four carriers. Every one has a FuelSync fuel adjustment on it. The new totals and the invoices disagree where bef..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eleven cents across 38 loads in September: the 15th FuelSync column the importer drops"
- 10:30 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Confirmed. I compared the 38 loads' FuelSync lines with the importer's table. Every adjustment is missing on the settlement side only. This was in the ticket..."
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "The importer is on the leave-alone list because it works. It also drops a column, so it works wrongly. This one deserves an exception, and Tomasz is the one ..."

### Wed, Oct 6, 2027

- 7:25 AM Tomasz Brzezinski: `GET /t/{org}/projects/{project:main}/items/{item:inc3}/comments`
- 7:40 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Read the column list. It is one field and one assignment in the fuel import unit. I can do it in an hour and test it on September's file. I do not want to re..."
- 9:50 AM Dana Whitlock: `GET /t/{org}/projects/{project:main}/items/{item:inc3}/comments`
- 9:55 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Approved, with a rule: it goes in the register as an exception to leave-alone, with the date and Tomasz's name, so nobody quotes it later as a reason to rewr..." [S1:7]
- 10:30 AM Pradeep Tathineni: The register of component decisions lives as a file, and the exception to a leave-alone decision is a comment: nothing in the project shows the twelve left-alone components and the one now opened. **(gap)** The importer's decision changes from leave to refactor, and the only record is Dana's comment. The register file still says leave..
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`

### Thu, Oct 7, 2027

- 10:48 AM Kofi Mensah: Kofi at FuelSync confirms on the portal that the 15th column is per-gallon adjustment in cents and that two more optional columns arrive in November. [S1:4]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fuel import reads the 15th FuelSync column; test on September's file"

### Fri, Oct 8, 2027

- 7:20 AM Tomasz Brzezinski: `PATCH /t/{org}/projects/{project:main}/items/{item:tfuel}`

### Wed, Oct 13, 2027

- 8:25 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:tfuel}/comments` "Change made on the old build machine, compiled, tested on September's file: 38 loads now carry the adjustment and the 11 cents are gone. Tested November's op..."

### Thu, Oct 14, 2027

- 9:50 AM Tomasz Brzezinski: `PATCH /t/{org}/projects/{project:main}/items/{item:tfuel}`
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk3}`
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` (workaround) A move back a lane is a free-text reason. Nothing stops a project from leaving Parallel run with a failed check, or shows the failed check as the reason in the lane's history..

### Fri, Oct 15, 2027

- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One reconciliation report in billing: invoices, export and summary on one page, adjustments kept apart"
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Tue, Oct 19, 2027

- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reconciliation report: adjustments table, who made each correction and why, first report on the September data"

### Wed, Oct 20, 2027

- 10:06 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:trep}/comments` "Opened the September report on my own data. I can see the three corrections that were double-counted last month without the workbook. Joanne asks for a colum..."

### Thu, Oct 21, 2027

- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trep}/comments` "Carrier invoice number added as a column and as a search. Moving the review of the layout to Tuesday, November 9, so it uses the October numbers when the clo..."
- 2:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trep}`

### Fri, Oct 22, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Workflow book: fourteen procedures, each with who runs it, what it reads and writes, and what breaks first" [S1:8]
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Book pages 1 to 5: the Delphi print engine, EDI gateway, carrier onboarding, rate table reload, EDI 214 unstick" [S1:8]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Book pages 6 to 11: ReportBridge, snapshot, fuel import, statements, invoice reissue, dashboard refresh" [S1:8]
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Book pages 12 to 14: month-end rerun, patch window, the 28th-to-3rd freeze" [S1:8]

### Mon, Oct 25, 2027

- 9:35 AM Tomasz Brzezinski: `PATCH /t/{org}/projects/{project:main}/items/{item:bk1}`
- 9:44 AM Tomasz Brzezinski: `POST /t/{org}/projects/{project:main}/items/{item:bk1}/comments` "Pages 1 to 3 are in. Gareth ran the EDI unstick from the page this morning and got stuck at step four because I wrote delete when I mean move to the hold fol..."

### Tue, Oct 26, 2027

- 11:22 AM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:tbook}/comments` "One more procedure the book is missing: what Support tells a carrier whose dashboard is blank. Half of them are the same three causes and I keep them in my h..."
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Book page 15: the blank dashboard, three causes and what Support says" [S1:8]

### Wed, Oct 27, 2027

- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read pages 1 to 5 of the book with Tomasz, ran the rate table reload from the page on the test box"

### Fri, Oct 29, 2027

- 10:44 AM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:bk2}`
- 11:10 AM Tomasz Brzezinski: `PATCH /t/{org}/projects/{project:main}/items/{item:bk1}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Thu, Nov 4, 2027

- 10:12 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:chk3}/comments` "October reconciled and it is clean: 41 hand corrections, none double-counted, no cent difference for any carrier, including the four with FuelSync adjustment..."
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk3}`
- 11:40 AM Beth Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:chk3}/comments` "Good. The final invoice should reconcile to $52,800 plus the two changes, $60,800 in all. Please put the changes as their own lines so my team can match the ..."

### Fri, Nov 5, 2027

- 10:15 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Release gate: Lorraine and Hector both sign that the rules table, new pages and fuel import stay as they are"

### Mon, Nov 8, 2027

- 8:42 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:sggate}/comments` "Billing signs: October clean, September explained, the nine carriers on the rules table, the reconciliation report is what my team will use from December."
- 1:15 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:sggate}/comments` "Support signs. Calls about differences were 7 in October, down from 26. Please tell the three carriers who said they would call back that the dashboards are ..."
- 1:30 PM Lorraine Voss: `PATCH /t/{org}/projects/{project:main}/items/{item:sggate}` (workaround) A sign-off has one assignee, so Lorraine closes it after both signatures are in comments. Nothing records that Hector's signature is also required..

### Tue, Nov 9, 2027

- 8:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:40 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:bk2}/comments` "Pages 6 to 11 written. Joanne ran the ReportBridge rerun and the snapshot check from the pages on Friday while I sat on my hands. She asked three questions a..." [S1:8]
- 10:55 AM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:bk2}`
- 11:30 AM Lorraine Voss: `PATCH /t/{org}/projects/{project:main}/items/{item:bk3}`
- 2:10 PM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:bk4}/comments` "Page 15 done. Three causes of a blank dashboard: the carrier has no loads this month, their user was disabled, or the nightly totals are late. A new support ..."
- 2:22 PM Hector Alvarado: `PATCH /t/{org}/projects/{project:main}/items/{item:bk4}`
- 3:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trep}`
- 3:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tbook}`
- 3:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}`
- 3:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg2}`

### Wed, Nov 10, 2027

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/docs` "routeledger-workflow-book-v1.pdf" [S1:8]
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:book}/done?p={project:main}`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/docs` "dependency-map-and-component-register-final.xlsx" [S1:8]
- 9:59 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:reg}/done?p={project:main}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/docs` "parity-report-june-to-october-closes.pdf"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:parity}/done?p={project:main}`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Billing: ReportBridge rules, the rules table, the reconciliation report and the freeze belong to Lorraine and Joanne" [S1:6]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Support: the four customer pages, the dashboards and the blank-dashboard page belong to Hector's floor" [S1:6]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Engineering: the register, the dependency map and fourteen workflows belong to Tomasz, Priya and Gareth" (workaround) A handover that goes to three groups with different owners is three items, each accepted by one person. 1NEON has no handover checklist per owner under one handover.. [S1:7]
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joanne runs month-end and the ReportBridge rerun from the book with Priya at the next desk"
- 11:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mpeople}`
- 12:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcalls}`
- 12:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdays}`
- 12:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}` "Pradeep's three accounts on the build machine, the cloud console and the repository are closed; every service runs under a Plainsway account Priya owns."
- 12:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}` "Domain admin on APP1, APP2 and WEB1 is Tomasz and Priya; Pradeep's temporary admin was removed November 9."
- 12:49 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}` "The book, the register, the dependency map and the parity report are in Files; Dana, Lorraine and Hector walked through them on November 10."
- 12:53 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}` "Joanne and Gareth ran the book's procedures from the pages; see the training record."
- 12:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}` "The three Access files and the macro workbook were archived read-only November 9 and removed from the four desktops. The Delphi client, print engine and EDI ..."

### Thu, Nov 11, 2027

- 8:30 AM Beth Sorensen: `POST /t/{org}/projects/{project:main}/items/{item:mdays}/comments` "Six days against the 17 I asked about in April. Three was the target and we did not get it, but I said I would not argue and I will not. Show me the same num..."

### Fri, Nov 12, 2027

- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}` "Pradeep's access to the servers and the database is gone. His project access stays for the care plan through February."
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hfbill}`
- 9:47 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hfsup}`
- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hfeng}`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`

### Mon, Nov 15, 2027

- 9:05 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:hfbill}/comments` "Joanne ran the rerun and the snapshot check from the book last week with nobody beside her, and I read the new report myself. I accept billing."
- 9:30 AM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:hfsup}/comments` "The floor answered blank-dashboard calls from the page all last week without escalating. Support accepts."
- 10:44 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:hfeng}/comments` "I read every row of the register against what I know, and ran four workflows without Pradeep. Tomasz agrees; he said so, in his way, by saying nothing."
- 11:05 AM Pradeep Tathineni: Billing, Support and Engineering each say yes in a comment, but only Dana can sign for the project, so the three owners who will live with the handover have no signature of their own. **(gap)** Only the project's decision maker can accept a handover step. Lorraine, Hector and Priya, who own the three parts, accept in comments and Dana signs for all of them..
- 11:10 AM Dana Whitlock: `GET /t/{org}/projects/{project:main}`
- 11:42 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/handover/accept`

### Tue, Nov 16, 2027

- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`
- 8:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan: six hours a month through February for fixes, the December close and the next carrier rule"

### Wed, Nov 17, 2027

- 8:36 AM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items` "Dashboard 'last computed' shows an hour early since the clocks went back on the 7th"
- 9:50 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "My bug. I stored the run time as Central and converted it as if it were UTC before the clock change. Fix is one line and a test for the first Sunday in Novem..."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dashboard time zone defect: the DST test and the one-line fix, reviewed with Priya"

### Thu, Nov 18, 2027

- 9:08 AM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}`
- 1:20 PM Neil Garrity: `GET /t/{org}/projects/{project:main}`
- 2:25 PM Neil Garrity: `POST /t/{org}/projects/{project:main}/items/{item:tdash}/comments` "Carriers at the Nashville conference asked me for the dashboards by name. Two want the CSV export Hector mentioned; I told them the next release. Please keep..." [S1:2]

### Mon, Nov 22, 2027

- 9:15 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/dispute`

### Wed, Dec 1, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`

### Thu, Dec 2, 2027

- 9:44 AM Beth Sorensen: `POST /t/{org}/projects/{project:main}/items/{invoice:final}/comments` "Supplemental release PO-27-0418-S1 for $8,000 is signed and sent to AP this morning. Dana, you can tell Pradeep to resolve it."
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/dispute/resolve`
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What we would do the same, and what we would do sooner"

### Fri, Dec 3, 2027

- 9:20 AM Dana Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "Adding one of mine: I should have asked in February whether any of our systems was not in the code base. The first meeting would have been shorter."

### Mon, Dec 6, 2027

- 9:22 AM Lorraine Voss: `GET /t/{org}/projects/{project:main}/items/{item:hfbill}/comments`
- 9:30 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:hfbill}/comments` "November closed Friday. Joanne ran it and the rerun alone, 38 hand corrections, no difference, no call to Priya. That is what the handoff was supposed to mean."
- 12:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`

### Thu, Dec 9, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care: entered a new rule for a tenth carrier into the rules table with Lorraine, ran the tests"

### Wed, Dec 15, 2027

- 10:05 AM Lorraine Voss: `POST /t/{org}/projects/{project:main}/items/{item:hfbill}/comments` "Thirty days, no billing difference reported by anyone, my desk or a carrier. I am saying it so it is written."
- 10:30 AM Hector Alvarado: `POST /t/{org}/projects/{project:main}/items/{item:hfsup}/comments` "November calls about differences: 5. Pell River did not mention the minimum once, and Ruth renewed the dashboard add-on yesterday."

### Thu, Dec 16, 2027

- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` [S1:7]
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
