// apps/api/src/sms.ts - Text message rules: consent is bound to one verified number, every send is
// within per-person and account-wide daily budgets, and notices say what happened and where, with a short
// link, never amounts, message text, reasons, or addresses.


import { sha256Hex, type User } from "@1neon/domain";
import { hex } from "./lib/hash.ts";
import { keys, type Repo } from "./store/repo.ts";
import type { WriteOp } from "./store/types.ts";


// The consent wording version shown on the profile; recorded with each yes
const SMS_POLICY = "2026-11-18";
// A verification code lives ten minutes and allows five tries. A person may ask for three an hour for
// each purpose (proving a number, confirming it's you) at each number, and six an hour in all. The
// limits count sends, not unused codes, so using a code never frees another send
export const CODE_MS = 10 * 60 * 1000;
export const CODE_TRIES = 5;
export const CODES_PER_HOUR = 3;
export const CODES_PER_HOUR_PERSON = 6;
// Daily ceilings: per person for notices, and for every text the account sends (codes included)
const PERSON_DAILY = 10;
const ACCOUNT_DAILY = 200;
// A destination shared across accounts receives at most three texts per hour and six per day
const DESTINATION_HOURLY = 3;
const DESTINATION_DAILY = 6;


/** The keyed identifier a deleted account's number is held as: it matches a number without storing it,
 * and can't be used to send anything. A plain hash would be guessable from the small set of numbers */
export async function phoneDigest(key: string, phone: string) {
  // Web Crypto, so the in-browser demo can run the API too
  const bytes = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", bytes.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(new Uint8Array(await crypto.subtle.sign("HMAC", k, bytes.encode(phone))));
}


/** A phone number as E.164 (+15551234567), or undefined if it doesn't read as a US or full international number */
export function e164(phone: string | undefined) {
  const raw = (phone ?? "").trim();
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+") && digits.length >= 10 && digits.length <= 15) return `+${digits}`;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return undefined;
}


/** Ready for notices: agreed, not opted out, and the verified number is still the profile's number */
export function smsReady(u: User, allowed?: string[]) {
  return Boolean(u.smsConsentAt && u.smsVerifiedAt && u.smsPhone && !u.smsOptedOutAt && u.smsPhone === e164(u.phone) && smsDestinationAllowedByConfig(u.smsPhone, allowed));
}


/** Where texts stand for this person, for the profile to explain */
export function smsState(u: User, available: boolean, allowed?: string[]): "unavailable" | "no_number" | "not_agreed" | "opted_out" | "unverified" | "ready" {
  if (!available) return "unavailable";
  if (!e164(u.phone)) return "no_number";
  if (u.smsOptedOutAt && !u.smsConsentAt) return "opted_out";
  if (!u.smsConsentAt) return "not_agreed";
  return smsReady(u, allowed) ? "ready" : "unverified";
}


/** Keep development messages limited to configured test destinations */
export function smsDestinationAllowedByConfig(to: string | undefined, allowed?: string[]) {
  return allowed === undefined || Boolean(to && allowed.includes(to));
}


/**
 * The profile fields after a save. A changed number clears consent and verification, so nothing is
 * sent to a new number until its holder proves it and agrees; turning texts off clears consent
 */
export function smsAfterSave(u: User, phone: string | undefined, consent: boolean | undefined): Partial<User> {
  const changed = phone !== undefined && e164(phone) !== e164(u.phone);
  const out: Partial<User> = {};
  if (changed) Object.assign(out, { smsConsentAt: undefined, smsPolicy: undefined, smsPendingPhone: undefined, smsPhone: undefined, smsVerifiedAt: undefined, smsFactorAt: undefined });
  if (consent === false) Object.assign(out, { smsConsentAt: undefined, smsPolicy: undefined, smsPendingPhone: undefined, smsPhone: undefined, smsVerifiedAt: undefined, smsFactorAt: undefined });
  if (consent === true && !changed && !u.smsConsentAt) Object.assign(out, { smsConsentAt: new Date().toISOString(), smsPolicy: SMS_POLICY, smsPendingPhone: e164(phone ?? u.phone), smsOptedOutAt: undefined });
  // Agreeing again after a STOP needs a fresh code: the carrier keeps blocking the number until its
  // holder texts START, and the code is what shows they did
  if (consent === true && !u.smsConsentAt && u.smsOptedOutAt) Object.assign(out, { smsPhone: undefined, smsVerifiedAt: undefined });
  return out;
}


