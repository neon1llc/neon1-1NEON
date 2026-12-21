# CDA-E03: An EdTech startup's file-write bill and hand-run releases move to AWS, storage first

Quillmark Learning (14 staff, 3 engineers, Madison), cloud devops ai, simple, established workflow, 2027-01-20 to 2027-05-06.

An EdTech startup's hosting bill passed $5,000 a month, mostly file writes, and only one engineer could ship a release. Renata signs up as a prospect, weighs three options, and approves a fixed-price move of storage, containers and releases to AWS, storage first. Accented file names break the first copy, the classroom server refuses the new addresses at cutover, and April's bill misses its target by $340 until two cost leaks are closed.

Replay: 180 events, 171 calls. 166 native, 2 workaround, 3 gap, 9 outside 1NEON. 6 access events missing.

Access records: 6. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Renata Solheim, Chief executive and co-founder | admin | sponsor, decision_maker | Madison, 8 to 5 Central, phone first between customer calls. Reads and writes after the kids are down. At an e-learning fair in Madrid March 2 to 5. Wants one number for the board. |
| Anand Ranganathan, Lead engineer | editor | tech_contact | The only person who ships. Monday to Thursday 7:30 to 4, customer support on Fridays. Terse, writes in numbers, and does risky changes after the kids are down. |
| Odalys Brennan, Finance and operations manager | editor | billing_contact | Pays by ACH on Wednesdays and wants dates and amounts in writing. The company card has a low daily limit. Away April 19 to 26. |
| Jonas Fenwick, Developer | editor | process_owner | Since last July. Monday to Friday 9 to 5, asks before he changes anything. Joins once the account becomes a client. |
| Bettina Kovacs, Support lead, the old hosting company | outside 1NEON | stakeholder | Answers email within a day. Never signs in. |
| Ofelia Navarro, Training director, Grupo Meridian | outside 1NEON | stakeholder | Quillmark's largest customer, in Madrid. Her team is closed for Holy Week. Writes to Renata, never to the portal. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons on a laptop. Plans every cutover with a way back and a written rehearsal. |

## Sources

- **S1** [Automat-it, case study (AITech4T)](https://www.automat-it.com/case-studies/aitech4t-optimizes-costs-and-scales-edtech-operations-with-aws-cloud-migration/) (mid)
  1. "The file storage solution provided by its previous cloud host incurred highly expensive write operations, driving up the recurring operational bill."
  2. "The environment completely lacked Infrastructure as Code (IaC), making infrastructure management difficult and preventing repeatable deployments."
  3. "There were no CI/CD processes in place for AITech4T’s VM-based components, forcing the team to rely on slow, manual updates."
  4. "Existing infrastructure severely limited scalability options for rolling out customer-specific deployments."
  5. "Reconfigured GitHub Actions pipelines to automatically push container images to Amazon ECR and deploy directly to ECS"
  6. "an operation manual, final security report – including infrastructure security assessments and secrets leak scanning – and a thorough knowledge transfer sessions"
  7. "the handover and knowledge transfer left our team fully able to run the new environment on its own."
  8. "roughly 50% lower monthly run costs across the like-for-like core stack (compute, database, registry and storage)"

## Log

### Tue, Jan 19, 2027

- 7:52 PM Renata Solheim: After the kids are down she follows a LinkedIn post from Pradeep about hosting bills and fills in the form with the invoice open beside it. `POST /auth/signup` "Renata Solheim"
- 7:58 PM Renata Solheim: `GET /me`
- 8:07 PM Renata Solheim: `POST /t/{org}/projects` "Cut the hosting bill and make releases boring"
- 8:21 PM Renata Solheim: `POST /t/{org}/projects/{project:main}/items` "Our hosting bill doubled since August and only Anand can ship" [S1:1]
- 8:38 PM Renata Solheim: `POST /t/{org}/docs` "old-host-invoice-2027-01.pdf" [S1:1]
- 8:39 PM Renata Solheim: `POST /t/{org}/docs/{doc:inv}/done?p={project:main}`
- 8:47 PM Renata Solheim: She adds the two people who know the machines and the money, from the couch, before she forgets. `POST /t/{org}/members/invite`

### Wed, Jan 20, 2027

- 8:19 AM Anand Ranganathan: `GET /me`
- 8:23 AM Anand Ranganathan: `GET /t/{org}/projects/{project:main}`
- 8:46 AM Anand Ranganathan: `POST /t/{org}/projects/{project:main}/items` "The five VMs and what runs on each" [S1:3]
- 9:10 AM Anand Ranganathan: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "A release is me on SSH: git pull, composer install, restart Apache, then the same on reco. About 90 minutes if nothing breaks, so I do it after 9 at night. N..." [S1:3]
- 9:22 AM Anand Ranganathan: `POST /t/{org}/projects/{project:main}/items` "The file share: 1.4 TB mounted on web-1 and web-2" [S1:1]
- 10:05 AM Odalys Brennan: `GET /me`
- 10:14 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The invoice has four lines. VMs $1,640, share capacity $212, file operations $2,868, backup and bandwidth $494. The operations line was $410 in August. I pay..." [S1:1]
- 3:38 PM Pradeep Tathineni: The new-prospect email reaches Pradeep after lunch. He reads the form, the request, and the invoice PDF before replying. `GET /me`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Renata, Anand and Odalys. I read the request, the invoice, and Anand's notes on the five machines. Let's have a free 40-minute call Friday. After that I'l..."
- 4:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What writes to the share, and how often?" [S1:1]

### Fri, Jan 22, 2027

- 2:03 PM Pradeep Tathineni: On a 40-minute call Renata says the board meets February 11. Anand says Meridian's copy of the app is why a sixth customer can't get its own. Odalys joins for the last ten minutes. [S1:4]

### Mon, Jan 25, 2027

- 9:13 AM Anand Ranganathan: `GET /me`
- 9:20 AM Anand Ranganathan: `POST /t/{org}/docs` "share-listing-full.zip" **(gap)** expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files..
- 9:27 AM Anand Ranganathan: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "It won't take the zip, so here are the numbers. December was 58.2 million writes and January is on track for 71.7. Nothing loops: customers import more cours..." [S1:1]

### Tue, Jan 26, 2027

- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc}/comments` "Thank you, Anand. I read the invoice lines and your numbers together. Every slide is rendered at three sizes and each size is written as its own file, so the..." [S1:1]
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Friday call, invoice and operations report read, write pattern worked out"

### Thu, Jan 28, 2027

- 2:42 PM Pradeep Tathineni: `GET /me`
- 2:48 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` "Monthly cost of the core stack, without the classroom server" [S1:8]
- 3:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours from merge to production" [S1:3]
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The recommender and its graph would talk across the internet while half moved"

