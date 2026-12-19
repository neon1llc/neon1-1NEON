# CDA-E09: A small gas utility moves 54 applications out in its hosting contract's last four months, on its own purchasing lanes

Prairie Basin Gas Company (410 staff, 212,000 meters, an IT team of five), cloud devops ai, very involved, custom workflow, 2027-06-14 to 2028-02-29.

A regulated gas distributor in central Illinois loses its outsourced data center on December 31 and has an IT team of five. Pradeep runs the move to AWS alone on lanes that copy the utility's own tender and approval steps. Five unlisted applications, an exit fee, a bank that needs ten days for new addresses, a failed billing rehearsal and a cold snap push the cutover. All 54 applications move; the team then runs them.

Replay: 442 events, 430 calls; 429 native, 0 workaround, 7 gap, 6 outside 1NEON; 10 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dana Kowalczyk, Director of Information Systems and Customer Experience | admin | sponsor | In by 7 a.m. Central, leaves at 3:30 for school pickup and answers from her phone after 8 p.m. Wants one date and one risk per message. Away October 11 to 15 in Door County. |
| Rosalind Achebe, Controller | admin | finance, approver, decision_maker | 8 to 5:30 Central. Closes the books in the first six business days of each month and does not open anything else then. Signs up to $150,000; above that the board audit committee must approve first. |
| Teodoro Barrientos, Purchasing Manager | editor | procurement | 8 to 4:30 Central, answers the same day, needs a form number and a cost center on everything. Single-source buys over $50,000 need a justification memo on file before a purchase order opens. |
| Hamza Qureshi, SAP and Billing Systems Lead | editor | technical_owner, billing_systems | 7 to 4 Central, terse and exact. Off limits for changes the last three and first two business days of a month, when billing closes. Away July 19 to 23. |
| Lorraine Pfeiffer, Customer Operations Manager | editor | business_owner, customer_voice | 6:30 to 3:30 Central, mostly on the contact center floor, reads 1NEON on her phone. Heating season starts November 1 and she holds any change during a cold snap. |
| Gilberto Navarro, Infrastructure and Network Administrator | editor | infrastructure, on_call | 7:30 to 4 Central, carries the on-call phone every other week, defended the Keystone cage for nine years and says so. Away August 9 to 13. |
| Imani Brooks, Information Security and Compliance Officer | editor | security, compliance | 8 to 4:30 Central, writes in full sentences, wants evidence attached rather than described. Owns the pipeline security directive filings. |
| Wesley Thibodeaux, Gas Control Systems Analyst | editor | gas_control, stakeholder | Shift worker, 6 a.m. to 2 p.m. Central, takes changes Tuesday to Thursday only and never on a day with a pressure alarm. Reads on his phone. |
| Harold Eze, Board audit committee chair | viewer | board, audit_chair | Retired CPA. Reads the project on Sunday evenings, comments rarely and in one sentence, and calls Rosalind on Monday. Views only; he cannot change anything. |
| Neil Sandoval, Account Manager, Keystone Hosting | outside 1NEON | hosting_vendor | Replies in two to three days, faster at quarter end when he wants the renewal. Remote hands need a ticket 48 hours ahead. |
| Yvonne Tsai, Independent SAP Basis consultant | outside 1NEON | sap_basis_contractor | Part time for the utility for six years, 12 to 20 hours a week, in Tulsa. Out sick October 25 to 29. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [IDC Energy Insights, case study of Madrileña Red de Gas and Linke, analyst case study](https://d1.awsstatic.com/analyst-reports/IDC-MRG-Case-Study.pdf#page=3) (mid)
  1. "Given the relatively small size of its IT team, one of MRG's main objectives was to be able to migrate and run its core SAP workloads on the cloud"
  2. "issuing a single tender for cloud and migration services"
  3. "the project kicking off at the end of August, giving MRG only four months"
  4. "migrated more than 50 applications to the cloud in less than 100 days"
  5. "MRG replatformed its critical SAP systems from Windows to Linux"
  6. "With its datacenter hosting contract expiring at the end of 2018, time was short for MRG."
  7. "the involvement of the LOB as a full team member along with IT from the outset"
  8. "a more comfortable timeline would have enabled MRG to better plan and design the IaaS transition"
  9. "costs around 10% less to run than in the previous hosted private cloud model"
  10. "Technology was becoming a showstopper."

## Log

### Mon, Jun 14, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:38 AM Pradeep Tathineni: Dana called Friday afternoon: Keystone Hosting will not renew the Peoria cage past December 31 and the board wants every application out by then. She thinks there are about fifty. `POST /orgs` "Prairie Basin Gas Company" [S1:6]
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:20 AM Pradeep Tathineni: Before touching lanes Pradeep reads Dana's one-page purchasing policy: request, assessment, single-tender memo, three approvals, then build. He wants the board to mirror it. `GET /t/{org}`
- 10:41 AM Pradeep Tathineni: `PUT /t/{org}/workflows` [S1:2]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects` "Leave the Keystone data center: every application on AWS by December 31" [S1:3]
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/chat` "Hello all. The project is open and you are on it. Dana, please put the request in your own words as the first item. After that I will ask each of you one que..."
- 5:48 PM Dana Kowalczyk: Monday evening, Dana at the kitchen counter after dinner, phone in hand, opens the invitation. `GET /me`
- 5:51 PM Dana Kowalczyk: `GET /t/{org}/projects/{project:main}`
- 6:09 PM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items` "Keystone ends our hosting on December 31 and we have about fifty applications in that cage" [S1:10]
- 6:24 PM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "There are five of us in IT. Gil runs the servers, Hamza the SAP billing system, and I do everything else, plus two contractors who work part time. None of us..." [S1:1]

### Tue, Jun 15, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which applications do you touch in a normal week, and what breaks if each one is off for a day?"
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The application register, the Keystone contract and the last twelve invoices"
- 4:08 PM Teodoro Barrientos: Teo opens the invitation at his desk between two vendor calls. `GET /me`
- 4:11 PM Teodoro Barrientos: `POST /t/{org}/docs` "keystone-msa-2018-signed.pdf"
- 4:11 PM Teodoro Barrientos: `POST /t/{org}/docs/{doc:msa}/done?p={project:main}`
- 4:19 PM Teodoro Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Contract attached. For the record, anything single-source over $50,000 needs a justification memo on file before I can open a purchase order, and over $150,0..." [S1:2]
- 4:34 PM Teodoro Barrientos: Teo wants Keystone entered as a vendor with its contract end, notice date, exit fee and contacts, the way Purchasing keeps every supplier. Pradeep can only point him at a comment. **(gap)** The project has no vendor record; a supplier's contract end, fees and contacts live in comments and an uploaded PDF. [S1:6]

### Wed, Jun 16, 2027

- 7:44 AM Hamza Qureshi: Wednesday before his first meeting. Hamza has been told twice by Dana that Pradeep needs him. `GET /me`
- 7:52 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "SAP IS-U, ERP, BW, BusinessObjects, Solution Manager and the PI interface server, all on Windows Server 2016 with SQL Server underneath. The billing run is n..." [S1:5]
- 8:20 AM Gilberto Navarro: `GET /me`
- 8:31 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Thirty-one virtual machines on two hosts, a SAN with eleven terabytes used, and a firewall pair Keystone manages for us. Nine years of nobody having to think..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Gil, what you lose is the 24-hour hands-on help, so the runbooks will have to be better than what Keystone gave you. I will write them with you at the keyboa..."
- 3:17 PM Lorraine Pfeiffer: Lorraine reads the invitation on the contact center floor, headset still on. `GET /me` [S1:7]
- 3:26 PM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "My floor lives in four things: the customer system screens in SAP, the phone and IVR server, the outage map, and the meter-read upload page. If any of them i..." [S1:7]

### Thu, Jun 17, 2027

- 8:02 AM Imani Brooks: `GET /me`
- 8:15 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "I file the pipeline security directive evidence every year and the filing names where each system lives. A move changes those answers, so I need the new acco..."
- 9:22 AM Wesley Thibodeaux: Wes reads the invitation from the gas control room on his phone at the end of his night shift handover. `GET /me`
- 9:31 AM Wesley Thibodeaux: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "SCADA stays on site, but the historian copies pressure and flow readings to a server in the Keystone cage every minute and the nominations tool reads them ba..."
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The historian replica and nominations tool: a gas control interface that lives in the cage"
- 10:28 AM Harold Eze: Harold opens the shared project on his iPad between two board calls, ahead of the audit committee's June packet. `GET /me`
- 10:32 AM Harold Eze: `GET /t/{org}/projects/{project:main}`
- 10:47 AM Harold Eze: Harold reads the request on his iPad ahead of the audit committee's June packet and decides the question is worth asking in writing. `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Rosalind says this is on the August committee agenda. Please keep the exit plan and a rollback in writing so we can read them before we vote."
- 4:40 PM Rosalind Achebe: `GET /me`
- 4:48 PM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Harold wants the plan in writing before he votes, and I would add the cost of staying: what Keystone would charge for a short extension, and what the move co..."

### Fri, Jun 18, 2027

- 9:10 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:freq1}/comments` "Register attached below. It is 49 lines and I wrote half of it from memory in 2023. Treat it as a floor, not a list."
- 9:11 AM Dana Kowalczyk: `POST /t/{org}/docs` "application-register-2023.xlsx"
- 9:12 AM Dana Kowalczyk: `POST /t/{org}/docs/{doc:reg}/done?p={project:main}`
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff call with Dana and Rosalind, reading the contract and the register"

### Mon, Jun 21, 2027

- 8:05 AM Gilberto Navarro: Monday morning, Gil at the data center desk with the Keystone portal open on a second monitor. `GET /me`
- 8:12 AM Gilberto Navarro: `POST /t/{org}/docs` "vm-inventory-2027-06.xlsx"
- 8:13 AM Gilberto Navarro: `POST /t/{org}/docs/{doc:vms}/done?p={project:main}`
- 8:21 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:freq1}/comments` "Exported from the hypervisor, not from Dana's register: 31 machines, with the owner column filled in only where I know it. Eleven have no owner I can name."
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Thirty-one virtual machines on two hosts, eleven terabytes of SAN, and a firewall pair Keystone owns" [S1:6]

