// apps/web/src/work/Archive.tsx - Putting finished work away and bringing it back, for neon1: the one place
// that asks the API and says what happened, used by the item panel's menu and an archived row in the list.


import { archiveProblem, type Item } from "@1neon/domain";
import { useToast } from "../components/ui.tsx";
import { useItemWrites } from "../lib/work.ts";
import { useReport } from "./report.ts";


/** Archive and restore an item of this project. Each resolves true once it is done; a refusal says why in a toast */
export function useArchive(tid: string, pid: string) {
  const writes = useItemWrites(tid, pid);
  const report = useReport(tid);
  const toast = useToast();
  const what = (i: Item) => `“${i.title}”`;
  return {
    put: async (i: Item) => {
      const why = archiveProblem(i);
      if (why) { toast(why); return false; }
      try {
        await writes.archive.mutateAsync({ id: i.id, version: i.version });
        toast(`Archived: ${i.title}`);
        return true;
      } catch (e) {
        report(e, what(i));
        return false;
      }
    },
    restore: async (i: Item) => {
      try {
        await writes.unarchive.mutateAsync({ id: i.id, version: i.version });
        toast(`Restored: ${i.title}`);
        return true;
      } catch (e) {
        report(e, what(i));
        return false;
      }
    },
  };
}
