# Restoring the table

Point-in-time recovery restores the table as it was at a moment in the last 35 days. A restore taken
before a deletion brings the deleted account back, so redo deletions before anyone signs in.

1. Restore into a new table. Don't overwrite the live one.
2. From the live table, copy every `DELETED` row dated after the restore point, and every `PHONEHOLD`
   row. If the live table is gone, use the deletion receipts in the API logs (`prospect deleted`).
3. For each of those organizations, check whether its rows came back. If they did, start its deletion
   again as super: Delete in Clients, or in the client's Settings, citing the original request.
4. Write the copied `PHONEHOLD` rows into the restored table, and check no queued `OUTBOX` row
   belongs to a deleted account.
5. Turn on what a restore leaves off: TTL on `ttl`, point-in-time recovery, deletion protection, and
   the `Project`, `Environment`, and `ManagedBy` tags. A restore never carries these, or the table's
   alarms and IAM policies.
6. Point the API at the restored table only after steps 3 to 5. The API's permissions, its
   `TABLE_NAME`, and the table alarms all name the old table, so this is a Terraform change.

## Restoring documents

The documents bucket keeps every overwritten or deleted version for 90 days. A key restored to a
moment is its newest version written at or before it; a key whose newest event then was a delete
marker stays deleted. Copy those versions into a new bucket, or over the live keys, never by
deleting newer versions.

## If the table is gone

Restore the newest backup under the table's own name, `1neon-prod`, so the API, its permissions, and its alarms need no change. Then apply `infra/envs/prod`, which puts back what a restore leaves off, and do steps 2 to 4 above before anyone signs in. Restore before applying: Terraform would otherwise make an empty table with that name.

## If the sign-in accounts are gone

AWS has no backup for Cognito, and passwords, passkeys, and authenticator codes can't be exported. Everyone's email and place in both products are in the tables, which are backed up, so the accounts are made again from those:

1. Apply `infra/envs/prod`, then bright's, then this one again, for a new pool and both products' settings. Keep both products closed until step 3 is done: someone who signs up in bright before then gets a second, empty record, and the script leaves them for you to sort out.
2. If the tables were restored too, redo the deletions first (steps 2 to 4 above).
3. `AWS_PROFILE=neon1 node scripts/rebuild-sign-ins.mjs --env prod` says how many accounts are missing. Add `--yes` to make them. It leaves existing accounts alone, sends no email, and can be run again if it stops.
4. Tell everyone to sign in with an emailed code and add a passkey again.

## Rehearsing

The [restore drill](restore-drill.md) runs this on dev: it restores the dev table and documents
bucket to one moment in a throwaway table and bucket, checks them, reports what steps 2 to 5 would
have to redo, and deletes both. Its first run, on 2026-12-22, passed every check: the table (393,147
rows, 1.7 GB) restored in 13 min 43 s and the documents (2,513 objects, 3.3 GB) copied in 7 min 53 s.
The drill's page keeps the numbers of each run.
