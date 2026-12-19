# CDA-E05: A bid-notice SaaS leaves hand-run Tuesday deploys and rented servers for Google Cloud

Marlowe Bid Desk (38 staff, Columbus OH), cloud devops ai, involved, established workflow, 2027-02-16 to 2027-09-08.

A 38-person software vendor that sends public construction bid notices to subscribers still deploys by hand every Tuesday night from rented servers. Pradeep maps the estate, prices three options, and moves it to Google Cloud for a fixed price with Marisol, their senior engineer. A table without a primary key, an exposed staging database, a June notice surge, an overlooked notice period and a mistimed morning digest all cost weeks or money before the cost target is nearly met.

Replay: 350 events, 326 calls; 320 native, 5 workaround, 2 gap, 23 outside 1NEON; 10 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Dara Whitlock, Chief Executive Officer and co-founder | admin | sponsor, decision_maker | In by 8:30 Eastern, answers from her phone within the hour, with customers most Fridays. Signs spend up to $40,000. Away July 19 to 23. Wants dates and dollars, not options. |
| Wendell Achterberg, Chief Technology Officer and co-founder | editor | tech_contact, stakeholder | At his desk 10 to 6:30, long technical messages, leaves at 4 on Wednesdays for his daughter's soccer. Defends the architecture he built and then changes his mind in writing. |
| Marisol Quade, Senior Backend Engineer | editor | engineer, stakeholder | Starts 7:30, gone by 4. Runs the Tuesday-night deploy by hand today. Numbered lists, exact times, dry. Out the week of May 3 for her sister's wedding. |
| Hollis Greer, Controller (part time) | viewer | finance, stakeholder | In the office Monday to Friday mornings and all day Tuesday to Thursday, gone by 2:30. Pays by mailed check unless pushed, wants a capital project code on every invoice, writes formally and short. |
| Neve Abara, Customer Support Lead | viewer | stakeholder, tester | 7:30 to 4:30, hears from subscribers first, knows a dozen county webmasters by first name. Quotes customers word for word. |
| Rafferty Doyle, Account Manager, Brightwater Hosting | outside 1NEON | vendor | The old host. Replies by email in a day or two and by the contract's letter. |
| Teodora Banik, Partner Account Executive, Google Cloud | outside 1NEON | vendor | Sends credit offers and pricing notes by email, never on weekends. |
| Lowell Sutter, Estimating Manager, Kestrel Mechanical | outside 1NEON | customer | A subscriber who bids school and county HVAC work and reads his digest at 6 a.m. with coffee. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [ACA Group (TenderWolf migration to Google Cloud), provider case study](https://acagroup.be/en/cases/migration-to-google-cloud-from-crossing-fingers-at-every-deploy-to-a-scalable-platform-for-tenderwolf) (mid)
  1. "Manual, error-prone deployments limited release speed, caused stress"
  2. "A carefully planned migration with a small, dedicated team"
  3. "As a next step, we tailor a migration plan, covering even the smallest details."
  4. "A plan we test out in a staging environment."
  5. "We leveraged serverless architecture where possible, to reduce the risk of cyber security issues."
  6. "we reduced monthly costs by 50% compared to their legacy solution."
  7. "the application now loads 25% faster than before."
  8. "help is just one Slack message away."
  9. "We insisted that all meetings took place in person."
  10. "Even if their team did everything right, they still had to cross their fingers with every update."

## Log

### Tue, Feb 16, 2027

- 9:48 AM Wendell Achterberg: Wendell writes to neon1 after a Tuesday-night release ran 95 minutes over. The servers are full, the deploy is one person's script, and the hosting contract renews this year. [S1:1]
- 10:31 AM Pradeep Tathineni: `GET /me`
- 10:36 AM Pradeep Tathineni: A 20-minute call with Wendell settles that this is a real project with a deadline, not a quote for an afternoon. `POST /orgs` "Marlowe Bid Desk"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects` "Marlowe's product on Google Cloud, with deploys anyone on the team can run" [S1:2]
- 11:01 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:12 AM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Dara, Wendell, Marisol, Hollis and Neve. I set up the page and added you all. Wendell, please put the request in your own words on the project, and Mariso..."
- 5:10 PM Wendell Achterberg: `GET /me`
- 5:14 PM Wendell Achterberg: `GET /t/{org}/projects/{project:main}`
- 5:33 PM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items` "We hold our breath every Tuesday night, and the servers we rent are full" [S1:10]
- 5:51 PM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Honestly I built most of this in 2016 and it has been fine, which is part of the problem. The Rails app, Sidekiq, 60 crawler scripts with headless Chrome, Po..."

### Wed, Feb 17, 2027

- 8:05 AM Marisol Quade: `GET /me`
- 8:22 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "A Tuesday: 1. 10:30 pm, switch on the maintenance page on app-1 and app-2. 2. git pull and bundle on both. 3. Run migrations by hand on db-1, watching for lo..." [S1:10]
- 9:20 AM Dara Whitlock: `GET /me`
- 9:31 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Brightwater bills us $14,800 a month and every spring they send a letter about a price increase. I want a number I can take to the board in April, a date the..."
- 10:05 AM Hollis Greer: `GET /me`
- 10:22 AM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "The February invoice from Brightwater is $14,800: servers $9,200, bandwidth and backup $2,150, managed replica $1,900, object storage $1,550. Any spend over ..."

### Thu, Feb 18, 2027

- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What exactly happens between 10:30 and midnight on a Tuesday, and what would you check after?" [S1:3]
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The six servers at Brightwater and what runs on each" [S1:3]
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Brightwater's last three invoices and the hosting contract"
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Table sizes and the 20 slowest queries from the last week"
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every subscriber's morning digest arrives by 6:30 and holds every notice posted overnight"

### Fri, Feb 19, 2027

- 10:12 AM Hollis Greer: `POST /t/{org}/docs` "brightwater-invoices-dec-feb.pdf"
- 10:12 AM Hollis Greer: `POST /t/{org}/docs/{doc:binv}/done?p={project:main}`
- 10:30 AM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{item:finv}/comments` "Invoices attached. The contract is in the filing cabinet at the office and I will scan it Tuesday. It renews on its own at the end of August unless we give n..."
- 1:05 PM Marisol Quade: `POST /t/{org}/docs` "table-sizes-2027-02-19.csv"
- 1:05 PM Marisol Quade: `POST /t/{org}/docs/{doc:dbsz}/done?p={project:main}`
- 1:21 PM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:fdb}/comments` "Biggest is notice_events: 481 million rows, 640 GB, one row for every time we saw a notice change on a portal. It is append-only and I never gave it a primar..."

### Tue, Feb 23, 2027

- 10:02 AM Pradeep Tathineni: Pradeep spends Tuesday at Marlowe's Columbus office. Wendell, Marisol and Neve walk him through the servers, the Tuesday script and the support queue. Dara joins for lunch and says what she wants. [S1:9]
- 5:12 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thank you for the day. What I took away: nothing moves in June, when the states post their year-end notices; Dara's rule is the morning digest; Marisol is th..." [S1:9]
- 5:34 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` "Monthly cost of running BidDesk: servers, storage, bandwidth, search" [S1:6]
- 5:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Search results page load, 75th percentile" [S1:7]
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Minutes of maintenance page per release" [S1:1]
- 6:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The biggest table has no primary key, so a live copy cannot follow it"
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Wed, Feb 24, 2027

- 9:40 AM Neve Abara: `GET /me`
- 9:58 AM Neve Abara: `POST /t/{org}/projects/{project:main}/items/{item:reqdigest}/comments` "I get a ticket every time a digest is late and I get four or five the day it is missing anything. Lowell Sutter at Kestrel Mechanical wrote in January: 'I pa..."
- 11:20 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Two steps nobody wrote down. Crawlers stop at 4:30 am so I wait until they finish before I touch crawl-1 and crawl-2, and the 6:00 digest runs from cron on a..." [S1:3]

### Thu, Feb 25, 2027

- 4:35 PM Pradeep Tathineni: `GET /me`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "Thank you, Marisol. Both are in the plan: the crawl finishing before the digest starts, and every scheduled job pinned to Eastern. I'll write the plan down s..." [S1:3]

### Fri, Feb 26, 2027

- 10:15 AM Teodora Banik: Teodora emails Wendell a partner offer: $4,000 in Google Cloud credit, good for 12 months, if the billing account is opened under her partner link by March 31.
- 10:40 AM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items` "$4,000 Google credit if the billing account is opened by March 31"

### Mon, Mar 1, 2027

- 10:28 AM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:srv}/comments` "Correction to the list: search-1 is two nodes now, not one, since December. And the crawlers leave from two public addresses that 14 county and school-distri..."

### Tue, Mar 2, 2027

- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which Google Cloud region, and does it matter to the portals and the subscribers?" [S1:3]
- 5:44 PM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "us-central1 is about 9 percent cheaper on compute and I would take that every month. Subscribers do not feel 20 milliseconds, they feel the search. Unless Ne..."

### Wed, Mar 3, 2027

- 10:12 AM Neve Abara: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Four of the 14 are Ohio counties whose IT told me last year they only accept traffic from Ohio or neighboring states, and they said so in an email I still ha..."
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Then us-east4, Northern Virginia, for everything including the crawlers. It costs about $380 a month more than Iowa and it removes a conversation with four c..."

### Thu, Mar 4, 2027

- 10:08 AM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Fine. I do not like it but I cannot argue with a county I have never met. Northern Virginia."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/docs` "marlowe-current-state-map-v1.pdf" [S1:3]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:map1}/done?p={project:main}` [S1:3]
- 10:42 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:srv}/comments` "The current-state map is on the project, drawn from your notes and the table sizes: six servers, two kinds of storage, 60 crawlers, 14 allow-listed portals a..." [S1:3]

