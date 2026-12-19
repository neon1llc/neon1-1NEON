# CDA-E04: Leaving the parent's AWS Organization: a spun-out media company moves its newsroom CMS first

Lantern Row Media (118 staff, 6 local news sites, 14 podcasts), cloud devops ai, involved, core workflow, 2027-05-03 to 2027-12-16.

A regional news and podcast company, spun out of its parent in March, must leave the parent's AWS Organization by December 31. Pradeep assesses the portfolio, finds three workloads nobody listed, builds a new landing zone as code with Entra sign-in, then moves the newsroom CMS. One cutover is called off at 3 a.m., the retry works, and an ad exchange blocks the new addresses on a Sunday morning.

Replay: 348 events, 333 calls; 320 native, 5 workaround, 9 gap, 14 outside 1NEON; 1 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Odette Varga, Vice President of Technology | admin | sponsor, decision_maker | In by 7:30 Central, on her phone in the evening commute. Signs technology spend up to $20,000. Away July 5 to 9 and over Thanksgiving. Wants numbers and dates, not options. |
| Teo Marchetti, Platform Lead | editor | tech_contact | Desk 8 to 4:30, on the newsroom pager one week in four. Short, exact messages. Away August 16 to 20. |
| Ilse Rasmussen, IT Manager | editor | stakeholder | Monday to Thursday 8 to 5. Runs the Microsoft 365 and Entra tenant. Numbered lists, will not grant standing admin to anyone. |
| Brenda Okafor, Controller | viewer | stakeholder | Raises purchase orders, pays by ACH on Thursdays. Closed to everything the last three business days of a month. AP rejects invoices without a PO number. |
| Rufus Abernathy, Director of Digital Operations | viewer | stakeholder | Up at 5 for the morning newsletter, phone only, types in fragments. Speaks for the editors and the podcast desk. Calls anything near a publish window a no. |
| Gordon Pell, Cloud Administrator, Cedar Basin Holdings | outside 1NEON | stakeholder | Works for the former parent and holds the old Organization's management account. Business hours only, behind a ticket queue, away June 28 to July 2. |
| Wen Zhao, Ad Operations Engineer, Brightline Ad Exchange | outside 1NEON | stakeholder | The ad exchange's engineer. Answers its support line seven days a week, but changes allow-lists only after confirming with the publisher. |
| Pradeep Tathineni, Engineer | super | lead_engineer |  |

## Sources

