# CSW-E09: A grocery chain's new Talent area builds its capability register one approved wave at a time

Tres Valles Supermercados (412 supermarkets; technology division of about 1,150 people; a Talent area of four), custom software, very involved, custom workflow, 2027-02-08 to 2027-10-28.

A Chilean grocery chain's technology division grew sixfold in three years and nobody can say what a senior engineer is. Its new Talent area hires Pradeep to build a capability register for 17 roles in six areas. The structural questions stay open for weeks, the committee decides, and the Talent team's own lanes change mid-project when approval moves from one big sign-off to three waves. A salary file lands on the wrong page, wave two slips, and the register is handed over with measured readiness.

Replay: 582 events, 569 calls; 564 native, 1 workaround, 4 gap, 13 outside 1NEON; 47 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Valentina Rojas, Head of Talent | admin | sponsor, process_owner | Santiago, 8:30 to 18:30. Executive committee Mondays 9 to 11. Careful, writes in full sentences and asks for each decision in writing. Away Jul 19 to 23. |
| Matías Echeverría, Vice President of Technology | admin | decision_maker, stakeholder | Phone only, between meetings; answers in one line or a voice note. Antofagasta distribution centre on Tuesdays. In Madrid and offline Apr 12 to 16. |
| Camila Soto, People Analytics Lead | editor | stakeholder, data_owner | Office Tuesday to Thursday, remote Monday and Friday. Lives in spreadsheets, apologises before she uploads. |
| Rodrigo Pizarro, Compensation and Labor Relations Lead | editor | stakeholder, compliance | Formal, copies Legal on anything with a salary in it, answers within a day. Never works after 18:30. |
| Daniela Fuentes, Learning and Development Lead | editor | stakeholder, trainer | Mornings are for training rooms, so she writes after 13:00. Warm, practical, counts people. |
| Ignacio Bravo, Head of Engineering | editor | area_head | About 380 engineers. Terse, hates meetings, replies in the first hour of the day or not at all. |
| Francisca Moreno, Head of Data and Analytics | editor | area_head | Argues in writing, long messages, works late. Away Aug 9 to 13. |
| Paula Araya, Head of Product and Design | editor | area_head | Thoughtful, answers at night after her children are asleep, usually after 21:00. |
| Tomás Vidal, Head of Infrastructure and Security | editor | area_head, security | On call one week in four. Reads every attachment before he opens it, and says so. |
| Gabriel Núñez, Head of Quality and Delivery | editor | area_head | Cheerful, slow to reply, joins late. Release weeks are for releases, not for forms. |
| Soledad Parra, Head of Store Systems | editor | area_head | Visits stores Mondays and Thursdays, phone only, starts at 7:00. 140 people on shifts, many without a desk. |
| Hernán Barrios, General Manager | viewer | executive | Reads one page, once, on his phone. Wants a number and a date. |
| Marcela Ibáñez, Implementation consultant, Kairos HR | outside 1NEON | vendor | Works for the HR system vendor. Answers email in two days. |
| Andrés Correa, Outside counsel, personal data | outside 1NEON | legal | Reviews documents on Thursdays and bills by the quarter hour. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Thoughtworks, retail talent strategy case study, vendor case study](https://www.thoughtworks.com/clients/retail-ecommerce/digital-transformation-through-talent-strategy) (large)
  1. "Within a span of just eight weeks, Thoughtworks successfully developed a comprehensive capability model"
  2. "encompassing 17 distinct roles across six core areas of the organization."
  3. "To create this, we formed a multidisciplinary team with ten Thoughtworkers and four people from their new talent area,"
  4. "Throughout the process, we followed a structured approach for each deliverable."
  5. "We experienced two major challenges on this assignment."
  6. "The first one had to do with the necessity to push the organization to decide on some structural questions"
  7. "We gave them a phased roll out plan with a thin slice approach for them to execute during 2023."
  8. "which include: Capability model, Change management plan, change management Findings deck and the Communication kit."

## Log

### Mon, Feb 8, 2027

- 9:40 AM Valentina Rojas: After Friday's fit call Valentina sends Pradeep the brief: Andes Advisory's ten consultants finished in December and the four people in Talent now own what comes next. [S1:3]
- 3:21 PM Pradeep Tathineni: `POST /orgs` "Tres Valles Supermercados"
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Valentina, Pradeep at neon1. You, Matías, Camila, Rodrigo and Daniela can open the account now. Before I create the project, could you set up the lanes yo..."

### Tue, Feb 9, 2027

- 8:47 AM Valentina Rojas: Tuesday morning, Valentina opens the invitation on her laptop before the 9 o'clock stand-up with her three analysts. `GET /me`
- 8:51 AM Valentina Rojas: `GET /t/{org}/projects`
- 9:14 AM Camila Soto: `GET /me`
- 3:20 PM Valentina Rojas: Valentina and Camila spend the afternoon at a whiteboard writing down the stages the Talent area actually runs, with what has to be true to leave each one. `PUT /t/{org}/workflows` [S1:4]
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects` "Capability register for 17 roles in six areas" [S1:1]
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/chat` "Valentina, Camila: the lanes are saved and the project sits in Alignment. Nothing is built or billed. Could each of you put what you need from the register o..."
- 6:02 PM Valentina Rojas: `GET /t/{org}/projects/{project:main}`
- 6:11 PM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items` "A capability model for 17 roles that managers use and engineers believe" [S1:2]

### Wed, Feb 10, 2027

- 9:03 AM Matías Echeverría: Matías reads the invitation on the ride to the Antofagasta centre, one thumb on the phone. `GET /me`
- 9:06 AM Matías Echeverría: `GET /t/{org}/projects/{project:main}`
- 9:19 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items` "Stop losing the people we trained to the banks and the marketplaces"
- 10:02 AM Rodrigo Pizarro: `GET /me`
- 10:24 AM Rodrigo Pizarro: `POST /t/{org}/projects/{project:main}/items` "Nothing about pay or any named person in the register without Legal reading it first"
- 11:41 AM Daniela Fuentes: `GET /me`
- 11:58 AM Daniela Fuentes: `POST /t/{org}/projects/{project:main}/items` "Managers need to be trained before the first conversation, not after the first complaint"
- 12:30 PM Camila Soto: `GET /me`
- 12:36 PM Camila Soto: `POST /t/{org}/projects/{project:main}/items` "Headcount, hires and leavers by role, so the starting numbers are real"

### Thu, Feb 11, 2027

- 6:05 PM Pradeep Tathineni: `GET /me`
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 6:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mask}/triage`
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rod}/triage`
- 6:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dan}/triage`
- 6:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cam}/triage`
- 6:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Valentina, I read the Andes Advisory deck last night. The roles are clear. What I could not find is who decided the three things the deck calls open, so I wi..." [S1:6]
- 7:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Andes Advisory's findings deck, the model workbook v7 and the 17 role descriptions" [S1:8]

### Fri, Feb 12, 2027

- 9:20 AM Valentina Rojas: `GET /me`
- 9:34 AM Valentina Rojas: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 9:38 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Their last week was spent on three questions nobody would decide, and they were left in the deck as open. I want them on this page with a name so they cannot..." [S1:6]
- 9:55 AM Valentina Rojas: `POST /t/{org}/docs` "andes-advisory-hallazgos-2026-12.pdf" [S1:8]
- 9:56 AM Valentina Rojas: `POST /t/{org}/docs/{doc:findings}/done?p={project:main}`
- 10:05 AM Valentina Rojas: `POST /t/{org}/docs` "modelo-capacidades-v7.xlsx"
- 10:06 AM Valentina Rojas: `POST /t/{org}/docs/{doc:model}/done?p={project:main}`
- 10:24 AM Valentina Rojas: `PATCH /t/{org}/projects/{project:main}/items/{item:fr1}` "Deck and workbook attached. Only 9 of the 17 roles have a written description, and four of those are one paragraph."

### Mon, Feb 15, 2027

