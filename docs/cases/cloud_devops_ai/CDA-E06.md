# CDA-E06: A home-care provider with two people in IT finishes a half-done Google Cloud move

Kestrel Ridge Home Health (240 staff, seven branch offices in Montana and Wyoming), cloud devops ai, involved, full workflow, 2027-03-09 to 2027-09-24.

A regional home-care agency lifted most of its systems to Google Cloud years ago and left the hard parts behind: an AWS router nobody can read, family-portal files on a CDN, and a leftover Azure archive of scanned intake forms. Pradeep finds the gaps, prices three options, and carries the rest across for a fixed fee. A pharmacy partner's rekey fails the first cutover, and a public prefix holding care plans forces a privacy review before the CDN moves.

Replay: 287 events, 270 calls; 258 native, 1 workaround, 11 gap, 17 outside 1NEON; 4 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Colleen Vandermeer, Director of Operations | admin | sponsor, decision_maker | In the Billings office 7:30 to 4:30 Mountain, phone first, reads 1NEON on her phone between visits to branches. Can sign up to $50,000 once the CFO agrees. Away June 21 to 25 for her daughter's graduation in Spokane. |
| Ibrahim Soto, Senior Systems Administrator | editor | technical_owner | Works 6:30 to 3:30 Mountain, carries the on-call phone every other weekend. One of two people in IT. Away August 9 to 13. |
| Francine Delacroix, Compliance and Privacy Officer | editor | compliance | 8 to 4:30 Mountain, writes in full sentences, reads every comment twice. Nothing with patient data moves without her written yes. |
| Walter Haverty, Chief Financial Officer | editor | finance, approver | 7 to 4 Mountain, pays vendors on Thursday runs, 45-day terms unless a PO says otherwise. Closes the quarter on the last business day. |
| Kayla Pruitt, Help Desk Technician | viewer | support | 8 to 5 Mountain, answers the caregivers' and families' tickets, sees what breaks first. |
| Odell Reyes, Network contractor who built the AWS router in 2019 | outside 1NEON | former_vendor | Retired in 2022, helps for a case of beer and his own schedule, slow to answer, prefers the phone. |
| Inez Carrow, Owner, Brightpath Web | outside 1NEON | web_agency | Builds and publishes the family portal's pages and images, two-person agency in Bozeman, away June 28 to July 2. |
| Tobias Wren, IT Lead, Big Sky Pharmacy Services | outside 1NEON | partner_it | Pharmacy partner's only network person, changes need 14 days notice and a Tuesday or Thursday window. |
| Deepak Rao, Partner manager at the Google Cloud reseller | outside 1NEON | vendor | Answers email within a day, quarter-end pushes on commitments. |
| Pradeep Tathineni, Cloud engineer | super | lead_engineer | Works Kestrel Ridge around other clients: early mornings, lunch and evening sittings. Answers the same day and keeps his own cutover notes on the project page. |

## Sources

