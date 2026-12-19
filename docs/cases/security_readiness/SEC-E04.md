# SEC-E04: A forged vendor invoice costs a housing nonprofit $37,400: mail, patching, backup and training follow

Tidewell Housing Alliance (41 staff, remote in 14 states, 12 board members), security readiness, involved, core workflow, 2027-03-02 to 2027-10-29.

A national housing nonprofit pays $48,600 to a forged bank-change email; $11,200 comes back. Its fractional CFO calls Pradeep. After a wait for the board's executive committee, a fixed-price plan covers mail filtering, a second pair of eyes on payment changes, patching, tested backups and phishing training. The old IT provider holds the keys and slows every step, a mail rule breaks donor receipts, and a ceiling forces a second vote.

Replay: 350 events, 335 calls; 328 native, 2 workaround, 6 gap, 14 outside 1NEON; 11 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Raymond Albright, Fractional CFO | admin | sponsor | Contract CFO for three nonprofits; at Tidewell Tuesdays and Thursdays, remote from Dayton otherwise. Writes from his phone in short sentences. |
| Gwen Okafor, Executive Director | admin | decision_maker | Travels to affiliates about two weeks a month. Reads on her phone, wants dollars and one-line answers. Signs up to $10,000 on her own. |
| Tasha Brennan, Accounts Payable Specialist | editor | stakeholder | At HQ Monday to Friday, 8:30 to 4:30, on a Windows desktop. Released the forged payment. Careful, apologetic, runs the payment batch on Fridays. |
| Hector Villanueva, Operations Coordinator | editor | tech_contact | Full time at HQ, also runs facilities. No IT training; he is who staff call about computers, then he rings Brightline. Replies within the hour. |
| Lionel Pryce, Board Treasurer (volunteer) | viewer | observer | Evenings from a tablet at home. Chairs the executive committee's money questions; the committee meets by phone the first Wednesday of each month at 7 pm. |
| Curtis Doyle, Account manager, Brightline Managed IT | outside 1NEON | stakeholder | Tidewell's current IT provider. Holds the Microsoft admin role and the domain login. Answers in days, not hours. |
| Naomi Feld, Fraud specialist, Lakeshore Savings Bank | outside 1NEON | stakeholder | Handles the recall of the forged payment; calls Raymond, never signs in. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons at his desk; on site at Columbus for the assessment. |

## Sources

- **S1** [Macro Technology Group, case study](https://macrotg.com/case-studies/how-a-national-nonprofit-strengthened-its-defenses-after-a-costly-email-scam/) (small)
  1. "a malicious email slipped through the organization’s basic Microsoft filtering"
  2. "The nonprofit’s fractional CFO, familiar with Macro through another client, reached out."
  3. "Macro began with an on-site assessment"
  4. "Advanced email filtering to stop malicious, spoofed, and socially engineered messages."
  5. "Centralized patch management with real-time monitoring."
  6. "Cloud backup solutions to protect critical data."
  7. "Macro implemented security awareness training featuring phishing simulations."
  8. "roughly 90% of incoming email is now safely filtered as spam."
  9. "Since partnering with Macro in 2021, the organization has not experienced a single cybersecurity incident."

## Log

### Tue, Mar 2, 2027

- 10:42 AM Raymond Albright: Raymond Albright, Tidewell's fractional CFO, writes to Pradeep from his phone: a forged invoice was paid two weeks ago, and he knows neon1 from another nonprofit he serves. [S1:2]
- 2:19 PM Pradeep Tathineni: `GET /me`
- 2:26 PM Pradeep Tathineni: `POST /orgs` "Tidewell Housing Alliance"
- 2:34 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 2:49 PM Pradeep Tathineni: `POST /t/{org}/projects` "After the forged invoice: mail, patching, backup and training"
- 3:36 PM Raymond Albright: `GET /me`
- 3:38 PM Raymond Albright: `GET /t/{org}/projects/{project:tide}`
- 3:51 PM Raymond Albright: `POST /t/{org}/projects/{project:tide}/items` "A forged invoice thread got $48,600 paid. It must not happen again" [S1:1]
- 4:04 PM Raymond Albright: `POST /t/{org}/projects/{project:tide}/items/{item:ask}/comments` "Gwen is in Nashville this week and would rather read one page than ten. Our executive committee meets tomorrow night, and anything over $10,000 has to be vot..." [S1:2]
- 5:12 PM Pradeep Tathineni: `GET /me`
- 5:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:ask}/triage`
- 5:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:ask}/comments` "Thanks, Raymond. Tomorrow I'll tell you what I can and can't size without looking at your systems. Can Tasha put the whole email thread for the Feb 17 paymen..." **(gap)** no email to raymond.

### Wed, Mar 3, 2027

