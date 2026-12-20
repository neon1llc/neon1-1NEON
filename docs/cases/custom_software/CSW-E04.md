# CSW-E04: A partner portal and a clean shipment base replace an email thread per shipment

Prairie Table Relief (26 staff, 1 warehouse, 58 partner organizations), custom software, involved, core workflow, 2027-03-01 to 2027-07-02.

A Wichita nonprofit that ships fortified meal packs to partner schools and clinics abroad runs each shipment as an email thread, on an Airtable base a former consultant left behind. Pradeep rebuilds the base and builds a partner portal for accept-or-decline and compliance forms. A duplicate-notice mistake, a bank letter filed in the wrong place and a returned deposit slow the work, and staff suggestions become two paid changes before three people take it over.

Replay: 350 events, 336 calls; 323 native, 0 workaround, 15 gap, 12 outside 1NEON; 6 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dorothea Whitfield, Director of International Programs | admin | sponsor, decision_maker | Reads mail at 7:30 before the program meeting. Away on a partner visit to Haiti and Guatemala April 12 to 23, with poor signal. Writes long, warm messages. |
| Calvin Reyes, Shipment Coordinator | editor | tech_contact, process_owner | At his desk 7:30 to 4:00 and on the dock phone the rest of the time. Short, abbreviated messages. Out sick March 29 and 30. |
| Imani Boateng, Partner Compliance Specialist | editor | process_owner, stakeholder | In the office Tuesday to Friday, 8:00 to 4:30. Careful and exact. Holds the partners' signed forms and bank letters. |
| Gordon Pell, Finance Director | viewer | stakeholder | Reads in the evening at home. Pays vendors by ACH on the 1st and 15th only. Approves any requisition over $5,000. |
| Sunita Rao, Warehouse and Logistics Lead | viewer | stakeholder | On the warehouse floor from 6:30 to 3:00, phone only, thumbs. Three words when she can. |
| Marcus Treadwell, Freelance Airtable consultant, built the original base | outside 1NEON | vendor | Answers email about twice a week, mornings. Away until March 4. |
| Mireille Joseph, Director, partner school network in Haiti | outside 1NEON | partner | Phone and WhatsApp, weak signal, answers within a day or two. Reads French and Haitian Creole best. |
| Tobias Kline, Freight forwarder's booking agent | outside 1NEON | vendor | Books containers by email and phone, business hours Central time. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [XRAY, case study](https://www.xray.tech/case-study/fmsc-partner-portal-change-management) (small)
  1. "began using Airtable in August of 2023 before working with XRAY"
  2. "the implementation set up by a different consultant failed to meet their needs"
  3. "For each shipment, they would discuss relevant topics over email"
  4. "View outstanding shipments which require extra form submissions to meet FMSC’s compliance requirements"
  5. "to manage their Airtable operations on their own"
  6. "projected to save over 600 hours each year for FMSC and their partners"
  7. "reduced from 5 minutes per form to just 30 seconds"
  8. "without any interruptions"

## Log

### Mon, Mar 1, 2027

- 8:41 AM Dorothea Whitfield: Dory phones Pradeep, sent by the director of a Topeka hunger-relief network. Calvin spent Friday inside thirty-one email threads about one container for Port-au-Prince. [S1:3]
- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:11 AM Pradeep Tathineni: `POST /orgs` "Prairie Table Relief"
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects` "Partner portal and shipment base"
- 11:52 AM Dorothea Whitfield: Dory opens the invite between the program meeting and a call with a foundation officer. `GET /me`
- 11:55 AM Dorothea Whitfield: `GET /t/{org}/projects/{project:pt}`
- 12:14 PM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items` "One place for each shipment, not a thread nobody can find" [S1:3]
- 1:22 PM Calvin Reyes: Calvin opens the invite on the dock office computer while a driver signs the bill of lading. `GET /me`
- 1:25 PM Calvin Reyes: `GET /t/{org}/projects/{project:pt}`
- 1:48 PM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:d1}/comments` "I have 19 shipments open right now and 19 threads. Each one is the partner, the forwarder, Sunita, Imani and me, and every reply-all adds somebody. Friday I ..." [S1:3]
- 4:03 PM Pradeep Tathineni: `GET /me`
- 4:07 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:pt}`
- 4:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:ask}/triage`
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:ask}/comments` "Thanks, Dory. Tomorrow I'll ask Calvin and Imani for two things: the Airtable base as it is today, and the forms partners have to send back. I'll work from c..."
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "The Airtable base, exported, and one shipment thread start to finish"
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Blank copies of every form a partner has to send you"

### Tue, Mar 2, 2027

