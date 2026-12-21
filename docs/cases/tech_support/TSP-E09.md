# TSP-E09: Four buildings establish a shared resident technology support service

Finch Residential (44 households, 3 building managers, 1 owner, 4 buildings), tech support, very involved, custom workflow, 2027-01-11 to 2027-09-01.

Omar Finch wants his managers to handle technology requests consistently across four occupied buildings. A pilot exposes unrecorded vendor handoffs, unreliable closure times, and a shared boiler connection. neon1 helps the managers recover service, set workable response targets, check vendor charges against evidence, and take over the queue. Omar authorizes a larger support phase and accepts the handover, with two buildings' coverage improvements deferred.

Replay: 479 events, 455 calls. 438 native, 9 workaround, 14 gap, 18 outside 1NEON. 0 access events missing.

Access records: 28. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Omar Finch, Owner | admin | sponsor, decision_maker | Laptop after 5 pm on weekdays, pays on Thursdays. |
| Cara Lin, Manager, Buildings A and B | editor | tech_contact | Phone-first on site from 8 am to 4 pm; calls residents before entering. |
| Jae Porter, Part-time manager, Buildings C and D | editor | stakeholder | Older Android, Mondays through Thursdays until 2 pm, takes Fridays off. |
| Rae Moss, Resident services manager | editor | stakeholder | Inbox and call desk 9 am to 4 pm, writes detailed notes and guards lease data. |
| Marta Ruiz, Resident | outside 1NEON | stakeholder | Landline and flip phone only. Needs large print; video visits after supper. |
| Eli Navarro, Low-voltage contractor | outside 1NEON | vendor | Booked site windows; paper work orders. |
| Dana Cho, MetroLink Business ISP field technician | outside 1NEON | vendor | Dispatcher assigns appointments; can test circuit, cannot approve building work. |
| Len Park, Electrician | outside 1NEON | vendor | Licensed trade, signed service slips and phone calls. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Scheduled weekday blocks. One engineer, no overnight dispatch. |

## Sources

- **S1** [Texas State Auditor, government audit report](https://sao.texas.gov/SAOReports/ReportNumber?id=19-024) (large)
  1. "did not sufficiently monitor"
  2. "service level agreements were accurate"
  3. "inappropriate changes"
  4. "detailed project costs were reasonable"
  5. "received and approved"
  6. "did not receive three report deliverables"

## Log

### Mon, Jan 11, 2027

- 8:21 AM Marta Ruiz: Marta calls Cara. The picture freezes on her evening video visits, but her landline works. She asks for a call before any visit.
- 9:13 AM Pradeep Tathineni: Omar asks Pradeep for a support process across his buildings. Nobody can tell which of last month's complaints were actually resolved. `GET /me` [S1:1]
- 9:19 AM Pradeep Tathineni: `POST /orgs` "Finch Residential"
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 5:16 PM Omar Finch: `GET /me`
- 5:31 PM Omar Finch: `PUT /t/{org}/workflows` [S1:1]
- 5:48 PM Omar Finch: `POST /t/{org}/projects` "Four-building technology support"
- 5:54 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items` "One support queue and a plan the managers can run" [S1:6]

### Tue, Jan 12, 2027

- 8:19 AM Cara Lin: `GET /me`
- 8:24 AM Cara Lin: `GET /t/{org}/projects/{project:main}`
- 8:33 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items` "Building A evening video calls freeze" (workaround) Manager transcribes a resident call; the caller has no limited-access request receipt..
- 8:43 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:video}/comments` "Marta answers her home phone before lunch. Ring from the office number so she recognizes it."
- 8:52 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:seed-example}` "Resident phones about evening video failure. I note the report in the manager notebook, call the carrier, and try to remember to return the call. There is no..."
- 9:11 AM Rae Moss: `GET /me`
- 9:17 AM Rae Moss: `GET /t/{org}/projects/{project:main}`
- 9:29 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items` "Second evening connectivity report"
- 9:38 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:radio}/comments` "Different floor from the first caller, same evening window. Keep the two original reports so we can call both back."
- 9:46 AM Rae Moss: `PATCH /t/{org}/projects/{project:main}/items/{item:seed-problem}` "Reported issues go into the inbox, phone notebook and local workbooks. The carrier tracks its own tickets. No shared next callback, owner or witnessed closur..." [S1:1]
- 10:06 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:08 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mainrequest}/triage` [S1:1]
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:video}/triage`
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:radio}/triage`
- 10:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How each building receives and closes requests" [S1:1]
- 11:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Redacted December request history" [S1:3]
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Access and resident privacy boundaries"
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Initial consultation and classification of first reports"

### Wed, Jan 13, 2027

- 9:08 AM Jae Porter: `GET /me`
- 9:16 AM Jae Porter: `GET /t/{org}/projects/{project:main}`
- 9:22 AM Jae Porter: `POST /t/{org}/projects/{project:main}/items/{item:discovery}/comments` "C and D have a worksheet in the office. I enter calls when I get back from rounds. There is no field for when I actually called anyone." [S1:1]
- 9:31 AM Jae Porter: `POST /t/{org}/projects/{project:main}/items` "Camera feed stalls on manager's mobile"
- 9:48 AM Jae Porter: `POST /t/{org}/projects/{project:main}/items/{item:camera}/comments` "Cara wants a wider view of the entrance. I only need playback restored. No reason yet to add another camera."

### Thu, Jan 14, 2027

- 11:23 AM Rae Moss: `GET /me`
- 11:29 AM Rae Moss: `GET /t/{org}/projects/{project:main}/items/{item:history}/comments`
- 11:38 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:history}/comments` "I found 18 entries. Several closed rows only mean that somebody forwarded the email to MetroLink. I will keep these distinguishable from verified recoveries." [S1:3]
- 11:47 AM Rae Moss: Rae catches a lease screenshot in the folder before uploading and removes it from the transfer set. **(gap)** Inspect and quarantine accidental resident identifiers before shared attachments become available; retain redacted evidence of removal..
- 12:03 PM Rae Moss: `POST /t/{org}/docs` "December-request-index-redacted.csv" [S1:5]
- 12:04 PM Rae Moss: `POST /t/{org}/docs/{doc:history}/done?p={project:main}`
- 12:09 PM Rae Moss: Rae clicks Done after the upload has already fulfilled the request. `PATCH /t/{org}/projects/{project:main}/items/{item:history}`

