// apps/api/src/bright-erased.test.ts - What happens to a shared sign-in account when bright has erased the person.

import { beforeEach, describe, expect, it, vi } from "vitest";
import { Credits, MemoryCreditStore } from "@neon1llc/credits";
import type { Member, User } from "@1neon/domain";
import { SIGNUP_PK } from "./lib/claim-signup.ts";
import { brightErased } from "./lib/bright-erased.ts";
import { MemoryDirectory } from "./local.ts";
import { PURGE_PK } from "./routes/prospects.ts";
import { CognitoDirectory } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { Config } from "./config.ts";

vi.mock("./store/dynamo.ts", async (real) => ({ ...(await real<object>()), DynamoTable: (await import("./store/memory.ts")).MemoryTable }));

const EMAIL = "sam@example.com", SUB = "0b7e9c1a-1111-2222-3333-444455556666";
const cfg = { env: "local", operatorEmails: ["super@neon1.tech"] } as Config;
let repo: Repo;
let directory: MemoryDirectory;

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  repo = new Repo(new MemoryTable());
  directory = new MemoryDirectory();
  account(EMAIL, SUB);
});

/** A sign-in account that bright uses */
function account(email: string, sub: string) {
  directory.users.add(email);
  directory.bright.add(email);
  directory.subjects.set(sub, email);
}
const ask = (sub: unknown = SUB, credits?: Credits) => brightErased({ repo, cfg, d: { directory, credits: credits && { ledger: credits } } as never }, sub);
/** The account is still there, and whether bright's group is */
const left = () => ({ there: directory.users.has(EMAIL), bright: directory.bright.has(EMAIL) });

