// apps/api/src/monitoring.ts - Signs short-lived statements that connect a 1NEON session to site visits.


export type MonitoringAction = "status" | "connect" | "turn-off" | "end-session";

export interface MonitoringStatement {
  email: string;
  expiry: number;
  nonce: string;
  allowedByDefault: boolean;
  action: MonitoringAction;
  sessionId?: string;
  explicit?: boolean;
}


/** Only a known US location without a browser signal or saved opt-out gets the default connection */
export function allowedByDefault(country: string | undefined, gpc: boolean, optedOut: boolean) {
  return country?.toUpperCase() === "US" && !gpc && !optedOut;
}


/** Web Crypto keeps the same HMAC statement usable by the in-browser demo engine */
export async function signStatement(statement: MonitoringStatement, secret: string) {
  const payload = base64Url(new TextEncoder().encode(JSON.stringify(statement)));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = base64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))));
  return `${payload}.${signature}`;
}


/** Reject altered, expired, overlong, or malformed tokens before their claims reach the collector */
export async function decodeStatement(token: string, secret: string, now = Date.now()): Promise<MonitoringStatement | undefined> {
  if (!secret || token.length > 4096) return undefined;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return undefined;
  const signed = decodeBase64Url(signature);
  if (!signed || signed.length !== 32) return undefined;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  if (!await crypto.subtle.verify("HMAC", key, signed, new TextEncoder().encode(payload))) return undefined;
  let value: unknown;
  const decoded = decodeBase64Url(payload);
  if (!decoded) return undefined;
  try { value = JSON.parse(new TextDecoder().decode(decoded)); } catch { return undefined; }
  if (!value || typeof value !== "object") return undefined;
  const statement = value as Partial<MonitoringStatement>;
  if (typeof statement.email !== "string" || statement.email.length > 254 || !statement.email.includes("@")) return undefined;
  if (!Number.isSafeInteger(statement.expiry) || statement.expiry! <= now || statement.expiry! > now + 5 * 60_000) return undefined;
  if (typeof statement.nonce !== "string" || !/^[A-Za-z0-9_-]{32,64}$/.test(statement.nonce)) return undefined;
  if (typeof statement.allowedByDefault !== "boolean" || !["status", "connect", "turn-off", "end-session"].includes(String(statement.action))) return undefined;
  if (statement.action === "status" && (typeof statement.sessionId !== "string" || statement.sessionId.length < 8)) return undefined;
  if (statement.action === "connect" && (typeof statement.sessionId !== "string" || statement.sessionId.length < 8 || typeof statement.explicit !== "boolean")) return undefined;
  if (statement.action === "end-session" && (typeof statement.sessionId !== "string" || statement.sessionId.length < 8)) return undefined;
  return statement as MonitoringStatement;
}


/** Creates an unguessable, per-operation statement without accepting identity or region from the page */
export function newMonitoringStatement(input: Omit<MonitoringStatement, "expiry" | "nonce">) {
  const nonce = new Uint8Array(24);
  crypto.getRandomValues(nonce);
  return { ...input, expiry: Date.now() + 5 * 60_000, nonce: base64Url(nonce) } satisfies MonitoringStatement;
}


function base64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}


function decodeBase64Url(value: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) return undefined;
  try {
    const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "="));
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
  } catch { return undefined; }
}