- **S1** [Pythian (Porch migration to Google Cloud), provider case study](https://www.pythian.com/hubfs/Case-Study/porch-reduces-cost-and-complexity-with-google-cloud-migration.pdf#page=1) (mid)
  1. "As a result, it had a complex multi-cloud environment that undermined efficient operations."
  2. "Content Delivery Network (CDN) assets weren’t part of the initial migration, due to deployment complexity."
  3. "The company was looking for a partner to migrate its remnant AWS services and CDN assets to Google Cloud"
  4. "Porch was also continuing to run an AWS vSRX Router, which required expertise in Juniper virtual routers—a skillset its current team didn’t have."
  5. "Porch wanted a single cloud solution with a smaller attack surface, which would be easier to administer and monitor"
  6. "Porch also made a three-year commitment to Google Cloud, which opened up discounts and Partner Services Funding (PSF)"
  7. "Eliminate the company’s reliance on Azure and AWS in the current VPN setup and simplify network routing."
  8. "Migrating its CDN assets also helped consolidate and clean up its security posture."

## Log

### Tue, Mar 9, 2027

- 9:12 AM Colleen Vandermeer: The board packet shows three cloud bills and two people running them. A pharmacy partner's audit questionnaire asked where patient files live and nobody could say in one line. `POST /auth/signup` "Colleen Vandermeer" [S1:1]
- 9:21 AM Colleen Vandermeer: `GET /me`
- 9:44 AM Colleen Vandermeer: `POST /t/{org}/projects` "Finish the move to Google Cloud"
- 10:19 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items` "Three clouds, two people, and an audit question we could not answer" [S1:5]
- 10:52 AM Colleen Vandermeer: `POST /t/{org}/docs` "network-diagram-2019-odell.pdf"
- 10:52 AM Colleen Vandermeer: `POST /t/{org}/docs/{doc:diagram}/done?p={project:main}`
- 11:17 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items` "What runs where, as far as I can tell" [S1:1]
- 5:03 PM Pradeep Tathineni: `GET /me`
- 5:06 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 5:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/chat` "Colleen, Pradeep at neon1. This page is free while we find out whether I fit: three people, 50 items, 10 files. Could Ibrahim and Francine come on a call Thu..."

### Wed, Mar 10, 2027

- 8:02 AM Colleen Vandermeer: `GET /me`
- 8:09 AM Colleen Vandermeer: `POST /t/{org}/members/invite`
- 2:38 PM Ibrahim Soto: `GET /me`
- 2:47 PM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:sys}/comments` "Router is a Juniper vSRX Odell set up in 2019. I can log in and read it, but the BGP and IPsec stanzas might as well be Latin. Every branch VPN and the link ..." [S1:4]
- 3:31 PM Francine Delacroix: `GET /me`
- 3:44 PM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I am the person who could not answer the pharmacy's questionnaire. Before any file moves I need to know where each kind of patient information is today and w..."

### Thu, Mar 11, 2027

- 1:00 PM Colleen Vandermeer: Forty-five minutes on video at 1:00 with Colleen, Ibrahim and Francine. Ibrahim shares his screen of the AWS console; the CloudFront list has five distributions and he can name three.
- 4:41 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What does the AWS router carry, and who can read it?" [S1:4]
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What is in the CDN and who publishes to it?" [S1:2]
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Where does patient information sit outside Google?"
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Mar 12, 2027

- 8:42 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:vsrx}/comments` "Config is 4,100 lines. I exported it and took out the pre-shared keys so you can read it. Fair warning, there are static routes in there with no comments and..."

### Mon, Mar 15, 2027

- 8:21 AM Ibrahim Soto: `POST /t/{org}/docs` "vsrx-config-redacted-0312.txt"
- 8:22 AM Ibrahim Soto: `POST /t/{org}/docs/{doc:vsrxcfg}/done?p={project:main}`
- 10:48 AM Colleen Vandermeer: Colleen reaches Odell by phone on a fishing trip at Flathead Lake. He will look at his notes when home on the 22nd, and says the Big Sky tunnel was a favor he did on a Saturday.
- 5:34 PM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:phi}/comments` "The AWS and Google agreements are on file. I cannot find one for the Azure storage account, and the account was opened by a manager who has since left. Until..."

### Tue, Mar 16, 2027

- 5:12 PM Pradeep Tathineni: `GET /me`
- 5:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "AWS today: one router, one bucket, five CloudFront distributions" [S1:7]
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Azure today: a storage account of scans and a small virtual machine" [S1:1]
- 6:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Google Cloud today: what the 2023 move already put there"
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six years of records have to survive the move"

### Wed, Mar 17, 2027

- 8:35 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:az}/comments` "Payroll file drop is real and Thursday night matters: if it fails, 38 caregivers' hours are not in Friday's run. I'd rather not touch it the week of a payrol..."
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Only one person alive understands the router, and he is not an employee" [S1:4]
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The family portal's files may be reachable by anyone who has the address"

### Thu, Mar 18, 2027

- 9:16 AM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:risk2}/comments` "If the logs show any request for a care plan that did not come through a signed-in family account, I need to know the same day. That is a different conversat..."
- 5:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One cloud for production, with every other account closed to patient data" [S1:5]
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A branch must never lose its connection for more than 15 minutes"

### Fri, Mar 19, 2027

- 8:29 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Add the Billings dispatch line. If the on-call nurse line is down for even ten minutes at night I hear about it from the state."

### Mon, Mar 22, 2027