- 8:47 AM Gwen Okafor: `GET /me`
- 8:51 AM Gwen Okafor: `GET /t/{org}/projects/{project:tide}/items/{item:ask}/comments`
- 8:55 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:ask}/comments` "Raymond briefed me last night. Tasha did what the email and our process told her to do, and nobody is losing a job over this. Tonight I need one honest parag..."
- 10:15 AM Tasha Brennan: `GET /me`
- 10:21 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:ask}/comments` "It was Cardinal Print and Mail, $48,600 for the spring appeal mailing, paid by ACH on Feb 17. The email said their bank had changed and attached a new form. ..." [S1:1]
- 11:02 AM Hector Villanueva: `GET /me`
- 11:08 AM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:ask}/comments` "I'm who people call about computers, but all I do is reset passwords and ring Brightline. They run our Microsoft 365 and the laptops. Curtis told me email fi..." [S1:1]
- 1:30 PM Pradeep Tathineni: `GET /me`
- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "The Feb 12 to Feb 17 email thread and the new bank form"
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "How did the Feb 17 payment get from an email to the bank?"
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Anything over $10,000 goes to the board's executive committee, which meets the first Wednesday at 7 pm"
- 2:32 PM Tasha Brennan: `GET /me`
- 2:36 PM Tasha Brennan: `POST /t/{org}/docs` "cardinal-thread-feb12-to-feb17.pdf"
- 2:37 PM Tasha Brennan: `POST /t/{org}/docs/{doc:thread}/done?p={project:tide}`
- 2:41 PM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:thread}/comments` "It's all in the PDF, oldest at the bottom. The Feb 12 message from them is real and the Feb 16 one is not, but I honestly can't tell them apart by looking. T..."
- 9:05 PM Lionel Pryce: `GET /me`
- 9:14 PM Lionel Pryce: `POST /t/{org}/projects/{project:tide}/items/{item:limit}/comments` "The committee wants three things by April 7: what happened, what fixes it, what it costs. The board would rather vote once on a whole plan than keep voting o..."

### Thu, Mar 4, 2027

- 9:35 AM Raymond Albright: `GET /me`
- 9:41 AM Raymond Albright: `POST /t/{org}/projects/{project:tide}/items/{item:disc}/comments` "Naomi Feld at Lakeshore says $11,200 is frozen at the receiving bank and may come back. The rest left that account within a day. They've filed the fraud clai..."
- 10:32 AM Pradeep Tathineni: Pradeep, Raymond and Hector talk for 45 minutes: Brightline runs the laptops and Microsoft, and Hector finds Tidewell has no admin login of its own.
- 12:20 PM Pradeep Tathineni: `GET /me`
- 12:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Microsoft 365 tenant, 46 mailboxes" [S1:1]
- 12:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "ap@ mailbox, QuickBooks Online, Friday ACH batch"
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Brightline Managed IT: help line, laptop management, the Microsoft admin role"
- 12:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Laptops and desktops"
- 12:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Backups: what exists today"
- 1:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Donor database and online giving page"

### Fri, Mar 5, 2027

- 9:20 AM Hector Villanueva: `GET /me`
- 9:27 AM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:bright}/comments` "I asked Curtis for an admin login for myself and he said he'd check with his manager. He also said the domain is under Brightline's account "for continuity."..."
- 10:11 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:ap}/comments` "Invoices come to ap@, I key them into QuickBooks, and Raymond or Gwen replies "ok to pay" on anything over $5,000. Fridays by 11 I release the batch in the b..."
- 1:50 PM Pradeep Tathineni: `GET /me`
- 1:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:ap}/comments` "Thank you, Tasha, this is the clearest account I've had. Two questions: does anyone else know the bank portal login or release payments, and did the Feb 17 a..." **(gap)** no email to tasha.

### Mon, Mar 8, 2027

- 9:48 AM Tasha Brennan: `GET /me`
- 9:55 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:ap}/comments` "Only me. Raymond has a view-only login he never opens. The bank asked once if we wanted a second approver and Gwen said it would slow payments down. Gwen app..."
- 2:55 PM Pradeep Tathineni: `GET /me`
- 3:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Brightline's service agreement and its last three monthly invoices"

### Tue, Mar 9, 2027

- 11:10 AM Naomi Feld: Lakeshore's fraud desk releases the frozen $11,200 back to Tidewell's account and tells Raymond by phone that the remaining $37,400 passed through three accounts and is gone.
- 12:02 PM Raymond Albright: `GET /me`
- 12:09 PM Raymond Albright: `POST /t/{org}/projects/{project:tide}/items/{item:disc}/comments` "The $11,200 is back in our account. Net loss is $37,400. Naomi says to stop hoping for more and to document everything for the insurer, who is also asking wh..."

### Wed, Mar 10, 2027

- 10:20 AM Hector Villanueva: `GET /me`
- 10:26 AM Hector Villanueva: `POST /t/{org}/docs` "brightline-managed-services-2022.pdf"
- 10:27 AM Hector Villanueva: `POST /t/{org}/docs/{doc:msp}/done?p={project:tide}`
- 10:33 AM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:mspdoc}/comments` "Uploaded. Page 6 says Brightline keeps the global admin and the DNS login "for continuity of service." There's nothing in it about filtering, patching or bac..."
- 2:40 PM Pradeep Tathineni: `GET /me`
- 2:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:mspdoc}/comments` "Thanks, Hector. Page 6 is the part that matters: before any mail change, Tidewell has to own its tenant and its domain. And the contract confirms what you we..." [S1:1]
- 3:15 PM Curtis Doyle: Curtis phones Pradeep, friendly but guarded: Brightline thought filtering was "included in Microsoft," and he will hand over admin only on a written request from the executive director.

