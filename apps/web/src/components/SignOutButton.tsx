// apps/web/src/components/SignOutButton.tsx - The menu's two-step way out: the first press opens the icon into a button
// that says Sign out, and pressing that signs out.


import { LogOut } from "lucide-react";
import { useSignOut } from "../lib/signout.ts";
import { RollButton } from "../lib/portal/roll-button.tsx";


export function SignOutButton() {
  const signOut = useSignOut();
  return <RollButton className="sign-out" name="Sign out" again="sign out" icon={<LogOut />} act={() => void signOut()} />;
}