### Fri, Jan 15, 2027

- 10:11 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:14 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:history}/download?p={project:main}`
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:discovery}/comments` "Six of eighteen reports have a named closure witness. The other twelve include nine forwarded emails and three rows with no follow-up. Preserve the denominat..." [S1:3]
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Requests with documented closure evidence" [S1:2]
- 10:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Manager response clock and escalation" [S1:2]
- 11:02 AM Pradeep Tathineni:  **(gap)** Calculate acknowledgement and escalation clocks from original phone or email receipt, with office-hours calendar and auditable pauses for resident or vendor access..
- 11:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Vendor completion evidence before payment" [S1:6]
- 11:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:camera}/triage`
- 11:29 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:camera}`
- 1:41 PM Cara Lin: `GET /me`
- 1:45 PM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:sla}/comments`
- 1:53 PM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:sla}/comments` "Keep the urgent clock tied to office hours. A lobby outage at closing time needs a named person who will pick up tomorrow, even if the ISP can't send anybody..." [S1:2]

### Tue, Jan 19, 2027

- 8:37 AM Jae Porter: `GET /me`
- 8:43 AM Jae Porter: `GET /t/{org}/projects/{project:main}/items/{item:privacy}/comments`
- 8:51 AM Jae Porter: `POST /t/{org}/projects/{project:main}/items/{item:privacy}/comments` "I can meet a technician Monday through Thursday. Fridays go to Cara. Keys stay with the manager, even for a short test."

### Wed, Jan 20, 2027

- 10:26 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:31 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Full four-building support reset" [S1:4]
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Replace routers first and delegate request handling" [S1:4]
- 11:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:4]
- 5:12 PM Omar Finch: `GET /me`
- 5:18 PM Omar Finch: `GET /t/{org}/projects/{project:main}`
- 5:29 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:full}/comments` "The renovation budget absorbs C and D this spring. Give me a smaller first commitment that still covers the desk and callbacks for everyone." [S1:4]
- 5:36 PM Omar Finch: `PATCH /t/{org}/projects/{project:main}/items/{item:full}`
- 5:41 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:routers}/comments` "Buying equipment before we know whether the carrier or wiring is responsible could consume the reserve. Drop this option."
- 5:48 PM Omar Finch: `PATCH /t/{org}/projects/{project:main}/items/{item:routers}`

### Fri, Jan 22, 2027

- 10:19 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:23 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:32 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:full}` (workaround) Operator records Omar’s explicit decline after his attempted status change was refused..
- 10:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:routers}` (workaround) Operator applies the second decline from the decision maker’s written direction..
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shared support pilot, A and B repair allowance" [S1:1]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pilot}/comments` "Rate and maximum are in the revised option. The next visit is a service ownership walkthrough; a purchase requires an identified fault and separate authority."

### Mon, Jan 25, 2027

- 5:08 PM Omar Finch: `GET /me`
- 5:15 PM Omar Finch: `GET /t/{org}/projects/{project:main}`
- 5:24 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:pilot}/comments` "Acceptable if I see original service slips and dates each month. Cara controls unit access. Nobody besides me can increase spending." [S1:5]
- 5:31 PM Omar Finch: `POST /t/{org}/projects/{project:main}/move`
- 5:36 PM Omar Finch: `GET /t/{org}/agreement`
- 5:47 PM Omar Finch: `POST /t/{org}/agreement/sign`
- 5:55 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:pilot}/approve`

### Tue, Jan 26, 2027

- 10:12 AM Pradeep Tathineni: `GET /me`
- 10:17 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:deposit}` **(gap)** not recorded: invoice.updated.
- 10:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:deposit}/issue`
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Intake and first-line pilot"
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Review and recovery"
- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Manager acceptance"

### Wed, Jan 27, 2027

- 5:14 PM Omar Finch: `GET /me`
- 5:22 PM Omar Finch: `GET /t/{org}/projects/{project:main}/invoices/{invoice:deposit}` **(gap)** expected 200, got 404.
- 5:43 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{invoice:deposit}/comments` "Bank batch is Thursday, February 11. Deposit comes out of the operating account, after rent settlements."

### Tue, Feb 2, 2027

- 10:23 AM Dana Cho: MetroLink dispatcher tells Cara their technician cannot discuss circuit configuration until Omar signs the account permission form.
- 10:38 AM Cara Lin: `GET /me`
- 10:44 AM Cara Lin: `GET /t/{org}/projects/{project:main}`
- 10:51 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items` "Carrier account-holder authorization" [S1:1]
- 11:04 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:video}/comments` "Carrier says no visit until the account permission is processed. I called Marta with the delay and offered the office's wired meeting laptop for her Thursday..."

### Wed, Feb 3, 2027

- 5:17 PM Omar Finch: `GET /me`
- 5:24 PM Omar Finch: `GET /t/{org}/projects/{project:main}/items/{item:carrier}/comments`
- 5:31 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:carrier}/comments` "Signed authorization submitted directly to MetroLink today. It permits diagnostics on the four circuits until June 30. It does not transfer the account."