### Fri, Mar 5, 2027

- 11:20 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:srv}/comments` "Two things missing from the map. 1. A cron on db-2 that dumps the schema to Brightwater storage at 3 am and nobody remembers it exists. 2. The invoice PDFs f..."

### Mon, Mar 8, 2027

- 3:34 PM Pradeep Tathineni: `GET /me`
- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: The map, the plan and a staging copy that proves it, no production changes" [S1:3]
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Move to Google Cloud with serverless where it fits, and deploys that are a button" [S1:5]
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Lift the six servers as they are onto Google Compute Engine"

### Tue, Mar 9, 2027

- 10:20 AM Pradeep Tathineni: `GET /me`
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:3]
- 12:05 PM Dara Whitlock: `GET /me`
- 12:09 PM Dara Whitlock: `GET /t/{org}/projects/{project:main}/items/{item:ob}/comments`
- 12:26 PM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:oc}/comments` "C is $13,580 less than B. I need one paragraph on why I would pay the difference when C also gets us off Brightwater."
- 1:31 PM Hollis Greer: `GET /me`
- 1:44 PM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Four invoices over about five months, correct? I will need each one to carry capital project code CP-2027-14 and a due date I can put on the check run. Pleas..."
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:oc}/comments` "Dara, C takes the same six servers and puts them on Google at the same sizes, so you pay about $12,900 a month, 13 percent less, and Marisol still runs the T..." [S1:6]

### Wed, Mar 10, 2027

- 10:02 AM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Two doubts. Chrome in a Cloud Run job gets 4 GB at most and some of our pages leak, and Cloud SQL is not exactly serverless. Why not leave the crawlers on ch..." [S1:5]
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Fair. Serverless where it fits, VMs where it doesn't. Crawlers run at night in short bursts and each run restarts clean, which is what a Cloud Run job does w..." [S1:5]

### Thu, Mar 11, 2027

- 9:15 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Thanks, that is the paragraph. I will sign B on Wednesday if we meet and I hear the cutover date from you, not from a Slack thread. Hollis, have the Brightwa..."
- 12:02 PM Hollis Greer: `POST /t/{org}/docs` "brightwater-hosting-agreement-2024.pdf"
- 12:02 PM Hollis Greer: `POST /t/{org}/docs/{doc:bagr}/done?p={project:main}`
- 12:14 PM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{item:finv}/comments` "The agreement is attached, 14 pages. Section 9.2 says it renews for twelve months at the then-current rate unless we give 60 days' written notice before the ..."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:finv}/comments` "Thank you, Hollis. July 2 is the date to design around: the rehearsals must pass before the notice goes, and I would send it in June to leave room. I will pu..."

### Tue, Mar 16, 2027

- 9:30 AM Pradeep Tathineni: In person at Marlowe on Tuesday morning. Pradeep walks Dara, Wendell and Hollis through the plan: order of moves, the June freeze, a quiet-weekend cutover, and what happens if a rehearsal fails. [S1:9]
- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Notes from this morning. Dara will approve B tomorrow with three conditions: no cutover in June, no change to the price without her written yes, and one run ..."

### Wed, Mar 17, 2027

- 9:40 AM Dara Whitlock: `GET /me`
- 9:44 AM Dara Whitlock: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:58 AM Dara Whitlock: `POST /t/{org}/agreement/sign`
- 10:06 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:ob}/approve`
- 10:12 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "Signed. Hollis, the deposit invoice should be on this page today. Wendell, Marisol, Pradeep needs your time before he needs anything else from me."
- 1:20 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 1:33 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}`
- 1:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 2:00 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Open the Google Cloud billing account through Teodora's link"
- 2:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Foundation"
- 2:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Build"
- 2:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Rehearsal"
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Migration plan and current-state map"
- 2:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "A rehearsal that passes in staging" [S1:4]
- 2:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Production on Google Cloud"
- 2:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Runbook and a team that ships alone"

### Mon, Mar 22, 2027

- 10:20 AM Hollis Greer: The Thursday check run slipped because the printer's check stock ran out. Hollis cuts the $9,450 deposit check on Monday morning and it goes out in that afternoon's mail.

### Wed, Mar 24, 2027

- 10:30 AM Dara Whitlock: `GET /me`
- 10:38 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:tbill}/comments` "I have an hour Friday at 11. Is the check holding you up? Tell me and I will have Hollis walk it over."
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tbill}/comments` "Nothing is held up by the check except my starting the build, and I will start when it lands. The billing account cannot wait for it because the credit ends ..."

### Fri, Mar 26, 2027

- 11:02 AM Dara Whitlock: Friday at 11 on a call with Pradeep, Dara opens the Cloud Identity organization and the billing account through Teodora's link. The $4,000 credit appears on the account the same afternoon. [S1:8]
- 3:20 PM Dara Whitlock: `PATCH /t/{org}/projects/{project:main}/items/{item:tbill}` "Done on the call. The organization is marlowebiddesk.com, billing is under Teodora's partner link, and the $4,000 credit is on the account."
- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Billing account and organization set up with Dara before the deposit cleared"

### Mon, Mar 29, 2027

- 10:25 AM Hollis Greer: `GET /me`
- 10:32 AM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{item:ob}/comments` "The deposit check, number 20418 for $9,450.00, was received by Pradeep's mail service this morning according to their tracking. I will confirm here once the ..."
- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Tue, Mar 30, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "PII"
- 4:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Cutover"
- 4:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Cost"
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Terraform foundation: organization, projects, network, access and a state bucket"
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the Rails app and Sidekiq as container images that start from the environment alone"
- 4:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Masking script for the nine subscriber tables, run before any copy leaves production"
- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the migration plan, one page per step and one line per crawler" [S1:3]
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Tell the 14 allow-listed portals our two new outbound addresses"

