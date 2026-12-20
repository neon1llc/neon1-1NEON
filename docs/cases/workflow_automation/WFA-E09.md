# WFA-E09: Lantern Bridge's Airtable becomes a platform: the register, the partner form, the board view

Lantern Bridge Learning (14 staff, 2 offices, about 190 business partners and 31 schools), workflow automation, very involved, custom workflow, 2027-03-01 to 2027-11-19.

A Louisville nonprofit that pairs local businesses with schools has let its Airtable workspace grow into the system everyone depends on, built by interns who have left. With no IT staff, Pradeep inventories what runs, builds a partner self-update form, a donor-record sync and a board view, and writes it all down. A test email to real partners, a student's name typed into a partner form and a run limit that stops every automation test the work before staff take it over.

Replay: 424 events, 408 calls; 394 native, 2 workaround, 15 gap, 13 outside 1NEON; 6 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Renata Okafor, Program Impact Director | admin | sponsor, stakeholder | Mon to Thu 8:30 to 5:00 at the Louisville office, Fridays in schools; reads email on her phone at 7:15 and again after supper; away Jun 21 to Jul 9 |
| Dale Whitfield, Executive Director | admin | decision_maker | Funder trips most weeks, answers from airports in short bursts; signs up to $25,000, the board above that; off Aug 16 to 20 |
| Marisol Vega, Business Partnerships Manager | editor | process_owner, stakeholder | Works remotely from Phoenix on Mountain time all year, 8:00 to 4:30 there, so 11:00 to 7:30 in Louisville in summer; chases partners by phone first |
| Terrence Boyd, School Liaison | editor | process_owner, stakeholder | In school buildings Tue to Thu 7:30 to 3:00 with his phone off in classrooms; types on his phone, in lowercase, after 3:30; summer hours shorter |
| Joanne Park, Data and Development Coordinator | editor | data_owner, stakeholder | Part-time, Mon to Wed 9:00 to 2:00; owns the donor system and the student-data agreements; writes in full careful sentences |
| Imani Cole, Board Treasurer | viewer | observer | A CPA with her own clients; reads the portal after 7:00 pm and on weekends; the board meets the second Tuesday of each month at 6:00 pm |
| Hector Salinas, Owner, Salinas Auto Body | outside 1NEON | business_partner | Fills in forms on his phone between estimates; outside the organization |
| Gwen Ashby, Data Privacy Officer, Eastfield Public Schools | outside 1NEON | school_district_privacy | Replies in writing within two school days; outside the organization |
| Kyle Brandt, Former data intern | outside 1NEON | former_builder | Left in 2025, now at a university; answers email when he feels like it |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Tonkean (In4All case study), platform partner case study](https://www.tonkean.com/blog/changemakers-case-study-how-in4all-used-automation-to-solve-their-crm-problem) (mid)
  1. "In4All needed to turn their existing Airtable workspace into something more like a true platform."
  2. "In4All doesn't have IT or dev support for tasks like these."
  3. "we had to coordinate with the time zones"
  4. "the simpler the solution is, the better."
  5. "Tyler created an automation spreadsheet that really spells out what automations are in use"
  6. "we realized that one of our big needs was to tighten up our automations and documentation of them."
  7. "They have good ideas. But they don't necessarily know how to execute."

## Log

### Mon, Mar 1, 2027

- 8:42 AM Renata Okafor: Renata emails Pradeep from her desk: the Airtable workspace two interns built has become the system everyone relies on, and nobody left knows how it works. [S1:1]
- 9:09 AM Pradeep Tathineni: `GET /me`
- 9:21 AM Pradeep Tathineni: After a twenty-minute call with Renata, Pradeep opens the organization. `POST /orgs` "Lantern Bridge Learning"
- 9:37 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:14 AM Pradeep Tathineni: Renata sends a photo of the whiteboard from the staff retreat, where Lantern Bridge wrote down how it wants every project to move, and Pradeep types the lanes in. `PUT /t/{org}/workflows`
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects` "Airtable becomes our platform: partners, schools and placements" [S1:2]
- 6:12 PM Renata Okafor: Renata opens the invitation on her phone after supper. `GET /me`
- 6:24 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items` "Our Airtable grew into the platform we run the whole program on, and nobody can tell me what is inside it" [S1:1]
- 6:41 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "There is no IT person here. When something breaks, Joanne googles it and I text Kyle, who left in 2025. I don't need a new system, I need to stop being afrai..." [S1:2]

### Tue, Mar 2, 2027

- 7:46 AM Dale Whitfield: Dale opens the invitation from a gate at the Cincinnati airport on his way to a funder lunch. `GET /me`
- 7:52 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "My side of this: the board asked for one dashboard in September and I can't get a straight count of active partners from anybody. Renata's description is rig..." [S1:1]
- 9:58 AM Pradeep Tathineni: `GET /me`
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What each person touches in Airtable in a normal week, and what they do when it goes wrong" [S1:3]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No student names or ID numbers outside the placement base, and nothing about a minor in any tool a district has not approved"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A schema export of each base: table names, field names and types, with every student row left out"
- 4:58 PM Joanne Park: Joanne opens the invitation at home on Tuesday after her shift, when Renata forwards the project link. `GET /me`
- 5:07 PM Joanne Park: `GET /t/{org}/projects/{project:main}/items/{item:cn1}/comments`
- 5:19 PM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:cn1}/comments` "Thank you for starting there. For the record, three of our five district agreements also say we may not send a student's name to any vendor outside the U.S.,..."

### Wed, Mar 3, 2027

- 11:31 AM Marisol Vega: Marisol opens the invitation at 9:30 Phoenix time, between two partner calls. `GET /me`
- 11:44 AM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "I'm on Mountain time and don't change clocks, so my 8 is Louisville's 10 in winter and 11 in summer. Please don't book me before 10 their time, and my calls ..." [S1:3]
- 4:10 PM Terrence Boyd: Terrence opens the invitation after school lets out at Westbrook Middle. `GET /me`
- 4:22 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "fine by me. tue wed thu im in buildings and cant look at my phone, so if you want me come thursday after 3:30 or find me at westbrook"
- 6:48 PM Imani Cole: Imani reads the invitation after her last client call of the day. `GET /me`

### Thu, Mar 4, 2027

- 9:26 AM Renata Okafor: `GET /me`
- 9:41 AM Renata Okafor: `POST /t/{org}/docs` "airtable-field-lists-four-bases.csv"
- 9:42 AM Renata Okafor: `POST /t/{org}/docs/{doc:schema}/done?p={project:main}`
- 9:58 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:schema}/comments` "All four are in one file. The Placements base has a column called Notes that I think has students' first names in it, so I took those rows out, but I may hav..."
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Four Airtable bases: Partners, Schools, Placements and Events" [S1:6]
- 12:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Little Green Light, the donor system, and a Monday CSV that Joanne moves by hand"

### Mon, Mar 8, 2027

