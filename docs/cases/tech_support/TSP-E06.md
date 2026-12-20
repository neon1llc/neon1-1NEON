# TSP-E06: A human-services agency takes its email, files, sign-in and case system back from its managed-service provider

Tioga Valley Family Services (82 staff, about 100 Windows computers, 3 sites in Central New York), tech support, involved, full workflow, 2027-02-08 to 2027-10-08.

A Central New York family-services agency runs email, files, sign-in and its case-management app in its managed-service provider's datacenter. Pradeep assesses it, prices three exits, and carries the agency out in three phases: servers in one long Saturday, Microsoft 365 over eight weeks, then device management. A lost voicemail relay, a stalled domain transfer, an old-computer count and an unplanned fee fight make it harder than the plan.

Replay: 350 events, 332 calls; 325 native, 2 workaround, 7 gap, 16 outside 1NEON; 0 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Maureen Sciortino, Executive Director | admin | sponsor, signatory | Reads and writes on her phone before 8:30 and after 7; in Albany most Tuesdays and Thursdays; away July 19 to 23 |
| Dennis Ostrowski, Director of Finance and Operations | editor | budget_owner, decision_maker | At his desk 8:30 to 5; closes the books the first week of each month; mails checks Thursdays |
| Lucille Baptiste, Director of Clinical Programs | editor | case_system_owner | In supervision and court days most of the week; answers at lunch and after 5:30 |
| Raymond Szymanski, Operations Coordinator | editor | day_to_day_contact, future_it_owner | At the Cortland office 7:30 to 4; calls Lakeshore for every ticket; away May 24 to 28 for his wedding |
| Gwen Abernathy, HR and Compliance Manager | editor | privacy_officer | Works Tuesday to Friday; checks the project once a day, mid-morning |
| Tyrone Whitlock, Norwich Site Director | viewer | site_lead | Runs the Norwich office and does home visits; on the project from his phone after 4 |
| Kent Rasmussen, Account Executive, Lakeshore Technology Partners | outside 1NEON | outgoing_provider | Answers email within a day and phone calls within three |
| Dale Pruchnik, Senior Engineer, Lakeshore Technology Partners | outside 1NEON | outgoing_engineer | Works the datacenter on his own schedule; Raymond's only reliable contact there |
| Nadia Farouk, Implementation Lead, Pathmark Case Software | outside 1NEON | saas_vendor | Books conversions three weeks out; unreachable the last week of each quarter |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [ProArch (nonprofit MSP exit to Microsoft 365 and Intune), vendor case study, publication date not stated](https://www.proarch.com/case-studies/nonprofit-msp-exit-cloud-migration-case-study) (mid)
  1. "Every day, the 80 employees of a nonprofit human services agency in Central New York started work by asking someone else’s infrastructure for permission."
  2. "Email, files, Active Directory, and the LOB application lived in a private datacenter owned and controlled by the MSP limiting transparency."
  3. "~100 Windows endpoints were domain-joined, so policies, patching, provisioning, and support relied on connectivity to the MSP network."
  4. "Slow operations driven by onsite device imaging, MSP managed patching, network dependent security policies, and VPN based remote support."
  5. "ProArch started with an environmental assessment and laid out a clear architectural goal: eliminate every dependency on the MSP's datacenter"
  6. "Over eight weeks, each on-premises server workload was removed and replaced with a cloud equivalent"
  7. "On-premises Exchange → Exchange Online. Mailboxes migrated with no disruption to daily operations."
  8. "Primary LOB application → migrated from a Citrix session in the MSP’s facility to a cloud-based SaaS solution accessible from any browser."
  9. "ProArch migrated all servers in a single 10–12-hour window, applying DNS and network changes, running system acceptance tests, and bringing services back online."
  10. "New Windows devices enrolled directly into Intune via Entra join no imaging, no on-site setup required."

## Log

### Mon, Feb 8, 2027

- 7:48 AM Maureen Sciortino: Maureen reads Lakeshore's renewal letter before staff arrive: three more years at 18 percent more, and a case manager hired in January still has no laptop. `POST /auth/signup` "Maureen Sciortino" [S1:1]
- 7:56 AM Maureen Sciortino: `GET /me`
- 8:22 AM Maureen Sciortino: `POST /t/{org}/projects` "Get out from under the MSP"
- 8:49 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items` "We have to ask Lakeshore's computers for permission every morning" [S1:1]
- 9:18 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items` "What Lakeshore runs for us, as far as I know" [S1:2]
- 9:33 AM Maureen Sciortino: `POST /t/{org}/docs` "lakeshore-msa-2024-signed.pdf"
- 9:33 AM Maureen Sciortino: `POST /t/{org}/docs/{doc:msa}/done?p={project:main}`
- 7:09 PM Pradeep Tathineni: `GET /me`
- 7:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 7:44 PM Pradeep Tathineni: `POST /t/{org}/chat` "Maureen, Pradeep at neon1. This page is free while we find out whether I fit: three people, 50 items, 10 files. Could you add Raymond and Dennis, and could t..."

### Tue, Feb 9, 2027

- 7:41 AM Maureen Sciortino: `GET /me`
- 7:52 AM Maureen Sciortino: `POST /t/{org}/members/invite`
- 10:20 AM Raymond Szymanski: `GET /me`
- 10:34 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:mine}/comments` "I open about forty tickets a month with Lakeshore. A password reset is same day, anything with a new computer is two to five weeks, and the laptop for the Ja..." [S1:4]
- 12:58 PM Dennis Ostrowski: `GET /me`
- 1:11 PM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "For the record, we pay Lakeshore $9,450 a month and have for three years. The renewal is $11,150 a month for 36 months. I need to know what leaving costs bef..."

### Thu, Feb 11, 2027

- 2:07 PM Maureen Sciortino: Forty minutes on a call: Maureen, Raymond and Dennis. Raymond reads the renewal letter aloud, Dennis finds the termination page in the contract, and nobody can say who holds the domain name.
- 7:38 PM Pradeep Tathineni: `GET /me`
- 7:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What exactly sits in Lakeshore's datacenter?" [S1:2]
- 8:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What does the contract let you do, and what does leaving cost?"
- 8:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What breaks the day a computer cannot reach Lakeshore's network?" [S1:3]
- 8:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The computer list from Lakeshore's management portal, as a spreadsheet"
- 8:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The exit and termination pages of the contract, and the last twelve invoices"

### Fri, Feb 12, 2027

- 8:11 AM Raymond Szymanski: `GET /me`
- 8:26 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:dep}/comments` "Things I know go through Lakeshore: the three sites' tunnels, every scanner that emails to a folder, the hotline voicemail that lands in a mailbox, and the b..." [S1:3]

