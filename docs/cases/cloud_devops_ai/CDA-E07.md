# CDA-E07: Five hospital organizations get an alternate production environment on AWS before their shared record goes live

Northfork Regional Health Partnership (4,100 staff, five hospitals and nine clinics across 14 sites in western Wisconsin), cloud devops ai, very involved, established workflow, 2027-02-02 to 2028-01-21.

A regional health partnership is about to move five hospitals and nine clinics onto one shared patient record, and its vendor requires a tested alternate production environment first. The board rejects a second data center. Pradeep builds the AWS side alone for a fixed fee while the vendor, the carrier, the hospital network team and clinical staff play their parts. Two disaster tests fail before the third passes, a vendor rekey stalls replication, and a cutover falls on the night the clocks go back.

Replay: 650 events, 617 calls; 601 native, 3 workaround, 13 gap, 33 outside 1NEON; 87 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Gwendolyn Marsh, Chief Digital Officer | admin | sponsor, decision_maker | In by 7:15 Central, back-to-back until 4, answers 1NEON from her phone between meetings and again after 8 p.m. Wants dates and decisions, not options. Signs up to $75,000; above that the CFO signs. Away August 9 to 13 and November 24 to 26. |
| Rutger Halvorsen, Chief Financial Officer | admin | decision_maker, finance | In the office Monday to Thursday, 8 to 5, reads 1NEON once a day. Capital over $75,000 goes to the board capital committee first (next meeting March 18). Fiscal year ends June 30. |
| Tomasz Nowakowski, Director of Regional Infrastructure | editor | tech_contact, stakeholder | Runs the Eau Claire hub data center, 7 to 4 plus the pager. Long technical messages, argues for what he built, then changes his mind in writing. Away June 21 to 25 on a fishing trip in Ontario. |
| Lucinda Reyes, Chief Privacy and Security Officer | editor | security, approver | Tuesday to Thursday on site, Monday and Friday from home. Formal, short, needs every control and exception in writing before she signs. |
| Darnell Whitfield, Network Manager | editor | network, stakeholder | 6 a.m. to 2:30 p.m., changes only in the Saturday 10 p.m. to 4 a.m. window. Writes in lists, knows every carrier tech by first name. |
| Ingrid Solheim, Clinical Informatics Lead, RN | editor | clinical_lead, tester | Hospital floor Monday to Wednesday, office Thursday and Friday, reads 1NEON on her phone at breaks. Short sentences, speaks for the nurses and the downtime binders. |
| Odell Prewitt, Service Desk Manager | viewer | support, stakeholder | Runs the 24 hour service desk, in 6 a.m. to 3 p.m., blunt, wants one page a tier 1 agent can follow at 3 a.m. |
| Marcus Delacroix, Senior Financial Analyst, Accounts Payable | viewer | finance | Monday to Friday 8 to 4:30, pays by ACH on the 15th and last business day, needs a PO number and capital project code on every invoice. |
| Hal Brennerman, Implementation Manager, Meridian Clinical Systems | outside 1NEON | vendor | The vendor of the shared patient record. Replies by email in a day, owns the go-live calendar, bills schedule changes. |
| Sunil Venkataraman, Hosting Engineer, Meridian Clinical Systems | outside 1NEON | vendor | Builds the replication from Meridian's data center to the standby. Works Madison hours and answers by phone. |
| Reggie Thurmond, Enterprise Account Executive, Pinnacle Lakes Telecom | outside 1NEON | vendor | The carrier. Promises dates by email and misses them by weeks. |
| Noor Haddad, Solutions Architect, AWS healthcare team | outside 1NEON | vendor | Reviews the design on two calls, answers questions by email within a day. |
| Joyce Lindqvist, External HIPAA assessor, Lindqvist Risk Advisory | outside 1NEON | auditor | Reviews evidence for the partnership's annual risk analysis; visits on request. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [AWS (Central East Healthcare case study), provider case study](https://aws.amazon.com/solutions/case-studies/cehc-case-study/) (large)
  1. "A regional partnership of seven acute care hospital organizations located in Central East Ontario"
  2. "serves over 1.5 million patients"
  3. "under an aggressive timeframe of 9 months"
  4. "AWS hosted the alternate production/DR environment"
  5. "CEHC went live in December 2021, after completing three successful tests on AWS."
  6. "Security was paramount on the project, irrespective of cost."
  7. "In the event of a disaster, the environment in AWS scales up to support the full region."
  8. "CEHC operates less equipment in the disaster recovery environment versus the primary data center."
  9. "Building in the cloud translated to a significant cost savings, estimated at more than $10 million over 10 years."

## Log

### Tue, Feb 2, 2027

- 9:22 AM Gwendolyn Marsh: Gwendolyn emails neon1 from the board packet: Meridian wants a tested alternate environment 30 days before the October 16 go-live, and the second data center was priced at $1.26 million a year. [S1:3]
- 10:48 AM Pradeep Tathineni: `GET /me`
- 11:31 AM Pradeep Tathineni: A 40-minute call with Gwendolyn and Tomasz settles that this is a nine-month build with dates fixed by someone else's go-live, not a quote for an assessment. `POST /orgs` "Northfork Regional Health Partnership"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects` "Alternate production for the shared patient record, on AWS"
- 12:09 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 12:21 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hello all. I set up the page and added you. Gwendolyn, please put the request in your own words on the project. Tomasz, Darnell, Ingrid and Odell, I will ask..."
- 5:41 PM Gwendolyn Marsh: `GET /me`
- 5:44 PM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 8:01 PM Gwendolyn Marsh: `GET /me`
- 8:07 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items` "The shared record cannot go live until we can run it from somewhere other than Eau Claire" [S1:1]
- 8:19 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Background in one line each. About 640,000 patients use these 14 sites, and today four of the five hospitals run different records, so a patient who moves be..." [S1:2]

### Wed, Feb 3, 2027

- 7:25 AM Tomasz Nowakowski: `GET /me`
- 7:41 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "For the record, I priced a second room at the Chippewa Valley annex because I can touch it. Rack space, generator share and two cross-connects were $410,000 ..." [S1:8]
- 9:14 AM Lucinda Reyes: `GET /me` [S1:6]
- 9:33 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Three conditions before I support any cloud placement of patient data. A signed business associate agreement with the cloud provider, encryption with keys we..." [S1:6]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Feb 4, 2027

- 7:12 AM Darnell Whitfield: `GET /me`
- 7:30 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Network reality: 14 sites, 9 on one carrier and 5 on another. Eau Claire, Menomonie and Rice Lake have 10 gig fiber to the hub. Washburn is a 1 gig microwave..."
- 8:05 AM Ingrid Solheim: `GET /me`
- 8:22 AM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "On downtime the nurses go to the binder. Paper MAR, paper orders, a printout of the census from 2 a.m. Last time Red Cedar was down 9 hours and the med pass ..."
- 9:40 AM Odell Prewitt: `GET /me`
- 9:52 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "My desk takes the call when it goes down. Today it is a laminated card and Tomasz's cell. If there is a failover button I need to know who is allowed to pres..."
- 2:10 PM Rutger Halvorsen: `GET /me`
- 2:26 PM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I will say it so nobody has to guess. Anything over $75,000 goes to the capital committee on March 18 with a written comparison to the second data center. Af..." [S1:9]

### Fri, Feb 5, 2027

- 8:48 AM Marcus Delacroix: `GET /me`
- 9:03 AM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "For the vendor file: every invoice needs capital project code NF-CAP-2027-06 and a PO number. Neon1 will not have a PO until the committee approves, so pleas..."

### Mon, Feb 8, 2027

- 10:04 AM Pradeep Tathineni: `GET /me`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What happens in the first hour of a long outage today, and who decides what?"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which of the 14 sites can reach the hub, the carrier and the internet, and by what path?"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Last year's HIPAA risk analysis, security policies and a business associate agreement template"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Meridian's hosting architecture and what they need from an alternate site"

### Tue, Feb 9, 2027

- 8:03 AM Tomasz Nowakowski: `GET /me`
- 8:11 AM Tomasz Nowakowski: `POST /t/{org}/docs` "meridian-standby-requirements-v3.pdf"
- 8:11 AM Tomasz Nowakowski: `POST /t/{org}/docs/{doc:mreq}/done?p={project:main}`
- 8:24 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:freq2}/comments` "That is the PDF Hal sent in December. Page 11 has the numbers: recovery time 4 hours, recovery point 15 minutes, and they ship transaction logs to a standby ..." [S1:4]
- 3:21 PM Ingrid Solheim: `GET /me`
- 3:24 PM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:disc1}/comments`
- 3:30 PM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Red Cedar, Nov 14 last year, 2:10 a.m. Power glitch took the old record down. Charge nurse called the desk at 2:25, the desk called Tomasz at 2:40. We went t..."

### Wed, Feb 10, 2027

- 9:27 AM Odell Prewitt: `GET /me`
- 9:31 AM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:disc1}/comments`
- 9:36 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Desk side of the same night: 61 calls in the first hour, 14 from the same unit asking whether the system was coming back. I had no number to give them, becau..."
- 10:55 AM Darnell Whitfield: `GET /me`
- 11:04 AM Darnell Whitfield: `POST /t/{org}/docs` "site-circuits-2027-02.xlsx"
- 11:04 AM Darnell Whitfield: `POST /t/{org}/docs/{doc:circ}/done?p={project:main}`
- 11:15 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Sheet is up. Two things it does not show. Pinnacle Lakes gave us a 36 month term at Washburn that ends in 2029, and the Barron copper is the only site with n..."

