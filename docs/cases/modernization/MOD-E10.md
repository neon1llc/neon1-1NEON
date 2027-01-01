# MOD-E10: Three old systems, one failed weekend cutover, and a long restart at a family parts distributor

Alder Creek Parts (52 staff, 3 branches, Scranton PA warehouse), modernization, chaos, established -> full workflow, 2027-01-11 to 2028-01-14.

A family parts distributor asks for a two-hour fix to a Monday Access upload. The fix exposes an Access ledger, FoxPro payroll and a branch POS that share supplier rules nobody wrote down. The owner signs a fixed $42,000 migration, goes silent for six weeks, disputes a bill, and orders a rollback when a Saturday cutover charges a customer twice. The work restarts on a fuller workflow, loses a sponsor, and ends a year later with one deletion still owed.

Replay: 786 events, 727 calls. 681 native, 32 workaround, 27 gap, 46 outside 1NEON. 0 access events missing.

Access records: 16. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Mina Ortiz, Owner | admin | sponsor, decision_maker | On a warehouse phone from 6:30 am, short replies, unreachable February 15 to March 26 after a family emergency |
| Rafael Ortiz, Purchasing and Branch Operations | editor | sponsor, stakeholder | Phone first, English is his second language, reads short updates, last day August 20 |
| Tessa Cole, Office and Systems Manager | editor | tech_contact, stakeholder | Screen-reader user, does her project reading after 6 pm, becomes decision maker August 20 |
| Linh Tran, Payroll Clerk | editor | stakeholder | Desktop spreadsheet user, payroll runs every other Friday and she takes nothing else that morning |
| Jo Bell, Contract POS Technician | editor | tech_contact | Temporary contractor on a personal laptop, evenings, contract ends July 8 |
| Omar Bell, Outside accountant, Bell Ledger Services | outside 1NEON | observer | Seattle, Pacific time, email and phone only |
| Wade Kline, Former controller | outside 1NEON | observer | Left the company last year, answers email when he feels like it |
| Cyrus Webb, Account technician, Cedarline Managed IT | outside 1NEON | vendor | Incumbent MSP, slow ticket queue, phone only |
| Elaine Park, Property manager for the warehouse landlord | outside 1NEON | observer | Email only, wants a facilities form for anything that touches a wall |
| Keisha Dunn, Sales representative, Northstar Register Supply | outside 1NEON | vendor | Email only, answers within two business days |
| Pradeep Tathineni | super | lead_engineer | One engineer, out sick July 14 to 17 |

## Sources

- **S1** [Vermont State Auditor, audit report](https://auditor.vermont.gov/sites/auditor/files/documents/Final%20ADS%20Report%2005.30.2023.pdf) (large)
  1. "only one of the six projects delivered the expected IT system on time and within budget"
  2. "failed to deploy a usable system more than two years after it was expected"
  3. "paying the vendor $2 million or 95 percent"
  4. "contractor eventually stopped working"
  5. "problems identified during testing"
  6. "splitting it into two projects and hiring new contractors"
  7. "changes to functional requirements"
  8. "additional security requirements"

## Log

### Mon, Jan 11, 2027

- 6:45 AM Mina Ortiz: Mina calls from the loading dock. The Monday Access upload stopped at row 418 of 421 and three suppliers' orders are stuck.
- 7:18 AM Pradeep Tathineni: `GET /me`
- 7:22 AM Pradeep Tathineni: `POST /orgs` "Alder Creek Parts"
- 7:26 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 7:32 AM Pradeep Tathineni: `POST /t/{org}/projects` "Monday Access upload stops at row 418" [S1:2]
- 7:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/items` "Monday upload stops at row 418 of 421" (workaround) A request that arrives by phone is typed in by Pradeep, so the record shows him as its author and has no field for who called or how..
- 10:40 AM Pradeep Tathineni: The upload log names supplier code NS-0417, which Wade Kline retired two years ago. The old POS export still carries it.
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/quote` "Repair the supplier mapping behind the Monday upload"

### Tue, Jan 12, 2027

- 9:06 AM Mina Ortiz: `GET /me`
- 9:07 AM Mina Ortiz: Mina opens the invitation on her warehouse phone between two inbound trucks. `GET /t/{org}/projects/{project:fix}`
- 9:09 AM Mina Ortiz: She taps approve first. The portal says the service agreement comes before any approval. `POST /t/{org}/projects/{project:fix}/items/{item:qfix}/approve`
- 9:12 AM Mina Ortiz: `GET /t/{org}/agreement`
- 9:16 AM Mina Ortiz: Mina copies the signer's name off an old signature worksheet taped inside the office door. It is Wade's. `POST /t/{org}/agreement/sign` **(gap)** {edition:agr} is not bound by an earlier call.
- 9:22 AM Mina Ortiz: Wade left last year. She types her own name. `POST /t/{org}/agreement/sign`
- 9:23 AM Mina Ortiz: `GET /t/{org}/billing/method`
- 9:24 AM Mina Ortiz: Saving a card normally opens Stripe's hosted page; a replay can't drive it, so dev's stand-in saves Stripe's test card. `POST /t/{org}/dev/pay-method` **(gap)** expected 200, got 404.
- 9:24 AM Mina Ortiz: `POST /t/{org}/projects/{project:fix}/items/{item:qfix}/approve`
- 9:27 AM Mina Ortiz: `POST /t/{org}/projects/{project:fix}/items/{item:call1}/comments` "Signed. Sorry about Wade's name, his sheet is still on the door. Tessa in the office says payroll reads the same supplier list so ask her."
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 2:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/items` "Traced NS-0417 in the import query, remapped three retired supplier codes, reran Monday's file: 421 of 421" [S1:5]
- 2:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/items/{item:call1}/comments` "All 421 rows are in. The import was joining on a supplier code Wade retired in 2025 and three rows still used it. The POS export has the same three codes, so..."
- 2:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/invoices`
- 2:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/invoices/{invoice:qf}/issue` **(gap)** not recorded: payment.received.
- 4:12 PM Mina Ortiz: The $253.75 comes off Mina's saved card as soon as the invoice is issued; she gets the receipt that evening.
- 6:30 PM Tessa Cole: `GET /me`
- 6:31 PM Tessa Cole: Tessa opens the invitation after the office empties, with the screen reader on. `GET /t/{org}/projects/{project:fix}`
- 6:42 PM Tessa Cole: `POST /t/{org}/projects/{project:fix}/items` "Payroll and the tills each keep their own copy of that supplier table" [S1:7]
- 6:47 PM Tessa Cole: `POST /t/{org}/projects/{project:fix}/items/{item:three}/comments` "For the record I read this with a screen reader after six. Tables in a PDF are no good to me, a CSV is fine."

### Wed, Jan 13, 2027

- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix}/items/{item:three}/triage`
- 1:10 PM Pradeep Tathineni: Pradeep draws the three systems on a whiteboard at the warehouse. Nobody in the room can explain the discount rule Wade wrote for city buyers.
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects` "Ledger, payroll and tills off Access, FoxPro and the old POS" [S1:2]
- 3:34 PM Pradeep Tathineni: The quick fix and the new project are the same story, and the whiteboard map crosses both. **(gap)** Relations stay inside one project. The link from the repair to the modernization lives in a sentence and a whiteboard photo.. [S1:6]
- 3:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access ledger on the shared file server"
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "FoxPro payroll on the back-office PC"
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Branch tills: the old POS at West, East and North"
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 3:51 PM Pradeep Tathineni: Fit call done on the whiteboard; the project goes to Listen. `POST /t/{org}/projects/{project:main}/move`

### Thu, Jan 14, 2027

- 8:10 AM Linh Tran: `GET /me`
- 8:14 AM Linh Tran: Linh opens the invitation at her desk before the phones start. `GET /t/{org}/projects/{project:main}`
- 8:19 AM Linh Tran: `POST /t/{org}/projects/{project:main}/items/{item:apay}/comments` "The payroll PC is mine. Please nobody restart it, the last restart in 2024 took Cedarline two days to bring back." [S1:4]
- 12:11 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 4:50 PM Wade Kline: Wade emails a scanned worksheet: city and school-district buyers get a discount exception he added in 2016.
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wade's rule sheet for discounts and tax categories" (workaround) Wade has no account, so his email is saved and uploaded by Pradeep, and the file shows Pradeep as its source..
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/docs` "wade-discount-worksheet-scan-2027-01-14.pdf"
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:wade1}/done?p={project:main}`

### Fri, Jan 15, 2027

