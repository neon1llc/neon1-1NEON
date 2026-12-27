// apps/web/src/lib/ui/settingsMonitoring.js - Connect signed-in accounts to public-site visits.


const mounted = new WeakSet();


/** Load the signed-in site-visit state only when the settings panel opens */
export function mountSiteMonitoring(row) {
  if (!row || mounted.has(row)) return;
  mounted.add(row);
  const status = row.querySelector("[data-n1-monitoring-status]"), action = row.querySelector("[data-n1-monitoring-action]");
  const show = (state, connected, text) => {
    status.textContent = connected ? `connected as ${state.email}` : text || "Off";
    action.hidden = false; action.textContent = connected ? "Turn off" : "connect"; action.dataset.action = connected ? "turn-off" : "connect";
  };
  const request = async (body) => {
    const response = await fetch("/1NEON/api/me/monitoring", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json", "x-1neon": "1" }, body: JSON.stringify(body), cache: "no-store" });
    if (!response.ok) throw new Error("monitoring_update_failed");
    return response.json();
  };
  const send = async (token) => {
    const response = await fetch("/amplify/v1/device", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ statement: token }), cache: "no-store" });
    if (!response.ok) throw new Error("monitoring_update_failed");
    return response.json();
  };
  const rotate = () => {
    try { localStorage.setItem("neon1.device", crypto.randomUUID()); } catch { /* blocked storage leaves the server-side link boundary intact */ }
  };
  let busy = false;
  async function load() {
    if (busy) return;
    busy = true;
    try {
      const answer = await fetch("/1NEON/api/me/monitoring", { credentials: "same-origin", headers: { "x-1neon": "1" }, cache: "no-store" });
      if (!answer.ok) throw new Error("monitoring_status_failed");
      const state = await answer.json();
      if (!state.available || !state.token) { row.hidden = true; return; }
      row.hidden = false;
      const linked = await send(state.token);
      if (state.optedOut && linked.verifiedByCode) {
        const restored = await request({ action: "connect", explicit: true });
        await send(restored.token);
        state.optedOut = false;
        show(state, true);
      } else if (state.optedOut) {
        await request({ action: "turn-off" });
        show(state, false);
      } else if (linked.connected) show(state, true);
      else if (state.allowedByDefault) {
        show(state, false, "Connecting…");
        busy = false;
        await change("default");
      } else show(state, false);
    } catch {
      row.hidden = false;
      status.textContent = "Couldn't check site visits. Try again.";
      action.hidden = false; action.textContent = "Retry"; action.dataset.action = "retry";
    } finally { busy = false; }
  }
  async function change(actionName) {
    if (busy) return;
    busy = true;
    action.disabled = true;
    try {
      if (actionName === "retry") { busy = false; await load(); return; }
      const off = actionName === "turn-off";
      const state = await request({ action: off ? "turn-off" : "connect", explicit: actionName === "connect" });
      if (off) { rotate(); show(state, false); }
      else {
        if (!state.token || !(await send(state.token)).kind) throw new Error("monitoring_update_failed");
        rotate(); show(state, true);
      }
    } catch {
      status.textContent = "Couldn't update site visits. Try again.";
      action.textContent = actionName === "turn-off" ? "Turn off" : "connect";
      action.dataset.action = actionName === "turn-off" ? "turn-off" : "connect";
    } finally { action.disabled = false; busy = false; }
  }
  action.addEventListener("click", () => void change(action.dataset.action));
  void load();
}