### Thu, Feb 11, 2027

- 10:11 AM Lucinda Reyes: `GET /me`
- 10:20 AM Lucinda Reyes: `POST /t/{org}/docs` "hipaa-risk-analysis-2026-summary.pdf"
- 10:21 AM Lucinda Reyes: `POST /t/{org}/docs/{doc:hra}/done?p={project:main}`
- 10:33 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:freq1}/comments` "Summary only, because the full analysis names individuals. The two findings that matter here are shared accounts on the old interface engine and backup tapes..."

### Tue, Feb 16, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` "Annual cost of running the alternate environment" [S1:9]
- 9:41 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 9:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdown}` "Hours to run the shared record from the alternate environment" [S1:5]
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Minutes of patient data the alternate environment can lose"
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A nurse can read current medications, allergies and the census from the alternate environment within four hours of the call"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Patient data stays in the United States, encrypted with keys the Partnership holds, and every access is logged where Lucinda can read it" [S1:6]
- 11:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No site goes dark while another site changes"
- 11:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A tier 1 agent can start a failover from one page, with two named approvers"
- 11:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Meridian's go-live dates are October 16, November 6 and November 13, and moving one costs $6,500"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Network changes at the hub happen only Saturday 10 p.m. to 4 a.m., and none in the two weeks around a wave"
- 12:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The 14 sites, their circuits and the wave each belongs to"
- 12:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Eau Claire hub: what runs in it, and what the shared record will need from it"

### Wed, Feb 17, 2027

- 8:00 AM Lucinda Reyes: `GET /me`
- 8:03 AM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:rq2}/comments`
- 8:08 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:rq2}/comments` "Add one more. The alternate environment is in scope of the annual risk analysis from the day it holds data, not from go-live. I will tell Joyce, and I expect..."
- 9:21 AM Tomasz Nowakowski: `GET /me`
- 9:25 AM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:ahub}/comments`
- 9:30 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:ahub}/comments` "Two corrections. The interface engine is three hosts since January, I forgot to tell you, and the imaging cache is 168 TB not 140. Also the old pharmacy inte..."

### Thu, Feb 18, 2027

- 9:00 AM Pradeep Tathineni: On site at the Eau Claire hub with Tomasz and Darnell, a walk through the cage, the three interface hosts, the imaging array and the Meridian concentrators, and what already has a second copy. [S1:8]
- 4:12 PM Pradeep Tathineni: `GET /me`
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ahub}/comments` "Notes from today's walk. The three interface hosts hold about 400 channels between them, and Tomasz can name 60 from memory. Imaging cache is read-mostly, so..." [S1:8]

### Mon, Feb 22, 2027

- 9:36 AM Hal Brennerman: Hal sends Tomasz the go-live calendar and the standby build sheet, and says in the email that Meridian's hosting team has built standbys on AWS for two customers but never one the customer built. [S1:4]
- 12:13 PM Tomasz Nowakowski: `GET /me`
- 12:22 PM Tomasz Nowakowski: `POST /t/{org}/docs` "meridian-go-live-calendar-and-standby-build-sheet.pdf"
- 12:22 PM Tomasz Nowakowski: `POST /t/{org}/docs/{doc:mcal}/done?p={project:main}`
- 12:41 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:freq2}/comments` "Hal's email says Meridian will not accept a standby on an IP range they do not recognize, so the VPN addresses have to be agreed with Sunil before anyone bui..."

### Tue, Feb 23, 2027

- 9:18 AM Pradeep Tathineni: `GET /me`
- 9:44 AM Pradeep Tathineni: A one-hour call with Noor Haddad, AWS healthcare architect, and Sunil from Meridian on a shared screen: accounts, two regions, the log shipping path, and where the keys live. [S1:4]
- 3:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who holds the keys, and what does Meridian need to reach on the standby?" [S1:6]

### Wed, Feb 24, 2027

- 8:09 AM Lucinda Reyes: `GET /me`
- 8:14 AM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:disc3}/comments`
- 8:19 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "No standing vendor login. Meridian gets a role they assume for a four hour window that we open on a ticket, and it closes itself. Keys are ours in the cloud ..." [S1:6]
- 8:58 AM Tomasz Nowakowski: `GET /me`
- 9:01 AM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:disc3}/comments`
- 9:07 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "Sunil will not like a window that opens on a ticket when a transaction log is stuck at 2 a.m. I would rather give them a role that can only write logs to one..."
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "Both of you are right about different things. Proposal for the design: Meridian's role can only write encrypted log files into one bucket, so no ticket is ne..."

### Thu, Feb 25, 2027

- 9:24 AM Lucinda Reyes: `GET /me`
- 9:33 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:disc3}/comments` "Accepted, with a condition: the bucket denies everything except put, and it logs every put to a second bucket Meridian cannot see. Yes to a design built that..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The carrier's lead time on two 10 gig cross-connects to AWS is 90 to 120 days"
- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Meridian has built log-shipping standbys on AWS for others, but never in an account the customer owns"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Barron Prairie has one copper path and no second route"

### Fri, Feb 26, 2027

- 8:30 AM Rutger Halvorsen: `GET /me`
- 8:35 AM Rutger Halvorsen: `GET /t/{org}/projects/{project:main}/items/{item:rcarrier}/comments`
- 8:41 AM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:rcarrier}/comments` "Tomasz may place the order under his budget if it is cancellable in 30 days and the monthly charge is below $4,000. If either number is wrong, tell me before..."

### Mon, Mar 1, 2027

- 10:12 AM Reggie Thurmond: Reggie quotes two 10 gig cross-connects from the Eau Claire hub to the AWS Ohio colocation, $3,420 a month, 90 day install, cancellable in 30 days, and mails the order form to Tomasz.

### Tue, Mar 2, 2027

- 9:01 AM Tomasz Nowakowski: `GET /me`
- 9:04 AM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:rcarrier}/comments`
- 9:09 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:rcarrier}/comments` "Signed the order form this morning: $3,420 a month, 90 day install, cancellable in 30 days, in writing. Reggie says install is the week of June 7 if nothing ..."
- 11:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rcarrier}` "Reggie's first answer. Wave 1 test traffic needs them by early July and the board decides March 18. Ordered March 2 by Tomasz under his budget, $3,420 a mont..."

### Wed, Mar 3, 2027

- 9:55 AM Lucinda Reyes: `GET /me`
- 10:03 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items` "A business associate agreement with AWS is accepted in the Partnership's organization before any patient data enters it" [S1:6]

### Thu, Mar 4, 2027

- 9:42 AM Pradeep Tathineni: `GET /me`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: The design and a tabletop, no build" [S1:7]
- 10:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Build the alternate environment, prove it in three disaster tests, and support all three waves" [S1:5]
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: The same build for the five hospitals only, with the clinics left on paper downtime"

### Mon, Mar 8, 2027

- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:9]
- 6:51 PM Gwendolyn Marsh: `GET /me`
- 6:56 PM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 7:20 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Read all three on the train home. B is what I want in front of the committee. Rutger will ask one thing I cannot answer: what is the number if Meridian's sta..." [S1:3]

### Tue, Mar 9, 2027

- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "If the AWS bill came in at twice my estimate, $925,000 a year, B would still cost less than the second room's $1.26 million. I expect closer to $462,000: abo..." [S1:9]

### Wed, Mar 10, 2027

- 9:17 AM Rutger Halvorsen: `GET /me`
- 9:20 AM Rutger Halvorsen: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 9:26 AM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "I need five years side by side on one page for the committee: capital, operating, people. The $462,000 does not include staff, and I know Tomasz will say he ..." [S1:9]
- 2:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Five years, Rutger. Second room: $410,000 capital plus about $1.12 million a year to run, so $6.0 million. AWS: $118,400 build plus $462,000 a year, $2.43 mi..." [S1:8]
- 4:31 PM Tomasz Nowakowski: `GET /me`
- 4:35 PM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 4:40 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "I will argue this one more time and then I will stop. A pilot-light environment that is mostly switched off is the part I do not trust. When the disaster is ..." [S1:7]

### Thu, Mar 11, 2027

- 9:10 AM Noor Haddad: Noor emails Pradeep and Tomasz after the call: capacity reservations exist for exact instance types, billed whether used or not, and she will walk Tomasz through the Ohio region's headroom. [S1:7]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Tomasz, Noor's answer is capacity reservations for the 40 hosts, billed all the time, about $5,300 of the $38,500. That buys the guarantee you asked for, and..." [S1:7]
- 11:09 AM Lucinda Reyes: `GET /me`
- 11:13 AM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 11:18 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "I support B on one condition that I want recorded here. The first payment after the deposit is released by my written acceptance of the security design, not ..." [S1:6]
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Agreed, Lucinda. That is how the first milestone is already written: the foundation applied from code and the design accepted by you. No date triggers it."
- 2:46 PM Marcus Delacroix: `GET /me`
- 2:50 PM Marcus Delacroix: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 2:55 PM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Four invoices, correct? I will need to know the milestone dates in advance, because our year closes June 30 and anything unpaid on July 1 moves to the next b..."

### Mon, Mar 15, 2027

- 9:04 AM Joyce Lindqvist: Joyce Lindqvist writes Lucinda that the annual risk analysis will list the alternate environment as a new system from the day it holds data, and that she wants to see the design before it is built. [S1:6]

### Tue, Mar 16, 2027

- 8:40 AM Ingrid Solheim: `GET /me`
- 8:43 AM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:oc}/comments`
- 8:48 AM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:oc}/comments` "Please do not cut the clinics. Nine clinics are about 41 percent of our visits and the same nurses float between them and the hospitals. If the hospital runs..." [S1:1]

### Wed, Mar 17, 2027

- 10:36 AM Hal Brennerman: Hal sends Tomasz a letter on Meridian letterhead: a standby in an AWS account owned by the customer is a supported configuration, with log shipping and a four-hour recovery target. [S1:4]
- 11:12 AM Tomasz Nowakowski: `GET /me`
- 11:20 AM Tomasz Nowakowski: `POST /t/{org}/docs` "meridian-letter-customer-owned-standby.pdf"
- 11:20 AM Tomasz Nowakowski: `POST /t/{org}/docs/{doc:mlet}/done?p={project:main}`
- 11:31 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Hal's letter is attached for the committee, the one they asked for. I have read B twice since Monday. I am changing my vote from cautious to yes, and I want ..."

### Thu, Mar 18, 2027

- 5:06 PM Rutger Halvorsen: `GET /me`
- 5:10 PM Rutger Halvorsen: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 5:15 PM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "The capital committee approved B this afternoon with three conditions. Total capital for the project including changes capped at $140,000. AWS spend reported..."

### Fri, Mar 19, 2027

- 9:02 AM Rutger Halvorsen: `GET /me`
- 9:06 AM Rutger Halvorsen: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:21 AM Rutger Halvorsen: `POST /t/{org}/agreement/sign`
- 9:33 AM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:ob}/approve`
- 9:41 AM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Signed and approved. Marcus will send you the PO number Monday, once purchasing has opened it, and please wait for that before you invoice. Gwendolyn and Tom..."
- 10:23 AM Gwendolyn Marsh: `GET /me`
- 10:26 AM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 10:30 AM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Thank you all. The date that matters is September 16: Meridian's thirty days before October 16. Everything we do from here counts backward from it." [S1:3]

