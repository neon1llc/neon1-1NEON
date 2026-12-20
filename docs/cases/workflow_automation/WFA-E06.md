# WFA-E06: Six people, three grant cycles and a renewal date: one record from application to payment

Pinecone Library Fund (6 staff, about 170 partner libraries, three funding cycles a year, Duluth office), workflow automation, involved, full workflow, 2027-03-08 to 2027-12-17.

A six-person fund that pays small gifts and grants to rural libraries runs intake in a vendor product, records in a volunteer-built Airtable base and payments by retyping. Pradeep assesses it as a prospect, then converts to a paid build: linked records, an eligibility gate, two-round scoring, signed award terms and disbursements pulled from approved records. The gate blocks the wrong library, a batch pays three tiers wrongly, and DocuSign routes to the wrong signer first.

Replay: 350 events, 338 calls; 332 native, 0 workaround, 9 gap, 9 outside 1NEON; 1 access events not yet recorded.

## People

| Name | Access | Roles | Limits |
|---|---|---|---|
| Imogen Strand, Executive Director | admin | sponsor, decision_maker | In the office Monday to Thursday 8 to 4:30 Central; Fridays at funder or board meetings. Reads 1NEON on her phone between calls. Signs up to $15,000 herself, anything above goes to the executive committee. Away May 24 to 28 for her daughter's graduation in Portland. |
| Hollis Berg, Program Manager | editor | process_owner, stakeholder | Monday to Friday 8:30 to 5 on two monitors. Owns the program calendar and the scoring rounds. Writes long, careful paragraphs. Out July 12 to 16. |
| Nadia Reyes, Finance and Operations Manager | editor | stakeholder, tech_contact | Monday to Friday 8 to 4 on a desktop. Makes grant payments on Thursday runs and closes the month by the 5th. Wants a QuickBooks class on every line. Out sick June 15 and 16. |
| Tobias Lund, Outreach Coordinator | editor | stakeholder | Monday to Friday 9 to 5:30 on a laptop and his phone. Answers the library help line and sends every reminder by hand. Wants plain words on anything a library director will read. |
| Walt Kessler, Board Treasurer | viewer | observer, decision_maker | Retired CPA. Reads on an iPad in the evening or on weekends and answers about once a week. Reviews every award list before the board meets. |
| Marguerite Ibsen, Library Director, Two Harbors Public Library | outside 1NEON | applicant | Not on 1NEON. Applies on the library's one shared computer between story hours; emails back within the day. |
| Clay Verhoeven, Volunteer who built the Airtable base | outside 1NEON | former_builder | Not on 1NEON. Built the base in 2021, moved to Tacoma in 2025, answers a text once a week. |
| Anneliese Roth, Retired school library supervisor, outside reviewer | outside 1NEON | reviewer | Not on 1NEON. Scores in the evening on a tablet and loses links. |
| Pradeep Tathineni, Engineer | super | lead_engineer | Eastern afternoons and evenings on a laptop. Builds a test beside every automation and works around a client's cycle dates. |

## Sources

- **S1** [Softr and Base Flows, customer story](https://www.softr.io/customer-stories/childs-play-charity) (small)
  1. "The organization is only six people"
  2. "The team tracked eligibility and compliance by hand, reconciled disbursements manually, and rebuilt contact lists in spreadsheets for every outreach."
  3. "Foundant worked “about 70% the way we wanted,” Garrett said, but everything else became a workaround."
  4. "Reviewers score applications through a two-round process, and the team runs budget simulations by bed-size tier before finalizing."
  5. "application-linked disbursements pull the approved dollar amount instead of a retyped number"
  6. "Award data pre-fills into locked contract fields, routes to the grantee and then the Executive Director"
  7. "blocks an out-of-compliance or incomplete hospital from applying, and tells it why, without anyone checking by hand"
  8. "Equipment Grant scoring time cut from three weeks to one"
  9. "Any user from the same hospital can pick up and finish a colleague's in-progress application instead of starting over."
  10. "Foundant email reminders that Garrett said, “sometimes just didn't run.”"

## Log

### Mon, Mar 8, 2027

- 7:52 AM Imogen Strand: After the Equipment Grant sat in scoring for three weeks and Foundant's renewal notice arrived with a 4% increase, Imogen takes a board member's tip and fills in the form at her desk. `POST /auth/signup` "Imogen Strand" [S1:1]
- 8:03 AM Imogen Strand: `GET /me`
- 8:31 AM Imogen Strand: `POST /t/{org}/projects` "One record from application to payment"
- 8:58 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items` "Three grant cycles, six people, and every award number typed three times" [S1:2]
- 9:17 AM Imogen Strand: `POST /t/{org}/docs` "foundant-renewal-notice-2027.pdf" [S1:3]
- 9:18 AM Imogen Strand: `POST /t/{org}/docs/{doc:renew}/done?p={project:main}`
- 9:41 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items` "Foundant: applications and the library portal" [S1:3]
- 3:12 PM Pradeep Tathineni: `GET /me`
- 3:14 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 3:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:ask}/triage`
- 3:48 PM Pradeep Tathineni: `POST /t/{org}/chat` "Imogen, Pradeep at neon1. This page is free for three people, 50 items and 10 files, which is plenty for an assessment. Could Hollis and Nadia join you here?..."

### Tue, Mar 9, 2027

- 8:22 AM Imogen Strand: `GET /me`
- 8:25 AM Imogen Strand: Imogen reads Pradeep's note between the 8:30 staff check-in and a call with a community foundation. `POST /t/{org}/members/invite`
- 9:40 AM Hollis Berg: `GET /me`
- 9:52 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "Hollis here. Each cycle I export Foundant to a spreadsheet, paste the rows into Clay's old Airtable base, and score on a copy of the sheet. By the time a sco..." [S1:2]
- 2:18 PM Nadia Reyes: `GET /me`
- 2:29 PM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:ask}/comments` "I get an approved list as a PDF the Friday after the board meets and key the amounts into QuickBooks one by one. Every payment needs the fund, the library an..." [S1:2]

