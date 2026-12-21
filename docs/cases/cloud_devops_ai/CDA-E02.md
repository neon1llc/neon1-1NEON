# CDA-E02: A micro-SaaS owner asks what her Cloudflare bill pays for and moves delivery to Google Cloud

Plover Street Software (4 people and one contract engineer, about 410 music-school customers), cloud devops ai, simple, core workflow, 2027-03-02 to 2027-06-24.

The founder of a small attendance-and-billing product sees her Cloudflare invoice more than double in a year and cannot read it. She signs up for a free account and runs the review herself, with her contract engineer and her bookkeeper, as one shared page. A forgotten trial add-on explains most of it. Moving delivery to Google Cloud one subdomain at a time halves the bill, and an apostrophe breaks check-ins on the way.

Replay: 161 events, 154 calls. 143 native, 3 workaround, 11 gap, 4 outside 1NEON. 0 access events missing.

Access records: 5. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Nadine Aldous, Founder and CEO | admin | sponsor, decision_maker | St. Paul, Central time. Online 6:30 to 8 am before school drop-off, then 9 to 3 on weekdays; phone only on Fridays. Writes whole sentences with numbers in them. Away Apr 12 to 16 for spring break. Answers an outage at any hour. |
| Tomasz Wierzba, Contract backend engineer | editor | tech_contact | Krakow. Has another client until 1 pm Warsaw time, so Plover gets his afternoons and some evenings (7 am to 4 pm Central). Terse and exact. Off Mar 29, May 3, and May 27 to 28. |
| Corinne Fitch, Part-time bookkeeper | viewer | stakeholder | Tuesdays and Thursdays 9 to 2 Central, month-end days as needed. Reads and comments only; sends exports by email. |
| Hye-jin Oh, Account manager, Google Cloud reseller | outside 1NEON | records | Answers email within a business day; bills Plover Street through her firm. |
| Raul Ibarra, Billing support agent, Cloudflare | outside 1NEON | records | Ticket queue, replies in 1 to 3 days. |
| Dario Fenn, Director, Harmony Lane Community Music School | outside 1NEON | stakeholder | A customer; writes to support after 4 pm when lessons start. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Answers a free account's chat on weekday evenings from his own laptop. |

## Sources