- 10:10 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:mask}/comments` "Writing it here so it is on record: the structural questions go to the committee on March 22, ready or not. I will not carry them into April." [S1:6]
- 2:10 PM Camila Soto: Monday at home, Camila exports from Kairos everything the system has on technology staff, meaning to trim the columns later. `POST /t/{org}/docs` "nomina-tecnologia-2027-02.xlsx"
- 2:10 PM Camila Soto: `POST /t/{org}/docs/{doc:nomina}/done?p={project:main}`
- 2:14 PM Camila Soto: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "Attached is the full current list from Kairos so you can see every field it holds. I know it has more than you need, tell me which columns to drop."
- 2:58 PM Daniela Fuentes: `GET /me`
- 3:03 PM Daniela Fuentes: Daniela is counting managers per area for her room bookings and sees a roster on the page. `GET /t/{org}/docs/{doc:nomina}/download?p={project:main}`

### Tue, Feb 16, 2027

- 8:52 AM Rodrigo Pizarro: `GET /me`
- 8:55 AM Rodrigo Pizarro: `GET /t/{org}/projects/{project:main}/items/{item:cam}/comments`
- 9:06 AM Rodrigo Pizarro: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "Camila, this file has the RUT and the monthly salary of 1,148 people and it sits on a page the whole group can open. Please take it down now. I am copying An..."
- 9:33 AM Camila Soto: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "I cannot delete it myself, the button is not there for me. Pradeep, could you remove it and tell me what you need instead? I am very sorry, Rodrigo, I only t..."
- 9:51 AM Daniela Fuentes: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "I opened it yesterday afternoon to count managers per area. I did not save it or send it to anyone, and I have cleared my downloads folder."
- 10:08 AM Pradeep Tathineni: Pradeep reads Rodrigo's notice in his morning mail and goes straight to the page. `GET /me`
- 10:16 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:nomina}?p={project:main}`
- 10:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "Removed at 10:16 your time and the project is now flagged for personal data, so every opening of it is recorded from here. The audit shows two opens of the f..."
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "Camila, send me roles by area by grade band with headcount, hires and leavers over twelve months, no names, no RUT, no pay. Any cell under five people, mark ..."
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No names, RUT numbers or individual pay on this page or in the register, ever"
- 12:20 PM Rodrigo Pizarro: `POST /t/{org}/projects/{project:main}/items/{item:cpii}/comments` "Accepted. Legal also asks that even the salary ranges per grade stay off this page until the committee decides they are public inside the company. I will ask..."

### Wed, Feb 17, 2027

- 8:48 AM Camila Soto: `GET /me`
- 9:02 AM Camila Soto: `POST /t/{org}/docs` "roles-areas-grados-anonimo.csv"
- 9:02 AM Camila Soto: `POST /t/{org}/docs/{doc:anon}/done?p={project:main}`
- 9:10 AM Camila Soto: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "New file attached. It has the 17 roles in four grade bands with counts of people, hires and leavers for twelve months, and 11 small cells carry the words und..."
- 5:31 PM Pradeep Tathineni: `GET /me`
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/members/invite` [S1:2]
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/chat` "Matías, the six area heads and Hernán have their invitations. Hernán can read and comment but not change anything. Could you send the heads one line from you..."

### Thu, Feb 18, 2027

- 6:50 AM Ignacio Bravo: Ignacio opens the invitation at the start of his day, the one hour before the stand-ups when he answers anything at all. `GET /me`
- 6:52 AM Ignacio Bravo: `GET /t/{org}/projects/{project:main}`
- 6:55 AM Ignacio Bravo: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I have 380 engineers and one hour a week for this. Put my part in writing and I will answer in writing. I will not sit through a workshop to hear what a docu..."
- 7:02 AM Soledad Parra: Thursday is a store-visit day. Soledad opens the invitation from the car park of a supermarket in Rancagua before her first meeting with the shift managers. `GET /me`
- 7:11 AM Soledad Parra: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I have 140 people on shifts in the stores and none of them is at a desk. If the register needs a laptop to read, my area will not use it. Tell me now whether..."
- 9:41 AM Matías Echeverría: `GET /me`
- 9:44 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:mask}/comments` "Heads, Pradeep works with Valentina for the next eight weeks. Give him your hour when he asks for it. This is ours, it is not an HR project." [S1:1]
- 2:05 PM Andrés Correa: Andrés Correa answers Rodrigo by email on Thursday: the file stayed inside the company's own tenant, so it is an internal incident to record, not a notice to anyone outside.
- 2:40 PM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "Andrés logged it as an internal incident and closed it. Camila, thank you for saying so the same morning. For everyone: this page is for roles and levels only."
- 6:38 PM Francisca Moreno: `GET /me`
- 6:47 PM Francisca Moreno: `GET /t/{org}/projects/{project:main}`
- 6:52 PM Francisca Moreno: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Early and plainly: Data Engineer is not an Engineering role. My people build the warehouse and the pipelines, they are judged on data quality and cost, not o..." [S1:6]
- 10:12 PM Paula Araya: Paula opens the invitation on Thursday night once her children are asleep. `GET /me`
- 10:26 PM Paula Araya: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Product Designer and UX Researcher are one role in some squads and two in others. I would like the register to say which, and to say it with the people who d..."

### Fri, Feb 19, 2027

- 9:55 AM Tomás Vidal: `GET /me`
- 10:07 AM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Security Engineer is the role we cannot hire, so before any capability is written I want to see where a ladder puts someone who is better at attack than at d..."
- 5:12 PM Pradeep Tathineni: `GET /me`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How a role is described, graded and promoted today" [S1:2]
- 5:41 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 5:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sd1}` "Three groups use this: about 140 managers who need a ladder to hold a promotion conversation, six heads of area who approve roles, and the four people in Tal..."
- 5:52 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 5:57 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sd2}` "In three months: the structural questions decided, the 17 roles in a form the heads have read, and the first managers trained. Nothing about attrition moves ..."

### Mon, Feb 22, 2027

- 11:30 AM Gabriel Núñez: Release 41 shipped on Friday, so Monday is the first morning Gabriel looks at the invitation. `GET /me`
- 11:41 AM Gabriel Núñez: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Sorry to join late, we shipped release 41 on Friday. QA Engineer and Delivery Lead are mine, and QA is the first job people take to get into engineering and ..."
- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kairos HR, the system of record for people"
- 5:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Andes Advisory workbook, version 7" [S1:2]
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Company sign-in through Azure AD"

### Tue, Feb 23, 2027

- 4:42 PM Pradeep Tathineni: Pradeep writes up the interviews as he finishes each one, in the evening his time. `POST /t/{org}/projects/{project:main}/items` "Engineering: three ladders on three pages and none agrees"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store Systems: 140 people, shifts, phones, and a ladder that has to fit on a card"

### Wed, Feb 24, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Data and Analytics: whoever owns the pipeline owns the pager, whatever the title says"
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Infrastructure and Security: the on-call rota is the real grade"

### Thu, Feb 25, 2027

- 9:30 AM Camila Soto: `GET /me`
- 9:41 AM Camila Soto: `POST /t/{org}/projects/{project:main}/items/{item:cam}/comments` "Numbers for the last twelve months, technology only: attrition 26.8 percent overall, 41 percent in QA Engineer, 33 in Mobile Engineer, 12 in Site Reliability..."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Product and Design, Quality and Delivery: roles that merge and roles that leave"
- 6:02 PM Pradeep Tathineni: `GET /me`
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Twelve-month attrition of engineers"
- 6:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Median tenure of someone who leaves"
- 6:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Engineer eNPS, November and May surveys"
- 6:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roles with an approved description, capabilities and four levels"
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Managers who finished the two-hour training"
- 6:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Readiness score of a wave" [S1:7]
- 6:56 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 7:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:smin}` "Dropped on purpose. Minutes per task fits a tool that does a chore; this register is judged by readiness and by what happens to leavers, which are the six me..."
- 7:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The three structural questions are still open after March 22" [S1:6]
- 7:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The executive committee reads the register as an HR project" [S1:5]
- 7:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kairos ships its own talent module in the last quarter"

### Fri, Feb 26, 2027

- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The committee decides the model and one way to roll it out" [S1:1]
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Needs committee"
- 4:56 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Personal data"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wave 1"
- 4:59 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wave 2"
- 5:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wave 3"
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every area head confirms the roles in their area" [S1:2]
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Engineering: Backend, Frontend, Mobile, Engineering Manager"
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Data and Analytics: Data Engineer, Data Analyst, Data Scientist"
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Product and Design: Product Manager, Product Designer, UX Researcher"
- 5:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Infrastructure and Security: Site Reliability, Security Engineer, Platform Engineer"
- 5:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quality and Delivery: QA Engineer, Delivery Lead"
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store Systems: Store Systems Engineer, Level 2 Support Analyst"
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, February 26" [S1:6]

### Mon, Mar 1, 2027

- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Decide who approves a grade: the area head, Talent, or both" [S1:6]
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Decide where Data Engineer, Data Analyst and Data Scientist sit" [S1:6]
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Decide whether pay bands appear beside grades, and who may see them" [S1:6]