### Tue, Jun 22, 2027

- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The billing system: six SAP components on Windows Server 2016 and SQL Server" [S1:5]
- 11:30 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:sap}/comments` "Correct, with one addition: it is not only the servers. Two banks and the lockbox processor pick up and drop files by SFTP, and they each allow-list our Keys..."
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bank, lockbox and payment-card file exchange over SFTP from a fixed Keystone address"

### Wed, Jun 23, 2027

- 9:25 AM Pradeep Tathineni: Pradeep lines Gil's 31 machines up against Dana's 49-line register and the names don't match on five services that have a port open and a user. `POST /t/{org}/projects/{project:main}/items` "Five applications that run in the cage and are not in the register" [S1:4]
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:five}/comments` "Dana, Lorraine, Gil, Wes: can each of you tell me who owns the ones you recognise and who would call us first if it stopped? Do not worry about being sure. A..."
- 9:41 AM Pradeep Tathineni: Pradeep wants one table of the 54 applications with owner, wave, risk and cutover status that Dana and Hamza can filter. Each application is an item or a spreadsheet row, and the wave a label. **(gap)** An application inventory with per-row owner, wave and status does not exist; 54 rows would be 54 items or a spreadsheet kept outside the project. [S1:4]
- 3:52 PM Lorraine Pfeiffer: `GET /me`
- 3:58 PM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:five}/comments` "The meter-read upload page is mine and about 40 contractors use it daily. I did not know it was a server in a cage. If it goes down the readers drive back to..."

### Thu, Jun 24, 2027

- 7:55 AM Wesley Thibodeaux: `GET /me`
- 8:03 AM Wesley Thibodeaux: `POST /t/{org}/projects/{project:main}/items/{item:five}/comments` "The cathodic protection workbook is the corrosion group's, and it is how they prove to the regulator they read every rectifier on schedule. Do not lose the m..."
- 4:15 PM Dana Kowalczyk: Dana reads the list of five on her phone in the school pickup line and does not like what she finds. `GET /me`
- 4:22 PM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:five}/comments` "The locate-ticket importer and the leak survey database are Field Operations'. Nobody there reports to me. I will take 54 as the number and ask the field sup..." [S1:4]

### Fri, Jun 25, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monthly run cost of the applications, against Keystone's bill" [S1:9]
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours the nightly billing batch takes to finish"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Days to stand up a test environment"

### Mon, Jun 28, 2027

- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No cutover in billing close, on a first cold snap, or on a day with a pressure alarm"
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Evidence for the pipeline security directive filing is due before each wave goes live"
- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Moving the billing system from Windows to Linux changes how every batch job behaves" [S1:5]
- 10:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A bank can take weeks to approve a new address and we only learn the delay by asking"
- 11:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keystone controls the firewall rules, the tapes and the last exports, and its interest ends December 31" [S1:6]
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One part-time contractor holds most of what is known about the SAP servers" [S1:1]

### Tue, Jun 29, 2027

- 8:18 AM Imani Brooks: `GET /me`
- 8:29 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items/{item:cons2}/comments` "Accepted as written, with one addition. The filing wants the date each system's logs begin on the new side, so please start log collection in the landing zon..."
- 8:40 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items` "Every account has central logging, named admin roles and no shared logins from day one"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The bills print by 6 a.m. on every cycle day, including during the cutover week"
- 3:34 PM Neil Sandoval: Neil Sandoval answers Dana's email three days late: exit help is $185 an hour, $14,200 to return the SAN disks, and no extension past December 31. **(gap)** The exit price arrives by email and lives in Dana's inbox, outside the project's cost and risk record. [S1:6]

### Wed, Jun 30, 2027

- 9:02 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:rkey}/comments` "Neil's reply came in last night: $185 an hour for exit help and $14,200 to return the disks. Nothing past December 31 on a month-to-month basis, he says, 'be..."
- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rkey}/comments` "Thank you, Dana. I will carry the $14,200 as a cost to the utility in every option. The sold cage means there is no safety margin after the 31st, so the plan..."

### Thu, Jul 1, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Inventory match, five unlisted applications, risks and the metrics"
- 10:36 AM Pradeep Tathineni: Pradeep types the wrong hours on the 28th and catches it while checking the week against his calendar. `POST /t/{org}/projects/{project:main}/items` "Calls with Hamza, Gil, Wes, Imani and Lorraine, one at a time"
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tm3}` "Corrected from 6.5. The Imani call on the 17th was already in the kickoff entry."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two weeks in: 54 applications, not 49, and four risks that can hurt" [S1:4]
- 4:47 PM Rosalind Achebe: `GET /me`
- 4:55 PM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:u1}/comments` "At risk is the right word. I am fine with a number above $150,000 as long as it reaches Harold's committee with a stay-versus-move comparison. Close for Q2 s..."

### Tue, Jul 6, 2027

- 9:15 AM Hamza Qureshi: `GET /me`
- 9:24 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:rsap}/comments` "I counted 143 background jobs. About a third run at certain times and the schedule lives in Yvonne's notes and my head. If we copy the system without a full ..." [S1:5]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rsap}/comments` "Then a job inventory is the first task of the SAP part, Hamza, and I will ask Yvonne to export the schedule and annotate it. I will bring the list to you on ..."

### Wed, Jul 7, 2027

