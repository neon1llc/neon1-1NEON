# SEC-E01: A nursery tests its first usable backup after a holiday lockout

Copper Fern Growers (46 staff at two yards), security readiness, simple, core workflow, 2027-05-31 to 2027-07-12.

A paid backup stopped running before ransomware hit both yards. A recovery crew rebuilt the servers. Pradeep helped dispatch prove which orders survived and test a fresh restore. A second yard missed the first alert. Both now get a daily check, and sales still has to chase the missing mail.

Replay: 83 events, 78 calls; 65 native, 0 workaround, 13 gap, 5 outside 1NEON; 9 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Jo Greer, Chief executive | admin | decision_maker, sponsor | West yard from 7 Pacific. Uses a clean tablet between trucks. Asks about orders and dollars. |
| Ian Vale, IT manager | editor | tech_contact | Only technician. Checks a loaner laptop at shift changes, gives counts and dates. |
| Bev Ong, Recovery crew chief | outside 1NEON | stakeholder | Reports by phone from the van when a bench clears. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons on laptop during the yard overlap. Writes test conditions. |

## Sources

- **S1** [Xantrion, nursery recovery case study](https://www.xantrion.com/case-study/plant-business-ransomware-recovery) (small)
  1. "a holiday weekend"
  2. "RYUK ransomware attack"
  3. "backups had also been discontinued"
  4. "several servers"
  5. "dozens of new hard drives"
  6. "limited operations for about a week"

## Log

### Mon, May 31, 2027

- 9:24 AM Jo Greer: Jo stops in on Memorial Day to plan deliveries. The files and applications won't open. She refuses the bitcoin demand and phones Ian. [S1:1]
- 10:43 AM Ian Vale: Both yards are down. The paid service retired the old client without upgrading either yard. Ian finds an April copy and gets no answer from holiday support. [S1:3]

### Tue, Jun 1, 2027

- 8:12 AM Bev Ong: Bev arrives within hours of Tuesday's call with three servers. Her crew owns containment and rebuilding. She asks Jo who will reconcile the recovered orders. [S1:4]
- 8:29 AM Pradeep Tathineni: Jo calls about a separate restore check before dispatch resumes. `GET /me` **(gap)** not recorded: member.signedin.
- 8:32 AM Pradeep Tathineni: `POST /orgs` "Copper Fern Growers"
- 8:37 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 8:41 AM Pradeep Tathineni: Bev identifies Ryuk. Jo keeps incident records, personnel files, and card data with the response team. `POST /t/{org}/projects` "Dispatch recovery check" [S1:2]
- 8:46 AM Jo Greer: `GET /me`
- 8:47 AM Jo Greer: `GET /t/{org}/projects/{project:yard}`
- 8:51 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items` "Can dispatch trust the April list?" [S1:3]
- 8:54 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:yard}/items/{item:ask}/comments` **(gap)** not recorded: item.viewed.
- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items/{item:ask}/triage` [S1:2]
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Which paper records cover the gap since April?" [S1:3]
- 9:11 AM Ian Vale: `GET /me`
- 9:12 AM Ian Vale: `GET /t/{org}/projects/{project:yard}/items/{item:paper}/comments`
- 9:15 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:paper}/comments` "Last readable batch ends April 29. Dispatch kept 38 signed slips since then. Mail orders have no paper until someone pulls stock." [S1:3]
- 9:19 AM Bev Ong: Bev orders 36 drives on Jo's account. Two rebuilds take priority so customers can collect orders. [S1:5]
- 9:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:yard}/items/{item:paper}`
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Check the paper cutoff only"
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Reconcile both yards and witness a new restore" [S1:3]
- 9:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/proposals`
- 9:47 AM Jo Greer: `GET /t/{org}/projects/{project:yard}`
- 9:52 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items/{item:both}/comments` "Bev has my purchase order for all 36 drives. Is $940 everything else on this page?" [S1:5]
- 9:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items/{item:both}/comments` "Yes. One bill at delivery covers both checks and the shift instructions."
- 9:57 AM Jo Greer: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:13 AM Jo Greer: `POST /t/{org}/agreement/sign`
- 10:16 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items/{item:both}/approve`
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/move`
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Match dispatch slips on the replacement server" [S1:4]
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "An emailed order may ship twice"

### Thu, Jun 3, 2027

