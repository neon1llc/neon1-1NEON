# WFA-E04: Three people stop retyping 46 supplier invoices a day, and the credits run out on day 19

Smoky Hill Equipment Co. (62 staff, 3 yards, a 3-person parts desk), workflow automation, involved, core workflow, 2027-03-01 to 2027-11-12.

A Kansas farm and construction equipment dealer has three people reading about 46 supplier PDFs a day and typing each into Excel and then the dealer system. Pradeep builds a mailbox-to-exception-queue flow, pilots it beside the old way through planting and wheat harvest, and survives a silent credit cutoff, an expired login and a supplier's new invoice layout. An approval hold and an audit export for the auditor are added by change, and the desk hands over in September.

Replay: 350 events, 330 calls; 323 native, 2 workaround, 8 gap, 17 outside 1NEON; 5 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Marguerite Teller, Controller | admin | sponsor, decision_maker | Office 7:30 to 4:30 Monday to Friday; reads mail on her phone; slow to answer in the last two and first two business days of a month; signs up to $15,000 on her own |
| Dale Hruska, Parts Manager | editor | sponsor, process_owner | On the counter 6:30 to 3:30; phone-first, writes lowercase in short lines; out of reach April 12 to May 21 (planting) and June 21 to July 9 (wheat harvest) except for real emergencies |
| Imani Ferreira, Parts Specialist, receiving | editor | stakeholder, exceptions_owner | 8 to 5 at the scanner and the receiving screen; careful, numbers her steps; out June 28 to July 9 for her daughter's wedding |
| Bao Tran, Parts Specialist | editor | stakeholder, exceptions_owner | Works 10:30 to 7 so he catches the evening mail; skeptical, wants proof on his own worst invoices |
| Kofi Adeyemi, Systems Administrator, Plainsline Managed IT | editor | tech_contact | On site Tuesdays and Thursdays and answers the thread from the office other days; every change goes through a ticket and takes up to two days |
| Gwen Ostrowski, Accounts Receivable Coordinator, Ironwood Hydraulics | outside 1NEON | supplier | Not on 1NEON; answers Dale's phone calls, rarely email |
| Nadine Albrecht, Support Analyst, Meridian Dealer Systems | outside 1NEON | vendor | Not on 1NEON; works the vendor's ticket queue Monday to Friday |
| Stephen Pruitt, Auditor, Pruitt & Vance CPAs | outside 1NEON | auditor | Not on 1NEON; fieldwork the last week of August and the first of September; asks Marguerite for everything |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Microsoft Customer Stories, customer story](https://www.microsoft.com/en/customers/story/1628106064451804013-komatsu-australia-manufacturing-power-automate) (large)
  1. "source their parts from over 250 global OEMs and local suppliers"
  2. "receives hundreds of invoices per day."
  3. "the parts department, which consists of three people"
  4. "Each invoice had to be read by one of the three team members, entered by hand into Excel"
  5. "Delays in the invoicing fixing process may also result in issues downstream."
  6. "The invoices are usually sent as PDFs to a shared Microsoft Outlook inbox monitored by the parts department."
  7. "The solution was developed in just three weeks"
  8. "The team used a sample size of 10 invoices to train the model with a 99 percent accuracy score"
  9. "Processed invoices are achieved into a separate table in the SQL database for audit history."
  10. "saving over 300 labor-intensive manual entry hours for a single supplier alone"

## Log

### Mon, Mar 1, 2027

- 10:12 AM Marguerite Teller: Marguerite emails Pradeep after Kofi at their IT provider says the invoice pile is a flow job, not a server job. She counts 40 to 70 supplier PDFs a day. [S1:2]

### Tue, Mar 2, 2027

- 9:35 AM Pradeep Tathineni: On a 40-minute call Marguerite and Dale describe three people reading every PDF and typing it into Excel. Pradeep asks for a week at the desk before he quotes anything. [S1:4]
- 4:04 PM Pradeep Tathineni: `GET /me`
- 4:11 PM Pradeep Tathineni: `POST /orgs` "Smoky Hill Equipment Co."
- 4:19 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/projects` "Supplier invoices without the keying" [S1:3]

### Wed, Mar 3, 2027

- 7:42 AM Marguerite Teller: Marguerite opens the invitation at her desk at 7:40, before the AP run starts. `GET /me`
- 7:47 AM Marguerite Teller: `GET /t/{org}/projects/{project:inv}`
- 7:58 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items` "Parts invoices are keyed by hand twice and the desk is weeks behind in April and September" [S1:4]
- 8:09 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:ask}/comments` "The auditors asked last October why 31 invoices were paid with no receiving line behind them. Nothing was wrong, the desk was just three weeks behind, but I ..."
- 12:21 PM Dale Hruska: Dale opens the invitation on the counter terminal at lunch, between a hydraulic-hose customer and a phone call. `GET /me`
- 12:30 PM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:ask}/comments` "three of us read every pdf and type it in twice, once in the excel log and once in receiving. 40 to 50 a day, 70 when ironwood does their month end dump. apr..." [S1:5]
- 5:21 PM Bao Tran: Bao signs in near the end of his shift, after the counter slows down. `GET /me`
- 5:33 PM Bao Tran: `POST /t/{org}/projects/{project:inv}/items/{item:ask}/comments` "I'm not against it. What worries me is a program guessing at a part number and me finding out three weeks later when a customer is standing at the counter wi..."

