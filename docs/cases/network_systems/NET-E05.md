# NET-E05: A regional hosting provider replaces hand-typed switch configuration with a controlled fabric in two data centers

Alder Mill Hosting (22 staff, about 380 business customers, 2 data centers), network systems, involved, established workflow, 2027-01-20 to 2027-07-16.

A Wisconsin hosting provider has outgrown a network its one network engineer types in by hand, and new customers wait three weeks. Pradeep designs a spine-and-leaf fabric under a controller, builds a lab, and moves both data centers in nightly windows with the systems administrator at the keyboard. A missed customer router, a late shipment and a purchase-order snag slow it, and the network ends documented and runnable by two people.

Replay: 280 events, 273 calls. 269 native, 1 workaround, 4 gap, 6 outside 1NEON. 9 access events missing.

Access records: 1. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Marguerite Oyelaran, Co-founder and chief executive | admin | sponsor, decision_maker | Central, 7:30 to 6, often traveling. Answers from her phone in two lines, wants dollars and a sentence she can repeat to the board. |
| Tobias Reinholt, Network lead | editor | tech_contact, stakeholder | Central, 7 to 4, on call nights and weekends. Types lowercase and technical, defensive about his hand-built network, takes his first week off in two years in March. |
| Anjali Sundaram, Customer support lead | editor | stakeholder | Central, 8 to 5. Speaks for 380 customers, gives counts and names, writes the 14-day notices by hand. |
| Cal Pruitt, Systems administrator | editor | stakeholder, operator | Central, 9 to 5:30, in the cage on window nights. Careful, asks before touching anything, writes what he did step by step. |
| Ruth Danforth, Finance and contracts manager | viewer | billing_contact | Central, 8 to 4:30. Accounts payable runs Fridays at noon and nothing is paid without the right PO number printed on it. |
| Wes Okonkwo, Account manager, Northgate Network Partners | outside 1NEON | vendor, advisor | Alder Mill's trusted reseller and advisor. Calls and emails Marguerite and Pradeep, never signs in. |
| Bo Heitmann, Remote-hands technician, Badger Exchange | outside 1NEON | vendor, field_technician | Colocation desk, 6 am to 3 pm and on call for booked windows. Badges people in, receives pallets, texts photos, never signs in. |
| Pradeep Tathineni | super | lead_engineer |  |

## Sources

