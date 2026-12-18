---
id: CSW-E01
lane: custom_software
tier: simple
workflow: core
org_kind: prospect-to-client
domain: veterinary clinic group (2 sites)
size: 18 staff
duration: 2027-01-11 to 2027-02-18
pricing: estimate 18-24 h at $145/h, deposit 30%; cap raised to 28 h by an approved option
sensitive: [pii]
sources: [P1, P5, P7]
---

# A follow-up board replaces a shared spreadsheet

## Narrative
A two-site veterinary group wanted a small internal board showing which clients needed a follow-up call after a visit. The office manager, Mara Ellis, opened a free organization and wrote an assessment request, then neon1 converted the account to a client so she could sign the agreement and approve an estimate. The clinic kept client names and phone numbers out of the test copy and used synthetic rows. Mid-build, Mara asked for overdue calls to sort by age, which needed a second approved option and 4 more hours. Staff saw the working list on a front-desk tablet, one defect came in during the defect period, and the final invoice was paid by bank transfer after a declined card. The sensitive-data flag and the lack of a project-only guest seat turned out to be the awkward parts.

## Cast
| Person | Organization | Access level | Project role | Wants | Limits (time, skill, device, language, accessibility) | How they use 1NEON |
|---|---|---|---|---|---|---|
| Mara Ellis | Cedar Run Veterinary | admin | sponsor, decision_maker | Fewer missed follow-ups | Clinic hours; phone-first; on leave Feb 1 to Feb 5 | Signs agreement and approves options; pays invoices; reads updates on her phone |
| Leon Park | Cedar Run Veterinary | editor | tech_contact, stakeholder | A list front-desk staff can update | Basic spreadsheet skills; drives between the two sites | Files requests, uploads the redacted sample, runs the six test cases, reports defects |
| Pradeep Tathineni | neon1 | admin | super | Deliver a bounded first slice | One-person capacity across several client projects | Works as super: promotes the account, writes options, issues proposals and invoices, does the build |

## Starting state
- Mara created a free organization with one project and synthetic data only. Free accounts have 3 live projects, 50 items per project, and 10 files.
- Free accounts cannot invite people, approve options, or sign the agreement. Promotion to a client lifts those limits and keeps the project.
- A shared spreadsheet holds visit date, call status, and staff initials. The practice system stays the record of care.
- The clinic asked for an estimate, not a fixed price. No production data or clinical advice goes into the prototype.
- Holidays fall inside the window: Martin Luther King Jr. Day (Jan 18) and Presidents' Day (Feb 15). The clinic is closed on both.