### Fri, Jan 29, 2027

- 11:06 AM Pradeep Tathineni: `GET /me`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April is paid twice: the old host needs 30 days' written notice"

### Mon, Feb 1, 2027

- 9:26 AM Anand Ranganathan: `GET /me`
- 9:33 AM Anand Ranganathan: `POST /t/{org}/projects/{project:main}/items/{item:vms}/comments` "Two things I forgot to say Friday. web-2 is Meridian's copy with its own domain and config, and every customer who wants that means copying a VM, which is wh..." [S1:4]

### Tue, Feb 2, 2027

- 3:12 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fix only the file share bill" [S1:1]
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move the core stack to AWS in code, with a release pipeline" [S1:2]
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Move everything, with one service for each customer who asks" [S1:4]
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Wed, Feb 3, 2027

- 7:22 PM Renata Solheim: `GET /me`
- 7:27 PM Renata Solheim: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "$11,800 is more than the board has seen us spend on infrastructure. Can the bill start dropping before the whole thing is finished? I can defend a number in ..."

### Thu, Feb 4, 2027

- 10:50 AM Odalys Brennan: `GET /me`
- 10:53 AM Odalys Brennan: `GET /t/{org}/projects/{project:main}/items/{item:oa}/comments`
- 10:55 AM Odalys Brennan: `POST /t/{org}/projects/{project:main}/items/{item:oa}/comments` "If A alone removes most of the $2,868, why would we pay $11,800 for B? I need that sentence for the board in writing."
- 11:44 AM Pradeep Tathineni: `GET /me`
- 11:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:oa}/comments` "Because A leaves five hand-built machines and one person's SSH. B's number is about $2,100 a month in AWS fees for the core stack, against $4,574 in January...." [S1:8]
- 12:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Yes. Storage goes first as its own milestone, due March 12, and the write charges stop when it lands. That is about $2,500 a month sooner than waiting for th..."

### Tue, Feb 9, 2027

- 12:14 PM Pradeep Tathineni: On a 30-minute call Renata says yes to B in principle. Anand worries about Fridays. They pick the weekend of March 27 because Holy Week empties Meridian's classrooms. [S1:4]
- 12:41 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 12:50 PM Pradeep Tathineni: `POST /t/{org}/chat` "Renata, the account is now a client account. After Thursday you can sign the agreement and approve an option from the option's page, and you can add more peo..." **(gap)** no email to renata.

### Thu, Feb 11, 2027

- 4:25 PM Pradeep Tathineni: Pradeep joins the board by video for fifteen minutes. The board approves B with storage first, subject to signing, and asks who owns the AWS account. Quillmark does.

### Fri, Feb 12, 2027

- 8:08 AM Renata Solheim: `GET /me`
- 8:11 AM Renata Solheim: `GET /t/{org}/agreement`
- 8:26 AM Renata Solheim: `POST /t/{org}/agreement/sign`
- 8:29 AM Renata Solheim: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 8:34 AM Renata Solheim: `POST /t/{org}/projects/{project:main}/items/{item:ob}/approve`
- 8:41 AM Renata Solheim: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Signed and approved. Odalys, the deposit invoice should be on this page by tonight. Anand, please read the task list when it appears and tell me if any of th..."
- 11:05 AM Pradeep Tathineni: `GET /me`
- 11:08 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 11:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 11:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Create Quillmark's own AWS organization"
- 11:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Add an S3 file-store adapter to the PHP app behind a setting" [S1:3]
- 11:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Storage on S3 and the share no longer written"
- 12:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Terraform baseline: state, network, endpoints and build roles" **(gap)** not recorded: task.assigned. [S1:2]
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy the share to S3, then keep it in step every night"
- 12:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "ECS cluster and the dev pipeline on GitHub Actions" [S1:5]
- 12:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Production pipeline with a human approval before the deploy" [S1:5]
- 12:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Production runs on AWS"

### Tue, Feb 16, 2027

- 9:02 AM Stripe: Odalys pays the $3,540 deposit by card on the invoice page after the long weekend. The card hits its daily limit and is declined.
- 9:46 AM Anand Ranganathan: `GET /me`
- 9:52 AM Anand Ranganathan: `POST /t/{org}/projects/{project:main}/items/{item:acct}/comments` "Heads up before Renata builds anything: the only AWS account that exists is mine from 2023, on my own card, for the PDF experiments. It has one bucket from t..."

### Wed, Feb 17, 2027

- 7:48 PM Renata Solheim: `GET /me`
- 7:55 PM Renata Solheim: `POST /t/{org}/projects/{project:main}/items/{item:acct}/comments` "Done. The organization is under aws@quillmarklearning.com with my phone as the second factor for now, and I invited you in Identity Center as Pradeep. Odalys..."

### Thu, Feb 18, 2027

- 12:17 PM Pradeep Tathineni: `GET /me`
- 12:22 PM Pradeep Tathineni: Odalys sent the ACH on Wednesday morning and it lands in Pradeep's bank the next day. `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Mon, Feb 22, 2027