### Thu, Apr 1, 2027

- 4:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April 1: the deposit cleared, the foundation is in code, the plan is half written"

### Tue, Apr 6, 2027

- 9:30 AM Pradeep Tathineni: Tuesday in Columbus. Pradeep and Marisol sit at one table all morning, the Dockerfile on her screen, the old deploy script on his, and a list of what each step assumes about app-1's disk. [S1:2]
- 6:05 PM Pradeep Tathineni: `GET /me`
- 6:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdock}/comments` "From the table today: the app writes uploaded invoice PDFs and exports to /srv/app/shared, so that moves to Cloud Storage behind one setting. Sidekiq has one..." [S1:5]

### Wed, Apr 7, 2027

- 8:48 AM Marisol Quade: `GET /me`
- 9:02 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:tdock}/comments` "First image builds at 1.9 GB and starts. It dies on boot because three settings were read from a YAML file that only exists on app-1. Found them with grep, m..."

### Thu, Apr 8, 2027

- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/docs` "marlowe-migration-plan-v2.pdf" [S1:3]
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:plan2}/done?p={project:main}` [S1:3]
- 3:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tplan}` "Plan v2 is on the project: 31 pages, 19 steps for the cutover night with a clock time and an owner on each, one line for each of the 60 crawlers, and a way b..." [S1:3]
- 3:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ttf}` "Staging and production projects, the us-east4 network, two reserved crawler addresses (named in the plan) and a locked state bucket. Applied twice from a cle..."

