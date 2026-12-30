// apps/web/src/components/delete-item.ts - Deleting one item, after a confirm: kept apart from item-panel.tsx so
// pages that only delete (Billing's lines) don't load the item panel and its work-planning code.


import type { Item } from "@1neon/domain";
import { api, clashed } from "../lib/api.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import { useAsk, useToast } from "./ui.tsx";
import { useOrg } from "../lib/context.ts";


/** Delete an item after an "are you sure"; the version guard stops deleting something just changed.
 * Resolves true once it's gone */
export function useDeleteItem(path: string) {
  const { org } = useOrg();
  const ask = useAsk();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  return async (item: Item, label: string) => {
    const yes = await ask({
      title: `Delete this ${label.toLowerCase()}?`,
      body: `"${item.title}" and its comments are deleted for everyone on this project. The project's history keeps a note that it was deleted.`,
      yes: "Delete",
      danger: true,
    });
    if (!yes) return false;
    try {
      await api(`${path}/items/${item.id}?version=${item.version}`, { method: "DELETE" });
      toast(`Deleted: ${item.title}`);
      refresh();
      return true;
    } catch (e) {
      toast(clashed(e) ? "Someone changed it first. Look at the latest, then delete again if you still want to." : problem(e));
      refresh();
      return false;
    }
  };
}