- 8:12 AM Imani Boateng: Tuesday is Imani's first day back in the office this week. She opens the invite before her coat is off. `GET /me`
- 8:15 AM Imani Boateng: `GET /t/{org}/projects/{project:pt}`
- 8:52 AM Imani Boateng: `POST /t/{org}/docs` "partner-forms-blank-set.pdf"
- 8:53 AM Imani Boateng: `POST /t/{org}/docs/{doc:forms}/done?p={project:pt}`
- 9:06 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:fr2}/comments` "Three forms: the yearly partner compliance form, the receipt confirmation after each shipment, and the beneficiary count. Partners send photos or PDFs by ema..." [S1:7]
- 10:30 AM Sunita Rao: Sunita opens the invite on her phone at the warehouse lunch table. `GET /me`
- 10:34 AM Sunita Rao: `POST /t/{org}/projects/{project:pt}/items` "Pallet count and weight on the shipment, so I stop phoning Calvin" [S1:3]
- 1:05 PM Calvin Reyes: Calvin finds he can't export anything. He has an editor seat on a workspace that belongs to Marcus Treadwell's own account. `POST /t/{org}/docs` "airtable-tables-screenshot.png" [S1:2]
- 1:06 PM Calvin Reyes: `POST /t/{org}/docs/{doc:shot}/done?p={project:pt}`
- 1:12 PM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:fr1}/comments` "Can't export, I'm only an editor. Marcus owns the workspace on his own login. Emailed him at 11, his auto-reply says back Thursday. Screenshot is the table l..." [S1:2]
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:fr1}/comments` "That helps, Calvin, thanks. Thursday is fine. When Marcus answers, please ask him only for the export and nothing else, and don't let him change anything in ..." [S1:2]
- 8:14 PM Gordon Pell: Gordon reads the invite at home after supper on Tuesday, the way he reads everything. `GET /me`
- 8:17 PM Gordon Pell: `GET /t/{org}/projects/{project:pt}`
- 8:31 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items/{item:ask}/comments` "I approve every requisition over $5,000 and today that is a reply-all that I find or don't find. Whatever you build, I need those to wait for me in one place..." [S1:3]

### Wed, Mar 3, 2027

- 9:20 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:d2}/comments` "In three months a partner tells us yes or no on a shipment in the portal, Calvin ends a day without forty emails, and when the board asks how many forms are ..." [S1:3]
- 10:02 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items` "Show each partner which forms they still owe, and since when" [S1:4]
- 11:45 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items` "Tell the partner when a shipment changes status, without me writing it" [S1:3]
- 1:10 PM Pradeep Tathineni: `GET /me`
- 1:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:sreq}/triage`
- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:ireq}/triage`
- 1:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:creq}/triage`

### Thu, Mar 4, 2027

- 7:50 AM Marcus Treadwell: Marcus, back from a week in Colorado, emails Calvin a zip of every table and a line saying the base is 'fine, just complicated'. [S1:2]
- 8:35 AM Calvin Reyes: `POST /t/{org}/docs` "airtable-export-2027-03-04.zip"
- 8:36 AM Calvin Reyes: `POST /t/{org}/docs/{doc:export}/done?p={project:pt}`
- 8:41 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:fr1}/comments` "Export is up. Marcus says the workspace stays on his account until somebody asks in writing, and that the base is fine, just complicated. I've asked Dory to ..." [S1:2]
- 3:05 PM Pradeep Tathineni: Pradeep unzips the export: 31 tables, 212 fields, nine automations, and three tables named Shipments, Shipments_v3 and Shipments_OLD with rows in all of them. [S1:2]
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:24 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:pt}`
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "What is in the base Marcus built" [S1:2]
- 4:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}`
- 4:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:disc}/comments` "The forms carry names and phone numbers of local staff and counts of children by school, so I've marked this project as holding personal data. Those details ..."
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Airtable workspace and base, on Marcus Treadwell's own account" [S1:2]
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "The only owner of the base answers email twice a week"

### Fri, Mar 5, 2027

- 9:40 AM Imani Boateng: `GET /me`
- 9:41 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:disc}/comments` "'Cleared' means one thing in Calvin's tables and another in mine. For him it is out of customs, for me it is that the receipt form came back. Please don't me..." [S1:2]
- 10:20 AM Calvin Reyes: `GET /me`
- 10:24 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:disc}/comments` "Shipments_v3 is the live one. The other two Marcus told me to keep 'for reference'. I don't trust the older rows but I haven't deleted any." [S1:2]
- 11:35 AM Sunita Rao: `GET /me`
- 11:36 AM Sunita Rao: `POST /t/{org}/projects/{project:pt}/items/{item:sreq}/comments` "A 40 ft box is about 20 pallets. I need the count a week before it sails and the real weight the day it's loaded. Photo of the loaded box too if it can be do..."
- 1:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:disc}/comments` "A similar nonprofit's published case projected over 600 saved hours a year. I won't give you a projection, I'd like to measure: Calvin and Imani each count t..." [S1:6]
- 1:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:metric}` "Minutes to process one partner form" [S1:7]
- 2:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Staff hours a week on shipment email and retyping"

### Mon, Mar 8, 2027

