/* Scoring rules. Pure functions, no page access, so they can be tested alone.
   Dates are "YYYY-MM-DD" strings. Weeks run Monday to Sunday. */
const E = (() => {
  const p2 = n => String(n).padStart(2, "0");
  const num = d => { const [y, m, x] = d.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, x) / 864e5); };
  const str = n => { const t = new Date(n * 864e5); return t.getUTCFullYear() + "-" + p2(t.getUTCMonth() + 1) + "-" + p2(t.getUTCDate()); };
  const add = (d, n) => str(num(d) + n);
  const dow = d => (num(d) + 3) % 7;                       // 0 = Monday
  const monday = d => add(d, -dow(d));
  const first = d => d.slice(0, 8) + "01";
  const last = d => { const [y, m] = d.split("-").map(Number); return str(Math.round(Date.UTC(y, m, 0) / 864e5)); };
  const min = (a, b) => (a < b ? a : b), max = (a, b) => (a > b ? a : b);
  // Before 3 am still counts as the day before, so a late night can be logged on the right day.
  const today = (now = new Date()) => { const t = new Date(now.getTime() - 3 * 36e5); return t.getFullYear() + "-" + p2(t.getMonth() + 1) + "-" + p2(t.getDate()); };

  // A habit keeps every schedule it has had, so changing a goal never rescores the past.
  const sched = (h, d) => { let s = h.rev[0]; for (const r of h.rev) if (r.from <= d) s = r; return s; };
  const live = (h, d) => d >= h.start && (!h.end || d <= h.end);
  const isDaily = s => s.freq === "day" || s.freq === "days";
  const dueOn = (h, d) => { if (!live(h, d)) return false; const s = sched(h, d); return s.freq === "day" || (s.freq === "days" && s.days.includes(dow(d))); };

  // log(d) -> {habitId: 1 | "s"}; paused(d) -> true on sick or travel days
  const val = (h, d, log, paused) => { const v = (log(d) || {})[h.id]; return v === 1 ? 1 : v === "s" || paused(d) ? "s" : 0; };

  function period(h, d, s, now, log, paused) {
    const ps = s.freq === "week" ? monday(d) : first(d), pe = s.freq === "week" ? add(ps, 6) : last(d);
    const from = max(ps, h.start), to = h.end ? min(pe, h.end) : pe;
    let cnt = 0, open = 0;
    for (let x = from; x <= to; x = add(x, 1)) { const v = val(h, x, log, paused); if (v !== "s") open++; if (v === 1 && x <= now) cnt++; }
    // A part week (first week, or sick days) asks for a fair share of the goal.
    let need = Math.min(s.n, Math.round(s.n * open / (num(pe) - num(ps) + 1)));
    if (need === 0 && cnt) need = 1;
    const st = need === 0 ? "skip" : cnt >= need ? "done" : to < now ? "miss" : "open";
    return { from, to, end: pe, need, cnt, st, due: need, done: Math.min(cnt, need), freq: s.freq, goal: s.n };
  }

  // Every scored unit of a habit: one per due day, or one per week or month.
  function units(h, now, log, paused) {
    const out = [], stop = h.end ? min(h.end, now) : now;
    for (let d = h.start; d <= stop;) {
      const s = sched(h, d);
      if (isDaily(s)) {
        if (dueOn(h, d)) {
          const v = val(h, d, log, paused), st = v === 1 ? "done" : v === "s" ? "skip" : d === now ? "open" : "miss";
          out.push({ from: d, to: d, st, due: 1, done: v === 1 ? 1 : 0, freq: s.freq });
        }
        d = add(d, 1);
      } else { const u = period(h, d, s, now, log, paused); out.push(u); d = add(u.end, 1); }
    }
    return out;
  }
  const scored = u => u.st === "done" || u.st === "miss";
  // A unit belongs to the day it closes; one met early closes today at the latest.
  function rate(us, a, b, now) {
    let due = 0, done = 0;
    for (const u of us) { const at = min(u.to, now); if (scored(u) && at >= a && at <= b) { due += u.due; done += u.done; } }
    return { due, done, pct: due ? done / due : null };
  }
  function streak(us) {
    let cur = 0, best = 0;
    for (const u of us) { if (u.st === "done") best = Math.max(best, ++cur); else if (u.st === "miss") cur = 0; }
    return { cur, best };
  }
  function day(hs, d, now, log, paused) {
    let due = 0, done = 0;
    for (const h of hs) if (dueOn(h, d)) { const v = val(h, d, log, paused); if (v !== "s") { due++; if (v === 1) done++; } }
    return { due, done, pct: due && d <= now ? done / due : null };
  }

  // Weight: a smoothed line (about a week of memory) and the pace over the last four weeks.
  function trend(ws) {
    let t = null, prev = null;
    return ws.map(([d, w]) => { if (t === null) t = w; else t += (1 - Math.exp(-(num(d) - num(prev)) / 7)) * (w - t); prev = d; return [d, w, t]; });
  }
  function pace(ws, now) {
    const r = ws.filter(([d]) => d > add(now, -28) && d <= now).map(([d, w]) => [num(d), w]);
    if (r.length < 4 || r[r.length - 1][0] - r[0][0] < 10) return null;
    const mx = r.reduce((a, x) => a + x[0], 0) / r.length, my = r.reduce((a, x) => a + x[1], 0) / r.length;
    let a = 0, b = 0; for (const [x, y] of r) { a += (x - mx) * (y - my); b += (x - mx) ** 2; }
    return a / b * 7;
  }

  // On days after (or with) habit A, how often does habit B happen? Only clear gaps are returned.
  function pairs(hs, now, log, paused) {
    const from = add(now, -120), out = [];
    for (const a of hs) for (const b of hs) {
      if (a.id === b.id) continue;
      if (a.when !== "pm" && b.when === "am") continue;         // the cause has to come first
      const lag = a.when === "pm" ? 1 : 0; let y = [0, 0], n = [0, 0];
      for (let d = max(from, add(max(a.start, b.start), lag)); d < now; d = add(d, 1)) {
        const e = add(d, -lag); if (!live(a, e) || !live(b, d)) continue;
        if (isDaily(sched(b, d)) && !dueOn(b, d)) continue; if (isDaily(sched(a, e)) && !dueOn(a, e)) continue;
        const va = val(a, e, log, paused), vb = val(b, d, log, paused); if (va === "s" || vb === "s") continue;
        const g = va === 1 ? y : n; g[1]++; g[0] += vb;
      }
      if (y[1] >= 10 && n[1] >= 10) { const gap = y[0] / y[1] - n[0] / n[1]; if (gap >= .2) out.push({ a, b, lag, on: y[0] / y[1], off: n[0] / n[1], ny: y[1], nn: n[1], gap }); }
    }
    return out.sort((x, y) => y.gap - x.gap).slice(0, 3);
  }
  return { num, str, add, dow, monday, first, last, today, sched, live, isDaily, dueOn, val, period, units, rate, streak, day, trend, pace, pairs };
})();
if (typeof module !== "undefined") module.exports = E;