- 3:10 PM Odell Reyes: Odell, home from the lake, photographs two penciled pages of route notes and emails them to Colleen with 'call after four, I'm not a morning person'. [S1:4]

### Tue, Mar 23, 2027

- 8:50 AM Colleen Vandermeer: `GET /me`
- 8:58 AM Colleen Vandermeer: `POST /t/{org}/docs` "odell-route-notes-2019-scan.pdf"
- 8:58 AM Colleen Vandermeer: `POST /t/{org}/docs/{doc:odell}/done?p={project:main}`
- 9:09 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items/{item:vsrx}/comments` "Odell's notes are two pages in pencil, scanned on the Billings copier. He says the route list is right and the diagram is wrong, and to call him after four, ..."
- 6:20 PM Pradeep Tathineni: `GET /me`
- 6:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vsrx}/comments` "Read the config against Odell's pencil. Fourteen static routes: seven branches, Google, the Big Sky tunnel, and five I can name only by guessing. Three of th..." [S1:7]
- 6:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Systems holding or serving patient data on AWS or Azure"
- 7:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tunnels that end on Google's VPN instead of the AWS router" [S1:7]
- 7:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Mar 24, 2027

- 9:31 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:risk2}/comments` "CloudFront logging was never switched on. I did turn on S3 access logs in January for something else, so there are 74 days of them. I can export those, but n..."

### Thu, Mar 25, 2027

- 5:07 PM Pradeep Tathineni: `GET /me`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Carry the rest to Google Cloud and close AWS and Azure to patient data" [S1:3]
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Inventory, a target design and the VPN only"
- 6:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Hourly at $140, 240 to 320 hours"
- 6:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Mar 26, 2027

- 9:20 AM Colleen Vandermeer: `GET /me`
- 9:33 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Walt will ask why A is more than twice B when the router is the scary part. What do I tell him B leaves us holding?"
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "B leaves the patient files in two places that Francine has no agreement for and one that nobody has read the policy on. You would still pay for three clouds ..."
- 5:58 PM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I can support A only if no patient file is copied anywhere until I have written down where it is going and which agreement covers it. That is a condition of ..."

### Mon, Mar 29, 2027

- 11:30 AM Colleen Vandermeer: Colleen forwards the three options to Walt and asks for twenty minutes on Tuesday. His reply is one line: 'Show me what the third year of the Google commitment costs if we do B or A.'
- 5:12 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 5:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Mar 30, 2027

- 8:08 AM Walter Haverty: `GET /me`
- 8:19 AM Walter Haverty: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I will back A at $38,400. Google's rep says a three-year commitment lowers the unit prices and buys premium support hours, and I will not sign a commitment f..." [S1:6]
- 4:50 PM Kayla Pruitt: `GET /me`

### Wed, Mar 31, 2027

- 8:05 AM Colleen Vandermeer: `GET /me`
- 8:12 AM Colleen Vandermeer: `GET /t/{org}/projects/{project:main}`

### Thu, Apr 1, 2027

- 8:32 AM Colleen Vandermeer: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:51 AM Colleen Vandermeer: `POST /t/{org}/agreement/sign`
- 9:04 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 5:20 PM Pradeep Tathineni: `GET /me`
- 5:23 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Fri, Apr 2, 2027

- 9:12 AM Walter Haverty: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "The deposit invoice needs our PO number on it or AP will park it. It is KR-27-0316. I will pay it on the April 15 run."

### Mon, Apr 5, 2027

- 6:24 AM Pradeep Tathineni: `GET /me`
- 6:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Inventory and plan"
- 6:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Tunnels to Google" [S1:7]
- 6:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Portal files and CDN" [S1:2]
- 6:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Azure archive, payroll drop and the router"
- 6:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Runbook and handover"
- 6:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Inventory, route list and target design"
- 7:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "All eight tunnels on Google's VPN" [S1:7]
- 7:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Family portal files served from Google" [S1:8]
- 7:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "AWS and Azure closed to patient data"
- 7:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Runbook, rehearsed"
- 7:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Router and VPN"
- 7:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Portal and CDN"
- 7:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Azure leftovers"
- 7:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Patient data"
- 7:36 AM Pradeep Tathineni: `POST /t/{org}/events` "Tuesday check-in: Ibrahim, Kayla, Pradeep"
- 7:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read every AWS and Azure resource against the consoles"
- 7:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which agreement covers each place patient data sits"
- 8:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move eight tunnels to Google's VPN"
- 8:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Tue, Apr 6, 2027

- 3:44 PM Ibrahim Soto: `GET /me`
- 3:52 PM Ibrahim Soto: `POST /t/{org}/docs` "aws-azure-resource-lists-0406.zip"
- 3:52 PM Ibrahim Soto: `POST /t/{org}/docs/{doc:lists}/done?p={project:main}`
- 4:03 PM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "Lists are in. Heads up that the S3 bucket has a policy with a wildcard I did not write, and the Azure account has a second storage container nobody mentioned..."

### Wed, Apr 7, 2027

- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The portal bucket serves every care plan to anyone with the file's address" [S1:8]
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Colleen, Francine, Ibrahim: I found a public setting on the portal's storage and wrote it up on the project as an incident. Nothing has been changed yet. Fra..."

### Thu, Apr 8, 2027

- 8:02 AM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Close it today, but not by breaking every link families have. Ibrahim, keep the images public and put the care-plans prefix behind block-public-access this a..."
- 8:20 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Do it. Whatever is broken for a day is less bad than what this could be. I am telling Walt myself so he does not read it in a comment."
- 2:14 PM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Block public access is on for the care-plans prefix as of 2:10. I told Kayla at 2:00. Family download links now return an error page. Images still load."
- 4:41 PM Kayla Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Nine families wrote in since 2:30 saying the care plan will not open, and two were crying about it. I told them the plan would be sent by mail today and by t..."
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Kayla, the real answer is Monday. Inez has to change the portal so it hands out a short-lived signed link for each plan instead of a plain address. That is m..."
- 6:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plans only through signed links, and a second pass on the logs" [S1:2]

### Fri, Apr 9, 2027

- 8:55 AM Colleen Vandermeer: `GET /t/{org}/projects/{project:main}/items/{item:chg2}/comments`
- 9:02 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`
- 9:30 AM Inez Carrow: Inez reads Pradeep's one-page spec on the phone while on a job site in Livingston and agrees to build the signed-link handler over the weekend, billing Kestrel Ridge her own eight hours.
- 5:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Week one: a public setting closed, care plans down for four days"

