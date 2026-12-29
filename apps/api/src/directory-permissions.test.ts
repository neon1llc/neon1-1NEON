// apps/api/src/directory-permissions.test.ts - Every account command the API sends is one its role may run, so
// a missing permission can't leave a job (such as deleting an organization) failing quietly in AWS.

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

it("lets the API's role run each Cognito admin command it sends", () => {
  const sent = [...read("./services.ts").matchAll(/new (Admin\w+)Command\(/g)].map((m) => `cognito-idp:${m[1]}`);
  const module = read("../../../infra/modules/api/main.tf");
  expect(sent).toContain("cognito-idp:AdminDeleteUser");
  for (const action of sent) expect(module).toContain(`"${action}"`);
});
