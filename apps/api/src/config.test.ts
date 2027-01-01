// apps/api/src/config.test.ts - Every setting the API reads is one Terraform gives it.

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

it("is given every setting it reads", () => {
  const given = read("../../../infra/modules/api/functions.tf");
  const asked = [...new Set([...read("./config.ts").matchAll(/\benv\.([A-Z_]+)/g)].map((m) => m[1]!))];
  expect(asked.length).toBeGreaterThan(20);
  // Lambda sets the first. The others are for a computer and for dev's own build
  const elsewhere = ["AWS_LAMBDA_FUNCTION_NAME", "DEV_AUTH", "MACHINE_SIGNIN"];
  expect(asked.filter((name) => !elsewhere.includes(name) && !new RegExp(`^ +${name} +=`, "m").test(given))).toEqual([]);
});