- 8:30 AM Dorothea Whitfield: `GET /me`
- 8:38 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:a1}/comments` "We moved onto Airtable in September 2023 because it was the one tool Calvin would open. Marcus set it up and re-bills us $48 a month on his own card. I've wr..." [S1:1]
- 2:10 PM Pradeep Tathineni: `GET /me`
- 2:22 PM Mireille Joseph: Dory had asked the Haiti partners what they can open. Mireille answers on WhatsApp: phones only, 3G on a good day, one school computer used on Tuesdays and Thursdays, French and Creole.
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "A partner sees which forms they still owe on each shipment" [S1:4]
- 2:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "A partner accepts or declines a shipment in under a minute, on a phone"
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Staff can still open and fix any record without the portal"
- 3:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Usable on a slow phone connection, in French and Haitian Creole as well as English and Spanish"
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Partner bank letters and account numbers never go in the base or the portal"
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "No cutover in a week with a container leaving the dock"

### Tue, Mar 9, 2027

- 8:55 AM Calvin Reyes: `GET /me`
- 9:02 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:rq2}/comments` "A decline needs a reason I can act on: no one to receive, port closed, school break, can't pay the port fee. 'Other' with a note is fine, but I want to see t..."
- 9:40 AM Imani Boateng: `GET /me`
- 9:48 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:con1}/comments` "Thank you for writing that one down. The letters also carry the signatory's passport number for some partners, so the finance drive is the right place and no..."
- 8:25 PM Gordon Pell: `GET /me`
- 8:33 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items/{item:rq3}/comments` "Does 'staff can fix any record' include the amount on a requisition? If it does I need a trail of who changed a number after I approved it, or my auditors wi..."

### Wed, Mar 10, 2027

- 8:20 AM Sunita Rao: `GET /me`
- 8:24 AM Sunita Rao: `POST /t/{org}/projects/{project:pt}/items/{item:con2}/comments` "Containers sail the 1st and 15th. Quiet weekend is the one after a sailing. I'd say March 27 or April 10, but April 10 is right before Dory goes."
- 2:30 PM Pradeep Tathineni: `GET /me`
- 2:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Repair the existing base in place"
- 2:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "A clean shipment base and a partner portal"
- 3:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Buy a shipment and partner platform"

### Thu, Mar 11, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/proposals`
- 8:10 PM Gordon Pell: Gordon reads the proposal at the kitchen table on Thursday evening, a printout beside the laptop. `GET /me`
- 8:22 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items/{item:optb}/comments` "Before the board sees this: is the monthly hosting on B included in your number or on top of it? Our treasurer will ask, and he will also ask what happens to..."

### Fri, Mar 12, 2027

- 8:50 AM Dorothea Whitfield: `GET /me`
- 8:58 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:optb}/comments` "Calvin and I went through all three on the phone last night. I lean toward B, but I want Calvin and Imani able to run it themselves after you leave, and I'm ..." [S1:5]
- 9:25 AM Calvin Reyes: `GET /me`
- 9:31 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:optb}/comments` "B for me. Mireille only has WhatsApp most days. Can she say yes to a shipment from a link in a WhatsApp message, without making a login first?"
- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:optb}/comments` "Gordon, three years: B is $14,800 plus about $9,540 of plans, $24,340. C is $6,500 plus about $41,400 of licence, $47,900. The code and both accounts are in ..."
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:optb}/comments` "Calvin: yes. Each partner gets a link by email or WhatsApp that opens just their shipments, no password. A partner's second link is only for forms. I'll pric..."

### Tue, Mar 16, 2027

- 9:20 AM Imani Boateng: `GET /me`
- 9:26 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:rq1}/comments` "The yearly form is due on the partner's own fiscal year, not ours, and for 11 of the 58 that is June or October. The receipt form is due 30 days after arriva..." [S1:4]

### Thu, Mar 18, 2027

- 9:05 AM Dorothea Whitfield: `GET /me`
- 9:12 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:optb}/comments` "One thing I should have said earlier: our $15,000 technology grant has to be spent by June 30 or we lose it. Gordon pays on the 1st and 15th, so the last inv..."
- 6:40 PM Dorothea Whitfield: The finance committee meets at six. Gordon reads out the three-year numbers, Dory says she would rather pay once than rent a platform, and the committee agrees.

### Fri, Mar 19, 2027

- 10:10 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:metric2}/comments` "My two weeks were 24 and 21 hours on shipment email, so call it 22.5. A lot of that is answering a question that's already on a thread someone else is on." [S1:6]
- 10:42 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:metric2}/comments` "I average 11.5: about eight hours retyping forms and three and a half chasing partners for ones that haven't come. The chasing is what I'd least like to keep." [S1:4]
- 11:05 AM Sunita Rao: `POST /t/{org}/projects/{project:pt}/items/{item:metric2}/comments` "Two hours a week on the phone with Calvin about pallets and weights."
- 3:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:metric2}`

### Mon, Mar 22, 2027

