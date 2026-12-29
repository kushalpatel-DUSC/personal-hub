/* Screen time: one total a day, typed in from the phone's own Screen Time report, held against a daily limit.
   A web page cannot read that report, so nothing is collected in the background.
   Saved with the day as st (minutes) and the limit in settings as stLimit (minutes). */
const Screen = c => {
  const { $, esc, head, E, nice } = c, DEF = 180, MIN = 15, MAX = 720;
  const lim = () => { const n = +c.S.stLimit; return n >= MIN && n <= MAX ? Math.round(n) : DEF; };
  const val = d => { const v = c.rec(d).st; return typeof v === "number" && v >= 0 && v <= 1440 ? v : null; };
  const fmt = n => { n = Math.round(n); const h = Math.floor(n / 60), m = n % 60; return h ? h + "h" + (m ? " " + m + "m" : "") : m + "m"; };
  const gap = n => (n === lim() ? "right at your " + fmt(lim()) + " limit" : fmt(Math.abs(n - lim())) + (n < lim() ? " under" : " over") + " your " + fmt(lim()) + " limit");
  const span = (end, n) => Array.from({ length: n }, (_, i) => E.add(end, i - n + 1));
  const stats = ds => { const v = ds.map(val).filter(x => x !== null), L = lim(); return { n: v.length, avg: v.length ? v.reduce((a, b) => a + b, 0) / v.length : null, ok: v.filter(x => x <= L).length }; };
  const days = n => n + (n === 1 ? " day" : " days");

  // Bars for a run of days with the limit drawn across. One color: the line shows which days went over.
  // sel is the day whose entry is open. Days up to today can be tapped.
  const bars = (ds, sel, label) => {
    const W = 340, H = 150, L = 4, R = 290, T0 = 14, B = 126, vs = ds.map(val), lm = lim(), top = Math.ceil(Math.max(lm, ...vs.filter(v => v !== null)) * 1.15 / 30) * 30;
    const slot = (R - L) / ds.length, bw = Math.max(3, Math.min(26, slot - (slot > 14 ? 8 : 2.4))), Y = v => B - v / top * (B - T0), r = Math.min(4, bw / 2);
    const wide = ds.length <= 10, yl = Math.min(B - 6, Math.max(T0 + 4, Y(lm)));
    const one = (d, i) => {
      const x = L + slot * i + (slot - bw) / 2, v = vs[i], on = d === sel, fut = d > c.T;
      const y = v === null ? B : Math.min(B - 2, Y(v)), rr = Math.min(r, (B - y) / 2);
      const txt = wide ? "MTWTFSS"[E.dow(d)] : [1, 8, 15, 22, 29].includes(+d.slice(8)) ? +d.slice(8) : "";
      return (v === null ? (fut ? "" : `<circle class="sc0" cx="${(x + bw / 2).toFixed(1)}" cy="${B - 4}" r="1.6"/>`) : `<path class="scb${on ? " on" : ""}" d="M${x.toFixed(1)} ${B}V${(y + rr).toFixed(1)}q0 ${-rr} ${rr} ${-rr}h${(bw - 2 * rr).toFixed(1)}q${rr} 0 ${rr} ${rr}V${B}z"/>`) +
        (txt !== "" ? `<text class="${on ? "on" : ""}" x="${(x + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${txt}</text>` : "") +
        (fut ? "" : `<rect class="sch" x="${(L + slot * i).toFixed(1)}" y="0" width="${slot.toFixed(1)}" height="${H}" data-a="open" data-k="screen" data-x="${d}"><title>${esc(nice(d) + ": " + (v === null ? "not logged" : fmt(v)))}</title></rect>`);
    };
    return `<svg class="scr${sel ? " pick" : ""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label + ". " + ds.filter((d, i) => vs[i] !== null).map((d, i) => nice(d).slice(5) + " " + fmt(val(d))).join(", ") + ". Limit " + fmt(lm) + ".")}">
      <path class="scx" d="M${L} ${B}H${R}"/>${ds.map(one).join("")}<path class="scl" d="M${L} ${Y(lm).toFixed(1)}H${R + 4}"/><text x="${R + 8}" y="${(yl + 4).toFixed(1)}">${fmt(lm)}</text><text x="${R + 8}" y="${(yl + 18).toFixed(1)}">limit</text></svg>`;
  };
  // What the bars add up to, in words.
  const say = (ds, prev) => {
    const s = stats(ds), p = prev ? stats(prev) : null; if (!s.n) return "";
    let t = `Average ${fmt(s.avg)} a day over ${days(s.n)} logged. ${s.ok} of ${s.n} at or under your limit.`;
    if (p && p.n >= 3 && s.n >= 3) { const df = Math.round(s.avg - p.avg); t += Math.abs(df) < 5 ? " About the same as the week before." : ` That is ${fmt(Math.abs(df))} ${df < 0 ? "less" : "more"} a day than the week before.`; }
    return t;
  };

  // Today: one line under Weight.
  const row = d => { const v = val(d); return `<div class="row" style="margin-top:14px"><div class="g"><h3>Screen time</h3><p class="sm mut">${v === null ? `Not logged for this day. Your limit is ${fmt(lim())}.` : `${fmt(v)}, ${gap(v)}`}</p></div><button class="btn q" data-a="open" data-k="screen" data-x="${d}">${v === null ? "Add" : "Edit"}</button></div>`; };

  // Progress, Month: every day of that month.
  const month = (f, l) => {
    const ds = []; for (let d = f; d <= l; d = E.add(d, 1)) ds.push(d); const s = stats(ds);
    return `<div class="sec"><div class="row"><div class="g"><h2>Screen time</h2><p class="mut">${s.n ? esc(say(ds)) : `Nothing logged this month. Your limit is ${fmt(lim())} a day.`}</p></div><button class="btn q" data-a="open" data-k="screen" data-x="${c.T >= f && c.T <= l ? c.T : l}">${c.T >= f && c.T <= l ? "Log" : "Add"}</button></div>${s.n ? bars(ds, null, "Screen time by day") + '<p class="sm mut">Tap a day to see or change it.</p>' : ""}</div>`;
  };

  const sheet = d => {
    if (!/^\d{4}-\d\d-\d\d$/.test(d || "") || d > c.T) d = c.T;
    const v = val(d), y = E.add(c.T, -1), end = d > E.add(c.T, -7) ? c.T : d, ds = span(end, 7), sum = say(ds, span(E.add(end, -7), 7));
    return head("Screen time", nice(d)) +
      (d === c.T || d === y ? `<div class="chips" role="group" aria-label="Which day">${[[y, "Yesterday"], [c.T, "Today"]].map(([x, t]) => `<button class="chip" data-a="open" data-k="screen" data-x="${x}" aria-pressed="${x === d}">${t}</button>`).join("")}</div>` : "") +
      `<form class="form" id="fscreen" data-x="${d}"><div class="f2"><label>Hours<input id="st-h" inputmode="decimal" autocomplete="off" maxlength="4" value="${v === null ? "" : Math.floor(v / 60)}"></label><label>Minutes<input id="st-m" inputmode="numeric" autocomplete="off" maxlength="2" value="${v === null ? "" : v % 60}"></label></div>
      <p class="sm mut">The day's total from your iPhone: Settings, Screen Time, then the activity report for that day.</p><p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Save</button>${v === null ? "" : `<button type="button" class="btn q" data-a="strm" data-d="${d}">Remove this entry</button>`}</form>
      <div class="row" style="margin-top:22px"><div class="g"><h3>Daily limit</h3><p class="sm mut">Days at or under it count as kept.</p></div><span class="stp"><button type="button" data-a="stlim" data-n="-15" aria-label="Lower the limit by 15 minutes" ${lim() <= MIN ? "disabled" : ""}>−</button><output class="sm" id="st-lim">${fmt(lim())}</output><button type="button" data-a="stlim" data-n="15" aria-label="Raise the limit by 15 minutes" ${lim() >= MAX ? "disabled" : ""}>+</button></span></div>
      <h3 style="margin-top:22px">${end === c.T ? "Last 7 days" : "The week to " + nice(end).slice(5)}</h3>${bars(ds, d, "Screen time, 7 days")}<p class="sm mut">${sum ? esc(sum) : "Nothing logged yet. After a few days the trend shows here."}</p>`;
  };

  const act = {
    // the limit moves in steps of 15 minutes; what is typed but not saved stays in the boxes
    stlim(b) { const n = Math.max(MIN, Math.min(MAX, lim() + +b.dataset.n)), keep = ["#st-h", "#st-m"].map(s => $(s)?.value); Store.push(["merge", "settings", { stLimit: n }]); c.redraw(); ["#st-h", "#st-m"].forEach((s, i) => { if ($(s) && keep[i] != null) $(s).value = keep[i]; }); },
    strm(b) { const d = b.dataset.d, was = val(d); if (was === null) return; c.setDay(d, { st: null }); c.close(); c.toast("Screen time removed for " + nice(d) + ".", () => c.setDay(d, { st: was })); }
  };
  const sub = {
    fscreen(f) {
      const hs = $("#st-h").value.trim().replace(",", "."), ms = $("#st-m").value.trim(), h = hs === "" ? 0 : Number(hs), m = ms === "" ? 0 : Number(ms), tot = Math.round(h * 60 + m);
      if ((hs === "" && ms === "") || !(h >= 0 && h <= 24) || !Number.isInteger(m) || m < 0 || m > 59 || tot > 1440) return c.err("Type the hours and minutes, such as 2 and 45.");
      c.setDay(f.dataset.x, { st: tot }); c.close(); c.toast(fmt(tot) + " logged, " + gap(tot) + ".");
    }
  };
  return { row, month, val, lim, fmt, act, sub, dlg: { screen: sheet } };
};
