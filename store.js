/* Saving. Every change goes to a small outbox on the phone first, then to the private database,
   so a dropped signal does not lose a tick. Documents: "settings", "h-<id>" per habit, "m-YYYY-MM" per month, "food" for meal numbers, "w-<monday>" per week of meals,
   "j-YYYY-MM" per month of journal entries, "g-<id>" per goal, "games" for the sports fixtures list, "todo" for the to-do lists. */
const Store = (() => {
  const LS = { get(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
  let docs = {}, server = {}, box = LS.get("ht-box", []), col = null, mode = "wait", onchange = () => {}, busy = false, retry = 0;
  const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? merge(o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) ? o[k] : {}, b[k]) : b[k]; return o; };
  const apply = () => { docs = { ...server }; for (const [op, id, v] of box) { if (op === "del") delete docs[id]; else if (op === "set") docs[id] = v; else docs[id] = merge(docs[id] || {}, v); } };
  const keep = () => { const a = LS.set("ht-box", box), b = LS.set("ht-docs", server); return a && b; };
  function push(...ops) { box.push(...ops); if (mode === "local") { apply(); server = docs; box = []; } apply(); if (!keep() && mode === "local") mode = "none"; onchange(); flush(); }
  async function flush() {
    if (busy || !col || mode !== "db") return; busy = true;
    try {
      while (box.length) {
        const [op, id, v] = box[0], ref = col.doc(id);
        if (op === "del") await ref.delete();
        else if (op === "set" || !server[id]) await ref.set(op === "set" ? v : merge(server[id] || {}, v));
        else await ref.update(v);
        if (op === "del") delete server[id]; else server[id] = op === "set" ? v : merge(server[id] || {}, v);
        box.shift(); keep(); retry = 0;
      }
    } catch (e) { retry++; setTimeout(flush, Math.min(60000, 2000 * 2 ** retry)); }
    busy = false; onchange();
  }
  async function start(cb) {
    onchange = cb;
    if (!window.claude?.use) { mode = "local"; server = LS.get("ht-docs", {}); apply(); return cb(); }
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
  return { start, push, get docs() { return docs; }, get mode() { return mode; }, get pending() { return box.length; }, get stuck() { return retry > 1; } };
})();
