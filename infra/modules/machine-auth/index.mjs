// infra/modules/machine-auth/index.mjs - Dev-only Cognito custom challenge that lets automation sign in as a
// listed test identity with no email code or passkey. Define, create, and verify run in this one function.
// The answer is HMAC-SHA256(key, "machine-signin|v1|<pool>|<email>|<nonce>"), with the key in SSM. Only pools
// granted invoke permission (main.tf) reach it, and only identities in TEST_IDENTITIES may pass.


import crypto from "node:crypto";


// Settings Terraform passes in; an empty list admits nothing
const KEY_PARAM = process.env.KEY_PARAM ?? "";
// Bare inboxes whose plus-aliases (and the inbox itself) are test identities
const INBOXES = (process.env.TEST_IDENTITIES ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
// A fetched key is reused this long, so a rotation takes effect within five minutes
const KEY_CACHE_MS = 300_000;


// The last fetched key and when; reused until KEY_CACHE_MS passes, then fetched again
let cached = { at: 0, key: "" };

/** The machine key from SSM, cached per container */
async function machineKey() {
  if (cached.key && Date.now() - cached.at < KEY_CACHE_MS) return cached.key;
  const { SSMClient, GetParametersCommand } = await import("@aws-sdk/client-ssm");
  const out = await new SSMClient({}).send(new GetParametersCommand({ Names: [KEY_PARAM], WithDecryption: true }));
  const key = out.Parameters?.[0]?.Value ?? "";
  if (key.length < 32) throw new Error("machine key missing or short");
  cached = { at: Date.now(), key };
  return key;
}


/** A listed test identity: one of the inboxes or a plus-alias of one */
export function isTestIdentity(email) {
  const e = String(email ?? "").trim().toLowerCase();
  return INBOXES.length > 0 && INBOXES.includes(e.replace(/\+[^@]*@/, "@"));
}

/** The answer a machine must give; exported for tests */
export function expected(key, pool, email, nonce) {
  return crypto.createHmac("sha256", key).update(`machine-signin|v1|${pool}|${String(email).toLowerCase()}|${nonce}`).digest("hex");
}

// Equal strings in constant time
const same = (a, b) => {
  const h = (s) => crypto.createHash("sha256").update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
};

// Who may even start: a listed identity with a real account
const eligible = (e) => isTestIdentity(e.request.userAttributes?.email) && e.request.userNotFound !== true;


/** One handler for the three custom-auth triggers; `key` stands in for SSM in tests */
export async function handler(event, _context, key = machineKey) {
  const r = event.response;
  switch (event.triggerSource) {
    case "DefineAuthChallenge_Authentication": {
      const s = event.request.session ?? [];
      const last = s.at(-1);
      // One challenge, one try: a wrong answer ends the sign-in
      if (!eligible(event) || s.length > 1 || (last && (last.challengeName !== "CUSTOM_CHALLENGE" || !last.challengeResult))) {
        r.issueTokens = false;
        r.failAuthentication = true;
      } else if (last) {
        r.issueTokens = true;
        r.failAuthentication = false;
      } else {
        r.challengeName = "CUSTOM_CHALLENGE";
        r.issueTokens = false;
        r.failAuthentication = false;
      }
      break;
    }
    case "CreateAuthChallenge_Authentication": {
      const nonce = crypto.randomBytes(32).toString("base64url");
      r.publicChallengeParameters = { nonce, pool: event.userPoolId, scheme: "machine-signin-v1" };
      r.privateChallengeParameters = { nonce };
      r.challengeMetadata = "machine-signin-v1";
      break;
    }
    case "VerifyAuthChallengeResponse_Authentication": {
      const nonce = event.request.privateChallengeParameters?.nonce ?? "";
      const answer = String(event.request.challengeAnswer ?? "");
      let ok = false;
      if (eligible(event) && nonce) ok = same(answer, expected(await key(), event.userPoolId, event.request.userAttributes.email, nonce));
      r.answerCorrect = ok;
      // One line per attempt for the audit trail: the domain and result, never the address or answer
      console.log(JSON.stringify({ message: "machine sign-in", pool: event.userPoolId, domain: String(event.request.userAttributes?.email ?? "").split("@")[1] ?? "", ok }));
      break;
    }
    default:
      break;
  }
  return event;
}