### Thu, Mar 11, 2027

- 9:30 AM Raymond Albright: `GET /me`
- 9:37 AM Raymond Albright: `POST /t/{org}/projects/{project:tide}/items/{item:bright}/comments` "I'll have Gwen write Curtis the day she's back. I'd rather not fight Brightline, but I am not paying $1,850 a month for someone to hold our keys."
- 9:52 AM Raymond Albright: Raymond, as an admin, names who decides for Tidewell on this project, so that his own approval isn't what counts. `PATCH /t/{org}/projects/{project:tide}`

### Fri, Mar 12, 2027

- 1:42 PM Pradeep Tathineni: `GET /me`
- 1:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Another forged bank-change email is paid"
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Brightline holds the Microsoft admin role and the domain login"

### Mon, Mar 15, 2027

- 8:40 AM Gwen Okafor: `GET /me`
- 8:48 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:bright}/comments` "I wrote Curtis this morning as executive director, asking that the Microsoft admin role and the domain login go to Hector and me. I told him I need a date by..."
- 8:55 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:ask}/comments` "Raymond says the committee can't vote until it has options with prices. Can I have them this week? The papers go out the Friday before April 7."

### Wed, Mar 17, 2027

- 1:35 PM Pradeep Tathineni: `GET /me`
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Every email in the last two years that asked to change a vendor's bank details"

### Thu, Mar 18, 2027

- 9:05 AM Curtis Doyle: Curtis answers Gwen in writing: Brightline will hand over the Microsoft admin role and the domain login on April 22, after its quarterly maintenance window.

### Fri, Mar 19, 2027

- 10:10 AM Tasha Brennan: `GET /me`
- 10:18 AM Tasha Brennan: `POST /t/{org}/docs` "bank-detail-change-emails-2025-2027.pdf"
- 10:18 AM Tasha Brennan: `POST /t/{org}/docs/{doc:bankchg}/done?p={project:tide}`
- 10:26 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:bankchg}/comments` "Three in two years: the landlord, a payroll vendor, and Cardinal the first time in 2025. I phoned none of them. Each was exactly who it said, which is why I ..."

### Mon, Mar 22, 2027

- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/docs` "paying-a-changed-bank-account.pdf"
- 3:13 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rule}/done?p={project:tide}`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:rkforge}/comments` "Gwen, here is a one-page rule that costs nothing and doesn't wait for the vote. No bank detail changes from an email, the vendor is phoned on the number alre..."
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Remote discovery, the one-page callback rule, notes from five people"

### Tue, Mar 23, 2027

- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "A: filter the mail, add a second pair of eyes on payments, patch and watch every computer, prove a restore, train and test everyone" [S1:4]
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "B: stop the next forged payment only, with mail filtering, the callback rule and a second releaser"
- 6:05 PM Raymond Albright: `GET /me`
- 6:08 PM Raymond Albright: `GET /t/{org}/projects/{project:tide}/items/{item:opta}/comments`
- 6:12 PM Raymond Albright: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "Are the subscriptions things we sign for in our own name, or do they run through you? I won't take on another vendor who holds the keys."
- 6:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "All four are bought in Tidewell's name with a card or invoice you control. Hector is the owner on each, Gwen is the second, and I'm a delegated admin you can..."

### Wed, Mar 24, 2027

- 2:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:opta}`
- 2:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:optb}`
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/proposals`
- 7:10 PM Gwen Okafor: `GET /me`
- 7:13 PM Gwen Okafor: `GET /t/{org}/projects/{project:tide}/items/{item:opta}/comments`
- 7:18 PM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "Could we do B now and A in the fall? Tell me what B leaves open that I'd regret in October."

### Thu, Mar 25, 2027

- 11:50 AM Hector Villanueva: `GET /me`
- 11:53 AM Hector Villanueva: `GET /t/{org}/projects/{project:tide}/items/{item:opta}/comments`
- 11:58 AM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "If every computer is watched, do I get paged at night? I do facilities too and I can't be the person who gets the alerts." [S1:5]
- 1:10 PM Pradeep Tathineni: `GET /me`
- 1:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "Hector, no. Alerts come to me during the work and, after handover, to whoever you name. You get a weekly report that says which computers are behind. Gwen, B..." [S1:5]

### Fri, Mar 26, 2027

- 9:50 AM Gwen Okafor: `GET /me`
- 9:56 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/stream` "Effective today, for everyone: nobody changes where we send money because of an email, from anyone, including me. Ask Tasha to phone the vendor on the number..."
- 10:30 AM Tasha Brennan: `GET /me`
- 10:37 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:rkforge}/comments` "I put the rule on a card by my monitor and printed every vendor's number from QuickBooks into a binder. The bank still lets me release alone, though. Who is ..."

### Mon, Mar 29, 2027

- 8:40 PM Lionel Pryce: `GET /me`
- 8:43 PM Lionel Pryce: `GET /t/{org}/projects/{project:tide}/items/{item:opta}/comments`
- 8:47 PM Lionel Pryce: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "Is $12,400 the all-in number the committee votes on? The $7,500 a year is on top of it, and I'd like to know what the board is committing to in year two befo..."

### Tue, Mar 30, 2027

- 11:02 AM Tasha Brennan: `GET /me`
- 11:10 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:rkforge}/comments` "Just now an email from "Gwen" asked me to buy $500 in gift cards for a donor event and send her the codes. The address is gwen.okafor.office at a free mail s..."
- 1:55 PM Pradeep Tathineni: `GET /me`
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:rkforge}/comments` "Don't reply, Tasha, and thank you. Forward it to Hector and keep it. Nothing was lost, and this is what the rule is for: she would never ask for codes by email."
- 2:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "A gift-card request signed as Gwen reached Tasha and was stopped"
- 6:30 PM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:gift}/comments` "I would never ask for gift card codes by email. Thank you, Tasha. Please use me as the example in whatever you teach people, with my name on it."