const ts = "2027-01-01T00:00:00.000Z";
const person = (id: string, email: string) => repo.createUser({ id, email, name: "Sam", title: "", phone: "", operator: false, strongAuth: false, theme: "awake", menu: "default", version: 1, createdAt: ts, updatedAt: ts, updatedBy: id } as User);
const member = (status: Member["status"], more: object = {}) => repo.saveMember({ tenantId: "t1", userId: "u1", email: EMAIL, name: "Sam", status, access: "viewer", version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u1", ...more } as unknown as Member, { create: true });

describe("a person 1NEON holds nothing for", () => {
  it("loses the sign-in account, and asking again finds it missing", async () => {
    expect(await ask()).toEqual({ done: "deleted" });
    expect(left()).toEqual({ there: false, bright: false });
    expect(await ask()).toEqual({ done: "missing" });
  });

  it("answers missing for a subject nobody has", async () => {
    expect(await ask("9999")).toEqual({ done: "missing" });
    expect(left()).toEqual({ there: true, bright: true });
  });

  it("is kept when bright has put them back in its group meanwhile", async () => {
    const leave = directory.leaveGroup.bind(directory);
    directory.leaveGroup = async (name) => { await leave(name); directory.bright.add(name); };
    expect(await ask()).toEqual({ done: "kept", why: "rejoined" });
    expect(left()).toEqual({ there: true, bright: true });
  });

  it("logs the outcome and no address", async () => {
    await ask();
    expect(vi.mocked(console.log).mock.calls.join()).toContain('"done":"deleted"');
    expect(vi.mocked(console.log).mock.calls.join()).not.toContain("@");
  });
});

describe("a person 1NEON knows leaves bright's group and keeps the account", () => {
  const cases: [string, string, () => Promise<unknown>][] = [
    ["the operator", "operator", async () => { account("super@neon1.tech", SUB); }],
    ["a member of a suspended organization", "account", async () => { await person("u1", EMAIL); await member("joined", { suspended: { at: ts, why: "abuse" }, off: { at: ts, by: "op" } }); }],
    ["someone invited who hasn't joined", "account", async () => { await person("u1", EMAIL); await member("invited"); }],
    ["someone known only by this sign-in", "account", async () => { await repo.linkSubject(SUB, "u1"); }],
    ["a sign-up waiting on its code", "signup", () => repo.table.write([{ put: { PK: SIGNUP_PK, SK: EMAIL }, guard: { always: true } }])],
    ["someone a deletion under way names", "deletion", () => repo.table.write([{ put: { PK: PURGE_PK, SK: "t1", inventory: { accounts: [{ uid: "u1", email: EMAIL }] } }, guard: { always: true } }])],
  ];
  for (const [name, why, arrange] of cases) {
    it(name, async () => {
      await arrange();
      const email = directory.subjects.get(SUB)!;
      expect(await ask()).toEqual({ done: "kept", why });
      expect(directory.users.has(email)).toBe(true);
      expect(directory.bright.has(email)).toBe(false);
    });
  }
});

describe("anything unsure keeps the account", () => {
  it("paid AI credit", async () => {
    const ledger = new Credits(new MemoryCreditStore(), { freeMonthly: 0, freePool: 0 });
    await ledger.purchase(SUB, "cs_1", 5_000_000, 0, "card");
    expect(await ask(SUB, ledger)).toEqual({ done: "kept", why: "credit" });
    expect(left()).toEqual({ there: true, bright: true });
  });

  it("another group, and a subject that isn't one", async () => {
    directory.bySubject = async () => ({ username: EMAIL, email: EMAIL, groups: ["bright", "other"] });
    expect(await ask()).toEqual({ done: "kept", why: "group" });
    expect(await ask('x" or "')).toEqual({ done: "kept", why: "invalid" });
    expect(await ask(7)).toEqual({ done: "kept", why: "invalid" });
    expect(left()).toEqual({ there: true, bright: true });
  });

  it("a lookup that fails, which bright asks about again", async () => {
    vi.spyOn(repo, "userIdForSubject").mockRejectedValueOnce(Object.assign(new Error("busy"), { name: "ThrottlingException" }));
    expect(await ask()).toEqual({ done: "kept", why: "error" });
    expect(left()).toEqual({ there: true, bright: true });
    expect(await ask()).toEqual({ done: "deleted" });
  });
});

it("asks Cognito by subject, and takes a missing account as out of the group", async () => {
  const sent: { name: string; input: Record<string, unknown> }[] = [], d = new CognitoDirectory("pool");
  Object.assign(d, { idp: { send: async (cmd: { input: Record<string, unknown> }) => {
    sent.push({ name: cmd.constructor.name, input: cmd.input });
    if (cmd.constructor.name === "ListUsersCommand") return { Users: [{ Username: "name-1", Attributes: [{ Name: "email", Value: EMAIL }] }] };
    if (cmd.constructor.name === "AdminRemoveUserFromGroupCommand") throw Object.assign(new Error("gone"), { name: "UserNotFoundException" });
    return { Groups: [{ GroupName: "bright" }] };
  } } });
  expect(await d.bySubject(SUB)).toEqual({ username: "name-1", email: EMAIL, groups: ["bright"] });
  expect(sent[0]!.input.Filter).toBe(`sub = "${SUB}"`);
  await expect(d.leaveGroup("name-1", "bright")).resolves.toBeUndefined();
});

it("is all that its own function does, and the API's takes no such event", async () => {
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  for (const [k, v] of Object.entries({ APP_ENV: "dev", TABLE_NAME: "t", USER_POOL_ID: "us-east-1_test", USER_POOL_CLIENT_ID: "c", AUTH_DOMAIN: "a.example", MAIL_FROM: "a@neon1.tech", DOCS_BUCKET: "d", AWS_REGION: "us-east-1" })) vi.stubEnv(k, v);
  const asked = vi.spyOn(CognitoDirectory.prototype, "bySubject").mockResolvedValue(undefined);
  const { erased, handler } = await import("./handlers/api.ts");
  expect(await erased({ source: "bright-erased", sub: SUB })).toEqual({ done: "missing" });
  expect(asked).toHaveBeenCalledExactlyOnceWith(SUB);
  const others = [null, {}, { source: "bright-erased" }, { source: "bright-erased", sub: 7 }, { source: "bright-erased", sub: SUB, op: "open" }, { source: "neon1-inspect", op: "open" }, { source: "1neon-job", id: "j" }, { source: "aws.events" }, { version: "2.0", rawPath: "/1NEON/api/health" }];
  for (const event of others) await expect(erased(event as never)).rejects.toThrow("bad bright-erased event");
  await Promise.resolve(handler({ source: "bright-erased", sub: SUB } as never, {} as never)).catch(() => undefined);
  expect(asked).toHaveBeenCalledTimes(1);
});