### Thu, Mar 11, 2027

- 2:30 PM Pradeep Tathineni: A thirty-minute call with Imogen, Hollis and Nadia. Hollis walks through one cycle on screen share, Nadia names what the auditors asked for, and Imogen says the renewal cannot wait past May.
- 4:04 PM Pradeep Tathineni: `GET /me`
- 4:16 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What happens between a library pressing submit and a check being mailed?"
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who is allowed to say yes at each step?"
- 4:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Mar 12, 2027

- 8:46 AM Hollis Berg: `GET /me`
- 8:58 AM Hollis Berg: `POST /t/{org}/docs` "libraries-and-awards-airtable-export.csv"
- 8:59 AM Hollis Berg: `POST /t/{org}/docs/{doc:base}/done?p={project:main}`
- 9:12 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "The export has 171 libraries and 38 of them appear twice, once under the library and once under its Friends group. Clay never settled who the applicant is, s..." [S1:2]
- 10:20 AM Imogen Strand: `GET /me`
- 10:33 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:auth}/comments` "A board committee of three votes on the recommended list. A board member who sits on a library's own board of trustees has to leave the room for that library..."

### Mon, Mar 15, 2027

- 2:05 PM Nadia Reyes: `GET /me`

### Tue, Mar 16, 2027

- 10:20 AM Nadia Reyes: `POST /t/{org}/docs` "quickbooks-grant-payments-register-2026.xlsx"
- 10:21 AM Nadia Reyes: `POST /t/{org}/docs/{doc:reg}/done?p={project:main}`
- 10:34 AM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "Register for 2026: 212 payments, four of them wrong. Two were a digit swap, one used the Equipment amount for a Gift library and one went to the Friends grou..." [S1:5]

### Wed, Mar 17, 2027

- 5:11 PM Pradeep Tathineni: `GET /me`
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The Airtable base Clay built in 2021"
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "QuickBooks Online and the Thursday payment run"
- 5:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "DocuSign account and the agreement template"
- 6:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A library that cannot apply is told why before it starts" [S1:7]
- 6:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Two scoring rounds, and nobody scores a library they sit on" [S1:4]
- 6:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The approved amount is typed once and everything after it reads it" [S1:5]
- 6:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A second person at the library can finish a saved application" [S1:9]

### Thu, Mar 18, 2027

- 9:35 AM Hollis Berg: `GET /me`
- 9:49 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:score}/comments` "Last year's Equipment round one was 58 applications read by four people on four sheets. Anneliese and I disagreed on one library because we had different ver..." [S1:4]
- 10:30 AM Tobias Lund: Tobias is not on the free page yet. He tells Hollis in the hallway how he sends every reminder, and Hollis types it in for him.
- 10:41 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:flow}/comments` "From Tobias: Foundant's reminder emails are set to send eleven days before a deadline, but about one cycle in three they just don't go, and he finds out when..." [S1:10]

### Fri, Mar 19, 2027

- 5:04 PM Pradeep Tathineni: `GET /me`
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Foundant needs written notice by June 1 or renews for a year"
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "The cycles do not move: Gift August 2, Equipment September 13, Capacity January"
- 5:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reminders that silently do not send"
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Only one volunteer understood the old base, and he lives in Tacoma"

### Mon, Mar 22, 2027

- 10:12 AM Imogen Strand: `GET /me`
- 10:26 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:clayrisk}/comments` "Clay answers a text on Sundays. I asked him this morning and he says he will list the formulas if we send him the base name and he can do it from his phone."

### Tue, Mar 23, 2027

- 4:45 PM Pradeep Tathineni: `GET /me`
- 5:01 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Days from close of applications to scored list" [S1:8]
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Payments that went out with the wrong amount" [S1:5]
- 5:26 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Hours Tobias spends rebuilding reminder lists in a cycle" [S1:2]
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Thu, Mar 25, 2027