- 10:30 AM Rafael Ortiz: Rafael leaves a voice message: "just copy the old setup, same same."
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What does Rafael mean by "copy the old setup"?" [S1:7]
- 1:40 PM Rafael Ortiz: `GET /me`
- 1:42 PM Rafael Ortiz: Rafael opens the invitation on his phone at the North branch counter. `GET /t/{org}/projects/{project:main}`
- 1:44 PM Rafael Ortiz: `GET /t/{org}/projects/{project:main}/items/{item:dcopy}/comments`
- 1:50 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:dcopy}/comments` "I mean the codes. Supplier number and item number must stay like now, the branches know them by heart. The screens I do not care."
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dcopy}/comments` "That helps. Codes stay, screens can change. I will write it as a requirement so nobody reads it the other way later." [S1:2]
- 2:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier and item codes stay exactly as the branches know them"
- 2:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dcopy}`
- 4:08 PM Mina Ortiz: Mina names herself the one who decides and asks Rafael to read the ledger history. `PATCH /t/{org}/projects/{project:main}`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Whiteboard session, three asset write-ups, read Wade's scan twice"

### Tue, Jan 19, 2027

- 9:03 AM Pradeep Tathineni: `GET /me`
- 9:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read-only copy of the Access ledger file, taken overnight" [S1:4]
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "FoxPro payroll folder, tables only, with its password file"
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One week's day files out of a single West till"
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cedarline controls the file server and answers by ticket" (workaround) An outside party is a sentence in a constraint. Nothing counts the days since Cedarline was asked or escalates when they pass.. [S1:4]
- 9:40 AM Cyrus Webb: Cyrus takes the request by phone, opens a ticket and says exports go out "when a tech is free."
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Options paper: repair in place, full replacement, staged archive; priced each"
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Repair in place"
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Replace all three at once"
- 1:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Archive in stages"
- 1:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:4]

### Wed, Jan 20, 2027

- 10:05 AM Mina Ortiz: `GET /me`
- 10:06 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 10:08 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}/items/{item:oa}/comments`
- 10:11 AM Mina Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:oa}` **(gap)** expected 200, got 403: Options are proposed by neon1. Comment on the option to ask for a change..
- 10:13 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:oa}/comments` "No to A. Repair in place needs somebody who understands what Wade did and that person does not work here anymore."
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:oa}`

### Thu, Jan 21, 2027

- 8:28 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 8:31 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "No to B. One weekend for everything is how my brother in law lost a month of invoices at his shop." [S1:3]
- 8:35 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:oc}/comments` "No to C as written. Nothing in it shows me payroll paying the same as before. I want old and new side by side on real pay periods before anything is switched..." [S1:5]
- 8:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ob}`
- 8:51 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:oc}`
- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "D: Archive in stages, with a payroll and till comparison before each cutover"
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:7]
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` **(gap)** not recorded: project.moved.

### Fri, Jan 22, 2027

- 7:38 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 7:41 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:od}/approve`
- 8:06 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` (workaround) The drafted invoice arrives with its own wording. Pradeep rewrites the line and note by hand, and the edit to a draft leaves no audit line.. [S1:3]
- 8:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 8:13 AM Pradeep Tathineni: Approval is in. The project moves from Decide to Build. `POST /t/{org}/projects/{project:main}/move` **(gap)** not recorded: project.moved.
- 8:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Approved Friday. Work starts with the read-only copies, which Cedarline has not sent."

### Mon, Jan 25, 2027

- 7:51 AM Mina Ortiz: `GET /me`
- 7:55 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "Set up all nine tills on the new item file and pick scanners that work with it" [S1:7]
- 6:20 PM Tessa Cole: `GET /me`
- 6:22 PM Tessa Cole: `GET /t/{org}/projects/{project:main}/items/{item:chscan}/comments`
- 6:29 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Scanners must read our 22-character shelf labels"
- 6:31 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/relations` [S1:2]

### Tue, Jan 26, 2027

- 2:45 PM Keisha Dunn: Keisha Dunn at Northstar Register Supply writes that the scanner model is back-ordered six weeks. A substitute exists; its firmware is untested on long labels. [S1:4]
- 3:09 PM Pradeep Tathineni: `GET /me`
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scanners back-ordered six weeks; the substitute may not read 22-character labels"

### Wed, Jan 27, 2027

- 5:20 PM Mina Ortiz: Mina pays the deposit by card over the phone before the migration PC is ordered.
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Thu, Jan 28, 2027

- 6:31 PM Tessa Cole: `GET /me`
- 6:32 PM Tessa Cole: Tessa uploads a week of West till sales. Her screen reader announces nothing while it uploads, so she presses the button twice. `POST /t/{org}/docs` "redacted_pos_sample.csv" [S1:8]
- 6:32 PM Tessa Cole: `POST /t/{org}/docs/{doc:pos1}/done?p={project:main}`
- 6:33 PM Tessa Cole: The second press does nothing she can hear either. **(gap)** Upload progress is visual only..
- 6:35 PM Tessa Cole: `GET /t/{org}/docs/{doc:pos1}/download?p={project:main}`
- 6:38 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:frpos}/comments` "The West sample is up. I took out the customer name column and the card column. I could not hear whether the upload finished, I pressed the button twice."

### Fri, Jan 29, 2027

- 9:44 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:pos1}/download?p={project:main}`
- 9:49 AM Pradeep Tathineni: Three rows carry a full card number inside the free-text memo field. The file name said redacted and everyone believed it. [S1:8]
- 9:53 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` [S1:8]
- 9:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Full card numbers in three rows of redacted_pos_sample.csv" [S1:8]
- 9:58 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:pos1}?p={project:main}`
- 10:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stop: no till data is used or shared until the copies are found"
- 1:13 PM Mina Ortiz: `GET /me`
- 1:14 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 1:16 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}/items/{item:icard}/comments`
- 1:20 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:icard}/comments` "Linh has it too. Tessa sent it to her yesterday to check the totals and she saved it in the payroll folder on her desktop."
- 1:23 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "Linh: move the till CSV off your desktop and tell us where else it went"
- 1:25 PM Mina Ortiz: Mina asks where every copy is. The portal knows who opened its own file and nothing about desktops, shares or laptops. **(gap)** Flags and an incident do not list or clear copies outside the portal.. [S1:8]

### Mon, Feb 1, 2027

- 8:15 AM Linh Tran: `GET /me`
- 8:18 AM Linh Tran: `GET /t/{org}/projects/{project:main}`
- 8:22 AM Linh Tran: `POST /t/{org}/projects/{project:main}/items/{item:tquar}/comments` "Moved it to an encrypted USB that is locked in my drawer. There was a second copy: my Payroll-Shared OneDrive folder synced it. I turned the sharing link off..."
- 8:25 AM Linh Tran: `POST /t/{org}/docs` "onedrive-link-disabled-2027-02-01.png" (workaround) Cleanup evidence is a screenshot someone remembers to upload. Nothing ties it to the incident's list of copies..
- 8:26 AM Linh Tran: `POST /t/{org}/docs/{doc:shot1}/done?p={project:main}`
- 8:28 AM Linh Tran: `PATCH /t/{org}/projects/{project:main}/items/{item:tquar}`
- 9:01 AM Pradeep Tathineni: `GET /me`
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read the West sample, found the memo-field card numbers, wrote the incident, deleted my copy" [S1:8]
- 9:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier table diff across Access, FoxPro and the POS export: 1,912 codes, 143 disagree"
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/docs` "west-sample-v2-no-memo-no-tender.csv" [S1:8]
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:pos2}/done?p={project:main}`
- 11:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:icard}/comments` "A rebuilt sample is up with the memo and tender columns removed at the source query. That is a replacement file. It is not proof the first one is gone from e..."
- 11:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:icard}`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rebuilt the till sample from a filtered query, checked every free-text column for 13 to 16 digit runs"

### Tue, Feb 2, 2027

- 6:13 PM Tessa Cole: `GET /me`
- 6:14 PM Tessa Cole: `GET /t/{org}/docs/{doc:pos2}/download?p={project:main}`
- 6:23 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Second West sample read start to finish: clean, but two rows have no supplier ID" (workaround) The check holds a sentence about two rows. The rows themselves stay in Tessa's workbook, so nobody can rerun the count.. [S1:5]
- 7:02 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:chscan}/comments` "On the scanner change: one unit first, and I test it on twenty long labels from aisle 4 before anybody orders nine."

### Wed, Feb 3, 2027

- 7:35 AM Mina Ortiz: `GET /me`
- 7:36 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 7:39 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chscan}/approve-change`
- 7:41 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chscan}/comments` "Approved, start now. I do not want to be in July still scanning with the cracked ones."
- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chscan}/comments` "Approved is noted. "Start now" I cannot do: Northstar has not confirmed a unit, and Tessa's label test comes before any order. I am leaving the purchase open..." (workaround) The approval and the condition it depends on are two comments. The change shows as agreed with nothing holding the purchase back.. [S1:4]
- 8:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Carrier freight and restocking for one substitute scanner sent on approval"
- 12:15 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:pfr}/agree`
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/docs` "supplier-map-v3.xlsx"
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:map3}/done?p={project:main}`
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Blank supplier IDs go to holding code 0000-HOLD until Rafael names them"
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier map v3: 14 rules, blank-ID rule, municipal discount exception from Wade's scan" [S1:7]
- 6:30 PM Omar Bell: Omar Bell calls from Seattle. He wants January ledger extracts before Friday's bank review, 9:30 his time.
- 6:52 PM Pradeep Tathineni: `POST /t/{org}/events` "Bank review with Omar Bell: January deposits against the statement" (workaround) An event has one clock time. Pradeep converts Pacific to Eastern by hand and writes both in the notes..

### Fri, Feb 5, 2027

- 12:41 PM Omar Bell: On the call Omar finds January deposits $814 short of the bank statement. Two reversed receipts are missing from the Access extract.
- 1:17 PM Mina Ortiz: `GET /me`
- 1:20 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 1:24 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "January deposits are $814 short of the bank statement" (workaround) The variance is tracked as a blocked check. The reconciliation is Omar's spreadsheet, outside the portal.. [S1:5]
- 1:27 PM Mina Ortiz: `POST /t/{org}/docs` "bell-ledger-note-jan-deposits.pdf"
- 1:27 PM Mina Ortiz: `POST /t/{org}/docs/{doc:omar1}/done?p={project:main}`

### Mon, Feb 8, 2027

- 5:03 PM Pradeep Tathineni: `GET /me`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access archive design, read-only front end, first load of 2019 to 2026 ledger history into staging"

### Tue, Feb 9, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier 2217: Keystone Brake and Clutch"
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier 2217 again: Keystone Bearing Supply"
- 11:08 AM Rafael Ortiz: `GET /me`
- 11:10 AM Rafael Ortiz: `GET /t/{org}/projects/{project:main}`
- 11:13 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/relations` (workaround) Marking one task a duplicate of another says nothing about the two supplier rows. There is no merge history and no way back..
- 11:16 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ts1}/comments` "These are two shops, not one. Brake is in Dunmore, Bearing is in Pittston, different owner. Somebody reused the number in maybe 2020."
- 4:20 PM Mina Ortiz: `GET /me`
- 4:22 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 4:25 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ts1}/comments` "Keep both supplier records exactly as they are until Omar checks the two tax IDs. Do not merge anything on Rafael's say or mine."
- 4:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ts1}`

### Wed, Feb 10, 2027

- 2:00 PM Cyrus Webb: Cyrus sends half the FoxPro folder. The password file is held back until Mina signs a Cedarline change order with an $1,800 "recovery fee." [S1:4]
- 2:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:kmsp}/comments` "Cedarline sent 31 of 58 FoxPro files today, 22 days after the ticket. The password file is withheld pending a signed change order and an $1,800 recovery fee ..."
- 2:37 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:frfox}`
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Opened the partial FoxPro tables, mapped employee, earnings and deduction files; three tables unreadable without the password file"

### Thu, Feb 11, 2027

- 10:22 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 10:26 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:kmsp}/comments` "I am not paying Cedarline $1,800 to hand me my own payroll files. Tell Cyrus I want the fee broken down in writing, line by line, and I will decide then." [S1:3]