- 12:15 PM Pradeep Tathineni: `GET /me`
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:acct}/comments` "No invitation has arrived. Identity Center lists my address as pradeep@neon1.tec, so the last letter is missing. Could you edit it to .tech when you're at yo..."
- 7:30 PM Renata Solheim: `GET /me`
- 7:33 PM Renata Solheim: `POST /t/{org}/projects/{project:main}/items/{item:acct}/comments` "I typed it from memory at midnight, sorry. Fixed and resent. Odalys is adding her phone as the second device tomorrow so it isn't only mine."

### Tue, Feb 23, 2027

- 12:35 PM Pradeep Tathineni: `GET /me`
- 12:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:acct}`

### Fri, Feb 26, 2027

- 11:10 AM Pradeep Tathineni: `GET /me`
- 11:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tf}` "State, VPC, subnets, the S3 gateway endpoint and the GitHub build roles apply from a clean checkout in 6 minutes. No console clicks." [S1:2]
- 4:12 PM Renata Solheim: `GET /me`
- 4:18 PM Renata Solheim: `POST /t/{org}/events` "Renata at the Madrid e-learning fair, phone only"

### Tue, Mar 2, 2027

- 9:20 AM Bettina Kovacs: Anand asks why the copy crawls. Bettina answers by email: exports are capped at 20 MB/s, reads are billed at $0.037 per thousand, and the share's maintenance window is Wednesday 2 to 4 a.m. [S1:1]

### Wed, Mar 3, 2027

- 2:40 PM Pradeep Tathineni: `GET /me`
- 2:41 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:copy}/comments` "First pass finished at 4:10 this morning after the maintenance pause: 1.4 TB, 1,912,640 objects, 19 hours at the host's cap. The nightly catch-up is not on y..."
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rename 3,412 accented file names and fix their database rows"