- **S1** [Juniper Networks, vendor case study](https://www.juniper.net/content/dam/www/assets/case-studies/us/en/2024/bizway-case-study.pdf) (large)
  1. "hundreds of small and medium-sized businesses"
  2. "outgrew its original network"
  3. "Configuring new devices was slow and error-prone"
  4. "adding new customers was making the network more complex"
  5. "trusted IT advisor and Juniper partner, Fusix Networks"
  6. "Automated operations and centralized documentation have made the network more reliable and easier to manage."
  7. "without needing the expertise of senior engineers"
  8. "Juniper QFX5120 switches act as the spine with Juniper EX4650 switches deployed as leafs."
  9. "redesigned its two data centers"
  10. "new customers can be up and running in days instead of weeks."

## Log

### Wed, Jan 20, 2027

- 8:36 AM Wes Okonkwo: Wes Okonkwo, Alder Mill's account manager at Northgate Network Partners, tells Marguerite after Tuesday's call that she needs an independent engineer, not only a quote. He gives her Pradeep's address. [S1:5]
- 2:44 PM Pradeep Tathineni: Marguerite's email arrives: 380 customers, two data centers, a network her only network engineer built by hand, and a month in which it went down twice. `GET /me`
- 2:57 PM Pradeep Tathineni: `POST /orgs` "Alder Mill Hosting"
- 3:06 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 3:24 PM Pradeep Tathineni: `POST /t/{org}/projects` "Rebuild the network control of both data centers before the Milwaukee expansion" [S1:9]

### Thu, Jan 21, 2027

- 8:11 AM Marguerite Oyelaran: `GET /me`
- 8:19 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items` "Our network has outgrown how we run it, and a new customer waits almost three weeks to go live" [S1:1]
- 8:34 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Madison started as 40 customers on six switches and we kept adding racks to it. Tobias says we are nearly out of customer VLAN numbers, and I would like that..." [S1:2]
- 11:48 AM Tobias Reinholt: `GET /me`
- 12:03 PM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "18 switches, 2 sites, every config typed by me. the jan 12 outage was r14 getting vlan 2217 instead of 2271, found after 47 min by diffing two terminal windo..." [S1:3]
- 3:40 PM Anjali Sundaram: `GET /me`
- 3:55 PM Anjali Sundaram: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Fourteen customers have signed and are waiting; the oldest, Pellerin Orthodontics, signed December 29. Each one is a ticket to Tobias, who does them between ..." [S1:4]

### Fri, Jan 22, 2027

- 9:20 AM Cal Pruitt: `GET /me`
- 9:37 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I run the servers and the storage, and I can read a switch config but I've never been allowed to change one. If this is meant to let me turn up a customer my..." [S1:7]
- 4:31 PM Pradeep Tathineni: `GET /me`
- 4:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Thanks all. Tobias, please send the running configuration of every switch exactly as it is, without cleaning anything up first. Anjali, I would like the four..."

### Mon, Jan 25, 2027

- 2:08 PM Pradeep Tathineni: `GET /me`
- 2:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 2:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Running configuration of all 18 switches, as they are today"
- 2:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "How does a customer get from a signed order to a live port?"
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Which customer VLANs and subnets exist, and who owns each one?"

### Tue, Jan 26, 2027

- 10:12 AM Tobias Reinholt: `GET /me`
- 10:28 AM Tobias Reinholt: `POST /t/{org}/docs` "madison-running-configs-2027-01-26.zip"
- 10:28 AM Tobias Reinholt: `POST /t/{org}/docs/{doc:cfgm}/done?p={project:main}`
- 10:41 AM Tobias Reinholt: `POST /t/{org}/docs` "milwaukee-running-configs-2027-01-26.zip"
- 10:41 AM Tobias Reinholt: `POST /t/{org}/docs/{doc:cfgw}/done?p={project:main}`
- 10:53 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:fr1}/comments` "both zips are up. 12 madison, 6 milwaukee. two of the madison ones have a line at the top i did not write, someone added a banner in 2019 and i never found o..."
- 7:15 PM Pradeep Tathineni: `GET /me`
- 7:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:d2}/comments` "First pass through the 18 files. 2,411 customer VLANs are actually configured, 695 in the spreadsheet are not on any switch, and 9 VLAN numbers appear on two..." [S1:3]
- 7:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Read all 18 configurations and reconciled them with Tobias's VLAN spreadsheet"

### Thu, Jan 28, 2027

- 9:44 AM Anjali Sundaram: `GET /me`
- 10:05 AM Anjali Sundaram: `POST /t/{org}/projects/{project:main}/items/{item:d1}/comments` "Last three: Pellerin signed Dec 29 and went live Jan 21, Tideline Accounting signed Jan 6 and is still waiting, and Brandt Hardware needed a VLAN Tobias had ..." [S1:4]
- 10:21 AM Tobias Reinholt: `GET /t/{org}/projects/{project:main}`
- 10:39 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:d1}/comments` "the real steps: find a free vlan, pick a leaf pair with free ports, type the vlan on 4 switches, the svi and acl on the aggs, test from the aggs, then email ..."

### Fri, Jan 29, 2027

- 1:14 PM Pradeep Tathineni: `GET /me`
- 1:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Madison: 12 switches in three tiers, 2016 hardware, no longer sold" [S1:9]
- 1:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Milwaukee: 6 switches, a cage Alder Mill took in September" [S1:9]
- 1:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Where the configuration records live today" [S1:3]

### Mon, Feb 1, 2027

