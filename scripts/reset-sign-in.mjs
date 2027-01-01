// scripts/reset-sign-in.mjs - For someone who has lost their passkey and has no other second step. Recreates their
// Cognito account (nothing else can remove a passkey they no longer hold) and forgets the passkeys 1NEON knew, so
// they sign in by emailed code and add a new one. Their 1NEON data is not touched. The new account has a new id, so
// bright, which knows people by it, is pointed from the new one to the person it already has. Works for someone who
// uses only bright too. Safe to run again if it stops partway. A 1NEON account gets a dated record in its security
// history and an email saying it was done, each time this runs. Release the API first: an older one doesn't send it.
//
// Email alone never gets someone here: run it only after checking it's them by phone, on a number already on file,
// never one from the request.
//
// Usage (admin AWS profile):
//   AWS_PROFILE=neon1 node scripts/reset-sign-in.mjs EMAIL --env dev|prod         says what it would do
//   AWS_PROFILE=neon1 node scripts/reset-sign-in.mjs EMAIL --env dev|prod --yes   does it

import * as cognito from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import * as dynamo from "@aws-sdk/lib-dynamodb";
import { adapter, findPool, forgetProofs, linkBright, proofs, recordReset } from "./sign-ins/lib.mjs";

const [email, ...rest] = process.argv.slice(2);
const env = rest[rest.indexOf("--env") + 1];
if (!email?.includes("@") || !rest.includes("--env") || !["dev", "prod"].includes(env)) {
  console.error("Usage: node scripts/reset-sign-in.mjs EMAIL --env dev|prod [--yes]");
  process.exit(2);
}

const sdk = { ...cognito, ...dynamo };
const idp = new cognito.CognitoIdentityProviderClient({ region: "us-east-1" });
const db = dynamo.DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-1" }));
const store = adapter({ idp, db, sdk, pool: await findPool(idp, sdk, `1neon-${env}`), table: `1neon-${env}`, bright: `bright-${env}` });

const uid = (await store.get(`EMAIL#${email.toLowerCase()}`, "USER"))?.userId;
// The person in bright, by the same email
const learner = await store.learner(email.toLowerCase());
if (!uid && !learner) throw new Error("No 1NEON or bright account has that email.");
const { passkeys, sessions } = uid ? await proofs(store, uid) : { passkeys: [], sessions: [] };
console.log(`${env}: recreate the sign-in for ${email}, forget ${passkeys.length} passkey records, end ${sessions.length} sessions${learner ? ", and keep their place in bright" : ""}.`);
if (!rest.includes("--yes")) process.exit(0);

await store.deleteAccount(email);
const sub = await store.create(email);
if (learner) await linkBright(store, learner, email, sub);
if (uid) await forgetProofs(store, uid);
// Their own dated record, and an email that says it was done, in case someone else asked. The sign-in is already
// reset by now: a failure here must not send anyone back to run the whole script again, which would delete the
// account once more and with it any passkey they just added
if (!uid) {
  console.log("Done. They can sign in by emailed code and add a passkey. They use only bright, which keeps no record of this: email them yourself that it was done.");
} else {
  try {
    await recordReset(store, uid);
    console.log(`Done. They can sign in by emailed code and add a passkey. It's in their security history, and 1NEON emails them within a few minutes, if the ${env} API is at or past the release that added this email. If it's older, email them yourself.`);
  } catch (e) {
    console.error(`The sign-in WAS reset: they can sign in by emailed code and add a passkey. Don't run this again. Their record or email wasn't written (${e?.name ?? "Error"}): email them yourself, now, that neon1 reset their sign-in.`);
    process.exit(1);
  }
}
