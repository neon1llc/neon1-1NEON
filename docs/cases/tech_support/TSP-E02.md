# TSP-E02: A month after the data center crash, the office manager runs the mail recovery herself

Brandywine Medical Relief (7 staff, 1 office and warehouse, Coatesville PA), tech support, simple, core workflow, 2027-04-06 to 2027-06-11.

A medical-supply nonprofit has had no email since its reseller's data center crashed, and no IT support. The office manager signs up for a free account the day after a friend mentions neon1, keeps one shared page for the outage, and chases the data center herself with Pradeep advising in comments. Mail returns in a week, then a paid monitoring proposal gets the board chair's yes by email, which the free account cannot record.

Replay: 162 events, 155 calls. 142 native, 0 workaround, 14 gap, 6 outside 1NEON. 0 access events missing.

Access records: 1. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dolores Marchetti, Office Manager | admin | sponsor, tech_contact | Called Dee. In the office Monday to Thursday, 7:30 to 4, Fridays off. Signs in at lunch or from her kitchen table after 7. Writes short, dated entries. Away May 17 to 19 for a graduation. |
| Gordon Pfeiffer, Executive Director | editor | decision_maker | Visits clinics Tuesdays and Thursdays and reads on his phone in the evening. Spending over $500 needs the board chair's yes; the board meets the last Wednesday of the month. |
| Anita Rao, Donations and Shipping Coordinator | editor | stakeholder | Warehouse hours, 6:30 to 2:30 Monday to Friday, on the shipping desk PC. Her four years of donor receipts lived in her mailbox. Types in full sentences with counts. |
| Brent Kowalski, Support lead, MailPoint Hosted | outside 1NEON | vendor | Answers the phone weekdays 8 to 5 Eastern; the only one at MailPoint who does. |
| Tamsin Okoye, Operations Director, a sister clinic network | outside 1NEON | referrer | Not on 1NEON; talks to Dee on the monthly coalition call. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Fusion1 IT Solutions, case study](https://www.fusion1it.com/wp-content/uploads/2025/01/How-modern-IT-helps-NPOs-grow-and-thrive_CS-Insights.pdf) (small)
  1. "At the time, the organization did not have any IT support in place."
  2. "Among those affected was a Pennsylvania non-profit organization that serves the medical community."
  3. "Not to mention stressing over a workaround remedy for their email outage."
  4. "Almost one month passed since the major data center crash."
  5. "A meeting was arranged with the solutions architect and office manager to discuss options to expedite the recovery process."
  6. "The organization was utilizing some traditional hosted collaboration tools and email services."
  7. "Fusion1 specialists contacted the data center's technical team and worked with them"
  8. "In less than one week, the staff members got all their email and mailbox contents back"

## Log

### Tue, Apr 6, 2027

- 3:05 PM Tamsin Okoye: On the monthly coalition call Tamsin says her own mail took two weeks to come back and mentions neon1's free account. It is day 29 of Brandywine's outage. [S1:4]

### Wed, Apr 7, 2027

- 12:21 PM Dolores Marchetti: Brandywine ships donated gloves, wheelchairs and dental supplies to clinics across Chester County. Dee signs up at her desk on her lunch break. `POST /auth/signup` "Dolores Marchetti" [S1:2]
- 12:29 PM Dolores Marchetti: `GET /me`
- 12:37 PM Dolores Marchetti: Nobody is paid to run the computers. Dee does it because she is the one who can, and she has not had a free hour since March 8. `POST /t/{org}/projects` "Email outage: get every mailbox back" [S1:1]
- 12:52 PM Dolores Marchetti: She writes down the whole month from memory while it is fresh, starting with the Gmail address she made for orders. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Email outage: read this first Since Monday, March 8, nobody at Brandywine can open email. Our mail was on MailPoint Hosted, MailPoint rents space in a data c..." **(gap)** not recorded: page.updated. [S1:3]
- 1:09 PM Dolores Marchetti: Gordon and Anita are the two who need to see this. She confirms the invitation with an emailed code. `POST /t/{org}/members/invite`
- 1:26 PM Dolores Marchetti: MailPoint's one notice, saved as a PDF from the day it went out. `POST /t/{org}/docs` "mailpoint-status-notice-mar8.pdf" [S1:6]
- 1:27 PM Dolores Marchetti: `POST /t/{org}/docs/{doc:notice}/done?p={project:main}`
- 1:41 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Nobody can open email and MailPoint can't say when it comes back"
- 1:55 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "MailPoint Hosted: our mail host since 2016" [S1:6]
- 2:03 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "brandywinemedicalrelief.org: the domain and who can change it"
- 2:12 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "The brandywine.orders Gmail address Dee made on March 10" [S1:3]
- 2:30 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Which nine mailboxes existed and what each one held" [S1:6]
- 2:44 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "The data center may never recover our mailboxes"
- 3:05 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Funder report due"
- 3:12 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Board meets"
- 7:12 PM Pradeep Tathineni: Pradeep reads the sign-up notice after dinner and answers in the chat. `POST /t/{org}/chat` "Welcome, Dee. A month without mail is a lot to carry alone, and the page you wrote is already most of what anyone would ask for. This account holds three peo..."

### Thu, Apr 8, 2027

- 8:44 AM Anita Rao: Anita opens the invitation at the shipping desk before the first truck. `GET /me`
- 8:52 AM Anita Rao: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "My mailbox holds four years of donor receipts, about 1,900 messages, and every clinic order since 2023. If it is gone I have to rebuild the receipts from the..."
- 9:31 AM Dolores Marchetti: `GET /me`
- 9:38 AM Dolores Marchetti: `POST /t/{org}/chat` "Thanks for the welcome. MailPoint answers one phone and one person, Brent, and he keeps saying the restore is queued. Is there something I can do that isn't ..."
- 6:41 PM Gordon Pfeiffer: Back from the Oxford clinic, Gordon opens the invitation on his phone in the driveway. `GET /me`
- 6:50 PM Gordon Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The Oxford director asked me today why we stopped answering. I told her we are fixing it. I did not tell her it has been a month."

### Fri, Apr 9, 2027

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/chat` "Yes. MailPoint is a reseller, so the people who can actually say what survived are the data center's own technicians. Ask Brent to open an escalation with th..." [S1:7]
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inventory}/comments` "Dee, for each of the nine mailboxes could you write down the person, an honest guess at the size, and whether anyone ever downloaded a copy to a laptop? A la..."

### Mon, Apr 12, 2027

- 8:35 AM Dolores Marchetti: Monday, back at her desk, with the weekend's voicemails still unplayed. `GET /me`
- 8:46 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:inventory}/comments` "Gordon 9 GB, me 4, Anita 38, Luis in the warehouse 2, Marguerite in programs 11, Tyrone 6, Imani 3, then orders@ at 14 and donations@ at 9. Nobody keeps a co..."
- 9:20 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/pages/main/sync` "Email outage: read this first Since Monday, March 8, nobody at Brandywine can open email. Our mail was on MailPoint Hosted, MailPoint rents space in a data c..." **(gap)** not recorded: page.updated.

