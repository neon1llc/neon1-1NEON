# Case replay gaps

756 non-native events across 72 cases, in 385 groups, most common first.

## GET /me not recorded: member.signedin (157)

- BLK-E01 #9 gap: Record the operator's return to the client workspace as member.signedin.
- BLK-E01 #19 gap: Identify Pradeep's sign-in before reviewing the shop records.
- BLK-E01 #31 gap: Log the engineer's return for setup.
- BLK-E01 #47 gap: Show the operator session that followed the second delivery test.
- BLK-E01 #57 gap: Record the delivery session under Pradeep's identity.
- BLK-E01 #70 gap: Log who returned to post the check.
- CSW-E08 #296 gap
- CSW-E08 #332 gap
- CSW-E08 #383 gap
- CSW-E08 #470 gap
- CSW-E08 #533 gap
- WFA-E01 #1 gap: Record the operator’s sign-in before the first organization exists.
- and 145 more

## PATCH /t/:id/projects/:id/invoices/:id not recorded: invoice.updated (55)

- BLK-E03 #161 gap: Draft the final invoice with every approved change as its own line, and write invoice.updated with who changed which lines and the totals before and after.
- BLK-E04 #292 gap: Draft the final invoice with every approved change as its own line, and write invoice.updated with who changed which lines and the totals before and after.
- BLK-E06 #283 gap: Draft the final invoice with every approved change as its own line, and write invoice.updated with who changed which line.
- BLK-E06 #307 gap: Write invoice.updated with who changed the draft and what the note said before and after.
- CSW-E01 #165 gap: Include every agreed change request in the suggested final invoice, with its own line and the date it was agreed.
- CSW-E03 #137 gap: Include approved changes with a cost in the suggested final invoice, and write invoice.updated when lines are edited.
- CSW-E04 #318 gap: Draft the final invoice with every agreed change as its own line, and write invoice.updated with the lines that changed.
- CSW-E05 #325 gap: Draft the final invoice with each agreed change as its own line, and write invoice.updated with the lines that changed.
- CSW-E06 #310 gap: A credit note raised against the work, applied to whatever invoice is next, with its own reason on the record.
- CSW-E07 #538 gap: Let an invoice line point to an agreed change and carry the client's PO number as its own field.
- WFA-E04 #109 gap: Write invoice.updated when a draft's lines, note or terms change, with who changed it.
- WFA-E04 #336 gap: Put approved changes into the closing draft that handover creates, and write invoice.updated when a draft's lines change.
- and 43 more

## POST /t/:id/projects/:id/pages/main/sync not recorded: page.updated (42)

- BLK-E02 #4 gap: Write page.updated, with who saved and when, each time a project page changes; the words stay out of the log.
- BLK-E02 #81 gap: Write page.updated for every saved edit, so the page's history names each person who changed it.
- BLK-E02 #101 gap: Write page.updated for every saved edit, so the account's last real change is visible.
- CSW-E02 #5 gap: Write page.updated with the editor's name when a page is saved, so the first draft has an author.
- CSW-E02 #16 gap: Write page.updated with the editor's name when a page is saved.
- CSW-E02 #25 gap: Write page.updated with the editor's name when a page is saved.
- CSW-E02 #46 gap: Write page.updated with the editor's name when a page is saved.
- CSW-E02 #66 gap: Write page.updated with the editor's name when a page is saved.
- CSW-E02 #82 gap: Write page.updated with the editor's name when a page is saved.
- CSW-E02 #101 gap: Write page.updated with the editor's name when a page is saved.
- CSW-E02 #108 gap: Write page.updated with the editor's name when a page is saved.
- CSW-E02 #143 gap: Write page.updated with the editor's name when a page is saved.
- and 30 more

## POST /t/:id/projects/:id/items/:id/approve no email to op (12)

- BLK-E08 #71 gap
- CSW-E01 #70 gap: Email neon1 when a decision is approved or a change is agreed, with the signer and the option.
- CSW-E04 #106 gap: Email neon1 when a decision is approved, with the signer, the option and the conditions they added.
- CSW-E05 #105 gap: Email neon1 when a decision is approved, with the signer, the option and the conditions they added.
- CSW-E07 #162 gap: Email neon1 when a decision is approved, with the signer, the option and the conditions they added.
- CSW-E08 #183 gap: Approving an option emails Pradeep, so a signature is never found by accident.
- CSW-E09 #276 gap: Email neon1 when a decision maker approves an option, so the start of work does not wait on someone looking.
- CDA-E01 #43 gap
- NET-E01 #61 gap
- NET-E05 #101 gap
- NET-E07 #127 gap: Email the operator on decision.approved, with the conditions the approver typed.
- TSP-E01 #45 gap

## GET /t/:id/projects/:id/items/:id/comments not recorded: invoice.opened (10)

- BLK-E01 #68 gap: Record Jo opening the issued bill with its discussion.
- BLK-E04 #295 gap: Write invoice.opened when someone opens an issued invoice, with who and when.
- CDA-E01 #144 gap
- MOD-E01 #74 gap: Show Jo's invoice read separately from payment.
- MOD-E01 #77 gap: Audit which invoice the engineer matched to the check.
- NET-E07 #461 gap: Record invoice.opened as an audit event when a billing contact opens an invoice.
- SEC-E01 #74 gap: Audit Jo reading the invoice and its history before paying.
- SEC-E07 #152 gap: Audit Walter opening the invoice and its history before he pays.
- TSP-E01 #140 gap
- TSP-E04 #208 gap: Write invoice.opened in the audit tier when a client opens an invoice or its comment thread.

## POST /t/:id/projects/:id/items/:id/accept expected 200, got 403: Only this project's decision maker can approve. An admin  (10)

- MOD-E08 #500 gap: Let the person a handoff step is assigned to accept it with a typed signature, and keep the decision maker's acceptance for the handover as a whole.
- MOD-E08 #501 gap: Let the person a handoff step is assigned to accept it with a typed signature, and keep the decision maker's acceptance for the handover as a whole.
- MOD-E08 #502 gap: Let the person a handoff step is assigned to accept it with a typed signature, and keep the decision maker's acceptance for the handover as a whole.
- NET-E08 #591 gap: Let the person a handoff step is assigned to accept it with a typed signature, and keep the decision maker's acceptance for the handover as a whole.
- NET-E08 #593 gap: Let the person a handoff step is assigned to accept it with a typed signature, and keep the decision maker's acceptance for the handover as a whole.
- NET-E08 #595 gap: Let the person a handoff step is assigned to accept it with a typed signature, and keep the decision maker's acceptance for the handover as a whole.
- NET-E08 #597 gap: Let the person a handoff step is assigned to accept it with a typed signature, and keep the decision maker's acceptance for the handover as a whole.
- SEC-E07 #490 gap: Let the person a handover step is assigned to accept it, with their own signature, even when they are an editor.
- SEC-E08 #567 gap: Let the person a handoff item names as its owner accept it, in addition to the decision maker.
- SEC-E08 #568 gap: Let the person a handoff item names as its owner accept it, in addition to the decision maker.

## GET /t/:id/projects/:id not recorded: project.viewed (9)

- BLK-E03 #9 gap: Write project.viewed in the audit tier whenever super opens a prospect's or client's project.
- BLK-E06 #9 gap: Write project.viewed in the audit tier whenever super opens a prospect's or client's project.
- CSW-E03 #12 gap: Write project.viewed in the audit tier whenever super opens a prospect or client project, so the owner can see when neon1 looked.
- CSW-E06 #12 gap: Write project.viewed in the audit tier whenever super opens a prospect or client project, so the owner can see when neon1 looked.
- WFA-E06 #9 gap
- MOD-E03 #11 gap: Write project.viewed in the audit tier whenever super opens a prospect's project, so its owner can see when neon1 looked.
- MOD-E06 #9 gap: Write project.viewed in the audit tier whenever super opens a prospect's or client's project
- NET-E06 #9 gap: Write project.viewed in the audit tier whenever super opens a prospect's or client's project
- TSP-E03 #8 gap: Write project.viewed in the audit tier whenever super opens a prospect or client project, so the owner can see when neon1 looked.

## POST /t/:id/docs expected 201, got 400: A new account can add PDFs, pictures, text, CSV, and Word (9)

- CSW-E02 #61 gap: Accept .ics calendar files in a free account, since a calendar export is the plainest way to show what a console would read.
- WFA-E02 #42 gap: Say up front which file types a free account takes, and let an item hold a link to a video kept elsewhere.
- WFA-E03 #26 gap: Let a prospect upload a short screen or phone video under the size limit, because showing a workflow is how people explain one.
- CDA-E02 #86 gap: Let a free account attach plain-text configuration files such as YAML, JSON, and Terraform, scanned like any other upload.
- CDA-E03 #21 gap: Let a prospect upload a compressed text listing or log under the size limit, scanned like any other file.
- MOD-E02 #16 gap: Let a free account attach a legacy database file to an assessment request, held and never opened until neon1 and the client agree to look.
- MOD-E03 #24 gap: Let neon1 ask for one named file and accept it from a free account whatever its type: POST /t/{org}/docs against a file_request item.
- SEC-E03 #13 gap: Let a prospect add plain-text config and log exports (virus-checked, size-limited), because security evidence is often a config or a log and not a document.
- TSP-E02 #95 gap: Let an account hold an archive file for a short time, marked for download by the people on the item, or say plainly on the Files page what is accepted.

## POST /t/:id/projects/:id/handover/accept no email to op (8)

- CSW-E04 #323 gap: Email neon1 when a handover is accepted, with the signer, the note and any quote they allowed.
- CSW-E05 #330 gap: Email neon1 when a handover is accepted, with the signer, the note and any quote they allowed.
- CSW-E07 #574 gap: Email neon1 when a handover is accepted, with the signer, the note and any quote they allowed.
- WFA-E08 #521 gap: Email the lead engineer when a client accepts a handover and signs it.
- WFA-E09 #404 gap: Email the lead engineer when a client accepts a handover and signs it.
- CDA-E01 #139 gap
- NET-E01 #193 gap
- TSP-E01 #134 gap

## GET /t/:id/projects/:id not recorded: invoice.opened (7)

- BLK-E01 #63 gap: Audit opening the $900 draft separately from browsing the project.
- BLK-E01 #71 gap: Identify the operator opening the balance before crediting payment.
- WFA-E01 #74 gap: Audit who reads the draft invoice in the project.
- WFA-E01 #78 gap: Keep an audit record when Bea checks the final bill.
- WFA-E01 #82 gap: Track the invoice read before applying a check.
- MOD-E01 #70 gap: Record the operator viewing the final invoice.
- SEC-E01 #76 gap: Log the operator opening the issued bill in the project.

## POST /t/:id/members/invite expected 201, got 403: A free account is full at 3 people. Deactivate someone to (7)

- BLK-E02 #120 gap: Let a volunteer-run free account add seasonal volunteers as viewers or editors beyond three, or let a seat be shared by role.
- CSW-E02 #122 gap: Let a free account add a fourth person for a handover, or let one seat be paused without removing a person.
- WFA-E02 #108 gap: Let a free account share a read-only link with someone outside it, such as a board chair, without using a seat.
- CDA-E02 #136 gap: Let a free account invite a temporary reviewer as a viewer for a set number of days, without taking a seat.
- MOD-E02 #85 gap: Let a free account add its decision maker as a viewer beyond the three seats, since a viewer changes nothing and the choice is theirs.
- SEC-E02 #42 gap: Let a free account add its board treasurer or chair as a read-only viewer beyond the three seats, since a viewer changes nothing and the one who approves spending has to see what is asked.
- TSP-E02 #70 gap: Let a free account add a fourth person as a viewer, so staff who only need to read an outage page can.