### Thu, Feb 11, 2027

- 8:47 AM Omar Finch: Omar releases the $2,925 deposit in his Thursday bank batch and sends confirmation to Pradeep.
- 9:07 AM Pradeep Tathineni: `GET /me`
- 9:16 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:deposit}/payments`
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Manager intake and service ownership" [S1:1]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot ledger and escalation coverage" [S1:2]
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Resident request and callback instructions"
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A and B shared technology inventory"
- 3:51 PM Pradeep Tathineni: `GET /me`
- 4:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:queue}/comments` "Walked through three sample reports with the managers. Rae will keep the phone and email timestamps in the redacted support register. Website account access ..." [S1:1]
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff, manager interviews, intake exercise and escalation draft"

### Tue, Feb 16, 2027

- 9:12 AM Rae Moss: `GET /me`
- 9:17 AM Rae Moss: `GET /t/{org}/projects/{project:main}/items/{item:queue}/comments`
- 9:28 AM Rae Moss: Monday was a holiday for the office; overnight email is reviewed now, and the receipt time remains Monday evening. `POST /t/{org}/projects/{project:main}/items` "Manager desktop cannot print work orders" (workaround) Office-hours start and actual receipt/acknowledgement are prose; no separate service clock.. [S1:2]
- 9:44 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:printer}/comments` "Please route to Cara after checking the queue. The repair slips are needed at noon, so I arranged printing at Building A."
- 9:57 AM Pradeep Tathineni: `GET /me`
- 10:02 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:printer}/triage`
- 10:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:printer}`
- 11:26 AM Cara Lin: `GET /me`
- 11:33 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:printer}/comments`
- 11:48 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:printer}/comments` "Pradeep found the workstation pointing at the old printer address. New queue prints the blank inspection form. The old queue is removed from this desktop only."
- 11:55 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:printer}` [S1:5]
- 1:36 PM Cara Lin: `GET /me`
- 1:44 PM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:inventory}/comments` "Building A office router, lounge access point and B office printer labeled F-A-R1, F-A-AP1 and F-B-P1 on paper. Nobody has a current serial list for the carr..."
- 3:49 PM Pradeep Tathineni: `GET /me`
- 3:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "F-B-P1 shared work-order printer" (workaround) Location and service history are in descriptive text; no structured building relationship..
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 4:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Manager desk support, A/B inventory and printer recovery"

### Wed, Feb 17, 2027

- 9:39 AM Dana Cho: Dana confirms authorization on the carrier account. Ticket ML-8047 is open, earliest dispatch March 2; she can test modem and line only.
- 10:07 AM Cara Lin: `GET /me`
- 10:13 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:carrier}/comments` "Authorization verified by Dana. ML-8047, March 2 earliest dispatch. Asked for modem error counts and circuit test. Carrier excludes internal wiring."
- 10:25 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:carrier}`
- 10:37 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:video}/comments` "Marta has the office laptop reservation for next Wednesday. I will ring her Friday since the outside technician cannot come this week."

### Thu, Feb 18, 2027

- 9:11 AM Rae Moss: `GET /me`
- 9:18 AM Rae Moss: `GET /t/{org}/projects/{project:main}/items/{item:queue}/comments`
- 9:29 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:queue}/comments` "Printed register now shows received time, reply, owner, next check, and confirmation. The phone intake form is kept under the desk; resident identity stays o..." [S1:3]
- 9:41 AM Rae Moss: `POST /t/{org}/docs` "support-register-fields-redacted.txt"
- 9:42 AM Rae Moss: `POST /t/{org}/docs/{doc:register}/done?p={project:main}`
- 9:56 AM Rae Moss: `PATCH /t/{org}/projects/{project:main}/items/{item:queue}`
- 10:19 AM Pradeep Tathineni: `GET /me`
- 10:24 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:register}/download?p={project:main}`
- 10:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Trace acknowledgement to first receipt" [S1:2]
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Forwarded vendor email mistaken for service recovery" [S1:3]
- 3:21 PM Pradeep Tathineni: `GET /me`
- 3:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Receipt reconciliation, practice triage and escalation handoff"

### Mon, Feb 22, 2027

- 9:36 AM Pradeep Tathineni: `GET /me`
- 9:41 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}/items/{item:inventory}/comments`
- 9:59 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "F-A-AP1 lounge access point" (workaround) Asset descriptions have no floor or building dimension for location searches..
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inventory}/comments` "A and B have labeled shared devices and safe access routes. C basement switch has no known owner. Do not disconnect it during a complaint until Jae checks th..."
- 10:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inventory}`
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:seed-assets}` "A lounge access point and office router; B work-order printer, laptop and laundry payment terminal; manager mail/calendar accounts; carrier circuits. C basem..."
- 12:42 PM Pradeep Tathineni: `GET /me`
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Common area inventory closure and switch dependency inquiry"

### Tue, Feb 23, 2027