## Timeline
| Step | When (date, time, zone) | Who | What happens in the real world | What they do in 1NEON (screen or view, item kind, field or status, action) | What 1NEON should do in return (record, notification, document, money) | Fit | Ref |
|---|---|---|---|---|---|---|---|
| S001 | 2027-01-11 08:10 ET | Mara Ellis | Opens a free organization for Cedar Run Veterinary before the clinic opens and names one custom software project | New project on the free account; template Custom software; workflow Core; ticks pii at creation because the board will show client names | Project created with the pii flag, which cannot be changed later | native | packages/domain/src/api.ts#CreateProjectInput |
| S002 | 2027-01-11 08:25 ET | Mara Ellis | Writes the goal as an assessment request: a list that shows which clients need a follow-up call before spring booster season | Requests; assessment request naming the project; her timing words typed as written | Request saved with her words intact; not sent yet | native | apps/api/src/routes/requests.ts#requestRoutes |
| S003 | 2027-01-11 09:20 ET | Mara Ellis | Remembers the second site after a coffee and adds it to the same request | Requests; edits the open request | Quiet-period clock restarts from this save, not from the first one | native | apps/api/src/routes/requests.ts#SEND_AFTER_MS |
| S004 | 2027-01-11 09:50 ET | Pradeep Tathineni | Reads the assessment email in his inbox, between two client calls | All clients view; the request as neon1 sees it | One email to neon1 sent; another from this organization waits an hour | native | apps/api/src/routes/requests.ts#EMAIL_GAP_MS |
| S005 | 2027-01-11 10:00 ET | Pradeep Tathineni | Accepts the request as a half-day assessment covering two sites | Triage on the request item: pending to accepted, with a note | Triage state, note, and who acted are saved; clients cannot triage | native | packages/domain/src/work.ts#triageProblem |
| S006 | 2027-01-11 11:20 ET | Pradeep Tathineni | Posts five intake questions as comments on a discovery item, including which spreadsheet columns are actually used. Logs 1.5 hours for reading the sheet | Needs; discovery item; comments; time item for 1.5 hours | Comments saved on the item; comments send no email, so Mara sees them only when she opens the board | native | apps/api/src/routes/comments.ts#commentRoutes |
| S007 | 2027-01-11 16:40 ET | Mara Ellis | Talks through the spreadsheet columns with Leon Park by phone while he drives between sites | None in 1NEON during the call; the next morning she pastes three key answers into a comment | Only the pasted comment exists; the call itself leaves no record | n/a | - |
| S008 | 2027-01-12 08:00 ET | Leon Park, then Mara Ellis | Leon emails a redacted sample of 25 rows with names replaced by codes and phone numbers blanked. Mara saves the attachment and uploads it to the file-needed item Pradeep opened | Files; file_request item; upload a CSV | CSV is an allowed type for a free account; the file is scanned before anyone can download it; participants get a Files email | native | packages/domain/src/prospect.ts#prospectFileAllowed |
| S009 | 2027-01-13 09:00 ET | Pradeep Tathineni | Promotes the free organization to a client after Mara confirms by email that she is the billing contact | Organization promote (neon1 only) | Client ID assigned; free limits lifted; projects and items kept as they are | native | apps/api/src/routes/prospects.ts#prospectRoutes |
| S010 | 2027-01-13 09:20 ET | Mara Ellis | Signs neon1's service agreement, edition 2.5, by typing her name on the signature line | Agreement page; typed-name signature | Signature saved with the edition, a hash of the text, and the time | native | packages/domain/src/billing.ts#signedNameProblem |
| S011 | 2027-01-13 09:25 ET | Mara Ellis | Sets case-study use and naming to no for the clinic | Agreement page; choices | Choices stored with the signed edition, shown in plain labels | native | packages/domain/src/agreement.ts#choiceLabel |
| S012 | 2027-01-13 09:40 ET | Pradeep Tathineni | Invites Leon Park as an editor and two clinic staff as viewers for user testing | People; invite three people | Invite emails sent; access is set per organization, so the two staff see every project the organization has | native | apps/api/src/routes/members.ts#memberRoutes |
| S013 | 2027-01-13 10:00 ET | Pradeep Tathineni | Records four requirements from Leon's notes: two must, two should. Logs 2.0 hours | Needs; requirement items with must or should; time item for 2.0 hours | Requirement items saved in Needs; hours counted only when a time item exists | native | apps/api/src/routes/items.ts#itemRoutes |
| S014 | 2027-01-13 14:00 ET | Mara Ellis | Reads two options Pradeep shared: a browser list at 18-24 hours and a phone app at about 60 hours. Writes in a comment that the browser list is the choice | Options; comment on the browser-list option | Options stay proposed; the comment is the only record of her choice | workaround (clients cannot decline an option, so the choice lives in a comment) | apps/api/src/routes/items.ts#itemRoutes |
| S015 | 2027-01-14 09:00 ET | Pradeep Tathineni | Issues proposal revision 1 with the browser list at 18-24 hours, $145 an hour, and a 30 percent deposit. Logs 1.25 hours | Proposal; issue revision 1; time item for 1.25 hours | Revision 1 issued with a price-check date; an approval must match this revision | native | apps/api/src/proposals.ts#issueProposal |
| S016 | 2027-01-14 10:30 ET | Mara Ellis | Approves the browser-list option by typing her name, as the decision maker | Decision; approve route | Decision created; the cap is the 24-hour high end, $3,480 | native | apps/api/src/routes/items.ts#itemRoutes |
| S017 | 2027-01-14 10:45 ET | Pradeep Tathineni | Issues the deposit invoice: 30 percent of the 18-hour low end, which is $783, addressed to Mara | Invoices; deposit draft created by the approval, then issued | Deposit invoice issued to the decision maker | native | apps/api/src/routes/items.ts#draftInvoice |
| S018 | 2027-01-14 11:00 ET | Mara Ellis | Pays the deposit by bank transfer through the pay button on the invoice | Invoice pay button, bank transfer on Stripe's page | Payment recorded as started; invoice shows a bank payment on its way; a second payment is refused | native | apps/api/src/routes/billing.ts#stripeWebhook |
| S019 | 2027-01-15 08:45 ET | Pradeep Tathineni | Opens a private repository in the clinic's GitHub organization outside 1NEON, scaffolds the app, and sets up two test accounts. Logs 3.25 hours | Execute; task item with the repository address in its body; time item for 3.25 hours | Task saved with an owner and due date; no link to the repository, branch, or pull request | workaround (the repository address is free text in the task) | apps/api/src/routes/items.ts#itemRoutes |
| S020 | 2027-01-18 09:00 ET | Pradeep Tathineni | Posts a health update "on track" with the staging link. He works this on Martin Luther King Jr. Day, when the clinic is closed | Execute; update item with health on track; staging link typed into the body | Project health set; the link is plain text; updates send no email, so the clinic sees nothing until it opens the board | workaround (health is native; the link and the tester notice are text) | packages/domain/src/model.ts#Health |
| S021 | 2027-01-18 11:00 ET | Leon Park | Finds that overdue calls sort last on the list. Logs a change item and relates it to the sort task | Execute; change item; relation "relates to" to the task | Change saved; relation kept inside this project, since relations cannot cross projects | native | packages/domain/src/work.ts#relationProblem |
| S022 | 2027-01-19 09:00 ET | Pradeep Tathineni | Fixes the sort and adds an empty state. Marks the task done. He also types 2.5 hours into the task's logged hours and creates a separate time item for the same 2.5 hours, because only time items bill. Logs 1.0 hour for the empty state as its own time item | Execute; task done; task logged hours; two time items (2.5 and 1.0 hours) | Task logged hours kept but not billed; the time items count toward billing; the parent rolls up the task | workaround (hours are entered twice to bill them) | packages/domain/src/billing.ts#hoursLogged |
| S023 | 2027-01-19 16:00 ET | Mara Ellis | Gets the email that the bank transfer for the deposit has cleared | Invoice; payment marked done | Deposit paid; the email goes to the decision maker; final balance untouched | native | apps/api/src/routes/billing.ts#stripeWebhook |
| S024 | 2027-01-20 15:30 ET | Mara Ellis | Watches the second demo on her phone and writes a comment: overdue calls should sort by age, and each call needs a "called" button. She calls it a must-have for the clinic | Comment on the sort task; no change item yet | Comment saved; no email is sent; Pradeep sees it on his next board visit | workaround (clients write comments; neon1 writes the change item) | apps/api/src/routes/items.ts#itemRoutes |
| S025 | 2027-01-21 10:00 ET | Leon Park | Runs six synthetic cases and records each as a check item in Observe. The pass or fail is typed into the body, since checks have no outcome field | Observe; six check items | Six check items saved; the failures cannot be counted or filtered | workaround (checks have no pass or fail field) | apps/api/src/routes/items.ts#itemRoutes |
| S026 | 2027-01-21 15:00 ET | Pradeep Tathineni | Proposes a new option for the 4-hour change: cap 28 hours, or $4,060. Logs 1.0 hour reviewing Leon's six results | Options; new option proposed; time item for 1.0 hour | The 28-hour cap applies only once this new option is approved | native | packages/domain/src/billing.ts#hoursStanding |
| S027 | 2027-01-22 09:15 ET | Mara Ellis | Approves the new option by typing her name, with the reason "the overdue sort is needed for the spring clinic." Then initials the change item to record that she agreed its time impact | Approve route with reason; change item approve-change with initials | New decision replaces the old, reason kept; initials recorded; initials raise no cap | native | apps/api/src/routes/items.ts#itemRoutes |
| S028 | 2027-01-25 08:30 ET | Pradeep Tathineni | Builds the approved change over the morning and logs 3.5 hours | Execute; change item marked done; time item for 3.5 hours | Time item counts toward billing; no notification to anyone | native | packages/domain/src/billing.ts#hoursLogged |
| S029 | 2027-01-25 14:00 ET | Pradeep Tathineni | Writes the runbook and three handoff steps (install, admin accounts, support contacts). Logs 4.0 hours | Normalize; runbook item; three handoff items; time item for 4.0 hours | Each handoff item stands alone and can be accepted separately | native | apps/api/src/routes/items.ts#itemRoutes |
| S030 | 2027-01-25 16:00 ET | Mara Ellis | Asks in a comment for a monthly maintenance visit after handover. Pradeep writes it as a care item | Normalize; care item | Care item saved as open; nothing records a renewal date, an end date, or a lapse | missing (no recurring commitment state) | CSW-G03 |
| S031 | 2027-02-04 09:00 ET | Pradeep Tathineni | Sends the handover while Mara is on leave, with a short note. Logs 0.5 hours | Hand over; handover note; time item for 0.5 hours | Project handed over as one event; the review clock is due 2027-02-18, counting Presidents' Day as a weekday; defect period runs to 2027-03-06 | native | packages/domain/src/lifecycle.ts#DEFECT_DAYS |
| S032 | 2027-02-08 15:00 ET | Mara Ellis | Back from leave, accepts the three handoff steps one at a time, typing her name on each. Pradeep logs 3.0 hours for the walkthrough call | Handoff items accepted one by one; time item for 3.0 hours | Each step gets its own signed record; the last acceptance creates the final invoice draft | native | apps/api/src/routes/items.ts#closingDraft |
| S033 | 2027-02-09 10:00 ET | Leon Park | Reports that the calls list runs past the right edge of the front-desk tablet. Records it as an incident | Observe; incident item | Incident saved inside the defect period, so it is free to fix; Pradeep gets no email about it | native | packages/domain/src/lifecycle.ts#DEFECT_DAYS |
| S034 | 2027-02-09 13:30 ET | Pradeep Tathineni | Assigns the incident fix to himself and sets the due date to February 10 | Execute; assignee and due date on the incident | Saved on the item; no notification of the assignment or the due date | missing (no assignment or due-date notice) | CSW-G125 |
| S035 | 2027-02-10 11:00 ET | Pradeep Tathineni | Fixes the tablet layout and logs 1.25 hours as a time item. The fix is free under the defect period | Time item for 1.25 hours; no defect flag on the time item | The 1.25 hours count toward the final invoice; nothing excludes them unless someone issues a credit | missing (time items have no billable flag) | CSW-G124 |
| S036 | 2027-02-12 09:00 ET | Pradeep Tathineni | Reconciles the time items against the estimate: 26.75 hours in total, 2.75 over the original 24-hour high end. Logs 2.0 hours for the reconciliation. Issues the final invoice | Invoices; final draft issued to Mara; time item for 2.0 hours | Final invoice: 26.75 hours at $145 is $3,878.75, less the $783 deposit, for $3,095.75 due in 15 days; hours billed within the 28-hour cap | native | apps/api/src/routes/billing.ts#billingRoutes |
| S037 | 2027-02-12 15:10 ET | Mara Ellis | Tries to pay the final invoice by card and the card is declined | Invoice pay button; card attempt on Stripe's page | Nothing recorded in 1NEON; Pradeep learns of it only from Mara | missing (a declined Stripe card leaves no record) | CSW-G123 |
| S038 | 2027-02-16 10:00 ET | Mara Ellis | Uses the same pay button again and chooses a bank transfer, because her bank holds the card decline | Invoice pay button; bank transfer started | Payment recorded as started; the invoice shows a bank payment on its way | native | apps/api/src/routes/billing.ts#stripeWebhook |
| S039 | 2027-02-18 16:00 ET | Pradeep Tathineni | Sees the transfer clear, then moves the project to Closed and notes the defect window end date of 2027-03-06 in a comment | Project moved to Closed; comment | Stage moves to Closed; no closeout record is written in the routes or the model, so the defect window lives only in the comment | missing (no closeout record) | CSW-G128 |

