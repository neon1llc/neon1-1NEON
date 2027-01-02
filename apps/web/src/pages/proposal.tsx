// apps/web/src/pages/proposal.tsx - /o/:slug/projects/:key/proposal: the project's proposal (a quick fix's quote) as one document on
// neon1's sheet: the figures a decision turns on first, the options with their weight, then costs, who does what, and the agreement,
// ready to read, print, save as a PDF, or download as Word. It shows an issued revision exactly as it was frozen (?r=2 for an earlier
// one), or the live draft (?draft=1) built from the project's records the same way Issue freezes them.


import { PageIndex } from "../components/page-index.tsx";
import { canApprove, isOwnOrg, atEnd, isQuickFix, buildSnapshot, decisionsInForce, DecisionFields, discoveryOf, dollars, hoursRange, hoursText, noteHead, paymentPlan, priceCheckDue, priceMeaning, priceOf, proposalRef, purchaseLine, revisions, todayIn, type Item, type ProposalFields, type ProposalSnapshot } from "@1neon/domain";
import { useEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { gate } from "../components/reads.tsx";
import { Figures, longDate, Part, Points, Sheet, Sub } from "../components/sheet.tsx";
import { runIn } from "../lib/report-text.ts";
import { timeFigure } from "../lib/time-figure.ts";
import { Trail, useTopBar } from "../components/shell.tsx";
import { DocTools } from "../components/doc-tools.tsx";
import { Empty, useToast } from "../components/ui.tsx";
import { DEMO } from "../lib/api.ts";
import { downloadDocx, FICTIONAL, type Acceptance } from "../lib/docx.ts";
import { problem, useMembers, useProject, useProjects } from "../lib/hooks.ts";
import { useOrg, useSession } from "../lib/context.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


/** An option's details as written: paragraphs, "- " lists, and short "Label:" lines as subheads */
function Body({ text }: { text: string }) {
  const blocks = text.replace(/\r\n?/g, "\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        const head = /^[^-].{0,40}:$/.test(lines[0]!) ? lines.shift()! : undefined;
        const list = lines.length > 0 && lines.every((l) => l.startsWith("- "));
        return (
          <div key={i} className="sh-block">
            {head && <Sub>{head.slice(0, -1)}</Sub>}
            {list ? <Points>{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</Points> : lines.length > 0 && <p>{lines.join(" ")}</p>}
          </div>
        );
      })}
    </>
  );
}


/** The proposal for one project, from its key: an issued revision, or the draft */
export function ProposalPage() {
  const { org, summary, access } = useOrg();
  const me = useSession();
  const { key } = useParams();
  const [params] = useSearchParams();
  const projects = useProjects(org.id);
  const pid = projects.data?.find((p) => p.key === key)?.id;
  const detail = useProject(org.id, pid);
  const members = useMembers(org.id);
  const base = `/o/${summary.slug}/projects/${key}`;
  // A quick fix's one revision is its quote: the same frozen document, named for what it is
  const quick = isQuickFix(projects.data?.find((p) => p.key === key));
  useTopBar(<Trail full={<><Link to={`/o/${summary.slug}/projects`}>Projects</Link> / <Link to={base}>{key}</Link> / {quick ? "Quote" : "Proposal"}</>} up={{ label: key ?? "Project", to: base }} />, [key, summary.slug, quick]);
  const out = { to: base, label: "Back to the project" };
  const waitList = gate([projects], { out });
  if (waitList) return waitList;
  if (!pid) return <Empty text={`There's no project ${key} in ${atEnd(org.name)}`} action={<Link className="btn btn-ghost" to={`/o/${summary.slug}/projects`}>All projects</Link>} />;
  const wait = gate([detail], { out });
  if (wait || !detail.data) return wait;
  const { project: p, items } = detail.data;
  const revs = revisions(items);
  const asked = Number(params.get("r")) || undefined;
  const shown = params.get("draft") === "1" ? undefined : asked ? revs.find((r) => r.p.rev === asked) : revs.at(-1);
  if (asked && !shown) return <Empty text={`${p.key} has no revision ${asked}.`} action={<Link className="btn btn-ghost" to={`${base}/proposal`}>Latest revision</Link>} />;
  // The draft: what Issue would freeze now. Its option IDs say "draft" until it's issued
  let snapshot: ProposalSnapshot;
  if (shown) snapshot = shown.p.snapshot;
  else {
    const latest = revs.at(-1);
    const people = (members.data ?? []).filter((m) => m.status !== "deactivated").map((m) => ({ userId: m.userId, name: m.name || m.email, title: m.title, email: m.email, admin: m.access === "admin" && !m.neon1 && m.status === "joined" }));
    snapshot = buildSnapshot({ project: p, items, orgName: org.name, people, number: latest?.p.number ?? 0, rev: (latest?.p.rev ?? 0) + 1 });
    for (const o of snapshot.options) o.code = latest ? o.code : `Draft ${o.letter}`;
  }
  if (!snapshot.options.length) {
    return <><h1 className="sr">Proposal</h1><Empty text="There's no proposal yet. It's ready once neon1 shares options for this project." action={<Link className="btn btn-ghost" to={`${base}/needs#options`}>Options</Link>} /></>;
  }
  // Decisions made on the revision shown, newest last; the one in force is marked
  const decided = shown ? items.filter((i) => i.kind === "decision" && i.fields.proposalId === shown.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt)) : [];
  const live = decisionsInForce(items).map((d) => d.id);
  const inForce = decided.filter((d) => live.includes(d.id)).at(-1)?.id;
  // Someone who can approve it goes on from the page they read it on, as an invoice's reader pays there. The choice itself stays where the options stand side by side
  const latest = shown && shown.id === revs.at(-1)?.id && !priceCheckDue(shown.p, todayIn(org.timeZone)) && !p.archived && !p.ended;
  const open = latest && !decided.length && !me.operator && items.some((i) => i.kind === "option" && i.status === "proposed") && canApprove({ userId: me.user.id, operator: false, strongSession: false }, access, p.people, isOwnOrg(org.slug)).ok;
  const decide = open ? (quick ? "Approve the quote" : snapshot.options.length > 1 ? "Choose an option" : "Approve") : undefined;
  return <Proposal ended={!!p.ended} decide={decide} snapshot={snapshot} rev={shown?.p} latestRev={revs.at(-1)?.p.rev} decided={decided} inForce={inForce} timeZone={org.timeZone} slug={summary.slug} base={base} quick={quick} />;
}


