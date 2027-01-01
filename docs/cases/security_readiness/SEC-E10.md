# SEC-E10: A builder wires $186,400 to a changed bank account, and the insurer's review outlasts the CFO who started it

Maple Span Builders (115 staff, general contractor, four offices in Ohio), security readiness, chaos, established -> full workflow, 2027-01-04 to 2028-09-16.

A Columbus builder pays a subcontractor's invoice into a fraudster's account. The CFO signs up free, and Pradeep coordinates evidence, payment controls and the insurer's renewal review. The incumbent IT firm withholds logs, a departed manager's account is still live, the CFO goes quiet twice and then leaves, an invoice is disputed, work pauses for non-payment, and the project moves to the Full workflow before a handover with one finding still open.

Replay: 710 events, 661 calls. 643 native, 16 workaround, 9 gap, 42 outside 1NEON. 0 access events missing.

Access records: 3. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni | super | lead_engineer |  |
| Rafael Ortiz, Chief Financial Officer | admin | sponsor, decision_maker | Columbus office by 7, on job sites most afternoons with a laptop in the truck. Finance vocabulary, short sentences, wants a number and a date. Away for family reasons in January and again from late February; on medical leave from mid-May. |
| Simone Bell, Accounts Payable Lead | editor | tech_contact | On her phone between the Columbus and Dayton offices; little security background and says so. Writes what she saw and what time it was. Never pastes account numbers. |
| Darius Cole, Purchasing and Site Operations Manager | editor | stakeholder | Shared workstation in the Dayton yard office, 6:30 to 3:30. Will not put work sign-in on his own phone. Cares that suppliers and pours are not held up. |
| Maribel Santos, Site Office Administrator, Toledo | viewer | observer | Phone only, with a screen reader. Spanish is her first language and she writes English slowly and plainly. Reads on breaks in the site trailer. |
| Helena Ortiz, VP Finance, acting CFO from May 2027 | admin | decision_maker | No relation to Rafael. Inherits the work with little incident history; reads everything before signing and asks for the board's authority in writing. Regional job visits the second week of each month. |
| Elena Park, Contract analyst working for neon1, one week | editor | stakeholder | One week in February 2027 while Pradeep is out sick. Works evenings Eastern from Seattle. Formats and checks, makes no scope calls. |
| Evelyn Price, Underwriter, Cedar Mutual | outside 1NEON | stakeholder | Works only through the insurer's secure portal and by letter. Deadline-bound; promises neither coverage nor certification. |
| Frank Liu, Fraud desk, Harborline Bank | outside 1NEON | stakeholder | Cannot send customer records by ordinary email. Confirms by phone and the bank's secure channel. |
| Tessa Grant, Investigator, Northbridge Forensics | outside 1NEON | vendor | Hired by Maple Span. Eastern hours. Sends signed reports by secure transfer and keeps the evidence herself. |
| Nolan Briggs, Account manager, Iron Gate IT | outside 1NEON | vendor | The incumbent IT provider; runs Microsoft 365 and the laptops. Answers by email, slowly, and holds raw logs until Iron Gate's lawyer has read each request. |

## Sources

- **S1** [StateScoop, news report on a county's published account of a vendor payment fraud](https://statescoop.com/north-carolina-cabarrus-county-lost-1-7-million-email-scam/) (small)
  1. "a request to alter details on the electronic funds transfer account the county had set up to pay its contractor"
  2. "county officials followed their standard processes for such a request, including an updated EFT form and bank documentation"
  3. "The scammers returned the signed forms as requested on Dec. 4, and the county wired a $2.5 million payment a few weeks later"
  4. "The county discovered something was amiss on Jan. 8, when the actual Branch and Associates called about a missing payment"
  5. "Bank of America was able to find and return $776,518 of the stolen funds"
  6. "The county also notified its bank, SunTrust, and filed an insurance claim."
  7. "a $75,000 insurance payout covered the difference"
  8. "Cabarrus County said it hired a consultant to redesign its vendor authentication processes"
  9. "just 23.7 percent of government organizations employ DMARC"
  10. "County and federal officials are still investigating the source of the BEC scheme"

## Log

### Mon, Jan 4, 2027

- 8:00 AM Simone Bell: Kessler Mechanical's office manager phones Simone: the $186,400 progress payment Maple Span says it wired on December 30 never reached Kessler's bank. [S1:4]
- 8:06 AM Simone Bell: Simone pulls the vendor record. The bank details were changed on December 9 from an emailed form, and the form came back signed two days later. [S1:3]
- 8:12 AM Rafael Ortiz: Rafael's banker had passed him neon1's name after another client's scare. He fills in the form at his desk with the wire confirmation open beside it. `POST /auth/signup` "Rafael Ortiz" [S1:4]
- 8:15 AM Rafael Ortiz: `GET /me`
- 8:24 AM Rafael Ortiz: `POST /t/{org}/projects` "Wire fraud response and insurer readiness"
- 8:32 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items` "We wired $186,400 to a changed bank account and I need help before the insurer starts asking" [S1:1]
- 8:34 AM Simone Bell: Simone phones the controller and has new vendor bank edits frozen in the accounting package. She writes the time, 8:26, and the controller's name on a paper pad. **(gap)** Freezing vendor bank changes is a control with a start, an owner and an end, and the portal has no record for it; the only trace is Simone's paper note..
- 8:41 AM Rafael Ortiz: Rafael reports the wire to Harborline Bank's fraud desk. Frank Liu opens case HLB-77104 and starts a recall; Rafael also phones the broker to open a claim with Cedar Mutual. [S1:6]
- 8:46 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Harborline fraud desk has it as case HLB-77104, opened 8:41 this morning with Frank Liu. Recall request is in. I am not putting any account numbers in here, ..." [S1:6]
- 8:48 AM Rafael Ortiz: `POST /t/{org}/members/invite`
- 8:52 AM Rafael Ortiz: `GET /t/{org}/agreement`
- 8:56 AM Rafael Ortiz: Rafael signs the agreement on the free account, which lets him approve an option before neon1 takes the work on. `POST /t/{org}/agreement/sign`
- 9:05 AM Pradeep Tathineni: The new-prospect email reaches Pradeep at his desk. He reads the request twice and phones Rafael, because nothing on the form separates a bank recall from a mailbox break-in. `GET /me`
- 9:13 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 9:24 AM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 9:29 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "neon1 coordinates the evidence and never contacts the receiving account holder or its bank" [S1:5]
- 9:44 AM Rafael Ortiz: `GET /t/{org}/agreement`
- 9:48 AM Rafael Ortiz: Rafael opens Sign again after the promotion; the agreement he signed still covers Maple Span, so nothing new is asked. `POST /t/{org}/agreement/sign`
- 9:52 AM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}`
- 10:42 AM Rafael Ortiz: `POST /t/{org}/docs` "harborline-recall-notice-redacted.pdf" [S1:6]
- 10:50 AM Rafael Ortiz: `POST /t/{org}/docs/{doc:recall}/done?p={project:main}` (workaround) Nothing on the file says whether it was scanned for malware, so Pradeep opens it on a separate machine before he trusts it..
- 10:56 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Recall notice from the bank is in Documents. I blacked out the last four digits of both accounts myself before uploading. Tell me if that is not enough."
- 11:18 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:recall}/download?p={project:main}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Harborline's case chronology with the time of each call and each recall step" [S1:5]
- 12:14 PM Simone Bell: Simone opens the invite on her phone in the Dayton parking lot, still holding the printout of the Kessler thread. `GET /me`
- 12:17 PM Simone Bell: `GET /t/{org}/projects/{project:main}`
- 12:20 PM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "The payables mailbox may be broken into: the Kessler reply chain was changed" [S1:1]
- 12:26 PM Simone Bell: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "The change form itself looks exactly like the one we send vendors, same logo, same boxes, and it has a voided check image with it. That is why nobody stopped..." [S1:2]
- 1:03 PM Nolan Briggs: Nolan Briggs at Iron Gate IT tells Pradeep by email that a mailbox audit export exists, and that it stays with Iron Gate until their lawyer has read the request.
- 1:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Get the payables mailbox audit export out of Iron Gate IT"
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:export}/comments` "Nolan's reply at 1:03 pm, word for word: 'We have the export. It is not released pending counsel review of your request.' I asked what their retention is. He..."
- 2:16 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items` "Northbridge Forensics: preserve both mailboxes before the logs roll over"
- 3:09 PM Tessa Grant: Tessa Grant emails her engagement letter to Rafael and asks that nobody at Maple Span forward the suspicious message or its attachment to anyone, her included.
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northbridge's engagement letter, signed by Rafael" [S1:10]
- 4:21 PM Darius Cole: Darius opens the invite on the shared workstation in the Dayton yard office after the last truck is in. `GET /me`
- 4:27 PM Darius Cole: `GET /t/{org}/projects/{project:main}`
- 4:36 PM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Nobody has told the sites anything. I have a 140 yard pour at Grove City tomorrow at 6 and the ready-mix supplier gets paid on delivery, always has. If payab..."
- 4:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Decide tonight: hold every vendor payment, or pay with a phone call to a number we already had" (workaround) A decision can only be recorded by approving a priced option, so an operational choice between two courses is written as a task and settled in its comments..
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Intake call with Rafael, reading the recall notice, first evidence list, requests to Iron Gate and Northbridge"

### Tue, Jan 5, 2027