### Mon, Mar 22, 2027

- 10:04 AM Marcus Delacroix: `GET /me`
- 10:08 AM Marcus Delacroix: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 10:12 AM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Purchasing opened the PO this morning: NF-PO-77104, $140,000 ceiling, capital code NF-CAP-2027-06. Both go on every invoice, please."
- 11:38 AM Pradeep Tathineni: `GET /me`
- 11:44 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 12:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wave 1"
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wave 2"
- 12:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Wave 3"
- 12:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "PHI"
- 12:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Carrier"
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Foundation and security"
- 1:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Connectivity and recovery environment"
- 1:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Disaster tests"
- 1:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Cutover waves"
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Handover and care"
- 1:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Security design and risk analysis addendum"
- 1:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Connectivity as built for the 14 sites"
- 1:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "The recovery environment, replicating"
- 1:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Three disaster test reports"
- 2:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Runbooks, downtime page and training"

### Tue, Mar 23, 2027

- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Accept the AWS business associate agreement for the Partnership's organization"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Create the AWS organization, accounts and guardrails in code" [S1:6]
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Deny regions outside Ohio and Oregon, and test the denial"
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Break-glass accounts with hardware keys, held by two people"

### Wed, Mar 24, 2027

- 3:25 PM Lucinda Reyes: `GET /me`
- 3:28 PM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:tbaa}/comments`
- 3:33 PM Lucinda Reyes: `PATCH /t/{org}/projects/{project:main}/items/{item:tbaa}` "Accepted March 24 at 1:50 p.m. in the console as legal contact. Dated copy is in the evidence folder under the organization's name. Neon1 may now create reso..." [S1:6]

### Thu, Mar 25, 2027

- 9:05 AM Pradeep Tathineni: `GET /me`
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Agree the VPN address ranges and the log landing bucket with Meridian"
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:torg}`
- 9:46 AM Pradeep Tathineni: Pradeep had typed April 3, a Saturday, as the accounts deadline and fixes it to Friday April 2, which is Good Friday and a short day for most of the Partnership.
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Security design accepted by Lucinda in writing, and the foundation applied from code"

### Fri, Mar 26, 2027

- 11:17 AM Sunil Venkataraman: Sunil calls Tomasz and agrees the VPN ranges and bucket name on a 25 minute call, then emails the sheet and asks for the bucket policy text before Meridian opens its firewall.
- 2:40 PM Tomasz Nowakowski: `GET /me`
- 2:43 PM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:tvpn}/comments`
- 2:48 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:tvpn}/comments` "Sunil agreed to 10.64.0.0/16 for AWS Ohio and 10.65.0.0/16 for the recovery account. He wants the exact bucket policy before his firewall change, and his cha..."

### Mon, Mar 29, 2027

- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tvpn}/comments` "Policy text for Sunil's board, written this morning: the Meridian role may put objects only into the landing bucket, only over the VPN, only with the Partner..."

### Tue, Mar 30, 2027

- 7:12 PM Marcus Delacroix: `GET /me`
- 7:15 PM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Deposit invoice paid by ACH today for $29,600.00, reference NFRHP-ACH-33518. It posts to our bank tomorrow morning."

### Wed, Mar 31, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Thu, Apr 1, 2027

- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April 1: guardrails and accounts apply from code, nothing holds patient data yet"

### Fri, Apr 2, 2027

- 3:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:torg}` "Applied from a clean checkout on April 1: six accounts, guardrails, default encryption and logging into the archive account. The Frankfurt test is refused as..."

### Tue, Apr 6, 2027

- 10:14 AM Hal Brennerman: Hal's Tuesday email: Meridian's change board approved the firewall change for the VPN ranges and set the first test replication for April 20, with the 200 GB test database in a throwaway account.

### Wed, Apr 7, 2027

- 9:03 AM Sunil Venkataraman: Sunil emails Pradeep a screenshot of an interface error while troubleshooting the test feed. It shows a patient's full name, date of birth and a medication list in a window behind the error.
- 9:41 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A vendor engineer emailed neon1 a screenshot showing one patient's record" [S1:6]
- 11:12 AM Lucinda Reyes: `GET /me`
- 11:15 AM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:inc1}/comments`
- 11:20 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Thank you for telling me within the hour. I am logging it as an impermissible disclosure by Meridian to a business associate and doing the four-factor assess..." [S1:6]
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "From now on nothing from Meridian's troubleshooting comes to my mailbox. I opened a ticket queue in the log landing account for error text and screenshots, w..."

### Thu, Apr 8, 2027

- 10:40 AM Lucinda Reyes: `GET /me`
- 10:44 AM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:inc1}/comments`
- 10:48 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Assessment complete: low probability of compromise, no notification required, filed with the incident record. Sunil's manager has been told that screenshots ..."

### Fri, Apr 9, 2027

- 9:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`

### Mon, Apr 12, 2027

- 9:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Customer-held keys, rotation every 90 days and who can use them" [S1:6]
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the security design, with every control against the security rule" [S1:6]
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Wed, Apr 14, 2027

- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Security design: control mapping and the first draft of every section"

### Fri, Apr 16, 2027

- 4:12 PM Pradeep Tathineni: `POST /t/{org}/docs` "security-design-v1.pdf"
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:sec1}/done?p={project:main}`
- 4:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsec}` "Version 1 is on the project, 41 pages. Lucinda and Joyce have until April 23 to mark it up."

### Mon, Apr 19, 2027

- 9:30 AM Joyce Lindqvist: Joyce reads the draft security design in Lucinda's office and sends her marked pages: key custody, the break-glass alert path and the retention of access logs need more words and a named owner.

### Tue, Apr 20, 2027

- 2:09 PM Lucinda Reyes: `GET /me`
- 2:13 PM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:tsec}/comments`
- 2:18 PM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:tsec}/comments` "Fourteen comments from me and nine from Joyce, in the margin of the PDF I attached to Joyce's email. The ones I will not move on: logs kept six years, not on..." [S1:6]

### Wed, Apr 21, 2027

- 10:44 AM Sunil Venkataraman: Sunil's first test replication of the 200 GB database lands in the throwaway account and applies, then stops at 3 p.m. when Meridian's firewall closes the tunnel for its own change window.
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rrep}/comments` "First test replication worked end to end, then the tunnel dropped for 52 minutes at Meridian's end. Replay after it came back needed a manual restart on thei..."

### Thu, Apr 22, 2027

- 2:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Give Meridian's logs a separate account and a monthly evidence package for the assessor"
- 7:14 PM Gwendolyn Marsh: `GET /me`
- 7:21 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Two weeks and $3,640 because two reviewers wanted more than the design had. Is there any way this was knowable on March 19? I would rather hear yes or no tha..."

### Fri, Apr 23, 2027

- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Partly yes. A vendor landing bucket in its own account is common in health systems, and I could have asked Lucinda in February. I did not. The monthly packag..."
- 4:58 PM Gwendolyn Marsh: `GET /me`
- 5:02 PM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:cr1}/comments`
- 5:08 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/approve-change`
- 5:15 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Approved. Ask Lucinda in March next time, the three of us have had this conversation before."

### Mon, Apr 26, 2027

- 10:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`
- 10:17 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:sec}`
- 10:29 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:conn}`
- 10:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:found}`

### Wed, Apr 28, 2027

- 9:55 AM Darnell Whitfield: `GET /me`
- 10:12 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:rcarrier}/comments` "Reggie called me, not Tomasz, and said the install date is now the week of June 14. The hub-side patch panel is fine. Their provider needs a permit to open t..."

### Thu, Apr 29, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cross-connects from the hub to AWS Ohio, two paths, installed and tested"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Fri, Apr 30, 2027

- 3:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April 30: security design in review, a second account added, carrier slipping a week"
- 3:11 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` **(gap)** not recorded: project.updated.