### Wed, Mar 31, 2027

- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "Lionel, $12,400 is the whole fee. The subscriptions are about $7,500 a year in Tidewell's own accounts and can be cancelled at any time. In year two the cost..."
- 1:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Discovery is done and the plan waits on the April 7 vote"
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Executive committee's yes to plan A, with a ceiling on all fees"

### Wed, Apr 7, 2027

- 7:22 PM Pradeep Tathineni: Pradeep dials into the executive committee for twenty-five minutes; members ask about subscriptions, Brightline and whether a second loss is covered by insurance.
- 9:38 PM Lionel Pryce: `GET /me`
- 9:46 PM Lionel Pryce: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "Committee voted five to one for plan A with a ceiling of $13,000 in fees, changes included. The one no was about paying subscriptions every year. They want a..."

### Thu, Apr 8, 2027

- 8:02 AM Gwen Okafor: `GET /me`
- 8:03 AM Gwen Okafor: `GET /t/{org}/projects/{project:tide}/items/{item:opta}/comments`
- 8:06 AM Gwen Okafor: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:19 AM Gwen Okafor: `POST /t/{org}/agreement/sign`
- 8:27 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/approve`
- 8:34 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "Signed from the airport. I'm in Denver until Tuesday and reading on my phone, so ask Raymond or Hector for anything that can't wait. Please start with the pe..."
- 1:12 PM Pradeep Tathineni: `GET /me`
- 1:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}`
- 1:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:vote1}`
- 1:26 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:tide}` **(gap)** not recorded: project.viewed.
- 1:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/invoices/{invoice:dep}/issue`
- 1:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "Tasha, the $3,720 deposit invoice is issued. My remittance details are on it. Please check them against the signed agreement, not against anything I send by ..."

### Fri, Apr 9, 2027

- 10:05 AM Tasha Brennan: Tasha phones the number printed in the signed agreement, not the one on the invoice, and Pradeep's voicemail greeting matches; she writes the call in her vendor binder.
- 10:12 AM Tasha Brennan: `GET /me`
- 10:18 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:opta}/comments` "Called the number in the signed agreement and your voicemail matched, so the details are verified. The deposit goes in the April 16 batch. You're the first v..."
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/parts` "Stop the next one"
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/parts` "Patch and back up"
- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/parts` "Train and prove"
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/labels` "Mail"
- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/labels` "Devices"
- 3:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/labels` "Backup"
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/labels` "People"
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/labels` "Waiting on Brightline"
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/deliverables` "Findings and the written plan"
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/deliverables` "Mail filtered, sender checks on, quarantine tuned"
- 4:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/deliverables` "Every device patched and reported, one restore proven"
- 4:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/deliverables` "Staff trained, tested twice, board report sent"

### Mon, Apr 12, 2027

- 9:50 AM Pradeep Tathineni: `GET /me`
- 9:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/move`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "On-site assessment of every device, the network and the mail setup" [S1:3]
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Take the Microsoft admin role and the domain login back from Brightline"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Findings and plan written for Tidewell to keep"
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Filtering service watching all 46 mailboxes without blocking anything" [S1:4]
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "List the senders that must never be held"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "SPF, DKIM and DMARC for tidewellha.org"
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Move the mail flow to the filter on a Saturday morning"
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Hold the quarantine open for two weeks, then enforce"
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Second releaser on the bank portal and the callback procedure signed"
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/relations`
- 11:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tassess}`

### Tue, Apr 13, 2027

- 8:45 AM Pradeep Tathineni: Pradeep spends the first on-site day with Hector in the Columbus office, counting and photographing devices and running a scan from the office network; Raymond joins at lunch. [S1:3]
- 2:05 PM Hector Villanueva: `GET /me`
- 2:12 PM Hector Villanueva: `POST /t/{org}/docs` "storage-closet-three-old-desktops.jpg"
- 2:13 PM Hector Villanueva: `POST /t/{org}/docs/{doc:closet}/done?p={project:tide}`
- 2:19 PM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:endpoints}/comments` "Found three desktops in the storage closet that are still plugged in and on the network. Nobody has used them since the 2023 move. Photo is uploaded. That ma..."
- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Day one on site: counted and photographed 55 devices, network scan, mail settings read" [S1:3]