- **S1** [Rearc (Avesis AWS tenancy migration and Azure integration), provider case study](https://www.rearc.io/case-studies/case-study-cloud-aws-aws-migration) (mid)
  1. "Rearc performed an application portfolio assessment and designed a migration strategy for Avesis,"
  2. "which was already in AWS but needed to migrate to an entirely new Organization."
  3. "Rearc leveraged infrastructure as code to deliver a new cloud landing zone in AWS and created an account factory for future growth."
  4. "Rearc integrated Avesis's new AWS environment with their new Azure environment."
  5. "Rearc participated in the successful production data migration and application switchover to the new AWS environment."
  6. "Rearc leveraged best-practice Infrastructure as Code patterns using Terraform in Azure DevOps Pipelines to provision AWS resources."
  7. "Rearc integrated a new Azure environment and Entra Identity tenancy into the AWS deployment."
  8. "The entire AWS application suite and databases were migrated in twelve months."
  9. "Azure and AWS environments were integrated for both permissions management, network data flow, and infrastructure as code deployment."
  10. "The Avesis team was onboarded and upskilled with Rearc engineers to adopt modern IaC principles and practices."

## Log

### Mon, May 3, 2027

- 10:12 AM Odette Varga: Odette calls Pradeep from the car. Cedar Basin's cloud admin has told her Lantern Row's AWS accounts leave the parent's Organization when the transition agreement ends on December 31. [S1:2]
- 10:46 AM Pradeep Tathineni: `POST /orgs` "Lantern Row Media"
- 10:53 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 11:21 AM Pradeep Tathineni: `POST /t/{org}/projects` "Lantern Row's own AWS Organization, newsroom CMS first" [S1:1]
- 11:27 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 5:38 PM Odette Varga: `GET /me`
- 5:40 PM Odette Varga: `GET /t/{org}/projects/{project:main}`
- 5:56 PM Odette Varga: `POST /t/{org}/projects/{project:main}/items` "Our AWS accounts leave the parent's Organization on December 31" [S1:2]
- 6:09 PM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Cedar Basin charges us $6,400 a month for what the agreement calls shared platform services, and it goes to $9,600 on October 1. I would like to be out befor..."

### Tue, May 4, 2027

- 6:06 AM Rufus Abernathy: `GET /me`
- 6:11 AM Rufus Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "ok from the desk side: nothing touches the cms tue or thu before 7, podcasts drop 5am those days. and election week, nov 1 to 5, is a hard freeze. county res..."
- 8:52 AM Teo Marchetti: `GET /me`
- 9:07 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I have 11 applications on my list across the 4 accounts. The CMS is the big one: WordPress multisite for six sites, 4 instances, MySQL on RDS, 2.1 TB of medi..." [S1:1]
- 9:41 AM Brenda Okafor: `GET /me`
- 9:55 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Anything over $5,000 needs a PO from me before the invoice arrives, and any invoice without the PO number is bounced by AP. Odette signs technology spend to ..."
- 10:26 AM Ilse Rasmussen: `GET /me`
- 10:38 AM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "1. Our Microsoft 365 tenant went live in March and every Lantern Row person has a new Entra account. 2. Engineers still sign in to AWS with IAM users that be..." [S1:7]
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage` [S1:2]
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which accounts, which applications, and who can sign in to each?"
- 5:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The parent's management account and four member accounts" [S1:2]
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The current architecture diagram for the CMS and its neighbors"
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cost and usage by account, March through April"
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "IAM credential report for each member account"
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Entra tenant summary and conditional access policies" [S1:7]

### Wed, May 5, 2027

- 1:12 PM Teo Marchetti: `GET /me`
- 1:19 PM Teo Marchetti: `POST /t/{org}/docs` "cedar-basin-aws-estate-2021.pdf"
- 1:19 PM Teo Marchetti: `POST /t/{org}/docs/{doc:oldmap}/done?p={project:main}`
- 1:24 PM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:fdiag}/comments` "This is the diagram we were handed in 2021. It is the whole Cedar Basin estate, ours is the bottom right corner and the CMS box on it has been replaced twice..."
- 4:05 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:oldmap}/download?p={project:main}`
- 4:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:fdiag}/comments` "Teo, this shows the printing plant, the magazine and Cedar Basin's firewall rules next to ours. Those aren't Lantern Row's to share and I don't want them in ..."
- 4:41 PM Teo Marchetti: `GET /me`
- 4:46 PM Teo Marchetti: `DELETE /t/{org}/docs/{doc:oldmap}?p={project:main}`
- 4:58 PM Teo Marchetti: `POST /t/{org}/docs` "lantern-row-accounts-sketch.png"
- 4:58 PM Teo Marchetti: `POST /t/{org}/docs/{doc:sketch}/done?p={project:main}`
- 5:04 PM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:fdiag}/comments` "Deleted the 2021 one, sorry. This is my own sketch of the four accounts from this afternoon: it shows the CMS, CloudFront and RDS, and a box marked 'ask Dev'..."

### Thu, May 6, 2027

- 9:52 AM Gordon Pell: Teo files a ticket for a read-only role for Pradeep. Gordon answers that a role in any member account needs his director's sign-off, and she is out until Monday. [S1:2]
- 10:15 AM Ilse Rasmussen: `GET /me`
- 10:24 AM Ilse Rasmussen: `POST /t/{org}/docs` "entra-conditional-access-summary.pdf" [S1:7]
- 10:24 AM Ilse Rasmussen: `POST /t/{org}/docs/{doc:entra}/done?p={project:main}`
- 10:33 AM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:fentra}/comments` "Policies 4 and 7 apply to engineers: Authenticator MFA on every sign-in, and sign-in only from a device Intune marks compliant. Teo's laptop is not enrolled ..." [S1:9]
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting` [S1:2]
- 5:05 PM Odette Varga: `GET /me`
- 5:09 PM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:accts}/comments` "I wrote to Cedar Basin's CIO tonight and copied our CEO. If their director wants something signed by us, it will be signed Monday."

### Fri, May 7, 2027

- 9:20 AM Teo Marchetti: `GET /me`
- 9:33 AM Teo Marchetti: `POST /t/{org}/docs` "cost-explorer-by-account-2027-04.csv"
- 9:33 AM Teo Marchetti: `POST /t/{org}/docs/{doc:ce}/done?p={project:main}`
- 9:41 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:fcur}/comments` "April across the four accounts was $18,640 without the Cedar Basin fee. The shared services account is $2,940 and I can explain about $1,500 of it."

### Mon, May 10, 2027

- 10:05 AM Pradeep Tathineni: `GET /me`
- 10:12 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cost}` "Cost Explorer for the four member accounts, April 2027. Excludes Cedar Basin's shared platform fee, which is $6,400 and ends with the agreement."
- 10:34 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:down}` "Teo's pager log for February to April: 7.5 hours across three incidents, 2.5 a month."
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No CMS change before 7 a.m. on Tuesdays and Thursdays, and none from November 1 to 5"
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The transition agreement ends December 31 and Cedar Basin's fee rises on October 1"
- 11:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cedar Basin holds the root login of every member account and the payer bill"
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Editors can publish during every step except an announced read-only window"

### Tue, May 11, 2027

- 8:35 AM Rufus Abernathy: `GET /me`
- 8:44 AM Rufus Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:pub}/comments` "20 min read-only max and not 6 to 9 weekdays. past that the print desk starts emailing copy around and we lose a day cleaning up. sunday 1 to 4 am is quietes..."
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Teo, the shared services account is $2,940 for April and your list explains about half. Can you open it and tell me what instances are running there that are..."

### Wed, May 12, 2027

