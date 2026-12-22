// packages/domain/src/secrets.ts - Spot passwords, keys, and tokens typed into shared text.
//
// A password, key, or token typed into an item or a comment is readable by everyone in the organization and
// lands in the export. This spots the obvious shapes so the screen can say so; it is a hint, never a block.


// Shapes of a typed secret: a labeled value, then well-known key and token formats
const SHAPES: RegExp[] = [
  /\b(password|passwd|pwd|passcode|secret|api[_ -]?key|token)\s*[:=]\s*\S{4,}/i,
  /\bAKIA[0-9A-Z]{16}\b/, // AWS access key ID
  /\b(sk|rk|pk)_(live|test)_[0-9a-zA-Z]{10,}\b/, // Stripe keys
  /\bgh[pousr]_[0-9A-Za-z]{30,}\b/, // GitHub tokens
  /\bxox[abpr]-[0-9A-Za-z-]{10,}\b/, // Slack tokens
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
];

/** True when the text looks like it holds a password, key, or token */
export const looksSecret = (text: string) => SHAPES.some((re) => re.test(text));

/** What to say beside a field that looks like it holds one */
export const SECRET_HINT = "This looks like a password or key. Everyone in the organization can read it, so share it in a password manager instead.";
