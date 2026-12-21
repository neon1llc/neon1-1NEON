# WFA-E01: One weekly mortgage list, even when the sender adds a logo

Juniper Ferry Insurance (Two agents sharing a service desk), workflow automation, simple, core workflow, 2027-01-05 to 2027-02-26.

The office waits for an agent to import mortgage referrals. Bea rules out mailbox access. A trial picks up the lender’s signature image and a correction could create duplicate leads. The lender forwards only its weekly digest. Kit tests the hold queue, runs a batch alone, and takes over exceptions.

Replay: 90 events, 87 calls. 74 native, 0 workaround, 13 gap, 3 outside 1NEON. 7 access events missing.

Access records: 10. Rows in the wrong partition: 0.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Bea Lowry, Agency owner | admin | decision_maker | Checks her phone between policy reviews. Gives short answers. Away January 14 and 15. |
| Kit Pardo, Service agent | editor | process_owner | At the desk PC before lunch. Quotes counts from the import slip before calling anyone. |
| Lou Glenn, Mortgage referral clerk | outside 1NEON | sender | Checks the batch console on Fridays and phones in corrections after release. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern weekdays on a laptop. Writes the test and its stop condition together. |

## Sources

- **S1** [Connex Digital, case study](https://connex.digital/blog/from-outlook-to-agency-zoom-how-zapier-eliminated-manual-lead-processing/) (small)
  1. "mortgage company partner"
  2. "download a spreadsheet"
  3. "wouldn't authenticate it for security reasons"
  4. "multiple attachments"
  5. "signature images"
  6. "functional in 1 hour"
  7. "weekly batches"

## Log

### Tue, Jan 5, 2027

- 9:16 AM Pradeep Tathineni: Bea calls about referrals sitting in the lender’s email while both agents are on calls. `GET /me` **(gap)** not recorded: member.signedin. [S1:1]
- 9:17 AM Pradeep Tathineni: `POST /orgs` "Juniper Ferry Insurance"
- 9:19 AM Pradeep Tathineni: `POST /t/{org}/projects` "Friday referrals" [S1:7]
- 9:21 AM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 9:45 AM Kit Pardo: `GET /me` **(gap)** not recorded: member.signedin.
- 9:45 AM Kit Pardo: `GET /t/{org}/projects/{project:p}`
- 9:48 AM Kit Pardo: `POST /t/{org}/projects/{project:p}/items` "Put Friday’s spreadsheet straight into Leads" [S1:2]
- 9:55 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}/items/{item:r}/comments`
- 9:56 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items/{item:r}/triage`
- 10:03 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Which mail counts when a loan appears twice?" [S1:7]
- 10:12 AM Kit Pardo: `GET /t/{org}/projects/{project:p}/items/{item:mail}/comments` [S1:7]
- 10:14 AM Kit Pardo: `POST /t/{org}/projects/{project:p}/items/{item:mail}/comments` "Twelve singles plus one sheet last time. The sheet covers all twelve and tells me who withdrew." [S1:7]
- 11:23 AM Bea Lowry: `GET /me` **(gap)** not recorded: member.signedin.
- 11:24 AM Bea Lowry: `GET /t/{org}/projects/{project:p}/items/{item:mail}/comments`
- 11:25 AM Bea Lowry: `POST /t/{org}/projects/{project:p}/items/{item:mail}/comments` "No inbox login. Claims come there too." [S1:3]

### Wed, Jan 6, 2027

- 9:03 AM Lou Glenn: Lou can copy a dedicated agency address on the digest without changing individual loan alerts. [S1:1]
- 9:34 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 9:35 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}`
- 9:39 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Only Bea can connect the agency import account" [S1:3]
- 9:40 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:p}/items/{item:mail}`
- 9:47 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Check the file when Kit drops it" [S1:2]
- 9:53 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Collect the lender digest automatically" [S1:4]
- 10:01 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/proposals`

### Fri, Jan 8, 2027

- 10:42 AM Bea Lowry: Two renewal meetings ran late on Thursday. Bea reads the prices during a cancellation. `GET /me`
- 10:43 AM Bea Lowry: `GET /t/{org}/projects/{project:p}`
- 10:46 AM Bea Lowry: `GET /t/{org}/agreement`
- 10:57 AM Bea Lowry: `POST /t/{org}/agreement/sign`
- 10:59 AM Bea Lowry: `POST /t/{org}/projects/{project:p}/items/{item:auto}/approve` [S1:3]

### Mon, Jan 11, 2027

- 8:26 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 8:27 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}`
- 8:28 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/move`
- 8:34 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Route Friday mail to the test lead book" [S1:7]
- 9:34 AM Pradeep Tathineni: An hour into setup, a plain three-row digest creates three test leads. `POST /t/{org}/projects/{project:p}/items/{item:route}/comments` "The plain file worked. Please send a blank digest from the usual mail client so I can check its envelope." [S1:6]
- 9:47 AM Kit Pardo: `GET /me`
- 9:47 AM Kit Pardo: `GET /t/{org}/projects/{project:p}/items/{item:route}/comments`
- 9:52 AM Kit Pardo: Kit saves the attachment names alone as a test manifest. `POST /t/{org}/docs` "digest.json" [S1:5]
- 9:52 AM Kit Pardo: `PUT /dev-files/t%2F{org}%2F{project:p}%2F{doc:list}%2Fdigest.json` [S1:4]
- 9:52 AM Kit Pardo: `POST /t/{org}/docs/{doc:list}/done?p={project:p}`
- 9:54 AM Kit Pardo: `POST /t/{org}/projects/{project:p}/items/{item:route}/comments` "Two paper clips here. The house picture comes first on my PC." [S1:5]
- 10:01 AM Pradeep Tathineni: `GET /t/{org}/docs/{doc:list}/download?p={project:p}`
- 10:09 AM Pradeep Tathineni: The parser tries to read the logo as a table. No rows reach Leads. `PATCH /t/{org}/projects/{project:p}/items/{item:route}` [S1:5]
- 10:15 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Two sheets could include the same borrower" [S1:4]
- 10:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items/{item:route}/comments` "Both attachment orders now pass. Two CSVs produce a hold and leave the lead count unchanged." [S1:5]
- 10:33 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:p}/items/{item:route}`

### Fri, Jan 15, 2027

- 9:19 AM Lou Glenn: Lou resends Friday’s sample with a corrected branch code under the same batch number.
- 9:26 AM Kit Pardo: `GET /me`
- 9:27 AM Kit Pardo: `GET /t/{org}/projects/{project:p}`
- 9:30 AM Kit Pardo: `POST /t/{org}/projects/{project:p}/items/{item:two}/comments` "I got six entries for three names. Lou sent separate envelopes five minutes apart. Can corrections land in my tray?"
- 11:38 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 11:39 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}/items/{item:two}/comments`
- 11:46 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Send corrected batches to Kit for comparison"
- 11:49 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Keep importing by hand through Bea’s return"

