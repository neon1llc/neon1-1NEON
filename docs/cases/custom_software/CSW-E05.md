# CSW-E05: A project register and quarterly roadmap replace three status meetings a week at a nonprofit that doubled

Riverbend Opportunity Network (61 staff, 4 divisions, 1 office), custom software, involved, established workflow, 2027-09-08 to 2028-04-12.

A Columbus workforce nonprofit that doubled in two years tracks 41 initiatives in one spreadsheet, nine with no owner, and holds three leadership meetings a week to chase status. Its COO commissions a project register, a quarterly roadmap board and a weekly digest from Pradeep, built in three increments. A finance committee delay, an outside IT vendor, two scope requests, a digest that embarrasses owners and a voided invoice test the sponsor and the budget before three staff take it over.

Replay: 350 events, 337 calls; 320 native, 2 workaround, 17 gap, 11 outside 1NEON; 2 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Lorraine Abernathy, Chief Operating Officer | admin | sponsor, decision_maker | In the office Tuesday to Thursday; Mondays and Fridays at funder and partner sites. Reads on her phone 6:45 to 8 in the morning and after 8 at night. Away Oct 11 to 15 (conference) and Dec 27 to Jan 3. |
| Ravi Subramanian, Director of Workforce Programs | editor | process_owner, stakeholder | Early riser, writes from his phone before 9 in short fragments, dislikes meetings. Away Nov 22 to 26. |
| Beth Anne Kowalski, Finance and Grants Manager | editor | stakeholder, finance_contact | At her desk 7:30 to 4, writes long careful comments. Silent the first five business days of every month while she closes the books. |
| Terrance Okafor, Director of Development | editor | stakeholder | At funder visits most Thursdays. Writes in the evening from his phone and asks for more than he first said. |
| Priya Venkataraman, Operations Coordinator | editor | tech_contact, future_owner | Works Monday to Thursday, 8 to 4:30, front-desk and shared office PC. Away Dec 20 to Jan 3. |
| Margaret Whitcombe, Chief Executive Officer | viewer | executive_sponsor | Phone only, between board and donor meetings, usually after 7 at night. Rarely writes more than two lines. |
| Edmund Vance, Board Treasurer (volunteer) | viewer | approver | Volunteer who chairs the finance committee; reads in the evening from his laptop. The committee meets the third Tuesday of the month. |
| Wendell Pruitt, Support Engineer, Brightpath Managed IT | outside 1NEON | outside_vendor | Works a ticket queue; answers in two to six days and only through the support portal. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [The Focus Company, case study](https://focuscompany.co/project/transforming-medas-project-management) (small)
  1. "Rapid growth led to informal, siloed processes"
  2. "No Project Management Office in place"
  3. "Overwhelmed internal service providers"
  4. "Inefficient meetings and document creation"
  5. "Created 5-year roadmap plans for achieving strategic goals"
  6. "Introduced timeboxing and incremental work (3-month sprints)"
  7. "Developed standardized, simplified project documentation"
  8. "Implemented stakeholder management processes"
  9. "Eliminated 75 hours of senior staff meeting time weekly, saving $250,000 annually"
  10. "Reduced document prep time from 100 hours to 2 hours per project, saving $150,000 annually"

## Log

### Wed, Sep 8, 2027

- 9:40 AM Lorraine Abernathy: Lorraine emails neon1 after a board member's referral: 41 initiatives in one spreadsheet, and three leadership meetings a week just to learn what is late. [S1:1]
- 11:04 AM Pradeep Tathineni: `GET /me`
- 11:17 AM Pradeep Tathineni: `POST /orgs` "Riverbend Opportunity Network"
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects` "Project register, quarterly roadmap and weekly digest"
- 12:51 PM Lorraine Abernathy: Lorraine opens the invite at her desk after the Wednesday program directors' meeting. `GET /me`
- 12:53 PM Lorraine Abernathy: `GET /t/{org}/projects/{project:reg}`
- 1:36 PM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items` "Know what we are working on and who owns it without a meeting" [S1:1]
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:ask}/comments` "Thanks, Lorraine. Before I read anything else I'll ask each of your directors what they would want from it, so the first version isn't only your view of the ..."

### Thu, Sep 9, 2027

- 7:52 AM Ravi Subramanian: Ravi opens the invite on his phone at the kitchen counter, before the 8:30 program huddle. `GET /me`
- 8:03 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items` "Stop writing a new eleven-page brief for every funder and committee" [S1:4]
- 2:21 PM Priya Venkataraman: Priya opens the invite on the shared office PC after the lunch rush of requests to Finance and IT. `GET /me`
- 2:34 PM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items` "One front door for what Finance, IT and HR get asked to do" [S1:3]
- 3:05 PM Beth Anne Kowalski: `GET /me`
- 3:19 PM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:ask}/comments` "For the record, the list Lorraine means is my spreadsheet, and I keep it because nobody else will. It has 41 initiatives. Nine have no name in the owner colu..." [S1:2]

### Fri, Sep 10, 2027

- 6:40 PM Terrance Okafor: Terrance opens the invite from the car after a funder lunch in Dayton. `GET /me`
- 6:52 PM Terrance Okafor: `POST /t/{org}/projects/{project:reg}/items` "Which funded initiatives are on track before I promise a funder a date"
- 7:30 PM Margaret Whitcombe: Margaret opens the invite on her phone in the hall of a donor reception. `GET /me`