- **S1** [Microtica, customer case study](https://microtica.com/customer-stories/the-local) (small)
  1. "“What exactly are we paying for?”"
  2. "“Which services or components are driving these rising costs?”"
  3. "Managing multiple cloud solutions created unnecessary complexity and duplicated efforts."
  4. "Without clear visibility into Cloudflare’s pricing model, optimizing cloud spend became nearly impossible."
  5. "Jumping between providers to manage security, delivery, and applications slowed workflows and added friction to operations."
  6. "Migrated development, test and production environments to GCP."
  7. "Transitioned one critical subdomain to GCP to ensure minimal disruption."
  8. "Cloud Armor: Added powerful DDoS protection and security policies."
  9. "Achieved a 65% reduction in monthly cloud costs compared to the previous Cloudflare setup."
  10. "Simplified cost management with detailed insights into usage and expenses."

## Log

### Tue, Mar 2, 2027

- 6:51 AM Nadine Aldous: February's Cloudflare bill is $562.40, up from $241.00 a year ago, and she can read one line of it. A story about a publisher asking the same question sends her to sign up. `POST /auth/signup` "Nadine Aldous" [S1:1]
- 6:58 AM Nadine Aldous: `GET /me`
- 7:17 AM Nadine Aldous: `POST /t/{org}/projects` "Where the infrastructure money goes" [S1:4]
- 7:36 AM Nadine Aldous: She types the page before anything else, so Tomasz and Corinne meet the numbers before they meet a task. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Plover Street infrastructure: read me first February's Cloudflare invoice was $562.40. A year ago it was $241.00. Google Cloud has stayed between $210 and $2..." **(gap)** not recorded: page.updated.
- 7:52 AM Nadine Aldous: `GET /t/{org}/projects/{project:main}`
- 7:58 AM Nadine Aldous: `PATCH /t/{org}/projects/{project:main}/items/{item:who}` "Me for the money, Tomasz for anything that runs, Corinne for the bills. Nobody looks at the infrastructure bill except me, on the 14th, when it posts to the ..."
- 8:11 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items` "What exactly are we paying for?" [S1:1]
- 8:24 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items` "Which services or components are driving these rising costs?" [S1:2]
- 8:31 AM Nadine Aldous: February's Cloudflare invoice is a PDF in her inbox. She puts it up where Tomasz can see the same lines she sees. `POST /t/{org}/docs` "cloudflare-invoice-2027-02.pdf"
- 8:31 AM Nadine Aldous: `POST /t/{org}/docs/{doc:cffeb}/done?p={project:main}`
- 6:31 PM Pradeep Tathineni: Pradeep reads the sign-up notice after dinner, as he does for every free account. `GET /me`
- 6:36 PM Pradeep Tathineni: `POST /t/{org}/chat` "Hi Nadine, Pradeep at neon1. This account is free and stays free: three people, 50 open items in a project, and 10 files. If a limit gets in the way of your ..."

### Wed, Mar 3, 2027

- 7:34 AM Nadine Aldous: `GET /me`
- 7:41 AM Nadine Aldous: The invoice question is half Tomasz's and half Corinne's, and a free account has room for exactly those two. She confirms with an emailed code. `POST /t/{org}/members/invite` [S1:5]
- 11:06 AM Tomasz Wierzba: Tomasz opens the invitation after his afternoon of client work, a little after six in Krakow. `GET /me`
- 11:19 AM Tomasz Wierzba: `GET /t/{org}/projects/{project:main}/items/{item:paying}/comments`
- 11:41 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:paying}/comments` "Opened the Cloudflare dashboard for the first time since October. Plan is Business, and the add-ons list Argo Smart Routing, Load Balancing, Workers Paid, Im..." [S1:4]

### Thu, Mar 4, 2027

- 6:44 AM Nadine Aldous: `GET /me`
- 6:49 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:paying}/comments` "Ilya set up the Cloudflare side before you started. He left in December without a handover note and I only ever saw the invoice. I'll search my old mail for ..."
- 9:20 AM Corinne Fitch: Corinne opens the invitation Thursday morning, between the payroll file and the sales tax return. `GET /me`
- 9:41 AM Corinne Fitch: `POST /t/{org}/projects/{project:main}/items/{item:paying}/comments` "For the books: Nov $301.40, Dec $529.80, Jan $538.15, Feb $562.40, all on the card on the 14th and all coded to hosting. I should have asked in December why ..." [S1:4]

### Fri, Mar 5, 2027

- 7:37 AM Tomasz Wierzba: Friday afternoon in Krakow, once his other client's morning is done, he reads the whole February invoice line by line. `GET /me`
- 7:58 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Cloudflare: Business plan and six paid lines" [S1:4]
- 8:12 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:driving}/comments` "Argo is $316.10 of the $562.40: a $5.00 base fee and 3,111 GB at $0.10. The usage graph starts November 29, the day Ilya wrote in the old chat that check-ins..." [S1:2]
- 8:31 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Measure what Argo is actually buying"

### Mon, Mar 8, 2027

- 6:52 AM Nadine Aldous: `GET /me`
- 6:58 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:driving}/comments` "I read that as 56 percent of our Cloudflare bill being one switch somebody flipped as a favor. Tomasz, if it turns out to buy us nothing, I want it off the w..." [S1:2]
- 7:05 AM Nadine Aldous: `GET /t/{org}/projects/{project:main}`
- 7:14 AM Nadine Aldous: `PATCH /t/{org}/projects/{project:main}/items/{item:cost}` "Cloudflare plus Google Cloud, both invoices. February was $562.40 and $228.60. The ceiling is $450 by June 30. One reading a month, from Corinne's closing nu..." [S1:10]
- 7:27 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items` "Who can see the Google Cloud bill line by line?" [S1:10]

### Tue, Mar 9, 2027

- 8:03 AM Tomasz Wierzba: `GET /me`
- 8:10 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:gcpbill}/comments` "The console shows cost per project and nothing finer, because the billing account belongs to the reseller. I can't turn on the detailed export to BigQuery fr..." [S1:10]

