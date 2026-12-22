// apps/web/src/components/Reply.tsx - A reply's text as paragraphs and lists (Trin's answers): links inside 1NEON go through the router;
// links that leave the app open a new tab and take the site's northeast arrow (n1chat-ext).


import { Link } from "react-router";
import { blocks, type List, type Piece } from "../lib/neo.ts";



// One line of a reply: plain text, bold and links
function Line({ parts }: { parts: Piece[] }) {
  return (
    <>
      {parts.map((p, i) =>
        "href" in p ? (
          p.inside ? <Link key={i} className="n1chat-link" to={p.href.slice("/1NEON".length) || "/"}>{p.text}</Link> : <a key={i} className="n1chat-link n1chat-ext" href={p.href} target="_blank" rel="noopener">{p.text}</a>
        ) : p.bold ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>,
      )}
    </>
  );
}

// A list, with any list under one of its items inside that item
function Items({ list }: { list: List }) {
  const rows = list.items.map((l, j) => <li key={j}><Line parts={l} />{list.under?.[j] && <Items list={list.under[j]!} />}</li>);
  return list.kind === "ul" ? <ul>{rows}</ul> : <ol>{rows}</ol>;
}

// A reply's text as paragraphs and lists
export function Reply({ text }: { text: string }) {
  return (
    <>
      {blocks(text).map((b, i) =>
        b.kind === "p" ? <p key={i}>{b.lines.map((l, j) => <span key={j}>{j > 0 && <br />}<Line parts={l} /></span>)}</p> : <Items key={i} list={b} />,
      )}
    </>
  );
}