### Mon, May 3, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Interface engine in the recovery account: three hosts, about 400 channels" [S1:4]
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Find the owner and the endpoint of every channel Tomasz cannot name from memory"

### Wed, May 5, 2027

- 3:36 PM Pradeep Tathineni: `POST /t/{org}/docs` "security-design-v2.pdf"
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:sec2}/done?p={project:main}`
- 3:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tsec}/comments` "Version 2 is up, 47 pages. All 23 margin comments are answered in a table at the end, with the page where each change is. Logs are kept six years, every cont..."

### Fri, May 7, 2027

- 9:10 AM Tomasz Nowakowski: `GET /me`
- 9:14 AM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:tint2}/comments`
- 9:19 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:tint2}/comments` "Went through 340 channels with Ingrid yesterday and today. 112 are dead, nobody has sent through them since 2023. 31 hard-code an IP address of a lab device ..."

### Mon, May 10, 2027

- 4:28 PM Lucinda Reyes: `GET /me`
- 4:41 PM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:tsec}/comments` "Version 2 reads right. Two small corrections in the table: the break-glass alert goes to the desk and to me, and the key rotation exception for the log key n..." [S1:6]

### Tue, May 11, 2027

- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tsec}/comments` "Both fixed in version 2.1, a two-page diff. The log key rotates on July 15 and every 90 days after, with the Partnership's compliance calendar showing it."

### Wed, May 12, 2027

- 3:13 PM Lucinda Reyes: `GET /me`
- 3:17 PM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:ms1}/comments`
- 3:22 PM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "I accept the security design, version 2.1, as of today, May 12, and I have checked the foundation applies from a clean checkout in the evidence account. This..." [S1:6]

### Thu, May 13, 2027

- 9:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsec}` "Version 2.1 accepted by Lucinda on May 12. The evidence folder holds the signed acceptance, the BAA, the key policy and Joyce's marked copy."
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`

### Fri, May 14, 2027

- 1:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cr1}`
- 1:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Design review rework and the separate vendor account, before the milestone"
- 2:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Evidence package script and Joyce's monthly log extract"

### Mon, May 17, 2027

- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1}/issue`

### Tue, May 18, 2027

- 10:44 AM Ingrid Solheim: `GET /me`
- 10:52 AM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:tint2}/comments` "Red Cedar pharmacy channel is the one. If it is down, the pyxis cabinets keep their last list for about 8 hours and then they lock. Please make sure that one..."

### Wed, May 19, 2027

- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read-only chart viewer and the identity directory replica" [S1:4]
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One page for the service desk: what to say, who may press the button, what comes next"

### Mon, May 24, 2027

- 10:33 AM Pradeep Tathineni: `POST /t/{org}/views` "Wave 1 work, by due date"

### Wed, May 26, 2027

- 2:12 PM Marcus Delacroix: `GET /me`
- 2:16 PM Marcus Delacroix: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 2:21 PM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Rutger signed off the first milestone this morning. $20,000.00 is in tonight's ACH batch under NFRHP-ACH-35007, a day early because Monday is Memorial Day."

### Thu, May 27, 2027

- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1}/payments`

### Tue, Jun 1, 2027

- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reserve capacity for the 40 hosts and set the pilot-light sizes" [S1:8]

### Wed, Jun 2, 2027

- 3:05 PM Tomasz Nowakowski: `GET /me`
- 3:09 PM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:tcap}/comments`
- 3:14 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:tcap}/comments` "Rutger has approved the monthly cost of the reservations, $5,300, as operating budget and not capital. I do not want to explain that distinction to the commi..." [S1:7]

### Thu, Jun 3, 2027

- 11:12 AM Reggie Thurmond: Reggie emails Darnell that the road permit is filed and that install moves to the week of June 21, apologizing for the confusion. He gives no firm date for the second path.
- 3:21 PM Darnell Whitfield: `GET /me`
- 3:25 PM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:tcc}/comments`
- 3:30 PM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:tcc}/comments` "Reggie says the week of June 21 for the first path and nothing for the second. I do not trust it. If the first path is not live June 25, I want the test plan..."

### Fri, Jun 4, 2027

- 8:55 AM Pradeep Tathineni: `POST /t/{org}/events` "Tomasz away: fishing trip in Ontario, no signal"

### Mon, Jun 7, 2027

- 3:41 PM Reggie Thurmond: The week of June 7 passes with no carrier truck at the Ohio colocation. Reggie tells Darnell by voicemail that the road permit is still waiting for the county.

### Tue, Jun 8, 2027

- 9:10 AM Darnell Whitfield: `GET /me`
- 9:13 AM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:rbarron}/comments`
- 9:18 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:rbarron}/comments` "Washburn's microwave link over the bay dropped 6 times in May, each time in a storm, for between 4 and 20 minutes. It is the only path for the hospital. Back..."

### Wed, Jun 9, 2027

- 11:30 AM Pradeep Tathineni: Tabletop at the Eau Claire hub for two hours: the CNOs of five hospitals, Ingrid, Odell, Tomasz and Lucinda walk a declared disaster on paper, with the clock, the call tree and the binder.
- 4:55 PM Pradeep Tathineni: `GET /me`
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "From today's tabletop. The CNOs asked who says the words 'we are in a disaster,' and nobody had the authority. Gwendolyn will name the incident commander by ..."

### Thu, Jun 10, 2027

- 9:36 AM Odell Prewitt: `GET /me`
- 9:40 AM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:tdesk}/comments`
- 9:44 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:tdesk}/comments` "The incident commander should be the administrator on call, not the CDO, and there has to be a second name. At night the AOC is the only person in the buildi..."

### Fri, Jun 11, 2027

- 3:13 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tint}` "Sixty channels run in the recovery account against test data. 112 dead channels are listed for retirement, 31 with a hard-coded device address are being rewr..."

### Mon, Jun 14, 2027

- 3:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "June 14: security signed and paid, 60 channels running, carrier a month late"

### Tue, Jun 15, 2027

- 9:11 AM Marcus Delacroix: `GET /me`
- 9:15 AM Marcus Delacroix: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 9:20 AM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Heads up on July. PO NF-PO-77104 closes with the fiscal year on June 30, and the new year's PO for this project will not exist until purchasing finishes the ..."

### Wed, Jun 16, 2027

- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdesk}/comments` "Thank you Odell. I put the incident commander and the AOC both on the first line, with a phone tree under it. The page is one side of a letter-size sheet and..."

### Thu, Jun 24, 2027

- 11:03 AM Reggie Thurmond: A carrier crew finally lights the first 10 gig cross-connect at the Ohio colocation on Thursday morning. Reggie texts Darnell a photo of the patch panel and promises the second path in July.
- 4:40 PM Darnell Whitfield: `GET /me`
- 4:44 PM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:tcc}/comments`
- 4:48 PM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:tcc}/comments` "First path is up. Light levels are good, no errors on either end. I will not mark the task done until path two works, but the hub can reach AWS Ohio on a pri..."

### Fri, Jun 25, 2027

- 9:50 AM Pradeep Tathineni: `GET /me`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tcc}/comments` "Over the new path I ran a 2 hour transfer of 1.1 TB of the imaging cache. 9.4 gigabits sustained, no errors. Router failover to the VPN took 11 seconds, whic..."

### Tue, Jun 29, 2027

- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Replication holds a 15 minute recovery point for 14 days, and the second disaster test is completed" [S1:5]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The third disaster test passes inside four hours and Meridian accepts the standby in writing" [S1:5]
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Disaster test 1: declare a disaster at 10 p.m. Saturday and run from AWS" [S1:5]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Disaster test 2: the same declaration, with the fixes from test 1 and a real downtime page" [S1:5]
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Disaster test 3: scale every host from zero and finish inside four hours" [S1:7]
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Wed, Jun 30, 2027

- 3:08 PM Rutger Halvorsen: `GET /me`
- 3:12 PM Rutger Halvorsen: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 3:17 PM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Fiscal year closes today. All capital paid this year for B is $49,600 and I have booked the remaining $68,800 plus any changes in next year's plan. Please te..." [S1:3]

### Thu, Jul 1, 2027

- 9:22 AM Pradeep Tathineni: `GET /me`
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Before test 1: keys, break-glass, replication age and the alert path all verified"

### Tue, Jul 6, 2027

- 10:09 AM Sunil Venkataraman: Sunil switches Meridian's production log shipping to the Partnership's recovery account on Tuesday morning, a day later than he said because of the holiday weekend. [S1:4]

### Thu, Jul 8, 2027

- 2:35 PM Tomasz Nowakowski: `GET /me`
- 2:39 PM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:test1}/comments`
- 2:44 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:test1}/comments` "I will be at the hub from 8 p.m. Saturday and I am not leaving until it is over. I told my wife the night is ours until the sun comes up. If the old interfac..."

### Fri, Jul 9, 2027

- 3:22 PM Ingrid Solheim: `GET /me`
- 3:26 PM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:test1}/comments`
- 3:31 PM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:test1}/comments` "Three nurses, one from each of CVMC 4 West, St. Anselm med-surg and Red Cedar, will be at their stations with a printed list of 10 patients they know. They w..."

### Sat, Jul 10, 2027

- 10:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test1}/comments` "10:05 p.m. Disaster declared by Tomasz, as incident commander for the test. Hub frozen at 10:08. Last log applied is 9:51, so 14 minutes behind at the start...."
- 10:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test1}/comments` "10:51. Recovery account up, directory replica answering. 31 channels with hard-coded device addresses fail to connect; we are rewriting them one at a time. R..." [S1:5]

