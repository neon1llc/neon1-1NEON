# SEC-E02: A council's only IT person writes down what it runs before anyone is asked to pay

Brazos Valley Community Council (23 staff and about 40 volunteers at 3 sites), security readiness, simple, core workflow, 2027-02-02 to 2027-04-22.

The council's one IT person signs up for a free account after the pantry's intake PC dies. He lists what the council owns on one shared page. The director and programs lead join. A password lands on the page by mistake, a volunteer feeds a fake login page, the treasurer can't get a seat, and the board's yes has nowhere to be recorded. Pradeep gives one free review; the board does the first steps itself.

Replay: 150 events, 145 calls; 131 native, 4 workaround, 10 gap, 5 outside 1NEON; 7 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Teodoro Villarreal, Operations and IT coordinator | admin | sponsor, tech_contact | The council's only IT person, and its grant writer. Bryan office 7:30 to 4:30 Central, at the pantry Tuesday and Thursday mornings with only his phone. Short lines, counts and dates. Out March 15 to 19. |
| Ruth Ann Kessler, Executive director | editor | decision_maker | Reads on an iPad between meetings, mornings and after 4. Asks what it costs and who has to approve. The board meets the second Tuesday evening. |
| Imani Okafor, Programs director | editor | stakeholder | At the Navasota senior center Mondays and Wednesdays, on a shared laptop or her phone. Writes full sentences at lunch or after 4. |
| Walt Dunning, Board treasurer | outside 1NEON | decision_maker | Retired CPA. Reads a printout Ruth Ann brings to the board. Will not keep another login. |
| Gil Pruitt, Volunteer who built the file server in 2014 | outside 1NEON | stakeholder | Lives in Austin now. Phones Teo on Saturday mornings when he remembers something. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons and evenings. Answers a free account's chat after his own work, in plain words, and gives away only what one person can. |

## Sources