### Thu, Mar 4, 2027

- 8:04 AM Imani Ferreira: `GET /me`
- 8:21 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items/{item:ask}/comments` "Here is my day. 1. Open the shared mailbox, one PDF at a time. 2. Find the PO in the dealer system. 3. Type the header into the Excel log. 4. Type each line...." [S1:4]
- 9:37 AM Kofi Adeyemi: `GET /me`
- 9:52 AM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items/{item:ask}/comments` "On licensing: your Microsoft 365 plan doesn't include the premium connectors or AI Builder in Power Automate. That's a per-user licence plus a capacity add-o..."

### Fri, Mar 5, 2027

- 4:58 PM Pradeep Tathineni: `GET /me`
- 5:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:ask}/comments` "Thank you all. Imani's seven steps are the clearest map I've been given. I'll be at the parts desk Tuesday and Wednesday from 8 with a stopwatch on my phone,..."
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Every step between a PDF landing and a received line" [S1:4]
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "The parts-invoices shared mailbox and the folders PDFs end up in" [S1:6]
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Meridian dealer system: Parts Receiving screen R-12 and the PO table"
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Invoice Log 2027.xlsx on the S drive"
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Ten recent invoices from each of the five busiest suppliers, and the PO each one matched" [S1:8]

### Mon, Mar 8, 2027

- 8:48 AM Imani Ferreira: `GET /me`
- 9:15 AM Imani Ferreira: `POST /t/{org}/docs` "ironwood-feb-statement.pdf"
- 9:16 AM Imani Ferreira: `POST /t/{org}/docs/{doc:iron}/done?p={project:inv}`
- 9:31 AM Imani Ferreira: `POST /t/{org}/docs` "pawnee-filter-sample-invoices.pdf"
- 9:31 AM Imani Ferreira: `POST /t/{org}/docs/{doc:pawnee}/done?p={project:inv}`
- 9:44 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items/{item:samples}/comments` "That's Ironwood and Pawnee. I'll do Gage, Kestrel and Highline tomorrow, the scanner is tied up with the Abilene delivery slips until after lunch."
- 5:02 PM Pradeep Tathineni: `GET /me`
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:samples}/comments` "Imani, the Ironwood file is their February statement, one page listing invoice numbers. What I need are the invoices themselves, the six-page ones with the h..."

### Tue, Mar 9, 2027

- 8:03 AM Pradeep Tathineni: Pradeep sits at the parts desk from 8 with a stopwatch on his phone and times 34 invoices from the PDF opening to the receiving line saved, watching Imani and Bao work. [S1:4]
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Parts desk day one: 34 invoices timed, steps mapped with Imani and Bao"

### Wed, Mar 10, 2027

- 8:10 AM Pradeep Tathineni: Second morning at the desk: 29 more invoices timed, including the fax scans, and Pradeep watches Dale walk a handwritten price-variance note to the counter.
- 8:21 AM Imani Ferreira: `POST /t/{org}/docs` "ironwood-invoices-feb-12.pdf"
- 8:22 AM Imani Ferreira: `POST /t/{org}/docs/{doc:iron2}/done?p={project:inv}`
- 8:30 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items/{item:samples}/comments` "Right ones this time, twelve of them. Sorry about the statement, it was the only Ironwood thing on top of the pile. Gage, Kestrel and Highline are in the pil..."
- 2:15 PM Bao Tran: `POST /t/{org}/docs` "fax-and-photo-invoices-march.pdf"
- 2:16 PM Bao Tran: `POST /t/{org}/docs/{doc:scans}/done?p={project:inv}`
- 2:24 PM Bao Tran: `POST /t/{org}/projects/{project:inv}/items/{item:samples}/comments` "These are the ones I don't expect a program to like: fax-to-email from the three little suppliers in Abilene and McPherson, and a photo Dale took of a slip a..."
- 4:48 PM Pradeep Tathineni: `GET /me`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Desk minutes per supplier invoice, PDF opened to receiving line saved" [S1:4]
- 5:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Days from the invoice email to the line received in the dealer system" [S1:5]
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Where an invoice goes wrong: price off the PO, quantity short, no PO, credit memos, cores, duplicates" [S1:5]
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:steps}/comments` "Timing result: 63 invoices, 4.5 minutes on average. Ironwood is about 3,100 invoices a year at 6.2 minutes, which is roughly 320 hours of typing for one supp..." [S1:10]

### Thu, Mar 11, 2027

- 10:30 AM Dale Hruska: `GET /me`
- 10:41 AM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:exc}/comments` "ironwood changes list price twice a year and never tells us, so price off the PO is half of what lands on my counter. the cores are the other half. nobody kn..."

### Fri, Mar 12, 2027

- 1:05 PM Gwen Ostrowski: Dale phones Gwen at Ironwood asking for a CSV or EDI feed. She says their invoices stay PDF-only until their own system switch this summer, and a second invoice email goes out if the first bounces. [S1:6]
- 5:40 PM Pradeep Tathineni: `GET /me`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Planting: the desk can't test anything from April 12 to May 21"
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "A person sees every invoice that doesn't match its PO before the receiving line is saved"
- 6:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Every PDF and every result is kept where the auditor can read it" [S1:9]
- 6:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "The twelve suppliers that send 82 percent of the invoices are read line by line, cores included" [S1:1]
- 6:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Fax scans and driver photos go to a person, not the reader"

