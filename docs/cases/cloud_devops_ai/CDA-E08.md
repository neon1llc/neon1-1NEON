# CDA-E08: A bookkeeping software company moves 187 Windows servers into containers in rings, with a rollback ready at every step

Harbor Ledger Software (310 staff, online bookkeeping for small businesses in 94 countries, Portland, Oregon), cloud devops ai, very involved, full workflow, 2027-04-05 to 2028-02-18.

A small-business bookkeeping company runs its .NET Framework application on 187 Windows servers that take nearly an hour to add under load, so engineers pay for capacity they do not need. Pradeep builds the move to Windows containers alone, ring by ring, while the platform, reliability, security, support and finance teams, an acquired payroll product and an AWS architect play their parts. A bad base image, a leaking component that forces a six-minute rollback, and a payroll freeze shape the rollout.

Replay: 530 events, 512 calls; 504 native, 7 workaround, 2 gap, 17 outside 1NEON; 13 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Maribel Okonkwo, VP of Engineering | admin | sponsor, decision_maker | In by 7:30 Pacific, meetings until 3, answers 1NEON from her phone between them and again after 9 p.m. Wants a date and a risk, not a menu. Signs up to $60,000; above that the finance director countersigns. Away August 16 to 20 and December 27 to 31. |
| Hollis Brandt, Director of Finance | admin | finance, approver | 8 to 5 Pacific, pays vendors on the first and third Friday, needs a PO number on every invoice. Quarter closes the last business day and nothing moves that week. |
| Desmond Achterberg, Principal Platform Engineer | editor | technical_owner | Early riser, online 6:30 to 3 Pacific, writes terse notes, built the current EC2 estate in 2016 and defends it. Away July 26 to 30 backpacking in the Wallowas. |
| Priya Natarajan, Director of Site Reliability | editor | operations, on_call_owner | 9 to 6 Pacific, carries the escalation phone one week in three, reads every comment before she answers. Away September 27 to October 1. |
| Yetunde Adeyemi, Security and Compliance Lead | editor | security, compliance | 8 to 4:30 Pacific, owns the SOC 2 audit and the change policy, writes in full sentences, wants evidence attached rather than described. |
| Wendell Stroud, Release Manager | editor | change_board | 8:30 to 5:30 Pacific, chairs the Tuesday and Thursday change board, keeps the freeze calendar, replies within the hour on board days. |
| Noelle Fairbanks, Director of Customer Support | editor | customer_voice | 7 to 4 Pacific, on the support floor most of the day, thinks in tickets per hour and customer deadlines, reads 1NEON on her phone. |
| Rajiv Menon, Engineering Lead, Paywise | editor | acquired_team | Works from Bengaluru and Portland on alternating months, mostly 6 to 2 Pacific while in Portland. Payroll runs on the 15th and the last business day, so he guards those days. Away November 8 to 12 for a wedding. |
| Gustavo Lindqvist, Database Administrator | editor | database | 7 to 3:30 Pacific, protective of the SQL Server clusters, will not approve anything that adds connections without a number. |
| Tamsin Okafor, Solutions architect, AWS account team | outside 1NEON | cloud_vendor | Answers email within a day, gives on-call cover for named deployment windows only, travels the second week of each quarter. |
| Ferris Dunmore, Licensing specialist, Microsoft reseller | outside 1NEON | licensing_vendor | Slow on email, quick on the phone, quarter-end pushes on renewals. |
| Sunita Rao, Facilities manager, Cascade Colocation | outside 1NEON | colo_provider | Hillsboro data center, 8 to 5 Pacific, remote hands need a ticket 48 hours ahead. |
| Bram Kessler, Penetration tester, Ironwood Security | outside 1NEON | security_vendor | Contract tester booked weeks ahead, reports land on Fridays. |
| Pradeep Tathineni, Cloud engineer | super | lead_engineer | One engineer, Pacific time zone neighbor, works 8 to 6 and on cutover nights. |

## Sources

- **S1** [AWS (Xero Amazon ECS Windows containers case study), provider case study](https://aws.amazon.com/solutions/case-studies/xero-ecs-case-study/) (large)
  1. "more than 180 countries"
  2. "233 Amazon EC2 instances"
  3. "phasing the rollout to minimize risk"
  4. "rapid rollback if needed"
  5. "could take up to 1 hour"
  6. "from up to 55 minutes to as little as 6 minutes"
  7. "might take multiple years"

## Log

### Mon, Apr 5, 2027

- 9:18 AM Pradeep Tathineni: `GET /me`
- 9:52 AM Pradeep Tathineni: Maribel called Friday: the web tier takes close to an hour to scale, so engineers keep extra servers running all month. She wants to know if Windows containers fix that without a service break. `POST /orgs` "Harbor Ledger Software" [S1:5]
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects` "Move the web, API and payroll tiers from Windows servers to containers"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/chat` "Hello all. The page is set up and you are on it. Maribel, please put the request in your own words as an item on the project. Desmond, Priya, Gustavo, Yetund..."
- 4:20 PM Maribel Okonkwo: `GET /me`
- 4:41 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items` "Adding a web server takes almost an hour, so we pay for servers we do not need" [S1:5]
- 4:58 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Some background. We acquired Paywise, a payroll product for small employers, eighteen months ago and it still runs on 31 Windows machines in a colocation cag..."

### Tue, Apr 6, 2027

- 8:36 AM Pradeep Tathineni: `GET /me`
- 8:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:7]
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What happens in the hour between the alarm and a new web server taking traffic?"
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What in the application will not run in a container?"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Server inventory, last quarter's scaling events, current load balancer configuration"
- 1:12 PM Desmond Achterberg: `GET /me`
- 1:20 PM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Alarm at 8:40 last month end. The scale-up request goes in at once, the new instance boots in about 9 minutes, then the bootstrap script pulls the build from..." [S1:5]
- 1:34 PM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Three things I know of. A COM component for the PDF statements registered at install time, an NTFS cache directory under D:\ that the report engine assumes i..."

### Wed, Apr 7, 2027

- 7:58 AM Priya Natarajan: `GET /me`
- 8:14 AM Priya Natarajan: `POST /t/{org}/docs` "ec2-inventory-2027-04.xlsx"
- 8:14 AM Priya Natarajan: `POST /t/{org}/docs/{doc:inv}/done?p={project:main}`
- 8:22 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:freq1}/comments` "Inventory attached: 187 instances, 112 web, 38 API, 29 workers, 8 admin and batch. The scaling export is too big for here and I will drop it as soon as secur..." [S1:2]
- 12:07 PM Yetunde Adeyemi: `GET /me`
- 12:15 PM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:freq1}/comments` "The scaling export contains instance IDs and internal hostnames but no customer data, so it may go on this page. Please put it in the evidence folder as well..."
- 3:41 PM Priya Natarajan: `POST /t/{org}/docs` "cloudwatch-scaling-events-2027-01-to-04.csv"
- 3:41 PM Priya Natarajan: `POST /t/{org}/docs/{doc:scale}/done?p={project:main}`

### Thu, Apr 8, 2027

- 8:30 AM Gustavo Lindqvist: `GET /me`
- 8:47 AM Gustavo Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Something nobody wrote down: each web server holds a pool of 100 connections to SQL Server. If containers start in bunches of 60 the clusters see 6,000 new c..."
- 3:05 PM Wendell Stroud: `GET /me`
- 3:18 PM Wendell Stroud: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Change board sits Tuesday and Thursday at 10. Anything touching production needs a ticket the day before and a rollback line. Freeze runs the last three busi..."

### Fri, Apr 9, 2027

- 7:20 AM Noelle Fairbanks: `GET /me`
- 7:36 AM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "From the support floor: customers in 94 countries file around the clock, but the loudest windows are the 25th to the 3rd and the week before each tax filing ..." [S1:1]
- 12:55 PM Rajiv Menon: `GET /me`
- 1:09 PM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Paywise cannot move on the 14th, 15th, 30th or 31st of any month, or the last business day, because payroll runs then and a late file means someone's employe..."
- 1:30 PM Hollis Brandt: `GET /me`

### Mon, Apr 12, 2027

- 8:44 AM Pradeep Tathineni: `GET /me`
- 8:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What runs where today: 187 Windows servers in four roles, and 31 Paywise machines" [S1:2]
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No ring cutover in a freeze window, and none on a Paywise payroll day" [S1:3]
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Minutes to add capacity to the web tier" [S1:6]
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Minutes to roll a bad release back" [S1:4]
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monthly compute cost of the web, API and worker tiers"
- 2:18 PM Desmond Achterberg: `GET /me`
- 2:24 PM Desmond Achterberg: `GET /t/{org}/projects/{project:main}/items/{item:mcost}/comments`
- 2:31 PM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "$214,000 is right but the number you want to beat is not the bill, it is the bill minus what I would save by buying a savings plan this summer. I have a quot..."

### Tue, Apr 13, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "Fair, Desmond. I will price a savings-plan EC2 estate as option C so Hollis has the real comparison and not a straw one. Can you send me the quote and its te..."
- 3:35 PM Desmond Achterberg: `POST /t/{org}/docs` "savings-plan-quote-3yr.pdf"
- 3:35 PM Desmond Achterberg: `POST /t/{org}/docs/{doc:spq}/done?p={project:main}`
- 3:41 PM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "Quote attached. It locks 140 instances for three years, and 140 is a number I would hate to be holding if containers work as planned."

### Wed, Apr 14, 2027

- 8:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Windows container images are large and every host pulls them cold"
- 8:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Containers starting in bunches could flood the SQL Server clusters with connections"
- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The PDF statement component and the report cache assume a machine, not a process"
- 1:03 PM Yetunde Adeyemi: `GET /t/{org}/projects/{project:main}`
- 1:12 PM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:rimg}/comments` "Add one to your list: base images need a signed provenance record and a vulnerability scan on every build, or the SOC 2 auditor will say we moved a patched e..."