### Fri, Feb 12, 2027

- 9:15 AM Elaine Park: Elaine Park approves a shelf for the migration PC in the warehouse office. She refuses after-hours drilling for cable until a fire-stop plan is on file.
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/docs` "landlord-facilities-form-shelf-approved-drilling-refused.pdf" (workaround) The landlord's sign-off is an emailed form that Pradeep uploads. It gates nothing..
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:land1}/done?p={project:main}`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No cable drilling at the warehouse until a fire-stop plan is filed with the landlord"
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cable run and fire-stop sleeve for the warehouse office" (workaround) A quote's expiry is a due date someone has to watch. Nothing warns that the purchase waits on the landlord's condition.. [S1:3]

### Tue, Feb 16, 2027

- 8:00 AM Mina Ortiz: Mina misses Friday's approval call and Tuesday's. Rafael says only that there is a family emergency.
- 8:10 AM Pradeep Tathineni: `GET /me`
- 8:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting` [S1:2]

### Wed, Feb 17, 2027

- 11:40 AM Pradeep Tathineni: Pradeep sends Mina a plain three-line email as well, in case the portal notice is sitting unread on the warehouse phone.
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ledger rebuild: chart of accounts, open payables and receivables loaded and tied to the Access trial balance"

### Thu, Feb 18, 2027

- 6:38 PM Tessa Cole: `GET /me`
- 6:40 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 6:45 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:aledger}/comments` "I ran the new trial balance report with the screen reader. It reads as one long row, no column headings. I can use it if the export has headers in line one."

### Fri, Feb 19, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aledger}/comments` "Headers are in line one of the CSV export as of this morning, and the on-screen table now has proper column headings. Tell me if the reader still runs them t..."
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receivables aging and payables reports rebuilt; accessible table markup; CSV export"

### Mon, Feb 22, 2027

- 9:04 AM Pradeep Tathineni: `GET /me`
- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pcable}`
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pcable}/comments` "The quote lapsed Friday with nobody able to sign it. I will ask for a new one when the landlord's plan and Mina are both back."

### Tue, Feb 23, 2027

- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ledger: January re-entered in both systems, differences listed; started POS day-file parser"

### Thu, Feb 25, 2027

- 5:29 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "POS day-file parser, West format; found three layouts across nine tills"

### Fri, Feb 26, 2027

- 4:02 PM Pradeep Tathineni: Pradeep tries to record a pause on the tenth calendar day. The agreement counts business days. `POST /t/{org}/projects/{project:main}/pause` [S1:2]

### Tue, Mar 2, 2027

- 4:03 PM Pradeep Tathineni: `GET /me`
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause` [S1:2]
- 4:08 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`

### Wed, Mar 3, 2027

- 11:12 AM Rafael Ortiz: `GET /me`
- 11:15 AM Rafael Ortiz: `GET /t/{org}/projects/{project:main}`
- 11:19 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/stream` "I see the project is paused. Mina is with her mother at the hospital in Allentown. I cannot sign for her. Please wait."
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Understood, and I am sorry. Nothing is switched off and nothing is deleted while it waits. I have to send the written notices the agreement calls for, they a..."

### Tue, Mar 16, 2027

- 8:57 AM Pradeep Tathineni: `GET /me`
- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/end-notice` [S1:2]

### Thu, Mar 18, 2027

- 6:10 PM Rafael Ortiz: Rafael phones: Mina is recovering herself now and can answer next week.
- 6:21 PM Pradeep Tathineni: `GET /me`
- 6:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Call Mina on Thursday March 25" (workaround) A phone call is recorded by whoever heard it, as a task. The portal has no call note with a source..

### Thu, Mar 25, 2027

- 8:29 AM Mina Ortiz: `GET /me`
- 8:31 AM Mina Ortiz: Mina signs in for the first time in forty days, from the hospital car park. `GET /t/{org}/projects/{project:main}`
- 8:36 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/stream` "I am back. Thank you for waiting. Payroll export: last three years only, 2024 through 2026, not the whole archive. I will sign Cedarline's form today but not..." [S1:7]
- 9:07 AM Pradeep Tathineni: `GET /me`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcall}`

### Fri, Mar 26, 2027

- 12:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume` [S1:2]
- 12:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tblank}`
- 12:29 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:frfox}`

### Mon, Mar 29, 2027

- 10:09 AM Pradeep Tathineni: `GET /me`
- 10:10 AM Pradeep Tathineni: Mina has hired a temporary contractor, Jo Bell, to finish the POS import mapping on Alder Creek's side. `POST /t/{org}/members/invite` [S1:6]
- 7:37 PM Jo Bell: `GET /me`
- 7:40 PM Jo Bell: Jo opens the invitation on a personal laptop after her day job. `GET /t/{org}/projects/{project:main}`
- 7:46 PM Jo Bell: `POST /t/{org}/projects/{project:main}/items/{item:apos}/comments` "Hi all. I worked on this POS brand at a hardware chain. The day files have three layouts depending on firmware, I can tell you which till has which."

### Tue, Mar 30, 2027

- 5:41 PM Linh Tran: `GET /me`
- 5:45 PM Linh Tran: `POST /t/{org}/projects/{project:main}/items` "Six-employee payroll sample: three do not match" (workaround) Sample results and their owners are text. Linh keeps the row-by-row comparison in a protected spreadsheet.. [S1:5]

### Wed, Mar 31, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payroll import of the 2024 to 2026 export, first six-employee sample with Linh"
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:kot}/comments` "Running total for anyone counting: 86 hours logged against the 120 to 160 I planned for the whole job. The price is fixed, so that is my problem, but you sho..." (workaround) Hours are stored per entry. Pradeep adds them up outside the portal, and nothing compares them with the estimate on fixed-price work.. [S1:1]
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the three unwritten overtime rules into the new payroll as configurable rules" [S1:7]
- 2:05 PM Mina Ortiz: `GET /me`
- 2:08 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 2:11 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chot}/comments` "No. I am not paying $2,400 for new rules while the old payroll and the new one do not even agree yet. Make them match first, then ask me."
- 2:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chot}`

### Thu, Apr 1, 2027

- 10:28 AM Linh Tran: `POST /t/{org}/projects/{project:main}/items` "New payroll shows 7.3 hours where FoxPro stores 7.25" [S1:5]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:iround}/comments` "Confirmed. It is a display and storage setting on the import, not arithmetic. I can match FoxPro's two decimals, but changing how hours are stored is a chang..."
- 11:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store imported hours to two decimals, as FoxPro does"
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Archive and discovery wrap-up: read-only Access front end handed to Tessa, supplier map v3 applied in staging"

### Fri, Apr 2, 2027

- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue` [S1:3]

### Mon, Apr 5, 2027

- 9:05 AM Mina Ortiz: Mina sends $6,000 by ACH and holds $4,000 back until Cedarline hands over the rest of the payroll export. [S1:3]
- 9:36 AM Pradeep Tathineni: `GET /me`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments` (workaround) A partial payment leaves the invoice partly paid. Mina's reason for holding $4,000 is a comment, not a status on the amount..
- 12:12 PM Mina Ortiz: `GET /me`
- 12:14 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{invoice:p1}/comments` "I paid six. The other four thousand waits until I have the payroll files Cedarline is sitting on. That is not about your work, it is the only lever I have." [S1:4]
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:p1}/comments` "I hear you, and I have to say it plainly: the invoice is for work already done, and the agreement does not let a third party's delay hold it. The $4,000 is d..."

### Thu, Apr 8, 2027

- 5:27 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payroll import rebuilt on the limited 2024 to 2026 export; earnings and deductions mapped"

### Fri, Apr 9, 2027

- 4:37 PM Mina Ortiz: `GET /me`
- 4:38 PM Mina Ortiz: Mina tries the remaining $4,000 on the company card. Her bank blocks the merchant as unusual activity. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/pay` **(gap)** expected 200, got 503: Online payment isn't set up yet. Pay by check, Zelle, or bank transfer, as the invoice says.. [S1:3]
- 4:43 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/stream` "The card got declined, the bank thinks you are fraud. I am on hold with them now. Not avoiding you."

### Mon, Apr 12, 2027

- 5:18 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Overtime rules for night receivers and the Saturday driver matched to FoxPro on four pay periods"

### Tue, Apr 13, 2027

- 10:15 AM 1NEON: `JOB overdue`

### Wed, Apr 14, 2027

- 9:30 AM Pradeep Tathineni: Northstar finally ships one substitute scanner. neon1 pays the carrier $425. `PATCH /t/{org}/projects/{project:main}/items/{item:pfr}` [S1:4]
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re}/issue`

### Thu, Apr 15, 2027

- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pay-notice` [S1:3]
- 11:40 AM Pradeep Tathineni: Pradeep phones Mina as well. She says the bank's fraud desk will not lift the block before Monday.

### Mon, Apr 19, 2027

- 9:00 AM Pradeep Tathineni: `GET /me`
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause`

### Tue, Apr 20, 2027

- 1:14 PM Mina Ortiz: `GET /me`
- 1:18 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 1:22 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/dispute` [S1:3]
- 1:30 PM Mina Ortiz: The bank releases a wire but keeps the card blocked. Mina wires the part she does not dispute.
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`

### Thu, Apr 22, 2027

- 3:02 PM Pradeep Tathineni: `POST /t/{org}/docs` "carrier-receipt-northstar-scanner-2027-04-14.pdf"
- 3:02 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:carrier}/done?p={project:main}`
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:p1}/comments` "Two different things got mixed, which is my fault for the wording. The $1,200 line is my time: eleven vendor calls and the label specification. The $425 carr..." [S1:3]
- 5:16 PM Mina Ortiz: `GET /me`
- 5:20 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 5:22 PM Mina Ortiz: `GET /t/{org}/docs/{doc:carrier}/download?p={project:main}`
- 5:26 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{invoice:p1}/comments` "Fine. I read the receipt and the call list. I withdraw the dispute. Next time put the hours on the line so I do not have to ask."
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/dispute/resolve` [S1:3]

