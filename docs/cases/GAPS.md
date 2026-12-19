# Case replay gaps

143 non-native events across 9 cases, in 51 groups, most common first.

## GET /me not recorded: member.signedin (29)

- BLK-E01 #9 gap: Record the operator's return to the client workspace as member.signedin.
- BLK-E01 #19 gap: Identify Pradeep's sign-in before reviewing the shop records.
- BLK-E01 #31 gap: Log the engineer's return for setup.
- BLK-E01 #47 gap: Show the operator session that followed the second delivery test.
- BLK-E01 #57 gap: Record the delivery session under Pradeep's identity.
- BLK-E01 #70 gap: Log who returned to post the check.
- WFA-E01 #1 gap: Record the operator’s sign-in before the first organization exists.
- WFA-E01 #5 gap: Record Kit’s first sign-in as well as the invitation acceptance.
- WFA-E01 #13 gap: Show the owner’s first session separately from joining the agency.
- WFA-E01 #17 gap: Log the operator session used to price the work.
- WFA-E01 #29 gap: Show when Pradeep signed in to start configuration.
- WFA-E01 #49 gap: Keep the sign-in that preceded the delay notice.
- and 17 more

## GET /t/:id/projects/:id not recorded: project.viewed (22)

- BLK-E01 #10 gap: Show Jo the operator's project read in the audit trail.
- BLK-E01 #32 gap: Keep the operator's read of the approved scope in Jo's audit history.
- BLK-E01 #48 gap: Include the operator in the list of people who read Repair desk.
- BLK-E01 #58 gap: Retain the operator read before handover.
- CSW-E01 #10 gap: Write project.viewed in the audit tier whenever super opens a client project, so the client can see when neon1 looked.
- CDA-E01 #6 gap
- CDA-E01 #45 gap
- CDA-E01 #132 gap
- CDA-E01 #140 gap
- MOD-E01 #11 gap: Audit the engineer's first look at the yard project.
- MOD-E01 #32 gap: Audit access to the signed scope by neon1.
- NET-E01 #6 gap
- and 10 more

## GET /t/:id/agreement not recorded: agreement.opened (8)

- BLK-E01 #28 gap: Record which edition Jo opened before signing.
- CSW-E01 #68 gap: Write agreement.opened with the edition and hash when a person opens the agreement.
- WFA-E01 #26 gap: Show when Bea opened the terms she signed.
- CDA-E01 #41 gap
- MOD-E01 #28 gap: Log which edition Jo opened before signing.
- NET-E01 #59 gap
- SEC-E01 #25 gap: Audit the agreement edition Jo opened before signing.
- TSP-E01 #43 gap

## GET /t/:id/projects/:id not recorded: invoice.opened (7)

- BLK-E01 #63 gap: Audit opening the $900 draft separately from browsing the project.
- BLK-E01 #71 gap: Identify the operator opening the balance before crediting payment.
- WFA-E01 #74 gap: Audit who reads the draft invoice in the project.
- WFA-E01 #78 gap: Keep an audit record when Bea checks the final bill.
- WFA-E01 #82 gap: Track the invoice read before applying a check.
- MOD-E01 #70 gap: Record the operator viewing the final invoice.
- SEC-E01 #76 gap: Log the operator opening the issued bill in the project.

## GET /t/:id/projects/:id/items/:id/comments not recorded: invoice.opened (6)

- BLK-E01 #68 gap: Record Jo opening the issued bill with its discussion.
- CDA-E01 #144 gap
- MOD-E01 #74 gap: Show Jo's invoice read separately from payment.
- MOD-E01 #77 gap: Audit which invoice the engineer matched to the check.
- SEC-E01 #74 gap: Audit Jo reading the invoice and its history before paying.
- TSP-E01 #140 gap

## GET /t/:id/projects/:id not recorded: project.opened_sensitive (5)

- CSW-E01 #57 gap: Write project.opened_sensitive in the audit tier when anyone opens a project flagged pii, phi or payment, and keep it apart from ordinary views.
- CSW-E01 #88 gap
- CSW-E01 #106 gap
- CSW-E01 #126 gap
- CSW-E01 #140 gap

## POST /t/:id/projects/:id/items/:id/approve no email to op (4)

- CSW-E01 #70 gap: Email neon1 when a decision is approved or a change is agreed, with the signer and the option.
- CDA-E01 #43 gap
- NET-E01 #61 gap
- TSP-E01 #45 gap

## PATCH /t/:id/projects/:id/invoices/:id not recorded: invoice.updated (4)

