// apps/web/src/components/OutLink.tsx - External destinations carry the outbound arrow; web pages open in a new tab, while protocol links open their handler.


/** A link that leaves neon1, with a new tab only for web pages and the northeast arrow */
export function OutLink({ href, title, className, children }: { href: string; title?: string; className?: string; children: React.ReactNode }) {
  const opensApp = /^(mailto|tel|sms):/i.test(href);
  const arrow = <span className="out-arrow" aria-hidden="true" />;
  // The last word and the arrow wrap together, so the arrow never starts a line. A longer unbroken address may still break. One wrapper keeps the
  // space between the words where the link is a flex box, and a button stays whole
  const [, words, last] = typeof children === "string" && !className?.includes("btn") ? children.match(/^(.*?)(\S{1,28})$/s) ?? [] : [];
  const label = typeof children === "string" ? children : ""; // a capital-led label centers its arrow on the capital's midline, a lowercase one on the x-height midline
  const cap = /^[A-Z]/.test(label.trimStart());
  return <a className={`out${cap ? " cap" : ""}${className ? ` ${className}` : ""}`} href={href} title={title} {...(opensApp ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{last ? <span>{words}<span className="out-end">{last}{arrow}</span></span> : <>{children}{arrow}</>}</a>;
}
