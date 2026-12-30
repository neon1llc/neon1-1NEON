// apps/web/src/components/ai-credit.tsx - AI credit on the profile: what is left, and adding more at cost with the exact breakdown.
// The flow and prices of bright's Account page (one balance, the same quote), in 1NEON's own parts: Stripe Checkout takes the
// payment and brings the person back here, where the credit is booked. Where credit is off the API answers 404 and nothing shows.


import { CloseAll } from "@neon1llc/portal/close-all";
import { useEffect, useState } from "react";
import { api, HttpError } from "../lib/api.ts";
import { problem } from "../lib/hooks.ts";
import { exact, loadAiCredit, LOW_MICRO, money, useAiCredit } from "../lib/aicredit.ts";
import { Pick } from "./guide.tsx";


interface Quote { creditMicro: number; chargeMicro: number; feeMicro: number; feePercent: number; charge: string; fee: string; credit: string }
interface Entry { id: string; kind: string; at: string; micro: number; freeMicro: number; balanceMicro: number; feature?: string }
interface State {
  freeMicro: number; paidMicro: number; availableMicro: number; freeOpen: boolean; pending: number;
  topUp?: { card: Quote[]; bank: Quote[] }; topUpLimits: { minDollars: number; maxDollars: number }; history: Entry[]; total?: number;
}

const WHAT: Record<string, string> = { "trin": "Neo in a project", "neo": "Neo", "bright.draft": "bright draft", "bright.assistant": "bright assistant", "bright.interactive": "bright tool" };
const METHODS = [["bank", "Bank"], ["card", "Card"]] as const;
const OTHER = "other";
// Lines shown before "Show all"
const FIRST = 10;


/** What a history line was for */
const what = (e: Entry) => e.kind === "usage" ? `${WHAT[e.feature ?? ""] ?? "AI"}${e.freeMicro >= -e.micro ? ", free" : ""}`
  : e.kind === "purchase" ? "Credit added" : e.kind === "grant" ? "Free this month" : e.kind === "refund" ? (e.micro > 0 ? "Refund returned" : "Refund") : "Fee adjustment";


export function AiCreditFailed({ error, retry }: { error: string; retry: () => void }) {
  return (
    <section className="card small ai-credit" id="credits" aria-labelledby="ai-credit-h">
      <header className="card-top"><h2 className="card-h" id="ai-credit-h">AI credit</h2></header>
      <p className="muted" role="alert">{error}</p>
      <button type="button" className="btn btn-ghost btn-sm" onClick={retry}>Try again</button>
    </section>
  );
}