### Wed, Mar 10, 2027

- 7:25 AM Tomasz Wierzba: `GET /me`
- 7:52 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:measure}/comments` "Argo's own report says 38 ms saved per request over 30 days, on 31 million requests. My timing, median of 400 each from Chicago, Frankfurt and Sydney: Chicag..." [S1:2]
- 7:56 AM Tomasz Wierzba: `PATCH /t/{org}/projects/{project:main}/items/{item:measure}`

### Thu, Mar 11, 2027

- 6:48 AM Nadine Aldous: `GET /me`
- 6:55 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:measure}/comments` "A teacher on a tablet does not feel 31 milliseconds, and nobody in Sydney uses ClassBell. Turn it off. I'm writing the decision here so Corinne has a reason ..."
- 7:03 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items` "Turn Argo off and watch check-ins for a week"
- 9:30 AM Corinne Fitch: `GET /me`
- 9:38 AM Corinne Fitch: `POST /t/{org}/projects/{project:main}/items/{item:argooff}/comments` "Argo is billed a month behind, so the card on the 14th still pays for February's usage whatever we do. Once it's off I'd ask support for a credit. They are e..."
- 10:20 AM Nadine Aldous: Nadine opens a billing ticket with Cloudflare: a contractor who has left turned on Argo, nobody used it, and she can show the latency numbers.
- 11:51 AM Tomasz Wierzba: `GET /me`
- 11:58 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:argooff}/comments` "The 12th is a Friday and the page says nothing goes live on a Friday. Argo is a toggle, but a slow check-in day would still reach 410 schools. Tuesday?"

### Fri, Mar 12, 2027

- 6:41 AM Nadine Aldous: Friday, so she reads on her phone while the kids find their shoes. `GET /me`
- 6:46 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:argooff}/comments` "That is my own rule and I broke it in the first week. Tuesday the 16th."
- 6:47 AM Nadine Aldous: `PATCH /t/{org}/projects/{project:main}/items/{item:argooff}`

### Tue, Mar 16, 2027

- 9:03 AM Tomasz Wierzba: `GET /me`
- 9:12 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:argooff}/comments` "Argo is off as of 14:05 UTC. I'm watching the 5xx rate and the 95th percentile on check-ins for seven days and will post the numbers here."

### Wed, Mar 17, 2027

- 10:20 AM Raul Ibarra: Raul Ibarra at Cloudflare billing agrees to a one-time credit of $316.10 for an add-on nobody on the account remembers ordering. It will show on the April 14 invoice, and he says it won't be repeated.

### Tue, Mar 23, 2027

- 9:40 AM Tomasz Wierzba: `GET /me`
- 9:52 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:argooff}/comments` "Seven days without Argo. The 5xx rate is 0.02 percent before and after, and the 95th percentile on check-ins went from 640 to 668 ms. Nobody wrote to support..."
- 9:53 AM Tomasz Wierzba: `PATCH /t/{org}/projects/{project:main}/items/{item:argooff}`

### Wed, Mar 24, 2027

- 7:49 AM Nadine Aldous: `GET /me`
- 7:58 AM Nadine Aldous: She writes up what the first three weeks found, in the order she'd want it explained to someone who never saw the invoice. `POST /t/{org}/projects/{project:main}/pages/main/sync` "Plover Street infrastructure: read me first February's Cloudflare invoice was $562.40. A year ago it was $241.00. Google Cloud has stayed between $210 and $2..." **(gap)** not recorded: page.updated. [S1:4]

### Thu, Mar 25, 2027

- 9:10 AM Tomasz Wierzba: `GET /me`
- 9:26 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Would one provider cost less than two?" [S1:3]

### Fri, Mar 26, 2027

- 7:44 AM Nadine Aldous: `GET /me`
- 7:52 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:oneprov}/comments` "$64 a month would not make me move a thing. The two dashboards would. In January it took 40 minutes to learn whether Cloudflare or Cloud Run was the one fail..." [S1:5]