### Tue, Mar 2, 2027

- 6:40 AM Ignacio Bravo: `GET /me`
- 6:44 AM Ignacio Bravo: `PATCH /t/{org}/projects/{project:main}/items/{item:inveng}`
- 6:47 AM Ignacio Bravo: `GET /t/{org}/projects/{project:main}/items/{item:sq1}/comments`
- 6:51 AM Ignacio Bravo: `POST /t/{org}/projects/{project:main}/items/{item:sq1}/comments` "The head approves. Talent cannot know what a good senior backend engineer looks like and I will not sign a grade a committee in another building wrote."
- 10:44 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:sq1}/comments` "Talent is not asking to write the content. If six heads each approve their own, a senior in Data and a senior in Engineering mean different things and we are..."
- 7:15 PM Francisca Moreno: `GET /me`
- 7:20 PM Francisca Moreno: `GET /t/{org}/projects/{project:main}/items/{item:sq2}/comments`
- 7:27 PM Francisca Moreno: `POST /t/{org}/projects/{project:main}/items/{item:sq2}/comments` "A service going down loses a sale and everyone knows in a minute. A pipeline going wrong loses the month-end close and nobody knows until Friday. The skills,..."

### Wed, Mar 3, 2027

- 6:41 AM Ignacio Bravo: `POST /t/{org}/projects/{project:main}/items/{item:sq2}/comments` "I hired the first twelve data engineers into Engineering and the ladder was the same ladder. I have not seen a reason a pipeline needs its own."
- 10:08 AM Rodrigo Pizarro: `GET /me`
- 10:15 AM Rodrigo Pizarro: `POST /t/{org}/projects/{project:main}/items/{item:sq3}/comments` "My position is no bands in the register. Bands stay in Kairos and Compensation publishes them. The register may carry the grade's name and a typical range of..."
- 12:15 PM Tomás Vidal: `GET /t/{org}/projects/{project:main}/items/{item:sq1}/comments`
- 12:20 PM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:sq1}/comments` "Why not both? The head approves the content of a role and Talent calibrates the levels across areas twice a year. Whoever holds the pager has an opinion on l..."
- 12:28 PM Tomás Vidal: `PATCH /t/{org}/projects/{project:main}/items/{item:invinfra}` "Three roles confirmed. Platform Engineer is new since December and has no description at all."

### Thu, Mar 4, 2027

- 7:20 AM Soledad Parra: `PATCH /t/{org}/projects/{project:main}/items/{item:invsto}` "Two roles. Support Analysts rotate between the help desk and the stores, so the description must cover both."
- 10:44 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:sq2}/comments` "I will put both positions in the committee note without choosing between them. Matías, I need a decision here, not a compromise that gives each of them half ..."
- 7:05 PM Francisca Moreno: `PATCH /t/{org}/projects/{project:main}/items/{item:invdata}` "Three roles confirmed, and I have marked them as Data and Analytics, not Engineering. That is my answer until someone tells me otherwise."
- 10:48 PM Paula Araya: `PATCH /t/{org}/projects/{project:main}/items/{item:invprod}` "Three roles, with Designer and Researcher marked as two. Nine squads have one person doing both and I have listed them so nobody is surprised."

### Mon, Mar 8, 2027

- 11:50 AM Gabriel Núñez: `GET /me`
- 11:52 AM Gabriel Núñez: `PATCH /t/{org}/projects/{project:main}/items/{item:invqual}` "Two roles confirmed, sorry for the delay. Delivery Lead has no description at all, only a salary band someone remembers."
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:invall}`
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Friday: heads confirmed, structural questions written up, baselines tidied"

### Tue, Mar 9, 2027

- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R1. A role page holds a purpose, capabilities, four levels for each capability, and learning resources"
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R2. A role's text is approved by its area head before anyone else can read it as final"
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R3. Talent calibrates levels across areas and the register keeps what changed and why"
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R4. Every page reads on a phone, in Spanish and in English"
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R5. Signing in is with the company account and nothing personal is stored"
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R6. A readiness score for each wave, shown to the committee" [S1:7]
- 6:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R7. A one-page print of each role for a conversation between a manager and an engineer"
- 6:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "R8. An approved role can be exported to a plain file Kairos can import"

### Wed, Mar 10, 2027

- 7:15 AM Soledad Parra: `GET /me`
- 7:18 AM Soledad Parra: `GET /t/{org}/projects/{project:main}/items/{item:r4}/comments`
- 7:21 AM Soledad Parra: `POST /t/{org}/projects/{project:main}/items/{item:r4}/comments` "Thank you for writing it down. Test it on a Samsung A12 with a cracked screen before you tell me it works, that is what half my analysts carry."
- 1:22 PM Daniela Fuentes: `GET /me`
- 1:34 PM Daniela Fuentes: `POST /t/{org}/projects/{project:main}/items/{item:r7}/comments` "Managers will print it, I would too. Make the page break where an A4 sheet does, because they will not scale it, and put the four levels side by side so they..."
- 5:02 PM Pradeep Tathineni: `GET /me`
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Engineering draft: four roles, capabilities, four levels" [S1:4]
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Infrastructure and Security draft: on-call and production access first" [S1:4]
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Data and Analytics draft, written as its own area" [S1:4]
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Product and Design draft with Designer and Researcher apart" [S1:4]
- 5:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quality and Delivery draft, with a next step for QA" [S1:4]
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store Systems card: two roles on one phone screen" [S1:4]

### Thu, Mar 11, 2027

- 11:10 AM Tomás Vidal: `GET /me`
- 11:32 AM Tomás Vidal: `POST /t/{org}/docs` "infra-seguridad-borrador-v1.docx"
- 11:32 AM Tomás Vidal: `POST /t/{org}/docs/{doc:dinfra}/done?p={project:main}`
- 11:38 AM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:dinfra}/comments` "Draft one is attached, three roles, 14 capabilities. Security Engineer has a path to Principal that does not go through management, and I am not apologising ..."

### Fri, Mar 12, 2027

- 8:10 PM Pradeep Tathineni: `GET /me`
- 8:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Requirements R1 to R8, area drafting tasks, reading Tomás's first draft"
- 10:35 PM Paula Araya: `GET /me`
- 10:49 PM Paula Araya: `POST /t/{org}/projects/{project:main}/items/{item:dprod}/comments` "I will be late by two days, not because of the writing but because I asked three designers to read it first and they have opinions. One of them thinks a rese..."

### Mon, Mar 15, 2027

- 9:10 AM Hernán Barrios: Monday after the executive committee dry run, Hernán opens the invitation Valentina forwarded him with one line: read the top comment. `GET /me`
- 9:11 AM Hernán Barrios: `GET /t/{org}/projects/{project:main}/items/{item:mask}/comments`
- 9:14 AM Hernán Barrios: `POST /t/{org}/projects/{project:main}/items/{item:mask}/comments` "Matías, one page for Monday: what it costs, when managers use it, and what happens to attrition. I do not need the capabilities. I need to know why this is n..." [S1:5]
- 9:41 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:mask}/comments` "Pradeep, Valentina, he is right and it is the question I would ask. Give me the Kairos answer in numbers by Friday."

### Tue, Mar 16, 2027

- 6:35 AM Ignacio Bravo: `GET /me`
- 6:44 AM Ignacio Bravo: `POST /t/{org}/docs` "ingenieria-capacidades-v1.docx"
- 6:45 AM Ignacio Bravo: `POST /t/{org}/docs/{doc:deng}/done?p={project:main}`
- 6:48 AM Ignacio Bravo: `PATCH /t/{org}/projects/{project:main}/items/{item:deng}`
- 7:20 PM Francisca Moreno: `GET /me`
- 7:33 PM Francisca Moreno: `POST /t/{org}/docs` "datos-analitica-capacidades-v1.docx"
- 7:33 PM Francisca Moreno: `POST /t/{org}/docs/{doc:ddata}/done?p={project:main}`
- 7:42 PM Francisca Moreno: `POST /t/{org}/projects/{project:main}/items/{item:ddata}/comments` "Done, three roles and eleven capabilities, and it is written as its own area because that is what it is. Two of the capabilities are about on-call for a pipe..."

### Wed, Mar 17, 2027

