// apps/web/src/lib/confirm-words.ts - What a refused step says while the "Confirm it's you" dialog asks.


// Both open the "Confirm it's you" dialog as they happen (lib/api.ts), which says the same: a toast leaves them to it (components/ui.tsx)
export const CONFIRM_FIRST = "Confirm it's you first, with a passkey, an authenticator app, or a text code.";
export const CONFIRM_AGAIN = "Confirm it's you, then try again.";
/** Is this what the open "Confirm it's you" dialog already says? */
export const askedAbove = (m: string) => m === CONFIRM_FIRST || m === CONFIRM_AGAIN;
