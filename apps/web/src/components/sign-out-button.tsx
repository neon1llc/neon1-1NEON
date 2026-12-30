// apps/web/src/components/sign-out-button.tsx - The menu's two-step way out: the first press opens the icon into a button
// that says Sign out, and pressing that signs out.


import { LogOut } from "lucide-react";
import { useSignOut } from "../lib/signout.ts";
import { RollButton } from "@neon1llc/portal/roll-button";


export function SignOutButton() {
  const signOut = useSignOut();
  return <RollButton className="sign-out" name="Sign out" again="sign out" icon={<LogOut />} act={() => void signOut()} />;
}