### Fri, Apr 9, 2027

- 11:05 AM Wendell Achterberg: `GET /me`
- 11:20 AM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:tplan}/comments` "I read all 31 pages last night and the thing that struck me is that I could now explain our own system to a stranger. Two corrections: the 3 am schema dump o..."
- 4:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tplan}/comments` "Both fixed in v3: the schema dump becomes a Cloud SQL backup with a copy to a second bucket, and the maintenance window is Sunday 3 to 4 a.m. Eastern."

### Mon, Apr 12, 2027

- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rpk}/comments` "I tested Google's Database Migration Service against a 40 GB slice of the old database in staging. It copies every table and then refuses notice_events: no p..." [S1:4]
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Give notice_events a primary key on the old servers, in batches, before the first rehearsal"

### Tue, Apr 13, 2027

- 8:55 AM Marisol Quade: `GET /me`
- 9:10 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "I can do the two nights on April 24 and 25. Crawlers get paused at 8 pm Saturday, the copy runs, and I swap at 5 am if the row counts match to the row. If th..."
- 12:30 PM Dara Whitlock: `GET /me`
- 12:41 PM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "$1,680 and a week. Was this something you should have found before you gave me a fixed price?"
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Partly. Marisol told me about the missing key in February and I wrote it down as a risk, with a note to test it before pricing. I ran out of time and tested ..."

### Wed, Apr 14, 2027

- 9:40 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/approve-change`
- 9:48 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Approved. Thank you for saying it plainly. Write that sentence into the next proposal you send anyone."
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Database Migration Service test against a slice, the refusal traced to one table, batch plan designed"

### Wed, Apr 21, 2027

- 3:10 PM Pradeep Tathineni: Pradeep restores last night's dump of nine small subscriber tables into staging. Marisol's masking isn't in yet. He opens the instance to 0.0.0.0/0 for 25 minutes so Cloud Build can connect. [S1:4]

### Thu, Apr 22, 2027

- 9:15 AM Pradeep Tathineni: `GET /me`
- 9:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Unmasked subscriber tables sat in staging for 3 hours, open to any address for 25 minutes"
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Dara, Wendell, Marisol: I made a mistake yesterday with your subscriber data in staging and I wrote it up on the project this morning. Nothing in the log sug..."
- 10:02 AM Dara Whitlock: `GET /me`
- 10:14 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Thank you for telling me the same morning and not in a month. Two questions. Do we have to tell subscribers or any agency we sell to, and what stops this hap..."
- 10:40 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:tmask}/comments` "Masking script is done, I had it in review since Monday and should have said so. I dropped and re-restored the nine tables through it just now: 14,206 subscr..."
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Dara: nothing in the log shows any data leaving, which is for your counsel to weigh, but I would write it down rather than assume. For the questionnaire: sta..."
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/docs` "staging-exposure-review-2027-04-22.pdf"
- 11:34 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:exp}/done?p={project:main}`
- 11:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No staging or test database holds unmasked subscriber data, and none has a public address"
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Exposure found, narrowed with the audit log, private-only databases added to Terraform, review written"
- 12:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "April 22: staging exposure found and closed, the first rehearsal date is unchanged"
- 1:45 PM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Counsel says no notice is required on what the log shows and wants the review pdf in our incident file. I would have been much angrier if I had heard it from..."

### Mon, Apr 26, 2027

- 8:50 AM Marisol Quade: `GET /me`
- 9:04 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:cr1}/comments` "Done. Saturday night the copy ran at 4.1 million rows a minute and crawlers resumed at 5:20 am Sunday. Row counts matched to the row at 481,203,917, and I sw..."
- 9:15 AM Marisol Quade: `PATCH /t/{org}/projects/{project:main}/items/{item:cr1}`
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cloud SQL and the live copy from Brightwater, rehearsed with the masked data"
- 3:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The 60 crawlers as scheduled Cloud Run jobs, ten sources first" [S1:5]
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Search on Elastic Cloud: indexes, the digest query and a restore from the old cluster"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Release pipeline: merge builds an image, Wendell or Marisol approves, the last release is one click back"