- 8:11 AM Gilberto Navarro: `GET /t/{org}/projects/{project:main}`
- 8:19 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:rkey}/comments` "Keystone's remote hands need a 48-hour ticket, and the one time I needed a tape restore in 2021 it took them two days to find the tape. Put a restore test in..."

### Thu, Jul 8, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Written owner and fallback contact for each of the 54 applications" [S1:7]

### Fri, Jul 9, 2027

- 3:30 PM Lorraine Pfeiffer: `POST /t/{org}/docs` "owners-and-busy-weeks.xlsx" [S1:7]
- 3:31 PM Lorraine Pfeiffer: `POST /t/{org}/docs/{doc:owners}/done?p={project:main}`
- 3:38 PM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:freq2}/comments` "I filled in everything I could for customer-facing systems and wrote the busiest weeks in red: the first cold week, the day after a billing run, and any week..." [S1:7]

### Mon, Jul 12, 2027

- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Billing job inventory with Yvonne's export, bank and lockbox terms, owners sheet"

### Tue, Jul 13, 2027

- 9:18 AM Hamza Qureshi: Hamza takes Pradeep's job list home overnight and brings back the corrections the next morning before the billing close lock. `POST /t/{org}/projects/{project:main}/items/{item:sap}/comments` "I marked 14 jobs that were wrong or retired, and 6 that you did not have. The winter one is the pressure-correction recalculation for the heating-degree bill..."

### Wed, Jul 14, 2027

- 8:22 AM Pradeep Tathineni: Teo told Pradeep on the phone that a single-tender route only works if the justification memo is on file and the options are priced against one scope. He wants both in the project. `POST /t/{org}/projects/{project:main}/move` [S1:2]
- 8:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Single-source justification memo on file with Purchasing before any purchase order opens" [S1:2]

### Thu, Jul 15, 2027

- 9:44 AM Teodoro Barrientos: `GET /me`
- 9:52 AM Teodoro Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:ssj}/comments` "Dana's reason is on the form but the cost center box is blank. I cannot file without one, and I cannot choose it. Rosalind, is this capital, or is it expense?" [S1:2]

### Fri, Jul 16, 2027

- 10:18 AM Rosalind Achebe: `GET /me`
- 10:27 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:ssj}/comments` "Split it. Landing zone, billing system copy and rehearsals build an asset: cost center 4410. Inventory, runbooks, training and the Keystone exit fee are expe..."

### Mon, Jul 19, 2027

- 8:06 AM Pradeep Tathineni: `POST /t/{org}/events` "Hamza away: family reunion in Galveston"

### Tue, Jul 20, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Lift and shift all 54 as they are, SAP stays on Windows" [S1:4]
- 10:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: All 54 in four waves, SAP replatformed to Linux, bank and gas control links rehearsed" [S1:5]
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Everything but billing now, billing to a rented Chicago cabinet for six months, then to AWS"
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Option pricing, wave plan and a stay-versus-move table"

### Wed, Jul 21, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/docs` "stay-versus-move-2027-07-21.pdf"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:svm}/done?p={project:main}`

### Thu, Jul 22, 2027

- 11:00 AM Pradeep Tathineni: Pradeep is in Peoria for the day, a two-hour walk-through of the three options with Dana, Gil and Lorraine in the small conference room, then lunch at Dana's pick.
- 3:41 PM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:oc}/comments` "I liked C in the room, a cabinet I can walk to feels safer. Then I looked at what it costs to move billing twice and I do not like it any more. B, as long as..."

### Fri, Jul 23, 2027

- 9:08 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "B is the one I will take to Rosalind and Harold. I am worried about one thing: the plan has fewer than four months of slack and the last two weeks overlap th..."
- 9:52 AM Dana Kowalczyk: `GET /t/{org}/calendar`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Dana, you are right and there is no more buffer to find. A longer run would have let me design the billing move without hurrying, but Keystone sold the cage...." [S1:8]

### Mon, Jul 26, 2027

- 8:15 AM Hamza Qureshi: `GET /me`
- 8:24 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Back from the beach. B is the only option that touches the billing system the way I would. My condition is that I keep the right to say no to a cutover on an..."
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Agreed, Hamza. A go or no-go item for each wave, with your name on the billing one, and I will not start without a yes from every named person."

### Tue, Jul 27, 2027

- 3:12 PM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "My yes depends on one change to the plan: put the customer-facing web pages and the IVR before the billing system, not after. If anything is going to fail I ..."

### Wed, Jul 28, 2027

- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "That is already how the waves run, Lorraine: wave 2 is every customer-facing page and the phone system, in October, and billing follows in November. I will p..."
- 4:44 PM Dana Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:ssj}` "Memo SSJ-14 signed by me, initialed by Rosalind July 27 and filed by Teo on the 28th under cost centers 4410 and 6120."

### Thu, Jul 29, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:2]
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Aug 3, 2027

- 4:27 PM Rosalind Achebe: `GET /me`
- 4:35 PM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "The stay-versus-move table needs one fix before it goes to Harold. It prices C's rack rent for six months but Keystone's extension row is blank, and I need t..."

### Wed, Aug 4, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/docs` "stay-versus-move-2027-08-04.pdf"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:svm2}/done?p={project:main}`

### Sun, Aug 8, 2027

- 7:40 PM Harold Eze: Sunday evening, Harold reading with the committee packet beside him. `GET /me`
- 7:44 PM Harold Eze: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 8:02 PM Harold Eze: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Two questions for the committee: what happens if the billing system will not come up on Linux by December, and who has the authority to stop the cutover? I r..."

### Mon, Aug 9, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Harold, plainly: C is the fallback. If the billing copy has not passed its rehearsal by November 5, we move those servers as they are to a rented cabinet and..."

### Tue, Aug 10, 2027

- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fallback rule: if billing has not passed rehearsal 1 by November 5, move the servers as they are to a rented cabinet"

### Wed, Aug 11, 2027

- 11:08 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:fb}/comments` "I can live with November 5. It is a Friday, which gives Hamza and me the weekend to decide before Lorraine's floor sees anything."

### Tue, Aug 17, 2027

- 9:50 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:u1}/comments` "The committee packet goes out Friday. I have B, the stay-versus-move table and the fallback rule in it. If anything here changes before the 24th, tell me by ..."

### Thu, Aug 19, 2027

- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Audit committee approves spend above $150,000 for option B on August 24"

### Tue, Aug 24, 2027

- 6:41 PM Rosalind Achebe: The committee met from 4 to 5:20. It approved B with two conditions and Harold asked for the vote to be recorded in the minutes. `PATCH /t/{org}/projects/{project:main}/items/{item:aud}` "Approved 3 to 0 with two conditions: a weekly cost report to Rosalind from the first day of AWS spend, and a written go or no-go before each wave. Harold wan..."

### Wed, Aug 25, 2027

- 9:16 AM Rosalind Achebe: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:37 AM Rosalind Achebe: `POST /t/{org}/agreement/sign`
- 9:52 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:ob}/approve` [S1:2]
- 10:20 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Signed and approved. Teo has the purchase order. Please put cost center 4410 on the deposit and the landing zone milestone, and 6120 on anything for runbooks..."
- 11:44 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`

### Thu, Aug 26, 2027

- 9:22 AM Teodoro Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "PO PBG-27-0961 is open for $164,000 against 4410 and 6120. AP pays on Fridays and rejects anything without the PO number on the invoice itself, not only in a..."
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Fri, Aug 27, 2027

- 9:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Aug 30, 2027