- 4:38 PM Pradeep Tathineni: `GET /me`
- 4:57 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A: One linked record from application to payment, built and run through the Equipment cycle" [S1:6]
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "B: Records, forms and reminders only"
- 5:41 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "C: Option A by the hour at $140"
- 5:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Calls with Imogen, Hollis and Nadia, reading the export and the 2026 register"
- 6:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Fri, Mar 26, 2027

- 8:44 AM Imogen Strand: `GET /me`
- 8:58 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "B is tempting because it fits under my $15,000. But if scoring and payments stay as they are, Nadia and Hollis still carry the part that scares me. Is there ..."
- 4:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:optb}/comments` "Not honestly. A is one system and the pieces lean on each other: the agreement reads the approved record and the payment reads the agreement. Cutting at the ..."

### Mon, Mar 29, 2027

- 9:11 AM Hollis Berg: `GET /me`
- 9:26 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I would take A even if it meant I scored in the new thing on day one with the rough edges showing. What I cannot take is another cycle where the rubric lives..."

### Tue, Mar 30, 2027

- 3:36 PM Nadia Reyes: `GET /me`
- 3:51 PM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "For the bills I need a fund code and a due date that falls on a Thursday run, and I would like the payment lines in the format my QuickBooks import accepts. ..."

### Fri, Apr 2, 2027

- 5:03 PM Pradeep Tathineni: `GET /me`
- 5:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Nadia, understood. Payment lines will carry fund, cycle, library and amount in the order your import wants, and each is tied to its agreement. I will ask you..."

### Mon, Apr 12, 2027

- 4:50 PM Pradeep Tathineni: `GET /me`
- 5:06 PM Pradeep Tathineni: `POST /prospects/{org}/promote`
- 5:12 PM Pradeep Tathineni: `POST /t/{org}/members/invite`
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:38 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/proposals`
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`

### Tue, Apr 13, 2027

- 7:48 AM Tobias Lund: `GET /me`
- 7:59 AM Tobias Lund: `POST /t/{org}/projects/{project:main}/items/{item:rem}/comments` "Tobias here. If a reminder fails I want to know the same morning and not from a library on the due date. Can I get one email each morning that says how many ..." [S1:10]
- 8:15 PM Walt Kessler: `GET /me`
- 8:34 PM Walt Kessler: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "I have read A against last year's register. I will recommend it, but if the first batch of payments pays one library the wrong amount, I want the committee t..."

### Thu, Apr 15, 2027

- 6:20 PM Imogen Strand: The executive committee meets by phone at 6 pm. Four of five vote to approve option A at $21,600 and Imogen is authorized to sign.

### Fri, Apr 16, 2027

- 8:22 AM Imogen Strand: `GET /me`
- 8:25 AM Imogen Strand: `GET /t/{org}/agreement` **(gap)** not recorded: agreement.opened.
- 8:41 AM Imogen Strand: `POST /t/{org}/agreement/sign`
- 8:50 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:opta}/approve`
- 4:36 PM Pradeep Tathineni: `GET /me`
- 4:38 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 4:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:dep}` **(gap)** not recorded: invoice.updated.
- 4:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/issue`
- 5:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Records"
- 5:27 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Forms and gate"
- 5:33 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Scoring and awards"
- 5:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/parts` "Run the cycles"

### Mon, Apr 19, 2027

- 9:12 AM Hollis Berg: `GET /me`
- 9:30 AM Hollis Berg: `POST /t/{org}/docs` "clay-base-notes-2021.docx"
- 9:30 AM Hollis Berg: `POST /t/{org}/docs/{doc:clay}/done?p={project:main}`
- 4:46 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Linked records for libraries, contacts and cycles"
- 5:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Application form with the eligibility gate"
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Reminders with a morning digest"
- 5:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Two-round scoring, recusal and the board's award list"
- 5:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/deliverables` "Agreements through DocuSign and payment lines for QuickBooks"
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Annual Gift"
- 5:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Equipment Grant"
- 5:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/labels` "Foundant exit"
- 5:44 PM Pradeep Tathineni: `POST /t/{org}/events` "Thursday check-in: Hollis, Nadia, Tobias and Pradeep"
- 5:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Link libraries, contacts and cycles into one base"
- 6:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Settle the 38 libraries that appear twice"
- 6:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Send the 2026 payment totals by fund and by library"
- 6:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`

### Tue, Apr 20, 2027

