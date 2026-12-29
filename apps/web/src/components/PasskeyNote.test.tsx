// apps/web/src/components/PasskeyNote.test.tsx - The note over a session signed in with a passkey 1NEON didn't add.


import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { PasskeyNote } from "./PasskeyNote.tsx";

const draw = (unknown?: boolean) => renderToStaticMarkup(<MemoryRouter><PasskeyNote unknown={unknown} /></MemoryRouter>);

it("shows only for that sign-in, with the way to remove the passkey and to sign out everywhere", () => {
  expect(draw()).toBe("");
  expect(draw(false)).toBe("");
  const html = draw(true);
  expect(html).toContain('role="status"');
  expect(html).toContain('href="/me#security"');
  expect(html).toContain('href="/me#devices"');
});
