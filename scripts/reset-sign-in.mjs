// scripts/reset-sign-in.mjs - For someone who has lost their passkey and has no other second step. Recreates their
// Cognito account (nothing else can remove a passkey they no longer hold) and forgets the passkeys 1NEON knew, so
// they sign in by emailed code and add a new one. Their 1NEON data is not touched. The new account has a new id, so
// bright, which knows people by it, is pointed from the new one to the person it already has. Works for someone who
// uses only bright too. Safe to run again if it stops partway.
//
// Email alone never gets someone here: run it only after checking it's them by phone, on a number already on file,
// never one from the request.
//
// Usage (admin AWS profile):
//   AWS_PROFILE=neon1 node scripts/reset-sign-in.mjs EMAIL --env dev|prod         says what it would do
//   AWS_PROFILE=neon1 node scripts/reset-sign-in.mjs EMAIL --env dev|prod --yes   does it

import { AdminAddUserToGroupCommand, AdminCreateUserCommand, AdminDeleteUserCommand, CognitoIdentityProviderClient, ListUserPoolsCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const [email, ...rest] = process.argv.slice(2);
const env = rest[rest.indexOf("--env") + 1];
if (!email?.includes("@") || !rest.includes("--env") || !["dev", "prod"].includes(env)) {
  console.error("Usage: node scripts/reset-sign-in.mjs EMAIL --env dev|prod [--yes]");
  process.exit(2);
}

const TableName = `1neon-${env}`;
const idp = new CognitoIdentityProviderClient({ region: "us-east-1" });
const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-1" }));
const get = async (PK, SK) => (await db.send(new GetCommand({ TableName, Key: { PK, SK }, ConsistentRead: true }))).Item;
const list = async (PK, prefix) => (await db.send(new QueryCommand({ TableName, KeyConditionExpression: "PK = :pk AND begins_with(SK, :p)", ExpressionAttributeValues: { ":pk": PK, ":p": prefix } }))).Items ?? [];

const uid = (await get(`EMAIL#${email.toLowerCase()}`, "USER"))?.userId;
// The person in bright, by the same email (neon1-bright apps/api/src/records.ts owns these rows)
const bright = { TableName: `bright-${env}` };
const found = (await db.send(new QueryCommand({ ...bright, IndexName: "gsi1", KeyConditionExpression: "gsi1pk = :e AND gsi1sk = :p", ExpressionAttributeValues: { ":e": `EMAIL#${email.toLowerCase()}`, ":p": "PERSON" } }))
  .catch((e) => { if (e.name === "ResourceNotFoundException") return {}; throw e; })).Items ?? [];
// The index lists what matches; a second record means the address isn't enough to say who this is
if (found.length > 1) throw new Error(`${found.length} people in bright have that email (${found.map((p) => p.pk).join(", ")}). Settle which one first.`);
const learner = found[0];
if (!uid && !learner) throw new Error("No 1NEON or bright account has that email.");
const pool = (await idp.send(new ListUserPoolsCommand({ MaxResults: 60 }))).UserPools?.find((p) => p.Name === `1neon-${env}`);
if (!pool) throw new Error(`No user pool named 1neon-${env}.`);
const PK = `USER#${uid}`;
const passkeys = uid ? [...(await list(PK, "PASSKEY#")), ...(await list(PK, "PASSKEYS"))] : [];
const sessions = uid ? await list(PK, "SESSIONREF#") : [];
console.log(`${env}: recreate the sign-in for ${email}, forget ${passkeys.length} passkey records, end ${sessions.length} sessions${learner ? ", and keep their place in bright" : ""}.`);
if (learner) console.log(`bright: ${learner.pk}, ${learner.name}, ${learner.ageBand ?? "no birth month"}, made ${learner.createdAt}.`);
if (!rest.includes("--yes")) process.exit(0);

// bright marks an account once and notes that it did. The new account isn't marked, so the note goes first: if this stops
// partway, bright marks the account again the next time the person comes (its checkAccount)
if (learner) await db.send(new DeleteCommand({ ...bright, Key: { pk: learner.pk, sk: "CLAIMED" } }));
await idp.send(new AdminDeleteUserCommand({ UserPoolId: pool.Id, Username: email })).catch((e) => { if (e.name !== "UserNotFoundException") throw e; });
const made = await idp.send(new AdminCreateUserCommand({ UserPoolId: pool.Id, Username: email, MessageAction: "SUPPRESS", UserAttributes: [{ Name: "email", Value: email }, { Name: "email_verified", Value: "true" }] }));
if (learner) {
  const sub = made.User.Attributes.find((a) => a.Name === "sub").Value, id = learner.pk.slice("PERSON#".length);
  await db.send(new PutCommand({ ...bright, Item: { pk: `PERSON#${sub}`, sk: "LOGIN", personId: id } }));
  await db.send(new UpdateCommand({ ...bright, Key: { pk: learner.pk, sk: "PROFILE" }, UpdateExpression: "SET signIn = :s", ConditionExpression: "attribute_exists(pk)", ExpressionAttributeValues: { ":s": sub } }));
  // Pointers from earlier sign-ins go in a day. Until then they tell bright whose old session it is, so it is refused at once
  // and not given a new, empty account. `login` itself stays: it is what their credits are kept under
  for (const old of [learner.login, learner.signIn]) if (old && old !== sub) await db.send(new PutCommand({ ...bright, Item: { pk: `PERSON#${old}`, sk: "LOGIN", personId: id, ttl: Math.floor(Date.now() / 1000) + 24 * 3600 } }));
  await idp.send(new AdminAddUserToGroupCommand({ UserPoolId: pool.Id, Username: email, GroupName: "bright" }));
}
const ttl = Math.floor(Date.now() / 1000) + 31 * 24 * 3600;
for (const r of sessions) await db.send(new PutCommand({ TableName, Item: { PK: `SESSION#${r.SK.slice("SESSIONREF#".length)}`, SK: "META", ended: true, strong: false, ttl } }));
for (const r of passkeys) await db.send(new DeleteCommand({ TableName, Key: { PK: r.PK, SK: r.SK } }));
const profile = uid && await get(PK, "PROFILE");
if (profile) await db.send(new PutCommand({ TableName, Item: { ...profile, passkey: false, strongAuth: false, version: profile.version + 1, updatedAt: new Date().toISOString() } }));
console.log("Done. They can sign in by emailed code and add a passkey.");
