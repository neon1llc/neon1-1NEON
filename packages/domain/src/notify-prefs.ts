// packages/domain/src/notify-prefs.ts - A person's notification choices, the schema notify.ts re-exports.


import { z } from "zod";


/** A person's choices per group; missing groups use the group's defaults */
export const NotifyPrefs = z.record(z.string().max(24), z.object({ email: z.boolean(), sms: z.boolean() }));
export type NotifyPrefs = z.infer<typeof NotifyPrefs>;