### Sun, Sep 12, 2027

- 8:15 PM Edmund Vance: Edmund reads the invite Sunday evening at his dining table, as he does with every board packet. `GET /me`

### Mon, Sep 13, 2027

- 8:50 AM Pradeep Tathineni: `GET /me`
- 8:56 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.viewed.
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:ask}/triage`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:rrav}/triage`
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:rpri}/triage`
- 9:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:rter}/triage`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "The initiatives spreadsheet exactly as it is today"
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "The five-year strategic plan, in whatever state it is in"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "One finished program brief and the template it came from"

### Tue, Sep 14, 2027

- 11:30 AM Pradeep Tathineni: Pradeep and Lorraine talk for 45 minutes by phone: Monday senior team, Wednesday program directors, Friday funder readiness, each two to nine people. [S1:4]
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Where the 41 initiatives live today" [S1:1]

### Wed, Sep 15, 2027

- 7:44 AM Beth Anne Kowalski: `POST /t/{org}/docs` "initiatives-master-2027-09-15.xlsx"
- 7:45 AM Beth Anne Kowalski: `POST /t/{org}/docs/{doc:master}/done?p={project:reg}`
- 7:52 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:fr1}/comments` "Uploaded as asked, all six tabs. Column F is the owner and nine are blank. Column K has restricted gift amounts and two donor names that I left in because yo..."
- 6:10 PM Pradeep Tathineni: `GET /me`
- 6:16 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}`
- 6:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:fr1}/comments` "Thank you, Beth, and it is fine this once. I marked the project as holding personal data because of column K. The register will never carry gift amounts or d..."

### Thu, Sep 16, 2027

- 7:08 PM Terrance Okafor: Terrance sends the plan from his phone after a Thursday of funder visits in Dayton and Springfield. `POST /t/{org}/docs` "strategic-plan-2027-2032-DRAFT-board-only.pdf"
- 7:09 PM Terrance Okafor: `POST /t/{org}/docs/{doc:plan0}/done?p={project:reg}`
- 7:15 PM Terrance Okafor: `POST /t/{org}/projects/{project:reg}/items/{item:fr2}/comments` "That is the plan as the board has seen it: five goals and a first cut of 2028 targets. Margaret presents it for adoption in October. It is the only version I..."

### Fri, Sep 17, 2027

- 9:50 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:plan0}/download?p={project:reg}`
- 1:20 PM Lorraine Abernathy: Margaret phones Lorraine from a donor breakfast: the draft carries a board-only banner and has not been adopted. `POST /t/{org}/projects/{project:reg}/items/{item:fr2}/comments` "Margaret just called me. That PDF is marked board only and the plan has not been adopted, so staff should not be reading it. Can it come down today and the r..."
- 1:48 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:plan0}?p={project:reg}`
- 1:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:fr2}/comments` "Done, Lorraine. I opened it once this morning, wrote nothing down from it and kept no copy. Terrance, nothing wrong on your end, it was the version you were ..."
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "The roadmap has nothing to follow until the board adopts the plan" [S1:5]

### Mon, Sep 20, 2027

- 8:10 AM Ravi Subramanian: `POST /t/{org}/docs` "pathways-funder-brief-FY27-redacted.pdf"
- 8:11 AM Ravi Subramanian: `POST /t/{org}/docs/{doc:brief}/done?p={project:reg}`
- 8:18 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:fr3}/comments` "Redacted brief attached. Eleven pages, three days of mine and Priya's. Funder wants outcomes by quarter, board wants risks, Beth wants budget lines. Same pro..." [S1:7]
- 9:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}/items/{item:fr3}/comments` **(gap)** not recorded: item.viewed.

### Tue, Sep 21, 2027

- 10:05 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:metric}` "Hours to prepare one program brief" [S1:10]
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Person-hours a week in leadership status meetings" [S1:9]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Initiatives with no named owner" [S1:2]
- 12:12 PM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:metric2}/comments` "I counted from the calendar: Monday is 90 minutes with eight people, Wednesday an hour with six, Friday an hour with five. That is 23 person-hours and I did ..."

### Wed, Sep 22, 2027

- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Microsoft 365 tenant and staff sign-in, run by Brightpath Managed IT"
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Only Brightpath can register the app that lets staff sign in"
- 3:25 PM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:m365}/comments` "I have a login to Brightpath's portal and I am the one who files tickets. Wendell has been on the last four of mine. He is fine but he only reads the portal,..."

### Thu, Sep 23, 2027

- 7:55 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:d1}/comments` "Me, my three managers, Beth for the money, Terrance when a funder is involved. Starts with a funder email or a grant award. Ends when nobody mentions it. Nob..."
- 9:30 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:d1}/comments` "Anything with a budget line comes to me once a month, after close, and I can't give it attention in the first five business days. I would want the register t..."
- 5:48 PM Terrance Okafor: `POST /t/{org}/projects/{project:reg}/items/{item:rter}/comments` "For funder reports I need the stage, the owner and a plain sentence of what happened this quarter for each funded initiative. If it can print that, I stop as..."

### Fri, Sep 24, 2027

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Who needs to know what, and how they want to hear it" [S1:8]
- 6:56 PM Margaret Whitcombe: `GET /me`
- 7:02 PM Margaret Whitcombe: `POST /t/{org}/projects/{project:reg}/items/{item:stake}/comments` "Fine with that. Please keep what comes to me to a paragraph a week and tell me early if anyone on the team is carrying too much."

### Sat, Sep 25, 2027

- 8:20 PM Edmund Vance: `POST /t/{org}/projects/{project:reg}/items/{item:stake}/comments` "My committee meets October 19 and again on the 16th of November. I need a proposal with a fixed price and the three-year cost in the packet by October 8, or ..."
- 8:41 PM Lorraine Abernathy: `PATCH /t/{org}/projects/{project:reg}` [S1:8]

### Mon, Sep 27, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Every initiative has one named owner, one sponsor and one stage"
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "A one-page program brief that fills itself from the register" [S1:7]
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "A roadmap board in three-month cycles that shows what each cycle can hold" [S1:6]
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "A weekly digest that tells leadership what changed, and what has not"
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Gift amounts, donor names and participant names never enter the register"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "No cutover in Beth's first five business days of a month"
- 9:47 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:rq4}/comments` "21 days quiet is too long for my teams. Grant work can go bad in two weeks. Make it 14, but let owner say 'on hold' so it is not nagging."

### Tue, Sep 28, 2027

- 10:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:rq4}` "One email on Monday morning: what moved, what has had no update in 14 days (unless its owner has put it on hold, with a date), and what is waiting on whom. N..."

### Wed, Sep 29, 2027

- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`

### Mon, Oct 4, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Run it on templates and the Lists and Planner you already pay for"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "A project register, a quarterly roadmap and a weekly digest, built in three steps" [S1:6]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "A portfolio platform tied to grants, budgets and the donor database"
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`

### Tue, Oct 5, 2027

- 8:38 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:opta}/comments` "Lists is where the grants checklist went to die in 2025. I like cheap, but whoever owns A has to chase 41 people every Monday, and I know who that will be."
- 11:02 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "Does the $23,800 include the hosting, and who owns the code and the accounts if you stop answering your phone? Edmund will ask me both on the 19th and I want..."
- 1:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "Three years, as Edmund will want it: B is $23,800 plus about $4,500 of hosting and email, so $28,300. C is $58,000 plus roughly $55,800 in licences, $113,800..."

### Wed, Oct 6, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/proposals`
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Finance committee clears spend over $20,000"

### Thu, Oct 7, 2027

- 3:32 PM Beth Anne Kowalski: `GET /me`
- 3:40 PM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "Any invoice over $5,000 has to carry one of our purchase order numbers or my payment run will not pick it up. I will cut a PO once the committee has cleared ..."
- 4:05 PM Priya Venkataraman: `POST /t/{org}/docs` "finance-committee-packet-2027-10-19.pdf"
- 4:06 PM Priya Venkataraman: `POST /t/{org}/docs/{doc:packet}/done?p={project:reg}`
- 4:14 PM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:so1}/comments` "Packet is built from the proposal page and goes to Edmund and the other four members by courier. It goes out first thing tomorrow, in time for his October 8 ..."

### Fri, Oct 8, 2027

- 8:10 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "I am for B and I will say so on the 19th. I am in Denver all of next week and back Monday the 18th, so do not wait on me for anything that Priya or Ravi can ..."
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/events` "Lorraine at the conference in Denver"

### Tue, Oct 12, 2027

- 7:50 AM Ravi Subramanian: Ravi walks through the proposal page on his phone in the 20 minutes before the program directors' meeting. `GET /t/{org}/projects/{project:reg}/items/{item:optb}/comments`

### Tue, Oct 19, 2027

- 9:02 PM Edmund Vance: `GET /me`
- 9:10 PM Edmund Vance: Edmund writes after the committee meeting ends at 8:30 pm: three of five members came, which is not a quorum. `POST /t/{org}/projects/{project:reg}/items/{item:so1}/comments` "Only three of five showed tonight, so we have no quorum and I cannot clear anything. I am calling a special session by video for Tuesday the 26th. Everyone h..."
- 9:25 PM Pradeep Tathineni: Pradeep reads Edmund's note and sees what his project record cannot show: an approval that sits with a body other than the person who signs. **(gap)** The approval route has one signer. A committee clearing the spend first is tracked as a sign-off item and comments, and nothing stops a signature before it clears..

### Wed, Oct 20, 2027

- 8:48 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "A week's delay is better than a committee that says yes on a thin quorum. I will sign the day after the special session. Terrance has the plan going to the b..."

### Thu, Oct 21, 2027

- 7:50 PM Terrance Okafor: Terrance writes from the parking lot after the board meeting that ran from 5 to 7:30. `POST /t/{org}/docs` "strategic-plan-2027-2032-ADOPTED.pdf" [S1:5]
- 7:51 PM Terrance Okafor: `POST /t/{org}/docs/{doc:plan1}/done?p={project:reg}`
- 7:58 PM Terrance Okafor: `POST /t/{org}/projects/{project:reg}/items/{item:fr2}/comments` "Adopted tonight, six votes for and one abstention. It is the version staff may read now, five goals with 2028 targets. Margaret says go ahead and show it."

### Fri, Oct 22, 2027

- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:riskplan}`

### Tue, Oct 26, 2027

- 8:30 PM Edmund Vance: `POST /t/{org}/projects/{project:reg}/items/{item:so1}/comments` "The special session cleared it, five to nothing. Spend is approved up to $32,000 for the whole engagement. Any change that adds more than $2,500 must be seen..."

### Wed, Oct 27, 2027

- 8:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:so1}`
- 6:45 PM Lorraine Abernathy: Lorraine reads the committee's note on her phone in the car and opens the agreement from her desk the next morning. `GET /me`

### Thu, Oct 28, 2027

- 9:05 AM Lorraine Abernathy: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:22 AM Lorraine Abernathy: `POST /t/{org}/agreement/sign`
- 9:34 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/approve` **(gap)** no email to op.
- 9:48 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "Signed. Priya will file the Brightpath ticket this afternoon and Beth has the purchase order. If anything in the first weeks needs a decision from me and I a..."
- 1:10 PM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:optb}/comments` "PO 27-118 is cut for the engagement. It needs to print on the face of every invoice, not in a note I have to find, or the payment run skips it. The deposit w..."
- 2:20 PM Pradeep Tathineni: `GET /me`
- 2:24 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`
- 2:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/invoices/{invoice:dep}` (workaround) There is no field for the client's purchase order number, so it goes in the note and Beth's payment run cannot read it from the invoice..
- 2:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:dep}/issue`
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/deliverables` "A register where every initiative has an owner, a sponsor and a stage" [S1:7]
- 3:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/deliverables` "A quarterly roadmap and a one-page program brief" [S1:6]
- 3:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/deliverables` "The Monday digest, the request queue, training and handover"
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/labels` "Waiting on Brightpath"
- 3:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/labels` "Beth sees it first"
- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/parts` "Register" [S1:6]
- 3:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/parts` "Roadmap and brief" [S1:6]
- 3:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/parts` "Digest and handover" [S1:6]
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Open the hosting account and the database in Riverbend's name"
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Get Brightpath to register the sign-in app"
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Agree the stage words, the roles on each initiative and the required fields" [S1:8]
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "The stage words everyone will use"
- 4:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "What the budget code on an initiative looks like"
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Build the register: initiatives, owners, sponsors and stakeholder roles"
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Load the 41 initiatives and settle the nine with no owner"
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/relations`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Walk-through of the register with real initiatives"
- 5:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Status, October 28"

### Fri, Oct 29, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Repository, build pipeline and a test sign-in so the register can be built before Brightpath answers"

### Mon, Nov 1, 2027

- 8:40 AM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:t1}/comments` "Lorraine put the card in at 8:15 and the hosting account and the database are open in our name. I am admin and she is second. I wrote the recovery steps on a..."
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t1}`

### Tue, Nov 2, 2027

- 11:20 AM Wendell Pruitt: Wendell picks up ticket 88213 and replies in the portal that he needs the tenant ID, the app name and the reply address before he can register anything.
- 1:30 PM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:t2}/comments` "Wendell wrote back in the portal. He wants the tenant ID, the app name and the reply address, which were in the ticket but not in the order he reads them. I ..."
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t2}/comments` "Good, Priya, thank you. One thing to hold firm on: read-only profile access and nothing wider. If he offers to consent the whole directory because it is quic..."
- 3:50 PM Pradeep Tathineni: A Brightpath support engineer cannot be given a task or a file request in 1NEON, so Pradeep follows his ticket through Priya. **(gap)** The one person who can unblock the sign-in is an outside vendor with no 1NEON account, so a task cannot be given to him or tracked..

### Thu, Nov 4, 2027

- 8:28 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:t3a}/comments` "Seven words: Proposed, Approved, Planned, Active, On hold, Wrapping up, Done. No 'Paused', my people use it for two different things. 'On hold' must carry a ..."

### Fri, Nov 5, 2027

- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t3a}`

### Mon, Nov 8, 2027

- 10:40 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{invoice:dep}/comments` "Closed October on Friday and I am back. Check 4471 for $7,140 went into today's mail with PO 27-118 written on the stub. It was in the note of your invoice a..."
- 10:55 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:t3b}/comments` "Budget code is the fund, the program and the year, like 4100-WPATH-27. Funder name comes from our list of 14 and is a pick, not typed text. The register show..."

### Tue, Nov 9, 2027

