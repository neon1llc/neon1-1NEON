// apps/web/src/lib/signin.ts - The sign-in step in progress, kept in sessionStorage so a reload
// (iOS Safari often reloads a tab after a trip to the mail app) returns to the code step. The
// server keeps Cognito's session in an HttpOnly cookie for five minutes, so a restored step can
// still be answered. The code itself is never stored.


// Where the step is kept, and how long it stays answerable
export const SIGNIN_KEY = "1neon.signin";
export const SIGNIN_TTL = 5 * 60 * 1000;
// How long after that the page still says what became of it
const SAID_FOR = 60 * 60 * 1000;


/** A step worth coming back to, with when it was saved */
interface SavedStep {
  email: string;
  step: "choose" | "code" | "totp";
  methods?: ("code" | "passkey")[];
  at: number;
}


// The storage calls used here; sessionStorage in the app, a stand-in in tests
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;


/** Remember the step; storage errors (private browsing, a full quota) just mean no restore */
export function saveStep(store: Store | undefined, s: Omit<SavedStep, "at">, now = Date.now()) {
  const saved: SavedStep = { email: s.email, step: s.step, methods: s.methods, at: now };
  try {
    store?.setItem(SIGNIN_KEY, JSON.stringify(saved));
  } catch {
    // Nothing to restore later
  }
}


/** The saved step if it's well formed and its age is in range */
function readStep(store: Store | undefined, now: number, from: number, to: number): SavedStep | undefined {
  try {
    const raw = store?.getItem(SIGNIN_KEY);
    if (!raw) return undefined;
    const s = JSON.parse(raw) as Partial<SavedStep>, { email, step, at } = s;
    if (typeof at !== "number" || now - at < from || now - at >= to || typeof email !== "string" || !email || (step !== "choose" && step !== "code" && step !== "totp")) return undefined;
    return { email, step, methods: Array.isArray(s.methods) ? s.methods : undefined, at };
  } catch {
    // Unreadable or unavailable: start from the email
    return undefined;
  }
}


/** The saved step if it's under five minutes old. One that ran out stays for ranOut; anything else is cleared */
export function loadStep(store: Store | undefined, now = Date.now()): SavedStep | undefined {
  const step = readStep(store, now, 0, SIGNIN_TTL);
  if (!step && !ranOut(store, now)) clearStep(store);
  return step;
}


/** The email of a step that ran out within the last hour, so the page can say why it starts again */
export const ranOut = (store: Store | undefined, now = Date.now()) => readStep(store, now, SIGNIN_TTL, SAID_FOR)?.email;


/** Forget the step: after success, a failure, or "Use a different email" */
export function clearStep(store: Store | undefined) {
  try {
    store?.removeItem(SIGNIN_KEY);
  } catch {
    // Already unavailable
  }
}


/** Digits only, at most eight, so a pasted "1234 5678" or "1234-5678" works */
export function cleanCode(value: string) {
  return value.replace(/\D/g, "").slice(0, 8);
}


/** sessionStorage, or nothing where reading it throws */
export function session(): Store | undefined {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}


// The passkey signed in, but 1NEON never saw it being added
export const UNKNOWN_PASSKEY = "1NEON doesn't recognize that passkey. Use another one or a code, or email security@neon1.tech.";
