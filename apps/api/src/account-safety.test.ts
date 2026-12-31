// apps/api/src/account-safety.test.ts - New-device alerts, "This wasn't me", "Your devices", and
// signing out, run with production authentication against synthetic sessions and the memory table.


import { sha256Hex } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import type { PassService } from "./services.ts";
import { deviceName } from "./lib/devices.ts";
import { handler } from "./handlers/auth-triggers.ts";
import { MemoryTable } from "./store/memory.ts";
import { drainOutbox } from "./outbox.ts";
import { handleInboundSms } from "./sms-inbound.ts";
import { made } from "./testing/passkey.ts";
import { keys, Repo } from "./store/repo.ts";
import { FORGET_PK, owePasses, sweepPassForgets } from "./lib/passforget.ts";
import { heldChange } from "./lib/hold.ts";


const OP = "pradeep@neon1.tech";
const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1";
const PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";

let repo: Repo;
let directory: MemoryDirectory;
let mailer: MemoryMailer;
let app: ReturnType<typeof createApp>;
let email: string;
let uid: string;
let forgot: string[];
let warmed: number;
let verifyDown: boolean;
let revokeDown: boolean;
let passes: PassService;
let revoked: string[];
let passkeyId: string | undefined;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  const s = await seed(repo, OP);
  email = s.raj.email;
  uid = s.raj.id;
  // The demo's sample devices and activity would make this person a returning one
  for (const prefix of ["DEVICE#", "SEC#"]) for (const r of await repo.table.query(`USER#${uid}`, prefix)) await repo.table.write([{ delete: { PK: String(r.PK), SK: String(r.SK) } }]);
  directory = new MemoryDirectory();
  mailer = new MemoryMailer();
  forgot = [];
  warmed = 0;
  revoked = [];
  const pass: PassService = { warm: async () => void warmed++, remember: async () => "pass-value", forget: async (e) => { if (verifyDown) throw new Error("down"); forgot.push(e); } };
  verifyDown = false;
  revokeDown = false;
  passes = pass;
  const auth = {
    identify: async (c: { req: { header(n: string): string | undefined } }) => {
      const session = c.req.header("x-test-session");
      return session ? { sub: `sub-${email}`, jti: session } : undefined;
    },
    start: async (c: { req: { header(n: string): string | undefined } }, to: string) => ({
      next: { step: "done" },
      verified: { sub: `sub-${to}`, jti: c.req.header("x-test-session"), email: to, emailVerified: true, method: passkeyId ? "passkey" : "code", credentialId: passkeyId, accessToken: "t", refreshToken: `rt-${c.req.header("x-test-session")}` },
    }),
    // The session in hand proves itself with a passkey and gets a new one
    answer: async (c: { req: { header(n: string): string | undefined } }) => ({
      next: { step: "done" },
      verified: { sub: `sub-${email}`, jti: `${c.req.header("x-test-session")}-next`, email, emailVerified: true, method: "passkey", credentialId: passkeyId, accessToken: "t", refreshToken: "rt-next" },
    }),
    stepEmail: async () => email,
    logout: async () => "/1NEON/",
    revoke: async (t: string) => { if (revokeDown) throw new Error("down"); revoked.push(t); },
    accessToken: () => "t",
  };
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: false, originSecret: "test-secret" }, repo, directory, mailer, storage: new MemoryStorage(), auth: auth as never, pass });
});