- **S1** [Weaver Technologies, case study](https://www.weavertech.us/case-studies/nonprofit-microsoft-365-hccnc/) (small)
  1. "The council first called Weaver for helpdesk support, since its only IT staff member was overwhelmed."
  2. "During an on-site visit, our team found outdated technology and no central data storage."
  3. "Cost to the council. Weaver donated all services, software and support."
  4. "Assessed the existing IT environment"
  5. "Turned on multi-factor authentication (MFA)"
  6. "Installed Bitdefender virus protection on every computer"
  7. "Repaired a computer that had been written off"
  8. "Finally, we trained staff so they could run the new setup with confidence."
  9. "Founded in 1983, HCCNC coordinates 28 programs for families, children and the elderly in Gillespie County."

## Log

### Tue, Feb 2, 2027

- 9:48 AM Teodoro Villarreal: Monday the pantry's intake PC would not start and the shop wrote it off. Teo has been the only IT person for years, and this morning he searches for free help for a nonprofit. `POST /auth/signup` "Teodoro Villarreal" [S1:1]
- 9:53 AM Teodoro Villarreal: `GET /me`
- 10:21 AM Teodoro Villarreal: `POST /t/{org}/projects` "What we run and what to fix first"
- 10:58 AM Teodoro Villarreal: He writes the read-me between a jammed printer and the 11 o'clock call from the pantry, and types the router login in to show how bad things are. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Read me first: what the council runs on, and what worries me I'm Teo, the council's operations coordinator and, since 2019, also its only IT person. This pag..." **(gap)** not recorded: page.updated. [S1:9]
- 12:41 PM Teodoro Villarreal: At lunch he opens the spreadsheet he has kept since 2019, one row per computer, and attaches it as it is. `POST /t/{org}/docs` "computer-list-feb2027.xlsx" [S1:4]
- 12:41 PM Teodoro Villarreal: `POST /t/{org}/docs/{doc:pcs}/done?p={project:main}`
- 1:12 PM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "The nightly copy of S: has not worked since October 29"
- 1:31 PM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "A 2013 Dell tower under the front desk is our only file storage" [S1:2]
- 1:48 PM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "31 email addresses on the web designer's hosting plan"
- 2:20 PM Teodoro Villarreal: The shop looked at the pantry PC on Monday: $310 to try a new board against $190 for a refurbished machine, so they declined the job. `POST /t/{org}/projects/{project:main}/items` "The pantry's intake PC will not start and the shop wrote it off" [S1:7]
- 3:05 PM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "This year's budget has $0 on the IT line" [S1:3]
- 5:34 PM Pradeep Tathineni: Pradeep checks the day's new sign-ups after his own work and opens the council's account. `GET /me`
- 5:36 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Teo, Pradeep at neon1. The account is free and stays free: three people, 50 items in a project, 10 files. Your read-me is a good start. One thing now: the..."

### Wed, Feb 3, 2027

- 7:07 AM Teodoro Villarreal: Wednesday, 7:07. The office is empty and the first thing he does is read the message. `GET /me`
- 7:09 AM Teodoro Villarreal: `GET /t/{org}/chat`
- 7:21 AM Teodoro Villarreal: He logs into the router and changes the login first, then goes back to the page and takes the old one out. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Read me first: what the council runs on, and what worries me I'm Teo, the council's operations coordinator and, since 2019, also its only IT person. This pag..." **(gap)** not recorded: page.updated.
- 7:40 AM Teodoro Villarreal: Ruth Ann asked on Tuesday at closing what he had been typing all day. He gives her and Imani seats before the Wednesday staff lunch. `POST /t/{org}/members/invite`
- 12:03 PM Ruth Ann Kessler: Ruth Ann opens the invitation on her iPad in the car, between the Rotary lunch and her 1 o'clock. `GET /me`
- 12:06 PM Ruth Ann Kessler: `GET /t/{org}/projects/{project:main}`
- 12:19 PM Ruth Ann Kessler: `POST /t/{org}/projects/{project:main}/items/{item:budget}/comments` "There is $1,200 left on the equipment line from the senior center fans we never bought. I can't spend it on a computer without Walt, and he will want to know..." [S1:3]
- 4:55 PM Imani Okafor: Imani opens her invitation on her phone in the Navasota senior center parking lot after the lunch service. `GET /me`
- 4:58 PM Imani Okafor: `GET /t/{org}/projects/{project:main}`
- 5:12 PM Imani Okafor: `POST /t/{org}/projects/{project:main}/items/{item:intake}/comments` "We checked in 212 households last Thursday, more than any week in January. Right now a volunteer is writing names on a legal pad and I am not sure where the ..."

### Fri, Feb 5, 2027

- 7:52 AM Teodoro Villarreal: `GET /me`
- 8:03 AM Teodoro Villarreal: He wants Pradeep to see how much old grant correspondence lives only in his mailbox, so he tries to attach the whole Outlook file. `POST /t/{org}/docs` "teo-mailbox.pst" **(gap)** expected 201, got 400: size: Too big: expected number to be <=104857600. [S1:4]
- 8:11 AM Teodoro Villarreal: He exports only the list of addresses, with who uses each one and when its password last changed. `POST /t/{org}/docs` "mailbox-list.csv"
- 8:11 AM Teodoro Villarreal: `POST /t/{org}/docs/{doc:mailcsv}/done?p={project:main}`
- 8:24 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:server}/comments` "The tray icon on the server has said predictive failure on disk 1 since the second week of January. I clicked Details once and it told me nothing I could act..."
- 9:02 AM Teodoro Villarreal: The starter list already has a line about a second sign-in step for admins. He widens it to cover every mailbox, since the shared ones are the weak spot. `PATCH /t/{org}/projects/{project:main}/items/{item:mfa}` "A second sign-in step on every mailbox and every admin account" [S1:5]

### Sat, Feb 6, 2027

- 10:34 AM Gil Pruitt: Saturday morning Gil phones from Austin. The router password was also on the postage meter and the old Facebook page, and he thinks the domain registrar too.

### Mon, Feb 8, 2027

- 7:38 AM Teodoro Villarreal: Monday morning at the Bryan office. Gil's call is the first thing on his mind. `GET /me`
- 7:44 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "Gil's 2014 password may still open other things"
- 7:48 AM Imani Okafor: `GET /me`
- 7:52 AM Imani Okafor: `POST /t/{org}/projects/{project:main}/items/{item:who}/comments` "On the days Teo is at the pantry my staff at Navasota wait until lunch for an answer. What I want to know is who the second person is when he can't pick up." [S1:1]
- 8:20 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:who}/comments` "Tuesday and Thursday mornings I'm at the pantry with my phone and nothing else, so that's when I miss calls. Gil used to be my second person. He lives in Aus..." [S1:1]