### Thu, Apr 15, 2027

- 7:41 AM Desmond Achterberg: `GET /me`
- 7:49 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:rcom}/comments` "Right on the first two. The statement component is also called by the month-end batch with a 90-second timeout, and I have seen it hold a file lock for four ..."
- 9:33 AM Priya Natarajan: `GET /me`
- 9:41 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:rimg}/comments` "Our host image bake takes 40 minutes and runs weekly, so caching base layers there is realistic. What worries me more is who is awake when a ring goes wrong...." [S1:5]

### Fri, Apr 16, 2027

- 10:15 AM Tamsin Okafor: Tamsin, the AWS architect, spends 50 minutes on the phone with Pradeep: Windows containers run on ECS with EC2 hosts, and her team can be on call for named windows if given dates early. [S1:4]
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Discovery calls with platform, reliability, database and Paywise leads"
- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mscale}` "Baseline is the median of the 14 scale-ups since January. The best case was 38 minutes and the worst 71, so the 55 I wrote on April 12 was a fair round figur..." [S1:6]

### Mon, Apr 19, 2027

- 8:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move` [S1:5]
- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Paywise's host list, bank file schedule and the nightly exchange map"

### Tue, Apr 20, 2027

- 6:50 AM Rajiv Menon: `GET /me`
- 7:05 AM Rajiv Menon: `POST /t/{org}/docs` "paywise-hosts-and-bank-schedule.xlsx"
- 7:05 AM Rajiv Menon: `POST /t/{org}/docs/{doc:pw}/done?p={project:main}`
- 7:19 AM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:freq2}/comments` "Attached. Eleven of the 31 machines run the bank file jobs, and each bank has a fixed source address on its allow list. If those addresses change, three bank..."
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three banks allow only Paywise's current addresses, and changing them takes two weeks"

### Wed, Apr 21, 2027

- 9:28 AM Ferris Dunmore: Ferris phones back after two days: the host license covers containers on ECS, but the Paywise machines on 2012 R2 are out of support and cannot move to the cloud as they are.
- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Windows Server 2012 R2 reached the end of extended support, so Paywise cannot be lifted as it is"

### Thu, Apr 22, 2027

- 7:15 AM Desmond Achterberg: `POST /t/{org}/docs` "web-tier-architecture-2024.pdf"
- 7:16 AM Desmond Achterberg: `POST /t/{org}/docs/{doc:arch}/done?p={project:main}`
- 7:23 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:sys}/comments` "The diagram is from 2024 and wrong in two places: the API tier has a second load balancer now, and the admin site moved to its own pair. I marked the correct..."
- 11:52 AM Yetunde Adeyemi: `POST /t/{org}/docs` "image-scanning-and-provenance-policy-v4.pdf"
- 11:52 AM Yetunde Adeyemi: `POST /t/{org}/docs/{doc:scanpol}/done?p={project:main}`
- 12:01 PM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:rimg}/comments` "Policy attached. The part that bites is section 6: a critical finding older than 14 days blocks promotion to production, and I cannot waive it without the CISO."

### Fri, Apr 23, 2027

- 8:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A bad release can be rolled back with every customer on the last good build in ten minutes" [S1:4]
- 8:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Customers move to containers in rings, smallest and most forgiving first" [S1:3]
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reading the scaling export, the inventory and the diagram; first sketch of the rings"

### Mon, Apr 26, 2027

- 8:22 AM Gustavo Lindqvist: `GET /me`
- 8:30 AM Gustavo Lindqvist: `GET /t/{org}/projects/{project:main}/items/{item:rdb}/comments`
- 8:38 AM Gustavo Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:rdb}/comments` "A proxy in front of the cluster is fine if it is not a new single point of failure. I will take two nodes of it, not one, and I want to see the pool numbers ..."

### Tue, Apr 27, 2027

- 7:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rdb}/comments` "Two nodes, agreed, and the ring 1 numbers go on this item before ring 2 is asked for."
- 2:10 PM Noelle Fairbanks: `GET /me`
- 2:18 PM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Rings by account type is fine, but support needs to know which accounts are in which ring the morning of each cutover, or a ticket from a ring 3 customer lan..."

### Wed, Apr 28, 2027

- 8:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:req2}/comments` "Noelle, each ring will have a list of account IDs and a one-line note for the desk by 4 p.m. the day before. I will put the first template here for you to ma..."

### Thu, Apr 29, 2027

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two weeks in: the picture is clear and three risks are real" [S1:7]

### Fri, Apr 30, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, May 3, 2027

- 8:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Containers for the web tier only, two rings, EC2 stays for everything else" [S1:2]
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Every tier and Paywise into containers in five rings, with a rehearsed rollback at each" [S1:3]
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Stay on EC2, bake a faster image and keep a warm pool, and buy the savings plan"
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pricing three options, writing the ring plan"

### Tue, May 4, 2027

- 8:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 4:46 PM Maribel Okonkwo: `GET /me`
- 4:51 PM Maribel Okonkwo: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 4:59 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "B is what I want to take to the board. What I need from you in one sentence for Hollis is the worst case: if the overlap runs longer than five months, who pa..."

### Wed, May 5, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Harbor Ledger pays the AWS bill, Maribel, and the fixed price does not change if the overlap runs long because of my schedule. The $38,000 a month is the pea..."
- 3:25 PM Hollis Brandt: `GET /me`
- 3:31 PM Hollis Brandt: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 3:42 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Over $60,000 needs my countersignature and a purchase order, and the PO cannot be opened until the board capital review on June 24 unless I use the engineeri..."

### Thu, May 6, 2027

- 8:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Five years, Hollis. C: $19,500 plus the plan's roughly $2.1 million a year after the 18 percent discount, about $10.5 million, with a three-year lock on 140 ..."
- 2:09 PM Desmond Achterberg: `GET /me`
- 2:14 PM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "I will say it once and then help. I have run this estate for five years without a customer-visible outage from the platform itself. I do not trust a pilot on..."

### Fri, May 7, 2027

- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Desmond, that is the design. Ring 1 is one percent of real accounts with both estates behind the same load balancer at weighted targets, and the rollback is ..." [S1:4]
- 1:03 PM Yetunde Adeyemi: `GET /me`
- 1:10 PM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "I support B on the condition that every ring promotion is recorded as a change ticket with evidence, and that the image scan results are attached. If that is..."
- 1:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Agreed, Yetunde. Every ring promotion gets a signoff item on this page with the scan, the load test and the rollback result attached, and Wendell's board tic..."

### Mon, May 10, 2027

- 8:41 AM Priya Natarajan: `GET /me`
- 8:49 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "My team will back B if I can name two of my engineers to shadow every cutover and the on-call rota is agreed in writing before ring 1. I cannot take the esca..."
- 9:20 AM Rajiv Menon: `GET /me`
- 9:26 AM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "For Paywise I want it to move last of all the tiers and in two halves, the test environment first. If B holds that order I am in. If it puts Paywise ahead of..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Rajiv, Paywise follows ring 2 and runs in parallel with ring 3, test half first, and its cutover sits between the 16th and the 27th of a month. Priya, the ro..."