// A browser: its own cookie jar and user agent
function browser(ua: string) {
  const jar = new Map<string, string>();
  const send = async (method: string, path: string, session?: string, body?: unknown) => {
    const r = await app.request(`/1NEON/api${path}`, {
      method,
      headers: {
        "content-type": "application/json", "x-1neon": "1", "user-agent": ua,
        "cloudfront-viewer-city": "Queens", "cloudfront-viewer-country": "US",
        ...(session ? { "x-test-session": session } : {}),
        ...(jar.size ? { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    for (const line of r.headers.getSetCookie()) {
      const [k, v] = line.split(";")[0]!.split("=");
      if (v) jar.set(k!, v); else jar.delete(k!);
    }
    return r;
  };
  return {
    jar,
    send,
    signIn: (session: string) => send("POST", "/auth/step", session, { op: "start", email }),
    me: (session: string) => send("GET", "/me", session),
    safety: async (session: string) => (await (await send("GET", "/me/security", session)).json()) as { devices: { id: string; name: string; place: string; current: boolean }[]; activity: { action: string; summary: string }[] },
  };
}

const alerts = () => mailer.sent.filter((m) => m.subject.startsWith("New sign-in"));
const token = (text: string) => text.match(/\/1NEON\/not-me#([A-Za-z0-9_-]{43})/)![1]!;


describe("new-device alerts", () => {
  it("says nothing for the first sign-in or a known browser, and warns about a new one", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await phone.signIn("s2");
    expect(alerts()).toHaveLength(0);
    await browser(PC).signIn("s3");
    expect(alerts()).toHaveLength(1);
    expect(alerts()[0]!.to).toBe(email);
    expect(alerts()[0]!.subject).toContain("Chrome on Windows");
    expect(alerts()[0]!.text).toContain("Queens, US");
  });

  it("warns once when a sign-in made on one browser is used on another", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await phone.me("s1");
    expect(alerts()).toHaveLength(0);
    // The same session, on a browser that never signed in
    const other = browser(PC);
    await other.me("s1");
    await other.me("s1");
    await phone.me("s1");
    expect(alerts().map((m) => m.subject)).toEqual([expect.stringContaining("Chrome on Windows")]);
    const { activity } = await phone.safety("s1");
    expect(activity.map((a) => a.summary)).toContainEqual(expect.stringMatching(/^A sign-in made on another browser was used on Chrome on Windows/));
  });

  it("tries that warning again when it couldn't be sent, and records it once", async () => {
    const phone = browser(PHONE), other = browser(PC);
    await phone.signIn("s1");
    const send = mailer.send.bind(mailer);
    mailer.send = async () => { throw new Error("down"); };
    await other.me("s1");
    mailer.send = send;
    await other.me("s1");
    expect(alerts()).toHaveLength(0);
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 6 * 60_000 });
    try { await other.me("s1"); await other.me("s1"); } finally { vi.useRealTimers(); }
    expect(alerts()).toHaveLength(1);
    expect((await phone.safety("s1")).activity.filter((a) => /made on another browser/.test(a.summary))).toHaveLength(1);
  });

  it("says nothing for a session from before browsers were kept", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    for (const prefix of ["DEVICE#", "DSESSION#"]) for (const r of await repo.table.query(`USER#${uid}`, prefix)) await repo.table.write([{ delete: { PK: String(r.PK), SK: String(r.SK) } }]);
    await phone.me("s1");
    expect(alerts()).toHaveLength(0);
  });

  it("keeps the device cookie out of the table and gives the human check its pass", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    const raw = phone.jar.get("__Secure-1neon_dv")!;
    expect(JSON.stringify(await repo.table.query(`USER#${uid}`))).not.toContain(raw);
    expect(phone.jar.get("__Host-neon1_pass")).toBe("pass-value");
    expect(warmed).toBe(1);
  });
});