- 8:38 AM Bev Ong: The order server and two rebuilt counters pass the crew's checks. Bev releases the restored April list to dispatch. [S1:4]
- 8:49 AM Ian Vale: `GET /me`
- 8:49 AM Ian Vale: `GET /t/{org}/projects/{project:yard}/items/{item:match}/comments`
- 8:52 AM Ian Vale: `PATCH /t/{org}/projects/{project:yard}/items/{item:match}`
- 9:41 AM Ian Vale: He strips names from the tally and keeps the originals at dispatch. `POST /t/{org}/docs` "yard-count.json"
- 9:41 AM Ian Vale: `PUT /dev-files/t%2F{org}%2F{project:yard}%2F{doc:count}%2Fyard-count.json`
- 9:41 AM Ian Vale: `POST /t/{org}/docs/{doc:count}/done?p={project:yard}`
- 9:44 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:match}/comments` "35 match a pickup or delivery entry. Three have smudged signatures. East has those pallets roped off."
- 9:48 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:49 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:count}/download?p={project:yard}`
- 9:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Pickup only until sales confirms the three holds" [S1:6]
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Restore an empty test ticket and simulate a missed copy at each yard" [S1:3]

### Fri, Jun 4, 2027

- 9:17 AM Ian Vale: `GET /me`
- 9:18 AM Ian Vale: `GET /t/{org}/projects/{project:yard}`
- 9:23 AM Ian Vale: Sales confirms two deliveries and one cancellation by phone. `PATCH /t/{org}/projects/{project:yard}/items/{item:match}`
- 9:39 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:restore}/comments` "Both test tickets opened during screen share. West got a warning in six minutes. East still points to the old mailbox." [S1:3]
- 9:42 AM Ian Vale: `PATCH /t/{org}/projects/{project:yard}/items/{item:restore}`
- 9:45 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:45 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:yard}` **(gap)** not recorded: project.viewed.
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/move`
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Repeat the alert with Monday's new duty lead"
- 10:27 AM Jo Greer: `GET /me`
- 10:28 AM Jo Greer: `GET /t/{org}/projects/{project:yard}/items/{item:delay}/comments`
- 10:32 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items/{item:delay}/comments` "We're already down over $200,000 in sales. Keep Monday pickups open while you test." [S1:6]
- 10:34 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items/{item:delay}/approve-change`

### Mon, Jun 7, 2027

- 10:12 AM Ian Vale: Normal shipping resumes a week after the lockout. Ian and the duty lead repeat the drill after the first trucks leave. `GET /me` [S1:6]
- 10:13 AM Ian Vale: `GET /t/{org}/projects/{project:yard}/items/{item:restore}/comments`
- 10:15 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:restore}/comments` "East acknowledged at 9:53, four minutes after West. Both leads read back today's ticket number from the restored sample."
- 10:17 AM Ian Vale: `PATCH /t/{org}/projects/{project:yard}/items/{item:restore}`

### Tue, Jun 8, 2027

- 9:06 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:06 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:yard}` **(gap)** not recorded: project.viewed.
- 9:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:yard}/items/{item:delay}`
- 9:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:yard}/items/{item:ask}`
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/move`
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Opening the yard" [S1:3]
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Ian checks Friday restores with Bev's managed desk" [S1:2]
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` "Have each lead locate the latest ticket and name the fallback contact"
- 9:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/invoices`
- 9:41 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/handover`
- 9:43 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/invoices/{bill:yard}/issue`

### Wed, Jun 9, 2027

- 8:21 AM Jo Greer: `GET /me`
- 8:22 AM Jo Greer: `GET /t/{org}/projects/{project:yard}`
- 8:29 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items/{item:key}/accept`
- 8:32 AM Jo Greer: `GET /t/{org}/projects/{project:yard}/items/{bill:yard}/comments` **(gap)** not recorded: invoice.opened.

### Fri, Jun 11, 2027

- 10:39 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:40 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:yard}` **(gap)** not recorded: invoice.opened.
- 10:45 AM Pradeep Tathineni: The mailed check arrives with the dispatch reference. `POST /t/{org}/projects/{project:yard}/invoices/{bill:yard}/payments`

### Mon, Jul 12, 2027

- 9:14 AM Ian Vale: `GET /me`
- 9:15 AM Ian Vale: `GET /t/{org}/projects/{project:yard}/contract`
- 9:18 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:care}/comments` "Four June and July drills before July 8. No failures. Sales still has two email inquiries to trace, both outside the slip batch."
- 9:27 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:28 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:yard}/contract` **(gap)** not recorded: page.viewed.
- 9:32 AM Pradeep Tathineni: Jo leaves sales in charge of mail inquiries. The defect period ended July 8 with no open corrections. `POST /t/{org}/projects/{project:yard}/move`
