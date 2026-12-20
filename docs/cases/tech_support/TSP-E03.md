# TSP-E03: A day school's tech requests live in a notebook, three inboxes and the hallway

Larkspur Hill Day School (31 staff, 2 buildings), tech support, simple, established workflow, 2027-08-02 to 2027-11-03.

A K-8 day school in Duluth tracks tech help in the business manager's notebook, three inboxes and the hallway. He signs the school up as a prospect, Pradeep sorts 212 old requests into the repeats, and the head of school needs the finance committee's vote before signing. One shared queue goes live in three stages around the first day of school, with a care month and a quarterly plan after.

Replay: 150 events, 144 calls; 137 native, 2 workaround, 7 gap, 4 outside 1NEON; 4 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Odette Marchetti, Head of School | admin | sponsor, decision_maker | In meetings most of the day; reads mail on her phone at 6:30 a.m. and after 8 p.m.; spending over $3,000 needs the finance committee; away Aug 27 to Aug 30 |
| Luis Ferreira, Business Manager | admin | tech_contact, stakeholder | Front office 7:30 to 3:30, answers the phone himself; writes short plain lines; out sick Sept 13 and 14 |
| Calvin Teague, Middle School Science Teacher | editor | tech_helper | In class until 3:15; helps with tech at lunch and after 3:30; types fast, misses commas; on a canoe trip Aug 9 to Aug 22 |
| Inge Lindqvist, Registrar and Admissions | editor | stakeholder | Monday to Thursday 8 to 4:30 at the office PC; careful, writes long complete messages |
| Ben Sorensen, Finance Committee Chair (volunteer) | outside 1NEON | approver | Retired accountant; votes at the monthly committee meeting and answers Odette by email |
| Dale Whitcomb, Owner, Whitcomb Wireless | outside 1NEON | vendor | Installed the Annex network in 2022 and keeps its controller login; answers texts in the evening, calls from job sites |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [HappyFox (CenClear customer story), customer story](https://www.happyfox.com/customer-stories/cenclear/) (mid)
  1. "Email, phone calls, and direct conversations with IT staff made support difficult to track centrally."
  2. "Across locations and programs, IT needed clearer responsibility and prioritization for each request."
  3. "Requests needed to remain visible and actionable regardless of which IT employee received them."
  4. "The team wanted a consistent record from initial contact through resolution."
  5. "Employees contact IT through email, phone, the Support Center, and Microsoft Teams, their primary communication platform."
  6. "Managers can review volume, aging tickets, individual workloads, and outstanding issues to decide where to intervene."
  7. "Previous tickets preserve resolutions and help the team identify recurring technology problems."
  8. "The IT team handles an average of 953 monthly tickets in one centralized platform."

## Log

### Tue, Aug 3, 2027

- 7:52 AM Odette Marchetti: Before the 8 o'clock bell Odette stops Luis in the hall and asks who has the Annex Wi-Fi. He thinks Calvin does. Calvin thinks it is Dale's. [S1:2]
- 2:26 PM Luis Ferreira: Between a parent's call and a copier jam, Luis finds neon1 online and fills in the sign-up form at the front desk. `POST /auth/signup` "Luis Ferreira"
- 2:33 PM Luis Ferreira: `GET /me`
- 2:52 PM Luis Ferreira: `POST /t/{org}/projects` "One place for tech help requests"
- 3:08 PM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items` "Staff ask for tech help five different ways and nobody can see what is open" [S1:1]
- 3:21 PM Luis Ferreira: `POST /t/{org}/members/invite`
- 9:41 PM Pradeep Tathineni: `GET /me`
- 9:46 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 9:58 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Luis, Pradeep at neon1. The account is free: three people, 50 items in a project and 10 files, and nothing is built or billed until you and Odette agree t..."
- 10:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage` [S1:4]

### Wed, Aug 4, 2027

- 6:41 AM Odette Marchetti: Odette opens the invite on her phone in the drop-off line before the 7:15 buses. `GET /me`
- 6:44 AM Odette Marchetti: `GET /t/{org}/projects/{project:main}`
- 6:49 AM Odette Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I do not want a product with a monthly fee for three people to use. I want one page I can open on a Monday morning that shows what is open, who has it, and w..." [S1:6]
- 11:58 AM Calvin Teague: Calvin signs in from the science room at lunch, three days before he leaves for a canoe trip in the Boundary Waters. `GET /me`
- 12:06 PM Calvin Teague: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Most of mine come to me in the hallway or as a text in the middle of class. I fix what I can at lunch and forget to tell Luis so his notebook never shows it...." [S1:3]

### Thu, Aug 5, 2027

- 8:08 AM Luis Ferreira: `POST /t/{org}/docs` "tech-notebook-june-july-scans.pdf"
- 8:09 AM Luis Ferreira: `POST /t/{org}/docs/{doc:notebook}/done?p={project:main}`
- 8:16 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Notebook scans for June and July are up. Sorry about my handwriting. The phone messages are the ones with a circled number."
- 9:08 PM Pradeep Tathineni: `GET /me`
- 9:14 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:notebook}/download?p={project:main}`
- 9:36 PM Pradeep Tathineni: On page 9 Pradeep reads a note that names a fourth grader and the setting on her Chromebook. He closes the file at once. `DELETE /t/{org}/docs/{doc:notebook}?p={project:main}`
- 9:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 9:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Luis, I deleted the notebook scans. Page 9 names a student and what her Chromebook is set up for, and that should not sit in a portal file. Please type the r..."

### Fri, Aug 6, 2027

- 7:44 AM Luis Ferreira: `GET /me`
- 7:58 AM Luis Ferreira: Inge, who takes every family call that mentions a laptop, asks Luis for her own login so her requests stop going through him. `POST /t/{org}/members/invite` (workaround) A free account holds three people, so the registrar's requests keep reaching Luis by email and he types them in..
- 11:06 AM Luis Ferreira: `POST /t/{org}/docs` "tech-requests-march-july-no-names.xlsx"
- 11:07 AM Luis Ferreira: `POST /t/{org}/docs/{doc:sheet}/done?p={project:main}`

### Mon, Aug 9, 2027

- 8:40 PM Pradeep Tathineni: `GET /me`
- 8:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Where requests come in and where they stall" [S1:8]
- 9:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Requests answered by the next school day"
- 9:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Annex Wi-Fi: nine access points and the controller, run by Dale Whitcomb"
- 10:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Annex network has one keyholder, and he is not on the staff"

### Tue, Aug 10, 2027

- 2:38 PM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "The 47 hallway ones are only the ones Calvin told me about afterwards. I think it is closer to 70. Also some of the Wi-Fi ones are not Wi-Fi, they are teache..."

### Wed, Aug 11, 2027

- 6:34 AM Odette Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "I count nine that waited over five days and one of them was mine, the Annex projector in June. I am not upset, I just never knew. What would it take for me t..." [S1:6]
- 9:20 PM Pradeep Tathineni: `GET /me`
- 9:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The same four problems are 72 of the 212" [S1:7]
- 9:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A shared tech address and a form, run from Luis's inbox"
- 10:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One queue, one owner for each kind of request, in three stages" [S1:4]
- 10:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Thu, Aug 12, 2027

- 6:29 AM Odette Marchetti: `GET /me`
- 6:52 AM Odette Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I like B. My limit without the finance committee is $3,000 and this is $3,150, so it has to go to Ben Sorensen's committee, which meets Wednesday the 18th at..."
- 5:02 PM Pradeep Tathineni: `GET /me`
- 5:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The $150 is not a line, it is where 33 hours at about $95 lands. Dropping the sorting of the 212 old requests takes six hours, $570, off and gets it under $3..."
- 5:24 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 5:27 PM Pradeep Tathineni: `PATCH /t/{org}/members/{member:odette}`
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/members/invite`

