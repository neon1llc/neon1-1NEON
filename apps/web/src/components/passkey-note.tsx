// apps/web/src/components/passkey-note.tsx - Says on screen what the security email says: this sign-in used a passkey
// 1NEON never saw being added. It stands over every page until it's closed or the session is confirmed another way.


import { X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";


// Closed for this page load only, and held here because each layout draws its own frame. The next sign-in shows it again
let closed = false;
export const showPasskeyNote = () => { closed = false; };


export function PasskeyNote({ unknown }: { unknown?: boolean }) {
  const [, redraw] = useState(0);
  if (!unknown || closed) return null;
  return (
    <div className="notice passkey-note" role="status">
      <p>You signed in with a passkey 1NEON didn't add. It can't confirm admin actions. Not yours? <Link to="/me#devices">Sign out everywhere</Link>, sign in with a code, and <Link to="/me#security">remove it</Link>, or email <a href="mailto:security@neon1.tech">security@neon1.tech</a>.</p>
      <button type="button" className="icon-act" aria-label="Close" title="Close" onClick={() => { closed = true; redraw((n) => n + 1); }}><X size={18} aria-hidden="true" /></button>
    </div>
  );
}
