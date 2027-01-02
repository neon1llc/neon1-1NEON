// apps/api/src/config.ts - Runtime configuration from the environment (set by Terraform on the
// Lambda function).


/** Everything the API reads from its environment */
export interface Config {
  // Deployment stage, reported by the health check
  env: "local" | "dev" | "prod";
  // AWS resources; unset locally, where the memory table and stand-ins run
  table?: string;
  docsBucket?: string;
  userPoolId?: string;
  clientId?: string;
  /** The second sign-in client, which has a secret, where that secret is kept, and whether new sign-ins use it (lib/signin-clients.ts) */
  signinClientId?: string;
  signinSecretParam?: string;
  signinSecret?: string;
  signinNew?: boolean;
  authDomain?: string;
  // Origin the browser sees, for OAuth redirects and links in email
  publicUrl: string;
  // Sender for invites, on the verified SES domain
  mailFrom?: string;
  /** Where bug reports go; hello@neon1.tech until a bugs@ alias exists (BUG_TO) */
  bugTo?: string;
  /** Where feedback goes; hello@neon1.tech until a feedback@ alias exists (FEEDBACK_TO) */
  feedbackTo?: string;
  /** The SES configuration set to send under. The sending identity's default is production's, which dev's role may not use, so each environment names its own */
  sesConfigSet?: string;
  /** The toll-free number (its ARN) texts come from; unset means no texts */
  smsFrom?: string;
  /** The E.164 number that owns inbound confirmation replies */
  smsNumber?: string;
  /** SecureString parameter holding the development-only SMS destination allowlist */
  smsAllowlistParameter?: string;
  /** Destinations that may receive texts; undefined means no application allowlist */
  smsAllowedDestinations?: string[];
  /** Emails that get the operator role (Pradeep). Never stored in the database */
  operatorEmails: string[];
  /** Local development only: trust an `x-dev-user` header instead of Cognito */
  devAuth: boolean;
  // Trin, the project assistant: its answering model (a Bedrock inference profile), embedding model, and month's cap
  trinModel?: string;
  trinEmbed?: string;
  trinMonthlyUsd?: number;
  /** SSM SecureString names holding the Stripe secret key and webhook secret; unset means no online payments */
  stripeKeyParam?: string;
  stripeWebhookParam?: string;
  /**
   * Whether uploads wait for a GuardDuty malware verdict. True unless MALWARE_SCAN is exactly "off" (or unset on dev),
   * so a missing or mistyped value can only ever keep scanning on
   */
  malwareScan?: boolean;
  /** The Object Lock bucket for locked copies of signed and issued records */
  recordsBucket?: string;
  /** Whether people may sign themselves up as prospects. Only SIGNUP=on opens it; anything else keeps it shut */
  signup?: boolean;
  /** The shared table of who may not sign up (neon1-aws-core signup-guard-<stage>) */
  guardTable?: string;
  /** How long a first read request waits after its last change before it's emailed (routes/requests.ts).
   * Missing means an hour; the in-browser demo sets 0 so it goes at once */
  requestDelayMs?: number;
  /** Cloudflare Turnstile: the public site key the sign-up form shows, and the SSM SecureString holding the secret */
  turnstileSiteKey?: string;
  turnstileSecretParam?: string;
  /** SSM SecureStrings holding neon1's Pushover app token and user key; unset means chat alerts go by email only */
  pushoverTokenParam?: string;
  pushoverUserParam?: string;
  /** Reply-by-email for project messages: neon1-notify's reply domain and the SSM SecureString with its signing secret */
  replyDomain?: string;
  replySecretParam?: string;
  /** SSM SecureString holding the key authenticator secrets are sealed with, and whether to seal as well as open (TOTP_SEAL=on) */
  totpKeyParam?: string;
  /** SSM name of the private rules for counting requests by how automated they look (lib/signs.ts) */
  requestSignsParam?: string;
  totpSeal?: boolean;
  /** The key a deleted account's held number is identified with (Terraform PHONE_HOLD_KEY) */
  phoneHoldKey?: string;
  /** The neon1-notify function that sends neon1's own alerts; unset means they are sent directly */
  notifyFunction?: string;
  /** The neon1-verify function, for the site forms' human check and remembered browsers; unset means neither (VERIFY_FUNCTION) */
  verifyFunction?: string;
  /** The function that does long jobs; unset means they run inside the request (WORKER_FUNCTION) */
  workerFunction?: string;
  /** The function that takes what was added to a reported account at Cognito, and bright's, which ends its sign-ins there (after-report.ts) */
  cleanFunction?: string;
  brightFunction?: string;
  /** Whether the site's public forms ask neon1-verify (HUMAN_CHECK=1); off by default */
  humanCheck?: boolean;
  /** The secret CloudFront adds to every request (x-origin-verify), and whether requests without it are refused */
  originSecret?: string;
  /** The one before it, for a day after it is replaced (lib/secrets.ts). `again` reads it once more when the start couldn't */
  originBefore?: { secret?: string; until: number; again?: () => Promise<void> };
  /** The SSM SecureStrings holding the origin secret, the session key, and the held-number key. Unset, the settings above are used */
  originSecretParam?: string;
  sessionKeyParam?: string;
  phoneHoldKeyParam?: string;
  /** Seals the refresh tokens kept for signing a device out, signs the cookie between sign-in steps, and keys the counters that name an address */
  sessionKey?: string;
  originLock?: boolean;
}