### Tue, Mar 16, 2027

- 10:10 AM Nadine Albrecht: Nadine at Meridian answers Pradeep's ticket: the dealer system has no API for receiving. A nightly job reads a fixed-width file from a folder, and the import module costs $480 to switch on. [S1:6]
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "The dealer system takes receiving only as a fixed-width file dropped by 9 pm"
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "The reader gets a part number wrong and nobody sees it until a customer waits" [S1:8]
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Power Automate and AI Builder need licences the Microsoft 365 plan does not include"

### Wed, Mar 17, 2027

- 9:05 AM Kofi Adeyemi: `GET /me`
- 9:14 AM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items/{item:rk2}/comments` "Priced it with our licensing partner. Power Automate Premium is $15 per user per month and the AI Builder add-on is $500 a month for one pack. We can start o..."
- 9:22 AM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items` "Microsoft 365 tenant: seats, mail, who administers it"

### Thu, Mar 18, 2027

- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "A: a flow reads each invoice, checks it against the PO, and only the exceptions reach a person" [S1:7]
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "B: simplify what comes in and stop checking by eye"
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "C: change nothing and add a half-time clerk"
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/proposals`

### Fri, Mar 19, 2027

- 8:15 AM Marguerite Teller: `GET /me`
- 8:19 AM Marguerite Teller: `GET /t/{org}/projects/{project:inv}`
- 8:52 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "Two questions before I take this to the owner. When you're done, who owns the flow, and what do we pay each month to keep it running? I would rather know the..."
- 2:40 PM Dale Hruska: `GET /me`
- 2:48 PM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:optb}/comments` "b looks fine to me and its cheap. only worry is we still type every line once. i have a counter to run in april"
- 6:25 PM Bao Tran: `GET /me`
- 6:34 PM Bao Tran: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "If it's A I want my ten worst invoices run through it before anyone says 99 percent to me. Where do I put them, and do I get to see what it read?" [S1:8]

### Mon, Mar 22, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "Marguerite, the flow lives in Smoky Hill's tenant under a service account, so you own it and Kofi can see it. Running cost is Power Automate Premium at about..."
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "Bao, yes. It goes in as a condition of the approval: your ten worst run through before the pilot starts, and you see what it read next to what you would have..."
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:optb}/comments` "Dale, with B every line is still typed once, so Ironwood's batch on the 30th would sit until someone had a day for 212 invoices. B is a fair, cheaper choice ..."

### Tue, Mar 23, 2027

- 9:20 AM Marguerite Teller: `GET /me`
- 9:31 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:optc}/comments` "C is my number, about $24,000 a year for a half-time clerk. I don't think it's a serious option, I just want it written down so the owner can see I looked."
- 9:44 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "Option A is under my $15,000 limit. Before AP can pay anything I need your W-9 and ACH details, and every invoice has to show our PO number or it gets sent b..."
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "I'll email the W-9 and ACH details this afternoon. The invoice has no field for a PO number, so I'll type yours into the note on each one. If AP wants it som..." (workaround) The invoice has no field for the client's PO number, so Pradeep types it into the note on every invoice and emails the W-9 and ACH details outside 1NEON..
- 4:58 PM Pradeep Tathineni: Marguerite's AP system rejects any invoice without the client's PO number or remittance details, so Pradeep keeps both in an email thread with her instead of on the invoice. **(gap)** Invoices carry no client PO number, remit-to bank details or W-9 link..

### Wed, Mar 24, 2027

- 11:01 AM Dale Hruska: `GET /me`
- 11:05 AM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "ok the 99 isnt what i care about. i care that when ironwood sends 212 invoices on the 30th nobody is typing till the 9th. if it fixes that im for a"

### Thu, Mar 25, 2027

- 9:25 AM Marguerite Teller: `GET /me`
- 9:30 AM Marguerite Teller: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:44 AM Marguerite Teller: `POST /t/{org}/agreement/sign`
- 9:58 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/approve`
- 10:04 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "Signed for A. The owner saw it Tuesday and said go. Dale, Imani, Bao: Pradeep's test on the worst invoices happens before the pilot starts, and that is my co..."

### Fri, Mar 26, 2027

- 3:48 PM Pradeep Tathineni: `GET /me`
- 3:55 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:inv}` **(gap)** not recorded: project.viewed.
- 4:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/move`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/parts` "Map and train"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/parts` "Build the flow"
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/parts` "Pilot beside the old way"
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/parts` "Cutover and handover"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/labels` "Exception"
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/labels` "Supplier layout"
- 4:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/labels` "Licence and login"
- 4:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/labels` "Dealer system import"
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/deliverables` "Matched invoices arrive in the dealer system as received lines, untyped"
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/deliverables` "The flow reads the twelve suppliers' PDFs from the shared mailbox" [S1:6]
- 4:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/deliverables` "An exception queue with two named owners"
- 4:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/deliverables` "Audit history and a runbook the auditor and Kofi can read" [S1:9]
- 4:57 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/invoices/{invoice:dep}/issue`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "Marguerite, the $3,420 deposit invoice is issued with your PO number in the note. Terms are 15 days, so it fits the April 15 AP run if you want it there. I s..."