### Tue, Mar 30, 2027

- 8:12 AM Tomasz Wierzba: The day after Easter Monday, back from the long weekend in Krakow. `GET /me`
- 8:20 AM Tomasz Wierzba: He tries to set the three ways forward side by side, scored on cost and effort, the way he writes them for his other clients. `POST /t/{org}/projects/{project:main}/items` "Move delivery to Google Cloud, one name at a time" **(gap)** expected 201, got 403: Options are proposed by neon1. Add a request instead, and they'll come back as options.. [S1:3]
- 8:34 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:oneprov}/comments` "Three paths: stay on Business without Argo ($245.70), drop to Pro (about $61 but no written SLA), or move delivery to Google (about $182). About 40 hours at ..." (workaround) The options are typed into a comment because options are neon1's alone.. [S1:6]
- 8:58 AM Nadine Aldous: `GET /me`
- 9:06 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:oneprov}/comments` "Do it. The $2,800 buys me never spending 40 minutes again on whose fault an outage is, and the co-op's renewal wants a written uptime SLA by August. Dev and ..." [S1:5]
- 9:09 AM Nadine Aldous: The co-op's auditor will ask who decided this and when. She wants her approval on the plan with her name and today's date, not a comment she has to dig for. **(gap)** Let a free account's decision maker approve a plan with a typed name and the date, so the choice is on record: POST /t/{org}/projects/{pid}/items/{item}/approve.
- 9:20 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items` "The co-op's contract wants a written uptime SLA by August 1"
- 9:26 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items` "No cutover on a Friday or between 2:30 and 5:30 pm Central"
- 9:35 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items` "Dev, staging and production all served from Google Cloud" [S1:6]
- 9:48 AM Nadine Aldous: `PATCH /t/{org}/projects/{project:main}/items/{item:oneprov}`
- 9:55 AM Nadine Aldous: The page has no step for a plan she approved herself, so she moves the project to Execute and says why. `POST /t/{org}/projects/{project:main}/move` (workaround) Execute asks for an approved option, which only neon1 can write, so the reason is typed into the move..

### Wed, Mar 31, 2027

- 10:12 AM Corinne Fitch: Quarter-end. Corinne is closing March for the accountant's first-quarter estimate. `GET /me`
- 10:20 AM Corinne Fitch: `POST /t/{org}/projects/{project:main}/items/{item:cost}/comments` "March closes at $803.25: Cloudflare $572.10 and Google $231.15. The first quarter's infrastructure is $2,356.45 against $1,735.70 for the last quarter of 202..." [S1:10]
- 10:31 AM Corinne Fitch: The two vendors, the reseller, and the card statement each show a different date for the same charge. She wants one list: vendor, amount, due, paid or open, tied to the cost line. **(gap)** Let a free account keep vendor invoices against a project, with amount, due date, and paid or open, as neon1 does for its own: POST /t/{org}/projects/{pid}/invoices.

### Thu, Apr 1, 2027

- 8:02 AM Nadine Aldous: `GET /me`
- 11:10 AM Hye-jin Oh: The detailed billing export is switched on and shared with a Plover project. Hye-jin writes Nadine that the first full rows land overnight.

### Fri, Apr 2, 2027

- 9:10 AM Tomasz Wierzba: `GET /me`
- 9:22 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:gcpbill}/comments` "The export has rows now, per SKU. Only one line grew in a year: Cloud Logging went from $6.20 in October to $17.45 in February, because debug logging has bee..." [S1:10]
- 9:52 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Terraform state bucket and the plover-dev project" [S1:6]
- 10:10 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Global load balancer, CDN, and a managed certificate in dev" [S1:6]
- 10:19 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Cloud Armor policy in preview mode, dev only" [S1:8]
- 10:26 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Stop sending debug logs to Cloud Logging"
- 10:34 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Uptime checks and an alert that texts Nadine"
- 10:42 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Cloud Armor blocks real check-ins once it is enforcing" [S1:8]

