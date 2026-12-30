// apps/web/src/lib/crash.ts - Tells 1NEON's own API that a page crashed: the error's type, the line of our code, and the route's
// pattern. Never a message, an address, or a person (@neon1llc/ui crash.js holds the rules).

import { watchCrashes } from "@neon1llc/ui/crash";
import { chunkFailed } from "./lazychunk.ts";
import { DEMO, HttpError } from "./api.ts";

// The public site joins the list only once its privacy page says what a report holds
const HOSTS = ["dev.neon1.tech"];
// The demo and its playback send nothing anywhere, as they say
export const hosts = (demo: boolean) => (demo ? [] : HOSTS);

let route: () => readonly (string | undefined)[] = () => [];
/** main.tsx hands over the router's matched route patterns, such as "o/:slug" and "projects/:key" */
export const crashPlace = (paths: typeof route) => { route = paths; };

const place = () => `/${route().filter((p) => p && p !== "/").join("/")}`;

// An answer that said no, a dropped connection, and code that didn't download are not faults in a page
const LOST = /^(Failed to fetch|Load failed|NetworkError)/;
export const expected = (e: unknown) => e instanceof HttpError || chunkFailed(e) || LOST.test(String((e as Error | undefined)?.message));

export const reportCrash = watchCrashes({ url: "/1NEON/api/crash", hosts: hosts(DEMO), headers: { "x-1neon": "1" }, place, expected });