- 9:31 AM Marguerite Oyelaran: `GET /me`
- 9:44 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:a3}/comments` "I read that three times. Fifteen switches with no backup and one laptop is a story I can't tell the board as a plan. Are we fixing it or hoping Tobias stays?"
- 3:18 PM Pradeep Tathineni: `GET /me`
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:a3}/comments` "Fixing it, and not by blaming Tobias, who has kept 380 customers online alone for four years. I'll show three ways to fix it with prices on February 18 so yo..."
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Changes happen Tuesday and Thursday nights, 11 p.m. to 3 a.m. Central"
- 3:53 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "No changes in the last three business days of a month"
- 4:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A second person can turn up a customer from a template in one working day"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Every change is checked first and rolls itself back if nobody confirms it" [S1:3]

### Tue, Feb 2, 2027

- 8:05 AM Ruth Danforth: `GET /me`
- 8:22 AM Ruth Danforth: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "For the record, anything over $25,000 needs a PO signed by Marguerite, and anything over $100,000 in one purchase needs our board chair, Lorraine Voss, to si..."

### Thu, Feb 4, 2027

- 8:50 AM Bo Heitmann: Bo Heitmann at the Badger Exchange remote-hands desk badges Pradeep and Tobias into cage 14 and walks them along both rows before sunrise traffic picks up.
- 4:44 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:a1}/comments` "Walked cage 14 with Tobias and Bo. Two aggregation switches have their uplinks on tape-labelled cables nobody can trace by name, and row B's top-of-rack swit..."
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Madison cage walk with Tobias, photos of every switch and uplink"

### Tue, Feb 9, 2027

- 10:20 AM Tobias Reinholt: `GET /me`
- 10:41 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:d2}/comments` "fine, the 9 duplicates are real. they are customers i moved between rows in 2022 and gave the old vlan to someone new because the spreadsheet said it was fre..."
- 10:58 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:r1}/comments` "I'll say it once: a form that lets cal type a vlan is how we get another january 12. if the thing checks the change before it applies, i am for it. if it is ..." [S1:7]

### Wed, Feb 10, 2027

- 9:30 AM Pradeep Tathineni: `GET /me`
- 9:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "One person holds the network in his head, and he has not had a week off in two years"
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Nine VLAN numbers live on two pairs of switches, and a cutover can merge them"

### Thu, Feb 11, 2027

- 12:12 PM Wes Okonkwo: Wes sends Pradeep Northgate's quote for a spine-and-leaf fabric under a controller: QFX5120 spines, EX4650 leaves and three years of licenses. He says it is hardware only. [S1:8]
- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northgate quote Q-4471: 4 spine and 10 leaf switches, controller licenses for three years" [S1:8]

### Fri, Feb 12, 2027

- 8:14 AM Marguerite Oyelaran: `GET /me`
- 8:31 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:a4}/comments` "That's a number I need to see against what the old network costs us every year, not only against what it would cost to leave it. Can the options page show both?"
- 3:38 PM Pradeep Tathineni: `GET /me`
- 3:50 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:a4}/comments` "Yes. Each option will carry its fixed fee, what Alder Mill buys, and what it costs a year to run. For the old network I'll count the support contract renewal..."

### Tue, Feb 16, 2027

- 9:41 AM Pradeep Tathineni: `GET /me`
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Redesign both data centers as a spine-and-leaf fabric under one controller, and move every customer onto it" [S1:9]
- 10:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Keep the switches you have and put every configuration into scripts, templates and nightly checks"
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northgate runs the network for Alder Mill as a managed service" [S1:5]
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/docs` "alder-mill-options-comparison-v1.pdf"
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:cmp}/done?p={project:main}`

### Thu, Feb 18, 2027

- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`

### Fri, Feb 19, 2027

- 10:02 AM Ruth Danforth: `GET /me`
- 10:19 AM Ruth Danforth: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Does the $38,400 include anything Northgate bills us for? I need to know how many purchase orders there will be, because the controller license, the hardware..."

### Mon, Feb 22, 2027

- 8:40 AM Tobias Reinholt: `GET /me`
- 8:58 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "read a and b. a is the one i would want if i were not the one who has to learn it. my only ask is that the lab is in the cage, not at your place, so i can br..." [S1:6]
- 2:25 PM Pradeep Tathineni: `GET /me`
- 2:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Ruth, three vendors, three POs: Northgate for the hardware and licenses, Badger Exchange for remote hands, and neon1 for the fixed fee, which only needs one...."

