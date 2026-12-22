// apps/web/src/lib/zod-config.ts - Zod set up for the browser, imported first by main.tsx.


// The portal's CSP has no 'unsafe-eval', so Zod's speed-up that compiles parsers with new Function
// would be refused (Firefox and Safari log each refusal as an error). Jitless parses the same way
// without trying. Set through the global Zod reads its config from (zod/v4/core/core.js), so the
// first download doesn't carry Zod itself: it comes with the first page that parses
const zodConfig = ((globalThis as { __zod_globalConfig?: { jitless?: boolean } }).__zod_globalConfig ??= {});
zodConfig.jitless = true;
