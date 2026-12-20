# NET-E06: Three hosting sites move from hand-typed switch configs to templates, drift checks and alerts, one site at a time

Copperline Hosting (34 staff, three sites: Raleigh NC, Ashburn VA, Charlotte NC), network systems, involved, full workflow, 2027-03-08 to 2027-12-10.

A Mac build-farm host in North Carolina runs 41 Nexus switches at three sites, every one configured by hand by a single network engineer. Pradeep scopes it free as a prospect, then proposes templates, a Git history and misconfiguration alerts, built Charlotte first, then Raleigh, then Ashburn. A pilot port-channel drop, three unlisted switches, a backordered spare and a mistyped PO slow it. Care covers the next quarter.

Replay: 350 events, 342 calls; 333 native, 5 workaround, 4 gap, 8 outside 1NEON; 14 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Engineer | super | lead_engineer | Works Copperline in early mornings and evenings around other clients, from a laptop. Takes every night change window, 10 pm to 2 am Eastern, from his desk with Luis on the phone and writes the day up the next morning. |
| Dana Whitcomb, VP, Infrastructure | admin | sponsor, decision_maker, signer | Eastern, 7 to 5. Phone-first, in Ashburn most Tuesdays and Wednesdays, reads 1NEON on her phone between meetings and answers in two lines. Out the week of Aug 9. |
| Luis Ferreira, Senior Network Engineer | editor | tech_contact, stakeholder | Eastern, 8 to 5 and on call nights. The only network engineer, has typed every switch config himself since 2019. Terse, gives device names and counts. Vacation Aug 9 to 20. |
| Keisha Morrow, Data Center Operations Lead | editor | stakeholder | Eastern, 6 to 2:30, on the Raleigh floor and in the Ashburn cage every other week. Reads comments on her phone at the loading dock and answers in full sentences. Stands in the cage or on the floor for night windows and takes the next morning off. |
| Walt Brenner, Controller | viewer | billing_contact | Eastern, 8 to 4:30. Pays on the 1st and 15th and nothing goes out without a PO number on it. |
| Ines Okoye, Director of Customer Success | editor | stakeholder | Eastern, 9 to 6. Owns the customer notices for every maintenance window and the end-of-month freeze. Wants dates and a sentence she can paste into a notice. |
| Grant Pellerin, Account Manager, Tidewater Network Supply | outside 1NEON | vendor | The reseller who sells Copperline its Cisco gear. Calls and emails, never signs in. |
| Pia Castellanos, Site Manager, Ashburn colocation | outside 1NEON | landlord | Runs the building where Copperline rents the Ashburn cage. Escort and cage-access requests go through her by email, five working days ahead. |

## Sources

- **S1** [Cisco, vendor case study](https://doc.irevops360.com/Documents/Case_Study_MacStadium.pdf) (large)
  1. "noting the company's eight colocation facilities in three countries"
  2. "We have about 650 Cisco Nexus 9000s total,"
  3. "MacStadium also deployed 68 Cisco UCS blade servers to boost data center performance"
  4. "working to simplify and streamline its data center Day 2 operations."
  5. "We use Cisco DCNM to automate and orchestrate our top of rack switches"
  6. "NAE provides alerts when problems or misconfigurations are detected in the network,"
  7. "with a historical view of what happened, where and when it happened, and how to resolve the issue."

## Log

### Mon, Mar 8, 2027

- 9:10 AM Dana Whitcomb: Dana has read how another hosting provider cut its day-to-day network work down. She fills in neon1's sign-up form from her desk at the Raleigh data center before the Monday staff call. `POST /auth/signup` "Dana Whitcomb" [S1:4]
- 9:21 AM Dana Whitcomb: `GET /me`
- 9:34 AM Dana Whitcomb: `POST /t/{org}/projects` "Switch configs that live in one engineer's head"
- 9:52 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items` "Every top-of-rack switch is typed in by hand and nobody else could rebuild one" [S1:5]
- 10:03 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I don't want a new network. I want to sleep through Luis's vacation. He is the only person who knows why port 41 on the second Raleigh spine is configured th..."
- 10:15 AM Dana Whitcomb: `POST /t/{org}/docs` "switch-and-rack-list-2027.xlsx" [S1:2]
- 10:15 AM Dana Whitcomb: `POST /t/{org}/docs/{doc:list}/done?p={project:main}`
- 4:48 PM Pradeep Tathineni: `GET /me`
- 4:52 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 5:18 PM Pradeep Tathineni: `POST /t/{org}/chat` "Dana, Pradeep at neon1. The page is free while we find out whether I fit: three people, 50 items, 10 files. Can I get 40 minutes with you and Luis tomorrow? ..."

### Tue, Mar 9, 2027

- 10:00 AM Pradeep Tathineni: Pradeep, Dana and Luis talk for 45 minutes. Raleigh holds 18 racks, Ashburn 11 in a rented cage, Charlotte 6. Luis keeps backups in a folder on his laptop and by hand when he remembers. [S1:1]
- 11:20 AM Dana Whitcomb: `POST /t/{org}/members/invite`
- 4:34 PM Luis Ferreira: Luis opens the invite from the Raleigh NOC desk after a carrier ticket closes. `GET /me`
- 4:39 PM Luis Ferreira: `GET /t/{org}/projects/{project:main}/items/{item:ask}/comments`
- 4:52 PM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Fair summary. 41 switches, I know every one by hostname. The January one was a 410 where I meant 401 on a leaf in cage row C. I caught it by eye, 40 minutes ..."

### Wed, Mar 10, 2027

- 7:30 AM Keisha Morrow: Keisha opens the invite on her phone at the Raleigh loading dock after the 7 am rack delivery. `GET /me`
- 7:41 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "From the floor side: when a switch is swapped I get a sticky note from Luis with the port map and I tape it inside the rack door. If the note is wrong we fin..."
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How does a switch get its config today, and who finds out when it is wrong?" [S1:4]
- 5:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raleigh: 20 switches in 18 racks, two spines and 16 leaves, plus the management pair" [S1:1]
- 5:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn: 14 switches in a rented 11-rack cage" [S1:1]
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Charlotte: seven switches in six racks, the newest site" [S1:1]
- 5:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Twelve UCS blades in two chassis at Raleigh that run the customer portal and our own tools" [S1:3]
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Last configuration backup of every switch, in any format you have"

### Thu, Mar 11, 2027

- 8:25 AM Luis Ferreira: `GET /me`
- 8:41 AM Luis Ferreira: `POST /t/{org}/docs` "running-configs-jan-2027.txt"
- 8:41 AM Luis Ferreira: `POST /t/{org}/docs/{doc:cfgs}/done?p={project:main}`
- 8:52 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:freq1}/comments` "That is the January pull of 34 of 41. Charlotte's seven are from last June and I never took Ashburn's management switch. Ashburn leaf 07 changed after the zi..."

### Fri, Mar 12, 2027

- 11:05 AM Keisha Morrow: `GET /me`
- 11:14 AM Keisha Morrow: `POST /t/{org}/docs` "raleigh-row-c-rack-door-notes.jpg"
- 11:14 AM Keisha Morrow: `POST /t/{org}/docs/{doc:notes}/done?p={project:main}`
- 11:22 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:disc1}/comments` "This is what taped inside a rack door looks like. Row C has eleven of these and two of them disagree with what the switch says when I look at the port lights."

### Mon, Mar 15, 2027

- 5:10 PM Pradeep Tathineni: `GET /me`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What do the 34 backups say that the switch list does not?" [S1:5]

### Tue, Mar 16, 2027

- 9:12 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "The shared VLANs are real and I know them. 112 is Marlow Labs in Raleigh and a different tenant in Charlotte, they never touch. I would not rename them in th..."
- 6:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Agreed, Luis. VLAN numbers stay as they are and the templates will take the site as an input. Can you tell me which two leaves you would never push a change ..."

### Wed, Mar 17, 2027

- 9:03 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:disc2}/comments` "Raleigh leaf 09 because of the old image and ral-spine-02 because of port 41. Everything else I would let a script touch if I can see a diff first."
- 6:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Switches whose current config is stored somewhere other than the switch" [S1:7]
- 6:51 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Minutes from a bad config being pushed to someone on our side knowing" [S1:6]

