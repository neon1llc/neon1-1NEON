# SEC-E05: A benefits nonprofit has an outsider try its eligibility app, intranet and offices, then proves the fixes held

Harborlight Benefits Alliance (212 staff and 98 contract navigators at nine Ohio offices), security readiness, involved, established workflow, 2027-02-08 to 2027-07-06.

An Ohio benefits nonprofit must show its health-plan partner and a state foundation that an outsider has tried to reach household records. Pradeep runs a gray-box test of the eligibility app, the intranet and 43 addresses, plus a mail test of 325 mailboxes. A lockout fix fails its first retest, a security vendor blocks a test night, and one risk is accepted in writing. The funder gets its letter.

Replay: 304 events, 295 calls; 278 native, 7 workaround, 10 gap, 9 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Renata Okafor, Executive Director | admin | sponsor, decision_maker | At the statehouse or on the road Tuesday to Thursday; reads on her phone before 7:30 and after 8:30 in the evening; signs only what Priya has read. |
| Desmond Vaughn, Director of IT | admin | tech_contact | Desk at Columbus 7:30 to 4, Dayton on Thursdays. Three-person team. Never touches the eligibility app himself; Brightfield does. |
| Priya Raman, Privacy and Compliance Officer | editor | approver, stakeholder | On site Monday and Wednesday only. Owns the health-plan contract and decides what counts as a reportable incident. |
| Nadia Qureshi, Director of Client Services | editor | stakeholder | Runs the caseworkers; evening clinics Tuesday and Thursday at Cleveland and Dayton until 8. Wants nothing disruptive in the first two weeks of a month. |
| Tomasz Kowalczyk, Network Administrator | editor | tech_contact | Changes network gear only in the Tuesday 6 to 8 pm window unless Desmond signs an exception. Answers the phone faster than the page. |
| Joy Brandt, Finance Manager | editor | stakeholder | Pays vendors on Tuesdays and Fridays and will not pay without a purchase order number. |
| Ellis Whitaker, Lead developer, Brightfield Software | outside 1NEON | stakeholder | Builds and hosts the eligibility app. Wants five business days' notice for anything that touches production. |
| Harold Sims, Audit committee chair, board of directors | outside 1NEON | stakeholder | Retired controller. Signs by email or at the quarterly meeting. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons for planning; tests run after 8:30 pm Eastern, Sunday to Thursday. |

## Sources

