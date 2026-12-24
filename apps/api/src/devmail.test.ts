// apps/api/src/devmail.test.ts - Dev mail for test aliases is kept, not sent; everyone else's goes out as before.


import { describe, expect, it } from "vitest";
import { machineInbox, sinkMailer } from "./devmail.ts";
import { MemoryTable } from "./store/memory.ts";


describe("dev mail sink", () => {
  it("counts only plus-aliases of the test inboxes as machine inboxes", () => {
    expect(machineInbox("neon1llc.test+acme.jdoe@gmail.com")).toBe(true);
    expect(machineInbox("NEON1.TEST+x@gmail.com")).toBe(true);
    expect(machineInbox("neon1llc.test@gmail.com")).toBe(false);
    expect(machineInbox("neon1llc+free@gmail.com")).toBe(false);
    expect(machineInbox("pradeep@neon1.tech")).toBe(false);
  });

  it("keeps a machine inbox's mail with a three-day TTL and sends the rest", async () => {
    const table = new MemoryTable();
    const sent: string[] = [];
    // The table drops a row once its ttl has passed by the real clock, so the sink's clock is now, to the second
    const now = Math.floor(Date.now() / 1000) * 1000;
    const mailer = sinkMailer(table, { send: async (to) => { sent.push(to); } }, () => now);
    await mailer.send("neon1llc.test+acme.jdoe@gmail.com", "Invite", "text", '<a href="https://dev.neon1.tech/1NEON/x">go</a>');
    await mailer.send("pradeep@neon1.tech", "Real", "t", "h");
    expect(sent).toEqual(["pradeep@neon1.tech"]);
    const [row] = await table.query("DEVMAIL#neon1llc.test+acme.jdoe@gmail.com");
    expect(row?.subject).toBe("Invite");
    expect(row?.ttl).toBe(now / 1000 + 3 * 24 * 3600);
  });
});
