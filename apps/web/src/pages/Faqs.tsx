// apps/web/src/pages/Faqs.tsx - Public FAQs at /1NEON/faqs: questions grouped by topic, each opening
// in place with its own link, and a search box that knows everyday words. The text lives in
// src/help/faqs.md; parsing, anchors, and search are in lib/faq.ts.


import { CloseAll } from "../lib/portal/close-all.tsx";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router";
import { Markdown, marked } from "../components/Markdown.tsx";
import { OutLink } from "../lib/portal/out-link.tsx";
import { PublicLinks, SiteFrame } from "../components/SiteFrame.tsx";
import { useDocumentScroll } from "../lib/portal/edge.ts";
import { decodeHash } from "../lib/hash.ts";
import { useSiteTheme } from "../lib/sitetheme.ts";
import source from "../help/faqs.md?raw";
import { marker, matches, parse, type Question } from "../lib/faq.ts";
import "../styles/split/public-work.css";
import "../styles/split/public.css";
import "../styles/split/home-public-work.css";


// The FAQ, parsed once from its source
const FAQ = parse(source);


/** Copy a question's address, so one answer can be sent on its own */
function CopyLink({ item }: { item: Question }) {
  const [copied, setCopied] = useState(false);
  const url = `${location.origin}/1NEON/faqs#${item.id}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (an older browser, or permission refused): the link itself still works
      location.hash = item.id;
    }
  };
  return (
    <p className="faq-link small">
      <a href={`#${item.id}`} onClick={(e) => { e.preventDefault(); void copy(); }} aria-label={`Copy a link to "${item.q}"`}>Copy link</a>
      <span role="status" className="muted">{copied ? " Copied." : ""}</span>
    </p>
  );
}


/** The FAQs page, readable without signing in */
export function Faqs() {
  // The page scrolls as the document here, so the status-bar tap returns to the top
  useDocumentScroll();
  useSiteTheme();
  const [q, setQ] = useState("");
  // The question a link points at (#id) opens on arrival and scrolls into view
  const { hash } = useLocation();
  const target = decodeHash(hash);
  useEffect(() => {
    if (target) document.getElementById(target)?.scrollIntoView({ block: "start" });
  }, [target]);
  // Matching questions only, while something is typed
  const topics = useMemo(() => {
    if (!q.trim()) return FAQ.topics;
    return FAQ.topics.map((x) => ({ ...x, items: x.items.filter((i) => matches(i, q)) })).filter((x) => x.items.length);
  }, [q]);
  // The typed words are marked in each shown question and answer
  const mark = useMemo(() => marker(q), [q]);
  const [said, setSaid] = useState("");
  useEffect(() => {
    if (!q.trim()) { setSaid(""); return; }
    const n = topics.reduce((a, t) => a + t.items.length, 0);
    const t = window.setTimeout(() => setSaid(n ? `${n} ${n === 1 ? "answer" : "answers"} match` : "No answers match"), 500);
    return () => window.clearTimeout(t);
  }, [q, topics]);
  return (
    <SiteFrame>
    <main id="main" data-type="reading" className="content legal-doc pub-page faqs" style={{ maxWidth: "47.5rem", margin: "0 auto" }}>
      <h1 className="page-title">FAQs</h1>
      <Markdown source={FAQ.intro} />
      <input type="search" aria-label="Search the FAQs" placeholder="Search the FAQs" value={q} onChange={(e) => setQ(e.target.value)} className="faq-search" />
      {/* One quiet count after typing settles; focus stays in the box (AP-08) */}
      <p className="sr" role="status">{said}</p>
      {topics.length === 0 && <p className="muted">No answers match. Email <OutLink href="mailto:hello@neon1.tech">hello@neon1.tech</OutLink> for help.</p>}
      {topics.map((t) => (
        <section key={t.name}>
          <h2 className="section-h">{t.name}</h2>
          {t.items.map((i) => (
            <details key={i.id} id={i.id} className="faq n1-fold" open={Boolean(q.trim()) || i.id === target}>
              <summary><span>{marked(i.q, mark)}</span></summary>
              <Markdown source={i.a} mark={mark} />
              <CopyLink item={i} />
            </details>
          ))}
          <CloseAll />
        </section>
      ))}
      <PublicLinks />
    </main>
    </SiteFrame>
  );
}
