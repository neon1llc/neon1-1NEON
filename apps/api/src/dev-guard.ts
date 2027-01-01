// apps/api/src/dev-guard.ts - dev.neon1.tech/1NEON runs on made-up sample data (dev-sample.ts) and is
// still kept to neon1's own people, so a test can never reach anyone else. In dev, only neon1 itself is reachable: sign-in admits only
// operators, mail goes only to operators and neon1.tech addresses, and no Cognito account is ever
// created for anyone else (the dev pool holds neon1 admins only). Elsewhere these are pass-throughs.


import type { Config } from "./config.ts";
import type { Directory, Mailer } from "./services.ts";


/** True when this deployment is dev and must keep to neon1's own people */
export const isDev = (cfg: Pick<Config, "env">) => cfg.env === "dev";


/**
 * neon1's own test inbox (Pradeep, 2026-12-18): every test organization's people are plus-addresses of it
 * (neon1.test+cedarrun.mellis@gmail.com), so their mail and codes land with neon1. Aliases never gain the operator role
 */
export const TEST_INBOXES = ["neon1.test@gmail.com", "neon1llc.test@gmail.com"];

/** Someone dev may sign in, mail, or create an account for: an operator, a neon1.tech address, or the test inbox */
export function neon1Only(cfg: Pick<Config, "operatorEmails">, email: string) {
  const e = email.trim().toLowerCase();
  // An operator's plus-address (neon1llc+free@gmail.com) is theirs too: it lands in the same inbox
  const bare = e.replace(/\+[^@]*@/, "@");
  return cfg.operatorEmails.includes(e) || cfg.operatorEmails.includes(bare) || TEST_INBOXES.includes(bare) || e.endsWith("@neon1.tech");
}


/** Dev's automation: its inboxes and their plus-aliases, operators' plus-aliases, and made-up domains */
export function testActor(email: string | undefined) {
  const e = (email ?? "").trim().toLowerCase();
  return TEST_INBOXES.includes(e.replace(/\+[^@]*@/, "@")) || /^neon1llc\+[^@]*@gmail\.com$|@example\.(com|org|net)$/.test(e);
}

/** A test run, which never alerts neon1: a test organization anywhere, or dev's automation acting */
export const testRun = (cfg: Pick<Config, "env">, tenant?: { test?: boolean }, email?: string) => Boolean(tenant?.test) || (isDev(cfg) && testActor(email));


/** One log line for what dev held back; the domain only, never the address */
function held(what: string, email: string) {
  console.log(JSON.stringify({ level: "info", message: `dev: ${what} held back`, domain: email.split("@")[1] ?? "" }));
}


/** In dev, mail to anyone outside neon1 is dropped (logged, not sent), so a test never reaches a client */
export function guardMailer(cfg: Pick<Config, "env" | "operatorEmails">, mailer: Mailer): Mailer {
  if (!isDev(cfg)) return mailer;
  return {
    async send(to, subject, text, html, replyTo, signal, attachments, as) {
      if (!neon1Only(cfg, to)) return held("mail", to);
      await mailer.send(to, subject, text, html, replyTo, signal, attachments, as);
    },
  };
}


/** In dev, inviting someone outside neon1 records them in the data but creates no dev account */
export function guardDirectory(cfg: Pick<Config, "env" | "operatorEmails">, directory: Directory): Directory {
  if (!isDev(cfg)) return directory;
  return {
    ensureUser: async (email) => (neon1Only(cfg, email) ? directory.ensureUser(email) : held("account", email)),
    removeUser: directory.removeUser && (async (email) => directory.removeUser!(email)),
    bySubject: directory.bySubject?.bind(directory),
    subjectOf: directory.subjectOf?.bind(directory),
    leaveGroup: directory.leaveGroup?.bind(directory),
    factors: (t) => directory.factors(t),
    dropTotp: directory.dropTotp && ((email) => directory.dropTotp!(email)),
    startPasskey: (t) => directory.startPasskey(t),
    finishPasskey: (t, c) => directory.finishPasskey(t, c),
    listPasskeys: directory.listPasskeys && ((t) => directory.listPasskeys!(t)),
    removePasskey: directory.removePasskey && ((t, id) => directory.removePasskey!(t, id)),
    signOut: directory.signOut && ((email) => directory.signOut!(email)),
  };
}
