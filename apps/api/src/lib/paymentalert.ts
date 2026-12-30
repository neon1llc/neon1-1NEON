// apps/api/src/lib/paymentalert.ts - The alert neon1 gets about one payment.


import { money, type Item, type Project, type Tenant } from "@1neon/domain";
import { isDev, testActor, testRun } from "../dev-guard.ts";
import type { Alert } from "./alert.ts";
import type { Kit } from "./kit.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";


export interface About { t: Tenant; p: Project; invoice: Item; id: string; state: string; amountCents: number; why: string; title: string; said: (amount: string, number: string) => string }

/** An alert to neon1 about one payment, with the client and invoice named */
export async function paymentAlert(k: Pick<Kit, "repo" | "cfg">, x: About): Promise<Alert> {
  const { cfg, repo } = k, { t, p, invoice } = x;
  const number = String(invoice.fields.number), amount = money(x.amountCents);
  const url = `${cfg.publicUrl}/1NEON/o/${t.slug}/projects/${p.key}/execute?invoice=${invoice.id}`;
  const said = x.said(amount, number);
  const mail = factMail({
    kicker: "payment", title: x.title, sub: `${p.key} · ${t.name}`,
    preheader: said,
    figure: { kind: "amount", value: amount, note: `For ${number}, ${x.state}`, tone: "warn" },
    intro: [said, x.why],
    facts: [{ k: "Stripe", v: x.id }],
    action: { label: "Open the invoice", url },
    why: "You run 1NEON.",
  });
  // A test organization's alert is logged marked test and sent to nobody, as the reminders do (routes/reminders.ts)
  const test = testRun(cfg, t) || (isDev(cfg) && (await repo.listMembers(t.id)).every((m) => cfg.operatorEmails.includes(m.email.toLowerCase()) || testActor(m.email)));
  return {
    testRun: test, severity: "important", title: `${x.title}: ${t.name}`, text: said, source: "payment-missed",
    url, to: cfg.operatorEmails, mail: { subject: subjectOf(x.title, `${number} ${t.name}`), text: mail.text, html: mail.html, as: "alerts" },
  };
}