### Wed, Feb 10, 2027

- 7:52 AM Ruth Ann Kessler: `GET /me`
- 7:55 AM Ruth Ann Kessler: `GET /t/{org}/projects/{project:main}`
- 8:09 AM Ruth Ann Kessler: `POST /t/{org}/projects/{project:main}/items/{item:better}/comments` "Walt's two questions from last night: what does it cost a month, and who is on the hook if Teo leaves. He is fine with free but not with a bill that shows up..."
- 8:12 AM Ruth Ann Kessler: `POST /t/{org}/events` "Board: decide what we do first"
- 12:55 PM Teodoro Villarreal: `GET /me`
- 1:04 PM Teodoro Villarreal: Walt wants to read the page himself instead of waiting for Ruth Ann's printouts. Teo tries to add him as a viewer. `POST /t/{org}/members/invite` **(gap)** expected 201, got 403: A free account is full at 3 people. Deactivate someone to make room..
- 1:10 PM Teodoro Villarreal: `POST /t/{org}/chat` "Walt Dunning is our board treasurer and wants to read the page himself, but the account says it's full at three. Is there a way to give him read-only without..."
- 5:44 PM Pradeep Tathineni: `GET /me`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/chat` "Three is the limit and there isn't a read-only link yet, I'm sorry. Printing the page for him is a fair way to do it. I would keep Imani and Ruth Ann on, sin..."

### Wed, Feb 17, 2027

- 12:34 PM Imani Okafor: Wednesday at the Navasota senior center, on the shared laptop after the lunch service. `GET /me`
- 12:41 PM Imani Okafor: Imani lists which of the council's 17 programs stop when email or the server stops, so the board sees people and not machines. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Read me first: what the council runs on, and what worries me I'm Teo, the council's operations coordinator and, since 2019, also its only IT person. This pag..." **(gap)** not recorded: page.updated. [S1:9]
- 12:58 PM Imani Okafor: She means to attach the count sheet she keeps for the foundation report. She picks the pantry roster instead, which sits beside it in the folder. `POST /t/{org}/docs` "pantry-roster-feb.xlsx" (workaround) Nothing at the upload warns that every seat and neon1 can open what goes in. The roster has 212 households with names, addresses and phones..
- 12:58 PM Imani Okafor: `POST /t/{org}/docs/{doc:roster}/done?p={project:main}`
- 1:38 PM Teodoro Villarreal: `GET /me`
- 1:39 PM Teodoro Villarreal: `GET /t/{org}/chat`
- 1:41 PM Teodoro Villarreal: Teo is at his desk after lunch and sees a new file in the list that he didn't expect. `GET /t/{org}/projects/{project:main}`
- 1:42 PM Teodoro Villarreal: `DELETE /t/{org}/docs/{doc:roster}?p={project:main}`
- 1:47 PM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:who}/comments` "Imani, the spreadsheet you attached at 12:58 was the pantry roster with names, addresses and phone numbers. I deleted it at 1:42. Everyone with a seat can op..."
- 1:52 PM Teodoro Villarreal: `POST /t/{org}/chat` "Imani attached the pantry roster by mistake at 12:58 and I deleted it at 1:42. Did anyone at neon1 open it?"
- 2:22 PM Imani Okafor: `POST /t/{org}/projects/{project:main}/items/{item:who}/comments` "I had two sheets open and picked the wrong one. I'm sorry. Counts only from now on, and nothing with a name in it."
- 6:38 PM Pradeep Tathineni: Pradeep sees the question after his own day and answers from the file list. `GET /me`
- 6:42 PM Pradeep Tathineni: `POST /t/{org}/chat` "No. I saw the file's name and size in the list this evening and never downloaded it, and it's already deleted. Deleting it was right. Keep names out of the p..."

