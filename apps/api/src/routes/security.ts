// apps/api/src/routes/security.ts - The signed-in person's own account safety: their devices, recent
// activity, passkeys, and signing out from here or everywhere. Everyone signed in has these.


import { factorRemovedEmail } from "../emails.ts";
import { factorInventory } from "../factors.ts";
import { assurance } from "../lib/assurance.ts";
import { currentDeviceId, listDevices, signOutDevice } from "../lib/devices.ts";
import { heldUntil } from "../lib/hold.ts";
import { fail, who } from "../lib/http.ts";
import { owePasses } from "../lib/passforget.ts";
import { forgetPasskey } from "../lib/passkeys.ts";
import type { App, Kit } from "../lib/kit.ts";
import { feedsOf } from "../lib/calfeed.ts";
import { deletionAsked } from "./mydata.ts";
import { noteSignOut, notMeLink, revoker, shutEverything } from "../lib/signins.ts";


const SHOWN = 20;
// Failed tries can come from anyone, so they never crowd out what the account itself did
const FAILED_SHOWN = 5;


export function securityRoutes(app: App, k: Kit) {
  const { d, repo, cfg } = k;
  const { tokenOf, mayRemoveFactors, factorChanged, notice, refreshEnrolled } = assurance(k);

  app.get("/me/security", async (c) => {
    const { user, jti } = who(c);
    const [devices, events, failed, here, passkeys, calendars] = await Promise.all([
      listDevices(repo, user.id),
      repo.listSecurityEvents(user.id),
      repo.listOwnRefusals(user.id, FAILED_SHOWN),
      currentDeviceId(c, cfg),
      // A lookup that fails hides the list rather than showing an empty one
      Promise.resolve(d.directory.listPasskeys?.(tokenOf(c))).catch(() => undefined),
      // Private calendar addresses read without a sign-in, so they are listed with the devices
      feedsOf(repo, user.id),
    ]);
    const activity = [...events, ...failed].sort((a, b) => b.at.localeCompare(a.at)).slice(0, SHOWN);
    return c.json({
      devices: devices.map((x) => ({ ...x, current: x.id === here })),
      activity,
      // Only for someone who has one, so the page loads its rows only then
      ...(calendars[0] ? { feeds: calendars } : {}),
      passkeys: passkeys ?? null,
      deletionAsked: deletionAsked(events) ?? null,
      held: (await heldUntil(repo, user.id, jti)) ?? null,
    });
  });

  app.delete("/me/security/devices/:id", async (c) => {
    const { user } = who(c);
    const id = c.req.param("id");
    const ended = await signOutDevice(repo, user.id, id, revoker(k));
    if (ended === undefined) fail(404, "not_found", "That device is already signed out.");
    // One device's pass can't be picked out from here, so all of them go; each returns at its next sign-in. Before the
    // record, since a device already gone can't be signed out again
    await (await owePasses(k, user))();
    // One already signed out only leaves the list
    if (ended) await noteSignOut(k, user.id, "device.signedout", "A device was signed out", "signed out one of their devices");
    return c.json({ ok: true });
  });

  app.post("/me/security/signout-all", async (c) => {
    const { user } = who(c);
    await shutEverything(k, user, "signout.all", "Signed out everywhere");
    return c.json({ redirect: d.auth ? await d.auth.logout(c) : "/1NEON/" });
  });

  // Removing a passkey is a factor change: this session must have proved one just now
  app.delete("/me/passkeys/:id", async (c) => {
    const { user } = who(c);
    await mayRemoveFactors(c);
    if (!d.directory.removePasskey) fail(404, "not_found", "Passkeys can't be removed here.");
    await d.directory.removePasskey(tokenOf(c), c.req.param("id"));
    await forgetPasskey(repo, user.id, c.req.param("id"));
    await factorChanged(c, "passkey.removed", "A passkey was removed");
    await refreshEnrolled(user, await factorInventory(repo, d.directory, { ...user, passkey: false }, tokenOf(c), cfg.smsAllowedDestinations)).catch(() => undefined);
    await notice(user, factorRemovedEmail({ zone: user.timeZone, email: user.email, url: `${cfg.publicUrl}/1NEON/me#security`, what: "A passkey", how: "removed", notMe: await notMeLink(k, user.id) }));
    return c.json({ ok: true });
  });
}
