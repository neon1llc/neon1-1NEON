// apps/web/src/pages/not-found.tsx - Fallback for unknown URLs under /1NEON.


import { Link } from "react-router";
import { GlitchWord } from "../components/glitch.tsx";


// Inside Root and the frame, so only signed-in people reach it and the menu still works
export function NotFound() {
  return (
    <div className="content">
      <h1 className="page-title"><GlitchWord text="404" /> Not found</h1>
      <p className="lead">That page doesn't exist in 1NEON.</p>
      <Link className="btn btn-ghost" to="/">Go to my workspace</Link>
    </div>
  );
}