- **S1** [ScienceSoft, client case study](https://www.scnsoft.com/case-studies/gray-box-pentesting-for-a-us-nonprofit-supporting-7-million-households) (mid)
  1. "has supported over 7 million households in need of healthcare, food, and shelter."
  2. "verify the security of the personal health information (PHI) and personally identifiable information (PII)"
  3. "enlisted ScienceSoft to test the security of its intranet and benefits eligibility app."
  4. "started the vulnerability assessment with automated scanning of the target public-facing app and private network."
  5. "security testing of 30+ IP addresses, 3 URLs, and 325 email addresses"
  6. "In ten days, ScienceSoft performed security testing of 30+ IP addresses"
  7. "detailing the identified vulnerabilities, their potential impact, and actionable remediation guidelines."
  8. "the Customer enhanced the protection of its beneficiaries' PHI and PII, which our pentesters confirmed during a retest."

## Log

### Mon, Feb 8, 2027

- 4:41 PM Renata Okafor: Renata emails neon1 after the audit committee: the health-plan partner's renewal and a state foundation grant both ask for proof that an outsider has tried to reach household records. [S1:1]
- 5:09 PM Pradeep Tathineni: `GET /me`
- 5:21 PM Pradeep Tathineni: `POST /orgs` "Harborlight Benefits Alliance"
- 5:27 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects` "Outside test of the eligibility app, the intranet and the offices" [S1:3]
- 5:49 PM Pradeep Tathineni: Pradeep marks the project as holding personal and health information before anyone is invited to open it. `PATCH /t/{org}/projects/{project:main}` [S1:2]
- 5:56 PM Pradeep Tathineni: `POST /t/{org}/chat` "Renata, Desmond: I read your note and set up a project for this. Nothing about households goes on it, only descriptions of systems. When you are ready, tell ..."

### Tue, Feb 9, 2027

- 7:31 AM Renata Okafor: `GET /me`
- 7:33 AM Renata Okafor: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 7:58 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items` "Our health plan and our funder want proof that an outsider has tried to break into our systems" [S1:2]
- 8:06 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The foundation's letter says the report has to be in their hands by June 30. I have never bought one of these and I don't want to learn what it means from a ..." [S1:1]
- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage` [S1:3]
- 10:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How do nine offices and the data center reach each other and the internet?" [S1:4]
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who uses the eligibility app, from where, and who can change it?" [S1:3]

### Wed, Feb 10, 2027

- 7:42 AM Desmond Vaughn: `GET /me`
- 7:44 AM Desmond Vaughn: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:05 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:dnet}/comments` "Nine offices on Cardinal Managed Network's WAN, a firewall pair at Columbus, a Wi-Fi controller at every office. Tomasz has the switch list and I can have th..." [S1:4]
- 8:41 AM Desmond Vaughn: `POST /t/{org}/docs` "network-diagram-2027-01.pdf"
- 8:42 AM Desmond Vaughn: `POST /t/{org}/docs/{doc:diagram}/done?p={project:main}`
- 9:20 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:dapp}/comments` "The eligibility app is Brightfield Software's, hosted in their cloud. Ellis Whitaker is the only person who can change it, and he wants five business days' n..." [S1:3]
- 1:02 PM Priya Raman: `GET /me`
- 1:09 PM Priya Raman: `POST /t/{org}/docs` "healthplan-contract-section-9-security.pdf" [S1:2]
- 1:10 PM Priya Raman: `POST /t/{org}/docs/{doc:clause}/done?p={project:main}`
- 1:31 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Section 9 says we test every system that stores or processes member information, once a year, by an independent party. Last year we sent Desmond's own scan a..." [S1:2]

### Thu, Feb 11, 2027

- 9:11 AM Tomasz Kowalczyk: `GET /me`
- 9:18 AM Tomasz Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:dnet}/comments` "I count 9 firewalls, 14 switches, 9 Wi-Fi controllers, a print server at Toledo and a backup box at Dayton. I change gear only Tuesdays 6 to 8 pm, so anythin..." [S1:4]
- 9:52 AM Desmond Vaughn: `PATCH /t/{org}/projects/{project:main}/items/{item:scope}` "Eligibility app (apply.harborlightbenefits.org and the public screener, hosted by Brightfield). Staff intranet 'The Lantern' on a Windows Server in the Colum..." [S1:5]
- 10:26 AM Nadia Qureshi: `GET /me`
- 10:31 AM Nadia Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:dapp}/comments` "About 190 caseworkers and navigators work in the app all day, and the public screener sits on our website. The first two weeks of a month are renewals, and C..." [S1:3]
- 4:14 PM Pradeep Tathineni: `GET /me`
- 4:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read health-plan clause, foundation letter and Desmond's diagram; wrote up questions"

### Fri, Feb 12, 2027

- 5:05 PM Priya Raman: On a 45-minute call Pradeep explains gray-box testing: Harborlight gives him caseworker-style logins and he tries to read what those logins should not reach. Priya asks what he will see. [S1:2]
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No household record is opened, copied, or kept" [S1:2]
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A test login shows the tester a real household" [S1:2]
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Testing runs after 8:30 pm Eastern, Sunday to Thursday, and never in the first two weeks of a month" [S1:6]

### Wed, Feb 17, 2027

- 8:02 AM Priya Raman: `GET /me`
- 8:07 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:phi}/comments` "I want this inside the agreement and not only on this page. If a record appears by accident you stop and call me that day, and I decide whether it is reporta..." [S1:2]
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:phi}/comments` "Agreed on all three. Screenshots show the address bar and the status code, a page with a name gets described in words, and I log the time and not the record."

### Thu, Feb 18, 2027

- 9:55 AM Desmond Vaughn: `GET /me`
- 10:02 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:dnet}/comments` "Cardinal runs our firewalls and will read your scans as an attack. They want your source address and the test nights in writing and take two business days to..." [S1:4]
- 4:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which of the 325 mailboxes can be tested, and which must be left out?" [S1:5]

### Fri, Feb 19, 2027

- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Passive footprint of harborlightbenefits.org: DNS names, certificates, the three public sites and the carriers' address blocks" [S1:6]
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dnet}/comments` "The footprint finds 45 public addresses against the 34 on Desmond's list. Eleven are at Toledo and Akron and came with the 2025 office moves. I would rather ..." [S1:6]

### Mon, Feb 22, 2027

- 2:32 PM Pradeep Tathineni: `GET /me`
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Outside look only: the three sites and the 34 listed addresses" [S1:4]
- 3:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gray-box test of the app, the intranet and the offices, a mail test of 325 mailboxes, and a retest" [S1:7]
- 3:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Everything in the gray-box test, plus a retest every quarter for a year"
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Feb 23, 2027

- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "The proposal with three options is up. The middle one is fixed at $16,800 with 30 percent down, and the eleven extra addresses my footprint found are not in ..."

### Wed, Feb 24, 2027

- 1:08 PM Priya Raman: `GET /me`
- 1:12 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "I like the quarterly retests on paper, but the foundation asks for one test and the plan asks for one a year. Can the three extra retests stay a separate dec..."
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "Yes. The middle option stands alone, and the quarterly retests can be priced again in May from the same $1,700 once you know how many findings come back."

### Thu, Feb 25, 2027

- 8:40 PM Renata Okafor: `GET /me`
- 8:46 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Our board sends anything over $15,000 to Harold's audit committee, and the next meeting is March 3. I would rather he hears this from me with a price than re..."

### Fri, Feb 26, 2027

- 8:25 AM Desmond Vaughn: `GET /me`
- 8:31 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The 325 is every address on our mail system: 212 staff, 98 navigators and 15 shared inboxes. I will have to tell our mail filter to let your sending host thr..." [S1:5]
- 2:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Please allow the host on the day I name, and keep the allow rule's end date at the end of that week. I will tell you the sending address a day before."

### Mon, Mar 1, 2027

- 10:18 AM Nadia Qureshi: `GET /me`
- 10:24 AM Nadia Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:dmail}/comments` "Run the mail test on a Wednesday morning after the renewal rush, and please do not report names. If a navigator clicks, I would rather coach the office than ..." [S1:5]

### Wed, Mar 3, 2027

- 6:14 PM Harold Sims: The audit committee approves up to $16,800 for the test. Harold asks that the report reach him before the full board and that any risk left open is signed for by the Executive Director.

### Thu, Mar 4, 2027

- 7:21 AM Renata Okafor: `GET /me`
- 7:24 AM Renata Okafor: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 7:41 AM Renata Okafor: `POST /t/{org}/agreement/sign`
- 7:47 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 2:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Permission and set-up"
- 2:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Testing"
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Report and fixes"
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Retest and letter"
- 3:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Findings report" [S1:7]
- 3:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Retest letter for the funder and the health plan" [S1:8]
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Harborlight's written authorization to test the listed systems"
- 3:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Business associate agreement between Harborlight and neon1" [S1:2]
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Brightfield's written permission to test the hosted eligibility app" (workaround) A sign-off can be assigned only to a member, so Ellis's written yes is recorded as a blocked item that Desmond updates..
- 3:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Five test logins in a dummy Test Office, with fake households"
- 4:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Let Pradeep's source address through Cardinal's firewalls on the test nights"

### Fri, Mar 5, 2027

- 9:10 AM Joy Brandt: `GET /me`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 9:36 AM Joy Brandt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I can't pay the $5,040 deposit without a purchase order number, and the grants desk only cuts those on Wednesdays. Renata, can you ask for one on the 10th?"

### Tue, Mar 9, 2027

- 8:55 AM Renata Okafor: `GET /me`
- 9:03 AM Renata Okafor: `POST /t/{org}/docs` "harborlight-authorization-to-test-signed.pdf"
- 9:04 AM Renata Okafor: `POST /t/{org}/docs/{doc:authsig}/done?p={project:main}`
- 9:11 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:auth}/comments` "Signed on the train and scanned at the station. The two phone numbers for stopping the test are Desmond's cell and Tomasz's cell, and both of them know."
- 2:02 PM Pradeep Tathineni: `GET /me`
- 2:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:auth}`

### Wed, Mar 10, 2027

- 12:44 PM Priya Raman: `GET /me`
- 12:52 PM Priya Raman: `POST /t/{org}/docs` "neon1-business-associate-agreement-signed.pdf" [S1:2]
- 12:53 PM Priya Raman: `POST /t/{org}/docs/{doc:baa}/done?p={project:main}`
- 1:01 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:baa}/comments` "Counsel changed one line: neon1 reports an accidental sighting of a record within 24 hours and not 72. Signed, and it is the same copy the health plan will see." [S1:2]
- 1:30 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:baa}/comments` "One more thing so nobody wonders later: the report is for Renata, Desmond, Harold and me. Nadia and Joy do not need the steps that showed a way in." (workaround) Priya wants the report visible to four named people only, but everything attached to a project can be opened by every member..
- 2:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:baa}`

### Thu, Mar 11, 2027

- 12:48 PM Desmond Vaughn: `GET /me`
- 12:56 PM Ellis Whitaker: Ellis answers Desmond by email on the sixth business day: production tests only from 9 pm to 5 am, only the five Test Office logins, and a stop if the sign-in page slows past four seconds.
- 1:05 PM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:bf}/comments` "Ellis wrote back this morning. Nine to five at night, five Test Office logins only, and he watches the sign-in page and calls me if it takes more than four s..."
- 2:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:bf}`
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`