### Tue, Apr 6, 2027

- 8:20 AM Tomasz Wierzba: `GET /me`
- 8:28 AM Tomasz Wierzba: The architecture picture Ilya left is a screenshot of a whiteboard. Tomasz redraws what runs today so everyone can point at the same boxes. `POST /t/{org}/docs` "plover-architecture-2027.png"
- 8:28 AM Tomasz Wierzba: `POST /t/{org}/docs/{doc:arch}/done?p={project:main}`
- 8:41 AM Tomasz Wierzba: The service definitions are YAML, so that is what he tries to upload. `POST /t/{org}/docs` "cloudrun-services.yaml" **(gap)** expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word, Excel, or PowerPoint files..
- 8:46 AM Tomasz Wierzba: `POST /t/{org}/docs` "cloudrun-services.txt" (workaround) The same file renamed to .txt, which makes the file's real type invisible to the person opening it..
- 8:46 AM Tomasz Wierzba: `POST /t/{org}/docs/{doc:svc}/done?p={project:main}`
- 8:58 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:allgcp}/comments` "The picture is today's setup, not the target. The service list is a .txt because the yaml bounced as a file type. The dev project and its state bucket are up..." [S1:6]

### Thu, Apr 8, 2027

- 7:41 AM Nadine Aldous: `GET /me`
- 7:49 AM Nadine Aldous: Spring break starts Monday. She puts the week on the calendar and says what Tomasz may and may not touch. `POST /t/{org}/events` "Nadine away: spring break, texts only"

### Mon, Apr 12, 2027

- 9:05 AM Tomasz Wierzba: Nadine is at the lake house, so he works down his own list and keeps to the note about production. `GET /me`
- 9:16 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Build staging from last night's scrubbed copy of production" [S1:6]
- 9:27 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Replay a week of real check-ins against staging"

### Thu, Apr 15, 2027

- 10:02 AM Corinne Fitch: `GET /me`
- 10:10 AM Corinne Fitch: `POST /t/{org}/projects/{project:main}/items/{item:cost}/comments` "Cloudflare's April invoice is $261.80 gross, less the $316.10 credit, so $54.30 in our favor that carries to May. Google was $236.40 with logging still high...." [S1:10]

### Mon, Apr 19, 2027

- 9:10 AM Tomasz Wierzba: `GET /me`
- 9:25 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:replay}/comments` "1.1 million requests replayed against staging, Armor in preview. 12 would-have-blocked, all scanners. The replay is request lines only because our logs don't..." [S1:8]

### Tue, Apr 20, 2027

- 8:14 AM Tomasz Wierzba: `GET /t/{org}/projects/{project:main}`
- 8:50 AM Tomasz Wierzba: `PATCH /t/{org}/projects/{project:main}/items/{item:rollback}` "Rehearsed on staging: pointed the name back at Cloudflare and the old Cloud Run URL answered in 70 seconds with the TTL at 60. Rollback is one record change." [S1:7]
- 9:02 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Cut over hooks, the Stripe and SMS webhook name" [S1:7]

### Thu, Apr 22, 2027