### Tue, Feb 16, 2027

- 9:34 AM Raymond Szymanski: Dale at Lakeshore tells Raymond the export is 'a billing report, not a deliverable', then sends it anyway after Raymond mentions the contract's data-return clause.
- 9:52 AM Raymond Szymanski: `POST /t/{org}/docs` "lakeshore-endpoint-export-0216.csv"
- 9:52 AM Raymond Szymanski: `POST /t/{org}/docs/{doc:devs}/done?p={project:main}`
- 9:58 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:devlist}/comments` "Export has 104 rows. By my count 97 are staff computers, 4 are servers and 3 are printers Lakeshore counts as devices. Dale says anything with 'Win10' in the..." [S1:3]

### Wed, Feb 17, 2027

- 5:22 PM Dennis Ostrowski: `GET /me`
- 5:40 PM Dennis Ostrowski: `POST /t/{org}/docs` "lakeshore-exit-pages-and-invoices-2026.pdf"
- 5:41 PM Dennis Ostrowski: `POST /t/{org}/docs/{doc:msapdf}/done?p={project:main}`
- 5:49 PM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:ctr}/comments` "Section 14.3: on termination Lakeshore returns 'client data in a standard format on request' and may charge its then-current hourly rate, which on the invoic..."
- 7:06 PM Pradeep Tathineni: `GET /me`
- 7:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six servers in Lakeshore's building, per a 2023 build sheet" [S1:2]
- 7:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "97 staff computers, every one joined to Lakeshore's domain" [S1:3]
- 7:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three offices, three ways onto the internet, one set of tunnels" [S1:4]
- 8:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The warm line cannot lose a night of voicemail"
- 8:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "State billing closes on the fifth of each month"
- 8:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lakeshore's notice date is June 30 and its term ends August 31"

### Thu, Feb 18, 2027

- 7:41 PM Pradeep Tathineni: A public registry lookup for tiogavalleyfs.org shows a reseller account named for Lakeshore as the registrar contact. The agency has never held a login for its own domain.
- 7:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lakeshore holds the registration for tiogavalleyfs.org"
- 8:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Exchange 2016 stopped getting security fixes in October 2025"
- 8:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The provider we are leaving has to help us leave"
- 8:37 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "On the Monday after each move, people open the same folders and mail" [S1:7]
- 8:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A test voicemail reaches the on-call phone before the old rule is turned off"

### Fri, Feb 19, 2027

- 8:39 AM Raymond Szymanski: `GET /me`
- 8:47 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:rk1}/comments` "I never had a login for the domain. Dale told me once he renews it every year for us, and I never asked what the renewal costs or whose name it is under."

### Mon, Feb 22, 2027

- 7:36 AM Maureen Sciortino: `GET /me`
- 7:47 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "The warm line takes about thirty messages on a normal night and over a hundred after a bad weekend. If one of those is a mother saying her son did not come h..."
- 8:06 PM Pradeep Tathineni: `GET /me`
- 8:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Understood. I will treat this as the thing that decides the mail cutover date, not the other way round. A test message at night on both paths, with Raymond h..."
- 8:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Systems that stop working without Lakeshore's network"
- 8:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Days from a new hire's first day to a computer they can work on" [S1:4]
- 8:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Mar 8, 2027

- 3:41 PM Dale Pruchnik: After two nudges from Raymond, Dale sends a read-only domain account and a view of the mail server's settings. The account expires in ten days.
- 7:52 PM Pradeep Tathineni: `GET /me`
- 8:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dc}/comments` "Read the servers tonight with Dale's account. Domain controllers are on Windows Server 2012 R2, Exchange is two cumulative updates behind, the file server ho..." [S1:5]
- 8:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dev}/comments` "Against the export: 31 of the 97 computers have processors too old for Windows 11, and 12 of those are laptops that go to home visits. That is a purchase dec..."
- 8:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:dep}/comments` "Policies that need Lakeshore's network: nine drive mappings, the scanner mail relay at all three sites, the printer queues, the voicemail rule, the Cortland ..." [S1:3]