/** One acceptance as printed: who approved which option ID, when, and on what conditions */
function acceptanceOf(d: Item): Acceptance | undefined {
  const r = DecisionFields.safeParse(d.fields);
  if (!r.success) return undefined;
  const f = r.data;
  return { name: f.approverName || f.approverEmail || "A member", email: f.approverEmail, code: f.code ?? "", title: f.terms?.title ?? d.title.replace(/^Approved: /, ""), at: f.approvedAt, conditions: f.conditions || undefined, initials: f.initials, signature: f.signature };
}


/** The price across the options, the lowest to the highest, or the one price; undefined when none is written */
function priceFigure(options: ProposalSnapshot["options"]) {
  const priced = options.map((o) => priceOf(o.fields));
  if (priced.length && priced.every(Boolean)) {
    const lows = priced.map((p) => (p!.kind === "fixed" ? p!.totalCents : p!.lowCents));
    const highs = priced.map((p) => (p!.kind === "fixed" ? p!.totalCents : p!.highCents));
    const lo = Math.min(...lows), hi = Math.max(...highs);
    return lo === hi ? dollars(lo) : `${dollars(lo)} to ${dollars(hi)}`;
  }
  const words = [...new Set(options.map((o) => o.fields.cost).filter(Boolean))];
  return words.length && words.length <= 2 ? words.join(" or ") : undefined;
}