- 7:41 AM Nadine Aldous: `GET /me`
- 7:47 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:hooks}/comments` "Go whenever you're ready. I'm at my desk until 2:30 and my phone is on."
- 8:28 AM Tomasz Wierzba: `GET /me`
- 8:31 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:hooks}/comments` "The hooks record now points at the Google load balancer. The certificate is still provisioning, watching it." [S1:7]
- 8:41 AM Nadine Aldous: Her phone buzzes with the alert text Tomasz set up two weeks ago: the hooks check has failed twice in a row. `POST /t/{org}/projects/{project:main}/items/{item:hooks}/comments` "I just got the text that hooks is failing two checks in a row. Is that you?"
- 8:44 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:hooks}/comments` "Yes, mine. A Google-managed certificate only goes active once the name already points at the load balancer, and I put the DNS change first. Rolling back woul..."
- 9:31 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:hooks}/comments` "Certificate active at 14:12 UTC, 41 minutes after the switch. Stripe shows 9 failed deliveries, all retried and accepted by 14:25. Nothing was lost."
- 9:33 AM Tomasz Wierzba: `PATCH /t/{org}/projects/{project:main}/items/{item:hooks}`
- 9:48 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "hooks answered with no valid certificate for 41 minutes"
- 1:30 PM Nadine Aldous: `GET /me`
- 1:36 PM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:certinc}/comments` "Thank you for writing it up with the cause and the fix, and for telling me before I had to ask. I'll put the 0.7 hours in the downtime metric at month's end ..."

### Fri, Apr 23, 2027

- 8:15 AM Tomasz Wierzba: `GET /me`
- 8:30 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Cutting a name over: certificate first, DNS second"

### Fri, Apr 30, 2027

- 2:05 PM 1NEON: A week with no changes by anyone: Tomasz is deep in Terraform and Nadine is at recital weekend. The first check-in email goes to all three. `JOB quiet`

### Tue, May 4, 2027

- 8:10 AM Tomasz Wierzba: Monday was Constitution Day in Poland. He is back, and the quiet of the last week was his, not a stall. `GET /me`
- 8:24 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Cut over api, the name the tablets call" [S1:7]

### Wed, May 5, 2027

- 7:14 AM Nadine Aldous: `GET /me`
- 7:22 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:api}/comments` "Sorry the page went quiet on my side, the recitals ate April. The console shows the api certificate ACTIVE since 11:58 UTC. That was my gate, so go."
- 7:31 AM Tomasz Wierzba: `GET /me`
- 7:52 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:api}/comments` "api switched at 12:41 UTC. All three regions passed the first minute, and the 95th percentile on check-ins is 612 ms against 640 before. The old record is sa..." [S1:6]
- 7:53 AM Tomasz Wierzba: `PATCH /t/{org}/projects/{project:main}/items/{item:api}`

### Tue, May 11, 2027

- 8:20 AM Tomasz Wierzba: `GET /me`
- 8:34 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Cut over app, the name teachers open"
- 8:41 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Keep Cloudflare Business through the May 14 renewal"

### Wed, May 12, 2027

- 7:36 AM Nadine Aldous: `GET /me`
- 7:41 AM Nadine Aldous: A week's delay that costs $245.70 is exactly what she wants her initials beside, so she presses Approve. `POST /t/{org}/projects/{project:main}/items/{item:chg}/approve-change` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..

### Tue, May 18, 2027

- 7:31 AM Tomasz Wierzba: `GET /me`
- 7:40 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:app}/comments` "Certificate active at 12:20 UTC and Nadine texted her go. App switched at 12:33. Armor is enforcing from now, after three weeks in preview with nothing real ..." [S1:6]
- 7:41 AM Tomasz Wierzba: `PATCH /t/{org}/projects/{project:main}/items/{item:app}`
- 3:49 PM Dario Fenn: Dario Fenn writes Nadine's support address: at Harmony Lane, check-in fails for D'Arcy, O'Neil and two other children with an apostrophe in their name. The other 41 are fine.
- 4:02 PM Nadine Aldous: The support inbox pings her phone in the school pickup line. `GET /me`
- 4:06 PM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:app}/comments` "Harmony Lane can't check in any child with an apostrophe in their name, and I think it started around 3:15. Their director wrote at 3:49. Tomasz, can you loo..."
- 4:14 PM Tomasz Wierzba: Nadine's text reaches him at 11 at night in Krakow, and he opens the laptop. `GET /me`
- 5:05 PM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:app}/comments` "Armor's SQL injection rule matches the apostrophe in a JSON name. Staging never showed it because the replay had request lines and no bodies. I excluded that..." [S1:8]
- 5:12 PM Nadine Aldous: Tomasz says a second pair of eyes on the Armor rules would help. His colleague Ines knows them, and Nadine tries to add her to the page. `POST /t/{org}/members/invite` **(gap)** expected 201, got 403: A free account is full at 3 people. Deactivate someone to make room..

### Wed, May 19, 2027

