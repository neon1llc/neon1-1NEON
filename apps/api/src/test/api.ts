// apps/api/src/test/api.ts - How the API tests call the router: as a signed-in person or as nobody.


import type { createApp } from "../app.ts";


/** Calls the API and reads its JSON answer. The app is read at each call, since every test builds its own */
export const caller = (app: () => ReturnType<typeof createApp>) => async (as: string | undefined, method: string, path: string, body?: unknown) => {
  const r = await app().request(`/1NEON/api${path}`, {
    method,
    headers: { "content-type": "application/json", "x-1neon": "1", ...(as ? { "x-dev-user": as } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
};