### Sun, Jul 11, 2027

- 6:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test1}/comments` "Written Sunday morning after three hours of sleep, times from my notes. Recovery time 7 hours 40 minutes against a target of 4. Recovery point 22 minutes aga..." [S1:5]
- 6:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Disaster test 1: the night, from the first freeze to the last chart read"
- 9:33 AM Darnell Whitfield: `GET /me`
- 9:37 AM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:test1}/comments`
- 9:42 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:test1}/comments` "For the record the test ran from 10 p.m. to 5:45 a.m. and my window is 4. I stayed because Tomasz asked, and I would like the next one planned to end inside ..."

### Mon, Jul 12, 2027

- 10:02 AM Pradeep Tathineni: `GET /me`
- 10:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdown}` [S1:5]
- 10:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mrpo}`
- 11:59 AM Marcus Delacroix: `GET /me`
- 12:03 PM Marcus Delacroix: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 12:08 PM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "The new year's PO is open: NF-PO-80233, same $140,000 ceiling, capital code NF-CAP-2027-06. The old number is dead. Please use the new one on anything dated ..."
- 8:44 PM Gwendolyn Marsh: `GET /me`
- 8:52 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:test1}/comments` "I read the Sunday report twice. 7 hours 40 against a four hour promise is a fail and I will say so to the board on Thursday. What I need from you is a plain ..."

### Tue, Jul 13, 2027

- 9:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test1}/comments` "Four fixes, each with an owner and a date. The 31 channels use names instead of addresses by July 23, me. The directory replica syncs every 5 minutes instead..." [S1:5]
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:test1}` "Run July 10: failed. Recovery time 7 h 40, recovery point 22 min. Four fixes with owners and dates are on the page."
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rewrite the 31 hard-coded device channels to use names, then test each alone"
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Meridian's log apply restarts itself after a dropped tunnel"
- 10:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Wed, Jul 14, 2027

- 3:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "July 14: first disaster test failed, four fixes dated before August 14"

### Fri, Jul 16, 2027

- 10:21 AM Tomasz Nowakowski: `GET /me`
- 10:25 AM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:test1}/comments`
- 10:30 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:test1}/comments` "I have been telling people for six months that the old interface hosts were the safe part. Thirty-one of them knew the address of a device and nothing else, ..."

### Tue, Jul 20, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/events` "Gwendolyn away: vacation in Door County"

### Fri, Jul 23, 2027

- 4:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tfix1}` "All 31 channels use names. 27 passed on the first alone-test and four needed a firewall rule at the lab devices' end, which Darnell opened Friday morning. Ea..."

### Tue, Jul 27, 2027

- 11:44 AM Reggie Thurmond: Reggie's crew lights the second 10 gig cross-connect at the Ohio colocation, six weeks after the date he first promised, and emails Darnell the circuit ID and the acceptance form.
- 4:09 PM Darnell Whitfield: `GET /me`
- 4:13 PM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:tcc}/comments`
- 4:18 PM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:tcc}/comments` "Second path is up and clean. I pulled the first path at 2:10 and traffic moved in 2 seconds. I am signing Reggie's acceptance form, and I am writing down in ..."

### Wed, Jul 28, 2027

- 9:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcc}` "Both paths are live since July 27 and the router fails over in under 3 seconds. Install was 6 weeks later than the carrier's first date."
- 9:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:conn}`

### Fri, Jul 30, 2027

- 3:00 PM Tomasz Nowakowski: `GET /me`
- 3:04 PM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:tfix2}/comments`
- 3:09 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:tfix2}/comments` "Sunil's retry is in Meridian's test environment and I watched him pull the tunnel twice. Catch-up took 6 minutes each time with nobody touching anything. It ..."

### Sat, Jul 31, 2027

- 10:48 PM Sunil Venkataraman: Meridian's hosting team rotates the replication certificate at 10:50 p.m. Saturday, in its own window, and does not tell the Partnership. Logs stop applying in the recovery account.

### Sun, Aug 1, 2027

- 7:46 AM Pradeep Tathineni: Sunday 7:42, the log-age alert reads 31 minutes and climbing. Pradeep calls Sunil twice, gets voicemail, and finds no after-hours number for Meridian in any document he has.

### Mon, Aug 2, 2027

- 7:41 AM Pradeep Tathineni: `GET /me`
- 7:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Replication stalled for 35 hours after Meridian rotated a certificate without telling us" [S1:6]
- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Tomasz, Lucinda, Gwendolyn: replication to the recovery account was behind from late Saturday until this morning because Meridian replaced a certificate and ..."
- 10:00 AM Lucinda Reyes: `GET /me`
- 10:04 AM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:inc2}/comments`
- 10:09 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "My concern is the 35 hours more than the cause. A control that depends on one engineer seeing a phone on a Sunday morning is not a control. Who else gets tha..." [S1:6]
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Lucinda, you are right. Until now the page went to me alone. From today it goes to me, Tomasz and the desk, and the desk's card says to call Hal's escalation..."
- 5:15 PM Hal Brennerman: Hal answers by email: Meridian's 24 hour hosting line, the escalation contact, and a promise that certificate changes will be announced 5 business days ahead, in writing to Tomasz and Lucinda.

### Tue, Aug 3, 2027

- 9:31 AM Tomasz Nowakowski: `GET /me`
- 9:35 AM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:inc2}/comments`
- 9:40 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I have Hal's line and the escalation name. I put both on the desk's card myself and on the hub's door. Sunil's self-restart went live in this morning's windo..."
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`
- 10:14 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mrpo}`

### Wed, Aug 4, 2027

- 9:09 AM Darnell Whitfield: `GET /me`
- 9:13 AM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:rbarron}/comments`
- 9:18 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:rbarron}/comments` "Pinnacle will put a cellular backup at Washburn and at Barron for $590 a month each, 36 months, with a 5 day install. Neon1 would configure the routers so th..."

### Thu, Aug 5, 2027

- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cellular backup paths at Washburn and Barron Prairie, configured and failover-tested before wave 3"

### Fri, Aug 6, 2027

- 8:19 AM Rutger Halvorsen: `GET /me`
- 8:23 AM Rutger Halvorsen: `GET /t/{org}/projects/{project:main}/items/{item:cr2}/comments`
- 8:28 AM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:cr2}/comments` "Gwendolyn leaves tonight and has asked me to answer anything about money. $2,800 plus $1,180 a month is fine. I will say it for the record: the carrier's mon..."
- 8:45 AM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:cr2}/approve-change`

### Mon, Aug 9, 2027

- 9:26 AM Ingrid Solheim: `GET /me`
- 9:30 AM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:test2}/comments`
- 9:35 AM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:test2}/comments` "I have three nurses from CVMC 4 West, St. Anselm and Barron Prairie, and the charge nurse from the Rice Lake clinic. They will each read ten patients they kn..."

### Wed, Aug 11, 2027

- 10:59 AM Odell Prewitt: `GET /me`
- 11:03 AM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:tdesk}/comments`
- 11:08 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:tdesk}/comments` "Ran the page with three of my agents on a mock call. Step 6 says to phone the charge nurse before the viewer is up, which sends them to a screen that does no..."

### Thu, Aug 12, 2027

- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Before test 2: four fixes proved alone, and the alert reaches three phones"

### Sat, Aug 14, 2027

- 8:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test2}/comments` "8:04 p.m. Disaster declared, starting at eight as Darnell asked. Hub frozen 8:07, last log is 6 minutes old. Odell's desk is making the calls this time and I..." [S1:5]
- 9:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test2}/comments` "9:36. Everything up in the recovery account, 1 hour 29 after the declaration. Interface engine took 31 minutes this time, not 2 hours 10. Nurses are signing in." [S1:5]

### Sun, Aug 15, 2027

- 6:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test2}/comments` "Recovery time 3 hours 56 minutes against four, recovery point 14 minutes. Inside both targets, barely. One failure that matters: 212 lab results sent by the ..." [S1:5]
- 6:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Disaster test 2: the night and the Sunday reconciliation of the 212 lab results"
- 9:57 AM Ingrid Solheim: `GET /me`
- 10:01 AM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:test2}/comments`
- 10:06 AM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:test2}/comments` "From the nurses: meds and allergies right for 38 of 40 patients. One had a new order from 9 p.m. missing, and one chart showed a discontinued med as active. ..."

### Mon, Aug 16, 2027

- 8:08 AM Gwendolyn Marsh: `GET /me`
- 8:17 AM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:test2}/comments` "I am back and read everything from the week, including the 35 hours. So is test 2 a pass or not? I need one word for Rutger's invoice and one sentence for th..."
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test2}/comments` "Completed, not passed. The second milestone says the test is completed with every failure recorded, and it was: seven failures, owners and dates on the page...." [S1:5]
- 12:13 PM Lucinda Reyes: `GET /me`
- 12:17 PM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:test2}/comments`
- 12:22 PM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:test2}/comments` "Agree with the wording. Add one condition for test 3 to the milestone: every message that crosses the freeze is accounted for by a count I can reconcile, not..." [S1:6]

### Tue, Aug 17, 2027

- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdown}` [S1:5]
- 9:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mrpo}`
- 9:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/issue`

### Wed, Aug 18, 2027

- 8:41 AM Marcus Delacroix: `GET /me`
- 8:50 AM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{invoice:m2}/comments` "This invoice carries NF-PO-77104, which closed June 30. Accounts payable will reject it and I cannot override that. The note needs NF-PO-80233, the number I ..."
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/void`
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2b}/issue`