### Tue, Apr 13, 2027

- 9:15 AM Anita Rao: `GET /me`
- 9:24 AM Anita Rao: Since March 8 she has kept every clinic's request on the back of shipping slips. Last night she typed them into a sheet. `POST /t/{org}/docs` "orders-lost-mar8-apr12.xlsx"
- 9:24 AM Anita Rao: `POST /t/{org}/docs/{doc:lost}/done?p={project:main}`
- 9:51 AM Anita Rao: `POST /t/{org}/projects/{project:main}/pages/main/sync` "Email outage: read this first Since Monday, March 8, nobody at Brandywine can open email. Our mail was on MailPoint Hosted, MailPoint rents space in a data c..." **(gap)** not recorded: page.updated.
- 9:58 AM Anita Rao: `POST /t/{org}/projects/{project:main}/items` "Phone the four waiting clinics and give each a ship date"
- 1:20 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:mailpoint}/comments` "Called Brent at 1:00. He says restores run biggest accounts first and we are small, so maybe two to three more weeks. He could not tell me whether our files ..."
- 1:31 PM Dolores Marchetti: Dee asks for the phone call neon1 offers every account, so the next step stops being a guess. `POST /t/{org}/requests` [S1:5]
- 7:05 PM Pradeep Tathineni: `POST /t/{org}/chat` "Wednesday at 7:15 is fine. Have the MailPoint invoice and Brent's email address in front of you, and don't change anything on the old account before we talk."

### Wed, Apr 14, 2027

- 7:15 PM Pradeep Tathineni: Pradeep and Dee talk for 35 minutes: Brent's queue, the nine mailboxes, a Microsoft 365 tenant, and who holds the registrar login. Dee takes notes on the back of a shipping slip. [S1:5]
- 7:44 PM Pradeep Tathineni: `GET /me`
- 7:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "What I'd do, in this order. One: ask Brent in writing to put you on an escalation with the data center's own technicians. Two: this week, make a new Microsof..." [S1:7]

### Thu, Apr 15, 2027

- 7:40 AM Dolores Marchetti: `GET /me`
- 7:52 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Get the data center's technicians on the thread, not Brent relaying" [S1:7]
- 8:03 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Make a Microsoft 365 tenant for the domain"
- 8:10 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Load each recovered mailbox into the new tenant" [S1:8]
- 8:19 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Anita's mailbox, 38 GB"
- 8:26 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "orders@ and donations@, shared mailboxes"
- 8:34 AM Dolores Marchetti: With Gordon's login still missing, she sets the routing change for the first Friday she can see on the calendar, before the data center has promised anything. `POST /t/{org}/projects/{project:main}/items` "Change the mail routing at the registrar"
- 7:20 PM Dolores Marchetti: After supper at the kitchen table, with a spare hour and the Microsoft sign-up page open. `GET /me`
- 7:36 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:tenant}/comments` "Tenant is made and the domain is added, but Microsoft will not finish verifying it without a code in the registrar's DNS settings. So the tenant is waiting o..."
- 7:51 PM Gordon Pfeiffer: `GET /me`
- 7:58 PM Gordon Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "I found the registrar email in my old Gmail. It wants a code sent to a phone number I had in 2014, so I am locked out too. I will call them in the morning."