- 9:02 AM Pradeep Tathineni: `GET /me`
- 9:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Today from 9:30 to about 12:30 I'm sharing screens with Renata and Joanne. I will click nothing without asking, and I won't open the Placements rows, only th..."
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Screen share with Renata and Joanne: every Automations tab opened and counted, 23 found across four bases" [S1:5]
- 1:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Zapier account with eleven zaps, owned by Kyle's personal email"
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nobody left knows why the automations exist, and the accounts they run under belong to someone who left"
- 4:12 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:zap}/comments` "I tried the password reset after we hung up and it goes to Kyle's gmail. So I can't get in either. I'm sorry, I honestly thought the account was ours."
- 4:49 PM Pradeep Tathineni: Pradeep emails Kyle Brandt at his university address and asks him to move the Airtable owner login and the Zapier account to a shared Lantern Bridge mailbox.

### Tue, Mar 9, 2027

- 10:42 AM Pradeep Tathineni: `GET /me`
- 2:10 PM Pradeep Tathineni: Marisol shares her screen from Phoenix at noon her time, between a call with an electrician's wife and one with a hospital's volunteer coordinator. `POST /t/{org}/projects/{project:main}/items` "Two hours with Marisol: she updates three partners by hand while I watch, 22 minutes for the three"
- 2:34 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "That 22 minutes was a good day. I've got a call list of 60 owners I haven't reached since the fall and I do the updates on Friday afternoons when Louisville ..." [S1:3]

### Wed, Mar 10, 2027

- 11:07 AM Joanne Park: `GET /me`
- 11:21 AM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:lgl}/comments` "Before anyone adds a connection to the donor system, I need to say that it also holds donors' home addresses and giving amounts. I would like the sync to car..."
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lgl}/comments` "That's a better line than the one I had in mind. I'll write it down as a requirement: the sync moves business name, gift type and date, and the donor record ..."
- 12:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The sync between the donor system and Partners carries a business's name, gift type and date, and nothing about a person"

### Thu, Mar 11, 2027

- 1:41 PM Pradeep Tathineni: Pradeep spends Thursday afternoon at Westbrook Middle watching Terrence pull a career-day list together between the end of seventh period and the buses. `POST /t/{org}/projects/{project:main}/items` "An afternoon at Westbrook Middle with Terrence: he builds one career-day list from the Partners base and a text thread"
- 3:12 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "the principal asked me for a list by career cluster and i sent her last years pdf because i didnt trust what was in the base. she knew it was old"

### Fri, Mar 12, 2027

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A school gets one page of partners by career cluster that is never more than a week old"
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A partner can correct their own hours, contact and what they offer without calling Marisol"
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every automation has a name, an owner, a reason and a way to switch it off, written in one place anyone on staff can open" [S1:6]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours a week Marisol spends chasing partner updates by phone and retyping them"
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Partners whose contact person was confirmed in the last twelve months"

### Mon, Mar 15, 2027

- 9:55 AM Dale Whitfield: `GET /me`
- 10:03 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "I can phone Kyle's old professor if he keeps ignoring emails, so tell me when it's time. A board member also asked on Friday why we aren't on Salesforce like..."
- 3:30 PM Pradeep Tathineni: Kyle answers a week after the first email, from a conference, and says he will move both accounts on Wednesday. `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "Kyle wrote back. He'll move the Airtable owner login and the Zapier account to the shared mailbox Renata made, on Wednesday. Dale, hold the phone call for now."

### Tue, Mar 16, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joanne's Monday donor export timed: 88 minutes, fourteen columns, and two rows she retypes because the names differ" [S1:6]
- 11:03 AM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:t20}/comments` "Watching me do it was fair, and I'm glad you timed it. The two names that differ are the same bakery, 'Sweet Crumb' and 'Sweet Crumb Bakery LLC', and I fix t..."

### Wed, Mar 17, 2027

- 1:28 PM Renata Okafor: `GET /me`
- 1:40 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:zap}/comments` "The shared mailbox is automation@lanternbridge, and I'm the only person with its password for now. Kyle says both accounts moved this morning and I can see t..."
- 1:56 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rk1}`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/docs` "automation-register-v1.xlsx" [S1:5]
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:reg1}/done?p={project:main}` [S1:5]
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "The register is under Files: 23 Airtable automations and 11 zaps, one row each, with what starts it, what it changes, who it emails and what happens if it st..." [S1:5]

### Thu, Mar 18, 2027

- 10:20 AM Joanne Park: `GET /me`
- 10:36 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/stream` "I just read row 17: a zap emails every partner contact on the first of the month, 'Please confirm your hours', and it has been doing it since 2024. No wonder..."
- 10:51 AM Joanne Park: `POST /t/{org}/projects/{project:main}/stream` "Row 17 also emails four contacts at businesses that closed. I had asked in January whether we could stop it and nobody could find where it lived. Can we turn..."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A zap from 2024 emails every partner contact on the first of the month, including four at businesses that have closed"
- 11:44 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Turn it off. I'd rather have a stale hour than another email to a business that has been closed since the pandemic. Marisol can call the ten biggest partners..."
- 12:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}` "Zap 17 was turned off by Renata on March 18, with its steps copied into the register first. It comes back as a message people can answer in a link, once the ..." [S1:5]

### Fri, Mar 19, 2027

- 4:15 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "two principals told me last year they were embarrassed by that monthly email going to a bakery that closed. i never knew where it came from either"

### Mon, Mar 22, 2027

- 10:24 AM Pradeep Tathineni: `GET /me`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, March 22: 34 automations counted, two accounts recovered, and one email stopped" [S1:4]
- 7:20 PM Imani Cole: `GET /me`
- 7:31 PM Imani Cole: `POST /t/{org}/projects/{project:main}/items/{item:u1}/comments` "As treasurer, the sentence I care about is 'I can't get a straight count of anything.' If the register shows who can change what, I'll be able to tell the au..."

### Tue, Mar 23, 2027

- 11:08 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:u1}/comments` "Thanks for putting 'less broken than they feared' in writing. I'm sending the status to the board chair as it is."

### Wed, Mar 24, 2027

- 1:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Mar 25, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: write it down and tidy it: the register, one owner for each automation, and the dead ones removed" [S1:6]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: write it down, then a partner update form, a sync with the donor system, and one board view, all inside the tools you already have" [S1:4]
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: move to a nonprofit CRM, the kind the food bank uses, and retire Airtable for partners"
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three options written and priced from the register, the five requirements and the district agreements"
- 6:37 PM Renata Okafor: `GET /me`
- 6:51 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "B is what I'd have written if I knew how. My worry is the approval queue: Marisol is already behind, and I don't want a queue I add to her pile."

### Fri, Mar 26, 2027

- 12:12 PM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "Gil asked about the CRM again at the chamber lunch, and he's a nice man who runs a software shop. I'll tell him what C costs in months, not dollars, because ..."

### Mon, Mar 29, 2027

- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "Dale, that's exactly why C is written down. A bigger system is not wrong, it is just a second project that starts after this one. With nobody on staff to run..." [S1:4]
- 1:05 PM Joanne Park: `GET /me`
- 1:18 PM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I like that the sync only carries three things. If it ever starts to carry a fourth, I want to be the person who finds out first, so can the register list me..."

### Thu, Apr 1, 2027

- 3:52 PM Terrence Boyd: `GET /me`
- 4:03 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "the school list is the part i care about. if a principal can open one page on her phone and see who is coming in april thats worth more to me than the board ..."
- 6:40 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Honest answer: I have ideas, like texting owners a Thursday reminder, but I wouldn't know how to build them. If the form works, I'd gladly stop being the hum..." [S1:7]

### Fri, Apr 2, 2027

- 11:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 12:44 PM Dale Whitfield: `POST /t/{org}/events` "Board meeting: the three options for the Airtable work"

### Mon, Apr 5, 2027

- 10:12 AM Pradeep Tathineni: `GET /me`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 12:25 PM Dale Whitfield: `GET /me`
- 12:33 PM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I could sign B under my own limit, but Gil would never forgive the surprise. I'm giving the board the numbers on the 13th, and I'll sign the next morning unl..." [S1:4]

### Tue, Apr 6, 2027

- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Wed, Apr 7, 2027

- 7:09 PM Imani Cole: `GET /me`
- 7:24 PM Imani Cole: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Two questions for the board packet. What does Lantern Bridge pay each month after you leave, and if the Zapier plan lapses again, what exactly stops working?"

### Thu, Apr 8, 2027

- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Imani: about $30 a month for Zapier and nothing else new. If it lapses, the donor sync and the approved-change step stop, and the board view freezes at its l..."
- 11:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Zapier Starter plan, paid by Lantern Bridge on its own card"

### Fri, Apr 9, 2027

- 3:50 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:optc}/comments` "For the record, I don't want a new system. I've spent six years learning where everything is in Airtable and I'd rather it stopped being a mystery than start..." [S1:4]

### Mon, Apr 12, 2027

- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two board packet pages written: what B costs each month after handover and what stops if a plan lapses"

### Tue, Apr 13, 2027

- 6:52 PM Dale Whitfield: The board meets at Louisville's chamber office at six; Dale presents the three options in ten minutes and takes questions.
- 8:11 PM Imani Cole: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The board was fine with B. Gil asked for the dashboard in September and the chair asked that the register be readable by a non-technical trustee, which I vol..."

### Wed, Apr 14, 2027

- 8:08 AM Dale Whitfield: `GET /me`
- 8:12 AM Dale Whitfield: `GET /t/{org}/projects/{project:main}/contract`
- 8:17 AM Dale Whitfield: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:31 AM Dale Whitfield: Dale signs from his hotel room in Columbus before a breakfast with a funder. `POST /t/{org}/agreement/sign`
- 8:44 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 8:55 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed, with the conditions we talked about on the phone. Renata, you own this on our side and I'm in Chicago until Friday."
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 1:42 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 1:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 2:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Apr 15, 2027

- 9:50 AM Pradeep Tathineni: `GET /me`
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Register"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Partner form"
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Donor sync"
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Board view"
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Write it down and tidy"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Partner form, approval queue and donor sync"
- 10:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "School list, board view and handover"
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The register, current and owned"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Partners correct their own rows and Marisol approves"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "School list, board view and a team that can run them"
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/events` "Monday check-in: Renata, Marisol, Joanne and Pradeep" [S1:3]

### Mon, Apr 19, 2027

- 9:04 AM Pradeep Tathineni: `GET /me`
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A copy of the Partners, Schools and Placements bases with 300 made-up students and the real partner list"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Find an owner for the eight automations nobody claims" [S1:6]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rename every automation with its base, what it does and who owns it" [S1:6]
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Switch off the six dead automations and delete the three copies, one at a time, with its steps saved first" [S1:6]
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Delete the three copies of the welcome email in Partners"
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write 'If this breaks' on one page: where to look first, who to call, how to switch each email off" [S1:6]
- 1:34 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ta}/comments` "Rows 3, 9 and 12 are mine: I built the Events reminder with a YouTube video in 2023 and forgot it. I don't recognize 14, 15, 19 or 22, and 20 may be Kyle's e..."
- 1:51 PM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:ta}/comments` "20 is the Monday export I run, just a prettier name than I would give it. 15 and 22 look like they update the Schools base when I change a liaison, so I'd le..."

### Tue, Apr 20, 2027

- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcopy}`
- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy base built: three tables copied, 300 made-up students loaded, real partner rows kept for realistic testing"
- 5:12 PM Renata Okafor: `GET /t/{org}/projects/{project:main}/items/{item:tcopy}/comments`

### Wed, Apr 21, 2027

- 10:35 AM Joanne Park: `GET /me`
- 10:49 AM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:tcopy}/comments` "I read all 300 student rows and none is a child I know. Eleven have the surname of a staff member, which is probably chance, but I swapped those so nobody ha..."

### Fri, Apr 23, 2027

- 11:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcopy}`

### Mon, Apr 26, 2027

- 1:37 PM Renata Okafor: `GET /t/{org}/projects/{project:main}/items/{item:tc}/comments`
- 1:44 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:tc}/comments` "Yes to deleting the three welcome copies and the five dead ones that are plainly Kyle's tests. Keep the sixth, 'Schools: liaison changed', until Terrence has..."

### Tue, Apr 27, 2027

- 3:12 PM Pradeep Tathineni: Pradeep switches on the copy base's own 'Confirm hours' automation to see whether it fires on edit, forgetting that the copy kept real partner emails. `PATCH /t/{org}/projects/{project:main}/items/{item:tc1}` "Welcome, Welcome v2 and Welcome copy fire together on a new partner. Testing the replacement on the copy base."
- 3:38 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/stream` "Pradeep, the owner of Meyer Plumbing just phoned asking who you are and why he got 'Test: please confirm your hours' twice. That's three calls in a row now, ..."
- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A test automation on the copy base emailed 38 real partners 'Test: please confirm your hours'"
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "I'm sorry, Marisol. That was mine. I'll write a two-line apology you can read or paste when the owners call, and from now on every email and phone number in ..."
- 4:20 PM Hector Salinas: Hector Salinas replies to the test email from his phone, at a customer's counter, offering new hours and asking whether this is the new thing the schools are talking about.
- 4:41 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Please don't beat yourself up; it was thirty-eight emails, not a thousand. But I do want the rule written down, because the next person who copies a base won..."
- 5:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A copy of any base starts with every email and phone number replaced and every automation switched off"
- 5:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}` "Switched off at 3:21 pm. Marisol called the nine owners who replied. The copy's emails are now rewritten to Pradeep's address, and the rule is written down i..."

### Wed, Apr 28, 2027

- 10:48 AM Pradeep Tathineni: Dale's check for the deposit arrives at the Broadway office; Joanne walks it to the bank on her lunch. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Thu, Apr 29, 2027