### Tue, Apr 27, 2027

- 8:58 AM Marisol Quade: `POST /t/{org}/events` "Marisol away: her sister's wedding"

### Thu, Apr 29, 2027

- 9:25 AM Neve Abara: `POST /t/{org}/projects/{project:main}/items/{item:tnat}/comments` "Two of the 14 only take requests by letter signed by an officer of the company, and Dara has said she will sign them. Delaware County wants a ticket number f..."

### Fri, Apr 30, 2027

- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tnat}/comments` "Neve, the two addresses are on page 9 of the plan. They are reserved and stay ours even if we delete everything else, so each portal only has to be asked onc..."

### Mon, May 3, 2027

- 3:50 PM Pradeep Tathineni: `GET /me`
- 3:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tdb}`

### Thu, May 6, 2027

- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdb}/comments` "The copy has followed db-1 for three days. Lag sits at 2 to 4 seconds and peaks at 41 seconds during the 2 a.m. batch of digests, then drains in under a minu..." [S1:4]
- 3:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tdb}`

### Fri, May 7, 2027

- 10:10 AM Neve Abara: `GET /me`
- 10:24 AM Neve Abara: `POST /t/{org}/projects/{project:main}/items/{item:tnat}/comments` "Nine of 14 have said yes in writing, three are waiting on a ticket number, and two want Dara's signature on a letter. One Ohio county IT director replied 'fi..."

### Tue, May 11, 2027

- 10:08 AM Marisol Quade: `GET /me`
- 10:20 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:tpipe}/comments` "Back from the wedding. I pressed the button for the first time at 10:02 this morning: build, staging deploy, smoke test in 6 minutes 40 seconds. Second deplo..." [S1:1]
- 3:40 PM Pradeep Tathineni: `GET /me`
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tpipe}/comments` "That is exactly what the two-step rule is for. Step one ships the index built concurrently, step two ships the code that needs it, and no release is allowed ..."

### Wed, May 12, 2027

- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tcrawl}/comments` "Fifty-six of the 60 crawlers pass as Cloud Run jobs against the live portals. Eight crashed Chrome at first because shared memory is 64 MB by default; mounti..." [S1:5]
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Run the four portals that refuse Google's address ranges from one small virtual machine"

### Thu, May 13, 2027

- 11:00 AM Wendell Achterberg: `GET /me`
- 11:12 AM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:tvm}/comments` "Noted for the record that I said machines. Please keep that one patched by the pipeline and not by me on a Saturday, and give it a name nobody can mistake fo..."

### Fri, May 14, 2027

- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tes}` "Snapshot of search-1 into a bucket took 1 hour 14 minutes and the restore on Elastic Cloud 2 hours 5 minutes. Reindexing the 62 million documents would have ..."
- 4:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tcrawl}` "56 crawlers run as Cloud Run jobs and 4 on one small machine, all on the two reserved addresses, each on its own schedule in Eastern time."
- 5:02 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tpipe}` "Merge builds, staging deploys itself, production waits for Wendell or Marisol, and rollback is one workflow run. Marisol has pressed it twice for staging, an..."
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A rehearsal of the whole move passes in staging inside six hours"
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "BidDesk runs on Google Cloud and the old servers are read-only"
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "May 14: the build is finished, the first rehearsal is tomorrow"
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Send Brightwater written notice that the agreement will not renew"

### Sat, May 15, 2027

- 9:05 AM Pradeep Tathineni: Saturday 9 a.m. to 4:50 p.m. Pradeep, Marisol and Neve run the first full rehearsal in staging with masked data. The clock stops at 7 hours 50 minutes against a six-hour window. [S1:4]

### Sun, May 16, 2027

- 7:02 PM Pradeep Tathineni: `GET /me`
- 7:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "Rehearsal 1: 7 hours 50 minutes, so not passed. Final database catch-up 70 minutes, promote 20, search restore 2 hours 5, crawlers dry run 45, DNS and checks..." [S1:4]

### Mon, May 17, 2027

- 8:55 AM Marisol Quade: `GET /me`
- 9:06 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "The smoke tests were 40 minutes of Neve waiting for me to paste links. Give her a printed sheet with every page and what a good one looks like and I will not..."
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stage the search restore a day early, lower the DNS TTL, and print Neve's smoke-test sheet"

### Sat, May 22, 2027

- 9:10 AM Pradeep Tathineni: Rehearsal 2, Saturday from 9 a.m. The clock stops at 6 hours 45 minutes. The search restore lands early, but the final database catch-up stalls for 55 minutes behind a long Sidekiq batch. [S1:4]

### Mon, May 24, 2027

- 9:40 AM Dara Whitlock: `GET /me`
- 9:52 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "Did Saturday pass? I tell the board Friday whether we move this weekend, and I would like to say yes."
- 2:58 PM Pradeep Tathineni: `GET /me`
- 3:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "Dara, no, not yet. Rehearsal 2 ran 6 hours 45 minutes against a 6-hour window. The search restore and the smoke tests are fixed, but the final database catch..."

### Tue, May 25, 2027

- 10:00 AM Dara Whitlock: In person at Marlowe on Tuesday morning. Pradeep, Dara, Wendell and Marisol go through the rehearsal times. Dara decides against Memorial Day weekend and asks what the next safe date is. [S1:9]
- 5:30 PM Pradeep Tathineni: `GET /me`
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "State fiscal-year notices start posting June 7, so the product is at its heaviest from mid-June to July 2"
- 5:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Production does not change from June 14 to July 6"

### Wed, May 26, 2027

- 9:25 AM Dara Whitlock: `GET /me`
- 9:36 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "Decision, so it is written: we do not move on May 29. The cutover is Saturday July 10, 8 p.m., after the holiday and after the June rush. I would rather pay ..."
- 10:00 AM Wendell Achterberg: `GET /me`
- 10:12 AM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "I would have gone on the 29th and I think the first rehearsal's problems were all fixable in a week. I also know I would have been the one awake at 3 am if I..."
- 4:10 PM Pradeep Tathineni: `GET /me`
- 4:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}`
- 4:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}`
- 4:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:prod}`
- 4:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:reh}`
- 4:42 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`
- 4:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/parts/{part:reh}`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Soak"
- 5:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Cutover and watch"
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Handover"

### Tue, Jun 1, 2027

- 10:50 AM Rafferty Doyle: Rafferty mails Hollis Brightwater's annual letter: the agreement renews September 1 at $15,690 a month, 6 percent more, 'unless written notice is received under the agreement'.

### Wed, Jun 2, 2027

- 11:00 AM Hollis Greer: `GET /me`
- 11:14 AM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "The Brightwater letter came yesterday with a $15,690 renewal price. I would prefer not to send notice before a rehearsal has passed, because an agreement we ..."

### Sat, Jun 5, 2027

- 9:00 AM Pradeep Tathineni: Rehearsal 3, Saturday 9 a.m. to 12:50 p.m. Sidekiq is paused first and the search restore is staged. The clock stops at 3 hours 50 minutes and Neve signs all 24 pages of her sheet. [S1:4]

### Mon, Jun 7, 2027

- 9:55 AM Pradeep Tathineni: `GET /me`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms1}/comments` "Rehearsal 3 passed: 3 hours 50 minutes in a six-hour window. Last database catch-up 9 minutes, promote 12, search 38 because it was staged and topped up, cra..." [S1:4]
- 10:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms1}`
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shadow crawl: both sides collect for four weeks and the counts are compared each morning"
- 10:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1}/issue`