- 11:12 AM Valentina Rojas: `GET /me`
- 11:30 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:sq2}/comments` "I read both drafts side by side. Engineering has the capability 'Owns a service end to end' and Data has 'Owns a pipeline end to end', and the four levels un..."
- 12:45 PM Daniela Fuentes: `POST /t/{org}/projects/{project:main}/items/{item:r1}/comments` "I counted what we have for learning: 61 links across the six areas and 40 of them are English only. Soledad's analysts will not open those, so R1's learning ..."

### Thu, Mar 18, 2027

- 3:08 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:r1}/comments` "Daniela, agreed, a language on every resource and a count of how many roles have one in Spanish. That count goes into the readiness score, so a role cannot l..."

### Fri, Mar 19, 2027

- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kairos against a custom register, in numbers for Hernán"
- 6:02 PM Marcela Ibáñez: Marcela at Kairos tells Camila on a call that the module is planned for November, 'subject to the roadmap', and will not put a date or a field list in an email.

### Mon, Mar 22, 2027

- 10:15 AM Valentina Rojas: The Monday committee hears the three questions in the first thirty minutes. Matías asks for a view on each and Hernán asks why Kairos cannot do it. [S1:6]

### Tue, Mar 23, 2027

- 9:30 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:sq1}/comments` "Decided at committee, in this order: the head signs what a role says, then Talent checks the levels against the other five areas twice a year. Valentina turn..." [S1:6]
- 9:33 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:sq3}/comments` "Also decided: no bands in the register. Rodrigo owns them in Kairos and we ask again in the first quarter of next year."
- 10:20 AM Valentina Rojas: `PATCH /t/{org}/projects/{project:main}/items/{item:sq1}`
- 10:21 AM Valentina Rojas: `PATCH /t/{org}/projects/{project:main}/items/{item:sq3}`
- 10:25 AM Valentina Rojas: `GET /t/{org}/projects/{project:main}/items/{item:sq2}/comments`
- 10:27 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:sq2}/comments` "The committee did not decide this one. Hernán said he could not judge it and Matías wants Ignacio and Francisca in one room before he does. He has Wednesday ..."

### Wed, Mar 24, 2027

- 7:32 AM Soledad Parra: `GET /me`
- 7:41 AM Soledad Parra: `POST /t/{org}/docs` "tarjeta-sistemas-tienda-es-en.pdf"
- 7:42 AM Soledad Parra: `POST /t/{org}/docs/{doc:dsto}/done?p={project:main}`
- 7:49 AM Soledad Parra: `POST /t/{org}/projects/{project:main}/items/{item:dsto}/comments` "Two roles on one card, Spanish on the front and English on the back. I tried it on the phone of the analyst in Talca and she read the whole thing standing in..."
- 11:21 AM Gabriel Núñez: `GET /me`
- 11:33 AM Gabriel Núñez: `POST /t/{org}/docs` "calidad-entrega-capacidades-v1.docx"
- 11:33 AM Gabriel Núñez: `POST /t/{org}/docs/{doc:dqual}/done?p={project:main}`
- 11:39 AM Gabriel Núñez: `POST /t/{org}/projects/{project:main}/items/{item:dqual}/comments` "Five days after the date, I know. It was release week and I wrote most of it on the train. A QA Engineer at level three now has two next steps written down, ..."
- 10:20 PM Paula Araya: `POST /t/{org}/docs` "producto-diseno-capacidades-v1.docx"
- 10:21 PM Paula Araya: `POST /t/{org}/docs/{doc:dprod}/done?p={project:main}`
- 10:30 PM Paula Araya: `POST /t/{org}/projects/{project:main}/items/{item:dprod}/comments` "Attached. After the designers read it we kept Researcher as its own role, with a note that in nine squads one person holds both. The first level of a researc..."

### Thu, Mar 25, 2027

- 6:50 AM Ignacio Bravo: Peer reading is the second of the four steps. Ignacio reads Tomás's draft in his one free hour and sends back what he finds. `POST /t/{org}/projects/{project:main}/items/{item:dinfra}/comments` "Read it. Platform Engineer level two and Site Reliability level two start with the same paragraph, so one of them is wrong. The rest I would sign." [S1:4]
- 10:15 AM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:dinfra}/comments` "They start the same because the first level of both is learning to be trusted with production. I will rewrite the Platform paragraph around changing infrastr..."
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dprod}`
- 4:47 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dqual}`
- 4:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dsto}`
- 4:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:dinfra}`
- 4:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ddata}`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Growth paths inside each area, one page each"
- 5:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Paths that cross areas: QA into engineering, Researcher into Product, Support into Store Systems"

### Mon, Mar 29, 2027

- 1:30 PM Daniela Fuentes: `GET /me`
- 1:44 PM Daniela Fuentes: `POST /t/{org}/projects/{project:main}/items/{item:pathin}/comments` "Seven of seventeen done. I am writing the path as three questions a manager can ask in the room: what does this person do now that they did not do a year ago..."

### Wed, Mar 31, 2027

- 11:40 AM Matías Echeverría: On Wednesday Matías puts Ignacio and Francisca in a room at headquarters for forty minutes and does not let them out until each has said what they would give up. [S1:6]

### Thu, Apr 1, 2027

- 9:10 AM Matías Echeverría: `GET /t/{org}/projects/{project:main}/items/{item:sq2}/comments`
- 9:15 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:sq2}/comments` "Decided. Data and Analytics is its own area, the sixth. Engineering and Data write the shared capability 'builds and runs what it builds' together, so a leve..." [S1:6]
- 9:52 AM Ignacio Bravo: `POST /t/{org}/projects/{project:main}/items/{item:sq2}/comments` "Fine. The shared capabilities are written by Francisca and me, not by Talent, and not by anyone who has not been paged at three in the morning."
- 6:20 PM Francisca Moreno: `POST /t/{org}/projects/{project:main}/items/{item:sq2}/comments` "Thank you. Written together is what I wanted from the start. I owe Ignacio a coffee for not making it harder than it was."
- 6:45 PM Valentina Rojas: `PATCH /t/{org}/projects/{project:main}/items/{item:sq2}`
- 7:05 PM Pradeep Tathineni: `GET /me`
- 7:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A role is signed by its head, then calibrated by Talent twice a year" [S1:6]
- 7:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pay bands stay in Kairos and are not shown in the register"
- 7:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Data and Analytics is the sixth area, with its own ladder"
- 7:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:msmodel}` "The plan the committee heard on February 22 was eight weeks, to April 2. The last structural question was decided on April 1, so the committee's decision mov..." [S1:1]
- 7:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 1" [S1:1]

### Mon, Apr 5, 2027

- 4:12 PM Pradeep Tathineni: `GET /me`
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wait for the Kairos talent module and keep the model in a shared workbook until it arrives"
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the capability register and release it in three approved waves" [S1:7]
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A shared workbook with approvals by email and a monthly report the Talent team builds"

### Tue, Apr 6, 2027

- 9:25 AM Rodrigo Pizarro: `GET /me`
- 9:36 AM Rodrigo Pizarro: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 9:41 AM Rodrigo Pizarro: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Where does the register live and who at neon1 can open it? Legal will ask me, and I want to give the answer in one sentence, with the word Chile in it if it ..."
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Rodrigo, it lives in Tres Valles's own cloud account in the São Paulo region, which is the nearest to Santiago that is not in the United States. I am invited..."

### Wed, Apr 7, 2027

- 9:10 AM Hernán Barrios: `GET /me`
- 9:12 AM Hernán Barrios: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 9:16 AM Hernán Barrios: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "So it is $78,000 and a date in October. What happens if a head does not approve? I do not want to learn in September that one area is waiting on one person." [S1:5]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Hernán, each wave has an approval date. If a head has not approved a role by then, the wave goes live without that role and the readiness score says so on th..."

### Thu, Apr 8, 2027

- 9:05 AM Valentina Rojas: `GET /me`
- 9:12 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Option B is the one I want, and I want the date for the first wave to be a date the committee sees on a page, not one I promise at a meeting. Pradeep, can th..."
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:1]

### Fri, Apr 9, 2027

- 9:20 AM Tomás Vidal: `GET /me`
- 9:28 AM Tomás Vidal: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 9:34 AM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I can live with B if sign-in is Azure AD with one group per area, nothing is public, and the storage sits in our account, not yours. I also want to review it..."
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Security review of the register's sign-in, storage and logs before wave one"
- 5:26 PM Matías Echeverría: `GET /t/{org}/calendar`
- 5:30 PM Matías Echeverría: `POST /t/{org}/events` "Matías in Madrid, offline"

### Tue, Apr 13, 2027

- 9:30 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Matías is offline until the 19th and nothing is approved this week. Hernán knows. The proposal says the price holds to April 30, so we have eleven days to sp..."

### Thu, Apr 15, 2027

- 1:20 PM Andrés Correa: Thursday is Andrés's day for contracts. He reads the proposal and agreement and sends Rodrigo two points: no personal data stored, and what happens to a supplier's access at the end.
- 2:10 PM Rodrigo Pizarro: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Andrés has two points. The proposal should say that the register stores no personal data, and it should say what happens to neon1's access when the work ends..."
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Mon, Apr 19, 2027

- 9:40 AM Valentina Rojas: The committee meets with Matías back from Madrid. Hernán asks the one question left, whether wave one can slip without moving the others, and leaves it to Matías to sign.

### Tue, Apr 20, 2027

- 8:10 AM Matías Echeverría: Tuesday on the road to the Antofagasta centre, Matías reads the revised proposal on his phone and signs it at a service stop. `GET /me`
- 8:14 AM Matías Echeverría: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:31 AM Matías Echeverría: `POST /t/{org}/agreement/sign`
- 8:36 AM Matías Echeverría: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 8:41 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve` **(gap)** no email to op.
- 9:20 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Signed and approved this morning. The committee decision I owed Hernán is made, ten weeks after we started. Thank you to the six heads for answering in writi..."
- 9:34 AM Hernán Barrios: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Understood. I will read the readiness page every committee until September. If it says red I want a name next to the red."
- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:10 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.