### Tue, May 11, 2027

- 11:30 AM Wendell Stroud: `GET /me`
- 11:36 AM Wendell Stroud: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "From the board's side: one standing change ticket for the whole project with a child ticket per ring will keep my Thursday agenda sane. Please give me the da..."

### Wed, May 12, 2027

- 8:55 AM Noelle Fairbanks: `GET /me`
- 9:03 AM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Support backs B if no ring starts the week of a customer filing deadline. September 15 and October 15 are the two that matter this year, and I would like not..."

### Thu, May 13, 2027

- 3:14 PM Maribel Okonkwo: `GET /me`
- 3:22 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "The leadership team agrees on B. Hollis will sign on Tuesday once purchasing has the budget code, and I would like us to start the foundation the week after ..."

### Tue, May 18, 2027

- 8:12 AM Hollis Brandt: `GET /me`
- 8:19 AM Hollis Brandt: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:41 AM Hollis Brandt: `POST /t/{org}/agreement/sign`
- 8:58 AM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:ob}/approve`
- 9:14 AM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Signed and approved. The purchase order is HL-PO-27-0518 and the budget code is ENG-PLAT-27, please put both on every invoice. I will pay the deposit on the ..."
- 10:26 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 10:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:49 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`
- 10:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Wed, May 19, 2027

- 8:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Ring 0"
- 8:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Ring 1"
- 8:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Ring 2"
- 8:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Ring 3"
- 8:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Ring 4"
- 8:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Rollback"
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Platform, images and pipeline"
- 8:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Web tier: rings 0 and 1"
- 8:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "API, workers and Paywise: rings 2 and 3"
- 9:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Ring 4 and retirement of the EC2 estate"
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Operations and handover"
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Host image and cluster, as code"
- 9:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Base images, scanning and build pipeline"
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Load test report and the load gate"
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Ring plan and cutover checklists"
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Rollback runbook and game day report"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Paywise on the new platform"
- 10:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Operations handbook, training and audit evidence"
- 11:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the ECS cluster, capacity providers and weighted listener from code"
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Host image with the base layers already on disk"
- 11:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Match the host build to the image build, and fail the pipeline when they differ"
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Base images for web, API and worker, scanned and signed on every build"
- 11:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Connection proxy for the SQL Server clusters, two nodes per region"
- 12:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Platform and pipeline pass the load gate and Yetunde accepts the image controls"

### Thu, May 20, 2027

- 7:31 AM Priya Natarajan: `GET /me`
- 7:39 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "My two shadows are Idris Calloway and Maeve Sutter, both senior on my team. Idris takes the escalation phone first in the rota; Maeve writes the overnight ch..."

### Fri, May 21, 2027

- 10:12 AM Pradeep Tathineni: Kickoff by video, 70 minutes: Maribel, Desmond, Priya, Gustavo, Yetunde, Wendell and Noelle. Desmond asks for the rollback to be demonstrated before ring 1; Noelle asks for ring lists a day ahead.
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rings are Tuesday to Thursday, outside freezes and payroll days, and each waits a business week" [S1:3]

### Mon, May 24, 2027

- 8:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff notes, cluster module and the first apply in the sandbox account"

### Tue, May 25, 2027

- 8:40 AM Desmond Achterberg: `GET /me`
- 8:48 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:tclus}/comments` "Reviewed the module. You gave the web capacity provider a target of 70 percent and managed scaling on, which will turn off the hosts we would want kept warm ..."
- 10:36 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tclus}` "Cluster, two capacity providers and the weighted listener apply from a clean checkout in the sandbox account. Desmond's floor of 10 warm web hosts is in the ..."

### Wed, May 26, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Thu, May 27, 2027

- 8:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Weighted listener, warm floor and the first container serving a test tenant"

### Tue, Jun 1, 2027

- 8:18 AM Pradeep Tathineni: `POST /t/{org}/events` "Desmond away: backpacking in the Wallowas, no signal"

### Wed, Jun 2, 2027

- 3:09 PM Hollis Brandt: `GET /me`
- 3:17 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{invoice:dep}/comments` "The deposit is on the June 4 run as I said, but accounts payable asks for the PO number to appear on the PDF itself and not only in the note. It does not on ..."

### Thu, Jun 3, 2027

- 8:41 AM Pradeep Tathineni: Pradeep cannot edit the issued deposit invoice, so he emails Hollis the PO number for accounts payable to key by hand. **(gap)** An issued invoice cannot be edited, and the PO number only ever lived in a free-text note, not in the PDF header..

### Fri, Jun 4, 2027

- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "End of week two: cluster and weighted listener run, images next"

### Mon, Jun 7, 2027

- 9:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Tue, Jun 8, 2027

- 2:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Host image bake with cached layers; first image pull timed on a fresh host"

### Wed, Jun 9, 2027

- 9:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Containers stop starting after Tuesday's patch: image and host builds no longer match"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "This is the exact failure the matching rule is for, one week early. I am moving that task to urgent and pinning the pipeline to the host build until the rule..."
- 10:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmatch}`
- 2:30 PM Priya Natarajan: `GET /me`
- 2:36 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Glad it was the sandbox. When this rule is live, who gets paged if the pipeline refuses a pair at 2 a.m. during a ring? I want that line in the runbook befor..."

### Thu, Jun 10, 2027

- 8:25 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}` "Host image rebuilt on the June build at 9:50 a.m. yesterday and the pipeline now reads both builds from the image labels and refuses a mismatch. Priya's ques..."
- 8:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tmatch}` "The pipeline reads both build numbers from the labels and refuses to promote a pair that differs. Tested by deliberately pushing last month's host with this ..."
- 2:48 PM Gustavo Lindqvist: `GET /me`
- 2:57 PM Gustavo Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:tproxy}/comments` "Both proxy nodes are up in the east region and I pointed the sandbox at them. At 20 per container the counters stay flat when I start 60 tasks together. West..."

### Fri, Jun 11, 2027

- 9:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tproxy}`

### Mon, Jun 14, 2027

- 8:52 AM Yetunde Adeyemi: `GET /me`
- 9:03 AM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:timg}/comments` "The scan at build time is not enough for the auditor. A container image running for three weeks can become vulnerable without anyone rebuilding it. I need a ..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rescan running images every week and drain hosts that run a stale one"
- 3:44 PM Maribel Okonkwo: `GET /me`
- 3:50 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/approve-change`
- 3:58 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Approved. That is under my limit and I would rather the auditor hears about it from us than finds it. Please move the deliverable date now so nobody is surpr..."
- 4:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:img}`

### Tue, Jun 15, 2027

- 8:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First load test against containers: month-end curve at full rate" [S1:5]
- 4:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First load test: scale-up took 17 minutes, almost all of it pulling layers" [S1:5]

### Wed, Jun 16, 2027

- 9:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:thost}` "The cache step now runs as the container runtime's own user, so the base layers are on disk when the host starts. A fresh host reaches a healthy task in 7 mi..."

### Thu, Jun 17, 2027

- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Second load test: scale-up in 7 minutes 52 seconds, database counters flat" [S1:6]
- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mscale}` [S1:6]
- 3:08 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:chk2}/comments` "I watched both dashboards and the numbers match what I saw. I still want the same test with the proxy nodes failing over in the middle, so I know what happen..."

### Mon, Jun 21, 2027

- 8:13 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Third load test with a proxy node killed halfway: 9 seconds of retries, no failed requests"

### Tue, Jun 22, 2027

- 7:48 AM Gustavo Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:chk3}/comments` "Nine seconds is acceptable for me as long as the library retry count is the one we tested. Please pin it in the image so nobody lowers it in a later build."

### Wed, Jun 23, 2027

- 9:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:timg}` "Three images build from one base, each scanned and signed with its build number. The weekly rescan of running images and the drain path from the change are i..."

### Thu, Jun 24, 2027

- 8:00 AM Maribel Okonkwo: The board capital review runs from 8 to 10. Maribel presents the plan and the overlap cost; the board asks for a quarterly report and accepts B.
- 2:42 PM Maribel Okonkwo: `GET /me`
- 2:49 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:u2}/comments` "The board accepted the plan this morning and asked for a one-page update every quarter. Two directors asked what happens if ring 3 goes badly in the same wee..."

### Fri, Jun 25, 2027

- 1:18 PM Yetunde Adeyemi: `GET /me`
- 1:27 PM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "I reviewed the scan logs, the signing records and the first weekly rescan report. I accept the image controls in writing. The evidence is in the audit folder..."
- 3:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}` "Cluster and images apply from a clean checkout, three load tests are in the record (the first failed, the other two passed), and Yetunde accepted the image c..."

