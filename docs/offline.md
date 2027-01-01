# The offline mode

`npm run offline -- busy` runs all of 1NEON at one local address from one data file. It needs no AWS credentials and makes no call to AWS, Stripe, Google, or an email service. It tests how 1NEON behaves, not whether those services are up.

The page is the production build. The API is the real code with production's settings: the same routes, permissions, sign-in steps, token checks, Stripe webhook checks, mail queue, and scheduled work. Only the outermost edges are stood in for, so no API call needs its own pretend answer.

| Outside service | Stand-in | What still runs for real |
|---|---|---|
| DynamoDB | `table.ts`, rows in the data file | every read, write, guard, and transaction 1NEON makes, under DynamoDB's own limits |
| Cognito | `signin.ts` | codes, passkeys (with real signatures), Google's return, renewals, sign-out, token checks |
| Stripe | `money.ts` and a small page where Stripe's would be | checkout, signed webhooks, lost webhooks, bank payments that clear or come back, refunds (from `/__offline/`) |
| S3 | `site.ts` | upload links that work once, downloads |
| SES and texts | a mailbox at `/__offline/mail` | the queue, wording, and who gets what |
| EventBridge's schedule | `passes.ts` | every scheduled pass, in the deployed order |
| Turnstile and DNS lookups | always pass, except a mail domain with `no-mail` in it | the rest of sign-up's checks |

Trin is off, as in production.

## Run it

```bash
npm run offline -- busy                          # http://localhost:4173/1NEON/
npm run offline -- busy --port 4180
npm run offline -- busy --file /tmp/mine.json    # keep the run's data, and pick it up again next time
```

The first run builds the page, and builds it again when its source is newer. Each run works on its own copy and never changes the named file. A restart signs everyone out.

| Data file | What it holds |
|---|---|
| `new-organization` | someone who signed up a few minutes ago |
| `busy` | three clients' projects, decisions, files, and invoices in every state |
| `overdue-invoice` | one invoice two weeks late with its reminder sent, and one not due yet |
| `several-members` | admin, approver, editor, viewer, invited, suspended, and turned off |

Everyone in them is invented. `npm run offline:make` builds the files again by using 1NEON as those people would; do that when what 1NEON stores changes. The new files have new IDs.

## For a script or an agent

| Address | What it does |
|---|---|
| `/__offline/` | who is in the data, the clock, and bank payments to settle |
| `/__offline/as?email=…&next=/1NEON/…` | signs in as someone. It counts as a passkey sign-in; add `confirmed=0` for a code only |
| `/__offline/mail.json?to=…` | mail sent, newest first, sign-in codes included |
| `/__offline/clock` | `GET` says the time. `POST` with `advance=3d` (also `m` and `h`) moves it, doing each hour's scheduled work |
| `/__offline/counts` | reads and writes so far, and the units they would cost. `POST` starts again from zero. Scheduled work is counted too |

The page and the API share the clock. Reload the page after moving it.

A test can skip the server: `offlineSite(loadData("busy"))` in `apps/api/src/offline/site.ts` answers requests in the same process.

## Fault injection

The stand-ins can be told to go wrong:

`npm run offline -- busy --faults seed=7,slow=0.2,fail=0.05,refuse=0.05,lost=0.02,hang=0.01`, or the same line in the box at `/__offline/`, or a `POST` to `/__offline/faults` with `plan=…`.

| Word | What happens to a call |
|---|---|
| `slow` | it answers late, by up to `slowMs` (3,000) |
| `fail` | the service fails and does nothing |
| `refuse` | a change is turned away: a busy table, a mail or Stripe limit |
| `lost` | the change is made and the answer never arrives. For one table write, AWS's client sends it again |
| `hang` | nothing comes back until the client gives up, after `hangMs` (28,000) |

Each number is how often, from 0 to 1. `only=table+mail` keeps it to those services: `table`, `files`, `mail`, `texts`, `payments`, `signin`, `records`. The seed picks the calls by what they ask for, not by time, so the same steps meet the same faults. `GET /__offline/faults` lists what has gone wrong so far. `/__offline/as` always works.

## Monkey testing and concurrency

Monkey testing is random, erratic use of the screens. Fault injection breaks a service under them. They are two different tests, and these two scripts do both together unless `--faults none` is given:

- `npm run offline:monkey -- busy --seed 3` is monkey testing: a browser with up to five people in it, who press things five times, go back halfway, type nonsense, reload, lose their connection, and open second tabs. The page must never go blank, lock, scroll sideways, or throw. `--faults none` does it on healthy services, `--phone` on a phone's screen, and `--say` lists each step. Set `CHROMIUM` to a browser's path if Playwright's own isn't installed. Timing in a browser varies, so a seed repeats the choices and not every moment.
- `npm run offline:twice -- busy` presses every control on every screen twice, as an operator, a client admin, and a viewer, and lists each one whose second press lands on something else or saves twice. It follows links to find screens, and presses what a first press opens. `--mode touch` taps, `--mode keys` presses Enter, and `--shard 0/3` splits a run over processes. A full run takes a few hours.
- `npm run offline:concurrency -- --seed 3` is a concurrency test: it sends requests straight to the API, doubled, at once, and again after errors. When the services are well, each thing must exist once and every payment Stripe took must be recorded once. The same seed sends the same requests and meets nearly the same faults (work done at the same moment can still finish in another order). Three seeds run with the tests.

Both also fail when the API says nothing was saved and something was. Neither is chaos engineering, which breaks one thing in a running system to test a stated expectation (custom-ai `release/tests.md`).

## It can't be deployed

- Both builds stop if anything in them reaches `apps/api/src/offline` (`apps/api/bundle.ts`, `apps/web/vite.config.ts`). This covers dev and production.
- There is no setting that turns it on, and no other code names it.
- It refuses to start where a deployed function's own variables are set.
- `scripts/check-prod-build.mjs` looks for its words in what production ships.
- `closed.test.ts` holds all of that, and that the process can reach only its own machine.

## Compared with DynamoDB

`npm run offline:compare` runs the same steps on the offline table and on DynamoDB Local (it needs Docker), and fails on any different answer. It covers random steps, whole cases from `docs/cases`, and every data file.

Known differences from the real service, which the comparison can't show or leaves out:

- An index answers at once here. The real one can be a moment behind.
- An expired record is gone at once. DynamoDB can keep it for days, and a version guard still matches it until then.
- A single request at a time reaches the table, so two transactions never collide. The real one can refuse one as busy.
- The 1 MB page limit and IAM permissions don't exist here, and throttling and outages happen only when asked for.
- Units are worked out from AWS's rules. DynamoDB Local reports fewer for a transaction and none for an empty read, so the two totals differ. For a bill, measure dev.
- Cognito's own rate limits, lockouts, and mail wording aren't copied, and an authenticator app isn't asked for at sign-in.
- The malware scan always passes.