describe("This wasn't me", () => {
  it("signs every device out once, and a link alone opens nothing", async () => {
    const phone = browser(PHONE);
    const thief = browser(PC);
    await phone.signIn("s1");
    await thief.signIn("s2");
    const t = token(alerts()[0]!.text);
    // A mail scanner's GET changes nothing
    expect((await app.request(`/1NEON/api/auth/not-me?token=${t}`)).status).not.toBe(200);
    expect((await thief.me("s2")).status).toBe(200);

    const stranger = browser(PC);
    const r = await stranger.send("POST", "/auth/not-me", undefined, { token: t });
    expect(r.status).toBe(200);
    // The link gives no session, cookie, or account detail
    expect(r.headers.getSetCookie()).toEqual([]);
    expect(await r.json()).toEqual({ ok: true });
    expect((await thief.me("s2")).status).toBe(401);
    expect((await phone.me("s1")).status).toBe(401);
    expect(directory.signedOut).toEqual([email, `sub-${email}`]);
    expect(forgot).toEqual([email]);
    expect((await stranger.send("POST", "/auth/not-me", undefined, { token: t })).status).toBe(410);

    // A fresh sign-in works, and the same browser is new again
    await phone.signIn("s4");
    expect((await phone.me("s4")).status).toBe(200);
  });

  it("ends the links emailed before the press, and none emailed after it", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await browser(PC).signIn("s2");
    await browser(PC).signIn("s3");
    const [first, second] = alerts().map((m) => token(m.text));
    expect((await phone.send("POST", "/auth/not-me", undefined, { token: second })).status).toBe(200);
    await phone.signIn("s4");
    // An older email, opened later, no longer signs the owner out
    expect((await phone.send("POST", "/auth/not-me", undefined, { token: first })).status).toBe(410);
    expect((await phone.me("s4")).status).toBe(200);
    await browser(PC).signIn("s5");
    expect((await phone.send("POST", "/auth/not-me", undefined, { token: token(alerts().at(-1)!.text) })).status).toBe(200);
  });

  it("comes by email when a number is confirmed by replying YES, and takes that number off", async () => {
    const number = "+12125550123", sms = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: false, smsNumber: "+12125550199" };
    const u = (await repo.getUser(uid))!, at = new Date().toISOString();
    await repo.table.write([repo.userOp({ ...u, phone: number, smsConsentAt: at, smsPendingPhone: number, smsPhone: undefined, smsVerifiedAt: undefined, smsOptedOutAt: undefined, version: u.version + 1 }, u.version), { put: { ...keys.smsOwner(number), type: "sms-owner", userId: uid, version: 1 }, guard: { create: true } }]);
    await handleInboundSms(repo, sms as never, { originationNumber: number, destinationNumber: "+12125550199", messageBody: "YES", inboundMessageId: "in-1" });
    expect((await repo.getUser(uid))!.smsPhone).toBe(number);
    await drainOutbox({ repo, mailer, cfg: sms } as never);
    const mail = mailer.sent.find((m) => m.to === email && m.text.includes("ending in 0123"))!;
    expect((await browser(PC).send("POST", "/auth/not-me", undefined, { token: token(mail.text) })).status).toBe(200);
    const after = (await repo.getUser(uid))!;
    expect([after.smsPhone, after.smsVerifiedAt, after.smsConsentAt]).toEqual([undefined, undefined, undefined]);
    expect(await repo.table.get(keys.smsOwner(number).PK, "OWNER")).toBeUndefined();
  });

  it("refuses an expired or made-up token", async () => {
    expect((await browser(PC).send("POST", "/auth/not-me", undefined, { token: "a".repeat(43) })).status).toBe(410);
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await browser(PC).signIn("s2");
    const t = token(alerts()[0]!.text);
    const rows = await repo.table.query(`NOTME#${await sha256Hex(t)}`);
    await repo.table.write([{ put: { ...rows[0]!, expires: new Date(Date.now() - 1000).toISOString() }, guard: { always: true } }]);
    expect((await phone.send("POST", "/auth/not-me", undefined, { token: t })).status).toBe(410);
    expect((await phone.me("s1")).status).toBe(200);
  });
});