### Fri, Mar 12, 2027

- 9:30 AM Tomasz Kowalczyk: `GET /me`
- 9:36 AM Tomasz Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:cardinal}/comments` "Cardinal's change ticket is in for Pradeep's address, nights March 21 to 31. Their desk says it takes effect Friday at 5 and shows up in their dashboard as a..."
- 9:41 AM Tomasz Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:cardinal}`
- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/events` "Renata at the state association's conference, phone only"

### Mon, Mar 15, 2027

- 1:12 PM Joy Brandt: `GET /me`
- 1:18 PM Joy Brandt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Grants desk gave me PO 27-0316 for the deposit and I'm paying it tomorrow with the Tuesday run."
- 3:20 PM Pradeep Tathineni: Desmond's list of 34 and the footprint's 45 addresses still differ by eleven. Pradeep prices them as a change so nothing is added silently. `POST /t/{org}/projects/{project:main}/items` "Add the eleven Toledo and Akron addresses to the test" [S1:5]

### Tue, Mar 16, 2027

- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 1:48 PM Desmond Vaughn: `GET /me`
- 1:55 PM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Nine of the eleven are ours: Toledo's two lines and a modem, Akron's recorder, its guest Wi-Fi and the four phone gateways. The other two are the Toledo buil..." [S1:5]
- 4:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg1}` "Add the nine Toledo and Akron addresses Harborlight owns"
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mail test: three messages to 325 mailboxes on Wednesday morning" [S1:5]
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dmail}/comments` "Desmond, the sending host is mail.benefitscheck.net, one address. Please allow it for Wednesday and end the rule Friday evening. Nothing in the messages name..." [S1:5]
- 8:50 PM Renata Okafor: `GET /me`
- 8:56 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Toledo is the office we moved in 2025, and nobody asked what came with the old lines. Yes to the nine, and tell Desmond to ask the landlord who looks after his."
- 8:58 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Wed, Mar 17, 2027

- 9:36 AM Pradeep Tathineni: `GET /me`
- 9:41 AM Pradeep Tathineni: At 9:41 the first of three messages leaves for all 325 mailboxes. Mail systems at nine offices start receiving, or not. `POST /t/{org}/projects/{project:main}/items/{item:mailtest}/comments` "First wave sent at 9:41 to all 325. I am watching the delivery log and the fake page's counter from my desk until noon." [S1:5]
- 9:54 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:mailtest}/comments` "Our filter quarantined 187 of them in the first five minutes. I typed the allow rule under .com and not .net, so it did nothing. Releasing the 187 now."
- 11:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mailtest}/comments` "The 187 arrived at 11:20, so their clock starts then. I count the 138 that got through at 9:41 from 9:41, and I will note the 100-minute difference in the re..." [S1:5]
- 3:02 PM Nadia Qureshi: `GET /me`
- 3:08 PM Nadia Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:mailtest}/comments` "Cleveland's front desk forwarded the password reset to me at 1:15 asking if it was real, so someone is paying attention. Please tell me by office on Friday, ..."
- 5:30 PM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:logins}/comments` "Ellis made two dummy offices, Test Office North and Test Office South, with seven invented households each. Five logins are live and I read the passwords to ..."
- 5:33 PM Desmond Vaughn: `PATCH /t/{org}/projects/{project:main}/items/{item:logins}`

### Fri, Mar 19, 2027

- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mailtest}/comments` "Closed at 11:30 this morning. Of 325 mailboxes, 73 clicked the link, 24 typed a password into the fake page and 11 told the help desk. Cleveland and Dayton w..." [S1:5]
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "High: 24 people typed a password into a fake sign-in page" (workaround) A finding needs a severity, the system it affects and its retest state, but a risk item holds only likelihood, impact and mitigation, so the grade is typed into the title.. [S1:7]
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mail test: three messages, the quarantine and release, delivery log and counter, the count by office"
- 1:20 PM Priya Raman: `GET /me`
- 1:27 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:fmail}/comments` "Two of the 24 are in the Lantern's admin group, so I am treating this as a live exposure and not a training exercise. Desmond reset all 24 this morning at ten."

### Sun, Mar 21, 2027

- 8:41 PM Pradeep Tathineni: Sunday night, 8:41: the first night of testing. Pradeep's scanner starts on the 34 listed addresses and the nine new ones. `GET /me` [S1:4]
- 10:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Night one: automated scanning of 43 public addresses and the three sites, ports and services listed" [S1:6]

### Mon, Mar 22, 2027

- 9:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cardinal}/comments` "Cardinal's intrusion prevention blocked my address at 9:41 tonight and the scan stopped. Desmond got their night desk to lift it at 10:25. I lost 44 minutes ..." [S1:6]
- 10:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Night two: the rest of the public addresses, delayed by Cardinal's block, then the screener's public pages" [S1:6]