- 8:52 AM Jae Porter: `GET /me`
- 9:02 AM Jae Porter: `GET /t/{org}/projects/{project:main}`
- 9:11 AM Jae Porter: `POST /t/{org}/projects/{project:main}/items/{item:inventory}/comments` "Found the old cable tag behind the switch. It runs to the boiler gateway too. Facilities contractor must confirm before anybody unplugs that switch."
- 9:27 AM Jae Porter:  **(gap)** Link the shared switch to the boiler maintenance record and every supported service across projects; surface the dependency before any restart..
- 9:39 AM Pradeep Tathineni: `GET /me`
- 9:43 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Unidentified switch also serves boiler monitor"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Building C basement shared switch"
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:deskbook}` "Receive phone, email or walk-in. Record received time, affected service and building. Keep resident details in restricted register. Assign owner and next cal..."
- 3:52 PM Pradeep Tathineni: `GET /me`
- 4:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shared device tracing, vendor boundaries and manager safety drill"

### Thu, Feb 25, 2027

- 8:46 AM Cara Lin: `GET /me`
- 8:51 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:video}/comments`
- 9:03 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:video}/comments` "Yesterday's office video visit worked over the wired laptop. Marta still gets frozen pictures in her unit at night. Keep that workaround open until she confi..."
- 9:22 AM Marta Ruiz: Marta says the office laptop solved yesterday's appointment, but she needs to continue at home. She asks for large-print instructions.
- 9:31 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items` "Large-print notice and scheduled apartment test"
- 9:36 AM Cara Lin:  **(gap)** Offer a resident-facing receipt and updates through an accessible phone or print channel, with access limited to that request..
- 10:08 AM Pradeep Tathineni: `GET /me`
- 10:13 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Carrier call and common lounge baseline" [S1:1]
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dispatch}/comments` "Ask Dana for both sustained wired transfer and error counts, with time and circuit. A verbal ticket closure will not show whether the inside link was tested." [S1:6]
- 3:49 PM Pradeep Tathineni: `GET /me`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Resident workaround follow-up, carrier prep and revised contact materials"

### Tue, Mar 2, 2027

- 8:34 AM Dana Cho: Dana calls from Building A. Dispatch authorized only a modem line test; she cannot change bridge mode under the residential service profile.
- 8:49 AM Cara Lin: `GET /me`
- 8:55 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:dispatch}/comments`
- 9:14 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:dispatch}/comments` "MetroLink says the circuit is within limits this morning. Dana left without the error-count history or the bridge-mode decision. Ticket marked complete on th..." [S1:6]
- 9:21 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:dispatch}`
- 9:48 AM Pradeep Tathineni: `GET /me`
- 9:53 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Carrier line test and dispatch disposition" [S1:5]
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dispatch}/comments` "A daytime test cannot explain the 7 pm reports. Keep local ticket active while Rae obtains evening timings; request carrier escalation for historical line ev..."
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Building A wired versus lounge device observation"
- 3:57 PM Pradeep Tathineni: `GET /me`
- 4:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Carrier visit, wired and wireless comparison, vendor evidence request"

### Thu, Mar 4, 2027

- 8:58 AM Cara Lin: `GET /me`
- 9:05 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:notice}/comments`
- 9:13 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:notice}/comments` "Marta read the larger print at today's doorstep visit. Permission for a test next Tuesday, 10 to 11, only while I am present. Kept the permission sheet in th..."
- 9:25 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:notice}`
- 10:32 AM Rae Moss: `GET /me`
- 10:41 AM Rae Moss: `GET /t/{org}/projects/{project:main}/items/{item:deskbook}/comments`
- 10:55 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:deskbook}/comments` "Ten support records since kickoff. Two forwarded to a vendor still lack confirmed outcome and remain open. One timestamp correction is in the paper register ..." [S1:3]
- 11:09 AM Rae Moss:  **(gap)** Retain original receipt time plus corrected value, editor, reason and effect on SLA calculation; make revised closure reports comparable to the original.. [S1:3]
- 11:28 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Critical reports acknowledged in one office hour" [S1:2]
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Four-manager ticket review, acknowledgement measurement and notice preparation"

### Tue, Mar 9, 2027

- 8:38 AM Dana Cho: Dana sends an abbreviated service slip and says historical line errors are held by the carrier's second tier. Separate escalation opened. [S1:6]
- 8:51 AM Cara Lin: `GET /me`
- 8:58 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:lineproof}/comments`
- 9:07 AM Cara Lin: `POST /t/{org}/docs` "ML-8047-test-slip-redacted.txt" [S1:5]
- 9:08 AM Cara Lin: `POST /t/{org}/docs/{doc:carrier}/done?p={project:main}`
- 9:19 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:lineproof}/comments` "Slip has modem tested at 8:34 am March 2 and no fault seen. Still waiting for the evening history. Upload alone is insufficient evidence to finish the carrie..." [S1:6]
- 9:27 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:lineproof}`
- 9:38 AM Pradeep Tathineni: `GET /me`
- 9:43 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:carrier}/download?p={project:main}`
- 11:22 AM Pradeep Tathineni: With Cara and Marta present, the same test laptop works near the door but breaks up at the usual chair. No access point settings changed. `POST /t/{org}/projects/{project:main}/items/{item:video}/comments` "Today's consented test localized the fault to coverage at the chair; the wired office workaround remains available. Need a safe common-area inspection before..."
- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Inspect A hallway mount and service access"
- 4:31 PM Pradeep Tathineni: `GET /me`
- 4:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Service slip review, authorized resident test and safe access planning"

### Thu, Mar 11, 2027

- 8:26 AM Eli Navarro: Eli visits A with Cara and points out damaged mounting hardware and a power strip serving the access point and laundry payment equipment.
- 8:44 AM Cara Lin: `GET /me`
- 8:52 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:hall}/comments`
- 9:06 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:hall}/comments` "Eli won't touch the outlet. The strip feels warm and carries laundry equipment. I isolated the room and called Len under our building procedure."
- 9:12 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:hall}`
- 9:29 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items` "Laundry-area equipment taken out of service pending electrical inspection"
- 9:47 AM Pradeep Tathineni: `GET /me`
- 9:54 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:outlet}/comments` "No reset or temporary extension cord. Len owns electrical safety and restoration. Cara should update residents with a laundry alternative and the next check ..." [S1:1]
- 10:31 AM Len Park: Len confirms he can inspect March 15, with any electrical repairs subject to Omar's direct approval. The room remains out of service.
- 1:26 PM Pradeep Tathineni: `GET /me`
- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Contractor walkthrough, electrical hold and temporary service arrangements"