### Fri, Apr 23, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`

### Mon, Apr 26, 2027

- 5:50 PM Keisha Dunn: The substitute scanner arrives. Tessa scans twenty aisle-4 labels: the firmware cuts every one at 20 characters. [S1:5]
- 6:06 PM Tessa Cole: `GET /me`
- 6:10 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 6:14 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:klabel}/comments` "Twenty labels, twenty failures. It reads the first 20 characters and beeps as if it worked, which is worse than not reading. Do not buy nine of these."

### Tue, Apr 27, 2027

- 9:11 AM Pradeep Tathineni: `GET /me`
- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pfr}`
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/docs` "northstar-return-authorization-RMA-2207.pdf"
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rma}/done?p={project:main}`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:4]
- 12:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cr}/issue`

### Wed, Apr 28, 2027

- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Discovery and archive"
- 9:30 AM Pradeep Tathineni: The second Part's start date lands four days inside the first. Pradeep catches it before saving and moves it to May 17. Parts may run side by side, so 1NEON wouldn't have stopped it.
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Branches" [S1:5]
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Close 2026 payables that Access shows open and the bank shows paid"
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write off or confirm 11 receivables older than two years"

### Thu, Apr 29, 2027

- 1:50 PM Omar Bell: Omar asks for a second bank sample, March this time, before he signs anything about open payables.
- 2:15 PM Rafael Ortiz: `GET /me`
- 2:16 PM Rafael Ortiz: `GET /t/{org}/projects/{project:main}`
- 2:19 PM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:tl1}`
- 2:20 PM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:tl2}`
- 2:23 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tl1}/comments` "I moved these two to the next part. Omar wants March statement also, so I cannot finish before he looks. Not my delay."
- 2:25 PM Rafael Ortiz: Rafael moved both tasks one at a time and typed the reason once. **(gap)** Changing an item's Part overwrites it. The record no longer shows the tasks were ever planned for the first Part.. [S1:2]

### Mon, May 3, 2027

- 8:47 AM Pradeep Tathineni: `GET /me`
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Supplier archive"
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Payroll comparison"
- 8:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "POS import and branch cutover"
- 8:57 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tl1}`
- 8:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:kot}`
- 8:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Split-shift rule; reran the six-person sample: five of six match" [S1:5]

### Tue, May 4, 2027

- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ledger: 38 open payables traced to cleared checks with Rafael"
- 7:05 PM Tessa Cole: `GET /me`
- 7:08 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 7:14 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Payroll sample must not carry home addresses" [S1:8]
- 7:18 PM Tessa Cole: `POST /t/{org}/docs` "payroll-sample-no-addresses-accessible.csv"
- 7:18 PM Tessa Cole: `POST /t/{org}/docs/{doc:acccsv}/done?p={project:main}`

### Wed, May 5, 2027

- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:kaddr}/comments` "Agreed on both. Addresses are out of every comparison file from today, and the page heading now names the columns Old (FoxPro) and New in the table caption. ..."
- 8:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:kaddr}`
- 10:38 AM Mina Ortiz: A supplier's rep mentions on the phone that the old POS discount codes also price two other accounts: the city garage and the school district.
- 10:52 AM Mina Ortiz: `GET /me`
- 10:55 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "Old POS discount codes also price the city garage and the school district" [S1:3]

### Thu, May 6, 2027

- 4:49 PM Rafael Ortiz: `GET /me`
- 4:50 PM Rafael Ortiz: `GET /t/{org}/projects/{project:main}`
- 4:53 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:rdisc}/comments` "Linh, keep all the old discounts. Every one. The branches give those prices by habit and I am not explaining to the city why the price went up."
- 5:21 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 5:24 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:rdisc}/comments` "Pradeep, remove them. Half those codes were Wade doing favors. I want a clean list."
- 5:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rdisc}` (workaround) Two people gave opposite instructions on one record. Pradeep blocks it and phones them, because the portal does not say whose word governs..
- 5:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rdisc}/comments` "I have two opposite instructions here, forty minutes apart, from two people who can both speak for the company. I am doing neither until one of you writes do..."

### Fri, May 7, 2027

- 11:05 AM Mina Ortiz: Mina and Rafael argue it out in the warehouse office. She signs a one-page note on the counter.
- 11:28 AM Mina Ortiz: `POST /t/{org}/docs` "signed-note-discount-codes-2027-05-07.pdf" (workaround) A signed paper note is uploaded as a file. The decision it records is not a decision in the portal and replaces nothing..
- 11:29 AM Mina Ortiz: `POST /t/{org}/docs/{doc:discnote}/done?p={project:main}`
- 11:32 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:rdisc}/comments` "Final: the municipal discounts stay, city garage and school district. Every other retired code goes. Rafael has read this and signed under me."
- 1:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rdisc}`
- 1:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Municipal contract discounts survive the supplier map; other retired codes do not" [S1:7]

### Mon, May 10, 2027

- 9:00 AM Omar Bell: Omar emails the March bank statement. The PDF footer on every page carries the full operating account and routing numbers.
- 9:19 AM Tessa Cole: `GET /me`
- 9:22 AM Tessa Cole: `POST /t/{org}/docs` "march-statement-from-omar.pdf"
- 9:22 AM Tessa Cole: `POST /t/{org}/docs/{doc:bank1}/done?p={project:main}`
- 9:26 AM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:k814}/comments` "Omar's March statement is uploaded but stop, do not open it. The footer reads out the whole account number on every page. I am asking him for a copy without it." [S1:8]
- 10:20 AM Tessa Cole: `DELETE /t/{org}/docs/{doc:bank1}?p={project:main}`
- 10:23 AM Tessa Cole: `POST /t/{org}/docs` "march-statement-redacted-footer.pdf" (workaround) Deleting and re-uploading is the only way to replace a file. The new one carries no link to the one it replaced or the reason..
- 10:23 AM Tessa Cole: `POST /t/{org}/docs/{doc:bank2}/done?p={project:main}`

### Tue, May 11, 2027

- 5:16 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier map applied to ledger staging; 61 holding-code rows still unnamed; mapping two weeks behind" [S1:2]

### Wed, May 12, 2027

- 1:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` [S1:2]
- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier mapping is two weeks behind"

### Thu, May 13, 2027

- 8:08 AM Mina Ortiz: `GET /me`
- 8:12 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 8:15 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/stream` "The branches do full inventory count in June and July, they cannot also learn new tills. Push the branch work out. I would rather be late than wrong at count." [S1:2]
- 9:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` (workaround) The target date moves with one field. Nothing recomputes the Part and deliverable dates that depended on it, and the earlier dates are gone from the page.. [S1:2]

### Fri, May 14, 2027

- 5:29 PM Linh Tran: `GET /me`
- 5:33 PM Linh Tran: `POST /t/{org}/projects/{project:main}/items` "New hire on the 2020 W-4 form: no FoxPro test case exists"

### Mon, May 17, 2027

- 8:18 AM Pradeep Tathineni: `GET /me`
- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read Linh's exception workbook; found 19 rows where a blank state code means same as last check"
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "19 payroll rows where a blank state code means "same as last check"" (workaround) Nineteen rows become one task with a workbook version in its text. The rows cannot be imported, ticked off or counted.. [S1:5]

### Tue, May 18, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "W-4 2020 withholding test case built; state-code rows analysed with Linh"

### Wed, May 19, 2027

- 3:06 PM Mina Ortiz: `GET /me`
- 3:08 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 3:11 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tstate}/comments` "I cannot approve payroll fixes one by one for a month. Give me one approval that covers everything left and I will sign it."

### Thu, May 20, 2027

- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tstate}/comments` "One approval is fair, as long as it names exactly what it covers. I have put the rounding rule into a single change with workbook version 6 named. The 19 sta..." [S1:7]
- 11:43 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chround}` "Applies to every timesheet import from the first compared period on. Also listed, and separable: the 19 blank state-code rows in Linh's exception workbook ve..."
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Fri, May 21, 2027

- 9:00 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 9:03 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chround}/approve-change`
- 9:05 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chround}/comments` "Approved for the rounding only. The state codes are excluded until Omar tells me the tax mapping is right. I am not guessing on New York withholding." (workaround) Approving a change is all or nothing. Mina's exclusion of part of it is a comment under an agreed change.. [S1:7]

### Mon, May 24, 2027

- 2:30 PM Omar Bell: Omar confirms two of the state codes are obsolete. He says he reviews ledgers, not withholding, and will not sign payroll.
- 2:58 PM Mina Ortiz: `GET /me`
- 3:02 PM Mina Ortiz: `POST /t/{org}/docs` "bell-note-state-codes-2027-05-24.pdf"
- 3:02 PM Mina Ortiz: `POST /t/{org}/docs/{doc:omar2}/done?p={project:main}`
- 3:05 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tstate}/comments` "Omar says two codes are dead and the rest is not his field. So payroll sign-off stays with Linh. Linh, that is you."

### Wed, May 26, 2027

- 5:26 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two-decimal hours rule applied; May 21 period rerun for all 52 staff" [S1:5]

### Thu, May 27, 2027

- 6:40 PM Linh Tran: `GET /me`
- 6:42 PM Linh Tran: `GET /t/{org}/projects/{project:main}`
- 6:47 PM Linh Tran: `POST /t/{org}/projects/{project:main}/items` "Holiday shift differs by $37.50 after the rounding fix" [S1:5]

### Fri, May 28, 2027

