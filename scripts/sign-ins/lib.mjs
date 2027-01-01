// scripts/sign-ins/lib.mjs - Making sign-in accounts again: one person's after a lost passkey (reset-sign-in.mjs), or
// everyone's after the user pool itself is lost (rebuild-sign-ins.mjs). It reaches AWS only through the `store` it is
// given: adapter() builds the real one, and the tests pass one in memory.
//
// Passwords, passkeys, and authenticator codes can't be exported from Cognito, so nobody gets those back: each person
// signs in with an emailed code and adds a passkey again.


// --- One person -------------------------------------------------------------

/** Forget the passkeys 1NEON knew for someone and end their sessions, unless told to keep those. Ending the sessions ends
 * their calendar addresses too, which open with no sign-in (apps/api/src/lib/calfeed.ts). Safe to repeat */
export async function forgetProofs(store, uid, { keepSessions = false, now = new Date() } = {}) {
  const { passkeys, sessions } = await proofs(store, uid);
  const ttl = Math.floor(now.getTime() / 1000) + 31 * 24 * 3600;
  if (!keepSessions) for (const r of sessions) await store.put({ PK: `SESSION#${r.SK.slice("SESSIONREF#".length)}`, SK: "META", ended: true, strong: false, ttl });
  // The address first, then the person's note of it, so a run that stops between them can still find it
  if (!keepSessions) for (const r of await store.list(`USER#${uid}`, "CALFEED#")) {
    await store.remove(`CALFEED#${r.hash}`, "CALFEED");
    await store.remove(r.PK, r.SK);
  }
  for (const r of passkeys) await store.remove(r.PK, r.SK);
  const profile = await store.get(`USER#${uid}`, "PROFILE");
  if (profile) await store.put({ ...profile, passkey: false, strongAuth: false, version: profile.version + 1, updatedAt: now.toISOString() });
}

/**
 * The person's own record that neon1 reset their sign-in, with its date, and the email that tells them. The record is
 * in their security history, and the email goes out with the portal's next minute of mail. Every run that resets
 * someone writes both, a second one the same day too: a reset nobody is told about is the one that matters. The
 * portal's API must already know the `signin-reset` row (apps/api/src/outbox.ts), or the email is never sent
 */
export async function recordReset(store, uid, { now = new Date() } = {}) {
  const at = now.toISOString();
  // The email first: a stop after it leaves a notice without a record, which the next run completes
  await store.put({ PK: "OUTBOX", SK: `S#${uid}#RESET#${at}`, type: "outbox", state: "pending", payload: { kind: "signin-reset", userId: uid, at }, createdAt: at, nextAt: at, attempts: 0, version: 1 });
  // Kept three years, as the portal keeps its own security events (apps/api/src/store/repo.ts, securityEvent)
  await store.put({ PK: `USER#${uid}`, SK: `SEC#${at}#reset`, type: "security", action: RESET, summary: "neon1 reset your sign-in after checking it was you", at, ttl: Math.floor(now.getTime() / 1000) + 3 * 365 * 24 * 3600 });
}

const RESET = "signin.reset";

/** The passkey and session rows 1NEON holds for someone */
export async function proofs(store, uid) {
  const PK = `USER#${uid}`;
  return { passkeys: [...(await store.list(PK, "PASSKEY#")), ...(await store.list(PK, "PASSKEYS"))], sessions: await store.list(PK, "SESSIONREF#") };
}

/**
 * Point bright, which knows people by their Cognito id, from a new account to the person it already has. The record
 * itself is written last, so one that names the new account is one where every step before it was done
 */
export async function linkBright(store, learner, email, sub) {
  await store.joinBright(email);
  await store.brightLogin(sub, idOf(learner));
  // Pointers from earlier sign-ins lead nowhere now. `login` itself stays: it is what their credits are kept under
  for (const old of [learner.login, learner.signIn]) if (old && old !== sub) await store.forgetBrightLogin(old);
  await store.brightSignIn(learner.pk, sub);
}

const idOf = (learner) => learner.pk.slice("PERSON#".length);

/** The account a bright record belongs to: the one made again last, else the one it was given, else its own id */
const accountOf = (learner) => learner.signIn ?? learner.login ?? idOf(learner);

/** True when signing in with this account opens this person's record in bright */
async function opensBright(store, learner, sub) {
  return accountOf(learner) === sub && (idOf(learner) === sub || (await store.brightPersonFor(sub)) === idOf(learner));
}