### Mon, Aug 30, 2027

- 3:35 PM Marcus Delacroix: `GET /me`
- 3:44 PM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{invoice:m2b}/comments` "The second milestone cleared accounts payable with the new PO. I scheduled $24,000.00 for tomorrow, NFRHP-ACH-41276, so it hits before the month closes."

### Tue, Aug 31, 2027

- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2b}/payments`

### Wed, Sep 1, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Count every message that crosses the freeze, in and out, and reconcile the two" [S1:5]
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Thu, Sep 2, 2027

- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1 cutover runbook: Chippewa Valley Medical Center and three clinics"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Print the downtime page and the nurses' card at all 14 sites and post them where the binders are"

### Tue, Sep 7, 2027

- 10:40 AM Hal Brennerman: Hal confirms October 16 for wave 1 and says Meridian needs the third test report and a customer sign-off letter by September 16, or his team will hold the date and bill the change. [S1:3]

### Wed, Sep 8, 2027

- 3:19 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trec}` "Both counters run since Sunday. In the dry run on Tuesday evening 4,402 messages were numbered at the hub and 4,402 in the recovery account, and a deliberate..."

### Thu, Sep 9, 2027

- 9:34 AM Noor Haddad: Noor confirms by email that the capacity reservations for all 40 host types in Ohio are active and that she has asked her team to leave the headroom in that zone alone through September 12. [S1:7]

### Fri, Sep 10, 2027

- 2:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Before test 3: reconciliation counters, every host reservation and the desk's phone tree all verified"

### Sat, Sep 11, 2027

- 10:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test3}/comments` "10:03 p.m. Disaster declared by the administrator on call, Odell's desk is reading the page aloud. Hub frozen 10:06. Message counter at the hub shows 18,406 ..." [S1:5]
- 10:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test3}/comments` "10:41. All 40 hosts are running, 30 minutes after the command, with no capacity error. Interface engine up at 10:52 and every channel connected at 11:02, whi..." [S1:7]

### Sun, Sep 12, 2027

- 6:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:test3}/comments` "Written Sunday 6:25 from notes. Recovery time 3 hours 22 minutes, recovery point 9 minutes. Counters: 18,406 messages numbered at the hub, 18,406 in the reco..." [S1:5]
- 6:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Disaster test 3: the night, the counters' report and the write-up"
- 9:49 AM Ingrid Solheim: `GET /me`
- 9:53 AM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:test3}/comments`
- 9:58 AM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:test3}/comments` "40 of 40 charts right this time. The nurse from Red Cedar read a patient's allergy list and asked me whether the system was really down, because she had neve..."
- 10:01 AM Odell Prewitt: `GET /me`
- 10:05 AM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:test3}/comments`
- 10:10 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:test3}/comments` "My desk had the first unit called 4 minutes after the declaration, not 25. Nobody asked me when it was coming back, because the card told them 4 hours and th..."

### Mon, Sep 13, 2027

- 9:21 AM Pradeep Tathineni: `GET /me`
- 9:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdown}` [S1:5]
- 9:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mrpo}`
- 10:07 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:test3}` "Run September 11: 3 h 22 recovery time, 9 min recovery point, 18,406 of 18,406 messages reconciled. The Barron printer is the one open item."

### Tue, Sep 14, 2027

- 3:10 PM Pradeep Tathineni: `POST /t/{org}/docs` "disaster-test-3-report.pdf"
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rep3}/done?p={project:main}`

### Wed, Sep 15, 2027

- 9:55 AM Hal Brennerman: Hal sends Meridian's written acceptance of the standby after reading the third report: the Partnership meets the condition for October 16, and Meridian's team will join the wave 1 bridge call. [S1:5]
- 10:56 AM Tomasz Nowakowski: `GET /me`
- 11:05 AM Tomasz Nowakowski: `POST /t/{org}/docs` "meridian-standby-acceptance-letter.pdf"
- 11:06 AM Tomasz Nowakowski: `POST /t/{org}/docs/{doc:macc}/done?p={project:main}`
- 11:21 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:ms3}/comments` "Hal's letter is on the project. Meridian accepts the standby, one day inside their cutoff and five days inside the thirty. I will say plainly that I did not ..."
- 4:40 PM Gwendolyn Marsh: `GET /me`
- 4:44 PM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:ms3}/comments`
- 4:48 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:ms3}/comments` "Three tests, one failed, one conditional, one clean, and I would take that over a clean first test nobody believed. I am telling the board Thursday that the ..." [S1:5]

### Thu, Sep 16, 2027

- 9:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms3}`
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3}/issue`

### Mon, Sep 20, 2027

- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Go or no-go for Saturday October 16: five yeses before anything at CVMC is touched" [S1:5]

### Wed, Sep 22, 2027

- 11:21 AM Darnell Whitfield: `GET /me`
- 11:25 AM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:trun1}/comments`
- 11:30 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:trun1}/comments` "Read it. I need steps 11 to 16 moved out of the Saturday window or the window moved to start at 8. Re-pointing three clinics and the hospital in one window i..."
- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trun1}/comments` "Fair. Hastings Road and Altoona move to the Friday night before, 10 p.m. to midnight, when their schedule is empty, and the clinics fail back to the VPN by o..."

### Tue, Sep 28, 2027

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "September 28: three tests done, Meridian accepts the standby, wave 1 runbook agreed" [S1:5]
- 9:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}` **(gap)** not recorded: project.updated.

### Thu, Sep 30, 2027

- 2:27 PM Marcus Delacroix: `GET /me`
- 2:36 PM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{invoice:m3}/comments` "Third milestone approved by Rutger and sent today under NFRHP-ACH-43690, for $20,000.00, which is also the invoice's due date."

### Fri, Oct 1, 2027

- 7:00 AM 1NEON: `JOB overdue`

### Mon, Oct 4, 2027

- 9:24 AM Marcus Delacroix: `GET /me`
- 9:33 AM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{invoice:m3}/comments` "I have to correct myself. The ACH came back this morning, returned as account not found. I moved you to the new vendor file on September 20 and transposed tw..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:m3}/comments` "Thank you for saying it the same morning, Marcus. The reminder you got on October 1 was the system's, and the invoice is not late by my account. The August p..."

### Tue, Oct 5, 2027

- 3:03 PM Marcus Delacroix: `GET /me`
- 3:12 PM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{invoice:m3}/comments` "Wire of $20,000.00 went at 3:10 p.m., reference NFRHP-WIRE-1027. Our bank says it lands tomorrow morning. The vendor file is corrected and Rutger has seen th..."

### Wed, Oct 6, 2027

- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3}/payments`
- 11:21 AM Darnell Whitfield: `GET /me`
- 11:25 AM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:tprint}/comments`
- 11:30 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:tprint}/comments` "Barron's nursing station printer is on the clinic VLAN now and the page prints from the viewer. I printed the card on it and walked it to the station myself."

### Fri, Oct 8, 2027

- 3:32 PM Ingrid Solheim: `GET /me`
- 3:36 PM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:tprint}/comments`
- 3:41 PM Ingrid Solheim: `PATCH /t/{org}/projects/{project:main}/items/{item:tprint}` "Laminated page and card are in every binder and at every station at all 14 sites. Barron's came last, October 7."

### Tue, Oct 12, 2027

- 9:38 AM Tomasz Nowakowski: `GET /me`
- 9:42 AM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:go1}/comments`
- 9:47 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:go1}/comments` "Go from the hub. The interface hosts are frozen from 10 p.m. Friday under a change ticket, and I have the break-glass key in my pocket until Sunday afternoon." [S1:4]

### Wed, Oct 13, 2027

- 10:09 AM Lucinda Reyes: `GET /me`
- 10:13 AM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:go1}/comments`
- 10:18 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:go1}/comments` "Go from security, with one open item I am accepting in writing: the Barron printer has a default password that Darnell changes Thursday. Evidence for every o..." [S1:6]
- 3:13 PM Ingrid Solheim: `GET /me`
- 3:17 PM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:go1}/comments`
- 3:22 PM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:go1}/comments` "The nurses say yes for wave 1. Every binder at CVMC and the three clinics has the laminated card. I will be at CVMC from 5 p.m. Saturday, and my phone stays ..."

### Thu, Oct 14, 2027

- 9:00 AM Odell Prewitt: `GET /me`
- 9:04 AM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:go1}/comments`
- 9:09 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:go1}/comments` "Go from the desk. Staffed double Saturday night and Sunday day, two people have the escalation line on speed dial, and the card has the right recovery number."
- 6:15 PM Gwendolyn Marsh: `GET /me`
- 6:19 PM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:go1}/comments`
- 6:24 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:go1}/comments` "My answer is yes, with one printer password still open. Five yeses in all. I am on the bridge call from 9 p.m. Saturday and my phone stays by the bed until t..."

### Fri, Oct 15, 2027

- 3:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:go1}` "Five yeses by Thursday 6 p.m. Cutover begins Friday October 15, 10 p.m. at the two clinics, and Saturday October 16 for the hospital."
- 10:30 PM Darnell Whitfield: Friday night: Darnell re-points the Hastings Road and Altoona clinics to the AWS paths with Pradeep on the phone; both pass their checks and the VPN stays up as the way back.

### Sat, Oct 16, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trun1}/comments` "Friday night went to plan. 10:04 to 11:41 p.m., Hastings Road and Altoona both on AWS, VPN kept as the way back, and nobody at the clinics was online. Saturd..."
- 10:15 PM Hal Brennerman: Saturday at 10:15 p.m. the bridge call opens with Hal, Sunil, Tomasz, Gwendolyn, Darnell, Ingrid and Pradeep. Meridian starts the live conversion of the five hospitals' first wave.

