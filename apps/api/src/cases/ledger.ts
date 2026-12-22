// apps/api/src/cases/ledger.ts - Reconcile the money and hours explicitly recorded in case events.


import { InvoiceFields, RecordPaymentInput, TimeFields, UpdateInvoiceInput, invoiceTotal, lineCents, parseMoney, type InvoiceFields as Invoice, type TimeFields as Time } from "@1neon/domain";
import type { Case } from "./schema.ts";


// An invoice as the case's events build it up, before checking totals and payments
type LedgerInvoice = {
  fields?: Invoice;
  type: unknown;
  project?: string;
  appliesTo?: string;
  status: "unknown" | "draft" | "issued" | "void";
  paid: number;
  refs: Set<string>;
  hours?: { described: number; logged: number };
};

// A time entry and the project it's for
type LedgerTime = { project?: string; fields: Time };

// Case references name returned records rather than their generated IDs.
function reference(value: unknown): string | undefined {
  return typeof value === "string" ? /^\{([a-z]+:[a-z0-9-]+)\}$/.exec(value)?.[1] : undefined;
}

/** Check successful, represented calls in order. Suggestions and external events have no numeric record here. */
export function checkLedger(c: Case): { seq: number; message: string }[] {
  const invoices = new Map<string, LedgerInvoice>();
  const times = new Map<string, LedgerTime>();
  const out: { seq: number; message: string }[] = [];

  for (const e of c.events) {
    const call = e.call;
    // Reads can bind existing drafts even when marked as gaps. Failed requests and
    // hypothetical writes never establish a recorded transaction.
    if (!call || (e.fit === "gap" && call.method !== "GET") || !e.expect || e.expect.status < 200 || e.expect.status >= 300) continue;
    const body = call.body && typeof call.body === "object" && !Array.isArray(call.body)
      ? call.body as Record<string, unknown> : {};
    const project = /\/projects\/\{(project:[a-z0-9-]+)\}/.exec(call.path)?.[1];
    const warn = (message: string) => out.push({ seq: e.seq, message });

    // Most time entries have no binding. Keep them for the project-level hour bound.
    const item = /\/items(?:\/\{(item:[a-z0-9-]+)\})?$/.exec(call.path);
    if (item && call.method === "DELETE" && item[1]) times.delete(item[1]);
    if (item && ((call.method === "POST" && body.kind === "time") || (call.method === "PATCH" && times.has(item[1] ?? "")))) {
      const key = call.bind ?? item[1] ?? `time@${e.seq}`;
      const fields = body.fields && typeof body.fields === "object" ? body.fields as Record<string, unknown> : {};
      const next = { ...(times.get(key)?.fields ?? {}), ...fields };
      for (const [name, value] of Object.entries(next)) if (value === null) delete next[name as keyof typeof next];
      // The API assigns invoiceId when it issues a bill.
      delete next.invoiceId;
      const parsed = TimeFields.safeParse(next);
      if (!parsed.success) {
        times.delete(key);
        warn("time entry has invalid date, quarter hours, or no-charge reason");
      } else times.set(key, { project, fields: parsed.data });
      continue;
    }

    // A project read may name an automatically drafted invoice. Its fields remain
    // unknown until the case supplies a successful edit or an explicit draft.
    if (call.method === "GET" && call.bind?.startsWith("invoice:") && !invoices.has(call.bind)) {
      const titles: Record<string, string> = { Deposit: "deposit", "Final invoice": "final", "Progress invoice": "progress", "Purchases at cost": "reimbursement", "Care plan": "retainer", Credit: "credit" };
      const title = /^items\[title=([^\]]+)\]\.id$/.exec(call.pick ?? "")?.[1];
      invoices.set(call.bind, { type: title ? titles[title] : undefined, project, status: "unknown", paid: 0, refs: new Set() });
    }

    // A draft may use API suggestions. Its amount stays unknown until lines are supplied.
    if (call.method === "POST" && /\/invoices$/.test(call.path)) {
      const invoice: LedgerInvoice = { type: body.type, project, appliesTo: reference(body.appliesTo), status: "draft", paid: 0, refs: new Set() };
      // Draft creation accepts lines but tax is set by the draft update route.
      setLines(invoice, { lines: body.lines }, times, warn);
      if (call.bind) invoices.set(call.bind, invoice);
      continue;
    }

    const route = /\/invoices\/\{(invoice:[a-z0-9-]+)\}(?:\/(issue|void|payments))?$/.exec(call.path);
    if (!route) continue;
    const key = route[1]!;
    const invoice = invoices.get(key);
    if (!invoice) {
      if (route[2] === "payments") warn(`payment on ${key} cannot be reconciled without a recorded invoice`);
      continue;
    }
    if (invoice.project && project && invoice.project !== project) {
      warn(`invoice ${key} belongs to another project`);
      continue;
    }
    if (call.method === "PATCH" && !route[2] && (invoice.status === "draft" || invoice.status === "unknown")) {
      invoice.status = "draft";
      setLines(invoice, body, times, warn);
      // Issuance uses the draft's last update time, including a note-only edit.
      if (invoice.hours && invoice.project) invoice.hours.logged = chargeableHours(times, invoice.project);
    } else if (call.method === "POST" && route[2] === "issue") {
      invoice.status = "issued";
      if (invoice.hours && invoice.hours.described > invoice.hours.logged) {
        warn(`invoice ${key} describes ${invoice.hours.described} hourly units, but only ${invoice.hours.logged} chargeable hours were logged by the draft edit`);
      }
      if (invoice.type === "credit") {
        const target = invoices.get(invoice.appliesTo ?? "");
        if (!target || target.status !== "issued" || target.type === "credit" || (target.project && invoice.project && target.project !== invoice.project)) {
          warn(`credit ${key} does not name an issued invoice`);
        } else if (invoice.fields && target.fields) {
          const credits = [...invoices.values()].filter((i) => i.status === "issued" && i.type === "credit" && i.appliesTo === invoice.appliesTo && i.fields);
          if (credits.reduce((sum, i) => sum - invoiceTotal(i.fields!), 0) > invoiceTotal(target.fields)) warn(`credits exceed the total of ${invoice.appliesTo}`);
        }
      }
    } else if (call.method === "POST" && route[2] === "void") {
      if (invoice.paid) warn(`void on ${key} follows a received payment`);
      invoice.status = "void";
    } else if (call.method === "POST" && route[2] === "payments") {
      if (invoice.status !== "issued" || invoice.type === "credit") {
        warn(`payment on ${key} does not name an open bill`);
        continue;
      }
      const amount = body.amountCents;
      if (typeof amount !== "number" || !Number.isSafeInteger(amount) || amount <= 0 || amount > 1_000_000_000) {
        warn(`payment on ${key} needs a positive whole-cent amount`);
        continue;
      }
      const parsedRef = RecordPaymentInput.shape.ref.safeParse(body.ref);
      if (!parsedRef.success) warn(`payment reference on ${key} does not match the billing contract`);
      const ref = parsedRef.success ? parsedRef.data : "";
      if (ref && invoice.refs.has(ref)) warn(`payment reference repeats on ${key}`);
      if (ref) invoice.refs.add(ref);
      invoice.paid += amount;
      if (!invoice.fields) {
        warn(`payment on ${key} cannot be reconciled without explicit invoice lines`);
        continue;
      }
      // Only issued credits against this bill reduce what can be received. Deposits are bills too.
      const credits = [...invoices.values()].filter((i) => i.status === "issued" && i.type === "credit" && i.appliesTo === key && i.fields);
      const due = invoiceTotal(invoice.fields) + credits.reduce((sum, i) => sum + invoiceTotal(i.fields!), 0);
      if (invoice.paid > due) warn(`payments on ${key} total ${invoice.paid} cents, above ${due} cents after credits`);
    }
  }
  return out;
}

