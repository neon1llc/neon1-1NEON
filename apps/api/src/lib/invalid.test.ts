// apps/api/src/lib/invalid.test.ts - Validation issues become clear, field-aware sentences.

import { describe, expect, it } from "vitest";
import { z } from "zod";
import { say } from "./invalid.ts";


function firstIssue(schema: z.ZodType, value: unknown): z.core.$ZodRawIssue {
  const result = schema.safeParse(value);
  if (result.success) throw new Error("Expected invalid input");
  // A finished issue carries everything `say` reads from a raw one
  return result.error.issues[0] as unknown as z.core.$ZodRawIssue;
}


describe("validation issue words", () => {
  it("names a missing field and distinguishes a value of the wrong kind", () => {
    expect(say(firstIssue(z.object({ email: z.string() }), {}))).toBe("Enter an email address.");
    expect(say({ code: "invalid_type", expected: "string", input: 4, path: ["email"] }))
      .toBe("Email address isn't the right kind of value.");
  });

  it("uses the field and list position for short text", () => {
    expect(say(firstIssue(z.object({ people: z.array(z.string().min(2)) }), { people: ["R"] })))
      .toBe("List of people is too short: at least 2 characters (person 1).");
  });

  it("names minimum and maximum sizes", () => {
    expect(say(firstIssue(z.object({ body: z.string().min(1) }), { body: "" }))).toBe("Enter a message.");
    expect(say(firstIssue(z.object({ title: z.string().max(2) }), { title: "long" })))
      .toBe("Title is too long: 2 characters at most.");
    expect(say(firstIssue(z.number().min(1), 0))).toBe("That must be at least 1.");
  });

  it("distinguishes email format, other formats, and choices", () => {
    expect(say(firstIssue(z.object({ email: z.email() }), { email: "bad" }))).toBe("Enter a valid email address.");
    expect(say(firstIssue(z.object({ link: z.url() }), { link: "bad" }))).toBe("Web address isn't in the right format.");
    expect(say(firstIssue(z.object({ status: z.enum(["open", "closed"]) }), { status: "other" })))
      .toBe("Status isn't one of the choices.");
  });

  it("reports unrecognized fields without exposing their values", () => {
    expect(say(firstIssue(z.strictObject({ name: z.string() }), { name: "A", surprise: "private" })))
      .toBe("The request includes something that isn't recognized.");
  });
});
