# BLK-E01: Who fixed the thrift store drain last time?

Briar Patch Relief Exchange (6 paid staff and 34 volunteers across six divisions), blank, simple, core workflow, 2027-01-05 to 2027-10-26.

A thrift store leak sends two volunteers through three conflicting contractor lists. Briar Patch commissions a request form and a vendor history in its existing maintenance account. An old address sends the first alert to an empty office. After a routing fix and a volunteer drill, the director can trace 47 completed jobs back to their orders at the nine month review.

Replay: 86 events, 83 calls; 69 native, 0 workaround, 14 gap, 3 outside 1NEON; 10 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern weekdays on a laptop. Names the check and the person who can repeat it. |
| Jo Leland, Executive director | admin | decision_maker | Checks the office desktop after the morning pantry run. Holds checks for Friday. Writes in short decisions. |
| Vic Mori, Warehouse volunteer | editor | coordinator | Tuesday and Thursday mornings on a phone by the loading bay. Leads with the room or fixture. |
| Bea Niles, Volunteer bookkeeper | outside 1NEON | records | Checks paper receipts on Tuesdays. Calls from the sorting desk with dates. |

## Sources

- **S2** [FTMaintenance, case study](https://ftmaintenance.com/wp-content/uploads/2019/05/GHCCM-Case-Study.pdf) (small)
  1. "small paid staff"
  2. "outside contractors"
  3. "multiple lists"
  4. "scattered and incomplete"
  5. "designated email group"
  6. "work order history"
  7. "122 service requests"
  8. "66 work orders"
  9. "47 were completed"

## Log

### Tue, Jan 5, 2027

- 9:13 AM Bea Niles: Since the warehouse refit, Bea and Vic have handled repairs. Bea phones Jo about a wet storeroom floor. The last drain receipt has a date but no plumber's name. [S2:4]
- 11:36 AM Pradeep Tathineni: Jo asks for a place to compare the records after she calls a plumber. `GET /me`
- 11:37 AM Pradeep Tathineni: `POST /orgs`
- 11:40 AM Pradeep Tathineni: `POST /t/{org}/members/invite` [S2:1]
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects` [S2:6]
- 1:28 PM Jo Leland: `GET /me`
- 1:29 PM Jo Leland: `GET /t/{org}/projects/{project:p}`
- 1:34 PM Jo Leland: `POST /t/{org}/projects/{project:p}/items` [S2:3]

### Wed, Jan 6, 2027

- 9:19 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:19 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}` **(gap)** not recorded: project.viewed.
- 9:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items/{item:r}/triage` [S2:2]
- 9:31 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` [S2:4]

### Thu, Jan 7, 2027

- 8:55 AM Vic Mori: `GET /me`
- 8:56 AM Vic Mori: `GET /t/{org}/projects/{project:p}/items/{item:d}/comments`
- 9:02 AM Vic Mori: `POST /t/{org}/projects/{project:p}/items/{item:d}/comments` [S2:3]
- 9:16 AM Vic Mori: Vic exports just the unmatched receipt row from the shop ledger. `POST /t/{org}/docs` [S2:4]
- 9:16 AM Vic Mori: `PUT /dev-files/t%2F{org}%2F{project:p}%2F{doc:s}%2Fshop-slip.json`
- 9:16 AM Vic Mori: `POST /t/{org}/docs/{doc:s}/done?p={project:p}`
- 1:47 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 1:49 PM Pradeep Tathineni: `GET /t/{org}/docs/{doc:s}/download?p={project:p}`
- 1:57 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:p}/items/{item:d}` [S2:4]
- 2:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items`
- 2:22 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` [S2:5]
- 2:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/proposals`

### Mon, Jan 11, 2027

- 11:47 AM Jo Leland: Friday's produce delivery ran late. Jo finally gets the office to herself. `GET /me`
- 11:48 AM Jo Leland: `GET /t/{org}/projects/{project:p}`
- 11:54 AM Jo Leland: `POST /t/{org}/projects/{project:p}/items/{item:o}/comments` [S2:1]
- 11:55 AM Jo Leland: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 12:14 PM Jo Leland: `POST /t/{org}/agreement/sign`
- 12:18 PM Jo Leland: `POST /t/{org}/projects/{project:p}/items/{item:o}/approve`

### Tue, Jan 12, 2027