- 8:27 AM Nadia Reyes: `GET /me`
- 8:40 AM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:t3}/comments` "You had the due date a month in the past, so it sat red in my list for an hour this morning. I will send the sheet Friday, split by fund the way the board re..."

### Thu, Apr 22, 2027

- 11:02 AM Tobias Lund: `GET /me`
- 11:08 AM Tobias Lund: `POST /t/{org}/docs` "reminder-list-2026-with-donor-emails.csv" [S1:2]
- 11:09 AM Tobias Lund: `POST /t/{org}/docs/{doc:donors}/done?p={project:main}`
- 11:14 AM Tobias Lund: `POST /t/{org}/projects/{project:main}/items/{item:rem}/comments` "Wrong file. That is the list I copy from, and it has the home emails of 60 donors in the last columns. I am deleting it now and will send the library contact..."
- 11:16 AM Tobias Lund: `DELETE /t/{org}/docs/{doc:donors}?p={project:main}`
- 11:31 AM Tobias Lund: `POST /t/{org}/docs` "library-contacts-for-reminders.csv"
- 11:32 AM Tobias Lund: `POST /t/{org}/docs/{doc:contacts}/done?p={project:main}`

### Fri, Apr 23, 2027

- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:42 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rem}/comments` "Thanks, Tobias. The donor list is gone from Files, and I did not open it. I have a rule from now on: nothing with a person's home address or email is attache..."

### Fri, Apr 30, 2027

- 9:20 AM Nadia Reyes: `GET /me`
- 9:31 AM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "Deposit went out on yesterday's run, ACH, with the fund code you put on the invoice. That made it easy to code."
- 3:50 PM Pradeep Tathineni: `GET /me`
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:dep}/payments`

### Mon, May 3, 2027

- 3:48 PM Pradeep Tathineni: `GET /me`
- 4:05 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Compare 2026 totals, old base against the new one"
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Totals by fund"
- 4:17 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Totals by library"

### Wed, May 5, 2027

- 3:41 PM Hollis Berg: `GET /me`
- 3:47 PM Nadia Reyes: `GET /me`
- 3:52 PM Nadia Reyes: `PATCH /t/{org}/projects/{project:main}/items/{item:t3}`
- 3:58 PM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Done through the letter M. The rule I am using is that the library is the applicant and the Friends group is a contact on its row. Three Friends groups hold ..."

### Thu, May 6, 2027

- 4:25 PM Pradeep Tathineni: `GET /me`
- 4:39 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t2}/comments` "Those three matter. If the W-9 sits on the Friends group and the library is the applicant, the gate will say the library has none. That is a change to the pl..."
- 4:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "A library can name a Friends group as the payee, with its own W-9"

### Fri, May 7, 2027

- 7:58 AM Imogen Strand: `GET /me`
- 8:06 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/approve-change`
- 8:12 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:chg1}/comments` "Approved. Under $15,000 so I can sign it myself, and I have told Walt by text. Three of those Friends groups are the ones that actually cash our checks."

### Mon, May 10, 2027

- 5:03 PM Pradeep Tathineni: `GET /me`
- 5:19 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t4a}/comments` "First finding on the fund totals: the old base says $412,350 paid in 2026 and Nadia's register says $410,200. The difference is $2,150 and it lives in the Eq..."

### Tue, May 11, 2027

- 9:09 AM Nadia Reyes: `GET /me`
- 9:24 AM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:t4a}/comments` "I know that number. It is the Haverford overpayment from last November, when we paid $5,400 and the award was $3,250. The $2,150 came back as a credit in Qui..."

### Wed, May 12, 2027

- 9:36 AM Hollis Berg: `GET /me`
- 9:41 AM Hollis Berg: `PATCH /t/{org}/projects/{project:main}/items/{item:t2}`

### Fri, May 14, 2027

- 4:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t4a}`

### Sun, May 16, 2027

- 12:15 PM Clay Verhoeven: Clay answers Imogen's Sunday text with a photo of his notes. One formula adds every approved amount and ignores credits, because in 2021 there were none.

### Mon, May 17, 2027

- 9:18 AM Hollis Berg: `GET /me`
- 9:33 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:clayrisk}/comments` "Clay's answer is that the total column was never built to know about credits. So that is one formula we found. He says there is a second one that rounds awar..."
- 4:24 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t4b}`
- 4:40 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:clayrisk}/comments` "I found the rounding in the Equipment sheet view called Board PDF. It explains why last year's list showed $12,000 for a library awarded $11,975. The new bas..."

### Tue, May 18, 2027

- 5:05 PM Pradeep Tathineni: `GET /me`
- 5:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Linking the tables, the doubled libraries and the 2026 comparison"

### Wed, May 19, 2027

- 4:43 PM Pradeep Tathineni: `GET /me`
- 4:47 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t4}`

### Fri, May 21, 2027

- 3:14 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t1}`
- 3:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Records done: 171 libraries, 38 Friends groups linked, 2026 totals agree"
- 4:10 PM Imogen Strand: `GET /me`
- 4:16 PM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:notice}/comments` "Before I leave for Portland I emailed the cancellation notice to Foundant's support address, with the contract number. They answered with a ticket number and..." [S1:3]

### Tue, Jun 1, 2027

- 9:25 AM Imogen Strand: `GET /me`
- 9:41 AM Imogen Strand: Foundant's account representative writes Imogen back: notices go to the contracts address, not support. Because the support ticket is dated May 21, the company will honor it and end service July 31.
- 9:52 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:notice}/comments` "Foundant confirms in writing that they will end service July 31 and not renew. I have the email saved to Files. I sent it ten days early and still sent it to..."

