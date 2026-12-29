// scripts/check-audit-copy.mjs - Compare the audit trail with its locked copy (infra/modules/audit-copy): rows changed or
// removed since they were written, and rows with no copy. Reads only; prints IDs, never names or words.
// Usage: AWS_PROFILE=neon1 node scripts/check-audit-copy.mjs <table> <bucket> [first day, YYYY-MM-DD]


import { DynamoDBClient, QueryCommand } from "@aws-sdk/client-dynamodb";
import { GetObjectCommand, ListObjectsV2Command, S3Client } from "@aws-sdk/client-s3";
import { digest } from "../infra/modules/audit-copy/index.mjs";


/** What the copies say against what the table holds. `rows` are the table's, as DynamoDB stores them */
export function compare(copies, rows, now = Date.now()) {
  const id = (pk, sk) => `${pk} ${sk}`;
  const live = new Map(rows.map((r) => [id(r.PK.S, r.SK.S), r]));
  const last = new Map();
  const found = [];
  // In the order they happened, so each row is judged by its newest copy
  const seq = (key) => BigInt(/(\d+)\.json$/.exec(key)[1]);
  for (const c of [...copies].sort((a, b) => (seq(a.key) < seq(b.key) ? -1 : 1))) {
    last.set(id(c.pk, c.sk), c);
    // A page's writing entry is moved forward as it grows, which removes the one before
    if (c.change !== "INSERT" && c.action !== "page.edited") found.push({ what: c.change === "REMOVE" ? "removed" : "changed", ...c });
  }
  for (const [key, c] of last) {
    const row = live.get(key);
    if (!row && c.ttl && c.ttl * 1000 < now) continue;
    if (c.change === "REMOVE" ? row : !row) found.push({ what: row ? "back after removal" : "gone with no record", ...c });
    else if (row && digest(row) !== c.digest) found.push({ what: "changed with no record", ...c });
  }
  // A few minutes' grace for rows still on their way
  for (const [key, r] of live) if (!last.has(key) && Date.parse(r.at?.S) < now - 5 * 60_000) found.push({ what: "never copied", pk: r.PK.S, sk: r.SK.S, action: r.action?.S });
  return found;
}


async function main([table, bucket, from = ""]) {
  if (!table || !bucket) { console.error("Usage: node scripts/check-audit-copy.mjs <table> <bucket> [first day, YYYY-MM-DD]"); process.exit(1); }
  const s3 = new S3Client({}), db = new DynamoDBClient({});
  const keys = [];
  for (let next; ;) {
    const r = await s3.send(new ListObjectsV2Command({ Bucket: bucket, ContinuationToken: next, ...(from ? { StartAfter: from } : {}) }));
    keys.push(...(r.Contents ?? []).map((x) => x.Key));
    if (!(next = r.NextContinuationToken)) break;
  }
  const copies = [];
  for (let i = 0; i < keys.length; i += 40) {
    copies.push(...await Promise.all(keys.slice(i, i + 40).map(async (key) => ({ key, ...JSON.parse(await (await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }))).Body.transformToString()) }))));
  }
  // Rows written before the first copy have none; a row changed later than it was written is still judged by its copy
  const inserted = copies.filter((c) => c.change === "INSERT");
  const first = inserted.map((c) => c.at).filter(Boolean).sort()[0];
  const wanted = new Set(copies.map((c) => `${c.pk} ${c.sk}`));
  const rows = [];
  for (const pk of new Set(copies.map((c) => c.pk))) {
    for (let start; ;) {
      const security = pk.startsWith("USER#");
      const r = await db.send(new QueryCommand({ TableName: table, KeyConditionExpression: security ? "PK = :p AND begins_with(SK, :s)" : "PK = :p", ExpressionAttributeValues: { ":p": { S: pk }, ...(security ? { ":s": { S: "SEC#" } } : {}) }, ExclusiveStartKey: start }));
      rows.push(...r.Items.filter((x) => wanted.has(`${x.PK.S} ${x.SK.S}`) || (first && x.at?.S >= first)));
      if (!(start = r.LastEvaluatedKey)) break;
    }
  }
  const found = compare(copies, rows);
  for (const f of found) console.log([f.what, f.copiedFrom ?? "", f.pk, f.sk, f.action ?? ""].join("  "));
  console.log(`${copies.length} copies, ${rows.length} rows, ${found.length} to look at`);
}

if (process.argv[1] === new URL(import.meta.url).pathname) await main(process.argv.slice(2));
