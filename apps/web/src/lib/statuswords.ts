// apps/web/src/lib/statuswords.ts - What each status is called on screen.


// Every status but a purchase's
export const STATUS_WORDS: Record<string, string> = {
  open: "To do",
  doing: "In progress",
  blocked: "Blocked",
  done: "Done",
  backlog: "Backlog",
  cancelled: "Cancelled",
  draft: "Draft",
  proposed: "Shared for approval",
  declined: "Declined",
  approved: "Approved",
  bought: "Bought",
  returned: "Returned",
  issued: "Issued",
  superseded: "Replaced by a later revision",
};
// A purchase reads as to buy, bought, installed, or returned
const PURCHASE_WORDS: Record<string, string> = { open: "To buy", bought: "Bought", done: "Installed", returned: "Returned" };
/** A status in plain words for its kind */
export const statusWord = (kind: string, s: string) => (kind === "purchase" ? PURCHASE_WORDS[s] : undefined) ?? STATUS_WORDS[s] ?? s;
