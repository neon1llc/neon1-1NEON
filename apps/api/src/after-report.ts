// apps/api/src/after-report.ts - What else ends with a sign-out everywhere or "This wasn't me": what was added at Cognito
// (the after-report function), and what bright holds open for the same account (neon1-bright apps/api/src/reported.ts).

import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";
import type { Config } from "./config.ts";
import type { CleanAccount, Cleaned } from "./lib/clean-account.ts";
import { withLimits } from "./lib/limits.ts";

/** Each throws unless the other side says it is done, so nobody is told an account is shut when it may not be.
 * `subs` are the account's ids at Cognito */
export interface AfterReport {
  clean(account: CleanAccount): Promise<Pick<Cleaned, "subs" | "kept" | "later">>;
  /** `reported` also ends what was lately made in the person's name, and from then on bright takes only `passkeys`, and those
   * trusted after `at`, when that list was drawn up */
  endInBright(subs: string[], reported: boolean, at: number, passkeys?: string[]): Promise<void>;
  /** A passkey added or used here after a report, which bright would turn away. `at` is from before it was looked at, so a
   * report made meanwhile stands */
  trustInBright(subs: string[], passkey: string, at: number): Promise<void>;
}

// Together within the 28 seconds the API has (infra/modules/api/functions.tf)
const CLEAN_MS = 10_000, BRIGHT_MS = 7_000;

export class LambdaAfterReport implements AfterReport {
  /** `bright` is "none" in an environment without it. One with no name at all is a mistake, so a report fails there */
  constructor(private cleaner: string | undefined, private bright: string | undefined, private client: Pick<LambdaClient, "send"> = new LambdaClient(withLimits({}, CLEAN_MS))) {}

  private async run<T>(what: string, fn: string | undefined, input: unknown, ms: number) {
    const failed = (why: string) => Object.assign(new Error(`${what} ${why}`), { name: "AfterReportError" });
    if (!fn) throw failed("isn't set up here");
    const r = await this.client.send(new InvokeCommand({ FunctionName: fn, Payload: new TextEncoder().encode(JSON.stringify(input)) }), { abortSignal: AbortSignal.timeout(ms) });
    const answer = r.FunctionError ? undefined : (JSON.parse(new TextDecoder().decode(r.Payload)) as (T & { done?: boolean }) | null);
    if (answer?.done !== true) throw failed("didn't finish");
    return answer;
  }
  private async tell(subs: string[], input: unknown) {
    if (subs.length && this.bright !== "none") await this.run("bright", this.bright, input, BRIGHT_MS);
  }

  clean(account: CleanAccount) {
    return this.run<Cleaned>("cleaning an account", this.cleaner, account, CLEAN_MS);
  }
  endInBright(subs: string[], reported: boolean, at: number, passkeys?: string[]) {
    return this.tell(subs, { source: "1neon-ended", subs, reported, at, passkeys });
  }
  trustInBright(subs: string[], passkey: string, at: number) {
    return this.tell(subs, { source: "1neon-passkey", subs, passkey, at });
  }
}

export const afterReport = (cfg: Pick<Config, "cleanFunction" | "brightFunction">) => new LambdaAfterReport(cfg.cleanFunction, cfg.brightFunction);
