# TSP-E08: Eleven thousand people, three desks, four languages: one Americas support model, wave by wave

Harrowgate Media Group, Americas (11,400 staff, 46 offices in 9 countries (Group: 40,000+ staff)), tech support, very involved, full workflow, 2027-02-02 to 2028-03-24.

A global media and advertising group moves support to one worldwide model run by an outside provider. Its Americas arm, 46 offices in nine countries, runs on three siloed desks with no shared measures. Pradeep is the region's own transition lead: baselines, service model, language queues, zero-touch devices, monitoring, automation and change, wave by wave. A Quebec language rule, a locked-out office and a missed ticket target shape it. It ends in a handover and a care plan.

Replay: 638 events, 620 calls; 619 native, 0 workaround, 10 gap, 9 outside 1NEON; 45 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Vivian Castellano, VP, Workplace Services, Americas | admin | sponsor, decision_maker | New York office 8:30 to 6:30, reads mail on her phone between flights; signs up to $150,000, anything larger goes to the Group Workplace Council; in Mexico City and São Paulo the week of June 7, in London for the Council in April and October |
| Desmond Achterberg, Director, Service Delivery, Americas | editor | stakeholder, tech_contact | New York office 7:30 to 4:30, runs an 8:15 stand-up; on medical leave August 9 to 27; short, practical, hates slides |
| Bryce Holloway, Procurement and Finance Partner, Workplace Services | editor | stakeholder | New York 9 to 5:30; accounts payable pays on the 15th and 30th, net 45 after a clean match to the purchase order; month-end close the last three business days |
| Prisha Venkataraman, Transformation Management Office Lead, Aldermoor Digital | editor | stakeholder, tech_contact | Pune; online 7 am to 12:30 pm New York time for the program call and replies once more in her evening; very polite, never says no outright |
| Tomasz Wierzbicki, Endpoint Engineering Manager, Americas | editor | tech_contact, stakeholder | Jersey City 8 to 5, five engineers, works in Intune and Jamf; blunt; unreachable in the field on imaging days |
| Lucía Barrientos, Service Desk Lead, Mexico City | editor | tech_contact, stakeholder | Mexico City 8 to 5 (no daylight time: one hour behind New York in winter, two in summer); writes English carefully, Spanish when it matters; supervises eleven analysts |
| Thiago Albuquerque, IT Manager, Brazil | editor | tech_contact, stakeholder | São Paulo 9 to 6 (two hours ahead of New York in winter, one in summer); answers on WhatsApp first, the project page second; Portuguese-first |
| Geneviève Tremblay, IT Lead, Montréal | editor | tech_contact, stakeholder | Montréal 8 to 4:30 Eastern, three analysts; writes in French first and apologizes for her English; Quebec holiday June 24 and July 1 |
| Ngozi Adeyemi, Change and Communications Lead, Americas | editor | stakeholder | New York 9 to 6; owns the Americas side of the Group's Organization Change Management team; sends every notice through legal review first |
| Harlan Pruitt, Information Security and Privacy Manager, Americas | editor | stakeholder, approver | Stamford 8:30 to 5, reviews access and privacy questions in a Thursday block; says no first and explains later |
| Corinne Faulkner, HR Business Partner, Employee Experience | editor | stakeholder | New York 9 to 5, part-time Fridays off from September; speaks for staff councils in Mexico and Brazil |
| Yusuf Haddad, Technical Director, New York Creative Studios | editor | stakeholder | New York 10 to 7, 380 Mac users who edit video; answers in short bursts between renders; campaign crunch late November to mid-December |
| Kavita Menon, Automation POD Lead, Aldermoor Digital | outside 1NEON | stakeholder | Pune; reached through Prisha, never directly on the project page |
| Farid Zainuddin, Service Desk Manager, Kuala Lumpur, Aldermoor Digital | outside 1NEON | stakeholder | Kuala Lumpur desk covers New York's night; reached through Prisha |
| Dale Rutkowski, US Service Desk Manager, Aldermoor Digital | outside 1NEON | stakeholder | Dallas desk, Central time, English and Spanish; speaks to Pradeep by phone |
| Ingrid Solheim, Group Head of Workplace Services, London | outside 1NEON | stakeholder, approver | London; chairs the Group Workplace Council, which meets in April and October |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Birlasoft, case study, publication date not stated](https://www.birlasoft.com/case-studies/global-workplace-services-media-advertising-leader) (large)
  1. "a large global media and advertising company with 40,000+ employees"
  2. "End user support was needed across 150+ locations."
  3. "The service desk operated in 10 languages to cater to the diverse workforce."
  4. "siloed operations and inconsistent service delivery across regions"
  5. "No central governance framework or performance metrics, which hindered standardization."
  6. "Transformation Management Office (TMO) was introduced to initiate the NextGen transformation journey."
  7. "delivered from India, Malaysia, and US"
  8. "40% reduction in ticket volume"
  9. "50% increase in zero-touch deployments"
  10. "MTTR reduced by ~40%"

## Log

### Tue, Feb 2, 2027

- 9:26 AM Vivian Castellano: Vivian calls Pradeep on a referral. The Group has hired a provider and a Transformation Management Office to run support worldwide, and nobody speaks for the Americas. [S1:6]
- 10:03 AM Pradeep Tathineni: `GET /me`
- 10:41 AM Pradeep Tathineni: `POST /orgs` "Harrowgate Media Group, Americas" [S1:1]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:37 AM Pradeep Tathineni: `POST /t/{org}/projects` "One support model for the Americas: three desks, four languages, 46 offices, wave by wave" [S1:4]
- 4:34 PM Vivian Castellano: `GET /me`
- 4:39 PM Vivian Castellano: `GET /t/{org}/projects/{project:main}`
- 5:07 PM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items` "The Group is changing how every region gets IT support, and the Americas have nobody working out what that means for 46 offices" [S1:2]
- 5:19 PM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I take the Americas plan to the Workplace Council in London in April. Anything above $150,000 needs their vote, and I would rather bring them a number and a ..."

### Wed, Feb 3, 2027

- 8:22 AM Desmond Achterberg: `GET /me`
- 8:41 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Three desks, three ways of counting. Corvane does US and Canada English, Lucía's team does Spanish out of Mexico City, and Brazil is a local vendor and a spr..." [S1:4]
- 9:52 AM Bryce Holloway: `GET /me`
- 10:08 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Before anything is billed I need a new-vendor form, a W-9, an insurance certificate and the security questionnaire from Harlan's team. Payment is net 45 afte..."
- 12:44 PM Pradeep Tathineni: `GET /me`
- 1:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Vivian, I will put every number on this page the day I find it, with where it came from. Desmond and Bryce, the people I am about to invite are the ones who ..."
- 1:51 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "US and Canada English desk: Corvane Technical Services, Charlotte, on its own ticket tool" [S1:4]
- 2:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mexico City desk: eleven Harrowgate analysts on a locally licensed help desk, Spanish for the Spanish-speaking offices" [S1:4]
- 2:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Brazil: Nexo TI, a São Paulo vendor, working from email and a shared spreadsheet" [S1:4]
- 3:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Montréal: one shared mailbox, three analysts, French first"
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Group's NextGen plan with Aldermoor Digital: the wave chart, the Americas line, and the master agreement" [S1:6]
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Intake call with Vivian, setting up the page, reading the Group's public wave announcement"

### Thu, Feb 4, 2027

- 7:35 AM Prisha Venkataraman: `GET /me`
- 7:49 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:amsa}/comments` "Thank you for asking us to be on the page. The program office would welcome a counterpart in the Americas, and I will share the wave chart. The Americas wave..." [S1:6]
- 9:05 AM Tomasz Wierzbicki: `GET /me`
- 9:22 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:acorv}/comments` "Last year we deployed 3,410 devices in the Americas and 614 of them came out of the box enrolled. Everything else is my five people imaging at a bench in Jer..." [S1:9]
- 10:11 AM Lucía Barrientos: `GET /me`
- 10:30 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:amex}/comments` "My analysts answer in Spanish, and the Group's tool is in English. If a Colombian user writes in Spanish and the ticket comes back in English, they will call..." [S1:3]
- 10:44 AM Thiago Albuquerque: `GET /me`
- 11:06 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:abra}/comments` "Nexo answers by email and WhatsApp, in Portuguese, and I count what they tell me. Portuguese is not Spanish, and the last time the Group sent us a Spanish fo..." [S1:3]
- 11:41 AM Geneviève Tremblay: `GET /me`
- 11:58 AM Geneviève Tremblay: `POST /t/{org}/projects/{project:main}/items/{item:amtl}/comments` "Je dois dire tout de suite que nos employés au Québec ont le droit de recevoir le soutien informatique en français. In short: Quebec staff are entitled to IT..."

### Fri, Feb 5, 2027

- 9:12 AM Harlan Pruitt: `GET /me`
- 9:36 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Any ticket export has names, employee numbers and sometimes a screenshot of a password manager. Nothing leaves a tool as a raw file onto this page. Send it t..."
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What does each desk really do in a normal week, and how does it count it?"
- 12:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six months of tickets from each desk with names and employee numbers removed, plus the device deployment log for 2026"
- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Americas wave is a date on a chart, not a plan, and nobody in the region has read the plan behind it"
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read the master agreement's service schedule and the three regional desk descriptions, drafted the discovery and file questions"

### Mon, Feb 8, 2027

- 9:30 AM Ngozi Adeyemi: `GET /me`
- 9:47 AM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The Group's Organization Change Management team sends a template to every region and calls that consultation. I would like the Americas notices to be in the ..." [S1:6]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 12:05 PM Desmond Achterberg: `GET /me`
- 12:20 PM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Corvane takes about 1,570 tickets a week by phone, portal and email, and the one number they send me is average handle time, which tells me nothing about whe..." [S1:5]

### Tue, Feb 9, 2027

- 10:12 AM Lucía Barrientos: `GET /me`
- 10:28 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "We take about 540 tickets a week, 70 percent by WhatsApp that my analysts type into the tool afterwards. Our clock starts when a ticket is assigned to a pers..." [S1:4]
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Desk-by-desk intake notes, a first call with Lucía about the Mexico City week, and the wave chart read line by line"

### Wed, Feb 10, 2027

- 7:47 AM Prisha Venkataraman: `GET /me`
- 8:05 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:amsa}/comments` "The Americas wave covers English from Dallas and Spanish from Dallas with Mexico City as local support. Portuguese and Canadian French are planned for a late..." [S1:3]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:amsa}/comments` "Prisha, thank you for the straight answer. So in September, 1,780 people in Brazil and 510 in Quebec have no queue in the new model, and the plan has no date..." [S1:3]
- 11:51 AM Harlan Pruitt: `GET /me`
- 11:57 AM Harlan Pruitt: `GET /t/{org}/projects/{project:main}/items/{item:fr1}/comments`
- 12:02 PM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Rules for the exports: no names, no employee numbers, no free-text description column, and nothing from the security or HR categories. If a desk cannot strip..."

### Thu, Feb 11, 2027

- 8:41 AM Corinne Faulkner: `GET /me`
- 8:58 AM Corinne Faulkner: Corinne exports headcount from the HR system for the file request and picks the full employee roster by mistake. `POST /t/{org}/docs` "americas-staff-roster-2027-full.xlsx"
- 8:58 AM Corinne Faulkner: `POST /t/{org}/docs/{doc:roster}/done?p={project:main}`
- 9:04 AM Corinne Faulkner: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "I uploaded the headcount by office and language that Pradeep asked for. It is the HR export, so the language column comes from each person's profile."
- 9:29 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:roster}/download?p={project:main}`
- 9:33 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:roster}?p={project:main}`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The full staff roster with home addresses sat on the project page for 35 minutes"
- 9:44 AM Pradeep Tathineni:  **(gap)** Anyone with edit access sees an upload the moment it finishes; here that was 35 minutes..
- 9:44 AM Harlan Pruitt: `GET /me`
- 9:47 AM Harlan Pruitt: `GET /t/{org}/projects/{project:main}/items/{item:inc1}/comments`
- 9:52 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I will log this as an internal privacy event. Please do not remove the incident, and send me the activity export for the file so I can attach it. Corinne, no..."
- 10:10 AM Corinne Faulkner: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I am sorry. I thought the file was small because the name looked right. The counts by office and language are coming in a second."
- 10:26 AM Corinne Faulkner: `POST /t/{org}/docs` "headcount-by-office-and-language.xlsx"
- 10:26 AM Corinne Faulkner: `POST /t/{org}/docs/{doc:headcount}/done?p={project:main}`
- 11:14 AM Yusuf Haddad: `GET /me`
- 11:31 AM Yusuf Haddad: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "My 380 people edit video on Macs and move 4 terabyte drives around. Please do not let anyone convert them to a Windows image because the Group's standard say..."

### Fri, Feb 12, 2027

- 8:48 AM Thiago Albuquerque: `GET /me`
- 9:10 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Nexo logs about 275 requests a week in the spreadsheet and perhaps as many again never get written down because people call the analyst's mobile. Calendar ho..." [S1:4]
- 9:36 AM Harlan Pruitt: `GET /me`
- 9:55 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I have the activity export and the HR export's own log, and nobody outside Corinne and Pradeep opened it. Closed from my side, with the upload hold noted as ..."
- 10:03 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read Lucía's and Thiago's desk descriptions, handled the roster upload with Harlan, built the headcount sheet by office"

### Tue, Feb 16, 2027

- 9:18 AM Geneviève Tremblay: `GET /me`
- 9:36 AM Geneviève Tremblay: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Environ 85 courriels par semaine. In English: about 85 emails a week, 70 percent in French, and I answer every one by hand. The Charter of the French Languag..." [S1:3]
- 12:01 PM Desmond Achterberg: `GET /me`
- 12:06 PM Desmond Achterberg: `GET /t/{org}/projects/{project:main}/items/{item:fr1}/comments`
- 12:12 PM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Corvane says a custom ticket export takes ten business days and costs $1,800 because it is outside the standard reports. I have told them it is in the contra..."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Called Prisha for the wave schedule, wrote the Portuguese and French gap into the risk, first pass at office-by-office language table"

### Wed, Feb 17, 2027

- 10:31 AM Lucía Barrientos: `GET /me`
- 10:35 AM Lucía Barrientos: `GET /t/{org}/projects/{project:main}`
- 10:40 AM Lucía Barrientos: `POST /t/{org}/docs` "mexico-city-tickets-2026-08-to-2027-01.csv"
- 10:40 AM Lucía Barrientos: `POST /t/{org}/docs/{doc:mexcsv}/done?p={project:main}`
- 10:47 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Mexico City's six months are up, 13,980 tickets. I took out the description column as Harlan said, so the category and office are all you will see."

### Thu, Feb 18, 2027

- 9:03 AM Thiago Albuquerque: `GET /me`
- 9:15 AM Thiago Albuquerque: `POST /t/{org}/docs` "nexo-requests-2026-08-to-2027-01.xlsx"
- 9:15 AM Thiago Albuquerque: `POST /t/{org}/docs/{doc:nexo1}/done?p={project:main}`
- 9:31 AM Harlan Pruitt: `GET /me`
- 9:38 AM Harlan Pruitt: `GET /t/{org}/projects/{project:main}/items/{item:fr1}/comments`
- 9:44 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Thiago, the Nexo sheet still has the description column and I can read two people's mobile numbers and one password in it. Pull it back, I will send you a sc..."
- 10:02 AM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:nexo1}?p={project:main}`