## POST /t/:id/projects/:id/items/:id/accept expected 200, got 403: That opens once we're working together. Email hello@neon1 (7)

- BLK-E02 #152 gap: Let a free account's editor accept a handover step with a typed signature, so the committee's knowledge transfer has a record.
- BLK-E09 #206 gap: Let a free account's editor accept a handover step with a typed signature, so the lead-to-lead transfer has a record.
- CSW-E02 #133 gap: Let a member accept a handover step on a free account, with a typed name and a date: POST /t/{org}/projects/{pid}/items/{iid}/accept.
- WFA-E02 #117 gap: Let a free account's admin record the acceptance of a finished step, with a note and a typed name.
- CDA-E02 #153 gap: Let a free account's admin accept a handover item with a typed signature and a note.
- SEC-E02 #142 gap: Let a free account's editor accept a handover step with a typed name and a note, so a training sign-off has a signature and a date.
- TSP-E02 #161 gap: Let a member accept a handover step on a free account, with a typed name and a date: POST /t/{org}/projects/{pid}/items/{iid}/accept.

## GET /t/:id/projects/:id/items/:id/comments not recorded: item.viewed (6)

- CSW-E05 #48 gap: Write item.viewed (access tier for members, audit tier for a super) when an item's comments are opened.
- MOD-E01 #21 gap: Keep the operator read of Jo's measurements in the audit trail.
- MOD-E01 #38 gap: Record access to the cable plan.
- MOD-E01 #56 gap: Audit the operator opening the fuel issue.
- SEC-E01 #11 gap: Show Jo when neon1 opened her request.
- TSP-E09 #149 gap

## POST /t/:id/docs expected 201, got 409: A new account holds up to 10 files. Email hello@neon1.tec (5)

- BLK-E09 #281 gap: Let a free account keep a few more files, or let it replace a superseded file in place, since a year of budgets and contracts is more than ten.
- BLK-E09 #455 gap: Let a free account keep a few more files, or let it replace a superseded file in place, since a year of budgets and contracts is more than ten.
- WFA-E02 #91 gap: Let a free account that fills its ten files keep storing grantee proof, by raising the count or taking links.
- NET-E02 #101 gap: Show how many of a free account's 10 files are used, and let a person swap one file for another without deleting blind.
- TSP-E02 #151 gap: Show how many files are left when a free account is close to the limit, and let an admin archive one.

## POST /t/:id/projects/:id/items/:id/approve expected 201, got 403: That opens once we're working together. Email hello@neon1 (5)

- CSW-E02 #111 gap: Let the decision maker mark a requirement list as agreed on a date, so later edits show as changes: POST /t/{org}/projects/{pid}/items/{iid}/approve.
- WFA-E02 #148 gap: Let a free account approve a proposal it was sent, and move it to a client account when it does.
- WFA-E03 #35 gap: Let a prospect's decision maker sign and approve the paid first step, or tell them neon1 is promoting the account and show when.
- SEC-E02 #99 gap: Let a free account's decision maker approve an option neon1 wrote, with a typed name and the date, so a donated session is agreed in writing.
- TSP-E02 #153 gap: Let a free account's decision maker approve a proposal it was sent, with the approver's note about who else said yes.

## POST /t/:id/projects/:id/items/:id/approve-change no email to op (5)

- CSW-E04 #204 gap: Email neon1 when a change is agreed, with who approved it, the cost and the date it moves to.
- CSW-E04 #227 gap: Email neon1 when a change is agreed, with who approved it, the cost and the date it moves to.
- CSW-E04 #334 gap: Email neon1 when a change is agreed, with who approved it, the cost and the date it moves to.
- CDA-E01 #93 gap
- NET-E01 #125 gap

## POST /t/:id/projects/:id/items/:id/comments no email to op (5)

- CDA-E01 #75 gap
- NET-E01 #171 gap
- NET-E03 #58 gap: Email the project lead when a client comments on a proposal option, and the client when neon1 replies there.
- TSP-E01 #70 gap
- TSP-E01 #112 gap

## POST /t/:id/projects/:id/items/:id/approve-change expected 200, got 403: That opens once we're working together. Email hello@neon1 (3)

- BLK-E02 #129 gap: Let a free account's admin put initials on a change that adds cost, so the board's approval has a record in the page.
- WFA-E02 #72 gap: Let a free account's admin record who approved a change that moves a date or spends granted money.
- CDA-E02 #127 gap: Let a free account's decision maker approve a change that adds cost, with initials and a date.

## POST /t/:id/projects/:id/pages/:id/sync not recorded: page.updated (3)

- BLK-E02 #145 gap: Write page.updated for every saved edit, so a committee page's authors and dates survive the person who wrote it.
- CSW-E02 #129 gap: Write page.updated with the editor's name when a page is saved.
- CSW-E02 #132 gap: Write page.updated with the editor's name when a page is saved.

## POST /t/:id/projects/:id/items A client's written yes to a slice is a sign-off item closed by hand, with no sig (3)

- CSW-E06 #178 workaround: A slice acceptance that carries a typed signature, the date, and the invoice it releases.
- CSW-E06 #223 workaround: A slice acceptance that carries a typed signature, the date, and the invoice it releases.
- CSW-E06 #271 workaround: A slice acceptance that carries a typed signature, the date, and the invoice it releases.

## POST /t/:id/projects/:id/items A phase acceptance is a sign-off item closed by hand, with no typed signature an (3)

- CSW-E08 #385 workaround: A phase acceptance that carries a typed signature, the date, and the invoice it releases.
- CSW-E08 #461 workaround: A phase acceptance that carries a typed signature, the date, and the invoice it releases.
- CSW-E08 #525 workaround: A phase acceptance that carries a typed signature, the date, the invoice it releases, and a list of what was agreed but not delivered.

## PATCH /t/:id/projects/:id not recorded: project.updated (3)

- WFA-E09 #174 gap: Write project.updated with the health before and after when a lead sets it.
- CDA-E07 #237 gap: Write project.updated, with the health before and after, when a project's health is set.
- CDA-E07 #451 gap: Write project.updated, with the health before and after, when a project's health is set.

## POST /t/:id/projects/:id/items/:id/comments no email to dana (3)

- CDA-E01 #89 gap
- NET-E01 #12 gap
- NET-E01 #123 gap

## PATCH /t/:id/projects/:id/items/:id A handover step that depends on a date after the handover has to be marked done  (3)

- CDA-E03 #157 workaround
- CDA-E05 #324 workaround: Let a handover step carry a done-by date and count as accepted-pending until then.
- CDA-E07 #589 workaround: Let a handover step be accepted with a dated condition, and show it as pending until that date.

## POST /t/:id/projects/:id/items expected 201, got 409: A new account holds up to 50 items in a project. Email he (2)

- BLK-E02 #74 gap: Let a free account load a whole sheet: import a CSV of tasks as items, or raise the open-item limit when the rows are dated work.
- BLK-E09 #333 gap: Count only live work toward a free account's item limit, or lift it for the four weeks around the event.

## POST /t/:id/projects/:id/items expected 201, got 403: Options are proposed by neon1. Add a request instead, and (2)

- BLK-E02 #111 gap: Let any account write options for its own decisions and compare them with cost and a recommended pick, as neon1's quote does: POST /t/{org}/projects/{pid}/quote
- CDA-E02 #60 gap: Let a free account's editor write and score options on a project, so a plan can be compared before its owner approves one.

## no call: Let a free account log a vendor's invoice against a budget line, with amount, du (2)

- BLK-E02 #113 gap: Let a free account log a vendor's invoice against a budget line, with amount, due date, and paid or unpaid, as invoice items do for neon1: POST /t/{org}/projects/{pid}/invoices
- BLK-E09 #457 gap: Let a free account log a vendor's invoice against a budget line, with amount, due date, and paid or unpaid: POST /t/{org}/projects/{pid}/invoices

## POST /t/:id/projects/:id/items A board vote on a vendor award is a sign-off item people close by hand, with no  (2)

- BLK-E06 #100 workaround: A work approval on a vendor award: the amount, who may approve at that amount, and a signed yes or no that stays on the record.
- BLK-E06 #316 workaround: A work approval on a vendor award: the amount, who may approve at that amount, and a signed yes or no that stays on the record.

## POST /t/:id/docs expected 201, got 400: A new account can add files up to 10 MB. (2)

- CSW-E02 #68 gap: Let a free account keep one larger spreadsheet, or say how to split it, since a survey export is the plainest evidence of what a console must hold.
- TSP-E02 #71 gap: Say the file limit before upload starts, and offer to shrink a scan to fit instead of failing.

## POST /t/:id/chat no email to delphine (2)

- CSW-E03 #52 gap: Email a member again when neon1 writes after a week of silence, even if they have not opened the earlier reply.
- CSW-E03 #61 gap: Email a member again when neon1 writes after a week of silence, even if they have not opened the earlier reply.

## PATCH /t/:id/projects/:id/invoices/:id There is no field for the client's purchase order number, so it goes in the note (2)

- CSW-E05 #111 workaround: Add a purchase order number to the invoice, printed on its face and searchable.
- CSW-E07 #168 workaround: Add a purchase order field to an invoice, printed on its face and in the exported file.

## POST /t/:id/projects/:id/items/:id/comments no email to colm (2)

- CDA-E01 #53 gap
- CDA-E01 #69 gap

## POST /t/:id/projects/:id/items not recorded: task.assigned (2)

- CDA-E03 #67 gap: Write task.assigned for every assignee, including neon1's engineer, so the activity feed shows who owns each task.
- NET-E09 #61 gap

## GET /t/:id/projects/:id/contract not recorded: page.viewed (2)

- MOD-E01 #80 gap: Audit the final review of contract dates.
- SEC-E01 #82 gap: Keep the operator's defect period review in the tenant audit.

## PATCH /t/:id/projects/:id/items/:id Marking a file request done writes no activity line, so nothing records who clos (2)

- MOD-E09 #58 workaround: Write file_request.updated when a file request changes status.
- MOD-E09 #67 workaround: Write file_request.updated when a file request changes status.

## GET /t/:id/projects/:id/contract not recorded: contract.opened (2)

- SEC-E06 #341 gap
- SEC-E08 #571 gap: Write contract.opened in the audit tier when someone reads the contract states.

## POST /t/:id/projects/:id/items/:id/approve expected 201, got 403: Only this project's decision maker can approve. An admin  (2)

- SEC-E07 #103 gap: Let a named second approver, such as the CFO, co-sign an option over a set amount before the decision takes effect.
- SEC-E08 #108 gap: Let a named second approver, such as the VP Finance, co-sign an option above a set amount before the decision takes effect.

## PATCH /t/:id/projects/:id/items/:id not recorded: file_request.updated (2)

- SEC-E09 #34 gap
- SEC-E09 #39 gap

## GET /t/:id/export/history not recorded: export.downloaded (2)

- SEC-E09 #410 gap
- TSP-E09 #478 gap

## POST /t/:id/projects/:id/move The first lane of Core waits on an approved option, which a self-run plan never  (1)

- BLK-E02 #35 workaround: Let an account that runs its own work leave Needs without an approved option, and say so in the lane.

## POST /t/:id/projects/:id/items/:id/comments The bids and the pick live in a comment because options are neon1's alone. (1)

- BLK-E02 #112 workaround

## PATCH /t/:id/projects/:id/items/:id expected 200, got 409: This change affects the agreed time or cost, so it waits  (1)