### Tue, Feb 23, 2027

- 9:12 AM Anjali Sundaram: `GET /me`
- 9:30 AM Anjali Sundaram: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Customers are owed 14 days' written notice for any planned work that can drop their service, and we send those by hand. If each rack batch means 30 notices I..." [S1:10]

### Wed, Feb 24, 2027

- 5:48 PM Marguerite Oyelaran: `GET /me`
- 6:02 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Board meets tomorrow at noon and A is the one I'm taking. Lorraine will ask whether Northgate's number can be beaten, and I would like you to tell me honestl..."

### Thu, Feb 25, 2027

- 7:40 AM Pradeep Tathineni: `GET /me`
- 7:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I priced the same 14 switches from two other resellers on Tuesday: one is $3,100 lower without optics and one is $5,900 higher. Northgate's is fair, and what..."
- 12:52 PM Marguerite Oyelaran: The board meets for 40 minutes. Lorraine Voss, the chair, wants a second written quote and the controller license terms before she signs a purchase over $100,000.
- 3:12 PM Pradeep Tathineni: `GET /me`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting`

### Mon, Mar 1, 2027

- 9:22 AM Marguerite Oyelaran: `GET /me`
- 9:39 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Lorraine has Wes's second quote and the license terms, and she asked one more question: what happens to us if Northgate's controller company changes the pric..."
- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "At month 36 the licenses renew at whatever list price is then, so I have put a written renewal cap in the Northgate PO for Ruth to attach: no more than 8 per..."

### Tue, Mar 2, 2027

- 4:17 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Lorraine signed the hardware PO by email this afternoon with the 8 percent cap in it. Wes agreed to it in writing. I will sign yours tomorrow morning from th..."

### Wed, Mar 3, 2027

- 8:20 AM Pradeep Tathineni: `GET /me`
- 8:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/waiting/clear`
- 9:34 AM Marguerite Oyelaran: `GET /me`
- 9:39 AM Marguerite Oyelaran: `GET /t/{org}/agreement`
- 9:52 AM Marguerite Oyelaran: `POST /t/{org}/agreement/sign`
- 10:04 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve` **(gap)** no email to op.
- 10:12 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Signed. Ruth, please cut the PO for Pradeep today so the deposit is not waiting on a Friday run."
- 2:46 PM Pradeep Tathineni: `GET /me`
- 2:50 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 3:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Mar 4, 2027

- 9:50 AM Ruth Danforth: `GET /me`
- 10:03 AM Ruth Danforth: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Two orders are cut. AM-27-0213 is yours at $38,400, and AM-27-0214 is Northgate's at $148,600 with the renewal cap stapled to it. Accounts payable bounces an..."
- 3:07 PM Pradeep Tathineni: `GET /me`
- 3:15 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 3:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Design and lab"
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Madison fabric"
- 3:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Milwaukee fabric and handover"
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Centralized documentation: design record, templates, every switch's configuration, and a runbook Cal can follow" [S1:6]
- 4:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Both data centers on the new fabric, customers moved and the old switches retired" [S1:9]
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Change window"

### Fri, Mar 5, 2027

- 10:28 AM Tobias Reinholt: `GET /me`
- 10:44 AM Tobias Reinholt: `POST /t/{org}/events` "Tobias off, first full week in two years: not reachable"
- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the lab in cage 14: two spines, two leaves, the controller on Cal's host" [S1:9]
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Install the controller and give it a service account on the management VLAN"
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Bring the four lab switches under the controller and check firmware against what it supports"
- 3:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tsw}`
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Design the Madison and Milwaukee fabrics: addressing, rack types, customer networks"
- 4:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the customer turn-up template and the renumbering plan for the nine duplicate VLANs" [S1:3]
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Mon, Mar 15, 2027

