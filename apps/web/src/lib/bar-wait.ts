// apps/web/src/lib/bar-wait.ts - A sign-in's wait on the server, shown on the bar around it: neon1.tech's loading line
// (window.n1Load, from the frame every public screen stands in). Never for the time a person takes, such as a passkey prompt.


declare global { interface Window { n1Load?: { hold<T>(piece: Promise<T>): Promise<T> } } }

/** Runs the bar's loading line until `piece` settles. Without the frame, `piece` is on its own */
export const barWait = <T,>(piece: Promise<T>): Promise<T> => window.n1Load?.hold(piece) ?? piece;