### Fri, Feb 19, 2027

- 12:19 PM Thiago Albuquerque: `GET /me`
- 12:30 PM Thiago Albuquerque: `POST /t/{org}/docs` "nexo-requests-2026-08-to-2027-01-blanked.xlsx"
- 12:30 PM Thiago Albuquerque: `POST /t/{org}/docs/{doc:nexo2}/done?p={project:main}`
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mexico City ticket export loaded and counted, Nexo sheet cleaned with Harlan's script, first category crosswalk"

### Mon, Feb 22, 2027

- 9:15 AM Bryce Holloway: `GET /me`
- 9:32 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Vendor onboarding cleared on Friday, and I opened the assessment order, HMG-AM-27-0114, at $21,000 under Desmond's budget. Quote it on the invoice or the pay..."

### Tue, Feb 23, 2027

- 10:52 AM Harlan Pruitt: `GET /me`
- 11:05 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The security questionnaire is back with four follow-ups, none blocking. Pradeep may read redacted exports, and he has no access to a production admin console..."

### Wed, Feb 24, 2027

- 9:37 AM Geneviève Tremblay: `GET /me`
- 9:42 AM Geneviève Tremblay: `GET /t/{org}/projects/{project:main}`
- 9:50 AM Geneviève Tremblay: `POST /t/{org}/docs` "montreal-mailbox-count-2026-08-to-2027-01.xlsx"
- 9:50 AM Geneviève Tremblay: `POST /t/{org}/docs/{doc:mtl}/done?p={project:main}`
- 9:58 AM Geneviève Tremblay: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "I counted the mailbox by hand over three weekends: 2,170 messages in six months, 362 a month, and 71 percent were in French. This is the first time anyone ha..."
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Counted the Mexico City and Montréal exports, started the category crosswalk, vendor onboarding forms for Bryce and Harlan"

### Thu, Feb 25, 2027

- 10:09 AM Desmond Achterberg: `GET /me`
- 10:20 AM Desmond Achterberg: `POST /t/{org}/docs` "corvane-tickets-2026-08-to-2027-01-redacted.csv"
- 10:20 AM Desmond Achterberg: `POST /t/{org}/docs/{doc:corv}/done?p={project:main}`
- 10:31 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "Corvane's export is up, 37,860 tickets, and it came without the $1,800 after I quoted the reporting clause back at them. Harlan has already run his check on it."
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quebec employees get support, notices and ticket confirmations in French" [S1:3]
- 12:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A request written in Spanish or Portuguese is answered in the same language" [S1:3]
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One definition of resolved and of time to resolve, the same in every office" [S1:5]
- 12:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The New York studios keep their Macs, and the new model treats them as a supported standard"