- 10:40 AM Pradeep Tathineni: `GET /me`
- 10:52 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`
- 11:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Northgate Q-4471: 4 spines, 10 leaves, optics, cables, 3-year controller licenses"

### Tue, Mar 16, 2027

- 9:27 AM Wes Okonkwo: Wes tells Pradeep the lab pool units are still in another customer's cage and will ship March 18 instead of today. [S1:5]
- 3:02 PM Cal Pruitt: `GET /me`
- 3:19 PM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:tvm}/comments` "Controller VM is up on the storage host, 8 cores and 64 GB as asked. It takes a license file I don't have yet, so it's showing the evaluation banner and I ha..." [S1:7]
- 3:36 PM Cal Pruitt: `PATCH /t/{org}/projects/{project:main}/items/{item:tvm}`

### Tue, Mar 23, 2027

- 11:11 AM Cal Pruitt: `GET /me`
- 11:26 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:tsw}/comments` "The four lab switches came yesterday afternoon, four days late. The leaves are on 22.4 and the controller's compatibility list stops at 22.2, so it refuses t..."
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tsw}/comments` "Cal, thank you for stopping. Downgrade the two leaves to 22.2 tonight using the image Wes sent, one at a time, and write down the command you ran and what th..."
- 5:08 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:tlab}`
- 8:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Design record outline, address plan for both sites, controller compatibility check" [S1:9]

### Thu, Mar 25, 2027

- 10:35 AM Cal Pruitt: `POST /t/{org}/docs` "lab-downgrade-notes-2027-03-24.txt"
- 10:35 AM Cal Pruitt: `POST /t/{org}/docs/{doc:dg}/done?p={project:main}`
- 10:44 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:tsw}/comments` "Both leaves are on 22.2 and the controller sees all four switches. The second one took two tries: I pasted the image name with a space in it the first time a..."
- 10:52 AM Cal Pruitt: `PATCH /t/{org}/projects/{project:main}/items/{item:tsw}`

### Tue, Mar 30, 2027

- 10:20 AM Tobias Reinholt: `GET /me`
- 10:39 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:tdes}/comments` "back from the week off and the cage is fine, which is the first time anyone could say that. read the madison blueprint. you put the management network on its..." [S1:6]
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:48 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:tdes}/comments` "That is the right question and the blueprint doesn't answer it. The switches keep running their last configuration without the controller, and a console path..." [S1:3]

### Thu, Apr 1, 2027

- 11:03 AM Pradeep Tathineni: `POST /t/{org}/docs` "alder-mill-design-record-v1.pdf"
- 11:04 AM Pradeep Tathineni: `POST /t/{org}/docs/{doc:design}/done?p={project:main}`
- 11:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A console server in each row so a switch can be reached when the controller or the fabric is down"
- 6:12 PM Marguerite Oyelaran: `GET /me`
- 6:26 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 6:33 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Approved, from the airport in Denver. If that is what the 2 a.m. question costs, I wouldn't have wanted to skip it."

### Wed, Apr 7, 2027

- 4:08 PM Pradeep Tathineni: `GET /me`
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A bad change is stopped before it reaches a switch, and an unconfirmed one undoes itself" [S1:3]

### Thu, Apr 8, 2027

- 2:44 PM Cal Pruitt: `GET /me`
- 3:10 PM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:chk1}/comments` "First test: I put 10.44.0.0/16 on both leaves and the check refused it, naming the overlap. Second test: I left a good change unconfirmed, and 10 minutes lat..." [S1:7]
- 3:17 PM Cal Pruitt: `PATCH /t/{org}/projects/{project:main}/items/{item:chk1}`

### Fri, Apr 9, 2027

- 3:25 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Status, April 9: the lab works and Cal has run it alone"
- 3:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/issue`

### Mon, Apr 12, 2027

- 12:18 PM Bo Heitmann: Bo Heitmann signs for a pallet and eleven boxes at the Badger Exchange dock and carries them to cage 14 on a cart, then texts Cal a photo of the packing slip.

### Tue, Apr 13, 2027

