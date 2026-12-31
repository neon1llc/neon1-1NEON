// apps/web/src/pages/contact.tsx - Every way to reach neon1 from inside 1NEON, for any account (a new
// account included): email, call or text, and a booked call, and the website's form. Plain links, so each opens the person's own
// mail, phone, or calendar app. Writing in a project stays the best place for anything about that project.


import { CalendarClock, FileText, Mail, MessageSquare, MessageSquareText, Phone, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { answering, hourWord, WEEK } from "../lib/hours.ts";
import { OutLink } from "@neon1llc/portal/out-link";
import { useTopBar } from "../components/shell.tsx";
import { BOOK_A_CALL } from "../lib/prospect.ts";
import "../styles/split/settings.css";


// The contact form on the website, unfolded, where a need can be written out without an account
const SITE_CONTACT = "/#contact?message=1";


// The same numbers and address the neon1.tech site shows
export const CONTACT = {
  email: "hello@neon1.tech",
  phone: "+14243263661",
  // The number as people read and dial it; the letters spell the business name
  phoneLabel: "(424) 32-neon1",
  phoneDigits: "(424) 326-3661",
} as const;


/** One way in: the whole row is the link, icon first, the detail at the right, the outbound mark last */
function Way({ icon: Icon, name, detail, href, title, onPress }: { icon: LucideIcon; name: string; detail?: string; href?: string; title?: string; onPress?: () => void }) {
  const body = <><Icon size={18} aria-hidden="true" className="way-ico" /><span className="way-n">{name}</span>{detail && <span className="way-d">{detail}</span>}</>;
  return <li>{href ? <OutLink className="way" href={href} title={title}>{body}</OutLink> : <button type="button" className="way" onClick={onPress}>{body}<span className="way-room" aria-hidden="true" /></button>}</li>;
}

/** The week at a glance: seven days with their hours on a 24-hour track, today marked. The line above it comes from the same table */
function WhenIAnswer() {
  // Read again when the page is shown after sleeping, and each minute while it is open
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => { if (document.visibilityState === "visible") setNow(new Date()); };
    const t = window.setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    addEventListener("pageshow", tick);
    addEventListener("focus", tick);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", tick); removeEventListener("pageshow", tick); removeEventListener("focus", tick); };
  }, []);
  const a = answering(now);
  return (
    <>
      <p className={`when-line${a.now ? " on" : ""}`} role="status">{a.line}</p>
      <ul className="week">
        {WEEK.map((w, i) => (
          <li key={w.day} aria-current={i === a.today ? "date" : undefined}>
            <span className="wk-day">{w.day}{i === a.today && <small>today</small>}</span>
            <span className="wk-hours">{hourWord(w.from)} to {hourWord(w.until)}</span>
            <span className="wk-track" aria-hidden="true"><i style={{ left: `${(w.from / 24) * 100}%`, width: `${((w.until - w.from) / 24) * 100}%` }} /></span>
          </li>
        ))}
      </ul>
    </>
  );
}


/** The contact page: one row per way in, then when I answer */
export function ContactPage() {
  useTopBar(<span>Contact</span>, []);
  return (
    <>
      <h1 className="page-title">Contact neon1</h1>
      {/* Two cards side by side on a wide screen: the ways in, then when to expect an answer */}
      <div className="cols2">
        <section className="card contact-ways">
          <h2 className="card-h">Ways to reach neon1</h2>
          <ul className="ways" data-ctl="">
            <Way icon={MessageSquare} name="Chat" detail="Message neon1 here" onPress={() => dispatchEvent(new Event("1neon:chat"))} />
            <Way icon={Mail} name="Email" detail={CONTACT.email} href={`mailto:${CONTACT.email}`} />
            <Way icon={Phone} name="Call" detail={CONTACT.phoneLabel} href={`tel:${CONTACT.phone}`} title={CONTACT.phoneDigits} />
            <Way icon={MessageSquareText} name="Text" detail={CONTACT.phoneDigits} href={`sms:${CONTACT.phone}`} />
            <Way icon={FileText} name="Write it out" detail="Send a message" href={SITE_CONTACT} />
            <Way icon={CalendarClock} name="Talk it through" detail="30-minute call" href={BOOK_A_CALL} />
          </ul>
        </section>
        <section className="card contact-ways">
          <h2 className="card-h">Hours</h2>
          <WhenIAnswer />
          <p className="muted small">Eastern time, usually within a day.</p>
          <p className="muted small">About a project? Write in the project itself. More answers in the <Link to="/faqs">FAQs</Link>.</p>
        </section>
      </div>
    </>
  );
}
