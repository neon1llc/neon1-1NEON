# MATRIS: project management coverage

Does MATRIS, Inc. hold every case of project management (Work, Plan, triage, archive)? This is the case list with what each role sees, what fixture 1.5.0 already held, and what is not covered. The same cases, with a screenshot for every case and role, are in `coverage-overview.html` (a QA artifact outside the repository). Data: [`fixtures/matris.ts`](../apps/api/src/fixtures/matris.ts), listed in [matris.md](matris.md).

Totals: 99 cases. Fixture 1.5.0 held 64; 1.6.0, 1.7.0 and 1.8.0 added 30; 1 are live actions the interaction run drives; 4 are not covered (below).

## Roles

| Role | Who | Notes |
|---|---|---|
| Super / operator | pradeep@neon1.tech, neon1llc@gmail.com | Sees every layout and Plan, plus the triage inbox and saved views (neon1's own) |
| Client admin | Jorgeus Hittemi, Neil Dojj | Reads and changes everything in the client's projects; no triage inbox, no saved views |
| Client editor | Felicity Thise-Dojj, Lennon K | Changes work; reads Plan |
| Client viewer | Ines Calderon (added in 1.7.0) | Reads everything and changes nothing. Before 1.7.0 no viewer could sign in: Sirus is suspended and Tank never joined |
| Free account | none | A free account has no organization, so there is no MATRIS case for it: it never reaches Work or Plan. |

Every case is shot as all four signed-in roles; a case that belongs to the operator alone (triage inbox, saved views) shows a client the page without it.

## Work layouts: group by

| Case | Where | Status |
|---|---|---|
| List grouped by status | TANK-1 | 1.5.0 held it |
| List grouped by priority | TANK-1 | 1.5.0 held it |
| List grouped by assignee | TANK-1 | 1.5.0 held it |
| List grouped by label | TANK-1 | 1.5.0 held it |
| List grouped by deliverable | TANK-1 | 1.5.0 held it |
| List grouped by part | TANK-1 | 1.5.0 held it |
| List grouped by kind | TANK-1 | 1.5.0 held it |
| List grouped by parent | TANK-1 | 1.5.0 held it |
| List grouped by none | TANK-1 | 1.5.0 held it |
| Board columns by status | TANK-1 | 1.5.0 held it |
| Board columns by priority | TANK-1 | 1.5.0 held it |
| Board columns by assignee | TANK-1 | 1.5.0 held it |
| Board columns by label | TANK-1 | 1.5.0 held it |
| Board columns by deliverable | TANK-1 | 1.5.0 held it |
| Board columns by part | TANK-1 | 1.5.0 held it |

## Work layouts: order by and layout

| Case | Where | Status |
|---|---|---|
| List ordered by priority | TANK-1 | 1.5.0 held it |
| List ordered by dueDate | TANK-1 | 1.5.0 held it |
| List ordered by startDate | TANK-1 | 1.5.0 held it |
| List ordered by status | TANK-1 | 1.5.0 held it |
| List ordered by title | TANK-1 | 1.5.0 held it |
| List ordered by updated | TANK-1 | 1.5.0 held it |
| List ordered by created | TANK-1 | 1.5.0 held it |
| List ordered by rank | TANK-1 | 1.5.0 held it |
| Spreadsheet, every column | TANK-1 | 1.5.0 held it |
| Spreadsheet ordered by title | TANK-1 | 1.5.0 held it |
| Calendar month (one lane a day, counts) | TANK-1 | 1.5.0 held it |
| Timeline, month scale | TANK-1 | 1.5.0 held it |
| Timeline, week scale | TANK-1 | 1.5.0 held it |
| Timeline, quarter scale | TANK-1 | 1.5.0 held it |

## Filters

| Case | Where | Status |
|---|---|---|
| State: backlog | TANK-1 | 1.5.0 held it |
| State: doing | TANK-1 | 1.5.0 held it |
| State: cancelled | TANK-1 | 1.5.0 held it |
| State: done | TANK-1 | 1.5.0 held it |
| Label: Security | TANK-1 | 1.5.0 held it |
| Labels: Crew or Cabinets (a parent group's children) | TANK-1 | 1.5.0 held it |
| Assignee: Lennon K | TANK-1 | 1.5.0 held it |
| Assignee: unassigned | TANK-1 | 1.5.0 held it |
| Deliverable: Cabinet log live | TANK-1 | 1.5.0 held it |
| Part: first pass (running) | TANK-1 | 1.5.0 held it |
| Deliverable: none (items with no deliverable) | none | not covered: The filter takes one deliverable. Work with none sits in the "No deliverable" group of Group by deliverable (shown here). |
| Part: none (items in no part) | none | not covered: The filter takes one part. Work in none sits in the "No part" group of Group by part (shown here). |
| Priority: high and urgent, with the filter bar | TANK-1 | 1.5.0 held it |
| Search text: "cabinet" | TANK-1 | 1.5.0 held it |
| Kind: requests | TANK-1 | 1.5.0 held it |

## Saved views

| Case | Where | Status |
|---|---|---|
| Personal saved view "Overdue" opened | TANK-1 | 1.5.0 held it |
| Personal saved view "Battery risks" (PWR-1) | PWR-1 | added (1.6.0 to 1.8.0) |
| A saved view edited, not saved (Unsaved changes bar) | TANK-1 | 1.5.0 held it |
| After Discard: the saved view as saved | TANK-1 | 1.5.0 held it |
| A saved view shared with the client or the team | none | not covered: Saved views are one person's own (domain SavedView has a userId and no sharing). Nothing to seed until sharing is built. |

## Labels and relations

| Case | Where | Status |
|---|---|---|
| Long label name and nested labels (grouped by label) | TANK-1 | added (1.6.0 to 1.8.0) |
| Four labels on one task, a long title that wraps | TANK-1 | added (1.6.0 to 1.8.0) |
| Work with no label (the "No label" group) | TANK-1 | 1.5.0 held it |
| Label manager: add filter, Labels | TANK-1 | 1.5.0 held it |
| Relation: blocks (panel) | TANK-1 | 1.5.0 held it |
| Relation: blocked by (panel) | TANK-1 | 1.5.0 held it |
| Relation: relates to (panel) | TANK-1 | 1.5.0 held it |
| Relation: duplicate of / duplicated by (panel) | TANK-1 | 1.5.0 held it |
| A chain of four: each task blocks the next (middle of the chain) | TANK-1 | added (1.6.0 to 1.8.0) |

## Triage and archive

| Case | Where | Status |
|---|---|---|
| Triage inbox: new requests | TANK-1 | 1.5.0 held it |
| Triage: accepted | TANK-1 | 1.5.0 held it |
| Triage: snoozed | TANK-1 | 1.5.0 held it |
| Triage: duplicate | TANK-1 | 1.5.0 held it |
| Triage: declined, with its reason | TANK-1 | 1.5.0 held it |
| Triage: a new request in a second project | PWR-1 | added (1.6.0 to 1.8.0) |
| Archived items only | TANK-1 | 1.5.0 held it |
| An archived item opened (Unarchive in its menu) | TANK-1 | 1.5.0 held it |
| Archive and restore an item | TANK-1 | live action: A live action: interact.mjs archives and unarchives an item from its panel on every engine. |

## Plan: deliverables and parts

| Case | Where | Status |
|---|---|---|
| Plan: a running part and the next part, deliverables overdue, on track, and finished | TANK-1 | 1.5.0 held it |
| Plan: deliverables at 100%, partway, 0%, and empty; parts over, running, next, and empty | PWR-1 | added (1.6.0 to 1.8.0) |
| Parts with overlapping dates | none | not covered: The API refuses overlapping parts (partProblem), so the state cannot exist. The refusal is tested in work.test.ts. |

## Calendar and timeline edges

| Case | Where | Status |
|---|---|---|
| Calendar: the most crowded day opened (its list of every item) | PWR-1 | added (1.6.0 to 1.8.0) |
| Calendar: a span across four weeks | TANK-1 | 1.5.0 held it |
| Calendar: the tray of work with no date | TANK-1 | 1.5.0 held it |
| Timeline: work with no dates listed beneath | TANK-1 | 1.5.0 held it |
| Timeline: parts over and next, an overdue task, a chain | PWR-1 | added (1.6.0 to 1.8.0) |
| Overdue work (open past its due date) | TANK-1 | 1.5.0 held it |

## Empty and edge states

| Case | Where | Status |
|---|---|---|
| Empty Work: a fresh project with nothing | TANK-1 | added (1.6.0 to 1.8.0) |
| Empty Plan: no deliverables, no parts | TANK-1 | added (1.6.0 to 1.8.0) |
| Empty board | TANK-1 | added (1.6.0 to 1.8.0) |
| Empty calendar | TANK-1 | added (1.6.0 to 1.8.0) |
| Empty timeline | TANK-1 | added (1.6.0 to 1.8.0) |
| Empty triage inbox | TANK-1 | added (1.6.0 to 1.8.0) |
| A filter that matches nothing | TANK-1 | 1.5.0 held it |

## New project

| Case | Where | Status |
|---|---|---|
| New project: Blank selected (it opens on Overview) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: Quick fix selected (it opens on Overview) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: General tech support selected (it opens on Overview) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: Workflow automation selected (it opens on Overview) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: Networks, connected devices, and IoT selected (it opens on Overview) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: Custom software selected (it opens on Overview) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: Cloud, DevOps, and AI selected (it opens on Overview) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: Modernization selected (it opens on Overview) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: Security readiness and awareness selected (it opens on Overview) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: empty name (Create stays disabled) | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: a 150-character name stops at 120 | TANK-1 | added (1.6.0 to 1.8.0) |
| New project: More about it open (outcome, example, workflow, measures) | TANK-1 | added (1.6.0 to 1.8.0) |

## Home calendar card

| Case | Where | Status |
|---|---|---|
| Home calendar card: the month, Past, Overdue, Upcoming and Repeated folds open | TANK-1 | added (1.6.0 to 1.8.0) |
| Home calendar card: long titles, one with no spaces, wrap inside their column | TANK-1 | added (1.6.0 to 1.8.0) |
| Home calendar card: a day with six things opened from its square | TANK-1 | added (1.6.0 to 1.8.0) |
| Home calendar card: a month with nothing dated | TANK-1 | added (1.6.0 to 1.8.0) |

## Not covered

- Deliverable: none (items with no deliverable): The filter takes one deliverable. Work with none sits in the "No deliverable" group of Group by deliverable (shown here).
- Part: none (items in no part): The filter takes one part. Work in none sits in the "No part" group of Group by part (shown here).
- A saved view shared with the client or the team: Saved views are one person's own (domain SavedView has a userId and no sharing). Nothing to seed until sharing is built.
- Parts with overlapping dates: The API refuses overlapping parts (partProblem), so the state cannot exist. The refusal is tested in work.test.ts.
- Free account: A free account has no organization, so there is no MATRIS case for it: it never reaches Work or Plan.
