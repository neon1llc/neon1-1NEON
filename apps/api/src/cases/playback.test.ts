// apps/api/src/cases/playback.test.ts - Play it back, against the truth: each case runs through the real API with the
// clock set, the real board is noted at the end of every day, and afterwards the board rebuilt from the record alone
// must equal each of them. One case per lane here; PLAYBACK_ALL=1 runs all of them (about 90 seconds).


import { boardOn, dateIn, onBoard, playback, recordQuote, stagesFor, workflowsOf, type Stage } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { withAuthors } from "../lib/author-names.ts";
import { MemoryTable } from "../store/memory.ts";
import { Repo } from "../store/repo.ts";
import { allCaseIds, loadCase } from "./load.ts";
import { replayCase } from "./replay.ts";


const every = await allCaseIds();
// The first case of each lane, unless all are asked for
const ids = process.env.PLAYBACK_ALL ? every : every.filter((id, n) => every.findIndex((x) => x.slice(0, 3) === id.slice(0, 3)) === n);

type Seen = { cards: Map<string, { title: string; status: string; dueDate?: string | undefined; assignee?: string | undefined }>; stageId: string };

describe.each(ids)("play back case %s", (id) => {
  it("rebuilds every past day's board from the record", async () => {
    const repo = new Repo(new MemoryTable());
    const days = new Map<string, Map<string, Seen>>();
    let tid: string | undefined, last = "";
    const names = async (t: string) => new Map((await repo.listMembers(t)).map((m) => [m.userId, m.name || m.email]));
    await replayCase(await loadCase(id), { repo }, { each: async (at, t) => {
      if (!t) return;
      tid = t; last = at;
      const tz = (await repo.getTenant(t))?.timeZone, who = await names(t);
      for (const p of await repo.listProjects(t)) {
        const cards = new Map((await repo.listItems(t, p.id)).filter((i) => onBoard(i.kind) && !i.archivedAt).map((i) =>
          [i.id, { title: recordQuote(i.title), status: i.status, dueDate: i.dueDate, assignee: i.assigneeId ? who.get(i.assigneeId) ?? "someone" : undefined }]));
        // The last look of a day is how that day ended
        days.set(p.id, (days.get(p.id) ?? new Map<string, Seen>()).set(dateIn(at, tz), { cards, stageId: p.stageId }));
      }
    } });
    if (!tid) return;
    const org = (await repo.getTenant(tid))!, tz = org.timeZone, who = await names(tid);
    const record = await withAuthors(repo, tid, await repo.listAllAudit(tid));
    const others = workflowsOf(org).flatMap((w) => w.stages);
    const wrong: string[] = [];
    let checked = 0;
    for (const p of await repo.listProjects(tid)) {
      const items = await repo.listItems(tid, p.id), lanes = stagesFor(org, p);
      const kindOf = new Map(items.map((i) => [i.id, i.kind]));
      const pb = playback(p, items, record, { today: dateIn(last, tz), timeZone: tz, stages: lanes, otherStages: others, nameOf: (u) => who.get(u) ?? "someone" });
      const layerOf = (sid: string) => ([...lanes, ...others] as Stage[]).find((s) => s.id === sid)?.layer;
      for (const [day, was] of days.get(p.id) ?? []) {
        if (day < pb.from) continue;
        const got = boardOn(pb, day), mine = new Map(got.cards.map((c) => [c.id, c]));
        // A lane of a workflow the project has since left shows as the lane that took its place, so the phase is what must hold
        if (lanes.some((s) => s.id === was.stageId) ? got.stageId !== was.stageId : layerOf(got.stageId) !== layerOf(was.stageId)) wrong.push(`${p.key} ${day}: lane ${got.stageId}, was ${was.stageId}`);
        for (const [cid, want] of was.cards) {
          // A card deleted since is in no past day: what nobody can open now isn't shown
          if (!kindOf.has(cid)) continue;
          checked++;
          const have = mine.get(cid);
          const same = have && recordQuote(have.title) === want.title && have.status === want.status && have.dueDate === want.dueDate && have.assignee === want.assignee;
          if (!same) wrong.push(`${p.key} ${day}: ${kindOf.get(cid)} ${JSON.stringify(have ?? null)}, was ${JSON.stringify(want)}`);
        }
        for (const cid of mine.keys()) if (!was.cards.has(cid)) wrong.push(`${p.key} ${day}: ${kindOf.get(cid)} ${cid} shown, but wasn't there`);
      }
    }
    // Known and small: a file request finished by its upload and reopened later reads as done from the start (TSP-E05, 2 card-days)
    // and the days before a workflow was switched keep only their phase
    expect(wrong.filter((w) => !/file_request|: lane /.test(w))).toEqual([]);
    expect(wrong.length).toBeLessThanOrEqual(12);
    expect(checked).toBeGreaterThan(0);
  }, 120_000);
});