### Mon, Jun 28, 2027

- 8:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 8:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1}/issue`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 0 go or no-go: Harbor Ledger staff tenants move to containers on Wednesday July 7" (workaround) A go or no-go is recorded as a work item with a comment from each person; there is no per-person yes or no on one item.. [S1:3]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 0: move the 140 staff tenants to containers at 10 percent, then 50, then 100 of their traffic" [S1:3]

### Tue, Jun 29, 2027

- 7:44 AM Wendell Stroud: `GET /me`
- 7:52 AM Wendell Stroud: `POST /t/{org}/projects/{project:main}/items/{item:go0}/comments` "Go from the board. Child ticket CHG-4471 is approved for July 7, 10 a.m. to 2 p.m., with the rollback line copied from this page. One reminder: July 5 is a h..."
- 2:15 PM Noelle Fairbanks: `GET /me`
- 2:22 PM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:go0}/comments` "Desk note for ring 0 read and understood. Staff tenants only, so I do not expect a customer ticket, but I have told the three agents on the Wednesday morning..."

### Thu, Jul 1, 2027

- 8:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 0 checklist, desk note, and a dry run on the staging copy with the weights"

### Tue, Jul 6, 2027

- 2:08 PM Priya Natarajan: `GET /me`
- 2:15 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:go0}/comments` "Go. Idris is on the escalation phone and Maeve has the overnight checks. They have both read the rollback line and Idris has run it once on staging with me w..."
- 4:30 PM Yetunde Adeyemi: `GET /me`
- 4:36 PM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:go0}/comments` "Go. Scan on the ring 0 build shows no critical and two mediums, both with a ticket and a date inside policy. The signature record matches the build number in..."

### Wed, Jul 7, 2027

- 10:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr0}` "10 percent of the staff tenants' traffic moved at 10:04. Error rate and latency at the same level as EC2 for ten minutes. Moving to 50 percent at 10:20."
- 12:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr0}` "All staff-tenant traffic has been on containers since 11:52. Weight steps were 10, 50 and 100 percent, ten minutes apart, with the EC2 path still registered ..." [S1:3]
- 12:55 PM Tamsin Okafor: Tamsin's team had a named engineer on the AWS support line for the ring 0 window, as agreed. Nobody called; she emails Pradeep that the window closed quietly at 2 p.m. [S1:4]
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 0 cutover in three weight steps and the afternoon checks"

### Fri, Jul 9, 2027

- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 0 is live and boring, which is the point" [S1:3]

### Mon, Jul 12, 2027

- 8:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 1: one percent of free-trial accounts, about 2,300 accounts, on containers" [S1:3]
- 8:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 1 go or no-go: one percent of free-trial accounts on Tuesday July 20" (workaround) Each yes or no is a comment on a work item, so there is no list of who has and has not answered.. [S1:3]

### Tue, Jul 13, 2027

- 9:09 AM Desmond Achterberg: `GET /me`
- 9:17 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:go1}/comments` "I watched ring 0 on the dashboards from my desk and it did what you said. I will say go for ring 1 if the PDF statement path is included in the test. Free-tr..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:go1}/comments` "It is, Desmond. I ran 400 statement jobs through the container yesterday on staging and compared the PDFs byte for byte with EC2's. They match, but a test te..."

### Thu, Jul 15, 2027

- 3:10 PM Hollis Brandt: `GET /me`
- 3:19 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{invoice:m1}/comments` "Milestone 1 is approved on my side and will be on tomorrow's run, which is the third Friday. The reference will be HL-ACH-0716."

### Mon, Jul 19, 2027

- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1}/payments`
- 12:58 PM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:go1}/comments` "Go for ring 1. I have the list of 2,300 account IDs and the one-line note. The desk is staffed at its normal level tomorrow and I will be on the floor from 7."

### Tue, Jul 20, 2027

- 10:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr1}` "The first 50 percent of the ring 1 list moved at 10:07, the rest at 10:31. Latency is within 3 percent of EC2 and error rates are the same. Staying on the st..." [S1:3]

### Thu, Jul 22, 2027

- 8:02 AM Noelle Fairbanks: `GET /me`
- 8:14 AM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:tr1}/comments` "Three free-trial customers wrote in this morning with a monthly statement PDF that opens blank, two from Australia and one from Ohio. All three are on the ri..."
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Statement PDFs open blank for three ring 1 accounts, rolled back in under six minutes" [S1:4]
- 8:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mroll}` [S1:6]
- 9:20 AM Priya Natarajan: `GET /me`
- 9:27 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I was on the call when the weight went to zero and it did what the page said. 5 minutes 36 seconds is faster than I thought we would get, and I am now more w..."
- 10:02 AM Desmond Achterberg: `GET /me`
- 10:09 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Same fault as the file lock I told you about in April, only the other way round. The component keeps a temp file named by the second. On EC2 the processes we..."

### Fri, Jul 23, 2027

- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Give the PDF statement component its own temp directory per job, and a wrapper that retries"
- 2:45 PM Desmond Achterberg: `PATCH /t/{org}/projects/{project:main}/items/{item:tpdf}` "Merged at 2:30 p.m.: temp file by job ID on the scratch volume, one retry on an empty result. I ran 600 statements in parallel locally and every PDF was non-..."
- 3:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rcom}` "Happened exactly as feared and was caught by a customer, not by my test, because the test ran one job at a time. The component now has its own scratch space ..."
- 3:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}` "Cause fixed in the component wrapper. Ring 1 is cut again on August 3, when Desmond is back and the Wednesday board has seen this page. The three customers' ..."
- 3:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr1}` "Rolled back on July 22 after three blank statements. The cause is fixed and tested; the ring is cut again on August 3 after Desmond's return."

### Mon, Jul 26, 2027

- 8:33 AM Wendell Stroud: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "For the change record: CHG-4473 is closed as rolled back, not failed, because the rollback ran inside the window and inside the ten minutes. I will link this..."

### Fri, Jul 30, 2027

- 2:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` "Baseline is the March bill for web, API and workers on EC2. The monthly readings include the container overlap, so the bill rises before it falls; Hollis has..."

### Mon, Aug 2, 2027

- 3:12 PM Desmond Achterberg: `GET /me`
- 3:20 PM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:go1}/comments` "Back and caught up. A go for the second ring 1 attempt from me. The statement fix has now run 4,000 jobs in staging, 200 at a time, and I read the diff twice."

### Tue, Aug 3, 2027

- 10:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr1}` "Second attempt: 50 percent at 10:03 and all of the list at 10:29. Statement jobs finished at 400 a minute with no empty file. Observation ran through August ..."

### Tue, Aug 10, 2027

- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Game day 1: weighted rollback of ring 1 under load, run by Priya's engineers, in 6 minutes 40 seconds" [S1:4]
- 12:30 PM Tamsin Okafor: Tamsin's engineer joins the game day bridge for the first hour as agreed and asks whether the ECS agent is pinned. It is not, and Pradeep adds that to the runbook. [S1:4]
- 2:05 PM Priya Natarajan: `GET /me`
- 2:12 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:chk4}/comments` "Idris and Maeve did it without me saying a word. That is what I wanted to see. I would like game day 2 to happen at night, because that is when the escalatio..."

### Wed, Aug 11, 2027

- 8:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mroll}` [S1:4]
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Moving traffic back to EC2: who declares it, the weight call and the checks that follow" [S1:4]

### Thu, Aug 12, 2027

- 8:19 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Game day 1 preparation and the runbook draft"

### Fri, Aug 13, 2027

- 10:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 2: a tenth of paying accounts in the Pacific region, web and API tiers" [S1:3]
- 10:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rings 0 to 2 live, rolled back in game days, and accepted by Priya and Yetunde" [S1:3]

### Mon, Aug 16, 2027

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/events` "Maribel away: a week at her sister's in Santa Fe"

### Tue, Aug 17, 2027

- 7:52 AM Rajiv Menon: `GET /me`
- 8:03 AM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:rbank}/comments` "Two of the three banks have accepted the new source addresses and will switch their allow lists on the 20th of September. The third, the credit union, says i..."
- 9:11 AM Sunita Rao: Sunita emails Rajiv a 48-hour notice rule for remote hands in the Hillsboro cage and confirms the Paywise firewall can stay racked until the payroll half moves.

