// apps/web/src/pages/Legal.tsx - Public legal pages under /1NEON: privacy, terms, cookies, and the
// service agreement.
// Readable without signing in.


import { AGREEMENT_TEXT } from "@1neon/domain";
import { Markdown } from "../components/Markdown.tsx";
import { PageIndex } from "../components/PageIndex.tsx";
import { PublicBar } from "../components/PublicBar.tsx";
import { PublicFooter } from "../components/PublicFooter.tsx";
import { useDocumentScroll } from "../lib/edge.ts";
import { useSiteTheme } from "../lib/sitetheme.ts";
import cookies from "../legal/cookie-notice.md?raw";
import privacy from "../legal/privacy-policy.md?raw";
import terms from "../legal/terms-of-use.md?raw";
import "../styles/split/public-work.css";
import "../styles/split/public.css";
import "../styles/split/home-public-work.css";


// Privacy, terms, and cookies are copies of neon1-corpus policies, written by scripts/legal.mjs: edit
// the corpus, then refresh them here, so the portal and the Knowledge Center never disagree
// The service agreement comes from the domain package, so the page and what clients sign are one text
const DOCS = { privacy, terms, cookies, agreement: AGREEMENT_TEXT } as const;


/** One legal document, with links to the others */
export function Legal({ doc }: { doc: keyof typeof DOCS }) {
  // The page scrolls as the document here, so the status-bar tap returns to the top
  useDocumentScroll();
  const [look, setLook] = useSiteTheme();
  return (
    <>
    <PublicBar theme={look} onChange={setLook} back />
    <main className="content legal-doc pub-page" style={{ maxWidth: "47.5rem", margin: "0 auto" }}>
      {/* Rendered from Markdown, then links to the other two documents */}
      <Markdown source={DOCS[doc]} />
      <PageIndex key={doc} within="main.legal-doc" />
    </main>
    <PublicFooter />
    </>
  );
}