### Mon, Mar 29, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Service account, licence and mailbox permission in the Smoky Hill tenant"
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Nightly export of open POs into a folder the flow can read"
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Train the reader on ten invoices from each of the twelve suppliers" [S1:8]
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Ironwood: six pages, price in two columns, core lines"
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Pawnee, Gage, Kestrel and Highline, the electronic ones"
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Seven smaller suppliers from the top twelve"
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Mailbox to reader to the Invoice Intake list"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Match each line to the PO export and apply the variance rule"
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Exception queue and the notices Imani and Bao get"
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "The fixed-width file the dealer system will accept"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Archive table and the audit history behind it" [S1:9]
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/relations`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/relations`
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:train}`

### Tue, Mar 30, 2027

- 9:15 AM Kofi Adeyemi: `GET /me`
- 9:24 AM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items/{item:svc}/comments` "Ticket 4471 is open. The licensing partner says Premium licences take ten business days to land, so the service account can't be done by Friday. I can make t..."
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:svc}/comments` "Imani, until the service account is licensed I'd like to build the flow with your sign-in as its connection, just in my test copy. Nothing runs against live ..."

### Wed, Mar 31, 2027

- 8:55 AM Imani Ferreira: `GET /me`
- 9:02 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items/{item:svc}/comments` "That's fine for the test copy. I'm away June 28 to July 9 for my daughter's wedding, so please have it off my login before then, I won't be there to sign in ..."

### Thu, Apr 1, 2027

- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Reader trained on Ironwood's six-page layout, price taken from the net column, core lines tagged"

### Fri, Apr 2, 2027

- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:trainiron}`

### Mon, Apr 5, 2027

- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:trainfour}/comments` "The four electronic suppliers read cleanly on ten invoices each: 10 of 10 on Pawnee and Gage, 9 of 10 on Kestrel, 10 of 10 on Highline. The Kestrel miss is a..." [S1:8]

### Tue, Apr 6, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/docs` "reader-test-bao-ten-worst.xlsx"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:test}/done?p={project:inv}`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:rk1}/comments` "Bao, your ten worst are in the workbook above: what the reader saw on each line, next to what the PO says, with the mismatches in red. I didn't train on any ..." [S1:8]
- 6:10 PM Bao Tran: `GET /me`
- 6:21 PM Bao Tran: `POST /t/{org}/projects/{project:inv}/items/{item:rk1}/comments` "Went through all ten. Eight are clean. The Kestrel line 14 has an O where there's a zero, and on Ironwood 4417 it took a core charge for a part. The PO check..."

### Thu, Apr 8, 2027

- 10:40 AM Nadine Albrecht: Meridian's training company rejects Pradeep's first import file: the invoice date is MMDDYY and the file has YYYYMMDD. The job emails Marguerite's address with a code and no line number.
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:dms2}/comments` "First test file bounced on the date format, YYYYMMDD instead of MMDDYY. That's my miss and it's fixed. Meridian's error email has a code and no line number, ..."

### Fri, Apr 9, 2027

- 9:05 AM Dale Hruska: `GET /me`
- 9:11 AM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:plant}/comments` "just so its in writing. from monday its planters and sprayers till the 21st of may and i wont answer anything on here. imani and bao can tell you yes or no o..."

### Mon, Apr 12, 2027

- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/waiting`

### Wed, Apr 14, 2027

- 9:12 AM Kofi Adeyemi: `GET /me`
- 9:21 AM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items/{item:svc}/comments` "The licence landed this morning. flow-svc exists, Premium is assigned and it has full access to the parts-invoices mailbox. The password-expiry exclusion nee..."

### Fri, Apr 16, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/invoices/{invoice:dep}/payments`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Mailbox trigger and reader on a test mailbox; first Intake list rows; Ironwood price taken from the net column"

### Mon, Apr 19, 2027

- 10:42 AM Nadine Albrecht: Meridian's training company rejects the second file: the PO line number is three digits on Smoky Hill's real POs and two in the layout sheet Nadine sent.
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:dms2}/comments` "Second bounce: PO lines run past 99 on the big equipment orders and the layout sheet only has room for two digits. Nadine confirms the sheet is wrong and she..."

### Wed, Apr 21, 2027

- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:flow}/comments` "The flow ran on 140 invoices in a copy of the mailbox: 133 rows written correctly, 7 failed on page splits in the fax scans and are routed to the person queu..."

### Thu, Apr 22, 2027

- 10:05 AM Kofi Adeyemi: `GET /me`
- 10:19 AM Kofi Adeyemi: `PATCH /t/{org}/projects/{project:inv}/items/{item:po}`
- 10:24 AM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items/{item:po}/comments` "Meridian's scheduler now writes the open PO lines to the parts share at 6 every evening, with Nadine's help. Last night's file had 11,214 lines. The flow-svc..."

### Mon, Apr 26, 2027

- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "PO match built: part number, quantity and unit cost against the nightly export, tolerance read from a list"

### Wed, Apr 28, 2027

- 11:20 AM Nadine Albrecht: Meridian's training company takes the third file: 38 lines appear in the receiving screen against the right POs, and the nightly job emails a clean-run notice.
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:dms2}/comments` "Third file accepted on the training company: 38 received lines, every one against its PO. Next is the real company, but only after Imani has seen a night's f..."