/** Read the environment once at start-up; refuse dev sign-in anywhere on Lambda */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  // Dev sign-in trusts a header, so it must never reach a deployed function
  const onLambda = Boolean(env.AWS_LAMBDA_FUNCTION_NAME);
  const devAuth = env.DEV_AUTH === "1";
  if (devAuth && onLambda) throw new Error("DEV_AUTH must never be set on Lambda");
  // A dev build that reached production refuses to start, instead of offering machine sign-in there
  if (process.env.MACHINE_SIGNIN === "1" && env.APP_ENV === "prod") throw new Error("MACHINE_SIGNIN builds must never run in prod");
  // Scanning is skipped only where Terraform says "off", and never in production
  // dev never has the GuardDuty scanner (infra/envs/dev), so an unset value there means off; anywhere else unset means on
  const scanSetting = env.MALWARE_SCAN?.trim().toLowerCase() ?? (env.APP_ENV === "dev" ? "off" : "on");
  const malwareScan = scanSetting !== "off";
  if (!malwareScan && env.APP_ENV === "prod") throw new Error("MALWARE_SCAN=off is not allowed in prod");
  // A lock with no secret would refuse every request, so say so at start-up instead
  if (env.ORIGIN_LOCK?.trim().toLowerCase() === "on" && !env.ORIGIN_SECRET && !env.ORIGIN_SECRET_PARAM) throw new Error("ORIGIN_LOCK=on needs ORIGIN_SECRET or ORIGIN_SECRET_PARAM");
  // Operator emails compare case-insensitively
  return {
    malwareScan,
    env: (env.APP_ENV as Config["env"]) ?? "local",
    table: env.TABLE_NAME,
    docsBucket: env.DOCS_BUCKET,
    userPoolId: env.USER_POOL_ID,
    clientId: env.USER_POOL_CLIENT_ID,
    signinClientId: env.SIGNIN_CLIENT_ID || undefined,
    signinSecretParam: env.SIGNIN_SECRET_PARAM || undefined,
    signinNew: env.SIGNIN_CLIENT?.trim().toLowerCase() === "new",
    authDomain: env.AUTH_DOMAIN,
    publicUrl: env.PUBLIC_URL ?? "http://localhost:5173",
    mailFrom: env.MAIL_FROM,
    bugTo: env.BUG_TO?.trim() || undefined,
    feedbackTo: env.FEEDBACK_TO?.trim() || undefined,
    sesConfigSet: env.SES_CONFIGURATION_SET || undefined,
    smsFrom: env.SMS_FROM || undefined,
    smsNumber: env.SMS_NUMBER || undefined,
    smsAllowlistParameter: env.SMS_ALLOWLIST_PARAM || undefined,
    // Development texting must fail closed even if its SSM parameter is accidentally omitted.
    smsAllowedDestinations: env.APP_ENV === "dev" ? [] : undefined,
    operatorEmails: (env.OPERATOR_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
    devAuth,
    // A missing, zero, or nonsense value falls back to $8, never to unlimited
    stripeKeyParam: env.STRIPE_KEY_PARAM || undefined,
    stripeWebhookParam: env.STRIPE_WEBHOOK_PARAM || undefined,
    recordsBucket: env.RECORDS_BUCKET || undefined,
    signup: env.SIGNUP?.trim().toLowerCase() === "on",
    guardTable: env.SIGNUP_GUARD_TABLE || undefined,
    turnstileSiteKey: env.TURNSTILE_SITE_KEY || undefined,
    turnstileSecretParam: env.TURNSTILE_SECRET_PARAM || undefined,
    pushoverTokenParam: env.PUSHOVER_TOKEN_PARAM || undefined,
    pushoverUserParam: env.PUSHOVER_USER_PARAM || undefined,
    replyDomain: env.REPLY_DOMAIN || undefined,
    replySecretParam: env.REPLY_SECRET_PARAM || undefined,
    totpKeyParam: env.TOTP_KEY_PARAM || undefined,
    requestSignsParam: env.REQUEST_SIGNS_PARAM || undefined,
    totpSeal: env.TOTP_SEAL?.trim().toLowerCase() === "on",
    // Local runs have no secret store, and hold only made-up numbers
    phoneHoldKey: env.PHONE_HOLD_KEY || ((env.APP_ENV ?? "local") === "local" ? "local-phone-hold" : undefined),
    notifyFunction: env.NOTIFY_FUNCTION || undefined,
    verifyFunction: env.VERIFY_FUNCTION || undefined,
    workerFunction: env.WORKER_FUNCTION || undefined,
    cleanFunction: env.AFTER_REPORT_FUNCTION || undefined,
    brightFunction: env.BRIGHT_FUNCTION || undefined,
    humanCheck: env.HUMAN_CHECK === "1",
    originSecret: env.ORIGIN_SECRET || undefined,
    originSecretParam: env.ORIGIN_SECRET_PARAM || undefined,
    sessionKeyParam: env.SESSION_KEY_PARAM || undefined,
    phoneHoldKeyParam: env.PHONE_HOLD_KEY_PARAM || undefined,
    originLock: env.ORIGIN_LOCK?.trim().toLowerCase() === "on",
    trinModel: env.TRIN_MODEL || undefined,
    trinEmbed: env.TRIN_EMBED || undefined,
    trinMonthlyUsd: Number(env.TRIN_MONTHLY_USD) > 0 ? Math.min(Number(env.TRIN_MONTHLY_USD), 20) : 5,
  };
}
