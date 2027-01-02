// apps/api/src/lib/secrets.ts - Reads the API's own secrets from Parameter Store when a function starts, so its settings
// name them and never hold them.


import type { Config } from "../config.ts";
import { UNREAD, untilRead, type Unread } from "./reread.ts";

/** One parameter as Parameter Store returns it */
export interface Stored { Name?: string; Value?: string; Version?: number; LastModifiedDate?: Date }
/** Reads parameters by name, decrypted; one that doesn't exist is left out */
type ReadParameters = (names: string[]) => Promise<Stored[]>;

/** After the origin secret is replaced, how long the one before it still counts: time for CloudFront to start sending the new one */
export const ORIGIN_OVERLAP_MS = 24 * 3600 * 1000;
// How often a copy that couldn't read the last origin secret tries again, while requests still arrive without the new one
const AGAIN_MS = 30_000;
const MIN_LENGTH = 32;


/**
 * The settings with their secrets filled in. Without the origin secret every visitor would be refused, so one that is
 * named and can't be read stops the function from starting, and Lambda tries again. So does a read that fails outright
 * (no permission, Parameter Store down), since they are read together. The session key or held-number key that is missing or
 * cut short is logged and done without: sessions are then sealed and signed as they were before they had a key, a
 * deleted account's number isn't held, and deleting a free account with a number waits (routes/prospects.ts). The second
 * sign-in client's secret stops the start only once new sign-ins use it (lib/signin-clients.ts)
 */
export async function withSecrets(cfg: Config, read: ReadParameters): Promise<Config> {
  const { originSecretParam, sessionKeyParam, phoneHoldKeyParam, signinSecretParam } = cfg;
  const names = [originSecretParam, sessionKeyParam, phoneHoldKeyParam, signinSecretParam].filter((n): n is string => Boolean(n));
  if (!names.length) return cfg;
  const stored = await read(names);
  const get = (name: string | undefined) => {
    const found = name ? stored.find((p) => p.Name === name) : undefined;
    return found?.Value && found.Value.length >= MIN_LENGTH ? found : undefined;
  };
  const optional = (name: string | undefined) => {
    const found = get(name);
    if (name && !found) console.error(JSON.stringify({ level: "error", message: "secret missing or too short; carrying on without it", name }));
    return found?.Value;
  };
  const origin = get(originSecretParam);
  if (originSecretParam && !origin) throw new Error(`Secret missing or too short: ${originSecretParam}`);
  const signin = cfg.signinNew ? get(signinSecretParam)?.Value : optional(signinSecretParam);
  if (cfg.signinNew && !signin) throw new Error(`Secret missing or too short: ${signinSecretParam ?? "SIGNIN_SECRET_PARAM"}`);
  return {
    ...cfg,
    signinSecret: signin,
    originSecret: origin?.Value ?? cfg.originSecret,
    originBefore: origin && (await before(origin, read)),
    sessionKey: optional(sessionKeyParam),
    phoneHoldKey: optional(phoneHoldKeyParam) ?? cfg.phoneHoldKey,
  };
}


/**
 * The origin secret's last value, while it still counts. A copy that can't read it now reads again when a request
 * arrives without the new secret: left unread, that copy would refuse everyone until CloudFront sends the new one
 */
async function before(now: Stored, read: ReadParameters): Promise<Config["originBefore"]> {
  const until = (now.LastModifiedDate?.getTime() ?? 0) + ORIGIN_OVERLAP_MS;
  const version = now.Version ?? 0;
  if (version < 2 || until <= Date.now()) return undefined;
  // undefined when there is no such version: nothing to wait for
  const last = async () => (await read([`${now.Name}:${version - 1}`]))[0]?.Value;
  const unreadable = (error: unknown): Unread => {
    console.error(JSON.stringify({ level: "error", message: "last origin secret unreadable; only the new one counts until it is read", error: (error as Error).name || "Error" }));
    return UNREAD;
  };
  const first: string | undefined | Unread = await last().catch(unreadable);
  const held: NonNullable<Config["originBefore"]> = { secret: first === UNREAD ? undefined : first, until };
  if (first === UNREAD) held.again = untilRead<string | undefined>(UNREAD, () => last().catch(unreadable), (secret) => { held.secret = secret; }, { every: AGAIN_MS });
  return held.secret || held.again ? held : undefined;
}
