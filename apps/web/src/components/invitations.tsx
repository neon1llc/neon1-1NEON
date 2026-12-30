// apps/web/src/components/invitations.tsx - Saying yes to an invitation, or to one's own sign-up: the sign-in box's
// "You're invited" step, the page for someone in no organization, and the rows in the organization switcher.


import { useQueryClient } from "@tanstack/react-query";
import { Fragment, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { atEnd } from "@1neon/domain/src/forms.ts";
import { api } from "../lib/api.ts";
import { onePress, onward, untilListed } from "../lib/invitations.ts";
import { useSignOut } from "../lib/signout.ts";
import type { Invitation, Me } from "../lib/types.ts";
import { PasskeyNote } from "./passkey-note.tsx";


// The key the person's own sign-up runs under, beside the invitations' organization IDs
const OWN = "own";

/** Joins an organization and goes into it. `busy` and `failed` name the button they are about */
function useJoin() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const at = useLocation();
  const [once] = useState(onePress);
  const [busy, setBusy] = useState<string>();
  const [failed, setFailed] = useState<{ key: string; message: string }>();
  const join = (key: string, ask: () => Promise<string>) => once(async () => {
    setBusy(key);
    setFailed(undefined);
    try {
      const slug = await ask();
      await untilListed(slug, async () => { await qc.invalidateQueries({ queryKey: ["me"] }); return qc.getQueryData<Me>(["me"]); });
      const to = onward(slug, at);
      if (to !== at.pathname + at.search + at.hash) navigate(to, { replace: at.pathname === "/" });
    } catch (e) {
      setFailed({ key, message: (e as Error).message });
    }
    setBusy(undefined);
  });
  return {
    busy,
    failed,
    accept: (i: Invitation) => void join(i.tenantId, () => api(`/me/invitations/${i.tenantId}/accept`, { method: "POST" }).then(() => i.slug)),
    setUp: () => void join(OWN, () => api<{ slug: string }>("/me/signup", { method: "POST" }).then((r) => r.slug)),
  };
}


/** The sign-in box's step for someone invited, under its wordmark (components/shell.tsx). The first yes leads; the rest are quieter */
export function InvitedStep({ me, invitations }: { me: Me; invitations: Invitation[] }) {
  const { busy, failed, accept, setUp } = useJoin();
  const signOut = useSignOut();
  // Under its button and outside the form, where the box's shared sheet styles an alert
  const problem = (key: string) => failed?.key === key && <p role="alert">{failed.message}</p>;
  return (
    <>
      <h2 id="login-name" className="n1-name">You're invited</h2>
      <p className="n1-lead">Signed in as <b>{me.user.email}</b></p>
      {invitations.map((i, n) => (
        <Fragment key={i.tenantId}>
          <form onSubmit={(e) => { e.preventDefault(); accept(i); }}>
            <p id={`invited-${i.tenantId}`}>{i.inviter} invited you to {atEnd(i.name)}</p>
            <button className={n ? "n1-or" : "n1-go"} type="submit" disabled={Boolean(busy)} aria-describedby={`invited-${i.tenantId}`}>{busy === i.tenantId ? "One moment…" : "Accept"}</button>
          </form>
          {problem(i.tenantId)}
        </Fragment>
      ))}
      {me.signup && (
        <>
          <form onSubmit={(e) => { e.preventDefault(); setUp(); }}>
            <button className="n1-or" type="submit" disabled={Boolean(busy)}>{busy === OWN ? "One moment…" : `Set up ${me.signup.name} instead`}</button>
          </form>
          {problem(OWN)}
        </>
      )}
      <nav className="n1-more" aria-label="Your account">
        {me.orgs.length > 0 && <Link to="/">Go to my workspace</Link>}
        <button type="button" onClick={() => void signOut()}>Sign out</button>
      </nav>
    </>
  );
}


/** Signed in, in no organization, and invited to none: the way to their own, when they signed up for it */
export function NoOrganization({ me }: { me: Me }) {
  const { busy, failed, setUp } = useJoin();
  return (
    <div className="content">
      <PasskeyNote unknown={me.unknownPasskey} />
      <h1 className="page-title">1NEON</h1>
      <p className="lead">You're signed in but not in any organization yet. Ask neon1 or your admin for an invite.</p>
      {me.signup && (
        <>
          {failed && <p className="helper warn" role="alert">{failed.message}</p>}
          <div className="actions">
            <button className="btn btn-primary" type="button" disabled={Boolean(busy)} onClick={setUp}>{busy ? "One moment…" : `Set up ${me.signup.name}`}</button>
          </div>
        </>
      )}
    </div>
  );
}


/** The waiting invitations in the organization switcher, under the organizations */
export function InvitationRows({ invitations }: { invitations: Invitation[] }) {
  const { busy, failed, accept } = useJoin();
  return invitations.map((i) => (
    <div key={i.tenantId}>
      <button type="button" disabled={Boolean(busy)} onClick={() => accept(i)}>
        <span><span className="sr">Invitation to </span>{i.name}</span> <small>{busy === i.tenantId ? "One moment…" : "Accept"}</small>
      </button>
      {failed?.key === i.tenantId && <p className="helper warn" role="alert">{failed.message}</p>}
    </div>
  ));
}
