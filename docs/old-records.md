# Records older versions saved

Clients' records outlive the code that wrote them. Two tests prove that a change to what 1NEON stores keeps working:

- **Backward compatibility:** the new code opens and changes what each released version saved. It runs with the API's other tests.
- **Rollback:** the version a rollback would go to opens and changes what the new code saves. It runs before a release.

Every record in them is made up. Never copy a real one here.

## How it works

`apps/api/src/old-records/journey.ts` takes made-up clients through the API for about a month, on the offline site (docs/offline.md): a signed agreement, approvals, an invoice in each state, payments, disputes, a saved card, Trash, a deleted organization, a reset, and a free account. `saved/<version>.json` holds what that version's own code left: every row, and what each person was told at every address the API reads from.

`saved.test.ts` then starts the current code on those rows, with production's two switches (`read_secrets` and `worker`) off and on:

1. Everyone can open what they could open, and it says the same. A difference made on purpose is listed in `expected.ts` with why. Nobody can open anything they were refused before.
2. One everyday change of each kind works, no row or value goes missing, and the locked copies of what was signed and billed stay as they were.
3. A deleted organization and a reset come back with their invoices and payments, and a sign-up begun before the release is finished after it.
4. 45 days of the scheduled work run. Each saved-card charge is taken once and for the right amount, and nothing of a client's goes.

Recording makes ids and keys count up instead of being random, so the secret scan has nothing to mistake for a real key. If it still stops on a saved file, change how the value is made, never the scan.

## When it matters

| Change | Do |
| --- | --- |
| A new kind of row, or a field added | Add a step to `journey.ts` |
| A new address the API reads from | Add it to `reads.ts`; the test fails until it's there |
| A field or key renamed, moved, or dropped | Read both shapes for a release or more, and only then stop writing the old one ([parallel change](https://martinfowler.com/bliki/ParallelChange.html)) |
| A day, an amount, or wording people see | List it in `expected.ts` with why |
| A release | `npm run old-records -- back <tag>` before, and `npm run old-records -- record <tag>` after |

A saved file is never edited or made again after its release, since it stands for what production holds. Drop one only when no record that old can still exist.

## What it doesn't cover

The in-memory table stands in for DynamoDB, so its limits aren't tested here. Uploaded files, text messages, passkeys at Cognito, and sign-ins already open when the version changes are left out; `secrets.test.ts` covers what a sign-in was sealed with.