- 12:03 PM Mina Ortiz: `GET /me`
- 12:06 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 12:09 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:i3750}/comments` "$37.50 is one person's groceries. I do not accept a payroll that is off by that for anybody. Acceptance of payroll is suspended until it is zero."
- 12:40 PM Pradeep Tathineni: Pradeep wants to show the payroll work is back under review. Established has no Review lane; the nearest is back to Build with a reason.
- 12:42 PM Pradeep Tathineni: The board still says Build, as it did before Mina's objection. **(gap)** Established has no review lane, and moving within the same lane records nothing. The reopening lives in Mina's comment.. [S1:5]
- 5:43 PM Pradeep Tathineni: `GET /me`
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Traced the $37.50: Wade's sheet pays holiday hours under a separate earning code at time and a half"

### Mon, May 31, 2027

- 9:48 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Holiday hours are a separate earning code paid at time and a half" [S1:3]

### Tue, Jun 1, 2027

- 4:16 PM Linh Tran: `GET /me`
- 4:18 PM Linh Tran: `POST /t/{org}/projects/{project:main}/items` "Holiday rule retested: employee 0142 matches to the cent"
- 4:21 PM Linh Tran: `PATCH /t/{org}/projects/{project:main}/items/{item:i3750}`

### Wed, Jun 2, 2027

- 10:27 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Holiday earning code rebuilt; reran May 21 and June 4 periods; four hours of rework on the import" [S1:5]

### Thu, Jun 3, 2027

- 1:35 PM Mina Ortiz: `GET /me`
- 1:36 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 1:40 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:kot}/comments` "Why does a fixed price job show 164 hours when you told me 120 to 160? Am I getting a bill for the difference?"
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:kot}/comments` "No bill for the difference. Fixed means fixed: $48,500 with the till change, whatever my hours are. The overrun is the rules nobody had written down: overtim..." [S1:1]
- 2:23 PM Pradeep Tathineni: Pradeep added 164 hours up from the time entries by hand before answering. **(gap)** Time entries have no total and no comparison with the planned hours unless the price is hourly.. [S1:1]

### Mon, Jun 7, 2027

- 6:58 PM Tessa Cole: `GET /me`
- 7:02 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 7:08 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "June 1 test file has its columns in a different order from the FoxPro output" [S1:5]
- 7:11 PM Tessa Cole: `POST /t/{org}/docs` "PR0521A-foxpro-output.txt"
- 7:11 PM Tessa Cole: `POST /t/{org}/docs/{doc:pr1}/done?p={project:main}`
- 7:13 PM Tessa Cole: `POST /t/{org}/docs` "pay-2027-05-21-v3.csv"
- 7:13 PM Tessa Cole: `POST /t/{org}/docs/{doc:pr2}/done?p={project:main}`

### Tue, Jun 8, 2027

- 9:14 AM Pradeep Tathineni: `GET /me`
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:icol}/comments` "You are right and the fix is on my side: the export now writes columns in FoxPro's order, with the same headings. Please rerun your script against v4 when it..." [S1:5]
- 4:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:icol}`

### Wed, Jun 9, 2027

- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payroll export for 2024 to 2026 including terminated staff"

### Thu, Jun 10, 2027

- 3:00 PM Cyrus Webb: Cyrus says the archive takes twelve hours to restore from tape, and the ticket has no technician assigned to it. [S1:4]
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:kmsp}/comments` "June 10, by phone: restoring the payroll archive takes Cedarline 12 hours and the ticket has no owner. Cyrus could not give a date. This is the fourth reques..." [S1:4]

### Fri, Jun 11, 2027

- 4:30 PM Cyrus Webb: Cedarline's restore lands a day later than promised, as a folder of scanned deposit advices alongside the tables.
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Year-end forms mapping; column order of the payroll export matched to FoxPro"

### Mon, Jun 14, 2027

- 9:15 AM Tessa Cole: `GET /me`
- 9:16 AM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 9:21 AM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Old payroll images show employee bank account numbers on the deposit advice" [S1:8]
- 9:23 AM Tessa Cole: `PATCH /t/{org}/projects/{project:main}/items/{item:frterm}` "Paused by Tessa June 14: the restore contains scanned deposit advices with bank account numbers. Tables only, no images."
- 2:45 PM Linh Tran: `GET /me`
- 2:46 PM Linh Tran: `GET /t/{org}/projects/{project:main}`
- 2:50 PM Linh Tran: `POST /t/{org}/projects/{project:main}/items/{item:ibank}/comments` "I deleted both PDFs from my desktop and emptied the bin at 2:40. Paths were Desktop\\advice_0142.pdf and Desktop\\advice_0317.pdf. I cannot tell you whether ..."

### Tue, Jun 15, 2027

- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:32 AM Pradeep Tathineni: `POST /t/{org}/docs` "payroll-2024-2026-with-terminated-no-bank-fields.zip" [S1:8]
- 11:32 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:term2}/done?p={project:main}`
- 11:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:frterm}`

### Wed, Jun 16, 2027

- 4:06 PM Mina Ortiz: `GET /me`
- 4:08 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 4:12 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "List every export of our data and who has received a copy"
- 4:14 PM Mina Ortiz: Mina wants a list the portal could half-answer: it knows who opened its own files, and nothing about email, USB or OneDrive. **(gap)** There is no export inventory. The list will be a spreadsheet built from memory and the access log.. [S1:8]

### Thu, Jun 17, 2027

- 8:02 AM Pradeep Tathineni: `POST /t/{org}/projects` "Supplier list cleanup (Alder Creek internal)" [S1:6]
- 8:06 AM Pradeep Tathineni: `POST /t/{org}/projects` "Payroll sandbox" [S1:6]

### Fri, Jun 18, 2027

- 12:36 PM Rafael Ortiz: `GET /me`
- 12:40 PM Rafael Ortiz: `GET /t/{org}/projects/{project:sup}`
- 12:44 PM Rafael Ortiz: `POST /t/{org}/projects/{project:sup}/items` "Keystone Brake: branches write it three ways"
- 12:46 PM Rafael Ortiz: `POST /t/{org}/projects/{project:sup}/items` "KBC Dunmore is the alias the North counter uses"
- 12:48 PM Rafael Ortiz: `POST /t/{org}/projects/{project:sup}/relations` (workaround) The link to supplier 2217 in the modernization project is a sentence in the body. Relations do not cross projects.. [S1:2]

### Mon, Jun 21, 2027

- 5:25 PM Pradeep Tathineni: `GET /me`
- 5:28 PM Pradeep Tathineni: 47 open data-fix items. Pradeep saves a shared view grouped by label so each branch can see its own. `POST /t/{org}/views` "Data fixes by branch"

### Tue, Jun 22, 2027

- 8:15 AM Mina Ortiz: The North branch manager gives two weeks' notice. Mina asks Rafael to run the branch side of the migration.
- 8:20 AM Mina Ortiz: `GET /me`
- 8:24 AM Mina Ortiz: `PATCH /t/{org}/projects/{project:main}`
- 11:04 AM Rafael Ortiz: `GET /me`
- 11:06 AM Rafael Ortiz: `GET /t/{org}/projects/{project:main}`
- 11:09 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tblank}/comments` "I will coordinate the branches, OK. But I do not approve anything about tax or payroll. That stays with Mina, write it down."
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Till day-file import: West and East formats against Jo's layout notes"

### Wed, Jun 23, 2027

- 2:28 PM Tessa Cole: `GET /me`
- 2:30 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 2:34 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Source file of the old POS operating guide"

### Thu, Jun 24, 2027

- 9:10 AM Keisha Dunn: Keisha writes that Northstar is closing its scanner division on July 30. Warranty transfers need a signed form by then. [S1:4]
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/docs` "northstar-scanner-division-closing-notice.pdf"
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:nsclose}/done?p={project:main}`
- 9:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northstar closes its scanner division July 30" [S1:4]

### Fri, Jun 25, 2027

- 3:57 PM Mina Ortiz: `GET /me`
- 4:00 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 4:03 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:kns}/comments` "Then North keeps its old scanners. Drop the scanner rollout from the North branch, they have no manager to train anyone anyway. West and East go ahead."
- 4:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chscan}` "Scope cut by Mina June 25: West and East get new scanners. North keeps its old ones. All nine tills still move to the new item file. Price unchanged at $6,50..." (workaround) Cutting part of an agreed change is an edit to its text. The agreed version and the cut are not shown side by side.. [S1:7]

### Mon, Jun 28, 2027

- 10:39 AM Pradeep Tathineni: `GET /me`
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "July carry-over"

### Tue, Jun 29, 2027

- 1:14 PM Mina Ortiz: `GET /me`
- 1:15 PM Mina Ortiz: Mina wants one page showing payroll, ledger and tills with the blockers they share. `GET /t/{org}/projects`
- 1:17 PM Mina Ortiz: She gets a list of three projects. The Cedarline blocker appears in one of them. **(gap)** The projects list has names and stages only. Shared blockers have to be read project by project.. [S1:6]

### Wed, Jun 30, 2027

- 8:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Counted the plan against the record: 15 deliverables in practice, baseline numbers never taken"
- 8:30 AM Pradeep Tathineni: Established has no place for a baseline, a review or a measured acceptance. Pradeep switches the project to the Full workflow. `PATCH /t/{org}/projects/{project:main}` [S1:6]
- 8:35 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 8:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rcodes}/comments` "The project is on the Full workflow as of this morning. It stayed in Build because both workflows have a Build lane. Nothing moved, nothing was lost, and you..."
- 8:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours a month Linh spends keeping FoxPro payroll running"

### Thu, Jul 1, 2027

- 2:21 PM Tessa Cole: `GET /me`
- 2:22 PM Tessa Cole: `GET /t/{org}/projects/{project:sand}`
- 2:26 PM Tessa Cole: `POST /t/{org}/projects/{project:sand}/items` "The sandbox board has no lane called Import any more" [S1:5]
- 3:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:sand}` (workaround) The sandbox was on a custom workflow whose Import lane was retired. Switching to Full is the only repair, and Pradeep checks by hand which cards landed where..

### Fri, Jul 2, 2027

- 5:47 PM Linh Tran: `GET /me`
- 5:48 PM Linh Tran: Linh uploads a payroll check with the wrong project selected. Rafael's branch counter staff can see that project. `POST /t/{org}/docs` "payroll-check-2027-06-18-employee-ids.csv"
- 5:48 PM Linh Tran: `POST /t/{org}/docs/{doc:wrongp}/done?p={project:sup}`
- 5:51 PM Linh Tran: `DELETE /t/{org}/docs/{doc:wrongp}?p={project:sup}`
- 5:53 PM Linh Tran: `POST /t/{org}/docs` "payroll-check-2027-06-18-employee-ids.csv"
- 5:53 PM Linh Tran: `POST /t/{org}/docs/{doc:rightp}/done?p={project:sand}`
- 5:56 PM Linh Tran: `POST /t/{org}/projects/{project:main}/items/{item:kot}/comments` "I put a payroll check in Rafael's supplier project by mistake, it had employee numbers in it. It was there four minutes. I deleted it and put it in the sandb..."

### Tue, Jul 6, 2027

- 8:36 AM Mina Ortiz: `GET /me`
- 8:38 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "East branch: receipt printer prints the store name twice"
- 8:41 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "East till 2 double header on receipts"
- 10:11 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rdup2}/triage`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "North day-file format; 47 data fixes grouped by branch and worked down to 29"

