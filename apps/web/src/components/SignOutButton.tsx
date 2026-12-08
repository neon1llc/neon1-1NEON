// apps/web/src/components/SignOutButton.tsx - The menu's sign out: the shared two-step button, wired to 1NEON's way out.


import { useSignOut } from "../lib/signout.ts";
import { SignOutButton as Button } from "../portal/SignOutButton.tsx";


export function SignOutButton() {
  const signOut = useSignOut();
  return <Button onSignOut={() => void signOut()} />;
}
