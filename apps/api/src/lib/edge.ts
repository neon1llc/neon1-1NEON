// lib/edge.ts - What the API trusts about the network: that a request came through CloudFront, and the
// visitor's address CloudFront saw. Both rest on headers a caller can't set once the origin lock is on.

import type { Context } from "hono";
import type { Config } from "../config.ts";
import { keyedHash } from "./hash.ts";


/** The visitor's address as CloudFront reports it ("address:port", IPv6 without brackets), port dropped.
 * CloudFront always sets this header itself (neon1-aws-core's 1NEON origin request policy), and
 * with the origin lock on nothing reaches the API except through CloudFront, so a caller can't choose it.
 * The forwarded-for fallback covers only the release before the policy is live */
export function viewerIp(c: Context): string {
  const viewer = c.req.header("cloudfront-viewer-address")?.trim();
  if (viewer) return viewer.includes(":") ? viewer.slice(0, viewer.lastIndexOf(":")) : viewer;
  return c.req.header("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}


/** Who to count a sender as: an IPv4 address, or an IPv6 /64, since one home connection holds a whole /64.
 * Only for limits; records keep the address itself. The same rule as neon1-verify's src/keys.mjs */
export function network(ip: string): string {
  const s = ip.trim().toLowerCase().split("%")[0]!;
  if (!s.includes(":")) return s || "unknown";
  const hex = s.replace(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/, (_, a, b, c, d) => `${((+a << 8) | +b).toString(16)}:${((+c << 8) | +d).toString(16)}`);
  const [head, tail] = hex.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const all = tail === undefined ? left : [...left, ...Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  const g = all.map((x) => parseInt(x, 16) || 0);
  if (g.slice(0, 5).every((n) => n === 0) && g[5] === 0xffff) return [g[6]! >> 8, g[6]! & 255, g[7]! >> 8, g[7]! & 255].join(".");
  return g.slice(0, 4).map((n) => n.toString(16)).join(":");
}


/** Whether CloudFront named the visitor's address itself. The forwarded-for fallback is the caller's to write, which is
 * fine for counting toward a limit and not for deciding what someone is offered */
export const viewerSeen = (c: Context) => Boolean(c.req.header("cloudfront-viewer-address")?.trim());


/** Where a request came from, hashed: its network. What every public form and limit counts by */
export const senderOf = async (c: Context, cfg: Pick<Config, "sessionKey">) => keyedHash(network(viewerIp(c)), cfg.sessionKey);


/** Constant-time comparison of the edge secret CloudFront adds with the one this function holds */
export function fromEdge(got: string | undefined, want: string | undefined): boolean {
  if (!want || !got) return false;
  const a = new TextEncoder().encode(got);
  const b = new TextEncoder().encode(want);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}


// When this copy last said that CloudFront still sends the last origin secret
let saidLast = 0;
const SAY_EVERY_MS = 10 * 60 * 1000;

/** Whether a request came through CloudFront: it carries the origin secret, or the one before it while that still counts */
export async function throughEdge(got: string | undefined, cfg: Pick<Config, "originSecret" | "originBefore">): Promise<boolean> {
  if (fromEdge(got, cfg.originSecret)) return true;
  const last = cfg.originBefore;
  if (!last || Date.now() >= last.until) return false;
  await last.again?.();
  if (!fromEdge(got, last.secret)) return false;
  // Loud, because every visitor is refused once the day is over: the edge stack has to be applied before then
  if (Date.now() - saidLast >= SAY_EVERY_MS) {
    saidLast = Date.now();
    console.error(JSON.stringify({ level: "error", message: "CloudFront still sends the last origin secret; apply the edge stack before it stops counting", until: new Date(last.until).toISOString() }));
  }
  return true;
}