### Wed, Apr 14, 2027

- 9:10 AM Pradeep Tathineni: Pradeep sits with Tasha at the AP desk and reopens the forged thread: her mail program shows only the display name, and the sender's domain has a hyphen the real one doesn't. [S1:3]
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:ap}/comments` "From the forged thread: the sender was cardinalprint-mail.com, the real vendor is cardinalprintmail.com, and her mail program shows the display name only. Th..." [S1:1]
- 5:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Day two on site: AP walk-through with Tasha, bank portal settings, payroll and giving page senders"

### Thu, Apr 15, 2027

- 11:04 AM Pradeep Tathineni: `GET /me`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/waiting`
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/events` "Mail cutover to the filter"

### Fri, Apr 16, 2027

- 2:30 PM Pradeep Tathineni: `GET /me`
- 2:36 PM Pradeep Tathineni: `POST /t/{org}/docs` "tidewell-findings-and-plan-v1.pdf" [S1:3]
- 2:37 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:findings}/done?p={project:tide}`
- 2:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tassess}`
- 2:43 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tfind}`
- 2:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:disc}/comments` "Findings are in the PDF. The short version: mail has only basic filtering and no DMARC; 19 of 55 devices haven't updated in over 90 days and 11 run a Windows..." [S1:5]
- 2:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Inbound mail stopped as spam or malicious" [S1:8]
- 3:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Devices updated within the last 14 days" [S1:5]

### Mon, Apr 19, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/invoices/{invoice:dep}/payments`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "There are 55 devices, not the 52 priced: three forgotten desktops"
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:chg1}/comments` "Gwen, this one needs your initials before I count it. $12,400 plus $480 is $12,880, which is $120 under the committee's $13,000 ceiling, so there is room for..."

### Tue, Apr 20, 2027

- 8:30 AM Gwen Okafor: `GET /me`
- 8:34 AM Gwen Okafor: `GET /t/{org}/projects/{project:tide}/items/{item:chg1}/comments`
- 8:41 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:chg1}/approve-change`
- 8:47 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:chg1}/comments` "Approved. Please wipe the three closet desktops and tell Hector if any of them has files on it, because I suspect one of them was the old development server."

### Thu, Apr 22, 2027

- 4:40 PM Curtis Doyle: Brightline's maintenance window overruns. Curtis emails Hector that the admin role will move Monday, and that the registrar needs Tidewell's own authorization before it releases the domain login.
- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:12 PM Pradeep Tathineni: `PATCH /t/{org}/events/{event:cutover}`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tkeys}/comments` "Brightline has missed April 22 by a weekend, which pushes the cutover from April 24 to May 1. Hector, when Curtis sends the admin role, please change your ow..."
- 5:23 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tkeys}`

### Mon, Apr 26, 2027

- 12:20 PM Curtis Doyle: Curtis makes Hector a global admin on Monday morning, as promised in his second message, and leaves two Brightline accounts in place.
- 12:42 PM Hector Villanueva: `GET /me`
- 12:49 PM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:tkeys}/comments` "I'm a global admin now and it's scary. There are two Brightline admin accounts and a third called svc-backup that I don't recognize. I haven't touched anything."
- 1:50 PM Pradeep Tathineni: `GET /me`
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tkeys}/comments` "Good, don't touch it yet. svc-backup is probably a 2022 backup product nobody pays for any more, with a password that was never changed. Ask Curtis in writin..."

### Tue, Apr 27, 2027

- 10:30 AM Curtis Doyle: Curtis sends Hector the registrar's authorization letter and the domain login by phone; he confirms svc-backup was a retired backup agent and tells Hector to delete it.
- 10:44 AM Hector Villanueva: `GET /me`
- 10:52 AM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:tkeys}/comments` "The domain login is in my name now and Curtis says svc-backup was a retired backup agent. I disabled it and nothing broke. Both Brightline admin accounts are..."
- 1:20 PM Pradeep Tathineni: `GET /me`
- 1:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/waiting/clear`
- 1:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tkeys}`
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tdmarc}/comments` "SPF, DKIM and a DMARC record in monitor mode are live on tidewellha.org. Reports start arriving tomorrow. Nothing is blocked; this tells me who is sending as..." [S1:4]

### Wed, Apr 28, 2027

- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tfilter}/comments` "The filter has watched for two days. It would have stopped 31 lookalike or spoofed messages that the basic filter delivered, three of them pretending to be G..." [S1:4]

### Fri, Apr 30, 2027