- 12:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eight unclaimed automations traced one by one: three are Renata's, two Joanne's, two Kyle's tests, one I left on for now"

### Fri, Apr 30, 2027

- 1:10 PM Renata Okafor: `PATCH /t/{org}/projects/{project:main}/items/{item:ta}`

### Mon, May 3, 2027

- 9:21 AM Pradeep Tathineni: `GET /me`
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tb}`

### Wed, May 5, 2027

- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Register v2: every row has an owner, what stops if it stops, and who is told, 34 rows renamed on the Airtable side" [S1:5]

### Thu, May 6, 2027

- 7:18 PM Imani Cole: `GET /me`
- 7:36 PM Imani Cole: `POST /t/{org}/projects/{project:main}/items/{item:tb}/comments` "I read the register as a non-technical trustee. I could follow 29 rows, and five say 'webhook' or 'trigger' without saying what happens to a person. Fix thos..." [S1:6]

### Fri, May 7, 2027

- 10:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tc}` "Five dead ones and the three copies are deleted, each with its steps saved in the register first. 'Schools: liaison changed' stays on until Terrence has look..."
- 11:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tc1}`
- 11:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tb}`

### Mon, May 10, 2027

- 1:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Monday notes: the register has 34 rows and 3 blanks left, the deletion list is signed, Imani's read is the last thing before May 14. Marisol, the form is nex..."

### Tue, May 11, 2027

- 12:41 PM Pradeep Tathineni: `POST /t/{org}/docs` "if-this-breaks-guide-v1.pdf"
- 12:41 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:guide1}/done?p={project:main}`
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:td}/comments` "The guide is attached. It is five pages and the first page is only a table of 'if you see this, do this'. Renata, read it with a coffee and mark every word y..."
- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Guide v1 written in plain words: the 'if you see this, do this' table, five emails and how to switch each off" [S1:6]

### Wed, May 12, 2027

- 5:25 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:td}/comments` "I guessed at 'idempotent', 'payload' and 'schema'. Everything else I could follow, and I tried the 'switch off an email' steps on the copy and they worked on..." [S1:6]

### Thu, May 13, 2027

- 10:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:td}` "Version 2 replaces idempotent, payload and schema with plain words, and adds a page on how to make a clean test copy."

### Fri, May 14, 2027

- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The register is current, every automation has an owner, and the guide is written" [S1:6]
- 11:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` **(gap)** not recorded: project.updated.

### Mon, May 17, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The partner update form: five things a partner can change on their own row, from a link made for them" [S1:7]
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The approval queue: one view for Marisol where each change is approved or sent back, and nothing reaches Partners before she acts"
- 9:58 AM Pradeep Tathineni: Pradeep types the due date as May 4 instead of June 4 and misses the month. `POST /t/{org}/projects/{project:main}/items` "The donor sync: business name, gift type and date, matched by partner number"
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:th}`

### Tue, May 18, 2027

- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Form built on the copy base: five fields, a link per partner, and a Partner Updates table that records who changed what"

### Wed, May 19, 2027

- 3:50 PM Marisol Vega: `GET /me`
- 4:05 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:tg}/comments` "I tried the queue on the copy with five fake changes. I like that the old value sits next to the new one, but the buttons are on the right and on my phone I ..."

### Thu, May 20, 2027

- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tg}/comments` "Moved the approve and send-back buttons to the left of each row and cut the columns to old value, new value and the partner's name. Try again, and tell me if..."

### Fri, May 21, 2027

- 5:30 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:tg}/comments` "Better. I approved eleven changes in the parking lot before a call and my thumb didn't hit the wrong one once. One thing: a phone that said '502-555-0142 ext..."

### Mon, May 24, 2027

- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tg}` "Approved updates now write the phone as typed and keep an extension. The old rule stripped anything that wasn't a digit, which is also why 14 partner phones ..."

### Tue, May 25, 2027

- 12:48 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:tf}/comments` "tried the form on my phone in the westbrook parking lot. the hours box wants a number but most owners will type 'saturdays'. can it take words"

### Wed, May 26, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tf}/comments` "It takes words now. 'Hours they can give' is a short text and a separate pair of checkboxes for weekdays and Saturdays, so the school list can still sort. If..."
- 12:25 PM Joanne Park: `GET /me`
- 12:40 PM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:th}/comments` "I ran the sync on twelve partners. Nine matched, two have the same name as a different business, and one gift was a person who happens to share a name with a..." [S1:4]

### Thu, May 27, 2027

- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:th}/comments` "Joanne, the two same-name pairs now land in a list for you instead of being merged. I would sooner you decide twice a week than have the Zap decide wrongly o..."
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Donor sync and approval queue tested end to end on the copy: 40 changes in, 37 applied, three sent back correctly"

### Fri, May 28, 2027

- 11:03 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tf}`
- 11:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tg}`
- 11:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:th}`

### Tue, Jun 1, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot at Westbrook Middle and Garfield High: 22 partners, four weeks, and one question for each principal"
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:08 PM Terrence Boyd: `GET /me`
- 6:19 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "22 is right, 14 for westbrook and 8 for garfield. i left out the two partners who only take students in the fall because they wont answer in june anyway"

### Wed, Jun 2, 2027

- 2:26 PM Marisol Vega: Marisol sends each of the 22 partners their own link from her own email after lunch in Phoenix, one at a time so each message sounds like her and not a mailing. [S1:3]
- 5:42 PM Renata Okafor: `POST /t/{org}/events` "Renata away"

### Thu, Jun 3, 2027

- 3:34 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "the westbrook principal opened the school list on her phone in the hallway and found a partner for her eighth grade career day without calling me. first time..."
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot set up: 22 links generated and checked one by one, the school list published for two schools, the queue watched"

### Mon, Jun 7, 2027

- 1:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Monday notes: 15 of the 22 pilot partners have used their link, 41 changes are waiting and Marisol will clear them tomorrow. Terrence, please ask the Garfiel..."
- 2:04 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`
- 2:11 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`

### Tue, Jun 8, 2027

- 6:21 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/stream` "Approved 41 changes in about twenty minutes from my kitchen. Last month 41 changes was my whole Friday."

### Wed, Jun 9, 2027

- 12:46 PM Joanne Park: `GET /me`
- 12:58 PM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:th}/comments` "I did not export anything on Monday for the first time in four years, and the partner list agreed with the donor system on Tuesday morning anyway. Three new ..." [S1:1]

### Thu, Jun 10, 2027

- 3:52 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items` "the garfield principal wants the school list to show how students get to a partner, bus or parent drive or walking"

### Fri, Jun 11, 2027

- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rqs}/triage`

### Mon, Jun 14, 2027

- 7:38 PM Hector Salinas: Hector fills in his partner link on his phone between two estimates and, in the box for a message to Marisol, writes that he is taking Jaylen M. from Garfield again this fall.
- 7:38 PM 1NEON: The Zap that tells the staff chat about a new update copies the partner's whole message into the channel, as the register says it does.

### Tue, Jun 15, 2027

- 9:52 AM Joanne Park: `GET /me`
- 10:04 AM Joanne Park: `POST /t/{org}/projects/{project:main}/stream` "Pradeep, a message in the staff chat last night from Salinas Auto Body names a student, first name and last initial, and says where he will work this fall. O..."
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A partner typed a student's first name and last initial into the update form, and the chat Zap copied it to a staff channel"
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "My mistake in the design, not Hector's. I put a free-text box on a public form and then copied whatever came in to a chat. I should have asked what a partner..."
- 10:48 AM Renata Okafor: `GET /me`
- 10:55 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Pause the chat Zap and the free-text box today. Joanne, please send Gwen the facts this morning in your words, since you hold the agreement and she knows you..."
- 11:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`
- 12:40 PM Joanne Park: Joanne emails Gwen Ashby at Eastfield Public Schools with what was typed, where it appeared, who saw it and when it was removed.
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "June 14 incident: the message removed, the row blanked, every channel searched for the name, the Zap's history checked"

### Wed, Jun 16, 2027

- 10:18 AM Gwen Ashby: Gwen replies in writing: this is not a reportable breach under the data agreement, but Lantern Bridge must log it, say what changed, and keep free text from outside people out of open channels. **(gap)** A district privacy officer answers by email, and her reply sits outside the project it is about..
- 10:50 AM Renata Okafor: Renata reads Gwen's note and sees that the lanes have nowhere for a privacy read between the pilot and the roll-out, so she adds the lane on her own account. `PUT /t/{org}/workflows`
- 11:12 AM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Gwen's paragraph is in our incident log for the district: what was typed, who saw it, when it was removed and what we changed. She asked that we keep it for ..."
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Take the free-text box off the form, add a private note to Marisol, and make the chat post carry only the business's name"
- 12:05 PM Joanne Park: Joanne files the one-paragraph record in Eastfield's incident log and keeps a copy on the shared drive, since Gwen asked for three years. **(gap)** The district's own incident record has no home in the project: the incident item cannot be kept for a stated period or shared with the district's officer..

### Thu, Jun 17, 2027

- 7:44 AM Dale Whitfield: `GET /me`
- 7:51 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "I'll agree this one on Monday when I'm off the road, it's well under my $2,500 line. Please don't touch the real form before then, even if it feels like a te..."
- 11:04 AM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "the garfield principal heard about it from hector, who felt terrible. i told her it was a form problem and not his fault, and that gwen already knows"

### Mon, Jun 21, 2027

- 7:46 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 9:38 AM Pradeep Tathineni: `GET /me`

### Tue, Jun 22, 2027

- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Free text off the form, private note box to Marisol, chat Zap posting only a business name, register rows updated"
- 1:04 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc3}` "The form now has no free-text box that reaches a channel. The private note goes only to Marisol's inbox, the chat Zap posts a business name and a link, and t..."
- 1:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 3:12 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "I used the new note box on three partners and the text only came to my inbox. Hector sent his again with no names, and added that Jaylen's mother says thank ..."

### Thu, Jun 24, 2027

- 4:08 PM Terrence Boyd: `GET /me`
- 4:19 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/stream` "renata is out so im the daily person. i checked the school list at both buildings today and it was right, except one partner at garfield who closed in may an..."

### Fri, Jun 25, 2027

- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Terrence, that closed partner is a good test. I'll add a 'closed' choice to the form so a partner or Marisol can retire a row and it vanishes from the school..."

### Mon, Jun 28, 2027

- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Monday notes with Renata away: the new note box is live for all 22 pilot partners, 19 of them have used their link, and Terrence checks the school list each ..."

### Wed, Jun 30, 2027

- 7:12 PM Imani Cole: `GET /me`
- 7:25 PM Imani Cole: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "Year-end closes tonight. For the audit file, the deposit is recorded in April and nothing else for this project falls in the fiscal year, so please don't dat..."

### Fri, Jul 2, 2027

- 11:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot week four: 19 of 22 partners have used their link, 112 changes approved, none applied to the wrong row"

### Tue, Jul 6, 2027

- 1:49 PM Joanne Park: `GET /me`
- 2:02 PM Joanne Park: `POST /t/{org}/projects/{project:main}/items` "Joanne's data-flow sheet: every field on the form, where it goes, who can see it there, and whether a student could ever be in it" (workaround) A data-flow review is recorded as a sign-off item that someone closes by hand, with no list of what was reviewed and no stamp..

### Thu, Jul 8, 2027

- 3:27 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "pilot is fine from my side. both principals open the list on their own now and the garfield one asked if the bus column can wait til fall, which i said yes"

### Fri, Jul 9, 2027

- 10:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk1}` "Passed on July 8: 19 of 22 partners used their own link, 112 changes were approved and none landed in the wrong row, both principals open the list on their o..."
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Jul 12, 2027

- 8:48 AM Renata Okafor: Renata's first morning back; she reads the pilot's thread on her phone before she gets to the office. `GET /me`
- 8:57 AM Renata Okafor: `GET /t/{org}/projects/{project:main}/items/{item:chk1}/comments`
- 9:11 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "I read three weeks of this on the plane home and I'm glad the June 14 mess is written down plainly. Go ahead with the roll-out once Joanne has signed her sheet."
- 9:34 AM Joanne Park: `GET /me`
- 9:52 AM Joanne Park: `PATCH /t/{org}/projects/{project:main}/items/{item:sodf}` "Traced all 31 fields and nine automations. Four rows can touch a person's contact details, none a student. The only place a student can be is the placement b..."
- 10:21 AM Pradeep Tathineni: `GET /me`
- 10:36 AM Pradeep Tathineni: The pilot is signed off, so the second payment on the fixed price falls due; Imani asked that it be dated after the fiscal year closed. `POST /t/{org}/projects/{project:main}/invoices`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Send the other 168 partners their own links in four batches of about 40, with Marisol approving as they land"
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One school list for all 31 buildings, with each liaison's own filtered page"

### Tue, Jul 13, 2027

- 1:44 PM Joanne Park: `PATCH /t/{org}/projects/{project:main}/items/{item:pur1}`

### Wed, Jul 14, 2027

- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roll-out prepared: 168 partner links generated in four batches, the reminder text written in Marisol's voice, six bounces handled"

### Mon, Jul 19, 2027

- 12:18 PM Marisol Vega: Marisol sends the first batch of 40 links from her Phoenix kitchen table on a Monday, personally, not in a mailing.
- 1:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Monday notes: the first batch of 40 links went out this morning and 11 were used before lunch. Renata is reading the data-flow sheet, and Dale has the June c..."
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Batch one watched: 40 links, 11 used in the first day, three partners wrote back asking whether the form is legitimate"

### Wed, Jul 21, 2027

- 3:20 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:tr2}/comments` "liaisons are scattered in july, i reached 9 of 31 by phone this week. if we do the training in the first week of august ill get most of them before schools open"