- 9:02 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Three instances with no Name tag and one Lambda I didn't write. Dev built the podcast side before he left in 2022 and I never got a handover, so I'd rather y..."
- 2:30 PM Gordon Pell: Cedar Basin's cloud director agrees to read-only roles in the four member accounts, for a month, if Lantern Row's CEO signs an acknowledgement that the data stays confidential. [S1:2]
- 3:48 PM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:rootrisk}/comments` "The root email of each member account is a Cedar Basin list address, so MFA codes and AWS notices reach their people and not ours. We need Lantern Row addres..."

### Thu, May 13, 2027

- 3:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Assessment and migration strategy for every application" [S1:1]
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Assessment, then the new Organization built as code" [S1:3]

### Fri, May 14, 2027

- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 5:30 PM Odette Varga: `GET /me`
- 5:36 PM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Does A move or change anything in production? And what does the board actually see on June 15?"

### Mon, May 17, 2027

- 9:10 AM Brenda Okafor: `GET /me`
- 9:17 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "A is under the $5,000 line, so no PO from me, but put cost center 4410 Technology on the invoice or AP bounces it anyway. If B includes A, tell me before Ode..."
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Nothing in production is touched, A only reads. The board gets one page: every application, who owns it, what it costs, and the order I would move them. Bren..."

### Tue, May 18, 2027

- 7:41 AM Odette Varga: `GET /me`
- 7:46 AM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Taking A. Our CEO signed Cedar Basin's confidentiality acknowledgement this morning, and I'll sign your agreement tomorrow after the leadership meeting."

### Wed, May 19, 2027

- 11:51 AM Odette Varga: `GET /me`
- 11:53 AM Odette Varga: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 12:08 PM Odette Varga: `POST /t/{org}/agreement/sign`
- 12:14 PM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 3:26 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 3:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` (workaround) The invoice has no header field for the client's PO number or cost center, so it travels in the note, which prints below the lines where AP does not look..
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, May 24, 2027

- 9:03 AM Gordon Pell: Cedar Basin's director signs. Gordon makes a read-only role in three member accounts. In shared services, which the print plant also uses, it sees only resources tagged Owner=LanternRow. [S1:2]
- 9:38 AM Teo Marchetti: `GET /me`
- 9:44 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:accts}/comments` "Gordon made lantern-readonly in the production, podcast and sandbox accounts. In shared services it only sees things tagged Owner=LanternRow, and the three i..."
- 4:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`

### Tue, May 25, 2027

- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Credentials"
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Cutover"
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Identity"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Waiting on a vendor"
- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Cost"
- 10:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Assessment"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Landing zone"
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "First environment"
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Handover and care"
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Application portfolio assessment" [S1:1]
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Migration strategy and sequence" [S1:1]
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Landing zone in Lantern Row's own Organization" [S1:3]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Newsroom CMS running in the new Organization" [S1:5]
- 10:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Teo's team can make an account and undo a release alone" [S1:10]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read the four accounts through the read-only roles"
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Match two months of the bill to workloads"
- 11:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One page per application: owner, data, dependencies" [S1:1]
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How engineers sign in today, and how Entra should replace it" [S1:7]
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Strategy: order of moves, the first environment, the way back for each" [S1:1]
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Wed, May 26, 2027

- 4:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tread}`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tread}/comments` "Production, podcast and sandbox read cleanly. Production holds the CMS auto scaling group of 4 instances, one MySQL 8.0 database on RDS at 1.4 TB, a 2.1 TB m..." [S1:1]

### Thu, May 27, 2027

- 2:20 PM Gordon Pell: Gordon exports the cost and usage lines for Lantern Row's four linked accounts from the parent's payer account and mails the 41 MB file to Teo. It is the only copy with resource IDs. [S1:2]

### Fri, May 28, 2027

- 9:35 AM Teo Marchetti: `GET /me`
- 9:42 AM Teo Marchetti: `POST /t/{org}/docs` "cur-lantern-row-2027-03-to-05.csv"
- 9:42 AM Teo Marchetti: `POST /t/{org}/docs/{doc:cur}/done?p={project:main}`
- 9:49 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:fcur}/comments` "Gordon's export, March to May. It has resource IDs, which Cost Explorer never showed me."
- 4:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tbill}/comments` "Matched the resource IDs. The shared services account holds three instances and a Lambda that are in no list: two c5.2xlarge boxes running around the clock, ..."
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cost report matched to resource IDs, three unlisted workloads found"

### Tue, Jun 1, 2027

- 9:14 AM Teo Marchetti: `GET /me`
- 9:26 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:tbill}/comments` "The two big boxes are Dev's podcast transcoder: it normalizes loudness and makes transcripts after an episode is uploaded. The t3.large rebuilds the RSS feed..." [S1:1]
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Newsroom CMS: WordPress multisite, six sites" [S1:1]
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Podcast hosting and transcoder (untagged, shared services account)" [S1:1]
- 4:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "RSS feed builder (untagged t3.large)" [S1:1]
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ad exchange callback relay (a Lambda with no owner)" [S1:1]
- 4:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Subscriber and paywall database" [S1:1]

### Wed, Jun 2, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read and document the three workloads nobody listed"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Odette, this is outside the $4,200 and needs your initials before I do the extra reading. Added, the assessment is $5,040."

### Thu, Jun 3, 2027

- 10:04 AM Ilse Rasmussen: `GET /me`
- 10:16 AM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:tid}/comments` "I made three groups: aws-platform-admins (Teo and Arjun), aws-readonly (the whole platform team) and aws-billing (Brenda and me). Tell me which accounts each..." [S1:7]

