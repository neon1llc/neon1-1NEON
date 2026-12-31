// scripts/clear-marks.mjs - After going back to a version from before change marks and forward again, start every
// organization's mark over (apps/api/src/store/rev.ts). The old version saves without changing a mark, so a page or a
// timed pass could take an old mark to mean that nothing was saved. The marks hold nothing of anyone's: the next read
// makes a new one, and what was kept is read again once. Safe to run at any time, and again.
//
// Run it once the new version is live. It says how many it cleared and fails if any is left.
//
// Usage (admin AWS profile):
//   AWS_PROFILE=neon1 node scripts/clear-marks.mjs --env dev|prod         says what it would do
//   AWS_PROFILE=neon1 node scripts/clear-marks.mjs --env dev|prod --yes   does it


import { pathToFileURL } from "node:url";


/** Clear the mark of every organization `store` lists, and give back those it couldn't */
export async function clearMarks(store) {
  const tids = await store.organizations(), failed = [];
  // A few at a time
  for (let i = 0; i < tids.length; i += 10) {
    const some = tids.slice(i, i + 10), done = await Promise.allSettled(some.map((tid) => store.remove(`REV#${tid}`, "META")));
    done.forEach((r, n) => { if (r.status === "rejected") failed.push(some[n]); });
  }
  return { cleared: tids.length - failed.length, failed };
}


async function main() {
  const args = process.argv.slice(2), env = args[args.indexOf("--env") + 1];
  if (!args.includes("--env") || !["dev", "prod"].includes(env)) {
    console.error("Usage: node scripts/clear-marks.mjs --env dev|prod [--yes]");
    process.exit(2);
  }
  const { DynamoDBClient } = await import("@aws-sdk/client-dynamodb");
  const { DeleteCommand, DynamoDBDocumentClient, paginateQuery } = await import("@aws-sdk/lib-dynamodb");
  const client = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-1" })), TableName = `1neon-${env}`;
  const store = {
    async organizations() {
      const tids = [];
      const pages = paginateQuery({ client }, { TableName, IndexName: "GSI2", KeyConditionExpression: "GSI2PK = :k", ExpressionAttributeValues: { ":k": "KIND#TENANT" } });
      for await (const page of pages) for (const t of page.Items ?? []) tids.push(t.id);
      return tids;
    },
    remove: (PK, SK) => client.send(new DeleteCommand({ TableName, Key: { PK, SK } })),
  };
  if (!args.includes("--yes")) {
    console.log(`${env}: would start over the change marks of ${(await store.organizations()).length} organizations. Add --yes to do it.`);
    return;
  }
  const { cleared, failed } = await clearMarks(store);
  console.log(`${env}: ${cleared} change marks cleared.`);
  if (failed.length) {
    console.error(`Not cleared, so run it again: ${failed.join(", ")}`);
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