### Tue, Mar 9, 2027

- 7:28 AM Raymond Szymanski: `GET /me`
- 7:40 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:dep}/comments` "The Norwich time clock logs overnight staff in through the domain too. I forgot it because it has never broken in three years."

### Wed, Mar 10, 2027

- 7:44 PM Pradeep Tathineni: `GET /me`
- 8:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Take back servers, mail, files, sign-in and every computer, in three phases" [S1:6]
- 8:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Servers, mail, files and sign-in only; Lakeshore keeps managing the computers"
- 8:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: The work of A, billed by the hour at $135, 250 to 340 hours"
- 9:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Mar 12, 2027

- 8:02 AM Dennis Ostrowski: `GET /me`
- 8:21 AM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I can put $36,900 against $401,400 of renewal, but what does it cost per year to run all this afterward? I need the new annual number next to Lakeshore's $11..."
- 6:10 PM Pradeep Tathineni: `GET /me`
- 6:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Running cost after A: about $5,400 for seats, about $1,100 for a small Azure bill, and Pathmark's license, which you already have. Call it $7,000 a year, plu..."

### Mon, Mar 15, 2027

- 7:50 AM Maureen Sciortino: `GET /me`
- 7:58 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "My fear is that Lakeshore finds out and starts to drag its feet. Do we tell them before we sign with you, or after the first server is out?"
- 5:30 PM Raymond Szymanski: `GET /me`
- 5:37 PM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Under B my computers still phone Lakeshore for everything and I still fight them over patches. I would rather learn Intune once than pay $4,100 a month to ke..."
- 8:15 PM Pradeep Tathineni: `GET /me`
- 8:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Maureen, I would tell them after the domain is in your name and the first test copy of the servers exists. Giving notice is Dennis's letter, due June 30, and..."

### Wed, Mar 17, 2027

- 7:04 PM Pradeep Tathineni: `GET /me`
- 7:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Finance Committee's yes to option A, $36,900, over Dennis's $25,000 limit"

### Mon, Mar 22, 2027

- 10:12 AM Dennis Ostrowski: The Cayuga Valley Community Fund emails Dennis an award of $30,000 for technology independence, to be spent and reported by September 30.
- 11:03 AM Dennis Ostrowski: `GET /me`
- 11:08 AM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:dates}/comments` "The fund's award is $30,000 and its letter wants invoices by phase, each tied to the grant line, not one lump at the end. September 30 is a hard stop for spe..."
- 7:31 PM Pradeep Tathineni: `GET /me`
- 7:40 PM Pradeep Tathineni: Pradeep looks for a way to mark each invoice line with the funder and budget line Dennis's grant report needs, and finds only a free-text note on the invoice. **(gap)** An invoice has lines and a note but no funder or grant-line field, so Dennis would rebuild the grant report by hand from each invoice's note..

### Thu, Mar 25, 2027

- 5:40 PM Dennis Ostrowski: The Finance Committee meets over takeout in the Cortland conference room. Dennis presents the yearly-cost comparison; the treasurer asks only what happens if Lakeshore walks away mid-move.

### Fri, Mar 26, 2027

- 9:09 AM Dennis Ostrowski: `GET /me`
- 9:18 AM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:vote1}/comments` "The committee voted four to one for option A. The condition is that the final invoice is not paid until Maureen has accepted the handover in writing, and the..."
- 6:41 PM Pradeep Tathineni: `GET /me`
- 6:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vote1}`
- 7:03 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 7:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 7:21 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 7:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 7:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Mar 29, 2027

- 12:41 PM Lucille Baptiste: `GET /me`
- 12:52 PM Lucille Baptiste: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "CaseFile Pro is the one thing that cannot be a surprise. Pathmark's rep says six weeks to convert, and my staff close notes the last week of every month. Pic..." [S1:8]
- 7:18 PM Pradeep Tathineni: `GET /me`
- 7:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Lucille, the conversion will not start before the first week of May and the cutover is Saturday, June 12, a week after your May billing is in. If Pathmark's ..."

### Tue, Mar 30, 2027