### Wed, Jul 7, 2027

- 7:22 PM Jo Bell: `GET /me`
- 7:26 PM Jo Bell: `GET /t/{org}/projects/{project:main}`
- 7:31 PM Jo Bell: `POST /t/{org}/projects/{project:main}/items` "POS day-file import script: all three firmware layouts"
- 7:34 PM Jo Bell: `POST /t/{org}/projects/{project:main}/items/{item:tjo}/comments` "Tomorrow is my last day on this contract. I am bringing the laptop back at eight. Please take my login off everything, I do not want access I am not using."

### Thu, Jul 8, 2027

- 8:15 AM Jo Bell: Jo hands the laptop to Mina at the warehouse door and signs the equipment sheet. [S1:6]
- 8:31 AM Mina Ortiz: `PATCH /t/{org}/members/{user:jo}`
- 8:10 PM Jo Bell: Jo tries the bookmark once that evening to confirm it is closed. `GET /t/{org}/projects/{project:main}`

### Fri, Jul 9, 2027

- 4:25 PM Tessa Cole: `GET /me`
- 4:26 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 4:31 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Jo's Cedarline account can still read the shared migration folder" [S1:8]

### Mon, Jul 12, 2027

- 12:10 PM Cyrus Webb: Cyrus confirms the Windows account is disabled. He cannot say whether the shared backup credential was used while Jo had it.
- 12:39 PM Pradeep Tathineni: `GET /me`
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/docs` "cedarline-ticket-48213-account-disabled.pdf"
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:cyr1}/done?p={project:main}`
- 12:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rjo}/comments` "Cedarline's ticket says disabled July 12. It does not answer the second half. I am leaving this open until someone can show the backup credential's sign-in h..." [S1:4]
- 8:41 PM Tessa Cole: `GET /me`
- 8:42 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 8:47 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Payroll comparison on an iPhone: row labels scroll away" [S1:5]

### Wed, Jul 14, 2027

- 7:22 AM Pradeep Tathineni: `POST /t/{org}/events` "Pradeep out sick" (workaround) Leave can be recorded only for a member of the organization. neon1's own sick days go in as a plain event, so nothing moves the tasks that depended on Pradeep.. [S1:2]
- 8:01 AM Mina Ortiz: `GET /me`
- 8:02 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 8:05 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/stream` "Should Saturday's rehearsal go ahead without Pradeep? Rafael says he can follow the sheet. I say no. Holding it."
- 8:08 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "Rehearsal held until Pradeep is back" [S1:2]

### Mon, Jul 19, 2027

- 4:37 PM Pradeep Tathineni: `GET /me`
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Back today. Rehearsal moves to July 31, cutover no earlier than August 7."
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearse the West cutover and rollback on the spare till"

### Tue, Jul 20, 2027

- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Run sheet draft: 41 steps with owners, limits and rollback triggers"

### Wed, Jul 21, 2027

- 9:27 AM Mina Ortiz: `GET /me`
- 9:28 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 9:31 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "Call Luis at East with the go or no-go, he does not use email"

### Thu, Jul 22, 2027

- 3:55 PM Mina Ortiz: Mina reaches Luis on the landline. His newest cashier started Monday and has never seen the old POS rollback screen.
- 4:20 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tluis}/comments` "Spoke to Luis. New cashier is not trained on rolling back the old till. East rehearsal is postponed a week, West goes first alone." [S1:2]
- 4:22 PM Mina Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:tluis}`

### Mon, Jul 26, 2027

- 11:29 AM Linh Tran: `GET /me`
- 11:32 AM Linh Tran: `GET /t/{org}/projects/{project:main}`
- 11:36 AM Linh Tran: `POST /t/{org}/projects/{project:main}/items` "Voided check 20418 shows as paid in the new payroll" [S1:5]
- 2:06 PM Pradeep Tathineni: `GET /me`
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Import voided checks as void, with the reissue linked"

### Tue, Jul 27, 2027

- 5:02 PM Linh Tran: `POST /t/{org}/docs` "void-checks-row-proof-2024-2026.csv"
- 5:02 PM Linh Tran: `POST /t/{org}/docs/{doc:voidproof}/done?p={project:sand}`
- 5:06 PM Mina Ortiz: `GET /me`
- 5:10 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 5:13 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chvoid}/approve-change`
- 6:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Void and reissue handling in the payroll import; six voids verified with Linh"

### Wed, Jul 28, 2027

- 9:45 AM Omar Bell: Omar finds one deposit entered twice in Access for June 11. He cannot tell whether the POS import doubled it or a person did.
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One June 11 deposit appears twice in Access"

### Thu, Jul 29, 2027

- 2:03 PM Rafael Ortiz: `GET /me`
- 2:05 PM Rafael Ortiz: Rafael photographs a handwritten alias list off the North counter wall. Two names are illegible. `POST /t/{org}/docs` "handwritten-supplier-aliases-photo.jpg"
- 2:06 PM Rafael Ortiz: `POST /t/{org}/docs/{doc:alias}/done?p={project:main}`
- 2:09 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tblank}/comments` "Photo of the alias list from the North wall. Two names I cannot read myself, sorry, the paper is from before me."

### Fri, Jul 30, 2027

- 11:38 AM Pradeep Tathineni: `GET /me`
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:7]
- 11:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`
- 6:25 PM Pradeep Tathineni: Pradeep calls Rafael and they read the list together. One name is a supplier that closed in 2021; the other is what North calls a current one.
- 6:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` ""Tri-Cnty" on the alias list is Tri-County Filter, closed 2021: archive only"
- 6:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` ""Mikes" on the alias list is Mid-Valley Hydraulics at North"

### Mon, Aug 2, 2027

- 9:44 PM Mina Ortiz: `GET /me`
- 9:48 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 9:51 PM Mina Ortiz: `POST /t/{org}/events` "Cutover window: West and East tills"

### Tue, Aug 3, 2027

- 10:00 AM Elaine Park: Elaine Park rejects the cable work a second time: the fire-stop inspection certificate is missing from the packet.
- 10:27 AM Pradeep Tathineni: `GET /me`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/docs` "landlord-refusal-missing-firestop-certificate.pdf"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:land2}/done?p={project:main}`
- 10:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:kland}`

### Wed, Aug 4, 2027

- 3:10 PM Mina Ortiz: Mina pays the till-change invoice by ACH. The bank has still not unblocked the card. [S1:3]
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Thu, Aug 5, 2027

- 11:02 AM Pradeep Tathineni: `POST /t/{org}/docs` "cutover-run-sheet-rev1.xlsx"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:run1}/done?p={project:main}`
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "West and East tills on the new item file" (workaround) The run sheet is a spreadsheet. Its steps, owners and rollback triggers are not items, so nothing in the portal can be ticked during the night..
- 7:03 PM Tessa Cole: `GET /me`
- 7:06 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 7:08 PM Tessa Cole: `GET /t/{org}/docs/{doc:run1}/download?p={project:main}`
- 7:14 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Run sheet step 12 points at an export folder that no longer exists on the West PC" [S1:5]

### Fri, Aug 6, 2027

- 1:40 PM Pradeep Tathineni: `POST /t/{org}/docs` "cutover-run-sheet-rev2.xlsx"
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:run2}/done?p={project:main}`
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Corrected the export path, reran the rehearsal on the spare till: 18 minutes to restore the test backup"
- 1:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ipath}`
- 1:47 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:treh}`
- 4:28 PM Mina Ortiz: `GET /me`
- 4:30 PM Mina Ortiz: Mina signs the go/no-go sheet. Omar's line, the bank-total comparison, is still blank. `POST /t/{org}/docs` "go-no-go-sheet-signed-mina-2027-08-06.pdf" [S1:5]
- 4:31 PM Mina Ortiz: `POST /t/{org}/docs/{doc:gonogo}/done?p={project:main}`
- 4:34 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:mcut}/comments` "I signed go. Omar has not signed his line for the bank totals and I am not waiting another month for an accountant in Seattle. We go Saturday."
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcut}/comments` "For the record: the ledger comparison is unsigned and stays blocked. Saturday touches the tills only. If a rollback trigger fires I stop without asking, and ..."

### Sat, Aug 7, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:54 PM Rafael Ortiz: `GET /me`
- 9:58 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items` "West tills refuse returns since the new item file loaded" [S1:5]
- 10:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 10:07 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:iret}/comments` "Six test returns, all six print tax category 00 on the receipt. Roll it back. Now. I am not selling Sunday on this."
- 10:09 PM Mina Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:mcut}`
- 10:44 PM Pradeep Tathineni: Rollback trigger 2 fired. The old export is restored in 23 minutes. Till 1 at West had already taken 14 live sales on the new file. `POST /t/{org}/projects/{project:main}/items` "Rollback: restored the old POS export on West, 23 minutes; East was never switched" [S1:2]
- 10:46 PM Pradeep Tathineni: `POST /t/{org}/docs` "west-restored-export-checksum.txt"
- 10:46 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:cksum}/done?p={project:main}`
- 10:48 PM Tessa Cole: `GET /me`
- 10:52 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "14 live sales on West till 1: paper receipts against the card batch" [S1:5]
- 10:58 PM Mina Ortiz: Mina calls the card processor from the counter. One customer was charged twice for the same $186 starter.
- 10:59 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "A customer was charged $186 twice during the cutover"

### Mon, Aug 9, 2027

