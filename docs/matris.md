# MATRIS, Inc. (dev fixture)

MATRIS, Inc. is a made-up client on dev that holds every state 1NEON knows, so anyone can sign in and find each feature with believable data in it. It is a regional fiber and tower operator in Meta City, MX, and a returning client: work in 2025, a lapse as a potential, and a full slate of projects now.

- Project management coverage, case by case with who sees it and what is not covered: [matris-pm-coverage.md](matris-pm-coverage.md)
- Data: [`apps/api/src/fixtures/matris.ts`](../apps/api/src/fixtures/matris.ts) (`MATRIS_VERSION`)
- Put it on dev, or reset it to the story: `AWS_PROFILE=neon1 npx tsx src/scripts/matris.ts --yes` from `apps/api`. It keeps the organization ID and client number, and touches nothing else.
- Checked by [`apps/api/src/matris.test.ts`](../apps/api/src/matris.test.ts): every signed-in read for every role, and the edge cases below that the API can see.
- Seeding sends no mail. Afterwards dev's own hourly passes may email the people below about overdue decisions and invoices, and work due tomorrow; those addresses all land in neon1llc.test@gmail.com.

**Every new feature adds its states here**: data in the fixture, a row in the table, and a bump of `MATRIS_VERSION`.

## People

Sign in at `/1NEON/` with "Email me a code". Codes arrive in neon1llc.test@gmail.com; match the address in the To line.

In neon1llc.test@gmail.com, the label neon1/MATRIS holds all MATRIS mail: a filter matches `deliveredto:` each address below. Sign-in codes keep the neon1/Codes label and stay in the inbox. When you add a person, add their address to that filter.

| Person | Access | Role in the story | Sign-in |
|---|---|---|---|
| super (Pradeep) | operator | neon1 | neon1llc.test@gmail.com, pradeep@neon1.tech |
| Jorgeus Hittemi | admin | COO; workflows, every project, Home arrangement, Settings | neon1llc.test+matris.jhittemi@gmail.com |
| Neil Dojj | admin | NOC lead; chat, Neo and Trin, contact, comments | neon1llc.test+matris.ndojj@gmail.com |
| Felicity Thise-Dojj | editor, decision maker | Finance; proposals, quotes, approvals, invoices | neon1llc.test+matris.fthise-dojj@gmail.com |
| Lennon K | editor | Field analyst; everything else | neon1llc.test+matris.lk@gmail.com |
| Sirus Hill | viewer | Troublemaker; suspended for abuse, asking to come back | neon1llc.test+matris.shill@gmail.com |
| Ines Calderon | viewer | Compliance auditor; reads every project and changes nothing (the signed-in client viewer) | neon1llc.test+matris.icalderon@gmail.com |
| Cypher Reyes | admin, deactivated | Signed the 2025 agreement, then left | no sign-in |
| Tank Ortiz | viewer, invited | Never accepted | neon1llc.test+matris.tortiz@gmail.com |

## Coverage