### Thu, Feb 18, 2027

- 12:55 PM Teodoro Villarreal: `GET /me`
- 1:00 PM Teodoro Villarreal: `GET /t/{org}/projects/{project:main}` [S1:4]
- 1:12 PM Teodoro Villarreal: Having walked Bryan on Tuesday and the pantry this morning, he counts what a visiting engineer would write down as serious. `PATCH /t/{org}/projects/{project:main}/items/{item:findings}` "Eight as of today: the copy of S: has not run since October 29; one of the server's two disks is failing; the server is no longer updated; no second sign-in ..." [S1:4]

### Mon, Feb 22, 2027

- 7:31 AM Teodoro Villarreal: `GET /me`
- 7:58 AM Teodoro Villarreal: Over the weekend he decided what he would do first if nobody paid him anything: six steps, an owner for each, and a date he can keep. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Read me first: what the council runs on, and what worries me I'm Teo, the council's operations coordinator and, since 2019, also its only IT person. This pag..." **(gap)** not recorded: page.updated. [S1:4]
- 8:20 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "Copy S: off the tower and restore one file to prove it works"
- 8:31 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "Put virus protection on all 21 computers and see them on one screen" [S1:6]
- 8:44 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "Open the intake PC and try a new drive before anyone buys a machine" [S1:7]
- 8:55 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "Move email and files to one hosted workspace we don't run ourselves"
- 9:08 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "Turn on the second sign-in step for every mailbox" [S1:5]
- 9:20 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "Two 45-minute sessions so everyone can sign in the new way" [S1:8]
- 9:26 AM Teodoro Villarreal: The date field shows 2026 beside the task. He typed last year. `PATCH /t/{org}/projects/{project:main}/items/{item:training}`
- 9:41 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "Apply for the nonprofit licenses" [S1:3]

### Tue, Feb 23, 2027

- 7:50 AM Ruth Ann Kessler: `GET /me`
- 8:06 AM Ruth Ann Kessler: `POST /t/{org}/projects/{project:main}/items/{item:workspace}/comments` "I can only say yes to a move if the licenses are free and I can read three plain sentences to the board on March 9. Write them for me and I will change anyth..." [S1:3]
- 1:09 PM Teodoro Villarreal: Tuesday afternoon, back from the pantry with the application ready to send. `GET /me`
- 1:15 PM Teodoro Villarreal: Back from the pantry, Teo posts the application with the IRS letter and a utility bill. The site promises an answer in eight business days. `POST /t/{org}/projects/{project:main}/items/{item:workspace}/comments` "One: our email and files sit on a 2013 computer and a hosting plan that can't be made safer, and only I can fix either. Two: the nonprofit program gives us t..." [S1:2]
- 1:48 PM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:mail}/comments` "Counted payroll against the 31: 23 staff, 3 shared, and 5 belong to people who have left. One left in 2019 and her password still works."
- 2:10 PM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:mail}/comments` "I'm not deleting the five old mailboxes until Ruth Ann says so, because the 2019 one may hold grant correspondence nobody copied. The foundation report is du..."

### Tue, Mar 2, 2027

- 4:05 PM 1NEON: Seven days after the last change on the page, the daily check-in goes to everyone who has a seat. `JOB quiet`

### Mon, Mar 8, 2027