export function AiCredit() {
  const [state, setState] = useState<State>();
  const [method, setMethod] = useState<"card" | "bank">("bank");
  const [pick, setPick] = useState<string>("0");
  const [custom, setCustom] = useState("25");
  const [typed, setTyped] = useState<{ card: Quote; bank: Quote } | string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [all, setAll] = useState(false);
  const { credit } = useAiCredit();

  // Coming back from Stripe, the read below books what was paid
  const read = () => api<State>("/me/credits").then((s) => { setState(s); setError(undefined); void loadAiCredit(true); }, (e) => { if (!(e instanceof HttpError && e.status === 404)) setError(problem(e)); });
  useEffect(() => { void read(); }, []);
  useEffect(() => { if (state && location.hash === "#credits") document.getElementById("credits")?.scrollIntoView({ block: "start" }); }, [state]);

  // The first answer holds the newest lines only; the rest are read a page at a time before all are shown
  async function showAll() {
    if (!state) return;
    let history = state.history;
    try {
      for (let from = history.length; from < (state.total ?? 0);) {
        const page = (await api<State>(`/me/credits?from=${from}`)).history;
        if (!page.length) break;
        from += page.length;
        // A use made meanwhile shifts the pages by one, so a line already held is skipped
        const held = new Set(history.map((e) => e.id));
        history = [...history, ...page.filter((e) => !held.has(e.id))];
      }
      setState({ ...state, history });
      setAll(true);
    } catch (e) { setError(problem(e)); }
  }

  // A typed amount is priced by the server a moment after the last keystroke
  useEffect(() => {
    if (pick !== OTHER) return;
    setTyped(undefined);
    // A price that comes back for an earlier amount is dropped: the button charges what it shows
    let current = true;
    const timer = window.setTimeout(() => {
      api<{ card: Quote; bank: Quote }>(`/me/credits/quote?dollars=${encodeURIComponent(custom)}`).then((q) => { if (current) setTyped(q); }, (e) => { if (current) setTyped(problem(e)); });
    }, 300);
    return () => { current = false; window.clearTimeout(timer); };
  }, [pick, custom]);

  // Where credit is off nothing shows; any other failed read says so and can be tried again
  if (!state) return error ? <AiCreditFailed error={error} retry={() => { setError(undefined); void read(); }} /> : null;
  const limits = state.topUpLimits;
  const q = pick === OTHER ? (typeof typed === "object" ? typed[method] : undefined) : state.topUp?.[method]?.[Number(pick)];

  async function add() {
    if (!q) return;
    setBusy(true); setError(undefined);
    try {
      const out = await api<{ url: string }>("/me/credits/checkout", { method: "POST", body: { dollars: Math.round(q.creditMicro / 1_000_000), method } });
      location.assign(out.url);
    } catch (e) { setError(problem(e)); setBusy(false); }
  }

  return (
    <section className="card small ai-credit" id="credits" aria-labelledby="ai-credit-h">
      <header className="card-top"><h2 className="card-h" id="ai-credit-h">AI credit</h2><p>Neo and bright's AI tools draw on one balance. {money(state.freeMicro)} of it is free this month{state.freeOpen ? "" : ", used up for everyone until next month"}.</p></header>
      <p className="ai-credit-left"><b>{money(state.availableMicro)}</b> available{state.paidMicro > 0 && <span className="muted"> · {money(state.paidMicro)} added</span>}</p>
      {state.availableMicro < LOW_MICRO && <p role="status">Low AI credit.{state.topUp ? " Add some below to keep using it." : ""}</p>}
      {credit?.typicalMicro !== undefined && <p className="muted">A Neo question costs about {money(credit.typicalMicro)}.</p>}
      {state.pending > 0 && <p className="muted" role="status">A payment is still clearing. A bank debit can take a few business days.</p>}
      {state.topUp && (
        <fieldset className="ai-credit-add">
          <legend>Add credit</legend>
          <Pick label="Amount" value={pick} onChange={(v) => v && setPick(v)}
            options={[...state.topUp.card.map((c, i) => [String(i), c.credit.replace(".00", "")] as const), [OTHER, "Other"] as const]} />
          {pick === OTHER && (
            <label className="ai-credit-custom">
              <span>Dollars ({limits.minDollars} to {limits.maxDollars})</span>
              <input type="number" inputMode="numeric" min={limits.minDollars} max={limits.maxDollars} step={1} value={custom} onChange={(e) => setCustom(e.target.value)} />
            </label>
          )}
          <Pick label="How to pay" value={method} onChange={(v) => v && setMethod(v)} options={METHODS} />
          {pick === OTHER && typeof typed === "string" && <p className="muted" role="alert">{typed}</p>}
          {q && (
            <dl className="ai-credit-sum">
              <div><dt>Credit</dt><dd><b>{q.credit}</b></dd></div>
              <div><dt>{method === "bank" ? "Bank" : "Card"} fee ({q.feePercent}%)</dt><dd>+{q.fee}</dd></div>
              <div><dt>You pay</dt><dd>{q.charge}</dd></div>
            </dl>
          )}
          {error && <p className="muted" role="alert">{error}</p>}
          <button className="btn btn-primary" type="button" disabled={busy || !q} onClick={() => void add()}>{q ? `Add ${q.credit}` : "Add credit"}</button>
        </fieldset>
      )}
      {/* With no top-up form there is no other place to say a read failed */}
      {error && !state.topUp && <p className="muted" role="alert">{error}</p>}
      <details className="ai-credit-how n1-fold n1-more">
        <summary>How the price is set</summary>
        <p>Each AI call costs what Amazon Bedrock charges for its tokens, plus $0.000025 for the servers that run it. Credit is added at exactly what you pay minus the {method === "bank" ? "bank" : "card"} fee, so nothing is added for profit. It never expires and unused credit is refundable.</p>
      </details>
      {state.history.length > 0 && (
        <details className="ai-credit-log n1-fold n1-more">
          <summary>History</summary>
          <table>
            <thead><tr><th scope="col">Date</th><th scope="col">Action</th><th scope="col" className="num">Amount</th><th scope="col" className="num">Balance</th></tr></thead>
            <tbody>
              {(all ? state.history : state.history.slice(0, FIRST)).map((e) => (
                <tr key={e.id}>
                  <td>{new Date(e.at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</td>
                  <td>{what(e)}</td>
                  <td className="num">{e.micro > 0 ? "+" : "−"}{exact(Math.abs(e.micro))}</td>
                  <td className="num">{exact(e.balanceMicro)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!all && state.history.length > FIRST || state.history.length < (state.total ?? 0)) && <button type="button" className="btn" onClick={() => void showAll()}>Show all {Math.max(state.total ?? 0, state.history.length)}</button>}
        </details>
      )}
      <CloseAll />
    </section>
  );
}