### Mon, Apr 12, 2027

- 10:20 AM Inez Carrow: Inez ships the signed-link handler at 10:20 Monday after fixing a mismatch with the portal's session cookie that made the first test links expire in zero seconds.
- 11:26 AM Kayla Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Three of us opened a care plan from the portal at 11:15 on our own phones and it worked. I am emailing the nine families and the six more who wrote Saturday...."
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff week: parts, deliverables, resource lists, the public bucket and Brightpath's signed-link spec"

### Wed, Apr 14, 2027

- 4:30 PM Odell Reyes: Pradeep phones Odell at 4:30 as promised. In fifty minutes Odell names three of the five unknowns: a door-badge gateway, a Sheridan fax server and a phone vendor's monitoring link. [S1:4]
- 5:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:vsrx}/comments` "Odell and I read all fourteen routes. Nine are the branches, Google and Big Sky. Three are a badge gateway, an old Sheridan fax server and a phone vendor's m..." [S1:4]
- 5:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`

### Thu, Apr 15, 2027

- 8:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Calls with the door and phone vendors, and a test window for two routes nobody can name"
- 9:20 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Fri, Apr 16, 2027

- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 2:12 PM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Found the Azure agreement. It is a 2017 reseller order signed by the manager who left, and it incorporates Microsoft's online services terms with the health ..."
- 2:25 PM Francine Delacroix: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Inventory reading: resource lists against the diagram, the bucket policy, the S3 log export and the Azure containers"

### Mon, Apr 19, 2027

