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
- 8:32 AM Pradeep Tathineni: `POST /orgs`
- 8:37 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 8:41 AM Pradeep Tathineni: Bev identifies Ryuk. Jo keeps incident records, personnel files, and card data with the response team. `POST /t/{org}/projects` [S1:2]
- 8:46 AM Jo Greer: `GET /me`
- 8:47 AM Jo Greer: `GET /t/{org}/projects/{project:yard}`
- 8:51 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items` [S1:3]
- 8:54 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:yard}/items/{item:ask}/comments` **(gap)** not recorded: item.viewed.
- 8:55 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items/{item:ask}/triage` [S1:2]
- 9:02 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` [S1:3]
- 9:11 AM Ian Vale: `GET /me`
- 9:12 AM Ian Vale: `GET /t/{org}/projects/{project:yard}/items/{item:paper}/comments`
- 9:15 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:paper}/comments` [S1:3]
- 9:19 AM Bev Ong: Bev orders 36 drives on Jo's account. Two rebuilds take priority so customers can collect orders. [S1:5]
- 9:24 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:yard}/items/{item:paper}`
- 9:29 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items`
- 9:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` [S1:3]
- 9:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/proposals`
- 9:47 AM Jo Greer: `GET /t/{org}/projects/{project:yard}`
- 9:52 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items/{item:both}/comments` [S1:5]
- 9:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items/{item:both}/comments`
- 9:57 AM Jo Greer: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 10:13 AM Jo Greer: `POST /t/{org}/agreement/sign`
- 10:16 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items/{item:both}/approve`
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/move`
- 10:27 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` [S1:4]
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items`

### Thu, Jun 3, 2027

- 8:38 AM Bev Ong: The order server and two rebuilt counters pass the crew's checks. Bev releases the restored April list to dispatch. [S1:4]
- 8:49 AM Ian Vale: `GET /me`
- 8:49 AM Ian Vale: `GET /t/{org}/projects/{project:yard}/items/{item:match}/comments`
- 8:52 AM Ian Vale: `PATCH /t/{org}/projects/{project:yard}/items/{item:match}`
- 9:41 AM Ian Vale: He strips names from the tally and keeps the originals at dispatch. `POST /t/{org}/docs`
- 9:41 AM Ian Vale: `PUT /dev-files/t%2F{org}%2F{project:yard}%2F{doc:count}%2Fyard-count.json`
- 9:41 AM Ian Vale: `POST /t/{org}/docs/{doc:count}/done?p={project:yard}`
- 9:44 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:match}/comments`
- 9:48 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:49 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:count}/download?p={project:yard}`
- 9:57 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` [S1:6]
- 10:05 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` [S1:3]

### Fri, Jun 4, 2027

- 9:17 AM Ian Vale: `GET /me`
- 9:18 AM Ian Vale: `GET /t/{org}/projects/{project:yard}`
- 9:23 AM Ian Vale: Sales confirms two deliveries and one cancellation by phone. `PATCH /t/{org}/projects/{project:yard}/items/{item:match}`
- 9:39 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:restore}/comments` [S1:3]
- 9:42 AM Ian Vale: `PATCH /t/{org}/projects/{project:yard}/items/{item:restore}`
- 9:45 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:45 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:yard}` **(gap)** not recorded: project.viewed.
- 9:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/move`
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items`
- 10:27 AM Jo Greer: `GET /me`
- 10:28 AM Jo Greer: `GET /t/{org}/projects/{project:yard}/items/{item:delay}/comments`
- 10:32 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items/{item:delay}/comments` [S1:6]
- 10:34 AM Jo Greer: `POST /t/{org}/projects/{project:yard}/items/{item:delay}/approve-change`

### Mon, Jun 7, 2027

- 10:12 AM Ian Vale: Normal shipping resumes a week after the lockout. Ian and the duty lead repeat the drill after the first trucks leave. `GET /me` [S1:6]
- 10:13 AM Ian Vale: `GET /t/{org}/projects/{project:yard}/items/{item:restore}/comments`
- 10:15 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:restore}/comments`
- 10:17 AM Ian Vale: `PATCH /t/{org}/projects/{project:yard}/items/{item:restore}`

### Tue, Jun 8, 2027

- 9:06 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:06 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:yard}` **(gap)** not recorded: project.viewed.
- 9:09 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:yard}/items/{item:delay}`
- 9:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:yard}/items/{item:ask}`
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/move`
- 9:22 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` [S1:3]
- 9:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items` [S1:2]
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:yard}/items`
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
- 9:18 AM Ian Vale: `POST /t/{org}/projects/{project:yard}/items/{item:care}/comments`
- 9:27 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:28 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:yard}/contract` **(gap)** not recorded: page.viewed.
- 9:32 AM Pradeep Tathineni: Jo leaves sales in charge of mail inquiries. The defect period ended July 8 with no open corrections. `POST /t/{org}/projects/{project:yard}/move`
