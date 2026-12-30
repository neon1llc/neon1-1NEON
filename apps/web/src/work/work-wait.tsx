// apps/web/src/work/work-wait.tsx - Still placeholders in the same tracks as the work being read.


import { useEffect, useState, type CSSProperties } from "react";
import { monthGrid } from "./layout-math.ts";
import type { LayoutId } from "./types.ts";


// The same lane count places the chips and sizes the grid as the window changes height
const short = () => matchMedia("(max-height: 640px)");
export function useLaneCount() {
  const [lanes, setLanes] = useState(() => typeof matchMedia === "function" && short().matches ? 2 : 3);
  useEffect(() => {
    const media = short();
    const update = () => setLanes(media.matches ? 2 : 3);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return lanes;
}

// Placeholder rows while the list loads
const rows = [0, 1, 2, 3, 4, 5];


/** A phone's month uses the agenda, just as it will once the dates arrive */
function MonthWait({ today }: { today: string }) {
  const lanes = useLaneCount();
  return (
    <div className="wk-cal">
      <div className="wk-cal-bar"><i /></div>
      <div className="wk-cal-grid" style={{ "--lanes": lanes } as CSSProperties}>
        <div className="wk-cal-head"><span className="wk-cal-dow">&nbsp;</span></div>
        {monthGrid(today).map((week) => (
          <div className="wk-cal-week" key={week[0]}>
            {week.map((day, n) => <div className="wk-cal-day" key={day} style={{ gridColumn: n + 1 }}><i /></div>)}
          </div>
        ))}
      </div>
      <div className="wk-cal-agenda">{rows.map((r) => <div className="wk-cal-row" key={r}><i /></div>)}</div>
    </div>
  );
}


/** Controls and dates wait for real data. The placeholder has no interactive children */
export function WorkWait({ layout, today }: { layout: LayoutId; today: string }) {
  return (
    <div className="wk-wait" aria-busy="true" role="status">
      <span className="sr">Opening…</span>
      <div aria-hidden="true">
        {layout === "board" ? (
          <div className="wk-bd"><div className="wk-bd-in">{rows.map((n) => (
            <div className="wk-bd-col" key={n}>
              <i />
              {rows.slice(0, 3).map((r) => <div key={r} className="lens-card wk-card"><i /><i /></div>)}
            </div>
          ))}</div></div>
        ) : layout === "calendar" ? <MonthWait today={today} /> : (
          <div className={layout === "timeline" ? "wk-tl" : layout === "sheet" ? "wk-sh" : "wk-rows"}>
            {rows.map((r) => <div key={r} className="wk-row"><i /><i /><i /></div>)}
          </div>
        )}
      </div>
    </div>
  );
}