- 7:14 AM Simone Bell: `GET /me`
- 7:19 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "A second message came at 6:52 this morning asking for the same Kessler change, this time from a Gmail address with Kessler's name in it. I did not answer. It..."
- 7:28 AM Simone Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}` "I found the message that asked for the bank change in the shared AP mailbox. The earlier replies quoted under it are not what Kessler actually sent us in Nov..."
- 7:30 AM Rafael Ortiz: `GET /me`
- 7:33 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:holdpay}/comments` "Decision: we pay. Darius pays the ready-mix supplier and anyone else due this week only against the bank details on the signed contract in the job file, and ..." [S1:8]
- 7:41 AM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:holdpay}`
- 8:38 AM Darius Cole: `GET /me`
- 8:43 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:holdpay}/comments` "Called the plant's landline off the 2025 supply contract at 8:31, spoke to their credit manager, account is the same one we have paid for three years. Paid a..."
- 10:04 AM Frank Liu: Frank Liu phones Rafael: the recall is pending with the receiving bank, and he cannot name that bank or its customer in an email. [S1:5]
- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A written, redacted status of the recall from Harborline"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Preserve the AP and controller mailboxes before tonight's log cleanup" [S1:10]
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Call every vendor whose bank details changed since October 1, on a number saved before then" [S1:8]
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tell Cedar Mutual in writing that the loss happened and response work has started" [S1:6]
- 10:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "List who can add or change a vendor's bank details in the accounting package today" [S1:1]
- 1:18 PM Rafael Ortiz: `POST /t/{org}/docs` "northbridge-engagement-letter-signed.pdf"
- 1:25 PM Rafael Ortiz: `POST /t/{org}/docs/{doc:nbletter}/done?p={project:main}`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:preserve}/comments` "Rafael, the hold has to be on both mailboxes before 7 pm tonight or the December 9 sign-ins are gone for good. Nolan needs your authorization in an email fro..." [S1:10]
- 5:44 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:preserve}/comments` "Sent to Nolan at 5:06 pm with Tessa copied. He confirmed the hold on both at 5:40. I asked him to say so in writing and he did."
- 5:50 PM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:preserve}`
- 7:04 PM Simone Bell: Simone is home, checking the AP mailbox on her phone because she cannot leave it alone. `GET /me`
- 7:07 PM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "A forwarding rule in the AP mailbox is sending our mail to an address nobody knows"
- 7:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Recall follow-up, mailbox hold with Iron Gate and Northbridge, first four work items, fit and scope call"

### Wed, Jan 6, 2027

- 6:51 AM Nolan Briggs: Nolan disables the forwarding rule from Iron Gate's console and writes that he cannot say whether the outside address read anything sent before last night.
- 7:35 AM Pradeep Tathineni: `GET /me`
- 7:39 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}/items/{item:inc2}/comments`
- 7:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Find out what the forwarding rule sent out, and since when" [S1:10]
- 7:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 7:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}` (workaround) An incident here is one work item with one status, so 'contained' and 'impact unknown' cannot both show; the open question had to become a second, blocked task..
- 8:11 AM Tessa Grant: Tessa collects the mailbox copy at Iron Gate's office on her own encrypted drive and signs a custody receipt with the drive's serial number on it. [S1:10]
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/docs` "northbridge-custody-receipt-2027-01-06.pdf"
- 8:42 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:custody}/done?p={project:main}` (workaround) The receipt is stored as a file; who held the evidence, from when to when, is tracked by Tessa on paper and not by the portal..
- 8:52 AM Rafael Ortiz: Rafael, between calls, looks for something to sign so the work is official and presses approve on his own request. There is no proposal yet. `POST /t/{org}/projects/{project:main}/items/{item:ask}/approve`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: response coordination and insurer readiness through the June 2028 renewal" [S1:8]
- 9:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: everything in A, plus a quarterly phishing simulation for all 115 staff"
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 10:22 AM Rafael Ortiz: `GET /me`
- 10:30 AM Rafael Ortiz: `GET /t/{org}/projects/{project:main}/items/{item:opta}/comments`
- 10:37 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Two questions before I sign. Is the 340 a hard stop, and does your time on the phone with the bank and Tessa count against it? I need to tell the board one n..."
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "340 hours is a hard stop: $66,300, and I come to you with a written change before hour 341, not after. Calls with Harborline, Tessa and Nolan are the work an..."
- 10:52 AM Rafael Ortiz: Rafael types his name the way he signs text messages, and the signature is refused because it does not match the name on his account. `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 10:55 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 11:15 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 11:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` **(gap)** not recorded: project.moved.
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/views` "Evidence: asked for, received, checked" (workaround) A saved view lists the requests by status, but where each piece of evidence came from, who checked it and when is kept in Pradeep's spreadsheet..
- 3:30 PM Evelyn Price: Evelyn Price at Cedar Mutual acknowledges Rafael's letter through the insurer's portal and grants 60 more days for the first evidence submission. [S1:6]
- 3:42 PM Rafael Ortiz: `GET /me`
- 3:45 PM Rafael Ortiz: `POST /t/{org}/docs` "letter-to-cedar-mutual-2027-01-06.pdf"
- 3:52 PM Rafael Ortiz: `POST /t/{org}/docs/{doc:cmletter}/done?p={project:main}`
- 3:57 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:notice}/comments` "Letter went to Evelyn Price at Cedar Mutual at 3:09 pm through their portal. I asked for 60 days on the evidence and she has granted it, so the first submiss..."
- 4:02 PM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:notice}`
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Forwarding rule follow-up, custody receipt, proposal with two options, evidence register set up"

### Thu, Jan 7, 2027

- 8:40 AM Darius Cole: `GET /me`
- 8:43 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:verify}/comments` "Went through the vendor change report with the controller. It is not one record. Three suppliers had bank details changed in the last 90 days: Kessler, a reb..." [S1:1]
- 9:02 AM Pradeep Tathineni: `GET /me`
- 9:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rebar supplier: confirm the October bank change by phone"
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Crane rental: confirm the December 18 bank change before Friday's payment" [S1:1]
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:15 AM Simone Bell: `GET /me`
- 10:17 AM Simone Bell: `POST /t/{org}/docs` "vendor-bank-changes-oct-dec-2026.csv" [S1:2]
- 10:23 AM Simone Bell: `POST /t/{org}/docs/{doc:csv1}/done?p={project:main}`
- 10:26 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items/{item:verify}/comments` "Uploaded the vendor change report for October to December. The accounting package masks the bank numbers to the last four by itself, I checked the first rows..." [S1:1]
- 12:02 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:csv1}/download?p={project:main}`
- 12:07 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:verify}/comments` "Simone, the bank numbers are masked but the report also carries the name and home city of every employee who entered or approved a change, including two who ..."
- 2:27 PM Rafael Ortiz: `GET /me`
- 2:31 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:verify}/comments` "If the project is now marked for personal data, does that mean Darius and the site people can no longer open that spreadsheet? That is what I would expect it..."
- 2:39 PM Pradeep Tathineni: Pradeep checks before answering: the two flags change a banner and what gets logged when the project is opened, and every member can still download every file. **(gap)** Marking a project as holding payment or personal data does not narrow who can open any file already stored in it..
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:verify}/comments` "No. The mark changes the banner and records each time the project is opened, and that is all. Everyone on the project can still open every file in it, so the..."
- 4:02 PM Simone Bell: `GET /me`
- 4:09 PM Simone Bell: `DELETE /t/{org}/docs/{doc:csv1}?p={project:main}`
- 4:15 PM Simone Bell: `POST /t/{org}/docs` "vendor-bank-changes-oct-dec-2026-no-names.csv"
- 4:22 PM Simone Bell: `POST /t/{org}/docs/{doc:csv2}/done?p={project:main}`
- 4:27 PM Simone Bell: `POST /t/{org}/projects/{project:main}/items/{item:verify}/comments` "Old one is deleted and the new one has initials where the names were. I also deleted it from my downloads. Is there a way to see who opened the first copy wh..."
- 4:37 PM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:v2}/comments` "Crane rental answered on the number from the 2024 master agreement. Their change is real, they moved banks in December and sent us a letter I found in the jo..."
- 4:44 PM Darius Cole: `PATCH /t/{org}/projects/{project:main}/items/{item:v2}`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Vendor change report review, personal data found and replaced, two more changed vendors opened"

### Fri, Jan 8, 2027

- 9:16 AM Pradeep Tathineni: `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The approved supplier list has a disconnected phone number for the rebar supplier"
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:44 AM Darius Cole: `GET /me`
- 11:52 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "I am telling you now so it is not a surprise later. I will not put a sign-in app on my own phone. The yard office has one shared phone and the night crew use..."
- 12:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sign-in exception for the Dayton yard office: no personal phones, so a hardware key on the shared workstation" (workaround) An exception to a control is a task with a due date; nothing ties it to the control it excepts or brings it back for review when it expires..
- 2:06 PM Rafael Ortiz: `GET /me`
- 2:08 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items` "From Iron Gate: who has two-step sign-in turned on, by office"
- 4:50 PM Nolan Briggs: Nolan answers Rafael late in the day: two-step sign-in is on for the administrators, and a full roster by office is more than Iron Gate can pull together today.
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mfa}/comments` "Nolan's answer at 4:50 pm: two-step is on 'for administrators', and no roster today. That is 6 accounts out of roughly 115. I have asked for the export from ..."
- 5:08 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mfa}`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Supplier master check, yard office sign-in exception, two-step roster request to Iron Gate"

### Mon, Jan 11, 2027

- 8:20 AM Pradeep Tathineni: `GET /me`
- 8:25 AM Pradeep Tathineni: Rafael started the deposit by ACH on Friday afternoon. It clears over the weekend and shows on Pradeep's statement Monday morning. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The purchasing sign-in at the Dayton yard still works with a password alone"
- 10:52 AM Rafael Ortiz: `GET /me`
- 10:55 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items` "Only Iron Gate can change the Microsoft sign-in policy, and only on my written request"
- 1:21 PM Tessa Grant: Tessa sends her first signed note by secure transfer: the reply that carried the bank form came from a domain one letter off Kessler's, registered on December 2. [S1:10]
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/docs` "northbridge-note-1-lookalike-domain.pdf"
- 1:45 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:note1}/done?p={project:main}`
- 1:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Publish a DMARC policy for maplespanbuilders.com and ask Kessler to do the same" [S1:9]
- 3:54 PM Rafael Ortiz: `GET /me`
- 3:56 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "For the record, I am not buying a phishing simulator this quarter. We start eleven jobs between now and April and I will not have foremen tricked by their ow..."
- 4:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 4:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A two-hour tabletop with finance and the four site offices: a fake bank-change request, walked through on paper"
- 4:36 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tabletop}/comments` "Yes to this. Include the foremen, they are the ones suppliers call. Nobody gets a deceptive test email while jobs are starting, write that down as my decision."
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northbridge's first note read against the bank form, DMARC check on the company domain, tabletop outline" [S1:9]

### Tue, Jan 12, 2027

- 7:56 AM Rafael Ortiz: `POST /t/{org}/members/invite`
- 9:40 AM Maribel Santos: Maribel opens the invite on her phone in the Toledo site trailer. Her screen reader reads the project name and then a long row of buttons with no labels she can tell apart. `GET /me`
- 9:44 AM Maribel Santos: `GET /t/{org}/projects/{project:main}`
- 9:48 AM Maribel Santos: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Hello. I am Maribel in Toledo office. Mr. Ortiz said the new payment rule is here but I can not find it, my phone reads the page to me and it says many butto..."
- 10:12 AM Simone Bell: `GET /me`
- 10:20 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "Maribel needs the payment rule in Spanish and in a form her screen reader can follow" (workaround) The portal keeps documents in one language and one format; the translated, screen-reader-friendly copy is produced and checked outside it..
- 10:25 AM Darius Cole: `GET /me`
- 10:30 AM Darius Cole: `POST /t/{org}/docs` "accounts-payable-procedure.docx" [S1:2]
- 10:38 AM Darius Cole: `POST /t/{org}/docs/{doc:pol0}/done?p={project:main}`
- 10:41 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:verify}/comments` "Our payables procedure is uploaded. I cannot tell you when it was last changed, there is no date on it anywhere and the person who wrote it retired. It says ..." [S1:2]
- 10:55 AM Pradeep Tathineni: Pradeep is at the Dayton yard office for the morning, two and a half hours' driving there and back, to watch how a supplier payment is actually keyed. `GET /me`
- 10:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:plain}/triage`
- 1:06 PM Pradeep Tathineni: `POST /t/{org}/docs` "accounts-payable-procedure-draft-2027-01-12.docx"
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:pol1}/done?p={project:main}`
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Review the redrafted payables procedure: bank-detail changes are now their own section" [S1:8]
- 3:40 PM Rafael Ortiz: `GET /me`
- 3:44 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items` "Finance reads sections 1 to 4 of the new payables procedure"
- 3:49 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items` "Sites read section 5, the callback, and tell me where it breaks" [S1:8]
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dayton yard office visit including 2.5 hours on the road, payables procedure redraft, plain-language request"