### Thu, Mar 18, 2027

- 10:00 AM Dana Whitcomb: `GET /me`
- 10:03 AM Dana Whitcomb: `GET /t/{org}/projects/{project:main}`
- 10:12 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:m2}/comments` "Forty minutes is what hurt. If we could tell in five, I would honestly stop caring that the config is ugly."

### Fri, Mar 19, 2027

- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Mar 22, 2027

- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every change shows the exact difference before it is applied, and can be undone in five minutes" [S1:6]
- 9:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "VLAN numbers and port-channel names stay exactly as they are"
- 9:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No changes in the last three days of any month or in the week a customer has a launch"
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn visits need an escort booked five working days ahead through the building's site manager"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One engineer holds every reason a port is set the way it is" [S1:7]
- 9:51 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A pushed template drops a port-channel on a vPC pair" [S1:6]
- 10:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The switch list may not be complete"
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two images are too old to roll back with a single command"

### Tue, Mar 23, 2027

- 9:30 AM Keisha Morrow: `GET /me`
- 9:35 AM Keisha Morrow: `GET /t/{org}/projects/{project:main}`
- 9:44 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:risk3}/comments` "I will walk the Ashburn cage the next time I am there, which is April 6 and 7. Ask Pia for an extra half hour and I will put a label on every switch that is ..."

### Wed, Mar 24, 2027

- 5:15 PM Pradeep Tathineni: `GET /me`
- 5:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Mar 25, 2027

- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: Templates, a Git history and drift alerts, built one site at a time, fixed at $58,000" [S1:5]
- 5:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: A Cisco fabric controller and its assurance add-on at all three sites" [S1:5]
- 6:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Nightly config backups into Git and nothing else, $9,400"

### Fri, Mar 26, 2027

- 9:48 AM Luis Ferreira: `GET /me`
- 9:50 AM Luis Ferreira: `GET /t/{org}/projects/{project:main}`
- 9:55 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I can live with A as long as the diff screen is mine to approve. I do not want anything pushing itself overnight, even if the check says it is a one-line cha..." [S1:5]

### Mon, Mar 29, 2027

- 10:20 AM Dana Whitcomb: `GET /me`
- 10:23 AM Dana Whitcomb: `GET /t/{org}/projects/{project:main}/items/{item:optb}/comments`
- 10:31 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Our reseller says B is the Cisco way and what the big providers use. Why would I pay you to tell me not to take it?"
- 6:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Because it is built for a provider with hundreds of switches and a team to run it. At 41 switches and one engineer the controller becomes the second thing Lu..." [S1:2]

### Tue, Mar 30, 2027

- 10:05 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "That is a straight answer. What does A cost me outside your $58,000?"
- 6:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "One spare Nexus leaf to practice on, about $9,800 from Grant, which you buy and keep as a real spare afterwards. The check and the history run on a small vir..."

### Wed, Mar 31, 2027

- 11:30 AM Grant Pellerin: Grant emails Dana a quote for a spare 93180YC-FX with optics at $9,640 and says about three weeks to ship from the distributor.

### Thu, Apr 1, 2027