- 7:10 AM Teodoro Villarreal: The check-in email sat unread until Sunday night. The foundation report went out Friday at 4:50. `GET /me`
- 7:16 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:workspace}/comments` "Sorry for the quiet. The foundation report went in Friday at 4:50 after the printer died twice. The nonprofit program approved us Wednesday, so the 23 licens..." [S1:3]
- 7:33 AM Teodoro Villarreal: The 5th came and went with nothing run on the copy. He moves it to the 26th and means it this time. `PATCH /t/{org}/projects/{project:main}/items/{item:copy}`
- 12:20 PM Imani Okafor: `GET /me`
- 12:28 PM Imani Okafor: `POST /t/{org}/projects/{project:main}/items/{item:intake}/comments` "That is five Thursdays on a legal pad now. The volunteer who keeps it takes it home in his backpack so it isn't left on the counter, and I'm not comfortable ..." [S1:7]

### Tue, Mar 9, 2027

- 6:40 PM Walt Dunning: Ruth Ann reads her three sentences to the board. Walt moves that the equipment line pay for drives and the license fee, and that nothing with a monthly bill be bought. It passes six to none. [S1:3]

### Wed, Mar 10, 2027

- 7:48 AM Ruth Ann Kessler: `GET /me`
- 7:55 AM Ruth Ann Kessler: Before her 9 o'clock she writes down exactly what the board said, because Walt will ask in April what was agreed. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Read me first: what the council runs on, and what worries me I'm Teo, the council's operations coordinator and, since 2019, also its only IT person. This pag..." **(gap)** not recorded: page.updated.
- 12:10 PM Teodoro Villarreal: `GET /me`
- 12:12 PM Teodoro Villarreal: `GET /t/{org}/projects/{project:main}`
- 12:22 PM Teodoro Villarreal: At the end of the meeting Ruth Ann asked Teo to find out whether neon1 would read the plan before he starts moving mail. `PUT /t/{org}/requests/assessment` [S1:4]
- 12:55 PM 1NEON: Thirty minutes pass with no edit, so the request goes to neon1. `JOB requests`
- 1:25 PM Teodoro Villarreal: Wednesday at lunch he drives to the store in College Station, buys the drive himself and keeps the receipt for the folder Walt wants. `POST /t/{org}/projects/{project:main}/items` "500 GB SSD for the pantry intake PC" [S1:7]

### Thu, Mar 11, 2027

- 11:35 AM Teodoro Villarreal: `GET /me`
- 11:40 AM Teodoro Villarreal: Thursday morning at the pantry before doors he swapped the drive, reinstalled Windows from the recovery USB and put the check-in program back. The old drive read fine on an adapter. `PATCH /t/{org}/projects/{project:main}/items/{item:ssd}` "Fresh 500 GB drive in, Windows back from the recovery USB, check-in program installed. It starts in 22 seconds. The old drive read fine on an adapter and the..." [S1:7]
- 4:05 PM Pradeep Tathineni: Pradeep reads the assessment request on Thursday afternoon, then the page and the lists, before answering. `GET /me`
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/chat` "Teo, I read the page, the 21-computer list, the eight findings and your six steps. It's a good list. There is one place I would change the order, and I'd lik..." [S1:4]
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A 90-minute screen share to check the order before you move any mail, no charge"
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Fri, Mar 12, 2027