### Wed, Jan 13, 2027

- 9:20 AM Darius Cole: `GET /me`
- 9:25 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:revsite}/comments` "Objecting in writing as asked. A callback by a second person is fine for a bank change. It is not fine when a supplier needs a card or a wire the same mornin..." [S1:8]
- 11:50 AM Rafael Ortiz: `GET /me`
- 11:54 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:revsite}/comments` "Ruling. Any change to a vendor's bank details over $5,000 of pending payments needs two people and a callback, no exceptions. Same-morning material orders to..." [S1:8]
- 12:02 PM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:revsite}`
- 12:07 PM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:polrev}`
- 12:20 PM Evelyn Price: Evelyn Price posts Cedar Mutual's renewal questionnaire to the portal: five questions, one of which wants privileged access certified every year by a named officer. [S1:6]
- 12:35 PM Pradeep Tathineni: Pradeep is in Toledo for the day, four and a half hours of driving, sitting with Maribel while her phone reads the draft page aloud. `GET /me`
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Insurer question"
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Finding"
- 12:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Q1 evidence: every account with two-step sign-in, exported from the admin console" [S1:6]
- 1:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Q2: an access review of who can pay, approve and change vendors, signed by an officer"
- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Q3 evidence: Northbridge's signed report on how the mailbox was reached" [S1:10]
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Q4: the written vendor bank-change procedure, with proof it was followed for 60 days" [S1:8]
- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Q5: an officer's attestation that the answers above are true"
- 1:25 PM Pradeep Tathineni: `POST /t/{org}/docs` "cedar-mutual-renewal-questionnaire.pdf"
- 1:33 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:cmq}/done?p={project:main}`
- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ask Cedar Mutual which accounts its word 'privileged' covers" (workaround) The five insurer questions are five work items with a label; which control answers which question, and when each piece of evidence goes stale, lives in a separate workbook..
- 3:05 PM Nolan Briggs: Nolan sends the administrator list as a phone photo of a screen. The date is cut off the top and the right-hand column of user names runs off the edge.
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:q1}/comments` "What came from Iron Gate at 3:05 is a photo of a screen with no date and half the names missing, so it cannot go to an insurer. I have asked again for the co..." [S1:6]
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Finding 1: four old Microsoft accounts have no named owner" (workaround) A finding is written as a task; it has no severity, no source evidence field and no way to tell 'fixed' from 'fixed and proven'..
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 4:10 PM Rafael Ortiz: `GET /me`
- 4:14 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items` "January 13: I have told Cedar Mutual the account finding is open"
- 6:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Toledo office visit including 4.5 hours on the road, insurer's five questions mapped to work, first finding written up"

### Thu, Jan 14, 2027

- 7:53 AM Simone Bell: `GET /me`
- 7:57 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "The payables manager who left in November can still sign in to the accounting package"
- 8:03 AM Simone Bell: `POST /t/{org}/projects/{project:main}/relations`
- 8:06 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "List is half done and I stopped because of what I found, see the new urgent one. So far eleven people can change a vendor's bank details. I would have guesse..." [S1:1]
- 8:17 AM Rafael Ortiz: `GET /me`
- 8:20 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:f2}/comments` "Confirmed, he left November 20 and I signed his final check myself. I have emailed Nolan to disable him everywhere by noon today and to tell me in writing wh..."
- 9:44 AM Nolan Briggs: Nolan disables the former manager's Microsoft account at 9:40 and writes that the accounting package has its own sign-in, run by a vendor contact he cannot reach today.
- 9:58 AM Pradeep Tathineni: `GET /me`
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:f2}/comments` "Half done. Nolan switched off the Microsoft account at 9:40. The accounting package keeps its own passwords and its administrator is a contact at the softwar..."
- 11:02 AM Darius Cole: `GET /me`
- 11:11 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:f2}/comments` "It is worse. I sorted the change report by who approved. His account approved two supplier changes in December, the 9th and the 18th. He had been gone three ..." [S1:3]
- 11:14 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items` "December 9 approval under the departed manager's sign-in: the Kessler bank change"
- 11:17 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items` "December 18 approval under the departed manager's sign-in: the crane rental bank change" [S1:1]
- 11:26 AM Darius Cole: `POST /t/{org}/projects/{project:main}/relations`
- 11:29 AM Darius Cole: `POST /t/{org}/projects/{project:main}/relations`
- 1:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 1: trace every approval made under the departed manager's sign-in since November 20" [S1:1]
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Rafael, this needs your initials before I start it. What it buys: a list of every approval that account made after November 20 and whether each payment went ..."
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Departed manager's account: partial disablement confirmed with Iron Gate, change 1 scoped and priced"
- 4:05 PM Rafael Ortiz: `GET /me`
- 4:12 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "I want this done. I also want Helena Ortiz, our VP Finance, to read it before I initial anything else, and she is on the Lima job until next week. Do not sta..."

### Fri, Jan 15, 2027

- 9:22 AM Rafael Ortiz: Rafael's assistant phones Pradeep: Rafael flew to San Antonio overnight for a family emergency and is not reading email. She does not know for how long.
- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:43 AM Pradeep Tathineni: Pradeep records that the work is waiting on the client and emails the same words to Rafael and his assistant. `POST /t/{org}/projects/{project:main}/waiting`
- 9:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:polrev}`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:polrev}/comments` "Blocked again as of today: Rafael asked that Helena read the procedure before anyone signs it, and Rafael himself is away. Finance and site comments are both..."

### Tue, Jan 19, 2027

- 10:33 AM Pradeep Tathineni: `GET /me`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Phone log. Called Rafael's desk line January 15 at 2:10 pm and today at 10:22 am. His assistant says he is still in San Antonio and she expects him 'the week..."

### Fri, Jan 22, 2027