### Fri, Jun 4, 2027

- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tid}/comments` "Today there are 9 IAM users in production and three of them belong to people who left Cedar Basin, including the one the CMS deploy script still runs under. ..."

### Mon, Jun 7, 2027

- 7:20 AM Odette Varga: `GET /me`
- 7:24 AM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Fine as long as the June 15 page doesn't move. Initialing now."
- 7:26 AM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`

### Wed, Jun 9, 2027

- 2:55 PM Pradeep Tathineni: `POST /t/{org}/docs` "application-portfolio-v1.pdf" [S1:1]
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:port1}/done?p={project:main}`
- 3:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tpages}/comments` "Draft of all 14 pages is in Files. Teo, please read pages 3 to 6 before I call it done: they cover the CMS and what depends on it, and you will see what I go..."

### Thu, Jun 10, 2027

- 8:40 AM Teo Marchetti: `GET /me`
- 8:58 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:tpages}/comments` "Page 4 says the nightly media export goes to the production bucket. It goes to a bucket in the sandbox account that Dev set up so the print desk can pull it,..." [S1:5]
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/docs` "application-portfolio-v2.pdf"
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:port2}/done?p={project:main}`
- 4:36 PM Pradeep Tathineni: `DELETE /t/{org}/docs/{doc:port1}?p={project:main}`
- 4:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tpages}/comments` "Fixed page 4 and removed the first draft so nobody quotes it. The print desk's media pull now has its own row on the CMS page, and it is the first thing the ..."
- 4:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpages}`
- 4:57 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tread}`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Teo's corrections taken in, the print desk media pull added, final draft cut"

### Fri, Jun 11, 2027

- 5:20 PM Odette Varga: `GET /me`
- 5:27 PM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:tpages}/comments` "Page 1 is what I needed. Fourteen applications, and $2,300 a month sits against 'nobody' as owner. I'm putting that on the first slide Tuesday."

### Mon, Jun 14, 2027

- 3:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tbill}`

### Tue, Jun 15, 2027

- 4:30 PM Odette Varga: At the board meeting Odette presents the 14-application list. The board sets a $25,000 ceiling, wants the CMS out by mid-November, and expects the whole suite out within about a year. [S1:8]

### Wed, Jun 16, 2027

- 2:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tid}`

### Thu, Jun 17, 2027

- 9:33 AM Pradeep Tathineni: `POST /t/{org}/docs` "migration-strategy-and-sequence.pdf" [S1:1]
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:strat}/done?p={project:main}`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tstrat}/comments` "The order: the landing zone, then the CMS with its database, media and CDN moved as one environment, then the other 13 for Teo's team through the account fac..." [S1:1]
- 9:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tstrat}`
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Migration strategy written: sequence, first environment, way back for each move"
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:afin}/issue`

### Mon, Jun 21, 2027

- 10:05 AM Teo Marchetti: On a call with Odette, Teo, Ilse and Rufus, Pradeep walks the strategy. Teo wants the pipeline in Azure DevOps with the rest of the team's work. Rufus asks for the cutover windows in writing. [S1:6]
- 10:48 AM Teo Marchetti: `GET /me`
- 10:55 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:tstrat}/comments` "We already run every other pipeline in Azure DevOps, so this one should live there too. Can Terraform in Azure DevOps Pipelines assume a role in each new acc..." [S1:6]
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tstrat}/comments` "Yes. The service connection uses OIDC federation to one AWS role per account, so no key is stored anywhere, and each role trusts only that pipeline. The Terr..." [S1:6]

### Tue, Jun 22, 2027

- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "D: The landing zone, then the newsroom CMS moved, priced with the assessment" [S1:5]
- 3:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:optb}`
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Wed, Jun 23, 2027

- 8:44 AM Brenda Okafor: `GET /me`
- 8:52 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{item:optd}/comments` "Is $19,400 on top of the $5,040 for the assessment or does it include it? The board ceiling is $25,000 and I need to know how much room that leaves."
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optd}/comments` "It includes the $4,200 and not the $840 change, so the total to date is $20,240 and the room under $25,000 is $4,760. The deposit invoice will show 30 percen..."

### Thu, Jun 24, 2027

- 9:12 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{item:optd}/comments` "PO 27-0688 raised today for $15,200, which is the part not yet invoiced, cost center 4410. It goes on every invoice from here, and the June 17 one for $3,780..."
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:afin}/payments`

### Tue, Jun 29, 2027