### Tue, Mar 23, 2027

- 8:40 AM Tomasz Kowalczyk: `GET /me`
- 8:47 AM Tomasz Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:cardinal}/comments` "Their night desk said our allow rule covers the firewall and not the intrusion-prevention box behind it, which sits under a second ticket. I opened that tick..."
- 9:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "High: the eligibility app's sign-in accepts unlimited password guesses" (workaround) The fix belongs to Brightfield, who has no sign-in, so Desmond owns the item and forwards the text by email.. [S1:4]
- 10:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Night three: the eligibility app's sign-in page, the guess test and its logs"

### Wed, Mar 24, 2027

- 9:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "High: the Dayton office switch answers the Cisco Smart Install port with no password" (workaround) The report grades findings High, Medium and Low, and the grade lives only in the title.. [S1:4]
- 9:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Night four: the Dayton and Columbus switches, Wi-Fi controllers and management ports; phoned Desmond at 10:10 about address 31"

### Thu, Mar 25, 2027

- 8:05 AM Desmond Vaughn: `GET /me`
- 8:11 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:fsmart}/comments` "Pradeep phoned last night and I am at Dayton this morning. I signed an exception so Tomasz can do it before Tuesday, and he is on the way to the closet now."
- 11:44 AM Tomasz Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:fsmart}/comments` "Smart Install is off on the Dayton switch, and I checked the other thirteen. Two more Columbus switches had it on, with the port blocked at the firewall. Tho..."
- 9:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "High: a caseworker login in one office opens a household in another by changing a number in the address" [S1:4]
- 9:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Night five: the eligibility app with the five logins, North against South and supervisor against caseworker; re-checked address 31 from outside"
- 9:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fsmart}` [S1:4]

### Sun, Mar 28, 2027

- 9:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "High: any signed-in staff member can list the caseload-exports folder on the intranet" [S1:4]
- 9:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Medium: the intranet runs on a Windows Server version Microsoft stopped updating in 2023" [S1:3]
- 9:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Night six: Lantern with the test supervisor login, file share folder list, server patch level"

### Mon, Mar 29, 2027

- 8:50 AM Priya Raman: `GET /me`
- 9:02 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:fshare}/comments` "I opened the folder this morning with my own login and I am not comfortable with who can see it. I decided it is not a reportable incident because every pers..." [S1:2]
- 9:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Medium: the Toledo print server still has its maker's starter login" [S1:4]
- 9:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Night seven: the test VPN login, Toledo's and Akron's inside networks, printers and phone gateways"

### Tue, Mar 30, 2027

- 9:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Low: the app's session cookie lacks two protections, and the load balancer still offers TLS 1.0" [S1:4]
- 9:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Night eight: app session handling, encryption settings and the screener's public forms"

### Wed, Mar 31, 2027

- 10:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Night nine: every closed port and the nine added addresses checked a second time, then Cardinal's rule ended" [S1:6]
- 10:18 PM Pradeep Tathineni: The nine test nights over eleven calendar days are done: forty-three addresses, three sites and 325 mailboxes. Pradeep's source address drops out of Cardinal's allow list at midnight. `POST /t/{org}/projects/{project:main}/items` "Testing is done, status March 31" [S1:6]

### Thu, Apr 1, 2027

- 1:50 PM Pradeep Tathineni: `GET /me`
- 1:55 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 2:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:metric}` "Five high findings from the test: the fake sign-in page, Dayton's Smart Install port, the app's unlimited guesses, the household number in the address and th..." [S1:7]

### Mon, Apr 5, 2027

- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Report: ordering the eight findings, writing each one's impact and the fix, and collecting the evidence" [S1:7]

### Tue, Apr 6, 2027

- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Report: summary page, reading order for Priya and Desmond, and the table of fixes by owner"
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/docs` "harborlight-gray-box-test-report-2027-04-06.pdf" [S1:7]
- 4:07 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rep1}/done?p={project:main}`
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Priya's written yes that the report is complete and safe to hand to the health plan"