- 9:04 AM Pradeep Tathineni: `GET /me`
- 9:11 AM Pradeep Tathineni: Pradeep, a week in, goes to pause the work. The agreement gives the client ten business days after a waiting notice, and the portal holds him to it. `POST /t/{org}/projects/{project:main}/pause`
- 9:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:export}/comments` "While we wait: Iron Gate's lawyer answered the export request on January 21. They will release sign-in and rule-change records for the two mailboxes, and wil..."

### Fri, Jan 29, 2027

- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 4:20 PM Pradeep Tathineni: Month end. Pradeep bills the hours worked before the wait began; nothing has been logged since January 14. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Mon, Feb 1, 2027

- 4:18 PM Pradeep Tathineni: `GET /me`
- 4:23 PM Pradeep Tathineni: Ten business days after the notice, with Martin Luther King Day not counted, Pradeep pauses the work and emails Rafael, his assistant and Helena. `POST /t/{org}/projects/{project:main}/pause`

### Tue, Feb 2, 2027

- 7:22 AM Simone Bell: Simone gets a sign-in alert email for the AP mailbox while parking at the Columbus office. The sign-in is from the Mansfield office, which has been shut since the holidays. `GET /me`
- 7:31 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "Someone signed in to the AP mailbox at 6:58 am from the Mansfield office, which is closed" [S1:8]
- 7:34 AM Darius Cole: `GET /me`
- 7:43 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Called Nolan at 7:36 and told him to throw everyone out of that mailbox now. He says he needs it in writing from an officer before he revokes sessions. Rafae..."
- 7:52 AM Rafael Ortiz: Rafael landed in Columbus late last night. He reads four days of messages on his phone in his kitchen. `GET /me`
- 7:58 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "I am back. Nolan: this is written authorization from the CFO of Maple Span Builders to revoke every active session on the accounts payable mailbox and the co..."
- 8:03 AM Nolan Briggs: Nolan revokes the sessions at 8:03. Asked whether the payroll summary forwarded to that mailbox on Friday was opened, he writes that the logs he can see do not show it either way.
- 8:20 AM Pradeep Tathineni: `GET /me`
- 8:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sessions on both finance mailboxes revoked and passwords reset"
- 8:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Was Friday's payroll summary opened from the Mansfield sign-in?"
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 9:18 AM Tessa Grant: Tessa matches the Mansfield sign-in to a laptop still registered to the payables manager who left in November. It was never collected. [S1:10]
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Finding 2: the departed manager's company laptop was never collected and still holds a working sign-in"
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:40 AM Rafael Ortiz: `GET /me`
- 10:45 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:f3}/comments` "Before anyone tells the insurer: I am not sure a former employee using a laptop we forgot to collect is the same kind of event as a stranger. I have asked ou..."
- 10:50 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items` "Counsel's answer: is the February 2 sign-in a reportable event under the policy?" [S1:10]
- 12:04 PM Evelyn Price: Evelyn Price, told by the broker, writes that the policy requires notice of a suspected event within four hours of discovery, and discovery was 6:58 am. **(gap)** The insurer's four-hour notice clock started at 6:58 am and nothing in the portal counts it down or warns as it runs out; Pradeep sets a kitchen timer..
- 1:10 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:report}/comments` "Counsel's wording, approved by her at 1:05 pm, to go to Cedar Mutual as written: 'On February 2, 2027 at 6:58 am an account payable mailbox was accessed from..."
- 1:13 PM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:report}`
- 1:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:report}/comments` "Sent to Evelyn Price through Cedar Mutual's portal at 1:22 pm, six hours and twenty-four minutes after the sign-in. Their four-hour window was missed by coun..."
- 2:02 PM Rafael Ortiz: Rafael initials change 1 from his phone. Helena read it on the Lima job over the weekend and told him by text to go ahead. `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 2:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`
- 2:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 2: respond to the February 2 mailbox sign-in and its payroll exposure"
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "February 2 sign-in: session revocation, device match with Northbridge, counsel's notice wording, insurer notice sent" [S1:10]

### Wed, Feb 3, 2027

- 9:16 AM Rafael Ortiz: `GET /me`
- 9:24 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 9:29 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Initialled. 32 hours, and take the tabletop out. I cannot get eight people in a room this quarter and I will not pay for something I keep postponing."
- 9:38 AM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:tabletop}`
- 2:04 PM Simone Bell: `GET /me`
- 2:08 PM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "Bank phoned me: was a second transfer request in December ours?" [S1:5]
- 2:40 PM Pradeep Tathineni: `GET /me`
- 2:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:second}/triage`
- 2:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 2 start: device list for leavers since 2025, second December wire request checked against the payment run"

### Thu, Feb 4, 2027

- 8:54 AM Rafael Ortiz: `GET /me`
- 8:57 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "Counsel wants to decide which mailbox records may be shown to anyone outside the company before more of them move. Please stop the access review where it tou..."
- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:37 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:access}`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Leaver device list finished: 14 people since 2025, 3 laptops never returned; accounting package rights list checked with Simone"

### Fri, Feb 5, 2027

- 11:17 AM Pradeep Tathineni: `GET /me`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Response: January to March 2027"
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Controls: April to August 2027"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Incident chronology, December 2 to date, sanitized for the insurer"
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two hardware security keys for the shared workstation in the Dayton yard office"
- 11:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three uncollected laptops traced with site managers, hardware key option for the yard, parts and chronology outline"

### Mon, Feb 8, 2027

- 8:49 AM Rafael Ortiz: `GET /me`
- 8:54 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:keys}/agree` [S1:8]
- 9:00 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:mfaex}/comments` "Extend the yard exception to February 22 while the keys ship. Darius, when they arrive you use them. That is not a request."
- 9:06 AM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:mfaex}`
- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:keys}`
- 3:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Iron Gate's sign-in records for both mailboxes read line by line: first foreign sign-in was November 30" [S1:10]

### Wed, Feb 10, 2027

- 4:36 PM Tessa Grant: Tessa phones: the encrypted drive holding her working copy came back from the lab with a cracked case, and she will not sign a report until the copy is verified again.
- 4:45 PM Pradeep Tathineni: `GET /me`
- 4:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northbridge's signed report may miss the insurer's March 8 submission" [S1:10]
- 4:54 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:q3}`
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Chronology drafted from sign-in records and the custody receipt; risk on the forensic report raised with Rafael"
- 5:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second December wire request: confirmed with Simone it matched no approved invoice; note for Harborline" [S1:5]

### Fri, Feb 12, 2027

- 7:42 AM Pradeep Tathineni: Pradeep wakes with a fever of 102 and cancels the evidence review he had booked with Simone and Rafael for ten o'clock.
- 8:05 AM Pradeep Tathineni: `GET /me`
- 8:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access rights in the accounting package: eleven people reduced to a proposed five, drafted for Rafael"
- 8:20 AM Pradeep Tathineni: `POST /t/{org}/events` "Pradeep out sick"
- 8:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:q1}`
- 8:30 AM Pradeep Tathineni: From bed, Pradeep asks Elena Park, an analyst he has used before, to format the chronology for a week, and adds her to the project. `POST /t/{org}/members/invite`
- 8:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Format the sanitized chronology: one row per event, roles in place of names, no account numbers anywhere"

### Sat, Feb 13, 2027

- 1:28 PM Elena Park: Elena has no invitation. It went to a work alias she stopped reading last year; she texts Pradeep her current address.
- 1:42 PM Pradeep Tathineni: Pradeep, half asleep, looks for a way to point Elena's pending invitation at her new address. Resending is offered, to the old address only. **(gap)** An invitation sent to a dead address cannot be corrected: resending goes to the same address, and the email on a pending invitation cannot be edited..
- 1:55 PM Pradeep Tathineni: Pradeep forwards the original invitation email to Elena's current address by hand, and she signs in with the address on the invitation.

### Mon, Feb 15, 2027

- 7:14 PM Elena Park: Monday evening Eastern, mid-afternoon in Seattle. Elena reads the draft chronology and the custody receipt before touching anything. `GET /me`
- 7:22 PM Elena Park: `GET /t/{org}/projects/{project:main}`
- 7:24 PM Elena Park: `PATCH /t/{org}/projects/{project:main}/items/{item:fmt}`
- 7:27 PM Elena Park: `POST /t/{org}/projects/{project:main}/items/{item:fmt}/comments` "Started. Two rows in the draft disagree with the sign-in records by an hour each, January 5 and February 2. I think it is a time zone slip, the records are i..."

### Tue, Feb 16, 2027

- 8:37 PM Elena Park: `GET /me`
- 8:41 PM Elena Park: `POST /t/{org}/docs` "chronology-dec2-feb2-v1.xlsx"
- 8:48 PM Elena Park: `POST /t/{org}/docs/{doc:chr1}/done?p={project:main}`
- 8:54 PM Elena Park: `POST /t/{org}/projects/{project:main}/items/{item:fmt}/comments` "Version 1 is uploaded, 61 rows. I kept the bank's case reference in a footnote on row 9 so the recall can be matched." [S1:5]
- 9:05 PM Simone Bell: Simone reads the new spreadsheet on her phone on the couch and stops at the footnote on row 9. `GET /me`
- 9:13 PM Simone Bell: `GET /t/{org}/docs/{doc:chr1}/download?p={project:main}`
- 9:21 PM Simone Bell: `POST /t/{org}/projects/{project:main}/items/{item:fmt}/comments` "Elena, the footnote on row 9 is not the bank's case reference. That is Kessler's real account number, all of it, copied from the wire confirmation. Please ta..."
- 9:22 PM Pradeep Tathineni: Pradeep, still feverish, takes Simone's call and deletes the file from his phone. `GET /me`
- 9:24 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:chr1}?p={project:main}`
- 9:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fmt}/comments` "File deleted at 9:24 pm. It was up for 50 minutes and the activity record shows two opens, Simone's and mine. Elena: the reference to keep is HLB-77104 and n..."

### Wed, Feb 17, 2027

- 7:48 PM Elena Park: `GET /me`
- 7:51 PM Elena Park: `POST /t/{org}/docs` "chronology-dec2-feb2-v2.xlsx"
- 7:53 PM Elena Park: `POST /t/{org}/docs/{doc:chr2}/done?p={project:main}`
- 8:00 PM Elena Park: `POST /t/{org}/projects/{project:main}/items/{item:fmt}/comments` "Version 2 is up with the footnote gone and the case reference in its place. I am sorry about the first one. I searched the whole sheet for any run of more th..."
- 8:15 PM Evelyn Price: Evelyn answers a question Rafael put through the portal: a security key shared by a crew on one workstation will not count as two-step sign-in. Each person needs their own.

### Thu, Feb 18, 2027

- 6:59 PM Elena Park: `GET /me`
- 7:04 PM Elena Park: Pradeep asks Elena to send the two unopened keys back, since the insurer will not accept them, and she prints the return label. `PATCH /t/{org}/projects/{project:main}/items/{item:keys}` **(gap)** expected 200, got 403: neon1 bought this, so ask neon1 to set it back..
- 7:10 PM Elena Park: `POST /t/{org}/projects/{project:main}/items/{item:keys}/comments` "Both keys went back unopened today. The reseller confirmed a $180 credit to the card they were bought on, reference RMA 55-2071. Nothing was ever plugged in."
- 7:12 PM Elena Park: `PATCH /t/{org}/projects/{project:main}/items/{item:fmt}`

### Fri, Feb 19, 2027

- 5:35 PM Pradeep Tathineni: `GET /me`
- 5:39 PM Pradeep Tathineni: Elena's week is over. Pradeep checks that both chronology files belong to the project and not to her, then removes her access. `PATCH /t/{org}/members/{user:elena}`
- 5:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Elena Park: chronology formatted to 61 rows, checked against sign-in records, reissued without the account number"

### Mon, Feb 22, 2027

- 9:36 AM Pradeep Tathineni: Pradeep is back at his desk, ten days after the fever started. `GET /me`
- 9:43 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:chr2}/download?p={project:main}`
- 9:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fmt}`
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fmt}/comments` "Reopened. Elena's version 2 is clean but row 22, the custody handover, has no drive serial number, and Tessa's receipt has one. An insurer will compare the t..."
- 11:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fmt}`
- 11:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Chronology checked against the custody receipt and corrected; yard exception rewritten for one key per person" [S1:10]

### Tue, Feb 23, 2027

- 4:04 PM Evelyn Price: Evelyn's request for the accounting package's administrator list, sent to Rafael on February 16, has gone a week without an answer. She copies the broker. [S1:6]
- 4:20 PM Pradeep Tathineni: `GET /me`
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "February 23: the insurer's request for the accounting administrators has sat unanswered for a week" [S1:6]
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Mon, Mar 1, 2027

- 10:08 AM Simone Bell: `GET /me`
- 10:10 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items/{item:q1}/comments` "I cannot get Rafael either. I can pull the accounting administrator list myself, I have the rights, but I am not an officer and Evelyn asked him. Do I send i..." [S1:6]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:q1}/comments` "Send it here, Simone, so it exists with a date on it. It still goes to Cedar Mutual over an officer's name, so it waits for Rafael or whoever he names. That ..."
- 11:15 AM Simone Bell: `POST /t/{org}/docs` "accounting-package-administrators-2027-03-01.pdf"
- 11:23 AM Simone Bell: `POST /t/{org}/docs/{doc:admins}/done?p={project:main}`
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "March 8 submission assembled as far as it can go without signatures: questions 1 and 3 partial, 4 in draft"

### Mon, Mar 8, 2027

- 3:05 PM 1NEON: `JOB overdue`
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Iron Gate's rule-change records: the forwarding rule was created December 1 from the lookalike sender's session"
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Callback log template tested with Darius on four live payments; DMARC reports for two weeks read" [S1:9]
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access list for the accounting package reconciled against HR's leaver list: 3 more accounts to close"
- 3:46 PM Pradeep Tathineni: The March 8 submission goes to Cedar Mutual through the broker with two of five answers marked 'awaiting officer signature'. Evelyn acknowledges receipt and says nothing else. [S1:6]
- 3:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First evidence submission sent to Cedar Mutual with two answers unsigned; cover note written with the broker"

### Tue, Mar 9, 2027

- 9:17 AM Pradeep Tathineni: `GET /me`
- 9:20 AM Pradeep Tathineni: Pradeep pauses the work a second time and emails Rafael, his assistant and Helena Ortiz, who replies only that she has no authority over this contract. `POST /t/{org}/projects/{project:main}/pause`

### Fri, Mar 26, 2027

- 3:52 PM Pradeep Tathineni: `GET /me`
- 3:55 PM Pradeep Tathineni: Pradeep sends the ending notice he hoped not to send, by email and by post to the Columbus office. `POST /t/{org}/projects/{project:main}/end-notice`

### Mon, Mar 29, 2027

- 9:16 AM Rafael Ortiz: Rafael phones from the hospital car park. His father is stable. Harborline has a signed response from the receiving bank, and he asks neon1 to carry on.
- 9:40 AM Rafael Ortiz: `GET /me`
- 9:44 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:q1}/comments` "I am back as of this morning. Simone's administrator list is correct and I have sent it to Evelyn over my name. I am sorry for the silence. Do not end this." [S1:6]
- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`

### Tue, Mar 30, 2027

- 12:55 PM Frank Liu: Frank Liu confirms by letter: $41,000 has come back from the receiving bank, which has refused the rest because the account was emptied on December 31. [S1:5]
- 1:20 PM Rafael Ortiz: `GET /me`
- 1:25 PM Rafael Ortiz: `POST /t/{org}/docs` "harborline-recall-outcome-redacted.pdf" [S1:5]
- 1:29 PM Rafael Ortiz: `POST /t/{org}/docs/{doc:hlb}/done?p={project:main}`
- 1:37 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:status}/comments` "Final word from Harborline is in Documents. $41,000 recovered of $186,400. The other $145,400 is gone unless the police find someone. Our crime policy has a ..." [S1:7]
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restart after the pause: signature items cleared with Rafael, recall outcome added to the chronology" [S1:5]