- BLK-E02 #130 gap: Let a change be closed with its approval noted in words when the account can't give initials.

## PATCH /t/:id/projects/:id/items/:id The cost moves out of the field so the change can close, so no report of changes (1)

- BLK-E02 #131 workaround

## PATCH /t/:id/members/:id A seat can only be freed by deactivating a person, so the marketing history stay (1)

- BLK-E02 #148 workaround: Let a free account keep finished contributors as viewers without counting against its three people.

## POST /t/:id/projects/:id/items/:id/comments no email to gil, priscilla (1)

- BLK-E04 #17 gap: Email the people a comment names (here Gil and Priscilla) when it asks them a question, instead of leaving it for their next sign-in.

## no call: A per-room request link or QR that opens a short form (building, room, what is w (1)

- BLK-E04 #53 gap: A per-room request link or QR that opens a short form (building, room, what is wrong, photo) for anyone, held for review in pending, with no account.

## no call: Import a CSV or Excel sheet into a project as items (vendors as assets, open job (1)

- BLK-E04 #95 gap: Import a CSV or Excel sheet into a project as items (vendors as assets, open jobs as requests), with a preview and a column map.

## POST /t/:id/projects/:id/items/:id/triage expected 201, got 403: Triage decisions are neon1's. (1)

- BLK-E04 #171 gap: Let an organization's admin, or the person the project names as reviewer, triage requests (accept, decline, snooze, duplicate) and set their priority in one step.

## POST /t/:id/projects/:id/items A church's own approval of a vendor job over its limit is recorded as a sign-off (1)

- BLK-E04 #208 workaround: A work approval on a request: the amount, who may approve at that amount (Gil to $2,500, the finance committee above), and a signed yes or no that stays on the job.

## POST /t/:id/projects/:id/items 1NEON has no repeating tasks, so a yearly check is a dated task entered again ea (1)

- BLK-E04 #209 workaround: A repeat on a task or request template (yearly, monthly) that opens the next one when the last is done, with the vendor and last cost carried over.

## POST /t/:id/events The monthly filter change lives on the calendar, not on a job someone can close, (1)

- BLK-E04 #219 workaround: A repeating task that is closed each time with who did it and what it cost.

## POST /t/:id/projects/:id/items/:id/comments no email to callum (1)

- BLK-E05 #176 gap: Email a person when a comment addresses them by name or asks them for a decision.

## POST /t/:id/projects/:id/invoices A voided deposit invoice cannot be reissued from the decision, so the replacemen (1)

- BLK-E06 #86 workaround: Reissue a voided invoice from its own page with the PO number added and the old invoice linked.

## POST /t/:id/projects/:id/items A contractor's change order is a change item with free-text cost. There is no co (1)

- BLK-E06 #323 workaround: A construction contract ledger: original sum, each change order with its amount and approver, the revised sum, and contingency remaining, so a total that cannot grow can be watched.

## POST /t/:id/projects/:id/items A credit from the contractor is a change item with a negative cost typed as text (1)

- BLK-E06 #334 workaround: Let a change order carry a signed amount against the contract sum and update contingency remaining.

## POST /t/:id/projects/:id/items/:id/comments 1NEON has one decision maker per project and one approval. A committee quorum or (1)

- BLK-E07 #50 workaround: Let a project name an approval rule by amount (who signs up to a limit, who signs above it, how many of a committee must answer) and record each signer on the decision.

## POST /t/:id/docs Dewey sends the quote by email and Pradeep uploads it for him; a vendor who isn' (1)

- BLK-E07 #100 workaround: A file request an outside vendor can answer from a link, without an account, that lands on the item and shows who sent it.

## POST /t/:id/projects/:id/items/:id/comments A client can't build their own saved view across both projects. Saved views are  (1)

- BLK-E07 #167 workaround: Let any member save a personal view across projects, such as everything waiting on a named outside party, by date.

## POST /t/:id/views A shared view belongs to one project, so the two buildings need two views and Im (1)

- BLK-E07 #169 workaround: A shared view that spans every project in the organization, so one list can hold what is waiting on Holman at both sites.

## POST /t/:id/projects/:id/items The answer is owed by Yvette, who isn't a member, so the item can't be assigned  (1)

- BLK-E07 #179 workaround: Let an item be assigned to an outside contact with a due date, send them an email reminder, and let them answer by replying.

## POST /t/:id/projects/:id/items A landlord's change order is not neon1's change, but the change record is the ne (1)

- BLK-E07 #201 workaround: A third-party change order type with the vendor's number, price, days added, the approvers it needs, and its effect on the budget line, kept apart from neon1's own changes.

## POST /t/:id/projects/:id/items/:id/approve-change Four committee members answered by email and Tad records the agreement alone; th (1)

- BLK-E07 #206 workaround: Record each approver's yes on a change, with how many are needed, so a committee vote leaves every signer on the decision.

## POST /t/:id/projects/:id/items Holman's change order for the annex is logged as a change item. Its price is Hol (1)

- BLK-E07 #309 workaround: A third-party change order type with the vendor's number, price, days added, the approvers it needs, and its effect on the budget line.

## POST /t/:id/projects/:id/items/:id/approve-change expected 200, got 403: Only this project's decision maker can approve. An admin  (1)

- BLK-E07 #312 gap: Let a project name more than one approver with a limit each, so Imelda can approve a change under $5,000 and the decision record shows her limit.

## POST /t/:id/projects/:id/items Holman's second change order is held as a change item, and the approval comes fr (1)

- BLK-E07 #316 workaround: A third-party change order type with the vendor's number, price, days added, the approvers it needs, and its effect on the budget line.

## POST /t/:id/projects/:id/items/:id/approve-change The committee's three yeses live in email and Tad's comment; the record shows on (1)

- BLK-E07 #320 workaround: Record each approver's yes on a change, with how many are needed, so a committee vote leaves every signer on the decision.

## POST /t/:id/projects/:id/items The plumber who owes the fix is not a member of the page, so the task is mine to (1)

- BLK-E07 #340 workaround: Assign an item to an outside contact with a due date and an emailed reminder, so Holman's trades can see and answer what they owe.

## POST /t/:id/docs/:id/done?p=:id The file uploads, but the page has no proper place for a certificate proving old (1)

- BLK-E07 #450 workaround: A records-disposal item type with the certificate, who witnessed it and what was destroyed.

## POST /t/:id/docs/:id/done?p=:id The cost summary is a spreadsheet Pradeep built by hand from the vendors' quotes (1)

- BLK-E07 #474 workaround: A budget for the client's own spending: allowance, committed, invoiced and paid by vendor, with each approved change order moving the line.

## POST /t/:id/projects/:id/items/:id/comments Tad asks to see the budget as the work goes: allowance, committed, invoiced and  (1)

- BLK-E07 #477 workaround: A budget for the client's own spending: allowance, committed, invoiced and paid by vendor, with each approved change order moving the line.

## POST /t/:id/projects/:id/invoices/:id/dispute Nothing is wrong with the invoice; Tamarack's accounts payable just needs a purc (1)

- BLK-E07 #495 workaround: Let the payer mark part of an invoice 'held for purchase order' with an expected release date, without calling it a dispute.

## POST /t/:id/docs/:id/done?p=:id Sheet A-5 replaces one page of the as-built set. 1NEON can't make the new file a (1)

- BLK-E07 #500 workaround: Upload a new version of a file that keeps the old one in its history and shows only the current version by default.

## POST /t/:id/projects/:id/handover/accept expected 200, got 403: Only this project's decision maker can approve. An admin  (1)

- BLK-E07 #522 gap: Let a project name who accepts a handover separately from who approves spending, so a program director can accept the site he runs.

## POST /t/:id/projects/:id/parts expected 201, got 409: Overlaps Vendor choice, Mar 15 to Apr 16. Pick dates afte (1)

- BLK-E08 #87 gap: Allow parts to overlap, or add parallel workstreams inside a project, so content, build and training can each carry dates.

## no call: Keep numbered versions of a file under one name, with who replaced it and when. (1)

- BLK-E08 #176 gap: Keep numbered versions of a file under one name, with who replaced it and when.

## POST /t/:id/projects/:id/relations expected 201, got 409: Records can't be related. (1)

- BLK-E08 #208 gap: Let constraints and risks take relations to tasks so a hard date can be shown blocking the work it limits.

## no call: Record a named vote (for, against, abstain) on a signoff so the result and any d (1)

- BLK-E08 #232 gap: Record a named vote (for, against, abstain) on a signoff so the result and any dissent sit on the item.

## no call: Share one deliverable's files read-only with an outside reviewer, with no member (1)

- BLK-E08 #360 gap: Share one deliverable's files read-only with an outside reviewer, with no membership and no other project pages.

## POST /t/:id/projects/:id/invoices/:id/dispute expected 200, got 403: The decision maker or an admin of your organization dispu (1)

- BLK-E08 #449 gap: Let a named billing contact open a dispute on an invoice without being an admin.

## PUT /t/:id/workflows A free account's admin can't open lane settings, so Pradeep saves the society's  (1)

- BLK-E09 #28 workaround: Let a free account's admin rename, add, and reorder the account's own lanes in Settings.

## no call: Let a free account's admin record a board vote on a document or a budget line wi (1)

- BLK-E09 #90 gap: Let a free account's admin record a board vote on a document or a budget line with the names and the file version, as an approval does for neon1's clients: POST /t/{org}/projects/{pid}/items/{iid}/approve

## PATCH /t/:id/members/:id A seat can only be freed by deactivating Beck, so he can no longer open the DPW  (1)

- BLK-E09 #201 workaround: Let a free account keep finished contributors as view-only readers without counting them against its three seats.

## PUT /t/:id/workflows Lane sets can only be changed by Pradeep for a free account, so every lane chang (1)

- BLK-E09 #211 workaround: Let a free account's admin edit and add lane sets, since the society's year is the only thing its lanes describe.

## no call: Let a free account compare vendor options with cost and a pick, as neon1's quote (1)

- BLK-E09 #238 gap: Let a free account compare vendor options with cost and a pick, as neon1's quote does: POST /t/{org}/projects/{pid}/quote

## DELETE /t/:id/docs/:id?p=:id Making room for a roster means deleting the first budget, so the record of what  (1)

- BLK-E09 #284 workaround: Keep superseded versions of a file under the same name in a free account and count only the latest one.

## POST /t/:id/projects expected 201, got 409: A new account holds up to 3 projects. Email hello@neon1.t (1)

- BLK-E09 #295 gap: Let a free account hold a fourth project, or let shifts live as a table inside an existing project instead of one item for each.

## PATCH /t/:id/members/:id Priya has to be deactivated to free a seat, so the DPW lead who built the equipm (1)

- BLK-E09 #379 workaround: Let a free account keep finished or away contributors as view-only readers without counting them against its three seats.

## POST /t/:id/projects/:id/items One item per crew with counts in its text is the nearest thing to a shift table, (1)

- BLK-E09 #384 workaround: Give a free account a shift table inside a project, with person, crew, day, and hours, instead of an item for each crew.

## PATCH /t/:id/members/:id Salome's season is over, but the only way to seat Priya again is to deactivate h (1)

- BLK-E09 #448 workaround: Let a free account keep finished contributors as view-only readers without counting them against its three seats.

## POST /t/:id/projects/:id/items The final accounts live in an update's text and on Corinne's own drive, so the n (1)

- BLK-E09 #456 workaround: Let a free account attach a spreadsheet to an update when its file room is full, or give a finished year's files a place that does not count against the ten.

