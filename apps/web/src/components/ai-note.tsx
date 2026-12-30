// apps/web/src/components/ai-note.tsx - The line under Neo's question box, in a project or not: what the window reads, and at the end what the
// last answer cost and what AI credit is left (OpenRouter shows a generation's cost and the balance the same way, in the one place
// people look). Hidden where credit is off. Adding credit is a link to the profile, shown only once it is low, so a full balance asks for nothing.


import { useEffect, type ReactNode } from "react";
import { loadAiCredit, LOW_MICRO, money, useAiCredit } from "../lib/aicredit.ts";
import { Link } from "react-router";


/** The note row: `children` on the left, the balance at the end */
export function AiNote({ children }: { children: ReactNode }) {
  const { credit, last } = useAiCredit();
  useEffect(() => { void loadAiCredit(); }, []);
  return (
    <p className="n1chat-note n1chat-credit">
      <span>{children}</span>
      {credit && (
        <span className="n1chat-bal" aria-live="polite">
          {last !== undefined ? `${money(last)} · ` : credit.typicalMicro !== undefined && `About ${money(credit.typicalMicro)} a question · `}
          {credit.availableMicro < LOW_MICRO && "Low: "}{money(credit.availableMicro)} left
          {credit.availableMicro < LOW_MICRO && <> <Link to="/me#credits">Add credit</Link></>}
        </span>
      )}
    </p>
  );
}