- 9:51 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:51 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}` **(gap)** not recorded: project.viewed.
- 9:54 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/move`
- 9:58 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` [S2:5]
- 10:28 AM Bea Niles: Bea finds a canceled check for the warehouse plumber. The date matches the refit, a different job from the drain repair. [S2:2]
- 10:35 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` [S2:6]
- 11:17 AM Pradeep Tathineni: The practice ticket appears in the queue. Neither reader gets mail. The group still points to the former warehouse office. `PATCH /t/{org}/projects/{project:p}/items/{item:mail}` [S2:5]
- 11:23 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items/{item:mail}/comments`
- 2:37 PM Jo Leland: `GET /me`
- 2:38 PM Jo Leland: `GET /t/{org}/projects/{project:p}/items/{item:mail}/comments`
- 2:54 PM Jo Leland: `POST /t/{org}/projects/{project:p}/items/{item:mail}/comments` [S2:5]
- 3:03 PM Jo Leland: `POST /t/{org}/projects/{project:p}/items`

### Thu, Jan 14, 2027

- 9:09 AM Vic Mori: `GET /me`
- 9:10 AM Vic Mori: `GET /t/{org}/projects/{project:p}/items/{item:mail}/comments`
- 9:18 AM Vic Mori: `POST /t/{org}/projects/{project:p}/items/{item:mail}/comments` [S2:5]
- 9:19 AM Vic Mori: `PATCH /t/{org}/projects/{project:p}/items/{item:mail}`
- 10:21 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:22 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}` **(gap)** not recorded: project.viewed.
- 10:26 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items/{item:c}/comments`
- 10:53 AM Pradeep Tathineni: Jo prints both sides at the pantry and reads back the prompts. `PATCH /t/{org}/projects/{project:p}/items/{item:c}`
- 11:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` [S2:6]

### Tue, Jan 19, 2027

- 8:47 AM Vic Mori: `GET /me`
- 8:48 AM Vic Mori: `GET /t/{org}/projects/{project:p}`
- 8:53 AM Vic Mori: `POST /t/{org}/projects/{project:p}/move`
- 9:22 AM Vic Mori: `POST /t/{org}/projects/{project:p}/items/{item:risk}/comments` [S2:6]
- 9:25 AM Vic Mori: `PATCH /t/{org}/projects/{project:p}/items/{item:risk}`

### Thu, Jan 21, 2027

- 10:31 AM Pradeep Tathineni: At the desk drill, Vic teaches a substitute how to enter a paper card. Jo removes the practice records. `GET /me` **(gap)** not recorded: member.signedin.
- 10:32 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}` **(gap)** not recorded: project.viewed.
- 10:36 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/move`
- 10:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` [S2:5]
- 10:43 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:p}/items/{item:r}`
- 10:45 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/handover`
- 10:49 AM Pradeep Tathineni: Pradeep checks the closing draft against the fixed price. `GET /t/{org}/projects/{project:p}` **(gap)** not recorded: invoice.opened.
- 10:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/invoices/{invoice:f}/issue`
- 2:06 PM Jo Leland: `GET /me`
- 2:07 PM Jo Leland: `GET /t/{org}/projects/{project:p}`
- 2:18 PM Jo Leland: `POST /t/{org}/projects/{project:p}/items/{item:h}/accept` [S2:6]
- 2:21 PM Jo Leland: `GET /t/{org}/projects/{project:p}/items/{invoice:f}/comments` **(gap)** not recorded: invoice.opened.
- 2:24 PM Jo Leland: `POST /t/{org}/projects/{project:p}/items/{invoice:f}/comments`

### Tue, Jan 26, 2027

- 12:02 PM Pradeep Tathineni: Friday's envelope arrives in the noon mail. `GET /me` **(gap)** not recorded: member.signedin.
- 12:03 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}` **(gap)** not recorded: invoice.opened.
- 12:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/invoices/{invoice:f}/payments`
- 12:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items`

### Mon, Feb 22, 2027

- 11:42 AM Jo Leland: `GET /me`
- 11:43 AM Jo Leland: `GET /t/{org}/projects/{project:p}/contract`
- 11:51 AM Jo Leland: `POST /t/{org}/projects/{project:p}/items/{item:q}/comments`

### Tue, Oct 26, 2027

- 9:03 AM Bea Niles: Bea reads Vic the six desk totals for January 21 through October 20. Two carbon copies explain why the binder has 124 slips. [S2:7]
- 9:14 AM Vic Mori: `GET /me`
- 9:15 AM Vic Mori: `GET /t/{org}/projects/{project:p}/items/{item:q}/comments`
- 9:28 AM Vic Mori: `POST /t/{org}/projects/{project:p}/items/{item:q}/comments` [S2:7]
- 9:41 AM Vic Mori: `POST /t/{org}/projects/{project:p}/items/{item:q}/comments` [S2:8]
- 11:57 AM Jo Leland: `GET /me`
- 11:58 AM Jo Leland: `GET /t/{org}/projects/{project:p}/items/{item:q}/comments`
- 12:12 PM Jo Leland: `POST /t/{org}/projects/{project:p}/items/{item:q}/comments` [S2:9]
- 12:13 PM Jo Leland: `PATCH /t/{org}/projects/{project:p}/items/{item:q}`
- 12:16 PM Jo Leland: `POST /t/{org}/projects/{project:p}/move`
