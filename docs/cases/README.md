# Cases: 80 engagements as replayable activity logs

Each case is one client engagement, written as the activity log 1NEON should hold when it ends, down to every sign-in, view, comment, edit, approval, file, invoice, and payment. A replayer drives each event through the real API, in time order, as the person who did it, then compares what 1NEON actually recorded with what the case expects. Every difference is a gap. The same replay seeds one test organization per case on dev, so each case can be opened and walked through.

Cases are internal test fixtures. They never name neon1's real clients or partner. Each case is grounded in a real, published case study (Sources); invented detail fills the gaps.

Spec for the log itself: [../audit-model.md](../audit-model.md).

## Slots

8 lanes (project types in `packages/domain/src/pairings.ts` `SERVICE_TYPES`) x 10 cases. Tier and workflow per slot are fixed:

| # | Tier | Workflow | Org kind | Primary source |
|---|---|---|---|---|
| E01 | simple | Core (tech support: `quick_fix`) | client | solo or small firm |
| E02 | simple | Core, one shared page | free | solo or small firm |
| E03 | simple | Established | prospect to client | solo or small firm |
| E04 | involved | Core | client | solo, small, or mid |
| E05 | involved | Established | client | mid |
| E06 | involved | Full | prospect to client | mid |
| E07 | very involved | Established, multi-site or multi-team | client | large consultancy |
| E08 | very involved | Full, many stakeholders, parts and deliverables | client | large consultancy |
| E09 | very involved | the org's own Custom workflow | client (Blank lane: free) | mid or large |
| E10 | chaos | switches workflow mid-project | client | public postmortem, failed-project report, or large consultancy |

Large-firm sources (Accenture, Deloitte, Thoughtworks, Slalom, EPAM, IBM, and peers) are scaled to a one-engineer practice: keep the client's problem, stakeholders, sequence, and what went wrong; the client's other vendors and teams become actors in the case.

## Files

`docs/cases/<lane>/<ID>.jsonl`, ID like `CSW-E01`. Line 1 is the header; every later line is one event, in time order. `npm run cases:render` writes `<ID>.md` beside it (narrative view); never hand-edit the `.md`.

Lane prefixes: BLK blank, CSW custom_software, WFA workflow_automation, CDA cloud_devops_ai, MOD modernization, NET network_systems, SEC security_readiness, TSP tech_support.

### Header (line 1)

```json
{"case":"CSW-E01","lane":"custom_software","tier":"simple","workflow":"core","title":"A follow-up board replaces a shared spreadsheet",
 "org":{"name":"Cedar Run Veterinary","kind":"prospect_to_client","size":"18 staff, 2 sites","zone":"America/New_York"},
 "span":["2027-01-11","2027-02-18"],
 "summary":"At most 80 words: who, what, the turn, how it ended.",
 "sources":[{"id":"S1","url":"https://clutch.co/profile/...","firm":"...","firm_size":"small","kind":"client review","retrieved":"2026-12-19",
   "facts":["Verbatim, at most 25 words each, 4 to 10 facts that the case uses"]}],
 "cast":[{"key":"mara","name":"Mara Ellis","email":"neon1llc.test+cedarrun.mellis@gmail.com","access":"admin","roles":["sponsor","decision_maker"],
   "limits":"Phone-first, clinic hours, away Feb 1-5"},
   {"key":"op","name":"Pradeep Tathineni","email":"pradeep@neon1.tech","access":"admin","roles":["lead_engineer"],"super":true}]}
```

Cast emails are `neon1llc.test+<org>.<user>@gmail.com`: `<org>` is a short lowercase form of the organization name (letters only, e.g. `cedarrun`), `<user>` is first initial plus last name (`mellis`). Gmail delivers plus tags only, so no dashes before the `+`. `op` is always Pradeep (operator). People outside 1NEON (another vendor, a landlord) have `"access": null` and only act in `world` events.

### Event (every later line)

```json
{"seq":14,"at":"2027-01-12T14:05:00Z","actor":"leon","src":"S1:3",
 "world":"Leon emails the redacted spreadsheet from the second site's front desk PC.",
 "call":{"method":"POST","path":"/t/{org}/projects/{project:main}/docs","body":{"name":"followups-redacted.xlsx","size":48211},"bind":"doc:sheet"},
 "expect":{"status":201,"events":[{"action":"doc.uploaded","tier":"audit"}],"notify":["op"]},
 "fit":"native"}
```