### Thu, Apr 1, 2027

- 10:42 AM Tessa Grant: Tessa's signed report arrives: the mailbox was first reached on November 30 with a sign-in token still assigned to the former payables manager's laptop. [S1:10]
- 11:00 AM Rafael Ortiz: `GET /me`
- 11:05 AM Rafael Ortiz: `POST /t/{org}/docs` "northbridge-signed-report-summary-pages.pdf"
- 11:08 AM Rafael Ortiz: `POST /t/{org}/docs/{doc:nbrep}/done?p={project:main}`
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second submission to Cedar Mutual with questions 1 and 4 now signed" [S1:6]
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:f3}/comments` "Northbridge's report settles the order of events. November 20 he leaves. November 30 his uncollected laptop signs in to the AP mailbox. December 1 the forwar..." [S1:10]
- 2:22 PM Nolan Briggs: Nolan, pressed again, writes that the accounting package's own password for the former manager was never changed, because Iron Gate does not administer that product.
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:f2}/comments` "Still open after eleven weeks. Nolan today: the accounting package password for that account was never changed because the package is not theirs to run. Simo..." [S1:6]
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northbridge report read against the chronology; accounting sign-in for the departed manager disabled with Simone"

### Mon, Apr 5, 2027

- 9:09 AM Darius Cole: `GET /me`
- 9:12 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items` "Tablet in the Grove City site trailer is still signed in to the accounting package"
- 9:17 AM Darius Cole: `POST /t/{org}/projects/{project:main}/relations`
- 9:24 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items` "Collect safety orientation sign-in sheets from Grove City and Lima"
- 9:48 AM Nolan Briggs: Nolan revokes the tablet's registration within the hour. He cannot say whether the accounting app keeps vendor details on the device when it is offline.
- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Does the accounting app keep vendor bank details on a device when offline?"
- 10:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Site trailer tablet: registration revoked, device bagged for Northbridge, question to the accounting vendor"

### Wed, Apr 7, 2027

- 8:17 AM Evelyn Price: Evelyn rejects the screenshot of the disabled accounting account: without the application's own dated event showing who disabled it, it proves nothing.
- 8:40 AM Pradeep Tathineni: `GET /me`
- 8:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:f2}` "The payables manager who left November 20 could still sign in to the accounting package until April 1. Closed only when: (1) the package's own audit log show..."
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Insurer's rejection of the screenshot answered: audit log requested from the accounting vendor, acceptance test rewritten"

### Thu, Apr 8, 2027

- 1:11 PM Darius Cole: `GET /me`
- 1:13 PM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:safety}/comments` "Wrong place, my mistake. This is an OSHA job and has nothing to do with the fraud. I put it here because this was the page I had open. Cancelling it."
- 1:18 PM Darius Cole: `PATCH /t/{org}/projects/{project:main}/items/{item:safety}`

### Fri, Apr 9, 2027

- 9:16 AM Pradeep Tathineni: `GET /me`
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One clean administrator roster that three insurer answers all depend on"
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:15 AM Rafael Ortiz: `GET /me`
- 10:22 AM Rafael Ortiz: `GET /t/{org}/projects/{project:main}/items/{invoice:p1}/comments`
- 10:29 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/dispute`
- 10:37 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I have disputed $1,365 on the January invoice, the driving. The rest I approve and will pay once I am through the backlog on my desk. I know you wrote that t..."
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Noted, and the dispute is recorded against the $1,365 only. The other $8,385 has been due since February 28. My January 6 reply did say travel is billed as t..."
- 11:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Single roster request written for Iron Gate and the accounting vendor; three dependent items linked"

### Mon, Apr 12, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/pay-notice`

### Tue, Apr 20, 2027

- 9:27 AM Pradeep Tathineni: `GET /me`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Procedure in use: first full week of the callback log read, 23 payments, 2 exceptions"
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Exception log review with Rafael by phone; third submission note for the broker"
- 9:45 AM Pradeep Tathineni: Pradeep pauses the work for the third time in four months, this time over money. `POST /t/{org}/projects/{project:main}/pause`

### Fri, Apr 23, 2027

- 1:58 PM Rafael Ortiz: Rafael sends $8,385 by wire from the operating account and emails the confirmation with one line: 'Paid what I owe. The rest we discuss.'
- 2:10 PM Pradeep Tathineni: `GET /me`
- 2:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/resume`

### Tue, Apr 27, 2027

- 4:17 PM Pradeep Tathineni: `GET /me`
- 4:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:f1}`
- 4:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:roster}`
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roster export from Iron Gate checked: dated, complete, 9 administrators; finding 1 accounts closed or given owners"

### Wed, Apr 28, 2027

- 10:20 AM Pradeep Tathineni: Pradeep and Rafael spend twenty minutes on the phone with the mileage log open and settle the driving at half rate. `GET /me`
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/dispute/resolve`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cr1}/issue`

### Mon, May 3, 2027

- 3:34 PM Rafael Ortiz: `GET /me`
- 3:41 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Half rate on travel is fair and I should have asked in January. The remaining $682.50 went by ACH today."

### Wed, May 5, 2027

- 9:49 AM Pradeep Tathineni: `GET /me`
- 9:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access review signed copy prepared for question 2; yard office now on one key per person"
- 10:02 AM Pradeep Tathineni: The ACH clears after the weekend and the January invoice is finally at zero. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Callback log, weeks two and three: 61 payments, 5 exceptions, all same-morning material"

### Fri, May 7, 2027

- 11:22 AM Maribel Santos: Maribel listens to the Spanish page twice on her break, then to the English one. `GET /me`
- 11:27 AM Maribel Santos: `POST /t/{org}/projects/{project:main}/items/{item:plain}/comments` "Thank you. I heard the Spanish page and the English page with my phone and both read good, the titles help me jump. Now I know: if a supplier calls me to cha..."
- 11:48 AM Simone Bell: `GET /me`
- 11:51 AM Simone Bell: `PATCH /t/{org}/projects/{project:main}/items/{item:plain}`
- 11:57 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items/{item:plain}/comments` "Changed 'callback' to 'llamar de vuelta' in the Spanish page as Maribel asked, and read the whole thing to her again at 11:40 from the truck. She says it is ..."

