// packages/domain/src/must.ts - For what the code around it already makes sure of: says what was missing, instead of going on without it.


/** The value, or an error that names what was missing */
export function must<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`Missing: ${what}`);
  return value;
}