- 10:20 AM Tasha Brennan: `GET /me`
- 10:27 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:tpay}/comments` "The bank added Raymond as second approver on Thursday. I tried a $1 test payment and it sat there until he approved it from the portal. I also signed the one..."
- 1:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tpay}`

### Sat, May 1, 2027

- 6:48 AM Pradeep Tathineni: `GET /me`
- 7:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tcut}/comments` "Cutover finished at 7:12. Test messages from three outside accounts arrived, one with a lookalike sender that the filter held as it should. The quarantine su..." [S1:4]
- 7:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tcut}`

### Mon, May 3, 2027

- 8:40 AM Tasha Brennan: `GET /me`
- 8:46 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items/{item:ttune}/comments` "The summary has two vendor invoices and the housing funder's grant portal notice, and that one has a Friday deadline. I haven't released anything because the..."
- 9:05 AM Hector Villanueva: `GET /me`
- 9:08 AM Hector Villanueva: `GET /t/{org}/projects/{project:tide}/items/{item:ttune}/comments`
- 9:11 AM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:ttune}/comments` "I released all three and pressed always allow on the grant portal. Is that okay or did I just open a hole?"
- 10:22 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:ttune}/comments` "Releasing real mail was right, Hector. "Always allow" for a whole sender is wider than I'd like, so I'll replace it today with a rule for that portal's exact..."
- 10:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:ttune}`

### Wed, May 5, 2027

- 2:05 PM Pradeep Tathineni: `GET /me`
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tdmarc}/comments` "First week of DMARC reports. Two surprises: the giving page sends receipts as tidewellha.org and isn't in SPF, and an old newsletter tool sends about 1,900 e..." [S1:4]

### Fri, May 7, 2027

- 2:03 PM Pradeep Tathineni: `GET /me`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tdmarc}/comments` "Receipts and grant mail pass in my tests, so I moved DMARC from monitor to quarantine at 2:20 this afternoon. From here on a message pretending to be Tidewel..." [S1:4]

### Mon, May 10, 2027

- 8:35 AM Hector Villanueva: `GET /me`
- 8:42 AM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:tdmarc}/comments` "Three donors phoned this morning asking where their gift receipts are. The giving page says it sent receipts Friday, Saturday and Sunday, 38 of them."
- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tdmarc}/comments` "That one is mine, Hector, not the giving page's. It signs its receipts with a key I hadn't lined up, so since 2:20 on Friday mail providers have been holding..."
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Donor receipts from May 7 to 9 were held as forgeries at three mail providers"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Rolled DMARC back, resent 38 receipts, wrote down what I skipped"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/stream` "Heads-up from neon1: donor receipts from the giving page on May 7 to 9 were held as junk at some mail providers because of a setting I changed on Friday. It'..."

### Tue, May 11, 2027

- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "The old newsletter domain and the board's 12 mailboxes need covering too"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:chg2}/comments` "Gwen, $12,880 plus $640 is $13,520, which is $520 over the committee's ceiling. A forged email to the treasurer is the same loss as one to Tasha, so I think ..." (workaround) Pradeep adds up fees and changes by hand against the committee's $13,000 ceiling; 1NEON shows price and changes apart and has no ceiling..
- 6:25 PM Gwen Okafor: `GET /me`
- 6:31 PM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:chg2}/comments` "I can't approve past the committee's number and I won't pretend I can. Lionel, can they vote by email before June 2? Raymond says the old newsletter domain i..."

### Wed, May 12, 2027

- 8:15 PM Lionel Pryce: `GET /me`
- 8:21 PM Lionel Pryce: `POST /t/{org}/projects/{project:tide}/items/{item:chg2}/comments` "I'll send it to the committee tonight and ask for answers by Friday. They trusted Pradeep's April numbers and this change is smaller, so I expect a yes, but ..."

### Fri, May 14, 2027

- 1:30 PM Pradeep Tathineni: `GET /me`
- 1:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tdmarc}/comments` "The giving page's DKIM key is lined up now and I watched 26 test receipts pass over two days. DMARC is on quarantine again as of this afternoon, and the repo..." [S1:4]
- 1:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:ttune}`
- 1:47 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tfilter}`
- 1:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Filter set-up, quarantine tuning, DMARC reports and two enforcement tries"
- 1:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tdmarc}`

### Mon, May 17, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Brightline's remote tool taken off every laptop before ours goes on"
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Patch and monitoring agent on all 55 devices, in three waves" [S1:5]
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Cloud backup of the 46 mailboxes, OneDrive and SharePoint" [S1:6]
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Nightly donor database export copied into the same backup" [S1:6]

### Tue, May 18, 2027

- 11:30 AM Curtis Doyle: Curtis agrees to remove Brightline's tool from the 33 laptops by Friday and says there's a $380 agent-removal fee on June's invoice; Raymond decides to pay it rather than argue.

### Thu, May 20, 2027

- 4:10 PM Hector Villanueva: `GET /me`
- 4:18 PM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:tagent}/comments` "Pilot on my own laptop worked. The installer wanted the console admin password, so I used the new one, Tidew3ll-Patch-2027, and I'm pasting it here so I don'..."
- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tagent}/comments` "Hector, please change that password now and don't put one in 1NEON again; the agreement asks for that for a reason. I'm deleting the comment, but 1NEON keeps..."
- 5:30 PM Pradeep Tathineni: `DELETE /t/{org}/projects/{project:tide}/items/{item:tagent}/comments/{comment:pw}` **(gap)** not recorded: comment.deleted.

### Fri, May 21, 2027

- 8:40 PM Lionel Pryce: `GET /me`
- 8:46 PM Lionel Pryce: `POST /t/{org}/projects/{project:tide}/items/{item:chg2}/comments` "Four yeses by email, no objections: the ceiling is now $13,600 in fees. Two members asked why the board wasn't covered from the start, and they want the one-..."

### Mon, May 24, 2027

- 8:30 AM Gwen Okafor: `GET /me`
- 8:33 AM Gwen Okafor: `GET /t/{org}/projects/{project:tide}/items/{item:chg2}/comments`
- 8:38 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:chg2}/approve-change`
- 8:43 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:chg2}/comments` "Approved. $12,400, $480 and $640 is $13,520 and the committee's $13,600 leaves $80. Anything after this goes through Lionel before it reaches me."

### Tue, Jun 1, 2027

- 1:05 PM Pradeep Tathineni: `GET /me`
- 1:09 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tbrt}`
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tagent}/comments` "Waves one and two are done: 41 of 55 devices report to the console and 14 are dark, nine of them remote laptops that haven't connected in weeks. The four old..." [S1:5]
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Restore a mailbox, a folder and the donor export in front of Hector" [S1:6]
- 1:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tbackup}/comments` "First full copies finished overnight: all 46 mailboxes, OneDrive and SharePoint. The donor export runs at 11 each night and uploads by 2 a.m. Tomorrow Hector..." [S1:6]