- CSW-E01 #165 gap: Include every agreed change request in the suggested final invoice, with its own line and the date it was agreed.
- CDA-E01 #141 gap
- NET-E01 #196 gap: Add the hours and cost of an approved change to the quote's cap, so the suggested final invoice includes them.
- TSP-E01 #137 gap

## POST /t/:id/projects/:id/items/:id/comments no email to op (4)

- CDA-E01 #75 gap
- NET-E01 #171 gap
- TSP-E01 #70 gap
- TSP-E01 #112 gap

## GET /t/:id/projects/:id/items/:id/comments not recorded: item.viewed (4)

- MOD-E01 #21 gap: Keep the operator read of Jo's measurements in the audit trail.
- MOD-E01 #38 gap: Record access to the cable plan.
- MOD-E01 #56 gap: Audit the operator opening the fuel issue.
- SEC-E01 #11 gap: Show Jo when neon1 opened her request.

## POST /t/:id/projects/:id/pages/main/sync not recorded: page.updated (3)

- BLK-E02 #4 gap: Write page.updated, with who saved and when, each time a project page changes; the words stay out of the log.
- BLK-E02 #81 gap: Write page.updated for every saved edit, so the page's history names each person who changed it.
- BLK-E02 #101 gap: Write page.updated for every saved edit, so the account's last real change is visible.

## POST /t/:id/projects/:id/items/:id/comments no email to dana (3)

- CDA-E01 #89 gap
- NET-E01 #12 gap
- NET-E01 #123 gap

## POST /t/:id/projects/:id/handover/accept no email to op (3)

- CDA-E01 #139 gap
- NET-E01 #193 gap
- TSP-E01 #134 gap

## POST /t/:id/projects/:id/items/:id/comments no email to colm (2)

- CDA-E01 #53 gap
- CDA-E01 #69 gap

## POST /t/:id/projects/:id/items/:id/approve-change no email to op (2)

- CDA-E01 #93 gap
- NET-E01 #125 gap

## GET /t/:id/projects/:id/contract not recorded: page.viewed (2)

- MOD-E01 #80 gap: Audit the final review of contract dates.
- SEC-E01 #82 gap: Keep the operator's defect period review in the tenant audit.

## POST /t/:id/projects/:id/move The first lane of Core waits on an approved option, which a self-run plan never  (1)

- BLK-E02 #35 workaround: Let an account that runs its own work leave Needs without an approved option, and say so in the lane.

## POST /t/:id/projects/:id/items expected 201, got 409: A new account holds up to 50 items in a project. Email he (1)

- BLK-E02 #74 gap: Let a free account load a whole sheet: import a CSV of tasks as items, or raise the open-item limit when the rows are dated work.

## POST /t/:id/projects/:id/items expected 201, got 403: Options are proposed by neon1. Add a request instead, and (1)

- BLK-E02 #111 gap: Let any account write options for its own decisions and compare them with cost and a recommended pick, as neon1's quote does: POST /t/{org}/projects/{pid}/quote

## POST /t/:id/projects/:id/items/:id/comments The bids and the pick live in a comment because options are neon1's alone. (1)

- BLK-E02 #112 workaround

## no call: Let a free account log a vendor's invoice against a budget line, with amount, du (1)

- BLK-E02 #113 gap: Let a free account log a vendor's invoice against a budget line, with amount, due date, and paid or unpaid, as invoice items do for neon1: POST /t/{org}/projects/{pid}/invoices

## POST /t/:id/members/invite expected 201, got 403: A free account is full at 3 people. Deactivate someone to (1)

- BLK-E02 #120 gap: Let a volunteer-run free account add seasonal volunteers as viewers or editors beyond three, or let a seat be shared by role.

## POST /t/:id/projects/:id/items/:id/approve-change expected 200, got 403: That opens once we're working together. Email hello@neon1 (1)

- BLK-E02 #129 gap: Let a free account's admin put initials on a change that adds cost, so the board's approval has a record in the page.

## PATCH /t/:id/projects/:id/items/:id expected 200, got 409: This change affects the agreed time or cost, so it waits  (1)

- BLK-E02 #130 gap: Let a change be closed with its approval noted in words when the account can't give initials.

## PATCH /t/:id/projects/:id/items/:id The cost moves out of the field so the change can close, so no report of changes (1)

- BLK-E02 #131 workaround

## POST /t/:id/projects/:id/pages/:id/sync not recorded: page.updated (1)