// --- Everyone ---------------------------------------------------------------

/**
 * What a rebuild would do. `missing` have a record but no account. `unlinked` have an account that bright doesn't
 * connect to their record, because an earlier run stopped partway. `check` need a person to look. `extra` counts
 * accounts that match no record. Accounts that exist are never deleted or made again
 */
export async function plan(store) {
  const [people, learners, accounts] = await Promise.all([store.people(), store.learners(), store.accounts()]);
  const everyone = new Map(), check = [];
  const entry = (email) => everyone.get(email) ?? everyone.set(email, { email, learners: [] }).get(email);
  for (const p of people) entry(p.email).uid = p.uid;
  for (const l of learners) entry(l.email).learners.push(l);

  // An account made by "Continue with Google" is Google's, not the email account this script makes
  const byEmail = new Map(accounts.filter((a) => !a.external).map((a) => [a.email, a.sub]));
  const google = new Set(accounts.filter((a) => a.external).map((a) => a.email));
  const subs = new Set(accounts.map((a) => a.sub));
  const missing = [], unlinked = [];
  for (const { email, uid, learners: rows } of [...everyone.values()].sort((a, b) => a.email.localeCompare(b.email))) {
    if (!/^[^\s@]+@[^\s@]+$/.test(email)) { check.push({ email, why: "not an email address" }); continue; }
    if (rows.length > 1) { check.push({ email, why: `${rows.length} people in bright share it` }); continue; }
    const person = { email, uid, learner: rows[0] };
    const sub = byEmail.get(email);
    // A record whose own account still exists belongs to that account, whatever email it has now
    const theirs = person.learner && accountOf(person.learner);
    if (theirs && theirs !== sub && subs.has(theirs)) check.push({ email, why: "bright ties their record to another account that still exists" });
    else if (!sub) missing.push({ ...person, google: google.has(email) });
    else if (person.learner && !(await opensBright(store, person.learner, sub))) unlinked.push({ ...person, sub });
  }
  const extra = [...byEmail.keys()].filter((email) => !everyone.has(email)).length;
  return { missing, unlinked, check, extra, people: everyone.size, accounts: byEmail.size };
}

/** Carry out a plan, one person at a time. Stops at the first failure; running it again picks up where it stopped */
export async function rebuild(store, { missing, unlinked }, { limit = Infinity, say = () => {} } = {}) {
  let made = 0, linked = 0;
  for (const p of unlinked.slice(0, limit)) {
    await linkBright(store, p.learner, p.email, p.sub);
    linked++;
  }
  for (const p of missing.slice(0, Math.max(0, limit - linked))) {
    // First, while there is no account: the passkeys are gone with the old one, and a stop after this loses nothing
    // Someone already back through Google keeps the session they have
    if (p.uid) await forgetProofs(store, p.uid, { keepSessions: p.google });
    const sub = await store.create(p.email);
    if (p.learner) await linkBright(store, p.learner, p.email, sub);
    if (++made % 50 === 0) say(`${made} of ${missing.length} made`);
  }
  return { made, linked };
}


// --- AWS --------------------------------------------------------------------

/** The user pool with this exact name. Two with one name is an error, never a guess */
export async function findPool(idp, sdk, name) {
  const found = [];
  let NextToken;
  do {
    const r = await idp.send(new sdk.ListUserPoolsCommand({ MaxResults: 60, NextToken }));
    found.push(...(r.UserPools ?? []).filter((p) => p.Name === name));
    NextToken = r.NextToken;
  } while (NextToken);
  if (found.length !== 1) throw new Error(found.length ? `${found.length} user pools are named ${name}.` : `No user pool named ${name}.`);
  return found[0].Id;
}