- 8:02 AM Pradeep Tathineni: Kickoff morning in Peoria: Dana, Gil, Hamza, Imani and Lorraine in the small conference room, the Keystone contract end date on a sticky note on the whiteboard, 123 days to go. `GET /me` [S1:3]
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wave 1"
- 8:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wave 2"
- 8:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Billing"
- 8:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wave 4"
- 8:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Rollback"
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Landing zone"
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 1: file, print and internal tools"
- 8:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 2: customer-facing systems"
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "The billing system"
- 8:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Wave 4: everything left, including gas control links"
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Landing zone as code, with logs and access reviewed"
- 8:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Wave 1 live with owners' sign-off"
- 9:18 AM Gilberto Navarro: `GET /me`
- 9:26 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:vms}/comments` "I asked Keystone for the firewall configurations and the VPN endpoint for copying. Neil says the ticket is open and he will have an answer 'this week'. I wil..."
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the accounts, network, identity and central logging from a repository"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Set up the site-to-site link back to the Keystone firewall and prove the copy speed"
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Landing zone accepted by Imani and wave 1 owners have all said yes"

### Tue, Aug 31, 2027

- 8:12 AM Dana Kowalczyk: `GET /me`
- 8:20 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:five}/comments` "Field Ops answered: the locate-ticket importer is Marguerite's, the leak survey database belongs to the three survey crews, and the fuel-card loader is Fleet..."
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}` "Due date was wrong: I typed October 8, which is the date Dana said, not the date in the option. The payment condition is October 1."

### Wed, Sep 1, 2027

- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tvpc}` "The management account, three workload accounts and the log archive are created and tagged. Single sign-on groups for Gil, Hamza and Imani are in; the log ar..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff, accounts, identity and logging design"

### Thu, Sep 2, 2027

- 8:35 AM Imani Brooks: `GET /t/{org}/projects/{project:main}/items/{item:tvpc}/comments`
- 8:51 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items/{item:tvpc}/comments` "Reviewed the role list. Three people have administrator on the production account and the pipeline filing needs it down to two named people with a break-glas..."
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tvpc}/comments` "Done, Imani. Gil and I are the two administrators, Hamza has read and billing-system rights only, and the break-glass login pages you by text on any use. I w..."

### Fri, Sep 3, 2027

- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week one: accounts are up, Keystone's tunnel is not, first AWS bill $412" [S1:3]

### Tue, Sep 7, 2027

- 9:05 AM Rosalind Achebe: `GET /me`
- 9:12 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:u2}/comments` "Got it, and thank you for sending it before I asked. I will forward the number to Harold on Sunday with the Keystone note. Books for August close Thursday, s..."

### Thu, Sep 9, 2027

- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tvpn}` "Raised to urgent. The tunnel is nine days late and every later date depends on its speed."
- 10:30 AM Neil Sandoval: Neil Sandoval finally sends Gil the tunnel details, a day after Gil's third email copied Dana, with the firewall change window set for Monday the 13th at 6 a.m.

### Mon, Sep 13, 2027

- 7:48 AM Gilberto Navarro: `GET /me`
- 8:07 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:tvpn}/comments` "Tunnel is up as of 6:20 this morning. First copy test is running at 31 MB a second, not 80. Keystone's firewall is the limit and they say a bigger license is..."
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tvpn}/comments` "31 MB a second would make the billing copy about 26 hours, which is a weekend with nothing to spare. I will ask Keystone to let me copy from the SAN side ove..."

### Tue, Sep 14, 2027

- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tvpn}/comments` "Two tunnels together reached 58 MB a second. Not 80, but the billing copy is 14 hours, which fits. Gil, please keep both tunnels until Keystone closes them."
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tvpn}`
- 1:10 PM Hamza Qureshi: `GET /me`
- 1:21 PM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:rbank}/comments` "Answers from the banks. Bank A needs a signed form and ten business days. The lockbox processor needs fifteen. Bank B wants us to send the new address and sa..."
- 2:45 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rbank}` "Updated with the answers from Hamza: the two long ones now set the earliest date."

### Wed, Sep 15, 2027

- 10:12 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items` "Landing zone accepted: role list, central logging, network diagram and the second-factor rule"

### Thu, Sep 16, 2027

- 9:35 AM Imani Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:accept1}` "Accepted. Roles are down to two administrators and a paged break-glass login, logs arrive from all four accounts, and the diagram matches what I clicked thro..."

### Fri, Sep 17, 2027

- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tvpc}`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Landing zone build, Keystone tunnels, copy-speed tests and the access review"

### Mon, Sep 20, 2027

- 8:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1 go or no-go: twelve file, print and internal applications move on Tuesday September 28" [S1:7]

### Tue, Sep 21, 2027

- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy and start the twelve wave 1 servers, run each owner's checklist and keep the cage copies off"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "File shares and the four print servers, copied first because nobody notices a quiet night"
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Intranet, wiki and timekeeping, with the owners' short checklists"
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Training records, the badge reader feed and the three remaining small ones"

### Thu, Sep 23, 2027

- 3:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sub1}`

### Fri, Sep 24, 2027

- 8:41 AM Dana Kowalczyk: Dana collects ten owners' yeses by email and in the hallway and types one line into the go or no-go. The sign-off item takes one status and one note, so who said yes and when sits in her sentence. **(gap)** A sign-off item has a single status; a named yes from each of several people cannot be recorded and timed separately. [S1:7]
- 8:50 AM Dana Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:go1}` "Yes from me and from ten of twelve owners. Safety training and the document wiki owners are on vacation until Monday; I read their lists and approve for them..."
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week four: landing zone accepted, wave 1 cleared to go, AWS bill $3,980 to date" [S1:3]

### Mon, Sep 27, 2027

- 4:08 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sub2}`

### Tue, Sep 28, 2027

- 7:10 AM Gilberto Navarro: `GET /me`
- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The drawing package will not start on AWS: its licence is tied to the old server's network card"
- 9:20 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Called the vendor. They will reissue a key for a new address in one to two business days if the request comes from the account holder, which is me. I have as..."

### Thu, Sep 30, 2027

- 3:44 PM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "New key arrived this morning and the licence server accepted it at 11:05. Engineers opened drawings on AWS at lunch. Two of them told me it feels faster."
- 3:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}` "Closed. Lesson written in the wave 2 checklist: ask each owner whether any vendor licence is tied to the server's address or card, before the copy."

### Fri, Oct 1, 2027

- 9:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tw1}` "All twelve are running on AWS, each owner checklist is ticked and the Keystone copies are stopped. All 11.2 TB on the SAN stays where it is: nothing is delet..."
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 4:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}` "Landing zone accepted September 16 and all twelve wave 1 owners signed by September 30. Invoice drafted for the first milestone."
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1}/issue`

### Mon, Oct 4, 2027

- 9:05 AM Rosalind Achebe: `GET /me`
- 9:12 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "The note on this invoice says cost center 6120. The landing zone is an asset, so it is 4410, and AP will bounce it on Friday. Please void and reissue before ..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1}/void`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1b}/issue`
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/events` "Dana away: Door County, phone off during the day"
- 11:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Give the gas control historian replica and nominations tool a fixed two-way link and a tested failover"

### Tue, Oct 5, 2027

- 8:18 AM Wesley Thibodeaux: `GET /me`
- 8:26 AM Wesley Thibodeaux: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Yes to a fixed address and a dedicated tunnel. I can only test the failover on a Wednesday morning with no gas nominations changing. October 20 or 27 and no ..."
- 1:44 PM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/approve-change`
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2 go or no-go: seventeen customer-facing applications move between October 12 and 28" [S1:7]

### Wed, Oct 6, 2027

- 3:30 PM Lorraine Pfeiffer: `PATCH /t/{org}/projects/{project:main}/items/{item:go2}` "Yes, with a condition: I get a text at 5 a.m. on every move day saying the old system is still ready to take calls back. I do not want to learn about a rollb..." [S1:7]
- 3:48 PM Pradeep Tathineni: Lorraine's condition is a 5 a.m. text on every move day saying the old system is ready to take calls back. Pradeep sets two alarms and sends it from his phone, outside the project. **(gap)** 1NEON cannot send a scheduled text or email to named people at a set time before a change.
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy and start seventeen customer-facing systems in three batches, with the phone server last"