- 7:41 AM Maureen Sciortino: `GET /me`
- 7:44 AM Maureen Sciortino: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 7:52 AM Maureen Sciortino: `POST /t/{org}/agreement/sign`
- 7:58 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 8:06 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Signed from my car in the Albany garage before a nine o'clock. Raymond and Dennis can tell you the rest of my week is meetings, so write things down and I wi..."
- 10:04 AM Gwen Abernathy: `GET /me`
- 10:19 AM Gwen Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:rk3}/comments` "Our funders' contracts say client records may not leave our control, and they name Lakeshore as the processor. Before anything is copied I need to know where..."
- 5:12 PM Tyrone Whitlock: `GET /me`
- 5:19 PM Tyrone Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:net}/comments` "Norwich's DSL tests at 11 down and under 1 up. If everyone's web traffic stops going through Syracuse it will feel faster, but the upload will not hold fifte..."
- 6:48 PM Pradeep Tathineni: `GET /me`
- 6:56 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 7:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 7:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 7:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rk3}/comments` "Gwen, copies move only between accounts in Tioga Valley's name, over encrypted links, and I will not hold any copy on neon1's own systems. I get access as a ..."

### Wed, Mar 31, 2027

- 9:40 AM Dennis Ostrowski: `GET /me`
- 9:46 AM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Deposit invoice is in. Put PO TV-27-0412 on it or AP will not pay it; I will mail a check on Thursday, April 8."

### Mon, Apr 5, 2027

- 7:52 AM Pradeep Tathineni: `GET /me`
- 8:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Assessment and plan" [S1:5]
- 8:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Take back control" [S1:9]
- 8:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Microsoft 365 over eight weeks" [S1:6]
- 8:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Computers and Intune"
- 8:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Exit, runbook and handover"
- 8:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Dependency map and exit plan"
- 8:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "All six servers out of Lakeshore's building" [S1:9]
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Mail, files and sign-in in Microsoft 365"
- 8:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "CaseFile Pro replaced by Pathmark in its own cloud"
- 8:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Every computer in Intune, every VPN gone"
- 8:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Runbook, rehearsed, and Lakeshore's exit record"
- 8:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Servers and domain"
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Mail and files"
- 8:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Computers and sign-in"
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Case system"
- 9:06 AM Pradeep Tathineni: `POST /t/{org}/events` "Monday check-in: Raymond and Pradeep"
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open Tioga Valley's own Microsoft 365 and Azure accounts"
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move tiogavalleyfs.org out of Lakeshore's reseller account" [S1:5]
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ask Lakeshore in writing for the unlock code and the DNS zone file"
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read all six servers and write the dependency map"
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gwen's written rules for client records during the move"
- 10:12 AM Raymond Szymanski: `GET /me`
- 10:26 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:t2a}/comments` "Email went to Kent and Dale at 10:20 with Maureen copied. Kent answered in four minutes that he would look into it, which is how every one of these starts."

### Tue, Apr 6, 2027

- 10:15 AM Gwen Abernathy: `GET /me`
- 10:28 AM Gwen Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "My page: copies live only inside accounts we own, each copy is deleted at the source within 30 days of acceptance, and every bulk copy gets a line in a log I..."

### Wed, Apr 7, 2027

- 3:42 PM Kent Rasmussen: Kent answers Raymond: the unlock code needs a signed transfer form from the registrar's authorized contact, who is Dale, plus a $60 admin fee, and takes five business days.

### Thu, Apr 8, 2027

- 4:55 PM Dennis Ostrowski: Dennis cuts check 11407 for the $11,070 deposit and drops it in the Cortland post office box on his way home.
- 7:36 PM Pradeep Tathineni: `GET /me`
- 7:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 7:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2a}/comments` "Raymond, ask Kent for the code, not the form: a registrar must release it on the registrant's request and a signed authorization is not what ICANN asks for. ..."
- 8:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Saturday April 24: all six servers move in one window" [S1:9]
- 8:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 8:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week one: accounts open, domain request waiting on Lakeshore"
- 8:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Opened the two accounts with Raymond, set up parts, labels and deliverables, read Dale's first server list"

### Mon, Apr 12, 2027

- 7:41 PM Pradeep Tathineni: `GET /me`
- 7:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "DNS today: 31 records, six nobody can explain" [S1:5]
- 8:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two service accounts are domain administrators with 2019 passwords"
- 8:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:srv}/comments` "Exchange lets four addresses relay mail without signing in: three are the scanners and one is labelled 'pbx', which I cannot place. I have put it in the plan..."

### Tue, Apr 13, 2027