- 8:30 AM Mina Ortiz: Mina refunds $186 through the processor's own site and prints the confirmation.
- 8:52 AM Mina Ortiz: `POST /t/{org}/docs` "processor-refund-confirmation-186.pdf"
- 8:52 AM Mina Ortiz: `POST /t/{org}/docs/{doc:refund}/done?p={project:main}`
- 8:54 AM Mina Ortiz: The refund went to Alder Creek's customer, through Alder Creek's processor. **(gap)** Money in the portal is neon1's invoices and credits. The $186 refund is a PDF and a comment.. [S1:3]
- 8:56 AM Mina Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:idbl}`
- 9:30 AM Tessa Cole: `PATCH /t/{org}/projects/{project:main}/items/{item:k14}` "12 match, 1 void, 1 double charge of $186.00 refunded August 9. All 14 accounted for."

### Tue, Aug 10, 2027

- 5:38 PM Pradeep Tathineni: `GET /me`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Post-rollback analysis: traced tax category 00 to the municipal exception in supplier map v3"

### Wed, Aug 11, 2027

- 2:46 PM Linh Tran: `GET /me`
- 2:50 PM Linh Tran: `GET /t/{org}/projects/{project:main}`
- 2:54 PM Linh Tran: `POST /t/{org}/projects/{project:main}/items` "The bad discount map also changed two taxable wage codes in payroll" [S1:6]
- 2:56 PM Linh Tran: `POST /t/{org}/projects/{project:main}/relations`

### Thu, Aug 12, 2027

- 9:58 AM Mina Ortiz: `GET /me`
- 10:02 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 10:05 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:iret}/comments` "Nothing else gets switched until all three systems agree with totals I have signed. Ledger, payroll, tills. I am pausing this myself if the button lets me."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pause` (workaround) Only neon1 can record a pause. The client's stop order is a message that Pradeep turns into the pause..

### Fri, Aug 13, 2027

- 4:45 PM Pradeep Tathineni: `POST /t/{org}/docs` "recovery-plan-rev1.pdf" [S1:6]
- 4:46 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:recov}/done?p={project:main}`
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Recovery: fresh backup, replay Saturday's 14 sales, second person checks each step" [S1:6]
- 4:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What went wrong on Saturday, in four sentences"
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Recovery plan, fresh backups of all nine tills, map correction first pass"

### Mon, Aug 16, 2027

- 9:20 AM Omar Bell: Omar ties out January at last: the $814 is two reversed receipts that Access dropped from its extract. No money is missing.
- 9:48 AM Mina Ortiz: `GET /me`
- 9:50 AM Mina Ortiz: `POST /t/{org}/docs` "bell-signed-note-814-reversed-receipts.pdf"
- 9:51 AM Mina Ortiz: `POST /t/{org}/docs/{doc:omar3}/done?p={project:main}`
- 9:54 AM Mina Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:k814}`

### Wed, Aug 18, 2027

- 12:10 PM Tessa Cole: `GET /me`
- 12:12 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 12:16 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Six West receipts retested on the corrected map: one return still wrong" [S1:5]

### Thu, Aug 19, 2027

- 5:27 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Core-charge item type; three-way totals workbook for ledger, payroll and tills"

### Fri, Aug 20, 2027

- 5:20 PM Rafael Ortiz: After a week of blame over the cutover, Rafael gives notice. Friday is his last day at Alder Creek.
- 5:31 PM Mina Ortiz: `GET /me`
- 5:35 PM Mina Ortiz: `PATCH /t/{org}/projects/{project:main}`
- 5:38 PM Mina Ortiz: `PATCH /t/{org}/members/{user:rafael}`
- 5:41 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/stream` "Rafael is gone as of today. Tessa decides on payroll and tills from now on. I keep the money and the admin side."

### Mon, Aug 23, 2027

- 8:06 AM Tessa Cole: `GET /me`
- 8:10 AM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 8:14 AM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:kret}/comments` "I accept the decision role for payroll and the tills. For anything I must sign, send me text I can read with the screen reader first, not a picture of a form."
- 7:00 PM Pradeep Tathineni: Cedarline's backup alerts still go to Wade Kline's old address. He left a year ago. **(gap)** Former staff and vendor accounts outside the portal are tracked as risks one at a time.. [S1:8]
- 7:01 PM Pradeep Tathineni: `GET /me`
- 7:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wade still receives Cedarline's backup alerts"

### Fri, Aug 27, 2027

- 5:28 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Corrected the municipal category and core-charge item type; replayed the 14 sales; all 14 and Tessa's six receipts match"

### Mon, Aug 30, 2027

- 9:06 AM Tessa Cole: `GET /me`
- 9:10 AM Tessa Cole: `PATCH /t/{org}/projects/{project:main}/items/{item:kret}`
- 11:00 AM Mina Ortiz: `GET /me`
- 11:02 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 11:05 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "Give me every project file for the board packet, then delete neon1's working copies"

### Tue, Aug 31, 2027

- 3:57 PM Pradeep Tathineni: `GET /me`
- 4:00 PM Pradeep Tathineni: `GET /t/{org}/export/history`

### Wed, Sep 1, 2027

- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Totals reconciliation with Linh and Tessa: June, July and August, all three systems"

### Thu, Sep 2, 2027

- 10:36 AM Tessa Cole: `GET /me`
- 10:40 AM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 10:44 AM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:tdel}/comments` "I checked the export on my desktop against my own list. The signed discount note from May 7 is not in it. Everything else is."

### Fri, Sep 3, 2027

- 9:35 AM Pradeep Tathineni: Pradeep deletes his staging folder and keeps the signed source records that billing needs.
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/docs` "neon1-staging-folder-deletion-log.txt"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:dellog}/done?p={project:main}`
- 10:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdel}/comments` "My staging folder is deleted and the log is on the project. I am keeping the signed approvals and invoices, which the agreement requires. Linh's encrypted US..." [S1:4]

### Tue, Sep 7, 2027

- 8:59 AM Pradeep Tathineni: `GET /me`
- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`
- 9:03 AM Pradeep Tathineni: `POST /t/{org}/events` "Second cutover window: West and East tills"
- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`

### Wed, Sep 8, 2027

- 2:17 PM Mina Ortiz: `GET /me`
- 2:18 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 2:21 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "Old POS stays readable until the accountant closes the year"

### Fri, Sep 10, 2027

- 5:40 PM Elaine Park: Elaine Park approves the cable route once the fire-stop certificate reaches her.
- 5:54 PM Pradeep Tathineni: `GET /me`
- 5:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:kland}`

### Sat, Sep 11, 2027

- 10:56 PM Pradeep Tathineni: Second cutover. Twelve test returns print the right tax category. Tessa calls go at 10:52 pm. `POST /t/{org}/projects/{project:main}/items` "Second cutover: West and East on the new item file, 41 steps, no trigger fired, 12 test returns correct"

### Mon, Sep 13, 2027

- 8:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcut}`
- 8:32 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "North till moved to the new item file after close; old scanners kept"

### Tue, Sep 14, 2027

- 11:59 AM Mina Ortiz: `GET /me`
- 12:02 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 12:05 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/stream` "Can I buy a block of 40 hours to use across payroll, the tills and Rafael's old cleanup, whichever needs it?"
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) A retainer invoice belongs to one project. Hours shared across three projects have no balance to draw down..
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "I drafted it and I am not sending it. A retainer here sits on one project and cannot be drawn down from the other two, so you would be paying for a balance I..."
- 4:47 PM Pradeep Tathineni: Pradeep goes to void the draft. A draft that was never issued cannot be voided, so it stays a draft and is never sent. `POST /t/{org}/projects/{project:main}/invoices/{invoice:ret}/void` [S1:3]

### Wed, Sep 15, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Sep 17, 2027

- 2:06 PM Pradeep Tathineni: `GET /me`
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/docs` "alder-creek-runbooks-rev2.pdf"
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:runbook}/done?p={project:main}`
- 2:13 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:14 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:14 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:14 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:15 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:15 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:16 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 2:17 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 2:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 2:19 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 2:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 2:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover` [S1:8]
- 2:38 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` (workaround) The drafted final invoice does not subtract progress invoices on its own. Pradeep corrects the line by hand to $19,400..
- 2:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Tue, Sep 21, 2027

- 9:13 AM Pradeep Tathineni: `GET /me`
- 9:15 AM Pradeep Tathineni: Mina wires the final $19,400. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments` [S1:3]

### Wed, Sep 22, 2027

- 10:22 AM Mina Ortiz: `GET /me`
- 10:26 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 10:30 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "The till runbook does not say what to do when a customer is charged twice. That is the one thing that actually happened to us. I am not accepting documents w..."
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/docs` "alder-creek-runbooks-rev3-duplicate-charge-steps.pdf"
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:runbook3}/done?p={project:main}`
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "Revision 3 is up. Page 14 is new: the processor's support number, how to find the pair of charges, and the refund steps Mina used on August 9, written from h..."

### Fri, Sep 24, 2027

- 9:48 AM Tessa Cole: `GET /me`
- 9:50 AM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 9:54 AM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:h4}/accept`
- 4:15 PM Mina Ortiz: `GET /me`
- 4:18 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 4:21 PM Mina Ortiz: Mina goes to accept the documents herself. She named Tessa the decision maker in August, and the portal holds her to it. `POST /t/{org}/projects/{project:main}/items/{item:h3}/accept`
- 4:24 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "It will not let me accept my own handover. Tessa, I accept the ledger and till documents, please sign them for me. Not the cleanup step, that one stays open ..."

### Mon, Sep 27, 2027

- 6:02 PM Tessa Cole: `GET /me`
- 6:05 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:h3}/accept`
- 6:07 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:h1}/accept`
- 6:09 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:h2}/accept` [S1:7]
- 6:11 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:h6}/accept`

### Wed, Sep 29, 2027

- 11:28 AM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Payroll export shows two terminated staff as active" [S1:5]

### Fri, Oct 1, 2027

- 3:07 PM Linh Tran: `GET /me`
- 3:08 PM Linh Tran: `GET /t/{org}/projects/{project:main}`
- 3:12 PM Linh Tran: `POST /t/{org}/projects/{project:main}/items` "0088 and 0231 were terminated before the snapshot"

### Mon, Oct 4, 2027