## POST /t/:id/docs A wrong upload can only be deleted and sent again as a new file. Nothing links t (1)

- CSW-E01 #29 workaround: Let the uploader replace a file in place, keep the earlier copy in a visible file history, and show who replaced it and when.

## POST /t/:id/docs Lupe converts the calendar to CSV by hand, which drops the times and the invitat (1)

- CSW-E02 #62 workaround

## POST /t/:id/docs Priya sends only the CSM classes and leaves out CSPO and estimation, so the page (1)

- CSW-E02 #69 workaround

## POST /t/:id/projects/:id/invoices expected 201, got 403: That opens once we're working together. Email hello@neon1 (1)

- CSW-E02 #83 gap: Let a free account log a vendor bill against a project with an amount, a due date and paid or unpaid: POST /t/{org}/projects/{pid}/invoices.

## POST /t/:id/projects/:id/proposals expected 201, got 403: That opens once we're working together. Email hello@neon1 (1)

- CSW-E02 #113 gap: Let a free account request a priced proposal from the rows it has written, with the page and files attached: POST /t/{org}/projects/{pid}/proposals.

## PATCH /t/:id/members/:id expected 200, got 403: A free account has one admin; others are editors or viewe (1)

- CSW-E02 #123 gap: Let the admin of a free account hand the admin seat to another member, with a code, so the account follows the owner of the business.

## PATCH /t/:id/members/:id It works only because neon1's own seat counts as a second admin, and it leaves t (1)

- CSW-E02 #149 workaround

## POST /t/:id/members/invite expected 201, got 403: Your access level doesn't allow that. (1)

- CSW-E02 #151 gap: Let a free account name a second admin before the first one leaves, so the practice keeps control of its own people.

## no call: Record a returned or failed bank payment against the invoice with its reason, an (1)

- CSW-E04 #152 gap: Record a returned or failed bank payment against the invoice with its reason, and tell the payer.

## no call: Let an admin permanently purge a file uploaded by mistake, immediately, writing  (1)

- CSW-E04 #192 gap: Let an admin permanently purge a file uploaded by mistake, immediately, writing file.purged with who and why and no trace of the contents.

## no call: Let a decision list an approver outside the signer (a committee, with its date), (1)

- CSW-E05 #94 gap: Let a decision list an approver outside the signer (a committee, with its date), and block the signature until that approver has cleared it.

## no call: Let a task be assigned to an outside person by email, with a link that shows onl (1)

- CSW-E05 #137 gap: Let a task be assigned to an outside person by email, with a link that shows only that task and lets them comment or attach one file, without making them a member.

## POST /t/:id/projects/:id/items/:id/approve-change Edmund's committee required Beth to see any change over $2,500 before Lorraine a (1)

- CSW-E05 #198 workaround: Let a project name a second reviewer for changes over an amount, and keep the agree button off until that person has marked it seen.

## POST /t/:id/chat no email to marisol (1)

- CSW-E06 #60 gap: Email a member again when neon1 writes after a week of silence, even if they have not opened the earlier reply.

## POST /t/:id/projects/:id/invoices A voided progress invoice cannot be reissued from the decision, so the replaceme (1)

- CSW-E06 #233 workaround: Reissue a voided invoice as a new draft carrying the same lines, ready to correct.

## POST /t/:id/projects/:id/items expected 201, got 403: Your access level doesn't allow that. (1)

- CSW-E06 #259 gap: Let a viewer report an incident or request on a project they can see, without edit access to anything else.

## no call: Let a project name a second reviewer for changes over an amount, and keep the ag (1)

- CSW-E07 #158 gap: Let a project name a second reviewer for changes over an amount, and keep the agree button off until that person has marked it seen.

## POST /t/:id/projects/:id/items/:id/approve-change The approval conditions say a change over $5,000 must be seen by Gideon first. D (1)

- CSW-E07 #322 workaround: Let a project name a second reviewer for changes over an amount, and keep the agree button off until that person has marked it seen.

## POST /t/:id/projects/:id/invoices/:id/dispute Nothing is wrong with the amount. The payer needs proof that a second person saw (1)

- CSW-E07 #567 workaround: Show on each agreed change who else saw it before it was agreed, so a payer can read it from the change and not dispute the invoice.

## PATCH /t/:id/projects/:id/invoices/:id The drafted invoice has no field for the buyer's PO number, so it goes in the no (1)

- CSW-E08 #188 workaround

## PATCH /t/:id/projects/:id A delegation up to $5,000 for ten days is a limit Margo carries in her head, so  (1)

- CSW-E08 #352 workaround: Delegate approval to a named person for a date range and a dollar ceiling, writing delegation.created and delegation.ended.

## PATCH /t/:id/projects/:id/invoices/:id The invoice has no field for the buyer's PO number or the milestone it bills, so (1)

- CSW-E08 #390 workaround: Invoice fields for PO number, amendment number and the milestone or change order each line bills.

## POST /t/:id/projects/:id/items The decision about which agencies retire which service is a sign-off item closed (1)

- CSW-E08 #504 workaround: A signed decision item that carries a per-agency list with dates and its reason, immutable once signed.

## PATCH /t/:id/projects/:id/invoices/:id The suggested final invoice only knows the fixed price and the approved decision (1)

- CSW-E08 #565 workaround: A final invoice that lists each agreed change and its billing status, and the credits, so the reconciliation does not depend on a note.

## PATCH /t/:id/projects/:id/invoices/:id A note is the only place to say a purchase order is still to come, so it travels (1)

- CSW-E09 #283 workaround: A purchase order number field on the invoice that can be filled in after it is issued.

## PATCH /t/:id/projects/:id expected 200, got 403: neon1 changes the workflow once work has started. (1)

- CSW-E09 #363 gap: Let an organization's admin switch a project to another of the organization's own workflows after work has started, with the lane it lands in shown first.

## POST /t/:id/projects/:id/move Core's first lane waits on an approved option, which a fund running its own work (1)

- WFA-E02 #39 workaround: Let an account that runs its own work start in Execute without an approved option.

## POST /t/:id/projects/:id/items/:id/comments The link to the film lives in a comment and the item body, not in a field a repo (1)

- WFA-E02 #43 workaround

## POST /t/:id/projects/:id/items/:id/comments The approval lives in a comment, not on the change. (1)

- WFA-E02 #73 workaround

## POST /t/:id/projects/:id/items/:id/comments Proof lives in the chair's email, outside the page the board reads. (1)

- WFA-E02 #92 workaround

## no call: Send a reminder from an item's due date to the person it names, even outside the (1)

- WFA-E02 #100 gap: Send a reminder from an item's due date to the person it names, even outside the account, and show who was reminded and when.

## POST /t/:id/projects/:id/items/:id/comments The board reads a printout, so what it reads is already out of date when someone (1)

- WFA-E02 #109 workaround

## no call: Let a free account list money paid out against an item, with amount, check numbe (1)

- WFA-E02 #112 gap: Let a free account list money paid out against an item, with amount, check number, and date cleared: POST /t/{org}/projects/{pid}/invoices

## POST /t/:id/projects/:id/move The discovery and the build are one engagement, but the build's approval can't f (1)

- WFA-E03 #76 workaround

## POST /t/:id/projects/:id/invoices The discovery credit is a hand-typed negative line, not a link to the first proj (1)

- WFA-E03 #135 workaround

## POST /t/:id/projects/:id/items/:id/comments The invoice has no field for the client's PO number, so Pradeep types it into th (1)

- WFA-E04 #85 workaround

## no call: Let an issued invoice show the client's PO number and neon1's remit-to details ( (1)

- WFA-E04 #86 gap: Let an issued invoice show the client's PO number and neon1's remit-to details (ACH, W-9 link) as fields, and let an admin set a PO number once per project.

## POST /t/:id/projects/:id/items A business rule the client agreed lives as a constraint's free text, with no val (1)

- WFA-E04 #182 workaround: Let a project hold a business rule as a record with a value, an owner, an effective date and a history of changes, signed by the person who owns it.

## no call: Give each project an inbound address that turns an email into an item and notifi (1)

- WFA-E04 #222 gap: Give each project an inbound address that turns an email into an item and notifies the project's people, so a failure notice from a client's system opens an incident here.

## no call: Let an admin share one file or one deliverable with a named outside person by a  (1)

- WFA-E04 #304 gap: Let an admin share one file or one deliverable with a named outside person by a link that expires, and record each time it is opened.

## DELETE /t/:id/docs/:id?p=:id Every viewer can open every file on a project, so a file with a referee's remark (1)

- WFA-E05 #272 workaround

## no call: Let an admin or editor mark one file or item as visible only to named people, so (1)

- WFA-E05 #273 gap: Let an admin or editor mark one file or item as visible only to named people, so a viewer's access to the project never includes it.

## POST /t/:id/events A weekly check is a calendar entry, so each Friday has no result, no owner who t (1)

- WFA-E05 #296 workaround: Let a recurring check be an item that reappears each week, with who did it and what it found kept on that week's copy.

## PATCH /t/:id/projects/:id/items/:id Each reading is typed in by Pradeep from a count in Bayline's sheet, so the numb (1)

- WFA-E05 #303 workaround: Give a metric an inbound address a Zap can post a dated reading to, so a sheet's own count lands on the metric without anyone retyping it.

## PATCH /t/:id/projects/:id/items/:id Lena's own count has to be copied in by Pradeep, and the metric shows only the r (1)

- WFA-E05 #342 workaround: Let the client's own sheet post the reading, so the metric stays current without a visit.

## no call: POST /t/{org}/forms/{form}/submissions from a person outside the org should crea (1)

- WFA-E06 #284 gap: POST /t/{org}/forms/{form}/submissions from a person outside the org should create a request item linked to a library record and refuse with a stated reason when a gate check fails, writing a submission.rejected event.

## no call: PATCH /t/{org}/projects/{project}/items/{item} with a conflict list of member id (1)

- WFA-E06 #289 gap: PATCH /t/{org}/projects/{project}/items/{item} with a conflict list of member ids should hide the item and its comments from them, and write item.hidden_from events when a blocked member tries to open it.

## no call: POST /t/{org}/projects/{project}/items/{item}/agree-external should send an item (1)

- WFA-E06 #300 gap: POST /t/{org}/projects/{project}/items/{item}/agree-external should send an item's locked terms to named outside signers in order and write agreement.sent and agreement.signed events for each.

## no call: Let an admin limit an item, label or file to named members, so a district's find (1)

- WFA-E07 #44 gap: Let an admin limit an item, label or file to named members, so a district's findings are visible only to that district's people and the co-op office.

## no call: Let an admin permanently purge a file at once and write file.purged in the audit (1)

- WFA-E07 #58 gap: Let an admin permanently purge a file at once and write file.purged in the audit tier, for a file that should never have been uploaded.

## POST /t/:id/projects/:id/items/:id/comments 1NEON can't show one district's findings only to that district, so Pradeep keeps (1)

- WFA-E07 #106 workaround

## no call: Let parts overlap, or let a task carry its own window inside a part, so a real p (1)

- WFA-E07 #222 gap: Let parts overlap, or let a task carry its own window inside a part, so a real plan with parallel work keeps its shape.

## POST /t/:id/projects/:id/items A district's yes to its own row is recorded as a sign-off item that someone clos (1)

- WFA-E07 #267 workaround: An approval record with who may approve at what amount, a named delegate with dates, and a signed yes or no that stays on the item.

## PATCH /t/:id/projects/:id/items/:id One measure across eight districts has to be squeezed into a note on a single re (1)