- 9:05 AM Cal Pruitt: `GET /me`
- 9:21 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:p1}/comments` "Checked the boxes against the packing slip with Bo on the phone. Four spines and ten leaves are all there, but only 24 of the 32 optics, and the seven consol..."
- 9:49 AM Anjali Sundaram: `GET /me` [S1:10]
- 10:07 AM Anjali Sundaram: `POST /t/{org}/projects/{project:main}/items` "Send 14-day notices to the 12 pilot customers in row A and the nine customers being renumbered"
- 10:34 AM Anjali Sundaram: `PATCH /t/{org}/projects/{project:main}/items/{item:tnote}`
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:p1}`
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:p1}/comments` "The two boxes of wrong cables go back to Northgate on Wes's label. Eight optics short is fine for row A: the pilot needs 8 of the 24. Row B waits for the res..."

### Thu, Apr 15, 2027

- 1:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Pilot: row A, 12 customers, Tuesday April 27 window" [S1:4]
- 1:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Row B, 71 customers, Tuesday May 4 window"
- 1:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rows C and D, 164 customers including the nine renumbered, Thursday May 6 and Tuesday May 11"
- 1:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Row E, 72 customers, and the old switches retired, May 13 and May 18"
- 1:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`
- 2:12 PM Pradeep Tathineni: Tracking 380 customers through five rack batches needs a row per customer with a batch, a notice date, a window and a state. A plain item per customer is too heavy and a checklist cannot be filtered. **(gap)** Import a CSV of customers as lightweight sub-items of a batch task, each with a notice date, window and state, with a view that filters by batch and state.. [S1:1]

### Tue, Apr 20, 2027

- 2:40 PM Pradeep Tathineni: `GET /me`
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/events` "Change window, row A pilot: 11 p.m. to 3 a.m." (workaround) Each window is a single calendar event; the Tuesday and Thursday pattern, the notice date and the person on call have to be repeated in every one..

### Thu, Apr 22, 2027

- 10:26 AM Anjali Sundaram: `GET /me`
- 10:41 AM Anjali Sundaram: `POST /t/{org}/projects/{project:main}/items/{item:ttemp}/comments` "Seven of the nine renumbering customers said fine. Tideline Accounting won't accept a new subnet during tax season, and Garrity Law says their consultant has..."
- 2:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ttemp}/comments` "Understood. Tideline moves to row E on May 18, a month after tax day, and Garrity gets its own half hour on May 13 with their consultant on the line. I chang..."

### Fri, Apr 23, 2027

- 11:10 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p1}/payments`

### Wed, Apr 28, 2027

- 6:18 AM Cal Pruitt: `GET /me`
- 6:31 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rowa}/comments` "Eleven of the 12 customers were live by 1:10 and I applied every one myself. Hadley Dental dropped at 12:41 and came back at 12:47. I don't know what I did w..." [S1:7]
- 9:36 AM Tobias Reinholt: `GET /me`
- 9:52 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:rowa}/comments` "it was nothing cal did. hadley runs their own router and peers with us over bgp with a private asn, and the new leaf has no neighbor for it. the old agg did,..."
- 2:15 PM Pradeep Tathineni: `GET /me`
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hadley Dental offline six minutes in the row A pilot: their router's BGP peering was not in the template" [S1:4]
- 2:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Row A pilot window, Hadley neighbor fix, template and check rewritten to carry customer routers"
- 3:15 PM Marguerite Oyelaran: `GET /me`
- 3:29 PM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Anjali already called Hadley and credited their month. I'd rather you tell me about a missed neighbor on the morning it happens than have me hear it from a c..."

### Thu, Apr 29, 2027

- 8:44 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Coordinate nine customers' own routers: BGP and static routes agreed with each customer's IT contact before their rack moves"
- 10:12 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Wed, May 5, 2027

- 6:26 AM Cal Pruitt: `GET /me`
- 6:40 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rowb}/comments` "Row B's 71 customers are live and nobody dropped. I applied them in seven groups of ten or eleven, confirmed each group myself, and Pradeep only watched from..."
- 6:46 AM Cal Pruitt: `PATCH /t/{org}/projects/{project:main}/items/{item:rowb}`

