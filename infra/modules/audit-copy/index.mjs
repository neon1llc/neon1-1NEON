// infra/modules/audit-copy/index.mjs - Copies each audit and account-security row to a locked bucket as it is written,
// changed, or removed. The API can't reach the bucket, so what it could change in the table, or someone using its access
// could, still shows here. A copy holds IDs, the action, times, and a digest of the whole row: no names and no words.


import { createHash } from "node:crypto";


/** The row's digest, whatever order its fields come in. scripts/check-audit-copy.mjs makes the same one */
export function digest(image) {
  const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
  return createHash("sha256").update(JSON.stringify(sorted(image))).digest("hex");
}


/** One stream record as a copy, or undefined for one that needs none */
export function copyOf(record) {
  const { NewImage: now, OldImage: was, SequenceNumber: seq, ApproximateCreationDateTime: seen } = record.dynamodb;
  const kept = (image) => ["audit", "security"].includes(image?.type?.S);
  if (!kept(now) && !kept(was)) return undefined;
  // Rows end by themselves after their time; DynamoDB says when it was the one that removed it
  if (record.eventName === "REMOVE" && record.userIdentity?.principalId === "dynamodb.amazonaws.com") return undefined;
  const row = now ?? was;
  const text = (k) => row[k]?.S;
  const day = new Date(seen * 1000).toISOString().slice(0, 10);
  return {
    // The same change always lands on the same key, so a batch tried again adds nothing new
    key: `${day}/${encodeURIComponent(row.PK.S)}/${seq}.json`,
    body: JSON.stringify({
      change: record.eventName, copiedFrom: new Date(seen * 1000).toISOString(), pk: row.PK.S, sk: row.SK.S,
      type: text("type"), action: text("action"), at: text("at"), actorId: text("actorId"), target: text("target"),
      // When the row ends by itself, so the check knows one that ran out from one taken out
      ...(row.ttl?.N ? { ttl: Number(row.ttl.N) } : {}),
      ...(now ? { digest: digest(now) } : {}), ...(was ? { was: digest(was) } : {}),
    }),
  };
}


/** `put` writes one object. Any failure fails the batch, and the stream gives it again */
export function copier(put) {
  return async (event) => {
    const copies = event.Records.map(copyOf).filter(Boolean);
    for (let i = 0; i < copies.length; i += 20) await Promise.all(copies.slice(i, i + 20).map(put));
    return { copied: copies.length };
  };
}


let run;
export const handler = async (event) => {
  // The SDK comes with the runtime, so tests never load it
  run ??= await import("@aws-sdk/client-s3").then(({ S3Client, PutObjectCommand }) => {
    const s3 = new S3Client({});
    return copier(({ key, body }) => s3.send(new PutObjectCommand({ Bucket: process.env.BUCKET, Key: key, Body: body, ContentType: "application/json" })));
  });
  return run(event);
};