### Fri, Feb 26, 2027

- 9:20 AM Vivian Castellano: `GET /me`
- 9:26 AM Vivian Castellano: `GET /t/{org}/projects/{project:main}`
- 9:48 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:req1}/comments` "I did not know that about Quebec and I should have. It is a must, and please put it in front of Ingrid's office before the Council so nobody there is surpris..." [S1:3]
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No desk, tool or device change at the creative studios from November 22 to January 3"
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Corvane renews automatically on December 1 unless notice is given by October 1"
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nexo TI needs ninety days' notice and bills a minimum month until it ends"

### Mon, Mar 1, 2027

- 9:25 AM Tomasz Wierzbicki: `GET /me`
- 9:40 AM Tomasz Wierzbicki: `POST /t/{org}/docs` "device-deployments-2026.csv" [S1:9]
- 9:40 AM Tomasz Wierzbicki: `POST /t/{org}/docs/{doc:dev26}/done?p={project:main}` [S1:9]
- 9:49 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "3,410 rows, one per laptop or desktop deployed in 2026, with serial, model and how it was enrolled. 614 are marked zero-touch, which is 18 percent, and every..." [S1:9]

### Tue, Mar 2, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tickets a month across all four desks" [S1:8]
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours from opened to resolved, in business hours of the requester's site" [S1:10]
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Share of new devices that arrive enrolled and ready without a bench visit" [S1:9]
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Requests in Spanish, Portuguese or French answered in the same language" [S1:3]
- 12:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Offices answered through the Group's one ticket tool" [S1:4]
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Counted four exports on one clock, restated the resolution times, set the five baseline measures"

### Wed, Mar 3, 2027

- 7:40 AM Prisha Venkataraman: `GET /me`
- 7:46 AM Prisha Venkataraman: `GET /t/{org}/projects/{project:main}/items/{item:m2}/comments`
- 7:52 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:m2}/comments` "The Group's own governance framework and metric list are coming from the program office in the second quarter, and until then each region reports in its own ..." [S1:5]
- 10:18 AM Lucía Barrientos: `GET /me`
- 10:24 AM Lucía Barrientos: `GET /t/{org}/projects/{project:main}/items/{item:m2}/comments`
- 10:30 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:m2}/comments` "Thirteen hours looks bad on paper for us, but a third of my tickets wait for a user who is in a meeting or on a plane. I would like a way to pause the clock ..."
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:m2}/comments` "Lucía, that is a fair point and I will add a pending state to the definition so waiting-on-user time stops the clock, counted the same way in every desk. I w..."

### Fri, Mar 5, 2027

- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, March 5: the baseline is in, and the Americas are further apart than any desk's own report shows" [S1:4]
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Category crosswalk for Corvane's 112 and Mexico City's 61 categories to the Group's 36, first draft"

### Mon, Mar 8, 2027

- 9:34 AM Vivian Castellano: `GET /me`
- 9:41 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "This is the first time I have seen one table for the whole region, and it is not pretty. I am glad it is on at risk, because I would rather say that to the C..." [S1:4]
- 10:08 AM Desmond Achterberg: `GET /me`
- 10:20 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "Corvane's account manager called me after seeing the Spanish sample and said their analysts are told to reply in English unless the ticket is flagged. I aske..."

### Tue, Mar 9, 2027

- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two desks cost money in the months after the new one starts, and a late notice letter doubles it"
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Re-ran the resolution baseline with a waiting-on-user state, first read of the Group's service schedule and its six service levels"

### Wed, Mar 10, 2027

- 10:44 AM Ngozi Adeyemi: `GET /me`
- 10:58 AM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "Of the 46 offices, 31 have fewer than 150 people and no IT person on site. For them the change is a phone number and a button on the intranet, and I would li..."

### Fri, Mar 12, 2027

- 9:54 AM Thiago Albuquerque: `GET /me`
- 9:59 AM Thiago Albuquerque: `GET /t/{org}/projects/{project:main}/items/{item:upd1}/comments`
- 10:05 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:upd1}/comments` "Meu time perguntou se o Brasil entra em setembro. Short version for Pradeep: my people ask if Brazil is in September, and I have to tell them nobody has said."
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Language and office table for all 46 offices, ticket-type counts for the 12 biggest categories, risk notes on the notice dates"

### Tue, Mar 16, 2027

- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Mar 17, 2027

- 8:37 AM Prisha Venkataraman: `GET /me`
- 8:48 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:amsa}/comments` "I asked the delivery centers. A Portuguese desk and a French desk would be staffed from Kuala Lumpur with new hires and need about seven months to build, at ..." [S1:7]
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sized three ways forward, priced the Aldermoor language-desk quote against Nexo and the Montréal team's cost"

### Thu, Mar 18, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: one common clock and a monthly dashboard over the three desks, and the September wave serves English and Spanish only"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Seven parts, wave by wave: service model, language queues, zero-touch devices, monitoring, automation, change, then measure and hand over" [S1:6]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Aldermoor's program office runs the Americas wave alone and Pradeep reads its monthly reports"

### Fri, Mar 19, 2027

- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "I summed B's seven parts last night and got 1,650 hours, $231,000, but I left out fifty hours for the last two months of readings and the handover walk-throu..."

### Mon, Mar 22, 2027

- 10:30 AM Vivian Castellano: `GET /me`
- 10:38 AM Vivian Castellano: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 11:02 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "B is over my limit, so it goes to the Council in April, and Ingrid will ask one question first: why are we paying a one-person firm what the program office w..."
- 12:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Because the work is on your side of the table: the baselines, the language queues, the office plans and the numbers belong to the Americas, and the provider'..."

### Tue, Mar 23, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wrote the options paper, three-year cost lines for A, B and C, and the first draft of the Council summary"

### Wed, Mar 24, 2027

- 8:38 AM Prisha Venkataraman: `GET /me`
- 8:44 AM Prisha Venkataraman: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 8:50 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Option B overlaps with our change team in two places, notices and training. I would like to agree who writes what before the Council sees it, so nobody reads..." [S1:6]
- 11:03 AM Ngozi Adeyemi: `GET /me`
- 11:08 AM Ngozi Adeyemi: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 11:14 AM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The Group team writes the global announcement and nothing else. The office notices, the champions and every translation for the Americas are ours, and I am g..." [S1:6]
- 12:29 PM Bryce Holloway: `GET /me`
- 12:34 PM Bryce Holloway: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 12:40 PM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Three years of Corvane, Nexo and the Mexico City licences runs about $7.6 million. If B takes two of the three out, it pays for itself well inside that. I ne..."

### Thu, Mar 25, 2027

- 11:07 AM Harlan Pruitt: `GET /me`
- 11:12 AM Harlan Pruitt: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 11:20 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Monitoring agents on 600 laptops need a privacy review in every country they sit in, and Brazil and Quebec have their own rules. I do not see that in the hou..."
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Harlan, you are right, and I priced the monitoring pilot at device health only, with nothing about people. If the review finds that is not enough, or a count..."

### Fri, Mar 26, 2027

- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three-year cost table for Bryce, the wave calendar against the two notice dates, and the Council summary"

### Tue, Mar 30, 2027

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Wed, Mar 31, 2027

- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Proposal read-through with Vivian's chief of staff, notice-date calendar for Bryce, five measures placed on the plan"

### Fri, Apr 2, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Council paper, two pages on the three options with the language gap as the headline"

### Tue, Apr 6, 2027

- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal with Vivian by video, three rewrites of the page Ingrid will read first"

### Thu, Apr 8, 2027

- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Final numbers, the assessment's last export check with Harlan, and the file for the Council"

### Fri, Apr 9, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:assess}/issue`

### Mon, Apr 12, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/docs` "council-paper-americas-wave-2027-04-14.pdf"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:council}/done?p={project:main}`
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Workplace Council's yes to option B, a $238,000 fixed price over Vivian's $150,000 limit"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Tue, Apr 13, 2027

- 7:10 AM Vivian Castellano: Vivian lands at Heathrow and sends the final Council page to Ingrid's office from the lounge.

### Wed, Apr 14, 2027

- 11:40 AM Ingrid Solheim: The Workplace Council hears Vivian for twenty minutes and votes yes on B with three conditions: Quebec French by October 4, Aldermoor signs each wave's readiness, and changes capped at $20,000. [S1:6]
- 11:55 AM Ingrid Solheim:  **(gap)** The Council's yes has to be recorded as a sign-off item and Vivian's own approval, which hides that two parties decided..

### Thu, Apr 15, 2027

- 9:02 AM Vivian Castellano: `GET /me`
- 9:12 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:sgcouncil}/comments` "The Council said yes to B with three conditions: Quebec French live by October 4, Aldermoor's program office signs each wave's readiness, and changes capped ..."
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`

### Fri, Apr 16, 2027

