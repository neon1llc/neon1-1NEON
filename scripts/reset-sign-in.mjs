// scripts/reset-sign-in.mjs - For someone who has lost their passkey and has no other second step. Recreates their
// Cognito account (nothing else can remove a passkey they no longer hold) and forgets the passkeys 1NEON knew, so
// they sign in by emailed code and add a new one. Their 1NEON data is not touched.
//
// Email alone never gets someone here: run it only after checking it's them by phone, on a number already on file,
// never one from the request.
//
// Usage (admin AWS profile):
//   AWS_PROFILE=neon1 node scripts/reset-sign-in.mjs EMAIL --env dev|prod         says what it would do
//   AWS_PROFILE=neon1 node scripts/reset-sign-in.mjs EMAIL --env dev|prod --yes   does it

import { AdminCreateUserCommand, AdminDeleteUserCommand, CognitoIdentityProviderClient, ListUserPoolsCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DeleteCommand, DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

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
if (!uid) throw new Error("No 1NEON account has that email.");
const pool = (await idp.send(new ListUserPoolsCommand({ MaxResults: 60 }))).UserPools?.find((p) => p.Name === `1neon-${env}`);
if (!pool) throw new Error(`No user pool named 1neon-${env}.`);
const PK = `USER#${uid}`;
const passkeys = [...(await list(PK, "PASSKEY#")), ...(await list(PK, "PASSKEYS"))];
const sessions = await list(PK, "SESSIONREF#");
console.log(`${env}: recreate the sign-in for ${email}, forget ${passkeys.length} passkey records, end ${sessions.length} sessions.`);
if (!rest.includes("--yes")) process.exit(0);

await idp.send(new AdminDeleteUserCommand({ UserPoolId: pool.Id, Username: email })).catch((e) => { if (e.name !== "UserNotFoundException") throw e; });
await idp.send(new AdminCreateUserCommand({ UserPoolId: pool.Id, Username: email, MessageAction: "SUPPRESS", UserAttributes: [{ Name: "email", Value: email }, { Name: "email_verified", Value: "true" }] }));
const ttl = Math.floor(Date.now() / 1000) + 31 * 24 * 3600;
for (const r of sessions) await db.send(new PutCommand({ TableName, Item: { PK: `SESSION#${r.SK.slice("SESSIONREF#".length)}`, SK: "META", ended: true, strong: false, ttl } }));
for (const r of passkeys) await db.send(new DeleteCommand({ TableName, Key: { PK: r.PK, SK: r.SK } }));
const profile = await get(PK, "PROFILE");
if (profile) await db.send(new PutCommand({ TableName, Item: { ...profile, passkey: false, strongAuth: false, version: profile.version + 1, updatedAt: new Date().toISOString() } }));
console.log("Done. They can sign in by emailed code and add a passkey.");
