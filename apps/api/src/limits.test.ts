// apps/api/src/limits.test.ts - No call to another service waits without end.


import { readdirSync, readFileSync } from "node:fs";
import { createServer as createHttpServer } from "node:http";
import { createServer, type AddressInfo, type Socket } from "node:net";
import { DynamoDBClient, GetItemCommand } from "@aws-sdk/client-dynamodb";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { afterEach, describe, expect, it, vi } from "vitest";
import { withLimits } from "./lib/limits.ts";
import { StripePayments } from "./payments.ts";

const local = (port: number) => ({ region: "us-east-1", endpoint: `http://127.0.0.1:${port}`, maxAttempts: 2, credentials: { accessKeyId: "test", secretAccessKey: "test" } });

afterEach(() => vi.restoreAllMocks());

describe("the time each service gets to answer", () => {
  it("stops waiting on a service that takes a connection and never answers", async () => {
    // A real client against a real socket: the SDK only warns about a slow request unless told to throw
    const open: Socket[] = [];
    const silent = createServer((socket) => open.push(socket));
    await new Promise<void>((done) => silent.listen(0, "127.0.0.1", done));
    const client = new DynamoDBClient(withLimits(local((silent.address() as AddressInfo).port), 250, 250));
    const failed = await client.send(new GetItemCommand({ TableName: "t", Key: { PK: { S: "a" } } })).then(() => null, (error: Error) => error);
    expect(failed?.name).toBe("TimeoutError");
    // It tried again, as the SDK does, and gave up
    expect(open.length).toBe(2);
    client.destroy();
    for (const socket of open) socket.destroy();
    silent.close();
  }, 10_000);

  it("stops waiting on an answer whose body stops arriving", async () => {
    const stalled = createHttpServer((_req, res) => { res.writeHead(200, { "content-length": "100" }); res.write("some"); });
    await new Promise<void>((done) => stalled.listen(0, "127.0.0.1", done));
    const client = new S3Client({ ...withLimits(local((stalled.address() as AddressInfo).port), 250, 250), forcePathStyle: true });
    const failed = await client.send(new GetObjectCommand({ Bucket: "b", Key: "k" })).then((r) => r.Body!.transformToByteArray()).then(() => null, (error: Error) => error);
    expect(failed).toBeInstanceOf(Error);
    client.destroy();
    stalled.closeAllConnections();
    stalled.close();
  }, 10_000);

  it("is set on every client the API builds", () => {
    const root = new URL(".", import.meta.url);
    const built = (readdirSync(root, { recursive: true }) as string[])
      .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts") && !/^(cases|offline|scripts)\/|^dev-sample\.ts$/.test(f))
      .flatMap((f) => [...readFileSync(new URL(f, root), "utf8").matchAll(/\bnew \w+Client\(.*/g)].map((m) => `${f}: ${m[0]}`));
    expect(built.length).toBeGreaterThan(10);
    // `quick` (lib/signs.ts) and `brief` (handlers/api.ts) carry limits of their own
    expect(built.filter((line) => !/Client\((withLimits\(|quick\(|again \? brief : withLimits\(|\{[^}]*requestHandler: \{ requestTimeout)/.test(line))).toEqual([]);
  });
});

describe("a call to Stripe", () => {
  const pay = new StripePayments("sk_test_made_up", "whsec_made_up");
  const charge = { customer: "cus_1", paymentMethod: "pm_1", kind: "card" as const, amountCents: 100, invoiceNumber: "INV1", description: "d", key: "ap-1-1", metadata: { tenantId: "t", projectId: "p", invoiceId: "1" } };
  // A Stripe that never answers, and a clock that runs out at once
  const silent = () => {
    const waits: (number | undefined)[] = [];
    const real = AbortSignal.timeout.bind(AbortSignal);
    let asked: number | undefined;
    vi.spyOn(AbortSignal, "timeout").mockImplementation((ms) => { asked = ms; return real(5); });
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => new Promise((_done, fail) => {
      waits.push(init.signal ? asked : undefined);
      if (!init.signal) return fail(new Error("no limit"));
      init.signal.addEventListener("abort", () => fail(init.signal!.reason));
    }));
    return waits;
  };
  afterEach(() => vi.unstubAllGlobals());

  it("gives up on a charge with no status, so it reads as unanswered and never as refused", async () => {
    const waits = silent();
    const failed = await pay.charge(charge).then(() => null, (e: Error & { status?: number }) => e);
    expect(failed?.name).toBe("TimeoutError");
    expect(failed?.status).toBeUndefined();
    expect(waits).toEqual([15_000]);
  });

  it("waits for a card hold, which nothing looks up later", async () => {
    const waits = silent();
    await expect(pay.charge({ ...charge, hold: true })).rejects.toThrow("no limit");
    expect(waits).toEqual([undefined]);
  });
});
