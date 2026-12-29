// apps/web/src/lib/stepup.ts - Confirming a session with a passkey, and saying plainly why it did not work.


import { api, HttpError, Unconfirmed } from "./api.ts";
import { passkeyAssertion } from "./portal/passkey.ts";


/** A reason the passkey check could not run or finish, worded for the person */
export class StepUpError extends Error {
  constructor(message: string, readonly kind: "no_passkey" | "other" = "other") {
    super(message);
  }
}

// Said when no saved passkey works here
export const NO_PASSKEY = "No passkey works on this site yet. Add one on your profile, or use a code.";


// The passkey signed in, but 1NEON never saw it being added
export const UNKNOWN_PASSKEY = "1NEON doesn't recognize that passkey. Use another one or a code, or email security@neon1.tech.";


// The browser gives the same answer for a closed prompt and for a key that can't check who holds it, so this covers both
export const PASSKEY_UNUSED = "The passkey wasn't used. Try again when you're ready. It has to ask for your face, fingerprint, or PIN: if yours is a security key with no PIN, set one on it first. If it can't have one, email security@neon1.tech.";
export const PASSKEY_NOT_ADDED = "The passkey wasn't added. It has to ask for your face, fingerprint, or PIN, so set a PIN on a security key first. Then try again.";


/** Confirm with a passkey: a fresh passkey sign-in for the same email, which marks the session strong */
export async function confirmWithPasskey(email: string) {
  const r = await api<{ step: string; options?: unknown }>("/auth/step", { method: "POST", body: { op: "start", email, prefer: "passkey" } });
  if (r.step === "no_passkey") throw new StepUpError(NO_PASSKEY, "no_passkey");
  if (r.step === "failed") throw new StepUpError("The passkey check didn't start. Try again in a minute, or use a code.");
  if (r.step !== "passkey") throw new StepUpError("This account has no passkey yet. Add one on your profile, or use a code.", "no_passkey");
  const credential = await passkeyAssertion(r.options as Parameters<typeof passkeyAssertion>[0]);
  const done = await api<{ step: string; unknownPasskey?: boolean }>("/auth/step", { method: "POST", body: { op: "answer", kind: "passkey", value: credential } });
  if (done.unknownPasskey) throw new StepUpError(UNKNOWN_PASSKEY);
  if (done.step !== "done") throw new StepUpError("The passkey wasn't accepted. Try again, or use a code.");
}


/** What happened, in words: only a request that never got an answer reads as a connection problem */
export function stepUpMessage(e: unknown): string {
  if (e instanceof StepUpError) return e.message;
  if (e instanceof DOMException) return PASSKEY_UNUSED;
  if (e instanceof HttpError) return e.body.message || "1NEON refused that. Try again, or use a code.";
  if (e instanceof Unconfirmed) return "Couldn't confirm whether that finished. Look for the change before trying again.";
  if (e instanceof TypeError) return "Couldn't reach 1NEON. Check your connection and try again.";
  return "That didn't work. Try again, or use a code.";
}