### Wed, Apr 21, 2027

- 10:25 AM Valentina Rojas: `GET /me`
- 10:33 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Procurement will not release a payment without a purchase order and they have asked for the invoice number first. Pradeep, can the deposit invoice be issued ..."
- 5:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` (workaround) A note is the only place to say a purchase order is still to come, so it travels with the invoice as text..
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Thu, Apr 22, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Register foundation" [S1:7]
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 1: Engineering, Infrastructure and Security" [S1:7]
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 2: Data, Product and Design" [S1:7]
- 4:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 3 and handover" [S1:7]
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Capability model: 17 roles approved by their heads" [S1:8]
- 5:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Capability register, live and in the Talent team's hands" [S1:8]
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Change management plan" [S1:8]
- 5:13 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Findings deck for the committee" [S1:8]
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Communication kit" [S1:8]
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "140 managers trained"

### Mon, Apr 26, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Role schema: capabilities, four levels, approval states and the old text kept"
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sign-in with Azure AD and one approver group for each area"
- 4:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Phone-first role page in Spanish and English, with the one-page print"
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Load the seven wave one roles from the workbook and check them line by line"
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Readiness score for a wave, shown on one page for the committee"
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Plain-file export of an approved role for Kairos"
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change management plan: who hears what, in which week, from whom" [S1:4]
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 5:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Tue, Apr 27, 2027

- 7:05 AM Soledad Parra: `GET /me`
- 7:09 AM Soledad Parra: `GET /t/{org}/projects/{project:main}/items/{item:t3}/comments`
- 7:12 AM Soledad Parra: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Asking early: the language switch has to keep the choice between visits. My analysts open the page at the start of a shift with one hand and will not choose ..."
- 9:48 AM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "I will create the six groups this week and make myself the owner of all of them, not any of the heads. A head who owns their own group can add whoever they l..."

### Wed, Apr 28, 2027

- 10:05 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Procurement released the purchase order today, number 4500-1127, and the payment runs on their Thursday batch. They tell me it can take until the second week..."

### Fri, Apr 30, 2027

- 5:02 PM Pradeep Tathineni: `GET /me`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Proposal revision with Legal's two lines, the agreement, parts, deliverables and the first six build tasks"

### Wed, May 5, 2027

- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Schema is in and the five approval states work against the test roles. I kept the replaced text on every change because Valentina's calibration rule needs it..."

### Mon, May 10, 2027

- 9:00 AM 1NEON: The deposit invoice passes its due date of May 6 with the purchase order released and no payment recorded. `JOB overdue`

### Wed, May 12, 2027

- 10:10 AM Tomás Vidal: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}` "Six groups created, I own all six, and Azure AD hands the register a role claim and nothing else. A head is added by a request to me, which takes me two minu..."

### Thu, May 13, 2027

- 10:20 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The reminder arrived, sorry. The transfer left on Thursday's batch and treasury sends me the bank confirmation tomorrow. It is a week later than the invoice ..."

### Fri, May 14, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Mon, May 17, 2027

- 8:18 AM Valentina Rojas: `GET /t/{org}/calendar`
- 8:22 AM Valentina Rojas: `POST /t/{org}/events` "Register walk-through for the six heads"
- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`

### Tue, May 18, 2027

- 9:40 AM Tomás Vidal: `GET /me`
- 9:55 AM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items` "The staging register answered without a sign-in for about 26 hours"
- 10:18 AM Pradeep Tathineni: `GET /me`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "My mistake. I switched the sign-in off on staging on Sunday to test the print from a plain browser and did not turn it back on. It is on again, a second scan..."
- 11:10 AM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Confirmed from outside, and thank you for saying it was you in the first line. The new check goes into my security review as a requirement, not a favour."
- 11:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`

### Thu, May 20, 2027

- 10:05 AM Valentina Rojas: The six heads meet in the Las Condes training room with their phones and Pradeep on the screen, and Ignacio leaves after twenty-five minutes as he said he would.
- 1:40 PM Soledad Parra: `POST /t/{org}/projects/{project:main}/items` "Role page on a cracked Samsung A12 in a store corridor"

### Fri, May 21, 2027

- 7:20 AM Ignacio Bravo: `GET /me`
- 7:23 AM Ignacio Bravo: `GET /t/{org}/projects/{project:main}/items/{item:t3}/comments`
- 7:26 AM Ignacio Bravo: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Walked through Backend and Mobile on my phone. Mobile level three says five years in the page and nothing in the draft I wrote. Fix the page or tell me where..."

### Mon, May 24, 2027

- 9:20 AM Valentina Rojas: `GET /me`
- 9:36 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items` "Approval takes nine days a role, so one gate for all 17 will not hold" [S1:7]
- 9:58 AM Matías Echeverría: `GET /t/{org}/projects/{project:main}/items/{item:req2}/comments`
- 10:02 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Agreed. I want to see three readiness scores at committee, not one at the end. Change whatever you have to change in the lanes."
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req2}/triage`

### Tue, May 25, 2027

- 11:05 AM Francisca Moreno: `GET /me`
- 11:20 AM Francisca Moreno: To explain what a level three data scientist writes, Francisca pulls three real review summaries from her own files and takes the names off the front page only. `POST /t/{org}/docs` "ejemplos-reales-evaluaciones-datos.pdf"
- 11:21 AM Francisca Moreno: `POST /t/{org}/docs/{doc:evals}/done?p={project:main}`
- 11:27 AM Francisca Moreno: `POST /t/{org}/projects/{project:main}/items/{item:ddata}/comments` "Three real reviews for the examples, so the level three text is not invented. I took the names off the first page of each."
- 12:05 PM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:ddata}/comments` "I did not open that file. The name says real reviews, and the last time that happened was February. Francisca, a name on page two is still a name."
- 1:40 PM Rodrigo Pizarro: `GET /me`
- 1:48 PM Rodrigo Pizarro: `POST /t/{org}/projects/{project:main}/items/{item:ddata}/comments` "Copying the earlier constraint: nothing about a named person goes on this page, including performance. Francisca, please take it down and write the examples ..."
- 2:12 PM Pradeep Tathineni: `GET /me`
- 2:16 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:evals}?p={project:main}`
- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ddata}/comments` "Removed unopened by me. The audit shows nobody downloaded it. Francisca, write the three examples from scratch in the register's own words and have Rodrigo r..."
- 7:55 PM Francisca Moreno: `POST /t/{org}/projects/{project:main}/items/{item:ddata}/comments` "I understand it and I think it is too careful, but I understand it. Rewriting them tonight. The first one will be better because I will not be copying a mana..."

### Thu, May 27, 2027

- 9:48 AM Tomás Vidal: `GET /me`
- 10:10 AM Tomás Vidal: `PATCH /t/{org}/projects/{project:main}/items/{item:sec1}` "Signed off with three conditions: logs kept at most 90 days, the deploy check for any address without a sign-in stays, and a quarterly export of who holds ea..."

### Fri, May 28, 2027