### Wed, May 12, 2027

- 8:58 AM Rafael Ortiz: `GET /me`
- 9:03 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:keys}/comments` "Housekeeping before I go. Those two security keys that went back in February: do they come off the next invoice, or were they never on one?"
- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Plain-English and Spanish one-page payment rule finished and read aloud with Maribel by phone"
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:keys}/comments` "They were never billed. The $180 will appear on the purchases invoice as a charge and a matching vendor credit on the next line, so your books show both and ..."
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bank coordination on the insurance claim figures, evidence review for question 2, insurer follow-ups" [S1:7]

### Fri, May 14, 2027

- 4:25 PM Rafael Ortiz: Rafael tells the leadership team he starts medical leave on Monday, for at least three months. Helena Ortiz, VP Finance, becomes acting CFO.
- 4:35 PM Rafael Ortiz: `GET /me`
- 4:37 PM Rafael Ortiz: `POST /t/{org}/members/invite`
- 4:43 PM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Helena Ortiz takes over from Monday. She was not in any of this, so she will ask you things I already answered. Answer them again. The Friday exception log g..." [S1:8]

### Mon, May 17, 2027

- 9:37 AM Helena Ortiz: Helena's first morning as acting CFO. She has the project open on one screen and Rafael's four-page handwritten note on the desk. `GET /me`
- 9:41 AM Helena Ortiz: `GET /t/{org}/projects/{project:main}`
- 9:48 AM Helena Ortiz: `GET /t/{org}/projects/{project:main}/items/{item:opta}/comments`
- 9:53 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I am Helena Ortiz, acting CFO from today. Before anything else: who at Maple Span can approve additional hours on this contract? The option was signed by Raf..."
- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sign-in protection rollout plan for 31 finance and site accounts with Iron Gate; test on five accounts"
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "As the record stands, only Rafael. He is named as the one who decides on this project and his signature is on the option and both changes. I can name you ins..."
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who decides for Maple Span while Rafael is on leave?"

### Thu, May 20, 2027

- 1:09 PM Helena Ortiz: `GET /me`
- 1:15 PM Helena Ortiz: `POST /t/{org}/docs` "board-delegation-security-spending-2027-05-19.pdf"
- 1:21 PM Helena Ortiz: `POST /t/{org}/docs/{doc:board}/done?p={project:main}`
- 1:26 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:auth}/comments` "The board met by phone last night. The signed delegation is uploaded: I am authorized to approve security spending and contract changes up to $25,000 per ite..."
- 1:30 PM Helena Ortiz: `PATCH /t/{org}/projects/{project:main}`
- 1:33 PM Helena Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:auth}`
- 1:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Board delegation checked against the agreement; decision maker changed; sign-in protection on 18 of 31 accounts"

### Tue, May 25, 2027

- 3:56 PM Helena Ortiz: `GET /me`
- 4:02 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I have read option B and Rafael's refusal of it. I agree with him and I am refusing it again so nobody raises it a third time. No simulated phishing. The cha..."
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sign-in protection finished for all finance accounts; two site offices left; exception log weeks five to seven read" [S1:8]

### Fri, May 28, 2027

- 11:33 AM Pradeep Tathineni: `GET /me`
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover reading with Helena: chronology, three findings, the procedure and both changes walked through"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest plan for the insurer's five questions written; accounting vendor chased for the audit log" [S1:6]
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "May 28: 234 of 396 hours used, and the retest, training and handover are still ahead" (workaround) Logged hours add up against the estimate, but nothing warns as the total nears the ceiling; Pradeep does the forecast by hand each month..

### Wed, Jun 2, 2027

- 8:08 AM Darius Cole: Darius gets an email from the former payables manager's personal address asking him to 'approve the reset' on the accounting package. He phones Simone instead of clicking.
- 8:16 AM Simone Bell: `GET /me`
- 8:19 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "A password reset for the accounting package was requested in the old payables manager's name"
- 9:12 AM Nolan Briggs: Nolan finds that an administrator approved a reset link for that account at 7:41. He cannot tell which administrator's device approved it.
- 9:25 AM Pradeep Tathineni: `GET /me`
- 9:32 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:f1}` (workaround) Reopening a finished item just sets it back to open; the first closure, who closed it and why it came back are not kept as a history of the finding..
- 9:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:f1}/comments` "Reopened. On April 27 every administrator account had an owner. This morning one of those nine approved a reset link for a disabled account and Iron Gate can..."
- 10:52 AM Helena Ortiz: `GET /me`
- 10:57 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items` "No vendor bank detail is changed by anyone until 5 pm today. Payroll only excepted"
- 11:01 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:revsite}/comments` "I am also withdrawing Rafael's January ruling that same-morning material orders may go on one signature. From today every payment to a changed or new account..."
- 1:22 PM Darius Cole: `GET /me`
- 1:26 PM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:revsite}/comments` "Rafael gave me that rule in writing and my sites have run on it since January without one bad payment. You are changing it at ten in the morning with trucks ..."
- 3:04 PM Helena Ortiz: `GET /me`
- 3:11 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:revsite}/comments` "Both of you have a point and here is the rule. Payroll goes today, after a callback to the bank's saved number and a second person, and the controller is tha..." [S1:8]
- 3:13 PM Helena Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:polrev}`
- 6:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reset attempt: approval record chased with Iron Gate, former manager's account of the laptop taken down, hold and new rule written into the procedure"

### Mon, Jun 7, 2027

- 2:41 PM Nolan Briggs: Nolan forwards the accounting vendor's dated event log. It shows the former manager's account disabled on April 1 at 2:40 pm by Simone's sign-in, and no sign-in since.
- 3:00 PM Pradeep Tathineni: `GET /me`
- 3:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Administrator approval traced to a help desk account at Iron Gate that had no second sign-in step; finding 1 rewritten"
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/docs` "accounting-package-event-log-apr-jun-redacted.pdf"
- 3:16 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:auditlog}/done?p={project:main}`

### Wed, Jun 9, 2027

- 11:04 AM Pradeep Tathineni: `GET /me`
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:f2}/comments` "Retested this morning with Simone: the account cannot sign in from the office, from the site tablet's replacement or from outside. The vendor's own log shows..."
- 11:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:f2}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Accounting vendor's event log read and redacted; question 2 evidence updated"

### Fri, Jun 11, 2027

- 4:43 PM Helena Ortiz: `GET /me`
- 4:47 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items` "Accounting vendor's fee to export a full year of audit log"
- 4:55 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:logfee}/agree`

### Tue, Jun 15, 2027

- 8:34 AM Pradeep Tathineni: `GET /me`
- 8:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sign-in protection on the last two site offices; Iron Gate help desk accounts brought under the same rule"
- 8:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:logfee}`
- 8:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 3: retest all five insurer answers after the June 2 event, and clean up every stale administrator account" [S1:6]
- 8:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours and forecast reconciled before billing: 261 logged; year of audit log ordered from the accounting vendor"

### Wed, Jun 16, 2027

- 12:19 PM Helena Ortiz: `GET /me`
- 12:24 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "I will approve the 18 hours of retest. I will not approve the 22 hours of wider cleanup; Iron Gate is paid a monthly fee to keep their own house in order and..."
- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:09 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg3}` "Change 3: retest all five insurer answers after the June 2 event"
- 2:20 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/approve-change`

### Mon, Jun 21, 2027

- 9:29 AM Pradeep Tathineni: `GET /me`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/events` "Monthly access review: who can pay, approve or change a vendor"

### Wed, Jun 23, 2027

- 2:04 PM Darius Cole: `GET /me`
- 2:11 PM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:access}/comments` "Can I get one screen that shows the sign-in exceptions for all four offices together? I am tired of opening four tasks to answer one question from Helena eve..."
- 2:30 PM Pradeep Tathineni: `GET /me`
- 2:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 1 finished from the year of audit log: 37 approvals under the departed manager's sign-in after he left, 2 of them bank changes" [S1:1]
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Sign-in exception"
- 2:47 PM Pradeep Tathineni: `POST /t/{org}/views` "Exceptions across the four offices"

### Mon, Jun 28, 2027

- 10:58 AM Pradeep Tathineni: `GET /me`
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re1}/issue`

### Tue, Jun 29, 2027

- 9:18 AM Helena Ortiz: `GET /me`
- 9:26 AM Helena Ortiz: `GET /t/{org}/projects/{project:main}/items/{invoice:p2}/comments`
- 9:34 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "An invoice for $43,290 landed on my desk with five weeks in the chair. I am not disputing it. I am asking for the 222 hours by month and by which of the thre..."
- 11:40 AM Pradeep Tathineni: `GET /me`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "By month: February 60, March 30, April 40, May 54, June 38. By cause: about 70 on the three unplanned events, 62 on the insurer's questions, 55 on the proced..." (workaround) Time entries carry a date and a description but cannot be tagged to an incident, a change or an insurer question, so the split by cause is Pradeep's own tally.. [S1:8]

### Thu, Jul 1, 2027