- 9:30 AM Dorothea Whitfield: Dory has the printed agreement beside her laptop and Gordon's note on top of it saying the finance committee is satisfied. `GET /me`
- 9:36 AM Dorothea Whitfield: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:52 AM Dorothea Whitfield: `POST /t/{org}/agreement/sign`

### Wed, Mar 24, 2027

- 9:20 AM Dorothea Whitfield: `GET /me`
- 9:31 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:optb}/approve` **(gap)** no email to op.
- 9:40 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:optb}/comments` "Signed. Gordon has the invoice on his list for the first of April. Calvin and Imani are your two people for every question, and they can answer for me. I'm o..."
- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:19 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:pt}` **(gap)** not recorded: project.opened_sensitive.
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/move`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices/{invoice:dep}/issue`
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/deliverables` "A clean shipment base, loaded with the old data"
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/deliverables` "The partner portal in use by every partner"
- 3:54 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/deliverables` "Guide, training and handover"
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/labels` "Needs the office"
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/labels` "Partner-facing"
- 4:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/parts` "Base"
- 4:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/parts` "Portal and pilot"
- 4:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/parts` "Cutover and handover"
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Open the Airtable workspace and the portal account in Prairie Table's name" [S1:5]
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Agree the record: shipment fields, status words, one name per partner"
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Status words: booked, loaded, sailed, arrived, cleared, received"
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Form types, due dates and what counts as received"
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Build the new base in the lab's workspace, move the old shipments over"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Build the portal: accept or decline, open forms, send a form"
- 5:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Notices to the partner when a shipment changes status"
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Five pilot partners accept a real shipment in the portal"
- 5:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Two training sessions at the office, then the admin guide"
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/relations`
- 5:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/relations`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/relations`
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Walk-through of the new base with real shipments"
- 5:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Cutover weekend: May 22 and 23"
- 5:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Dory is away April 12 to 23 and a decision waits for her"
- 5:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "A wrong or doubled notice reaches all 58 partners at once"
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Status, March 24"

### Thu, Mar 25, 2027

- 9:08 PM Gordon Pell: `GET /me`
- 9:15 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items/{invoice:dep}/comments` "Deposit of $4,440 is on the list for the April 1 ACH run. I'll take the account details from the invoice."

### Mon, Mar 29, 2027

- 9:30 AM Dorothea Whitfield: `GET /me`
- 9:44 AM Dorothea Whitfield: Dory tries to open the workspace on program@ and the sign-in code goes to the mailbox's other owner, which is Calvin's phone. Calvin is home with the flu until Wednesday. `POST /t/{org}/projects/{project:pt}/items/{item:t1}/comments` "I can't finish this one. The code for program@ goes to Calvin's phone and he's home sick through Tuesday. Can I do the portal account first and the Airtable ..."
- 3:35 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:t1}/comments` "Wednesday is fine, Dory. Do the portal account now if you can, and leave the Airtable one for when Calvin's phone is back. I'll keep drafting the table desig..."
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Read the full export, listed tables and fields, drew first table design"

### Wed, Mar 31, 2027

- 9:10 AM Calvin Reyes: `GET /me`
- 9:22 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:t1}/comments` "Back, still coughing. Both accounts are made on program@ with Dory as owner and me as second admin. The portal one took her card at my desk at 8."
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t1}`
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Opened the empty base with Calvin on the phone, set the table names and the link fields"

### Fri, Apr 2, 2027

- 10:12 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:t2a}/comments` "Booked, docs ready, loaded, sailed, arrived, cleared customs, delivered, received. Eight, and 'received' only when Imani has the receipt form. I'd skip 'in t..."
- 10:30 AM Imani Boateng: `GET /me`
- 10:41 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:t2b}/comments` "A form is received when it is legible, signed and for the right shipment. A blurry photo is not received, so the portal should say so to the partner at once...." [S1:4]

### Mon, Apr 5, 2027

- 9:25 AM Tobias Kline: Tobias emails Calvin that the April 15 container for Port-au-Prince is booked on the Savannah feeder and the cut-off is the 9th, a day earlier than last time.
- 10:20 AM Pradeep Tathineni: The ACH did not land on April 1. The bank's return notice says the account number Gordon typed is one digit short. **(gap)** A bank payment that comes back has no place in an invoice's history, so the engineer tracks it outside..
- 10:31 AM Pradeep Tathineni: `GET /me`
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{invoice:dep}/comments` "Gordon, the April 1 ACH came back this morning: the account number on the transfer is one digit short of the one on the invoice. The deposit is still open, n..."
- 8:44 PM Gordon Pell: `GET /me`
- 8:52 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items/{invoice:dep}/comments` "My mistake, I keyed it from memory off the last vendor. I've wired the $4,440 this afternoon instead of waiting for the 15th, because Dory tells me you are h..."

### Tue, Apr 6, 2027

- 10:40 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:t2a}/comments` "Status list is final. I lost Monday and Tuesday last week to the flu, so it is a few days later than I said."
- 10:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t2a}`