- 9:10 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:risk4}/comments` "Leaf 09 is on 9.3(5) and I do not trust a config replace on it when it is half of a vPC pair. I would upgrade it first in a quiet window, not try."
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:risk4}/comments` "Understood. I will not push a template to leaf 09 or Ashburn leaf 03 until they are on the same release as the rest. If that turns out to be more than those ..."

### Fri, Apr 2, 2027

- 8:20 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Can the templates also give me the port map I tape inside the rack door? If a person can read it at the rack it beats a diff nobody on the floor looks at."
- 1:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Yes. Each leaf's template produces a one-page port map from the same data that builds the config, so the page and the switch cannot disagree. You print it, I..."

### Mon, Apr 5, 2027

- 9:40 AM Pia Castellanos: Pia replies to Keisha's escort request: she is out of the building until April 19 and nobody else can sign cage entries, so the earliest visit is April 20.
- 10:50 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:risk3}/comments` "Pia is out until the 19th and nobody covers her. The cage walk moves to April 20 and 21. Sorry, I tried the building's front desk too."

### Tue, Apr 6, 2027

- 8:40 AM Pradeep Tathineni: `GET /me`
- 8:48 AM Pradeep Tathineni: Dana wants her controller and customer success director to read the price before she signs. A free page holds three people, so Pradeep moves the page to a client's. `POST /prospects/{org}/promote`
- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals` [S1:5]
- 2:20 PM Dana Whitcomb: `POST /t/{org}/members/invite`

### Wed, Apr 7, 2027

- 9:05 AM Ines Okoye: Ines opens the invite at her desk after the customer-status call. `GET /me`
- 9:12 AM Ines Okoye: `GET /t/{org}/projects/{project:main}`
- 9:20 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:con1}/comments` "The freeze is right but I need windows ten working days ahead, not five, so the notice can go to 60 customers. Anything earlier than that and I am asking cus..."
- 12:40 PM Walt Brenner: `GET /me`
- 12:47 PM Walt Brenner: `GET /t/{org}/projects/{project:main}/items/{item:opta}/comments`
- 12:55 PM Walt Brenner: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Walt, accounting. When is the deposit due and what are the other four bills? I need a PO before I can pay any of it."
- 6:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Deposit is $11,600 on signing. Then $9,500 after Charlotte, $16,500 after Raleigh, $12,900 after Ashburn, and $7,500 after the alerts are live and the handov..." [S1:5]

### Thu, Apr 8, 2027

- 11:05 AM Walt Brenner: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "PO CH-27-0114 covers the $58,000. If a change order comes up, it needs its own PO number before I pay that part. Our run closes the 13th and the 27th for pay..."
- 11:48 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Luis approves every diff, Ines gets ten working days, and the freeze stays. Those are my three conditions and I am fine writing them in."

### Fri, Apr 9, 2027

- 9:30 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Can I see the five windows on one calendar once they are set? I would rather put them on the status page myself than have someone relay them."
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Yes. Each site has its own window on the project calendar with the freeze dates beside it, and you get the next one as a sentence you can paste. I will move ..."

### Mon, Apr 12, 2027

- 10:10 AM Dana Whitcomb: `PATCH /t/{org}/projects/{project:main}`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Apr 13, 2027

- 9:00 AM Dana Whitcomb: `GET /me`
- 9:04 AM Dana Whitcomb: `GET /t/{org}/projects/{project:main}`
- 9:09 AM Dana Whitcomb: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 9:21 AM Dana Whitcomb: `POST /t/{org}/agreement/sign`
- 9:27 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 5:45 PM Pradeep Tathineni: `GET /me`
- 5:52 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 6:05 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 6:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`

### Wed, Apr 14, 2027

- 10:20 AM Walt Brenner: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Deposit invoice has the PO on it. April's run already closed yesterday, so it goes out May 1."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Apr 15, 2027

- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Baseline and history"
- 9:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Charlotte pilot"
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Raleigh"
- 9:17 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Ashburn"
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Drift checks and alerts"
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Handover and care"
- 9:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "History: every switch's config stored and annotated" [S1:7]
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Charlotte: templates in use, diff and rollback proven"
- 9:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Raleigh: twenty switches on templates, blade uplinks included"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Ashburn: the cage on templates, one image across the fabric"
- 10:04 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Alerts: drift and bad config raised within five minutes" [S1:6]
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Handover: runbooks, a rebuild by Keisha and an owner for every alert"
- 10:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Charlotte"
- 10:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Raleigh"
- 10:24 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Ashburn"
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Alerts"
- 10:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Window"
- 10:41 AM Pradeep Tathineni: `POST /t/{org}/events` "Tuesday check-in: Pradeep, Dana and Luis, 25 minutes"
- 10:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Stand up the history repository and check runner on a VM on the portal blades"
- 11:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pull a fresh running config from every switch and compare to January"
- 11:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Order one spare 93180YC-FX leaf for the lab and as a real spare"
- 11:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walk the Ashburn cage with an escort and match every powered switch to the list"
- 11:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 11:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`
- 11:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Kickoff: parts, deliverables, labels, the Tuesday call and the first four tasks"

### Fri, Apr 16, 2027

- 9:05 AM Luis Ferreira: `GET /me`
- 9:08 AM Luis Ferreira: `GET /t/{org}/projects/{project:main}/items/{item:t2}/comments`
- 9:12 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Read-only account is on all 41 switches as pull-svc, no config rights. Allowed from the portal VM's address only. Charlotte's seven took a second try, their ..."
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 10:40 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Ordered through Grant on PO CH-27-0121. He says three weeks from the distributor, so around May 7."
- 5:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`

### Sun, Apr 18, 2027