describe("your devices", () => {
  it("lists them, signs one out, and refuses its old session", async () => {
    const phone = browser(PHONE);
    const pc = browser(PC);
    await phone.signIn("s1");
    await pc.signIn("s2");
    const { devices, activity } = await phone.safety("s1");
    expect(devices.map((d) => [d.name, d.current]).sort()).toEqual([["Chrome on Windows", false], ["Safari on iPhone", true]]);
    expect(devices[0]!.place).toBe("Queens, US");
    expect(activity.filter((a) => a.action === "signin")).toHaveLength(2);
    const other = devices.find((d) => !d.current)!;
    expect((await phone.send("DELETE", `/me/security/devices/${other.id}`, "s1")).status).toBe(200);
    expect((await pc.me("s2")).status).toBe(401);
    expect((await phone.me("s1")).status).toBe(200);
    expect((await phone.safety("s1")).devices).toHaveLength(1);
  });

  it("can't touch another person's device", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    const id = (await phone.safety("s1")).devices[0]!.id;
    await repo.table.write([{ put: { PK: "USER#someone-else", SK: `DEVICE#${"f".repeat(32)}`, id: "f".repeat(32) }, guard: { always: true } }]);
    expect((await phone.send("DELETE", `/me/security/devices/${"f".repeat(32)}`, "s1")).status).toBe(404);
    expect(id).not.toBe("f".repeat(32));
  });

  it("signs out everywhere, this browser included", async () => {
    const phone = browser(PHONE);
    const pc = browser(PC);
    await phone.signIn("s1");
    await pc.signIn("s2");
    expect((await phone.send("POST", "/me/security/signout-all", "s1")).status).toBe(200);
    expect((await phone.me("s1")).status).toBe(401);
    expect((await pc.me("s2")).status).toBe(401);
    expect(await signOuts()).toEqual({ own: ["signout.all"], orgs: ["was signed out everywhere"] });
  });

  /** The sign-outs on the person's own account, and in the organizations they joined */
  async function signOuts() {
    const name = (await repo.getUser(uid))!.name;
    const orgs = [];
    for (const m of await repo.membershipsOf(uid)) orgs.push(...(await repo.listAudit(m.tenantId, 200)).filter((a) => a.action === "member.signedout" && a.actorId === uid).map((a) => a.summary.replace(`${name} `, "")));
    return { own: (await repo.listSecurityEvents(uid)).map((e) => e.action).filter((a) => a.startsWith("signout")), orgs };
  }

  it("records a sign-out once, and never lets the record stop it", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    expect((await phone.send("POST", "/auth/logout", "s1", {})).status).toBe(200);
    expect((await phone.send("POST", "/auth/logout", "s1", {})).status).toBe(200);
    expect(await signOuts()).toEqual({ own: ["signout"], orgs: ["signed out"] });
    await phone.signIn("s3");
    repo.securityEvent = async () => { throw new Error("table down"); };
    expect((await phone.send("POST", "/auth/logout", "s3", {})).status).toBe(200);
    expect((await phone.me("s3")).status).toBe(401);
    // The organization still hears of it
    expect((await signOuts()).orgs).toEqual(["signed out", "signed out"]);
  });

  it("records one for two sign-outs at once, and none when the session couldn't be ended", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await Promise.all([1, 2].map(() => phone.send("POST", "/auth/logout", "s1", {})));
    expect((await signOuts()).own).toEqual(["signout"]);
    await phone.signIn("s2");
    repo.endSession = async () => { throw new Error("table down"); };
    expect((await phone.send("POST", "/auth/logout", "s2", {})).status).toBe(200);
    expect((await signOuts()).own).toEqual(["signout"]);
  });

  it("ends a session it can't read, and forgets a signed-out device without a second record", async () => {
    const phone = browser(PHONE);
    const pc = browser(PC);
    await phone.signIn("s1");
    await pc.signIn("s2");
    const other = (await phone.safety("s1")).devices.find((d) => !d.current)!;
    await pc.send("POST", "/auth/logout", "s2", {});
    expect((await phone.send("DELETE", `/me/security/devices/${other.id}`, "s1")).status).toBe(200);
    expect((await signOuts()).orgs).toEqual(["signed out"]);
    const get = repo.table.get.bind(repo.table);
    repo.table.get = async (pk, sk) => { if (sk === "META") throw new Error("table down"); return get(pk, sk); };
    expect(await repo.signOut("s1")).toBeUndefined();
    repo.table.get = get;
    expect(await repo.sessionStrong("s1", uid)).toBe("ended");
  });

  it("removes a passkey only from a confirmed session", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    directory.passkeys = 1;
    expect((await phone.send("DELETE", "/me/passkeys/pk-0", "s1")).status).toBe(403);
    await repo.saveSession("s1", uid, true);
    expect((await phone.send("DELETE", "/me/passkeys/pk-0", "s1")).status).toBe(200);
    expect(directory.passkeys).toBe(0);
    expect(mailer.sent.at(-1)!.text).toContain("/1NEON/not-me#");
  });
});


describe("device names", () => {
  it("reads common browsers", () => {
    expect(deviceName(PHONE)).toBe("Safari on iPhone");
    expect(deviceName(PC)).toBe("Chrome on Windows");
    expect(deviceName(undefined)).toBe("Unknown device");
  });
});

describe("revoking at Cognito", () => {
  it("revokes a signed-out device's refresh token, which is never stored in the clear", async () => {
    const phone = browser(PHONE);
    const pc = browser(PC);
    await phone.signIn("s1");
    await pc.signIn("s2");
    expect(JSON.stringify(await repo.table.query(`USER#${uid}`))).not.toContain("rt-s2");
    const other = (await phone.safety("s1")).devices.find((d) => !d.current)!;
    await phone.send("DELETE", `/me/security/devices/${other.id}`, "s1");
    expect(revoked).toEqual(["rt-s2"]);
    await phone.send("POST", "/me/security/signout-all", "s1");
    expect(revoked).toEqual(["rt-s2", "rt-s1"]);
  });

  it("keeps the link usable when Cognito can't be reached", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await browser(PC).signIn("s2");
    const t = token(alerts()[0]!.text);
    const signOut = directory.signOut.bind(directory);
    directory.signOut = async () => { throw new Error("down"); };
    expect((await phone.send("POST", "/auth/not-me", undefined, { token: t })).status).toBe(500);
    directory.signOut = signOut;
    expect((await phone.send("POST", "/auth/not-me", undefined, { token: t })).status).toBe(200);
  });
});