### Wed, Apr 7, 2027

- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices/{invoice:dep}/payments`
- 10:38 AM Dorothea Whitfield: `GET /me`
- 10:44 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items` "A board view: shipments by country and by month"
- 11:40 AM Calvin Reyes: `GET /me`
- 11:44 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items` "Print a packing list straight from the shipment"
- 8:30 PM Gordon Pell: `GET /me`
- 8:38 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items` "Requisitions over $5,000 wait for me, with who asked and what for"
- 8:51 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items` "Staff hours against each grant, for the funders' reports"

### Thu, Apr 8, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:rdash}/triage`
- 9:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:rpack}/triage`
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:rreq}/triage`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:rhours}/triage`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Requisitions over $5,000 wait for the finance director"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Shipments, partners, forms tables built and linked, field rules written"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Matched old shipment rows against each other, first pass"
- 11:05 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:t2}/comments` "Partner list is done. 58 partners, three of them were listed twice under different spellings and I merged them. I kept the old names in a note column in case..."
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t2b}`
- 11:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t2}`

### Fri, Apr 9, 2027

- 2:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t3}`
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/docs` "import-review-2027-04-09.xlsx"
- 2:53 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:imp}/done?p={project:pt}`
- 2:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:t3}/comments` "Dry run of the move is in the file above. 3,640 old rows come to 3,118 real shipments: 412 are exact copies and 110 disagree about the partner, the date or t..."

### Sun, Apr 11, 2027

- 11:15 AM Dorothea Whitfield: Dory packs on Sunday for Port-au-Prince. She reads the project on her phone at the kitchen table before an early flight on Monday. `GET /me`
- 11:22 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:risk2}/comments` "I'm away from tomorrow until the 23rd and mostly out of signal. Calvin and Imani can say yes for me on anything about how the base works. Money, the dates an..."

### Mon, Apr 12, 2027

- 11:05 AM Calvin Reyes: `GET /me`
- 11:12 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:t3}/comments` "Opened your 110. I can settle 80 from the bills of lading in my drawer. The other 30 are shipments from before I started, I'll ask Imani if the receipt forms..."

### Wed, Apr 14, 2027

- 9:40 AM Imani Boateng: Imani meant to upload the blank bank-letter template. She picks the signed letter from the Guatemala schools network that was open in the same folder. `POST /t/{org}/docs` "bank-letter-example.pdf"
- 9:41 AM Imani Boateng: `POST /t/{org}/docs/{doc:letter}/done?p={project:pt}`
- 9:49 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:t2b}/comments` "Added the bank letter as an example of what 'on file' means. I'll note the expiry date field for it next."

### Thu, Apr 15, 2027

- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:26 AM Pradeep Tathineni: Pradeep opens Imani's file to see which fields it shows and finds a signed letter with a bank account number and the signatory's passport number, not a blank template. `GET /t/{org}/docs/{doc:letter}/download?p={project:pt}`
- 9:31 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:letter}?p={project:pt}`
- 9:34 AM Pradeep Tathineni: Deleting does not purge it. The file sits in the project's trash, readable by the organization's admins, with the account number in it. **(gap)** A deleted file stays in the project's trash and can still be read, so a bank letter uploaded by mistake keeps existing for as long as the trash does..
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:con1}/comments` "Imani, a signed bank letter went up on the needs side at 9:40 yesterday. I opened it once, deleted it, and marked the project as handling payment details too..."
- 10:35 AM Imani Boateng: `GET /me`
- 10:42 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:con1}/comments` "I'm sorry. Two folders open side by side and I took the wrong one. I've told the Guatemala office that a copy was loaded and removed, and Dory will hear it f..."

### Fri, Apr 16, 2027

- 10:10 AM Sunita Rao: `GET /me`
- 10:14 AM Sunita Rao: `POST /t/{org}/projects/{project:pt}/items/{item:sreq}/comments` "Saw the test shipment on my phone. Pallets and weight are there. The weight box wants kilos and I think in pounds, can it take both?"

### Mon, Apr 19, 2027

- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/waiting`
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Moved the settled shipments across, added pounds beside kilos for Sunita's weight"

### Thu, Apr 22, 2027

- 4:45 PM Mireille Joseph: Mireille sends Imani a WhatsApp photo of the yearly form from a school with no printer, written by hand and held flat on a desk by two phones.

### Fri, Apr 23, 2027

- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Requisitions table and the over-$5,000 approval step, built in staging only"

### Mon, Apr 26, 2027

- 9:15 AM Dorothea Whitfield: Dory is back Monday morning and reads three days of Calvin's notes before the program meeting. `GET /me`
- 9:31 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:chg1}/approve-change` **(gap)** no email to op.
- 9:40 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:chg1}/comments` "Agreed. Gordon will be glad, he told me in the car on Friday. I also owe Imani and Guatemala an explanation about the letter, which I've given."
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/waiting/clear`
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Airtable Team plan for eight seats, first year"

