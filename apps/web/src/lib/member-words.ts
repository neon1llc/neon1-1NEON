// apps/web/src/lib/member-words.ts - What People says when someone is brought back: back in, or invited again.


/** Bringing back someone who never accepted invites them again: they aren't in until they say yes, and no email goes
 * out by itself. neon1's own people join without being asked */
export const invitedAgain = (m: { joinedAt?: string; neon1?: boolean }) => !m.joinedAt && !m.neon1;

/** What the dialog and its notice say when someone is brought back */
export function backWords(m: { joinedAt?: string; neon1?: boolean }, who: string, org: string, access?: string) {
  if (!invitedAgain(m)) return { head: `Reactivate ${who}?`, lead: `They get access to ${org} back, at the level you choose.`, yes: "Reactivate", done: `${who} is back, as ${access}` };
  return { head: `Invite ${who} again?`, lead: `They never accepted, so they are invited to ${org} again at the level you choose, and get in once they accept. No email goes out: use Resend to send one.`, yes: "Invite again", done: `${who} is invited again, as ${access}. Use Resend to email them.` };
}
