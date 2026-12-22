// apps/web/src/lib/archives.ts - Which archives Clients lists.

/** Test organizations' archives show only with Show test, like the organizations themselves */
export const shownArchives = <T extends { test?: boolean }>(rows: T[], test: boolean) => rows.filter((a) => test || !a.test);