### Mon, Jul 26, 2027

- 1:02 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:tr1}/comments` "Batch two went out this morning my time. July is slow: only 31 percent of the first two batches have used their link, against two thirds in the pilot, becaus..." [S1:3]
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tr1}/comments` "I'd leave the batches where they are and send one reminder in September rather than chasing now. Zap 17, the old monthly email that went to closed businesses..." [S1:4]
- 2:48 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items` "Text the owners a Thursday reminder with a one-tap link, since half of them never open email" [S1:7]

### Tue, Jul 27, 2027

- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rqt}/triage`

### Wed, Jul 28, 2027

- 3:38 PM Terrence Boyd: `POST /t/{org}/events` "Liaison training by video: the school list and what to do when a partner is wrong" [S1:3]
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Liaisons open their own filtered page, see a wrong partner and tell Marisol with one tap"

### Mon, Aug 2, 2027

- 12:12 PM Marisol Vega: Marisol sends the third batch of 40 links, then spends her afternoon phoning owners whose emails bounced.
- 1:12 PM Dale Whitfield: `POST /t/{org}/events` "Dale off"
- 1:30 PM Dale Whitfield: Dale texts Renata that she may decide anything up to $2,500 while he is off, and asks Pradeep to write it down. **(gap)** Dale's delegation is a sentence in a calendar note; nothing lets Renata approve a change in his name, with his limit, for those five days..
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "All 31 buildings on the school list: 31 filtered pages built and checked against the real liaison for each"

### Tue, Aug 3, 2027

- 3:44 PM Terrence Boyd: `GET /t/{org}/calendar`

### Wed, Aug 4, 2027

- 5:08 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "22 of 31 liaisons were on the call and nine watched the recording by friday. two said the phone view was too small, so we added a bigger text option"

### Thu, Aug 5, 2027

- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trn1}`
- 11:51 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr2}`

### Fri, Aug 6, 2027

- 5:30 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/stream` "The 'updates waiting' digest lands at 8 Louisville time, which is 5 in the morning here, so it's useless to me until I'm awake. Could it come at noon Eastern..." [S1:3]

### Mon, Aug 9, 2027

- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Marisol, the digest now runs at 1:00 pm Eastern all year, which is 10 in the morning in Phoenix in summer and 11 in winter. I used Louisville's clock, not mi..."
- 12:03 PM Marisol Vega: Marisol sends the fourth and last batch of links, 48 partners, after finishing a call with a hospital volunteer office.

### Tue, Aug 10, 2027

- 9:04 AM Dale Whitfield: `GET /me`
- 9:12 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/stream` "Pradeep, for the board view in September, can it also show volunteer hours? Three people each keep a sheet, nobody sums them, and Gil will ask for the number..."
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add volunteer hours to the board view, merged from the three staff sheets"

### Wed, Aug 11, 2027

- 8:41 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Understood that it adds a job for Joanne. I'd like her to say yes before I do, since the sheets are hers to wrangle."
- 10:32 AM Joanne Park: `GET /me`
- 10:44 AM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Yes, on one condition: the single table has a column for who entered it, and nobody pastes volunteers' names, only counts. I won't take on a list of people."
- 1:20 PM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 2:03 PM Pradeep Tathineni: Dale's check for the pilot milestone arrives a day before it is due, after Imani approves the payment run. `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`

### Thu, Aug 12, 2027

- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Volunteer table built: one sheet with date, activity, count and who entered it, and a monthly sum, replacing three layouts"

### Tue, Aug 17, 2027

- 3:08 PM Terrence Boyd: `GET /me`
- 3:22 PM Terrence Boyd: With schools back in session, Terrence spends two evenings updating every building's liaison, phone and room in the Schools base in bulk. `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "finished updating all 31 buildings for the new school year, liaison and room and bell times. some liaisons changed so there were a lot of edits"

### Mon, Aug 23, 2027

- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Monday notes: 144 of 190 partners have used their link, school starts this week, and Dale is back. Joanne's volunteer table is live and Terrence finished the..."

### Tue, Aug 24, 2027

- 10:56 AM Pradeep Tathineni: `GET /me`
- 11:20 AM Marisol Vega: `POST /t/{org}/projects/{project:main}/stream` "I approved 17 changes yesterday and nothing has changed in Partners. I told six owners their new hours were live, and one of them checked the school list and..."
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Airtable stopped every automation on August 23 because the month's run limit was reached"
- 12:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Marisol, I'm applying your 17 approved changes by hand now, from the queue, and I'll tell you the minute each one is on the row. Nothing is lost and nobody n..."
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "17 approved partner changes applied by hand, the liaison automation switched off, and the run count traced to its source"
- 2:30 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "i did the bulk edit so thats on me. i had no idea editing a room number on 31 rows could stop the whole thing"
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Terrence, it's not on you. The automation was written to run on every edit, which nobody could have known, and it sat in my register as 'leave on until Terre..."

### Wed, Aug 25, 2027

- 8:36 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Business plan would give us ten times the runs for roughly $630 more a month across 14 seats. I don't want to buy our way out of a design problem. Fix the de..."
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Run the liaison and school updates once a night in a batch, and show the month's run count on the board view"
- 11:05 AM Dale Whitfield: `GET /me`
- 11:12 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/approve-change`

### Thu, Aug 26, 2027

- 5:40 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "I phoned the six owners I'd told were live and each of them said it was fine, but one wanted to know how I'd known to call. I told her the truth, that the sy..."

### Mon, Aug 30, 2027

- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Schools automations rebuilt to run nightly in a batch; a 31-row edit now costs one run; run counter added to the register page"
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}` "The liaison automation is now one nightly batch, the month's run count shows on the register page with a red line at 60 percent, and Renata said no to the de..."
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects` "The board view: six numbers that mean the same thing every month"
- 11:10 AM Dale Whitfield: `POST /t/{org}/projects/{project:board}/items` "The board asks for the same six numbers each month, and I want to be able to say where each comes from"
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/items/{item:bask}/triage`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/move`
- 12:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/items` "An active partner is one whose contact was confirmed or who hosted a student in the last twelve months, and is not marked closed"

### Tue, Aug 31, 2027

- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/items` "Build the read-only board page with six counts, each with its definition and the date it was last refreshed"

### Wed, Sep 1, 2027

- 2:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/items` "Board page built from Partners, Schools and Placements counts: six numbers, definitions and refresh dates, no rows"

### Thu, Sep 2, 2027

- 10:10 AM Joanne Park: `POST /t/{org}/projects/{project:board}/items/{item:btask}/comments` "I read the page as a donor would. 'Hours partners gave' needs one more line, because it counts hours hosted at a school and not hours employees spent preparing."

### Fri, Sep 3, 2027

- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Placements base holds 38,000 rows and Airtable's Team plan stops at 50,000 records per base"