- WFA-E07 #454 workaround: A metric with a series per site or label, so the eight districts' readings sit side by side and each district sees its own line.

## no call: A read-only link or guest seat for one item or file, with an end date, and an ac (1)

- WFA-E07 #485 gap: A read-only link or guest seat for one item or file, with an end date, and an access line in the activity log each time the guest opens it.

## no call: An invoices page for the organization admin, with each invoice state and a Quest (1)

- WFA-E07 #551 gap: An invoices page for the organization admin, with each invoice state and a Question this invoice button beside it.

## no call: Let an outside officer be invited to read and answer one incident item without b (1)

- WFA-E09 #223 gap: Let an outside officer be invited to read and answer one incident item without becoming a member of the organization.

## no call: Let an incident hold a retention period and a read-only link for one outside rev (1)

- WFA-E09 #227 gap: Let an incident hold a retention period and a read-only link for one outside reviewer, with each open of the link written to the audit trail.

## POST /t/:id/projects/:id/items A data-flow review is recorded as a sign-off item that someone closes by hand, w (1)

- WFA-E09 #245 workaround: Let a sign-off hold a checklist, say who confirmed each row and when, and keep it with the agreement.

## no call: Let a decision maker delegate approving changes up to a stated amount to one adm (1)

- WFA-E09 #274 gap: Let a decision maker delegate approving changes up to a stated amount to one admin for a stated range of dates, and write change.agreed with both names.

## POST /t/:id/views A client editor cannot save a view of their own, so Pradeep makes it and shares  (1)

- WFA-E09 #328 workaround: Let an editor save a personal view of their own work.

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

## POST /t/:id/projects/:id/items/:id/comments The options are typed into a comment because options are neon1's alone. (1)

- CDA-E02 #61 workaround

## no call: Let a free account's decision maker approve a plan with a typed name and the dat (1)

- CDA-E02 #64 gap: Let a free account's decision maker approve a plan with a typed name and the date, so the choice is on record: POST /t/{org}/projects/{pid}/items/{item}/approve

## POST /t/:id/projects/:id/move Execute asks for an approved option, which only neon1 can write, so the reason i (1)

- CDA-E02 #69 workaround

## no call: Let a free account keep vendor invoices against a project, with amount, due date (1)

- CDA-E02 #72 gap: Let a free account keep vendor invoices against a project, with amount, due date, and paid or open, as neon1 does for its own: POST /t/{org}/projects/{pid}/invoices

## POST /t/:id/docs The same file renamed to .txt, which makes the file's real type invisible to the (1)

- CDA-E02 #87 workaround

## no call: Let neon1 put a priced quote on a free account's project that its owner can read (1)

- CDA-E02 #161 gap: Let neon1 put a priced quote on a free account's project that its owner can read and approve in place: POST /t/{org}/projects/{pid}/quote/ with the same page a client sees

## POST /t/:id/chat no email to renata (1)

- CDA-E03 #52 gap: Email the sponsor about every neon1 chat message that announces a change to their account, until they have opened the chat.

## PATCH /t/:id/projects/:id/items/:id The reading is one number, so the four parts of April's bill sit in a typed note (1)

- CDA-E03 #171 workaround: Let a metric reading carry parts that add up to its value, and attach the source file.

## PATCH /t/:id/projects/:id/invoices/:id The invoice has no header field for the client's PO number or cost center, so it (1)

- CDA-E04 #77 workaround: Header fields on an invoice for the client's PO number and cost center, printed at the top, with invoice.updated written when a draft is edited.

## PATCH /t/:id/projects/:id/invoices/:id The PO number goes in the note because the invoice has no PO field, and the edit (1)

- CDA-E04 #168 workaround: Header fields on an invoice for the client's PO number and cost center, printed at the top, with invoice.updated written when a draft is edited.

## POST /t/:id/projects/:id/items/:id/comments The PO number can only ride in the invoice note, below the lines, so AP bounces  (1)

- CDA-E04 #233 workaround: A PO number field printed in the header of every invoice, set once on the approval and copied onto each invoice.

## PATCH /t/:id/projects/:id/items/:id A change window is approved as a sign-off item that Odette closes by hand once R (1)

- CDA-E04 #279 workaround: A change window on a project: date, start and end, who approves it (each person signs), and an audit event for each approval and for opening and closing the window.

## no call: An end date on operator access that removes it on that day and tells the client' (1)

- CDA-E04 #338 gap: An end date on operator access that removes it on that day and tells the client's admin it happened.

## POST /t/:id/projects/:id/invoices The PO number goes in the note again, below the lines, where AP does not read it (1)

- CDA-E04 #341 workaround: A PO number and cost center printed in the invoice header, set once on the approval.

## POST /t/:id/projects/:id/invoices The client's capital project code can only live in the invoice note, so each inv (1)

- CDA-E05 #235 workaround: A required invoice reference per client, such as a PO or project code, that blocks issuing when it is empty.

## PATCH /t/:id/projects/:id/items/:id A notice task can be marked done on the strength of a typed sentence; nothing as (1)

- CDA-E05 #251 workaround: Let a task require an attached file, such as a receipt or certified-mail card, before it can be marked done.

## POST /t/:id/projects/:id/items A go or no-go with four required approvers is one sign-off item with four commen (1)

- CDA-E05 #259 workaround: A gate item that lists its required approvers and turns green only when each has said yes, with the time of each answer.

## no call: A timed run-of-show for a cutover: steps with a clock time and an owner, ticked  (1)

- CDA-E05 #281 gap: A timed run-of-show for a cutover: steps with a clock time and an owner, ticked live by each person, with the actual times kept.

## PATCH /t/:id/projects/:id/items/:id A reading is one number, so August's five lines sit in a typed note and the Goog (1)

- CDA-E05 #345 workaround: Let a metric reading carry parts that add up to its value and attach the source file.

## POST /t/:id/projects/:id/items/:id/comments 1NEON cannot record the client's own yes to a purchase the client makes, so the  (1)

- CDA-E06 #192 workaround: Let the decision maker record approval of a purchase the client buys, with initials and date, and write purchase.agreed.

## PATCH /t/:id/projects/:id/items/:id Operator access has no end date in the product, so the January 21 removal depend (1)

- CDA-E07 #591 workaround: An end date on operator access that removes it that day and tells the client's admin it happened.

## PATCH /t/:id/projects/:id/items/:id A reading is one number, so the bill's parts and the carriers' charges that sit  (1)

- CDA-E07 #641 workaround: Let a reading carry its parts and a file, so a metric can show where the number came from.

## no call: Add a PO number field on the invoice, set before issue and printed in the PDF he (1)

- CDA-E08 #165 gap: Add a PO number field on the invoice, set before issue and printed in the PDF header, with a credit-and-reissue path.

## POST /t/:id/projects/:id/items A go or no-go is recorded as a work item with a comment from each person; there  (1)

- CDA-E08 #204 workaround: Let a signoff item collect a named yes or no from each listed approver with a time and a reason.

## POST /t/:id/projects/:id/items Each yes or no is a comment on a work item, so there is no list of who has and h (1)

- CDA-E08 #221 workaround: Show who has answered a signoff and who has not, with the time, on the item.

## POST /t/:id/projects/:id/items Each yes or no is a comment, and nothing stops an approver from changing a comme (1)

- CDA-E08 #262 workaround: Record a signoff answer as a dated entry that cannot be edited, only superseded.

## POST /t/:id/projects/:id/items Two decisions share one item because a signoff has no way to hold separate yes-o (1)

- CDA-E08 #296 workaround: Allow several named questions on one signoff, each with its own approvers and answers.

## POST /t/:id/projects/:id/items A signoff is a work item with comments; nothing records which approver answered, (1)

- CDA-E08 #309 workaround: List approvers on a signoff and show each answer with time and reason.

## POST /t/:id/projects/:id/items A signoff is a work item with comments; two decisions on one page again, with no (1)

- CDA-E08 #328 workaround: Allow several named questions on one signoff, each with its own approvers and answers.

## POST /t/:id/projects/:id/items A go or no-go is a work item with a comment from each person; nothing records wh (1)

- CDA-E08 #359 workaround: Let a signoff item collect a named yes or no from each listed approver with a time and a reason.

## no call: Add a vendor record to a project: name, contacts, contract end and notice dates, (1)

- CDA-E09 #20 gap: Add a vendor record to a project: name, contacts, contract end and notice dates, fees, and the files that govern them, so a date can be reminded.

## no call: Let a project hold a typed table of systems (name, owner, wave, status, dependen (1)

- CDA-E09 #52 gap: Let a project hold a typed table of systems (name, owner, wave, status, dependencies) that can be filtered and reported on without making each row an item.

## no call: Let a client forward a vendor's email into a project item so the quote sits besi (1)

- CDA-E09 #72 gap: Let a client forward a vendor's email into a project item so the quote sits beside the risk it changes.

## no call: A sign-off item that lists the people whose yes it needs and records each person (1)

- CDA-E09 #192 gap: A sign-off item that lists the people whose yes it needs and records each person's own signed yes with time.

## no call: Let a sign-off or milestone carry a scheduled message to named people at a set t (1)

- CDA-E09 #217 gap: Let a sign-off or milestone carry a scheduled message to named people at a set time, such as 5 a.m. on the day of a change.

## no call: Let a project or organization hold freeze windows and warn when an item, part or (1)

- CDA-E09 #220 gap: Let a project or organization hold freeze windows and warn when an item, part or planned move date lands inside one.

## POST /t/:id/projects/:id/items The $5,700 price and the October 29 hold sit in the item's text, so nothing remi (1)

- MOD-E03 #72 workaround: Let a backlog item carry an estimate and a valid-until date, and remind the owner and neon1 a week before it lapses.

## no call: Let neon1 log each copy of client data it holds (what, where, encrypted, delete- (1)

- MOD-E04 #37 gap: Let neon1 log each copy of client data it holds (what, where, encrypted, delete-by date) against a project flagged pii or payment, and remind both sides on the delete-by date.

## POST /t/:id/projects/:id/items A data-risk decision is recorded as a sign-off item that the decision maker can  (1)

- MOD-E04 #145 workaround: Let an admin sign a risk or sign-off item the way an option is approved: typed name, consent, time, and the version signed, written to the audit log.

## PATCH /t/:id/projects/:id/items/:id Lorraine's yes is a status change with no signature, so nothing says she read it (1)

- MOD-E04 #155 workaround: Record a signature on a sign-off: typed name, time, and the version she saw.

## POST /t/:id/projects/:id/invoices Invoices carry no purchase order number, so a client whose payables department r (1)

- MOD-E04 #195 workaround: Let an organization save a PO number per project, or per approved option, and print it in the header of every invoice for that project.

## PATCH /t/:id/projects/:id/items/:id The go decision for a cutover is a status change on a sign-off with no signature (1)

- MOD-E04 #288 workaround: Sign a go or no-go the way an option is approved, with a typed name and the version seen, and write it to the audit log.

## PATCH /t/:id/projects/:id/items/:id A written sign-off is only a work item the assignee marks done; there is no sign (1)

- MOD-E05 #184 workaround

## POST /t/:id/projects/:id/move A project that has finished one agreed piece of work and starts a second goes ba (1)

- MOD-E05 #195 workaround: Let an approved project open a second phase with its own proposal, deposit and gate, without moving the whole project back.

## POST /t/:id/projects/:id/items/:id/approve Approving the build after the assessment replaces the assessment's decision and  (1)

- MOD-E05 #206 workaround: Let a project hold more than one live decision, one per phase, each with its own price and deposit.

