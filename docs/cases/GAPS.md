# Case replay gaps

75 non-native events across 6 cases, in 18 groups, most common first.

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

## GET /t/:id/projects/:id not recorded: project.viewed (11)

- BLK-E01 #10 gap: Show Jo the operator's project read in the audit trail.
- BLK-E01 #32 gap: Keep the operator's read of the approved scope in Jo's audit history.
- BLK-E01 #48 gap: Include the operator in the list of people who read Repair desk.
- BLK-E01 #58 gap: Retain the operator read before handover.
- MOD-E01 #11 gap: Audit the engineer's first look at the yard project.
- MOD-E01 #32 gap: Audit access to the signed scope by neon1.
- SEC-E01 #49 gap: Audit the engineer's view of the blocked check.
- SEC-E01 #61 gap: Show the operator's review of Ian's evidence in Activity.
- TSP-E01 #6 gap
- TSP-E01 #48 gap
- TSP-E01 #136 gap

## GET /t/:id/projects/:id not recorded: invoice.opened (7)

- BLK-E01 #63 gap: Audit opening the $900 draft separately from browsing the project.
- BLK-E01 #71 gap: Identify the operator opening the balance before crediting payment.
- WFA-E01 #74 gap: Audit who reads the draft invoice in the project.
- WFA-E01 #78 gap: Keep an audit record when Bea checks the final bill.
- WFA-E01 #82 gap: Track the invoice read before applying a check.
- MOD-E01 #70 gap: Record the operator viewing the final invoice.
- SEC-E01 #76 gap: Log the operator opening the issued bill in the project.

## GET /t/:id/agreement not recorded: agreement.opened (5)

- BLK-E01 #28 gap: Record which edition Jo opened before signing.
- WFA-E01 #26 gap: Show when Bea opened the terms she signed.
- MOD-E01 #28 gap: Log which edition Jo opened before signing.
- SEC-E01 #25 gap: Audit the agreement edition Jo opened before signing.
- TSP-E01 #43 gap

## GET /t/:id/projects/:id/items/:id/comments not recorded: invoice.opened (5)

- BLK-E01 #68 gap: Record Jo opening the issued bill with its discussion.
- MOD-E01 #74 gap: Show Jo's invoice read separately from payment.
- MOD-E01 #77 gap: Audit which invoice the engineer matched to the check.
- SEC-E01 #74 gap: Audit Jo reading the invoice and its history before paying.
- TSP-E01 #140 gap

## GET /t/:id/projects/:id/items/:id/comments not recorded: item.viewed (4)

- MOD-E01 #21 gap: Keep the operator read of Jo's measurements in the audit trail.
- MOD-E01 #38 gap: Record access to the cable plan.
- MOD-E01 #56 gap: Audit the operator opening the fuel issue.
- SEC-E01 #11 gap: Show Jo when neon1 opened her request.

## GET /t/:id/projects/:id/contract not recorded: page.viewed (2)

- MOD-E01 #80 gap: Audit the final review of contract dates.
- SEC-E01 #82 gap: Keep the operator's defect period review in the tenant audit.

## POST /t/:id/projects/:id/items/:id/comments no email to op (2)

- TSP-E01 #70 gap
- TSP-E01 #112 gap

## POST /t/:id/projects/:id/items/:id/comments no email to renata, inez (1)

- TSP-E01 #39 gap

## POST /t/:id/projects/:id/items/:id/approve no email to op (1)

- TSP-E01 #45 gap

## POST /t/:id/projects/:id/items/:id/comments no email to renata, marcus (1)

- TSP-E01 #76 gap

## POST /t/:id/projects/:id/items A quick fix has one quote and one signature, so a follow-on job can only be reco (1)

- TSP-E01 #97 workaround: From a quick fix, offer the client a second quick fix that carries the notes and accounts found so far, instead of a change to a job that is nearly done.

## POST /t/:id/projects/:id/items/:id/comments no email to renata (1)

- TSP-E01 #98 gap

## POST /t/:id/projects/:id/handover/accept no email to op (1)

- TSP-E01 #134 gap

## PATCH /t/:id/projects/:id/invoices/:id not recorded: invoice.updated (1)

- TSP-E01 #137 gap

## POST /t/:id/projects/:id/items/:id/comments no email to inez (1)

- TSP-E01 #143 gap

## no call: Let neon1 save payment instructions per organization (e-Transfer address, Zelle, (1)

- TSP-E01 #144 gap: Let neon1 save payment instructions per organization (e-Transfer address, Zelle, cheque payee) and print them on every issued invoice.

## no call: Close a quick fix automatically when its one final invoice is fully paid, and sa (1)

- TSP-E01 #149 gap: Close a quick fix automatically when its one final invoice is fully paid, and say so in the activity.