### Sun, Oct 17, 2027

- 6:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trun1}/comments` "Written at 6 a.m. from the bridge notes. Live conversion finished at 3:44 and the chart is up at CVMC. At 3:20 the replication age climbed to 31 minutes, bec..."
- 6:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trun1}/comments` "6:30. Replication age is 4 minutes after Sunil's change and has stayed under 8 for two hours. It was over the 15 minute target from 3:20 to 4:55. I am puttin..." [S1:4]
- 10:10 AM Gwendolyn Marsh: `GET /me`
- 10:13 AM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:trun1}/comments`
- 10:18 AM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:trun1}/comments` "Thank you all. Most important sentence on this thread: nobody at CVMC noticed the 3:20 problem, because someone else had already seen it. I want that in the ..."

### Mon, Oct 18, 2027

- 8:46 AM Pradeep Tathineni: `GET /me`
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 1: Friday night clinics, Saturday bridge call to 6:30 a.m., Sunday write-up"
- 9:13 AM Odell Prewitt: `GET /me`
- 9:17 AM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:trun1}/comments`
- 9:22 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:trun1}/comments` "Monday morning desk numbers: 38 calls from CVMC and the three clinics between 6 and 9, against 60 for a normal Monday after a change. Nine were about the new..."
- 10:31 AM Darnell Whitfield: `GET /me`
- 10:35 AM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:trun1}/comments`
- 10:40 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:trun1}/comments` "Hastings Road's printer is slow because the router there came back from Friday's change on the old config at 6:12 this morning, and the clinic has been on th..."

### Tue, Oct 19, 2027

- 10:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trun1}` "Wave 1 live October 16. Replication ran past the 15 minute target for 95 minutes after midnight volume, fixed the same night. One clinic router came back on ..."

### Wed, Oct 20, 2027

- 9:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2 crosses the hour the clocks go back, and six channels write local time with no zone"
- 9:49 AM Hal Brennerman: Hal answers within the hour: Meridian's conversion of wave 2 is planned from 11 p.m. to 5 a.m. and had not considered the repeated hour. He asks for the Partnership's findings by Friday.

### Thu, Oct 21, 2027

- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A rehearsal night for the repeated hour, with fixes to the six channels"
- 2:53 PM Gwendolyn Marsh: `GET /me`
- 2:57 PM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:cr3}/comments`
- 3:02 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:cr3}/comments` "I would rather pay $2,100 than find this on the Sunday morning of wave 2. Why did we find it two weeks before and not in March? I want that answer in the ret..."
- 4:30 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:cr3}/approve-change`

### Sun, Oct 24, 2027

- 9:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cr3}/comments` "Rehearsal done Saturday night. Four of the six channels duplicated messages in the repeated hour, one lab channel dropped two, and the counter double-counted..."
- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Clock-change rehearsal night, the six channels and the counter"
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Writing up the rehearsal for Meridian and replaying the hour twice more"

### Tue, Oct 26, 2027

- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cr3}`

### Wed, Oct 27, 2027

- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2 cutover runbook: St. Anselm, Red Cedar and four clinics, across the clock change"

### Sat, Oct 30, 2027

- 10:05 AM Darnell Whitfield: `GET /me`
- 10:09 AM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:trun2}/comments`
- 10:14 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:trun2}/comments` "Hastings Road router fixed this morning, config saved to startup this time and confirmed with a reload. Five days on the VPN path and nobody knew. For wave 2..."

### Tue, Nov 2, 2027

- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Go or no-go for Saturday November 6: five yeses, with the repeated hour rehearsed"

### Wed, Nov 3, 2027

- 10:53 AM Tomasz Nowakowski: `GET /me`
- 10:57 AM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:go2}/comments`
- 11:02 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:go2}/comments` "Go. The hub's interface hosts have been on a corrected clock since the 23rd and I rehearsed the repeated hour myself. Red Cedar pharmacy goes first again."
- 3:32 PM Lucinda Reyes: `GET /me`
- 3:36 PM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:go2}/comments`
- 3:41 PM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:go2}/comments` "Go from security. Joyce has the wave 1 evidence package and has no findings. The repeated hour rehearsal is filed, and I have signed it." [S1:6]

### Thu, Nov 4, 2027

- 9:19 AM Ingrid Solheim: `GET /me`
- 9:23 AM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:go2}/comments`
- 9:28 AM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:go2}/comments` "Go from the nurses at St. Anselm and Red Cedar. One request: the night shift at Red Cedar is short on Saturday, so the card has to be on the med cart as well..."
- 10:11 AM Odell Prewitt: `GET /me`
- 10:15 AM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:go2}/comments`
- 10:20 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:go2}/comments` "Go from the desk, double-staffed again. Nobody on my team has taken that Saturday off after the last one."
- 5:46 PM Gwendolyn Marsh: `GET /me`
- 5:50 PM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:go2}/comments`
- 5:55 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:go2}/comments` "Go. I will be on the bridge from 10 p.m. and I have told my family that Sunday is an hour longer and I am using it."

### Fri, Nov 5, 2027

- 10:03 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:go2}` "Five yeses by Thursday 4 p.m. Cutover begins Saturday November 6 at 10 p.m. Central, clocks change at 2 a.m., and every time in the runbook says which one it..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/events` "Gwendolyn away for Thanksgiving week"

### Sat, Nov 6, 2027

- 10:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trun2}/comments` "10:40 p.m. Saturday. Red Cedar pharmacy and St. Anselm hub first, as agreed. Meridian's conversion started at 11:02 on their clock. The counters at both ends..."

### Sun, Nov 7, 2027

- 6:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trun2}/comments` "Sunday 6:34 a.m. Central standard. The repeated hour came and went with no duplicate and no gap: 3,118 messages in the first 1:30, 3,009 in the second, both ..."
- 9:35 AM Ingrid Solheim: `GET /me`
- 9:39 AM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:trun2}/comments`
- 9:44 AM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:trun2}/comments` "The cabinet thing is a vendor clock setting, not ours, and the night nurse caught it from the card in four minutes. Please add it to the wave 3 notes. I have..."

### Mon, Nov 8, 2027

- 8:12 AM Pradeep Tathineni: `GET /me`
- 8:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 2: the Saturday bridge call, the repeated hour and Sunday's write-up"
- 8:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trun2}` "Wave 2 live November 6. The repeated hour ran clean on the corrected stamps. Two Red Cedar medication cabinets needed a manual refresh from a vendor clock se..."
- 2:54 PM Odell Prewitt: `GET /me`
- 2:58 PM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:trun2}/comments`
- 3:03 PM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:trun2}/comments` "Desk numbers for the Sunday: 22 calls from St. Anselm and Red Cedar, none about the recovery site, and the page was used once, by a new agent, for the cabine..."

### Tue, Nov 9, 2027

- 9:21 AM Darnell Whitfield: `GET /me`
- 9:25 AM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:cr2}/comments`
- 9:30 AM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:cr2}/comments` "Tested the cellular backups this morning with the main path pulled. Washburn took 38 seconds to move, Barron 41. That is too long for a registration at the f..."
- 2:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cr2}/comments` "Found it: the routers wait for three missed hellos on the main path before they trust the backup, and each hello is 10 seconds. Changed to a 1 second hello w..."

### Wed, Nov 10, 2027

- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cr2}`
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 3 cutover runbook: Bayfield Lakes, Barron Prairie and two clinics, on cellular backup"

### Thu, Nov 11, 2027

- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Go or no-go for Saturday November 13: the same five, a shorter list"
- 12:53 PM Tomasz Nowakowski: `GET /me`
- 12:57 PM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:go3}/comments`
- 1:02 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:go3}/comments` "Go from the hub. I told Darnell the cellular tests were the only thing I was waiting on, and he sent me a video of the Barron backup carrying a video call wh..."

### Fri, Nov 12, 2027

- 8:11 AM Gwendolyn Marsh: `GET /me`
- 8:15 AM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:go3}/comments`
- 8:20 AM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:go3}/comments` "Go. This is the last Saturday and I plan to sleep through the quiet part."
- 9:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:go3}` "Go from Gwendolyn, Tomasz, Lucinda, Ingrid and Odell by Friday 9:40 a.m. Cutover begins Saturday November 13 at 10 p.m."

### Sat, Nov 13, 2027

- 3:28 PM Darnell Whitfield: A backhoe cuts the Barron Prairie copper line at 3:15 Saturday afternoon. The router moves the hospital and clinic to cellular in 6 seconds and no registration desk notices.
- 4:43 PM Darnell Whitfield: `GET /me`
- 4:47 PM Darnell Whitfield: `GET /t/{org}/projects/{project:main}/items/{item:rbarron}/comments`
- 4:52 PM Darnell Whitfield: `POST /t/{org}/projects/{project:main}/items/{item:rbarron}/comments` "The backhoe got the copper at Barron at 3:15 this afternoon. Cellular took the hospital and clinic in 6 seconds and has carried them for an hour and a half. ..."
- 10:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trun3}/comments` "10:12 p.m. Bridge is open and Barron is still on cellular, so we go on that path and note it in the runbook. Bayfield Lakes' hub is first. Counters match at ..."

### Sun, Nov 14, 2027

- 6:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trun3}/comments` "Sunday 6:16. Wave 3 is live: Bayfield Lakes, Barron Prairie, Cumberland and Spooner. Meridian finished at 3:55. Barron ran on cellular for the whole conversi..."
- 11:05 AM Hal Brennerman: Hal posts Meridian's closing note to the Partnership: all five hospitals and nine clinics are on the shared record, and the standby has been the recovery path for the whole of the conversion. [S1:1]