describe("alerts that must not be lost", () => {
  it("tries a failed alert again at the next sign-in", async () => {
    await browser(PHONE).signIn("s1");
    const send = mailer.send.bind(mailer);
    mailer.send = async () => { throw new Error("mail down"); };
    const pc = browser(PC);
    await pc.signIn("s2");
    mailer.send = send;
    await pc.signIn("s3");
    expect(alerts()).toHaveLength(1);
    await pc.signIn("s4");
    expect(alerts()).toHaveLength(1);
  });

  it("still warns an account idle past every other record", async () => {
    await browser(PHONE).signIn("s1");
    for (const prefix of ["DEVICE#", "SESSIONREF#"]) for (const r of await repo.table.query(`USER#${uid}`, prefix)) await repo.table.write([{ delete: { PK: String(r.PK), SK: String(r.SK) } }]);
    await browser(PC).signIn("s2");
    expect(alerts()).toHaveLength(1);
  });
});

// The operator, signed in with an emailed code unless the test says the session proved a passkey
const asOperator = async () => {
  email = OP;
  uid = (await repo.userIdForEmail(OP))!;
  for (const prefix of ["DEVICE#", "SEC#"]) for (const r of await repo.table.query(`USER#${uid}`, prefix)) await repo.table.write([{ delete: { PK: String(r.PK), SK: String(r.SK) } }]);
};
const errorOf = async (r: Response) => ((await r.json()) as { error?: string }).error;

describe("the operator needs a passkey", () => {
  it("opens only sign-in and passkey pages until the session has proved one", async () => {
    await asOperator();
    const pc = browser(PC);
    await pc.signIn("o1");
    expect(await errorOf(await pc.send("GET", "/clients", "o1"))).toBe("passkey_required");
    const me = (await (await pc.me("o1")).json()) as { locked?: boolean; orgs: unknown[] };
    expect(me.locked).toBe(true);
    expect(me.orgs).toEqual([]);
    expect((await pc.send("GET", "/me/security", "o1")).status).toBe(200);
    const tid = (await repo.listTenants())[0]!.id;
    for (const path of [`/me/invitations/${tid}/accept`, "/me/signup"]) expect(await errorOf(await pc.send("POST", path, "o1", {}))).toBe("passkey_required");
    expect(await errorOf(await pc.send("POST", "/me/passkey/start", "o1", {}))).not.toBe("passkey_required");
    // Proved once is enough to read, even after the step-up time has passed
    await repo.saveSession("o1", uid, true, { strongAt: new Date().toISOString(), strongUntil: new Date(Date.now() - 1000).toISOString() });
    expect(await errorOf(await pc.send("GET", "/clients", "o1"))).not.toBe("passkey_required");
    expect(((await (await pc.me("o1")).json()) as { orgs: unknown[] }).orgs.length).toBeGreaterThan(0);
  });
});

describe("sessions 1NEON didn't start", () => {
  it("asks for a new sign-in", async () => {
    await browser(PHONE).signIn("s1");
    const r = await browser(PC).me("made-beside-the-app");
    expect(r.status).toBe(401);
    expect(await errorOf(r)).toBe("signed_out");
  });

  it("refuses a change of email made directly at Cognito", async () => {
    await expect(handler({ triggerSource: "CustomMessage_UpdateUserAttribute", request: { userAttributes: {}, codeParameter: "{####}" }, response: {} } as never)).rejects.toThrow();
  });

  it("signs out by Cognito's own ID too", async () => {
    await browser(PHONE).signIn("s1");
    await browser(PC).signIn("s2");
    await browser(PC).send("POST", "/auth/not-me", undefined, { token: token(alerts()[0]!.text) });
    expect(directory.signedOut).toContain(`sub-${email}`);
  });
});