### Wed, Apr 7, 2027

- 9:20 AM Priya Raman: `GET /me`
- 9:26 AM Priya Raman: `GET /t/{org}/docs/{doc:rep1}/download?p={project:main}`
- 9:58 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:repsign}/comments` "Page 14 shows the folder path on the Lantern with two supervisors' full names in it, and page 22 prints one of the Test Office usernames beside a real office..." [S1:7]
- 3:02 PM Pradeep Tathineni: `GET /me`
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:repsign}/comments` "My mistake on both pages. I am replacing the names with 'Supervisor A' and 'Supervisor B' and the username with 'Login 3', and I will send a new copy this af..."
- 3:18 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:rep1}?p={project:main}`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/docs` "harborlight-gray-box-test-report-2027-04-07-v2.pdf" (workaround) The report holds exploit steps, but anyone invited to the project can open it; Priya asked for four named people.. [S1:7]
- 4:42 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rep2}/done?p={project:main}`
- 5:10 PM Priya Raman: `GET /t/{org}/docs/{doc:rep2}/download?p={project:main}`
- 5:21 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:repsign}/comments` "The second copy is clean on those two pages and I went through the screenshots again. I will say yes here on Monday, after I have seen Desmond's side."

### Thu, Apr 8, 2027

- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Report corrections: two pages redone, re-exported, and the first copy withdrawn"

### Fri, Apr 9, 2027

- 9:35 AM Renata Okafor: `GET /me`
- 9:41 AM Renata Okafor: `GET /t/{org}/docs/{doc:rep2}/download?p={project:main}`
- 2:00 PM Desmond Vaughn: In a one-hour video call Pradeep walks Renata, Priya, Desmond and Tomasz through the five high findings. Desmond explains the household-number finding to Renata with a library card. [S1:7]
- 3:25 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:repsign}/comments` "I read it twice. The one I did not understand was the household number in the address, until Desmond said it is like a library card that opens every shelf. I..."
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Report delivered April 9: eight findings, each with an owner and a date" [S1:7]

### Mon, Apr 12, 2027

- 8:48 AM Desmond Vaughn: `GET /me`
- 9:02 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:fshare}/comments` "Narrowed the folder to the nine office supervisors and Priya at 10:20. Priya agreed that 52 of the 61 exports were past a month and I deleted them. Nine stay..."
- 9:05 AM Desmond Vaughn: `PATCH /t/{org}/projects/{project:main}/items/{item:fshare}`
- 9:20 AM Priya Raman: `GET /me`
- 9:25 AM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:repsign}/comments` "Yes. The report is complete, nothing in it identifies a client or a staff member, and Harold may have it. I am keeping the first version's deletion in the re..."
- 1:35 PM Harold Sims: Harold reads the report at his kitchen table and phones Renata: the server finding needs her signature and an end date, and he wants the retest letter on his desk before the June 24 board meeting.
- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:repsign}`
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Renata's written acceptance of the intranet server's age until September 30" (workaround) A risk accepted in writing is a sign-off with no expiry, and Harold, who is not a member, can countersign only by email.. [S1:7]

### Tue, Apr 13, 2027

- 6:12 PM Tomasz Kowalczyk: `GET /me`
- 6:58 PM Tomasz Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:fprint}/comments` "Tonight's window: the Toledo print server has its own login now and the scan-to-folder queue is off. I checked the other eight offices and two more printers ..."
- 7:01 PM Tomasz Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:fprint}`
- 8:35 PM Renata Okafor: `GET /me`
- 8:44 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:accos}/comments` "I, Renata Okafor, accept that the Lantern's server stays unpatched until September 30, 2027, on the condition that its second sign-in step is on before April..."
- 8:46 PM Renata Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:accos}`

### Thu, Apr 15, 2027

- 10:20 AM Desmond Vaughn: `GET /me`
- 10:26 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "I sent Ellis the guess numbers and the household-number steps yesterday, with the report's two pages. He has a release Tuesday the 20th at 9 pm for the locko..."
- 10:30 AM Desmond Vaughn: `PATCH /t/{org}/projects/{project:main}/items/{item:flock}`

### Mon, Apr 19, 2027

- 12:05 PM Nadia Qureshi: `GET /me`
- 12:12 PM Nadia Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:fmail}/comments` "Cleveland on the 21st, Dayton on the 22nd, the other seven offices the week after, 20 minutes at the start of each Monday team meeting. Pradeep sent me the t..."
- 1:30 PM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:fmail}/comments` "The second sign-in step on mail went live at noon for everyone, and the Lantern's went live Friday. Eleven people rang me before lunch because the code app w..."