### Thu, Oct 7, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Billing system on Linux, replayed against a month of cycles"
- 9:33 AM Pradeep Tathineni: Pradeep rereads the billing part, which starts Monday November 1, and sees on Hamza's calendar it is the first close day. The freeze list is a constraint item that nothing checks dates against. **(gap)** Freeze windows are text in a constraint; no check warns when a part, milestone or move date falls inside one.
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy the six billing components to Linux in a sandbox account and bring them up" [S1:5]
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2 plan, owner checklists, change for gas control, SAP copy runbook"

### Fri, Oct 8, 2027

- 8:55 AM Hamza Qureshi: `GET /me`
- 9:03 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:tsb}/comments` "The sandbox needs the real user master data and not the training client or Pradeep will compare nothing. I will cut a masked copy of last month's, names scra..."
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week six: wave 1 done in three days, wave 2 starts Tuesday, and AWS is at $9,640 for the month"

### Tue, Oct 12, 2027

- 7:20 AM Lorraine Pfeiffer: `GET /me`
- 7:31 AM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:tw2}/comments` "5 a.m. text arrived, thank you. Portal and outage map checked by my two leads: the login, a payment, the map zoomed on last winter's outage. All fine. I will..." [S1:7]

### Wed, Oct 13, 2027

- 12:48 PM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items` "Callers heard four minutes of silence after the phone server timer was moved to AWS"
- 1:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "My mistake, Lorraine. I moved the IVR test ahead of the written plan because the floor looked quiet, and I did not check the time source. Fixed by 1:07 and a..."
- 1:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}` "Clock source corrected, a test call placed from five phones, and the checklist now has a time-sync step before the phone server starts."

### Thu, Oct 14, 2027

- 3:33 PM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Thank you for saying it that way. I will still ask for the text every move day, and I will be in the room for the phone cutover on the 26th."

### Mon, Oct 18, 2027

- 8:08 AM Dana Kowalczyk: First morning back from Door County with 212 unread mails and a tan line. `GET /me`
- 8:14 AM Dana Kowalczyk: `GET /t/{org}/projects/{project:main}`
- 8:29 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I read this on the plane back from nowhere. I would rather hear 'I moved it early' from you than find it in a customer survey. Keep doing what you did here."

### Tue, Oct 19, 2027

- 11:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsb}` "IS-U and ERP are up on Linux in the sandbox and talking to each other. BW and BusinessObjects are loading. The job list loads 137 of 143; six read a Windows ..."
- 3:18 PM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items` "Keystone's tape restore test failed: the August full backup set will not read"

### Wed, Oct 20, 2027

- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "This is why the restore test was on the list. Gil, ask Keystone for a fresh full of the SAN and the cage's file shares, and I will copy my own to S3 over the..."
- 10:40 AM Wesley Thibodeaux: Wednesday morning in the gas control room: Wes runs the failover test on the dedicated tunnel while a second analyst watches the nominations screen. `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Failover tested from 9:10 to 9:40. The replica fell behind for 71 seconds and caught up on its own. No gaps in the daily report. Imani has the log."

### Thu, Oct 21, 2027

- 9:12 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Filed against the directive's change record. For the next one, send me the failover log in the same message as the request, because I had to ask Wes for it."

### Fri, Oct 22, 2027

- 8:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1b}/payments`
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsb}` "All six components are up on Linux and the 143 jobs are loaded. The masked month of cycles starts replaying on Monday."

### Sun, Oct 24, 2027

- 5:06 PM Yvonne Tsai: Yvonne Tsai emails Hamza Sunday evening from Tulsa: a stomach flu, doctor says through Friday, no laptop. Hamza forwards it to Pradeep before he sleeps.

### Mon, Oct 25, 2027

- 8:20 AM Hamza Qureshi: `GET /me`
- 8:26 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:ryv}/comments` "Yvonne is out until the 29th. The replay plan has her checking the first week of cycles against her notes. I can read the notes but I cannot read her mind, a..."
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ryv}/comments` "The risk is now an event. We run the replay with Hamza as the eyes this week, I write down every difference, and Yvonne reads the list from her bed on Friday..."
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/events` "Yvonne Tsai out sick, no SAP Basis cover"

### Tue, Oct 26, 2027

- 12:15 PM Lorraine Pfeiffer: Phone and IVR cutover on the contact center floor, Lorraine on the headset with the customer service leads watching the first twenty calls. `POST /t/{org}/projects/{project:main}/items/{item:tw2}/comments` "Phone server and the meter-read page are up. First 31 calls were clean and the first reader upload came in at 2:40 from a truck in Canton. My leads are happy..."

### Wed, Oct 27, 2027

- 3:42 PM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:rsap}/comments` "Replay of the first week: 50,486 bills, 50,444 match to the cent. The 42 that differ all print a customer name with an accent wrong, a code page setting on t..." [S1:5]

### Thu, Oct 28, 2027

- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rsap}/comments` "The line is a locale of en_US.ISO-8859-1 on the print host where the cage had Windows-1252. Changed to UTF-8 with the font map from the cage and reprinted th..."
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tw2}` "All seventeen customer-facing systems are on AWS with owner checklists ticked. The cage copies are stopped and kept for the rollback window."

### Fri, Oct 29, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Business-critical availability, measured from the outside every minute"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2 batches, IVR incident, tape restore request, billing sandbox copy and replay"
- 3:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week nine: 29 of 54 applications are out of the cage and the billing replay is nearly clean" [S1:4]

### Tue, Nov 2, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 1 go or no-go: copy the cage's billing servers to Linux and compare every total, Wednesday and Thursday" [S1:5]

### Wed, Nov 3, 2027

- 8:08 AM Hamza Qureshi: The first morning after close, Hamza at his desk with both estates open side by side, a thermos of coffee, and the paper timing sheet Pradeep made him print. `GET /me`
- 8:21 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:go3}/comments` "Starting the clock at 9:00. I want the log of every step with a time next to it, and I want to see the order the services start in before I believe it works."

### Thu, Nov 4, 2027

- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 1: final sync, start order and month-of-bills comparison took 13 hours 47 minutes"

### Fri, Nov 5, 2027

- 9:30 AM Hamza Qureshi: `PATCH /t/{org}/projects/{project:main}/items/{item:go3}` "Yes for rehearsal 1. I would be lying if I said I trusted the winter jobs, which were not in it. I want a second rehearsal that forces the November 15 date b..."
- 11:48 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:fb}/comments` "Recording it as the rule says: rehearsal 1 passed on November 4, so the fallback is not taken and we stay on option B. No cabinet, no second move. Hamza and ..."
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 1 runs, comparison scripts and Hamza's start-order notes"

### Sun, Nov 7, 2027

- 7:08 PM Harold Eze: Sunday evening, Harold reads the weekly cost report and the rehearsal note on the first night of standard time. `GET /me`
- 7:12 PM Harold Eze: `GET /t/{org}/projects/{project:main}/items/{item:chk1}/comments`
- 7:26 PM Harold Eze: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "Good. A test that was timed and compared is what I asked for in August. I will tell the committee the fallback was not needed, and that the winter jobs get t..."

### Tue, Nov 9, 2027

- 8:41 AM Hamza Qureshi: `GET /me`
- 8:53 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:rbank}/comments` "Bank A and Bank B have both approved the AWS address. The lockbox processor never did: they rejected our form September 30 because the signer's title did not..."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rbank}/comments` "I should have asked for a confirmation from each bank, not a promise. Hamza, resubmit with Rosalind's signature today. If the lockbox needs fifteen business ..."
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Wed, Nov 10, 2027

- 9:44 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:rbank}/comments` "Form signed and scanned back to Hamza at 9:15. The processor's rep says they will 'try' for ten days. Please do not plan on try."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`

### Fri, Nov 12, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keep a relay server in the cage for the lockbox until its approval lands, and rehearse it"
- 3:05 PM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:cr2}/approve-change`
- 4:40 PM Hamza Qureshi: Friday evening: Hamza stays late to start rehearsal 2 with the system date forced to November 15 so the winter jobs run. `POST /t/{org}/projects/{project:main}/items/{item:go3}/comments` "Rehearsal 2 started at 5:30 with the date forced. First of the winter jobs fires at midnight. I am going home to see my daughter's recital and will read the ..."