### Mon, Mar 15, 2027

- 3:37 PM Len Park: Len replaces an overloaded outlet circuit under Omar's separate work order and signs the inspection slip. The manager may reopen the laundry room.

### Tue, Mar 16, 2027

- 9:12 AM Cara Lin: `GET /me`
- 9:19 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:outlet}/comments`
- 9:33 AM Cara Lin: `POST /t/{org}/docs` "electrical-clearance-A-March15.txt" [S1:5]
- 9:34 AM Cara Lin: `POST /t/{org}/docs/{doc:clearance}/done?p={project:main}`
- 9:43 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:outlet}/comments` "Len's clearance dated yesterday, 3:25 pm, is in Files. Laundry machine supplier confirmed the terminal powers up, and I witnessed a test cycle before reopening."
- 9:52 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:outlet}`
- 10:03 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:hall}`
- 10:41 AM Pradeep Tathineni: `GET /me`
- 10:46 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:clearance}/download?p={project:main}`
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dispatch}/comments` "Carrier escalation response lists no historical line failures in the reported windows. Bridge mode declined under existing contract. Keep current modem confi..." [S1:6]
- 11:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dispatch}`
- 11:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lineproof}`
- 4:22 PM Pradeep Tathineni: `GET /me`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Electrical handoff, carrier evidence comparison and restored service verification"

### Thu, Mar 18, 2027

- 10:18 AM Rae Moss: `GET /me`
- 10:26 AM Rae Moss: `GET /t/{org}/projects/{project:main}`
- 10:39 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:premature}/comments` "Carrier portal totals now show ML-8047 complete March 2. Our register calls it incomplete through March 16. Both dates need to travel with any report sent to..." [S1:3]
- 10:56 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items` "Shared office mailbox prompts for departed employee"
- 11:17 AM Pradeep Tathineni: `GET /me`
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mail}/triage`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mail}/comments` "Removed obsolete mail profile with Rae's consent. Added the shared mailbox through her authorized account; she sent and received a test using a mock maintena..."
- 12:28 PM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:mail}/comments` "Test reply arrived in the shared folder. I can move it to the maintenance folder and my own mailbox stays separate."
- 12:34 PM Rae Moss: `PATCH /t/{org}/projects/{project:main}/items/{item:mail}` [S1:5]
- 4:58 PM Pradeep Tathineni: `GET /me`
- 5:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mailbox recovery, closure-report variance review and trade coordination"

### Tue, Mar 23, 2027

- 10:08 AM Eli Navarro: Eli quotes $2,500 for two replacement mounts, adapters, short cable runs and freight. Unused equipment may be returned at full value. [S1:4]
- 10:28 AM Cara Lin: `GET /me`
- 10:35 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:hall}/comments`
- 10:49 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:hall}/comments` "Eli can repair existing mounts before ordering any new router. Quote includes labeled adapters, two short runs and freight. He will credit unused items; I ha..." [S1:4]
- 11:02 AM Pradeep Tathineni: `GET /me`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mounts, adapters and short approved hallway runs" [S1:4]
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:partsbuy}/comments` "Matched mount and adapter prices against two distributor quotes; cable allowance and contractor labor are separately identified. $2,500 is the maximum direct..." [S1:4]
- 11:42 AM Cara Lin: `POST /t/{org}/docs` "Navarro-itemized-estimate-redacted.txt"
- 11:43 AM Cara Lin: `POST /t/{org}/docs/{doc:quote}/done?p={project:main}`
- 4:46 PM Pradeep Tathineni: `GET /me`
- 4:54 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Contractor quote comparison, vendor work order review and manager desk coaching"
- 6:06 PM Omar Finch: `GET /me`
- 6:13 PM Omar Finch: `GET /t/{org}/docs/{doc:quote}/download?p={project:main}`
- 6:24 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:partsbuy}/comments` "Approved up to $2,500 payable by Finch directly after itemized receipt and Cara's verification. No router order. Any returned stock needs a credit slip." (workaround) Client-direct purchase authority is documented in a comment; no structured vendor purchase approval and receipt settlement.. [S1:4]

### Thu, Mar 25, 2027

- 10:06 AM Eli Navarro: Eli brings the approved items, but one adapter has the wrong connector and a bracket is damaged in transit. He leaves existing service connected.
- 10:19 AM Cara Lin: `GET /me`
- 10:28 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:partsbuy}/comments`
- 10:42 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:partsbuy}` [S1:5]
- 10:54 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:partsbuy}/comments` "Wrong adapter and damaged bracket worth $680 go back today. Existing lounge service stays available. Hold the vendor payment until the credit memo and correc..."
- 11:06 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:hall}`
- 11:23 AM Pradeep Tathineni: `GET /me`
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:partsbuy}/comments` "Separate the returned stock from installed items. Credit should be $680; get revised bill for $1,820 before Omar releases it. No additional authorized spend." [S1:4]
- 3:14 PM Pradeep Tathineni: `GET /me`
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Received materials inspection, vendor return and resident schedule revision"

### Thu, Apr 1, 2027