- 9:35 AM Vivian Castellano: `GET /me`
- 9:41 AM Vivian Castellano: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:07 AM Vivian Castellano: `POST /t/{org}/agreement/sign`
- 10:19 AM Vivian Castellano: `PATCH /t/{org}/projects/{project:main}`
- 10:33 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:optb}/approve`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Apr 19, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Tue, Apr 20, 2027

- 10:31 AM Bryce Holloway: `GET /me`
- 10:44 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "PO HMG-AM-27-0231 is raised for $258,000, the $238,000 plus the Council's $20,000 ceiling. I cannot split a PO by wave, so please quote the remaining balance..."
- 11:10 AM Pradeep Tathineni:  **(gap)** The PO number and balance are typed into each invoice's note by hand..

### Mon, Apr 26, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Foundation: service model and governance"
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 1: English and French queues, device pilot" [S1:3]
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Waves 2 and 3: Spanish, Portuguese, monitoring pilot" [S1:9]
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Reach: twelve offices, automation, training"
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Measure and handover"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "One service model: the Group's categories, four priorities, one clock, and a monthly governance review" [S1:5]
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Four language queues live in the Group's tool, each signed by Aldermoor" [S1:3]
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Zero-touch enrollment for Windows and Mac at twelve offices" [S1:9]
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Experience monitoring on 600 devices with a score the region reads"
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Twelve repeated ticket types automated, each with an off switch"
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Notices, champions and training in four languages for all 46 offices"
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Measures read monthly, runbooks, named owners and a signed handover"
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Service model"
- 12:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Languages"
- 12:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Devices"
- 12:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Monitoring and automation"
- 12:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Change and notices"
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/events` "Americas program call: Pradeep, Desmond, Prisha and the desk leads, 45 minutes"

### Tue, Apr 27, 2027

- 10:42 AM Desmond Achterberg: `GET /me`
- 10:56 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items` "Agree with Prisha the Americas categories in the Group's tool, with the three regional additions"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Choose the twelve pilot offices and forty pilot devices for zero-touch"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the twelve biggest ticket types as Spanish knowledge articles, from how Mexico City answers them today" [S1:3]
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Portuguese: the same twelve articles, and a plan for ending Nexo without losing a week of answers" [S1:3]
- 11:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "French: articles, confirmation emails and a named backup so the Montréal queue does not depend on one inbox" [S1:3]
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Notice plan for 46 offices: who sends what, in which language, after which review"
- 12:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Privacy review for a device-health agent in the United States, Canada, Mexico, Brazil and Colombia"
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Notice letters for Nexo and Corvane, drafted, signed by Vivian and sent by tracked mail"
- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff plan: seven parts, seven deliverables, wave calendar checked against holidays in nine countries"

### Tue, May 4, 2027

- 9:05 AM Prisha Venkataraman: `GET /me`
- 9:20 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:tcat}/comments` "The Group's category model is in review in Frankfurt and will not be final on April 30 as I said. I now expect May 17, and I will tell you the day I have the..." [S1:6]
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcat}`

### Mon, May 10, 2027

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, May 18, 2027

- 8:44 AM Prisha Venkataraman: `GET /me`
- 8:55 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:tcat}/comments` "The model is final and has 41 categories, not 36, because Frankfurt added five for the Asian regions. I will mark which five the Americas do not need so your..." [S1:6]
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcat}`

### Wed, May 19, 2027

- 11:02 AM Lucía Barrientos: `GET /me`
- 11:20 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:tes}/comments` "The Group's portal shows category names in English with the translation beside it only if someone uploads a language file. Who writes the Spanish file, and w..." [S1:3]
- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tes}/comments` "Lucía, my proposal is that I write the structure and the three of you own the words: Spanish yours, Portuguese Thiago's, French Geneviève's. A change to a ca..."

### Thu, May 20, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Mapped Corvane's 112 categories to the Group's 41 and marked the five the Americas drop, then the three regional additions"

### Fri, May 28, 2027

- 12:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:assess}/payments`

### Tue, Jun 1, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, June 1: the model is on its way and the first meeting with Group's metric owners goes better than hoped"

### Fri, Jun 4, 2027

- 9:30 AM Bryce Holloway: `GET /me`
- 9:41 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The deposit invoice is matched to PO HMG-AM-27-0231 and approved on my side, but the payment run did not pick it up. It will go on the 15th."

### Mon, Jun 7, 2027

- 11:05 AM 1NEON: `JOB overdue`

### Tue, Jun 8, 2027

- 10:10 AM Vivian Castellano: Vivian is in Mexico City with Lucía's analysts and the Mexican country manager, then flies to São Paulo on Thursday evening.

### Thu, Jun 10, 2027

- 9:12 AM Vivian Castellano: `GET /me`
- 9:24 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:upd2}/comments` "I spent two days with the analysts in Mexico City and São Paulo. They are not afraid of the tool, they are afraid that their desk becomes a Dallas shift, and..."

### Tue, Jun 15, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Wed, Jun 16, 2027

- 10:25 AM Tomasz Wierzbicki: `GET /me`
- 10:40 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:tpilot}/comments` "Pilot list is Jersey City for 14 Windows laptops, the New York studios for 16 Macs, Toronto for 10 Windows. The Canadian reseller cannot send hardware hashes..." [S1:9]

### Thu, Jun 17, 2027

- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Service model workshop with the four desk leads, the clock written as a two-page definition, first monthly table"

### Tue, Jun 22, 2027

- 10:38 AM Prisha Venkataraman: `GET /me`
- 10:50 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items` "Aldermoor's program office signs the Americas service model as ready for Wave 1" [S1:6]

### Tue, Jun 29, 2027

- 8:33 AM Prisha Venkataraman: `GET /me`
- 8:38 AM Prisha Venkataraman: `GET /t/{org}/projects/{project:main}/items/{item:sgmodel}/comments`
- 8:44 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:sgmodel}/comments` "Signed from the program office. The five measures match the Group's draft list, and my director has asked whether the Americas clock can be the Group's for e..." [S1:6]
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sgmodel}`

### Wed, Jun 30, 2027

- 11:12 AM Vivian Castellano: `GET /me`

### Thu, Jul 1, 2027

- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A test MacBook, a test Windows laptop, an iPad and two docks to reproduce enrollment problems before they reach an office" [S1:9]
- 11:20 AM Vivian Castellano: `GET /me`
- 11:26 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:pdev}/agree`

### Fri, Jul 2, 2027

- 8:58 AM Tomasz Wierzbicki: `GET /me`
- 9:03 AM Tomasz Wierzbicki: `GET /t/{org}/projects/{project:main}/items/{item:tpilot}/comments`
- 9:10 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:tpilot}/comments` "All 40 pilot serials are in the Intune group, 14 for Jersey City, 16 Macs for the New York studios through Apple's business enrollment, and 10 for Toronto. T..." [S1:9]

### Tue, Jul 6, 2027

- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pdev}`
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/docs` "reseller-order-receipts-2027-07-06.pdf"
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:pdevrec}/done?p={project:main}`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b1}/issue`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot checklist for the three offices, Apple enrollment walk-through on the bench MacBook, Toronto hash-file question to the reseller"

### Wed, Jul 7, 2027

- 9:25 AM Pradeep Tathineni: `POST /t/{org}/events` "Pradeep away: one week with family, July 26 to 30"

### Mon, Jul 12, 2027

- 8:58 AM Tomasz Wierzbicki: `GET /me`
- 12:52 PM Tomasz Wierzbicki: `GET /me`
- 1:05 PM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:tpilot}/comments` "Pilot day one. All 14 Jersey City laptops signed in on their own and 12 of 16 Macs did too. The other four Macs asked for an Apple ID at setup, which means s..." [S1:9]

### Wed, Jul 14, 2027

- 10:32 AM Tomasz Wierzbicki: `GET /me`
- 10:45 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:tpilot}/comments` "Toronto's ten laptops all arrived unenrolled. The reseller's hash file would not import, and I will not ask the Toronto office to wait while I key serials by..."
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ten Toronto laptops reached their users unenrolled because the reseller's hardware hashes would not import"

### Thu, Jul 15, 2027

- 11:49 AM Tomasz Wierzbicki: `GET /me`
- 12:05 PM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "The ten enrolled in place, no re-image, and the two users lost nothing. The reseller promises hashes as a CSV from August 6 and I have it in an email, so the..."

### Fri, Jul 16, 2027

- 1:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`
- 1:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpilot}`

### Mon, Jul 19, 2027

- 9:18 AM Prisha Venkataraman: `GET /me`
- 9:24 AM Prisha Venkataraman: `GET /t/{org}/projects/{project:main}/items/{item:tfr}/comments`
- 9:30 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:tfr}/comments` "The Kuala Lumpur French desk cannot be staffed before January, because the candidates need Quebec French and we found two in six weeks. I am sorry. I would n..." [S1:7]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The French queue stays with Montréal's three analysts, with a French-language template set and a fallback agreed with Dallas" [S1:3]

### Tue, Jul 20, 2027

- 9:27 AM Geneviève Tremblay: `GET /me`
- 9:33 AM Geneviève Tremblay: `GET /t/{org}/projects/{project:main}/items/{item:chg1}/comments`
- 9:40 AM Geneviève Tremblay: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Mes trois analystes peuvent tenir la file en français si Dallas prend le débordement en anglais avec un accusé de réception en français. In English: my three..." [S1:3]