### Sat, Nov 13, 2027

- 9:18 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items` "Winter pressure-correction job reads every factor as zero on Linux and would undercharge the east district"
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "This is the job that would have gone out wrong for a week before anyone saw it. I am stripping the carriage returns in the load step and adding a check that ..."
- 2:12 PM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Job reran on the fixed loader: totals for the east district match the cage to the cent, and the zero check fires if I feed it the old file. I would still lik..."

### Sun, Nov 14, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 2: full run with winter jobs forced, 143 jobs and 212,004 bills match the cage"
- 4:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}` "Fixed in the loader and covered by the zero check. Retested in rehearsal 2. Added to Hamza's job inventory as the winter job with a known failure mode."

### Mon, Nov 15, 2027

- 8:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearsal 2 weekend, loader fix, relay build, bank timing for the lockbox"

### Tue, Nov 16, 2027

- 7:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover go or no-go: billing system moves Friday evening November 19, first AWS print Monday the 22nd" [S1:7]

### Wed, Nov 17, 2027

- 7:40 AM Lorraine Pfeiffer: `GET /me`
- 7:52 AM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "The forecast moved: first hard freeze is now Saturday night. Gas demand jumps Sunday and every customer who cannot read their bill rings Monday. I do not wan..."
- 9:08 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "If we slip, the next clean window is December 3, which is two days into the next close and one week from Keystone's last power-off. I will not do billing in ..."
- 10:30 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "I will make the call tomorrow morning. A longer plan would have let us choose a warm week, and we do not have one. Lorraine, tell me what you need on Monday ..." [S1:8]
- 1:44 PM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Eight extra agents on the early shift Monday, bill-question scripts printed, and a text from Pradeep at 6 a.m. when the print is done. If those three happen,..."

### Thu, Nov 18, 2027

- 7:12 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Last hour to stop is Sunday 2 p.m. After that the Monday print window cannot be met from the cage either. Yes from me, with my right to call it off at 2 p.m...." [S1:3]
- 8:05 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Yes. The filing now names the Linux hosts, the log account holds the rehearsal evidence, and the relay is listed as a temporary system with a removal date of..."
- 9:20 AM Dana Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:go4}` "Go. Friday 6 p.m. freeze, Saturday sync and flip, Sunday checks, Hamza's stop at 2 p.m. Sunday, Monday print at 6. Lorraine's three conditions are in; Pradee..."
- 10:02 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:vms}/comments` "Keystone remote hands ticket is in for Saturday 6 a.m. to 2 p.m. and I also asked for the phone number of whoever is on. Neil says the technician is the same..."

### Fri, Nov 19, 2027

- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "The cutover starts at 6 p.m. tonight. Billing is frozen at the end of today's last cycle, the cage servers stay on for the rollback until Sunday 2 p.m., and ..."
- 4:50 PM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Today's last cycle finished at 4:12 p.m. and I have stopped the scheduler on the cage servers. They are frozen. Nobody log in to the billing system until Pra..."

### Sat, Nov 20, 2027

- 7:15 AM Pradeep Tathineni: Saturday, 7:15 a.m. in the Peoria cage with Gil and a Keystone technician in a fleece, final sync running in a terminal that nobody touches for eight hours. `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Final sync started at 7:10. First checkpoint at 9:30: 41 percent, running at 57 MB a second. I will post again at the next one."
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Sync finished at 3:05 p.m., six components up on Linux by 4:20, jobs loaded at 4:44. The test bill comparison runs overnight and I will read it at 6 a.m. Loc..."

### Sun, Nov 21, 2027

- 7:42 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Overnight comparison: 212,004 of 212,004 match, winter jobs included. I walked the batch plan for Monday line by line. I do not see a reason to call it off a..."
- 2:06 PM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Two minutes past my deadline and the batch plan reads clean again. I am not calling it off, and the weekend's work stays in place."

### Mon, Nov 22, 2027

- 5:52 AM Pradeep Tathineni: Monday morning, Pradeep awake since 3 a.m., on the couch in the Peoria hotel suite with the batch log up and a text to Lorraine ready to send. `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "First production batch on AWS started at 12:30 and finished at 4:02 a.m. Bills printed at 5:41. Nine of 10,096 sent to the exceptions queue, same as an avera..."
- 7:20 AM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Floor open at 7. Call volume is up 31 percent for the freeze, nothing about the bills. My eight extras took the worst of it and I sent half of them home at n..."
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mbatch}`

### Tue, Nov 23, 2027

- 8:48 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items` "Lockbox payments from Monday did not post: the relay held the file for a day"
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc5}/comments` "My relay timing, and I tested it for the file reaching AWS but not for when. The job now polls every five minutes during the processor's drop window. I will ..."

### Wed, Nov 24, 2027

- 9:50 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:inc5}/comments` "I checked the 1,184 against the lockbox report and none of them were charged a late fee. Three customers called about a disconnect notice that was held back ..."
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc5}` "Five-minute polling is live and Tuesday's and Wednesday's files posted within 20 minutes of arrival. Rosalind has the list and the three accounts are corrected."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/issue`
- 1:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week thirteen: the billing system is on AWS and the first week's bills were on time" [S1:3]

### Mon, Nov 29, 2027

- 8:36 AM Dana Kowalczyk: `GET /me`
- 8:41 AM Dana Kowalczyk: `GET /t/{org}`
- 8:58 AM Dana Kowalczyk: Teo asks Dana that the Keystone return be its own lane, because Purchasing closes a vendor only on a written end-of-contract notice, not on a finished task. Dana adds it herself. `PUT /t/{org}/workflows`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 4 go or no-go: nineteen applications including the gas control replica move December 1 to 3"
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the nineteen wave 4 applications: GIS, document store, field tools, the five unlisted ones and the gas control replica"

### Tue, Nov 30, 2027

- 3:20 PM Dana Kowalczyk: `PATCH /t/{org}/projects/{project:main}/items/{item:go5}` "Go. The five owners from Field Ops all said yes in writing, one of them from his truck. Wes wants Wednesday morning for the replica."

### Wed, Dec 1, 2027

- 7:08 AM Wesley Thibodeaux: `GET /me`
- 7:15 AM Wesley Thibodeaux: `POST /t/{org}/projects/{project:main}/items/{item:tw4}/comments` "Pressure alarm on the east loop since 4:30 this morning. Not today. I will take Thursday the 2nd from 6 to 9 and if the alarm is still up I will tell you by ..."
- 9:42 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:rbank}/comments` "Lockbox processor confirmed in writing at 9:40: the AWS address is on their list as of this morning. Their rep apologised for the September email. I am switc..."

### Thu, Dec 2, 2027

- 6:25 AM Wesley Thibodeaux: `POST /t/{org}/projects/{project:main}/items/{item:tw4}/comments` "Alarm cleared at 11 last night. Replica move runs 6:15 to 7:40 with me in the control room, nominations tool checked at 8. I am the one on the phone if anyth..."
- 8:55 AM Wesley Thibodeaux: `POST /t/{org}/projects/{project:main}/items/{item:tw4}/comments` "Done. Replica caught up in 38 seconds, the nominations tool read the 8 a.m. values correctly, and the daily pipeline report ran at 9 with no gaps. First move..."
- 1:30 PM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items` "Locate tickets from the one-call center stopped arriving after the importer moved"
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc6}/comments` "I moved the importer without asking its owner what address the sender trusts. That is on my checklist now. The relay in the cage forwards the tickets to AWS ..."

### Fri, Dec 3, 2027

- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tw4}` "All nineteen are on AWS with owners' checklists ticked. The relay stays for the one-call center until the state approves the new address; it no longer carrie..."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 4 batches, lockbox switch, one-call incident, relay changes"
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week fourteen: all 54 applications are on AWS, 94 days after kickoff" [S1:4]

