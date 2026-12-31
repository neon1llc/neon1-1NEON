// apps/api/src/offline/faults.ts - Fault injection: makes the stand-ins misbehave on purpose: slow, failing, refusing a save, losing an
// answer, or never answering. A seed decides which calls, so the same steps meet the same faults again.


import { AsyncLocalStorage } from "node:async_hooks";
import { createHash } from "node:crypto";
import { StoreBusyError } from "../store/types.ts";


/** What can go wrong with a call, tried in this order */
export const KINDS = ["hang", "lost", "refuse", "fail", "slow"] as const;
export type Kind = (typeof KINDS)[number];

/** The outside services, and the calls of each that change something: only those can be refused or lost */
const CHANGES = {
  table: ["write", "increment"],
  files: ["put", "remove", "removeMany", "upload"],
  mail: ["send"],
  texts: ["send"],
  payments: ["checkout", "closePage", "setup", "charge", "capture", "release", "detach"],
  credit: ["create"],
  signin: ["call", "endpoint", "ensureUser", "removeUser", "finishPasskey", "removePasskey", "dropTotp", "signOut"],
  records: ["put"],
} as const;
const READS = {
  table: ["get", "batchGet", "query", "queryPage", "queryIndex", "rev"],
  files: ["putUrl", "getUrl", "inspect", "scan", "get", "download"],
  payments: ["pages", "metadataOf", "recent", "saved", "lookup"],
  credit: ["read", "ofIntent", "paid", "refunds"],
  signin: ["factors", "startPasskey", "listPasskeys"],
} as const;
export type Service = keyof typeof CHANGES;
export const SERVICES = Object.keys(CHANGES) as Service[];

export interface Plan {
  /** Any number: another one gives other faults */
  seed: number;
  /** How often each kind happens, from 0 (never) to 1 (every call) */
  rates: Partial<Record<Kind, number>>;
  /** Only these services; all of them when empty */
  only: Service[];
  /** The longest a slow call takes */
  slowMs: number;
  /** How long a call that never answers is held before its client gives up. The API's own limit is 28 seconds */
  hangMs: number;
}

/** One fault, as it happened: enough to find the same call again */
export interface Fault { at: string; call: string; kind: Kind }

export const CALM: Plan = { seed: 1, rates: {}, only: [], slowMs: 3000, hangMs: 28_000 };


/** Read a plan from "seed=7,slow=0.2,fail=0.05,only=table+mail,slowMs=800" */
export function readPlan(text: string): Plan {
  const plan: Plan = { ...CALM, rates: {}, only: [] };
  for (const part of text.split(",").map((s) => s.trim()).filter(Boolean)) {
    const [name, value = ""] = part.split("=") as [string, string?];
    const n = Number(value);
    if (name === "only") {
      plan.only = value.split("+") as Service[];
      const odd = plan.only.filter((s) => !SERVICES.includes(s));
      if (odd.length) throw new Error(`no service called ${odd.join(", ")}. There are: ${SERVICES.join(", ")}`);
    } else if (value === "" || !Number.isFinite(n) || n < 0) throw new Error(`${name} needs a number`);
    else if (name === "seed" || name === "slowMs" || name === "hangMs") plan[name] = n;
    else if ((KINDS as readonly string[]).includes(name) && n <= 1) plan.rates[name as Kind] = n;
    else throw new Error(`can't read "${part}". Use seed, ${KINDS.join(", ")} (0 to 1), only, slowMs, and hangMs`);
  }
  return plan;
}


/** What each service throws when it is broken, by the names 1NEON's own code looks for */
function failure(service: Service, kind: "fail" | "refuse" | "lost" | "hang") {
  const named = (name: string, message: string, status = 500) => Object.assign(new Error(message), { name, $metadata: { httpStatusCode: status } });
  if (kind === "hang" || kind === "lost") return named("TimeoutError", `offline: ${service} never answered`);
  if (service === "table") return kind === "refuse" ? new StoreBusyError("TransactionConflict") : named("InternalServerError", "offline: DynamoDB failed");
  if (service === "mail" || service === "texts") return kind === "refuse" ? named("TooManyRequestsException", "offline: sending too fast", 429) : named("InternalFailure", `offline: ${service} failed`);
  if (service === "files" || service === "records") return kind === "refuse" ? named("SlowDown", "offline: S3 is busy", 503) : named("InternalError", "offline: S3 failed");
  if (service === "signin") return kind === "refuse" ? named("TooManyRequestsException", "offline: Cognito is busy", 400) : named("InternalErrorException", "offline: Cognito failed");
  return named("StripeError", kind === "refuse" ? "offline: Stripe is busy" : "offline: Stripe failed");
}