- 10:20 AM Odette Varga: `GET /me`
- 10:34 AM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:optd}/approve`
- 3:30 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 3:38 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep2}` (workaround) The PO number goes in the note because the invoice has no PO field, and the edit is not recorded..
- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep2}/issue`

### Wed, Jun 30, 2027

- 7:12 AM Odette Varga: `GET /me`
- 7:16 AM Odette Varga: `POST /t/{org}/events` "Odette away"

### Thu, Jul 1, 2027

- 10:21 AM Pradeep Tathineni: `GET /me`
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Make the new management account with Lantern Row's own billing and root login" [S1:3]
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Organizational units, six accounts and guardrails, written as Terraform" [S1:3]
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pipeline in Azure DevOps: plan on each pull request, apply after approval" [S1:6]
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Entra sign-in through IAM Identity Center, groups tied to permission sets" [S1:7]
- 11:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Account factory: a pull request makes a new account" [S1:3]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Logging and threat detection sent to the security account"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lz1}/comments` "Brenda, AWS will bill the new Organization to a card until its invoicing terms are approved. Which card, and does Odette need to know before I enter it?"

### Fri, Jul 2, 2027

- 9:26 AM Brenda Okafor: `GET /me`
- 9:35 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{item:lz1}/comments` "Use the company card ending 4417, limit $10,000, in Odette's name; I've told her. AWS wants a credit application for invoiced billing and says 8 to 10 busine..."
- 10:10 AM Ilse Rasmussen: `GET /me`

### Tue, Jul 6, 2027

- 9:18 AM Teo Marchetti: `GET /me`
- 9:40 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:lz1}/comments` "Management account is up. Ilse and I each registered a hardware key on the root login and tested it, and I put the recovery codes in the office safe in a sea..."
- 9:46 AM Teo Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:lz1}`

### Wed, Jul 7, 2027

- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Guardrail: stay inside the two approved regions" [S1:3]
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Guardrail: nobody signs in as root, and root can't change the audit trail"

### Thu, Jul 8, 2027

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lz3}/comments` "First pipeline run failed on the AWS side: not authorized to assume the role with a web identity. Azure DevOps sends a token with its own audience, and the A..." [S1:6]
- 3:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lz3}`

### Mon, Jul 12, 2027

- 8:25 AM Teo Marchetti: `GET /me`
- 8:41 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:lz4}/comments` "Blocked at the Identity Center login: Entra policy 7 says my laptop isn't compliant. Intune wants a BitLocker recovery key escrowed, which I never set up on ..." [S1:7]
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "July 12: waiting on Teo's laptop before anyone can sign in through Entra"

### Tue, Jul 13, 2027

- 10:04 AM Ilse Rasmussen: `GET /me`
- 10:12 AM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:lz4}/comments` "My test account signs in cleanly through Identity Center with MFA, so the Entra side is right. I will not exempt Teo from policy 7, it is the one our cyber i..." [S1:9]

### Wed, Jul 14, 2027

- 9:55 AM Teo Marchetti: `GET /me`
- 10:03 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:lz2}/comments` "The pipeline fails on every non-production account with AccessDenied on iam:CreateRole from the OIDC role. Nothing changed in the accounts since yesterday's ..."
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lz2}/comments` "My miss. The region guardrail I applied to the non-production unit denies everything outside two regions, and IAM is a global service, so it denied the pipel..."
- 10:48 AM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:lz2}/comments` "Approved Teo's elevation request at 10:41. The membership expires by itself at 11:41, and the approval and the detach are both in the Entra and CloudTrail logs."
- 2:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Region guardrail denied IAM and locked the pipeline out; policy fixed and retried on the sandbox"

### Thu, Jul 15, 2027

- 9:12 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:lz4}/comments` "Laptop enrolled and compliant since 9:30. I can sign in through Identity Center now and open the production account read-only."

### Fri, Jul 16, 2027

- 2:27 PM Pradeep Tathineni: The ACH Brenda released on July 8 shows on neon1's bank statement. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep2}/payments`
- 2:39 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lz3}`
- 2:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "July 16: Teo signs in through Entra, guardrail fixed"

### Mon, Jul 19, 2027

- 3:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lz4}/comments` "Ilse, Identity Center shows the sync as successful with zero groups. The three Entra groups never arrive, so no permission set has anyone in it. Can you look..."

### Tue, Jul 20, 2027

- 10:31 AM Ilse Rasmussen: `GET /me`
- 10:40 AM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:lz4}/comments` "The provisioning scope was 'sync only assigned users and groups', and I had assigned people but not the groups. All three are assigned now and the next cycle..." [S1:9]

### Thu, Jul 22, 2027

- 2:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lz4}`

### Tue, Jul 27, 2027

- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lz5}/comments` "The factory takes a short file such as accounts/podcast-sandbox.yaml with a name, unit, owner and monthly budget. The pull request comment shows the plan, an..." [S1:3]

### Thu, Jul 29, 2027

- 9:50 AM Brenda Okafor: `GET /me`
- 9:55 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{item:lz1}/comments` "AWS approved invoiced billing at net 30, starting with the August bill. Take the card off the management account once you see the invoice terms on it."