- 9:58 AM Raymond Szymanski: `GET /me`
- 10:04 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:srv}/comments` "The pbx entry is the old phone box from before 2022; we have not used it since the new phone vendor came. I would leave it off the list."

### Wed, Apr 14, 2027

- 1:50 PM Dale Pruchnik: After Raymond phones him Monday and again Wednesday, Dale emails the unlock code and the zone file without the form or the fee. He writes 'next time open a ticket'. **(gap)** Dale at Lakeshore does real work on every step of the exit but cannot be on the project, so his side lives in Raymond's forwarded email..
- 6:18 PM Pradeep Tathineni: `GET /me`
- 6:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Code is in and the transfer was started at 5:40 this afternoon from Maureen's registrar account. The clock runs five days, so it finishes about the 20th or 2..."

### Thu, Apr 15, 2027

- 6:05 PM Pradeep Tathineni: `POST /t/{org}/docs` "dependency-map-and-exit-plan-v1.pdf" [S1:5]
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:plan}/done?p={project:main}`
- 6:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`
- 6:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Saturday acceptance list: all six servers answer from Azure and 32 tests pass"
- 6:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Dependency map, zone file review, service accounts, relay list and the window's acceptance tests"

### Fri, Apr 16, 2027

- 8:40 AM Kent Rasmussen: Kent emails Dennis an exit-assistance estimate: 64 hours at $155, $9,920, 'to cover data return, cutover support and decommissioning', due before any work begins.
- 9:05 AM Dennis Ostrowski: `GET /me`
- 9:21 AM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:ctr}/comments` "Kent wants $9,920 up front for 'exit assistance'. I will not sign that without knowing what Lakeshore actually has to do. Pradeep, how many hours of their ti..."
- 7:46 PM Pradeep Tathineni: `GET /me`
- 7:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ctr}/comments` "I count 14 hours of Lakeshore's time: host the copy tool on their hypervisor, be on the phone all day Saturday, and later take the domain controllers off the..."
- 8:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lakeshore's written cap on exit hours: 24 hours, $3,720"

### Mon, Apr 19, 2027

- 7:02 PM Pradeep Tathineni: `GET /me`
- 7:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Dennis, I have not seen the deposit check, and the Monday mail at my box had nothing from Cortland. If it was posted April 8 it should have been here by now."
- 7:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Apr 20, 2027

- 9:14 AM Dennis Ostrowski: `GET /me`
- 9:19 AM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Posted April 8 from Cortland, so it is lost. I stopped check 11407 at the bank this morning and will send the $11,070 by ACH today instead; the bank wants tw..."
- 3:10 PM Kent Rasmussen: Kent writes back that Lakeshore will accept 24 hours at $155 as a cap, Saturday included, if Dennis signs the work order by Wednesday. He still sounds sure the renewal is on the table.

### Wed, Apr 21, 2027

- 7:46 AM Maureen Sciortino: `GET /me`
- 7:53 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items/{item:win}/comments` "Go on Saturday. I am at the state training in Albany through Friday noon, Raymond holds the on-call phone, and I will keep mine on all day if you need a deci..."
- 10:32 AM Raymond Szymanski: `GET /me`
- 10:40 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "The registrar emailed at 9:58: transfer complete, tiogavalleyfs.org is in Maureen's account and the old reseller record is gone. I changed the registrar pass..."
- 10:52 AM Raymond Szymanski: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`
- 6:50 PM Pradeep Tathineni: `GET /me`
- 6:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cap}` "Dennis signed Lakeshore's work order Wednesday morning for up to 24 hours at $155, $3,720, Saturday's window counted inside it. Kent's written yes is in the ..."

### Thu, Apr 22, 2027

- 10:05 AM Dennis Ostrowski: Dennis sends the $11,070 deposit by ACH from the agency's bank and writes the check number and the stop-payment confirmation on the invoice copy for the file.

### Fri, Apr 23, 2027

- 10:15 AM Pradeep Tathineni: `GET /me`
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Sat, Apr 24, 2027

- 5:35 AM Pradeep Tathineni: `GET /me` [S1:9]
- 5:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Window open at 5:48. Replication is caught up on all six servers and Dale is on the bridge. I will post here at each step; nothing is expected from anyone un..."
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chkwin}/comments` "10:50: public DNS and the internal records now point at Azure, the tunnels re-established from Norwich and Owego, and Cortland's first test sign-in passed. T..." (workaround) A timed cutover run sheet has no home, so each step and its clock time is posted as a comment on the acceptance check.. [S1:9]
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chkwin}/comments` "3:40: Exchange's data disk stopped at 91 percent with checksum errors from an old snapshot chain on Lakeshore's side. Dale is merging the snapshots, which ta..." [S1:9]
- 6:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkwin}` [S1:9]
- 6:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "6:20: all six servers run from Azure and 32 of 32 tests pass. The window ran 12 hours and 30 minutes, thirty minutes over, because of the Exchange disk. Plea..."
- 6:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Saturday window from 5:30 a.m., the Exchange disk repair on the bridge and the acceptance tests"

### Sun, Apr 25, 2027

- 9:30 AM Raymond Szymanski: `GET /me`
- 9:41 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:win}/comments` "Sunday check from my kitchen: Outlook, the S drive over the VPN and the Citrix page all opened. I saved a file at 8:30 and it is there now."

### Mon, Apr 26, 2027

- 8:42 AM Lucille Baptiste: `GET /me`
- 8:50 AM Lucille Baptiste: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Seven warm-line messages sat in the phone vendor's portal from Saturday night to this morning and the on-call phone got none of them. Shanice found out becau..."
- 9:06 AM Raymond Szymanski: Raymond phones the phone vendor's support line at 8:40 and is on hold twenty minutes. The vendor changes its mail destination to the new server's address at 9:05.
- 9:20 AM Pradeep Tathineni: `GET /me`
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Warm-line voicemail stopped reaching the on-call phone from Saturday 6 p.m. until Monday 9:05 a.m."
- 9:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Lucille, Maureen, Raymond: the warm-line gap is mine and it is open on the project as an incident. The vendor's gateway now sends to the new server and Raymo..."
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "All seven messages were recovered from the vendor's portal and Shanice had called every family back by 11:30. I owe Maureen a written cause for the county fi..."
- 10:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 7:40 PM Maureen Sciortino: `GET /me`
- 7:48 PM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I phoned our county liaison this afternoon so she heard it from me. I am not unhappy that it broke on a Saturday when it was found by Monday, but I want the ..."