- 9:15 AM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Counsel read the 74 days of logs with me. Two requests came from outside our network, both from one automated crawler, both for partial ranges of files with ..."
- 5:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`

### Thu, Apr 22, 2027

- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Fri, Apr 23, 2027

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/docs` "kestrel-ridge-inventory-and-target-design-v1.pdf"
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:invpdf}/done?p={project:main}`
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Francine's written yes to move patient files, with the agreement for each place"
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Odell call, route list, door and phone vendor calls, test path and the inventory document"

### Mon, Apr 26, 2027

- 9:10 AM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:francineyes}/comments` "Yes to Google, to Brightpath's signed links, to the Azure archive copy and to the payroll drop. No to anything in AWS being switched off before I have checke..."
- 9:22 AM Francine Delacroix: `PATCH /t/{org}/projects/{project:main}/items/{item:francineyes}`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Billings and Missoula first, as the pilot"
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The other five branches, one window each"
- 5:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Big Sky Pharmacy's tunnel, in their window" [S1:7]

### Tue, Apr 27, 2027

- 8:45 AM Tobias Wren: Pradeep emails Tobias the proposal for a May 27 window. Tobias answers the same afternoon that May 27 at 9 p.m. works and asks which IKE version and which encryption suite Google will offer. [S1:7]

### Thu, Apr 29, 2027

- 8:12 AM Ibrahim Soto: `GET /me`
- 8:20 AM Ibrahim Soto: `GET /t/{org}/projects/{project:main}`
- 8:28 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:pilot}/comments` "Billings tonight at 6:30 works for me. Front desk closes at 5:30 and the badge system only matters to the cleaning crew after that."
- 7:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pilot}/comments` "Billings is on Google's VPN as of 7:12. The badge gateway dropped for eleven minutes because I moved the route before Rimrock's controller re-registered. Ibr..."
- 8:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Billings tunnel build and evening cutover, badge gateway and phone link tested"

### Tue, May 4, 2027

- 7:06 AM Colleen Vandermeer: `GET /me`
- 7:14 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items` "Can you also move the scheduling vendor's hosted reports?"
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask2}/triage`

### Wed, May 5, 2027

- 7:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 7:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pilot}`

### Thu, May 6, 2027

- 5:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Missoula tunnel evening, Bozeman build, and calls with Rimrock and Teton Voice"

### Thu, May 13, 2027

- 4:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Six branches moved, Big Sky waits on its window"

### Mon, May 17, 2027

- 7:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Missoula, Bozeman, Great Falls, Casper and Sheridan tunnels, one evening each, and a week of watching logs"

### Tue, May 18, 2027

- 7:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:five}`

### Thu, May 27, 2027

- 9:25 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:bigsky}/comments` "Tobias confirmed 9 tonight and said his night dispatcher knows to call Pradeep's phone if eligibility checks stop. I will be home on the on-call phone."
- 9:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Big Sky's firewall will not take Google's tunnel, and I dropped the old one for 41 minutes" [S1:7]
- 10:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Colleen, Ibrahim: Big Sky's tunnel was down 41 minutes tonight because of a change I made, not theirs, and their own firewall cannot talk to Google yet. It i..."

### Tue, Jun 1, 2027

- 7:48 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Thanks for telling us the same night. Tobias called me this morning and was kind about it. His firmware is on June 10, a Thursday, and he will not move it fo..."

### Wed, Jun 2, 2027

- 5:36 PM Pradeep Tathineni: `POST /t/{org}/events` "Colleen away: daughter's graduation in Spokane"
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cody tunnel, Big Sky attempt, the dropped tunnel write-up and a call with Tobias's vendor"

### Fri, Jun 4, 2027

- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Big Sky key-exchange call, window notes, Cody check and the dropped-tunnel review"

### Tue, Jun 8, 2027

- 8:02 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:bigsky}/comments` "Tobias says Thursday night's firmware is a go and he has the back-out image on a thumb drive. I told him we will stay on the old path until his dispatcher ha..."

### Thu, Jun 10, 2027

- 9:20 PM Tobias Wren: Tobias's vendor firmware goes on at 8:40 p.m. and his firewall comes up with the newer key exchange. The tunnel to Google establishes at 9:22 and his dispatcher runs six real checks through it. [S1:7]
- 9:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:bigsky}/comments` "Big Sky is on Google's VPN as of 9:22, and six eligibility checks have passed through it since. The old tunnel stays up and idle until Tobias's dispatcher ha..."
- 9:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`
- 9:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:bigsky}`
- 9:59 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`

### Mon, Jun 14, 2027

- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A Google storage bucket and CDN for the portal's images and styles"
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy the care plans to Google with a six-year hold, and check a sample" [S1:8]

