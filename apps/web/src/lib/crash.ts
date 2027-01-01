// apps/web/src/lib/crash.ts - Tells 1NEON's own API that a page crashed: the error's type, the line of our code, and the route's
// pattern. Never a message, an address, or a person (@neon1llc/ui crash.js holds the rules).

import { watchCrashes } from "@neon1llc/ui/crash";
import { chunkFailed } from "./lazychunk.ts";
import { DEMO, HttpError } from "./api.ts";

// The public site is here since its privacy page says what a report holds
const HOSTS = ["dev.neon1.tech", "neon1.tech"];
// The demo and its playback send nothing anywhere, as they say
export const hosts = (demo: boolean) => (demo ? [] : HOSTS);

type Match = { route: { path?: string } };
let matched: () => readonly Match[] = () => [];
/** main.tsx hands over the router's matched routes, whose patterns are such as "o/:slug" and "projects/:key" */
export const crashPlace = (matches: typeof matched) => { matched = matches; };

// Counted by hand, so it still names the page when the crash broke the lists' own tools
export const place = () => {
  const matches = matched();
  let path = "";
  for (let i = 0; i < matches.length; i++) {
    const part = matches[i]!.route.path;
    if (part && part !== "/") path += `/${part}`;
  }
  return path || "/";
};

// An answer that said no, a dropped connection, and code that didn't download are not faults in a page
const LOST = /^(Failed to fetch|Load failed|NetworkError)/;
export const expected = (e: unknown) => e instanceof HttpError || chunkFailed(e) || LOST.test(String((e as Error | undefined)?.message));

export const reportCrash = watchCrashes({ url: "/1NEON/api/crash", hosts: hosts(DEMO), headers: { "x-1neon": "1" }, place, expected });