- BLK-E02 #145 gap: Write page.updated for every saved edit, so a committee page's authors and dates survive the person who wrote it.

## PATCH /t/:id/members/:id A seat can only be freed by deactivating a person, so the marketing history stay (1)

- BLK-E02 #148 workaround: Let a free account keep finished contributors as viewers without counting against its three people.

## POST /t/:id/projects/:id/items/:id/accept expected 200, got 403: That opens once we're working together. Email hello@neon1 (1)

- BLK-E02 #152 gap: Let a free account's editor accept a handover step with a typed signature, so the committee's knowledge transfer has a record.

## POST /t/:id/docs A wrong upload can only be deleted and sent again as a new file. Nothing links t (1)

- CSW-E01 #29 workaround: Let the uploader replace a file in place, keep the earlier copy in a visible file history, and show who replaced it and when.

## POST /t/:id/projects/:id/items/:id/comments no email to dana, hollis (1)

- CDA-E01 #38 gap

## no call: Let an approval record the client's PO number and print it in the header of ever (1)

- CDA-E01 #39 gap: Let an approval record the client's PO number and print it in the header of every invoice from that quote.

## POST /t/:id/projects/:id/items/:id/comments no email to dana, colm (1)

- CDA-E01 #61 gap

## no call: Add a release record to a project: build id, environment, approver, outcome and  (1)

- CDA-E01 #66 gap: Add a release record to a project: build id, environment, approver, outcome and rollback target, listed on the project and in the activity feed.

## POST /t/:id/projects/:id/items no email to dana (1)

- CDA-E01 #86 gap: When a client approves a change on a quick fix, raise the quote's hour cap by the change's hours and show the new cap beside hours used.

## POST /t/:id/projects/:id/items/:id/comments no email to dana, priya, op (1)

- CDA-E01 #103 gap

## POST /t/:id/projects/:id/items/:id/comments no email to priya (1)

- CDA-E01 #108 gap

## POST /t/:id/projects/:id/items/:id/comments no email to hollis, colm (1)

- CDA-E01 #123 gap

## no call: Let a client admin set an end date for neon1's access to their workspace, and re (1)

- CDA-E01 #135 gap: Let a client admin set an end date for neon1's access to their workspace, and reduce it automatically when the project closes.

## POST /t/:id/projects/:id/items/:id/agree Each of the five equipment purchases needs its own sign-in confirmation and its  (1)

- NET-E01 #65 workaround: Agree to several listed purchases at once, with one confirmation and one set of initials.

## POST /t/:id/docs A signoff item takes no files, so the certificate hangs on a separate file-neede (1)

- NET-E01 #91 workaround: Let a signoff item hold the file that answers it.

## POST /t/:id/docs/:id/done?p=:id One order covers four purchases, but a receipt file attaches to one purchase. Th (1)

- NET-E01 #98 workaround: Attach one receipt file to several purchases.

## POST /t/:id/projects/:id/items/:id/comments no email to dana, marguerite (1)

- NET-E01 #107 gap

## POST /t/:id/projects/:id/items/:id/comments no email to luis (1)

- NET-E01 #148 gap

## POST /t/:id/projects/:id/move Closing a paid quick fix is a manual card move. (1)

- NET-E01 #206 workaround: Close a quick fix automatically when its final invoice is fully paid, and say so in the activity.

## POST /t/:id/projects/:id/items/:id/comments no email to renata, inez (1)

- TSP-E01 #39 gap

## POST /t/:id/projects/:id/items/:id/comments no email to renata, marcus (1)

- TSP-E01 #76 gap

## POST /t/:id/projects/:id/items A quick fix has one quote and one signature, so a follow-on job can only be reco (1)

- TSP-E01 #97 workaround: From a quick fix, offer the client a second quick fix that carries the notes and accounts found so far, instead of a change to a job that is nearly done.

## POST /t/:id/projects/:id/items/:id/comments no email to renata (1)

- TSP-E01 #98 gap

## POST /t/:id/projects/:id/items/:id/comments no email to inez (1)

- TSP-E01 #143 gap

## no call: Let neon1 save payment instructions per organization (e-Transfer address, Zelle, (1)

- TSP-E01 #144 gap: Let neon1 save payment instructions per organization (e-Transfer address, Zelle, cheque payee) and print them on every issued invoice.

## no call: Close a quick fix automatically when its one final invoice is fully paid, and sa (1)

- TSP-E01 #149 gap: Close a quick fix automatically when its one final invoice is fully paid, and say so in the activity.