- 9:30 AM Valentina Rojas: `POST /t/{org}/docs` "plan-gestion-del-cambio-v1.pdf" [S1:8]
- 9:30 AM Valentina Rojas: `POST /t/{org}/docs/{doc:chgplan}/done?p={project:main}`
- 9:38 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:t7}/comments` "Change plan version one is attached: three waves, who tells whom in which week, and a one-page message from Matías for each head to forward. The thing I coul..."
- 9:44 AM Valentina Rojas: `PATCH /t/{org}/projects/{project:main}/items/{item:t7}`

### Mon, May 31, 2027

- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, May 31" [S1:7]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staging incident, sign-in check in the deploy, review fixes, first wave one load"

### Tue, Jun 1, 2027

- 10:05 AM Valentina Rojas: `GET /me`
- 10:08 AM Valentina Rojas: `GET /t/{org}`
- 10:10 AM Valentina Rojas: After a week with Camila and a whiteboard, Valentina writes the second set of lanes: the same needs, a gate for each wave, and a readiness check that can be passed by one wave and not another. `PUT /t/{org}/workflows` [S1:7]
- 10:26 AM Valentina Rojas: `PATCH /t/{org}/projects/{project:main}` **(gap)** expected 200, got 403: neon1 changes the workflow once work has started..
- 10:34 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "It would not let me move the project onto the new lanes, so I think that is Pradeep's to do once work has started. I saved them under their own name so nothi..."

### Wed, Jun 2, 2027

- 4:12 PM Pradeep Tathineni: `GET /me`
- 4:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Done. The project now runs on Modelo por oleadas and stays in Build, which both sets of lanes have. Wave review, readiness and wave live are now read once fo..."

### Thu, Jun 3, 2027

- 8:30 AM Hernán Barrios: `GET /me`
- 8:33 AM Hernán Barrios: `GET /t/{org}/projects/{project:main}/items/{item:req2}/comments`
- 8:36 AM Hernán Barrios: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "I see three waves now where there was one. Good. I will not accept a wave being called ready by the person who wrote it, so say who signs each readiness score."
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Hernán, the score is counted by Camila from the register and the training sheets, and Matías signs it at the committee. I do not sign my own work as ready."

### Fri, Jun 4, 2027

- 11:05 AM Daniela Fuentes: `POST /t/{org}/docs` "kit-comunicacion-oleada-1.zip" [S1:8]
- 11:05 AM Daniela Fuentes: `POST /t/{org}/docs/{doc:kit1}/done?p={project:main}`
- 11:12 AM Daniela Fuentes: `POST /t/{org}/projects/{project:main}/items/{item:t7}/comments` "The communication kit for wave one is attached: the note for managers, the poster for the stores and Matías's three-minute message, in Spanish and English. P..."
- 12:20 PM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:t7}/comments` "I listed the zip without opening it and one file in it is a Word template with macros. Daniela, send the kit as PDFs. I do not want a macro document going to..."
- 12:45 PM Daniela Fuentes: `POST /t/{org}/projects/{project:main}/items/{item:t7}/comments` "Understood, the template was for the training sign-in sheet and I forgot it had the macro that sorts the names. I will send PDFs and rebuild the sheet withou..."
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:38 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:kit1}?p={project:main}`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/docs` "hallazgos-comite-2027-06.pptx" [S1:8]
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:deck}/done?p={project:main}`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Findings deck for the committee is on the page" [S1:8]

### Mon, Jun 7, 2027

- 8:20 AM Matías Echeverría: `GET /me`
- 8:24 AM Matías Echeverría: `GET /t/{org}/docs/{doc:deck}/download?p={project:main}`
- 8:48 AM Matías Echeverría: `GET /t/{org}/projects/{project:main}/items/{item:u5}/comments`
- 8:51 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:u5}/comments` "Read the deck on the way to the committee. Slide nine says wave three goes live in October. Hernán will ask what happens to a date that slips, so put the ans..."
- 4:18 PM Pradeep Tathineni: `GET /me`
- 4:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1: every role approved by its head in the register" [S1:7]
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Backend and Frontend Engineer approved"
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mobile Engineer and Engineering Manager approved"
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Site Reliability, Security Engineer and Platform Engineer approved"

### Tue, Jun 8, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects` "Manager training programme, three waves"
- 10:22 AM Daniela Fuentes: `GET /me`
- 10:31 AM Daniela Fuentes: `POST /t/{org}/projects/{project:train}/items` "Wave 1, group one: Engineering managers, Las Condes room" [S1:4]
- 10:40 AM Daniela Fuentes: `POST /t/{org}/projects/{project:train}/items` "Wave 1, group two: Engineering managers, afternoon session"
- 10:48 AM Daniela Fuentes: `POST /t/{org}/projects/{project:train}/items` "Wave 1, group three: Infrastructure and Security managers and on-call leads"

### Wed, Jun 9, 2027

- 4:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}` "Phone page, language switch and print done. The switch remembers itself, the print button is hidden on a phone, and level text wraps under itself on screens ..."

### Thu, Jun 10, 2027

- 6:30 AM Ignacio Bravo: `GET /me`
- 6:38 AM Ignacio Bravo: `PATCH /t/{org}/projects/{project:main}/items/{item:w1be}` "Backend and Frontend approved at 06:40. I changed two sentences in the second level of Frontend and I did not need a meeting for either."

### Fri, Jun 11, 2027

- 4:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t4}` "Seven wave one roles loaded and compared line by line with the heads' drafts. I found 31 differences, 28 were line breaks, three were a level text that Ignac..."
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lanes switch, training project, wave one tasks, loader checks, the calibration pack change"

### Mon, Jun 14, 2027

- 8:35 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items` "A calibration pack for the committee: every level that changed since the last meeting, and why"
- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req3}/triage`
- 4:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Calibration pack: changed levels and reasons, one page for the committee"

### Wed, Jun 16, 2027

- 8:30 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 11:10 AM Tomás Vidal: `GET /me`
- 11:19 AM Tomás Vidal: `PATCH /t/{org}/projects/{project:main}/items/{item:w1is}` "Three roles approved. Platform Engineer's second level is now about changing infrastructure, as I said it would be. Site Reliability level four still says 't..."

### Thu, Jun 17, 2027

- 6:30 AM Ignacio Bravo: `GET /t/{org}/projects/{project:main}/items/{item:w1mm}/comments`
- 6:34 AM Ignacio Bravo: `POST /t/{org}/projects/{project:main}/items/{item:w1mm}/comments` "Engineering Manager level three says leads people and does not say that a senior engineer can earn the same without leading anyone. Add the sentence or I do ..."
- 10:25 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:w1mm}/comments` "I agree with the sentence and I want it in all six areas, not only here. Ignacio, will you accept it written as a rule of the ladder instead of a line in one..."
- 4:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t5}` "Readiness page counts approved roles, published pages, calibration held, managers trained and resources in both languages. Camila checked the arithmetic agai..."

### Fri, Jun 18, 2027

- 6:36 AM Ignacio Bravo: `PATCH /t/{org}/projects/{project:main}/items/{item:w1mm}` "As a rule of the ladder, yes. Approved with the sentence in Engineering Manager too, and the five years on Mobile is gone: the page took it from an old Confl..."
- 4:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6}`
- 4:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w1ap}`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Jun 22, 2027

- 10:20 AM Daniela Fuentes: `GET /me`
- 10:28 AM Daniela Fuentes: `GET /t/{org}/projects/{project:train}`
- 10:35 AM Daniela Fuentes: `PATCH /t/{org}/projects/{project:train}/items/{item:tr1}` "Thirteen of fourteen came. Scenario score as a group 3.8 out of 5, and the whole room argued for ten minutes about whether level three means leading people. ..."
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:train}/move`

### Wed, Jun 23, 2027

- 9:15 AM Valentina Rojas: `POST /t/{org}/events` "Calibration, wave one: Talent and the six heads"

### Thu, Jun 24, 2027

- 10:25 AM Daniela Fuentes: `PATCH /t/{org}/projects/{project:train}/items/{item:tr2}` "Eleven of sixteen came, five sent apologies because a release moved. Score 3.4 of 5, lowest on the question about a person who is strong in one capability an..."
- 5:10 PM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items` "Wave one calibration held: two levels changed, both with reasons"

### Fri, Jun 25, 2027

- 11:05 AM Daniela Fuentes: `PATCH /t/{org}/projects/{project:train}/items/{item:tr3}` "Ten of twelve came, held away from the on-call changeover as Tomás asked. Score 4.1 of 5, the highest of the three, and two on-call leads asked for the path ..."

### Wed, Jun 30, 2027