### Fri, Apr 16, 2027

- 8:33 AM Anita Rao: `GET /me`
- 8:40 AM Anita Rao: `PATCH /t/{org}/projects/{project:main}/items/{item:clinics}` "All four phoned. Oxford gets gloves on the 19th, Kennett Square's wheelchair goes Tuesday, the dental van is told the pouches are in the 2025 lot and are fin..."
- 9:46 AM Gordon Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:domain}/comments` "The registrar reset it after I read them my driver's license number and the last four of the card. I put Dee on the account as a second contact so this is ne..."
- 3:20 PM Brent Kowalski: Brent forwards Dee's written ask to the data center's technical team and copies her. It is the first time anyone there has written to Brandywine. [S1:7]

### Mon, Apr 19, 2027

- 7:50 AM Dolores Marchetti: Monday morning, before the shipping trucks, with the technician's name in her inbox on her phone. `GET /me`
- 8:04 AM Dolores Marchetti: The technician will talk to Dee but not to a link. She would like Pradeep and Gordon to read his emails without forwarding them, but the page can't be shared outside the three seats. **(gap)** Dee pastes the technician's emails into comments by hand, because the page is only open to the three people on the account..
- 8:09 AM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:dc}`
- 8:15 AM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:tenant}`

### Tue, Apr 20, 2027

- 12:15 PM Brent Kowalski: The data center's technician writes to Dee: stores for seven mailboxes are intact; Anita's and orders@ are damaged and will be rebuilt from logs. He gives April 30. [S1:7]
- 12:48 PM Dolores Marchetti: Lunch on Tuesday. She reads the technician's email twice and then writes it out for the other two. `POST /t/{org}/projects/{project:main}/items/{item:risk1}/comments` "Technician says seven of nine stores are intact. Anita's and orders@ are damaged and they will rebuild them from logs, which they can't promise. They give us..." [S1:7]
- 1:02 PM Dolores Marchetti: `POST /t/{org}/docs` "data-center-email-apr20.pdf"
- 1:02 PM Dolores Marchetti: `POST /t/{org}/docs/{doc:dcmail}/done?p={project:main}`
- 8:12 PM Pradeep Tathineni: `GET /me`
- 8:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mx}/comments` "Dee, this date is before the files exist. If you change the routing on the 30th and the old mail isn't loaded, new mail goes to empty mailboxes and people wi..."

### Wed, Apr 21, 2027

- 7:42 AM Dolores Marchetti: `GET /me`
- 7:49 AM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:mx}`
- 7:57 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:mx}/comments` "You're right, I picked the 30th because it was a Friday I could see. Moved to the 11th and marked it blocked until Anita's mailbox is in."

### Thu, Apr 22, 2027

