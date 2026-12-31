# Audit model: log everything, in two tiers

Status: spec, 2026-12-18. Extends the existing audit trail (`AuditEvent`, `repo.auditOp`, partition `T#<tid>#AUDIT`, 3-year TTL). Nothing here changes what the Activity feed shows people today.

## Prior art

- **AWS CloudTrail.** Management events (anything that changes a resource) are recorded by default and kept 90 days in Event history, longer in a trail. Data events (reads and object-level access) are opt-in and logged separately. We take the split: changes always, reads in their own stream.
- **Google Workspace audit.** Drive logs views, downloads, and shares per file, and admins filter by person and event. We take per-file and per-record read events for sensitive things, filterable by person.
- **GitHub audit log.** Organization events are kept long; high-volume git events are kept a short time. We take tiered retention by volume.
- **Plane and Linear issue history.** Every field change on an item is listed, oldest first, beside comments. We keep `details` (one line per field change) as the item history.

## Tiers

| Tier | What | Where | Kept | Who sees it |
|---|---|---|---|---|
| Audit | Every change: create, edit, move, status, comment, upload, delete, restore, approve, sign, pay, invite, role change, setting change, sign-in, sign-out, failed sign-in. Plus reads of sensitive things: a file opened or downloaded, the organization's data downloaded, an invoice or agreement opened, a project with a `pii`, `phi`, or `payment` flag opened, any super action inside a client org. | `T#<tid>#AUDIT`, as today | 3 years (unchanged) | Activity feed shows changes only (as today). Org admins and super see the full tier with a filter. |
| Access | Everything else a signed-in person does that changes nothing: page and project views, item opened, view or layout switched, filter or saved view applied, search run (query text kept), board scrolled to a lane is not logged. | `T#<tid>#ACCESS`, new partition | 90 days (TTL), like CloudTrail Event history | Never in the feed or the bell. Org admins and super see it under Activity, "Access" filter. Per-person view lists both tiers. |

A deleted file's name stays only in its audit entries (uploaded, moved, opened, removed), for the same 3 years, or until the organization is deleted. In storage, the last copy and the name in its key go 90 days after the delete (`infra/modules/storage/main.tf`).

Rules:

1. **One write path.** Every mutating route writes its audit event in the same transaction as the change (most already do).
2. **Reads are recorded by the server.** A successful project or item GET records the view, and a repeat of the same target by the same person within 5 minutes is dropped.
3. **Sensitive reads are audit, not access.** The server decides, from the target, which tier a read goes to. The client never chooses.
4. **Super inside a client org** (Pradeep acting as `super`) is always audit tier, reads included, so a client can see when neon1 looked.
5. **Nothing secret in a log.** No file contents, codes, tokens, card or bank numbers, message bodies beyond 120 characters, or search text in a sensitive project. Search queries keep the words but not results.
6. **Same shape.** Both tiers use `AuditEvent` with two optional fields added: `tier: "audit" | "access"` (absent means audit, so old rows stay valid) and `session` (short hash of the session id, to group one sitting).

## Edits to pages and invoice drafts

A page is saved every few seconds while someone types, so `page.edited` keeps one entry per writer for each 30 minutes of their writing, and moves it forward as they go (the one entry that changes after it is written). The entry counts the lines they added, changed, and removed, and names those blocks by ID, read from the shared document on the server. It holds none of the page's words. The page's History quotes those lines as they read now, so text taken off a page, or a deleted page, can't be read back. The project's updates and Activity show the counts. `page.renamed` records a new title. Neither rings the bell or sends email. Formatting alone (bold, a heading, a list) records nothing.

`invoice.updated` records what a draft edit changed (total, lines, tax, terms, note). It is neon1's alone, like `invoice.drafted`: a client never reads it, before or after the invoice is issued.

## Action names

`<noun>.<verb past tense>`, max 40 characters, as today. New ones this spec adds:

- Access tier: `project.viewed`, `item.viewed`. Cataloged but not yet recorded: `page.viewed`, `view.switched`, `filter.applied`, `savedview.opened`, `search.run`, `report.viewed`, `calendar.viewed`.
- Audit tier, reads: `file.opened` (its summary says opened or downloaded), `export.downloaded` (everything, or one file from Trash), `invoice.opened`, `agreement.opened`, `project.opened_sensitive`. Not yet recorded: `activity.viewed_person`.
- Audit tier, account: `member.signedin` (exists), `member.signedout` (see Downloads and sign-outs), `signin.failed`, `code.failed`, and `request.denied` (counted, not per attempt: see Refusals).
- Audit tier, changes that today have no event: filled in by the coverage test.

## Refusals

Failed sign-ins (`signin.failed`), wrong confirmation codes (`code.failed`), and requests an account isn't allowed (`request.denied`) are counted per person in 15-minute windows (`lib/refusals.ts`). About a minute after a window closes, the schedule adds it to that day's record: one row a day per person, kind, and organization, with the count so far. Anyone can cause a refusal, so records sit in their own partition (`T#<tid>#REFUSED`, 90 days), where they can't bury the trail or use up a feed's reads. Admins and super get the newest 20 with `tier=audit`, and all of them in the history export.

| Refusal | Organizations that see it | Own Recent activity |
|---|---|---|
| Failed sign-in, wrong code | Each one the person joined. For neon1's staff, addresses that can't sign in, and addresses 1NEON didn't sign, neon1's only | Yes |
| Refused inside an organization | That one | No |
| Organization the person doesn't belong to | That one, without saying who | Yes |
| Organization that doesn't exist, a page only neon1 has, or a change held after This wasn't me | neon1's | Yes |

- Nobody proved who a failed sign-in was, so its actor is `system` and its target the account. A typed address is never stored or logged.
- A failed sign-in counts only when Cognito judged the answer and 1NEON's own signature is on the page's sign-in cookie. The caller can write that cookie, and Cognito answers a made-up session as a wrong code, so an unsigned, changed, or expired one is held against nobody. It still counts, so guessing that way can't stay under the alarm.
- Not counted: signed out, asked for a second step, an expired sign-in, a paused portal, a suspended or turned-off account, and an organization the person was just removed from. Those are ordinary answers.

They stay out of the changes feed, the bell, email, and the inactivity clock. Each refusal also counts at once in the metrics `SignInFailed` (which includes codes) and `RequestDenied`. The alarms `signin-failures` (10 in five minutes) and `denied-requests` (60) watch them.

## Downloads and sign-outs

- **A file** (`file.opened`): who, which file, and when, each time a link to it is given. Shown in the browser or downloaded, the person has it, so both are one action. A file from Trash, which only an admin can take, is `export.downloaded` with the file as its target.
- **The organization's data** (`export.downloaded`): recorded when the server hands over the history or the Trash, which nothing but **Download everything** and neon1 reads. One download makes several of these reads and may run for a while, so there is one record per sign-in and hour, with the session's hash. Each file in it has its own record too. If the record can't be saved, nothing is handed over.
- **A sign-out** (`member.signedout`): signing out of this browser, of one device from the profile, or everywhere, in each organization the person joined, and for 90 days on their own account. The person is signed out first: a record that fails or is slow never holds it up. A sign-in that ends unused or expires isn't recorded: nobody did anything. `scripts/reset-sign-in.mjs`, which neon1 runs by hand, is recorded on the person's own account (`signin.reset`, three years) and emailed to them, each time it runs.
- **None of these notifies anyone.** Someone who asked to hear of sign-ins and file opens still hears of those only.
- **Not recorded: the member list.** Every page loads it to show names, so a record would come with nearly every visit and tell an investigator nothing the project and item views don't. Everyone in an organization may read it.
- **Not seen by the server:** a page, proposal, or report saved or printed in the browser from what was already loaded. Opening it is what's recorded, where that is.

## The locked copy