### Mon, Nov 15, 2027

- 8:32 AM Pradeep Tathineni: `GET /me`
- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wave 3: Barron on cellular, the Saturday bridge call, the closing numbers"
- 9:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trun3}` "Wave 3 live November 13. The Barron copper was cut that afternoon, and the whole wave ran on the cellular backup. All 14 sites are on the shared record."
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "November 15: all three waves live, 14 sites on the shared record, standby proved three times"

### Tue, Nov 16, 2027

- 2:35 PM Rutger Halvorsen: `GET /me`
- 2:39 PM Rutger Halvorsen: `GET /t/{org}/projects/{project:main}/items/{item:u6}/comments`
- 2:44 PM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:u6}/comments` "Quarterly report for the committee went out this morning. Total capital committed is $126,940 with the three changes, against the $140,000 cap, and AWS spend..." [S1:9]

### Wed, Nov 17, 2027

- 8:08 AM Pradeep Tathineni: `GET /me`
- 8:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Declaring a disaster, running from AWS, and coming back: the infrastructure team's runbook" [S1:7]
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The service desk page: what to say, who may press the button, what comes next"

### Thu, Nov 18, 2027

- 9:06 AM Tomasz Nowakowski: `GET /me`
- 9:10 AM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:rb1}/comments`
- 9:15 AM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "I read the 31 steps on paper with a pen and found 3 places where a man on his second night shift would stop and call you. Step 14 does not say which of the t..."
- 3:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb1}` "Who may declare it and how, the order of the 31 steps with a clock time and an owner on each, how the 40 reserved hosts start from nothing, how to check the ..."

### Fri, Nov 19, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The infrastructure team runs a failover from the runbook while Pradeep only watches" [S1:5]
- 10:02 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}` "The AWS organization belongs to the Partnership and its root login is in Lucinda's safe. The carriers' contracts and the Meridian standby agreement are in th..."
- 10:16 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}` "Tomasz and Lucinda are the organization's administrators with hardware keys. Two of Tomasz's engineers can start a failover. Neon1's role is read-only from N..."
- 10:30 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}` "The runbook, the desk page, the security design 2.1, the three test reports, Meridian's letter and the as-built drawings for all 14 sites are on this project..."
- 10:44 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}` "Tomasz's engineers ran the failover alone on November 18. The desk's agents train on November 23 and 29 under Odell, and Ingrid walks the nurses through the ..."
- 10:58 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}` "The old interface hosts are read-only at Eau Claire and Tomasz switches them off on December 20, after 30 days of the shared record running without them. Mar..." (workaround) A handover step that depends on a date after the handover has to be marked done early, or the handover cannot be accepted..
- 11:12 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.opened_sensitive.
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}` "My AWS role is read-only from Monday and my seat on this project ends January 21, when care ends. Access to break-glass keys was never mine." (workaround) Operator access has no end date in the product, so the January 21 removal depends on neon1 remembering it..

### Mon, Nov 22, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eight hours a month for 60 days, answered the same day, defects free" [S1:6]
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover` [S1:4]

### Tue, Nov 23, 2027

- 8:06 AM Gwendolyn Marsh: `GET /me`
- 8:12 AM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/contract`
- 8:34 AM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:5]
- 8:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:01 AM Odell Prewitt: `GET /me`
- 9:05 AM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:rb2}/comments`
- 9:10 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:rb2}/comments` "First desk session this morning, 11 agents. I had them run the page with a mock call and the slowest did step 4 in 90 seconds. Two agents wanted the escalati..."

### Tue, Nov 30, 2027

- 9:35 AM Marcus Delacroix: `GET /me`
- 9:44 AM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{invoice:fin}/comments` "Final invoice of $33,340.00 is paid out of this afternoon's batch, NFRHP-ACH-46113. I checked its three change lines against the project and the PO ceiling b..."

### Wed, Dec 1, 2027

- 8:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Thu, Dec 2, 2027

- 10:04 AM Ingrid Solheim: `GET /me`
- 10:08 AM Ingrid Solheim: `GET /t/{org}/projects/{project:main}/items/{item:trn1}/comments`
- 10:13 AM Ingrid Solheim: `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "Nurses' walkthrough on Tuesday was two sessions at CVMC and one by video for the clinics, 74 people. The question I did not expect: what happens to a note I ..."
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "That one is Meridian's. In a failover the viewer is read-only, so notes during downtime go on paper and are keyed in afterward. I asked Hal to put one senten..."

### Wed, Dec 8, 2027

- 9:30 AM Sunil Venkataraman: Sunil sends Tomasz and Lucinda Meridian's five-day notice of a certificate change on December 15, with the exact time and the fallback if the tunnel does not come back by itself.

### Mon, Dec 13, 2027

- 8:37 AM Odell Prewitt: `GET /me`
- 8:41 AM Odell Prewitt: `GET /t/{org}/projects/{project:main}/items/{item:rb2}/comments`
- 8:46 AM Odell Prewitt: `POST /t/{org}/projects/{project:main}/items/{item:rb2}/comments` "Found an error in the page on a Sunday drill. Step 9 still lists Hal's first escalation number from August, and Meridian changed it in November. I called it ..."
- 10:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb2}` "One sheet, front and back. The incident commander and the administrator on call are both on the first line. Step 4 starts the failover, step 6 tells the unit..."
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Desk page corrected with Meridian's current number, reprinted for 14 sites"

### Wed, Dec 15, 2027

- 9:21 PM Tomasz Nowakowski: `GET /me`
- 9:25 PM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:rb1}/comments`
- 9:30 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "Meridian's certificate changed at 9:02 tonight as announced. The tunnel reconnected on its own in 4 minutes, the log age peaked at 7, and the desk's phone ne..." [S1:4]

### Mon, Dec 20, 2027

- 1:31 PM Tomasz Nowakowski: `GET /me`
- 1:35 PM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:h5}/comments`
- 1:40 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:h5}/comments` "The old interface hosts are off since 1 p.m. today, after 30 days without a message. I am leaving the disks in the cage until the end of January because Luci..."

### Wed, Dec 22, 2027

- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/issue`

### Thu, Dec 30, 2027

- 9:11 AM Marcus Delacroix: `GET /me`
- 9:20 AM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{invoice:care}/comments` "Year-end batch goes today and the care invoice is in it: $1,120.00, NFRHP-ACH-47802. Our bank clears it on the 31st."

### Fri, Dec 31, 2027

- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/payments`

### Tue, Jan 4, 2028

- 9:27 AM Lucinda Reyes: `GET /me`
- 9:31 AM Lucinda Reyes: `GET /t/{org}/projects/{project:main}/items/{item:rb1}/comments`
- 9:36 AM Lucinda Reyes: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "I have added three lines to the runbook's page 9 after reading the break-glass log for the quarter: two real sign-ins, both tests, and one by me that I did n..." [S1:6]

### Mon, Jan 10, 2028

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care2}/issue`

### Tue, Jan 11, 2028

- 3:39 PM Tomasz Nowakowski: `GET /me`
- 3:43 PM Tomasz Nowakowski: `GET /t/{org}/projects/{project:main}/items/{item:rb1}/comments`
- 3:48 PM Tomasz Nowakowski: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "Rotated the log key tonight from the runbook, no help. It is the first rotation I have done for a key I did not create, and Lucinda has the evidence file wit..."

### Thu, Jan 13, 2028

- 10:25 AM Joyce Lindqvist: Joyce sends Lucinda her review of the alternate environment's evidence for the annual risk analysis: no findings, two observations on account names, and a request to keep vendor clauses in one folder. [S1:6]

### Fri, Jan 14, 2028

- 7:54 AM Marcus Delacroix: `GET /me`
- 8:03 AM Marcus Delacroix: `POST /t/{org}/projects/{project:main}/items/{invoice:care2}/comments` "Last care block is paid, $1,120.00 by ACH, NFRHP-ACH-48155. The 15th lands on a Saturday so I sent it Friday."
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care2}/payments`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The annual risk analysis lists the alternate environment, with its controls and evidence, and the assessor has no findings"

### Tue, Jan 18, 2028

- 9:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` (workaround) A reading is one number, so the bill's parts and the carriers' charges that sit outside it live in a typed note, and the AWS invoice is not attached to the reading..
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "The alternate environment is running at $458,400 a year against the $1.26 million for the second room, 64 percent less, and below the $520,000 I aimed for. O..." [S1:9]

### Wed, Jan 19, 2028

- 9:11 AM Rutger Halvorsen: `GET /me`
- 9:15 AM Rutger Halvorsen: `GET /t/{org}/projects/{project:main}/items/{item:mcost}/comments`
- 9:20 AM Rutger Halvorsen: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "I will take $458,400 to the committee in March and it will be the first time a project of mine has come in under its operating estimate. I will not put the t..." [S1:9]
- 12:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What worked, and what I would ask for in the first week next time"
- 4:27 PM Gwendolyn Marsh: `GET /me`
- 4:31 PM Gwendolyn Marsh: `GET /t/{org}/projects/{project:main}/items/{item:retro}/comments`
- 4:36 PM Gwendolyn Marsh: `POST /t/{org}/projects/{project:main}/items/{item:retro}/comments` "You answered my question about the repeated hour: you did not think of it, and neither did I, or Meridian, or anyone on the bridge. I would add one line for ..."

### Fri, Jan 21, 2028

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