### Wed, May 12, 2027

- 9:02 AM Tobias Reinholt: `GET /me`
- 9:20 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:rowcd}/comments` "c and d are done, 164 of 164. one customer's tech moved a patch cable in rack d9 monday afternoon, so port 14 was not where the sheet said, and i found it wi..."
- 9:31 AM Tobias Reinholt: `PATCH /t/{org}/projects/{project:main}/items/{item:rowcd}`

### Fri, May 14, 2027

- 8:10 AM Anjali Sundaram: `GET /me` [S1:10]
- 8:26 AM Anjali Sundaram: `POST /t/{org}/projects/{project:main}/items/{item:rowe}/comments` "Corbin Veterinary ordered Tuesday and Cal had them live Thursday afternoon, from the form, without Tobias. I told sales they can stop quoting three weeks to ..." [S1:10]

### Wed, May 19, 2027

- 2:34 PM Pradeep Tathineni: `GET /me`
- 2:47 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 2:55 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mdays}` [S1:10]
- 3:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:rowe}`
- 3:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Rows C to E windows, neighbor calls with nine customers' IT contacts, retire the old Madison switches"

### Thu, May 20, 2027

- 10:09 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 10:14 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/issue`

### Mon, May 24, 2027

- 10:18 AM Ruth Danforth: `GET /me`
- 10:33 AM Ruth Danforth: `POST /t/{org}/projects/{project:main}/items/{invoice:p2}/comments` "The $1,200 change was approved after PO AM-27-0213 was cut, so it needs its own number, AM-27-0262. Accounts payable will not pay one invoice against two ord..."
- 3:41 PM Pradeep Tathineni: `GET /me`
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2}/void`
- 4:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2b}/issue`

### Tue, May 25, 2027

- 3:35 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Milwaukee: 61 customers on two spines and four leaves, windows June 1, 3, 8 and 10" [S1:9]

### Wed, May 26, 2027

- 9:30 AM Tobias Reinholt: `GET /me`
- 9:49 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:mil}/comments` "kessler is the one i would have forgotten. their storage array wants a 9000 byte mtu end to end and i set it on one agg in milwaukee in 2024 by hand. the lab..."

### Wed, Jun 2, 2027

- 6:24 AM Cal Pruitt: `GET /me`
- 6:39 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:mil}/comments` "First Milwaukee window done: leaf 1 and 2, 22 customers, Kessler included with the new MTU field. Tomorrow's window is a problem for me because I woke up wit..."
- 8:15 AM Pradeep Tathineni: `GET /me`
- 8:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:mil}/comments` "Stay home, Cal. Tobias applies tomorrow's group from the form and I watch the checks on the controller. Anjali, the customers have their notice and nothing a..."

### Fri, Jun 4, 2027

- 10:03 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:mil}/comments` "did thursday's 18 customers myself from the template with pradeep on the phone. it showed me exactly what would change before i applied it, which is the part..." [S1:7]
- 11:20 AM Ruth Danforth: `POST /t/{org}/projects/{project:main}/items/{invoice:p2b}/comments` "Both PO numbers are on this one and it went onto the June 4 run. You should see it Monday."

### Mon, Jun 7, 2027

- 9:12 AM Pradeep Tathineni: `GET /me`
- 9:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:p2b}/payments`

### Tue, Jun 8, 2027

- 8:42 AM Tobias Reinholt: `GET /me`
- 8:58 AM Tobias Reinholt: `POST /t/{org}/projects/{project:main}/items/{item:mil}/comments` "the colo in milwaukee sent a power maintenance notice for the whole room tonight, 10 pm to 2 am, so tonight's window is off. i asked for thursday and anjali ..."
- 9:20 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mil}`

### Fri, Jun 11, 2027