- 9:34 AM Pradeep Tathineni: `GET /me`
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Defect fix inside the 30-day period: termination-date filter on the year-end export"
- 9:39 AM Pradeep Tathineni: `POST /t/{org}/docs` "year-end-export-corrected-2027-10-04.csv"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:termfix}/done?p={project:main}`
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:iterm}`

### Wed, Oct 6, 2027

- 6:21 PM Mina Ortiz: `GET /me`
- 6:22 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 6:25 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:iterm}/comments` "Linh checked the corrected export against FoxPro and it is right. Tessa, sign the last step. Keep the backup question as its own task."

### Thu, Oct 7, 2027

- 8:38 AM Pradeep Tathineni: `GET /me`
- 8:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 6:11 PM Tessa Cole: `GET /me`
- 6:15 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 6:18 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:h5}/accept` [S1:8]

### Fri, Oct 8, 2027

- 10:12 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 10:15 AM Mina Ortiz: Mina reads a draft case study that says "a three-branch parts distributor in northeast Pennsylvania" and decides everyone in Scranton would know who that is. `PUT /t/{org}/agreement/choices`
- 10:18 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/stream` "I changed the case study answer to no. The draft does not name us but three branches and auto parts in this valley is us. Please do not publish it."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Understood, and it is withdrawn. The draft is deleted on my side. Nothing about this project will be published."

### Mon, Oct 11, 2027

- 2:39 PM Pradeep Tathineni: `GET /me`
- 2:40 PM Pradeep Tathineni: neon1 has issued a new edition of its service agreement. Pradeep checks what Alder Creek has on file: edition 2.5, signed January 12. `GET /t/{org}/agreement`

### Tue, Oct 12, 2027

- 8:57 AM Mina Ortiz: `GET /me`
- 9:00 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 9:04 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/stream` "I am not signing the new edition. The paragraph on how long you keep our data is different and nobody has explained why. The one I signed stands."
- 9:07 AM Mina Ortiz: The signed edition keeps covering the finished work. Her refusal of the new one is only this message. **(gap)** An organization can sign an edition. It cannot decline one, so neon1 holds new work on the strength of a chat message..

### Wed, Oct 13, 2027

- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "60-day care: one review a month, no emergency response" [S1:4]

### Fri, Oct 15, 2027

- 8:40 AM Mina Ortiz: `GET /me`
- 8:42 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 8:45 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "One month only and then cancel it. Cedarline says they are taking over the monthly checks under their contract, which I am already paying for."

### Mon, Oct 18, 2027

- 3:57 PM Pradeep Tathineni: `GET /me`
- 4:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care review: October payroll export and three till day files checked against the ledger; no differences"
- 4:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:care}` "Cancelled at Mina's request before renewal. Last service date October 18. One review was held and logged. No unused hours remain." [S1:2]

### Wed, Oct 20, 2027

- 12:24 PM Mina Ortiz: `GET /me`
- 12:28 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 12:31 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "Barcode alias prints the old supplier name on shelf labels"

### Thu, Oct 21, 2027

- 9:19 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ralias}/triage` [S1:2]
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects` "Shelf labels print a supplier alias at North"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix2}/quote` "Correct the label template for aliased suppliers"
- 1:10 PM Mina Ortiz: `GET /t/{org}/projects/{project:fix2}`
- 1:13 PM Mina Ortiz: `POST /t/{org}/projects/{project:fix2}/items/{item:qfix2}/approve`

### Fri, Oct 22, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix2}/items` "Label template corrected for aliased suppliers; test sheet printed at North with Tessa on the phone" [S1:2]
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix2}/invoices`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:fix2}/invoices/{invoice:qf2}/issue` **(gap)** not recorded: payment.received.
- 11:38 AM Mina Ortiz: Issuing the invoice takes the $290 from the card Mina saved in January, and she gets the receipt that evening.
- 2:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ralias}`

### Wed, Oct 27, 2027

- 10:54 AM Pradeep Tathineni: `GET /me`
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/docs` "final-export-manifest-2027-10-27.pdf"
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:manifest}/done?p={project:main}`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdel}/comments` "The export manifest is on the project. It lists 61 files from three projects. Three workbooks are named as not included because they never lived here: Tessa'..." [S1:6]
- 11:02 AM Pradeep Tathineni: Pradeep reads the money one more time. Six invoices paid. The $425 reimbursement still shows as issued, though its credit covers it to the cent. `GET /t/{org}/projects/{project:main}/contract`
- 11:04 AM Pradeep Tathineni: The reimbursement and its credit will sit as issued for good. **(gap)** A credit never changes the status of the invoice it applies to. The organization counts as having open money, which also keeps it from ever being treated as quiet.. [S1:3]
- 11:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cr}/void` (workaround) To make a settled pair stop showing as open, Pradeep voids both. The history then reads as if the freight was never billed..
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re}/void`

### Thu, Oct 28, 2027

- 5:31 PM Tessa Cole: `GET /me`
- 5:32 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 5:36 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items` "Linh's encrypted USB still holds the first payroll export, card-number sample and all" [S1:8]

### Fri, Oct 29, 2027

- 12:58 PM Mina Ortiz: `GET /me`
- 1:00 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 1:03 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "One encrypted payroll copy may be kept until tax filing, then deleted by February 15"
- 1:05 PM Mina Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:tdel}` "Open until February 15, 2028: Linh's encrypted payroll copy is deleted after tax filing and Tessa confirms it. Cedarline's backups are Cedarline's to attest." [S1:4]
- 1:07 PM Mina Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:iusb}`

### Mon, Nov 29, 2027

- 8:00 AM 1NEON: Thirty-one days with no sign-in from anyone at Alder Creek and no change from neon1. The first notice goes to the admin. `JOB dormant` **(gap)** no email to mina. [S1:2]

### Tue, Dec 14, 2027

- 8:00 AM 1NEON: `JOB dormant` **(gap)** no email to mina.

### Wed, Dec 22, 2027

- 8:00 AM 1NEON: `JOB dormant` **(gap)** no email to mina.

### Wed, Dec 29, 2027

- 8:10 AM 1NEON: Sixty-one days quiet and eight since the last notice. The organization is suspended. `JOB dormant` **(gap)** not recorded: access.suspended.
- 8:20 AM Mina Ortiz: Mina opens the notice on her phone, signs in, and gets the suspended banner where the tax archive should be. `GET /me`

### Thu, Dec 30, 2027

- 9:30 AM Mina Ortiz: `POST /t/{org}/recommission` **(gap)** expected 201, got 403: An admin can ask for the organization once it's suspended.. [S1:7]

### Fri, Dec 31, 2027

- 11:12 AM Pradeep Tathineni: `GET /me`
- 11:15 AM Pradeep Tathineni: `POST /orgs/{org}/recommission` **(gap)** expected 200, got 409: Alder Creek Parts isn't suspended..

### Mon, Jan 3, 2028

- 11:14 AM Pradeep Tathineni: `GET /me`
- 11:15 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:runbook3}/download?p={project:main}`
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access is restored. The signed runbook has also gone to Mina by email."

### Tue, Jan 4, 2028

- 9:23 AM Mina Ortiz: `GET /me`
- 9:25 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 9:29 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items` "Delete all our data from neon1 once I have the tax archive"
- 9:31 AM Mina Ortiz: A request is all she can file. What gets deleted, what the agreement makes neon1 keep, and who attests are decided by email. **(gap)** Deletion on request has no workflow. Trash, retained billing records and outside copies are each handled by hand.. [S1:8]

### Wed, Jan 5, 2028

- 2:48 PM Pradeep Tathineni: `GET /me`
- 2:50 PM Pradeep Tathineni: `GET /t/{org}/export/history`
- 2:53 PM Pradeep Tathineni: `GET /t/{org}/export/trash` (workaround) Files in Trash are a separate download from the ordinary export. Pradeep fetches both and lists the deleted till CSV as destroyed, not exported..

### Thu, Jan 6, 2028

- 6:32 PM Tessa Cole: `GET /me`
- 6:35 PM Tessa Cole: `GET /t/{org}/projects/{project:main}`
- 6:39 PM Tessa Cole: `POST /t/{org}/docs` "tax-archive-receipt-encrypted-2028-01-06.pdf"
- 6:39 PM Tessa Cole: `POST /t/{org}/docs/{doc:receipt}/done?p={project:main}`
- 6:42 PM Tessa Cole: `POST /t/{org}/projects/{project:main}/items/{item:rpurge}/comments` "Mina has the encrypted tax archive and I watched her open it. I can sign for that. I cannot sign that Cedarline's cloud backup has purged anything, I have no..."

### Fri, Jan 7, 2028

- 10:08 AM Mina Ortiz: `GET /me`
- 10:10 AM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 10:13 AM Mina Ortiz: `POST /t/{org}/projects/{project:main}/stream` "I have the archive. Please no more project messages after the closeout, I get enough email. If something is owed, call."

### Mon, Jan 10, 2028

- 4:22 PM Pradeep Tathineni: `GET /me`
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdel}/comments` "Money, start to finish. Agreed scope $48,500: deposit $12,600, progress $10,000, progress $6,500, final $19,400, all paid. Two quick repairs, $253.75 and $29..." [S1:3]

### Tue, Jan 11, 2028

- 12:39 PM Mina Ortiz: `GET /me`
- 12:40 PM Mina Ortiz: `GET /t/{org}/projects/{project:sand}`
- 12:43 PM Mina Ortiz: `POST /t/{org}/projects/{project:sand}/items/{item:rsand}/comments` "Why is the payroll sandbox still sitting in my list next to your project? Is that yours or ours?"
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:sand}/items/{item:rsand}/comments` "Yours. The sandbox and the supplier cleanup are Alder Creek's own projects inside your organization. I have no work in them and they are not part of the clos..."

### Wed, Jan 12, 2028

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Closeout record: lessons, open items, final export check"
- 9:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Closeout: 269.75 hours logged against a 120 to 160 hour plan, at a fixed $48,500" [S1:1]

### Thu, Jan 13, 2028

- 1:48 PM Mina Ortiz: `GET /me`
- 1:50 PM Mina Ortiz: `GET /t/{org}/projects/{project:main}`
- 1:53 PM Mina Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tdel}/comments` "I accept the closeout. The backup deletion stays open until February like we said. Thank you for not hiding the hours."
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