### Mon, Aug 2, 2027

- 9:08 AM Teo Marchetti: `GET /me`
- 9:20 AM Teo Marchetti: `POST /t/{org}/events` "Teo away"

### Tue, Aug 3, 2027

- 4:35 PM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:lz5}/comments` "Arjun and I made podcast-sandbox from a pull request. Nine minutes from merge to signing in, and the plan comment showed the budget alarm before anything ran..." [S1:3]

### Wed, Aug 4, 2027

- 2:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lz5}`
- 3:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Account factory built, Teo and Arjun made an account on their own"

### Mon, Aug 9, 2027

- 10:15 AM Ilse Rasmussen: `GET /me`
- 10:29 AM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:lz2}/comments` "1. Arjun has standing admin on production through aws-platform-admins, and I want that by request, one hour at a time. 2. The log archive bucket has no delet..." [S1:9]

### Tue, Aug 10, 2027

- 2:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:lz2}/comments` "Both changed and applied through the pipeline, so the new AWS accounts and the Entra tenant now work as one. Admin on production is a permission set requeste..." [S1:4]
- 2:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lz2}`
- 3:04 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:lz6}`
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Guardrails reworked after Ilse's review, logging and threat detection applied to all six accounts"

### Thu, Aug 12, 2027

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Landing zone in Lantern Row's own Organization is live" [S1:3]
- 10:08 AM Odette Varga: `GET /me`
- 10:16 AM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:mlz}/comments` "Teo walked me through the sign-in this morning and I made a test account with him watching. Accepted, and Brenda can have the progress invoice."
- 2:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mlz}`
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 2:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`

### Fri, Aug 13, 2027

- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "August 13: landing zone done, the CMS rehearsal starts on the 23rd"

### Thu, Aug 19, 2027

- 9:30 AM Brenda Okafor: `GET /me`
- 9:36 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{invoice:prog}/comments` "Payables kicked it back again. Their scanner reads the header block only, so a purchase order sitting in your note is invisible to them, same as June. I'm cl..."
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{invoice:prog}/comments` "Understood. The invoice has no PO field, only that note, which is on me to fix by asking for one. It is due August 27, so a September 2 payment is five days ..." (workaround) The PO number can only ride in the invoice note, below the lines, so AP bounces the invoice and payment slips past its due date..
- 11:20 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{invoice:prog}/comments` "Yes, September 2, and thank you. Please don't let the system chase me before then, month-end is the one week I can't answer."

### Mon, Aug 23, 2027

- 10:10 AM Pradeep Tathineni: `GET /me`
- 10:18 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The CMS environment as Terraform: web servers, load balancer, CloudFront, cache" [S1:5]
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy 2.1 TB of media to the new account and keep it in step" [S1:5]
- 10:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Database: Aurora MySQL in the new account, kept in step from the old one" [S1:5]
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rehearse the move on non-production, twice"
- 11:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover plan: the window, the steps and the way back"
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/views` "Cutover work, by due date"

### Tue, Aug 24, 2027

- 2:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:edb}/comments` "Rehearsal 1 on non-production: the CMS comes up from a snapshot and loads, but change capture from the live database can't start. It needs row-based binary l..." [S1:5]

### Wed, Aug 25, 2027

- 9:12 AM Teo Marchetti: `GET /me`
- 9:21 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:edb}/comments` "The default group can't be edited, so we need our own, and attaching it means a restart. Cedar Basin's guardrail also denies creating parameter groups in the..."
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Thu, Aug 26, 2027

- 10:12 AM Gordon Pell: Gordon replies to Odette's request. The exemption needs a change ticket in the parent's queue, a day for its review board, and he cannot promise sooner than three business days. [S1:2]

### Tue, Aug 31, 2027

- 9:40 AM Gordon Pell: The exemption is in place for the production account's parameter groups, for 30 days. Gordon tells Teo by mail, not through the ticket. [S1:2]
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`

### Wed, Sep 1, 2027

- 10:25 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:edb}/comments` "Made lantern-mysql80-row and attached it to the production database. It shows pending reboot and nothing changes until the restart, so I'm asking for that wi..."

### Thu, Sep 2, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`

### Fri, Sep 3, 2027

- 3:46 PM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:emedia}/comments` "Media copy finished: 2.13 TB in 6 hours 40 minutes. Four podcast masters over 5 GB failed the one-step copy and were redone as multipart uploads, and the tra..."
- 4:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:emedia}`

### Mon, Sep 6, 2027

- 10:30 AM Pradeep Tathineni: `GET /me`
- 10:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restart the production database once to switch its logging format"

### Tue, Sep 7, 2027

- 9:28 AM Rufus Abernathy: `GET /me`
- 9:34 AM Rufus Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:chgrst}/comments` "ok. not saturday night, sunday 1:30 is fine if you tell lance on the overnight desk first. i'll send him the note"

### Wed, Sep 8, 2027

- 7:30 AM Odette Varga: `GET /me`
- 7:34 AM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:chgrst}/approve-change`