describe("after a reported sign-in", () => {
  it("sends at most three new-device emails an hour, then says how many it held", async () => {
    await browser(PHONE).signIn("s1");
    for (const n of [2, 3, 4, 5, 6]) await browser(PC).signIn(`s${n}`);
    expect(alerts()).toHaveLength(3);
    const row = (await repo.table.get(`USER#${uid}`, "ALERT"))!;
    await repo.table.write([{ put: { ...row, since: new Date(Date.now() - 3_700_000).toISOString() }, guard: { always: true } }]);
    await browser(PC).signIn("s7");
    expect(alerts()).toHaveLength(4);
    expect(alerts()[3]!.text).toContain("2 other new sign-ins");
  });

  it("tells the admins of organizations the person joined, not of one that only invited them", async () => {
    const told = async (status: "joined" | "invited", session: string) => {
      const m = (await repo.membershipsOf(uid))[0]!;
      await repo.saveMember({ ...m, access: "editor", status, version: m.version + 1 }, { version: m.version });
      const u = (await repo.membershipsOf((await repo.userIdForEmail("tomas@harborlineoutfitters.example"))!))[0]!;
      await repo.saveMember({ ...u, access: "admin", version: u.version + 1 }, { version: u.version });
      const n = alerts().length;
      await browser(PHONE).signIn(session);
      await browser(PC).signIn(`${session}-pc`);
      expect(alerts().length).toBeGreaterThan(n);
      mailer.sent.splice(0, mailer.sent.length, ...alerts());
      await browser(PC).send("POST", "/auth/not-me", undefined, { token: token(alerts().at(-1)!.text) });
      return mailer.sent.filter((x) => x.subject.startsWith("Reported sign-in")).map((x) => x.to);
    };
    expect(await told("joined", "t1")).toContain("tomas@harborlineoutfitters.example");
    expect(await told("invited", "t2")).toEqual([OP]);
  });

  it("holds agreement, payment, and people changes until a passkey is used, and says who was told", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await browser(PC).signIn("s2");
    await browser(PC).send("POST", "/auth/not-me", undefined, { token: token(alerts()[0]!.text) });
    expect(mailer.sent.some((m) => m.to === OP && m.subject.startsWith("Reported sign-in"))).toBe(true);
    await phone.signIn("s3");
    const tid = (await repo.membershipsOf(uid))[0]!.tenantId;
    for (const [method, path] of [["POST", `/t/${tid}/agreement/sign`], ["POST", `/t/${tid}/billing/method/setup`], ["POST", `/t/${tid}/members/invite`]] as const) {
      expect(await errorOf(await phone.send(method, path, "s3", {}))).toBe("held");
    }
    expect((await phone.me("s3")).status).toBe(200);
    expect((await phone.send("GET", `/t/${tid}/members`, "s3")).status).toBe(200);
    const days = (n: number) => new Date(Date.now() - n * 86400_000).toISOString();
    // A passkey added just before the report could be the intruder's
    await repo.saveSession("s3", uid, true, { keyAt: days(2) });
    expect(await errorOf(await phone.send("POST", `/t/${tid}/members/invite`, "s3", {}))).toBe("held");
    await repo.saveSession("s3", uid, true, { keyAt: days(30) });
    expect(await errorOf(await phone.send("POST", `/t/${tid}/members/invite`, "s3", {}))).not.toBe("held");
    // Lifted for that session only
    await phone.signIn("s4");
    expect(await errorOf(await phone.send("POST", `/t/${tid}/members/invite`, "s4", {}))).toBe("held");
    expect(await errorOf(await phone.send("POST", "/me/credits/checkout", "s4", {}))).toBe("held");
  });
});

