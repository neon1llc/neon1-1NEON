// apps/web/src/lib/invite.ts - The invite link's ?email=, taken out of the address as the app starts.
// An address in the URL reaches access logs through the Referer header, and anything on the page that
// reads location. index.html holds the referrer to the bare origin until this has run.


// The email moves to this history entry's state, so a reload still fills it in and nothing new is stored
const KEY = "inviteEmail";


/** Move ?email= from the address to the history entry, then send the usual referrer again */
export function takeInviteEmail(win: Pick<Window, "location" | "history" | "document"> = window) {
  const url = new URL(win.location.href);
  const email = url.searchParams.get("email");
  if (email !== null) {
    url.searchParams.delete("email");
    win.history.replaceState({ ...win.history.state, [KEY]: email }, "", url.pathname + url.search + url.hash);
  }
  // Only now that the address is clean: the site's forms read the page a reader came from
  win.document.querySelector('meta[name="referrer"]')?.setAttribute("content", "strict-origin-when-cross-origin");
}


/** The address an invite link carried into this history entry, if any */
export const invitedEmail = (): string | undefined => (window.history.state as { [KEY]?: string } | null)?.[KEY] || undefined;
