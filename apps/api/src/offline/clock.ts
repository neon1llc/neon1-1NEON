// apps/api/src/offline/clock.ts - The offline mode's clock: real time plus a set number of milliseconds, for every
// `new Date()` and `Date.now()` in the process. The page gets the same clock from the script below.


const RealDate = Date;
let ahead = 0;


/** Milliseconds the clock runs ahead of real time (behind, when negative) */
export const clockAhead = () => ahead;

/** Set the clock to this moment; it goes on ticking from there */
export function setClock(iso: string) {
  const at = RealDate.parse(iso);
  if (Number.isNaN(at)) throw new Error(`not a time: ${iso}`);
  ahead = at - RealDate.now();
  globalThis.Date = shifted;
}

/** Back to real time */
export function resetClock() {
  ahead = 0;
  globalThis.Date = RealDate;
}


const shifted = class extends RealDate {
  constructor(...args: unknown[]) {
    if (args.length === 0) super(RealDate.now() + ahead);
    else super(...(args as [string]));
  }
  static override now() { return RealDate.now() + ahead; }
  // A date made before the clock was set is still a date
  static override [Symbol.hasInstance](x: unknown) { return Object.prototype.toString.call(x) === "[object Date]"; }
} as DateConstructor;


/** The same clock for a page, as a script that runs before any other */
export const pageClock = () => `(() => {
  const Real = Date, ahead = ${ahead};
  window.Date = class extends Real {
    constructor(...args) { if (args.length) super(...args); else super(Real.now() + ahead); }
    static now() { return Real.now() + ahead; }
    static [Symbol.hasInstance](x) { return Object.prototype.toString.call(x) === "[object Date]"; }
  };
})();
`;