### Wed, Jul 21, 2027

- 10:10 AM Desmond Achterberg: `GET /me`
- 10:15 AM Desmond Achterberg: `GET /t/{org}/projects/{project:main}/items/{item:chg1}/comments`
- 10:22 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "I am out from August 9 and I would rather Vivian signed this now than have it hang. Eleven thousand dollars is over my $5,000, and she has said yes to the id..."

### Thu, Jul 22, 2027

- 11:30 AM Vivian Castellano: `GET /me`
- 11:36 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "I am out July 26 to 30. Tomasz runs the pilot, Desmond answers Prisha, and Lucía has the Spanish articles. Anything that cannot wait goes by text to Vivian, ..."

### Tue, Jul 27, 2027

- 11:03 AM Lucía Barrientos: `GET /me`
- 11:15 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:tes}/comments` "Seven of the twelve Spanish articles are done and Dolores in Bogotá has read them for Colombian wording. The password reset article took three drafts because..."

### Wed, Jul 28, 2027

- 9:41 AM Tomasz Wierzbicki: `GET /me`
- 9:55 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:tpilot}/comments` "Week three of the pilot, no new enrollment failures. Yusuf's people say the Macs are ready when they open them, and one editor asked if the old way of waitin..."

### Mon, Aug 2, 2027

- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Automate the twelve most repeated ticket types, each with an off switch" [S1:9]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Account unlock and password reset that works for names with accents and in three languages"
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "VPN token re-issue by the user, after a second check"
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shared mailbox and folder access, approved by the owner and never by the automation"

### Tue, Aug 3, 2027

- 8:52 AM Harlan Pruitt: `GET /me`
- 8:58 AM Harlan Pruitt: `GET /t/{org}/projects/{project:main}/items/{item:au3}/comments`
- 9:05 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:au3}/comments` "An automation that grants access is an access control, and I treat it like one. It needs a log I can read, an owner who can switch it off, and a rule that it..."
- 5:20 PM Kavita Menon: Kavita's team in Pune sends Prisha a unlock-and-reset template built for English names; Prisha forwards it with a note that she has not tried it on accented ones. [S1:7]

### Wed, Aug 4, 2027

- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot readout notes, the twelve ticket types with their counts, first draft of the unlock automation against Kavita's template"

### Thu, Aug 5, 2027

- 10:58 AM Desmond Achterberg: `GET /me`
- 11:10 AM Desmond Achterberg: `POST /t/{org}/events` "Desmond away: surgery and recovery, August 9 to 27"

### Tue, Aug 10, 2027

- 9:54 AM Bryce Holloway: `GET /me`
- 9:59 AM Bryce Holloway: `GET /t/{org}/projects/{project:main}/items/{item:tnotice}/comments`
- 10:05 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "Vivian signed the Nexo letter this morning and I sent it by tracked courier to their São Paulo address. It should arrive in two days."

### Thu, Aug 12, 2027

- 9:38 AM Thiago Albuquerque: `GET /me`
- 9:44 AM Thiago Albuquerque: `GET /t/{org}/projects/{project:main}/items/{item:tnotice}/comments`
- 9:50 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "Nexo's contract says the notice must be a notarized letter, with the signature recognized at a Brazilian cartório. The courier letter does not count, and the..."
- 10:20 AM Thiago Albuquerque:  **(gap)** Thiago reads the page in English and keeps a translation open beside it..

### Fri, Aug 13, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "Thiago, can your lawyer in São Paulo notarize Vivian's scanned signature on the 16th? It is a one-page letter and I will give her the text in Portuguese toda..."

### Mon, Aug 16, 2027

- 9:00 AM Vivian Castellano: `GET /me`
- 9:12 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "I signed a power of attorney at the notary on 57th Street this morning, and Bryce has it on the courier to Thiago's lawyer. I would like to hear when Nexo ha..."

### Tue, Aug 17, 2027

- 5:12 PM Thiago Albuquerque: `GET /me`
- 5:25 PM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "Nexo's receptionist signed for the notarized letter at 4:40 this afternoon, São Paulo time, and my lawyer sent me the photo. It is the 17th, one day inside t..."

### Wed, Aug 18, 2027

- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tnotice}` "Notice letters for Corvane and Nexo: Nexo served August 17, Corvane to be signed by September 20"
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nexo notice with Thiago's lawyer and Bryce, Portuguese text of the letter, and the first accented-name test of the reset flow"

### Thu, Aug 19, 2027

- 11:09 AM Lucía Barrientos: `GET /me`
- 11:20 AM Lucía Barrientos: `POST /t/{org}/docs` "atlas-language-pack-es-americas.json" [S1:3]
- 11:20 AM Lucía Barrientos: `POST /t/{org}/docs/{doc:espack}/done?p={project:main}` [S1:3]
- 11:34 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:tes}/comments` "The Spanish language file for categories, forms and the portal is up, all twelve articles done. Desmond is away so I have not asked anyone to approve the wor..."

### Tue, Aug 24, 2027

- 10:30 AM 1NEON: `JOB overdue`

### Thu, Aug 26, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Privacy review meeting with Harlan and Corinne, the device-health list of what the agent may and may not collect"

### Mon, Aug 30, 2027

- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b1}/payments`

### Tue, Aug 31, 2027

- 11:34 AM Harlan Pruitt: `GET /me`
- 11:40 AM Harlan Pruitt: `GET /t/{org}/projects/{project:main}/items/{item:tpriv}/comments`
- 11:48 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:tpriv}/comments` "The review is done and I can sign it in part. Device health only, no application names, nothing a manager can read about one person, and a 90-day limit on th..."

### Wed, Sep 1, 2027

- 10:40 AM Desmond Achterberg: `GET /me`
- 10:52 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "Back from leave and read the whole page, which took an evening. Nexo is served, so the remaining letter is Corvane's, and I would like it to say plainly that..."

### Thu, Sep 2, 2027

- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Privacy assessments in Quebec, Brazil and Mexico before any monitoring agent is installed there"
- 11:40 AM Corinne Faulkner: `GET /me`
- 11:52 AM Corinne Faulkner: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "The staff council in São Paulo meets monthly and the next agenda closes on September 24. If this is not on it, consultation moves to October and Brazil's dat..."

### Wed, Sep 8, 2027

- 10:30 AM Vivian Castellano: `GET /me`
- 10:42 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 11:05 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "Approved. That is $19,600 of the Council's $20,000 spent on two changes, so the next one that costs money has to replace something or wait for the Council."

### Thu, Sep 9, 2027

- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Staff-council paper in Portuguese with Corinne, Quebec assessment outline, readiness checklist for the English wave"

### Mon, Sep 13, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Readiness, English queue: a week of Dallas-answered tickets lands in the right queues and none waits more than a business day" [S1:7]

### Tue, Sep 14, 2027

- 9:23 AM Vivian Castellano: `GET /me`
- 9:35 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "The Corvane letter is signed and Bryce has it with the contracts office tracking number. Their account director called me within the hour and offered fourtee..."
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tnotice}`

### Thu, Sep 16, 2027

- 9:02 AM Prisha Venkataraman: `GET /me`
- 9:08 AM Prisha Venkataraman: `GET /t/{org}/projects/{project:main}/items/{item:ckeng}/comments`
- 9:15 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:ckeng}/comments` "Dallas has loaded the 41 categories, the Americas queues and the four priorities, and the first dry run of fifty test tickets went to the right place in 49 c..." [S1:6]

### Fri, Sep 17, 2027

- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Aldermoor's program office signs the English wave as ready, and Vivian says go"
- 12:58 PM Prisha Venkataraman: `GET /me`
- 1:12 PM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:sgeng}/comments` "The typo is fixed and I re-ran all fifty. Signing for the program office, and Dale confirms his desk is staffed for 6 am." [S1:6]
- 1:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sgeng}`

### Mon, Sep 20, 2027

- 6:05 AM Dale Rutkowski: Dallas answers its first Americas call at 6:02 Eastern and Dale texts Pradeep a photo of the board: 31 calls in the first hour, all with a ticket number. [S1:7]
- 10:20 AM Desmond Achterberg: `GET /me`
- 10:36 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:ckeng}/comments` "First morning: 612 tickets in the Group's tool for the 25 offices, a few more than Corvane's usual Monday, and the average wait on the phone was under a minu..." [S1:8]
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Calls from the Toronto and Vancouver offices rang out for 90 minutes because the old Corvane number forwarded to a retired line"
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "English wave cutover day from 5:30 am, the Canadian number incident, reading the first 600 tickets with Dale"

### Tue, Sep 21, 2027

- 11:08 AM Yusuf Haddad: `GET /me`
- 11:20 AM Yusuf Haddad: `POST /t/{org}/projects/{project:main}/items/{item:ckeng}/comments` "My studio's first ticket in the new tool was a render node that would not mount a drive, and Dallas asked for the asset tag, which my people do not know. A l..."
- 12:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc3}`

### Wed, Sep 22, 2027

- 10:39 AM Ngozi Adeyemi: `GET /me`
- 10:50 AM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:tnot}/comments` "I have sent the one-page quick guide to the 25 office champions in English and a Spanish version to 41 Spanish speakers in the US, and added the asset-tag li..."