### Sun, Sep 12, 2027

- 8:10 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:chgrst}/comments` "Restarted at 1:34, back at 1:39. The log format is row-based now and change capture from the old database starts clean. Nobody was saving at the time, Lance ..."

### Mon, Sep 13, 2027

- 2:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chgrst}`

### Tue, Sep 14, 2027

- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ereh}/comments` "Rehearsal 2, the dress run, on non-production with a copy of Sunday's data: the database and media steps took 17 minutes end to end and the CMS passed the 40..." [S1:5]

### Wed, Sep 15, 2027

- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the feed builder and the ad callback relay with the CMS"

### Thu, Sep 16, 2027

- 9:50 AM Teo Marchetti: `GET /me`
- 10:08 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:rbk}/comments` "Rolled the rehearsal back to the old stack in 9 minutes: DNS back, writes re-enabled on the old database, checks green. The way back is only open until edito..." [S1:5]
- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rbk}`

### Fri, Sep 17, 2027

- 7:38 AM Odette Varga: `GET /me`
- 7:45 AM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/comments` "That takes the total to $21,340, still under the board's $25,000. Approving, and Brenda knows to add $1,100 to the PO."
- 7:47 AM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:chg3}/approve-change`

### Wed, Sep 22, 2027

- 3:12 PM Pradeep Tathineni: `POST /t/{org}/docs` "cms-cutover-plan-v1.pdf"
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:plan}/done?p={project:main}`
- 3:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "Plan is in Files. Read-only starts at 2:00 on Sunday October 3, the final change capture drains, the new database is promoted, the load balancer and DNS swit..." [S1:5]

### Thu, Sep 23, 2027

- 6:14 AM Rufus Abernathy: `GET /me`
- 6:19 AM Rufus Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "approved sun oct 3 2:00 to 2:20. if its not live by 2:20 its off, no extensions. lance has the paper desk's 2:30 story queued so dont run over"
- 10:50 AM Ilse Rasmussen: `GET /me`
- 10:57 AM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "1. Change record CHG-0412 is raised for October 3 and approved by me. 2. Teo and Pradeep each use their own elevated session during the window, nobody shares..."

### Fri, Sep 24, 2027

- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Change window approved: Sunday October 3, 2:00 to 2:20 a.m. Central"
- 12:20 PM Odette Varga: `GET /me`
- 12:24 PM Odette Varga: `PATCH /t/{org}/projects/{project:main}/items/{item:sign1}` (workaround) A change window is approved as a sign-off item that Odette closes by hand once Rufus and Ilse have each said yes in comments, with no record of who approved or what they approved..

### Fri, Oct 1, 2027

- 9:20 AM Teo Marchetti: `GET /me`
- 9:31 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "DNS time-to-live on the six site records was lowered to 60 seconds on Wednesday and has expired everywhere I can test. Replication is 2 seconds behind and th..." [S1:5]

### Sun, Oct 3, 2027

- 2:08 AM Teo Marchetti: Sunday, 2:00 a.m. Editors go read-only. Teo and Pradeep run the steps. At 2:05 the print desk's nightly export starts writing about 18,000 rows and the database copy falls behind. [S1:5]
- 2:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "2:46: change capture is 14 minutes behind and still growing since the print desk's export started at 2:05. I'm calling no-go. Nothing has been switched, so t..." [S1:5]
- 3:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "3:08: editors are writing to the old database again, and the new one keeps copying. Read-only ran 68 minutes against the 20 we agreed, which is mine. The pri..."
- 6:42 AM Rufus Abernathy: `GET /me`
- 6:48 AM Rufus Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "68 min read-only not 20. lance's 2:30 politics story went out at 3:12 and the other paper had it at 2:50. not mad you called it off, mad it ran past. next ti..."

### Mon, Oct 4, 2027

- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the cutover to Sunday October 17 and pause the print desk export"

### Tue, Oct 5, 2027