### Mon, Dec 6, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keystone exit assistance and disk return fee"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Take a verified export of every disk, database and share before Keystone returns the SAN"

### Tue, Dec 7, 2027

- 8:12 AM Gilberto Navarro: `GET /me`
- 8:20 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:texp}/comments` "I did the file-share restore myself this morning from S3 and it was faster than any Keystone tape I have ever asked for. I did not expect to say that and I w..."

### Wed, Dec 8, 2027

- 10:44 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:inc6}/comments` "The state one-call center confirmed the new address this morning at 10:15, five business days as quoted. Marguerite tested with a dummy ticket and it arrived..."
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc6}` "New address live and the relay no longer sees any traffic. It is scheduled to be shut down Friday with the cage."

### Thu, Dec 9, 2027

- 9:05 AM Imani Brooks: `GET /me`
- 9:14 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items` "Directive filing updated with every system's location, relay removal date and log starts"

### Fri, Dec 10, 2027

- 3:35 PM Gilberto Navarro: `PATCH /t/{org}/projects/{project:main}/items/{item:texp}` "Exports verified: 11.2 TB in S3, the second copy in the separate account, one restore per system tested. I am comfortable with Keystone taking the disks."
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Exports, restore tests, exit paperwork with Keystone, the filing evidence"

### Mon, Dec 13, 2027

- 9:20 AM Hamza Qureshi: `GET /me`
- 9:29 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items` "Three scheduled reports from BusinessObjects did not arrive Monday morning"
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc7}/comments` "A setting I did not find in the copy because it was in a file on the old mail host and not in the system. I have repointed it to the new mail service, resent..."
- 3:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc7}/comments` "The search found two more: a test alert address in the PI server and a fax gateway nobody uses. Both changed. Hamza, please tell me if a report arrives late ..."

### Tue, Dec 14, 2027

- 8:30 AM Hamza Qureshi: `PATCH /t/{org}/projects/{project:main}/items/{item:inc7}` "Tuesday's reports arrived at 6:02. Closing it."
- 10:15 AM Imani Brooks: `PATCH /t/{org}/projects/{project:main}/items/{item:fil}` "Signed. The filing and the change record are submitted, with the relay's removal on December 17 and log start dates for all four accounts."

### Wed, Dec 15, 2027

- 8:08 AM Rosalind Achebe: `GET /me`
- 8:18 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:pkey}/comments` "Keystone's invoice for the return and exit help came to $15,865: the $14,200 fee and nine hours at $185. I am paying it Friday on 6120, and I would like to s..."
- 9:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pkey}`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One-year compute savings commitment for the billing hosts and the web tier" [S1:9]

### Thu, Dec 16, 2027

- 8:44 AM Gilberto Navarro: `PATCH /t/{org}/projects/{project:main}/items/{item:psav}` "Bought by Gil from the management account after Rosalind's okay. The price came out $60 under the estimate."

### Fri, Dec 17, 2027

- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/payments`
- 11:50 AM Gilberto Navarro: Friday, 11:50 a.m. in the cage: Gil watches the Keystone technician shut down the last host and pull the labelled drives while Neil stands in the doorway with a clipboard. `POST /t/{org}/projects/{project:main}/items/{item:vms}/comments` "All 31 machines powered off at 11:48 and the relay with them. The firewall pair stays up until the 30th, the racks are empty by Tuesday. It was quiet in a wa..." [S1:6]
- 12:05 PM Neil Sandoval: Neil Sandoval hands Gil the drive return receipt and says the certificate of destruction follows in 30 days, then asks whether Prairie Basin will consider a colocation for its next system.
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week sixteen: the cage is dark, the file in S3 is verified, and the December bill is on track" [S1:6]

### Mon, Dec 20, 2027

- 9:12 AM Lorraine Pfeiffer: `GET /me`
- 9:20 AM Lorraine Pfeiffer: `POST /t/{org}/projects/{project:main}/items/{item:u8}/comments` "The floor has not said the word Keystone in a month. The phones, the screens and the outage map are faster than they have been all year, and three of my lead..."

### Tue, Dec 21, 2027

- 8:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Dec 23, 2027

- 10:02 AM Dana Kowalczyk: Last working day before the holiday week; Dana tells the team to go home early and posts from her car before she leaves. `POST /t/{org}/projects/{project:main}/items/{item:u8}/comments` "Closing out my year here. Thank you to Gil and Hamza in particular, who gave up evenings I know they did not have. I am off until January 3 and Gil has the o..."

### Tue, Dec 28, 2027

- 7:10 AM Gilberto Navarro: Monday night's disk alert woke Gil at home; he worked the disk-full page in the runbook without calling anyone, then wrote it up first thing Tuesday. `POST /t/{org}/projects/{project:main}/items` "The BusinessObjects log volume hit 94 percent overnight and paged Gil" [S1:1]
- 8:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc8}/comments` "Debug logging was my change and I should have turned it off with the fix. Gil, the disk page worked as written, including the part you said you doubted. I di..."
- 8:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc8}` "Volume resized, debug logging off in both components, alert threshold set to 80 percent with a page at 90."

### Thu, Dec 30, 2027

- 11:25 AM Neil Sandoval: Thursday: Neil Sandoval signs the cage hand-back sheet with Gil at the door; the firewall pair is unplugged, and the contract end is stamped for December 31. [S1:6]
- 12:02 PM Gilberto Navarro: `POST /t/{org}/docs` "keystone-handback-signed-2027-12-30.pdf"
- 12:02 PM Gilberto Navarro: `POST /t/{org}/docs/{doc:hand}/done?p={project:main}`
- 12:15 PM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:vms}/comments` "Hand-back sheet signed and scanned: 31 machines, 4 appliances, nine tapes, two rack keys, the firewall pair. Contract ends tomorrow. Teo can close the vendor..."
- 2:48 PM Teodoro Barrientos: `GET /me`
- 2:55 PM Teodoro Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:pkey}/comments` "Vendor record for Keystone set to terminate on the 31st with the signed hand-back and the paid exit invoice attached. I need the certificate of destruction w..."
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/events` "Keystone certificate of destruction due; Teo closes the vendor file"

### Mon, Jan 3, 2028

- 8:10 AM Pradeep Tathineni: First Monday of the year, snow on the Peoria roads; Pradeep works from his desk and reads the Saturday night billing log before anyone else is in. `GET /me`
- 8:18 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` "December is in and it is 9.1 percent under Keystone, not 10. The commitment started on the 16th, so January should fall under." [S1:9]
- 10:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mav}`
- 11:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mbatch}`

### Tue, Jan 4, 2028