- 8:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 8:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t1}/comments` "The history repository and the check runner are up on a 2-core VM on blade 3. Nothing on it can write to a switch, only read. The first full pull runs after ..."

### Tue, Apr 20, 2027

- 10:10 AM Pia Castellanos: Pia is back and signs Keisha in at the Ashburn front desk, then walks the cage with her for two hours with a clipboard.

### Wed, Apr 21, 2027

- 11:35 AM Keisha Morrow: `GET /me`
- 11:38 AM Keisha Morrow: `GET /t/{org}/projects/{project:main}/items/{item:t4}/comments`
- 11:42 AM Keisha Morrow: `POST /t/{org}/docs` "ashburn-cage-row-f-unlabeled-switches.jpg" [S1:1]
- 11:42 AM Keisha Morrow: `POST /t/{org}/docs/{doc:rowf}/done?p={project:main}`
- 11:50 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "Three Nexus 3048s in row F that are on no list. All powered, all with a link light, all patched into the same management switch as the others. Pia says the p..."
- 6:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t4}/comments` "The pull confirms them: all three answer on the management network and still carry the previous tenant's SNMP community string. That is a hole as well as a m..."
- 6:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bring the three unlisted Ashburn switches in and close the old tenant's SNMP string"

### Thu, Apr 22, 2027

- 10:05 AM Dana Whitcomb: `GET /me`
- 10:08 AM Dana Whitcomb: `GET /t/{org}/projects/{project:main}/items/{item:co1}/comments`
- 10:12 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:co1}/comments` "Do those old switches carry anyone's traffic? If a customer is on them I need to tell Ines before we touch the community string."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:co1}/comments` "No customer traffic. They only forward management VLAN frames, which is why nobody noticed them. Changing the community string breaks nothing on your side, a..."

### Fri, Apr 23, 2027

- 10:30 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:co1}/approve-change`
- 11:10 AM Walt Brenner: `POST /t/{org}/projects/{project:main}/items/{item:co1}/comments` "Change order PO is CH-27-0129 for $2,350. I will put it with the next bill it can ride on."
- 5:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:aashburn}` "Ashburn: 17 switches in a rented 11-rack cage, three found on April 21"
- 5:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cage walk follow-up: pulled the three new switches and traced their uplinks"

### Tue, Apr 27, 2027

- 8:50 AM Luis Ferreira: `GET /me`
- 9:05 AM Luis Ferreira: `POST /t/{org}/docs` "why-this-port-is-set-this-way.txt" [S1:7]
- 9:05 AM Luis Ferreira: `POST /t/{org}/docs/{doc:why}/done?p={project:main}`
- 9:12 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:risk1}/comments` "63 ports with a reason beside them, starting with ral-spine-02 port 41, which exists because of a customer who left in 2022 and is still trunked for them. I ..."

### Wed, Apr 28, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:risk1}/comments` "Thank you, that file is the most useful thing in the repository so far. I put each note beside its port in the stored config, so it stays with the device, no..."

### Fri, Apr 30, 2027

- 5:40 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`
- 5:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:7]
- 6:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "First full pull of 44 switches into history, diff against January, annotated ports"

### Mon, May 3, 2027

- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Tue, May 4, 2027

- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Charlotte window one: first pushes, Wednesday May 19, 10 pm to 2 am"
- 10:25 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "Notice went to the three Charlotte customers at 10:30 today, 11 working days ahead. Two of them asked if their build farm will see a blip. Tell me honestly w..."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "Say that each pair is changed one side at a time and that traffic should stay up, but that a link can flap for a few seconds on a pair. If it runs longer tha..."

### Wed, May 5, 2027

- 4:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Charlotte templates: seven switches, site data file and the port-map page"

### Fri, May 7, 2027

- 10:10 AM Grant Pellerin: Grant calls Dana: the distributor backordered the 93180YC-FX and the new date is the week of June 14, six weeks, not three.
- 12:30 PM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Grant says the spare is now mid June. I can cancel and go to another reseller but they quote the same distributor. Tell me if that changes your plan."
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Charlotte will be tried only on virtual switches until the spare arrives"
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "Keep the order. I would rather start Charlotte on the virtual copy with the extra check than wait six weeks, and the real switch still earns its place for Ra..."

### Mon, May 10, 2027

- 9:00 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:risk5}/comments` "I accept starting without the real switch. Charlotte is the site I can lose a bad hour on, so do it there."
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Render the Charlotte templates and compare each result to its stored config" [S1:5]

### Wed, May 12, 2027

- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t5}/comments` "Six of seven render with no difference. clt-leaf-03 differs on three lines: an MTU of 9216 on four ports and a description string. I need to know whether tho..."

### Thu, May 13, 2027

- 9:10 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:t5}/comments` "On purpose. Jumbo frames for the storage customer in rack C-4 on ports 11 to 14. The description is just wrong, it still says the old customer."
- 5:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t5}/comments` "The MTU goes into the site data as a per-port setting, not into the template. The description is fixed to match what is plugged in and Luis will confirm it o..."
- 6:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Render and compare Charlotte, per-port data for the storage rack"

### Fri, May 14, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "History is done: 44 switches stored, 63 odd ports explained, three switches added"
- 4:48 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/deliverables/{deliverable:d0}`

### Wed, May 19, 2027