### Wed, Aug 18, 2027

- 9:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rbank}/comments` "October 2 is a Saturday and the 4th is a Monday, so the payroll half goes on the 5th and I will tell Rajiv by Friday what that does to ring 3."

### Fri, Aug 20, 2027

- 10:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 2 go or no-go: a tenth of paying accounts, web on August 24 and API on August 26" (workaround) Each yes or no is a comment, and nothing stops an approver from changing a comment after others have read it.. [S1:3]

### Mon, Aug 23, 2027

- 7:58 AM Priya Natarajan: `GET /me`
- 8:06 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:go2}/comments` "Go for ring 2, web then API. This is the first ring where a customer who pays us could be the one who tells us, so Idris will have both dashboards open and n..."
- 10:44 AM Gustavo Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:go2}/comments` "Go. Ring 1 and 0 peaked at 2,050 connections and the clusters were bored. Ring 2's API tier is the one that worries me, since the API holds connections open ..."
- 2:20 PM Maribel Okonkwo: `GET /me`
- 2:29 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:go2}/comments` "Back from Santa Fe and caught up on the page. Go for ring 2, and I want to be told by text, not by email, if a rollback happens. Ring 2 is the first one wher..."

### Tue, Aug 24, 2027

- 10:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr2}` "Web tier: 10 percent of ring 2's web traffic moved at 10:06, 50 percent at 10:24 and all at 10:47. Response times 2 percent better than EC2, errors the same...." [S1:3]

### Thu, Aug 26, 2027

- 12:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr2}` "Web has run since Tuesday and the API tier moved today in three steps starting 10:08, finishing 11:02. West cluster connections peaked at 3,310 and Gustavo w..."
- 12:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 2 web and API cutovers, with the connection counters and the statement run"

### Mon, Aug 30, 2027

- 3:34 PM Hollis Brandt: `GET /me`
- 3:41 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Heads up for billing: the Q3 reallocation moves platform spend to a new budget code on September 1, ENG-PLAT-27B. The purchase order number stays the same. I..."

### Fri, Sep 3, 2027

- 3:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 2 web and API are live; AWS overlap in August was $17,600" [S1:3]
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/events` "Priya away: a week in the Dolomites"

### Tue, Sep 7, 2027

- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 2 workers: the 29 background workers' share for ring 2 accounts"
- 12:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr2w}` "Queue consumers for ring 2 on containers since 12:20. Queue depth never went above 400 and the retry count stayed at the EC2 level. Observation through Septe..."

### Wed, Sep 8, 2027

- 9:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Game day 2, at night under ring 2 load: rollback in 7 minutes 5 seconds, with the escalation phone" [S1:4]

### Thu, Sep 9, 2027

- 8:25 AM Priya Natarajan: `GET /me`
- 8:33 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:chk5}/comments` "That is what a real night looks like. Seven minutes with a sleepy engineer and a phone is better than I expected, and the desk message fix is a one-line chan..."
- 9:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rb1}` "Draft 2 after game day 2. The desk message is now step 3, before the health check. Declaring needs the on-call or the release manager; the weight call, the t..."

### Fri, Sep 10, 2027

- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mroll}` [S1:4]

### Mon, Sep 13, 2027

- 8:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Game day 2 and the second runbook draft, and the ring 2 evidence package for Yetunde"

### Tue, Sep 14, 2027

- 9:09 AM Yetunde Adeyemi: `GET /me`
- 9:18 AM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "Ring 0 to 2 evidence reviewed: three change tickets, scans, the rescan reports and both game day records. I accept for the audit file. The one thing I want n..."
- 10:30 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "Accepted from operations. Rings 0 to 2 are live, the rollback has been done three times by three different people, and the runbook draft reads clean to me."
- 11:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}` "Rings 0 to 2 live on web, API and workers. Game day 1 and 2 recorded; Priya and Yetunde accepted in writing on September 14."
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/issue`

### Thu, Sep 16, 2027

- 8:48 AM Hollis Brandt: `GET /me`
- 8:57 AM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{invoice:m2}/comments` "I cannot accept this one into the run. It carries ENG-PLAT-27 and that code was closed on September 1; I wrote you the new one on August 30. Please reissue w..."
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/void`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:37 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2b}/issue`

### Fri, Sep 17, 2027

- 2:03 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{invoice:m2b}/comments` "Code ENG-PLAT-27B matches our books now, so this goes out with the October 1 batch, the first Friday. Bank reference will begin HL-ACH-1001."
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 3 web: about 105,000 paying accounts, a third of the base, on Thursday September 23" [S1:3]
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 3 web go or no-go, and Paywise test half: Tuesday September 21 and Thursday September 23" (workaround) Two decisions share one item because a signoff has no way to hold separate yes-or-no questions..

### Mon, Sep 20, 2027

- 8:20 AM Rajiv Menon: `GET /me`
- 8:31 AM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:go3}/comments` "Go for the Paywise test half on the 21st. It touches no payroll file and the banks' allow lists switched this morning for two of the three. I do not say go f..."
- 10:05 AM Wendell Stroud: `POST /t/{org}/projects/{project:main}/items/{item:go3}/comments` "Go for both. Tickets CHG-4502 and CHG-4503 are approved with the rollback lines attached. Please keep the Thursday cutover to the window and not past 2 p.m.,..."

### Tue, Sep 21, 2027

- 10:48 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Paywise test half: 14 machines rebuilt as Windows Server 2022 containers behind two fixed addresses"
- 4:05 PM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:tpw1}/comments` "Eleven of eleven file jobs match byte for byte except one, the credit union's, which differs in the date line. It reads the container's time zone and the con..."

### Wed, Sep 22, 2027

- 8:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpw1}` "The date-line difference was the time zone: the container image now sets Pacific explicitly for the Paywise jobs, and all eleven files match. The payroll hal..."

### Thu, Sep 23, 2027

- 10:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr3w}` "Ring 3 web moved at 10:05, 10:20 and 10:46 with ten-minute holds. The statement run held at 410 a minute, the error rate was at the EC2 level and the nearest..."

### Fri, Sep 24, 2027

- 2:26 PM Noelle Fairbanks: `GET /me`
- 2:35 PM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:tr3w}/comments` "A calm week on the floor. Ticket volume was normal for filing week and the three contacts who mentioned slowness were on the EC2 side by the list. I would be..."

### Fri, Oct 1, 2027

- 8:42 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mscale}` [S1:6]
- 2:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Quarter-end passed on a third containers: the first scale-up nobody did by hand"

### Mon, Oct 4, 2027

- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2b}/payments`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Paywise payroll half: go or no-go for Tuesday October 5" (workaround) A signoff is a work item with comments; nothing records which approver answered, so the closing note has to list them by hand..
- 11:33 AM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:go4}/comments` "Go, with the Hillsboro firewall racked and Sunita's remote hands booked in case I need a cable moved. This is the half that pays people, so tomorrow if anyth..."

### Tue, Oct 5, 2027

- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Paywise payroll half: the other 17 machines, the bank file jobs and the credit union's new window"
- 2:40 PM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:tpw2}/comments` "The credit union's first test file was rejected at 2:20 this afternoon. They had added one of the two fixed addresses to their list and not the other, and th..."
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The credit union rejected Paywise's first bank file from the new addresses; Rajiv went back to Hillsboro"
- 3:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpw2}` "Rolled back to Hillsboro on October 5 after the credit union's file came from an address that is not on its list. The next window is Thursday October 21, aft..."

### Wed, Oct 6, 2027

- 9:25 AM Rajiv Menon: `GET /me`
- 9:36 AM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "I would like one more thing before the retry: a dress rehearsal with all three banks' test endpoints and a payroll file run in parallel with the live one for..."

### Thu, Oct 7, 2027

- 8:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A full parallel payroll cycle and a dress rehearsal with all three banks before Paywise's payroll half"
- 2:20 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:cr2}/approve-change`
- 2:34 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:cr2}/comments` "Approved. I would pay twice that to find a missing address before a payroll day rather than on one. Please make the credit union put the second address in wr..."

### Fri, Oct 8, 2027

- 9:44 AM Sunita Rao: Sunita's remote hands confirm the Hillsboro firewall and both Paywise racks are still powered and cabled, and she reminds Rajiv the cage lease needs 60 days' notice of any change.
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc3}` "The credit union added the second address on October 7 and sent a screenshot of its list. All three banks have both addresses in writing. Retry is October 21..."

