# Restore drill

[restore.md](restore.md) has never been run for real. This drill rehearses it on dev: it restores the dev table to a point in time, and the dev documents bucket to the same moment, into a throwaway table and bucket, checks them against the sources, and deletes both. The dev table and bucket are only read.

It follows AWS Backup's restore testing (restore into new resources, validate, delete them) and, for S3, the version-picking of [s3-pit-restore](https://github.com/Workiva/s3-pit-restore) and AWS's [point-in-time restore for S3](https://aws.amazon.com/blogs/storage/point-in-time-restore-for-amazon-s3-buckets/): each key comes back as its newest version written at or before the moment, and a key whose newest event then was a delete marker stays deleted.

## Run it

From the repository root, with the admin AWS profile and `npm ci` done (the drill uses the API's AWS SDK):

```
AWS_PROFILE=neon1 node scripts/restore-drill.mjs plan
AWS_PROFILE=neon1 node scripts/restore-drill.mjs run --yes
```

`plan` only reads: the recovery window, the restore point, and how many objects a run would copy. `run` without `--yes` does the same. `run --yes` does the drill and writes its report to `restore-drill-<stamp>.json`. It exits 0 when every check passed, 1 when one failed or a step stopped, and 2 on a usage error.

| Option | Default | What it does |
| --- | --- | --- |
| `--at` | the latest restorable time | The restore point, an ISO time inside the table's recovery window |
| `--prefix` | the whole bucket | Restore only keys under this prefix, such as `t/` |
| `--sample` | 25 | Rows and objects compared one by one |
| `--max-objects` | 5000 | Stop before making anything if more objects than this would be copied |
| `--live-rows` | 2000 | Rows read from the live dev table for the second row check |
| `--keep` | off | Leave the drill table and bucket for a look; delete them later with `teardown` |

## What it does

1. Checks that point-in-time recovery is on for `1neon-dev` and that the restore point is inside its window.
2. Lists every version and delete marker in `neon1-1neon-docs-dev` and picks what each key was at the restore point. A bucket over `--max-objects`, or an object over 5 GB, stops the drill here.
3. Restores `1neon-dev` into `1neon-dev-drill-<stamp>`, waits until it is active (up to an hour), and tags it.
4. Makes `neon1-1neon-docs-dev-drill-<stamp>` private, encrypted, and tagged, then copies each picked version into it.
5. Runs the checks below and records how long the restore and the copy took.
6. Deletes the drill table and bucket, whether the checks passed or not.

Every drill resource is tagged `Project=1neon`, `Environment=dev`, `Drill=restore`, and `ManagedBy=restore-drill`, so the dev budget counts it.

## Checks

- **Table schema.** Keys, attributes, and both indexes match `1neon-dev`.
- **Restored rows match the live table where nothing changed since.** A sample of restored rows is read from the live table. A row that differs while its live copy's `updatedAt`, `at`, or `createdAt` is at or before the restore point fails the drill. Rows changed or deleted since, and rows with no time of their own (counters), are counted but don't fail it.
- **Live rows from before the restore point are restored.** A sample of live rows dated at or before the restore point must all be in the restored table.
- **The bucket holds the objects of the restore point.** The same keys and sizes as the plan, none missing and none extra.
- **Sampled objects match their versions byte for byte.** Each sampled copy has the same SHA-256 as the version it came from.

The report names rows by the first part of their key and a hash (`EMAIL#3f2a…`), never by email or name.

## What it reports for restore.md

The drill doesn't fix anything; it says what a real restore at this moment would have to redo:

- `restoreDoc.deletionsSince`: organizations deleted after the restore point (step 2), and `organizationsBack`, how many of them the restore brought back (step 3).
- `restoreDoc.phoneHoldsToCopy`: phone holds in the live table that the restore lacks (step 4).
- `restoreDoc.outboxForDeleted`: queued notices in the restore that belong to a deleted organization (step 4).
- `restoredSettings`: what the restored table came back without (step 5). A restore never carries TTL, point-in-time recovery, tags, streams, alarms, or IAM policies ([RestoreTableToPointInTime](https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_RestoreTableToPointInTime.html)); restore.md now says to put them back.
- `seconds.tableRestore`: how long the table took to restore, the floor for a real restore's recovery time.

## Cleanup

```
AWS_PROFILE=neon1 node scripts/restore-drill.mjs leftovers
AWS_PROFILE=neon1 node scripts/restore-drill.mjs teardown --stamp 20261222t2330z --yes
```

`leftovers` lists drill tables and buckets still standing. `teardown` deletes one drill's table and bucket. It deletes only a name the drill makes, and only when the resource carries `Drill=restore` or no tags at all (a run stopped before tagging leaves none). A table still restoring can't be deleted yet; teardown says so, and the next teardown finishes it.

## Safety

- The sources are fixed in code to dev's table and bucket, or production's with `--env prod`. A production copy puts client data in a new table and bucket, so it can't be kept (`--keep` is refused) and the run ends with `leftovers --env prod`.
- Every write goes through one guard that refuses any table or bucket whose name isn't `<dev source>-drill-<stamp>`, before the call is made. The tests check that no write reaches a source.
- The live dev table is read no further than `--live-rows`, plus 25 lookups, so a drill stays far under its read alarm (170,000 read units in five minutes). The restored table is read whole; it is the drill's own.

## Cost

A restore is billed by the size restored, and the copy by request. The first run came to about 30 cents at list prices: about 25 cents for restoring 1.7 GB, 3 cents for reading the restored table whole, and a cent for 2,513 copies. That is worked out from AWS's prices, not read from the bill. The drill resources live minutes unless `--keep` is used.

## Runs

| Date | Restore point | Table | Documents | Whole drill | Result |
| --- | --- | --- | --- | --- | --- |
| 2026-12-22 | 2026-12-22T23:57:48Z | 393,147 rows, 1.7 GB, restored in 13 min 43 s | 2,513 objects, 3.3 GB, copied in 7 min 53 s | 31 min 11 s | Passed |
| 2026-12-25 (production) | 2026-12-26T00:52:56Z | 484 rows, restored in 4 min 1 s | 4 objects, 5.2 MB,  copied in 2 s | 4 min 11 s | Passed |

The 2026-12-22 run, the first against AWS:

- Table schema: keys and both indexes matched.
- Restored rows: 25 of 25 sampled matched the live table, none wrong.
- Live rows from before the restore point: 25 of 25 found in the restore.
- Bucket: 2,513 of 2,513 objects, none missing, none the wrong size, none extra. 25 of 25 sampled matched their versions byte for byte.
- 42 keys had a version and a delete marker in the same second, and the version was kept.
- restore.md steps 2 to 4 had nothing to redo: no organizations deleted since the restore point, no phone holds to copy, no queued notices for a deleted organization.
- Step 5: the restored table came back without TTL, point-in-time recovery, and deletion protection, as AWS documents.
- Teardown deleted the table and the bucket, and `leftovers` listed nothing afterward.

The table restore, 13 min 43 s for 1.7 GB, is the floor for a real restore's recovery time on dev. Production's table restored in 4 min 1 s (484 rows, December 25).

## Not covered

- A production drill puts client data in a temporary table and bucket, so it needs the owner's go-ahead each time, and the copies are always deleted.
- The records bucket, and turning the restored settings and sign-ins back on.
- The records bucket. Its copies are under Object Lock and can't be changed or deleted, so it needs no point-in-time restore.
- Cognito users, and pointing the API at a restored table, which is a Terraform change (restore.md step 6).

## Tests

```
node --test scripts/restore-drill/lib.test.mjs
```

They run the drill against an in-memory DynamoDB and S3 and need no AWS account or packages. CI runs them on every push.