### Tue, Apr 20, 2027

- 9:10 PM Ellis Whitaker: At 9 pm Ellis releases the lockout, the cookie flags and the encryption change. The lockout counts wrong tries per internet address, and all nine offices leave through two addresses.

### Wed, Apr 21, 2027

- 8:58 AM Nadia Qureshi: `GET /me`
- 9:02 AM Nadia Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "Columbus caseworkers have been locked out of the app since about 8:40 and Cleveland has started to join them. Fourteen people can't open a household and I ha..."
- 9:09 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "I called Ellis at 8:55. He raised the limit to 50 at 9:30, which freed most offices, but 12 people at Columbus are still locked. He says he can count per acc..."
- 11:44 AM Nadia Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "Back at 11:45. Thirty-one caseworkers lost about three hours and two walk-in clients were given appointments for Friday. Please never let that happen on a We..."
- 1:20 PM Priya Raman: `GET /me`
- 1:27 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "No one saw another person's record, so this is an outage and not an incident. I am writing it into the incident log as an outage anyway, because the health p..." [S1:2]
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "No test ran against the app last night; that was the fix going live on production without a rehearsal. I have asked Desmond to tell Ellis that the next relea..."
- 8:40 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "I do not blame the test. Brightfield shipped a fix on a work night without warning Nadia, and that is going into our next call with them."

### Thu, Apr 22, 2027

- 10:40 AM Pradeep Tathineni: `GET /me`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every fixed finding tried again from outside and with the five test logins" [S1:8]

### Mon, Apr 26, 2027

- 9:02 AM Pradeep Tathineni: `GET /me`
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "Retest, April 26. Five wrong guesses on one account now locks it. I then tried one wrong guess on each of 40 accounts in three minutes, changing a request he..." [S1:8]
- 9:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chkretest}/comments` "Night one of the retest: the printers, the caseload folder with a supervisor login and a caseworker login, the cookie flags and the Lantern's second step all..." [S1:8]
- 9:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fprint}`
- 9:23 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fshare}`
- 9:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fcookie}`
- 9:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest night one: printers, caseload folder, cookie flags, Lantern second step, lockout spray"

### Tue, Apr 27, 2027

- 9:20 AM Desmond Vaughn: `GET /me`
- 9:28 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "Ellis read the spray result and agrees the counter trusts a header the browser sets. Tonight's release drops it and adds the office check on the household pa..."

### Wed, Apr 28, 2027

- 9:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:flock}/comments` "Retest, April 28. The same spray of 40 accounts is stopped after the third request each time, headers changed or not, and a real wrong password on one accoun..." [S1:8]
- 9:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fidor}/comments` "Retest, April 28. Changing the household number on the household page now shows an error from every office's login. The printable summary page, which has its..." [S1:8]
- 10:01 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:flock}`
- 10:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest night two: the lockout again, then the household number from each of the five logins, summary page included"

### Thu, Apr 29, 2027

- 8:50 AM Desmond Vaughn: `GET /me`
- 8:58 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:fidor}/comments` "Sent Ellis the summary page's address. He says printing was a separate piece of code written in 2023 that never got the office check. It goes in the May 4 re..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A third night to retest the household number after the summary page was missed"
- 8:45 PM Renata Okafor: `GET /me`
- 8:51 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "It is a small price for being sure the library card is gone. Approved, but please add the line to the same invoice and tell Joy it needs its own purchase order."
- 8:52 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Mon, May 3, 2027

- 10:15 AM Joy Brandt: `GET /me`
- 10:21 AM Joy Brandt: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Renata asked for a PO for the $420 and the grants desk has a backlog. I will have it by the 12th, and I would rather pay it on its own than hold the whole fi..."

### Tue, May 4, 2027

- 9:20 PM Ellis Whitaker: Ellis puts the printing fix on Test Office at 5:30 on Tuesday and on production at 9, after telling Nadia's supervisors by noon.

### Wed, May 5, 2027

- 9:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fidor}/comments` "Retest, May 5. The household page and the printable summary both refuse a household from the other dummy office, from all five logins. I also tried the expor..." [S1:8]
- 9:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fidor}`
- 9:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest night three: the household number from five logins across household, summary, export and search"

### Thu, May 6, 2027

- 10:08 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:metric}` [S1:8]
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkretest}`

### Mon, May 10, 2027