- 9:30 AM Camila Soto: `GET /me`
- 9:44 AM Camila Soto: `PATCH /t/{org}/projects/{project:main}/items/{item:mready}` [S1:7]
- 9:49 AM Camila Soto: `GET /t/{org}/projects/{project:main}/items/{item:mready}/comments`
- 9:52 AM Camila Soto: `POST /t/{org}/projects/{project:main}/items/{item:mready}/comments` "62 percent, so wave one does not go live on Monday. The gaps are fifteen managers who have not been trained and three roles whose learning links are English ..."
- 10:30 AM Hernán Barrios: `POST /t/{org}/projects/{project:main}/items/{item:mready}/comments` "I told you I wanted a name next to red. It is Camila's, and she reported it without being asked. That is exactly what I wanted from a score."

### Thu, Jul 1, 2027

- 11:10 AM Daniela Fuentes: `POST /t/{org}/projects/{project:train}/items` "Wave 1, make-up group for the fifteen who missed a session"
- 11:22 AM Daniela Fuentes: `POST /t/{org}/projects/{project:main}/items` "Spanish learning links for Backend, Frontend and Platform Engineer"

### Tue, Jul 6, 2027

- 3:05 PM Daniela Fuentes: `PATCH /t/{org}/projects/{project:train}/items/{item:tr4}` "Thirteen of fifteen came. Two are on leave and are on the autumn list. Score 3.9."

### Thu, Jul 8, 2027

- 1:20 PM Daniela Fuentes: `PATCH /t/{org}/projects/{project:main}/items/{item:spl}` "Spanish links added for all three, two from a university programme in Concepción and one we wrote ourselves. Every resource on the seven roles now shows its ..."

### Fri, Jul 9, 2027

- 9:40 AM Camila Soto: `PATCH /t/{org}/projects/{project:main}/items/{item:mready}` [S1:7]
- 10:01 AM Valentina Rojas: `GET /t/{org}/calendar`
- 10:05 AM Valentina Rojas: `POST /t/{org}/events` "Valentina on leave"
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave one review fixes, readiness page against Camila's sheet, Spanish links check, invoice draft"

### Mon, Jul 12, 2027

- 9:50 AM Valentina Rojas: The committee reads wave one's readiness page for the first time and Hernán asks only who signed the number.
- 10:35 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items` "Wave 1 accepted: seven roles live, 88 percent ready" [S1:7]

### Tue, Jul 13, 2027

- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:w1}/issue`

### Thu, Jul 15, 2027

- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second slice: Data and Product and Design roles signed by their heads"
- 4:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Data Engineer, Data Analyst and Data Scientist approved"
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Product Manager, Product Designer and UX Researcher approved"

### Tue, Jul 20, 2027

- 6:10 PM Francisca Moreno: `GET /me`
- 6:24 PM Francisca Moreno: `POST /t/{org}/projects/{project:main}/items` "The shared capability 'builds and runs what it builds' was approved by Ignacio alone" [S1:6]

### Wed, Jul 21, 2027

- 6:38 AM Ignacio Bravo: `GET /me`
- 6:40 AM Ignacio Bravo: `GET /t/{org}/projects/{project:main}/items/{item:inc2}/comments`
- 6:44 AM Ignacio Bravo: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I approved what the page showed me and it showed me one box with my name on it. If the decision was two heads, the page should have asked for two."
- 3:55 PM Pradeep Tathineni: `GET /me`
- 4:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Both of you are right and it is mine. I built one approver for each role and never one for a capability that two areas share, although the April 1 constraint..."
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two-head approval for capabilities that two areas share"

### Thu, Jul 22, 2027

- 8:45 AM Matías Echeverría: `GET /me`
- 8:49 AM Matías Echeverría: `GET /t/{org}/projects/{project:main}/items/{item:chg2}/comments`
- 8:52 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "I made that decision and nobody put it in the page, so I am not going to argue about whose it is. Approving. Two heads, both names, no exceptions."
- 8:58 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Fri, Jul 23, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Two-head approval is live. The shared capabilities in Backend, Frontend, Mobile, Data Engineer and Data Scientist are pending until both of you sign, and the..."
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two-head approval, resetting two wave one approvals, tests against the April 1 constraint"

### Mon, Jul 26, 2027

- 6:25 PM Francisca Moreno: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Signed my side of the five shared capabilities tonight. Ignacio has signed his, and I read his version of the third one twice before I did."
- 6:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`

### Tue, Jul 27, 2027

- 9:05 AM Valentina Rojas: `GET /me`
- 9:09 AM Valentina Rojas: `GET /t/{org}`
- 9:31 AM Valentina Rojas: Back from leave, Valentina reads what happened to the shared capabilities and decides calibration deserves its own gate between a wave's review and its readiness score. `PUT /t/{org}/workflows` [S1:4]
- 9:42 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I was away and I should not have been the only one who remembered the April 1 line. I added a Calibration lane for each wave so the two-head signatures are c..."
- 9:15 PM Paula Araya: `GET /me`
- 9:28 PM Paula Araya: `PATCH /t/{org}/projects/{project:main}/items/{item:w2pd}` "Product Manager approved and Product Designer approved. Researcher is the one I have not signed, because its second level and the designer's third still read..."

### Mon, Aug 2, 2027

- 4:12 PM Pradeep Tathineni: `GET /me`
- 4:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p4}`
- 4:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:p3}`
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, August 2" [S1:7]

### Tue, Aug 3, 2027

- 9:35 AM Camila Soto: `GET /me`
- 9:48 AM Camila Soto: `PATCH /t/{org}/projects/{project:main}/items/{item:mattr}`
- 9:57 AM Camila Soto: `POST /t/{org}/projects/{project:main}/items/{item:mattr}/comments` "25.1 against 26.8, and I would not say it means anything yet. Twelve months of leavers include eleven who had already resigned before February. The honest re..."
- 10:05 AM Camila Soto: `PATCH /t/{org}/projects/{project:main}/items/{item:mroles}`
- 10:12 AM Camila Soto: `PATCH /t/{org}/projects/{project:main}/items/{item:mmgr}`
- 9:16 PM Paula Araya: `GET /t/{org}/projects/{project:main}/items/{item:w2pd}/comments`
- 9:20 PM Paula Araya: `POST /t/{org}/projects/{project:main}/items/{item:w2pd}/comments` "I rewrote the Researcher's second level so it is about choosing the question, and the designer's third is about choosing the answer. If you read both aloud t..."
- 9:40 PM Paula Araya: `PATCH /t/{org}/projects/{project:main}/items/{item:w2pd}`

### Thu, Aug 5, 2027

- 6:45 PM Francisca Moreno: `PATCH /t/{org}/projects/{project:main}/items/{item:w2da}` "Data Engineer, Data Analyst and Data Scientist approved, with both shared capabilities signed by Ignacio and by me. The Data Scientist third level now says i..."

### Mon, Aug 9, 2027

- 5:15 PM Pradeep Tathineni: `GET /me`

### Tue, Aug 10, 2027

- 10:05 AM Valentina Rojas: `GET /me`
- 10:12 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:msw1}/comments` "Treasury sent the wave one invoice on the 9th, three days before it was due, which has never happened. I thought you should hear it as good news from procure..."
- 4:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:w1}/payments`

### Thu, Aug 12, 2027

- 10:10 AM Valentina Rojas: Thursday afternoon in the Las Condes room: the six heads compare level three across Data, Product and Design, and Francisca and Paula disagree about the word senior.
- 5:05 PM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items` "Second calibration, Data and Product and Design: four levels moved"

### Mon, Aug 16, 2027

- 10:20 AM Daniela Fuentes: `GET /me`
- 10:31 AM Daniela Fuentes: `POST /t/{org}/projects/{project:train}/items` "Wave 2, groups one and two: Data and Analytics, Product and Design managers"

### Wed, Aug 25, 2027

- 11:05 AM Daniela Fuentes: `PATCH /t/{org}/projects/{project:train}/items/{item:tr5}` "Twenty-four of twenty-seven came across the two days. Score 4.0 of 5. The new question about a shared capability had the worst answers, and I now think the a..."

### Mon, Aug 30, 2027

- 8:25 AM Hernán Barrios: `GET /me`
- 8:28 AM Hernán Barrios: `GET /t/{org}/projects/{project:main}/items/{item:mready}/comments`
- 8:31 AM Hernán Barrios: `POST /t/{org}/projects/{project:main}/items/{item:mready}/comments` "Read the wave two page on my phone in the lift. It is amber, and the amber says managers trained 24 of 27 and Researcher approved a week late. That is a page..."

### Wed, Sep 1, 2027

- 9:42 AM Camila Soto: `PATCH /t/{org}/projects/{project:main}/items/{item:mready}` [S1:7]