### Fri, Sep 24, 2027

- 10:47 AM Prisha Venkataraman: `GET /me`
- 10:54 AM Prisha Venkataraman: `GET /t/{org}/projects/{project:main}/items/{item:ckeng}/comments`
- 11:00 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:ckeng}/comments` "Five working days read: 2,980 tickets, 97 percent in the right queue first time, longest wait four business hours. I am signing the English wave as complete." [S1:6]

### Mon, Sep 27, 2027

- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ckeng}`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b2}/issue`

### Tue, Sep 28, 2027

- 10:05 AM Bryce Holloway: `GET /me`
- 10:18 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Accounts payable bounced yesterday's invoice. A change order has to be billed on its own invoice with Vivian's approval date, because it posts to a different..."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b2}/void`
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b2w}/issue`
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b2c}/issue`

### Wed, Sep 29, 2027

- 12:20 PM Pradeep Tathineni:  **(gap)** Splitting one invoice into two to satisfy accounts payable cost a void and a reissue and three days..

### Fri, Oct 1, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw}/issue`
- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:8]
- 10:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}` [S1:10]
- 10:53 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}` [S1:9]
- 11:07 AM Pradeep Tathineni:  **(gap)** Each reading is typed into the measure by hand from the Group's export..

### Mon, Oct 4, 2027

- 8:55 AM Geneviève Tremblay: `GET /me` [S1:3]
- 9:08 AM Geneviève Tremblay: `POST /t/{org}/projects/{project:main}/items/{item:tfr}/comments` "La file française est ouverte depuis 8 h. Our French queue opened at 8 am with 41 tickets in the first two hours, and every confirmation reached the user in ..." [S1:3]

### Tue, Oct 5, 2027

- 10:08 AM Prisha Venkataraman: `GET /me`
- 10:20 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:tfr}/comments` "The subject line was a template default that our tool applies unless a language is set on the requester, and I have set it for all 510 Quebec accounts. The p..." [S1:6]
- 11:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tfr}`

### Wed, Oct 6, 2027

- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, October 6: English is live and holding, French opened on the date the Council set, Spanish is two weeks out"

### Thu, Oct 7, 2027

- 9:48 AM Lucía Barrientos: `GET /me`
- 10:02 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:upd3}/comments` "My eleven analysts finished the training week in the Group's tool and none of them wants to go back to the old one, which I did not expect. The night and wee..." [S1:3]

### Tue, Oct 12, 2027

- 10:06 AM Yusuf Haddad: `GET /me`
- 10:11 AM Yusuf Haddad: `GET /t/{org}/projects/{project:main}/items/{item:tpilot}/comments`
- 10:18 AM Yusuf Haddad: `POST /t/{org}/projects/{project:main}/items/{item:tpilot}/comments` "Six new editors started this week and their Macs will not enroll. They sit at a screen that says the organization cannot be contacted, and I have two campaig..."
- 10:52 AM Tomasz Wierzbicki: `GET /me`
- 11:05 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:tpilot}/comments` "Found it. Apple's business enrollment token is renewed every year and it expired this morning, and the person who renewed it last year left the company. I am..."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six new Mac users in New York could not enroll for three hours because the Apple enrollment token had expired"
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/events` "Apple enrollment token expires: renew a week before, Tomasz and a named backup"
- 12:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Apple token incident with Tomasz, the nine-office enrollment list, the Spanish dry run set up with Prisha"

### Wed, Oct 13, 2027

- 8:38 AM Prisha Venkataraman: `GET /me`
- 8:44 AM Prisha Venkataraman: `GET /t/{org}/projects/{project:main}/items/{item:tes}/comments`
- 8:50 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:tes}/comments` "The Spanish dry run sent three of fifty tickets to the wrong queue, all with the category 'Impresión y escáner', where the accent in the key made our rule sk..." [S1:6]

### Thu, Oct 14, 2027

- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Readiness, Spanish queue: Mexico City's day shift and Dallas nights answer in Spanish, and a Spanish ticket from the US stays Spanish" [S1:3]

### Fri, Oct 15, 2027

- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Aldermoor's program office signs the Spanish queue as ready, and Vivian says go for Monday"
- 12:52 PM Prisha Venkataraman: `GET /me`
- 1:05 PM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:sgspa}/comments` "Signed for the program office. The accent test passed for all 61 categories and both languages." [S1:6]
- 1:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sgspa}`

### Mon, Oct 18, 2027

- 9:58 AM Lucía Barrientos: `GET /me`
- 10:03 AM Lucía Barrientos: `GET /t/{org}/projects/{project:main}/items/{item:ckspa}/comments`
- 10:10 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:ckspa}/comments` "Primer día. We answered 703 tickets in Spanish between 8 and 5, the longest wait was 52 minutes at ten o'clock, and the first thing everyone said was that th..." [S1:3]
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Spanish wave cutover day from Mexico City's opening, the 10 o'clock queue spike, and the Colombian office's first calls"

### Fri, Oct 22, 2027

- 11:27 AM Ngozi Adeyemi: `GET /me`
- 11:40 AM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:tnot}/comments` "The notice about device-health monitoring went to the 410 pilot laptops in the US and Canada this morning, with Harlan's one-paragraph list of what is collec..."

### Mon, Oct 25, 2027

- 10:29 AM Lucía Barrientos: `GET /me`
- 10:34 AM Lucía Barrientos: `GET /t/{org}/projects/{project:main}/items/{item:au1}/comments`
- 10:40 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:au1}/comments` "Sesenta y tres personas no pueden entrar desde las 8:20. Sixty-three people in Mexico City cannot sign in since 8:20, and every one has an accent in their na..." [S1:3]
- 10:46 AM Harlan Pruitt: `GET /me`
- 10:58 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:au1}/comments` "The unlock automation is retrying a lookup that fails on accented names and each retry counts as a bad password. Switch it off for the Spanish and Portuguese..."
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:au1}`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sixty-three Mexico City accounts locked out for 94 minutes by an automation that retried names with accents as bad passwords"
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc5}/comments` "This is my mistake as much as the template's. I connected it on Wednesday and tested with Kavita's English names only. Every automation now runs for one week..."

### Tue, Oct 26, 2027

- 9:10 AM Vivian Castellano: `GET /me`
- 9:24 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:inc5}/comments` "I heard about it from the country manager before I read this page, which I do not want to happen again. Whoever is on call tells Desmond within fifteen minut..."
- 9:50 AM Prisha Venkataraman: `GET /me`
- 9:56 AM Prisha Venkataraman: `GET /t/{org}/projects/{project:main}/items/{item:inc5}/comments`
- 10:02 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:inc5}/comments` "I am sorry for my team's template. Kavita is adding an accent suite to our test harness for every region, and the fix, with no retry on a failed lookup, is r..." [S1:6]
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:au1}`

### Wed, Oct 27, 2027

- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lockout incident write-up with Harlan, the accent test list of 340 names, ten-volunteer trial plan for the unlock fix"

### Thu, Oct 28, 2027

- 4:12 PM Corinne Faulkner: `GET /me`
- 4:25 PM Corinne Faulkner: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "The São Paulo staff council met this afternoon. They accept device-health monitoring if the notice is in Portuguese, the 90-day limit is in writing and no ma..."

### Fri, Oct 29, 2027

- 10:15 AM Desmond Achterberg: `GET /me`
- 10:30 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:ckspa}/comments` "Mexico City's old tool went read-only today, as agreed, and Corvane's old line closes at midnight on Sunday. I am keeping a paper note of every call to eithe..." [S1:4]

### Mon, Nov 1, 2027

- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:8]
- 10:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}` [S1:10]
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m5}` [S1:4]

### Wed, Nov 3, 2027

- 10:50 AM Thiago Albuquerque: `GET /me`
- 11:05 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:tpt}/comments` "Os doze artigos em português estão prontos e li os do Lucía para ver o que mudou. All twelve Portuguese articles are done, and I rewrote six from scratch bec..." [S1:3]
- 12:45 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpt}`

### Thu, Nov 4, 2027

- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Readiness, Portuguese queue: Brazil's six offices are answered in Portuguese by Dallas's Brazilian analysts, with São Paulo on the floor" [S1:3]

### Fri, Nov 5, 2027

- 12:58 PM Prisha Venkataraman: `GET /me`
- 1:10 PM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:ckpor}/comments` "Dallas has two Brazilian analysts and the third is on the way. The Portuguese dry run was clean, and I will sign for the program office on Friday after one m..." [S1:6]

### Mon, Nov 8, 2027

- 9:14 AM Thiago Albuquerque: `GET /me`
- 9:19 AM Thiago Albuquerque: `GET /t/{org}/projects/{project:main}/items/{item:ckpor}/comments`
- 9:25 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:ckpor}/comments` "Primeiro dia no Brasil. First day in Brazil, 271 tickets by noon and my team says the Portuguese wording is right. The phone menu says 'pressione' where we s..." [S1:3]
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Portuguese wave cutover day, the menu wording with Thiago, and the Brazilian offices' first afternoon of tickets"

