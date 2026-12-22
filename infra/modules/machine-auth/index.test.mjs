// infra/modules/machine-auth/index.test.mjs - The machine challenge admits listed test identities with the right answer, and nothing else.
// Usage: node --test infra/modules/machine-auth/


import assert from "node:assert/strict";
import { test } from "node:test";

process.env.TEST_IDENTITIES = "test@example.com,ops@example.com";
const { handler, expected, isTestIdentity } = await import("./index.mjs");

// A key long enough to pass the length check
const KEY = "k".repeat(40);
const POOL = "us-east-1_pool";
const key = async () => KEY;

// A trigger event as Cognito sends it
const event = (triggerSource, email, request = {}) => ({ triggerSource, userPoolId: POOL, request: { userAttributes: { email }, ...request }, response: {} });


test("test identities are the listed inboxes and their plus-aliases only", () => {
  assert.equal(isTestIdentity("test@example.com"), true);
  assert.equal(isTestIdentity("Test+acme.jdoe@Example.com"), true);
  assert.equal(isTestIdentity("ops+x@example.com"), true);
  assert.equal(isTestIdentity("owner@example.com"), false);
  assert.equal(isTestIdentity("test@example.com.evil"), false);
  assert.equal(isTestIdentity(""), false);
});

test("define starts one challenge, issues tokens after a right answer, and fails otherwise", async () => {
  const start = await handler(event("DefineAuthChallenge_Authentication", "test+a@example.com", { session: [] }));
  assert.equal(start.response.challengeName, "CUSTOM_CHALLENGE");
  const passed = await handler(event("DefineAuthChallenge_Authentication", "test+a@example.com", { session: [{ challengeName: "CUSTOM_CHALLENGE", challengeResult: true }] }));
  assert.equal(passed.response.issueTokens, true);
  const wrong = await handler(event("DefineAuthChallenge_Authentication", "test+a@example.com", { session: [{ challengeName: "CUSTOM_CHALLENGE", challengeResult: false }] }));
  assert.equal(wrong.response.failAuthentication, true);
  const owner = await handler(event("DefineAuthChallenge_Authentication", "owner@example.com", { session: [] }));
  assert.equal(owner.response.failAuthentication, true);
  const ghost = await handler(event("DefineAuthChallenge_Authentication", "test@example.com", { session: [], userNotFound: true }));
  assert.equal(ghost.response.failAuthentication, true);
});

test("create hands out a fresh nonce each time", async () => {
  const a = await handler(event("CreateAuthChallenge_Authentication", "test@example.com"));
  const b = await handler(event("CreateAuthChallenge_Authentication", "test@example.com"));
  assert.notEqual(a.response.publicChallengeParameters.nonce, b.response.publicChallengeParameters.nonce);
  assert.equal(a.response.privateChallengeParameters.nonce, a.response.publicChallengeParameters.nonce);
});

test("verify accepts only the answer bound to this pool, identity, and nonce", async () => {
  const v = (email, answer) => handler(event("VerifyAuthChallengeResponse_Authentication", email, { privateChallengeParameters: { nonce: "n1" }, challengeAnswer: answer }), {}, key);
  assert.equal((await v("test+a@example.com", expected(KEY, POOL, "test+a@example.com", "n1"))).response.answerCorrect, true);
  assert.equal((await v("test+a@example.com", expected(KEY, POOL, "test+a@example.com", "n2"))).response.answerCorrect, false);
  assert.equal((await v("test+a@example.com", expected(KEY, "other", "test+a@example.com", "n1"))).response.answerCorrect, false);
  assert.equal((await v("test+a@example.com", expected(KEY, POOL, "test+b@example.com", "n1"))).response.answerCorrect, false);
  assert.equal((await v("owner@example.com", expected(KEY, POOL, "owner@example.com", "n1"))).response.answerCorrect, false);
});