- 7:42 AM Ruth Ann Kessler: `GET /me`
- 7:46 AM Ruth Ann Kessler: The board told her on Tuesday to say yes if it came free. She reads the option on her iPad and goes to approve it. `POST /t/{org}/projects/{project:main}/items/{item:review}/approve` **(gap)** expected 201, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..
- 7:52 AM Ruth Ann Kessler: `POST /t/{org}/projects/{project:main}/items/{item:review}/comments` "The board said Tuesday to take this if it came free, so in words: approved, Ruth Ann Kessler, March 12. Walt asks if you can give us a letter showing what th..." (workaround) The approval lives in a comment, not on the option..
- 5:06 PM Pradeep Tathineni: `GET /me`
- 5:10 PM Pradeep Tathineni: Walt needs a record of the donated time for the audit. Pradeep drafts the one thing 1NEON offers for money owed, at $0. `POST /t/{org}/projects/{project:main}/invoices`
- 5:13 PM Pradeep Tathineni: He issues it so the donated time sits on the account in the council's own record, though Walt has no seat to open it. `POST /t/{org}/projects/{project:main}/invoices/{bill:donated}/issue`
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:review}/comments` "Walt, there's now a $0 invoice on the project with the usual value in the line, two hours at $150, so $300 donated. You have no seat to open it, so I'll emai..." (workaround) Walt, who has to book the donation, can't open the invoice and gets a letter by email..

### Wed, Mar 17, 2027

- 9:52 AM Imani Okafor: At the Navasota senior center a Wednesday volunteer opens pantry@ webmail to find Thursday's pickup list. A box says her mailbox is full and asks her to sign in again, and she does.
- 10:34 AM Imani Okafor: Teo is in Colorado with his phone off. Forty minutes later the volunteer tells Imani what she typed. `GET /me`
- 10:36 AM Imani Okafor: `POST /t/{org}/projects/{project:main}/items` "A volunteer typed the pantry@ password into a fake mailbox-full page" [S1:5]
- 10:39 AM Imani Okafor: `POST /t/{org}/chat` "Teo is in Colorado with his phone off until Friday. A volunteer typed the pantry@ password into a fake page about 45 minutes ago. What do we do first?"
- 10:44 AM Ruth Ann Kessler: `GET /me`
- 10:46 AM Ruth Ann Kessler: `POST /t/{org}/projects/{project:main}/items/{item:phish}/comments` "I'm calling the web host now. Dolores is sitting with Imani and she is very upset, so please nobody make her feel worse. She did what the page asked."
- 11:09 AM Pradeep Tathineni: Pradeep sees the message at lunch, 12:09 his time. `GET /me`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/chat` "In this order. One: change the pantry@ password from a different computer than Dolores used, and write down the time. Two: ask the host whether pantry@ has a..."
- 11:52 AM Ruth Ann Kessler: `POST /t/{org}/projects/{project:main}/items/{item:phish}/comments` "The host changed the pantry@ password at 11:35 and found a rule forwarding every message to an address at a mail service overseas. It was added at 9:56 and i..."
- 12:20 PM Imani Okafor: `POST /t/{org}/projects/{project:main}/items/{item:phish}/comments` "Eleven intake emails came in between 9:56 and 10:21, each with a first name, a phone number and a household size. Ruth Ann and I are calling those eleven fam..."
- 1:40 PM Ruth Ann Kessler: By afternoon the second sign-in step is not a someday item for her any more. `PATCH /t/{org}/projects/{project:main}/items/{item:mfa}` [S1:5]
- 2:10 PM Imani Okafor: `POST /t/{org}/projects/{project:main}/items/{item:phish}/comments` "We reached nine of the eleven this afternoon and left messages for two. Nobody had sent an address or anything about benefits, only a first name, a phone and..."

### Mon, Mar 22, 2027

- 7:28 AM Teodoro Villarreal: Monday after the trip. He reads the incident item twice before he opens anything else. `GET /me`
- 7:51 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:phish}/comments` "Back this morning and read it twice. The host has no second sign-in step for webmail at all, so a stronger password would not have stopped the forwarding rul..." [S1:5]

### Wed, Mar 24, 2027

- 1:02 PM Pradeep Tathineni: The session runs 1:02 to 2:36 with Teo and Imani. Pradeep says shared boxes first, files by folder, and no touching the tower until two restores work. Imani asks who the second person is. [S1:4]
- 4:50 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:workspace}/comments` "From today's call, in the order I'd do it. One: pantry@, info@ and intake@ first, each with two named owners and the second sign-in step on. Two: the 23 peop..." [S1:5]

### Fri, Mar 26, 2027

