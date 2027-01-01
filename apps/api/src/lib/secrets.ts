// apps/api/src/lib/secrets.ts - Reads the API's own secrets from Parameter Store when a function starts, so its settings
// name them and never hold them.


import type { Config } from "../config.ts";

/** One parameter as Parameter Store returns it */
export interface Stored { Name?: string; Value?: string; Version?: number; LastModifiedDate?: Date }
/** Reads parameters by name, decrypted; one that doesn't exist is left out */
export type ReadParameters = (names: string[]) => Promise<Stored[]>;

/** After the origin secret is replaced, how long the one before it still counts: time for CloudFront to start sending the new one */
export const ORIGIN_OVERLAP_MS = 24 * 3600 * 1000;


/**
 * The settings with their secrets filled in. A secret that is named and can't be read stops the function from starting,
 * and Lambda tries again: running without one would refuse every visitor, or leave a session that can't be ended
 */
export async function withSecrets(cfg: Config, read: ReadParameters): Promise<Config> {
  const { originSecretParam, sessionKeyParam, phoneHoldKeyParam } = cfg;
  const names = [originSecretParam, sessionKeyParam, phoneHoldKeyParam].filter((n): n is string => Boolean(n));
  if (!names.length) return cfg;
  const stored = await read(names);
  const get = (name: string | undefined) => {
    if (!name) return undefined;
    const found = stored.find((p) => p.Name === name);
    if (!found?.Value || found.Value.length < 32) throw new Error(`Secret missing or too short: ${name}`);
    return found;
  };
  const origin = get(originSecretParam);
  return {
    ...cfg,
    originSecret: origin?.Value ?? cfg.originSecret,
    originBefore: origin && (await before(origin, read)),
    sessionKey: get(sessionKeyParam)?.Value,
    phoneHoldKey: get(phoneHoldKeyParam)?.Value ?? cfg.phoneHoldKey,
  };
}


/** The origin secret's last value, while it still counts. Failing to read it only shortens the overlap */
async function before(now: Stored, read: ReadParameters): Promise<Config["originBefore"]> {
  const until = (now.LastModifiedDate?.getTime() ?? 0) + ORIGIN_OVERLAP_MS;
  if (!now.Version || now.Version < 2 || until <= Date.now()) return undefined;
  try {
    const [old] = await read([`${now.Name}:${now.Version - 1}`]);
    return old?.Value ? { secret: old.Value, until } : undefined;
  } catch (error) {
    console.error(JSON.stringify({ level: "error", message: "last origin secret unreadable; only the new one counts", error: (error as Error).name || "Error" }));
    return undefined;
  }
}