### Fri, Apr 30, 2027

- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:flow}`

### Mon, May 3, 2027

- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Status, May 3: the reader and the list work on samples; the desk is in planting"

### Tue, May 4, 2027

- 8:55 AM Imani Ferreira: `GET /me`
- 9:06 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items/{item:match}/comments` "I checked five Ironwood invoices against the match sheet on my lunch. Four are right. The fifth says price off by $41 on a gasket kit, but the PO has last ye..."

### Tue, May 11, 2027

- 3:50 PM Pradeep Tathineni: `GET /me`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Flow moved to the flow-svc account and Imani's sign-in taken out of the connections; run history checked"
- 4:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:svc}/comments` "All four connections now run as flow-svc and Imani's login is out of the flow. Kofi, thanks for the account. Ticket 4502 for the password exclusion is still ..."
- 4:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:svc}`

### Fri, May 14, 2027

- 3:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:match}`

### Mon, May 17, 2027

- 3:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:queue}`

### Tue, May 18, 2027

- 9:30 AM Marguerite Teller: `GET /me`
- 9:38 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:rk2}/comments` "Kofi sent me the first licence invoice and it was $15, exactly as you said. When does the $500 AI Builder charge start? I need it on the June forecast."
- 4:02 PM Pradeep Tathineni: `GET /me`
- 4:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:rk2}/comments` "Put $500 on the June forecast and $500 every month after. The trial covers the build, so Kofi turns the add-on on June 7 when the pilot starts. I sized it fr..."

### Mon, May 24, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/waiting/clear`
- 10:42 AM Dale Hruska: `GET /me`
- 10:50 AM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:rq1}/comments` "back at the counter. i can live with a line passing if the price is within 2 percent or five dollars. marguerite wants every penny flagged and i say that put..."

### Wed, May 26, 2027

- 1:40 PM Pradeep Tathineni: Twenty minutes in Marguerite's office with Dale and Imani, the match sheet on her monitor. Dale gives up half a percent, Marguerite gives up having every penny flagged.
- 2:47 PM Dale Hruska: `GET /me`
- 2:52 PM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:rq1}/comments` "we landed on 1.5 percent or five dollars a line, whichever is bigger, and quantity can never be over what the dock received. thats the rule, im fine with it"
- 3:25 PM Pradeep Tathineni: `GET /me`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Variance rule: a line passes alone only within 1.5 percent or $5 of the PO, and never above what was received" (workaround) A business rule the client agreed lives as a constraint's free text, with no value, owner, effective date or history of who changed it..
- 4:18 PM Marguerite Teller: `GET /me`
- 4:26 PM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:rule}/comments` "That's what we agreed. I keep the right to move the percentage, but nobody changes it without my name on it, and I want the date it changed on the invoice re..."

### Thu, May 27, 2027

- 9:05 AM Imani Ferreira: `GET /me`
- 9:18 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items/{item:queue}/comments` "I worked the queue on yesterday's 28 test invoices. The view by type is what I need, but 'no PO' and 'credit memo' sit under the same heading and they're dif..."

### Fri, May 28, 2027

- 3:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:queue}` "Seven types of exception, each with an owner: price and quantity go to Imani, no-PO and core questions to Bao, credit memos to Marguerite. The morning email ..."

### Wed, Jun 2, 2027

- 9:05 AM Imani Ferreira: `GET /me`
- 9:12 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items/{item:dms2}/comments` "Last night's 9 pm file made 31 received lines in the real system this morning. I checked each against the invoice I typed for the same PO and they match. It ..."

### Fri, Jun 4, 2027

- 3:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:dms2}`
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Archive writer, queue email and import file checked end to end on Tuesday's real file"

### Mon, Jun 7, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "AI Builder capacity add-on, first pack, bought through Plainsline"
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/invoices`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/invoices/{invoice:prog}/issue`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/stream` "The pilot starts today. Every invoice is read by the flow and typed by a person as before, and I compare the two each evening. Ironwood goes live for real on..."

### Tue, Jun 8, 2027

- 9:20 AM Imani Ferreira: `GET /me`
- 9:31 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items` "Credit memos come through as positive lines and net against the wrong invoice"
- 6:05 PM Bao Tran: `GET /me`
- 6:14 PM Bao Tran: `POST /t/{org}/projects/{project:inv}/items` "Ironwood emailed the same invoice twice and the flow made two rows"

### Wed, Jun 9, 2027

- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:credit}/triage`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:dup}/triage`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Pilot comparison, first two evenings: 112 invoices, 6 differences, 4 of them typing errors on the desk's side"

### Fri, Jun 11, 2027

- 3:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:mmin}`

### Mon, Jun 14, 2027

