// apps/web/src/lib/signout.ts - The one way out of 1NEON, for the profile's button and the menu's.


import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { device, tab } from "@neon1llc/ui/browser-store";
import { useToast } from "../components/ui.tsx";
import { api, BASE_PATH, devUser, LIVE, pickPerson } from "./api.ts";
import { forgetScroll } from "./scrollmemory.ts";


/** Unsent words stay in this browser between visits, but not past a sign-out: the next person here may be someone else */
export function forgetDrafts() {
  device.dropWhere((key) => key.startsWith("1neon.chat.draft."));
  tab.dropWhere((key) => /^1neon\.(agree|assessment|request)\./.test(key));
}

/** Dev and demo: forget who you picked. Production: the API revokes tokens and returns Cognito's logout URL */
export function useSignOut() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const toast = useToast();
  return async () => {
    forgetScroll();
    forgetDrafts();
    // The live playback's story lives in this page, so signing out stays in it, at the sign-in
    if (LIVE) {
      devUser.set("");
      qc.clear();
      navigate("/");
      return;
    }
    if (pickPerson) {
      devUser.set("");
      location.href = `${BASE_PATH}/`;
      return;
    }
    // A sign-out that didn't reach the server leaves the session open, so say so rather than leave as if it had worked
    const r = await api<{ redirect: string }>("/auth/logout", { method: "POST" }).catch(() => null);
    if (!r) return toast("You're still signed in. Try signing out again.");
    location.href = r.redirect;
  };
}