### Wed, Nov 10, 2027

- 9:22 AM Thiago Albuquerque: `GET /me`
- 9:29 AM Thiago Albuquerque: `GET /t/{org}/projects/{project:main}/items/{item:chg2}/comments`
- 9:35 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "A notice about device monitoring went to everyone in the Americas from the Group's office this morning, in English only, and my people are asking if the comp..."
- 9:40 AM Ngozi Adeyemi: `GET /me`
- 9:52 AM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "That was the Group's global announcement and it bypassed us. I am sending a Portuguese and Spanish note today with Harlan's list, and I want the Group to agr..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A Group notice about device monitoring reached Brazil and Mexico in English only, before their consultations were finished"
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg2}`
- 10:52 AM Pradeep Tathineni:  **(gap)** The pilot date moved by two weeks after Vivian approved the change, and the only record is the edit and a comment..

### Fri, Nov 12, 2027

- 9:08 AM Bryce Holloway: `GET /me`
- 9:20 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The three invoices from September and October matched this week and are in the payment run of the 15th. If AP does not pick up the change invoice again, call..."

### Mon, Nov 15, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b2w}/payments`
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b2c}/payments`
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:hw}/payments`

### Tue, Nov 16, 2027

- 8:28 AM Thiago Albuquerque: `GET /me`
- 8:40 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:abra}/comments` "Nexo's last day was yesterday and they sent the open-requests sheet as a file this morning, with 38 open tickets that I have loaded by hand into the new tool..." [S1:3]

### Fri, Nov 19, 2027

- 10:12 AM Prisha Venkataraman: `GET /me`
- 10:18 AM Prisha Venkataraman: `GET /t/{org}/projects/{project:main}/items/{item:ckpor}/comments`
- 10:25 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:ckpor}/comments` "Brazil's first week is done: 1,160 tickets, 49 sent to the wrong queue, the slowest answered in five business hours. Portuguese is complete for the program o..." [S1:6]
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ckpor}`
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ckspa}`

### Mon, Nov 22, 2027

- 9:33 AM Yusuf Haddad: `GET /me`
- 9:39 AM Yusuf Haddad: `GET /t/{org}/projects/{project:main}/items/{item:con1}/comments`
- 9:45 AM Yusuf Haddad: `POST /t/{org}/projects/{project:main}/items/{item:con1}/comments` "The campaign season starts today and I would like a reminder that nothing goes near the studios' Macs until January 3. Even a security update looks like a ch..."
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Nov 23, 2027

- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`

### Mon, Nov 29, 2027

- 9:15 AM Farid Zainuddin: Kuala Lumpur's night desk reports to Prisha that it answered 2.4 percent of the Americas' tickets over the week, mostly password resets, none in Spanish or Portuguese. [S1:7]
- 10:05 AM Harlan Pruitt: `GET /me`
- 10:18 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:tpriv}/comments` "Brazil's and Mexico's signed consultations are in my folder, the Portuguese and Spanish notices went out on the 22nd, and the agents install this morning on ..."

### Tue, Nov 30, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Device experience score on the 600 monitored laptops" [S1:10]
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:8]
- 10:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}` [S1:10]
- 11:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m5}` [S1:4]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b3}/issue`

### Wed, Dec 1, 2027

- 9:45 AM Desmond Achterberg: `GET /me`
- 10:00 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:acorv}/comments` "Corvane's contract ended yesterday and the archive of 61,000 tickets arrived as an encrypted file this morning. Harlan has the key and says it goes into the ..." [S1:4]

### Thu, Dec 2, 2027

- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:acorv}` "US and Canada English desk: Corvane Technical Services, contract ended November 30, ticket archive handed back December 1"

### Fri, Dec 3, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Zero-touch readiness at twelve offices: a new laptop or Mac shipped to any of them arrives enrolled and signs in with no bench visit" [S1:9]

### Mon, Dec 6, 2027

- 9:17 AM Tomasz Wierzbicki: `GET /me`
- 9:23 AM Tomasz Wierzbicki: `GET /t/{org}/projects/{project:main}/items/{item:ckzt}/comments`
- 9:30 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:ckzt}/comments` "Eleven of twelve offices signed in with no bench visit. Panama City's laptop was held at customs for a week, so that one is a date and not a result. Zero-tou..." [S1:9]
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Dec 7, 2027

- 9:38 AM Prisha Venkataraman: `GET /me`
- 9:50 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:au1}/comments` "The ten-user trial of the fixed unlock ran two weeks with no lockouts, 212 resets in four languages, and Harlan reviewed the log. I propose to open it to Mex..." [S1:6]

### Wed, Dec 8, 2027

- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:au1}`

### Thu, Dec 9, 2027

- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Automation trial log read with Harlan, accent suite re-run, Mac enrollment plan for the January 4 studios"

### Mon, Dec 13, 2027

- 10:09 AM Prisha Venkataraman: `GET /me`
- 10:20 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items` "A feed of the Americas' five measures into the Group's global dashboard, requested by the program office" [S1:6]

### Tue, Dec 14, 2027

- 9:35 AM Vivian Castellano: `GET /me`
- 9:49 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "I will not spend $4,200 of the Council's last $400 on the program office's own dashboard. If Prisha's director wants the feed, the Group pays for it, and I w..."
- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chg3}`
- 11:02 AM Ingrid Solheim: Ingrid announces that from January 1 the Americas' workplace team reports into the Group's global organization, with Vivian as regional director and a new cost center for every Americas invoice.

### Wed, Dec 15, 2027

- 8:53 AM Bryce Holloway: `GET /me`
- 9:05 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The reporting change means a new cost center from January 1. PO HMG-AM-27-0231 stays valid, but every invoice dated after December 31 has to show cost center..."

### Thu, Dec 16, 2027

- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}`

### Fri, Dec 17, 2027

- 9:40 AM Dale Rutkowski: Dale calls Pradeep before the holiday: Dallas answered 41 percent of December's Americas tickets, nights and weekends included, and he wants the Spanish roster for New Year's Eve in writing. [S1:7]

### Mon, Dec 20, 2027

- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Unlock and VPN automation rollout week, first read of the monitoring score by office, holiday cover roster with Dale"

### Wed, Dec 22, 2027

- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "I am out December 27 to 31. The automations are on, Tomasz and Lucía have the runbooks, Harlan reads the audit logs on the 30th, and the studios are frozen u..."

### Mon, Jan 3, 2028

- 10:00 AM Yusuf Haddad: `GET /me`
- 10:12 AM Yusuf Haddad: `POST /t/{org}/projects/{project:main}/items/{item:con1}/comments` "The campaigns are out and the studios are quiet. My people can take the Mac enrollment change from Thursday if Tomasz does the 380 in the two afternoons I ch..."

### Tue, Jan 4, 2028

- 10:18 AM Tomasz Wierzbicki: `GET /me`
- 10:30 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:ckzt}/comments` "Panama City's laptop finally came out of customs and signed in on its own, so all twelve offices pass. Yusuf's Thursday and Friday afternoons are booked for ..." [S1:9]
- 11:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ckzt}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Jan 5, 2028

- 9:08 AM Ngozi Adeyemi: `GET /me`
- 9:20 AM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items` "Office champions in four languages: one session each in English, Spanish, Portuguese and French on reading the queue and sending a request"

### Fri, Jan 7, 2028

- 9:41 AM Corinne Faulkner: `GET /me`
- 9:47 AM Corinne Faulkner: `GET /t/{org}/projects/{project:main}/items/{item:chg2}/comments`
- 9:55 AM Corinne Faulkner: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "The first 90-day deletion ran on the Mexico City and São Paulo data on schedule and Harlan has the log. The staff councils have asked for a note each quarter..."

### Tue, Jan 11, 2028

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Studio Mac enrollment days with Tomasz's engineers, and the monitoring score by office for the January review"

### Wed, Jan 12, 2028

- 11:17 AM Lucía Barrientos: `GET /me`
- 11:30 AM Lucía Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "La sesión en español hoy: 14 campeones de siete países y todos pudieron enviar una solicitud de prueba desde el teléfono. Two of the Chilean office's champio..." [S1:3]

### Thu, Jan 13, 2028

- 9:03 AM Thiago Albuquerque: `GET /me`
- 9:15 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "Sessão em português feita com 12 campeões dos seis escritórios. In English: the Portuguese session ran with 12 champions from the six offices, and the new ca..." [S1:3]

### Fri, Jan 14, 2028

- 10:24 AM Ngozi Adeyemi: `GET /me`
- 10:29 AM Ngozi Adeyemi: `GET /t/{org}/projects/{project:main}/items/{item:trn1}/comments`
- 10:35 AM Ngozi Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "The French and English sessions are done. All 46 offices now have a champion and a trained backup, and no notice went out in a language the office does not r..."
- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trn1}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b3}/payments`

### Tue, Jan 18, 2028