### Tue, Jun 15, 2027

- 7:50 AM Inez Carrow: Inez replies that she is away June 28 to July 2 at her sister's lake house with no signal, and can do the publish-step change either this week or July 7, not between.
- 8:12 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:vpn}/comments` "A full week of Big Sky's overnight checks through Google with no retries. I would let you switch the old tunnels off Thursday morning, after the 7:00 shift c..."
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/events` "Brightpath Web away: no publishing to the portal"

### Thu, Jun 17, 2027

- 9:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:vpn}`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/docs` "tunnel-test-log-eight-of-eight.pdf" [S1:7]
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:tunnels}/done?p={project:main}`
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "All eight tunnels are on Google's VPN"
- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Big Sky window, a week of log reading, tunnel test log and the 40 percent invoice"

### Fri, Jun 18, 2027

- 8:00 AM Colleen Vandermeer: Juneteenth is observed today and the Billings office is closed. Nobody opens 1NEON; the on-call phone is Ibrahim's.

### Tue, Jun 22, 2027

- 8:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Google Cloud commitment through the reseller, three years" [S1:6]

### Wed, Jun 23, 2027

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:gcs}/comments` "Bucket and CDN are built and serving a test copy at a hidden address. Brightpath's publish step is the part I cannot do for her, and it waits for July 7."

### Thu, Jun 24, 2027

- 8:18 AM Walter Haverty: `POST /t/{org}/projects/{project:main}/items/{item:commit}/comments` "I read Deepak's quote twice. $31,200 a year is about what we are paying across all three clouds today, and the support hours come with it. I want the third y..." [S1:6]
- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Google bucket and CDN build, hidden test copy, and reading Deepak's commitment quote"

### Mon, Jun 28, 2027

- 2:00 PM Deepak Rao: Deepak emails Walt and Colleen that the reseller's quarter closes Wednesday and the June price holds only if the order is in by then. He attaches the support-hours schedule. [S1:6]

### Tue, Jun 29, 2027

- 9:36 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/items/{item:commit}/comments` "Walt and I both say yes to the three-year commitment, now that the tunnels are done. He placed the order; I am recording it here so the decision sits next to..." (workaround) 1NEON cannot record the client's own yes to a purchase the client makes, so the approval is typed as a comment..

### Wed, Jun 30, 2027

- 10:45 AM Deepak Rao: Deepak confirms the order is booked before quarter end and that premium support starts July 1. Kayla and Ibrahim will each get a named contact. [S1:6]
- 4:30 PM Walter Haverty: `GET /me`
- 4:41 PM Walter Haverty: `POST /t/{org}/projects/{project:main}/items/{item:commit}/comments` "Quarter closes today and I booked the first-year commitment. The June 17 invoice shows net 30, which lands after my July 15 run, so I will pay it on the July..."

### Wed, Jul 7, 2027

- 7:22 AM Inez Carrow: Inez changes the publish step on the portal to write to the Google bucket and keeps writing to S3 until the cutover, so a mistake can be undone by pointing back.
- 8:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Portal pages looked broken for an afternoon after the asset switch because I left the cache time at 24 hours"

### Thu, Jul 8, 2027

- 9:08 AM Kayla Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Seventeen tickets between 3 pm and 8 pm yesterday, all the same: text with no layout. Hard refresh fixed it for most of them and I wrote that into a reply ma..."
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "My mistake, and a plain one. The runbook now says the cache time goes down 48 hours before any asset address changes, and I put a check in the plan for the r..."
- 5:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:gcs}`
- 5:25 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc3}`
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Portal asset switch, the cache incident and its write-up"

### Tue, Jul 13, 2027

- 10:08 AM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:cp}/comments` "I opened fifty care plans in Google next to their S3 originals and compared page counts, sizes, dates and the first and last line of each. Forty-nine matched..."

### Wed, Jul 14, 2027