- `seq` from 1, no gaps. `at` in UTC, inside `span`, never earlier than the event before. Times follow the person's `limits` and zone; business days and US holidays respected.
- `actor` is a cast key, `system` (timers, reminders, auto-suspend), or `stripe`.
- `src`: `S1:3` is fact 3 of source S1; `fill` for invented detail. At least 1 in 8 events cites a source fact, and every source fact is cited at least once.
- `world`: at most 200 characters, what happens outside 1NEON that leads to this event. Optional; an event with `world` and no `call` is something 1NEON never sees (a phone call, a site visit). Use those only where they explain the next call.
- `call`: one API request as listed in [../api.md](../api.md) (generated from `apps/api/src/routes`). `{org}`, `{project:<name>}`, `{item:<name>}`, `{doc:<name>}` and other `{kind:name}` refs are names bound by an earlier `bind`. `bind` names what this call returns.
- `expect`: status, the audit or access events the call should write (action names from `packages/domain/src/audit.ts`; propose new ones in `want`), and who gets a notice.
- `fit`: `native`, `workaround` (works, but clumsily: say how in `gap`), or `gap` (1NEON cannot do it). For `gap`, `call` may be null and `want` says the call and event that should exist. The replayer overrides `fit` with what actually happened.

### What a log must contain

- Every sitting starts with `member.signedin` (when more than two hours since the last) and the views a person would really make (`project.viewed`, `item.viewed`, `view.switched`, `search.run`). Views are access tier. Do not pad: one view per real look, and no more than 40% of a case's events are access tier.
- Every comment is its own event with the real words (one to three sentences, plain, the way that person writes), never "Comment added".
- Every field change is its own `PATCH` with the real fields, including the mistakes (wrong due date, then fixed) and undo.
- Money adds up: estimate, deposit, change orders, invoices, payments, refunds, and credits reconcile in the header-free math of the events.
- Things go wrong at a believable rate: late replies, a declined card, a sick day, a wrong upload, a scope argument, a missed reminder. Chaos cases go wrong constantly.
- Contract states each happen once, explicitly: proposal approval, agreement signed, handover, acceptance, defect period, care, end.

Event counts (guide, not target): simple 80 to 150, involved 200 to 350, very involved 400 to 700, chaos 500 to 800.

## Quality gate

`npm run cases:check` must pass before a case is reviewed:

1. Schema valid; seq, time order, span, business hours per limits.
2. Every ref bound before use; every cast key used; every source fact cited; `src` density met.
3. Replays on the memory table end to end. A call that 4xx's where `expect` said 2xx is recorded as a gap, never edited away.
4. Padding check: no two comments within a case, and no two in a lane, share more than 60% of their words; no event `world` repeats; access tier at most 40%; no lorem, no placeholder names (John Doe, Acme, Example Corp), no "etc."
5. Reconciliation: invoice totals equal line sums, payments equal invoices paid, hours logged match time items.

Then a reviewer (Opus) reads every case end to end for realism: would this client, this person, on this date, really do this, in these words? Cases that fail go back with notes.

## Replay and seed

The regression pass runs every case locally, from a neon1-harness checkout: `node bin/n1.mjs replay --all`. It signs each person in by machine, drives the test clock as dev does, and runs dev's app in process on the memory table, in parallel and at no cost (`n1 replay <ID> --clock` for one case; the harness README lists the stand-ins). Run dev only to seed the standing organizations once and to smoke one case per lane after a change the stand-ins can't show: `n1 replay <ID> --clock --dev`. Dev costs money, stops at $1.00 of spend a UTC day, and caps clock advances at 800 a day, enough for the shortest case per lane (BLK-E11 CDA-E03 CSW-E01 MOD-E01 NET-E02 SEC-E01 TSP-E01 WFA-E01).

The commands below are the event-level gap report and the dev seed. They set the clock to each event's own moment instead of moving an organization's test clock.

- `npm run cases -- --case CSW-E01` replays on the memory table and writes `docs/cases/reports/CSW-E01.json` (each event: expected, actual, verdict) and the readable `CSW-E01.md`. Without `--case` it runs all and writes `docs/cases/GAPS.md`: every non-native event, grouped and counted.
- `npm run cases:check` is the gate; `npm run cases:render` rewrites the `.md` files.
- `AWS_PROFILE=neon1 npm run cases:seed -- --case CSW-E01 --yes` (or `--all`) replays against the dev table with times shifted so the case ends today (`--end` to choose), names the org `[test] CSW-E01 Cedar Run Veterinary`, sets `test: true` and tags `["test","case-custom-software"]`, and makes each person's sign-in account. Re-running replaces that org. Mail and texts stay in memory during a seed; nothing is sent.
- The case's people sign in on dev with their `neon1llc.test+...` address; codes arrive in the neon1llc.test inbox.

The replay report's `events` lists audit-tier actions only. Older stored rows without a tier count as audit.
Matching uses both tier and action, and each stored row can satisfy one expectation. Missing access
actions appear in `accessMissing` and the separate total, without changing the call's verdict.
The replayer reads both the audit and access partitions. `accessActual` records newly stored access
events, and `misplaced` identifies rows whose stored tier disagrees with their partition. Ordinary
participant project and item reads are retained for 90 days. Operator reads in client organizations
use the audit tier.

## Fixing a miss

Before building anything for a gap, look at how prominent PM tools handle the same need, in this order: Plane (1NEON follows its model), then Linear, Jira, Asana, Teamwork, Productive, and Kantata. Reproduce the strongest pattern, adapted to 1NEON's words and design system. Record the reference beside the fix: in the commit body and in the gap's row of the gap matrix (tool, feature, link).