### Wed, Jun 2, 2027

- 4:22 PM Pradeep Tathineni: `GET /me`
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:49 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the application form with drafts saved by library, not by login" [S1:9]
- 5:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write the eligibility gate and its three messages" [S1:7]
- 5:14 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gate check: report on the last award is in"
- 5:20 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Gate check: a W-9 on the library or its payee"
- 5:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/relations`

### Thu, Jun 3, 2027

- 9:44 AM Tobias Lund: `GET /me`
- 9:58 AM Tobias Lund: `POST /t/{org}/projects/{project:main}/items/{item:t6}/comments` "Read the three messages aloud. A director on a phone with a line behind her will not parse 'incomplete eligibility profile'. Say 'we do not have your W-9' an..."

### Mon, Jun 7, 2027

- 9:05 AM Hollis Berg: `GET /me`
- 9:21 AM Hollis Berg: `POST /t/{org}/docs` "equipment-rubric-2027-draft.docx"
- 9:22 AM Hollis Berg: `POST /t/{org}/docs/{doc:rubric}/done?p={project:main}`
- 9:35 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:score}/comments` "Rubric draft is in Files: need, readiness, community reach and cost, ten points each. Round one reads the first three. Round two adds the budget and the quot..." [S1:4]

### Wed, Jun 9, 2027

- 4:47 PM Pradeep Tathineni: `GET /me`
- 5:03 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Write every reminder in plain words, with its send date"
- 5:11 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Build the morning digest: what went out, to whom, what did not" [S1:10]

### Mon, Jun 14, 2027

- 3:15 PM Pradeep Tathineni: `GET /me`
- 3:29 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Form, drafts by library and the first two gate checks"

### Wed, Jun 16, 2027

- 10:05 AM Hollis Berg: `GET /me`
- 10:19 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:t6}/comments` "Nadia is out sick today and yesterday, so the W-9 dates are a day behind. I used the dates in her folder from last month. If anything shows a missing W-9 tha..."

### Thu, Jun 17, 2027

- 1:30 PM Marguerite Ibsen: Marguerite agreed in April to test the form. She tries it on the library's shared computer after story hour, gets stopped at the W-9 message, and emails Tobias a photo of the screen.
- 3:44 PM Pradeep Tathineni: `GET /me`
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t6b}/comments` "Marguerite's screen says Two Harbors has no W-9, which is wrong: the Friends group holds it and she is the applicant. The check ignores a linked payee when t..." [S1:7]

### Fri, Jun 18, 2027

- 9:20 AM Hollis Berg: `GET /me`
- 9:33 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:t5}/comments` "Tried the draft as three people on three computers: me as director, Tobias as the clerk and my husband's login as a Friends treasurer. All three saw the same..."

### Tue, Jun 22, 2027

- 4:25 PM Pradeep Tathineni: `GET /me`
- 4:39 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6b}`
- 4:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6a}`
- 4:50 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t6}`
- 4:56 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t5}`

### Fri, Jun 25, 2027

- 3:47 PM Pradeep Tathineni: `GET /me`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Form and gate are in: three people share one draft, three messages read aloud"

### Mon, Jun 28, 2027

- 8:40 AM Imogen Strand: `GET /me`
- 8:55 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items` "List who sits on which library's board, for the recusal rule"
- 9:06 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:t10}/comments` "I made this myself because it is mine to know. Seven board and staff people sit on a library board or are married to someone who does, and the minutes only r..."

### Tue, Jun 29, 2027

- 4:12 PM Pradeep Tathineni: `GET /me`
- 4:30 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Recusal by relationship, not just by seat on a board" [S1:4]

### Wed, Jun 30, 2027

- 9:08 AM Imogen Strand: `GET /me`
- 9:14 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:chg2}/approve-change`

### Thu, Jul 1, 2027

- 9:50 AM Tobias Lund: `GET /me`
- 10:04 AM Tobias Lund: `POST /t/{org}/projects/{project:main}/items/{item:t8}/comments` "First digest landed at 8:07 last night, not this morning. It listed the two test reminders I sent to myself and nothing red. I will be asleep at 8 pm, so ple..." [S1:10]
- 4:18 PM Pradeep Tathineni: `GET /me`
- 4:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t8}/comments` "My mistake: I set the send time in UTC. 8 am UTC is 3 am Central, and the scheduler had caught up at 8 pm. It is now 8 am America/Chicago and I will also add..."

### Fri, Jul 2, 2027

- 3:39 PM Pradeep Tathineni: `GET /me`
- 3:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t8}`
- 3:51 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t7}`

### Tue, Jul 6, 2027

- 9:25 AM Hollis Berg: `GET /me`
- 9:38 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items` "Dry-run round one with Anneliese on fifteen old applications"

### Thu, Jul 8, 2027

- 9:15 AM Imogen Strand: `GET /me`
- 9:22 AM Imogen Strand: `PATCH /t/{org}/projects/{project:main}/items/{item:t10}`
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Reminder schedules, morning digest and the Marguerite retest"