- 10:18 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t3}`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:dep}/payments`
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/waiting` [S1:3]
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Register tables, the required-owner rule and the stage words, built against the test sign-in"

### Thu, Nov 11, 2027

- 2:40 PM Pradeep Tathineni: `POST /t/{org}/docs` "register-import-review-2027-11-10.xlsx"
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:imp}/done?p={project:reg}`
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t5}/comments` "The dry run is attached. The 41 rows become 47 initiatives because six rows name two owners in one cell and have to be split. The nine with no owner are on t..."

### Fri, Nov 12, 2027

- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Status, November 12"

### Tue, Nov 16, 2027

- 10:05 AM Wendell Pruitt: Wendell closes ticket 88213 after the consenting administrator returns: the app is registered and the client ID is in the portal.
- 11:12 AM Priya Venkataraman: `GET /me`
- 11:20 AM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:t2}/comments` "Wendell closed the ticket this morning. It says consent was given tenant-wide, which is wider than the read-only profile you asked for. I did not know how to..."
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t2}/comments` "You did the right thing by telling me, Priya. The register only asks for the profile, so nothing wider is used, but I would like it narrowed. I wrote the exa..."
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/waiting/clear`
- 12:09 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t2}`

### Thu, Nov 18, 2027

- 10:00 AM Lorraine Abernathy: Lorraine meets her four directors for 90 minutes and goes down the nine initiatives with no owner: three have been dead since spring, six get a name. [S1:2]
- 4:35 PM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:t5}/comments` "We went through all nine. Three are retired: the volunteer portal, the 2024 alumni survey and the mentor badge pilot. The other six now have an owner, and tw..."
- 7:50 PM Terrance Okafor: `POST /t/{org}/projects/{project:reg}/items/{item:t4}/comments` "I tried the sign-in tonight and it says my account is not in the directory. I use my short address on my phone. Is that a bug?"
- 8:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t4}/comments` "Not a bug, Terrance. Your short address is an alias, and the directory only knows your main one. Try tokafor at the full organization address; if that works ..."

### Fri, Nov 19, 2027

- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:metric3}` [S1:2]
- 9:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t5}`

### Mon, Nov 22, 2027

- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:ms1}`

### Tue, Nov 23, 2027

- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:ms1}`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:ms1}/comments` "I set this to Friday the 26th yesterday and that is the day after Thanksgiving, with Ravi away all week. It is now Tuesday the 30th, when everyone is back an..."
- 9:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/parts/{part:p1}`
- 9:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t4}`

### Wed, Nov 24, 2027

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Loaded the 47 initiatives with stakeholder roles, wrote the stale-date logic and the first export of the register to a sheet"

### Tue, Nov 30, 2027

- 10:02 AM Pradeep Tathineni: Pradeep walks Lorraine, Priya, Beth and Terrance through the register on a shared screen for an hour, using the real 47 initiatives. Ravi joins from his phone for the last twenty minutes.
- 2:20 PM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:ms1}/comments` "I made a test initiative and the system would not save it without an owner. That is the first time anything here has said no to me instead of letting me fix ..."
- 3:40 PM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:ms1}/comments` "The code field takes 4100-WPATH-27 but refuses 4100-W-PATH-27, which two of my older ones use. I will fix those two codes in my own sheet, not ask you to loo..."
- 4:40 PM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:ms1}/comments` "For the first time I could see which of the 47 are grant-funded and who owns each. The nine are gone. I would live with this on Monday mornings tomorrow if t..." [S1:2]

### Wed, Dec 1, 2027

- 7:15 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:ms1}/comments` "Last moved says Nov 23 on all 47. Half of mine have not moved since July. It looks like activity and it is not. A lie in the first column kills it."
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:ms1}/comments` "Ravi is right and it is my error: the loader stamped every row with the day I loaded it. I am taking the dates from the last-updated column in Beth's workboo..."
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Reloaded last-moved dates from the workbook, added the no-date state and reran the staleness check on all 47"

### Thu, Dec 2, 2027

- 10:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:ms1}`
- 6:50 PM Terrance Okafor: `POST /t/{org}/projects/{project:reg}/items` "A funder report for each grant, one file per funder, straight from the register"

### Fri, Dec 3, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:rter2}/triage`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "One-page funder report for each grant, printed from the register"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Go live: staff keep the register current from December 8"

### Wed, Dec 8, 2027

- 8:08 AM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:t6}/comments` "Note went out at 8:05 and 31 of the 47 owners had signed in and confirmed theirs by 9:30. Three people asked what 'wrapping up' means. I said it is the last ..."
- 8:50 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:chg1}/comments` "I have read this. No objection as long as the export never carries a grant amount or a gift, and I would like the three funders on the list named in the chan..."
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:chg1}/comments` "Agreed on both points. I have written the three funders into the change and added to the body that no money field is read. Lorraine, this is ready for you wh..."
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t6}`
- 9:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t4}`
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}`

### Thu, Dec 9, 2027

- 7:25 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:t6}/comments` "Two of my managers edited the same initiative at the same time this morning. One change gone. Lost a stage and a date. Not good."
- 8:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Two edits to one initiative at once, and the second one wins"
- 8:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:inc1}/comments` "Ravi, you were right to say it plainly. From this afternoon a second edit that arrives after someone else's change is refused with a message that shows what ..."
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Edit conflict check on every initiative and a change list on refused saves, then restored the two lost records"

### Fri, Dec 10, 2027

- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:inc1}`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Lay the adopted plan's five goals out in three-month cycles"
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "How many hours a quarter can Finance, IT and HR give to projects" [S1:3]
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "The one-page program brief that fills itself from the register" [S1:7]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/relations`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "First cycle planned on the roadmap board"

### Tue, Dec 14, 2027