- 7:55 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/pages/main/sync` "Email outage: read this first Since Monday, March 8, nobody at Brandywine can open email. Our mail was on MailPoint Hosted, MailPoint rents space in a data c..." **(gap)** not recorded: page.updated.
- 8:20 AM Dolores Marchetti: Marguerite in programs keeps asking whether her 11 GB is safe. Dee tries to give her a seat to read the page. `POST /t/{org}/members/invite` **(gap)** expected 201, got 403: A free account is full at 3 people. Deactivate someone to make room..

### Tue, Apr 27, 2027

- 1:12 PM Dolores Marchetti: The 2016 MailPoint contract is only on paper. Dee scans it on the office copier at its highest setting and tries to attach the file. `POST /t/{org}/docs` "mailpoint-contract-2016-scan.pdf" **(gap)** expected 201, got 400: A new account can add files up to 10 MB..
- 1:24 PM Dolores Marchetti: `POST /t/{org}/docs` "mailpoint-contract-2016-lowres.pdf"
- 1:24 PM Dolores Marchetti: `POST /t/{org}/docs/{doc:contract}/done?p={project:main}`

### Wed, Apr 28, 2027

- 8:36 PM Gordon Pfeiffer: The board met at 6:30 in the warehouse break room. Gordon reads out the outage timeline from this page and gets home after nine. `GET /me`
- 8:44 PM Gordon Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:board}/comments` "The board wants no spending over $500 without a written price. The chair can sign off up to $2,000 between meetings if I send her the options in writing. Nob..."

### Thu, Apr 29, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Loading a recovered mailbox into the new tenant: the steps" [S1:8]
- 9:37 AM Pradeep Tathineni: Pradeep prices nothing yet: Dee can do this herself with the steps, and Gordon would rather not bring the board a bill before the files exist. `POST /t/{org}/projects/{project:main}/items/{item:import}/comments` "Dee, I wrote the steps in a Runbook item so you can follow them without me. Nothing here needs a paid hour from anyone yet. If a mailbox fights you, tell me ..."

### Fri, Apr 30, 2027

- 6:40 PM Dolores Marchetti: Brent texts at 5:30 on Friday: the data center's files slip to Monday because a storage controller failed again. `GET /me` [S1:7]
- 6:46 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/pages/main/sync` "Email outage: read this first Since Monday, March 8, nobody at Brandywine can open email. Our mail was on MailPoint Hosted, MailPoint rents space in a data c..." **(gap)** not recorded: page.updated.

### Mon, May 3, 2027

- 10:10 AM Brent Kowalski: The data center's technician sends Dee download links for seven mailboxes, with a note that Anita's and orders@ are still being rebuilt from logs. [S1:7]
- 11:32 AM Dolores Marchetti: `GET /me`
- 11:44 AM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:import}/comments` "Seven links came at 10:10 and all seven are downloading on the office PC. The biggest is Marguerite's at 11 GB and the office line is slow, so it will run th..." [S1:8]
- 12:05 PM Dolores Marchetti: Her daughter graduates from nursing school in Scranton on the 18th, and Dee has taken the Monday through Wednesday around it. `POST /t/{org}/events` "Dee away, graduation"

### Tue, May 4, 2027

- 3:25 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:import}/comments` "Gordon's, mine, Luis's, Imani's and Tyrone's are loaded and each opens with mail from before March 8. I checked the sent folders too. Marguerite's stops part..." [S1:8]
- 3:40 PM Dolores Marchetti: `POST /t/{org}/docs` "cutover-checklist.docx"
- 3:40 PM Dolores Marchetti: `POST /t/{org}/docs/{doc:cutover}/done?p={project:main}`

### Wed, May 5, 2027

- 1:30 PM Dolores Marchetti: Marguerite's import has stopped at 63 percent three times now. `GET /me`
- 1:36 PM Dolores Marchetti: `POST /t/{org}/chat` "Marguerite's 11 GB stops at 63 percent every time with an error that says an item could not be copied. I tried it twice with the office PC restarted in betwe..."
- 7:02 PM Pradeep Tathineni: `GET /me`
- 7:09 PM Pradeep Tathineni: `POST /t/{org}/chat` "Yes. I'm free from 7:30. Leave the office PC on and the import window open, and I'll connect from the screen-share link I'll send you by email."
- 8:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Marguerite's import: found two 150 MB attachments, skipped them, import finished"
- 8:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:import}/comments` "Marguerite's is in. The two big attachments are from a 2021 training video she sent to herself, so I left them out and saved them to a USB stick I'll mail to..."

### Thu, May 6, 2027

- 10:30 AM Brent Kowalski: The data center delivers Anita's rebuilt mailbox and orders@, a day ahead of what the technician had told Dee. [S1:7]
- 1:20 PM Dolores Marchetti: Dee wants Anita to look at a sample of the rebuilt orders@ mail before the whole file goes in, so she tries to put a small export on the page. `POST /t/{org}/docs` "orders-rebuilt-sample.pst" **(gap)** expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files..