- 12:20 PM Nadia Qureshi: `GET /me`
- 12:26 PM Nadia Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:fmail}/comments` "All nine offices have had the 20 minutes. 298 of the 310 people with a slot came, and Akron's make-up is tomorrow. Cleveland's front desk asked if they could..." [S1:5]

### Wed, May 12, 2027

- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second mail test: two messages to the same 325 mailboxes on Wednesday May 19"
- 2:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dmail}/comments` "Desmond, same host as March: mail.benefitscheck.net, for Wednesday the 19th only. Please read the domain back to me before you save the rule."
- 2:31 PM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:dmail}/comments` "benefitscheck dot net, typed twice, and I sent myself a test from it. It lands in my inbox."

### Wed, May 19, 2027

- 9:35 AM Pradeep Tathineni: `GET /me`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mailtest2}/comments` "Sent at 9:35. All 325 delivered within nine minutes this time and nothing was quarantined." [S1:5]
- 1:35 PM Priya Raman: `GET /me`
- 1:41 PM Priya Raman: `POST /t/{org}/projects/{project:main}/items/{item:mailtest2}/comments` "Four of the six reports reached me before lunch, which means people are using the report button and not just the help desk phone."
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mailtest2}/comments` "Closed at 4. 31 clicked (10 percent, down from 22), 6 typed a password (down from 24) and 22 reported it (up from 11). Two of the six are navigators who were..." [S1:8]
- 4:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mailtest2}`
- 4:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:fmail}`
- 4:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:metric}` [S1:8]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second mail test: two messages, delivery check, the count by office against March"

### Thu, May 20, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retest letter for the funder and the health plan, the evidence folder and the open risk's wording" [S1:8]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/docs` "harborlight-retest-letter-2027-05-20.pdf" [S1:8]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:letter}/done?p={project:main}`
- 10:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:retest}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keeping the fixes fixed: what Desmond sends Ellis and Tomasz before any change"
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Free re-checks and questions through June 23, then $140 an hour"
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` [S1:7]

### Fri, May 21, 2027

- 8:50 AM Desmond Vaughn: `GET /me`
- 8:52 AM Desmond Vaughn: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:05 AM Desmond Vaughn: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 9:18 AM Desmond Vaughn: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:29 AM Desmond Vaughn: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 11:02 AM Nadia Qureshi: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:10 AM Nadia Qureshi: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`

### Mon, May 24, 2027

- 9:06 AM Priya Raman: `GET /me`
- 9:09 AM Priya Raman: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:41 AM Priya Raman: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 10:30 AM Tomasz Kowalczyk: `GET /me`
- 10:33 AM Tomasz Kowalczyk: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:47 AM Tomasz Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 11:02 AM Desmond Vaughn: `GET /me`
- 11:04 AM Desmond Vaughn: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:12 AM Desmond Vaughn: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 3:08 PM Pradeep Tathineni: `GET /me`
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover` [S1:8]
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Wed, May 26, 2027

- 7:20 AM Renata Okafor: `GET /me`
- 7:34 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:8]

### Tue, Jun 1, 2027

- 10:05 AM Joy Brandt: `GET /me`
- 10:10 AM Joy Brandt: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "The grants desk lost my request for the $420 purchase order. $13,020 goes out in today's run, and I will pay the last $420 the day I have the number."

### Wed, Jun 2, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Wed, Jun 9, 2027

- 10:00 AM 1NEON: `JOB overdue`
- 11:22 AM Joy Brandt: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "PO 27-0454 came this morning for the $420. It goes out in Friday's run."

### Thu, Jun 10, 2027

- 8:40 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The health plan's auditor accepted the letter on June 8 and the foundation wrote today that the grant condition is met. Harold wants to know what next year's..."

### Mon, Jun 14, 2027

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Mon, Jun 21, 2027

- 8:48 AM Desmond Vaughn: `GET /me`
- 8:56 AM Desmond Vaughn: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Ellis shipped a new sign-in page on the 15th. I ran the household number, the 40-account spray and the printable summary with the five logins from the runboo..."
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "That is the runbook's quarterly check done by you, and it is the first one on the record. Nothing for me to bill, and the free period ends Wednesday with no ..."

### Thu, Jun 24, 2027

- 7:45 PM Harold Sims: At the June board meeting Harold reads the retest letter aloud and the minutes record the server risk with its September 30 end date. The board asks Renata to buy one more retest in September.

### Tue, Jul 6, 2027

- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ask}`
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:08 AM Renata Okafor: `GET /me`
- 11:14 AM Renata Okafor: `POST /t/{org}/neon1/remove`