- 8:36 AM Lorraine Abernathy: `GET /me`
- 8:42 AM Lorraine Abernathy: Lorraine reads Beth's note and the change at her desk in the twenty minutes before her first meeting of the day. `POST /t/{org}/projects/{project:reg}/items/{item:chg1}/approve-change` (workaround) Edmund's committee required Beth to see any change over $2,500 before Lorraine agrees, and 1NEON lets Lorraine agree on her own. Beth's comment is the only record that she saw it..
- 9:05 AM Terrance Okafor: `POST /t/{org}/projects/{project:reg}/items` "Keep the donor database and the register in step"
- 9:15 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items` "Hours per initiative, per person, so I can show funders staff time"

### Wed, Dec 15, 2027

- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:rcrm}/triage`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:rtime}/triage`

### Thu, Dec 16, 2027

- 8:25 AM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:t8}/comments` "Beth says Finance can give about 60 hours a quarter once her closes are counted. The HR manager says 30. Brightpath's contract has 40 hours for projects befo..."
- 8:40 AM Priya Venkataraman: `POST /t/{org}/events` "Priya away"
- 9:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t8}`

### Tue, Dec 21, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Roadmap board: goals as rows, cycles as columns, cards drawn from the register"

### Wed, Dec 22, 2027

- 7:29 AM Ravi Subramanian: `GET /me`
- 7:35 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:t7}/comments` "Mapped all 47. Goal 1 has 17, goal 3 has 14, goal 5 has two. Not balanced. Goal 5 is the data one, everybody agrees it matters and nobody has started it." [S1:5]
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t7}/comments` "Thank you, Ravi. I will leave goal 5 looking as bare as it is rather than pad it. It is the honest picture of the plan, and it is the thing Lorraine will wan..."

### Mon, Jan 3, 2028

- 6:20 PM Margaret Whitcombe: Margaret writes from her phone on her first evening back from the holiday break, with the January 27 board meeting on her mind. `POST /t/{org}/projects/{project:reg}/items` "One page for the board: the five goals and where every initiative stands"

### Tue, Jan 4, 2028

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:rmar}/triage`
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "A one-page board view of the five goals and every initiative under them"
- 9:20 AM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:t7}/comments` "Back. 37 owners kept their initiatives current while I was away. Six still say Proposed from December, and two of those are Ravi's. I put a note on each rath..."

### Wed, Jan 5, 2028

- 7:44 AM Lorraine Abernathy: `GET /me`
- 7:50 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:chg2}/comments` "This is $100 under Edmund's $2,500 line, so it does not have to go to Beth, and she is in her January close this week anyway. It reads counts and names only...."
- 8:12 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:chg2}/approve-change`
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Board page: five goals, initiative counts and the late and on-hold list"
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Status, January 5"
- 3:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t7}`

### Thu, Jan 6, 2028

- 7:18 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:u3}/comments` "Saw the board. Goal 5 has two cards and looks bare. Good. That is the picture."

### Tue, Jan 11, 2028

- 9:00 AM Lorraine Abernathy: Lorraine's eight-person senior team pulls 14 initiatives into the January to March cycle on the roadmap board. The capacity bar turns red at 212 hours against 130. [S1:6]
- 2:10 PM Lorraine Abernathy: `POST /t/{org}/docs` "cycle-1-plan-2028-01-11.pdf"
- 2:11 PM Lorraine Abernathy: `POST /t/{org}/docs/{doc:cycle1}/done?p={project:reg}`
- 2:20 PM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:ms2}/comments` "We picked 14 and the bar went red at 212 hours against 130. I took six off, and it hurt: the alumni network and the second employer expo wait for the next cy..." [S1:6]
- 2:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:ms2}`

### Wed, Jan 12, 2028

- 10:30 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:t8}/comments` "Please do not show Finance at a flat 60 hours every quarter. March is audit prep and I can give about 45. Make the capacity a number per cycle, not per year,..."
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Each new cycle will be filled past what Finance, IT and HR can give"
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Capacity entered per cycle for each provider, and the planned lock on an over-capacity cycle"

### Thu, Jan 13, 2028

- 7:33 PM Terrance Okafor: `GET /me`
- 7:40 PM Terrance Okafor: `POST /t/{org}/projects/{project:reg}/items/{item:chg1}/comments` "Printed the Hartwell page tonight. Stage, owner and the quarter's sentence are right. The grant number is missing from the header and the funder reads that f..."

### Fri, Jan 14, 2028

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:chg1}/comments` "Added a grant number field to the three funded initiatives and put it in the header. Terrance, you or Beth type it once per grant; it is a reference, not an ..."
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Funder pages for three grants with the grant number in the header, and the one-page brief's first layout"

### Tue, Jan 18, 2028

- 7:34 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:t9}/comments` "Printed the Pathways brief. My paragraph took 40 minutes. Priya checked it, Beth checked the code. Done in a morning. Last year it was three days." [S1:10]
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:metric}` [S1:10]

### Wed, Jan 19, 2028

- 9:15 AM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:t9}/comments` "Second brief, Youth Pathways, took me 70 minutes of my own and nothing from Ravi. Beth asked for the budget code at the top of the page and I think she is ri..."

### Fri, Jan 21, 2028

- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t9}`

### Mon, Jan 24, 2028

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "A queue for requests to Finance, IT and HR that each of them can see" [S1:3]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "The Monday digest: what moved, what has not, what is waiting on whom"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "First Monday digest reaches the senior team"

### Tue, Jan 25, 2028

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/docs` "board-page-2028-01-25.pdf"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:board}/done?p={project:reg}`
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t10}/comments` "The board page is attached as it prints this morning: five goals, the count under each, and the late and on-hold ones by name. Lorraine, Margaret, please loo..."
- 12:05 PM Pradeep Tathineni: Pradeep, Lorraine, Priya and Ravi go through the roadmap board and the printed brief for 50 minutes, the day before the board page goes to Margaret. [S1:6]