- 8:20 AM Pradeep Tathineni: `GET /me`
- 8:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/stream` "Ironwood is live as of this morning. Their invoices that match the PO and sit inside the variance rule skip the desk and arrive as received lines at 9 pm. Ev..." [S1:10]
- 9:02 AM Imani Ferreira: `GET /me`
- 9:09 AM Imani Ferreira: `POST /t/{org}/events` "Imani out: daughter's wedding"

### Fri, Jun 18, 2027

- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Status, June 18: Ironwood live for four days, 171 of 214 invoices straight through"

### Tue, Jun 22, 2027

- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Credit memos netted against the invoice they name; duplicates caught by supplier plus invoice number"
- 3:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:credit}`
- 3:27 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:dup}`

### Thu, Jun 24, 2027

- 10:20 AM 1NEON: `JOB overdue`
- 11:10 AM Marguerite Teller: `GET /me`
- 11:19 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{invoice:prog}/comments` "I just got the overdue notice. AP bounced this one back on the 15th because our PO number is in the note and not in the header, and nobody told me. It's on t..."
- 2:30 PM Gwen Ostrowski: Ironwood's AR clerk sends a 61-invoice batch for harvest-week orders at 2:30. The shared mailbox takes all 61, but the flow reads none of them. [S1:5]

### Fri, Jun 25, 2027

- 8:12 AM Imani Ferreira: `GET /me`
- 8:19 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items` "Nothing has reached the queue since Thursday afternoon and 61 Ironwood PDFs sit unread" [S1:5]
- 8:41 AM Pradeep Tathineni: `GET /me`
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:out1}/comments` "Found it. The AI Builder credits ran out at 2:12 yesterday afternoon, the nineteenth day of the first pack. I sized the pack from invoice counts. Ironwood's ..."
- 9:10 AM Kofi Adeyemi: Microsoft's out-of-credits email went to a Plainsline shared mailbox that nobody opens until Monday. Pradeep's inbox and the desk got nothing. **(gap)** Warnings and failures from the client's own systems reach only whoever's inbox they were set to, and nothing in 1NEON..
- 10:50 AM Dale Hruska: `GET /me`
- 10:55 AM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:out1}/comments` "two combines are down waiting on hoses that are on my shelf and i cant receive them. its harvest. this is exactly what i said would happen when ironwood sits..." [S1:5]
- 11:10 AM Marguerite Teller: `GET /me`
- 11:17 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:out1}/comments` "Approved: buy the second pack today, Kofi, on the company card. Pradeep, I'd also like to know how a month of credits turned into nineteen days without anyon..."
- 3:05 PM Kofi Adeyemi: `GET /me`
- 3:12 PM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items/{item:out1}/comments` "Second pack is bought and showing in the tenant as of 3:05. I've also set a usage alert at 70 percent of the pool that goes to me and to Marguerite, which th..."
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:out1}/comments` "The reader now reads only the pages that carry lines, which cuts Ironwood from six pages to four, and the pilot's second read is off. The 61 stuck invoices r..."
- 4:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Credit outage: pool traced, reader trimmed to pages with lines, 61 invoices re-run, import file sent late"
- 5:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:out1}`
- 5:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "The credit pool can run out again in a heavy week"

### Thu, Jul 1, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/invoices/{invoice:prog}/payments`

### Tue, Jul 6, 2027

- 6:05 PM Kofi Adeyemi: Plainsline's 90-day policy expires Imani's password at 6 pm, while she is at her daughter's wedding. The archive writer, still signed in as her, starts failing and the flow holds every invoice.

### Wed, Jul 7, 2027

- 10:52 AM Bao Tran: `GET /me`
- 11:01 AM Bao Tran: `POST /t/{org}/projects/{project:inv}/items` "Queue empty since last evening and 74 new Ironwood invoices are unread"
- 11:40 AM Pradeep Tathineni: `GET /me`
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:out2}/comments` "The archive writer's connection is still signed in as Imani, and her password expired at 6 last night. On May 11 I told you all four connections were off her..."
- 12:20 PM Imani Ferreira: Power Automate's failure email went to Imani's mailbox, and she is on leave until the 12th. Nobody else on the desk was copied on it.
- 12:45 PM Kofi Adeyemi: `GET /me`
- 12:52 PM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items/{item:out2}/comments` "Our policy resets an account's password on the 90th day. Imani's was set April 7. flow-svc was created April 14, so it expires Tuesday July 13 unless ticket ..."
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Archive writer moved off Imani's sign-in to flow-svc; 74 held invoices re-run; every connection listed and checked"
- 1:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:out2}/comments` "Fixed at 1:20. All 74 re-ran: 63 straight through, 11 in the queue for Bao. I listed every connection in the flow this time, and there are now four, all flow..."
- 1:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:out2}`
- 6:12 PM Bao Tran: `POST /t/{org}/projects/{project:inv}/items/{item:out2}/comments` "I only caught it because I looked at the list at 10:58 and it was wrong for a Wednesday. Nobody told me. It would have been nice if something had, because no..."

### Fri, Jul 9, 2027