### Tue, Apr 27, 2027

- 9:52 PM Pradeep Tathineni: `GET /me`
- 9:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Night test at 9:10 p.m.: Raymond left two messages on the warm line, one at 9:10 and one at 9:40. Both reached Shanice's phone within a minute and both showe..."
- 10:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`
- 10:07 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:win}`

### Thu, Apr 29, 2027

- 7:12 PM Pradeep Tathineni: `GET /me`
- 7:26 PM Pradeep Tathineni: `POST /t/{org}/docs` "server-move-acceptance-record-0424.pdf"
- 7:27 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:acc}/done?p={project:main}`
- 7:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Phase one done: six servers in the agency's Azure, one voicemail gap closed"

### Fri, Apr 30, 2027

- 7:38 AM Maureen Sciortino: `GET /me`
- 7:46 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I read the written cause and it is the kind I can hand to the county. My conditions are met: the domain is mine and the servers are in our own account. Denni..."

### Mon, May 3, 2027

- 10:50 AM Dennis Ostrowski: Dennis emails and certified-mails the non-renewal letter to Lakeshore's president. The certified receipt comes back signed Wednesday.
- 6:40 PM Pradeep Tathineni: `GET /me`
- 6:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Sync 82 accounts to Microsoft and fix the ones that will not" [S1:6]
- 7:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move 82 mailboxes in four batches, Cortland first and the warm line last" (workaround) There is no per-person move list, so 82 people are split across four sub-tasks by site and nobody can see who is moved or waiting.. [S1:7]
- 7:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot batch: Maureen, Dennis, Raymond, Lucille, Gwen and Tyrone"
- 7:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cortland, 34 mailboxes, Tuesday evening"
- 7:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Norwich and Owego, 42 mailboxes, Thursday evening"
- 7:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nine shared mailboxes and the warm line, then the public mail record"
- 7:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scan-to-email at Cortland, Norwich and Owego"
- 7:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the S drive into SharePoint and OneDrive without changing where anyone looks" [S1:6]
- 7:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "CaseFile Pro to Pathmark: two conversions, Lucille's staff check, cutover June 12" [S1:8]

### Tue, May 4, 2027

- 11:10 AM Nadia Farouk: Nadia sends Pathmark's plan: test extract on May 17, a second pass June 1, cutover Saturday June 12 if the test is clean, and a conversion fee of $9,800 invoiced to the agency. [S1:8]

### Wed, May 5, 2027

- 12:30 PM Lucille Baptiste: `GET /me`
- 12:41 PM Lucille Baptiste: `POST /t/{org}/projects/{project:main}/items/{item:pm}/comments` "Two of my supervisors will check fifty records each against the Citrix copy, and I want the same fifty on both screens side by side. If Pathmark's team canno..."

### Thu, May 6, 2027

- 6:25 PM Pradeep Tathineni: `GET /me`
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:sync}/comments` "Six of the 82 accounts would not sync: three because of a duplicate address from the old Exchange, two with a name that has a trailing space, and Raymond's, ..."
- 6:56 PM Pradeep Tathineni: `POST /t/{org}/events` "Raymond away: wedding and honeymoon"

### Fri, May 7, 2027

- 5:58 PM Pradeep Tathineni: `GET /me`
- 6:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sync}`

### Tue, May 11, 2027

- 5:52 PM Pradeep Tathineni: `GET /me`
- 8:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:b1}/comments` "Six mailboxes moved between 6:10 and 7:40 and all six reopened Outlook without a new profile. Maureen's oldest 14 GB is copying to an online archive and shou..." [S1:7]
- 8:08 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:b1}`

### Tue, May 18, 2027

- 12:14 PM Lucille Baptiste: `GET /me`
- 12:22 PM Lucille Baptiste: `POST /t/{org}/projects/{project:main}/items/{item:pm}/comments` "Notes and client demographics match on all hundred records. Every attachment from before March 2026 is blank, which Theo counted at about 1,900 PDFs, and two..."
- 6:40 PM Pradeep Tathineni: `GET /me`
- 6:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pm}/comments` "I sent Nadia Lucille's list and the two form IDs and asked for the attachments table to be re-read on the second pass. She says it is a known gap in how they..."
- 9:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:b2}/comments` "Thirty-four Cortland mailboxes moved from 6:30 to 9:20. Two had a calendar delegate who could not see the other's entries and I fixed both before I stopped. ..." [S1:7]
- 9:53 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:b2}`

### Wed, May 19, 2027