- 10:34 PM Pradeep Tathineni: Wednesday night window one. Pradeep is at his desk with Luis on the phone from the Raleigh NOC. Each push shows its diff on Luis's screen first. `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "Side A of pair 1 and pair 2 pushed and verified, diffs approved by Luis, no flap. clt-spine-01 done. Starting the leaf pair clt-leaf-03 and 04, side A at 10:34." [S1:5]
- 10:38 PM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:w1}/comments` "po14 to rack C-4 is down on both 03 and 04, customer monitors are red. Rolling back 03 to the checkpoint now."
- 10:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The uplink to the storage customer's rack was down four minutes after the leaf 03 push"
- 11:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Cause: the template put the vPC keepalive in the default VRF, and on that one pair Luis had put it in the management VRF. The virtual lab doesn't see the rea..." [S1:6]

### Thu, May 20, 2027

- 9:10 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Quincy Storage opened a ticket at 10:39 and again at 10:44. I told them it was part of the announced work and that it was four minutes. They accepted it, but..."
- 9:35 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I should have said the keepalive on that pair is the first thing I check. It is in my head and not in any note. That is the whole point of this job and I wal..."
- 10:20 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Four minutes on the smallest site, caught and undone by the process we are paying for. I am more worried about a Raleigh pair than I am about this one. What ..."
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "A check before every push that compares keepalive VRF, port-channel members and vPC IDs against the live pair, and I stop if one differs. I will redo Charlot..." [S1:7]

### Fri, May 21, 2027

- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Before any push, vPC keepalive VRF, port-channel members and vPC IDs must match the live pair" [S1:6]
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Charlotte window one: pushes, rollback, write-up for Dana and Ines"

### Mon, May 24, 2027

- 8:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`

### Tue, Jun 1, 2027

- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Charlotte window two: the pairs redone with the pre-push check, Wednesday June 16"
- 10:40 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:w2}/comments` "Notice goes out today, ten working days ahead exactly. Quincy Storage wants a person's name and a mobile number this time, not a status page."

### Wed, Jun 2, 2027

- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w2}/comments` "Give them Luis's mobile and mine. I stay on the line for the whole window and Luis calls them himself if the keepalive check stops us."

### Tue, Jun 8, 2027

- 9:00 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:req3}/comments` "Tested the check on the virtual pair with the keepalive VRF mismatched on purpose. It stopped before the push and said exactly which line. I would have caugh..."
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pre-push check: keepalive VRF, port-channel members, vPC IDs, with the mismatch tests"

### Thu, Jun 10, 2027

- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raleigh templates: twenty switches rendered against their stored configs" [S1:5]

### Wed, Jun 16, 2027

- 10:05 PM Pradeep Tathineni: Window two, Wednesday night. Same phone line as in May. Quincy Storage's on-call engineer is on the line with Luis for the leaf pair this time. `POST /t/{org}/projects/{project:main}/items/{item:w2}/comments` "Rollback tried on pair 1 and back in 48 seconds. The check ran before every push and passed. Starting clt-leaf-03 and 04 now with Quincy's engineer listening."
- 10:52 PM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:w2}/comments` "po14 stayed up through both sides. Not a single flap on rack C-4. Quincy's guy says thanks and hung up."
- 11:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:w2}/comments` "All seven Charlotte switches are now generated from templates and match their stored configs. The last diff was saved with Luis's approval beside it. Closing..."

### Thu, Jun 17, 2027

- 8:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w1}`
- 8:46 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:w2}`
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Charlotte is on templates, after one four-minute mistake in May"
- 12:05 PM Keisha Morrow: `GET /me`
- 12:12 PM Keisha Morrow: Grant's delivery driver backs up to the Raleigh dock at 11 am with one box on a pallet. Keisha signs for it and checks the serial against the quote. `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "The spare leaf is here, serial matches the PO, optics included. It is racked in the lab cage and powered up on the console. I left the plastic on it until Pr..."
- 12:20 PM Keisha Morrow: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Charlotte window two, the redo and the closing notes"

### Mon, Jun 21, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) One invoice carries two PO numbers, one per line, and 1NEON has a single note field.
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Tue, Jun 22, 2027

- 10:10 AM Walt Brenner: `POST /t/{org}/projects/{project:main}/items/{item:co1}/comments` "Walt here. The Charlotte bill carries both POs, this change order's CH-27-0129 for $2,350 as well as the main one. It missed the June 15 run, so it pays July..."
- 12:30 PM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:t6}/comments` "Luis found an old leaf in the back closet, ral-leaf-17 from 2019 that never got scrapped. With the spare that makes a real vPC pair in the lab. I cabled the ..."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t6}/comments` "That changes things. From here every Raleigh pair is tried on real hardware before its window. I will run the check against the lab pair tomorrow and put the..."

### Fri, Jun 25, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t6}/comments` "Rendered all twenty. Differences: ral-leaf-05 has a hand-typed QoS policy on two ports, ral-leaf-12 is missing a banner, and the two management switches use ..."

### Mon, Jun 28, 2027

- 8:50 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:t6}/comments` "QoS on leaf-05 is for the video customer in row B and stays. Banner and NTP are my mistakes, fix them in the template. I would rather the repository be right..."

### Tue, Jun 29, 2027

- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raleigh window one: leaves 01 to 08, rows A and B, Wednesday July 14" (workaround) Window dates are tasks; the freeze of June 28 to 30 was only kept by hand.

### Tue, Jul 6, 2027

- 10:15 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:rw1}/comments` "Notice went to 28 customers in rows A and B yesterday, which was a holiday, so I hope they read it today. Two of them have launches the week of the 12th and ..."
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rw1}/comments` "If the launches are on the 13th and 15th I would rather not touch their pairs on the 14th either. Which leaves are theirs? I can take those pairs to window t..."

### Wed, Jul 7, 2027

- 9:30 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:rw1}/comments` "Leaves 07 and 08, both on the same pair. Everything else in A and B is fine."

### Thu, Jul 15, 2027

- 1:10 AM Pradeep Tathineni: Window one at Raleigh. Pradeep is on the console from his desk, Luis in the NOC and Keisha on the floor with a flashlight and the printed port maps. `POST /t/{org}/projects/{project:main}/items/{item:rw1}/comments` "Pairs 1, 2 and 3 are done, six leaves, every diff approved by Luis, check passed each time, no flaps. Leaves 07 and 08 left alone for the launch week." [S1:5]
- 1:25 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:rw1}/comments` "Port map for leaf 04 says port 33 is a customer uplink and the door note says it is a spare. The switch agrees with the port map. I am replacing the note and..."
- 8:55 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rw1}`
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raleigh window one: six leaves, checks, Keisha's port-map findings"