/** Text codes count as a second step only while turned on and the verified number can get texts */
export function smsFactorOn(u: User, allowed?: string[]) {
  return Boolean(u.smsFactorAt) && smsReady(u, allowed);
}


/** The text that confirms it's you for admin actions */
export function confirmText(code: string) {
  return `1NEON code to confirm it's you: ${code}. It expires in 10 minutes. If you didn't ask for it, change your sign-in methods at neon1.tech/1NEON/me. Reply STOP to opt out.`;
}


// Room for the event itself, which keeps most texts to two segments
const WHAT_MAX = 110;
const TITLE_MAX = 40;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 3).trimEnd()}...` : s);

/** Plain ASCII, since one character outside the text alphabet halves what a segment holds */
const plain = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014\u00b7]/g, "-").replace(/\u2026/g, "...")
  .normalize("NFKD").replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim();

/** An event's summary as a text may carry it: who, what, and which item, without the amounts, reasons,
 * message text, and addresses that the portal keeps behind sign-in */
export function textSummary(action: string, summary: string, by?: string) {
  const [, key = "", body = summary] = /^([A-Z][A-Z0-9]*-\d+)(?::)? (.*)$/s.exec(plain(summary)) ?? [];
  // Titles are set aside so nothing below cuts inside one
  const titles: string[] = [];
  let what = body.replace(/"([^"]*)"/g, (_, t: string) => `\u0001${titles.push(clip(t, TITLE_MAX)) - 1}\u0001`);
  if (action === "message.created") what = `${by ?? "Someone"} wrote a message`;
  what = what
    .replace(/^(?:the refund of )?\$[\d,.]+ (?:paid )?on (\S+) (?:was refunded on|is being refunded since|was canceled|didn't go through).*$/s, (all, n: string) => (/ refunded (?:on|since) /.test(all) ? `a payment on ${n} ${/ is being refunded /.test(all) ? "is being" : "was"} refunded` : `a refund on ${n} wasn't sent`))
    .replace(/^\$[\d,.]+ recorded on (\S+) as received .*? was reversed.*$/s, "a payment on $1 was reversed")
    .replace(/\$\d+(,\d{3})*(\.\d+)? received on/, "payment received on")
    .replace(/disputed \$\d+(,\d{3})*(\.\d+)? of /, "disputed ")
    .replace(/ (for|of) \$\d+(,\d{3})*(\.\d+)?( of)?/g, (m) => (m.endsWith(" of") ? " on" : ""))
    .replace(/ at \$?[\d,]+(\.\d+)?, nothing up front/, "")
    .replace(/ \([^)]*\)/g, "")
    .replace(/(: |\. |, signed by |, edition |, for |, time: |, cost: |, paid |, \$| to the calendar:).*$/s, (m) => (m.startsWith(" to the calendar") ? " to the calendar" : ""))
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "a new person");
  what = what.replace(/\u0001(\d+)\u0001/g, (_, i: string) => `"${titles[Number(i)]}"`);
  const who = by && !what.includes(plain(by)) ? ` (${plain(by)})` : "";
  return `${key ? `${key}: ` : ""}${clip(what, WHAT_MAX - who.length)}${who}`;
}


/** A notice: the organization, the event, and a short link to it */
export function textNotice(o: { org: string; action: string; summary: string; by?: string; link: string }) {
  return `1NEON, ${clip(plain(o.org), 30)}: ${textSummary(o.action, o.summary, o.by)}. ${o.link.replace(/^https?:\/\//, "")} Reply STOP to opt out.`;
}


/** The code in a short link. It comes from the event, so a retried send carries the same link */
export async function shortCode(id: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`short:${id}`));
  return btoa(String.fromCharCode(...new Uint8Array(digest).slice(0, 6))).replace(/\+/g, "-").replace(/\//g, "_");
}


/** The verification text */
export function codeText(code: string) {
  return `1NEON code: ${code}. It expires in 10 minutes. If you didn't ask for it, ignore this text. Reply STOP to opt out.`;
}