- 5:32 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cp}/comments` "Found it: the copy job took the file with the older modified date. I changed it to take the latest version in the bucket and recopied that plan and the 61 ot..."

### Thu, Jul 15, 2027

- 10:41 AM Francine Delacroix: `PATCH /t/{org}/projects/{project:main}/items/{item:cp}`
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care-plan copy job, the fifty-plan sample, and the recopy of 62 plans with the older date"

### Mon, Jul 19, 2027

- 9:05 AM 1NEON: The June 17 progress invoice is two days past its net-30 date. `JOB overdue`

### Fri, Jul 23, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/docs` "cdn-cutover-record-and-care-plan-sample.pdf" [S1:8]
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:cdnrec}/done?p={project:main}`
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`

### Mon, Jul 26, 2027

- 6:20 AM Pradeep Tathineni: `GET /me`
- 6:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy the 410 GB Azure archive to Google with a six-year lock" [S1:1]
- 6:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payroll vendor's file drop: a new host and a new key"
- 6:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stop the AWS router for a week, then delete it" [S1:7]

### Tue, Jul 27, 2027

- 9:40 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:pay}/comments` "Harbor says the first Thursday they can switch is August 12. I am on a lake in Idaho the week of the 9th and Kayla has never touched the file drop. Can we mo..."
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/events` "Ibrahim away: lake week"
- 5:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:pay}/comments` "Harbor will not give another date until September, and the Azure VM bills us for every week it lives. I will run August 12 myself with Kayla watching the con..."

### Tue, Aug 3, 2027

- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:arch}/comments` "Two nights in: 288 GB copied, every checksum matches. The last night is Tuesday. Francine, the sample set is in the folder as soon as it finishes."

### Thu, Aug 5, 2027

- 2:14 PM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:arch}/comments` "Opened sixty scans in Google beside the Azure originals. Fifty-seven are identical. Three are blank gray pages that are blank gray in Azure too; they were da..."

### Fri, Aug 6, 2027

- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:arch}`
- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Azure archive copy, checksum report, router stop plan and the Harbor payroll preparation"

### Thu, Aug 12, 2027

- 7:45 PM 1NEON: Harbor Payroll's Thursday upload runs at 7:45 p.m. and stops on a changed host key. Thirty-eight caregivers' hours do not land on the new file drop.
- 8:01 PM Kayla Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:pay}/comments` "The console shows Harbor's login being refused with a host key warning, not a password one. I am not sure what to do with that and Pradeep's phone goes to vo..."

### Fri, Aug 13, 2027

- 7:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Harbor Payroll could not deliver Thursday's hours because I gave them the wrong host fingerprint"
- 12:15 PM Walter Haverty: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Direct deposit cleared at 11:40 instead of 8:00 for 38 people, and two of them called Colleen from the grocery store. I do not need more apologies; I need to..."
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Understood. The fingerprint is now set once, in the runbook and in Harbor's own file, and I will run a dry upload on the 25th with Harbor on the phone before..."
- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payroll file-drop rebuild, host key fix and the incident write-up"

### Mon, Aug 16, 2027

- 7:12 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Back. Read the notes and checked the fingerprint on the new host against Harbor's file myself, and it matches. I also asked Harbor to alert both of us, not j..."
- 7:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}`

### Tue, Aug 17, 2027

- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stop the AWS router and watch seven days of logs on every branch"

### Tue, Aug 24, 2027

- 5:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chk1}` "A week of watching: no alert, no ticket and no query for the router's address from any branch. Router and customer gateway deleted today at 5:30 pm, with a s..."
- 5:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rtr}`

### Wed, Aug 25, 2027

- 9:10 PM 1NEON: Harbor Payroll's dry upload on the new host succeeds at 8:55 p.m. with a 38-line test file, and Harbor stays on the phone until Pradeep reads the line count back.

### Thu, Aug 26, 2027

- 8:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:pay}`
- 8:25 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:arch}/comments` "Deleted the Azure VM and the storage account this morning and disabled the subscription. Billing shows the last Azure charge as the prorated week. I kept the..."
- 8:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:5]
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/docs` "aws-azure-closure-record-and-francine-note.pdf"
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:closure}/done?p={project:main}`
- 9:44 AM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:francineyes}/comments` "My last yes: AWS and Azure no longer hold or serve patient information, and I have the closure record, the sample sheets and counsel's assessment in one fold..."
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "AWS and Azure are closed to patient data"
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Router stop and delete, Azure archive checks, payroll dry run, closure record"
- 7:50 PM 1NEON: Harbor Payroll's regular Thursday upload runs on the new host at 7:45 p.m. and all 38 lines land. Kayla watches the console until the confirmation shows.

### Mon, Aug 30, 2027

- 6:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "When a tunnel looks down, and how to bring a care plan back"
- 7:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reading the one Google bill, the commitment and who to call"

### Tue, Aug 31, 2027

- 3:50 PM Kayla Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rb1}/comments` "I read it as the person who gets the first call. It is good, but 'read the two tunnel states' needs a screenshot, because I had to ask Ibrahim which two."