- 8:05 AM Tomasz Wierzba: `GET /me`
- 8:12 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Armor rejected check-ins for names with an apostrophe, about 100 minutes" [S1:8]

### Wed, May 26, 2027

- 8:02 AM Tomasz Wierzba: `GET /me`
- 8:08 AM Tomasz Wierzba: Thursday is Corpus Christi and Friday is the bridge day, so he puts both on the calendar before he goes. `POST /t/{org}/events` "Tomasz out: holiday and bridge day"
- 8:20 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items/{item:armorinc}/comments` "A week of replay with real bodies from the scrubbed staging copy: the SQL injection rules matched names or notes on three paths, not one. Exclusions are on t..." [S1:8]

### Thu, Jun 3, 2027

- 10:05 AM Corinne Fitch: `GET /me`
- 10:14 AM Corinne Fitch: `POST /t/{org}/projects/{project:main}/items/{item:cost}/comments` "May closes at $530.00: Cloudflare $191.40 after the last of the credit, Google $338.60 with hooks and api already on the load balancer. From June, Google is ..." [S1:10]

### Thu, Jun 10, 2027

- 8:18 AM Tomasz Wierzba: `GET /me`
- 8:31 AM Tomasz Wierzba: `POST /t/{org}/projects/{project:main}/items` "Cloudflare moved to the Free plan, DNS only" [S1:5]

### Tue, Jun 22, 2027

- 7:44 AM Nadine Aldous: Corinne's June numbers are in. Nadine closes out the page before her Wednesday board call. `GET /me`
- 7:49 AM Nadine Aldous: `GET /t/{org}/projects/{project:main}`
- 7:57 AM Nadine Aldous: `PATCH /t/{org}/projects/{project:main}/items/{item:down}`
- 8:03 AM Nadine Aldous: `PATCH /t/{org}/projects/{project:main}/items/{item:cost}` [S1:10]
- 8:10 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:cost}/comments` "The story that sent me here claimed 65 percent. Ours is 48 against February, $791.00 down to a $409.80 forecast. $316.10 of the $381.20 saved was one toggle,..." [S1:9]
- 8:21 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/pages/main/sync` "Plover Street infrastructure: read me first February's Cloudflare invoice was $562.40. A year ago it was $241.00. Google Cloud has stayed between $210 and $2..." **(gap)** not recorded: page.updated.
- 8:34 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items` "Cloudflare, Google Cloud and the registrar are in Plover Street's name"
- 8:36 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/items/{item:acct}/accept` **(gap)** expected 200, got 403: That opens once we're working together. Email hello@neon1.tech, or keep adding your needs here..
- 8:44 AM Nadine Aldous: `POST /t/{org}/projects/{project:main}/move`
- 9:02 AM Nadine Aldous: The co-op's August audit will ask someone outside the team to read the Google setup. She starts a second project for that, with Tomasz's work as the thing to be read. `POST /t/{org}/projects` "An outside read of the Google Cloud setup before the August audit"
- 9:20 AM Nadine Aldous: `PUT /t/{org}/requests/assessment`
- 9:55 AM 1NEON: Thirty minutes after her last save, the scheduled pass sends neon1 what she wrote. `JOB requests`
- 10:02 AM Nadine Aldous: `POST /t/{org}/chat` "Pradeep, I sent the request for an outside read of our Google setup. Before the board call tomorrow I'd like to know roughly what it costs and how long it ta..."
- 7:21 PM Pradeep Tathineni: `GET /me`
- 7:27 PM Pradeep Tathineni: `POST /t/{org}/chat` "Read it, Nadine. A read of roles, backups, alerts and Armor on a setup this size is a few days of my time. I'll come back Thursday with one or two ways to do..."

### Wed, Jun 23, 2027

- 7:50 AM Nadine Aldous: She wants that price on the project, where she can approve it by name, not in a chat message she'll have to find in August. **(gap)** Let neon1 put a priced quote on a free account's project that its owner can read and approve in place: POST /t/{org}/projects/{pid}/quote/ with the same page a client sees.