## no call: Let a client admin record, or Stripe confirm, an ACH payment against an invoice. (1)

- MOD-E05 #240 gap: Let a client admin record, or Stripe confirm, an ACH payment against an invoice.

## PATCH /t/:id/projects/:id/items/:id The gate Dee agreed to is a work item she marks done; the platform records no si (1)

- MOD-E05 #256 workaround: Let an approval gate block a part from starting until the named person signs it.

## no call: Record a group's cutover and fall-back as an event on the phase: group, date, re (1)

- MOD-E06 #220 gap: Record a group's cutover and fall-back as an event on the phase: group, date, reason, entries to carry back, and the date it moves again

## POST /t/:id/projects/:id/invoices The ten-working-day hold before each phase's bill lives in the approval's condit (1)

- MOD-E06 #235 workaround: Let an option state each bill's trigger and earliest date, and draft the invoice when that trigger is met

## no call: Let an item name an external dependency with an owner and a date, and notify the (1)

- MOD-E07 #123 gap: Let an item name an external dependency with an owner and a date, and notify the project when that date moves.

## PATCH /t/:id/projects/:id/items/:id Gwen's approval of the hosting standards is a status she sets on a work item; th (1)

- MOD-E07 #192 workaround: Let a named approver sign a gate item with the document version attached, and keep that record beside the decision it supports.

## PATCH /t/:id/projects/:id/items/:id Renee's signature on each garage's cutover is a status on a work item, so nothin (1)

- MOD-E07 #361 workaround: Let an approval gate on a part block its first task until the named person signs it, and keep the signed record with the part.

## POST /t/:id/projects/:id/parts expected 201, got 409: Overlaps Finance, Jun 1 to Jul 16. Pick dates after Jul 1 (1)

- MOD-E08 #151 gap: Let parts run side by side: Member services is built in June to September while Finance and Integrations are still open, and the dates here cannot overlap.

## POST /t/:id/projects/:id/parts Parts cannot overlap, so this part is filed under the go-live window and the bui (1)

- MOD-E08 #152 workaround

## PATCH /t/:id/projects/:id/items/:id expected 200, got 400: Choose someone who is in this organization. (1)

- MOD-E08 #171 gap: Let the lead engineer hold a work item without being invited as a member of the client organization.

## PATCH /t/:id/projects/:id/items/:id Calvin's and Hollis's agreement on the ledger package is two comments and a stat (1)

- MOD-E08 #183 workaround: Let a named approver sign a gate item and keep who signed, what they signed and when.

## PATCH /t/:id/projects/:id/items/:id A change the decision maker turns down can only be marked cancelled; nothing rec (1)

- MOD-E08 #322 workaround: Add a declined state to a change request with the decider and a reason.

## PATCH /t/:id/projects/:id/items/:id Calvin's yes to the Oracle choice is a status change, so nothing records which o (1)

- MOD-E08 #414 workaround: Let a sign-off record the option chosen, the deciding person and a typed signature, the way an item approval does.

## POST /t/:id/projects/:id/invoices/:id/dispute A hold for board ratification has to be filed as a dispute, which tells the supp (1)

- MOD-E08 #420 workaround: Let a client hold part of an invoice for an internal approval with a date, separate from a dispute of the work.

## no call: Add a deliverable acceptance: the accepting person, a typed signature, the date  (1)

- MOD-E08 #503 gap: Add a deliverable acceptance: the accepting person, a typed signature, the date and the version accepted, with a deliverable.accepted event.

## PATCH /t/:id/projects/:id/items/:id A handover step for something that has to stay running can only be cancelled, so (1)

- MOD-E08 #521 workaround: Let a handover step be deferred to a date with a reason and carried into the care plan, instead of cancelled.

## GET /t/:id/docs/:id/download?p=:id The file holds driver phone numbers and two carriers' bank last-four digits. Any (1)

- MOD-E09 #61 workaround: Let a file be marked sensitive on upload, readable only by its uploader and neon1 until an admin clears it.

## POST /t/:id/projects/:id/relations There is no dependency record. A relation says blocked by, which is not the same (1)

- MOD-E09 #73 workaround: A dependency record between two components with a direction and a kind (reads, writes, calls, schedules), and a map view of them.

## POST /t/:id/projects/:id/relations Reads and writes both become relates to. (1)

- MOD-E09 #74 workaround: A dependency record with a direction and a kind, as above.

## POST /t/:id/projects/:id/relations Same: Delphi writes to Postgres, but 1NEON can only say blocked by. (1)

- MOD-E09 #75 workaround: A dependency record with a direction and a kind.

## POST /t/:id/projects/:id/relations The billing export reads rb_load_totals, which 1NEON can only record as blocked  (1)

- MOD-E09 #80 workaround: A dependency record with a direction and a kind.

## POST /t/:id/projects/:id/relations Customer dashboards read the same table; again only blocked by. (1)

- MOD-E09 #81 workaround: A dependency record with a direction and a kind.

## POST /t/:id/projects/:id/relations The reconciliation tools read it as well. (1)

- MOD-E09 #82 workaround: A dependency record with a direction and a kind.

## POST /t/:id/projects/:id/move A lane's 'done when' line is words only. The project moves to Sequencing on Prad (1)

- MOD-E09 #113 workaround: Let a lane list its exit checks as items that must be done before a project can move out, and record who moved it past them.

## no call: Let a signed approval carry conditions as rules (a dollar limit, a named co-appr (1)

- MOD-E09 #143 gap: Let a signed approval carry conditions as rules (a dollar limit, a named co-approver) that later changes are checked against, with each check on the approval's history.

## POST /t/:id/docs/:id/done?p=:id The sheet has every carrier's negotiated rates in it and sits beside the enginee (1)

- MOD-E09 #179 workaround: Mark a file sensitive so only named people on the project can open it, and log each open.

## POST /t/:id/docs/:id/done?p=:id The map is a spreadsheet because 1NEON has no record for what reads or writes wh (1)

- MOD-E09 #208 workaround: A dependency record between components with direction and kind, a map view, and a flag on any component whose upstream changed after it was last reviewed.

## no call: A decision per component (replace, wrap, refactor, leave) with who approved it a (1)

- MOD-E09 #219 gap: A decision per component (replace, wrap, refactor, leave) with who approved it and when, and a history of changes to it.

## no call: A second approver on a change over a limit, signing with their own confirmation, (1)

- MOD-E09 #237 gap: A second approver on a change over a limit, signing with their own confirmation, shown in the approval history beside the decision maker's.

## no call: Let a part carry its own lane within the project's workflow, so the board shows  (1)

- MOD-E09 #257 gap: Let a part carry its own lane within the project's workflow, so the board shows each part where it stands.

## no call: Let a client member log their own hours on an item, kept apart from neon1's bill (1)

- MOD-E09 #279 gap: Let a client member log their own hours on an item, kept apart from neon1's billable hours.

## no call: A decision per component with history, so a change from leave to refactor is dat (1)

- MOD-E09 #357 gap: A decision per component with history, so a change from leave to refactor is dated, attributed and shown beside the original decision.

## POST /t/:id/projects/:id/move A move back a lane is a free-text reason. Nothing stops a project from leaving P (1)

- MOD-E09 #366 workaround: Show the failed exit check as the reason on the move, and keep the lane's history as a readable list.

## PATCH /t/:id/projects/:id/items/:id A sign-off has one assignee, so Lorraine closes it after both signatures are in  (1)

- MOD-E09 #393 workaround: A sign-off that needs several named people to each sign before it is done, with each signature on its history.

## POST /t/:id/projects/:id/items A handover that goes to three groups with different owners is three items, each  (1)

- MOD-E09 #412 workaround: A handover made of named parts, each with its owner and accepter, shown as one pack with each part's acceptance on its history.

## no call: Let the named owner of a handover part accept it with their own signature, and s (1)

- MOD-E09 #432 gap: Let the named owner of a handover part accept it with their own signature, and show each owner's acceptance in the project's approval history beside the decision maker's.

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

## PATCH /t/:id/members/:id A free account can't invite an admin, so the president joined as an editor and h (1)

- NET-E03 #49 workaround: Let the admin of a free account name the owner as a second admin at invitation, so the signer is ready on the day it matters.

## POST /t/:id/projects/:id/items/:id/approve Ray is told the option changed after it was issued, and can't sign until Pradeep (1)

- NET-E03 #57 workaround: Tell neon1 at once when an approval is refused for a changed option, and show the approver which line changed instead of a bare refusal.

## POST /t/:id/projects/:id/items/:id/comments no email to ray (1)

- NET-E03 #61 gap: Email the project lead when a client comments on a proposal option, and the client when neon1 replies there.

## POST /t/:id/projects/:id/items/:id/comments no email to renata, gwen, tom (1)

- NET-E04 #44 gap: Email the people named in a comment, or everyone on the card, when it is posted, so a question to the controller or compliance officer reaches them without a sign-in.

## no call: Let a person on the project attach a file to any task card, so the office's pack (1)

- NET-E04 #119 gap: Let a person on the project attach a file to any task card, so the office's packet, photos and console log open from the card they belong to.

## no call: Import a CSV of customers as lightweight sub-items of a batch task, each with a  (1)

- NET-E05 #178 gap: Import a CSV of customers as lightweight sub-items of a batch task, each with a notice date, window and state, with a view that filters by batch and state.

## POST /t/:id/events Each window is a single calendar event; the Tuesday and Thursday pattern, the no (1)

- NET-E05 #180 workaround: Recurring change windows on the calendar, each with an on-call person and a date by which customer notices must be sent.

## POST /t/:id/projects/:id/invoices One invoice carries two PO numbers, one per line, and 1NEON has a single note fi (1)

- NET-E06 #209 workaround: A PO number per invoice line, printed on the invoice and searchable

## POST /t/:id/projects/:id/items Window dates are tasks; the freeze of June 28 to 30 was only kept by hand (1)

- NET-E06 #216 workaround: A freeze calendar on the project that refuses or warns on any window date inside it

## POST /t/:id/projects/:id/invoices The invoice is drafted from typed lines; nothing ties it to the Raleigh part or  (1)

- NET-E06 #250 workaround: Draft a progress invoice from a finished part or deliverable, with its name and the PO number carried over

## POST /t/:id/projects/:id/invoices Two POs on one invoice again, and the change order is billed as a typed line wit (1)

- NET-E06 #293 workaround: Bill an approved change order onto an invoice by choosing it, carrying its price, PO number and approval date

## POST /t/:id/projects/:id/invoices The final bill's balance is worked out by hand from four earlier invoices and ty (1)

- NET-E06 #335 workaround: Show the fixed price, what has been billed and the balance left when drafting a final invoice

## POST /t/:id/projects/:id/items/:id/comments Rina is Lakeline's installer and has no 1NEON login, so a carrier's circuit-read (1)

- NET-E07 #236 workaround: Let a person with no 1NEON account reply to a project item by email and show the reply as a comment under their own name.

## POST /t/:id/projects/:id/items/:id/comments A site lead with no login cannot sign her own site's acceptance, so the network  (1)

- NET-E07 #246 workaround: Let a site lead without an account sign a site acceptance sheet from an emailed link, recorded under her name.

## POST /t/:id/projects/:id/invoices/:id/dispute The billing contact reads the invoice and finds the problem, but only the decisi (1)

- NET-E07 #464 workaround: Let a billing contact flag an invoice line for correction without being an admin.

## POST /t/:id/projects/:id/items A board's own approval is recorded as a sign-off item closed by hand, with no am (1)