### Tue, Sep 7, 2027

- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/move`
- 11:05 AM Joanne Park: `GET /me`
- 11:18 AM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:rk3}/comments` "If we ever get close, I'd want the archive base to sit under the same data agreements as the live one, so please word the runbook step that way. Last year's ..." [S1:2]

### Wed, Sep 8, 2027

- 7:44 PM Imani Cole: `GET /me`
- 7:58 PM Imani Cole: `POST /t/{org}/projects/{project:board}/items/{item:bdef}/comments` "I rebuilt 'active partners' with the three filters and got 164. The page says 171. Please tell me which of us is wrong before Tuesday, because Gil will do th..."

### Thu, Sep 9, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/items/{item:bdef}/comments` "Neither: seven partners are in the table twice, once as 'Salinas Auto Body' and again as 'Salinas Auto Body LLC', and the page counts both. I'll list the sev..."
- 1:06 PM Marisol Vega: `POST /t/{org}/projects/{project:board}/items/{item:bdef}/comments` "I merged six this morning. The seventh is two different shops that share an owner and a phone, so I kept both and added a note, and that's why it ends up one..."
- 2:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/items` "Seven duplicate partners listed for Marisol, the active count rebuilt with Imani's three filters, footnote written" [S1:4]

### Fri, Sep 10, 2027

- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/items/{item:bdef}/comments` "Imani, the page now says 165 active partners and its footnote names the shared-owner pair. If your filters give 164, the difference is that one pair and it's..."
- 7:21 PM Imani Cole: `POST /t/{org}/projects/{project:board}/items/{item:bdef}/comments` "165 with a footnote I can defend. Thank you for not just changing the number to match mine."

### Mon, Sep 13, 2027

- 1:30 PM Pradeep Tathineni: Marisol asks Pradeep for a saved view of what waits on her; saved views are neon1's to make. `POST /t/{org}/views` "Marisol: updates waiting to approve" (workaround) A client editor cannot save a view of their own, so Pradeep makes it and shares it..
- 3:40 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:rqs}/comments` "both principals said they would rather have the bus thing as a short note on each partner, not a column. so a text line, ok?"

### Tue, Sep 14, 2027

- 6:51 PM Dale Whitfield: The board meets at six at the chamber office; Dale opens the page on the screen and Gil asks for the volunteer number before anyone else speaks.
- 8:26 PM Imani Cole: `POST /t/{org}/projects/{project:board}/items/{item:bask}/comments` "It went well. Gil asked how the 165 was counted and Dale read the sentence at the top; nobody argued with a number, and the chair wants the page read-only fo..."

### Wed, Sep 15, 2027

- 8:58 AM Dale Whitfield: `POST /t/{org}/projects/{project:board}/items/{item:bask}/comments` "First meeting in three years where I didn't have to say 'I'll find out'. Pradeep, please leave the dates beside the numbers exactly where they are."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/move`

### Thu, Sep 16, 2027

- 9:10 AM Pradeep Tathineni: `GET /me`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rqs}/triage`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add one free line to each partner on the school list: how students get there"
- 12:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Transport line added to the school list for 31 buildings and checked against what each principal said"

### Mon, Sep 20, 2027

- 10:05 AM Pradeep Tathineni: Zap 17 returns as a quarterly note with a personal link, sent only to partners nobody has heard from in 60 days, after Marisol reads the wording. `POST /t/{org}/projects/{project:main}/items` "Status, September 20: 118 of 190 partners use their own link, the board has its page, and one email is back, rewritten"
- 3:44 PM Imani Cole: `POST /t/{org}/projects/{project:main}/items/{item:u2}/comments` "A number I can use: the update says 118 of 190 use their link, and the page says 165 are active. Those are different things and the footnote explains why, wh..."

### Tue, Sep 21, 2027

- 3:30 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:u2}/comments` "Four hours is the number that will make Dale smile. I'd like the drill in October to be the part where Joanne and I are the ones typing, with you in another ..." [S1:6]

### Wed, Sep 22, 2027

- 11:48 AM Terrence Boyd: `PATCH /t/{org}/projects/{project:main}/items/{item:tbus}` "Filled in for all 31 buildings from the principals' own words. Two partners got the note 'ask at the front office' because nobody knew the pickup."

### Mon, Sep 27, 2027

- 12:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`
- 12:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`

### Tue, Sep 28, 2027

- 7:02 PM Imani Cole: `GET /me`
- 7:19 PM Imani Cole: `POST /t/{org}/projects/{project:main}/items/{item:mile1}/comments` "Quarterly read, as Dale's condition says. I found two rows that are out of date: the private note box and the batch that replaced the liaison automation aren..." [S1:5]

### Wed, Sep 29, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mile1}/comments` "Both rows are in now, and I found a third you didn't: the nightly volunteer sum, which I forgot to add in August. That makes 37 rows. Please read it again wh..." [S1:5]

### Fri, Oct 1, 2027

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/docs` "automation-register-v3.xlsx" [S1:5]
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:reg3}/done?p={project:main}` [S1:5]
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Register v3: 37 rows, the run counter and row count added, Kyle's reasons waiting for the four old rows" [S1:5]

### Mon, Oct 4, 2027

- 9:08 AM Pradeep Tathineni: `GET /me`
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The register page, the run counter and the first twenty minutes after something stops" [S1:6]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joanne works three days a week and owns the donor sync alone, so a sick week leaves nobody who knows it"
- 11:40 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:rk2}/comments` "This is the one I'm worried about, and it's a staffing question, not an Airtable one. I'll put Joanne's hours on the January budget agenda and ask Marisol to..."

### Wed, Oct 6, 2027

- 10:44 AM Renata Okafor: `POST /t/{org}/docs` "partners-export-all-contacts.csv"
- 10:44 AM Renata Okafor: `POST /t/{org}/docs/{doc:oops}/done?p={project:main}`
- 10:58 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/stream` "I uploaded the wrong file. I meant the form-field list for the runbook and I attached the whole partner contact export, 190 owners with their cell numbers. P..."
- 11:22 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:oops}?p={project:main}`
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Deleted. These are business owners' cell numbers and not students, so it is not the incident of June, but I'd still rather it not be here. The field list you..."

### Tue, Oct 12, 2027

- 12:05 PM Kyle Brandt: Kyle Brandt emails Renata a Google Doc of his 2023 notes, written the week he built the Events reminders, explaining why four of the old automations exist. [S1:5]
- 1:33 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "Kyle's notes arrived by email and I'm forwarding them to you. He says rows 6 and 11 only exist because a principal wanted a Friday email in 2023, and that no..."
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "Thank you. I'll put Kyle's reasons in the 'why' column for those four rows and mark rows 6 and 11 for Marisol to ask the principals whether anyone still read..." [S1:6]
- 3:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Drill on the copy base: Joanne and Renata find a broken field from the register and fix it, with Pradeep in another room" [S1:6]

### Wed, Oct 13, 2027

- 10:05 AM Pradeep Tathineni: Pradeep renames two fields on the copy base, then closes his laptop and goes to a coffee shop with his phone off. `POST /t/{org}/projects/{project:main}/items/{item:drill}/comments` "The two fields are renamed. The first sign will be that the approval step stops applying, and the second is the board page showing blanks. I'm off screen unt..."
- 1:21 PM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:drill}/comments` "We found the first one in 25 minutes using the run counter, which showed 'failed' on the approval automation. The second took until half past twelve because ..." [S1:6]
- 1:44 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:drill}/comments` "I typed every change myself with Joanne reading the guide aloud, and I wasn't afraid. I did turn off the donor sync by mistake while looking for the switch, ..." [S1:2]
- 2:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "October 13 drill: two fields renamed on the copy, then the afternoon with Joanne and Renata reading what they did"

### Thu, Oct 14, 2027

- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:drill}/comments` "Two fixes to the guide from this: the register's field names now match Airtable's exactly, and the sync switch gets a screenshot with the word 'sync' circled..."
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:drill}`
- 10:41 AM Pradeep Tathineni: The drill ate half a day, so the handover week moves to October 26 and the last part and deliverable move with it. `PATCH /t/{org}/projects/{project:main}/parts/{part:p3}`
- 10:47 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d3}`