### Tue, Jun 8, 2027

- 10:05 AM Hollis Greer: `GET /me`
- 10:18 AM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{invoice:m1}/comments` "This invoice carries no capital project code. Accounts payable will return it, and I cannot approve it as written. Please reissue with CP-2027-14 in the note."
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1}/void`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) The client's capital project code can only live in the invoice note, so each invoice can leave it off until accounts payable bounces it..
- 3:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1b}/issue`

### Thu, Jun 10, 2027

- 8:55 AM Marisol Quade: `GET /me`
- 9:08 AM Marisol Quade: `POST /t/{org}/projects/{project:main}/items/{item:tshadow}/comments` "Counts for June 8 and 9. Old side 21,406 and 21,388 notices, new side 21,350 and 21,331. Short by 56 and 57, every one from two county portals that paginate ..."
- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tshadow}/comments` "This is why we shadow. Two portals out of 1,900 would have shown as 56 missing notices a day, about 0.26 percent, and no subscriber would have seen them unti..."

### Wed, Jun 16, 2027

- 10:30 AM Dara Whitlock: `GET /me`
- 10:41 AM Dara Whitlock: `POST /t/{org}/events` "Office closed for Juneteenth"

### Thu, Jun 17, 2027

- 9:00 AM 1NEON: `JOB overdue`
- 10:10 AM Hollis Greer: `GET /me`
- 10:22 AM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{invoice:m1b}/comments` "Check 20571 for $8,000.00 was cut in today's run and goes in the mail tomorrow. The reminder this morning is on me, not on the invoice."

### Tue, Jun 22, 2027

- 3:40 PM Pradeep Tathineni: `GET /me`
- 3:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m1b}/payments`

### Tue, Jun 29, 2027

- 10:20 AM Hollis Greer: `GET /me`
- 10:33 AM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "Notice sent this morning to Rafferty Doyle, with the signed letter attached, citing 9.2 and the August 31 end date. I asked for a reply confirming receipt. T..."
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:38 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tnotice}` "Hollis sent the signed notice to Rafferty by email on June 29, three days before the July 2 deadline, and asked for a reply that confirms it." (workaround) A notice task can be marked done on the strength of a typed sentence; nothing asks for the receipt or the sending method the contract requires..

### Thu, Jul 1, 2027

- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "June's Google bill with the shadow running is $3,870, and $940 of it is Cloud Logging. Every crawler writes a line for each page it fetches and that adds up ..." [S1:6]
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Send crawler request logs to a bucket instead of Cloud Logging"

### Fri, Jul 2, 2027

- 9:48 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tlog}` "Applied from Terraform at 9:40 this morning. Yesterday the log service took in 2 GB, down from an average of 63 GB a day in June, and the bucket got the rest..."
- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Log volume traced to the crawlers, exclusion and bucket sink written and applied"

### Tue, Jul 6, 2027