- 7:42 AM Raymond Szymanski: `GET /me`
- 8:15 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:b2}/comments` "Seven people could not open Outlook at 7:45 and I had to delete their profiles one by one, about four minutes each. Nobody lost mail. After the first hour th..."
- 10:15 PM Pradeep Tathineni: `GET /me`
- 11:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:b4}/comments` "Night test at 11:10 and 11:40 through every sender. The phone vendor's gateway and the two Cortland scanners delivered to Shanice's phone or the intake folde..." [S1:7]
- 11:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:scan}/comments` "Norwich's scanner is a 2014 model that cannot use current encryption and sits on a DSL address that changes, so an address-based relay will not work for it. ..."

### Thu, May 20, 2027

- 4:40 PM Tyrone Whitlock: `GET /me`
- 4:46 PM Tyrone Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:scan}/comments` "Intake scans about forty documents a day to email at Norwich and my staff do it between home visits. If the answer is a new scanner I need a price and a date..."
- 5:40 PM Pradeep Tathineni: `GET /me`
- 10:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:b3}/comments` "Forty-two Norwich and Owego mailboxes moved between 6:05 and 8:50. One Owego intern's mailbox was empty because her account was created that morning and I mo..." [S1:7]
- 10:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:b3}`
- 10:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scan-to-email at three sites and the badge door's sign-in link"

### Fri, May 21, 2027

- 9:30 AM Dennis Ostrowski: `GET /me`
- 9:41 AM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:chgs}/comments` "Is this not in option A already? I read 'mail' as including scan to email, and I would like to know why it is $2,200 on top before I show the committee anoth..."
- 6:52 PM Pradeep Tathineni: `GET /me`
- 7:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chgs}/comments` "Fair question. The mailboxes and the shared boxes were in A, and the scanners at Cortland and Owego will be done without charge. What was not in A, because t..."
- 7:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:b4}/comments` "Nine shared mailboxes are in and the warm line's old rule is off. At 7:10 I changed the public mail record at Maureen's registrar from Lakeshore's filter to ..." [S1:7]
- 7:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:b4}`
- 7:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chgs}` "The plan counted scanners as part of mail, but the Cortland badge door asks the old domain controller who may enter, and Norwich's scanner cannot be made to ..."

### Mon, May 24, 2027

- 7:49 AM Maureen Sciortino: `GET /me`
- 7:55 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items/{item:chgs}/approve-change`

### Wed, May 26, 2027

- 7:31 PM Pradeep Tathineni: `GET /me`
- 7:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:files}/comments` "The copy is at 70 percent. 212 files have paths over 400 characters and cannot go into SharePoint as they are; I shorten the folder names above them and writ..." [S1:6]

### Fri, May 28, 2027

- 10:10 AM Gwen Abernathy: `GET /me`
- 10:22 AM Gwen Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:files}/comments` "The Clinical and Personnel folders may keep only the people they have now, and I found two former supervisors still on the Clinical list. Remove them before ..."

### Tue, Jun 1, 2027

- 2:30 PM Nadia Farouk: Pathmark delivers the second test copy with the attachments table re-read, 1,914 PDFs now attached to the right clients. Nadia warns that she is out of reach for the last week of the quarter. [S1:8]

### Wed, Jun 2, 2027

- 12:12 PM Lucille Baptiste: `GET /me`
- 12:25 PM Lucille Baptiste: `POST /t/{org}/projects/{project:main}/items/{item:pm}/comments` "A hundred records checked, no differences, every attachment opens and the supervision forms are on the right clients. Go for Saturday the 12th. My staff fini..." [S1:8]

### Fri, Jun 4, 2027

- 9:05 PM Pradeep Tathineni: `GET /me`
- 9:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:files}/comments` "Friday evening: the department libraries are live as the same drive letters, Desktop and Documents sync to each person's OneDrive, and the old S drive is rea..."

### Mon, Jun 7, 2027

- 7:35 AM Raymond Szymanski: `GET /me`
- 7:58 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:files}/comments` "Eleven calls Monday morning, down from forty after the mail week. Most were a red X on the S drive from a laptop that woke up before its Wi-Fi did; I walked ..."
- 7:05 PM Pradeep Tathineni: `GET /me`
- 7:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:files}`

### Sat, Jun 12, 2027

- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pm}/comments` "Cutover done. Final extract left Citrix at 8 last night, Pathmark loaded it by 3 this afternoon, and Lucille's two supervisors opened twenty records each aga..." [S1:8]

### Mon, Jun 14, 2027

- 8:25 AM Lucille Baptiste: `GET /me`
- 8:41 AM Lucille Baptiste: `POST /t/{org}/projects/{project:main}/items/{item:pm}/comments` "All 31 clinicians signed in this morning with no calls to Raymond, and it opens from the home-visit laptops without the VPN. Dennis's test of the state billi..."

### Fri, Jun 25, 2027

- 10:40 AM Pradeep Tathineni: `GET /me`
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/docs` "microsoft-365-and-pathmark-cutover-record.pdf"
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:cut}/done?p={project:main}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Eight weeks done: mail, files and the case system have left Lakeshore" [S1:6]
- 11:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Jun 28, 2027

- 7:02 PM Pradeep Tathineni: `GET /me`
- 7:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "31 business laptops to replace the computers that cannot run Windows 11" [S1:10]

### Tue, Jun 29, 2027

- 9:36 AM Dennis Ostrowski: `GET /me`
- 9:44 AM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:plap}/comments` "The Finance Committee approved the $24,180 line on the 24th, charged against the Cayuga grant, and the order is placed for two shipments. The reseller says f..."
- 7:31 PM Pradeep Tathineni: `GET /me`
- 7:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Four on-site days to rejoin the 66 computers that are not being replaced" [S1:3]