### Tue, Oct 12, 2027

- 8:05 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}`
- 8:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:r4}`
- 8:38 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:api}`
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two retries are queued; the project is at risk by three weeks of float, not by money"
- 3:48 PM Maribel Okonkwo: `GET /me`
- 3:55 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:u6}/comments` "Three weeks of float and no money at risk is a story I can tell the board. I would rather the page say at risk and be wrong in a good way than say on track t..."

### Mon, Oct 18, 2027

- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 3 API go or no-go: Tuesday October 19, and the Paywise payroll half on Thursday October 21" (workaround) A signoff is a work item with comments; two decisions on one page again, with no per-question answers.. [S1:3]
- 1:51 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:go5}/comments` "Go for the API on the 19th. I am back, Idris and Maeve rotate, and the page for the desk message is in the order we wrote it. For Thursday's Paywise half I s..."

### Tue, Oct 19, 2027

- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 3 API: about 105,000 accounts' API traffic on containers, three steps" [S1:3]
- 2:34 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:tr3a}/comments` "Declaring a rollback at 2:12. Timeouts to the bank-feed service reached 4 percent about three hours after the last step and the container restarts are not cl..." [S1:4]
- 2:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 3 API: timeouts to the bank-feed service after three hours, back on EC2 in 5 minutes 50 seconds" [S1:4]
- 3:05 PM Tamsin Okafor: Tamsin's engineer was on the bridge at 2:12 and watched the weight move; she writes that the ECS side behaved as designed and the fault was in the framework's connection reuse, not in AWS. [S1:4]
- 3:30 PM Maribel Okonkwo: `GET /me`
- 3:37 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "I had your text at 2:19 and the page by 2:40, in that order, which is exactly the right one. Fix it properly, and do not squeeze the retry into a freeze to m..."

### Wed, Oct 20, 2027

- 8:12 AM Desmond Achterberg: `GET /me`
- 8:20 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:inc4}/comments` "Classic. The old estate hid it with a nightly recycle that I set up in 2018 for another reason and forgot about. Set the connection lease timeout to 60 secon..."
- 10:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc4}` "Connection lease timeout is now 60 seconds for the bank-feed, statement and notification clients, and a deploy of any dependency in staging is part of the lo..."

### Thu, Oct 21, 2027

- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpw2}` "All three banks accepted their files from both addresses in the dress rehearsal. The payroll half moved at 10:12 and the first live bank file went out at 11:..." [S1:4]
- 3:08 PM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:tpw2}/comments` "Both addresses carried files this afternoon and all three banks sent acknowledgments. The parallel cycle will run until the 29th, and I will say clean or not..."

### Tue, Oct 26, 2027

- 10:15 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr3a}` "Second attempt on October 26: weights at 10:04, 10:21 and 10:50, with a bank-feed redeploy in the middle at 11:30 as a deliberate test. New addresses were pi..."
- 2:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 3 API second attempt: deliberate dependency redeploy, evidence package"

### Fri, Oct 29, 2027

- 9:05 AM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:tpw2}/comments` "Clean. Payroll ran on the 29th from the new addresses in parallel with the old path and every total matched down to the cent. I will turn the Hillsboro racks..."
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 3 workers: queue consumers for ring 3 accounts, in two steps on Tuesday November 2" [S1:3]
- 3:12 PM Wendell Stroud: `GET /me`
- 3:19 PM Wendell Stroud: `POST /t/{org}/projects/{project:main}/items/{item:tr3wk}/comments` "The board took this Thursday as a standard change because the monthly freeze covers the web tier and not queue consumers. Attach the October 26 evidence to t..."

### Mon, Nov 1, 2027

- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tr3wk}/comments` "Evidence is on the change record. Before-numbers for tomorrow: queue depth under 400 at this hour, retries 0.3 percent, and the statement run finishes in 41 ..."

### Tue, Nov 2, 2027

- 10:08 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr3wk}`
- 2:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr3wk}` "Half the consumers moved at 10:05 and the rest at 11:40. Queue depth peaked at 520 for four minutes while the old consumers drained, retries stayed at 0.3 pe..."
- 3:30 PM Priya Natarajan: `GET /me`
- 3:38 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:tr3wk}/comments` "I watched the dashboard through both steps and the 520 never reached the alarm. Idris wants to know whether the consumers log to stdout now, because his sear..."

### Wed, Nov 3, 2027

- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tr3wk}/comments` "Yes, stdout and then to the log service with the same field names. I will send Idris the three rewritten saved queries today so his dashboards do not go blank."
- 12:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 3 workers cutover, the change record evidence and rewriting three log queries for Idris"
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 3 finished on November 2, three days ahead of the date I gave in October; ring 4 starts Tuesday" [S1:3]

### Thu, Nov 4, 2027

- 4:02 PM Hollis Brandt: `GET /me`
- 4:09 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "October's AWS bill came in at $245,900, which is $31,900 above the March baseline. I am fine with overlap as a concept but I need the month the line crosses ..."

### Fri, Nov 5, 2027

- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "The December bill is the first that can cross it, and only if the old web and API servers are stopped by the second week. I will give you the stop date in wr..."
- 10:52 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` "Baseline is the March bill for web, API and workers on EC2. The monthly readings include the container overlap, so the bill rises before it falls; the first ..."
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 4 go or no-go: web Tuesday November 9, API Tuesday November 16, workers and batch Wednesday November 17" (workaround) A go or no-go is a work item with a comment from each person; nothing records who said yes and who said no.. [S1:3]

### Mon, Nov 8, 2027