- NET-E08 #158 workaround: Record an approval from a body outside the project (a board vote with date, amount and minute reference) on the proposal, not as a free-text item.

## POST /t/:id/projects/:id/items A signed acceptance of a lab test report is a sign-off item closed by hand, one  (1)

- NET-E08 #273 workaround: A sign-off that two named people each sign by typed name, with the document version they signed, before the next part can start.

## POST /t/:id/projects/:id/invoices A progress invoice is typed from a part's name by hand and not drafted from the  (1)

- NET-E08 #293 workaround: Draft a progress invoice from a signed deliverable, with its name, the PO number and the sign-off date carried onto the line

## POST /t/:id/projects/:id/invoices The approved change is typed onto the invoice as a line by hand, with its PO num (1)

- NET-E08 #387 workaround: Bill an approved change order onto an invoice by choosing it, carrying its price, PO number and approval date onto the line

## POST /t/:id/projects/:id/items A change window is a task with a due date and a night's hours typed into the bod (1)

- NET-E08 #403 workaround: A change-window item with start and end time, the brands it touches, a rollback note and an approver, that Beth can approve ahead of the date

## POST /t/:id/projects/:id/invoices Two approved changes are typed onto the invoice as lines by hand, each with its  (1)

- NET-E08 #577 workaround: Bill approved change orders onto an invoice by choosing them, with the PO number and approval date carried over

## POST /t/:id/projects/:id/invoices The fixed price, what has been billed and the balance are worked out by hand and (1)

- NET-E08 #623 workaround: Show the fixed price, what has been billed and the balance left when drafting a final invoice

## no call: Record RF readings by floor-plan location, device and timestamp with repeat surv (1)

- NET-E09 #47 gap: Record RF readings by floor-plan location, device and timestamp with repeat survey comparison.

## POST /t/:id/projects/:id/items Detailed serial, firmware and port relationships remain in the client's inventor (1)

- NET-E09 #48 workaround

## POST /t/:id/docs expected 201, got 400: Files can only answer a "file needed" item, a purchase, o (1)

- NET-E09 #92 gap: Attach a cable-trace CSV directly to its task so the report remains discoverable from that task.

## POST /t/:id/docs Upload the trace to project Files after the task attachment is rejected. (1)

- NET-E09 #93 workaround

## POST /t/:id/docs The clearance is uploaded against the landlord file request. The related signoff (1)

- NET-E09 #114 workaround

## PATCH /t/:id/projects/:id/items/:id Milo attaches external consent and marks the signoff done; it cannot bind Evelyn (1)

- NET-E09 #116 workaround

## POST /t/:id/docs Design evidence lives in project Files because the design task cannot take a fil (1)

- NET-E09 #122 workaround

## no call: Track temporary equipment access, named owner, expiration, and revocation eviden (1)

- NET-E09 #156 gap: Track temporary equipment access, named owner, expiration, and revocation evidence without storing the credential itself.

## POST /t/:id/docs Renewed insurance is attached to the landlord file request, with signoff corresp (1)

- NET-E09 #175 workaround

## POST /t/:id/docs Approved route sketch goes in project Files; the change cannot hold a document l (1)

- NET-E09 #191 workaround

## POST /t/:id/docs Call sample sheet goes in Observe Files. There is no attachment on the metric it (1)

- NET-E09 #247 workaround

## POST /t/:id/docs Ground floor room results are stored in project Files; the batch task cannot hol (1)

- NET-E09 #275 workaround

## POST /t/:id/docs Upstairs room and port results live in project Files rather than on the batch ta (1)

- NET-E09 #289 workaround

## POST /t/:id/docs Redacted register is delivered through project Files because the handover step c (1)

- NET-E09 #335 workaround

## PATCH /t/:id/projects/:id/items/:id Inventory is a file attached to a general item. Room, hardware, warranty and por (1)

- NET-E09 #338 workaround

## POST /t/:id/docs Text guide is saved in project Files. The runbook item has no direct file attach (1)

- NET-E09 #346 workaround

## no call: Attach time-correlated external power, controller and camera service evidence to (1)

- NET-E09 #354 gap: Attach time-correlated external power, controller and camera service evidence to an incident without copying secrets.

## PATCH /t/:id/projects/:id/items/:id not recorded: purchase.updated (1)

- NET-E09 #380 gap

## POST /t/:id/docs Monthly care report is uploaded to project Files; the care item cannot hold its  (1)

- NET-E09 #414 workaround

## no call: Record the browser-composed export as one audit-tier export.downloaded event whe (1)

- NET-E09 #421 gap: Record the browser-composed export as one audit-tier export.downloaded event when the archive finishes.

## POST /t/:id/docs expected 201, got 400: size: Too big: expected number to be <=104857600 (1)

- SEC-E02 #26 gap: Say at the upload button which file types and sizes a free account takes, and let someone paste a plain list in place of a mail archive.

## POST /t/:id/docs Nothing at the upload warns that every seat and neon1 can open what goes in. The (1)

- SEC-E02 #48 workaround

## POST /t/:id/projects/:id/items/:id/comments The approval lives in a comment, not on the option. (1)

- SEC-E02 #100 workaround

## POST /t/:id/projects/:id/items/:id/comments Walt, who has to book the donation, can't open the invoice and gets a letter by  (1)

- SEC-E02 #104 workaround

## POST /t/:id/projects/:id/move Leaving the first lane needs an approved option, which an account running its ow (1)

- SEC-E02 #123 workaround: Let the director's recorded yes, or a board decision pasted into the page, stand in for an approved option when an account runs its own work.

## POST /t/:id/chat no email to joanne, luis (1)

- SEC-E03 #66 gap: Email each person a chat message is addressed to, even when an earlier message from neon1 is still unread.

## POST /t/:id/projects/:id/items The blocker is an outside contractor, not the client, and nothing on the item or (1)

- SEC-E03 #72 workaround: Let a sign-off name the outside person it waits on and a date, and remind the client when it is overdue.

## POST /t/:id/projects/:id/items The report grades findings High, Medium and Low, but a risk item holds only like (1)

- SEC-E03 #73 workaround: Give findings a severity, an affected address, and evidence files, and total the open ones by severity.

## POST /t/:id/docs Every seat, including any added later, can open a report that lists weaknesses t (1)

- SEC-E03 #98 workaround: Restrict a file or item to named people, show who can see it, and write file.opened for each of them.

## POST /t/:id/projects/:id/items/:id/comments Joanne's acceptance of the remaining risk is a comment, with no signature, no ex (1)

- SEC-E03 #117 workaround: Record a risk accepted in writing as its own signed decision with an expiry date and a reminder before it ends.

## POST /t/:id/projects/:id/invoices The $140 credit for the address that could not be tested is a hand-typed negativ (1)

- SEC-E03 #120 workaround: Let a change be approved for an address range and have its price drop automatically when one address is struck.

## no call: Share one file with a named outside person through an expiring link, and write f (1)

- SEC-E03 #125 gap: Share one file with a named outside person through an expiring link, and write file.shared and file.opened events when it is used.

## POST /t/:id/projects The monthly test continues the same work, but the first project is accepted and  (1)

- SEC-E03 #141 workaround: Let a client approve a recurring service on a finished project and keep its monthly reports and invoices in one place.

## POST /t/:id/projects/:id/invoices Nothing repeats a monthly bill or reminds anyone to draft the next one, so each  (1)

- SEC-E03 #147 workaround: Draft each month's invoice from the approved monthly price on its date, and show the next one on the project.

## POST /t/:id/projects/:id/items/:id/comments no email to raymond (1)

- SEC-E04 #12 gap: Email the person a comment asks a question of, so Raymond hears it without signing in.

## POST /t/:id/projects/:id/items/:id/comments no email to tasha (1)

- SEC-E04 #44 gap: Email the person a comment asks a question of, so Tasha hears it without signing in.

## POST /t/:id/projects/:id/items/:id/comments Pradeep adds up fees and changes by hand against the committee's $13,000 ceiling (1)

- SEC-E04 #231 workaround: A spending ceiling on the project, set when the option is approved, with each change counted against it and the decision maker warned before they approve past it.

## DELETE /t/:id/projects/:id/items/:id/comments/:id not recorded: comment.deleted (1)

- SEC-E04 #252 gap: Write comment.deleted with who removed it and when, and keep the removed text out of the item's history.

## POST /t/:id/projects/:id/items No repeat on a training item: the yearly modules and spring test are written int (1)

- SEC-E04 #315 workaround: A repeating training or task template that opens next year's round when this year's closes.

## no call: A subscription record on the project: vendor, owner, cost, renewal date, with a  (1)

- SEC-E04 #323 gap: A subscription record on the project: vendor, owner, cost, renewal date, with a reminder to the owner 30 days before it renews.

## POST /t/:id/projects/:id/items A sign-off can be assigned only to a member, so Ellis's written yes is recorded  (1)

- SEC-E05 #79 workaround: Let a sign-off name an outside person it waits on, with a date, and keep that person's reply attached when the client forwards it.

## POST /t/:id/projects/:id/items/:id/comments Priya wants the report visible to four named people only, but everything attache (1)

- SEC-E05 #96 workaround: Restrict a file to named people, show who can open it, and write file.opened for each one.

## POST /t/:id/projects/:id/items A finding needs a severity, the system it affects and its retest state, but a ri (1)

- SEC-E05 #130 workaround: Give a finding a severity, an affected system, evidence files and a state of reported, fixed by client, verified by retest or accepted in writing.

## POST /t/:id/projects/:id/items The fix belongs to Brightfield, who has no sign-in, so Desmond owns the item and (1)

- SEC-E05 #140 workaround: Share a single finding as a read-only link to a named outside vendor and keep the vendor's reply on the item.

## POST /t/:id/projects/:id/items The report grades findings High, Medium and Low, and the grade lives only in the (1)

- SEC-E05 #142 workaround: Total open findings by severity on the project, with the affected address on each.

## POST /t/:id/docs The report holds exploit steps, but anyone invited to the project can open it; P (1)

- SEC-E05 #175 workaround: Restrict a file to named people, show who can open it, and write file.opened for each one.

## POST /t/:id/projects/:id/items A risk accepted in writing is a sign-off with no expiry, and Harold, who is not  (1)

- SEC-E05 #193 workaround: Record a risk accepted in writing as a signed decision with an expiry date, a countersigner outside the organization who signs from an emailed link, and a reminder before it ends.

## no call: Limit a file or a folder in a project to named people, so a site's control-syste (1)

- SEC-E07 #165 gap: Limit a file or a folder in a project to named people, so a site's control-system exports are seen only by that site's lead, the security director and neon1.

## POST /t/:id/views not recorded: view.created (1)

- SEC-E07 #257 gap: Let a client open a saved view neon1 shares, and print it as a one-page report.

## no call: Plot each metric's readings by date, and export all of a project's metrics as on (1)

- SEC-E07 #409 gap: Plot each metric's readings by date, and export all of a project's metrics as one table or chart for a committee book.

## PATCH /t/:id/projects/:id/items/:id not recorded: risk.updated (1)

- SEC-E07 #420 gap: Write item.reopened, with the reason, when a finished item goes back to in progress.

## no call: Give a signoff an end date, remind its signer and owner a month and a week befor (1)

- SEC-E07 #438 gap: Give a signoff an end date, remind its signer and owner a month and a week before, and mark it lapsed on the day.

## no call: A site roll-up: for each label, the open findings by priority, the accepted risk (1)

- SEC-E07 #443 gap: A site roll-up: for each label, the open findings by priority, the accepted risks with end dates and the date of its last exercise, as one printable page.