describe("forgetting browser passes while the human check is down", () => {
  const owed = () => repo.table.query(FORGET_PK);
  const sweep = () => sweepPassForgets({ repo, d: { pass: passes } });
  const later = (ms: number) => vi.setSystemTime(Date.now() + ms);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); return () => vi.useRealTimers(); });

  it("signs out everywhere at once, and forgets the passes when it's back", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    verifyDown = true;
    expect((await phone.send("POST", "/me/security/signout-all", "s1", {})).status).toBe(200);
    expect((await phone.me("s1")).status).toBe(401);
    expect(await owed()).toHaveLength(1);
    // Left alone while the request's own try could still be running
    expect(await sweep()).toEqual({ forgotten: 0 });
    later(61_000);
    expect(await sweep()).toEqual({ forgotten: 0, failed: "Error" });
    verifyDown = false;
    later(61_000);
    expect(await sweep()).toEqual({ forgotten: 1 });
    expect(forgot).toEqual([email]);
    expect(await owed()).toEqual([]);
  });

  it("keeps the ask while the check is switched off, and forgets the passes once it's on again", async () => {
    const user = { id: "u-off", email };
    await (await owePasses({ repo, d: {} }, user))();
    later(61_000);
    expect(await sweepPassForgets({ repo, d: {} })).toEqual({ forgotten: 0 });
    expect(await owed()).toHaveLength(1);
    expect(await sweep()).toEqual({ forgotten: 1 });
    expect(forgot).toEqual([email]);
  });

  it("does the same for one device and for This wasn't me, and owes nothing when it works", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await browser(PC).signIn("s2");
    const other = (await phone.safety("s1")).devices.find((x) => !x.current)!;
    await phone.send("DELETE", `/me/security/devices/${other.id}`, "s1");
    expect(forgot).toEqual([email]);
    expect(await owed()).toEqual([]);
    verifyDown = true;
    expect((await browser(PC).send("POST", "/auth/not-me", undefined, { token: token(alerts()[0]!.text) })).status).toBe(200);
    expect(await owed()).toHaveLength(1);
  });

  it("still owes it when the sign-out itself fails part way", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    revokeDown = true;
    expect((await phone.send("POST", "/me/security/signout-all", "s1", {})).status).toBe(500);
    expect(forgot).toEqual([]);
    later(61_000);
    expect(await sweep()).toEqual({ forgotten: 1 });
    expect(forgot).toEqual([email]);
  });

  it("waits longer after each failure, a quarter hour at most, and lets another person's turn come", async () => {
    verifyDown = true;
    const put = (id: string, nextAt: number, tries = 0) => repo.table.write([{ put: { PK: FORGET_PK, SK: id, id: `pf-${id}`, email: `${id}@example.com`, tries, nextAt, version: 1 }, guard: { always: true } }]);
    await put("a", Date.now() - 2, 9);
    await put("b", Date.now() - 1);
    await sweep();
    expect(Number((await repo.table.get(FORGET_PK, "a"))!.nextAt)).toBe(Date.now() + 15 * 60_000);
    verifyDown = false;
    expect(await sweep()).toEqual({ forgotten: 1 });
    expect(forgot).toEqual(["b@example.com"]);
  });

  it("keeps a newer sign-out's ask when an older one finishes", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    verifyDown = true;
    await phone.send("POST", "/me/security/signout-all", "s1", {});
    later(61_000);
    const first = (await owed())[0]!;
    // While the retry is in flight the person signs out again, and that try fails
    const slow: PassService = { ...passes, forget: async () => {
      await phone.signIn("s2");
      await phone.send("POST", "/me/security/signout-all", "s2", {});
    } };
    await sweepPassForgets({ repo, d: { pass: slow } });
    expect(await owed()).toHaveLength(1);
    expect((await owed())[0]!.id).not.toBe(first.id);
  });
});

describe("passkeys 1NEON knows", () => {
  const passkey = async (session: string, credentialId: string) => {
    passkeyId = credentialId;
    await browser(PHONE).signIn(session);
    passkeyId = undefined;
    return repo.sessionStrong(session, uid);
  };

  it("trusts the ones there at first and the ones added here, not one added at Cognito", async () => {
    directory.passkeys = 1;
    await browser(PHONE).signIn("s1");
    expect(await passkey("s2", "pk-0")).toBe(true);
    directory.passkeys = 2;
    expect(await passkey("s3", "pk-1")).toBe(false);
    // Said plainly, to the person and by email, not a silent loop
    passkeyId = "pk-1";
    const phone = browser(PHONE);
    expect(await (await phone.signIn("s3b")).json()).toEqual({ step: "done", unknownPasskey: true });
    passkeyId = undefined;
    expect(((await (await phone.me("s3b")).json()) as { unknownPasskey?: boolean }).unknownPasskey).toBe(true);
    expect(mailer.sent.some((m) => m.to === email && m.text.includes("didn't add"))).toBe(true);
    await repo.saveSession("s4", uid, true);
    await browser(PHONE).send("POST", "/me/passkey/finish", "s4", { credential: made("pk-mine") });
    expect(await passkey("s5", "pk-mine")).toBe(true);
  });
});

describe("after This wasn't me", () => {
  it("answers a removed passkey in its own words, not as a sign-in to try again", async () => {
    await repo.saveSession("s1", uid, true);
    await browser(PHONE).signIn("s0");
    await browser(PHONE).send("POST", "/me/passkey/finish", "s1", { credential: made("pk-recent") });
    await browser(PC).signIn("s2");
    await browser(PC).send("POST", "/auth/not-me", undefined, { token: token(alerts()[0]!.text) });
    passkeyId = "pk-recent";
    expect(await (await browser(PHONE).signIn("s3")).json()).toEqual({ step: "removed" });
    passkeyId = undefined;
  });
});