### Fri, May 7, 2027

- 7:10 PM Dolores Marchetti: Friday is Dee's day off. She does the last two imports after supper because it can be done from the kitchen table. `GET /me` [S1:8]
- 7:18 PM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:imp2}`
- 7:24 PM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:imp1}` "Anita's 38 GB went in one year at a time from the newest. About 1,846 messages, 4 hours 40 minutes. January and February 2023 came through empty."
- 7:31 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:import}/comments` "All nine are in. That is four days from when the first files arrived. The only thing missing is Anita's January and February 2023, which the technician says ..."
- 7:38 PM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:import}`
- 7:44 PM Dolores Marchetti: `POST /t/{org}/docs` "mailbox-sizes-after-load.pdf"
- 7:44 PM Dolores Marchetti: `POST /t/{org}/docs/{doc:sizes}/done?p={project:main}`

### Mon, May 10, 2027

- 9:21 AM Anita Rao: `GET /me`
- 9:29 AM Anita Rao: `POST /t/{org}/projects/{project:main}/items/{item:imp1}/comments` "I counted the receipts folder. 1,846 are there. January and February 2023 are empty, which is about 60 receipts, and I will rebuild them from the bank. The r..."

### Tue, May 11, 2027

- 6:31 PM Dolores Marchetti: The routing change is the last step. She waited for Tuesday evening so nobody would be in the middle of a long email. `GET /me`
- 6:46 PM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:mx}`
- 6:52 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:mx}/comments` "Changed the routing at 6:40 and sent myself a test from my phone, which arrived in the new account in about ninety seconds. The first message from outside ca..."
- 8:05 PM Gordon Pfeiffer: `GET /me`
- 8:14 PM Gordon Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:mx}/comments` "First new email in nine weeks, a clinic asking where their gloves are. I wrote back from my phone in the driveway and it went out."

### Wed, May 12, 2027

- 12:05 PM Dolores Marchetti: `GET /me`
- 12:11 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/pages/main/sync` "Email outage: read this first Since Monday, March 8, nobody at Brandywine can open email. Our mail was on MailPoint Hosted, MailPoint rents space in a data c..." **(gap)** not recorded: page.updated. [S1:8]
- 12:24 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Status, May 12"
- 12:41 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items` "Where mail lives now and who holds each login"
- 12:49 PM Dolores Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:ask}`

### Thu, May 13, 2027

- 8:50 AM Anita Rao: `GET /me`
- 9:02 AM Anita Rao: `POST /t/{org}/docs` "receipts-summary-2026.xlsx"
- 9:02 AM Anita Rao: `POST /t/{org}/docs/{doc:receipts}/done?p={project:main}`
- 9:14 AM Anita Rao: `POST /t/{org}/projects/{project:main}/items/{item:grant}/comments` "Pulled 412 donor receipts for 2025 and 2026 and the shipment counts for the funder. The report only needs those two years, so the missing 2023 months don't t..."
- 9:20 AM Anita Rao: `PATCH /t/{org}/projects/{project:main}/items/{item:grant}`

### Thu, May 20, 2027

- 8:58 AM Anita Rao: Anita is back from the shipping floor at 9 on Thursday and has watched Outlook open for four minutes every morning for a week. `GET /me`
- 9:05 AM Anita Rao: `POST /t/{org}/projects/{project:main}/items` "The shipping desk PC takes four minutes to open Outlook" [S1:6]
- 9:12 AM Anita Rao: `POST /t/{org}/docs` "shipping-desk-pc-label.jpg"
- 9:12 AM Anita Rao: `POST /t/{org}/docs/{doc:pclabel}/done?p={project:main}`
- 1:44 PM Dolores Marchetti: `GET /me`
- 1:52 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:slow}/comments` "Back from Scranton. I checked Anita's PC and it has 8 GB of memory and a hard disk, not a solid-state drive. The other six machines are about the same age."

### Fri, May 21, 2027

- 6:58 PM Dolores Marchetti: On her Friday off she reads the whole page once before writing to neon1. `GET /me`
- 7:01 PM Dolores Marchetti: `GET /t/{org}/projects/{project:main}`
- 7:05 PM Dolores Marchetti: On her Friday off she writes the request she has been putting off since the mail came back. `PUT /t/{org}/requests/assessment`
- 7:50 PM 1NEON: Thirty minutes of quiet pass and the request goes to neon1 by email. `JOB requests`

### Mon, May 24, 2027

- 9:15 AM Pradeep Tathineni: Pradeep reads the request on Monday morning and opens the page and Anita's item before he writes. `GET /me`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:slow}/comments` "A spinning disk and 8 GB is the whole story for the four minutes. Before I price anything: how many of the seven PCs hold the files people need, and how many..."