- 7:30 AM Desmond Achterberg: `GET /me`
- 7:41 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:go7}/comments` "Go for web and API. For batch, no, not until I see how the eight admin servers' S: drive mapping works in a container, because it does not. Also I want twelv..."
- 8:02 AM Gustavo Lindqvist: `GET /me`
- 8:10 AM Gustavo Lindqvist: `POST /t/{org}/projects/{project:main}/items/{item:go7}/comments` "Ring 4 puts the last 196,000 accounts through the proxies. Give me the expected peak connections per cluster as a number before the 9th and I will say go; I ..."
- 9:15 AM Priya Natarajan: `GET /me`
- 9:24 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:go7}/comments` "Go with two conditions: Maeve is on the page for the batch night and not me, and the weights move in the three steps we used for ring 3. I will not accept a ..."
- 11:01 AM Noelle Fairbanks: `GET /me`
- 11:08 AM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:go7}/comments` "I need the 340 enterprise accounts as a list by Monday afternoon. Fourteen of them close their books in the week of the 15th and their account managers will ..."
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 4 web: the remaining accounts' web traffic, three weight steps on Tuesday November 9"
- 1:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:go7}/comments` "Gustavo: peak is 1,580 on east and 1,290 on west, from the load test scaled to the 196,000 and the proxy's pool of 25 per host. Noelle: the list is attached ..."
- 3:14 PM Maribel Okonkwo: `GET /me`
- 3:21 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:go7}/comments` "Go for web and API on the 9th and the 16th. All EC2 servers are stopped, not terminated, from the second week of December and stay as images until January 14..."

### Tue, Nov 9, 2027

- 9:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr4w}`
- 2:52 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr4w}` "Weights moved at 10:02, 11:15 and 12:40 Pacific. East cluster peaked at 1,540 connections and west at 1,260, both under the numbers I gave Gustavo. One custo..." [S1:3]

### Wed, Nov 10, 2027

- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 4 web cutover day and the enterprise account list for Noelle"

### Fri, Nov 12, 2027

- 7:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Penetration test of the container platform by Ironwood Security"
- 9:06 AM Bram Kessler: Bram starts the test from Ironwood's own network with the scope letter Yetunde signed; his first note says the registry and the cluster API are reachable only from the VPN as designed.

### Mon, Nov 15, 2027

- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 4 API: the remaining accounts' API traffic, three steps on Tuesday November 16"
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 4 workers and the eight admin and batch servers, with the drive mapping done as a share mapped into the container"

### Tue, Nov 16, 2027

- 9:47 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr4a}`
- 9:55 AM Sunita Rao: Sunita confirms the remote hands ticket for Friday at 9:30, which clears the 48-hour rule, and asks Rajiv to have his people off the Paywise systems by 9.
- 2:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr4a}` "Weights at 10:04, 11:20 and 12:51. The bank-feed redeploy at the 50 percent step was picked up in 40 seconds with no timeouts. The AWS bridge was not needed." [S1:3]

### Wed, Nov 17, 2027

- 10:06 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr4b}`
- 3:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tr4b}` "Workers moved at 10:10 and the admin and batch servers at 1:30 p.m. The nightly export jobs are scheduled for 2 a.m. and I could not run them in daylight, so..."

### Thu, Nov 18, 2027

- 6:52 AM Priya Natarajan: Maeve was paged at 6:41 a.m. when the enterprise export queue showed nothing since 2 a.m. She starts the bridge and calls Priya before anyone else.
- 7:14 AM Noelle Fairbanks: `GET /me`
- 7:19 AM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:tr4b}/comments` "Twenty-two tickets since 7 a.m., all enterprise accounts, all asking where last night's usage export is. Four of them are the ones closing their books this w..."
- 7:38 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Enterprise usage exports did not run at 2 a.m.: the batch containers could not see the export share" [S1:4]
- 7:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc5}/comments` "Noelle: exports by 10:30 for every account, rerun by hand from one remaining EC2 admin server that I have not stopped yet. The two job definitions are change..."
- 8:27 AM Desmond Achterberg: `GET /me`
- 8:36 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:inc5}/comments` "Two jobs I missed, the tax summary and the retention report. They were written in 2014 and never touched the drive mapping at the machine level, only in the ..."
- 10:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc5}` "All 340 exports regenerated and sent by 10:48, 18 minutes after the time I gave Noelle. The scheduler now treats a missing share as a failure, and a grep of ..."
- 2:05 PM Noelle Fairbanks: `POST /t/{org}/projects/{project:main}/items/{item:inc5}/comments` "Closed out the ticket queue at 2:40. Three of the four year-end accounts said thank you, and the fourth asked why it was late, which I answered with a plain ..."

### Fri, Nov 19, 2027

- 9:41 AM Sunita Rao: Remote hands powered off the Paywise firewall and both racks at 9:40, photographed the dark cage, and Sunita emails the photos and the 60-day lease notice she logged for February 1. [S1:7]
- 10:02 AM Rajiv Menon: `GET /me`
- 10:09 AM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:tpw2}/comments` "Hillsboro is dark as of 9:40 and nothing in Paywise noticed. The 10 a.m. bank poll and the 11 a.m. statement job both ran from the new addresses, and I wrote..."
- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 4 live, Hillsboro dark, and the penetration test findings closed"
- 11:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 2:48 PM Bram Kessler: Ironwood's report lands in Yetunde's inbox at 2:48: no critical findings, one high, two medium and three low, with the high one reproduced from inside a running container.
- 2:57 PM Yetunde Adeyemi: `GET /me`
- 3:04 PM Yetunde Adeyemi: `POST /t/{org}/docs` "ironwood-container-platform-test-2027-11-19.pdf"
- 3:04 PM Yetunde Adeyemi: `POST /t/{org}/docs/{doc:pen}/done?p={project:main}`
- 3:14 PM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:chkpen}/comments` "The high finding is the task execution role: from inside one web container Bram could read every secret under the production path, not only that service's ow..."
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:chkpen}/comments` "All three are mine and none is a surprise to the design, only to the build: I scoped roles per service in the module but left the shared one in place for the..."

### Mon, Nov 22, 2027

- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scope each service's task role to its own secrets, require IMDSv2 on every host, make registry tags immutable"

### Tue, Nov 23, 2027

- 1:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tfix}` "Roles now name one secret path per service and the shared role is deleted. IMDSv2 is required on all 36 container hosts after two host groups were recycled, ..."

### Wed, Nov 24, 2027

- 9:10 AM Bram Kessler: Bram retests Tuesday evening and sends Yetunde a one-page letter: secrets no longer readable across services, the old metadata service refused, and a tag push over an existing tag fails.
- 9:50 AM Yetunde Adeyemi: `GET /me`
- 9:58 AM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:ms3}/comments` "I have the retest letter and the module diff and I accept the platform for ring 4. The report and the letter go in the SOC 2 folder as they are, without my s..."
- 10:20 AM Priya Natarajan: `GET /me`
- 10:27 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:ms3}/comments` "Ring 4 is serving and the batch tier ran clean last night after the drive-letter fix. I accept it for operations, and I would like the long weekend to pass b..."
- 11:02 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:chkpen}` "Ironwood reported one high, two medium and three low findings on November 19; the high and both mediums were fixed on November 23 and retested clean on the 2..."
- 11:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms3}`
- 11:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 11:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3}/issue`
- 3:15 PM Hollis Brandt: `GET /me`
- 3:22 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{invoice:m3}/comments` "PO and code are right this time. The quarter is not closed yet but this is a December payable, so it is on the December 3 run, the first Friday."

### Wed, Dec 1, 2027

- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every ring is live; the old servers stop December 7 to 9 and the bill crosses under baseline in December" [S1:3]
- 10:35 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mscale}` [S1:6]
- 3:02 PM Hollis Brandt: `GET /me`
- 3:11 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:u8}/comments` "That is the date I asked for in November, thank you. I will put the December 7 to 9 stop dates in the board packet and the first reading under $214,000 as Ja..."

### Fri, Dec 3, 2027

- 8:22 AM Pradeep Tathineni: The December 3 payment run includes milestone 3; the remittance advice arrives by email at 8:20. `POST /t/{org}/projects/{project:main}/invoices/{invoice:m3}/payments`

### Mon, Dec 6, 2027

- 12:44 PM Ferris Dunmore: Ferris calls from his car after a renewals meeting: host licences on the 36 container hosts are covered, and the 187 old instances can drop off at the January renewal if gone by then.
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "Hollis: Ferris says the host licences are covered and the old estate's can drop at the January renewal. He will push for a decision before quarter-end, and t..."

### Tue, Dec 7, 2027

- 7:18 AM Hollis Brandt: `GET /me`
- 7:26 AM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "Yes, drop the old licences at renewal. I will tell Ferris today, and I will not buy any three-year plan on the old fleet now that it is leaving."
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stop the 187 EC2 instances in three batches and keep every image for a restart" [S1:4]
- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tstop}`
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Running the platform: a scale-up, a rollback and a host image bake with Priya's engineers"

### Wed, Dec 8, 2027

- 1:30 PM Priya Natarajan: `GET /me`
- 1:38 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:trn1}/comments` "Maeve found the planted failure in 11 minutes, a stale image tag on one host group, and Idris baked and rolled a fresh host image without help. Idris asked f..."
- 2:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Running the container platform: scale, roll back, patch the host image, rotate a base image"

### Thu, Dec 9, 2027

- 6:05 AM Desmond Achterberg: `GET /me`
- 6:12 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:tstop}/comments` "I checked the web and API instances stopped so far against the 2016 inventory and every one has an image and a snapshot tagged for the 14th. Two had public a..."
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trn1}`
- 1:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tstop}` "All 187 instances are stopped as of 11:20 a.m. on the 9th: 112 web, 38 API, 29 workers and 8 admin and batch. Images and snapshots are tagged and the AWS con..."
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Game day 3: roll the whole estate to the previous release, then start six stopped web servers" [S1:4]
- 2:31 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:chk6}/comments` "Previous release serving everything in 4 minutes 22 seconds, declared by Maeve from a phone. The six restarted servers were healthy at 23 minutes, which is s..."

### Fri, Dec 10, 2027

- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mroll}` [S1:4]
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Penetration test findings, the module changes and the retest letter"
- 10:11 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ring 4 API and batch cutovers, the missing drive letters and the late exports"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stopping the old estate, the second training session and game day 3"

### Mon, Dec 13, 2027