### Fri, Oct 15, 2027

- 12:12 PM Pradeep Tathineni: `POST /t/{org}/views` "What Marisol approves: waiting and done by label"

### Mon, Oct 18, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Monday notes: the drill passed and the guide has two fixes. Renata reads the handover note on the 25th, Dale signs on the 27th if it is right, and the last i..."
- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Renata can rename, switch off and re-document any automation, and has done it once on the copy without me" [S1:2]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Owner logins for Airtable, Zapier and the form tool sit on shared addresses held by Renata and Dale"
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 5:36 PM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "I checked all three logins on my phone in the parking lot and they work. The Zapier plan renews July 13 and I've put it in my calendar as well as Joanne's."

### Tue, Oct 19, 2027

- 11:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb1}` "Where to look first, what a red line on the run counter means, how to switch the donor sync and the approval step off and on, who to phone at Airtable and Za..."

### Fri, Oct 22, 2027

- 3:48 PM Terrence Boyd: `POST /t/{org}/projects/{project:main}/items/{item:tr2}/comments` "29 of 31 liaisons now check their building's page on mondays. the two who dont are the ones who hate phones, so ill print theirs"

### Mon, Oct 25, 2027

- 9:12 AM Renata Okafor: `GET /me`
- 9:26 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "Before you hand it over, I'd like one thing in writing: if I'm hit by a bus, what does Dale do on day one? I want that on the first page of the guide, under ..."
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "Added a half page, 'If Renata is away', which names Joanne for the register, Marisol for the queue and Terrence for the school list, and says to phone me for..."

### Tue, Oct 26, 2027

- 10:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 11:03 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:12 AM Pradeep Tathineni: The draft final invoice holds only the fixed-price balance; the three agreed changes are billed here, as the July invoice said they would be. `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 11:34 AM Pradeep Tathineni: The project's own handover checklist still has six default lines open, so Pradeep ticks them against what was actually done. `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:37 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c1}` "Airtable, Zapier and the form tool are on Lantern Bridge's own shared addresses and cards, checked October 18."
- 11:42 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c2}`
- 11:52 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:54 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c3}` "The register, the guide with its new first page, the runbook and the board page's definitions are all in the project's files."
- 12:01 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c4}` "22 of 31 liaisons were trained live on August 4 and nine watched the recording; Renata and Joanne passed the October 13 drill."
- 12:09 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:11 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c5}` "Nine automations and the three welcome copies are gone and the Monday CSV export is retired. The old monthly confirm email is replaced by the quarterly note."
- 12:16 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:c6}` "Pradeep's admin access stays only for the thirty days of care. Each time neon1 looks inside Lantern Bridge's workspace it shows in the activity log."
- 12:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Oct 27, 2027

- 8:55 AM Dale Whitfield: `GET /me`
- 9:08 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "I read the handover note and the invoice with the three changes next to what I agreed. The amounts match what I approved in June and August, and nothing else..."
- 9:22 AM Dale Whitfield: Dale signs from his kitchen table before leaving for a funder meeting in Lexington. `POST /t/{org}/projects/{project:main}/handover/accept` **(gap)** no email to op. [S1:1]
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Oct 28, 2027

- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Joanne reads the run counter every Monday, and Marisol clears the approval queue within two business days"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/move`

### Mon, Nov 1, 2027

- 10:18 AM Joanne Park: `GET /me`
- 10:34 AM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "First Monday on my own: run counter at 31 percent for October, sync ran every night, and the queue is empty. It took me twelve minutes and I only opened the ..."

### Mon, Nov 8, 2027

- 2:26 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "The clocks went back yesterday and the digest still came at 11 my time, which is when you said it would. Last year I'd have found out when an owner called to..." [S1:3]

### Tue, Nov 9, 2027

- 10:09 AM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "A small one: a business gave us a truck for the auto program and the donor system has no gift type for 'vehicle'. Is adding a fifth type to the sync somethin..."
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "You can, and the guide's page 9 has the steps. Try it on the copy first, then in the live sync, and tell me what the register says afterwards. I'll look at t..."
- 12:48 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "My review of the handover is done: everything on the list works as written, and the only thing I changed in the register was the spelling of my own title. Th..."

### Wed, Nov 10, 2027

- 10:30 AM Joanne Park: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Added 'vehicle' on the copy, then live, and the register updated itself. The one thing I got wrong was typing it with a capital V, so it didn't match the don..."
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care: read Joanne's new gift type on the live sync and the register, no change needed"

### Fri, Nov 12, 2027

- 9:50 AM Pradeep Tathineni: Imani's monthly check run goes out on the second Friday; Dale's check for the final invoice reaches the Broadway office on the 12th and Renata scans it for the bank. `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Mon, Nov 15, 2027

- 3:12 PM Marisol Vega: `POST /t/{org}/projects/{project:main}/items/{item:rqt}/comments` "I asked five owners about a Thursday text. Four said yes, one said never, and the four also said they would want to reply 'closed this week' with one word. T..." [S1:7]
- 4:05 PM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:rqt}/comments` "Good enough for me to want it, but not this year's money. Put it on the January list and ask Pradeep for a plain price then."

### Tue, Nov 16, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rqt}/triage`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What we would do again and what we would change" [S1:4]

### Wed, Nov 17, 2027

- 8:30 AM Renata Okafor: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "I'd add one for us: we should have asked who owned the Airtable account the first week we got it, not seven years later. I'm putting an 'owner and card' line..."
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:board}/move`

### Fri, Nov 19, 2027

- 8:44 AM Dale Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "Paid, signed and read. I'll take the January budget meeting with Joanne's hours on it, and I'll tell Gil he was right that we needed something better, just n..."