// A call by its shape, not its IDs: those are new in every run, and the same step must meet the same fault
const shapeOf = (args: unknown[]) => args.filter((a) => typeof a === "string").join(" ").replace(/\b(?:[a-z]{1,2}_?)?01[a-z0-9]{12,}\b/g, "ID").replace(/[0-9a-f]{8}-[0-9a-f-]{27}|[A-Za-z0-9_-]{32,}/g, "ID").replace(/\d+/g, "9").slice(0, 80);
const keysOf = (args: unknown[]) => (Array.isArray(args[0]) ? (args[0] as Record<string, { PK: string; SK: string } | undefined>[]).map((o) => { const k = o.put ?? o.delete ?? o.check; return `${k?.PK} ${k?.SK}`; }) : args);

/** Wait, unless the caller gives up first */
const wait = (ms: number, signal?: AbortSignal) => new Promise<void>((done, stop) => {
  const t = setTimeout(done, ms);
  signal?.addEventListener("abort", () => { clearTimeout(t); stop(signal.reason as Error); }, { once: true });
});


export class FaultInjection {
  plan: Plan = CALM;
  injected: Fault[] = [];
  private nth = new Map<string, number>();
  private calm = new AsyncLocalStorage<true>();

  /** Do this with nothing going wrong, such as signing someone in for a test */
  without<T>(f: () => Promise<T>): Promise<T> { return this.calm.run(true, f); }

  /** Start again under a plan: the count of calls goes back to zero, so the seed's choices repeat */
  set(plan: Plan) {
    this.plan = plan;
    this.injected = [];
    this.nth.clear();
  }

  private pick(service: Service, method: string, changes: boolean, args: unknown[]): { kind: Kind; call: string; share: number } | undefined {
    const { seed, rates, only } = this.plan;
    if (this.calm.getStore() || !Object.values(rates).some(Boolean) || (only.length && !only.includes(service))) return undefined;
    const shape = `${service}.${method} ${shapeOf(keysOf(args))}`;
    const n = (this.nth.get(shape) ?? 0) + 1;
    this.nth.set(shape, n);
    const call = `${shape} #${n}`;
    // Two even numbers from 0 to 1 out of the seed and the call: which fault, and how slow
    const hash = createHash("sha256").update(`${seed} ${call}`).digest();
    let chance = hash.readUInt32BE(0) / 2 ** 32;
    for (const kind of KINDS) {
      if ((kind === "refuse" || kind === "lost") && !changes) continue;
      if (chance < (rates[kind] ?? 0)) return { kind, call, share: hash.readUInt32BE(4) / 2 ** 32 };
      chance -= rates[kind] ?? 0;
    }
    return undefined;
  }

  /** Make one call, with whatever this plan has in store for it */
  async run<T>(service: Service, method: string, args: unknown[], go: () => Promise<T>): Promise<T> {
    const changes = (CHANGES[service] as readonly string[]).includes(method);
    const met = this.pick(service, method, changes, args);
    if (!met) return go();
    this.injected.push({ at: new Date().toISOString(), call: met.call, kind: met.kind });
    const signal = args.find((a) => a instanceof AbortSignal);
    switch (met.kind) {
      case "slow": await wait(50 + met.share * this.plan.slowMs, signal); return go();
      case "hang": await wait(this.plan.hangMs, signal); throw failure(service, "hang");
      case "lost": {
        const answer = await go();
        // AWS's client sends a table write again when no answer comes. A transaction carries a token that makes the second
        // one harmless; a single write has none, so it can meet its own first copy
        if (service === "table") return Array.isArray(args[0]) && args[0].length > 1 ? answer : go();
        throw failure(service, "lost");
      }
      default: throw failure(service, met.kind);
    }
  }

  /** The same service, with its calls to the outside able to go wrong */
  around<T extends object>(service: Service, target: T): T {
    const outside = new Set<string>([...CHANGES[service], ...((READS as Partial<Record<Service, readonly string[]>>)[service] ?? [])]);
    return new Proxy(target, {
      get: (t, name) => {
        const value = Reflect.get(t, name, t) as unknown;
        if (typeof value !== "function") return value;
        if (typeof name !== "string" || !outside.has(name)) return value.bind(t) as unknown;
        return (...args: unknown[]) => this.run(service, name, args, () => value.apply(t, args) as Promise<unknown>);
      },
    });
  }
}