- 7:35 AM Teodoro Villarreal: `GET /me`
- 7:41 AM Teodoro Villarreal: The first lane waits for an approved option. The council's plan was approved by its own board in a meeting, not by an option on the page, so he types the reason into the move. `POST /t/{org}/projects/{project:main}/move` (workaround) Leaving the first lane needs an approved option, which an account running its own plan never has, so the board's vote on March 9 lives in the reason text..
- 7:58 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:copy}/comments` "Ran the copy by hand last night, 412 GB in nine hours. This morning I restored the Assistance folder to a laptop and opened a closed case from 2024 without a..."
- 8:02 AM Teodoro Villarreal: `PATCH /t/{org}/projects/{project:main}/items/{item:copy}`

### Mon, Mar 29, 2027

- 8:05 AM Teodoro Villarreal: `GET /me`
- 8:12 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:mfatask}/comments` "Shared boxes moved Friday night and the 23 staff mailboxes over the weekend, eight at a time. All 26 now sign in with the second step. The three shared ones ..." [S1:5]
- 8:15 AM Teodoro Villarreal: `PATCH /t/{org}/projects/{project:main}/items/{item:mfatask}`

### Thu, Apr 1, 2027

- 7:40 AM Teodoro Villarreal: `GET /me`
- 8:52 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "Two Windows 7 computers at the pantry can't take the protection" [S1:6]
- 5:30 PM Imani Okafor: `GET /me`
- 5:36 PM Imani Okafor: `POST /t/{org}/projects/{project:main}/items/{item:intake}/comments` "Thursday's check-in ran on the repaired machine: 207 households, no legal pad, and the volunteers finished half an hour early. The one with the backpack went..." [S1:7]

### Wed, Apr 7, 2027

- 1:10 PM Teodoro Villarreal: Wednesday: two sessions at 8:00 and 12:15 in the Bryan conference room, phones on the table. He opens the page afterward to write down how it went. `GET /me`
- 1:40 PM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items/{item:training}/comments` "19 of the 23 staff signed in the new way in front of me and none got locked out. One forgot her phone and used the code we text instead. The other four are o..." [S1:8]

### Mon, Apr 12, 2027

- 7:55 AM Teodoro Villarreal: `GET /me`
- 8:24 AM Teodoro Villarreal: `PATCH /t/{org}/projects/{project:main}/items/{item:backup}`

### Tue, Apr 13, 2027

- 7:12 PM Walt Dunning: Walt reads Ruth Ann's one-page printout and asks what happens if Teo leaves. Two others can open the accounts now. The board names Imani and Ruth Ann as backups and leaves the old PCs for July. [S1:8]

### Wed, Apr 14, 2027

- 8:20 AM Ruth Ann Kessler: `GET /me`
- 8:27 AM Ruth Ann Kessler: `POST /t/{org}/projects/{project:main}/items/{item:better}/comments` "In February I said better would be Imani and me opening the important accounts without calling Teo. On Monday I read pantry@ from my own phone with the secon..."

### Thu, Apr 15, 2027

- 5:15 PM Imani Okafor: `GET /me`
- 5:17 PM Imani Okafor: `GET /t/{org}/projects/{project:main}`
- 5:29 PM Imani Okafor: `POST /t/{org}/projects/{project:main}/items/{item:trained}/accept` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here.. [S1:8]

### Mon, Apr 19, 2027

- 7:48 AM Teodoro Villarreal: `GET /me`
- 7:57 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/items` "April 19: seven of the eight findings are closed" [S1:6]

### Thu, Apr 22, 2027

- 9:00 AM Teodoro Villarreal: `GET /me`
- 9:05 AM Teodoro Villarreal: `POST /t/{org}/projects/{project:main}/move`
- 9:10 AM Teodoro Villarreal: `GET /t/{org}/chat`
- 9:12 AM Teodoro Villarreal: `POST /t/{org}/chat` "Seven of eight findings are closed and the page is where Ruth Ann and Imani look first now. The old tower has been off the network since April 12, the day th..."
- 6:20 PM Pradeep Tathineni: `GET /me`
- 6:26 PM Pradeep Tathineni: `POST /t/{org}/chat` "A change on the page every few weeks keeps it open, and the keep-it button in the check-in email works too. I'd put a quarterly check on the calendar: restor..."