/** Ask the person who owns a newly opted-in number to confirm by replying YES */
export function welcomeText() {
  return "1NEON: Texts are set up. Reply YES to confirm this number. Reply STOP to opt out or HELP for help. Msg & data rates may apply.";
}


/** Explain that the number is confirmed and text-message sign-in checks are a separate setting */
export function confirmedText() {
  return "1NEON: Your number is confirmed. Text notices are on for the kinds you chose. To use texts as a sign-in check, turn on Text message under Profile > Two-step verification.";
}


/**
 * A fresh six-digit code and its hash (only the hash is stored). Web Crypto, not node:crypto, so the
 * browser demo runs the same code; draws above the last whole million are redrawn to stay uniform
 */
export async function newCode(uid: string) {
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0]! >= 4_294_000_000);
  const code = String(buf[0]! % 1_000_000).padStart(6, "0");
  return { code, hash: await hashCode(uid, code) };
}


/** Hash a code with the person's ID, so a stored hash is useless for anyone else */
export async function hashCode(uid: string, code: string) {
  return sha256Hex(`${uid}:${code.replace(/\D/g, "")}`);
}


/** Count one text against the person's and the account's budgets for today; false means over */
export async function smsSendAllowed(repo: Repo, uid: string, to: string, allowed?: string[]) {
  if (!smsDestinationAllowedByConfig(to, allowed)) return false;
  const day = new Date().toISOString().slice(0, 10);
  const expiresAt = Math.floor(Date.now() / 1000) + 8 * 86400;
  const person = await repo.table.increment(`USER#${uid}`, `SMSCOUNT#${day}`, 1, expiresAt);
  if (person > PERSON_DAILY) return false;
  if (!(await accountAllows(repo, day, expiresAt))) return false;
  return smsDestinationAllowed(repo, to);
}


/** Limit all sends to one phone across accounts, including setup and code requests */
async function smsDestinationAllowed(repo: Repo, to: string, allowed?: string[]) {
  if (!smsDestinationAllowedByConfig(to, allowed)) return false;
  const hour = Math.floor(Date.now() / 3_600_000);
  const day = new Date().toISOString().slice(0, 10);
  const ttl = Math.floor(Date.now() / 1000) + 2 * 86400;
  const hourly = await repo.table.increment(`SMSPHONE#${to}`, `HOUR#${hour}`, 1, ttl);
  if (hourly > DESTINATION_HOURLY) return false;
  const daily = await repo.table.increment(`SMSPHONE#${to}`, `DAY#${day}`, 1, ttl);
  return daily <= DESTINATION_DAILY;
}


/** Count one text against the account's daily budget */
async function accountAllows(repo: Repo, day = new Date().toISOString().slice(0, 10), expiresAt = Math.floor(Date.now() / 1000) + 8 * 86400) {
  return (await repo.table.increment("COUNTER", `SMS#${day}`, 1, expiresAt)) <= ACCOUNT_DAILY;
}


/** Ends an account's texts and releases its number, confirmed or still waiting, as if it had never been added */
export async function dropPhone(repo: Repo, user: User) {
  const ops: WriteOp[] = [repo.userOp({ ...user, smsConsentAt: undefined, smsPolicy: undefined, smsPendingPhone: undefined, smsPhone: undefined, smsVerifiedAt: undefined, smsFactorAt: undefined, version: user.version + 1, updatedAt: new Date().toISOString(), updatedBy: user.id }, user.version)];
  for (const phone of new Set([user.smsPhone, user.smsPendingPhone].filter(Boolean) as string[])) {
    const key = keys.smsOwner(phone), owner = await repo.table.get(key.PK, key.SK);
    if (owner?.userId === user.id) ops.push({ delete: key, guard: { version: Number(owner.version) } });
  }
  await repo.table.write(ops);
}


/** The carrier's "this number replied STOP" refusal from AWS End User Messaging */
export function isOptOut(e: unknown) {
  const err = e as { name?: string; Reason?: string; message?: string };
  return err?.Reason === "DESTINATION_PHONE_NUMBER_OPTED_OUT" || /opted.?out/i.test(String(err?.message ?? ""));
}