### Tue, Apr 27, 2027

- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Finished the requisitions approval step and the amount lock, tested with Gordon's three sample amounts"

### Thu, Apr 29, 2027

- 10:00 AM Calvin Reyes: Calvin, Imani and Sunita sit in the conference room at ten with Calvin's laptop on the big screen and the live shipment list open beside the new base. `GET /me`
- 11:10 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:ms1}/comments` "Walk-through done. I looked up six shipments I know by heart and all six were right. Two partner contacts are swapped in the old rows, Imani has the correct ..."
- 11:25 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:ms1}/comments` "The forms view is what I wanted: every partner, every form they owe, oldest first. 97 are overdue, which is fewer than my 140 because the new base knows when..." [S1:4]
- 11:48 AM Sunita Rao: `POST /t/{org}/projects/{project:pt}/items/{item:ms1}/comments` "Looked at it between two loads. Pounds work now, and so does the box photo."
- 12:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:ms1}`

### Fri, Apr 30, 2027

- 9:25 AM Calvin Reyes: Calvin and Marcus Treadwell, on the phone, switch off the three automations that email partners. Marcus shrugs that he 'never knew why that one fired twice'. [S1:2]
- 2:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t3}`
- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices`

### Mon, May 3, 2027

- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices/{invoice:prog}/issue`
- 9:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t4}`
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Portal skeleton: the partner's shipment list and the accept and decline buttons"

### Tue, May 4, 2027

- 11:40 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:t5}/comments` "Quick thing before you build notices: nearly every partner I deal with in Haiti and Guatemala reads WhatsApp and not email. Mireille says she checks email on..."
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:t5}/comments` "That's a real change, and I should have written it clearly in the task: what I priced is email notices with a link. WhatsApp means a verified business number..."
- 2:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t5}` "Written in the partner's language and sent by email with a link to the shipment. Held back for staff review for the first week. WhatsApp is a separate change."
- 3:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Status notices by WhatsApp, in the partner's language"

### Wed, May 5, 2027

- 9:05 AM Dorothea Whitfield: `GET /me`
- 9:18 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:chg2}/comments` "Mireille told me in Port-au-Prince that she answers WhatsApp in minutes and email in days, so for her this is the whole point. If the verification slips, can..."
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:chg2}/comments` "Yes. Email notices go live May 24 in any case and WhatsApp follows when the number is verified, with no extra charge for the delay. The provider's fees, abou..."

### Thu, May 6, 2027

- 9:30 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:chg2}/approve-change` **(gap)** no email to op.
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Portal sign-in by link, the partner list and the decline reasons Calvin asked for"

### Fri, May 7, 2027

- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Form upload from a photo or PDF, matched to the shipment, with the legibility check"

### Mon, May 10, 2027

- 3:40 PM Pradeep Tathineni: A staging run of the status notices reads the live partner table instead of the test one. Between 3:40 and 3:55 that afternoon 214 test emails go to 38 real partners.

### Tue, May 11, 2027

- 9:35 AM Calvin Reyes: `GET /me`
- 9:41 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:risk3}/comments` "Sixteen partners wrote back overnight. They got 'Your shipment is booked' emails for containers that don't exist. Mireille's cousin phoned me at home. Did so..."
- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "214 test notices reached 38 partners"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:inc1}/comments` "Calvin, it was me, and I'm sorry. The job is off. Here is a two-line note in English, Spanish, French and Haitian Creole you can send from your own address s..."
- 10:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:risk3}`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Wrote the apology note in four languages, added the notice test mode and the sending guard"
- 11:30 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:inc1}/comments` "Sent your note at 11:20 under my name. Mireille laughed and said she's had worse from the port. I'd like to read the ten before anything goes live, thanks."

### Wed, May 12, 2027

- 9:20 AM Dorothea Whitfield: `GET /me`
- 9:29 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:inc1}/comments` "Thank you for saying it straight, and for not billing the hours. It was irritating for our partners but nobody was hurt. I'd rather you do the test mode now ..."
- 3:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:inc1}`

### Thu, May 13, 2027

- 10:45 AM Gordon Pell: Gordon tries the requisition step in staging from his office, once at lunch, entering a $6,200 test and then trying to change it. `GET /me`
- 10:52 AM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items/{item:chg1}/comments` "I approved a $6,200 test and then tried to make it $6,000. It locked, and the history column said who tried and when. That is the answer my auditors wanted."

### Fri, May 14, 2027

- 2:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t4}`
- 2:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Notice templates in four languages, ten sample notices for Calvin to read"

### Mon, May 17, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t6}`
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:chg2}/comments` "The provider says the business verification is still with WhatsApp and quotes five more working days. Email notices are on for the pilot partners today, and ..."

### Tue, May 18, 2027

- 4:50 PM Mireille Joseph: Mireille opens Calvin's link on her phone on the school roof where the signal is best, and accepts the Port-au-Prince shipment in about forty seconds.
- 5:30 PM Calvin Reyes: `GET /me`
- 5:36 PM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:t6}/comments` "Haiti and Guatemala both said yes on the first try. I sat on the phone with the Guatemala sister and she didn't need me past the second screen."

