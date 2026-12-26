// apps/web/src/lib/settled.ts - Holds what the first screen doesn't need (Neo, search, the settings dialog) until
// that screen is in, so on a slow phone their downloads and parsing don't delay it.


import type { QueryClient } from "@tanstack/react-query";


// Reads must stay quiet this long to count as done, and a page that never goes quiet stops waiting at the cap
const QUIET_MS = 300;
const CAP_MS = 8_000;


// The frame (with its page) or the sign-in screen says when it first draws: before that, quiet only means
// the page's own code is still on its way
let draw = () => {};
const drawn = new Promise<void>((done) => { draw = done; });
export const onScreen = () => draw();


/** Resolves once the first screen is drawn, its reads are done, and it has had a frame to paint */
export async function settled(qc: QueryClient): Promise<void> {
  await Promise.race([drawn, new Promise((late) => window.setTimeout(late, CAP_MS))]);
  return new Promise((done) => {
    let timer: number | undefined;
    const finish = () => {
      window.clearTimeout(timer);
      window.clearTimeout(cap);
      stop();
      requestAnimationFrame(() => window.setTimeout(done, 0));
    };
    // Each change to the cache restarts the quiet wait, and a read in flight holds it off
    const check = () => {
      window.clearTimeout(timer);
      timer = qc.isFetching() ? undefined : window.setTimeout(finish, QUIET_MS);
    };
    const stop = qc.getQueryCache().subscribe(check);
    const cap = window.setTimeout(finish, CAP_MS);
    check();
  });
}