- 9:00 AM Dara Whitlock: Tuesday after the July 4 holiday, at Marlowe. Dara, Wendell, Marisol and Neve go through the cutover night line by line with Pradeep. Dara asks each of them aloud whether they would go on Saturday. [S1:9]
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Go or no-go for Saturday July 10, 8 p.m.: four yeses before anything is touched" (workaround) A go or no-go with four required approvers is one sign-off item with four comments and no way to see who has not answered yet..

### Wed, Jul 7, 2027

- 10:30 AM Rafferty Doyle: Rafferty answers Hollis's email: under section 14 notice must go by certified mail to Brightwater's registered address. An email is not notice, so the agreement renews on September 1.
- 11:05 AM Hollis Greer: `GET /me`
- 11:18 AM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "Rafferty has rejected the notice. Section 14 says certified mail to the registered address and I read 9.2 twice and 14 never. The deadline passed July 2. I w..."
- 2:10 PM Dara Whitlock: `GET /me`
- 2:22 PM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "That is $14,800 a month for a year I did not agree to, and Hollis told me himself, which I note. I will call Rafferty tomorrow. Pradeep, I want to know what ..."
- 4:15 PM Pradeep Tathineni: `GET /me`
- 4:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tnotice}/comments` "Dara, I read 9.2 in March and asked Hollis for the date, but I did not ask for the whole agreement's notice rules and I marked the task done on the strength ..."
- 4:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Brightwater renews for 12 months from September 1 at $15,690 unless Dara settles it"

### Thu, Jul 8, 2027

- 10:40 AM Dara Whitlock: Dara calls Rafferty. After a half hour he agrees to month-to-month for September at the current $14,800 and no 12-month term, if certified mail arrives by Monday. Rafferty confirms by email.
- 11:30 AM Hollis Greer: `GET /me`
- 11:42 AM Hollis Greer: `POST /t/{org}/projects/{project:main}/items/{item:rdouble}/comments` "Certified letter went from the post office at 11:10 today to Brightwater's registered address, receipt 7021 2720 0001 4417 9031. It names the September month..."
- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tnotice}` "Reopened July 8. The emailed notice was not valid under section 14. Certified mail went July 8, receipt 7021 2720 0001 4417 9031, for a September 30 end. Thi..."

### Fri, Jul 9, 2027

- 11:12 AM Wendell Achterberg: `GET /me`
- 11:24 AM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:go}/comments` "Go from the platform side. I have read the 19 steps twice and checked that the rollback in step 17 is a script I could run myself if Pradeep were unreachable..."
- 12:10 PM Neve Abara: `GET /me`
- 12:22 PM Neve Abara: `POST /t/{org}/projects/{project:main}/items/{item:go}/comments` "Go. The 24-page sheet is printed twice and on my desk, and I told support to put 'moving to new servers, back Monday' in the Sunday auto-reply. I will be onl..."
- 1:45 PM Dara Whitlock: `GET /me`
- 1:58 PM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:go}/comments` "Go. Marisol told me hers by phone this morning and asked me to write it here: go on the database and the crawlers, with the Sidekiq pause list on her wall. T..."
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:36 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:go}` "Four yeses by Friday 2 p.m.: Dara, Wendell, Neve, and Marisol through Dara. Cutover begins Saturday July 10 at 8 p.m. Eastern."

### Sat, Jul 10, 2027

- 8:00 PM Pradeep Tathineni: Saturday 8 p.m. The maintenance page goes up, Sidekiq pauses, and the last database catch-up starts. Wendell is on the call, Marisol is on the keyboard for the database, Neve waits for her sheet. **(gap)** The cutover night's 19 steps, with clock times, owners and a tick for each, live in a paper plan and a call; 1NEON holds no run of show.. [S1:10]
- 10:40 PM Pradeep Tathineni: 10:40 p.m. Cloud SQL is promoted with 6 seconds of lag, the search restore is topped up, and the crawler schedules are switched off at Brightwater and on at Google.

### Sun, Jul 11, 2027

- 1:35 AM 1NEON: 1:35 a.m. Sunday. DNS has flipped, Neve signs all 24 pages, the page comes down at 1:05 and the whole night takes 5 hours 5 minutes. Dara gets her text at 1:50 and replies with a thumbs-up. [S1:10]
- 7:10 AM Pradeep Tathineni: `GET /me`
- 7:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ms2}/comments` "BidDesk has been on Google Cloud since 1:05 this morning. 5 hours 5 minutes against a 6-hour window: maintenance page from 9:30 to 1:05, search restored by 1..." [S1:10]

### Mon, Jul 12, 2027

