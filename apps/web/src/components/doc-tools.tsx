// apps/web/src/components/doc-tools.tsx - The one toolbar above every document (proposal, quote, invoice, status report,
// closeout), on screen only.


import { FileText, Printer } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Arr } from "./ui.tsx";


/** The way back on the left; Word (where there is one) and Print or PDF on the right, both quiet; the only filled button is a decision
 * on that document (`children`, as the invoice's Pay). On a narrow phone the two keep their icons and drop their words, still named
 * for screen readers */
export function DocTools({ label, back, onWord, children }: { label: string; back: { to: string; label: string }; onWord?: () => void; children?: ReactNode }) {
  return (
    <div className="doc-tools pp-tools" role="group" aria-label={label}>
      <Link className="btn btn-sm doc-back" to={back.to}><Arr mixed /><span><span className="doc-back-to">Back to </span><span className="doc-back-w">{back.label.replace(/^Back to /, "")}</span></span></Link>
      <span className="doc-acts">
        {onWord && <button type="button" className="btn btn-sm" aria-label="Word" title="Word" onClick={onWord}><FileText size={16} aria-hidden="true" /><span className="doc-word">Word</span></button>}
        <button type="button" className="btn btn-sm" aria-label="Print or PDF" title="Print or PDF" onClick={() => window.print()}><Printer size={16} aria-hidden="true" /><span className="doc-word">Print or PDF</span></button>
        {children}
      </span>
    </div>
  );
}
