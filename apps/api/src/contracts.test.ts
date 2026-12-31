// apps/api/src/contracts.test.ts - What 1NEON and neon1-notify agree on, checked from 1NEON's side. The same files are checked
// against neon1-notify's own code in its repo, so neither side can change the agreement alone (custom-ai tools/contracts.py).
import { LambdaClient } from "@aws-sdk/client-lambda";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import asked from "../contracts/1neon-notify.json" with { type: "json" };
import handed from "../contracts/notify-1neon.json" with { type: "json" };
import { alertNeon1, type Alert, type AlertSender } from "./lib/alert.ts";
import { replyAddress, sign } from "./lib/reply.ts";
import { mailReply, type MailReply } from "./mail-reply.ts";
import { noticeSuspension } from "./routes/suspensions.ts";
import { seed } from "./seed.ts";
import { LambdaNotifier, MemoryMailer, type NotifyRequest } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { keys, Repo } from "./store/repo.ts";


type Ask = { name: string; given?: string; request: NotifyRequest; response: unknown };
const asks = asked.asks as Ask[];
const ask = (name: string) => asks.find((a) => a.name === name)!;

// neon1-notify's answer from the contract, with what 1NEON really sent it kept
function service(response: unknown) {
  const sent: NotifyRequest[] = [];
  vi.spyOn(LambdaClient.prototype, "send").mockImplementation((async (c: { input: { Payload: Uint8Array } }) => {
    sent.push(JSON.parse(new TextDecoder().decode(c.input.Payload)));
    return { Payload: new TextEncoder().encode(JSON.stringify(response)) };
  }) as never);
  return { sent, notifier: new LambdaNotifier("notify") };
}
afterEach(() => vi.restoreAllMocks());

// The alert a request in the contract came from
function alertOf({ email, test, ...n }: NotifyRequest): Alert {
  const { to = [], as, attachments, ...mail } = email ?? { subject: "S", text: "T", html: "<p>T</p>" };
  return {
    ...(n as Pick<Alert, "severity" | "title" | "text" | "source">), testRun: Boolean(test), to,
    mail: { ...mail, as: as as AlertSender, ...(attachments ? { attachments: attachments.map((f) => ({ name: f.name, type: f.type, cid: f.cid, bytes: Uint8Array.from(Buffer.from(f.b64, "base64")) })) } : {}) },
  };
}


describe("1NEON asking neon1-notify", () => {
  const MAILED_ANYWAY = ["a failed email is told apart from a failed push", "an address the service won't mail is told, so 1NEON mails it itself"];
  // The two logged without an email are sent by their own code, not through an alert
  const alerts = asks.filter((a) => a.request.email || a.request.test);
  it.each(alerts)("$name", async ({ name, request, response }) => {
    const { sent, notifier } = service(response);
    const mailer = new MemoryMailer();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await alertNeon1({ notifier, mailer }, alertOf(request));
    expect(sent).toEqual([request]);
    // An email the service couldn't send goes straight out; nothing else is mailed twice
    expect(mailer.sent).toHaveLength(MAILED_ANYWAY.includes(name) ? 1 : 0);
  });

  it("a suspension is only logged", async () => {
    const { request, response } = ask("a suspension is only logged");
    const { sent, notifier } = service(response);
    await noticeSuspension({ d: { notifier } }, "suspension-org", request.dedupeKey!);
    expect(sent).toEqual([request]);
  });

  it("knows only the sender names the service knows", () => {
    // Every name an alert may use is in the contract, so the service's own test proves it takes each one
    const every: Record<AlertSender, true> = { alerts: true, reach: true, requests: true, bugs: true, feedback: true };
    expect([...new Set(asks.flatMap((a) => a.request.email?.as ?? []))].sort()).toEqual(Object.keys(every).sort());
  });

  it("signs a project's reply address the way the service checks it", async () => {
    const { secret, domain, token, address } = asked.replyAddress;
    expect(`p.${token}.${await sign(secret, "p", token)}@${domain}`).toBe(address);
  });
});


describe("neon1-notify handing 1NEON an emailed reply", () => {
  const OP = "op@neon1.example";
  const cfg = { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true };
  let repo: Repo, chat: string, token: string;

  beforeEach(async () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    repo = new Repo(new MemoryTable());
    const s = await seed(repo, OP);
    chat = s.acme.id;
    const [project] = await repo.listProjects(chat);
    const member = (await repo.listMembers(chat)).find((m) => m.status === "joined")!;
    const user = (await repo.getUser(member.userId))!;
    await repo.table.write([{ put: { ...(await repo.table.get(keys.user(user.id).PK, "PROFILE"))!, email: "member@harbor.example" }, guard: { always: true } }]);
    token = (await replyAddress(repo, { domain: "reply.example", secret: "s" }, chat, project!.id, user.id)).split(".")[1]!;
  });

  it.each(handed.asks as { name: string; given?: string; request: MailReply; response: unknown }[])("$name", async ({ given, request, response }) => {
    const real = (v?: string) => (v === "<chat>" ? chat : v === "<project reply token>" ? token : v);
    const e = { ...request, tenantId: real(request.tenantId), ref: real(request.ref) };
    const post = () => mailReply({ repo, d: { cfg, repo } as never, cfg }, e);
    if (given) await post();
    expect(await post()).toMatchObject(response as object);
  });
});