// No-charge work stays in the log without contributing to an hourly bill.
function chargeableHours(times: Map<string, LedgerTime>, project: string) {
  return [...times.values()].filter((t) => t.project === project && !t.fields.noCharge)
    .reduce((sum, t) => sum + t.fields.hours, 0);
}

/** Use the billing model's rounding and credit sign. Case references stand in for stored IDs. */
function setLines(invoice: LedgerInvoice, body: Record<string, unknown>, times: Map<string, LedgerTime>, warn: (message: string) => void) {
  if (body.lines === undefined && body.taxCents === undefined) return;
  if (!UpdateInvoiceInput.shape.taxCents.safeParse(body.taxCents).success) {
    invoice.fields = undefined;
    invoice.hours = undefined;
    warn("invoice tax does not match the draft update contract");
    return;
  }
  const lines = body.lines ?? invoice.fields?.lines;
  const clean = Array.isArray(lines) ? lines.map((line: unknown) => {
    if (!line || typeof line !== "object") return line;
    const { ref: _ref, ...rest } = line as Record<string, unknown>;
    return rest;
  }) : lines;
  // A named automatic draft can have unknown type. The lines still have the
  // same shape, but its credit sign and hourly treatment cannot be inferred.
  const parsed = InvoiceFields.safeParse({ type: invoice.type ?? "final", lines: clean, taxCents: body.taxCents ?? invoice.fields?.taxCents ?? 0 });
  if (!parsed.success) {
    invoice.fields = undefined;
    invoice.hours = undefined;
    warn("invoice lines or tax do not match the billing contract");
    return;
  }
  invoice.fields = parsed.data;
  if (body.lines === undefined) return;

  // Some lines state hours and a rate explicitly, including lump-sum lines
  // whose quantity is one. Compare their value using the billing rounding rule.
  let described = 0;
  for (const line of parsed.data.lines) {
    const matches = [...line.text.matchAll(/\b(\d+(?:\.\d+)?)\s+(?:billable\s+)?(?:hours?|hrs?)\s+(?:at|@)\s+\$([\d,]+(?:\.\d{1,2})?)/gi)];
    if (matches.length !== 1) continue;
    const hours = Number(matches[0]![1]);
    const rate = parseMoney(`$${matches[0]![2]}`);
    if (rate === undefined) continue;
    if (lineCents(line) !== Math.round(hours * rate)) {
      warn(`invoice line describes ${hours} hours at ${rate} cents, but totals ${lineCents(line)} cents`);
    }
    // A priced change can quote hours without claiming they were logged.
    // Lump sums also carry no reliable hour quantity for this comparison.
    if (line.qty === hours && !/^\s*change\b/i.test(line.text)) described += hours;
  }
  // A final or progress bill can include earlier work. This is an upper
  // bound using all chargeable project hours, not a claim of exact allocation.
  if ((invoice.type === "final" || invoice.type === "progress") && invoice.project && described) {
    invoice.hours = { described, logged: chargeableHours(times, invoice.project) };
  } else {
    invoice.hours = undefined;
  }
}