## Edge cases and unforeseen events
| Step | What happened | What a mature PM tool must let people do | Fit | Ref |
|---|---|---|---|---|
| S001 | Catalog 13: the board will carry client names, so pii is ticked at creation. If real records arrive later, the flag cannot be added | Add or change a sensitive-data flag with a recorded reason, once the agreement covers it | missing | CSW-G120 |
| S007 | Catalog 30: the key requirements arrive by phone and email, and no record of the call exists | Bring a call summary or forwarded email into the item it belongs to | missing | CSW-G127 |
| S012 | Two clinic staff are invited for testing, and access is per organization, so they can see every project | Give a person access to one project only, without an organization seat | missing | CSW-G121 |
| S024 | Catalog 1: scope added by a client comment, which needs a change and a new approved option | Turn a request into a change item that says whether it changes time or cost | native | apps/api/src/routes/items.ts#itemRoutes |
| S027 | Catalog 1: the change needs approval, and approving it raises the cap only through a new option | Approve a change that moves the cap, and see the cap move on the project | native | apps/api/src/routes/items.ts#itemRoutes |
| S030 | Catalog 22: maintenance requested after handover, with no end or lapse state | Start, renew, lapse, and cancel a care plan with dates | missing | CSW-G03 |
| S033 | Catalog 11: a defect reported inside the 30-day defect period | Report a defect and see the period it falls in | native | packages/domain/src/lifecycle.ts#DEFECT_DAYS |
| S035 | Catalog 8 in part: a no-charge defect fix logs hours, and billing counts them | Mark time as not billable and keep the record | missing | CSW-G124 |
| S036 | Catalog 8: 26.75 hours against a 24-hour high end. Billing stops at the high end unless an approved option raised the cap; without the change, 2.75 hours ($398.75) would go unbilled | See hours over the high end and decide whether to bill them | native | packages/domain/src/billing.ts#hoursStanding |
| S037 | Catalog 7: failed card on a final invoice | See a failed attempt next to the invoice, and chase it | missing | CSW-G123 |
| S031 | Sponsor on leave while the handover clock runs; 1NEON has no notion of leave in the review window | Pause or move the review clock for a named person's leave | missing | CSW-G129 |