### Thu, Jul 1, 2027

- 7:36 AM Maureen Sciortino: `GET /me`
- 7:42 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/items/{item:chgd}/approve-change`

### Thu, Jul 15, 2027

- 10:48 AM Gwen Abernathy: `GET /me`
- 10:55 AM Gwen Abernathy: `POST /t/{org}/projects/{project:main}/stream` "I clicked a link in an email that looked like it came from Maureen and typed my password on a page that was not ours. It was about 10:30 this morning and I t..."
- 6:40 PM Pradeep Tathineni: `GET /me`
- 6:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gwen's password was typed into a fake sign-in page; the second step stopped the attacker" [S1:10]
- 7:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`

### Tue, Jul 20, 2027

- 4:50 PM Tyrone Whitlock: `GET /me`
- 5:02 PM Tyrone Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:net}/comments` "Marisol got a new phone on a home visit this morning and could not get past the second sign-in, so she did her notes on paper until 3. Is there a way for her..."
- 7:14 PM Pradeep Tathineni: `GET /me`
- 7:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:net}/comments` "Yes. Each person gets a temporary pass from Raymond that lets them set up a new phone in ten minutes, and Marisol's phone is the first one I will walk throug..."

### Fri, Jul 23, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`

### Tue, Jul 27, 2027

- 6:10 PM Pradeep Tathineni: `GET /me` [S1:10]
- 6:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:plap}/comments` "The first lot of 16 arrived Friday and I enrolled them by serial number from here before Raymond unboxed one. Marisol's replacement went from the box to a si..." [S1:10]
- 6:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`

### Fri, Aug 6, 2027

- 4:30 PM Tyrone Whitlock: `GET /me`
- 4:44 PM Tyrone Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:net}/comments` "The cable company moved Norwich's install from the 9th to the 16th without calling anyone, and I only found out by calling them. Until then everything at Nor..." [S1:4]

### Mon, Aug 16, 2027

- 7:20 PM Pradeep Tathineni: `GET /me`
- 7:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Switch off both domain controllers and replace every password they knew" [S1:2]
- 7:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`
- 7:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Aug 31, 2027

- 4:40 PM Kent Rasmussen: On Lakeshore's last day Kent emails Maureen the termination acknowledgement, a release of the agency's data, and a final invoice for 21 of the 24 capped hours: $3,255.

### Wed, Sep 1, 2027

- 7:50 AM Dennis Ostrowski: `GET /me`
- 8:02 AM Dennis Ostrowski: `POST /t/{org}/projects/{project:main}/items/{item:cap}/comments` "Lakeshore billed 21 hours, $3,255, against a $3,720 cap, and I paid it from the grant's exit line. That is $6,665 less than the $9,920 they first wanted."
- 7:05 PM Pradeep Tathineni: `GET /me`
- 7:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Lakeshore's written release, and its hypervisor and mail-filter accounts closed"
- 7:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 7:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add a person, take one away, replace a laptop, read an alert, and who to call"
- 8:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raymond adds a new hire, wipes a laptop and answers an alert while I watch"
- 8:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What the warm line and the Norwich scanner had in common"

### Thu, Sep 9, 2027

- 7:31 AM Raymond Szymanski: `GET /me`
- 7:44 AM Raymond Szymanski: `POST /t/{org}/projects/{project:main}/items/{item:tr}/comments` "I did the second laptop from the runbook without looking at Pradeep, and it was twelve minutes. I would add a line about what to do when the license count sa..."

### Fri, Sep 10, 2027

- 10:05 AM Gwen Abernathy: `GET /me`
- 10:19 AM Gwen Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "I put a reminder on my calendar for the first week of each quarter to read the sign-in report and the permission export for the Clinical folders. That is min..."

### Mon, Sep 13, 2027

- 7:10 PM Pradeep Tathineni: `GET /me`
- 7:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raymond owns people, laptops and the license count; Gwen owns the quarterly access review"
- 7:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every account, domain and subscription is in Tioga Valley's name, and mine ends October 8"
- 7:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook, rehearsal with Raymond, the handoff pages, Lakeshore's exit record and the closing notes"
- 8:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:14 PM Pradeep Tathineni: `POST /t/{org}/docs` "runbook-exit-record-and-device-report-v1.pdf"
- 8:14 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:runbook}/done?p={project:main}`

### Wed, Sep 15, 2027

- 8:00 AM Pradeep Tathineni: `GET /me`
- 8:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:08 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 8:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:steps}` "The runbook, the device report, Lakeshore's exit record and the two handoff pages are in Files and on this page. Raymond runs the joining and leaving page, G..."
- 8:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 8:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 8:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 8:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Fri, Sep 17, 2027

- 8:58 AM Maureen Sciortino: `GET /me`
- 9:21 AM Maureen Sciortino: `POST /t/{org}/projects/{project:main}/handover/accept`
- 9:58 AM Pradeep Tathineni: `GET /me`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Free fixes through October 8, then hourly if Raymond wants me"

### Fri, Oct 8, 2027

- 5:08 PM Pradeep Tathineni: `GET /me`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