| Area | State | Where |
|---|---|---|
| Organization | Client with place, link, LinkedIn, Mexico City time zone | Settings |
| | Returning client: downgraded to potential, promoted back with the same client ID | Activity, ZION-1, ORA-1 |
| | Kept by super (off the inactivity clock) | Settings, super section |
| Agreement | Signed at 2.3 (2025, by a now-deactivated admin) and at the current edition | Agreement |
| | Case-study and naming choices changed over time | Agreement |
| Board | Listen renamed Discover; custom Security review stage; hidden Parked stage | Projects (Board view), Settings |
| | WIP limits Build 2 (holds 5), Verify 1 | Projects (Board view) |
| Ways of working | Overview (no lens set: opens first) | SRC-1, KEY-1, most projects |
| | NEON (opens on the stage's layer) | NEB-1 (Needs); any project's NEON lens |
| | Board | MORPH-1, TANK-1 |
| | Timeline | APOC-1 |
| | Page (Core workflow) | NOTE-1 (beginning), MOUSE-1 (done) |
| Beginning | Request just in, not assessed, timing in its own words | NEB-1 |
| | Outline half written, assets, constraint, baseline, PII flag | KEY-1 |
| | Draft options neon1 hasn't shared | CONS-1 |
| Middle | Two issued revisions, an edited option, a declined option | SRC-1 |
| | Decision overdue, reminded twice, neon1 told | SRC-1 (Felicity) |
| | Comment threads on options and file requests | SRC-1, MORPH-1 |
| | Quick fix: quote waiting for approval | DOZER-1 |
| | Quick fix grown into a project: approved quote holds, revised terms drafted | NIOBE-1 |
| | Approved, terms revised (smaller deposit), first decision superseded with a reason | MORPH-1 |
| | Waiting on the client (contract state) | MORPH-1 |
| | Paused, with a draft invoice | CYPH-1 |
| | Tasks in every status, blocked with comments, change request, sign-off, health update | MORPH-1, TANK-1 |
| | Parts: one running (cabinet log, first pass), one next, with the board's tasks planned into each | TANK-1 |
| | Work planning: six labels (Cabinets and Crew nested under Field) over five colors; 22 tasks and 8 requests across backlog, to do, doing, done, and cancelled, urgent to no priority, with start and due dates from about 5 weeks back to 8 weeks ahead (overdue, due-only, and undated), and with and without assignees | TANK-1 (Work view, Spreadsheet, Calendar, Timeline) |
| | Sub-items two levels deep with estimates and logged hours that roll up; items planned into the running and next parts | TANK-1: Cabinet log v1 |
| | Deliverables: one overdue and still open, one on track, one finished | TANK-1 |
| | Relations of every type: blocks, blocked by, relates to, duplicate of, duplicated by | TANK-1 |
| | Intake triage: three pending, one accepted, one declined with its reason, one snoozed, one duplicate | TANK-1 (Needs) |
| | Backup power audit: long and nested label names, four labels on one task, a chain of tasks that each wait on the one before, seven tasks due the same day, parts over, running, next, and empty, deliverables at 100%, partway, 0%, and empty, work with no date, owner, label, part, or deliverable, a done task put away | PWR-1 |
| | Saved view "Battery risks" for each neon1 operator | super: PWR-1 Work |
| | A project with nothing planned: no work, deliverables, or parts (the empty Work and Plan screens) | ROOF-1 |
| | Home calendar card states: two long event titles (one with no spaces), six events on one day, and a weekly event with a long title | super and the client: Home, Coming up |
| | Archive: one done and one cancelled item put away | TANK-1 |
| | Work assigned to a person that is overdue (door sensor, key rotation), due tomorrow, and due in four days: Home's Assigned to you and the due-soon email | Lennon (editor), Felicity: Home; TANK-1 |
| | Work moved in from another project: kept its comment, and both projects' activity says where it went; TANK-1's Monthly openings report moves to PWR-1 in the test | PWR-1 |
| | A smaller set so lists differ: 3 labels, 1 deliverable, 1 relation, 6 tasks, 2 requests | MORPH-1 |
| | Saved views "Overdue" and "Waiting on client by deliverable" for each neon1 operator | super: Work view |
| | Views shared with a project: "Not in a part yet" and "No deliverable, high or urgent" (TANK-1, made by Pradeep) and "Loose work" (PWR-1, made by neon1). The first two use the None filters. Everyone on the project reads them; only the maker or a neon1 admin changes them; clients see them as tabs with no menu | super and every client role: Work view tabs |
| | Parts may share days; each running one shows as its own card, the one ending soonest first | super: Plan, Add part |
| | Risks open, being mitigated, and closed; high/high with owner and mitigation; one became a change | MORPH-1 |
| | Open risk with an owner, mitigation, and next review | APOC-1 |
| | Updates: messages to everyone, one answered by email reply | MORPH-1 |
| | neon1 buys: awaiting initials (a decision) and bought with a receipt | MORPH-1 |
| | Late dated tasks and a passed target date | APOC-1 |
| Observe | Measures past target, one without readings, a failing check, a resolved incident | SENT-1, ORA-1, ZION-1 |
| | Custom stage with an open incident, off track | AUDIT-1 |
| End | Handover delivered, every step done, acceptance waiting | LINK-1 |
| | Closed with signed acceptances, a quotable client quote, and a retro | ZION-1 |
| | In care, with care items and a monthly care call | ORA-1 |
| | Quick fix approved, done, paid by card | PATCH-1 |
| | Ended by notice | IVR-1 |
| | Archived, in a hidden stage | IDEA-1 |
| | In Trash | KEY-2 |
| Billing | Deposit paid (wire, ACH); final with a resolved dispute and a credit | ZION-1, MORPH-1 |
| | Progress invoice with an open dispute, hours billed and unbilled | MORPH-1 |
| | Void invoice and its reissue, paid by check | ZION-1 |
| Files | Organization, project, and layer level; answers a file request; a receipt | Files, SRC-1, KEY-1, SENT-1, MORPH-1 |
| | Needs approval; rejected by the scan; failed size check; scan that never finished | KEY-1, MORPH-1, Files |
| | A file name too long for its row; a page-saved file with four actions | Files |
| Pages | Organization page; project pages with headings, lists, and checklists | Files, NOTE-1, MOUSE-1, SRC-1 |
| | A page saved to Files: one file, tagged Page, read as a page with checklist boxes, Edit in Pages; a page not saved | NOTE-1 (Files, Page view), Files (handbook) |
| Calendar | Leave, office closure, meeting on a project, monthly care, weekly repeat with an end | Calendar, Coming up |
| Chat | Team conversation, edited message with history, private thread with super | Chat |
| | Links flagged, offensive message reported, automatic pause | Chat (Sirus) |
| Suspension | Account suspended for abuse (third pause in 30 days) | People, Sirus's banner |
| | Recommission request open, an earlier one dismissed | super: Clients, Requests and Access |
| Home | Custom layout: hidden cards, moved and resized, wide and phone | Jorgeus |
| Home | Subscribe: a private calendar address that is on (no key opens it), and one just made by Neil in the layout cases | Jorgeus, Neil |
| | Trimmed layout | Felicity |
| | Default | Neil, Lennon |
| Profiles | Every theme, slim menu, tour new/later/done, links, notification choices, two time zones | each person |
| Neo and Trin | Trin answers from the projects, items, and pages above | Neil |

## Not covered yet

States that need a live action rather than seeded records:

- A whole-organization suspension (MATRIS itself stays active so it can be used).
- An open assessment or call request (those belong to potentials).
- Passkeys, authenticator apps, and text-message sign-in for the MATRIS people.
- A Stripe payment in progress ("clearing").