### Wed, Sep 1, 2027

- 4:14 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb1}` "Tunnel down: open the VPN page in Google, read the two tunnel states (the screenshot in Files marks which two), call the branch before changing anything, and..."

### Thu, Sep 2, 2027

- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ibrahim downs a tunnel and Kayla restores a care plan, with me watching"

### Fri, Sep 3, 2027

- 4:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook drafting and the rehearsal with Ibrahim and Kayla"

### Tue, Sep 7, 2027

- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What the three outages had in common"

### Tue, Sep 14, 2027

- 6:38 AM Pradeep Tathineni: `GET /me`
- 6:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 7:03 AM Pradeep Tathineni: `POST /t/{org}/docs` "runbook-and-rehearsal-notes-v1.pdf"
- 7:03 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:runbook}/done?p={project:main}`
- 7:13 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 7:16 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}` "The Google organization, the billing account and the support contract are in Kestrel Ridge Home Health's name, with Walt as billing contact, and the commitme..."
- 7:20 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 7:23 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}` "Ibrahim and Walt are organization administrators with their own security keys, and Kayla has the support role. Colleen holds the recovery contact and Francin..."
- 7:27 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 7:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}` "Both runbooks, the screenshots, the closure record and Brightpath's signed-link page are in Files and on the project page. Ibrahim ran the tunnel page alone ..."
- 7:34 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 7:37 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}` "Ibrahim took the Cody tunnel down and brought it back in six minutes; Kayla restored a care plan in three after the runbook's bucket name was corrected. Fran..."
- 7:42 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 7:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}` "The AWS router and its gateway, the S3 bucket and CloudFront, the Azure storage account and the Azure VM are gone. Three scans damaged in 2018 are listed by ..." [S1:8]
- 7:50 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 7:53 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}` "My Google role is read-only from today and my seat on this project ends October 15, when the free-fix window closes. No Kestrel Ridge patient data was ever c..."
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbooks, rehearsals with Ibrahim and Kayla, handoff pages and the closing notes"

### Wed, Sep 15, 2027

- 6:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 6:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 6:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 6:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 6:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 10:02 AM Ibrahim Soto: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "I ran the tunnel page from the runbook on my own this morning with the Casper alert as the test, and it did what it said. I would add a line for who calls Ri..."

### Thu, Sep 16, 2027

- 8:10 AM Francine Delacroix: `GET /me`
- 8:21 AM Francine Delacroix: `POST /t/{org}/projects/{project:main}/items/{item:h3}/comments` "This is the page I wanted in March. I am putting a date on my calendar every quarter to ask Inez whether the download path has changed, so it does not depend..."
- 8:55 AM Walter Haverty: `POST /t/{org}/projects/{project:main}/items/{item:h1}/comments` "July 2029 is on my calendar with the quote attached. The final invoice is $17,520 and has our PO on it; Colleen signs Friday and I will release it on the Thu..."
- 2:30 PM Kayla Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rb2}/comments` "I tried the support steps with the project number and a fake question and a Google engineer called me in eleven minutes. I have saved her number in my phone ..."

### Fri, Sep 17, 2027

- 7:12 AM Colleen Vandermeer: `GET /me`
- 7:20 AM Colleen Vandermeer: `GET /t/{org}/projects/{project:main}/contract`
- 7:38 AM Colleen Vandermeer: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:5]
- 8:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Free fixes through October 15, then hourly if you want me"
- 8:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handed over and accepted: one cloud, one path"

### Thu, Sep 23, 2027

- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 10:10 AM Walter Haverty: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Final invoice paid on this morning's run. If Ibrahim wants an hour of your time in October I will approve it from here without a new PO."

### Fri, Sep 24, 2027

- 6:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
