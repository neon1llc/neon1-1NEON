// scripts/restore-drill.mjs - Rehearse docs/restore.md on dev: restore the dev table to a point in time, and the
// dev documents bucket to the same moment, into a throwaway table and bucket; check them; then delete both. The dev
// table and bucket are only read. The steps and what each check means are in docs/restore-drill.md.
// Usage (admin AWS profile, after npm ci so the AWS SDK is installed):
//   AWS_PROFILE=neon1 node scripts/restore-drill.mjs plan [--at ISO]       reads only: what a run would do
//   AWS_PROFILE=neon1 node scripts/restore-drill.mjs run --yes [--at ISO] [--prefix t/] [--sample 25]
//                       [--max-objects 5000] [--live-rows 2000] [--keep] [--out file.json]
//   Add --env prod to any command to drill production: its table and bucket are only read, and the copy is deleted
//   AWS_PROFILE=neon1 node scripts/restore-drill.mjs teardown --stamp 20261222t2330z --yes
//   AWS_PROFILE=neon1 node scripts/restore-drill.mjs leftovers           drill tables and buckets still standing

import { writeFileSync } from "node:fs";
import { DrillError, SOURCES, leftovers, planDrill, runDrill, teardown, useEnv } from "./restore-drill/lib.mjs";


// --- Arguments --------------------------------------------------------------

const [command = "plan", ...rest] = process.argv.slice(2);
const flag = (name) => rest.includes(`--${name}`);
const value = (name) => (rest.includes(`--${name}`) ? rest[rest.indexOf(`--${name}`) + 1] : undefined);
const number = (name) => (value(name) === undefined ? undefined : Number(value(name)));
const log = (line) => console.log(`restore-drill: ${line}`);

const raw = {
  at: value("at"), stamp: value("stamp"), prefix: value("prefix"), sample: number("sample"),
  maxObjects: number("max-objects"), liveRows: number("live-rows"), keep: flag("keep"), log,
};