Each new audit entry and account security entry is also copied, within about a minute, to a bucket of its own (`infra/modules/audit-copy`, from the table's stream). The API's role has no access to that bucket. Object Lock keeps each copy from being changed or deleted for 90 days, and it is removed after a year (dev: one day and a week).

A copy holds IDs, the action, the time, and a digest of the whole entry, never its words, so a name or a file's name lives only in the table and goes with it. `node scripts/check-audit-copy.mjs <table> <bucket> [day]` works each digest out again and lists entries that are missing, changed, or gone from the table. `page.edited` moves as someone writes, so its latest copy is the one compared.

## A person's own data

**Your data** on the profile (`GET /me/export`, `routes/mydata.ts`) gives a person what they wrote, uploaded, and did, in the organizations they can open today. It holds nothing they couldn't already read. An organization closed to them is named only. The download is recorded on their account, and ten a day are allowed.

**Delete your account** (`POST /me/deletion-request`) emails neon1 and the person, and is recorded on their account. It deletes nothing: neon1 checks what the organization's records need first.

## Storage and cost

An event is about 300 bytes. At today's size (a few orgs, under 20 people) access events are a few thousand a month: well under a cent in DynamoDB storage and writes. At 50 active people doing 500 views a day, batched to about 60 writes per person per day, that is about 90,000 writes and 7.5 MB a day, roughly $0.11 a month in writes and under $0.20 a month in storage at the 90-day cap. Logging everything is affordable at any size 1NEON will see before v2.

## Coverage

- `audit-names.test.ts`: every action the code records is in the catalog in `packages/domain/src/audit.ts`, and every emailed one has a title.
- The case replayer (docs/cases/README.md) compares each case's expected events with what the API actually wrote. A missing or different event is a gap.

## Surfaces (built later, by the gap work)

- Activity: tier filter (Changes, Access, Sensitive reads), person filter, project filter, date range, export CSV (export is itself `export.downloaded`).
- Per person (admin and super): both tiers for one member, newest first.
- Item history: the item's own audit events with `details`, under its comments.

## Agreement reads

An authorized agreement GET records `agreement.opened` with the tenant, signed-in actor, time, and the current edition and text hash. The event excludes agreement text and signature details. It records the representation prepared by the server, including repeated or prefetched GET requests. HEAD requests return no body and create no event. It cannot establish that a person read it or that the response reached their device.

The changes feed and bell omit this action. The inactivity clock ignores it. A confirmed organization admin or super can request the latest 100 audit rows with `GET /t/:tid/activity?tier=audit`. The admin history export includes the complete trail. Signing remains a separate event bound to the edition and hash submitted for signature.

## Sensitive project reads

An authorized project GET records `project.opened_sensitive` when the stored project has a `pii`, `phi`, or `payment` flag. The event records the tenant, actor, project ID, and time without project content or flag values. HEAD, denied requests, missing projects, and unflagged projects produce no event. The event describes the representation prepared by the server and cannot establish that anyone read it.

The changes feed and bell omit this action. Confirmed organization admins and super can see it in the audit tier and history export. Ordinary project views remain a separate access capability.

## Project and item views

Successful project and item discussion GETs record the tenant, actor, target, and time. Ordinary views go to the access partition for 90 days. The same person's repeat view of the same target is suppressed for five minutes. A session, when available, is represented by a short hash. HEAD, missing targets, and denied requests produce no view record.

Sensitive project reads retain `project.opened_sensitive` in the audit tier. Super views inside a client organization also use the audit tier. A client's view counts the same when the page hears "unchanged" and shows the copy it holds. Super's is recorded only with a full answer, about once in five minutes, so reopening an unchanged project sooner makes no second record. Sensitive projects are always answered in full, and each answer is recorded. An invoice discussion records `invoice.opened` in the audit tier, and clients cannot open or comment on draft invoices.

Confirmed admins and super can request access records with `GET /t/:tid/activity?tier=access`. The per-person filter includes both tiers unless a tier is specified. History export includes a separate `access` collection. Views stay out of the changes feed, bell, and inactivity clock. The record shows what the server prepared, including prefetches, and cannot establish that a person read it.