### Fri, Aug 13, 2027

- 7:19 AM Inge Lindqvist: Inge opens her invite at the office PC before the phones start. `GET /me`
- 7:27 AM Inge Lindqvist: `GET /t/{org}/projects/{project:main}`
- 7:58 AM Luis Ferreira: `GET /me`
- 8:04 AM Luis Ferreira: Pradeep texted Luis the night before: only an admin of the school can name the decision maker, and Luis is the admin who signed up. `PATCH /t/{org}/projects/{project:main}`

### Wed, Aug 18, 2027

- 6:52 PM Ben Sorensen: At the 5:30 finance committee Ben asks whether Calvin's lunchtime fixes will finally stop being a favor. The vote for option B is three to nothing. **(gap)** Ben decides the spending but is not a member, so Odette carries the vote back by email and her approval is the only record in 1NEON..

### Thu, Aug 19, 2027

- 6:25 AM Odette Marchetti: `GET /me`
- 6:27 AM Odette Marchetti: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 6:41 AM Odette Marchetti: `POST /t/{org}/agreement/sign`
- 6:53 AM Odette Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 7:04 AM Odette Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed. Ben's committee said yes three to nothing last night. Luis and Inge, please read this page before Monday. Calvin is back from his trip Sunday night, ..."
- 6:48 PM Dale Whitcomb: After Luis calls the shop line three times, Dale emails a read-only controller login and says the lease settings are 'whatever the box came with'. Nine days since Luis first texted him on August 10.
- 10:10 PM Pradeep Tathineni: `GET /me`
- 10:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 10:21 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 10:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wi-Fi and network"