- 9:47 AM Jae Porter: `GET /me`
- 9:55 AM Jae Porter: `GET /t/{org}/projects/{project:main}`
- 10:04 AM Jae Porter: `POST /t/{org}/projects/{project:main}/items` "Building D manager tablet loses access to maintenance calendar"
- 10:17 AM Jae Porter: `POST /t/{org}/projects/{project:main}/items/{item:tablet}/comments` "Can show you screen on site. Do not send instructions that need me to copy a code into another app while standing outside."
- 10:33 AM Pradeep Tathineni: `GET /me`
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tablet}/triage`
- 12:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tablet}/comments` "Jae reauthenticated through the calendar provider himself. Removing the obsolete sync profile restored read access. His personal calendar remains off the tab..."
- 12:44 PM Jae Porter: `POST /t/{org}/projects/{project:main}/items/{item:tablet}/comments` "Confirmed Tuesday's boiler appointment appears again. Changed a practice booking and checked it from the office desktop."
- 12:57 PM Jae Porter: `PATCH /t/{org}/projects/{project:main}/items/{item:tablet}`
- 4:47 PM Pradeep Tathineni: `GET /me`
- 4:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tablet calendar recovery, service inventory updates and monthly support review"

### Tue, Apr 6, 2027

- 9:46 AM Eli Navarro: Eli finishes the approved hallway mounting work with remaining parts. His replacement quote eliminates the returned items; manager witnesses the route and receives a $680 credit memo.
- 10:08 AM Cara Lin: `GET /me`
- 10:16 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:partsbuy}/comments`
- 10:32 AM Cara Lin: `POST /t/{org}/docs` "Navarro-final-receipt-credit-memo-redacted.txt" [S1:5]
- 10:33 AM Cara Lin: `POST /t/{org}/docs/{doc:receipt}/done?p={project:main}`
- 10:42 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:partsbuy}` [S1:4]
- 10:53 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:hall}/comments` "Route follows the clearance sketch. Eli reused the existing device; the repaired mount is secure. Laundry and hallway access remained available. Evening call..."
- 11:07 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:hall}`
- 11:39 AM Pradeep Tathineni: `GET /me`
- 11:44 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:receipt}/download?p={project:main}`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vendorevidence}/comments` "Quote $2,500 matches the original supplier bill; return memo $680 reconciles to $1,820 direct payment. Clearance slip and repair witness are present. Electri..." [S1:4]
- 4:49 PM Pradeep Tathineni: `GET /me`
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mount repair coordination, service verification and vendor receipt reconciliation"
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Extend manager support and recovery validation" [S1:4]
- 5:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Revised support pilot plus manager transition" [S1:4]
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Wed, Apr 7, 2027

- 6:13 PM Omar Finch: `GET /me`
- 6:21 PM Omar Finch: `GET /t/{org}/projects/{project:main}`
- 6:32 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:extension}/comments` "Authorize only the extra coordination and proving the managers own the process. Keep the renovation and cameras out. I need the May queue sample before signi..." [S1:4]
- 6:45 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:revised}/approve`
- 6:51 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:extension}/approve-change`
- 6:58 PM Omar Finch: `PATCH /t/{org}/projects/{project:main}`

### Thu, Apr 8, 2027

- 10:19 AM Pradeep Tathineni: `GET /me`
- 10:23 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:4]
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:progress}/issue`
- 11:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:extension}`
- 6:11 PM Omar Finch: `GET /me`
- 6:18 PM Omar Finch: `GET /t/{org}/projects/{project:main}`
- 6:29 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{invoice:progress}/comments` "Ledger totals make sense. I released the net $1,820 to Eli separately this morning. Need to spread this support invoice across two rent receipts, April 15 an..." [S1:4]

### Tue, Apr 13, 2027

- 9:35 AM Marta Ruiz: Marta calls after two evening video appointments completed from her usual chair. She still wants the office number on paper in case service drops.
- 9:54 AM Cara Lin: `GET /me`
- 10:01 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:video}/comments`
- 10:09 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:video}/comments` "Called both reporters. Marta completed two home visits and the radio listener heard a full broadcast. Each confirmed the shared outage was resolved; desk num..." [S1:5]
- 10:18 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:video}`
- 10:27 AM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:radio}`
- 11:16 AM Pradeep Tathineni: `GET /me`
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A/B common technology recovery retest"
- 4:53 PM Pradeep Tathineni: `GET /me`
- 5:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Resident callback verification, desk recovery retests and amended cap review"

### Thu, Apr 15, 2027

- 9:18 AM Omar Finch: Omar transfers $5,000 against the progress bill. Remaining $5,075 is scheduled next Thursday.
- 10:03 AM Pradeep Tathineni: `GET /me`
- 10:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:progress}/payments`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sample March and April service receipts against closure register" [S1:2]
- 3:32 PM Pradeep Tathineni: `GET /me`
- 3:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Service review protocol, manager sample selection and payment reconciliation"

### Tue, Apr 20, 2027

- 9:28 AM Rae Moss: `GET /me`
- 9:34 AM Rae Moss: `GET /t/{org}/projects/{project:main}`
- 9:48 AM Rae Moss: Nighttime voice message reported Building B lobby Wi-Fi unavailable. Cara acknowledged on arrival at 8:13; Rae entered the record when opening the desk. `POST /t/{org}/projects/{project:main}/items` "Lobby Wi-Fi unavailable after office closure" (workaround) Original voicemail receipt and next callback are recorded as text rather than timed escalation and acknowledgement.. [S1:2]
- 9:56 AM Rae Moss: `PATCH /t/{org}/projects/{project:main}/items/{item:lobby}`
- 10:09 AM Cara Lin: `GET /me`
- 10:15 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:lobby}/comments`
- 10:24 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:lobby}/comments` "Caretaker noticed Building B breaker had tripped. Len confirmed he can inspect after eleven. No manager reset. Residents directed to A lounge until clearance."
- 10:37 AM Pradeep Tathineni: `GET /me`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lobby}/triage`
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lobby}/comments` "Confirm building B safe to re-energize before a network test. If Cara leaves before recovery, Rae inherits update ownership and keeps the outage start timest..." [S1:2]
- 12:56 PM Len Park: Len clears the B circuit after inspection and replacement of a faulty power supply. He observes stable power and reports the clearance time to Cara.
- 1:17 PM Cara Lin: `GET /me`
- 1:28 PM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:lobby}/comments` "Electrical clearance 12:56. Lobby connection and office device checks passed at 1:12. Caretaker and two callers confirmed service. Rae told the residents who..." [S1:5]
- 1:38 PM Cara Lin: `PATCH /t/{org}/projects/{project:main}/items/{item:lobby}`
- 4:49 PM Pradeep Tathineni: `GET /me`
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "After-hours incident review, electrician coordination and service recovery"

