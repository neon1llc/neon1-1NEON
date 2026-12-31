// apps/api/src/test/one-machine.ts - Fails a test that opens a connection to another computer, even when the code under test hides
// the error. Tests use the stand-ins (MemoryTable, MemoryPayments, MemoryMailer), so a real call is a mistake that could cost money.


import net from "node:net";
import { afterEach } from "vitest";


const LOCAL = /^(localhost|.+\.localhost|127\..+|::1?|::ffff:127\..+|0\.0\.0\.0)$/;
const refused: string[] = [];
const connect = net.Socket.prototype.connect;

// Every client ends here, the AWS SDK and fetch included. Node passes its own calls as one normalized array
net.Socket.prototype.connect = function (this: net.Socket, ...args: unknown[]) {
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];
  const host = first && typeof first === "object" ? (first as net.TcpNetConnectOpts).host : typeof args[1] === "string" ? args[1] : undefined;
  if (!host || LOCAL.test(host)) return Reflect.apply(connect, this, args);
  refused.push(host);
  process.nextTick(() => this.destroy(new Error(`A test called ${host}`)));
  return this;
} as typeof connect;

afterEach(() => {
  const hosts = [...new Set(refused.splice(0))];
  if (hosts.length) throw new Error(`This test called ${hosts.join(", ")}. Tests may reach only this computer: use a stand-in`);
});