### Tue, Jan 19, 2027

- 1:36 PM Bea Lowry: Bea gets through the holiday weekend claims before checking Kit’s request. `GET /me`
- 1:36 PM Bea Lowry: `GET /t/{org}/projects/{project:p}/items/{item:correction}/comments`
- 1:38 PM Bea Lowry: `POST /t/{org}/projects/{project:p}/items/{item:correction}/comments` "Take the extra week. One call per family, please."
- 1:39 PM Bea Lowry: `POST /t/{org}/projects/{project:p}/items/{item:correction}/approve-change`

### Fri, Jan 22, 2027

- 9:06 AM Pradeep Tathineni: Kit shares the trial screen. The agency has enabled a test-only connection. `GET /me` **(gap)** not recorded: member.signedin.
- 9:07 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}`
- 9:08 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/move`
- 9:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Replay one week with a correction and a late single" [S1:7]
- 9:19 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:p}/items/{item:correction}`
- 9:21 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:p}/items/{item:two}`
- 9:32 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "When Friday’s count looks wrong" [S1:4]

### Fri, Jan 29, 2027

- 9:14 AM Bea Lowry: Bea enables the limited import connection herself and gives Kit the pause control. [S1:3]
- 9:38 AM Kit Pardo: `GET /me`
- 9:39 AM Kit Pardo: `GET /t/{org}/projects/{project:p}/items/{item:guide}/comments`
- 9:41 AM Kit Pardo: `POST /t/{org}/projects/{project:p}/items/{item:guide}/comments` "Nine active, nine queued in under a minute. Didn’t save anything to my desktop. I paused it myself before trying the spare copy." [S1:2]
- 10:08 AM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 10:09 AM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}`
- 10:11 AM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:p}/items/{item:r}`
- 10:12 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/move`
- 10:16 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Agency controls the receiver and the hold tray"
- 10:18 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/handover`
- 10:20 AM Pradeep Tathineni: Pradeep checks the $420 final draft against the unchanged price. `GET /t/{org}/projects/{project:p}` **(gap)** not recorded: invoice.opened.
- 10:21 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/invoices/{inv:f}/issue`
- 10:25 AM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/items` "Kit checks the first four Friday totals"

### Mon, Feb 1, 2027

- 2:26 PM Bea Lowry: `GET /me`
- 2:26 PM Bea Lowry: `GET /t/{org}/projects/{project:p}` **(gap)** not recorded: invoice.opened.
- 2:34 PM Bea Lowry: `POST /t/{org}/projects/{project:p}/items/{item:h}/accept`
- 2:36 PM Bea Lowry: `POST /t/{org}/projects/{project:p}/items/{item:h}/comments` "Check goes out Tuesday. Send the receipt here."

### Fri, Feb 5, 2027

- 2:53 PM Pradeep Tathineni: The agency check arrives in Friday’s mail. `GET /me` **(gap)** not recorded: member.signedin.
- 2:53 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}` **(gap)** not recorded: invoice.opened.
- 2:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/invoices/{inv:f}/payments`

### Fri, Feb 26, 2027

- 10:14 AM Kit Pardo: `GET /me`
- 10:14 AM Kit Pardo: `GET /t/{org}/projects/{project:p}/items/{item:care}/comments`
- 10:17 AM Kit Pardo: `POST /t/{org}/projects/{project:p}/items/{item:care}/comments` "Four Fridays, 37 referrals. One branch correction went to my tray. Nobody got called twice." [S1:7]
- 10:18 AM Kit Pardo: `PATCH /t/{org}/projects/{project:p}/items/{item:care}`
- 3:27 PM Pradeep Tathineni: `GET /me` **(gap)** not recorded: member.signedin.
- 3:28 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:p}`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:p}/move`