- 9:24 AM Helena Ortiz: `GET /me`
- 9:31 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:q5}/comments` "I want what goes to Cedar Mutual kept apart from our own incident notes. The chronology has things in it, like who forgot to collect a laptop, that belong to..."
- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest of questions 1 and 2 under change 3; evidence packet separated from internal notes"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects` "Cedar Mutual evidence packet"
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:packet}/items` "Packet index: five answers, each with its evidence file and the date Cedar Mutual last saw it" [S1:6]
- 10:21 AM Pradeep Tathineni: Pradeep wants each packet item to point back at the task it came from in the main project. Relations stop at the edge of a project, so he pastes the item titles into the text. **(gap)** Items in two projects of the same client cannot be related, so the lineage between the evidence packet and the work behind it is typed into descriptions..

### Tue, Jul 6, 2027

- 3:29 PM Pradeep Tathineni: `GET /me`
- 3:37 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:packet}`
- 3:42 PM Pradeep Tathineni: Pradeep checks who can open the new packet project. Everyone can: Darius, Maribel and Rafael on leave all see it, because membership belongs to the organization. **(gap)** A second project cannot be limited to some of the client's people; every member of the organization can open every project..
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:packet}/items/{item:pk1}/comments` "Helena, you asked for the packet to be kept apart. It is a separate project, but I cannot hide it from Darius, Maribel or anyone else at Maple Span; everyone..."
- 3:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Packet project set up and indexed; first monthly access review run with Simone and Helena"

### Mon, Jul 12, 2027

- 8:46 AM Maribel Santos: In the Toledo trailer Maribel's phone, on speaker, reads a posted supplier payment sheet aloud through the camera, account number and all, with two delivery drivers at the counter.
- 8:55 AM Maribel Santos: `GET /me`
- 9:01 AM Maribel Santos: `POST /t/{org}/projects/{project:main}/items/{item:plain}/comments` "Something bad happened now. A paper on the wall has the bank number of a supplier and my phone read it with the voice, loud, and two drivers were here. I clo..."
- 9:20 AM Simone Bell: `GET /me`
- 9:26 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "A supplier's full bank account number was read aloud in the Toledo trailer from a sheet pinned to the wall"
- 9:33 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "Find and destroy every printed payment sheet in the four offices and both trailers" [S1:8]
- 11:14 AM Darius Cole: `GET /me`
- 11:16 AM Darius Cole: `POST /t/{org}/projects/{project:main}/items/{item:inc6}/comments` "Toledo sheet is down. Found a second one in a locked drawer in the same trailer, three suppliers on it, printed in March. Shredded both at 11:05 with the Tol..."
- 3:40 PM Darius Cole: `PATCH /t/{org}/projects/{project:main}/items/{item:sheets}`
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Toledo trailer exposure: what was heard and by whom, supplier identified to Helena by phone only, print rights on the payment report removed"

### Tue, Jul 13, 2027

- 2:44 PM Pradeep Tathineni: `GET /me`
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change 4: review what the printed payment sheets exposed, and to whom, across all sites"

### Wed, Jul 14, 2027

- 10:26 AM Helena Ortiz: `GET /me`
- 10:31 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/comments` "Six hours, not eleven. Find out how long the sheets were up and which suppliers were on them. Whether we tell those suppliers is a question for counsel and f..."
- 10:50 AM Pradeep Tathineni: `GET /me`
- 10:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg4}` "Four suppliers' account numbers were on paper in a trailer the public walks into. Six hours, by Helena's instruction of July 14: establish how long the sheet..."
- 11:30 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:chg4}/approve-change`
- 11:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Printed sheets traced: posted since March 8 by a yard clerk for delivery checks; four suppliers named to Helena"

### Fri, Jul 16, 2027

- 10:19 AM Pradeep Tathineni: `GET /me`
- 10:26 AM Pradeep Tathineni: A $20,000 check arrives by courier with a note from Helena: the board releases the rest when it has read the hours by cause. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:re1}/payments`

### Mon, Jul 19, 2027

- 1:06 PM Evelyn Price: Evelyn asks through the portal whether the four suppliers whose account numbers were posted have been told, and wants the answer within ten days.
- 1:30 PM Pradeep Tathineni: `GET /me`
- 1:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Answer Cedar Mutual: have the four suppliers on the printed sheets been told?" [S1:6]

### Thu, Jul 22, 2027

- 9:38 AM Rafael Ortiz: Rafael, nine weeks into his leave, answers from home because his name is on the task. `GET /me`
- 9:40 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tell}/comments` "From my couch. We never had a supplier notification list and I never approved one. I would not send anything to suppliers that counsel has not read line by l..."
- 9:42 AM Rafael Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:tell}`

### Mon, Jul 26, 2027

- 3:59 PM Helena Ortiz: `GET /me`
- 4:07 PM Helena Ortiz: `POST /t/{org}/docs` "notice-to-affected-suppliers-final.pdf"
- 4:14 PM Helena Ortiz: `POST /t/{org}/docs/{doc:supletter}/done?p={project:main}`
- 4:20 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:tell}/comments` "Counsel has approved a four-sentence factual notice to the suppliers concerned, and it went by post and email today. Final text is uploaded. Rafael was right..."
- 4:22 PM Helena Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:tell}`

### Fri, Jul 30, 2027

- 11:10 AM Pradeep Tathineni: `GET /me`
- 11:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest of questions 3 and 4; callback log sampled for June: 94 payments, 0 exceptions since the June 2 rule"
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Insurer answer on supplier notice sent with the letter; retest of question 5 wording with Helena"
- 11:30 AM Pradeep Tathineni: The board has read the hours by cause. The balance of the June invoice arrives by wire. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Mon, Aug 2, 2027

- 8:21 AM Helena Ortiz: `GET /me`
- 8:26 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:q5}/comments` "Cedar Mutual's reviewer told our broker that for a loss this size they expect to see discovery, testing and staff training as separate stages with dates, not..."
- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:10 AM Pradeep Tathineni: Pradeep switches the project from the Established workflow to Full while it is in the middle of the work, and watches where the card lands. `PATCH /t/{org}/projects/{project:main}`
- 9:14 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:q5}/comments` "Done. The project now runs on the Full workflow and sits in its Build stage, with Review, Test, Measure, Accept, Handover and Train still to come. Every task..." (workaround) Switching workflow moves the project card to the matching stage, but open items are not placed against the new stages, and there is no record of which stage each belonged to before..
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rafael's handover of the CFO file: what he approved, what he refused, and why"

### Tue, Aug 3, 2027

- 10:50 AM Rafael Ortiz: `GET /me`
- 10:55 AM Rafael Ortiz: Rafael opens the step that carries his name and presses accept. Since May he is no longer the one who decides on this project, and the portal refuses him. `POST /t/{org}/projects/{project:main}/items/{item:cfo}/accept` (workaround) Only the project's current decision maker can sign a handover step, so the person handing over cannot sign the account of his own decisions..
- 10:59 AM Rafael Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:cfo}/comments` "It would not take my signature, so in writing instead: the account is accurate. I would add that I refused the vendor onboarding rebuild twice, in January an..."
- 1:15 PM Helena Ortiz: `GET /me`
- 1:20 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:cfo}/accept`

### Fri, Aug 6, 2027

- 2:05 PM Helena Ortiz: `GET /me`
- 2:11 PM Helena Ortiz: Helena wants a full copy of the record in Maple Span's own hands before the insurer's review, and downloads the organization's history. `GET /t/{org}/export/history`
- 2:14 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items` "Remove the former payables manager's personal details from this record" (workaround) A request to erase one person's data is only a task. Nothing finds that person across comments, files and history, and comments and audit entries cannot be redacted..

### Tue, Aug 10, 2027

- 9:58 AM Pradeep Tathineni: `GET /me`
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Workflow switch: 40 open items read against the Full stages and re-dated; training outline for four offices"
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:erase}/comments` "Where it stands. Files: two replaced with role-only copies. Item text: I edited four descriptions. Comments: eleven name him or his email and I cannot change..."
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Personal data sweep for the former manager: 2 files replaced, 4 descriptions edited, 11 comments listed for their authors"

### Mon, Aug 16, 2027

- 11:33 AM Helena Ortiz: `GET /me`
- 11:37 AM Helena Ortiz: Helena reads the service agreement Rafael signed in January, start to end, for the first time. `GET /t/{org}/agreement`

### Wed, Aug 18, 2027

- 3:30 PM Helena Ortiz: `GET /me`
- 3:33 PM Helena Ortiz: `PUT /t/{org}/agreement/choices`
- 3:37 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Rafael left the case study question as 'later' and naming as 'ask'. I have changed both to no, effective today. Maple Span's name is not to appear in anythin..."
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Confirmed. Both choices now read no over your name with today's date, and Rafael's earlier answers stay on the record as what applied until now. Nothing was ..."
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Training session one, Columbus finance: the new procedure walked through with nine people"

### Tue, Sep 7, 2027

- 9:22 AM Helena Ortiz: `GET /me`
- 9:24 AM Helena Ortiz: Helena wants Maple Span's own quarterly review tracked beside neon1's project, so that it does not stop when the contract does. `POST /t/{org}/projects` "Quarterly access review (internal)"
- 9:31 AM Helena Ortiz: `POST /t/{org}/projects/{project:internal}/items` "Q3 2027 review: rosters against the HR leavers list"

### Thu, Sep 9, 2027

- 3:22 PM Pradeep Tathineni: `GET /me`
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Training sessions two and three, Dayton and Toledo, with the Spanish page; travel at half rate shown separately"
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Training session four, Mansfield; attendance and questions written up for question 4"

### Fri, Oct 1, 2027

- 1:45 PM Helena Ortiz: `GET /me`
- 1:51 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "For 2028 I would rather buy a block than be billed month by month: $12,000 prepaid, to be drawn down by the incident follow-up here, the insurer packet, and ..."
- 2:30 PM Pradeep Tathineni: `GET /me`
- 2:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:ret}/issue`
- 2:45 PM Pradeep Tathineni: Pradeep looks for a way to let the internal project and the packet project draw on the block he has just billed under the main one. Each project counts only its own invoices and hours. **(gap)** A prepaid amount belongs to the one project it was invoiced under; hours logged in the client's other projects cannot draw on the same balance..