### Mon, Sep 6, 2027

- 10:50 AM Valentina Rojas: Monday's committee reads the wave two page. Matías signs the score at 90 and Hernán asks one thing, which date wave three could still keep.
- 11:30 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items` "Wave 2 accepted: six roles live, 90 percent ready, a week later than planned" [S1:7]

### Tue, Sep 7, 2027

- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:w2}/issue`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:cred}/issue`
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:chg}/issue`

### Wed, Sep 8, 2027

- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Third slice: Quality and Store Systems roles approved, 4 of 17 left" [S1:7]
- 5:43 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "QA Engineer and Delivery Lead approved"
- 5:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Store Systems Engineer and Level 2 Support Analyst approved"

### Thu, Sep 9, 2027

- 7:20 AM Soledad Parra: `GET /me`
- 7:31 AM Soledad Parra: `POST /t/{org}/projects/{project:main}/items` "Laminated cards for the 412 stores' back offices"
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req4}/triage`

### Fri, Sep 10, 2027

- 7:12 AM Soledad Parra: `POST /t/{org}/projects/{project:main}/items/{item:req4}/comments` "Fair. Marta in my office has a laminator and a box of staples, which is how every other card in this company has been made. Send me the file and I will take ..."

### Mon, Sep 13, 2027

- 10:20 AM Tomás Vidal: `GET /me`
- 10:29 AM Tomás Vidal: `GET /t/{org}/projects/{project:main}/items/{item:sec1}/comments`
- 10:34 AM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:sec1}/comments` "Quarterly check done from Azure AD: six groups, fourteen members, no changes since June. I am not uploading the member list. It stays in Azure AD, because it..."

### Tue, Sep 14, 2027

- 11:40 AM Gabriel Núñez: `GET /me`
- 11:52 AM Gabriel Núñez: `PATCH /t/{org}/projects/{project:main}/items/{item:w3qd}` "Both approved on the train again. QA Engineer level four now says Staff Quality or Delivery Lead, and Delivery Lead has a description for the first time, wit..."

### Thu, Sep 16, 2027

- 7:22 AM Soledad Parra: `PATCH /t/{org}/projects/{project:main}/items/{item:w3ss}` "Both roles approved. Level two Support Analyst now says it covers the help desk and the stores, and a person who spends a year on only one of them is expecte..."

### Tue, Sep 21, 2027

- 12:12 PM Daniela Fuentes: `GET /me`
- 12:25 PM Daniela Fuentes: `POST /t/{org}/projects/{project:train}/items` "Wave 3: shift leads in Rancagua, Talca and Concepción, at seven in the morning"
- 12:34 PM Daniela Fuentes: `POST /t/{org}/projects/{project:train}/items` "Wave 3: Quality and Delivery managers, and the autumn make-up for people on leave"

### Wed, Sep 22, 2027

- 4:05 PM Valentina Rojas: Wednesday evening in the Las Condes room, wave three's calibration. Gabriel brings a promotion that went the other way and Soledad brings a support analyst who rotates every four months.

### Thu, Sep 23, 2027

- 11:20 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items` "Calibration with Gabriel and Soledad: three levels changed, one sentence each"

### Thu, Sep 30, 2027

- 12:40 PM Daniela Fuentes: `PATCH /t/{org}/projects/{project:train}/items/{item:tr6}` "Thirty-eight of forty-one came across the three mornings. Score 4.2 of 5, the best of any wave, and Soledad's shift leads asked if the scenario about a rotat..."

### Mon, Oct 4, 2027

- 10:15 AM Camila Soto: `GET /me`
- 10:32 AM Camila Soto: `PATCH /t/{org}/projects/{project:main}/items/{item:mready}` [S1:7]
- 11:25 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/items` "Wave 3 accepted: all 17 roles live, 84 percent ready" [S1:7]
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:55 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 6:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:schk}` "Used in practice by the people it is for: 133 managers worked a promotion scenario on the role pages in the training groups, six heads approved on their own ..."

### Tue, Oct 5, 2027

- 5:12 PM Pradeep Tathineni: `GET /me`
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Kairos export is tested and Camila has run it herself"
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What to do when an approval is stuck, a head leaves, a role is added or the calibration comes round"
- 5:55 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 5:58 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 6:01 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 6:05 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 6:08 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 6:11 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 6:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hacc}` "The cloud account, the repository, the Azure AD application and the domain are registered to Tres Valles. Tomás and Camila hold the owner logins and I was a ..."
- 6:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hadm}` "Camila and Valentina administer the register and Tomás the account behind it. Each of them approved, retired and exported a test role on October 7."

### Wed, Oct 6, 2027

- 11:10 AM Camila Soto: `GET /me`
- 11:28 AM Camila Soto: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "Followed it with Pradeep on the phone and ran the export alone. One thing is missing, what to do when the committee asks for a number the readiness page does..."
- 5:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hdoc}` "The runbook, the architecture note and the approval rules are on the page and were walked through live with Camila and Tomás on October 6."

### Thu, Oct 7, 2027

- 2:15 PM Marcela Ibáñez: Marcela opens the export Camila sent, tells her it will load as a spreadsheet of roles, and repeats that the Kairos talent module still has no date she can put in writing.
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:w2}/payments`
- 5:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:chg}/payments`
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Administrator training for Camila and Valentina: approve, retire, export and calibrate"
- 6:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, October 7"

### Fri, Oct 8, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handover record, runbook, export test, administrator training prep, the October status"

### Tue, Oct 12, 2027

- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Thu, Oct 14, 2027

- 10:20 AM Tomás Vidal: `GET /me`
- 10:40 AM Tomás Vidal: `GET /t/{org}/projects/{project:main}/items/{item:hneon}/comments`
- 10:44 AM Tomás Vidal: `POST /t/{org}/projects/{project:main}/items/{item:hneon}/comments` "Removed neon1's guest access to the account, the repository, the Azure AD application and the key vault at 09:40. I tried to open the repository from Pradeep..."
- 5:25 PM Valentina Rojas: `GET /me`
- 5:36 PM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items` "October calibration of all 17 roles held, five levels changed"
- 5:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hneon}` "Guest access removed by Tomás on October 14 at 09:40. The audit shows my last sign-in at 09:31 and nothing after."

### Fri, Oct 15, 2027

- 10:50 AM Camila Soto: `PATCH /t/{org}/projects/{project:main}/items/{item:mmgr}`
- 11:02 AM Camila Soto: `PATCH /t/{org}/projects/{project:main}/items/{item:mroles}`
- 5:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:htrn}` "Daniela's three waves reached 133 of 140 managers, and Camila and Valentina had their administrator training. The seven on leave are on Daniela's autumn list."
- 5:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hold}` "The Andes workbook is archived read-only, the approval emails are replaced by the register, and Camila deleted her copy of the Kairos export once it imported."

### Mon, Oct 18, 2027

- 9:25 AM Matías Echeverría: `GET /me`
- 9:30 AM Matías Echeverría: `GET /t/{org}/projects/{project:main}/contract`
- 9:41 AM Matías Echeverría: `POST /t/{org}/projects/{project:main}/handover/accept`
- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Tue, Oct 19, 2027

- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes through November 30, then hourly; the pay-band question comes back in the first quarter"
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Oct 20, 2027

- 10:35 AM Hernán Barrios: `GET /me`
- 10:38 AM Hernán Barrios: `GET /t/{org}/projects/{project:main}/items/{item:u7}/comments`
- 10:41 AM Hernán Barrios: `POST /t/{org}/projects/{project:main}/items/{item:u7}/comments` "Read the last page. Seventeen of seventeen, three scores I can read, and the two numbers that still say nothing, attrition and eNPS. I will ask for those in ..."

### Thu, Oct 21, 2027

- 2:20 PM Rodrigo Pizarro: `GET /me`
- 2:30 PM Rodrigo Pizarro: `POST /t/{org}/projects/{project:main}/items/{item:cpii}/comments` "Twice a file with names reached this page and twice it was down within a day. I want the rule moved into the onboarding for every new head, so the third time..."

### Fri, Oct 22, 2027

- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What worked and what I would do differently" [S1:7]

### Tue, Oct 26, 2027

- 9:30 AM Valentina Rojas: `POST /t/{org}/projects/{project:main}/items/{item:care1}/comments` "Treasury has the final invoice and says the payment goes in Thursday's batch. Thank you for the retro, I will read it to the six heads at the January calibra..."

### Thu, Oct 28, 2027

- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:train}/move`