### Wed, Jan 26, 2028

- 9:20 AM Beth Anne Kowalski: `GET /me`
- 9:31 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:chg2}/comments` "The board page says eight initiatives are at risk. Three of those are the ones Lorraine retired in November. If Margaret says eight to the board and one of t..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:chg2}/comments` "You are right and I missed it. The page counted anything past 14 days as at risk and did not skip closed initiatives. It now ignores retired ones and shows f..."
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Board page skips retired initiatives and counts at-risk by the 14-day rule and not by a stale status, then reprinted"

### Thu, Jan 27, 2028

- 9:20 PM Margaret Whitcombe: Margaret reads on her phone in the car after the board meeting that ran until nine. `GET /me`
- 9:31 PM Margaret Whitcombe: `POST /t/{org}/projects/{project:reg}/items/{item:chg2}/comments` "The board liked the page. Edmund asked who owns each of the on-hold ones and I could answer him from the page, which is the first time that has happened."

### Fri, Jan 28, 2028

- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t10}`
- 10:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:chg2}`
- 10:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:chg1}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Status, January 28"
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:p2}/issue`

### Mon, Jan 31, 2028

- 8:30 AM Beth Anne Kowalski: `GET /me`
- 8:45 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{invoice:p2}/comments` "This invoice is $8,600. The approved option says $8,000 at the end of the second step, and the committee wants every change billed on its own line later. I c..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:p2}/void`
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:p2b}/issue`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{invoice:p2b}/comments` "Reissued at $8,000 with PO 27-118 on it. The $8,600 invoice is voided and has nothing owing. For reference, the two agreed changes, $5,600 together, go on th..."

### Thu, Feb 3, 2028

- 7:30 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:t12}/comments` "Make the digest say 'no update in 14 days' and not 'stalled'. Stalled is a verdict. And an on-hold with a date should never show up in it at all."
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t12}/comments` "Agreed on both. The first digest uses 'no update in 14 days' and skips anything on hold with a date still ahead. I will send the first one to Lorraine's eigh..."

### Fri, Feb 4, 2028

- 2:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t12}`

### Mon, Feb 7, 2028

- 7:20 AM Lorraine Abernathy: The first Monday digest arrives at 8:00 in the inboxes of Lorraine and her seven directors. `GET /me` [S1:9]
- 7:34 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:ms3}/comments` "Read it at 7:10 on my phone over coffee. Six items had no update in 14 days and two things were waiting on Brightpath. I cancelled the Wednesday directors' m..." [S1:9]
- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:ms3}`

### Tue, Feb 8, 2028

- 7:55 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:t12}/comments` "Margaret read it and wants all 61 staff to get it from next Monday, the 14th. Her words were that everyone is in the register and everyone should see what ev..."
- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "An all-staff digest that names owners will read as a roll call"
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:t12}/comments` "I can switch it on for the 14th. My advice is to send staff the counts by division for a month and keep names to your eight, and I wrote that down as a risk...."
- 6:40 PM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:t12}/comments` "I hear you and I am overruling it. Margaret wants transparency from day one, and I would rather people feel the pull of the list now than get used to a polit..."

### Mon, Feb 14, 2028

- 8:00 AM 1NEON: The Monday digest reaches all 61 staff at 8:00, with nine owners named under 'no update in 14 days'. By 8:40 Margaret has three replies in her own inbox.
- 8:41 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:t12}/comments` "Three of my managers are named. One has been on leave since the 7th. People read it as a list of who is in trouble. I warned about 'stalled' and you fixed th..."
- 9:05 AM Terrance Okafor: `POST /t/{org}/projects/{project:reg}/items/{item:t12}/comments` "I am named for the alumni expo. Lorraine put it on hold on the 11th and nobody told the register, so the register is wrong and I am the one named. Every fund..."
- 9:30 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:t12}/comments` "Margaret had four replies by nine, two of them angry. I own this one, I overruled you. Please fix the page and the wording today and I will write to staff my..."
- 9:45 AM Pradeep Tathineni: `GET /me`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "The all-staff digest named nine owners, two of them wrongly"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:inc2}/comments` "Terrance and Ravi, you are right and I am sorry. A deferred initiative now goes on hold with the next cycle's start date the moment it leaves a cycle, so it ..."
- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Deferred initiatives go on hold with a date, all-staff digest rewritten as counts by division, February 14 digest resent"
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:p2b}/payments`

### Tue, Feb 15, 2028

- 8:20 AM Priya Venkataraman: `GET /me`
- 8:24 AM Priya Venkataraman: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 8:40 AM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:inc2}/comments` "Most of yesterday's phone calls to me were people asking if they were in trouble. I told them the page was wrong and has been resent. I would like the next d..."
- 9:10 AM Priya Venkataraman: `POST /t/{org}/events` "Monday status: the digest and the cycle bar"

### Wed, Feb 16, 2028

- 7:50 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:riskdig}/comments` "I am changing my call. Staff get counts by division through March 14 and only my eight see names. I should have taken the advice, and I have told Margaret so."
- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:riskdig}`
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:inc2}`
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/views` "Waiting on Beth"

### Thu, Feb 17, 2028

- 9:30 AM Pradeep Tathineni: Pradeep spends two hours at the office with Priya and Ravi's four managers, each updating one real initiative while the others watch. [S1:8]
- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Priya and Ravi's four managers keep their own initiatives current"

### Tue, Feb 22, 2028

- 7:45 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:tr1}/comments` "My managers have all updated since Thursday. I counted 11 changes by Friday. They like that the digest tells them what it will say before it says it."