- 7:06 AM Hamza Qureshi: `GET /me`
- 7:15 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:mbatch}/comments` "December close ran clean on Linux: last cycle done at 3:41 a.m. on the 31st, the bank and lockbox files posted by noon, and year-end totals match the cage's ..."

### Wed, Jan 5, 2028

- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "December stabilization, Keystone hand-back, savings commitment and the weekly reports"

### Mon, Jan 10, 2028

- 8:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Billing batch failed overnight: who looks, the restart order for the six components and when to call the print vendor" [S1:1]
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restore a server or a share from the S3 snapshots, and prove the restore worked" [S1:1]
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add or change a bank, lockbox or one-call address on an allow-list without breaking a posting day"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quarterly access review and the directive filing: pull the role list, the log gaps and the temporary systems"
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gil and Hamza drive: a restore, a failed batch rerun and an access review while Pradeep stays silent"

### Tue, Jan 11, 2028

- 9:05 AM Gilberto Navarro: Tuesday morning in the Peoria server room that is now only a closet; Gil has the runbook open and his hands on his own keyboard. `GET /me`
- 9:12 AM Gilberto Navarro: `GET /t/{org}/projects/{project:main}/items/{item:rb2}/comments`
- 11:48 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:rb2}/comments` "First try I restored last Thursday's snapshot instead of Monday's because two had the same tag. I noticed at the checksum step, not before. Step 3 needs the ..."
- 12:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb2}` "Gil's first one. Find the snapshot by tag and by date, because two can share a tag. Restore into the recovery account, mount, compare file counts and checksu..."

### Wed, Jan 12, 2028

- 8:00 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "Ran the failed-batch drill alone with Pradeep on mute. I restarted the components in the order on the page and it worked, but step 5 says wait for the PI que..."
- 9:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb1}` "Written with Hamza at the keyboard in the sandbox. Check the scheduler log, find the failed job, rerun from the last good step, restart in the order IS-U, ER..."

### Thu, Jan 13, 2028

- 3:08 PM Imani Brooks: `GET /me`
- 3:16 PM Imani Brooks: `POST /t/{org}/projects/{project:main}/items/{item:rb4}/comments` "I read the access review page against what I actually do in the spring. It does not say who approves removing someone who left the company. Add Hamza's super..."

### Fri, Jan 14, 2028

- 8:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb4}` "For Imani. Export who has what in each account, flag anyone without a second factor, list every system marked temporary and its removal date, and attach the ..."

### Tue, Jan 18, 2028

- 8:30 AM Gilberto Navarro: The Tuesday after the holiday weekend. Gil leads the access review with Imani watching and Pradeep in the room with his laptop closed. `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "Ran the review for the production and log accounts. Found one old contractor login that still had read access and Imani had me disable it with the department..."
- 10:55 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "He ran it and I stayed quiet for the full two hours, which is a first for me. The review is the one I will do in April myself, with the page, not with Pradeep."
- 11:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trn1}`

### Wed, Jan 19, 2028

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gil restores a server from snapshot without help, and Hamza reruns a failed batch with Pradeep silent"
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Imani's directive filing is built from the log account and the access review, not from a screenshot"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rosalind reads the monthly cost report and the savings commitment page without Pradeep"

### Fri, Jan 21, 2028

- 2:36 PM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:hf1}/comments` "Gil's restore on the 18th and my batch rerun on the 12th both went from the page, no calls. I ran the rerun again on the 20th for fun and it took 31 minutes."

### Mon, Jan 24, 2028

- 8:05 AM Rosalind Achebe: `GET /me`
- 8:12 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:hf3}/comments` "The January report format works for me except I need the commitment's remaining term on the same line as its cost. Hamza says he can add it. Please tell me w..."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:hf3}/comments` "Gil edits the report; it lives in the management account's cost tags and prints from one saved query. I will walk him through adding the remaining-term colum..."

### Wed, Jan 26, 2028

- 1:45 PM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:hf3}/comments` "Added the remaining-term column and ran the January report early against the partial month. It matches the cost explorer within $40. I will rerun it on Febru..."

### Fri, Jan 28, 2028

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbooks with Gil, Hamza, Imani and Rosalind; three training sessions; the January report"

### Mon, Jan 31, 2028

- 8:20 AM Hamza Qureshi: Last business day of January: billing close with Pradeep deliberately not on any call. Hamza runs the month-end cycle from the page and posts at each step. `POST /t/{org}/projects/{project:main}/items/{item:hf1}/comments` "Month-end cycle started 11:50 last night, finished 3:22 a.m. No failed jobs, 10,311 bills out at 5:48. I did not look at my phone for Pradeep's name once." [S1:1]
- 10:45 AM Dana Kowalczyk: `GET /me`
- 10:52 AM Dana Kowalczyk: `POST /t/{org}/projects/{project:main}/items/{item:hf1}/comments` "I was in the room for Gil's restore and read Hamza's month-end log. Both were run by them, from the page, and I am happy to say so on the record."
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf1}`

### Tue, Feb 1, 2028

- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` [S1:9]
- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:chg2}/issue`

### Wed, Feb 2, 2028

- 8:30 AM Imani Brooks: `POST /t/{org}/projects/{project:main}/items/{item:hf2}/comments` "I built the January evidence list from the log account exports myself on the 28th. It matches what Pradeep produced in December and took me 90 minutes."
- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf2}`
- 9:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ha1}` "AWS accounts belong to Prairie Basin's own organization, with the management account owned by Rosalind's group and not by neon1."
- 9:34 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ha2}` "Gil and Hamza hold the administrator and billing roles; the break-glass login pages Imani."
- 9:51 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:51 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ha3}` "Runbooks, the network diagram, the job inventory and the wave history are in the project and walked through in three sessions."
- 10:08 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ha4}` "Gil, Hamza, Imani and Rosalind each ran their own part in January; Lorraine's leads were shown the status page."
- 10:27 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:27 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ha5}` "Keystone's cage is empty and its contract ended; the relay, both tunnels and the last stopped cage copies are gone, and the exports sit in S3 for 90 days."
- 10:46 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ha6}` "Pradeep's role is read-only with a request to elevate that pages Gil; it is removed on February 29 with the care period."
- 10:48 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:hf3}/accept`

### Thu, Feb 3, 2028

- 8:12 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:7]
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gil and Hamza run the estate; Pradeep answers questions here through February 29"

### Mon, Feb 7, 2028

- 9:15 AM Neil Sandoval: Neil Sandoval emails the certificate of destruction a week late with an apology and a line about a colocation offer; Gil forwards it to Teo.
- 2:42 PM Teodoro Barrientos: `GET /me`
- 2:49 PM Teodoro Barrientos: `POST /t/{org}/projects/{project:main}/items/{item:pkey}/comments` "Certificate of destruction received and filed with the hand-back and the paid invoice. Keystone's vendor file is closed. I would like the exit fee and the da..."

### Wed, Feb 9, 2028

- 9:36 AM Hamza Qureshi: `GET /me`
- 9:42 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items` "The meter-exception report cuts off the last six hours of each day"
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc9}/comments` "Another one the replay could not catch because it compared bills, not reports. Set the report server's zone to Central, reran the last three days and sent Fi..."
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Meter-exception report time zone defect: diagnosis, fix and three days of reruns"
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc9}`

### Mon, Feb 14, 2028

- 10:22 AM Rosalind Achebe: `GET /me`
- 10:30 AM Rosalind Achebe: `POST /t/{org}/projects/{project:main}/items/{item:u8}/comments` "I will pay the final invoice and the relay invoice Friday the 18th on the two cost centers as written. Harold asked me to confirm that the number reported to..."

### Fri, Feb 18, 2028

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:chg2}/payments`

### Tue, Feb 22, 2028

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What I would keep and what I would change after six months on site, 54 applications and one rented cage" [S1:8]

### Thu, Feb 24, 2028

- 9:08 AM Gilberto Navarro: `POST /t/{org}/projects/{project:main}/items/{item:car1}/comments` "Month-end load test from the runbook ran Tuesday night with me on the console. Everything scaled and nothing paged. I only asked Pradeep one question the who..."

### Tue, Feb 29, 2028

- 9:20 AM Hamza Qureshi: `POST /t/{org}/projects/{project:main}/items/{item:car1}/comments` "February month end ran clean, 3:18 a.m., bills out at 5:46. Nothing to report, which is what I wanted to be able to write."
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:car1}`
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