try {
  if (flag("env")) useEnv(value("env"));
  if (flag("env") && value("env") === "prod" && flag("keep")) throw new DrillError("a production copy is never kept");
  if (!["plan", "run", "teardown", "leftovers"].includes(command)) throw new DrillError(`unknown command ${command}; use plan, run, teardown, or leftovers`);
  const aws = await sdkAdapter(SOURCES.region);

  if (command === "plan" || (command === "run" && !flag("yes"))) {
    const p = await planDrill(aws, raw);
    console.log(JSON.stringify(p, null, 2));
    if (command === "run") log("nothing was made. Add --yes to restore, check, and delete.");
    process.exit(p.inWindow && !p.overLimit ? 0 : 1);
  }

  if (command === "run") {
    const report = await runDrill(aws, raw);
    const out = value("out") ?? `restore-drill-${report.stamp}.json`;
    writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`);
    log(`${report.ok ? "passed" : "FAILED"}; report in ${out}`);
    process.exit(report.ok ? 0 : 1);
  }

  if (command === "teardown") {
    if (!raw.stamp) throw new DrillError("teardown needs --stamp, such as 20261222t2330z (leftovers lists them)");
    if (!flag("yes")) { log(`would delete ${SOURCES.table}-drill-${raw.stamp} and ${SOURCES.bucket}-drill-${raw.stamp}. Add --yes.`); process.exit(0); }
    const out = await teardown(aws, { stamp: raw.stamp, log });
    process.exit(Object.values(out).every((s) => ["deleted", "deleting", "absent"].includes(s)) ? 0 : 1);
  }

  if (command === "leftovers") {
    console.log(JSON.stringify(await leftovers(aws), null, 2));
    process.exit(0);
  }
} catch (e) {
  console.error(`restore-drill: ${e instanceof DrillError ? e.message : (e?.stack ?? e)}`);
  process.exit(2);
}


// --- The AWS SDK adapter ------------------------------------------------------

/** The calls lib.mjs makes, in plain shapes. Loaded here so the tests need no AWS SDK */
async function sdkAdapter(region) {
  const D = await import("@aws-sdk/client-dynamodb");
  const S = await import("@aws-sdk/client-s3");
  const db = new D.DynamoDBClient({ region });
  const s3 = new S.S3Client({ region });
  const tagList = (tags) => Object.entries(tags).map(([Key, Value]) => ({ Key, Value }));
  const tagMap = (list = []) => Object.fromEntries(list.map((t) => [t.Key, t.Value]));
  // A copy source is bucket/key?versionId=..., with the key URL-encoded and its slashes kept
  const copySource = (bucket, key, versionId) => `${bucket}/${encodeURIComponent(key).replaceAll("%2F", "/")}?versionId=${encodeURIComponent(versionId)}`;

  const ddb = {
    async describeBackups({ name }) {
      const r = await db.send(new D.DescribeContinuousBackupsCommand({ TableName: name }));
      const p = r.ContinuousBackupsDescription?.PointInTimeRecoveryDescription ?? {};
      return { status: p.PointInTimeRecoveryStatus ?? "DISABLED", earliest: p.EarliestRestorableDateTime, latest: p.LatestRestorableDateTime };
    },
    async describeTable({ name }) {
      const t = (await db.send(new D.DescribeTableCommand({ TableName: name }))).Table;
      return {
        arn: t.TableArn, status: t.TableStatus, keySchema: t.KeySchema, attributes: t.AttributeDefinitions ?? [],
        gsis: (t.GlobalSecondaryIndexes ?? []).map((g) => ({ name: g.IndexName, keySchema: g.KeySchema, projection: g.Projection })),
        itemCount: t.ItemCount, deletionProtection: Boolean(t.DeletionProtectionEnabled),
      };
    },
    async describeSettings({ name }) {
      const [ttl, backups, table] = await Promise.all([
        db.send(new D.DescribeTimeToLiveCommand({ TableName: name })),
        db.send(new D.DescribeContinuousBackupsCommand({ TableName: name })),
        db.send(new D.DescribeTableCommand({ TableName: name })),
      ]);
      return {
        ttl: ttl.TimeToLiveDescription?.TimeToLiveStatus === "ENABLED",
        pitr: backups.ContinuousBackupsDescription?.PointInTimeRecoveryDescription?.PointInTimeRecoveryStatus === "ENABLED",
        deletionProtection: Boolean(table.Table?.DeletionProtectionEnabled),
      };
    },
    async restore({ source, target, at }) {
      await db.send(new D.RestoreTableToPointInTimeCommand({ SourceTableName: source, TargetTableName: target, RestoreDateTime: at, BillingModeOverride: "PAY_PER_REQUEST" }));
    },
    async tag({ arn, tags }) {
      await db.send(new D.TagResourceCommand({ ResourceArn: arn, Tags: tagList(tags) }));
    },
    async listTags({ arn }) {
      const tags = [];
      for (let next; ;) {
        const r = await db.send(new D.ListTagsOfResourceCommand({ ResourceArn: arn, NextToken: next }));
        tags.push(...(r.Tags ?? []));
        if (!(next = r.NextToken)) break;
      }
      return tagMap(tags);
    },
    async scan({ name, start }) {
      const r = await db.send(new D.ScanCommand({ TableName: name, ExclusiveStartKey: start, Limit: 500 }));
      return { items: r.Items ?? [], last: r.LastEvaluatedKey };
    },
    async getItem({ name, key }) {
      return (await db.send(new D.GetItemCommand({ TableName: name, Key: key, ConsistentRead: true }))).Item;
    },
    async query({ name, pk }) {
      const items = [];
      for (let start; ;) {
        const r = await db.send(new D.QueryCommand({ TableName: name, KeyConditionExpression: "PK = :pk", ExpressionAttributeValues: { ":pk": { S: pk } }, ExclusiveStartKey: start }));
        items.push(...(r.Items ?? []));
        if (!(start = r.LastEvaluatedKey)) break;
      }
      return items;
    },
    async deleteTable({ name }) {
      await db.send(new D.DeleteTableCommand({ TableName: name }));
    },
    async listTables({ prefix }) {
      const names = [];
      for (let start; ;) {
        const r = await db.send(new D.ListTablesCommand({ ExclusiveStartTableName: start }));
        names.push(...(r.TableNames ?? []).filter((n) => n.startsWith(prefix)));
        if (!(start = r.LastEvaluatedTableName)) break;
      }
      return names;
    },
  };

  const s3api = {
    async listVersions({ bucket, prefix, token }) {
      const r = await s3.send(new S.ListObjectVersionsCommand({ Bucket: bucket, Prefix: prefix || undefined, KeyMarker: token?.key, VersionIdMarker: token?.versionId }));
      return {
        versions: (r.Versions ?? []).map((v) => ({ key: v.Key, versionId: v.VersionId, lastModified: v.LastModified, size: v.Size })),
        markers: (r.DeleteMarkers ?? []).map((m) => ({ key: m.Key, versionId: m.VersionId, lastModified: m.LastModified })),
        next: r.IsTruncated ? { key: r.NextKeyMarker, versionId: r.NextVersionIdMarker } : undefined,
      };
    },
    async list({ bucket, token }) {
      const r = await s3.send(new S.ListObjectsV2Command({ Bucket: bucket, ContinuationToken: token }));
      return { objects: (r.Contents ?? []).map((o) => ({ key: o.Key, size: o.Size })), next: r.IsTruncated ? r.NextContinuationToken : undefined };
    },
    async createBucket({ bucket, region: where }) {
      await s3.send(new S.CreateBucketCommand({ Bucket: bucket, ...(where === "us-east-1" ? {} : { CreateBucketConfiguration: { LocationConstraint: where } }) }));
    },
    async putPublicAccessBlock({ bucket }) {
      await s3.send(new S.PutPublicAccessBlockCommand({ Bucket: bucket, PublicAccessBlockConfiguration: { BlockPublicAcls: true, BlockPublicPolicy: true, IgnorePublicAcls: true, RestrictPublicBuckets: true } }));
    },
    async putEncryption({ bucket }) {
      await s3.send(new S.PutBucketEncryptionCommand({ Bucket: bucket, ServerSideEncryptionConfiguration: { Rules: [{ ApplyServerSideEncryptionByDefault: { SSEAlgorithm: "AES256" } }] } }));
    },
    async putTags({ bucket, tags }) {
      await s3.send(new S.PutBucketTaggingCommand({ Bucket: bucket, Tagging: { TagSet: tagList(tags) } }));
    },
    async getTags({ bucket }) {
      try {
        return tagMap((await s3.send(new S.GetBucketTaggingCommand({ Bucket: bucket }))).TagSet);
      } catch (e) {
        if (e?.name === "NoSuchTagSet") return {};
        throw e;
      }
    },
    async copy({ srcBucket, key, versionId, dstBucket }) {
      await s3.send(new S.CopyObjectCommand({ Bucket: dstBucket, Key: key, CopySource: copySource(srcBucket, key, versionId) }));
    },
    async read({ bucket, key, versionId }) {
      const r = await s3.send(new S.GetObjectCommand({ Bucket: bucket, Key: key, VersionId: versionId }));
      return Buffer.from(await r.Body.transformToByteArray());
    },
    async deleteObjects({ bucket, objects }) {
      const r = await s3.send(new S.DeleteObjectsCommand({ Bucket: bucket, Delete: { Quiet: true, Objects: objects.map((o) => ({ Key: o.key, VersionId: o.versionId })) } }));
      if (r.Errors?.length) throw new Error(`${r.Errors.length} objects not deleted from ${bucket}, first: ${r.Errors[0].Code}`);
    },
    async deleteBucket({ bucket }) {
      await s3.send(new S.DeleteBucketCommand({ Bucket: bucket }));
    },
    async listBuckets() {
      const names = [];
      for (let token; ;) {
        const r = await s3.send(new S.ListBucketsCommand({ ContinuationToken: token }));
        names.push(...(r.Buckets ?? []).map((b) => b.Name));
        if (!(token = r.ContinuationToken)) break;
      }
      return names;
    },
  };

  return { ddb, s3: s3api };
}
