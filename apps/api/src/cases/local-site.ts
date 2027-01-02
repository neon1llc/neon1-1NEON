// apps/api/src/cases/local-site.ts - Dev 1NEON in this process, for scenario replays that cost nothing: the real app with
// dev's settings (test clock, machine sign-in, dev mail and account guards) over the memory table, with every outside
// service a stand-in. neon1-harness loads this and sends its requests to `fetch`; nothing here opens a connection.


import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import type { User } from "@1neon/domain";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import type { Context } from "hono";
import { createApp } from "../app.ts";
import { COOKIE, type CognitoAuth, type Method, type Verified } from "../auth.ts";
import type { Config } from "../config.ts";
import { guardDirectory, guardMailer, TEST_INBOXES } from "../dev-guard.ts";
import { sinkMailer } from "../devmail.ts";
import { useClockStore } from "../lib/time.ts";
import { MemoryPayments, MemoryRecords } from "../payments.ts";
import { MemoryDirectory, MemoryMailer, MemoryNotifier, MemoryStorage, MemoryTexter } from "../services.ts";
import { MemoryTable } from "../store/memory.ts";
import { Repo } from "../store/repo.ts";


/** Dev's bucket has no malware scan: bytes of the right size make a file ready, recorded as not scanned */
class LocalBucket extends MemoryStorage {
  override async scan() {
    return "unscanned" as const;
  }
}


// A name that never resolves, so a request that escapes this process fails instead of reaching a real site
export const ORIGIN = "https://local.neon1.invalid";
// The operators dev's Terraform names (infra/envs/dev), and the inboxes its machine-auth trigger admits
const OPERATORS = ["pradeep@neon1.tech", "neon1.test@gmail.com", "neon1llc.test@gmail.com"];
const MACHINE_INBOXES = [...TEST_INBOXES, "neon1llc@gmail.com"];


/**
 * Stands in for Cognito and its machine-sign-in trigger: any answer for a test identity signs it in. The session
 * cookie is just an ID this process remembers
 */
function localAuth(): CognitoAuth {
  const sessions = new Map<string, string>();
  const admitted = (email: string) => MACHINE_INBOXES.includes(email.replace(/\+[^@]*@/, "@"));
  const idp = {
    async send(command: { input: { AuthParameters?: { USERNAME?: string }; ChallengeResponses?: { USERNAME?: string } } }) {
      const email = command.input.AuthParameters?.USERNAME ?? command.input.ChallengeResponses?.USERNAME ?? "";
      if (!admitted(email)) throw new Error("not a test identity");
      return command.input.AuthParameters
        ? { ChallengeName: "CUSTOM_CHALLENGE", Session: email, ChallengeParameters: { nonce: randomUUID(), pool: "local", scheme: "machine-signin-v1" } }
        : { AuthenticationResult: { AccessToken: email } };
    },
  };
  return {
    cognito: { idp, client: { id: "local" } },
    async adopt(c: Context, method: Method, r: { AccessToken?: string }): Promise<Verified> {
      const email = r.AccessToken!, jti = randomUUID();
      sessions.set(jti, email);
      setCookie(c, COOKIE.access, jti, { path: "/1NEON/api", secure: true, httpOnly: true });
      return { sub: `sub-${email}`, email, emailVerified: true, accessToken: jti, jti, method };
    },
    async identify(c: Context) {
      const jti = getCookie(c, COOKIE.access), email = jti ? sessions.get(jti) : undefined;
      return email ? { sub: `sub-${email}`, email, jti } : undefined;
    },
    accessToken: (c: Context) => getCookie(c, COOKIE.access),
    async logout(c: Context) {
      deleteCookie(c, COOKIE.access, { path: "/1NEON/api", secure: true });
      return "/1NEON/";
    },
  } as unknown as CognitoAuth;
}


/** A fresh, empty dev: its API behind `fetch`, with the operators already there */
export async function localSite() {
  // The dev-only routes (machine sign-in, test clock, test card) register only where this is set
  process.env.MACHINE_SIGNIN = "1";
  useClockStore(new AsyncLocalStorage<number>());
  const cfg: Config = { env: "dev", publicUrl: ORIGIN, operatorEmails: OPERATORS, devAuth: false, signup: true, malwareScan: false, phoneHoldKey: "local-phone-hold" };
  const repo = new Repo(new MemoryTable());
  const mail = new MemoryMailer();
  const storage = new LocalBucket();
  const app = createApp({
    cfg,
    repo,
    directory: guardDirectory(cfg, new MemoryDirectory()),
    mailer: guardMailer(cfg, sinkMailer(repo.table, mail)),
    storage,
    texter: new MemoryTexter(),
    notifier: new MemoryNotifier(),
    auth: localAuth(),
    payments: new MemoryPayments(),
    records: new MemoryRecords(),
  });
  const ts = new Date().toISOString();
  for (const [n, email] of OPERATORS.entries()) {
    const op: User = { id: `u_operator${n || ""}`, email, name: n ? "neon1 test operator" : "Pradeep Tathineni", title: "Engineer", phone: "", operator: false, strongAuth: true, theme: "providence", menu: "default", version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u_operator" };
    await repo.createUser(op);
  }

  /** `fetch` for this site alone; upload links come back as paths, so those resolve here too */
  async function fetch(input: string | URL, init?: RequestInit) {
    const url = new URL(input, ORIGIN);
    if (url.origin !== ORIGIN) throw new Error(`local replay: refused a request to ${url.origin}`);
    // Upload and download links are S3's on dev, so they are answered here rather than by the app
    const file = /^\/1NEON\/api\/dev-files\/([^/]+)$/.exec(url.pathname);
    if (!file) return app.request(url.pathname + url.search, init);
    const key = decodeURIComponent(file[1]!);
    if (init?.method === "PUT") {
      const sent = new Request(url, init);
      await storage.put(key, new Uint8Array(await sent.arrayBuffer()), sent.headers.get("content-type") ?? "application/octet-stream");
      return new Response(null, { status: 200 });
    }
    const kept = storage.files.get(key);
    return kept ? new Response(new Uint8Array(kept.bytes), { headers: { "content-type": kept.type } }) : new Response(null, { status: 404 });
  }

  return { fetch, repo, mail };
}