- 8:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Yetunde: what the auditor will ask for on change management, and where each piece lives"
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/docs` "change-evidence-package-rings-0-to-4.zip"
- 8:40 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:evid}/done?p={project:main}`
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/docs` "operations-handbook-v1.pdf"
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:hbk}/done?p={project:main}`
- 3:40 PM Yetunde Adeyemi: `GET /me`
- 3:48 PM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:freq3}/comments` "Two gaps: the October 19 rollback has the incident but no change record number, and the September 14 approval is a screenshot instead of the board's export. ..."

### Tue, Dec 14, 2027

- 8:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:freq3}/comments` "Wendell sent the board export for September 14 this morning and the change record number for October 19 is CHG-2210. Both are in a replacement package, which..."
- 8:31 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:ops}`
- 8:44 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:rb}`
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Priya's engineers scale up and roll back from the runbook with Pradeep silent"
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Yetunde holds the change evidence, the penetration test letter and the scanning policy mapping"
- 9:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The platform team owns the AWS roles, the registry, the pipeline repository and the infrastructure state, and Pradeep's access is removed"
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Paywise's team runs its own deploy and bank file runbook, and Rajiv has done one payroll cycle from it"
- 1:05 PM Rajiv Menon: `GET /me`
- 1:12 PM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:hf4}/comments` "My people ran the November 30 payroll from the runbook and I only watched. Next is December 15 and I will say in this thread if anyone had to ask me a question."
- 1:35 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:hf1}/comments` "Maeve scaled the web tier on a synthetic alarm and rolled it back with Pradeep sitting on his hands and the call muted. It took her 9 minutes and 40 seconds ..."
- 3:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf1}`
- 3:13 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf2}`
- 3:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf3}`
- 3:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hf4}`
- 3:19 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 3:19 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:stacct}` "Every AWS account, the registry, the pipeline organization and the log service are owned by Harbor Ledger addresses, not mine. Priya and Desmond are the root..."
- 3:21 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 3:22 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:stadm}` "Priya's team holds the admin roles on the cluster, the registry and the pipeline. My break-glass role is deleted and the deletion is in the access log for Ye..."
- 3:24 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 3:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:stdocs}` "Handbook v1 and the final runbook were walked through on December 7 and 8, with the architecture diagrams, the module readme and the rollback checklists. Pri..."
- 3:27 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 3:28 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:sttrn}` "Two three-hour sessions with Priya, Idris and Maeve, and a ring-by-ring walkthrough for Noelle's support leads on December 10. The capstone on the December 3..."
- 3:30 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 3:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:stold}` "The 187 instances are stopped and images kept to January 14; Hillsboro is dark. The build share, the nightly recycle script and the old deploy tool are liste..."
- 3:33 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 3:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:stacc}` "My sign-ins to the three AWS accounts are removed except a read-only role that expires on February 14, the end of the care period. The access list is attache..."
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Dec 15, 2027

- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 9:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/issue`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Dec 16, 2027

- 3:40 PM Maribel Okonkwo: `GET /me`
- 3:44 PM Maribel Okonkwo: `GET /t/{org}/projects/{project:main}`
- 3:49 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/handover/accept`

### Fri, Dec 17, 2027

- 8:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:05 PM Hollis Brandt: `GET /me`
- 3:12 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{invoice:final}/comments` "Final invoice is $31,200 and I count the same: $20,000 balance plus $6,400 and $4,800 for the two changes Maribel signed. The year-end close means it cannot ..."

### Mon, Dec 20, 2027

- 8:05 AM Pradeep Tathineni: `POST /t/{org}/events` "Maribel away over the new year"
- 1:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Idris and Maeve run a real quarter-end alarm and a rollback while Pradeep is not on the call"
- 3:15 PM Priya Natarajan: `GET /me`
- 3:22 PM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:trn2}/comments` "Maeve has the escalation phone on the 31st and Idris is her second. I will tell them to try the runbook first and the page to Pradeep second, and to write do..."

### Tue, Dec 21, 2027

- 8:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Priya's team runs the platform; Pradeep answers questions here through February 14"

### Wed, Dec 22, 2027

- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Handbook, evidence package, handoff steps and the handover note"

### Tue, Dec 28, 2027

- 12:15 PM Ferris Dunmore: Ferris emails a renewal quote that still lists 187 Windows Server licences; Hollis forwards it to Pradeep with one line and he replies that it must be revised to the 36 container hosts.

### Mon, Jan 3, 2028

- 7:44 AM Rajiv Menon: `GET /me`
- 7:52 AM Rajiv Menon: `POST /t/{org}/projects/{project:main}/items/{item:tpw2}/comments` "The December 31 payroll went from the new addresses with Hillsboro gone and every bank acknowledged by 2 p.m. I did not call anyone."
- 9:10 AM Priya Natarajan: `GET /me`
- 9:18 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:trn2}/comments` "Year-end went to Maeve and Idris without a call to Pradeep. The alarm fired at 8:39 on the 31st, healthy capacity was there at 8:45, and the only message to ..."

### Tue, Jan 4, 2028

- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:trn2}`

### Wed, Jan 5, 2028

- 9:35 AM Priya Natarajan: `GET /me`
- 9:41 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:car1}/comments` "Disk alerts on three web hosts this morning, 91 percent full. Idris traced it to container logs that are not rotating, and I would like it reported as a defe..."
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Container logs fill the host disk after about three weeks: three web hosts at 91 percent"

### Thu, Jan 6, 2028

- 12:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc6}` "Buffer capped at 256 MB in the task definition and in the host image, rolled to every host group on January 6 without a weight change. A test that runs hosts..."
- 12:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:car1}/comments` "Fixed and rolled on the 6th, not billed because it is a defect from the build, and it would have taken every web host past 95 percent by the end of the month..."
- 3:05 PM Hollis Brandt: `GET /me`
- 3:11 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{invoice:final}/comments` "Cleared for tomorrow's run, the first Friday after the close. Reference will begin HL-ACH-0107."

### Fri, Jan 7, 2028

- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:final}/payments`

### Mon, Jan 10, 2028

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Terminate the 187 stopped instances, keep snapshots 90 days, delete the images"

### Fri, Jan 14, 2028

- 2:38 PM Priya Natarajan: `GET /me`
- 2:44 PM Priya Natarajan: `PATCH /t/{org}/projects/{project:main}/items/{item:tterm}` "All 187 terminated between 1:10 and 2:25 p.m., snapshots tagged for April 14 deletion, no instance left in either region. Nothing broke."

### Tue, Jan 18, 2028

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:car1}/comments` "The defect period ended on the 14th with one defect, the log buffer, fixed and not billed. From here questions are answered here until February 14 and anythi..."

### Tue, Jan 25, 2028

- 2:50 PM Yetunde Adeyemi: `POST /t/{org}/projects/{project:main}/items/{item:freq3}/comments` "The auditor sampled six of the changes in this package and wrote no exceptions on change management for the ring work. She asked how the rollback evidence wa..."

### Tue, Feb 1, 2028

- 10:10 AM Priya Natarajan: `GET /me`
- 10:18 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:car1}/comments` "January 31 month-end: alarm at 8:36 and healthy capacity at 8:42, with nobody adding servers by hand the night before. Maeve was on call, wrote down two mome..."

### Thu, Feb 3, 2028

- 11:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` "Baseline is the March bill for web, API and workers on EC2. The January reading is $50,100 under baseline and $3,900 over the target set in April." [S1:6]
- 3:20 PM Hollis Brandt: `GET /me`
- 3:27 PM Hollis Brandt: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "$163,900 against a target of $160,000 is a result I can put in front of the board without a footnote. After the February 15 meeting I expect to buy a one-yea..."

### Fri, Feb 4, 2028

- 7:35 AM Desmond Achterberg: `GET /me`
- 7:42 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "The one-year plan on the container hosts is the right size. The three-year quote I put in this thread in April would have tied us to 140 servers we no longer..."

### Mon, Feb 7, 2028

- 11:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What I would do the same and what I would change after 44 weeks and four rings"

### Tue, Feb 8, 2028

- 3:10 PM Maribel Okonkwo: `GET /me`
- 3:17 PM Maribel Okonkwo: `GET /t/{org}/projects/{project:main}`

### Wed, Feb 9, 2028

- 7:30 AM Desmond Achterberg: `GET /me`
- 7:38 AM Desmond Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:retro1}/comments` "Agree with every change on your list, and the first one is on me: the 2014 jobs and the nightly recycle were mine and I did not think to list them. I would a..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:retro1}/comments` "Added to the list, and thank you. The drive letters were found because you answered every question in April, and the three we missed were all things nobody h..."

### Mon, Feb 14, 2028

- 10:02 AM Priya Natarajan: `POST /t/{org}/projects/{project:main}/items/{item:car1}/comments` "Last note for the care period: no pages to Pradeep, two questions answered here, and both were about the log service and not about the platform. We are runni..."
- 12:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:car1}`
- 12:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Feb 17, 2028

- 2:40 PM Maribel Okonkwo: `POST /t/{org}/projects/{project:main}/items/{item:u8}/comments` "Four rings, one rollback used in anger twice, and a bill I can defend to the board. Thank you for working the nights and telling us the truth about the sched..."

### Fri, Feb 18, 2028

- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