### Mon, Jul 19, 2027

- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raleigh window two: leaves 07, 08 and 10 to 16, Wednesday July 21"

### Thu, Jul 22, 2027

- 1:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rw2}/comments` "Seven leaves done in four pairs, no flaps. Leaf 16's peer link flapped for 9 seconds on side A and recovered by itself, which the check had said was within i..." [S1:6]
- 9:25 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:rw2}/comments` "The nine seconds is the cable. I swapped the DAC on leaf 16 this morning, same failure on the old one under the microscope. Not a config issue."
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rw2}`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which Ashburn switches can take a rollback checkpoint at all?" [S1:4]
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Upgrade eleven Ashburn switches and Raleigh leaf 09 to the release the other 30 run"
- 5:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "Dana, this is the one I warned about in April. It is $4,800 for eleven switches and every upgrade is one the new process would need anyway. The alternative i..."

### Fri, Jul 23, 2027

- 9:15 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "Can you do it for a flat price rather than hours? And does Ines have to tell customers a firmware upgrade is happening or is it covered by the normal notice?"
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "It is a flat $4,800, and the notice is the same one as any window since every switch reboots. If a switch needs more than one try I eat the extra windows."

### Mon, Jul 26, 2027

- 10:20 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:co2}/approve-change`

### Tue, Jul 27, 2027

- 11:00 AM Walt Brenner: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "PO for the upgrade is CH-27-0188 at $4,800. It does not cover the three extra Ashburn visits if the building bills for escorts, and I would like to know befo..."
- 1:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raleigh window three: the blade uplinks and leaf 09, Wednesday July 28"
- 2:30 PM Keisha Morrow: Keisha texts Pradeep and Luis from home: a fever since the morning, a doctor's note for three days. Nobody else on the floor can read the blade port-channels against the plugs.
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rw3}/comments` "Keisha is out sick through Friday and the blade uplinks are the one window that needs a person at the rack, so tomorrow's window is off. I am moving it to We..."
- 5:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rw3}` "Raleigh window three: the blade uplinks and leaf 09, Wednesday August 4"

### Wed, Jul 28, 2027

- 9:15 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:rw3}/comments` "I have to send a correction because the portal notice already named tomorrow. New notice says August 4 and that Copperline's own portal will be briefly unava..."
- 4:05 PM Pradeep Tathineni: On the last working day of the month Pradeep reconciles the bank statement against what he has billed. `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`

### Mon, Aug 2, 2027

- 8:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raleigh window four: spines 01 and 02, Thursday August 5"

### Tue, Aug 3, 2027

- 9:10 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:rw4}/comments` "I will be in the NOC both nights. I leave Monday and my phone is off until the 23rd, so if spine 02 goes wrong, it goes wrong with me present or it waits."

### Thu, Aug 5, 2027

- 12:50 AM Pradeep Tathineni: Wednesday night at Raleigh: Keisha is back and standing at the blade chassis with the port-channel list. Pradeep and Luis are on the call. `POST /t/{org}/projects/{project:main}/items/{item:rw3}/comments` "Both chassis uplinks done, one pair side at a time, and Keisha confirmed every blade port against its plug. Portal, billing sync and DNS stayed answering. Le..."
- 8:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rw3}`

### Fri, Aug 6, 2027

- 1:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rw4}/comments` "Spine 01 and spine 02 are both on templates. Port 41 on spine 02 is now in the site data as a named override with Luis's note beside it. Diff approved by Lui..." [S1:5]
- 9:00 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:rw4}/comments` "I checked the 2022 customer on port 41. They left, but the cross-connect is still billed monthly because nobody cancelled it. Finance will pull it."
- 9:12 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rw4}`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raleigh is finished: twenty switches on templates, port 41 explained at last"
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Raleigh windows three and four: blade uplinks, leaf 09 upgrade and both spines"

### Mon, Aug 9, 2027

- 8:40 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) The invoice is drafted from typed lines; nothing ties it to the Raleigh part or the deliverable it bills.
- 8:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`

### Wed, Aug 11, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn upgrade window one: spines and leaves 01 to 05, Wednesday August 25"
- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn upgrade window two: leaves 06 to 11, Wednesday September 1"

### Thu, Aug 12, 2027

- 8:20 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:aw1}/comments` "Escort request for August 25 sent to Pia today, nine working days ahead. She will want my name and Pradeep's on the building's list for remote access too."

### Mon, Aug 16, 2027

- 8:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/payments`

### Tue, Aug 17, 2027

- 10:30 AM Pia Castellanos: Pia confirms the August 25 and September 1 escorts and adds that night escorts after 8 pm carry a $380 charge per visit that the building bills Copperline directly.
- 12:10 PM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:aw1}/comments` "Both escorts are confirmed. Pia says each night visit is $380 billed straight to us, so that is $760 for the two upgrade windows. Tell Walt before it arrives."

### Wed, Aug 25, 2027

- 5:15 PM Luis Ferreira: `GET /me`
- 5:20 PM Luis Ferreira: `GET /t/{org}/projects/{project:main}/items/{item:aw1}/comments`
- 10:50 PM Pradeep Tathineni: Ashburn, 10:50 pm. Keisha is in the cage with Pia's escort badge, Luis is back from vacation on the phone, and Pradeep is on the console. The first spine reloads onto the new image. `POST /t/{org}/projects/{project:main}/items/{item:aw1}/comments` "Spine 01 reloaded onto 10.2(3) and is not coming back. Console shows bootflash full and a loop. Spine 02 is carrying everything, which is what the pair is fo..." [S1:6]