- 9:52 AM Harlan Pruitt: `GET /me`
- 10:05 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:au3}/comments` "I read the December audit trail for the mailbox automation. 188 requests, every one approved by a named owner, none approved by the automation itself, and tw..."
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:au3}`
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two of the twelve automations wait on the Group's HR system, which the program office cannot open to us before the second quarter"
- 11:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:auto}` "Ten of twelve repeated ticket types automated, each with an off switch, and two written as desk runbooks"

### Wed, Jan 19, 2028

- 9:25 AM Vivian Castellano: `GET /me`
- 9:38 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:rk3}/comments` "I accept this one for the two automations: they run as checklists until April and I will not buy a workaround for an interface the Group has already schedule..."

### Fri, Jan 21, 2028

- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m6}` [S1:10]

### Mon, Jan 24, 2028

- 9:08 AM Tomasz Wierzbicki: `GET /me`
- 9:20 AM Tomasz Wierzbicki: `POST /t/{org}/projects/{project:main}/items/{item:ckzt}/comments` "The studios' 380 Macs came through Thursday and Friday afternoons with eleven failures that were old drive images, not enrollment. Zero-touch share for Janua..." [S1:9]

### Wed, Jan 26, 2028

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b4}/issue`
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b4c}/issue`

### Thu, Jan 27, 2028

- 9:33 AM Bryce Holloway: `GET /me`
- 9:39 AM Bryce Holloway: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 9:45 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Both January invoices carry the new cost center and the PO balance, and they matched on the first try. They will be in the March 15 payment run."

### Mon, Jan 31, 2028

- 10:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:8]
- 10:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}` [S1:10]
- 10:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}` [S1:9]
- 11:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m4}` [S1:3]
- 12:08 PM Desmond Achterberg: `GET /me`
- 12:13 PM Desmond Achterberg: `GET /t/{org}/projects/{project:main}/items/{item:m1}/comments`
- 12:20 PM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "6,430 against a target of 6,115 is 37 percent, not 40. I would not call it a miss to the Council, but I want to know what the other 315 a month are and who o..." [S1:8]
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:m1}/comments` "Desmond, it is a miss and I will say so. About 140 of the 315 are the two automations that wait on the HR system, 90 are software requests that the portal co..." [S1:8]

### Tue, Feb 1, 2028

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Adding or changing a category in four languages: who writes it, who approves it, and the five-day rule"
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reading the monthly table: where the export comes from, how the one clock works, and what moves each of the six measures" [S1:5]

### Wed, Feb 2, 2028

- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Zero-touch: adding an office, renewing Apple's token each October, and what to do when a hash file arrives as a PDF" [S1:9]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Automations: the ten-user trial, the accent list, how to switch one off, and who reads the audit trail"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Four runbooks drafted from the incident notes and the changes list, walk-through of the category runbook with Prisha"

### Thu, Feb 3, 2028

- 9:44 AM Geneviève Tremblay: `GET /me`
- 9:49 AM Geneviève Tremblay: `GET /t/{org}/projects/{project:main}/items/{item:rb1}/comments`
- 9:55 AM Geneviève Tremblay: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "Il faut aussi ajouter que les fêtes du 24 juin et du 1er juillet ferment la file française. Add that Quebec's June 24 and July 1 holidays close the French qu..." [S1:3]
- 10:15 AM Thiago Albuquerque: `GET /me`
- 10:30 AM Thiago Albuquerque: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "I read it twice with my own team in Portuguese and two analysts misunderstood the five-day rule as five calendar days. Please say working days in the first l..."

### Fri, Feb 4, 2028

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Desmond owns the service model, the one clock and the monthly table"
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lucía, Thiago and Geneviève own their language packs, articles and confirmation templates"
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tomasz owns zero-touch for all offices, the Apple token and the hardware lists"
- 10:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Harlan owns the monitoring rules, the 90-day limit, the quarterly councils' note and the automation audit"

### Mon, Feb 7, 2028

- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Results, February 7: four of six measures met, two missed, and the biggest one is the ticket count" [S1:8]

### Tue, Feb 8, 2028

- 9:20 AM Vivian Castellano: `GET /me`
- 9:34 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:upd4}/comments` "I would rather present two misses and four hits that are true than six that are rounded. The Council asked for a table we could read, and this is the first t..." [S1:10]
- 9:44 AM Prisha Venkataraman: `GET /me`
- 9:58 AM Prisha Venkataraman: `POST /t/{org}/projects/{project:main}/items/{item:upd4}/comments` "The program office has taken the Americas' one clock as the draft definition of time to resolve for all regions, and the Asia desks will restate their last y..." [S1:10]

### Wed, Feb 9, 2028

- 9:52 AM Harlan Pruitt: `GET /me`
- 10:05 AM Harlan Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:hf4}/comments` "I need the project's activity log for the privacy file, every sign-in and file opened from February to now, as a sheet I can attach to the consultation recor..."
- 10:20 AM Pradeep Tathineni:  **(gap)** Pradeep copies the activity list into a sheet by hand for Harlan, which is a workaround for the export that does not exist..
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Results table for Vivian, the activity sheet for Harlan's consultation file, handoff notes for the four owners"

### Thu, Feb 10, 2028

- 9:17 AM Desmond Achterberg: `GET /me`
- 9:23 AM Desmond Achterberg: `GET /t/{org}/projects/{project:main}/items/{item:hf1}/comments`
- 9:30 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:hf1}/comments` "I ran the January table myself on the second business day with Pradeep on the phone and not touching the keyboard. It took 55 minutes and one of the six numb..."

### Fri, Feb 11, 2028

- 9:30 AM Vivian Castellano: `GET /me`
- 9:42 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:hf1}/accept`
- 9:55 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:hf3}/accept`
- 10:10 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:hf4}/accept`
- 10:22 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:hf2}/accept`
- 10:40 AM Lucía Barrientos:  **(gap)** Only Vivian can accept a handoff, so Lucía, Thiago and Geneviève cannot sign for the packs they will own..

### Tue, Feb 15, 2028

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Desmond and the four desk leads read the monthly table from a live export, 90 minutes"
- 12:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tomasz's engineers add an office and renew the Apple token on their own, with a hash file that arrives as a PDF"

### Wed, Feb 16, 2028

- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb1}`
- 11:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb2}`
- 11:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb3}`
- 11:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb4}`
- 11:45 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:starterho}` "Written steps left behind: the four runbooks, the six-measure table and the language packs are in Files and on this page"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two training sessions, the handover note and the final reading of the six measures against the March baseline"

### Thu, Feb 17, 2028

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`

### Fri, Feb 18, 2028

- 9:40 AM Vivian Castellano: `GET /me`
- 10:10 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/handover/accept`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 10:35 AM Bryce Holloway: `GET /me`
- 10:48 AM Bryce Holloway: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "The final invoice and the January two are all matched. Vivian asked me to pay them in the March 15 run, ahead of the net-45 date, so the project closes in th..."

### Tue, Feb 22, 2028

- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Feb 24, 2028

- 10:02 AM Yusuf Haddad: `GET /me`
- 10:08 AM Yusuf Haddad: `GET /t/{org}/projects/{project:main}/items/{item:trn1}/comments`
- 10:15 AM Yusuf Haddad: `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "The studios' quick guide now has the asset-tag line and where the Mac enrollment step lives. A new editor in Mexico City got her machine with nothing to do o..."

### Fri, Feb 25, 2028

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan: ten hours a month to read the table with Desmond, fix what the runbooks miss, and help with the two HR-system automations"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Mar 1, 2028

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/issue`

### Fri, Mar 3, 2028

- 10:12 AM Geneviève Tremblay: `GET /me`
- 10:25 AM Geneviève Tremblay: `POST /t/{org}/projects/{project:main}/items/{item:tfr}/comments` "Un courriel de Montréal ouvert depuis l'imprimante partagée revient avec l'objet en anglais. An email opened from the shared printer address in Montréal stil..." [S1:3]

### Mon, Mar 6, 2028

- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Defect fix inside the free period: language set on the Montréal shared printer's sender and a test from all three Quebec offices"

### Wed, Mar 8, 2028

- 10:26 AM Corinne Faulkner: `GET /me`
- 10:40 AM Corinne Faulkner: `POST /t/{org}/projects/{project:main}/items/{item:hf4}/comments` "The first quarterly note went to the staff councils in Mexico and Brazil in Spanish and Portuguese, signed by Harlan. Nobody asked for the monitoring to stop..."

### Wed, Mar 15, 2028

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b4}/payments`
- 10:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:b4c}/payments`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Fri, Mar 17, 2028

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What a one-person regional layer did and did not do next to a global program office"
- 11:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Mar 20, 2028

- 10:18 AM Vivian Castellano: `GET /me`
- 10:24 AM Vivian Castellano: `GET /t/{org}/projects/{project:main}/items/{item:retro}/comments`
- 10:30 AM Vivian Castellano: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "I read the note about the global notice twice. I am taking it to Ingrid's quarterly call as a rule for every region, and I am renewing the care plan for April."

### Wed, Mar 22, 2028

- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/payments`

### Fri, Mar 24, 2028

- 11:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