### Tue, Oct 12, 2027

- 10:11 AM Helena Ortiz: `GET /me`
- 10:15 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I have to withdraw the prepaid block. The board will not prepay a consultant in a year when we wrote off $55,400, and I should have asked them before I asked..." [S1:7]
- 10:40 AM Pradeep Tathineni: `GET /me`
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Q3 access review supported: two leavers found still active in the accounting package and closed the same day"
- 10:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:ret}/void`

### Mon, Nov 15, 2027

- 11:22 AM Rafael Ortiz: Rafael writes to the board that he will not be coming back from leave. Helena Ortiz is confirmed as Chief Financial Officer the same week.
- 2:05 PM Helena Ortiz: `GET /me`
- 2:11 PM Helena Ortiz: `PATCH /t/{org}/members/{user:rafael}`
- 2:19 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:auth}/comments` "Rafael resigned today and the board has confirmed me as CFO, so the May delegation is now simply my job. I have closed his account here. His comments and sig..."
- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second evidence refresh for Cedar Mutual: rosters and callback log through October"

### Fri, Jan 14, 2028

- 10:35 AM Simone Bell: `GET /me`
- 10:42 AM Simone Bell: `POST /t/{org}/projects/{project:internal}/items` "Q4 2027 review: one estimator who left December 3 still had purchasing rights"
- 11:15 AM Pradeep Tathineni: `GET /me`
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Q4 access review read with Simone; exception log for the quarter: 3 entries, all signed by Helena by phone"

### Fri, Mar 10, 2028

- 2:12 PM Pradeep Tathineni: `GET /me`
- 2:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:q4}/comments` "Twelve months of callback log are now in the packet: 1,143 payments, 9 bank changes, every one with a second person and a call to a number on file before the..." [S1:8]
- 2:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Callback log for twelve months summarized; refused February bank-change attempt written up for the insurer"

### Mon, Apr 24, 2028

- 10:05 AM Helena Ortiz: Helena gets 1NEON's 45-day reminder that Maple Span has been quiet, and signs in. `GET /me`
- 10:09 AM Helena Ortiz: She notes that nothing is due before the June packet, which keeps the account open. `POST /t/{org}/projects/{project:main}/items/{item:q4}/comments` "Seen. Nothing new on our side until the June packet."

### Fri, Jun 9, 2028

- 9:48 AM Pradeep Tathineni: `GET /me`
- 9:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pre-review check of all five answers; two evidence files past twelve months old replaced"
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Final retest of the five answers with Simone; question 5 attestation drafted for Helena"

### Fri, Jun 23, 2028

- 10:16 AM Helena Ortiz: `GET /me`
- 10:22 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:q5}/comments` "Attestation signed and sent to Cedar Mutual this morning with the packet. I struck one sentence, the one that said all administrator accounts are protected. ..."
- 10:25 AM Helena Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:q5}`
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Packet assembled and checked against the attestation as signed"

### Fri, Jun 30, 2028

- 5:05 PM Evelyn Price: Cedar Mutual's decision arrives by letter: the policy renews on conditions, with two control findings to be closed within 45 days, by August 14. [S1:6]
- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "June 30, 2028: Cedar Mutual renews on conditions, with two findings open"

### Fri, Jul 7, 2028

- 9:27 AM Pradeep Tathineni: `GET /me`
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A dated export of Iron Gate's help desk accounts showing two-step sign-in on each" [S1:6]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:f1}/comments` "Retest of the two open conditions. The policy setting passes: I watched Nolan open it and Helena has the console's own dated printout. The help desk accounts..."
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest of the two renewal conditions with Iron Gate on a call; one passes, one fails for want of an export"

### Wed, Jul 12, 2028

- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover pack: procedure, access review schedule, chronology, and the list of what stays open"
- 10:13 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:16 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:19 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:24 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:29 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:35 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 10:47 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "Three of the standard handover steps do not apply and are cancelled: neon1 never held an account, an admin right or a tool of Maple Span's. Everything was do..."
- 10:59 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}` "Delivered July 12: the payables procedure as amended June 2, 2027, the one-page rule in English and Spanish, the monthly and quarterly review schedule, and t..."
- 11:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}` "Four sessions between August and September 2027, 41 people, plus the page read aloud by phone for Toledo. New starters get the one-page rule from Simone on t..."
- 11:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}` "neon1 has no sign-in to any Maple Span system. Portal access stays for the 30-day defect period and then for the care plan if there is one."
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What stays open at handover: the help desk export finding, disclosed to Cedar Mutual" [S1:6]
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Jul 14, 2028

- 2:21 PM Pradeep Tathineni: `GET /me`
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover walk-through with Helena and Simone; open finding and its owner written into the pack"
- 2:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 2:40 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`

### Tue, Jul 25, 2028

- 10:06 AM Helena Ortiz: `GET /me`
- 10:10 AM Helena Ortiz: `GET /t/{org}/projects/{project:main}`
- 10:17 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/handover/accept`

### Thu, Aug 3, 2028

- 8:49 AM Simone Bell: `GET /me`
- 8:57 AM Simone Bell: `POST /t/{org}/projects/{project:main}/items` "The procedure copy in the handover pack still lists the old payables manager as an approver"
- 9:01 AM Simone Bell: `POST /t/{org}/projects/{project:main}/relations`

### Mon, Aug 7, 2028

- 3:34 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/docs` "accounts-payable-procedure-2028-08-07-corrected.pdf"
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:polfix}/done?p={project:main}`
- 3:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:defect}/comments` "My error: the pack was exported from the January 2027 draft and not from the amended one. The corrected copy is uploaded and the wrong one is deleted from th..."
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover pack corrected: approver table on page 6 replaced with the current one"

### Fri, Aug 11, 2028

- 11:30 AM Helena Ortiz: `GET /me`
- 11:39 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:defect}/comments` "Page 6 is now correct: the controller, Simone and me, and nobody who has left. I have sent the corrected copy to Cedar Mutual with a line explaining the swap." [S1:6]
- 11:45 AM Helena Ortiz: `PATCH /t/{org}/projects/{project:main}/items/{item:defect}`

### Mon, Aug 21, 2028

- 4:52 PM Evelyn Price: Evelyn reopens the second condition: a corrected procedure, she writes, describes who should approve and does not prove what the sign-in system enforces.
- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cedar Mutual has reopened the sign-in policy condition: show the setting as enforced, per account"
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Mon, Aug 28, 2028

- 1:20 PM Helena Ortiz: `GET /me`
- 1:24 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:idpproof}/comments` "The free period ended on the 13th and this is new work in any case, the insurer has moved the line. Quote it separately, please. I would rather see a small n..."
- 2:00 PM Pradeep Tathineni: `GET /me`
- 2:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reopened condition scoped with Iron Gate: per-account enforcement report specified and requested"
- 2:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Separate quote: per-account sign-in enforcement report for Cedar Mutual, about 8 hours"
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:idpproof}/comments` "Quoted as its own change: $1,560 for about 8 hours, outside the 420-hour ceiling and outside the final invoice. It waits for your initials and I do nothing o..."

### Fri, Sep 1, 2028

- 9:57 AM Helena Ortiz: `GET /me`
- 10:00 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "Two things. Hold the $1,560 quote until Iron Gate tells me whether the report is something they owe me anyway. And start the quarterly care arrangement we di..."
- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Last hours under the estimate: insurer correspondence on the reopened condition, packet index brought up to date" [S1:6]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan: one access review a quarter with Pradeep present, three hours each"
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/events` "Quarterly access review with Pradeep" (workaround) A calendar event repeats weekly or monthly; a quarterly review is entered as monthly with a note to skip two in three..

### Fri, Sep 8, 2028

- 10:45 AM Helena Ortiz: The September 8 review does not happen. The Grove City site is shut down by a gas leak, and Helena spends the day with the fire marshal.

### Mon, Sep 11, 2028

- 8:39 AM Helena Ortiz: `GET /me`
- 8:44 AM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "I missed Friday's review and I am going to miss December's the same way. Please cancel the care arrangement, in writing as agreed, this is the writing. Simon..."
- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Final reconciliation of hours, purchases, credit and deposit against the signed estimate and four changes"
- 9:23 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:care}`
- 9:28 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg5}`
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg5}/comments` "Cancelled unstarted and unbilled. Helena confirmed by phone this morning that Iron Gate will produce the per-account report under its own contract, so the $1..."
- 9:35 AM Pradeep Tathineni: `PATCH /t/{org}/events/{event:careev}`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Closing file: final statement, list of open items for Helena, hand-back of the insurer correspondence" [S1:6]

### Fri, Sep 15, 2028

- 4:23 PM Pradeep Tathineni: `GET /me`
- 4:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}`
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 4:48 PM Helena Ortiz: `GET /me`
- 4:52 PM Helena Ortiz: `GET /t/{org}/projects/{project:main}/items/{invoice:fin}/comments`
- 5:00 PM Helena Ortiz: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Final invoice received: $13,260 after the deposit. I have checked it against my own tally of $80,340 for 412 hours, less the $682.50 travel credit, plus $2,6..."
- 5:10 PM Evelyn Price: Late on Friday Evelyn confirms through the broker that Cedar Mutual accepts the reviewed packet as it stands, with the help desk export still listed as open. [S1:6]
- 5:32 PM Helena Ortiz: `POST /t/{org}/projects/{project:packet}/items/{item:pk1}/comments` "Cedar Mutual has accepted the packet. This separate project has done its job and I would like it ended so nobody keeps adding to it. The main one stays close..."

### Sat, Sep 16, 2028

- 9:36 AM Pradeep Tathineni: Saturday morning. The wire shows on Pradeep's statement and he closes the file before the weekend gets away. `GET /me`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 9:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:packet}/end`