### Thu, Aug 26, 2027

- 7:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn spine 01 would not boot the new image: bootflash was full of old crash files"
- 9:20 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Those dumps are from the January mistake, I never cleaned them. I should have looked at free space before we went. The pre-check does not read bootflash, add..."
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Added. The check now refuses an upgrade when free bootflash is under twice the image size, on every switch. The five leaves and the rest of the plan go in th..."
- 10:30 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Ines, nothing to tell customers on this one. Good that the pair did what a pair is for. Pradeep, I read your updates on my phone and they are the ones I forw..."
- 10:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:aw1}`
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn window one: spine 01 boot loop, recovery and incident write-up"

### Fri, Aug 27, 2027

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aw2}/comments` "Window two now has to finish what window one did not: spine 01 on a clean bootflash, spine 02, and leaves 01 to 05. Leaves 06 to 11 become their own window, ..."
- 8:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:aw2}` "Ashburn upgrade window two: both spines and leaves 01 to 05, Wednesday September 1"

### Tue, Aug 31, 2027

- 3:40 PM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:aw2}/comments` "Month-end at Raleigh has eaten the week, three customer installs plus inventory. I will send Pia the next escort request tomorrow morning."

### Thu, Sep 2, 2027

- 1:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aw2}/comments` "Spine 01 booted on the cleared bootflash in six minutes. Spine 02 and leaves 01 to 05 followed, one side of each pair at a time, check passed on every one. D..." [S1:6]
- 8:30 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:aw2}`
- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn upgrade window three: leaves 06 to 11, Wednesday September 8"
- 9:55 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:aw3}/comments` "Escort request for the 8th went to Pia just now. I know it is inside the five days, I missed the cutoff by one working day with the holiday."
- 10:40 AM Pia Castellanos: Pia answers Keisha: the request is four working days out, a tenant has the freight elevator on the 9th and 10th, and the next escort she can sign is Wednesday September 15.
- 11:10 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:aw3}/comments` "Pia cannot do the 8th. The earliest is the 15th. That one is on me, Dana, and I have put the three escorts after it in the calendar today."
- 5:30 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:aw3}` "Ashburn upgrade window three: leaves 06 to 11, Wednesday September 15"

### Fri, Sep 3, 2027

- 9:20 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:aw3}/comments` "Corrected notice goes today for the 15th. Two customers in rows E and F asked if they can be moved off that night entirely and I said I would ask."
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aw3}/comments` "I cannot move a single leaf off the pair without touching the other half, Ines. Tell them traffic stays up on the second leaf and the risk is the same as Cha..."
- 5:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn template window one: leaves 01 to 11 on templates, Wednesday September 22"
- 5:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn template window two: spines and the four management switches, Thursday September 23"

### Wed, Sep 8, 2027

- 9:10 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:aw4}/comments` "Checked the Ashburn site data against my notes. VLAN 118 on leaves 04 and 05 is a customer who moved racks in March and never got updated in anything. The sw..."

### Thu, Sep 9, 2027

- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aw4}/comments` "Rendered all eleven leaves. Ashburn leaf 07 differs by the change Luis made after the January zip, which the new pull has, so it matches now. The other ten m..."

### Fri, Sep 10, 2027

- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn templates and site data, rendered and compared across all 17 switches"

### Thu, Sep 16, 2027

- 1:20 AM Pradeep Tathineni: Ashburn on the 15th. Keisha is in the cage again with the escort, Luis on the phone from the Raleigh NOC, and the last six leaves go onto the new image one pair at a time. `POST /t/{org}/projects/{project:main}/items/{item:aw3}/comments` "Leaves 06 to 11 are on 10.2(3). Leaf 09 took 22 minutes to boot and I waited rather than reload it. Every checkpoint is saved and every pair is whole." [S1:4]
- 8:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:aw3}`

### Thu, Sep 23, 2027

- 12:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aw4}/comments` "All eleven Ashburn leaves are on templates. Five pairs and one single went through with the check passing every time. Finished at 12:50 am, no flaps, no aler..."
- 8:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:aw4}`

### Fri, Sep 24, 2027

- 12:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:aw5}/comments` "Both spines and the original management switch are on templates. The three row F switches are on their own template and the old SNMP string is gone from all ..." [S1:5]
- 8:45 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:aw5}`
- 9:00 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn is finished: seventeen switches on one image and on templates"
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Ashburn windows two to five: pushes, the upgrade night and the row F switches"
- 10:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) Two POs on one invoice again, and the change order is billed as a typed line with no link back to the approved change.
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/issue`

### Tue, Sep 28, 2027

- 11:20 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/dispute`
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "Walt, the $4,800 is right: your July 27 comment says $4,800 and so does my invoice. Your payables entry says $4,000, so correct that line and I will leave th..."

### Fri, Oct 1, 2027

- 8:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/payments`

### Mon, Oct 4, 2027

- 8:50 AM Pradeep Tathineni: `GET /me`
- 9:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nightly drift check on all 44 switches, with an alert into team chat" [S1:6]
- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Send alerts to the on-call tool as well as chat, with acknowledgment and escalation" [S1:6]

### Tue, Oct 5, 2027

- 10:00 AM Dana Whitcomb: `GET /me`
- 10:08 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:co3}/comments` "Who gets paged first, Luis or whoever is on call that week? I do not want him paged for every drift when he is on a plane."
- 5:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:co3}/comments` "Whoever the on-call schedule says, Luis only if he is on it. A drift on a customer-facing port pages. A changed description or banner goes to chat in the mor..."

### Wed, Oct 6, 2027

- 9:45 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/items/{item:co3}/approve-change`