### Thu, Jul 15, 2027

- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Fill the agreement from the approved record and route it in DocuSign"
- 4:34 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:t11}/comments` "Agreement fields are locked: library, amount, fund and dates cannot be edited by a signer. The only fields a library types are its signer's name and the paye..." [S1:6]

### Mon, Jul 19, 2027

- 9:10 AM Hollis Berg: `GET /me`
- 7:15 PM Anneliese Roth: Anneliese scores the fifteen test applications on her tablet Monday evening, loses the link after a phone call, and asks Hollis for a new one the next morning.

### Wed, Jul 21, 2027

- 9:22 AM Hollis Berg: `GET /me`
- 9:28 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:t9}/comments` "We disagreed on two of fifteen, down from six when we did it on the sheets. Both were readiness scores on libraries that had no plan for who runs the equipme..." [S1:4]
- 9:41 AM Hollis Berg: `PATCH /t/{org}/projects/{project:main}/items/{item:t9}`

### Fri, Jul 23, 2027

- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scoring, recusal and DocuSign are built; payment file is in Nadia's hands"

### Mon, Jul 26, 2027

- 3:22 PM Nadia Reyes: `GET /me`
- 3:37 PM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:t11}/comments` "I imported the five fake payments into a QuickBooks copy and they landed on the right fund and class with the cycle in the memo. One had a comma in the libra..." [S1:5]

### Tue, Jul 27, 2027

- 4:08 PM Pradeep Tathineni: `GET /me`
- 4:21 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:t11}`
- 4:35 PM Pradeep Tathineni: `POST /t/{org}/views` "Annual Gift: open work by due date"

### Fri, Jul 30, 2027

- 2:04 PM Hollis Berg: `GET /me`
- 2:18 PM Hollis Berg: `POST /t/{org}/docs` "foundant-final-export-2027-07-30.zip"
- 2:19 PM Hollis Berg: `POST /t/{org}/docs/{doc:fexp}/done?p={project:main}`

### Mon, Aug 2, 2027

- 8:08 AM Tobias Lund: `GET /me`
- 8:21 AM Tobias Lund: `POST /t/{org}/projects/{project:main}/items/{item:t8}/comments` "Opening day digest came at 8:00 sharp: 171 opening notices due, 168 sent, 3 bounced and flagged red with the library name. That is three phone calls I used t..." [S1:10]
- 3:34 PM Pradeep Tathineni: `GET /me`
- 3:47 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Annual Gift opens on the new form"
- 4:08 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices`
- 4:12 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/issue`

### Tue, Aug 3, 2027

- 9:02 AM Imogen Strand: `GET /me`
- 9:15 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:open}/comments` "Forty-one applications in the first day. Last year's first day was nine and I stayed late sorting them. I went home at five and checked the list from the couch."

### Thu, Aug 5, 2027

- 10:44 AM Hollis Berg: `GET /me`
- 10:57 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:gate}/comments` "Six libraries were stopped at the gate in the first week: four with an open report, two with no director named. Five were in by Friday after reading the mess..." [S1:7]

### Wed, Aug 18, 2027

- 9:05 AM 1NEON: `JOB overdue`

### Thu, Aug 19, 2027

- 10:12 AM Nadia Reyes: `GET /me`
- 10:24 AM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "The reminder is right, the invoice is two days late. I missed last Thursday because the board's audit questions ate my week. The check goes in today's mail, ..."

### Fri, Aug 27, 2027

- 3:41 PM Pradeep Tathineni: `GET /me`
- 3:52 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:prog}/payments`

### Fri, Sep 3, 2027

- 5:18 PM Hollis Berg: `GET /me`
- 5:33 PM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:draft}/comments` "Annual Gift closed at 5 pm with 203 applications and 197 eligible. Eleven libraries had a clerk start and a director finish, and nobody phoned me to ask how ..." [S1:9]

### Tue, Sep 7, 2027

- 9:10 AM Hollis Berg: `GET /me`
- 9:26 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items` "Annual Gift tiers for the committee: $400, $750 and $1,100 by service population" [S1:4]

### Thu, Sep 9, 2027

- 8:30 PM Walt Kessler: The awards committee votes by phone on Thursday evening: 197 gifts at the three tiers, a total of $134,400, and no objection. Walt signs off the list the next morning from his iPad.

### Fri, Sep 10, 2027

- 9:29 AM Hollis Berg: `GET /me`
- 9:34 AM Hollis Berg: `PATCH /t/{org}/projects/{project:main}/items/{item:tiers}`

### Mon, Sep 13, 2027

- 8:12 AM Hollis Berg: `GET /me`
- 8:27 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items` "Equipment Grant opens on the new form"

### Thu, Sep 16, 2027

