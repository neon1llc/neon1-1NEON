// apps/api/src/offline/closed.test.ts - The offline mode can't be part of a deployed build, can't start where one runs, and
// reaches nothing but this machine; and its list of scheduled work is the deployed function's.
import { readdirSync, readFileSync } from "node:fs";
import net from "node:net";
import { join } from "node:path";
import { build } from "esbuild";
import { beforeAll, describe, expect, it } from "vitest";
import { handlerBuild, neverOffline } from "../../bundle.ts";
import { closeNetwork, refused, refuseDeployed } from "./closed.ts";
import { QUEUE, SWEEPS } from "./passes.ts";


const SRC = join(import.meta.dirname, "..");
const REPO = join(SRC, "../../..");
const quiet = { logLevel: "silent", write: false } as const;


describe("a deployed build", () => {
  it.each([["production", ""], ["dev, with machine sign-in", "1"]])("has none of the offline mode in it: %s", async (_name, machine) => {
    for (const handler of ["api", "auth-triggers", "after-report"]) {
      const r = await build({ ...handlerBuild(handler, { machine }), ...quiet, metafile: true });
      const inputs = Object.keys(r.metafile!.inputs);
      expect(inputs).toContain(`src/handlers/${handler}.ts`);
      expect(inputs.filter((f) => f.includes("offline/"))).toEqual([]);
      expect(r.outputFiles!.find((f) => f.path.endsWith(".mjs"))!.text).not.toMatch(/__offline|offline\.invalid|offline: refused/);
    }
  });

  it.each(["site", "signin", "clock", "table"])("stops when something in it reaches %s.ts", async (name) => {
    const stdin = { contents: `const m = await import("./offline/${name}.ts"); console.log(m);`, resolveDir: SRC, loader: "ts" as const };
    await expect(build({ ...handlerBuild("api"), ...quiet, entryPoints: undefined, stdin })).rejects.toThrow("can't be built into anything deployed");
  });

  it("goes through the guard, for the API and for the page", () => {
    expect(handlerBuild("api").plugins).toContain(neverOffline);
    expect(readFileSync(join(REPO, "apps/api/build.mjs"), "utf8")).toMatch(/build\(handlerBuild\(/);
    expect(readFileSync(join(REPO, "apps/web/vite.config.ts"), "utf8")).toMatch(/plugins: \[neverOffline\(\),/);
  });

  // old-records is tests, which run on the offline site
  it("is never named by code outside its own folder", () => {
    const names = (dir: string) => readdirSync(join(REPO, dir), { recursive: true, encoding: "utf8" }).filter((f) => /\.(ts|tsx|js|mjs)$/.test(f) && !/^(offline|old-records)\//.test(f)).map((f) => join(REPO, dir, f));
    const found = ["apps/api/src", "apps/web/src", "apps/web/public", "packages/domain/src"].flatMap(names).filter((f) => /["'`][^"'`\n]*\/offline\/[^"'`\n]*["'`]/.test(readFileSync(f, "utf8")));
    expect(found).toEqual([]);
  });
});


describe("where a deployed function runs", () => {
  it.each(["AWS_LAMBDA_FUNCTION_NAME", "AWS_LAMBDA_RUNTIME_API", "AWS_EXECUTION_ENV", "LAMBDA_TASK_ROOT", "TABLE_NAME", "USER_POOL_ID", "ORIGIN_SECRET"])("refuses to start when %s is set", (name) => {
    expect(() => refuseDeployed({ [name]: "x" })).toThrow(name);
  });

  it.each(["dev", "prod"])("refuses APP_ENV=%s", (env) => { expect(() => refuseDeployed({ APP_ENV: env })).toThrow("APP_ENV"); });
  it("starts on a test machine", () => { expect(() => refuseDeployed({ PATH: "/bin", APP_ENV: "local" })).not.toThrow(); });

  // Every name the deployed config reads that Terraform sets is worth nothing here if Terraform stops setting it
  it("looks for names Terraform sets on the function", () => {
    const tf = readdirSync(join(REPO, "infra/modules/api")).filter((f) => f.endsWith(".tf")).map((f) => readFileSync(join(REPO, "infra/modules/api", f), "utf8")).join("\n");
    for (const name of ["APP_ENV", "TABLE_NAME", "USER_POOL_ID", "ORIGIN_SECRET"]) expect(tf).toMatch(new RegExp(`\\b${name}\\b`));
  });
});


describe("the network", () => {
  beforeAll(() => { process.env.AWS_PROFILE = "someone"; process.env.AWS_SESSION_TOKEN = "real"; closeNetwork(); });

  it("reaches no other machine, by any way of asking", async () => {
    const before = refused.length;
    expect(() => net.connect(443, "dynamodb.us-east-1.amazonaws.com")).toThrow("refused a connection");
    expect(() => net.connect({ host: "api.stripe.com", port: 443 })).toThrow("refused a connection");
    await expect(fetch("https://email.us-east-1.amazonaws.com/")).rejects.toThrow();
    expect(refused.slice(before)).toEqual(["dynamodb.us-east-1.amazonaws.com", "api.stripe.com", "email.us-east-1.amazonaws.com"]);
  });

  it("still reaches this one", async () => {
    const server = net.createServer((s) => s.end("here")).listen(0, "127.0.0.1");
    await new Promise((done) => server.once("listening", done));
    const said = await new Promise((done) => net.connect((server.address() as net.AddressInfo).port, "127.0.0.1").once("data", (b) => done(String(b))));
    server.close();
    expect(said).toBe("here");
  });

  it("leaves no AWS credentials behind", () => {
    expect(process.env.AWS_PROFILE).toBeUndefined();
    expect(process.env.AWS_SESSION_TOKEN).toBeUndefined();
    expect(process.env.AWS_ACCESS_KEY_ID).toBe("offline");
  });
});


describe("the scheduled work", () => {
  const source = readFileSync(join(SRC, "handlers/api.ts"), "utf8");
  // The calls inside step(...), in the order they are written
  const steps = (name: string) => {
    const from = source.indexOf(`async function ${name}(`);
    return [...source.slice(from, source.indexOf("\n}\n", from)).matchAll(/step\("[^"]+", end, \(\) => (\w+)\(/g)].map((m) => m[1]);
  };
  it.each([["queueRun", QUEUE], ["sweepRun", SWEEPS]] as const)("is what %s does, in its order", (name, list) => {
    expect(steps(name).length).toBeGreaterThan(5);
    expect(list.map(([pass]) => pass)).toEqual(steps(name));
  });
});