/** The document itself, from a frozen snapshot (or the draft's); it reads top to bottom like the page */
function Proposal({ ended, decide, snapshot: s, rev, latestRev, decided, inForce, timeZone, slug, base, quick = false }: { ended: boolean; decide?: string; snapshot: ProposalSnapshot; rev?: ProposalFields; latestRev?: number; decided: Item[]; inForce?: string; timeZone?: string; slug: string; base: string; quick?: boolean }) {
  const toast = useToast();
  const ref = rev ? proposalRef(rev.number, rev.rev) : undefined;
  // A quick fix says "Quote" wherever a project says "Proposal"
  const word = quick ? "Quote" : "Proposal";
  const title = ref ? `${word} ${ref}` : `${word} draft`;
  // The browser tab and a saved PDF are named for the proposal
  useEffect(() => {
    const was = document.title;
    document.title = `${title} · ${s.orgName} · 1NEON`;
    return () => { document.title = was; };
  }, [title, s.orgName]);
  const stale = rev && !ended && !decided.length && priceCheckDue(rev, todayIn(timeZone));
  const older = rev && latestRev && rev.rev < latestRev;
  const accepted = decided.find((d) => d.id === inForce) ?? decided.at(-1);
  const docx = async () => {
    if (!rev) return;
    try {
      await downloadDocx(rev, s, slug, { accepted: accepted && acceptanceOf(accepted), fictional: DEMO ? FICTIONAL : undefined });
    } catch (e) {
      toast(problem(e));
    }
  };
  const prepared = s.preparedFor ? `${s.preparedFor.name}${s.preparedFor.title ? `, ${s.preparedFor.title}` : ""}` : s.orgName;
  const codes = s.options.map((o) => o.code).join(" / ");
  const { today, learned } = discoveryOf(s);
  const say = decide && <Link className="btn btn-primary btn-sm" to={`${base}/needs#options`}>{decide}</Link>;
  return (
    <>
      {/* Only on screen: the way back, print or save, and Word */}
      {/* A quick fix has no Word copy: the quote is read here, or printed */}
      <DocTools label="Proposal actions" back={{ to: `${base}/needs#options`, label: quick ? "Back to the quote" : "Back to options" }} onWord={rev && !quick ? () => void docx() : undefined}>
        {say}
      </DocTools>
      {/* Where this copy stands: a draft, an earlier revision, or one past its price check */}
      {!rev && <p className="pp-state" role="status">Draft, not issued. It shows the project as it is now. neon1 issues it as a numbered revision before an option can be approved.</p>}
      {older && <p className="pp-state" role="status">This is an earlier revision. <Link to={`${base}/proposal`}>Read the latest, r{latestRev}</Link>.</p>}
      {stale && <p className="pp-state warn" role="status">Prices may have changed since {longDate(rev!.issuedAt)}. Ask neon1 to refresh this proposal before choosing an option.</p>}
      <PageIndex key={rev ? rev.issuedAt : "draft"} within="article.proposal" />
      <Sheet
        className={`proposal${stale || older ? " pp-faded" : ""}`}
        kind={word} who={`For ${s.orgName}`} title={s.project.name} sweep
        line={[[s.project.key, ref ? `ID ${ref}` : "Draft, not issued", rev && `Issued ${longDate(rev.issuedAt)}`], [`Prepared for ${prepared}, by neon1 LLC`]]}
        foot={{ kind: word, id: ref, title: s.project.name, date: rev ? longDate(rev.issuedAt) : "Draft, not issued", note: DEMO ? "Fictional sample" : undefined }}
        end={<p>Prepared by neon1 LLC · hello@neon1.tech</p>}
      >
        {/* The fictional label, on screen and in every printed page's footer */}
        {DEMO && <p className="sh-fict">{FICTIONAL}</p>}

        {/* The figures a decision turns on, those that have a value */}
        <Figures label="At a glance" items={[
          { label: "Price", value: priceFigure(s.options) },
          { label: "Time to finish", value: timeFigure(s.options) },
          { label: "Wanted by", value: s.project.targetDate && longDate(s.project.targetDate) },
          { label: "Prices good until", value: rev && longDate(rev.checkBy) },
        ].filter((f) => f.value)} />
        {rev?.note && <p className="sh-note"><b>{noteHead(rev.rev)}:</b> {rev.note}</p>}

        {(s.project.summary || s.requests.length > 0 || s.learned.length > 0) && <Part title="Discovery">
          {s.project.summary && <><Sub>What it is</Sub><p>{s.project.summary}</p></>}
          {today && <><Sub>How it works today</Sub><p>{today}</p></>}
          {s.requests.length > 0 && (
            <>
              <Sub>What you asked for</Sub>
              <Points>{s.requests.map((r, i) => <li key={i}>{r.title}{r.body ? `. ${r.body}` : ""}</li>)}</Points>
            </>
          )}
          {learned.length > 0 && (
            <>
              <Sub>What we learned</Sub>
              <Points>{learned.map((q, i) => <li key={i}><b>{runIn(q.title)}</b> {q.body}</li>)}</Points>
            </>
          )}
        </Part>}

        {(s.project.outcome || s.measures.length > 0 || s.requirements.length > 0) && <Part title="Objectives">
          {s.project.outcome && <><Sub>The result</Sub><p>{s.project.outcome}</p></>}
          {s.measures.length > 0 && (
            <>
              <Sub>How we'll know it worked</Sub>
              <Points>{s.measures.map((m, i) => <li key={i}>{m}</li>)}</Points>
            </>
          )}
          {s.requirements.length > 0 && (
            <>
              <Sub>Requirements</Sub>
              <Points>{s.requirements.map((r, i) => <li key={i}>{r.title} <span className="sh-muted">({r.priority === "must" ? "must have" : r.priority === "could" ? "nice to have" : "should have"})</span></li>)}</Points>
            </>
          )}
        </Part>}

        {s.constraints.length > 0 && (
          <Part title="Constraints and assumptions">
            <Points>{s.constraints.map((c, i) => <li key={i}>{c.title}{c.body ? `. ${c.body}` : ""}</li>)}</Points>
          </Part>
        )}

        <Part title="Options">
          {s.options.map((o) => {
            const f = o.fields;
            const price = priceOf(f);
            const basis = f.basis ?? [];
            return (
              <div key={o.id} className={`sh-option${f.recommended ? " rec" : ""}`}>
                <div className="sh-option-head">
                  <span className="sh-code">{o.code}</span>
                  <h3>{o.title}</h3>
                  {f.recommended && <span className="sh-tag">recommended</span>}
                </div>
                <dl className="sh-ofigs">
                  {f.cost && <div><dt>Price</dt><dd>{f.cost}</dd></div>}
                  {f.timeline && <div><dt>Time to finish</dt><dd>{f.timeline}</dd></div>}
                  {f.hours && <div><dt>neon1's time</dt><dd>{f.hours}</dd></div>}
                </dl>
                {o.adds && <p><b>Adds to:</b> {o.adds}, which stays in force. This price is on top of it.</p>}
                <Body text={o.body} />
                {f.why && <p><b>{f.recommended ? "Why neon1 recommends it" : "When to pick it"}:</b> {f.why}</p>}
                {f.result && <p><b>Target result:</b> {f.result}</p>}
                {f.outsideCosts && <p><b>Paid directly by you:</b> {f.outsideCosts}</p>}
                {f.ifEndedEarly && <p><b>If it ends early:</b> {f.ifEndedEarly}</p>}
                {/* The price, opened up: what kind it is, the work behind the hours, and when it's paid */}
                {price && (
                  <>
                    <Sub>How the price adds up</Sub>
                    <p>{priceMeaning(price, !DEMO)}</p>
                    {basis.length > 0 && (
                      <table className="sh-table narrow">
                        <thead><tr><th>Work</th><th className="sh-num">Expected</th></tr></thead>
                        <tbody>
                          {basis.map((b, i) => <tr key={i}><td>{b.work}</td><td className="sh-num">{hoursText(b.hours)}</td></tr>)}
                          <tr className="sh-total"><td>Total{price.kind === "estimate" && price.hoursLow !== price.hoursHigh ? `, within a range of ${hoursRange(price)}` : ""}</td><td className="sh-num">{hoursText(basis.reduce((n, b) => n + b.hours, 0))}</td></tr>
                        </tbody>
                      </table>
                    )}
                    <p><b>When you pay:</b> {paymentPlan(price).join("; ")}.</p>
                  </>
                )}
                {f.purchases.length > 0 && (
                  <>
                    <Sub>Expected purchases</Sub>
                    <Points>{f.purchases.map((x, i) => <li key={i}>{purchaseLine(x)}</li>)}</Points>
                  </>
                )}
              </div>
            );
          })}
        </Part>

        <Part title="Costs">
          <table className="sh-table cards">
            <thead><tr><th>Option</th><th>neon1's time</th><th>Timeline</th><th className="sh-num">Price</th><th>Paid directly by you</th></tr></thead>
            <tbody>
              {s.options.map((o) => (
                <tr key={o.id}>
                  <td data-label="Option"><span className="sh-code">{o.code}</span> {o.title}{o.fields.recommended && <> <span className="sh-tag">recommended</span></>}</td>
                  <td data-label="neon1's time">{o.fields.hours || "—"}</td>
                  <td data-label="Timeline">{o.fields.timeline || "—"}</td>
                  <td className="sh-num" data-label="Price">{o.fields.cost || "—"}</td>
                  <td data-label="Paid directly by you">{o.fields.outsideCosts || "None"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="sh-note">Prices are for the work described. A fixed price is the whole price for that work. An estimate is billed for the hours worked{DEMO ? "" : ", at the rate shown"}, and never above its high end unless you approve a change first. Accounts and subscriptions are in your name and billed to you directly, so nothing is marked up and nothing is lost if we stop working together. Items to buy are bought by you, unless you agree with your initials that neon1 buys them, paid back at cost with the receipt.</p>
        </Part>

        {/* Shared and individual responsibilities, in the "You will / neon1 will" pairs of neon1's proposals */}
        <Part title="What each of us will do">
          <table className="sh-table halves">
            <thead><tr><th>You will</th><th>neon1 will</th></tr></thead>
            <tbody>
              <tr><td>Name one person who decides{s.deciders.length ? ` (${s.deciders.join(" or ")})` : ""}, and answer questions within two business days.</td><td>Say when neon1 is working and what it will do, and answer your questions within one business day.</td></tr>
              <tr><td>Give the access listed below, in your own accounts{s.assets.length ? `: ${s.assets.join(", ")}` : ""}.</td><td>Use only the access the work needs, keep your information confidential, and hand back or remove it at handover.</td></tr>
              {s.files.length > 0 && <tr><td>Send what neon1 asked for: {s.files.join("; ")}.</td><td>Keep what you send in this project only, and use it only for this work.</td></tr>}
              <tr><td>Make time for testing and a short training for the people who'll use it.</td><td>Test against the measures above, show you the result, and train your team.</td></tr>
              <tr><td>Buy what the chosen option lists, in your name, and keep the receipts with the project.</td><td>Leave a runbook and every login in your name, and fix defects found in the first 30 days at no charge.</td></tr>
            </tbody>
          </table>
          <p className="sh-note">If something outside either of our control holds the work up, such as a vendor, a delivery, or an approval from a landlord, neon1 will pause the timeline, tell you the same day, and give you a new date.</p>
        </Part>

        <Part title="Comments and agreement">
          <Points>
            <li>{rev ? <>Prices were checked on {longDate(rev.issuedAt)}. After {longDate(rev.checkBy)}, ask neon1 to refresh them before choosing. Refreshing issues the next revision.</> : "Prices are checked when this proposal is issued, and rechecked after 30 days."}</li>
            <li>Choosing an option, by signing below or approving it in 1NEON, accepts that option's scope and price, and what each of us will do. It isn't a bill. Work begins under our service agreement, signed once before any paid work.</li>
            <li>Neither of us adds work or cost without a written change, approved with initials or as an option in the next revision.</li>
            <li>For questions or changes, reply in 1NEON, upload a marked-up copy of this document, write to hello@neon1.tech, or call +1 424-326-3661.</li>
          </Points>
          {decided.length ? decided.map((d) => {
            const a = acceptanceOf(d);
            if (!a) return null;
            return (
              <div className="sh-accepted" key={d.id}>
                <Sub>Accepted in 1NEON{d.id !== inForce ? " (later replaced)" : ""}</Sub>
                <p><b>{a.name}</b>{a.email ? ` (${a.email})` : ""} approved <b>{a.code}</b> ({a.title}) on {longDate(a.at)}.</p>
                {a.initials && <p>Initialed <b>{a.initials}</b>: neon1 buys the items marked for it, paid back at cost with the receipt.</p>}
                {a.conditions && <p><b>Conditions:</b> {a.conditions}</p>}
                {a.signature && <p>Signed electronically as <span className="sign-name">{a.signature.typedName}</span>. Fingerprint of the signed terms: <code>{a.signature.hash.slice(0, 16)}</code>.</p>}
                <p className="sh-note">1NEON keeps this revision and the approved terms exactly as shown, with who approved and when. Neither can be edited afterwards.</p>
              </div>
            );
          }) : (
            <div className="sh-agree">
              <p>I, <span className="sh-blank" /> (print name), choose option {codes} for {atEnd(s.orgName)}</p>
              <ul className="sh-boxes" aria-label="Options">{s.options.map((o) => <li key={o.id}>{o.code}</li>)}</ul>
              <div className="sh-sign-blocks">
                {[["Client", ""], ["neon1 LLC", ""]].map(([party, name]) => (
                  <div className="sh-sign" key={party}>
                    <p className="sh-party">{party}</p>
                    <div className="sh-f"><span className="sh-f-fill">{name}</span><span className="sh-f-label">Name</span></div>
                    <div className="sh-f-row">
                      <div className="sh-f"><span className="sh-f-fill" /><span className="sh-f-label">Signature</span></div>
                      <div className="sh-f"><span className="sh-f-fill" /><span className="sh-f-label">Date</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Part>
      </Sheet>
      {/* Someone who read to the end says yes there, without scrolling back up */}
      {say && <div className="pp-tools pp-end">{say}</div>}
    </>
  );
}
