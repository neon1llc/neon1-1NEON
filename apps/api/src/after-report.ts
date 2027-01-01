// apps/api/src/after-report.ts - What else ends with a sign-out everywhere or "This wasn't me": what was added at Cognito
// (the after-report function), and what bright holds open for the same account (neon1-bright apps/api/src/reported.ts).

import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";
import type { Config } from "./config.ts";
import type { CleanAccount } from "./lib/clean-account.ts";

/** Each throws unless the other side says it is done, so nobody is told an account is shut when it may not be */
export interface AfterReport {
  clean(account: CleanAccount): Promise<void>;
  /** `subs` are the account's ids at Cognito. `reported` also ends what was lately made in the person's name */
  endInBright(subs: string[], reported: boolean): Promise<void>;
}

export class LambdaAfterReport implements AfterReport {
  constructor(private cleaner: string | undefined, private bright: string | undefined, private client: Pick<LambdaClient, "send"> = new LambdaClient({})) {}

  private async run(what: string, fn: string | undefined, input: unknown, ms: number) {
    // An environment that doesn't have it yet: say so loudly, and let the rest of the report go through
    if (!fn) return console.error(JSON.stringify({ level: "error", message: `${what} isn't set up here` }));
    const r = await this.client.send(new InvokeCommand({ FunctionName: fn, Payload: new TextEncoder().encode(JSON.stringify(input)) }), { abortSignal: AbortSignal.timeout(ms) });
    const answer = r.FunctionError ? undefined : (JSON.parse(new TextDecoder().decode(r.Payload)) as { done?: boolean } | null);
    if (answer?.done !== true) throw Object.assign(new Error(`${what} didn't finish`), { name: "AfterReportError" });
  }

  clean(account: CleanAccount) {
    return this.run("cleaning an account", this.cleaner, account, 12_000);
  }
  async endInBright(subs: string[], reported: boolean) {
    if (subs.length) await this.run("signing out of bright", this.bright, { source: "1neon-ended", subs, reported }, 8_000);
  }
}

export const afterReport = (cfg: Pick<Config, "cleanFunction" | "brightFunction">) => new LambdaAfterReport(cfg.cleanFunction, cfg.brightFunction);