## Money
- Estimate: 18-24 hours at $145 an hour, $2,610 to $3,480. The 24-hour high end is the cap on the first decision.
- Deposit: 30 percent of the 18-hour low end, $783, invoiced on January 14 and paid by bank transfer, cleared January 19.
- Change: a new option at 4 more hours raised the cap to 28 hours, $4,060. Mara initialed the change item on January 22; the initials did not change the cap.
- Hours logged: 26.75 across 13 time items, the last of them on February 12. The 1.25-hour defect fix is among them and is billed.
- Final invoice on February 12: 26.75 hours at $145 is $3,878.75. Less the $783 deposit, the balance is $3,095.75, due in 15 days.
- The card decline on February 12 left no record. The bank transfer started February 16 and cleared February 18.
- Reconciliation: deposit $783 plus final balance $3,095.75 equals $3,878.75, the value of 26.75 billable hours. Nothing was credited.

## Documents
- Service agreement, edition 2.5: Mara Ellis reads and signs by typed name. Choices saved with it.
- Redacted CSV sample (25 rows): Leon Park sends; Mara Ellis uploads; Pradeep Tathineni reads.
- Proposal revision 1 and option approval: Mara Ellis reads and approves by typed name.
- Change option approval with reason, and the change item initials: Mara Ellis.
- Deposit invoice, final invoice, and both payment receipts: Mara Ellis is the decision maker and reads them.
- Runbook and three handoff steps: Leon Park receives; Mara Ellis signs each acceptance separately.
- Defect incident record: Leon Park reports; Pradeep Tathineni fixes.