### Thu, Mar 4, 2027

- 12:18 PM Renata Solheim: `GET /me`
- 12:21 PM Renata Solheim: Renata reads the change on her phone at the fair, between a demo for a Valencia training firm and the evening reception. `POST /t/{org}/projects/{project:main}/items/{item:chg}/approve-change`
- 12:23 PM Renata Solheim: `POST /t/{org}/projects/{project:main}/items/{item:chg}/comments` "Approved from a corridor. I'd rather lose four days than give Meridian's trainers blank pages. Please don't let it slip past the 16th."
- 12:30 PM Renata Solheim: `POST /t/{org}/members/invite`

### Fri, Mar 5, 2027

- 12:20 PM Pradeep Tathineni: `GET /me`
- 12:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chg}/comments` "The newer one wins. I'll list the 14 in the cutover notes so you can open each by hand. All of them sit in two customers' folders."
- 12:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`
- 12:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`
- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Copy runs watched, the accent problem traced, rename script written and tested on a copy"

### Thu, Mar 11, 2027

- 11:20 AM Pradeep Tathineni: `GET /me`
- 11:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cicd}/comments` "First dev run failed at the AWS step: the build role trusts quillmark/web in lower case and the repo is Quillmark/web. I fixed the trust policy in Terraform ..." [S1:5]
- 11:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:cicd}`
- 11:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:adapter}` "Anand's adapter merged on Wednesday. One class covers the 61 places, switched by FILE_STORE. Reviewed, and the dev copy of the share is on S3."

### Mon, Mar 15, 2027

- 7:29 PM Anand Ranganathan: `GET /me`
- 7:34 PM Anand Ranganathan: Meridian's trainers are asleep in Madrid at 1:30 a.m., so Anand makes the switch from his kitchen table after the kids are down. `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "Flag flipped at 7:31 central. Imports and the resizer now write to S3. Last night's catch-up found 0 differences between the share and the bucket." [S1:1]

### Tue, Mar 16, 2027

- 10:08 AM Pradeep Tathineni: `GET /me`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "The old host's dashboard shows 41 writes since the flip, against about 2.4 million a day before it. The $2,868 line is gone from April's invoice, and March's..." [S1:1]
- 10:22 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`
- 10:26 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:copy}` "1,912,640 objects in S3, names normalized, and the nightly catch-up has compared the bucket with the share three nights running with no differences."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`

### Thu, Mar 18, 2027

- 1:02 PM Pradeep Tathineni: `GET /me`
- 1:04 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 1:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:prodpipe}/comments` "MySQL restored into RDS in 31 minutes and 29 on the second try. The graph took 47 and 49. The Neo4j dump is 4.4 format and the newer version refuses it, so t..."
- 1:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:prodpipe}` "Production deploys wait for Anand or Jonas to approve in GitHub. Rollback is one workflow run and was tried on staging twice." [S1:5]

### Mon, Mar 22, 2027

- 12:44 PM Ofelia Navarro: Ofelia tells Renata that Meridian's classrooms close March 25 to April 5 for Holy Week and the next live cohort starts April 6. The weekend of the 27th is the quiet one. [S1:4]

### Sat, Mar 27, 2027

- 7:02 AM Pradeep Tathineni: `GET /me`
- 7:06 AM Anand Ranganathan: `GET /me`
- 8:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "MySQL is restored in RDS in 29 minutes, 41 tables, row counts match web-1. The graph is restoring on the new instance. 49 minutes by the rehearsal."
- 8:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "Graph restored in 49 minutes and the recommender answers from AWS. web-1 and web-2 are healthy behind the load balancer. Anand, switch DNS."
- 9:02 AM Anand Ranganathan: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "DNS flipped at 8:59. The site loads and I can sign in. But the Join class button returns 403 on every class."
- 9:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "The classroom server only accepts calls from the old web addresses, and my cutover list never covered its firewall. Anand, please add the two NAT addresses f..." [S1:4]
- 9:16 AM Anand Ranganathan: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "Added both from the host's firewall panel. Join works from my laptop and from a test learner on my phone."
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Classroom join returned 403 for 17 minutes after the DNS switch"
- 10:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cutover day: dumps, restores, DNS, the classroom allow list, and three hours of watching"

### Tue, Apr 6, 2027

- 12:30 PM Pradeep Tathineni: `GET /me`
- 12:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "First six days of April on AWS: 4.2 TB went through the NAT gateways at $0.045 per GB, about $190, nearly all of it S3 traffic from the services. A free S3 g..."
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "NAT data charge found, S3 endpoint added, dev schedule set to stop nights and weekends"
- 1:32 PM Ofelia Navarro: Meridian's April cohort starts on its own domain from its own service. 41 trainers join live classes and Ofelia tells Renata there were no tickets. [S1:4]

### Wed, Apr 7, 2027

- 12:02 PM Pradeep Tathineni: `GET /me`
- 12:04 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Restore last night's RDS snapshot and the graph backup into a scratch account and compare counts"
- 12:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Roll the web service back to the previous image with one workflow run" [S1:5]
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/docs` "security-report-2027-04.pdf" [S1:6]
- 12:30 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:sec}/done?p={project:main}`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:acct}/comments` "The security report is on the page. A secrets scan of the four repos found three old keys in git history, a retired SendGrid key, a test Stripe key and the o..." [S1:6]