describe("what a hold covers", () => {
  it("covers reset, archive, restore, and an invoice being issued, sent, or voided", () => {
    for (const path of ["/orgs/t1/reset", "/orgs/t1/archive", "/archives/t1/2026/restore", "/t/t1/projects/p/invoices/i/issue", "/t/t1/projects/p/invoices/i/sent", "/t/t1/projects/p/invoices/i/void"]) {
      expect(heldChange("POST", `/1NEON/api${path}`), path).toBe(true);
    }
    expect(heldChange("GET", "/1NEON/api/archives")).toBe(false);
  });
});

describe("sensitive steps once a passkey exists", () => {
  const sign = async (phone: ReturnType<typeof browser>, session: string) => {
    const tid = (await repo.membershipsOf(uid))[0]!.tenantId;
    return errorOf(await phone.send("POST", `/t/${tid}/agreement/sign`, session, {}));
  };

  it("takes the passkey, not an emailed code", async () => {
    directory.passkeys = 1;
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await repo.table.write(await repo.freshOps("s1", uid));
    expect(await sign(phone, "s1")).toBe("fresh_auth_required");
    expect(await errorOf(await phone.send("POST", "/me/confirm/email", "s1", {}))).toBe("passkey_only");
    expect(((await (await phone.me("s1")).json()) as { passkeyOnly?: boolean }).passkeyOnly).toBe(true);
    passkeyId = "pk-0";
    await phone.signIn("s2");
    passkeyId = undefined;
    expect(await sign(phone, "s2")).not.toBe("fresh_auth_required");
  });

  it("keeps the emailed code for people without one", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    await repo.table.write(await repo.freshOps("s1", uid));
    expect(await sign(phone, "s1")).not.toBe("fresh_auth_required");
  });

  it("stops asking once the passkey is removed here", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const floorAt = new Date("2026-12-26T20:00:00.000Z");
    vi.setSystemTime(floorAt);
    try {
      directory.passkeys = 1;
      const phone = browser(PHONE);
      await phone.signIn("s1");
      await repo.saveSession("s1", uid, true);
      expect((await phone.send("DELETE", "/me/passkeys/pk-0", "s1")).status).toBe(200);
      const floor = await repo.table.get(keys.assurance(uid).PK, keys.assurance(uid).SK);
      expect(floor?.notBefore).toBe(floorAt.toISOString());

      // A fresh proof must be later than the factor-change floor, even when the request finishes in one clock tick
      vi.setSystemTime(new Date(floorAt.getTime() + 1));
      await repo.table.write(await repo.freshOps("s1", uid));
      const session = await repo.table.get(keys.session("s1").PK, "META");
      expect(session?.freshAt).toBe(new Date(floorAt.getTime() + 1).toISOString());
      expect(await sign(phone, "s1")).not.toBe("fresh_auth_required");
    } finally {
      vi.useRealTimers();
    }
  });
});


describe("the organization's sign-in notice", () => {
  const heard = async () => {
    let n = 0;
    for (const m of await repo.membershipsOf(uid)) n += (await repo.listAudit(m.tenantId, 200)).filter((a) => a.action === "member.signedin" && a.actorId === uid).length;
    return n;
  };

  it("follows a real sign-in, and not someone coming back on a session they had", async () => {
    const phone = browser(PHONE);
    const before = await heard();
    await phone.signIn("s1");
    const after = await heard();
    expect(after).toBeGreaterThan(before);
    for (const m of await repo.membershipsOf(uid)) await repo.saveMember({ ...m, lastSeenAt: new Date(Date.now() - 24 * 3600_000).toISOString(), version: m.version + 1 }, { version: m.version });
    expect((await phone.me("s1")).status).toBe(200);
    expect(await heard()).toBe(after);
  });

  it("isn't written when someone signed in confirms with a passkey, and their own record says confirmed", async () => {
    const phone = browser(PHONE);
    await phone.signIn("s1");
    const after = await heard();
    const confirm = (session: string) => phone.send("POST", "/auth/step", session, { op: "answer", kind: "passkey", value: "{}" });
    expect((await confirm("s1")).status).toBe(200);
    expect(await heard()).toBe(after);
    const { activity } = await phone.safety("s1-next");
    expect(activity.filter((a) => a.action === "signin")).toHaveLength(1);
    expect(activity.find((a) => a.action === "confirmed")?.summary).toMatch(/^Confirmed it was you with a passkey on /);
    // A session that has ended is nobody still signed in: this is a sign-in
    await repo.endSession("s1");
    expect((await confirm("s1")).status).toBe(200);
    expect(await heard()).toBeGreaterThan(after);
  });
});