- 10:01 AM Nadia Reyes: `GET /me`
- 10:08 AM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:tiers}/comments` "Today's run: 197 payments pulled from the approved list in the import columns, with fund, cycle and library in the memo. It took me forty minutes, and the la..." [S1:5]

### Mon, Sep 20, 2027

- 12:44 PM Tobias Lund: `GET /me`
- 12:58 PM Tobias Lund: `POST /t/{org}/projects/{project:main}/items/{item:tiers}/comments` "The director at Isabella phoned. Her library serves exactly 2,000 people and she got $400. She says the page told her the $750 tier starts at 2,000. Hollis c..."
- 4:30 PM Pradeep Tathineni: `GET /me`
- 4:46 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Three libraries at exactly 2,000 people were paid the $400 tier"
- 4:58 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/stream` "Walt, Imogen, Hollis, Nadia and Tobias: three Annual Gift payments went out at the $400 tier when their libraries serve exactly 2,000 people and belong in th..."

### Tue, Sep 21, 2027

- 9:20 AM Walt Kessler: `GET /me`
- 9:33 AM Walt Kessler: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "I asked for this note the same week and I got it the same day. I will tell the committee Thursday that three payments were short by $350, were found by a dir..."
- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:12 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m2}`

### Thu, Sep 23, 2027

- 3:44 PM Nadia Reyes: `GET /me`
- 3:58 PM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:inc1}/comments` "Paid $350 each to Isabella, Floodwood and Cook on today's run, memo 'Annual Gift correction, tier 2'. Floodwood's director thanked me for not making her ask ..."
- 4:05 PM Pradeep Tathineni: `GET /me`
- 4:10 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc1}`
- 4:24 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Annual Gift live support, the tier rule and boundary tests"

### Wed, Oct 13, 2027

- 8:31 AM Tobias Lund: `GET /me`
- 8:44 AM Tobias Lund: `POST /t/{org}/projects/{project:main}/items/{item:rem}/comments` "The digest had a red line this morning: closing-week reminder due for 11 libraries, sent to 0. I would have found out on the due date in the old way. These a..." [S1:10]
- 4:20 PM Pradeep Tathineni: `GET /me`
- 4:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:rem}/comments` "Fixed by sending to the library's director and cc'ing the Friends contact. The 11 reminders went at 4 pm and the digest will show them tomorrow. The fault wa..."

### Mon, Oct 18, 2027

- 3:05 PM Pradeep Tathineni: `GET /me`
- 3:18 PM Pradeep Tathineni: Libraries apply on a Fillout form that lives outside 1NEON, and the eligibility gate runs in Airtable. 1NEON holds nothing about an applicant until a person makes an item by hand. **(gap)** POST /t/{org}/forms/{form}/submissions from a person outside the org should create a request item linked to a library record and refuse with a stated reason when a gate check fails, writing a submission.rejected event.. [S1:7]

### Fri, Oct 22, 2027

- 6:12 PM Hollis Berg: `GET /me`
- 6:26 PM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:eqopen}/comments` "Equipment closed at 5 pm: 61 applications against 58 last year, 54 passed the gate. I did not read a single one tonight and I did not have to sort a single f..."

### Tue, Oct 26, 2027

- 9:08 AM Hollis Berg: `GET /me`
- 9:22 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:score}/comments` "Round one is under way with four readers, one rubric and 54 applications. Anneliese lost her link at 9 last night and I sent a new one. The Cloquet applicati..." [S1:4]
- 9:40 AM Hollis Berg: The conflict list lives in Airtable. 1NEON cannot hide a library's items from a named committee member, so Dale Ostby could in principle open Cloquet's application item if one were made here. **(gap)** PATCH /t/{org}/projects/{project}/items/{item} with a conflict list of member ids should hide the item and its comments from them, and write item.hidden_from events when a blocked member tries to open it..

### Mon, Nov 1, 2027

- 4:44 PM Pradeep Tathineni: `GET /me`
- 4:58 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m1}` [S1:8]
- 5:09 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 5:21 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Scored list ready in ten days; the target of seven was missed"

### Tue, Nov 2, 2027

- 8:50 AM Walt Kessler: `GET /me`
- 9:04 AM Walt Kessler: `POST /t/{org}/projects/{project:main}/items/{item:once}/comments` "I read the list against the scores and every amount matches its record. For the first time in my years on this board I did not find a number that was on one ..."

### Wed, Nov 10, 2027

- 5:45 PM Imogen Strand: The board meets Wednesday evening. It approves 22 awards for $221,400, and cuts one library's $12,000 to $9,500 because its quote for tablets was above the rubric's ceiling.

### Thu, Nov 11, 2027

- 8:06 AM Hollis Berg: `GET /me`
- 8:19 AM Hollis Berg: `POST /t/{org}/projects/{project:main}/items/{item:once}/comments` "I changed the Lake County award from $12,000 to $9,500 on its record and nowhere else. The list, the agreement draft and the payment line all read $9,500 now..." [S1:5]

### Fri, Nov 12, 2027

- 11:35 AM Tobias Lund: `GET /me` [S1:6]
- 11:52 AM Tobias Lund: Tobias sends 22 award agreements from DocuSign. 1NEON signs only for its own members, so the award terms, the signers' order and the signature record all live in DocuSign. **(gap)** POST /t/{org}/projects/{project}/items/{item}/agree-external should send an item's locked terms to named outside signers in order and write agreement.sent and agreement.signed events for each.. [S1:6]

### Mon, Nov 15, 2027

- 8:57 AM Tobias Lund: `GET /me`
- 9:02 AM Tobias Lund: `POST /t/{org}/projects/{project:main}/items` "Imogen's signature went on nine agreements before the libraries confirmed their payees"
- 3:48 PM Pradeep Tathineni: `GET /me`
- 4:04 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "This is my fault. In July I tested the order with Tobias and Hollis as plain libraries and never with a payee line. The template now goes library, then payee..."

### Tue, Nov 16, 2027

- 8:11 AM Imogen Strand: `GET /me`
- 8:24 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "I signed what came to my phone and I should have asked why my name was first. Next time I will. Cook's director says she will name the library itself as paye..."

### Thu, Nov 18, 2027

- 2:08 PM Nadia Reyes: `GET /me`
- 2:21 PM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:once}/comments` "Paid 18 of the 22 on today's run, straight from the payment file. The four still unsigned wait for the first December run, since next Thursday is Thanksgivin..." [S1:5]

