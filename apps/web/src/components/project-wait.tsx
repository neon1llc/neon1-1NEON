// apps/web/src/components/project-wait.tsx - Still outlines for a project's lens while its code or data loads.


/** A quiet outline that keeps the incoming lens's place while it loads */
export function ProjectWait({ kind }: { kind: "page" | "plan" | "work" | "updates" }) {
  return (
    <section className={`project-wait wait-${kind}`} aria-busy="true">
      <span className="sr-only">Opening {kind === "page" ? "page" : kind === "plan" ? "plan" : kind === "work" ? "work" : "updates"}…</span>
      {kind === "page" ? (
        <>
          <i className="wait-line wait-wide" /><i className="wait-line" /><i className="wait-line wait-short" />
          <i className="wait-gap" /><i className="wait-line wait-wide" /><i className="wait-line wait-mid" />
        </>
      ) : kind === "plan" ? (
        <>
          <i className="wait-line wait-mid" />
          <div className="wait-cards"><span /><span /></div>
          <i className="wait-line wait-short" /><i className="wait-line wait-wide" />
        </>
      ) : (
        <>
          <i className="wait-line wait-mid" />
          <div className="wait-rows"><span /><span /><span /></div>
        </>
      )}
    </section>
  );
}