- 6:02 AM Rufus Abernathy: `GET /me`
- 6:08 AM Rufus Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/comments` "oct 17 works. sana says she can pause the export from 1:30 if you text her, not email. the stadium has a game saturday afternoon and nothing that night"
- 7:15 AM Odette Varga: `GET /me`
- 7:19 AM Odette Varga: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Sun, Oct 17, 2027

- 2:19 AM Teo Marchetti: Sunday, 2:00 a.m. Editors go read-only and the print desk export pauses. The new database is promoted at 2:12, DNS switches, and the six sites answer from the new Organization by 2:19. [S1:5]
- 2:31 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "Live from the new Organization at 2:19, editors unlocked at 2:20. Smoke tests are green on all six sites and the print desk pull works against the new bucket..." [S1:5]
- 7:09 AM Rufus Abernathy: `GET /me`
- 7:13 AM Rufus Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "ad slots are blank on all six sites since about 6:50. editors are fine, nothing else reported. sunday sports traffic is climbing, someone call brightline"
- 7:21 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "The ad server logs show a 403 from Brightline on every server-side bid request, and that's the only thing that changed overnight. Do we roll back?"
- 7:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "No. Editors have saved 11 stories on the new database since 5:55 and rolling back would lose them. The ads are one allow-list on Brightline's side, so we fix..." [S1:5]
- 7:52 AM Wen Zhao: Wen at Brightline support says the exchange takes bid requests only from registered publisher addresses. The old NAT addresses are listed, the new ones are not, and he needs written confirmation.
- 8:24 AM Wen Zhao: Teo sends the confirmation from his Lantern Row address at 7:58. Wen adds the four new addresses at 8:19 and the first bids return at 8:22. Ads were blank for about 95 minutes.
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "My miss. The dependency list named Brightline's relay but not the list of our outbound addresses the exchange keeps, because nobody had written it down. Ads ..."
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover night and the ad exchange allow-list, no charge"

### Mon, Oct 18, 2027

- 8:36 AM Rufus Abernathy: `GET /me`
- 8:41 AM Rufus Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "support has 6 emails since last night from people who paid for the digital pass and still hit the paywall. all six paid between 3 and 9 am sunday"
- 9:02 AM Teo Marchetti: `GET /me`
- 9:12 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "The Stripe webhook endpoint still names the old origin. 11 events landed on the old database after the switch, so those six people and five renewals exist th..."
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "I missed it because the endpoint is in Brenda's Stripe dashboard and not in an AWS account, and my list only covered AWS. Brenda changes the endpoint to the ..."
- 10:02 AM Brenda Okafor: `GET /me`
- 10:09 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "Changed the endpoint at 10:06 and disabled the old one rather than deleting it. I can't resend events from my role, so Teo has to do that part. The newslette..."
- 10:55 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "Resent all 11 and each came back 200. The six subscribers show as paid in the new database, and the old origin is read-only now."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Something outside AWS still names the old origin"
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Retire the old environment once Teo has run the way back"

### Thu, Oct 21, 2027

- 10:10 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 10:44 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:bkp}/comments` "Restored Tuesday night's automated snapshot of the new database into non-production in 52 minutes, and the CMS booted against it. All 31,204 subscriber rows ..."
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:bkp}`

### Wed, Nov 3, 2027

- 7:15 AM Rufus Abernathy: `GET /me`
- 7:21 AM Rufus Abernathy: `POST /t/{org}/projects/{project:main}/items/{item:eplan}/comments` "election night held. peak was 9:40 pm, about 410,000 page views in ten minutes, the results page never slowed and the pager stayed quiet. thank you both" [S1:5]

### Mon, Nov 8, 2027

- 9:35 AM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:eretire}/comments` "Old stack terminated at 9:12 this morning after a final snapshot, kept 90 days in the security account. Cedar Basin's three roles for Pradeep and me are remo..."
- 9:40 AM Teo Marchetti: `PATCH /t/{org}/projects/{project:main}/items/{item:eretire}`
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Nov 9, 2027

- 10:10 AM Gordon Pell: Gordon pushes the six domains from Cedar Basin's registrar account to Lantern Row's own account. Ilse accepts each transfer and points the name servers at the new zones. [S1:2]
- 10:34 AM Ilse Rasmussen: `GET /me`
- 10:40 AM Ilse Rasmussen: `POST /t/{org}/projects/{project:main}/items/{item:rootrisk}/comments` "All six domains are in our registrar account with MFA, and the contacts are Lantern Row mailboxes. The last thing Cedar Basin held for us was the root logins..." [S1:9]

### Wed, Nov 10, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walk Teo, Ilse and the two editors through the pipeline, break-glass and cost reports"
- 2:05 PM Teo Marchetti: `POST /t/{org}/projects/{project:main}/items/{item:train}/comments` "We ran a real change together instead of a slide. Ilse requested admin in Entra, I approved the pull request, and she watched it apply. She asked to do the n..." [S1:10]

### Mon, Nov 15, 2027

- 9:02 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 9:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}`
- 9:07 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}`
- 9:12 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}`
- 9:17 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}`
- 9:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}`
- 9:27 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}`
- 10:30 AM Pradeep Tathineni: Pradeep's access to the accounts should end on a set date after the handover. The neon1 access item has no end date, so the removal is on him to remember and Odette cannot check it. **(gap)** Operator access to the client's workspace cannot be given an end date, so removal depends on someone remembering to do it..
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Wed, Nov 17, 2027

- 10:20 AM Odette Varga: `POST /t/{org}/projects/{project:main}/handover/accept`

### Thu, Nov 18, 2027

- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) The PO number goes in the note again, below the lines, where AP does not read it..
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Wed, Dec 8, 2027

- 9:00 AM 1NEON: `JOB overdue`
- 11:40 AM Brenda Okafor: `POST /t/{org}/projects/{project:main}/items/{invoice:fin}/comments` "Nothing sat with AP this time. I was out until the 6th and it waited in my own queue. It goes out in the December 8 run, PO keyed by hand, and should reach y..."

### Thu, Dec 9, 2027

- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Tue, Dec 14, 2027

- 10:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cost}`
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:down}`

### Thu, Dec 16, 2027

- 10:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