### Tue, May 25, 2027

- 12:10 PM Dolores Marchetti: Tuesday after Memorial Day weekend, with a quiet inbox for once. `GET /me`
- 12:21 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:slow}/comments` "Two PCs matter: Anita's and the front desk. The other five are a browser and a printer. Marguerite's laptop is two years old and fine."
- 12:30 PM Dolores Marchetti: `POST /t/{org}/docs` "m365-pricing-printout.pdf"
- 12:30 PM Dolores Marchetti: `POST /t/{org}/docs/{doc:m365}/done?p={project:main}`

### Wed, May 26, 2027

- 6:50 PM Gordon Pfeiffer: `GET /me`
- 7:02 PM Gordon Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:slow}/comments` "The board met tonight and liked the idea of someone watching the mail. The chair is traveling until June 3 and will decide by email by Friday the 4th. Send m..."

### Tue, Jun 1, 2027

- 9:02 AM Pradeep Tathineni: Memorial Day was Monday. Tuesday morning Pradeep finishes the write-up he started on the 24th. `GET /me`
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Watch the mail and the machines" [S1:6]
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The same, plus a new desktop for Anita"
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Wed, Jun 2, 2027

- 12:08 PM Dolores Marchetti: `GET /me`
- 12:15 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/pages/main/sync` "Email outage: read this first Since Monday, March 8, nobody at Brandywine can open email. Our mail was on MailPoint Hosted, MailPoint rents space in a data c..." **(gap)** not recorded: page.updated.
- 12:27 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I can buy a desktop through the nonprofit reseller for about $640, so I'd take the first option and buy Anita's machine myself. Could you set it up like the ..."
- 6:55 PM Gordon Pfeiffer: `GET /me`
- 7:04 PM Gordon Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "$1,260 for the year is inside what the chair can approve, and I like that the first set-up price is written down. I'll send her the page link and the two opt..."

### Thu, Jun 3, 2027

- 9:24 AM Pradeep Tathineni: `GET /me`
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Yes, that works, and it's cleaner: you buy the desktop, I set it up in an hour under the first option's set-up price. If it arrives with a different drive th..."
- 6:30 PM Gordon Pfeiffer: `POST /t/{org}/docs` "note-to-the-chair-jun3.docx"
- 6:30 PM Gordon Pfeiffer: `POST /t/{org}/docs/{doc:chair}/done?p={project:main}`
- 6:41 PM Gordon Pfeiffer: Gordon wants the chair to see April's minutes beside the outage page. He tries to add them and the account is out of files. `POST /t/{org}/docs` "board-minutes-apr28.pdf" **(gap)** expected 201, got 409: A new account holds up to 10 files. Email hello@neon1.tech, and we'll make room once we're working together..

### Fri, Jun 4, 2027

- 7:02 PM Gordon Pfeiffer: The chair emails back at 6:50 on Friday evening: yes to the first option, up to $1,260 for the first year. `GET /me`
- 7:10 PM Gordon Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve` **(gap)** expected 201, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..
- 7:18 PM Gordon Pfeiffer: `POST /t/{org}/chat` "The chair said yes to the first option, up to $1,260. The Approve button won't take it. Is it enough that she wrote it in an email, or do we have to do somet..."

### Mon, Jun 7, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/chat` "The chair's email is enough for me to start, so forward it to me. The account can't record the approval, but I'll write it into the invoice's notes so it sta..."

### Tue, Jun 8, 2027

- 8:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mail-flow checks, patch night for seven PCs, Anita's new desktop set up"

### Wed, Jun 9, 2027

- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`

### Thu, Jun 10, 2027

- 12:44 PM Dolores Marchetti: `GET /me`
- 12:51 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:logins}/comments` "Read the login list against what I know and signed in to the tenant, the registrar and the new monitoring page myself. Anita says her desktop opens Outlook i..."
- 1:02 PM Dolores Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:logins}/accept` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..

### Fri, Jun 11, 2027

- 8:40 AM Gordon Pfeiffer: `POST /t/{org}/chat` "Dee cancelled MailPoint in writing and I'm ending the card that paid them in July. We pay $85 a month for this now instead of $146 for nothing. Thank you for..."