### Thu, Oct 7, 2027

- 10:20 AM Ines Okoye: `POST /t/{org}/projects/{project:main}/items/{item:al1}/comments` "Can the alert text name the customer racks on that switch? When it says ral-leaf-12 I have to open a spreadsheet to know who to call."
- 5:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:al1}/comments` "Yes, it is already in the site data from the port maps, so the alert will list the rack and the customer name beside each affected port. You review the first..."

### Wed, Oct 13, 2027

- 8:40 AM Pradeep Tathineni: Between midnight and 5 am Keisha's overnight swap of a failing optic in Raleigh row D shows up as fourteen drift alerts in the team chat, then on Luis's phone after the on-call hook went live. `POST /t/{org}/projects/{project:main}/items` "One optic swap in the night produced fourteen drift pages"
- 9:05 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "I would rather be paged for the right thing fourteen times than miss one, but this was the wrong thing fourteen times. Make it say a person did it so I can g..."
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "Two changes: a repeat of the same drift is one alert, not one per five minutes, and a port change by a named person in the hour before the check is marked as..."
- 10:48 AM Keisha Morrow: `POST /t/{org}/projects/{project:main}/items/{item:inc3}/comments` "I am sorry about Luis's night. I did log the swap, but in my own notebook. I will post in the chat before I touch a port from now on."

### Thu, Oct 14, 2027

- 10:15 AM Walt Brenner: `POST /t/{org}/projects/{project:main}/items/{item:co2}/comments` "The PO line for the upgrade is corrected to $4,800, so the held part is clear to pay. The October run already closed, so I am sending it with the first Novem..."
- 1:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/dispute/resolve`

### Tue, Oct 19, 2027

- 10:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:al1}/comments` "Charlotte drill: Luis added a description line to clt-leaf-02 from the console at 10:21 pm. The chat alert named the switch, the line and Luis's login at 10:..." [S1:7]

### Wed, Oct 20, 2027

- 10:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:al1}/comments` "Raleigh drill: a changed trunk VLAN on ral-leaf-05 at 10:30 pm. Chat at 10:34 and the page to Keisha's phone at 10:34, acknowledged at 10:36. Four minutes to..." [S1:6]

### Thu, Oct 21, 2027

- 10:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:al1}/comments` "Ashburn drill: a deliberate keepalive VRF change on one leaf at 10:20 pm, reversed at 10:28. Page at 10:24, named the pair and Quincy's rack. Four minutes ag..." [S1:6]

### Fri, Oct 22, 2027

- 8:50 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}` [S1:7]
- 8:58 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}`
- 9:10 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:al1}`
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Alert rules, the on-call hook, the optic-swap fix and three drills"

### Mon, Oct 25, 2027

- 8:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Oct 26, 2027

- 9:05 AM Luis Ferreira: `GET /me`
- 9:10 AM Luis Ferreira: `GET /t/{org}/projects/{project:main}`
- 9:20 AM Luis Ferreira: `POST /t/{org}/docs` "ashburn-escort-list-with-badge-numbers.xlsx"
- 9:20 AM Luis Ferreira: `POST /t/{org}/docs/{doc:wrong}/done?p={project:main}`
- 9:31 AM Luis Ferreira: `DELETE /t/{org}/docs/{doc:wrong}?p={project:main}`
- 9:38 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:al1}/comments` "Wrong file, that was the building's escort list with the guards' badge numbers. I deleted it. The runbook I meant to send is the escort-booking page, which h..."

### Wed, Oct 27, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook: pull, render, diff and push one switch, with the checks and the rollback" [S1:4]
- 9:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Runbook: rebuild a dead switch from history, and book an Ashburn escort"
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who owns which alert, what pages, and what waits for morning"

### Tue, Nov 2, 2027

- 10:10 AM Keisha Morrow: Keisha rebuilds ral-leaf-17, the lab leaf, from the stored config on her own while Pradeep watches from his desk. It takes her 52 minutes with the runbook open on the console cart. `POST /t/{org}/projects/{project:main}/items/{item:h2}/comments` "Rebuilt the lab leaf from nothing in 52 minutes, port map reprinted, on my own. Two steps in the runbook assumed I knew the console speed, so I added it to t..." [S1:4]

### Wed, Nov 3, 2027

- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Luis and Keisha run a change from the repository without me, start to finish" [S1:4]
- 9:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Nov 4, 2027

- 9:50 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover` [S1:4]
- 10:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices` (workaround) The final bill's balance is worked out by hand from four earlier invoices and typed in.
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Mon, Nov 8, 2027

- 9:25 AM Dana Whitcomb: `GET /me`
- 9:30 AM Dana Whitcomb: `GET /t/{org}/projects/{project:main}/items/{item:h3}/comments`
- 9:41 AM Dana Whitcomb: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:7]

### Tue, Nov 9, 2027

- 8:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 8:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Care plan: four hours a month for template changes, alert tuning and the port 41 cleanup"
- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/issue`

### Mon, Nov 15, 2027

- 8:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments` [S1:3]
- 8:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p3}/payments`

### Wed, Dec 1, 2027

- 9:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care}/payments`

### Thu, Dec 2, 2027

- 11:20 AM Luis Ferreira: `POST /t/{org}/projects/{project:main}/items/{item:care1}/comments` "First care question: Ashburn has two new customer racks arriving the 13th and I want them in the site data before the switches get cabled. I did the Raleigh ..."
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care1}/comments` "Send me the rack numbers and VLANs and I will review the diff before the 13th. That is an hour against the four, and the Raleigh one you did alone is exactly..."

### Mon, Dec 6, 2027

- 9:00 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What it took to move three sites off hand-typed configs, and what slipped" [S1:1]

### Fri, Dec 10, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