/** The real store: 1NEON's table, bright's table, and one user pool. `sdk` holds the AWS command classes */
export function adapter({ idp, db, sdk, pool, table: TableName, bright }) {
  const learnerTable = { TableName: bright };
  const pages = async function* (Command, input) {
    let ExclusiveStartKey;
    do {
      const r = await db.send(new Command({ ...input, ExclusiveStartKey }));
      yield* r.Items ?? [];
      ExclusiveStartKey = r.LastEvaluatedKey;
    } while (ExclusiveStartKey);
  };
  const all = async (rows) => { const out = []; for await (const r of rows) out.push(r); return out; };
  const subOf = (attributes) => attributes.find((a) => a.Name === "sub").Value;
  return {
    get: async (PK, SK) => (await db.send(new sdk.GetCommand({ TableName, Key: { PK, SK }, ConsistentRead: true }))).Item,
    list: (PK, prefix) => all(pages(sdk.QueryCommand, { TableName, ConsistentRead: true, KeyConditionExpression: "PK = :pk AND begins_with(SK, :p)", ExpressionAttributeValues: { ":pk": PK, ":p": prefix } })),
    put: (Item) => db.send(new sdk.PutCommand({ TableName, Item })),
    remove: (PK, SK) => db.send(new sdk.DeleteCommand({ TableName, Key: { PK, SK } })),

    // bright's rows are owned by neon1-bright apps/api/src/records.ts
    learner: async (email) => (await all(pages(sdk.QueryCommand, { ...learnerTable, IndexName: "gsi1", KeyConditionExpression: "gsi1pk = :e AND gsi1sk = :p", ExpressionAttributeValues: { ":e": `EMAIL#${email}`, ":p": "PERSON" } }))
      .catch((e) => { if (e.name === "ResourceNotFoundException") return []; throw e; }))[0],
    brightPersonFor: async (sub) => (await db.send(new sdk.GetCommand({ ...learnerTable, Key: { pk: `PERSON#${sub}`, sk: "LOGIN" }, ConsistentRead: true }))).Item?.personId,
    brightLogin: (sub, personId) => db.send(new sdk.PutCommand({ ...learnerTable, Item: { pk: `PERSON#${sub}`, sk: "LOGIN", personId } })),
    brightSignIn: (pk, sub) => db.send(new sdk.UpdateCommand({ ...learnerTable, Key: { pk, sk: "PROFILE" }, UpdateExpression: "SET signIn = :s", ConditionExpression: "attribute_exists(pk)", ExpressionAttributeValues: { ":s": sub } })),
    forgetBrightLogin: (sub) => db.send(new sdk.DeleteCommand({ ...learnerTable, Key: { pk: `PERSON#${sub}`, sk: "LOGIN" } })),

    // Whole-table reads, for a rebuild only. Emails, ids, and nothing else
    people: async () => (await all(pages(sdk.ScanCommand, { TableName, FilterExpression: "begins_with(PK, :e) AND SK = :u", ProjectionExpression: "PK, userId", ExpressionAttributeValues: { ":e": "EMAIL#", ":u": "USER" } })))
      .map((r) => ({ email: r.PK.slice("EMAIL#".length), uid: r.userId })),
    learners: async () => (await all(pages(sdk.ScanCommand, { ...learnerTable, FilterExpression: "begins_with(gsi1pk, :e) AND gsi1sk = :p AND sk = :s", ProjectionExpression: "pk, gsi1pk, login, signIn", ExpressionAttributeValues: { ":e": "EMAIL#", ":p": "PERSON", ":s": "PROFILE" } })))
      .map((r) => ({ ...r, email: r.gsi1pk.slice("EMAIL#".length) })),

    accounts: async () => {
      const out = [];
      let PaginationToken;
      do {
        const r = await idp.send(new sdk.ListUsersCommand({ UserPoolId: pool, AttributesToGet: ["email", "sub"], PaginationToken }));
        for (const u of r.Users ?? []) out.push({ email: (u.Attributes.find((a) => a.Name === "email")?.Value ?? "").toLowerCase(), sub: subOf(u.Attributes), external: u.UserStatus === "EXTERNAL_PROVIDER" });
        PaginationToken = r.PaginationToken;
      } while (PaginationToken);
      return out;
    },
    deleteAccount: (email) => idp.send(new sdk.AdminDeleteUserCommand({ UserPoolId: pool, Username: email })).catch((e) => { if (e.name !== "UserNotFoundException") throw e; }),
    // No email is sent. The address is marked verified so a code can go to it; whoever holds the code proves it's theirs
    create: async (email) => subOf((await idp.send(new sdk.AdminCreateUserCommand({ UserPoolId: pool, Username: email, MessageAction: "SUPPRESS", UserAttributes: [{ Name: "email", Value: email }, { Name: "email_verified", Value: "true" }] }))).User.Attributes),
    joinBright: (email) => idp.send(new sdk.AdminAddUserToGroupCommand({ UserPoolId: pool, Username: email, GroupName: "bright" })),
  };
}