- 7:05 AM Lowell Sutter: Lowell Sutter emails support at 7:05: his digest is short, and he found a school HVAC job due Friday by hand at the county site. 'This is what I told you I would leave over.'
- 7:40 AM Neve Abara: `GET /me`
- 7:52 AM Neve Abara: `POST /t/{org}/projects/{project:main}/items/{item:reqdigest}/comments` "Six tickets by 7:45 and Lowell Sutter's is one of them. His digest has 212 fewer notices than the site shows for last night, and every one he found by hand w..."
- 8:20 AM Pradeep Tathineni: `GET /me`
- 8:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:reqdigest}/comments` "Found it. The digest job's schedule says 6:00 and I left its time zone at the default, which is UTC. It ran at 2:00 a.m. Eastern, two and a half hours before..."
- 8:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Monday's digest went out at 2 a.m. and left out 212 overnight notices for 1,142 subscribers"
- 9:42 AM Marisol Quade: Marisol sends the corrected digest to the 1,142 subscribers whose saved searches missed notices, each with a line saying why it is arriving at 9:42 and that the 6 a.m. digest is fixed.
- 10:10 AM Dara Whitlock: `GET /me`
- 10:22 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I told you the digest was the only thing that mattered and it broke on day one. I am not going to dress it up, but I have called Lowell myself and offered hi..."
- 3:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "A check runs at 6:45 each morning: it compares the number of notices in each digest with the number the search shows for the same saved search, and texts Nev..."

### Tue, Jul 13, 2027

- 7:50 AM Neve Abara: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Tuesday's digest went out at 6:03 with 6,502 of 6,502 notices on my sheet, and the 6:45 check texted me a green 'ok' at 6:46. Lowell replied to the apology w..."
- 1:00 PM Pradeep Tathineni: Tuesday at Marlowe, the first training session. Wendell and Marisol each ship a real change to staging and approve a rollback with Pradeep sitting on his hands. Marisol wants to see the undo twice. [S1:9]
- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`
- 3:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:ms2}`
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Digest incident: schedule traced, fixed, corrected digest re-sent, 6:45 check written"
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 3:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/issue`

### Wed, Jul 14, 2027

- 10:05 AM Dara Whitlock: `GET /me`
- 10:18 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "I am going to be away next week and I want to see the Google bill myself the way I see our bank balance, without waiting for Hollis's PDF. Can you set that u..." [S1:6]
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A cost dashboard for Dara and Hollis: billing export into a one-page report"

### Thu, Jul 15, 2027

- 9:30 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:cr3}/approve-change`
- 9:38 AM Dara Whitlock: `POST /t/{org}/events` "Dara away, phone off during the day"

### Tue, Jul 20, 2027

- 9:00 AM Pradeep Tathineni: Second training session at Marlowe with Dara away. Wendell and Marisol ship a change to production alone, undo it, and write down how long each took. Pradeep says nothing until the second undo. [S1:2]

### Wed, Jul 21, 2027

- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Shipping a release, undoing it, and reading the 6:45 digest check" [S1:1]
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Wendell and Marisol each release and undo on their own; Neve and Hollis read the dashboard"

### Thu, Jul 22, 2027

- 11:30 AM Pradeep Tathineni: `GET /me`
- 11:34 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:41 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}` "The Google organization, both projects, billing, Elastic Cloud, the code repositories' deploy keys and the registrar are under marlowebiddesk.com addresses. ..."
- 11:50 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 11:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}` "Dara and Wendell are organization administrators with their own security keys. Marisol is an editor on both projects. My role is read-only from today and end..."
- 12:04 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}` "The runbook is on this page and in the infrastructure repository under docs. The 31-page plan, the staging exposure review and the rehearsal times are attach..."
- 12:16 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}` "Wendell and Marisol each shipped and undid a release alone on July 20. Neve reads the digest check, and Hollis's dashboard walkthrough is booked for the 23rd."
- 12:28 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}` "Brightwater's six servers are read-only and end September 30, under the July 8 certified letter. Marked done now because the handover cannot be accepted with..." (workaround) A handover step that depends on a date after the handover has to be marked done early, or the handover cannot be accepted. There is no state for done on a given date..
- 12:42 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 12:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}` "My Google role is read-only from today and my seat on this project ends August 21, when the free fixes end."
- 12:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Questions in the shared Slack channel, fixes free through August 21" [S1:8]
- 1:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 1:28 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`
- 1:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`

### Mon, Jul 26, 2027

- 3:00 PM Pradeep Tathineni: `GET /me`
- 3:06 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:m2}/payments`

### Tue, Jul 27, 2027

- 9:42 AM Dara Whitlock: `GET /me`
- 10:01 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:10]
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Aug 3, 2027

- 3:12 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Tue, Aug 10, 2027

- 10:35 AM Wendell Achterberg: `GET /me` [S1:8]
- 10:46 AM Wendell Achterberg: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "For the record, not a request. The 6:45 check went red on Thursday for a county portal that timed out, Marisol read the text, raised its timeout and re-ran t..." [S1:8]

### Thu, Aug 12, 2027

- 11:20 AM Rafferty Doyle: Rafferty sends Hollis Brightwater's written acknowledgment of the certified letter: month-to-month for September, all service ends September 30, data deleted within 14 days after.
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:37 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tnotice}` "Brightwater's written acknowledgment arrived August 12: all service ends September 30 and data is deleted within 14 days. Attached to the contract folder. Cl..."

### Tue, Sep 7, 2027

- 2:20 PM Pradeep Tathineni: `GET /me`
- 2:32 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mcost}` (workaround) A reading is one number, so August's five lines sit in a typed note and the Google invoice they came from is not attached to it.. [S1:6]
- 2:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mload}` [S1:7]
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "August came in at $7,690 against February's $14,800, which is 48 percent less and $290 over the half we aimed for. Brightwater's September bill of $14,800 is..." [S1:6]

### Wed, Sep 8, 2027

- 10:15 AM Dara Whitlock: `POST /t/{org}/projects/{project:main}/items/{item:mcost}/comments` "48 percent is a number I can say to the board without a footnote, and I would buy the Cloud SQL commitment in October when Brightwater is gone. I would also ..."
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What worked, and what I'd do differently"
- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