## Gaps
| Gap | Steps | What is missing | Who it hurts | Severity (blocker, major, minor) | Who already handles it (product + feature) | Suggested: reproduce, integrate, or build |
|---|---|---|---|---|---|---|
| CSW-G01 | S019, S020 | Repositories, branches, pull requests, and review status have no link model; the repository and staging link are typed as text. | Client reviewer and engineer | major | Plane: GitHub integration linking work items to issues and pull requests; Linear: GitHub integration | integrate |
| CSW-G02 | S012, S025 | User-test participants, consent, and observed results are not structured records; the checks are typed text. | Users and sponsor | major | Jira: Xray test management app; Plane: work items and cycles | integrate |
| CSW-G03 | S030 | A recurring maintenance commitment with renewal, lapse, and cancellation states is not represented. | Clinic and maintainer | minor | Teamwork.com: retainers and budgets | build |
| CSW-G120 | S001 | A sensitive-data flag cannot be added or changed after creation; the update input has no flags. | Clinic, if real records arrive later | major | Not verified: Jira offers data classification through Atlassian Guard, which was not checked against docs here | build |
| CSW-G121 | S012 | Access is per organization; a project role grants nothing, so a one-project guest seat does not exist. | Clinic staff, and neon1 when it exposes other clients' projects | major | Jira: project roles and permission schemes; Plane: project membership | build |
| CSW-G122 | S019, S022 | Hours on a task's logged-hours field are not billed; billing counts only time items, so the same hours are entered twice. | Clinic billing and neon1 | major | Harvest: billable time entries tied to tasks; Teamwork.com: task time against estimate | build |
| CSW-G123 | S037 | A declined Stripe card leaves no record in 1NEON, so no one can chase the failed attempt. | neon1 collections | major | Stripe: payment attempt history on the payment record | integrate |
| CSW-G124 | S035, S036 | Time items have no billable flag, so a free defect fix bills unless a credit is written by hand. | Clinic and neon1 | major | Productive.io: billable time entries; Harvest: billable flag on time | build |
| CSW-G125 | S034 | No notification when an item is assigned or its due date nears; only decision and overdue-invoice reminders exist. | Pradeep Tathineni and Leon Park | major | Plane: assignee and due-date notifications; Jira: assignee email | reproduce |
| CSW-G126 | S025 | Check items have no pass or fail outcome, so failures cannot be counted or filtered. | Testers and sponsor | minor | Jira: Xray test status per run | build |
| CSW-G127 | S007 | Email and phone conversations with the client are not captured in the project record. | neon1 and client | major | Jira Service Management: email-to-request channel | integrate |
| CSW-G128 | S039 | No closeout record is written when a project is closed; the defect window end date lives only in a comment. | Client and neon1 | minor | Jira: closing a project with a resolution and summary | build |
| CSW-G129 | S031 | The review clock does not account for a named person's leave, so the handover window keeps running while the sponsor is away. | Client sponsor | minor | Not verified in this pass; no product checked here is known to pause a contract clock for a named person's leave | build |