- 10:20 AM Kofi Adeyemi: `GET /me`
- 10:28 AM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items/{item:svc}/comments` "Ticket 4502 is approved. flow-svc is excluded from the 90-day expiry with a 32-character password kept in Marguerite's vault, and I rotate it each April with..."

### Mon, Jul 12, 2027

- 8:48 AM Imani Ferreira: `GET /me`
- 8:55 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items` "Ironwood's invoices changed overnight: four pages, new logo, 40 of 40 in the queue"
- 9:30 AM Dale Hruska: `GET /me`
- 9:36 AM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:layout1}/comments` "harvest is done. talked to gwen, the new layout is permanent and they cant send the old one. shes sending samples tomorrow, i told her we need ten"

### Tue, Jul 13, 2027

- 3:10 PM Gwen Ostrowski: Gwen emails Dale eight invoices in the new layout and a note: the price column is now Net Each, and cores and freight each have their own page.
- 4:00 PM Pradeep Tathineni: `GET /me`
- 4:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Ten invoices in Ironwood's new layout" [S1:8]

### Wed, Jul 14, 2027

- 9:15 AM Dale Hruska: `GET /me`
- 9:24 AM Dale Hruska: `POST /t/{org}/docs` "ironwood-new-layout-10-samples.pdf"
- 9:25 AM Dale Hruska: `POST /t/{org}/docs/{doc:newiron}/done?p={project:inv}`

### Thu, Jul 15, 2027

- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Reader retrained on Ironwood's four-page layout from ten samples: 9 of 10 clean, net price from the Net Each column" [S1:8]
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:layout1}/comments` "The new layout reads 9 of 10, and the miss is a freight line the PO check already flags. I'm not billing this one, a supplier's new system is on nobody's pla..."

### Fri, Jul 16, 2027

- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:layout1}`

### Mon, Jul 19, 2027

- 9:05 AM Marguerite Teller: `GET /me`
- 9:14 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:rq2}/comments` "Stephen starts fieldwork August 23 and will want two things: how an invoice over $5,000 gets my OK, and the audit history as a file he can open, not a screen..." [S1:9]
- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Hold invoices over $5,000 for Marguerite's OK, and an audit export Stephen can open"

### Tue, Jul 20, 2027

- 9:20 AM Marguerite Teller: `GET /me`
- 9:28 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:chg1}/approve-change`

### Thu, Jul 22, 2027

- 9:10 AM Imani Ferreira: `GET /me`
- 9:22 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items/{item:rule}/comments` "Ironwood's list price went up 3.1 percent on the 15th and our POs still carry the old price, so almost every Ironwood line is outside the 1.5 percent and sit..."
- 10:40 AM Dale Hruska: `GET /me`
- 10:47 AM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:rule}/comments` "i can just widen it to 4 percent for ironwood. marguerite will say no. so the other way: i update ironwood's cost on the open POs from their price sheet, tha..."

### Fri, Jul 23, 2027

- 3:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:mmin}`

### Mon, Jul 26, 2027

- 9:05 AM Dale Hruska: `GET /me`
- 9:12 AM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items` "Four more suppliers I'd like off the desk: seal and gasket, brake and clutch, battery, paint"
- 3:55 PM Pradeep Tathineni: `GET /me`
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:more}/triage`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Teach the reader four more suppliers' layouts"

### Tue, Jul 27, 2027

- 10:05 AM Marguerite Teller: `GET /me`
- 10:12 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:chg2}/comments` "I'll approve this if Dale tells me what month Bao stops typing those four and what that saves. $750 is not much, but I've now signed two changes in a week an..."
- 2:40 PM Dale Hruska: `GET /me`
- 2:46 PM Dale Hruska: `POST /t/{org}/projects/{project:inv}/items/{item:chg2}/comments` "bao types about 40 of those a week at 4 minutes. thats 2.7 hours a week, 140 a year. at cutover on aug 9 he stops. you can have the hours back from him in se..."

### Thu, Jul 29, 2027

- 9:48 AM Marguerite Teller: `GET /me`
- 9:55 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:chg2}/approve-change`

### Fri, Jul 30, 2027

- 3:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:mmin}`
- 3:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:mdays}`

### Tue, Aug 3, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Status, August 3: pilot closes Friday and all twelve suppliers go live Monday" [S1:10]

### Wed, Aug 4, 2027

- 9:35 AM Marguerite Teller: `GET /me`
- 9:44 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:opta}/comments` "Go for Monday, all twelve. My conditions stand: the invoices over $5,000 hold for me before anything is final, and Kofi's pool alert stays at 70 percent. And..."

### Mon, Aug 9, 2027

- 8:30 AM Pradeep Tathineni: `GET /me`
- 8:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/move`
- 8:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/stream` "All twelve suppliers are live from this morning. The desk stops typing anything the flow reads; the queue is where you work. The Invoice Log stays open read-..."

### Tue, Aug 10, 2027

- 3:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:chg2}` "Great Plains Seal, Wichita Brake, Heartland Battery and Sunbelt Coatings trained on ten invoices each and live on the list. Six hours, as quoted."

### Mon, Aug 16, 2027

- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Hold over $5,000 for Marguerite with the approval written to the archive; monthly audit workbook"
- 3:49 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:chg1}`

### Mon, Aug 23, 2027

- 9:30 AM Stephen Pruitt: Stephen starts fieldwork and emails Marguerite for a sample of 25 invoices with their PDFs, the receiving lines and who approved the ones over $5,000. [S1:9]

### Tue, Aug 24, 2027

- 9:10 AM Marguerite Teller: `GET /me`
- 9:15 AM Marguerite Teller: `GET /t/{org}/projects/{project:inv}`
- 9:22 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:rq2}/comments` "Stephen's sample of 25 came out clean except two. Invoices over $5,000 from August 11 and 12 have no approval stamp, because the hold wasn't live until the 1..." [S1:9]
- 3:40 PM Pradeep Tathineni: `GET /me`
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{item:rq2}/comments` "Those two went out under the old rule, three days before the hold. I won't backfill an approval into the archive, it's write-once and that's the point. I'll ..." [S1:9]
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/docs` "audit-history-aug-2027.xlsx"
- 4:16 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:audit}/done?p={project:inv}`

### Wed, Aug 25, 2027

- 10:50 AM Marguerite Teller: Marguerite downloads the workbook and emails it to Stephen. 1NEON can't give an outside auditor a view of that one file, so it travels as an attachment and the project stays closed to him. **(gap)** The auditor can't be shown one file or one deliverable without an account on the whole project..

### Mon, Aug 30, 2027

- 10:20 AM Gwen Ostrowski: Ironwood's month-end batch arrives: 197 invoices between 2 and 4 on Monday afternoon, the biggest since the new system went live. [S1:5]

### Tue, Aug 31, 2027

- 5:50 PM Bao Tran: `GET /me`
- 5:58 PM Bao Tran: `POST /t/{org}/projects/{project:inv}/items/{item:mdays}/comments` "Ironwood's 197 came Monday afternoon. 176 were received lines by 9 last night and the queue had 21. I typed 21 invoices instead of 197. In February this batc..." [S1:10]

### Wed, Sep 1, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:mmin}`
- 9:19 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:mdays}`
- 9:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:inv}` **(gap)** not recorded: project.viewed.
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Running, fixing and retraining the invoice flow" [S1:9]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Imani retrains a supplier's layout alone, Bao reads the credit pool, Kofi rotates the password" [S1:8]
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/docs` "invoice-flow-runbook-v1.pdf"
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rbpdf}/done?p={project:inv}`
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:hand}` "The flow, the list, the archive, the import file and the runbook are in Smoky Hill's own Microsoft tenant under flow-svc. The desk works the queue, Marguerit..."
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/handover`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Fixes and questions through October 31"

### Thu, Sep 2, 2027

- 8:05 AM Pradeep Tathineni: Two hours at the parts desk with the runbook open. Imani retrains a layout without help, and Kofi walks the four connections and the vault entry.
- 10:10 AM Imani Ferreira: `GET /me`
- 10:14 AM Imani Ferreira: `GET /t/{org}/projects/{project:inv}`
- 10:18 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items/{item:trn}/comments` "I retrained Pawnee's new page layout on ten invoices and it took 55 minutes, with Pradeep sitting on his hands. Step 4 in the runbook is right, but it should..." [S1:8]
- 11:20 AM Kofi Adeyemi: `GET /me`
- 11:23 AM Kofi Adeyemi: `GET /t/{org}/projects/{project:inv}`
- 11:34 AM Kofi Adeyemi: `POST /t/{org}/projects/{project:inv}/items/{item:rb}/comments` "Read it through. The licence line should say both packs are billed to the corporate card on the 7th, and the runbook should name the Plainsline ticket queue ..."

### Fri, Sep 3, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:h2}` "flow-svc, the shared mailbox permission and the licences sit in Smoky Hill's tenant. Kofi and Marguerite are the administrators; neon1 holds no admin role."
- 9:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:h3}`
- 9:16 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:h4}`
- 9:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:h5}` "The Invoice Log 2027.xlsx went read-only on August 31 and the Friday variance forward to Dale is gone."
- 9:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:h6}` "Pradeep keeps read access to the run log until October 31 to fix defects, and none after."

### Tue, Sep 14, 2027

- 9:05 AM Marguerite Teller: `GET /me`
- 9:18 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/handover/accept` [S1:6]
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:10 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:inv}`
- 3:17 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 3:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/invoices/{invoice:fin}/issue`

### Fri, Oct 1, 2027

- 9:40 AM 1NEON: `JOB overdue`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/invoices/{invoice:fin}/payments`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items/{invoice:fin}/comments` "Marguerite, the ACH on September 30 was $5,685.00 and the invoice is $5,865.00, so $180.00 is still open. I think two digits swapped. No hurry on my side."

### Mon, Oct 4, 2027

- 9:12 AM Marguerite Teller: `GET /me`
- 9:19 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{invoice:fin}/comments` "I keyed 5,685 for 5,865, that's mine. The $180 goes out on the October 15 run and I'll put the invoice number in the memo so it doesn't sit on the account ag..."

### Thu, Oct 7, 2027

- 9:20 AM Imani Ferreira: `GET /me`
- 9:28 AM Imani Ferreira: `POST /t/{org}/projects/{project:inv}/items` "Core credits on the following invoice are read as parts, not as credits"
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/items` "Core credit lines recognised by their wording and sent to the credit queue; Kestrel's October 4 invoice re-read"
- 3:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:inv}/items/{item:core}`

### Mon, Oct 18, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/invoices/{invoice:fin}/payments`

### Mon, Nov 8, 2027

- 9:30 AM Marguerite Teller: `GET /me`
- 9:41 AM Marguerite Teller: `POST /t/{org}/projects/{project:inv}/items/{item:care}/comments` "Stephen closed fieldwork with no finding on invoices, the two August ones included. Bao's Friday numbers say about 690 hours a year back at the desk, and Dal..." [S1:10]

### Fri, Nov 12, 2027

- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:inv}/move`