## POST /t/:id/projects/:id/invoices A voided invoice can't be reissued from its own page, so the replacement is draf (1)

- SEC-E07 #462 workaround: Reissue a voided invoice from its own page with the PO number added.

## no call: Recurring review items: a task or acceptance that reopens itself each quarter or (1)

- SEC-E07 #496 gap: Recurring review items: a task or acceptance that reopens itself each quarter or year with its owner, and a reminder before it is due.

## no call: Store dated control definitions linked to owners, evidence editions, review resu (1)

- SEC-E09 #47 gap: Store dated control definitions linked to owners, evidence editions, review results and reviewer-specific question IDs.

## no call: Flag the sensitive-data discovery with affected file inventory, classification h (1)

- SEC-E09 #98 gap: Flag the sensitive-data discovery with affected file inventory, classification history and restriction on recipient access; review all earlier attachments for accidental inclusion.

## POST /t/:id/projects/:id/invoices/:id/pay expected 200, got 503: Online payment isn't set up yet. Pay by check, Zelle, or  (1)

- SEC-E09 #156 gap: Represent the checkout and declined card history without exposing payment details; memory replay has no online payment provider.

## no call: Track policy edition acknowledgment by staff and contractor cohort, due dates, e (1)

- SEC-E09 #172 gap: Track policy edition acknowledgment by staff and contractor cohort, due dates, exceptions and completion without storing private learner data in shared files.

## POST /t/:id/projects/:id/items Reviewer finding and signed rejection remain in assurance portal; task holds rem (1)

- SEC-E09 #184 workaround

## no call: Link the board's dated delegation decision to sponsor succession, retain predece (1)

- SEC-E09 #222 gap: Link the board's dated delegation decision to sponsor succession, retain predecessor authority and show which approval remains in force.

## POST /t/:id/projects/:id/items Incident task tracks coordination; original evidence and chain of custody remain (1)

- SEC-E09 #226 workaround

## no call: Maintain immutable incident evidence references, timestamps, custody transfers a (1)

- SEC-E09 #230 gap: Maintain immutable incident evidence references, timestamps, custody transfers and restricted recipient exports without copying raw mail into the workspace.

## no call: Record residual risk acceptance as a signed, expiring decision linked to the ris (1)

- SEC-E09 #305 gap: Record residual risk acceptance as a signed, expiring decision linked to the risk, independent of task completion.

## no call: Schedule recurring control attestations and evidence expiry reminders with owner (1)

- SEC-E09 #308 gap: Schedule recurring control attestations and evidence expiry reminders with owner changes and overdue exceptions; the external evidence index remains authoritative.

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

## no call: Let an admin share one page read-only, by link, with a named outside person such (1)

- TSP-E02 #57 gap: Let an admin share one page read-only, by link, with a named outside person such as a vendor's technician.

## POST /t/:id/members/invite A free account holds three people, so the registrar's requests keep reaching Lui (1)

- TSP-E03 #25 workaround: Let a prospect add a named viewer or a fourth person on request, so the person who raises the most requests can see the page.

## no call: Let an admin send one option to an outside approver as a read-only link that can (1)

- TSP-E03 #53 gap: Let an admin send one option to an outside approver as a read-only link that can record a yes or no with a typed name, without a seat.

## no call: Let people without a login send a request to a project by email or a public form (1)

- TSP-E03 #109 gap: Let people without a login send a request to a project by email or a public form, landing as a request item with a category label, an owner and a clock, and answer by email.

## POST /t/:id/projects/:id/invoices A quarterly plan with reserved hours has no record of its own, so it is one reta (1)

- TSP-E03 #146 workaround: Let a care item keep its reserved hours, renewal date and hours used, and draft each retainer invoice from it on the renewal date.

## POST /t/:id/projects/:id/items/:id/comments no email to lenore (1)

- TSP-E04 #271 gap: Email the person a comment asks a question of, so Lenore hears it without signing in.

## POST /t/:id/projects/:id/items/:id/agree One change and its two desktops take two separate approvals, each with its own s (1)

- TSP-E04 #276 workaround: Let one approval cover a change and the purchases it brings, with one confirmation and one set of initials.

## POST /t/:id/projects/:id/items/:id/comments no email to yolanda, lenore (1)

- TSP-E04 #317 gap: Email the people a comment is addressed to, so an incident note reaches them without signing in.

## no call: Let each invoice line carry a funder and budget-line tag, and export a by-phase  (1)

- TSP-E06 #85 gap: Let each invoice line carry a funder and budget-line tag, and export a by-phase list of invoice lines per funder for grant reports.

## no call: Let neon1 invite an outside engineer to one item as comment-only, so a vendor's  (1)

- TSP-E06 #157 gap: Let neon1 invite an outside engineer to one item as comment-only, so a vendor's part of a cutover is recorded where the client can see it.

## POST /t/:id/projects/:id/items/:id/comments A timed cutover run sheet has no home, so each step and its clock time is posted (1)

- TSP-E06 #189 workaround: Add a run sheet to a check: ordered steps with planned and actual times, an owner, a go/no-go time and a rollback line.

## POST /t/:id/projects/:id/items There is no per-person move list, so 82 people are split across four sub-tasks b (1)

- TSP-E06 #219 workaround: Add a people list to a task, with a status per person, so a batch move shows who is done, who is waiting and who needs a second pass.

## no call: Import a CSV of tickets as items with their opened and closed dates, and report  (1)

- TSP-E07 #55 gap: Import a CSV of tickets as items with their opened and closed dates, and report the median days open per site and month.

## no call: Let an organization define sites with their own time zone, working hours and hol (1)

- TSP-E07 #74 gap: Let an organization define sites with their own time zone, working hours and holidays, and warn when a due date falls on a site's day off.

## no call: Let an item require a named approver's signature before it can move to done, and (1)

- TSP-E07 #160 gap: Let an item require a named approver's signature before it can move to done, and record who signed.

## no call: Read a ticket export into a metric and plot it per site, with the baseline and t (1)

- TSP-E07 #234 gap: Read a ticket export into a metric and plot it per site, with the baseline and the target on the same chart.

## no call: Export the activity log filtered by label or item as a CSV, written as export.do (1)

- TSP-E07 #262 gap: Export the activity log filtered by label or item as a CSV, written as export.downloaded in the audit tier.

## no call: Let each member choose a language for screens and emails, and keep a Spanish ver (1)

- TSP-E07 #283 gap: Let each member choose a language for screens and emails, and keep a Spanish version of a form or notice beside the English one.

## no call: Accept a request sent by text or email into the project's request list, with the (1)

- TSP-E07 #296 gap: Accept a request sent by text or email into the project's request list, with the sender's own words, without a sign-in.

## no call: Hold a new upload in a project flagged for personal data until neon1 or the uplo (1)

- TSP-E08 #62 gap: Hold a new upload in a project flagged for personal data until neon1 or the uploader's admin releases it, so a wrong file is never visible to the rest of the project.

## no call: Let a decision require more than one named approver, such as the decision maker  (1)

- TSP-E08 #197 gap: Let a decision require more than one named approver, such as the decision maker and a council chair, with each approval and condition kept on the decision.

## no call: Show a purchase order number and its remaining balance on the project and print  (1)

- TSP-E08 #211 gap: Show a purchase order number and its remaining balance on the project and print them on every invoice, so Bryce's tally does not live in invoice notes.

## no call: Let each person choose the language for the page, the notices and the emails the (1)

- TSP-E08 #330 gap: Let each person choose the language for the page, the notices and the emails they get, so Portuguese, Spanish and French speakers read 1NEON in their own language.

## no call: Let an invoice carry a budget code per line and print it, so a change order and  (1)

- TSP-E08 #391 gap: Let an invoice carry a budget code per line and print it, so a change order and a wave bill can sit on one invoice that accounts payable posts to two codes.

## no call: Import a month's metric readings from a CSV export of the ticket tool, so the fi (1)

- TSP-E08 #397 gap: Import a month's metric readings from a CSV export of the ticket tool, so the five measures are loaded rather than typed one reading at a time.

## no call: Show a decision maker the dates a change has moved since it was approved, and te (1)

- TSP-E08 #468 gap: Show a decision maker the dates a change has moved since it was approved, and tell them when a later date changes what they signed.

## no call: Let an admin export the project's activity log for a date range as a CSV, with s (1)

- TSP-E08 #587 gap: Let an admin export the project's activity log for a date range as a CSV, with sign-ins and file opens, for a privacy or audit file.

## no call: Let the person a handover step is assigned to accept it with a typed signature,  (1)

- TSP-E08 #597 gap: Let the person a handover step is assigned to accept it with a typed signature, so each language owner signs for their own pack and the decision maker accepts the handover as a whole.

## POST /t/:id/projects/:id/items Manager transcribes a resident call; the caller has no limited-access request re (1)

- TSP-E09 #11 workaround

## no call: Inspect and quarantine accidental resident identifiers before shared attachments (1)

- TSP-E09 #37 gap: Inspect and quarantine accidental resident identifiers before shared attachments become available; retain redacted evidence of removal.

## no call: Calculate acknowledgement and escalation clocks from original phone or email rec (1)

- TSP-E09 #46 gap: Calculate acknowledgement and escalation clocks from original phone or email receipt, with office-hours calendar and auditable pauses for resident or vendor access.

## PATCH /t/:id/projects/:id/items/:id Operator records Omar’s explicit decline after his attempted status change was r (1)

- TSP-E09 #70 workaround

## PATCH /t/:id/projects/:id/items/:id Operator applies the second decline from the decision maker’s written direction. (1)

- TSP-E09 #71 workaround

## GET /t/:id/projects/:id/invoices/:id expected 200, got 404 (1)

- TSP-E09 #91 gap: Record an invoice.opened event when Omar views this specific issued invoice; the current project read has no invoice-level access evidence.

## POST /t/:id/projects/:id/items Office-hours start and actual receipt/acknowledgement are prose; no separate ser (1)

- TSP-E09 #115 workaround

## POST /t/:id/projects/:id/items Location and service history are in descriptive text; no structured building rel (1)

- TSP-E09 #128 workaround

## POST /t/:id/projects/:id/items Asset descriptions have no floor or building dimension for location searches. (1)

- TSP-E09 #150 workaround

## no call: Link the shared switch to the boiler maintenance record and every supported serv (1)

- TSP-E09 #159 gap: Link the shared switch to the boiler maintenance record and every supported service across projects; surface the dependency before any restart.

## no call: Offer a resident-facing receipt and updates through an accessible phone or print (1)

- TSP-E09 #173 gap: Offer a resident-facing receipt and updates through an accessible phone or print channel, with access limited to that request.

## no call: Retain original receipt time plus corrected value, editor, reason and effect on  (1)

- TSP-E09 #199 gap: Retain original receipt time plus corrected value, editor, reason and effect on SLA calculation; make revised closure reports comparable to the original.

## POST /t/:id/projects/:id/items/:id/comments Client-direct purchase authority is documented in a comment; no structured vendo (1)

- TSP-E09 #268 workaround

## POST /t/:id/projects/:id/items Original voicemail receipt and next callback are recorded as text rather than ti (1)

- TSP-E09 #338 workaround

## no call: Route urgent tickets to the currently designated manager, enforce acknowledgemen (1)

- TSP-E09 #356 gap: Route urgent tickets to the currently designated manager, enforce acknowledgement and next update, and alert the alternate if a shift ends with no response.

## POST /t/:id/projects/:id/items/:id/comments Manual inventory review cannot certify scoped resident-data deletion or detect u (1)

- TSP-E09 #454 workaround