### Thu, Apr 22, 2027

- 9:44 AM Omar Finch: Omar's second progress installment settles $5,075 as agreed.
- 10:09 AM Pradeep Tathineni: `GET /me`
- 10:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:progress}/payments`
- 10:39 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:deskbook}` "Receive phone, email or walk-in; record receipt, affected building and service. Keep resident details restricted. State owner and next callback. Critical rep..." [S1:2]
- 10:53 AM Pradeep Tathineni:  **(gap)** Route urgent tickets to the currently designated manager, enforce acknowledgement and next update, and alert the alternate if a shift ends with no response..
- 3:24 PM Pradeep Tathineni: `GET /me`
- 3:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Updated after-hours responsibility and manager fallback exercises"

### Tue, Apr 27, 2027

- 9:42 AM Jae Porter: `GET /me`
- 9:49 AM Jae Porter: `GET /t/{org}/projects/{project:main}/items/{item:boilerrisk}/comments`
- 10:05 AM Jae Porter: `POST /t/{org}/projects/{project:main}/items/{item:boilerrisk}/comments` "Boiler contractor can label the gateway but cannot release a wiring map until their supervisor reviews it. I added a physical tag not to disconnect the switch."
- 10:21 AM Pradeep Tathineni: `GET /me`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Independent manager escalation drill for shared boiler dependency"
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:boilerrisk}/comments` "The constraint stays active. Jae handled the practice scenario without touching power and used the external contact list. Wiring map is a named exception for..."
- 4:38 PM Pradeep Tathineni: `GET /me`
- 4:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Boiler dependency documentation, simulated failure response, alternate-manager drill"

### Tue, May 4, 2027

- 9:36 AM Rae Moss: `GET /me`
- 9:42 AM Rae Moss: `GET /t/{org}/projects/{project:main}/items/{item:sample}/comments`
- 9:55 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:sample}/comments` "Twenty consecutive desk records from February 11 through April 30: 18 confirmed, two awaiting evidence. One was marked complete in the carrier system; the ot..." [S1:3]
- 10:07 AM Rae Moss: `POST /t/{org}/docs` "support-sample-20-redacted.csv" [S1:2]
- 10:08 AM Rae Moss: `POST /t/{org}/docs/{doc:sample}/done?p={project:main}`
- 10:19 AM Pradeep Tathineni: `GET /me`
- 10:26 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:sample}/download?p={project:main}`
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:closuremetric}` [S1:2]
- 11:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ackmetric}` [S1:2]
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:sample}/comments` "Keep both missing witnesses in the denominator. Ask the laundry reporter to confirm device availability. Carrier-only closure stays unresolved unless the ser..." [S1:6]
- 4:42 PM Pradeep Tathineni: `GET /me`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Twenty-ticket receipt and acknowledgement sample, variance analysis"

### Tue, May 11, 2027

- 10:08 AM Rae Moss: `GET /me`
- 10:16 AM Rae Moss: `GET /t/{org}/projects/{project:main}/items/{item:sample}/comments`
- 10:29 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:sample}/comments` "Laundry reporter confirmed May 5 that the service worked again. The carrier record is a different circuit complaint from March with no reachable reporter. Re..." [S1:5]
- 10:41 AM Rae Moss: `PATCH /t/{org}/projects/{project:main}/items/{item:sample}`
- 11:03 AM Pradeep Tathineni: `GET /me`
- 11:13 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:closuremetric}` [S1:2]
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Acknowledge one unverified historical ticket and deferred C/D coverage" [S1:5]
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:49 PM Pradeep Tathineni: `GET /me`
- 5:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sample follow-up, exception register and witnessed service review"

### Tue, May 18, 2027

- 10:13 AM Pradeep Tathineni: `GET /me`
- 10:18 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Managers run the queue without engineer prompting" [S1:5]
- 10:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rae owns receipt index and resident response"
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cara and Jae own safe recovery and vendor dispatch"
- 11:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Omar owns review, vendor spend and exceptions" [S1:4]
- 4:53 PM Pradeep Tathineni: `GET /me`
- 5:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook walkthrough, handover materials and manager practice preparation"

### Tue, May 25, 2027