### Fri, Aug 20, 2027

- 12:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Each kind of request gets a first responder and a back-up, in writing"
- 12:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The shared address, the form, and the phone card" [S1:5]
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sort the 212 old requests into the six kinds and write up the repeats"

### Tue, Aug 24, 2027

- 12:03 PM Calvin Teague: Calvin signs in from the science room at lunch, two days after getting home from the Boundary Waters. `GET /me`
- 12:11 PM Calvin Teague: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Yes to Chromebooks and carts and projectors and sound, with Luis as my back up. I can answer at lunch and after 3:30 but not during class, so somebody in the..."
- 8:40 PM Pradeep Tathineni: `GET /me`
- 8:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dale}/comments` "Dale's read-only login works. The controller shows the address pool full 31 times since March, almost always between 12:58 and 1:10 on a school day. The pool..." [S1:7]
- 9:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read the Annex controller with Dale's login: address pool, leases, the nine access points"

### Wed, Aug 25, 2027

- 2:18 PM Luis Ferreira: `GET /me`
- 2:25 PM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:dale}/comments` "Called the shop line at 7:45 and Dale called back at 11. He says the first week of school is no time to change the network and he will do it the second week...." [S1:2]

### Thu, Aug 26, 2027

- 8:20 PM Odette Marchetti: `GET /me`
- 8:31 PM Odette Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Written down, for the card: Chromebooks, carts, projectors and sound go to Calvin and Luis covers. Accounts, passwords, printing and the copier go to Luis an..."

### Mon, Aug 30, 2027

- 8:05 PM Pradeep Tathineni: `GET /me`
- 8:11 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 8:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shared address, form and phone card built; test mail sent from three accounts"

### Tue, Aug 31, 2027

- 7:40 AM Luis Ferreira: `GET /me`
- 7:56 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Tried the form from my phone and the confirmation went to my spam folder. If teachers think it did not go they will email me straight and we are back where w..."
- 12:28 PM Pradeep Tathineni: `GET /me`
- 12:33 PM Pradeep Tathineni: Luis read the deposit as 15 percent and mailed check 4417 for $495 on August 25. It reaches Pradeep's mailbox today. The invoice says $945. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Fixed. The form's confirmation now goes out from the school's own techhelp address and is signed, so Google trusts it; I sent three to my own accounts and al..."

### Wed, Sep 1, 2027

- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Sorted. Accounts and passwords 54, Chromebooks and carts 41, Wi-Fi and network 33, projectors and sound 29, printing and the copier 31, grades and the studen..." [S1:7]
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sorted the 212 old requests into six kinds and wrote up the four repeats"
- 5:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`
- 5:29 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`

### Tue, Sep 7, 2027

- 1:19 PM Luis Ferreira: First day of school. The grade 7 and 8 reading test starts at 12:40 in the Annex. At 1:04 every laptop and Chromebook there loses the network. `GET /me`
- 1:24 PM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items` "Annex Wi-Fi down, grade 7 and 8 reading test stopped" [S1:1]
- 1:38 PM Pradeep Tathineni: `GET /me`
- 1:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:wifi1}/comments` "I can see it on the controller: 254 of 254 addresses leased at 1:04. Calvin unplugged it at 1:41 and it came back at 1:46, which clears the leases and buys t..."
- 8:50 PM Pradeep Tathineni: `GET /me`
- 8:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Annex Wi-Fi stopped at 1:04 on the first day of school, the 15th time since March" [S1:7]
- 9:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Wed, Sep 8, 2027

- 8:41 AM Inge Lindqvist: `GET /me`
- 8:52 AM Inge Lindqvist: `POST /t/{org}/projects/{project:main}/items` "Three new families cannot log in to the parent portal, the reset emails never arrive" [S1:4]
- 12:20 PM Pradeep Tathineni: `GET /me`
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:portal}/comments` "Found them. Fourteen messages from the vendor's address have sat in the school's mail quarantine since August 23, held as suspicious after Google changed its..."
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Thu, Sep 9, 2027

- 6:52 AM Dale Whitcomb: At 6:40 Dale changes the lease and the pool from the Annex closet with his own laptop, leaves a sticky note on the router that says leave it alone, and drives to his next job.
- 9:30 PM Pradeep Tathineni: `GET /me`
- 9:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Odette phoned me Wednesday after Dale called her back: he agreed to the change and will bill the school $140. He did it at 6:40 this morning. I read the cont..."
- 9:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:wifi1}`
- 9:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Day one Wi-Fi outage and the parent portal emails: found on the controller and in the mail quarantine"
- 9:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Monday list: one sheet that reads the inbox labels and statuses, first send set for Monday 6 a.m. to Odette and Luis" [S1:6]