### Tue, Nov 23, 2027

- 3:25 PM Pradeep Tathineni: `GET /me`
- 3:41 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:inc2}`
- 3:55 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Running a cycle: dates, reminders, gate, scoring and the payment file"
- 4:10 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Walk-through for Tobias on reminders, the digest and the contact roles"

### Mon, Nov 29, 2027

- 9:12 AM Nadia Reyes: `GET /me`
- 9:26 AM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:run}/comments` "I followed the payment file page myself with the Cook correction as the test, and the run took thirty-five minutes. One column heading in the screenshot is f..."

### Thu, Dec 2, 2027

- 2:09 PM Nadia Reyes: `GET /me`
- 2:15 PM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:inc2}/comments` "Last four of the 22 paid on today's run, including Cook at the library's own account. That finishes the Equipment Grant and no payment in the cycle had a wro..."
- 3:30 PM Pradeep Tathineni: `GET /me`
- 3:46 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:m3}` [S1:2]
- 4:02 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Check reminders, the conflict list and the gate before Capacity opens"
- 4:15 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "Who owns what: base, forms, DocuSign, Zapier, QuickBooks import"
- 4:24 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:26 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hs1}` "Airtable, Fillout, DocuSign, Zapier and QuickBooks are all billed to the Fund. Clay's old Airtable owner login was replaced by Hollis and Imogen on October 8."
- 4:29 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:31 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hs2}` "Imogen and Hollis are owners on Airtable and DocuSign, Nadia an admin on QuickBooks. Zapier is on a shared Fund login held in the password manager."
- 4:34 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:35 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hs3}`
- 4:38 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:39 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hs4}` "Tobias, Hollis and Nadia each ran their own part of a cycle with me watching. Reviewers get a one-page guide with their link."
- 4:42 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:44 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hs5}` "Foundant ended July 31 with its export saved to Files. Clay's twelve tables are read-only and Hollis will archive them after the January check."
- 4:47 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}`
- 4:49 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/items/{item:hs6}` "neon1 keeps read access to the base and the DocuSign template through December 17 to fix defects, and none after."

### Fri, Dec 3, 2027

- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:31 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:36 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
- 3:44 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/handover`
- 3:52 PM Pradeep Tathineni: `GET /t/{org}/projects/{project:main}` **(gap)** not recorded: project.viewed.
- 4:01 PM Pradeep Tathineni: `PATCH /t/{org}/projects/{project:main}/invoices/{invoice:fin}` **(gap)** not recorded: invoice.updated.
- 4:07 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/issue`

### Mon, Dec 6, 2027

- 8:30 AM Imogen Strand: `GET /me`
- 8:36 AM Imogen Strand: `GET /t/{org}/projects/{project:main}/contract`
- 8:52 AM Imogen Strand: `POST /t/{org}/projects/{project:main}/handover/accept` [S1:8]
- 9:20 AM Nadia Reyes: `GET /me`
- 9:33 AM Nadia Reyes: `POST /t/{org}/projects/{project:main}/items/{item:opta}/comments` "The final invoice is $9,180 and each line matches something Imogen approved. I will pay it on Thursday's run by ACH, fund 6100, and not by check this time."

### Fri, Dec 10, 2027

- 2:05 PM Pradeep Tathineni: `GET /me`
- 2:18 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/invoices/{invoice:fin}/payments`

### Tue, Dec 14, 2027

- 3:34 PM Pradeep Tathineni: `GET /me`
- 3:40 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/items` "What the Annual Gift boundary and the signer order taught us"

### Fri, Dec 17, 2027

- 3:20 PM Pradeep Tathineni: `GET /me`
- 3:25 PM Pradeep Tathineni: `POST /t/{org}/projects/{project:main}/move`