### Wed, May 19, 2027

- 10:00 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:t6}/comments` "The Kenya clinic declined, with the reason 'no one to receive'. That would have been a week of emails and a container waiting at the port. Honduras says the ..."
- 10:40 AM Imani Boateng: `GET /me`
- 10:52 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:metric}/comments` "I timed ten forms that came in through the portal: 38 seconds on average, the fastest 11. Two blurry photos were turned away at once with a message, which sa..." [S1:7]
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:metric}`
- 11:45 AM 1NEON: `JOB overdue`
- 8:20 PM Gordon Pell: `GET /me`
- 8:28 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items/{invoice:prog}/comments` "I got the reminder tonight. The invoice came after my May 1 list and I never carried it onto the 15th. It will be in the June 1 run, and the grant deadline i..."

### Thu, May 20, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Honduras blank page: the link opened inside a chat app that blocks the sign-in cookie, rebuilt it to work without one"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/events` "Cutover weekend: old base frozen Saturday 8 am, new base live Monday"
- 11:10 AM Sunita Rao: `GET /me`
- 11:14 AM Sunita Rao: `POST /t/{org}/projects/{project:pt}/items/{item:con2}/comments` "June 1 box is loading Monday the 24th. Weekend is quiet, go."
- 3:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Status, May 20"

### Fri, May 21, 2027

- 10:15 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:chk}/comments` "Pilot is done: five partners, 19 real shipments, 14 accepted, 3 declined with reasons, 2 where the partner asked us to resend. Nobody phoned me about how it ..."
- 11:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:chk}`
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:t6}`

### Sat, May 22, 2027

- 8:00 AM Calvin Reyes: Calvin freezes the old base at eight Saturday morning and stops answering any partner from it. A note on every open thread says to expect a link on Monday. [S1:8]

### Sun, May 23, 2027

- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Final move of the live data, checked row counts against the old base, switched the portal to the live table"
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:ms2}/comments` "The last move finished at 3:40 Sunday afternoon. 3,141 shipments, which is the 3,118 from April plus 23 new ones. Calvin is checking twelve by hand against h..."
- 7:50 PM Calvin Reyes: `GET /me`
- 7:56 PM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:ms2}/comments` "Checked all twelve against my bills of lading and they match, including the one with the wrong consignee that I fixed by hand in March. Going home." [S1:8]

### Mon, May 24, 2027

- 7:55 AM Calvin Reyes: `GET /me`
- 10:30 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:ms2}/comments` "First morning: 41 emails instead of the usual 120, and the June 1 sailing never stopped. Eleven partners answered shipments in the portal before nine." [S1:8]
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:ms2}`

### Tue, May 25, 2027

- 9:05 AM Imani Boateng: `GET /me`
- 2:30 PM Pradeep Tathineni: Pradeep sits with Calvin and Imani in the program office for three hours, the base on one screen and the portal as a partner sees it on the other. `POST /t/{org}/projects/{project:pt}/items` "Calvin and Imani run the base and the portal themselves"
- 2:50 PM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:tr1}/comments` "I did the fiscal-year change on a real partner and it moved the due dates of their forms the way I expected. I'd like the guide to say which fields are safe ..." [S1:5]

### Wed, May 26, 2027

- 9:40 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:chg2}/comments` "WhatsApp cleared the business number this morning, three days sooner than the provider said. Calvin reads ten sample notices today, in English and Haitian Cr..."

### Thu, May 27, 2027

- 9:30 AM Sunita Rao: `GET /me`
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Sunita sees her shipments, the pallet count and the loaded-box photo on her own phone"
- 2:40 PM Sunita Rao: `POST /t/{org}/projects/{project:pt}/items/{item:tr2}/comments` "Good. Photo is on the shipment now."
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Two training sessions, a scripted tour of the portal for each partner language, WhatsApp number switched on"

### Fri, May 28, 2027

- 9:20 AM Calvin Reyes: `GET /me`
- 9:32 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:chg2}/comments` "Read the ten. The Creole ones are right, Mireille's cousin checked them too. One English one says 'cleared' when the shipment has only arrived, I reported it..."
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:chg2}`
- 10:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:chg1}`

### Wed, Jun 2, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices/{invoice:prog}/payments`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Weekly, monthly and yearly jobs for whoever runs the base"
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/docs` "prairie-table-admin-guide.pdf"
- 10:56 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:guide}/done?p={project:pt}`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Wrote the admin guide with screenshots from the live base, and the sheet of what is safe to change"
- 11:30 AM Dorothea Whitfield: `GET /me`
- 11:34 AM Dorothea Whitfield: `GET /t/{org}/projects/{project:pt}` **(gap)** not recorded: project.opened_sensitive.
- 12:05 PM Calvin Reyes: `GET /me`
- 12:08 PM Calvin Reyes: `GET /t/{org}/projects/{project:pt}` **(gap)** not recorded: project.opened_sensitive.