- 8:35 AM Cal Pruitt: `GET /me` [S1:10]
- 8:51 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:mil}/comments` "Back since Friday. Last night's window went the way Madison did: leaf 3, 21 customers, all live, and I ran it myself with Tobias in the room reading the chec..." [S1:7]
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Mon, Jun 14, 2027

- 3:08 PM Pradeep Tathineni: `GET /me`
- 3:23 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Turn up a customer, retire a customer, add a rack, replace a failed switch, and read the nightly drift report" [S1:6]
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/docs` "alder-mill-design-record-and-runbook-v2.pdf" [S1:6]
- 3:41 PM Pradeep Tathineni: `POST /t/{org}/docs/{doc:rbk}/done?p={project:main}`

### Tue, Jun 15, 2027

- 1:45 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Cal and Tobias each turn up a customer and replace a failed leaf from the runbook, with Anjali reading the notice" [S1:7]
- 2:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Milwaukee windows, remote watching, runbook and training session in the cage"

### Wed, Jun 16, 2027

- 3:12 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 3:20 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:mback}` [S1:6]
- 3:38 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 3:43 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h1}` "The controller license is registered to Alder Mill Hosting under Marguerite's and Tobias's logins, and the Northgate hardware PO and warranty are in Ruth's f..."
- 3:52 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 3:56 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h2}` "Tobias and Cal hold admin logins on the controller and every switch, kept in Alder Mill's password manager with Marguerite as the break-glass holder."
- 4:07 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:11 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h3}` "The design record, the customer templates, each switch's configuration and the runbook are in Files and in Alder Mill's repository. Tobias and Cal walked bot..." [S1:6]
- 4:22 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h4}` "Cal, Tobias and Anjali practiced the runbook on June 15, and Cal has now turned up four real customers alone."
- 4:37 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h5}` "All twelve old switches in Madison and the six in Milwaukee are off and tagged for Northgate's trade-in. The VLAN spreadsheet is archived read-only, and Tobi..."
- 4:52 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:56 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:h6}` "My login stays as a named admin on the controller while the care plan runs. Either of you can remove it, and the runbook says how."

### Mon, Jun 21, 2027

- 2:44 PM Pradeep Tathineni: `GET /me`
- 2:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What worked, and what I would do differently"

### Tue, Jun 22, 2027

- 9:20 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 9:33 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover` [S1:6]

### Wed, Jun 23, 2027

- 9:48 AM Cal Pruitt: `GET /me`
- 10:06 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:rb}/comments` "I ran 'replace a failed switch' on the lab leaf from the page alone and it matched the screens, apart from step 6 where the button is called Re-provision, no..." [S1:7]

### Thu, Jun 24, 2027

- 9:12 AM Marguerite Oyelaran: `GET /me`
- 9:36 AM Marguerite Oyelaran: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:6]
- 2:50 PM Pradeep Tathineni: `GET /me`
- 3:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 3:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Fri, Jun 25, 2027

- 9:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 10:07 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Network care plan from July 1: monitoring, controller upgrades, and six hours a month"

### Thu, Jul 1, 2027

- 9:15 AM Pradeep Tathineni: `GET /me`
- 9:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 9:30 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care1}/issue`

### Thu, Jul 8, 2027

- 10:21 AM Cal Pruitt: `GET /me`
- 10:37 AM Cal Pruitt: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "This morning's drift report flagged Milwaukee leaf 3: one port's description differs from the record. Nobody changed anything, so I'm not sure whether to tru..." [S1:6]
- 2:24 PM Pradeep Tathineni: `GET /me`
- 2:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "Trust the report. Tobias typed a note on that port from the console on June 29 while he was tracing a loose cable and forgot to mention it. The switch was ri..."
- 2:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Drift on Milwaukee leaf 3 traced to a console edit, template line corrected, report rechecked"

### Mon, Jul 12, 2027

- 10:06 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Wed, Jul 14, 2027

- 10:30 AM Ruth Danforth: `GET /me`
- 10:44 AM Ruth Danforth: `POST /t/{org}/projects/{project:main}/items/{item:care}/comments` "July's care invoice is paid on today's run, PO AM-27-0301. Please put the same number on August's and I'll set it up as a standing order."

### Thu, Jul 15, 2027

- 3:10 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:care1}/payments`

### Fri, Jul 16, 2027

- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