### Wed, Jun 2, 2027

- 2:05 PM Pradeep Tathineni: Pradeep and Hector restore a mailbox in six minutes and a folder in four, then the 9.4 GB donor export stops at 61 percent because the nightly job and the offsite upload overlap. [S1:6]
- 4:24 PM Pradeep Tathineni: `GET /me`
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:chkrestore}/comments` "Mailbox and folder restored. The donor export failed at 61 percent: the export and the upload run at the same time and the upload gives up. I'm moving the ex..."
- 4:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:chkrestore}`

### Thu, Jun 3, 2027

- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:chkrestore}/comments` "Last night's export ran on the new schedule. This afternoon with Hector the whole 9.4 GB came back and he opened the donor list and found names he knows." [S1:6]
- 3:30 PM Hector Villanueva: `GET /me`
- 3:36 PM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:chkrestore}/comments` "It came back. I searched for my sister-in-law, who gave in March, and her gift was there. It's the first backup I've ever been able to open."
- 3:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:chkrestore}`
- 3:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tbackup}`
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Backup of mail, files and the donor export; first restore failed, second proved"

### Wed, Jun 9, 2027

- 12:20 PM Pradeep Tathineni: `GET /me`
- 12:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}`
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Handover moves to July 23: the keys and the agent cleanup cost three weeks"

### Fri, Jun 11, 2027

- 1:40 PM Pradeep Tathineni: `GET /me`
- 1:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tagent}`
- 1:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/invoices`
- 1:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/invoices/{invoice:prog}/issue`
- 2:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:mpatch}` [S1:5]
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Patch waves, Brightline agent cleanup, four laptops that can't be fully patched" [S1:5]

### Mon, Jun 14, 2027

- 9:45 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Baseline phishing test to all 41 staff" [S1:7]
- 10:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Training modules for staff and the 12 board members, due July 9" [S1:7]

### Tue, Jun 15, 2027

- 1:12 PM Pradeep Tathineni: `GET /me`
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tphish1}/comments` "Sent the baseline at 10:05. The new filter held 37 of the 41 simulated messages, which is exactly its job, so only four people saw one and the result means n..." [S1:7]

### Tue, Jun 22, 2027

- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/invoices/{invoice:prog}/payments`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tphish1}/comments` "Second send went out at 10:12 with the test sender allowed, and all 41 got it. I'll have the click numbers Thursday." [S1:7]

### Thu, Jun 24, 2027

- 2:05 PM Pradeep Tathineni: `GET /me`
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:tphish1}/comments` "Baseline: 13 of 41 clicked the link and 5 of those typed a password into the fake page. That's 32 percent. Results are by team, not by name, and the first tr..." [S1:7]
- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Staff who click a simulated phishing link" [S1:7]
- 2:27 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:tphish1}`
- 6:40 PM Gwen Okafor: `GET /me`
- 6:46 PM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:tphish1}/comments` "I clicked it. Put that in the report, not my name beside it. Do the people who clicked get the same training as everyone, or does Raymond sit them down?"

### Mon, Jun 28, 2027

- 8:40 AM Hector Villanueva: `GET /me`
- 8:47 AM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:ttrain}/comments` "The modules are assigned to all 41 staff and the 12 board members. I'm out July 5 to 9, so Tasha will chase anyone who's behind and I'll send Raymond the lis..." [S1:7]