- 9:41 AM Cara Lin: `GET /me`
- 9:48 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:training}/comments`
- 10:02 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "Used the practice phone report and handed the caller a large-print receipt. I found Len's clearance and identified the safe route from the shared device sheet."
- 10:17 AM Jae Porter: `GET /me`
- 10:26 AM Jae Porter: `GET /t/{org}/projects/{project:main}/items/{item:training}/comments`
- 10:39 AM Jae Porter: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "Found boiler warning and desk number on my phone. Passed the urgent practice incident to Cara before my shift ended. Kept the equipment running."
- 10:56 AM Rae Moss: `GET /me`
- 11:05 AM Rae Moss: `GET /t/{org}/projects/{project:main}/items/{item:training}/comments`
- 11:23 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "Demonstrated the corrected timestamp in paper history and held the simulated vendor case open until verification. Reproduced the 19/20 sample independently." [S1:3]
- 11:39 AM Pradeep Tathineni: `GET /me`
- 11:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:training}`
- 12:04 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:deskhand}`
- 12:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:techhand}`
- 12:23 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:seed-check}` "Three managers demonstrated phone intake, protected source index, critical escalation, handoff and safe equipment recovery. A/B common service retest complet..." [S1:5]
- 4:42 PM Pradeep Tathineni: `GET /me`
- 4:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three manager witness drills, evidence review and handover corrections"

### Tue, Jun 8, 2027

- 10:23 AM Pradeep Tathineni: `GET /me`
- 10:31 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/docs` "Finch-manager-runbook-and-redacted-service-index.txt" [S1:5]
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:handover}/done?p={project:main}`
- 10:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:seed-written}` "Finch manager runbook and redacted service index are in Files. Contains intake and callback, vendor handoff and service proof, equipment and safety constrain..." [S1:5]
- 11:07 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sla}`
- 11:19 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vendorevidence}`
- 11:28 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:deskbook}`
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:discovery}`
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Manager review ready, consultative support ending"
- 3:58 PM Pradeep Tathineni: `GET /me`
- 4:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Final runbook, source index, acceptance review and labor reconciliation"
- 6:12 PM Omar Finch: `GET /me`
- 6:19 PM Omar Finch: `GET /t/{org}/docs/{doc:handover}/download?p={project:main}`
- 6:32 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:ownerhand}/comments` "Matched Eli's returned-item credit with the bank payment and Rae's service sample. I have the restricted source index offline. Monthly review is on my calend..." [S1:4]
- 6:43 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:exception}/comments` "Accepted the incomplete historical carrier record as unverified. Rae will follow up if the caller returns. C/D switch and renovations remain deferred pending..."
- 6:51 PM Omar Finch: `PATCH /t/{org}/projects/{project:main}/items/{item:exception}`

### Wed, Jun 9, 2027

- 10:17 AM Pradeep Tathineni: `GET /me`
- 10:24 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ownerhand}`
- 10:43 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mainrequest}`
- 10:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover` [S1:5]
- 11:15 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:28 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:final}` **(gap)** not recorded: invoice.updated.

### Wed, Jun 16, 2027

- 6:08 PM Omar Finch: `GET /me`
- 6:16 PM Omar Finch: `GET /t/{org}/projects/{project:main}`
- 6:28 PM Omar Finch: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:5]

### Thu, Jun 17, 2027

- 9:42 AM Pradeep Tathineni: `GET /me`
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Defect coverage and separate quarterly support offer"
- 6:13 PM Omar Finch: `GET /me`
- 6:22 PM Omar Finch: `GET /t/{org}/projects/{project:main}`
- 6:33 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Plan for a quarterly review after the summer rush. I will authorize each visit in its own work order. Keep defect support separate from that service."

### Thu, Jun 24, 2027

- 9:23 AM Omar Finch: Omar settles the final $8,385 by ACH on the scheduled Thursday batch. No additional supplier reimbursement is due to neon1.
- 10:11 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Support cost and service outcome review" [S1:4]

### Tue, Jun 29, 2027

- 10:14 AM Rae Moss: `GET /me`
- 10:24 AM Rae Moss: `GET /t/{org}/projects/{project:main}/items/{item:privacy}/comments`
- 10:38 AM Rae Moss: `POST /t/{org}/projects/{project:main}/items/{item:privacy}/comments` "Checked shared uploads against my index: the January lease screenshot was excluded before transfer. Resident details remain in our restricted records. No unk..." (workaround) Manual inventory review cannot certify scoped resident-data deletion or detect unknown copies..

### Fri, Jul 9, 2027

- 10:12 AM Cara Lin: `GET /me`
- 10:21 AM Cara Lin: `GET /t/{org}/projects/{project:main}/items/{item:care}/comments`
- 10:36 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "No defect report since acceptance. Queue still in use, including a phone request this morning. Please include battery condition and the carrier ticket refere..."
- 10:53 AM Pradeep Tathineni: `GET /me`
- 11:04 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:care}` "Defect window closed July 9 without reported defects. Quarterly $450 visit offered separately; owner requires new work order. Cara requests battery and ISP t..."

### Mon, Jul 12, 2027

- 11:18 AM Cara Lin: `GET /me`
- 11:26 AM Cara Lin: `GET /t/{org}/projects/{project:main}`
- 11:37 AM Cara Lin: `POST /t/{org}/projects/{project:main}/items` "Quote C/D coverage survey when boiler map arrives"
- 11:52 AM Pradeep Tathineni: `GET /me`
- 12:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:future}/triage`

### Mon, Aug 16, 2027

- 10:16 AM Pradeep Tathineni: `GET /me`
- 10:25 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:future}/comments` "Snooze review due now. Boiler contractor still holds the wiring map. Omar, should this remain pending or be reconsidered next budget cycle?"
- 6:21 PM Omar Finch: `GET /me`
- 6:29 PM Omar Finch: `GET /t/{org}/projects/{project:main}/items/{item:future}/comments`
- 6:42 PM Omar Finch: `POST /t/{org}/projects/{project:main}/items/{item:future}/comments` "Decline for this year. Keep the map dependency in the dated record. Put the survey back in next year's renovation budget if the boiler contractor cooperates."

### Tue, Aug 17, 2027

- 10:37 AM Pradeep Tathineni: `GET /me`
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:future}/triage`
- 10:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:future}`

### Wed, Sep 1, 2027

- 10:17 AM Pradeep Tathineni: `GET /me`
- 10:26 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:12 PM Omar Finch: `GET /me`
- 6:23 PM Omar Finch: `GET /t/{org}/export/history` **(gap)** not recorded: export.downloaded. [S1:5]
- 6:37 PM Omar Finch: `PATCH /t/{org}/projects/{project:main}`