### Thu, Apr 8, 2027

- 9:35 AM Jonas Fenwick: `GET /me`
- 9:49 AM Jonas Fenwick: `GET /t/{org}/projects/{project:main}/items/{item:chkroll}/comments`
- 9:52 AM Jonas Fenwick: `POST /t/{org}/projects/{project:main}/items/{item:chkroll}/comments` "Rolled web-1 back to build 212 from the Actions tab in 6 minutes and forward again in 9. I was nervous about the approval button, so I read the diff twice. T..."
- 9:53 AM Jonas Fenwick: `PATCH /t/{org}/projects/{project:main}/items/{item:chkroll}`

### Thu, Apr 15, 2027

- 12:12 PM Pradeep Tathineni: `GET /me`
- 12:14 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:16 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shipping, rolling back, and reading the alarms" [S1:6]
- 12:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Anand and Jonas each ship and roll back a release alone, and Odalys reads the budget alert" [S1:7]
- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 12:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fixes and questions through May 19"
- 12:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}` "The AWS organization, Identity Center, ECR, the Terraform state bucket and the GitHub environments sit under Quillmark's own company address. The one account..."
- 12:59 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}` "Renata and Odalys hold root, each with their own second factor, and Anand is an administrator in Identity Center. My role is read-only from today."
- 1:00 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}` "The runbook is on this page and in the repo under docs. I walked Anand and Jonas through every step on April 13."
- 1:01 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}` "Anand and Jonas each shipped a real change and rolled it back alone on April 13, and Odalys read the budget email with me."
- 1:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}` "Notice went to the old host March 29. The four core VMs and the share end April 30 and stay read-only until then. Marked done now because the handover cannot..." (workaround) A handover step that depends on a date after the handover has to be marked done early, or the handover cannot be accepted. There is no state for done on a given date..
- 1:03 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}` "My AWS user is deleted and my seat on this project ends May 19, when the free fixes end."
- 1:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 1:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 1:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Mon, Apr 19, 2027

- 9:32 AM Renata Solheim: `GET /me`
- 9:48 AM Renata Solheim: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:7]

### Mon, Apr 26, 2027

- 9:05 AM 1NEON: `JOB overdue`

### Wed, Apr 28, 2027

- 10:02 AM Odalys Brennan: Back from spring break, Odalys pays the final $5,960 by ACH in one payment and writes to Bettina that the March 29 notice stands.
- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Apr 30, 2027

- 1:05 PM Bettina Kovacs: Bettina writes to Odalys: the four core VMs and the share close at midnight. The classroom server stays on its smaller plan, and the last invoice carries only that line.

### Mon, May 3, 2027

- 1:12 PM Pradeep Tathineni: `GET /me`
- 1:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` (workaround) The reading is one number, so the four parts of April's bill sit in a typed note and the AWS invoice they came from is not attached to it.. [S1:8]
- 1:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mrel}`
- 1:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "April's AWS bill was $2,640 against the $2,300 target, 42% under January's $4,574. It is my $2,100 estimate plus $140 because the graph needed the next size ..."
- 8:12 PM Renata Solheim: `GET /me`
- 8:14 PM Renata Solheim: `GET /t/{org}/projects/{project:main}/items/{item:mcost}/comments`
- 8:16 PM Renata Solheim: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "So we missed half in April by $340 and I understand why. The board will ask whether May is a good month or the new normal. What do I tell them?"

### Wed, May 5, 2027

- 12:40 PM Pradeep Tathineni: `GET /me`
- 12:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "Tell them May is running at $2,240, 51% under January, and that the one cost above my estimate is the larger graph instance, which stays. Odalys's budget ale..."

### Thu, May 6, 2027

- 12:47 PM Pradeep Tathineni: `GET /me`
- 12:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