### Thu, Jun 3, 2027

- 9:10 AM Imani Boateng: `GET /me`
- 9:13 AM Imani Boateng: `GET /t/{org}/projects/{project:pt}` **(gap)** not recorded: project.opened_sensitive.
- 9:40 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:h3}/comments` "I went through the guide with the live base open and every step matches the screen. I added a line about the 8 MB limit on forms, and Calvin and I can now ru..." [S1:5]
- 10:30 AM Sunita Rao: `GET /me`
- 10:32 AM Sunita Rao: `GET /t/{org}/projects/{project:pt}` **(gap)** not recorded: project.opened_sensitive.
- 12:45 PM Marcus Treadwell: Marcus emails Calvin a last export of the old workspace, says he has ended his Airtable plan, and asks that nobody phone him about it before July. [S1:2]
- 8:15 PM Gordon Pell: `GET /me`
- 8:19 PM Gordon Pell: `GET /t/{org}/projects/{project:pt}` **(gap)** not recorded: project.opened_sensitive.
- 8:33 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items/{item:h5}/comments` "Marcus's $48 monthly charge stopped with the June statement and I've removed him from our vendor list. The old workspace is a zip on the finance drive and no..." [S1:2]

### Fri, Jun 4, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:09 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:pt}`
- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:h1}`
- 9:16 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:h2}`
- 9:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:h3}`
- 9:19 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:h4}`
- 9:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:h5}`
- 9:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:h6}`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices`
- 9:52 AM Pradeep Tathineni: The suggested lines cover the balance of the option and leave out both changes Dory initialled, so Pradeep writes the three lines himself and checks the total against her two approvals. `PATCH /t/{org}/projects/{project:pt}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/handover` [S1:5]
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices/{invoice:fin}/issue`
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Fixes and questions through July 2"

### Mon, Jun 7, 2027

- 9:30 AM Dorothea Whitfield: `GET /me`
- 9:52 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/handover/accept` **(gap)** no email to op. [S1:5]

### Wed, Jun 9, 2027

- 10:20 AM Imani Boateng: `GET /me`
- 10:27 AM Imani Boateng: `POST /t/{org}/projects/{project:pt}/items/{item:care}/comments` "The Kenya clinic sent its yearly form as an 11 MB scan and the portal says 'too large' with no way forward. The guide says 8 MB, but the partner can't reduce..."
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Form size limit raised to 20 MB and the message rewritten to say how to shrink a scan, tested with the Kenya clinic's file"
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:care}/comments` "That one is on me: the 8 MB number came from my staging test and I never asked what partners really scan. It's 20 MB now, and the message tells a partner how..."

### Mon, Jun 14, 2027

- 10:35 AM Calvin Reyes: `GET /me`
- 10:41 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items` "Show each partner's fiscal year end on the shipment list"
- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items/{item:rfy}/triage`
- 11:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Partner fiscal year end on the shipment list"

### Tue, Jun 15, 2027

- 9:20 AM Dorothea Whitfield: `GET /me`
- 9:31 AM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:chg3}/approve-change` **(gap)** no email to op.

### Wed, Jun 16, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices/{invoice:fin}/payments`
- 8:40 PM Gordon Pell: `GET /me`
- 8:49 PM Gordon Pell: `POST /t/{org}/projects/{project:pt}/items/{invoice:fin}/comments` "Paid on the 15th run. For the Sunflower report: the grant covered the $4,440 deposit, the $5,000 progress payment and $5,560 of this one, which is $15,000. T..."

### Thu, Jun 17, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "Fiscal year end lookup column and the 60-day filter on the shipment list"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/invoices/{invoice:fy}/issue`

### Fri, Jun 25, 2027

- 10:10 AM Calvin Reyes: `POST /t/{org}/projects/{project:pt}/items/{item:metric2}/comments` "My count for the week of June 14: 11 hours. Imani says 4.5 and Sunita 0.5, so 16 in all. Most of mine now is answering partners who ask for something unusual..." [S1:6]
- 11:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:metric2}`
- 11:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:metric}` [S1:7]
- 12:15 PM Dorothea Whitfield: `POST /t/{org}/projects/{project:pt}/items/{item:metric2}/comments` "Twenty hours a week back across three people is about a thousand hours a year, and it is measured and not projected. That is the sentence I'm putting in the ..." [S1:6]

### Fri, Jul 2, 2027

- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:09 AM Pradeep Tathineni: Gordon's July 1 ACH run included the $187.50 invoice, a day before its due date. `POST /t/{org}/projects/{project:pt}/invoices/{invoice:fy}/payments`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/items` "What worked and what I'd do differently"
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:pt}/items/{item:care}`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:pt}/move`