### Mon, Sep 13, 2027

- 3:50 PM Luis Ferreira: Luis is out with the flu. At the 3:45 staff meeting Pradeep shows 26 teachers the form and the card while Calvin and Inge cover the office. Frank asks where doors and thermostats go. **(gap)** The teachers and the custodian have no 1NEON login and never will, so their requests go by email and a form to a shared inbox outside 1NEON, and Luis or Calvin re-enter the ones that need Pradeep.. [S1:3]
- 8:15 PM Pradeep Tathineni: `GET /me`
- 8:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add a seventh kind, Building and doors, with Frank as first responder"

### Tue, Sep 14, 2027

- 6:32 AM Odette Marchetti: `GET /me`
- 6:40 AM Odette Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:chg}/approve-change`

### Fri, Sep 17, 2027

- 8:48 PM Pradeep Tathineni: `GET /me`
- 8:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, September 17: office and main building live, Annex next week" [S1:8]

### Mon, Sep 20, 2027

- 6:36 AM Odette Marchetti: `GET /me`
- 6:39 AM Odette Marchetti: `GET /t/{org}/projects/{project:main}`
- 6:44 AM Odette Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "I read the Monday list at 6:40 this morning and for the first time I could see four things older than a week, and two were mine. But it says nine open and I ..." [S1:6]
- 7:10 PM Pradeep Tathineni: `GET /me`
- 7:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "That is my mistake. The list counted a thread as open until its label was taken off, not when Luis marked it done. I changed it to read the status, ran it ag..."
- 7:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monday list counted closed threads as open: now reads the status, checked against last week"

### Tue, Sep 21, 2027

- 3:45 PM Calvin Teague: After the last bell Pradeep and Calvin stand at the Annex office window with four Annex teachers and walk through the card, the form and the address. Frank hangs the card by the gym door himself. [S1:5]
- 4:40 PM Calvin Teague: `GET /me`
- 4:48 PM Calvin Teague: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "Annex session done. The card at the office window is the thing people will remember. Two teachers still email me straight, so I forward theirs to the address..."

### Mon, Sep 27, 2027

- 7:20 PM Pradeep Tathineni: `GET /me`
- 7:31 PM Pradeep Tathineni: `POST /t/{org}/docs` "larkspur-tech-help-steps.pdf"
- 7:32 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:steps}/done?p={project:main}`
- 7:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staff meeting September 13 and the Annex session September 21, then the written steps for Monday, for adding a kind of request, and for who covers whom"
- 7:49 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:steps}` "What to do every Monday with the list, how to add a kind of request and its label, who covers whom when someone is out, and the vendor lines for the grades s..."
- 7:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 8:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes and questions through October 28"

### Tue, Oct 5, 2027

- 6:34 AM Odette Marchetti: `GET /me`
- 6:38 AM Odette Marchetti: `GET /t/{org}/projects/{project:main}`
- 6:49 AM Odette Marchetti: `POST /t/{org}/projects/{project:main}/handover/accept`

### Wed, Oct 6, 2027

- 1:22 PM Pradeep Tathineni: `GET /me`
- 1:26 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 1:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Fri, Oct 15, 2027

- 12:08 PM Pradeep Tathineni: `GET /me`
- 12:14 PM Pradeep Tathineni: The school board approves the month's bills at its Tuesday meeting on the 12th. Luis mails check 4461 on Wednesday and it reaches Pradeep on Friday the 15th. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Tue, Oct 26, 2027

- 6:52 AM Odette Marchetti: `GET /me`
- 7:03 AM Odette Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The free month ends Thursday. Could you stay on as the second call for us, and look at the Monday list with Luis once a quarter? I need a number I can put in..."
- 5:16 PM Pradeep Tathineni: `GET /me`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "A quarter at a time: three hours reserved for $285, a first reply within one school day, and anything past three hours at $95 only after your yes. It covers ..."
- 5:29 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:metric}` [S1:8]
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) A quarterly plan with reserved hours has no record of its own, so it is one retainer invoice and a comment..
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:ret}/issue`

### Wed, Nov 3, 2027

- 12:30 PM Pradeep Tathineni: `GET /me`
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:ret}/payments`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
