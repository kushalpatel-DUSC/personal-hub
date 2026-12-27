/* Saving. Every change goes to a small outbox on the phone first, then to the private database,
   so a dropped signal does not lose a tick. Documents: "settings", "h-<id>" per habit, "m-YYYY-MM" per month, "food" for meal numbers, "w-<monday>" per week of meals,
   "j-YYYY-MM" per month of journal entries, "g-<id>" per goal, "games" for the sports fixtures list, "todo" for the to-do lists, "pickup" for holiday changes to trash pickup.
   Outside Claude the app keeps everything on the device ("local"), unless the page offers its own sync (window.hubSync, mode "sync"):
   then the device keeps a copy and an outbox, shows them at once, and trades changes with the shared copy whenever it can. */
const Store = (() => {
  const LS = { get(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
  let docs = {}, server = {}, box = LS.get("ht-box", []), col = null, mode = "wait", onchange = () => {}, busy = false, retry = 0, tm = 0;
  const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? merge(o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) ? o[k] : {}, b[k]) : b[k]; return o; };
  const apply = () => { docs = { ...server }; for (const [op, id, v] of box) { if (op === "del") delete docs[id]; else if (op === "set") docs[id] = v; else docs[id] = merge(docs[id] || {}, v); } };
  const keep = () => { const a = LS.set("ht-box", box), b = LS.set("ht-docs", server); return a && b; };
  function push(...ops) { box.push(...ops); if (mode === "local") { apply(); server = docs; box = []; } apply(); if (!keep() && mode === "local") mode = "none"; onchange(); mode === "sync" ? soon() : flush(); }
  // With sync, wait a moment so that a run of ticks is sent as one change. The shared copy is the sync's to know: take it whole after every step.
  const soon = () => { clearTimeout(tm); tm = setTimeout(flush, 2500); };
  const take = () => { server = col.all(); apply(); keep(); col.kept(); };
  async function flush() {
    if (busy || !col || (mode !== "db" && mode !== "sync")) return; busy = true; clearTimeout(tm);
    try {
      while (box.length) {
        let [op, id, v] = box[0], n = 1; const ref = col.doc(id);
        // Sync sends changes waiting for the same document as one.
        if (col.batch) for (; n < box.length && box[n][1] === id; n++) { const [o2, , v2] = box[n]; if (o2 === "del") { op = "del"; v = null; } else if (o2 === "set") { op = "set"; v = v2; } else if (op === "del") { op = "set"; v = merge({}, v2); } else v = merge(v, v2); }
        if (op === "del") await ref.delete();
        else if (op === "set" || (!server[id] && !col.batch)) await ref.set(op === "set" ? v : merge(server[id] || {}, v));
        else await ref.update(v);
        if (op === "del") delete server[id]; else server[id] = op === "set" ? v : merge(server[id] || {}, v);
        box.splice(0, n); col.batch ? take() : keep(); retry = 0;
      }
    } catch (e) { retry++; setTimeout(flush, Math.min(60000, 2000 * 2 ** retry)); }
    busy = false; if (col?.batch) take(); onchange();
  }
  async function start(cb) {
    onchange = cb;
    if (!window.claude?.use) {
      server = LS.get("ht-docs", {}); col = window.hubSync?.open(server) || null;
      if (!col) { mode = "local"; apply(); return cb(); }
      mode = "sync"; apply(); cb(); col.onSnapshot(() => { if (!busy) take(); onchange(); if (box.length) flush(); });
      document.addEventListener("visibilitychange", () => { if (document.hidden && box.length) flush(); });
      return;
    }
    const slow = setTimeout(() => { if (mode === "wait") { mode = "slow"; server = LS.get("ht-docs", {}); apply(); cb(); } }, 10000);
    let db = null, id = null;
    try { db = await claude.use("db"); const user = db && await claude.use("user"); id = user && await user.id(); } catch {}
    if (!db || !id) { clearTimeout(slow); mode = "local-only"; server = LS.get("ht-docs", {}); apply(); return cb(); }
    col = db.collection("data/users/" + id);
    col.onSnapshot(s => {
      if (s.metadata.fromCache) return;
      clearTimeout(slow);
      if (!busy) { server = {}; for (const d of s.docs) server[d.id] = d.data(); apply(); keep(); }
      mode = "db"; onchange(); flush();
    }, () => { clearTimeout(slow); col = null; mode = "lost"; if (!Object.keys(server).length) server = LS.get("ht-docs", {}); apply(); onchange(); });
  }
  addEventListener("online", () => { retry = 0; flush(); });
  return { start, push, flush, get docs() { return docs; }, get mode() { return mode; }, get pending() { return box.length; }, get stuck() { return retry > 1; }, get sync() { return mode === "sync" ? col : null; } };
})();
