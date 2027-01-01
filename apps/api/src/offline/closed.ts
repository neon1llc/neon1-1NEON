// apps/api/src/offline/closed.ts - Keeps the offline mode (docs/offline.md) out of anything deployed, and keeps the
// process running it to this machine: no AWS credentials, and no connection to anywhere else.


import net from "node:net";


// What a Lambda function always has set, and what Terraform sets on ours. Any one of them means this is not a test machine
const DEPLOYED = ["AWS_LAMBDA_FUNCTION_NAME", "AWS_LAMBDA_RUNTIME_API", "AWS_EXECUTION_ENV", "LAMBDA_TASK_ROOT", "TABLE_NAME", "USER_POOL_ID", "ORIGIN_SECRET", "ORIGIN_SECRET_PARAM"];
const HERE = /^(localhost|127(\.\d+){3}|::1|\[::1\])$/;

// Connections this process tried to make to another machine, each one refused
export const refused: string[] = [];


/** Throws anywhere that looks deployed */
export function refuseDeployed(env: NodeJS.ProcessEnv = process.env) {
  const found = DEPLOYED.filter((name) => env[name]);
  if (env.APP_ENV && env.APP_ENV !== "local") found.push("APP_ENV");
  if (found.length) throw new Error(`The offline mode never runs in a deployed function (${found.join(", ")} is set)`);
}


/** Where a socket is asked to go, from any of the ways connect() is called; undefined for a socket on this machine's disk */
function hostOf(args: unknown[]): string | undefined {
  const first = Array.isArray(args[0]) ? (args[0] as unknown[])[0] : args[0];
  if (typeof first === "object" && first) {
    const o = first as { host?: string; path?: string; port?: unknown };
    return o.path && o.port === undefined ? undefined : o.host ?? "localhost";
  }
  if (typeof first === "string" && !/^\d+$/.test(first)) return undefined;
  return typeof args[1] === "string" ? args[1] : "localhost";
}


/** From here on this process can only reach itself and its own machine */
export function closeNetwork() {
  for (const name of Object.keys(process.env)) if (name.startsWith("AWS_")) delete process.env[name];
  // Should anything still build an AWS client, it finds no credentials and looks for none
  Object.assign(process.env, { AWS_EC2_METADATA_DISABLED: "true", AWS_REGION: "us-east-1", AWS_ACCESS_KEY_ID: "offline", AWS_SECRET_ACCESS_KEY: "offline" });
  const connect = net.Socket.prototype.connect as (this: net.Socket, ...args: unknown[]) => net.Socket;
  if ((connect as { closed?: true }).closed) return;
  const closed = function (this: net.Socket, ...args: unknown[]) {
    const host = hostOf(args);
    if (host === undefined || HERE.test(host)) return connect.apply(this, args);
    refused.push(host);
    throw new Error(`offline: refused a connection to ${host}`);
  };
  net.Socket.prototype.connect = Object.assign(closed, { closed: true }) as typeof net.Socket.prototype.connect;
}