### Thu, Feb 24, 2028

- 3:50 PM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:t11}/comments` "The queue works for me and Beth. Wendell does not use it: he answers the email it sends, which goes nowhere, and again in Brightpath's portal. I paste his an..."

### Fri, Feb 25, 2028

- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:t11}`
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`

### Wed, Mar 1, 2028

- 10:00 AM Pradeep Tathineni: Pradeep sits at the back of the conference room while Lorraine's eight plan the April to June cycle themselves on the roadmap board. [S1:6]
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Lorraine's eight plan the April cycle without me"

### Fri, Mar 3, 2028

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/docs` "register-admin-guide.pdf"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:guide}/done?p={project:reg}`
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "What Priya does each Monday, each cycle and each year"
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Wrote the admin guide with screens from the live register, and the sheet of what is safe to change"

### Wed, Mar 8, 2028

- 11:10 AM Beth Anne Kowalski: `GET /me`
- 11:14 AM Beth Anne Kowalski: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 11:25 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{item:h5}/comments` "I froze my initiatives workbook on March 4 and moved it to the archive folder, read-only, with the register's export beside it. Nobody should be typing into ..."
- 11:50 AM Lorraine Abernathy: `GET /me`
- 11:55 AM Lorraine Abernathy: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 12:10 PM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:metric2}/comments` "Four weeks of counting: Monday is 45 minutes with eight, Friday funder readiness is 30 with five, and the directors meet every other week for 30 with six. Th..." [S1:9]
- 1:05 PM Priya Venkataraman: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 1:20 PM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:h4}/comments` "I ran every step of the guide on the live register with the guide open. Everything matches the screen except the picture of the capacity bar, which still sho..."

### Thu, Mar 9, 2028

- 7:24 AM Ravi Subramanian: `GET /me`
- 7:27 AM Ravi Subramanian: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 7:40 AM Ravi Subramanian: `POST /t/{org}/projects/{project:reg}/items/{item:h3}/comments` "Walked the guide with my four managers on a real initiative each. Right except one thing: the section on putting something on hold has to say the date is req..."
- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:09 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 9:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h1}`
- 9:23 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h2}`
- 9:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h3}`
- 9:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h4}`
- 9:28 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h5}`
- 9:29 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:reg}` **(gap)** not recorded: project.opened_sensitive.
- 9:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:h6}`
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:metric2}` [S1:9]
- 9:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:metric3}` [S1:2]
- 9:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:metric}` [S1:10]
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices`
- 10:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/handover`

### Fri, Mar 10, 2028

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:fin}/issue`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Fixes and questions through April 7"

### Wed, Mar 15, 2028

- 9:20 AM Lorraine Abernathy: Lorraine reads the guide, then watches Priya run the Monday jobs on the live register with her own hands while she sits beside her. `GET /me`
- 9:42 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/handover/accept` **(gap)** no email to op.
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`

### Tue, Mar 21, 2028

- 10:05 AM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items/{item:care}/comments` "The cycle bar counts an initiative twice when it runs from one cycle into the next, so the April cycle shows 13 and there are 11. The guide does not mention ..."
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Initiatives that span two cycles counted once on the capacity bar, tested against the April plan"
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:care}/comments` "It was a bug and it is mine: I counted an initiative in every cycle it touched. Fixed tonight, no charge, and the April bar now shows 11. Please check it aga..."

### Tue, Mar 28, 2028

- 9:05 AM 1NEON: `JOB overdue`

### Wed, Mar 29, 2028

- 9:20 AM Beth Anne Kowalski: `POST /t/{org}/projects/{project:reg}/items/{invoice:fin}/comments` "I got the reminder. The auditors' document request took my whole week, and the March 25 run went without it. A check for $14,260 goes in today's mail; it wil..."

### Thu, Mar 30, 2028

- 10:10 AM Priya Venkataraman: `POST /t/{org}/projects/{project:reg}/items` "Show the quarter on each card of the Monday digest"

### Fri, Mar 31, 2028

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items/{item:rpq}/triage`
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Cycle name beside each item in the Monday digest"

### Mon, Apr 3, 2028

- 7:50 AM Lorraine Abernathy: `POST /t/{org}/projects/{project:reg}/items/{item:chg3}/approve-change`
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:fin}/payments`

### Tue, Apr 4, 2028

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "Cycle name on each digest line and a one-cycle filter, tested on the April plan"
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices`
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:pq}/issue`

### Fri, Apr 7, 2028

- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:reg}/items/{item:care}`

### Tue, Apr 11, 2028

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/invoices/{invoice:pq}/payments`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/items` "What worked and what I would do differently"

### Wed, Apr 12, 2028

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:reg}/move`
- 10:05 AM Lorraine Abernathy: `GET /me`
- 10:22 AM Lorraine Abernathy: `POST /t/{org}/neon1/remove`