### Wed, Jul 14, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:ttrain}/comments` "The second test went out July 13 at 10:20. Three of 41 clicked and none typed a password: 7 percent, down from 32. Training is finished by 39 staff and 10 of..." [S1:7]
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:mphish}` [S1:7]
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:mfilt}` [S1:8]
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Phishing tests one and two, the training reports, the board's questions"

### Fri, Jul 16, 2027

- 1:20 PM Pradeep Tathineni: `GET /me`
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/move`
- 1:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Patch coverage above 95 percent for four straight weeks" [S1:5]

### Mon, Jul 19, 2027

- 11:10 AM Pradeep Tathineni: `GET /me`
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/docs` "tidewell-board-report-for-august-4.pdf"
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:board}/done?p={project:tide}`
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:limit}/comments` "Lionel, the one-page report for August 4 is uploaded: what happened, what was done, what it cost ($13,520 in fees and about $7,500 a year in subscriptions), ..."

### Wed, Jul 21, 2027

- 12:30 PM Pradeep Tathineni: `GET /me`
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/move`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Changing where a vendor gets paid"
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Awareness modules every year, and within 30 days for anyone new" (workaround) No repeat on a training item: the yearly modules and spring test are written into its text and into Hector's calendar.. [S1:7]
- 1:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Tasha keeps the callback log and Raymond approves each bank change"
- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Hector reads the weekly patch report and restores one mailbox a month"
- 1:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:ttrain}`

### Fri, Jul 23, 2027

- 12:05 PM Pradeep Tathineni: `GET /me`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/handover`
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "A monthly look at mail, patches and backups through October"
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Runbooks, the board report, the handover note and the final invoice"
- 12:36 PM Pradeep Tathineni: Hector asks where the four yearly renewals are written down. Pradeep puts the dates in Hector's calendar and the runbook, because nothing in 1NEON holds a subscription that renews. **(gap)** The four subscriptions are bought in Tidewell's name and renew in April; 1NEON lists them as expected purchases on the option and then forgets them..

### Mon, Jul 26, 2027

- 11:40 AM Pradeep Tathineni: `GET /me`
- 11:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/invoices`
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/invoices/{invoice:fin}/issue`

### Wed, Jul 28, 2027

- 6:10 PM Gwen Okafor: `GET /me`
- 6:13 PM Gwen Okafor: `GET /t/{org}/projects/{project:tide}`
- 6:18 PM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:h1}/accept`
- 6:24 PM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:h2}/accept`

### Tue, Aug 3, 2027

- 9:15 AM Hector Villanueva: `GET /me`
- 9:21 AM Hector Villanueva: `POST /t/{org}/projects/{project:tide}/items/{item:tagent}/comments` "The weekly patch report hasn't reached me since Sunday, and the console says it sent it. I didn't want to wait for the monthly look to ask."
- 1:40 PM Pradeep Tathineni: `GET /me`
- 1:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items` "Patch report held by the new filter; allowed the console's exact sender"

### Wed, Aug 11, 2027

- 10:00 AM 1NEON: `JOB overdue`
- 11:02 AM Tasha Brennan: `GET /me`
- 11:09 AM Tasha Brennan: `POST /t/{org}/projects/{project:tide}/items` "A bank-change request from a real vendor's hacked mailbox was stopped by the callback" [S1:9]

### Tue, Aug 17, 2027

- 11:02 AM Pradeep Tathineni: `GET /me`
- 11:09 AM Pradeep Tathineni: Tasha's Friday batch on August 13 carried the final invoice, a few days after the reminder; the bank shows it Tuesday morning. `POST /t/{org}/projects/{project:tide}/invoices/{invoice:fin}/payments`

### Tue, Oct 19, 2027

- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/items/{item:care}/comments` "Since handover: no payment lost, one gift-card request in March and one hacked-vendor request in August both stopped by a person using the rule, and every de..." [S1:9]

### Thu, Oct 21, 2027

- 8:55 AM Gwen Okafor: `GET /me`
- 9:03 AM Gwen Okafor: `POST /t/{org}/projects/{project:tide}/items/{item:care}/comments` "We want to keep this going. Three hours a month from November at $450, with Hector as the one who calls you, and the executive committee told in January that..."

### Mon, Oct 25, 2027

- 12:10 PM Pradeep Tathineni: `GET /me`
- 12:17 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:tide}/items/{item:care}`
- 12:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/invoices`
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/invoices/{invoice:care}/issue`

### Fri, Oct 29, 2027

- 12:15 PM Pradeep Tathineni: `GET /me`
- 12:20 PM Pradeep Tathineni: Tasha pays the care plan invoice on Thursday the 28th without waiting for the Friday batch; Gwen asked her to. `POST /t/{org}/projects/{project:tide}/invoices/{invoice:care}/payments`
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:tide}/move`
