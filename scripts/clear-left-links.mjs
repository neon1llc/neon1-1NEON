// scripts/clear-left-links.mjs - Removes sign-in links (SUB# rows) whose person is gone. Deleting an account used to leave
// one behind for someone who last signed in before their links were listed (apps/api/src/routes/prospects.ts). A link
// holds a sign-in account's ID and a person's ID, and no name or address. Safe to run at any time, and again.
//
// Usage (admin AWS profile):
//   AWS_PROFILE=neon1 node scripts/clear-left-links.mjs --env dev|prod         says what it would do
//   AWS_PROFILE=neon1 node scripts/clear-left-links.mjs --env dev|prod --yes   does it


import { pathToFileURL } from "node:url";


/** The links whose person has no profile; with `yes`, each is removed if it still names that person */
export async function clearLeftLinks(store, yes = false) {
  const left = [];
  for (const link of await store.links()) if (!(await store.person(link.userId))) left.push(link);
  if (yes) for (const link of left) await store.remove(link);
  return left.length;
}


async function main() {
  const args = process.argv.slice(2), env = args[args.indexOf("--env") + 1];
  if (!args.includes("--env") || !["dev", "prod"].includes(env)) {
    console.error("Usage: node scripts/clear-left-links.mjs --env dev|prod [--yes]");
    process.exit(2);
  }
  const { DynamoDBClient } = await import("@aws-sdk/client-dynamodb");
  const { DeleteCommand, DynamoDBDocumentClient, GetCommand, paginateScan } = await import("@aws-sdk/lib-dynamodb");
  const client = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-1" })), TableName = `1neon-${env}`;
  const store = {
    async links() {
      const found = [];
      const pages = paginateScan({ client }, { TableName, ConsistentRead: true, FilterExpression: "begins_with(PK, :s) AND SK = :u", ExpressionAttributeValues: { ":s": "SUB#", ":u": "USER" } });
      for await (const page of pages) found.push(...(page.Items ?? []));
      return found;
    },
    person: async (id) => (await client.send(new GetCommand({ TableName, Key: { PK: `USER#${id}`, SK: "PROFILE" }, ConsistentRead: true }))).Item,
    remove: ({ PK, SK, userId }) => client.send(new DeleteCommand({ TableName, Key: { PK, SK }, ConditionExpression: "userId = :u", ExpressionAttributeValues: { ":u": userId } })),
  };
  const yes = args.includes("--yes"), n = await clearLeftLinks(store, yes);
  console.log(yes ? `${env}: ${n} links removed.` : `${env}: would remove ${n} links. Add --yes to do it.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
