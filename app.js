{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pc = x => (x === null ? "–" : Math.round(x * 100) + "%");
const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");
const D = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DF = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const nice = d => D[E.dow(d)] + ", " + M[+d.slice(5, 7) - 1].slice(0, 3) + " " + +d.slice(8);
const CAT = { Training: "var(--k1)", Food: "var(--k2)", Sleep: "var(--k3)", Mind: "var(--k4)", Money: "var(--k5)", Other: "var(--k6)" };
const WHEN = { am: "Morning", day: "During the day", pm: "Evening" };
const TICK = '<svg viewBox="0 0 20 20" width="20" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>';
const ic = p => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const iconFor = h => ic(ICONS[iconKey(h)]);
const I = { more: ic('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'), l: ic('<path d="M15 5l-7 7 7 7"/>'), r: ic('<path d="M9 5l7 7-7 7"/>'), x: ic('<path d="M6 6l12 12M18 6L6 18"/>'), up: ic('<path d="M6 14l6-6 6 6"/>'), play: ic('<path d="M8.5 5.5v13l10-6.5z"/>') };
const TABS = [["today", "Today", '<path d="M4 12l5 5L20 6"/>'], ["todo", "To-do", '<path d="M4 6.5l1.5 1.5 3-3M4 12.5l1.5 1.5 3-3M4 18.5l1.5 1.5 3-3M12.5 6.5H20M12.5 12.5H20M12.5 18.5H20"/>'], ["meals", "Meals", '<path d="M3 11h18a9 9 0 0 1-18 0zM9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>'], ["journal", "Journal", '<path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 3v18M12.5 8H16M12.5 12H16"/>'], ["goals", "Goals", '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'], ["progress", "Progress", '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>'], ["habits", "Setup", '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>']];
const PRESET = [
  { name: "Workout", cat: "Training", when: "day", freq: "week", n: 3, on: 1, why: "3 a week, and a 4th is a bonus. Rest days never break a streak." },
  { name: "30-minute walk", cat: "Training", when: "day", freq: "day", n: 1, on: 1, why: "Easy daily movement on top of workouts." },
  { name: "Protein at every meal", cat: "Food", when: "day", freq: "day", n: 1, on: 1, why: "Helps you stay full and keep muscle while losing fat." },
  { name: "Woke up without my phone", cat: "Mind", when: "am", freq: "day", n: 1, on: 1, why: "Charge it outside the bedroom to make this one easy." },
  { name: "Lights out on time", cat: "Sleep", when: "pm", freq: "day", n: 1, on: 1, why: "Pick a time you can keep on weekends too." },
  { name: "No drinks with calories", cat: "Food", when: "day", freq: "day", n: 1, why: "A simple cut that needs no counting." },
  { name: "Nothing to eat after dinner", cat: "Food", when: "pm", freq: "day", n: 1, why: "Useful if evenings are where extra food creeps in." },
  { name: "Plan the week's meals", cat: "Food", when: "day", freq: "week", n: 1, why: "Decide once, then just follow it." },
  { name: "Measure my waist", cat: "Training", when: "am", freq: "month", n: 1, why: "Shows progress the scale can miss." },
  { name: "No unplanned purchases", cat: "Money", when: "day", freq: "day", n: 1, why: "A yes or no until bank spending is connected." },
  { name: "10-minute money check-in", cat: "Money", when: "day", freq: "week", n: 1, why: "Look at what came in and what went out." }];

const idea = (cat, when, freq, n, name, why = "", days = []) => ({ cat, when, freq, n, name, why, days });
const IDEAS = [
  idea("Food", "day", "day", 1, "Cooked at home or packed my lunch", "Helps with fat loss and spending."),
  idea("Sleep", "pm", "day", 1, "Phone charging outside the bedroom", "Makes a phone-free morning much easier."),
  idea("Food", "day", "day", 1, "Vegetables at lunch and dinner"),
  idea("Food", "day", "day", 1, "Ate meals without a screen"),
  idea("Food", "pm", "days", 1, "No alcohol", "Starts as Monday to Thursday. Edit the days to suit you.", [0, 1, 2, 3]),
  idea("Food", "pm", "week", 3, "Wrote down what I ate"),
  idea("Training", "pm", "day", 1, "10-minute walk after dinner"),
  idea("Training", "pm", "day", 1, "Hit my step goal", "Your iPhone already counts steps in the Health app."),
  idea("Training", "am", "day", 1, "Morning stretch", "A short routine with a picture of every pose is built in."),
  idea("Training", "pm", "day", 1, "Stretched before bed", "A slow wind-down routine with pictures is built in."),
  idea("Training", "pm", "week", 3, "Packed my gym bag the night before"),
  idea("Sleep", "day", "day", 1, "No caffeine after 2 pm"),
  idea("Sleep", "pm", "day", 1, "Screens off 30 minutes before bed"),
  idea("Sleep", "am", "day", 1, "Got up at the same time"),
  idea("Mind", "am", "day", 1, "No social media before noon"),
  idea("Mind", "pm", "day", 1, "Read 10 pages"),
  idea("Mind", "pm", "day", 1, "Wrote tomorrow's top three tasks"),
  idea("Money", "day", "day", 1, "Waited 24 hours before an extra purchase", "Also counts if you bought nothing extra."),
  idea("Money", "day", "month", 1, "Moved money to savings"),
  idea("Money", "day", "month", 1, "Canceled or questioned one subscription"),
  idea("Food", "day", "week", 1, "Prepped two lunches"),
  idea("Training", "am", "month", 1, "Took progress photos")];
const ALL = [...IDEAS, ...PRESET];

let T = E.today(), tab = "today", pv = "month", MU = null, LF = null, XT = null, TV = null, ST = null, SC = null, day = T, ym = T.slice(0, 7), yr = +T.slice(0, 4), range = 90, dlg = null, undo = null, H = [], S = {}, downloads = null, ready = false;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const rec = d => Store.docs["m-" + d.slice(0, 7)]?.days?.[d] || {};
const log = d => rec(d).h;
const paused = d => (S.pauses || []).some(p => p && d >= p.from && d <= p.to);
const read = () => {
  S = Store.docs.settings || {};
  H = Object.entries(Store.docs).filter(([k, v]) => k.startsWith("h-") && v?.rev?.length).map(([k, v]) => ({ ...v, id: k.slice(2), cat: CAT[v.cat] ? v.cat : "Other", when: WHEN[v.when] ? v.when : "day" })).sort((a, b) => a.order - b.order);
};
const cur = () => H.filter(h => !h.end || h.end >= T);
const U = h => E.units(h, T, log, paused);
const allDays = () => Object.entries(Store.docs).filter(([k]) => k.startsWith("m-")).flatMap(([, v]) => Object.entries(v.days || {})).filter(([, v]) => v).sort((a, b) => (a[0] < b[0] ? -1 : 1));
const weights = () => allDays().filter(([, v]) => v.w > 0).map(([d, v]) => [d, v.w]);
const unit = () => S.unit || "lb";
const wkOf = d => { const f = E.first(d); return Math.floor((+d.slice(8) - 1 + E.dow(f)) / 7) + 1; };
const setDay = (d, v) => Store.push(["merge", "m-" + d.slice(0, 7), { days: { [d]: v } }]);
const saveH = h => Store.push(["set", "h-" + h.id, h]);

function toast(t, fn) { const e = $("#toast"); undo = fn || null; e.innerHTML = `<span>${esc(t)}</span>` + (fn ? '<button class="lnk" data-a="undo">Undo</button>' : ""); e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (e.hidden = true), 5000); }
function mark(id, d, v) {
  const h = H.find(x => x.id === id), was = log(d)?.[id] ?? null; if (!h || d > T) return;
  setDay(d, { h: { [id]: v } });
  if (v === "s" || d !== T) toast(v === 1 ? `${h.name}: done ${nice(d)}` : v === "s" ? `${h.name}: skipped` : `${h.name}: cleared ${nice(d)}`, () => setDay(d, { h: { [id]: was } }));
}
const goalText = s => s.freq === "day" ? "Every day" : s.freq === "days" ? s.days.map(i => D[i]).join(", ") : `${s.n} a ${s.freq}`;

// The week whose review is due: on Sunday the week ending today, on Monday and Tuesday the week before.
const revDue = () => { const rw = E.dow(T) === 6 ? E.monday(T) : E.dow(T) < 2 ? E.add(E.monday(T), -7) : null; return rw && !S.reviews?.[rw] && H.some(h => h.start <= E.add(rw, 3)) ? rw : null; };

/* ---------- Today ---------- */
// The next unticked habit that makes sense at this hour. Weekly goals wait their turn unless the week is running out.
function nextUp(hour = (new Date().getHours() + 21) % 24 + 3) {
  const slot = hour < 11 ? ["am", "day"] : hour < 19 ? ["day"] : hour < 21 ? ["pm", "day"] : ["pm"], c = [];
  for (const h of cur()) {
    const v = log(T)?.[h.id]; if (!E.live(h, T) || v || paused(T) || !slot.includes(h.when)) continue;
    const s = E.sched(h, T); let late = 0;
    if (E.isDaily(s)) { if (!E.dueOn(h, T)) continue; }
    else { const p = E.period(h, T, s, T, log, paused), left = p.need - p.cnt; if (left <= 0) continue; late = E.num(p.to) - E.num(T) + 1 <= left ? 0 : 1; }
    c.push([late, slot.indexOf(h.when), h.order, h]);
  }
  return c.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])[0]?.[3];
}
// Ring sizes, and what was last drawn, so a tick animates from where the ring was.
const RC = 2 * Math.PI * 42, MC = 2 * Math.PI * 15.5, GI = { am: "sunrise", day: "sun", pm: "moon" };
const fx = { pop: null, popAt: 0, to: null, from: RC, at: 0 };
function vToday() {
  const mon = E.monday(day), ds = E.day(H, day, T, log, paused), now = Date.now();
  const hs = H.filter(h => E.live(h, day) && (!E.isDaily(E.sched(h, day)) || E.dueOn(h, day)));
  const to = +(RC * (1 - (ds.pct || 0))).toFixed(1);
  if (fx.to !== to) { fx.from = fx.to ?? RC; fx.at = now; fx.to = to; }
  const hero = `<header class="hero">${XT.quote(day)}<div class="htop"><div><p class="date">${nice(day)}</p><h1>${day === T ? "Today" : DF[E.dow(day)]}</h1><p class="sub">${ds.due ? `${ds.done} of ${ds.due} daily habits done` : "No daily habits"}</p></div>
  <div class="ring" role="img" aria-label="${ds.pct === null ? "Nothing to score" : pc(ds.pct) + " of daily habits done"}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="42"/>${ds.pct ? `<circle class="pg" cx="50" cy="50" r="42" stroke="url(#rg)" style="stroke-dasharray:${RC.toFixed(1)};--to:${to};--from:${fx.from};animation-delay:-${Math.min(now - fx.at, 700)}ms"/>` : ""}</svg><b>${ds.pct === null ? "–" : Math.round(ds.pct * 100) + "<small>%</small>"}</b></div></div>
  <div class="wknav"><button class="ico" data-a="wk" data-n="-7" aria-label="Previous week">${I.l}</button><span>Week of ${nice(mon).slice(5)}</span><button class="ico" data-a="wk" data-n="7" aria-label="Next week" ${E.add(mon, 7) > T ? "disabled" : ""}>${I.r}</button></div>
  <div class="wk">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = E.add(mon, i), x = E.day(H, d, T, log, paused), p = x.pct || 0; return `<button data-a="day" data-d="${d}" class="${d === day ? "sel " : ""}${d > T ? "fut" : ""}" ${d > T ? "disabled" : ""} aria-label="${nice(d)}, ${x.pct === null ? "nothing logged" : pc(x.pct)}" ${d === day ? 'aria-current="date"' : ""}><span>${D[i]}</span><span class="d"><svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><circle class="tr" cx="18" cy="18" r="15.5"/>${p ? `<circle class="pg" cx="18" cy="18" r="15.5" stroke-dasharray="${(MC * p).toFixed(1)} ${MC.toFixed(1)}"/>` : ""}</svg>${+d.slice(8)}</span></button>`; }).join("")}</div></header>`;
  const line = h => {
    const s = E.sched(h, day), v = log(day)?.[h.id], us = U(h), k = E.streak(us), w = { day: "day", days: "time", week: "week", month: "month" }[s.freq];
    let t;
    if (E.isDaily(s)) {
      const past = us.filter(u => u.to < T && E.num(T) - E.num(u.to) < 8 && (u.st === "miss" || u.st === "done")), lastU = past[past.length - 1];
      t = day === T && v !== 1 && lastU?.st === "miss" ? "Missed last time. " + (h.min ? "Small version: " + h.min : "One miss is fine, avoid two in a row.") : [k.cur > 1 ? k.cur + (w === "day" ? " days in a row" : " times in a row") : "", v !== 1 ? h.cue : ""].filter(Boolean).join(". ");
    } else {
      const p = E.period(h, day, s, T, log, paused); t = `${p.cnt} of ${p.goal} this ${s.freq}`; if (p.cnt > p.goal) t += ", bonus"; else if (p.cnt === p.goal) t += ", goal met"; if (p.need < p.goal && p.st === "open") t += `. Short ${s.freq}, so ${p.need} is enough`;
      if (k.cur > 1) t += `. ${plural(k.cur, s.freq)} in a row`;
    }
    if (v === "s") t = "Skipped, doesn't count against you"; else if (paused(day) && v !== 1) t = "Paused";
    const pop = v === 1 && fx.pop === h.id && now - fx.popAt < 420;
    return `<div class="hb ${v === 1 ? "done" : v === "s" ? "skip" : ""}${pop ? " pop" : ""}" style="--c:${CAT[h.cat]}"><button class="t" data-a="tog" data-id="${h.id}" data-d="${day}" role="checkbox" aria-checked="${v === 1}"><span class="chk"${pop ? ` style="animation-delay:-${now - fx.popAt}ms"` : ""}><span class="hi">${iconFor(h)}</span><span class="tk">${TICK}</span></span><span><span class="nm">${esc(h.name)}</span>${t ? `<span class="sm mut">${esc(t)}</span>` : ""}</span></button>${ST.kind(h) ? `<button class="ico more go" data-a="open" data-k="guide" data-x="${h.id}" aria-label="Open the ${ST.kind(h) === "am" ? "morning" : "evening"} stretch routine">${I.play}</button>` : ""}<button class="ico more" data-a="open" data-k="hday" data-x="${h.id}" aria-label="Options for ${esc(h.name)}">${I.more}</button></div>`;
  };
  const groups = Object.keys(WHEN).map(w => { const l = hs.filter(h => h.when === w), ml = MU.rows(day, w); return l.length || ml ? `<div class="grp">${ic(ICONS[GI[w]])}${WHEN[w]}</div>` + (w === "pm" && day === T ? MU.prep(day) : "") + ml + l.map(line).join("") : ""; }).join("");
  const un = [1, 2, 3, 4, 5, 6, 7].map(i => E.add(T, -i)).filter(d => { const x = E.day(H, d, T, log, paused); return x.due && !Object.values(log(d) || {}).some(v => v); });
  const nudge = day === T && un.length ? `<div class="note row"><span class="g">Nothing logged ${un.length === 1 ? "on " + nice(un[0]) : "on " + un.length + " of the last 7 days"}.</span><button class="lnk" data-a="day" data-d="${un[0]}">Fill in</button></div>` : "";
  const rw = day === T ? revDue() : null;
  const rev = rw ? `<div class="sec row"><div class="g"><h3>Weekly review</h3><p class="sm mut">Three short questions about the week of ${nice(rw).slice(5)}.</p></div><button class="btn" data-a="open" data-k="review" data-x="${rw}">Review</button></div>` : "";
  const r = rec(day), nx = day === T ? nextUp() : null;
  const next = nx ? `<div class="next"><div class="g"><p class="lb">Next up</p><p class="nm">${esc(nx.name)}</p>${nx.cue ? `<p class="sm mut">${esc(nx.cue)}</p>` : ""}</div></div>` : "";
  const jp = LF.preview(day);
  return hero + '<div class="sheet">' + LF.pins() + (day === T ? XT.gameDay() : "") + next + MU.fuel(day) + nudge + LF.one(day) + (groups || '<div class="pad mut">Nothing scheduled for this day.</div>') + TV.today(day) + MU.adds(day) + rev + (day === T ? XT.card() : "") +
    `<div class="sec"><div class="row"><div class="g"><h3>Weight</h3><p class="sm mut">${r.w ? `${r.w} ${unit()} on ${nice(day)}` : "Optional. A few mornings a week is plenty."}</p></div><button class="btn q" data-a="open" data-k="weigh" data-x="${day}">${r.w ? "Edit" : "Add"}</button></div>${SC.row(day)}
    <div class="row" style="margin-top:14px"><div class="g"><h3>Journal</h3><p class="sm mut" style="overflow-wrap:anywhere">${esc(jp || "Rate the day, one win, one snag, one thing for tomorrow.")}</p></div><button class="btn q" data-a="open" data-k="jour" data-x="${day}">${jp ? "Edit" : "Write"}</button></div></div></div>`;
}

/* ---------- Month: the spreadsheet template on a phone ---------- */
function vMonth() {
  const f = ym + "-01", l = E.last(f), days = []; for (let d = f; d <= l; d = E.add(d, 1)) days.push(d);
  const hs = H.filter(h => h.start <= l && (!h.end || h.end >= f)), c = d => `--c:var(--w${wkOf(d)})`, fst = d => (d === f || E.dow(d) === 0 ? " f" : "");
  const wk0 = E.monday(T) < f ? f : E.monday(T);
  const weeks = []; for (const d of days) { const w = wkOf(d); (weeks[w - 1] ||= []).push(d); }
  const wkp = ws => { let a = 0, b = 0; for (const d of ws) if (d <= T) { const x = E.day(H, d, T, log, paused); a += x.done; b += x.due; } return b ? a / b : null; };
  const kind = h => { const s = E.sched(h, E.live(h, l < T ? l : T) ? (l < T ? l : T) : h.end || h.start); return E.isDaily(s) ? "day" : s.freq; };
  const cell = (h, d) => {
    if (!E.live(h, d)) return `<td class="${fst(d)}"></td>`;
    const s = E.sched(h, d), v = log(d)?.[h.id]; if (E.isDaily(s) && !E.dueOn(h, d)) return `<td class="rest${fst(d)}"></td>`;
    const sk = v === "s" || (paused(d) && v !== 1);
    return `<td class="${fst(d)}"><button class="cb ${v === 1 ? "y" : sk ? "s" : ""}" style="${c(d)}" data-a="tog" data-id="${h.id}" data-d="${d}" role="checkbox" aria-checked="${v === 1}" aria-label="${esc(h.name)}, ${nice(d)}${sk ? ", skipped" : ""}" ${d > T ? "disabled" : ""}><span></span></button></td>`;
  };
  const sect = (k, t) => { const r = hs.filter(h => kind(h) === k); return r.length ? `<tr><td class="n subh">${t}</td><td colspan="${days.length}"></td></tr>` + r.map(h => { const rt = E.rate(U(h), f, l, T); return `<tr><th scope="row" class="n"><button data-a="open" data-k="hist" data-x="${h.id}"><i class="tag" style="background:${CAT[h.cat]}"></i><span>${esc(h.name)} <span class="mut" style="font-weight:400">${rt.pct === null ? "" : pc(rt.pct)}</span></span></button></th>${days.map(d => cell(h, d)).join("")}</tr>`; }).join("") : ""; };
  let a = 0, b = 0; for (const d of days) if (d <= T) { const x = E.day(H, d, T, log, paused); a += x.done; b += x.due; }
  return `<header class="hero"><div class="row" style="margin:0 -10px"><button class="ico" data-a="mon" data-n="-1" aria-label="Previous month">${I.l}</button><h1 class="g mt" style="text-align:center">${M[+ym.slice(5) - 1]} ${ym.slice(0, 4)}</h1><button class="ico" data-a="mon" data-n="1" aria-label="Next month" ${ym >= T.slice(0, 7) ? "disabled" : ""}>${I.r}</button></div><p class="sub" style="text-align:center">${b ? `${pc(a / b)} of daily habits done${ym === T.slice(0, 7) ? " so far" : ""}` : "Nothing tracked this month"}</p></header>
  <div class="sheet">${hs.length ? `<div class="grid" id="mg" tabindex="0" aria-label="Month grid"><table><thead><tr><td class="n"></td>${weeks.map((w, i) => `<th class="cap" style="--c:var(--w${i + 1})" colspan="${w.length}">${w.length > 2 ? `Week ${i + 1} <span style="font-weight:500">${pc(wkp(w))}</span>` : "W" + (i + 1)}</th>`).join("")}</tr>
  <tr><td class="n sm mut">Daily completed</td>${days.map(d => { const x = E.day(H, d, T, log, paused); return `<td class="pc${fst(d)}" style="${c(d)}">${x.pct === null ? "" : Math.round(x.pct * 100)}<i style="--h:${Math.round((x.pct || 0) * 30)}px"></i></td>`; }).join("")}</tr>
  <tr><td class="n"></td>${days.map(d => `<th class="dh${fst(d)}${d === T ? " now" : ""}" ${d === T ? 'id="nowc"' : ""}${d === wk0 ? ' data-wk0' : ""}>${D[E.dow(d)]}<b>${+d.slice(8)}</b></th>`).join("")}</tr></thead><tbody>${sect("day", "Daily")}${sect("week", "Weekly")}${sect("month", "Monthly")}</tbody></table></div><p class="pad mut sm">Tap any circle to fill in or fix a day. Each week has its own color, and weeks run Monday to Sunday.</p>` : '<p class="pad mut">No habits were being tracked this month.</p>'}${SC.month(f, l)}</div>`;
}

/* ---------- Progress: Month and Year under one tab ---------- */
function vProgress() {
  const seg = `<div class="seg pseg" role="group" aria-label="Progress view">${[["month", "Month"], ["year", "Year"], ["body", "Body"]].map(([k, l]) => `<button data-a="pseg" data-v="${k}" aria-pressed="${pv === k}">${l}</button>`).join("")}</div>`;
  return (pv === "body" ? vBody() : pv === "year" ? vYear() : vMonth()).replace(/^<header class="hero[^"]*">/, m => m + seg);
}

/* ---------- Year to date ---------- */
function vYear() {
  const a = yr + "-01-01", b = yr + "-12-31", hs = H.filter(h => h.start <= b && (!h.end || h.end >= a)), us = new Map(hs.map(h => [h.id, U(h)]));
  let due = 0, done = 0; for (const h of hs) { const r = E.rate(us.get(h.id), a, b, T); due += r.due; done += r.done; }
  const P = E.pairs(cur(), T, log, paused), rv = Object.entries(S.reviews || {}).filter(([, v]) => v).sort((x, y) => (x[0] < y[0] ? 1 : -1));
  const minY = Math.min(+T.slice(0, 4), ...H.map(h => +h.start.slice(0, 4)));
  // One square a day, a column a week, brighter for a fuller day.
  const m0 = E.num(E.monday(a)), col = d => Math.floor((E.num(d) - m0) / 7) + 1, cells = [];
  for (let d = a; d <= b; d = E.add(d, 1)) { const x = d <= T ? E.day(H, d, T, log, paused).pct : null; cells.push(`<i style="grid-area:${E.dow(d) + 2}/${col(d)};--o:${x === null ? .13 : (.32 + .68 * x).toFixed(2)}"></i>`); }
  const heat = `<div class="heat" role="img" aria-label="One square for each day of ${yr}. Stronger color means more habits done that day." style="grid-template-columns:repeat(${col(b)},minmax(0,1fr))">${M.map((m, i) => `<span style="grid-area:1/${col(`${yr}-${String(i + 1).padStart(2, "0")}-01`)}">${m[0]}</span>`).join("")}${cells.join("")}</div>`;
  const card = h => { const u = us.get(h.id), r = E.rate(u, a, b, T), k = E.streak(u); return `<button class="hy" data-a="open" data-k="hist" data-x="${h.id}" style="--c:${CAT[h.cat]}"><span class="row"><span class="chk">${iconFor(h)}</span><span class="g"><span class="nm">${esc(h.name)}${h.end && h.end < T ? ' <span class="mut sm">(stopped)</span>' : ""}</span><span class="sm mut">${k.cur} in a row now, best ${k.best}</span></span><b class="pct">${pc(r.pct)}</b></span><span class="mo">${M.map((m, i) => { const f = `${yr}-${String(i + 1).padStart(2, "0")}-01`, x = E.rate(u, f, E.last(f), T); return `<span><div><i style="--h:${Math.round((x.pct || 0) * 100)}%"></i></div>${m[0]}<br>${x.pct === null ? "" : Math.round(x.pct * 100)}</span>`; }).join("")}</span></button>`; };
  return `<header class="hero yhero"><div class="row" style="margin-right:-10px"><h1 class="g">${yr}</h1><button class="ico" data-a="yr" data-n="-1" aria-label="Previous year" ${yr <= minY ? "disabled" : ""}>${I.l}</button><button class="ico" data-a="yr" data-n="1" aria-label="Next year" ${yr >= +T.slice(0, 4) ? "disabled" : ""}>${I.r}</button></div><p class="big">${pc(due ? done / due : null)}</p><p class="sub">${due ? `complete to date: ${done} of ${due} habit goals` : "Your first results show up here tomorrow."}</p>${heat}<p class="sm" style="opacity:.92;margin-top:10px">One square a day. Stronger color means more habits done.</p></header>
  <div class="sheet">${hs.map(card).join("")}
  <div class="sec"><h2>What goes together</h2>${P.length ? P.map(p => `<div style="margin-top:16px;--c:${CAT[p.b.cat]}"><p><b>${esc(p.b.name)}</b> happens more often ${p.lag ? "the day after" : "on days with"} <b>${esc(p.a.name)}</b>.</p><div class="cmp"><span>With</span><i style="--w:${p.on * 100}%"></i><b>${pc(p.on)}</b><span>Without</span><i style="--w:${p.off * 100}%;--c:var(--edge)"></i><b>${pc(p.off)}</b></div><p class="sm mut" style="margin-top:6px">${p.ny} days with, ${p.nn} without, over the last 120 days.</p></div>`).join("") + '<p class="sm mut" style="margin-top:12px">These happen together. That doesn\'t prove one causes the other.</p>' : '<p class="mut" style="margin-top:6px">Needs at least 10 days with a habit and 10 without. A pattern shows here only when the gap is clear.</p>'}</div>
  <div class="sec"><div class="row"><h2 class="g">Weekly reviews</h2><button class="btn q" data-a="open" data-k="review" data-x="${E.monday(T)}">This week</button></div>${rv.map(([w, v]) => `<button class="li" data-a="open" data-k="review" data-x="${esc(w)}"><b>Week of ${nice(w).slice(5)}</b><span class="mut" style="display:block;overflow-wrap:anywhere">${esc(v.next ? "Change: " + v.next : v.good || v.hard || "")}</span></button>`).join("")}</div></div>`;
}

/* ---------- Body ---------- */
function vBody() {
  const ws = weights(), tr = E.trend(ws), p = E.pace(ws, T), now = tr[tr.length - 1], f = ws[0], wa = allDays().filter(([, v]) => v.waist > 0), wo = allDays().filter(([, v]) => v.wo).reverse();
  const u = unit(), u2 = u === "lb" ? "in" : "cm", fast = u === "lb" ? 2 : .9, sgn = v => (v > .04 ? "+" : v < -.04 ? "−" : "") + Math.abs(v).toFixed(1);
  const say = p === null ? "The pace appears after 4 weigh-ins spread over at least 10 days." : p <= -fast ? `That is faster than the usual advice of ${u === "lb" ? "1 to 2 lb" : "0.5 to 0.9 kg"} a week. If it keeps up after the first couple of weeks, consider eating a bit more, and check with your doctor if it keeps going.` : p < -.1 ? "Down at a steady pace. The usual advice is " + (u === "lb" ? "1 to 2 lb" : "0.5 to 0.9 kg") + " a week at most." : p <= .1 ? "Holding steady over the last four weeks." : "Up over the last four weeks.";
  const best = {}; for (const [d, v] of [...wo].reverse()) for (const e of v.wo.ex || []) if (e.w > 0) (best[e.n] ||= []).push([d, e.w]);
  const lifts = Object.entries(best).filter(([, v]) => v.length > 1);
  return `<header class="hero"><div class="row"><h1 class="g">Body</h1><button class="btn" data-a="open" data-k="weigh" data-x="${T}">Weigh in</button></div>
  ${now ? `<div class="bstat"><div><b>${now[2].toFixed(1)}</b><span>Trend, ${u}</span></div><div><b>${p === null ? "–" : sgn(p)}</b><span>${u} a week</span></div><div><b>${ws.length > 1 ? sgn(now[2] - f[1]) : "–"}</b><span>Since ${nice(f[0]).slice(5)}</span></div></div>` : `<p class="sub">Daily weight jumps around with water and food, so this page follows the trend instead of any single number. Weigh in a few mornings a week.</p>`}</header>
  <div class="sheet">${now ? `<div class="pad" style="padding-top:10px;padding-bottom:8px"><p>${say}</p>${ws.length > 1 ? `<svg class="ch" id="wch" role="img" aria-label="Weight trend, now ${now[2].toFixed(1)} ${u}"></svg><p class="sm mut" id="wtip" style="min-height:22px">Line: trend. Dots: weigh-ins. Tap the chart for a day.</p><div class="seg" role="group" aria-label="Chart range">${[[30, "30 days"], [90, "90 days"], [3650, "All"]].map(([n, t]) => `<button data-a="range" data-n="${n}" aria-pressed="${range === n}">${t}</button>`).join("")}</div>` : ""}</div>` : ""}
  <div class="sec"><div class="row"><div class="g"><h2>Waist</h2><p class="mut">${wa.length ? `${wa[wa.length - 1][1].waist} ${u2} on ${nice(wa[wa.length - 1][0])}` + (wa.length > 1 ? `, from ${wa[0][1].waist} ${u2} on ${nice(wa[0][0])}` : "") : "Once a month is enough."}</p></div><button class="btn q" data-a="open" data-k="weigh" data-x="${T}">Add</button></div></div>
  ${ST.card()}<div class="sec"><div class="row"><h2 class="g">Workouts</h2><button class="btn" data-a="open" data-k="wo" data-x="${T}">Log details</button></div><p class="mut sm" style="margin-top:6px">Optional. Ticking Workout on Today is enough. Keeping your weights steady while the scale drops is a good sign you are keeping muscle.</p>
  ${lifts.length ? `<h3 style="margin-top:18px">Weight lifted, first to latest</h3>` + lifts.map(([n, v]) => `<div class="row" style="padding:9px 0;border-bottom:1px solid var(--line)"><span class="g">${esc(n)}</span><b>${v[0][1]} to ${v[v.length - 1][1]} ${u}</b></div>`).join("") : ""}
  ${wo.slice(0, 20).map(([d, v]) => `<button class="li" data-a="open" data-k="wo" data-x="${d}"><b>${esc(v.wo.name || "Workout")}</b> <span class="mut">${nice(d)}</span><span class="mut sm" style="display:block">${(v.wo.ex || []).map(e => esc(e.n) + (e.s || e.r ? ` ${e.s || 1}×${e.r || "–"}` : "") + (e.w ? ` at ${e.w}` : "")).join(", ")}</span></button>`).join("")}</div></div>`;
}
function chart() {
  const g = $("#wch"); if (!g) return; const W = g.clientWidth, Hh = 210, t = E.trend(weights()).filter(x => x[0] >= E.add(T, -range)); if (t.length < 2) { g.innerHTML = '<text x="0" y="30">Not enough weigh-ins in this range.</text>'; return; }
  const lo = Math.floor(Math.min(...t.map(x => Math.min(x[1], x[2]))) - 1), hi = Math.ceil(Math.max(...t.map(x => Math.max(x[1], x[2]))) + 1), a = E.num(t[0][0]), b = Math.max(a + 1, E.num(t[t.length - 1][0]));
  const X = d => 38 + (E.num(d) - a) / (b - a) * (W - 50), Y = v => 10 + (hi - v) / (hi - lo) * (Hh - 40), end = t[t.length - 1];
  const pts = t.map(x => X(x[0]).toFixed(1) + " " + Y(x[2]).toFixed(1)).join("L");
  g.setAttribute("viewBox", `0 0 ${W} ${Hh}`);
  g.innerHTML = '<defs><linearGradient id="wfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--a1);stop-opacity:.22"/><stop offset="1" style="stop-color:var(--a2);stop-opacity:0"/></linearGradient><linearGradient id="lg"><stop offset="0" style="stop-color:var(--a2)"/><stop offset="1" style="stop-color:var(--a1)"/></linearGradient></defs>' +
    [lo, (lo + hi) / 2, hi].map(v => `<path d="M38 ${Y(v)}H${W}" style="stroke:var(--line)"/><text x="0" y="${Y(v) + 4}">${+v.toFixed(1)}</text>`).join("") +
    `<path d="M${pts}L${X(end[0]).toFixed(1)} ${Y(lo)}L${X(t[0][0]).toFixed(1)} ${Y(lo)}Z" fill="url(#wfill)"/>` +
    t.map(x => `<circle cx="${X(x[0]).toFixed(1)}" cy="${Y(x[1]).toFixed(1)}" r="3" style="fill:var(--mut)" opacity=".5"/>`).join("") +
    `<path d="M${pts}" fill="none" stroke="url(#lg)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(end[0]).toFixed(1)}" cy="${Y(end[2]).toFixed(1)}" r="5" style="fill:var(--a1);stroke:var(--bg)" stroke-width="2"/><text x="38" y="${Hh - 6}">${nice(t[0][0]).slice(5)}</text><text x="${W}" y="${Hh - 6}" text-anchor="end">${nice(end[0]).slice(5)}</text><path id="cur" style="stroke:var(--ink)" d=""/>`;
  g.onpointermove = g.onpointerdown = e => { const x = e.clientX - g.getBoundingClientRect().left; let m = t[0]; for (const q of t) if (Math.abs(X(q[0]) - x) < Math.abs(X(m[0]) - x)) m = q; $("#cur", g).setAttribute("d", `M${X(m[0])} 8V${Hh - 30}`); $("#wtip").textContent = `${nice(m[0])}: weighed ${m[1]} ${unit()}, trend ${m[2].toFixed(1)}`; };
}

/* ---------- Habits and settings ---------- */
function vHabits() {
  const c = cur(), old = H.filter(h => h.end && h.end < T), ps = (S.pauses || []).map((p, i) => [p, i]).filter(([p]) => p && p.to >= T);
  const row = (h, i, off) => `<div class="hb${off ? " skip" : ""}" style="--c:${CAT[h.cat]}"><button class="t" data-a="open" data-k="edit" data-x="${h.id}"><span class="chk">${iconFor(h)}</span><span><span class="nm">${esc(h.name)}</span><span class="sm mut">${off ? "Stopped " + nice(h.end) : esc(goalText(E.sched(h, T))) + ", " + WHEN[h.when].toLowerCase()}</span></span></button>${i && !off ? `<button class="ico more" data-a="up" data-id="${h.id}" aria-label="Move ${esc(h.name)} up">${I.up}</button>` : ""}</div>`;
  return `<header class="hero"><div class="row"><h1 class="g">Setup</h1><button class="btn" data-a="open" data-k="edit" data-x="">Add habit</button></div><p class="sub">You are tracking ${plural(c.length, "habit")}.${c.length > 7 ? " Five or so is easier to keep up." : ""}</p></header>
  <div class="sheet"><div style="padding:4px 14px 14px"><button class="btn q" style="width:100%" data-a="open" data-k="ideas">Browse habit ideas</button></div>
  ${c.map((h, i) => row(h, i)).join("")}
  ${old.length ? `<div class="grp">Stopped</div>` + old.map(h => row(h, 0, 1)).join("") : ""}
  ${MU.setupCard()}${XT.setupCard()}
  <div class="sec"><div class="row"><div class="g"><h2>Sick or traveling</h2><p class="mut">Paused days don't count against you.</p></div><button class="btn q" data-a="open" data-k="pause">Pause</button></div>${ps.map(([p, i]) => `<div class="row" style="margin-top:10px"><span class="g">${nice(p.from)} to ${nice(p.to)}</span><button class="lnk" data-a="unpause" data-n="${i}">Remove</button></div>`).join("")}</div>
  ${XT.remCard()}
  ${window.hubSetup?.() || ""}<div class="sec"><h2>Your data</h2><p class="mut" style="margin-top:6px">The spreadsheet opens in Excel. The backup can be restored here or in another copy of this app.</p><div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px">${downloads ? '<button class="btn q" data-a="csv">Save spreadsheet</button>' : '<button class="btn q" data-a="csvcopy">Copy as spreadsheet</button>'}<button class="btn q" data-a="backup">Copy backup</button><button class="btn q" data-a="open" data-k="restore">Restore</button></div>
  <label style="margin-top:18px;max-width:240px">Weight unit<select id="unit" data-a="unit"><option value="lb" ${unit() === "lb" ? "selected" : ""}>Pounds, inches</option><option value="kg" ${unit() === "kg" ? "selected" : ""}>Kilograms, centimeters</option></select></label><p class="sm mut" style="margin-top:14px">A new day starts at 3 am, so a late night still counts for the day before.</p></div></div>`;
}

/* ---------- First run ---------- */
function vStart() {
  return `<header class="hero"><h1>Pick what to track</h1><p class="sub">Set up for losing fat. Start with about five. You can change any of these later.</p></header><div class="sheet"><form id="start" class="pad" style="padding-top:6px">${PRESET.map((p, i) => `<label class="pick"><input type="checkbox" id="p${i}" value="${i}" ${p.on ? "checked" : ""}><span><b>${esc(p.name)}</b><span class="mut sm">${esc(p.why)}</span></span></label>`).join("")}
  <div class="form"><label>Workouts a week<select id="wpw">${[2, 3, 4, 5].map(n => `<option ${n === 3 ? "selected" : ""}>${n}</option>`).join("")}</select></label><label>Lights-out time<input type="time" id="lot" value="22:30"></label><button class="btn">Start tracking</button><p class="sm mut">You can add your own habits next. If you have an injury or a health condition, check with your doctor before changing how you train or eat.</p><p class="sm mut">Already used this app somewhere else? <button type="button" class="lnk" data-a="open" data-k="restore">Restore a backup</button></p>${window.hubStart?.() || ""}</div></form></div>`;
}

/* ---------- Dialogs ---------- */
const head = (t, s) => `<div class="grab"></div><div class="row"><div class="g"><h2>${esc(t)}</h2>${s ? `<p class="mut sm">${esc(s)}</p>` : ""}</div><button type="button" class="ico" style="margin-right:-12px" data-a="close" aria-label="Close">${I.x}</button></div>`;
const exRow = (e = {}, i) => `<div class="ex"><label class="x">Exercise<input id="xn${i}" list="exl" value="${esc(e.n)}" autocomplete="off"></label><label>Sets<input id="xs${i}" inputmode="numeric" value="${esc(e.s)}"></label><label>Reps<input id="xr${i}" inputmode="numeric" value="${esc(e.r)}"></label><label>Weight<input id="xw${i}" inputmode="decimal" value="${esc(e.w)}"></label><button type="button" class="ico" data-a="rmx" aria-label="Remove exercise">${I.x}</button></div>`;
let exn = 0;
const DLG = {
  ideas() {
    const have = new Set(cur().map(h => h.name.toLowerCase())), has = p => have.has(p.name.toLowerCase()) || (p.name.startsWith("Lights") && [...have].some(n => n.startsWith("lights out")));
    return head("Habit ideas", "Add one or two at a time. You can edit them after.") + Object.keys(CAT).map(c => { const l = ALL.map((p, i) => [p, i]).filter(([p]) => p.cat === c && !has(p)); return l.length ? `<h3 style="margin-top:24px"><i class="tag" style="background:${CAT[c]}"></i>${c}</h3>` + l.map(([p, i]) => `<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)"><div class="g"><b style="font-weight:650">${esc(p.name)}</b><p class="sm mut">${esc(goalText(p))}${p.why ? ". " + esc(p.why) : ""}</p></div><button class="btn q" data-a="idea" data-n="${i}" aria-label="Add ${esc(p.name)}">Add</button></div>`).join("") : ""; }).join("");
  },
  hday(id) { const h = H.find(x => x.id === id), v = log(day)?.[id], own = (h.how || "").split("\n").map(s => s.trim()).filter(Boolean); return head(h.name, nice(day)) + `<div class="form">${h.cue ? `<p><b>When:</b> ${esc(h.cue)}</p>` : ""}${h.min ? `<p><b>On a hard day:</b> ${esc(h.min)}</p>` : ""}${own.length ? `<div><b>My steps</b><ol class="steps" style="margin-top:6px">${own.map(s => `<li>${esc(s)}</li>`).join("")}</ol></div>` : ""}${v === "s" ? `<button class="btn q" data-a="set" data-id="${id}" data-v="">Undo the skip</button>` : `<button class="btn q" data-a="set" data-id="${id}" data-v="s">Skip this day (doesn't count)</button>`}${h.cat === "Training" ? `<button class="btn q" data-a="open" data-k="wo" data-x="${day}">Log workout details</button>` : ""}<button class="btn q" data-a="open" data-k="hist" data-x="${id}">See history</button><button class="btn q" data-a="open" data-k="edit" data-x="${id}">Edit habit</button></div>`; },
  guide(id) {
    const h = H.find(x => x.id === id); if (ST.kind(h)) return ST.sheet(id);
    const g = guideFor(h), done = log(T)?.[id] === 1, ol = a => `<ol class="steps">${a.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`, mm = n => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
    const tot = g.secs;
    return head(h.name, h.cue || "") + (g.pick ? `<p class="ask">${esc(g.pick[E.num(T) % g.pick.length])}</p>` : "") +
      (g.menu ? `<p style="margin-top:12px">${esc(g.steps[0])}</p>` + g.menu.map(([t, a]) => `<h3 style="margin-top:18px">${esc(t)}</h3>${ol(a)}`).join("") : g.steps ? ol(g.steps) : "") +
      (tot ? `<div class="tm" id="tm" data-s="${tot}" data-id="${id}"><p id="tml" style="font-weight:700">${esc(g.tl)}</p><p id="tmt" class="clock">${mm(tot)}</p><button class="btn" id="tmb" data-a="timer">Start timer</button></div>` : "") +
      (g.note ? `<p class="sm mut" style="margin-top:14px">${esc(g.note)}</p>` : "") +
      (h.min && !h.how ? `<p style="margin-top:14px"><b>On a hard day:</b> ${esc(h.min)}</p>` : "") +
      `<div class="form">${/journal|diary/i.test(h.name) ? `<button class="btn" data-a="open" data-k="jour" data-x="${T}">Write it in the journal here</button>` : ""}${/workout|\bgym\b(?! bag)|\blift/i.test(h.name) ? `<button class="btn q" data-a="open" data-k="wo" data-x="${T}">Log workout details</button>` : ""}${done ? '<p class="mut">Already ticked today.</p>' : `<button class="btn" data-a="gdone" data-id="${id}">Mark done today</button>`}<button class="btn q" data-a="open" data-k="edit" data-x="${id}">Write my own steps</button></div>`;
  },
  hist(id) {
    const h = H.find(x => x.id === id), us = U(h), k = E.streak(us), a = E.rate(us, E.add(T, -27), T, T), b = E.rate(us, E.add(T, -55), E.add(T, -28), T), w = { day: "days", days: "times", week: "weeks", month: "months" }[E.sched(h, T).freq];
    const by = D.map((n, i) => { let c = 0, t = 0; for (let d = h.start > E.add(T, -120) ? h.start : E.add(T, -120); d <= T; d = E.add(d, 1)) if (E.dow(d) === i && E.live(h, d) && (!E.isDaily(E.sched(h, d)) || E.dueOn(h, d))) { const v = E.val(h, d, log, paused); if (v === "s" || (d === T && !v)) continue; t++; c += v; } return [n, t ? c / t : null]; });
    return head(h.name, goalText(E.sched(h, T))) + `<div class="stat"><div><b>${k.cur}</b><span class="sm mut">${w} in a row</span></div><div><b>${k.best}</b><span class="sm mut">best run</span></div><div><b>${us.reduce((s, u) => s + (E.isDaily(u) ? u.done : u.cnt), 0)}</b><span class="sm mut">times done</span></div></div><p style="margin-top:16px"><b>${pc(a.pct)}</b> over the last 4 weeks${b.pct === null ? "" : `, ${a.pct === null ? "" : a.pct > b.pct ? "up from" : a.pct < b.pct ? "down from" : "the same as"} ${pc(b.pct)} the 4 weeks before`}.</p><h3 style="margin-top:20px">${E.isDaily(E.sched(h, T)) ? "Completed" : "How often it happens"} by weekday</h3><div class="cmp" style="--c:${CAT[h.cat]}">${by.map(([n, p]) => `<span>${n}</span><i style="--w:${(p || 0) * 100}%"></i><b>${pc(p)}</b>`).join("")}</div><div class="form"><button class="btn q" data-a="open" data-k="edit" data-x="${id}">Edit habit</button></div>`;
  },
  edit(id) {
    const h = H.find(x => x.id === id) || { name: "", cat: "Training", when: "day", rev: [{ freq: "day", days: [0, 2, 4], n: 3 }] }, s = E.sched(h, T), o = (v, t, c) => `<option value="${v}" ${v === c ? "selected" : ""}>${t}</option>`;
    return head(id ? "Edit habit" : "New habit") + `<form class="form" id="fedit" data-x="${esc(id || "")}"><label>Name<input id="e-name" required maxlength="60" value="${esc(h.name)}" autocomplete="off"></label><div class="f2"><label>Type<select id="e-cat">${Object.keys(CAT).map(c => o(c, c, h.cat)).join("")}</select></label><label>Time of day<select id="e-when">${Object.entries(WHEN).map(([k, v]) => o(k, v, h.when)).join("")}</select></label></div>
    <label>How often<select id="e-freq">${o("day", "Every day", s.freq)}${o("days", "Certain weekdays", s.freq)}${o("week", "Times a week, any days", s.freq)}${o("month", "Times a month", s.freq)}</select></label><div id="e-days" class="dys">${D.map((n, i) => `<label><input type="checkbox" id="e-d${i}" ${(s.days || []).includes(i) ? "checked" : ""}><span>${n}</span></label>`).join("")}</div><label id="e-nl">How many times<input id="e-n" inputmode="numeric" value="${s.n || 1}"></label>
    <label>When and where (optional)<input id="e-cue" maxlength="120" value="${esc(h.cue)}" placeholder="After I make coffee"></label><label>Small version for hard days (optional)<input id="e-min" maxlength="120" value="${esc(h.min)}" placeholder="10 minutes is enough"></label><label>My own steps (optional, one per line)<textarea id="e-how" maxlength="1500">${esc(h.how)}</textarea></label><p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Save</button>${id ? (h.end && h.end < T ? `<button type="button" class="btn q" data-a="resume" data-id="${id}">Start again from today</button>` : `<button type="button" class="btn q" data-a="stop" data-id="${id}">Stop tracking, keep history</button>`) + `<button type="button" class="btn d" data-a="del" data-id="${id}">Delete habit and its history</button>` : ""}</form>`;
  },
  weigh(d) { const r = rec(d), l = weights().filter(x => x[0] < d).pop(); return head("Weight and waist", nice(d)) + `<form class="form" id="fweigh" data-x="${d}"><label>Weight (${unit()})<input id="w-w" inputmode="decimal" autocomplete="off" value="${esc(r.w)}" placeholder="${l ? "Last: " + l[1] : ""}"></label><label>Waist (${unit() === "lb" ? "in" : "cm"}, optional)<input id="w-s" inputmode="decimal" autocomplete="off" value="${esc(r.waist)}"></label><p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Save</button></form>`; },
  note(d) { return head("Note", nice(d)) + `<form class="form" id="fnote" data-x="${d}"><textarea id="n-t" maxlength="1000" aria-label="Note">${esc(rec(d).note)}</textarea><button class="btn">Save</button></form>`; },
  review(w) {
    const v = S.reviews?.[w] || {}, e = E.add(w, 6), hs = H.filter(h => h.start <= e && (!h.end || h.end >= w)), r = hs.map(h => { const x = E.rate(U(h), w, e, T), s = E.sched(h, e); const p = !E.isDaily(s) && E.period(h, e, s, T, log, paused); return s.freq === "month" ? null : [h.name, p ? p.cnt : x.done, p ? p.goal : x.due]; }).filter(Boolean);
    return head("Weekly review", "Week of " + nice(w)) + `<div style="margin-top:12px">${r.map(([n, a, b]) => `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span class="g">${esc(n)}</span><b>${a} of ${b}</b></div>`).join("")}${LF.review()}</div><form class="form" id="frev" data-x="${esc(w)}"><label>What went well?<textarea id="r-good">${esc(v.good)}</textarea></label><label>What got in the way?<textarea id="r-hard">${esc(v.hard)}</textarea></label><label>One thing to change next week<textarea id="r-next">${esc(v.next)}</textarea></label><button class="btn">Save review</button></form>`;
  },
  pause() { return head("Pause tracking") + `<form class="form" id="fpause"><div class="f2"><label>First day<input type="date" id="z-a" value="${T}" required></label><label>Last day<input type="date" id="z-b" value="${E.add(T, 2)}" required></label></div><p class="mut sm">Anything you tick on a paused day still counts.</p><p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Pause</button></form>`; },
  wo(d) {
    const all = allDays().filter(([, v]) => v.wo), w = rec(d).wo, names = [...new Set(all.map(([, v]) => v.wo.name).filter(Boolean))], exs = [...new Set(all.flatMap(([, v]) => (v.wo.ex || []).map(e => e.n)))]; exn = 0;
    return head("Workout details", nice(d)) + `<form class="form" id="fwo" data-x="${d}"><datalist id="exl">${exs.map(e => `<option value="${esc(e)}">`).join("")}</datalist><label>Name<input id="wo-n" value="${esc(w?.name)}" placeholder="Upper body, run, class" autocomplete="off"></label>${!w && names.length ? `<div style="display:flex;flex-wrap:wrap;gap:8px">${names.slice(-5).map(n => `<button type="button" class="btn q" data-a="copywo" data-x="${esc(n)}">Repeat ${esc(n)}</button>`).join("")}</div>` : ""}<div id="exs" class="form" style="margin:0">${(w?.ex?.length ? w.ex : [{}]).map(e => exRow(e, exn++)).join("")}</div><button type="button" class="btn q" data-a="addx">Add exercise</button><button class="btn">Save workout</button>${w ? '<button type="button" class="btn d" data-a="delwo" data-x="' + d + '">Delete workout details</button>' : ""}</form>`;
  },
  restore() { return head("Restore a backup") + `<form class="form" id="frestore"><p>Paste the text you copied with Copy backup. It replaces days and habits that are in the backup and leaves the rest alone.</p><textarea id="rs-t" aria-label="Backup text" autocomplete="off"></textarea><p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Restore</button></form>`; }
};
/* Countdown. It works from the clock, so it stays right if the phone was locked for a while. */
let TM = null, AC = null;
// Sound has to be switched on from a tap, so every timer calls this as it starts.
function sound() { try { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch {} }
function beep(n = 1) { try { for (let i = 0; i < n; i++) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .35; o.frequency.value = 740; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .3); } } catch {} }
function startT() {
  const e = $("#tm"), tot = +e.dataset.s, at = Date.now(), idle = [$("#tml").textContent, $("#tmt").textContent];
  sound(); $("#tmb").textContent = "Stop";
  const tick = () => {
    if (!e.isConnected) return stopT();
    const left = tot - Math.floor((Date.now() - at) / 1000);
    if (left <= 0) { beep(3); stopT(); $("#tml").textContent = "Finished"; $("#tmt").textContent = "0:00"; return; }
    $("#tmt").textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  };
  TM = { id: setInterval(tick, 250), idle }; tick();
}
function stopT() { if (!TM) return; clearInterval(TM.id); const { idle } = TM; TM = null; if ($("#tmb")) { $("#tmb").textContent = "Start timer"; $("#tml").textContent = idle[0]; $("#tmt").textContent = idle[1]; } }
function freqUI() { const f = $("#e-freq"); if (!f) return; $("#e-days").hidden = f.value !== "days"; $("#e-days").style.display = f.value === "days" ? "" : "none"; $("#e-nl").style.display = f.value === "week" || f.value === "month" ? "" : "none"; }
function open(k, x) { stopT(); ST.reset(); dlg = [k, x]; const e = $("#dlg"); e.innerHTML = `<div class="pad">${DLG[k](x)}</div>`; if (!e.open) e.showModal(); e.scrollTop = 0; freqUI(); LF.kindUI(); TV.ui(); }
function close() { dlg = null; $("#dlg").close(); }
function redraw() { if (!dlg) return; const e = $("#dlg"), y = e.scrollTop; e.innerHTML = `<div class="pad">${DLG[dlg[0]](dlg[1])}</div>`; e.scrollTop = y; LF.kindUI(); TV.ui(); }
$("#dlg").addEventListener("close", () => { dlg = null; stopT(); ST.reset(); });
const err = t => { $("#dlg .err").textContent = t; };
const nval = id => { const s = $(id).value.trim().replace(",", "."); return s === "" ? null : Number(s); };

const SUB = {
  start() {
    const base = { start: T, end: null }; const ops = []; let o = 0;
    for (const c of $$("#start input:checked")) {
      const p = PRESET[+c.value], h = { id: uid() + o, name: p.name, cat: p.cat, when: p.when, order: o++, cue: "", min: "", ...base, rev: [{ from: T, freq: p.freq, days: [], n: p.n }] };
      if (p.name === "Workout") { h.rev[0].n = +$("#wpw").value; h.min = "10 minutes counts"; }
      if (p.name.startsWith("Lights") && $("#lot").value) { const [a, b] = $("#lot").value.split(":"); h.name = `Lights out by ${(+a + 11) % 12 + 1}:${b} ${+a < 12 ? "am" : "pm"}`; }
      ops.push(["set", "h-" + h.id, h]);
    }
    if (!ops.length) return toast("Pick at least one habit");
    ops.push(["merge", "settings", { started: T }]); Store.push(...ops); scrollTo(0, 0);
  },
  fedit(f) {
    const id = f.dataset.x, was = H.find(h => h.id === id), name = $("#e-name").value.trim(), freq = $("#e-freq").value, days = D.map((_, i) => i).filter(i => $("#e-d" + i).checked), n = nval("#e-n");
    if (!name) return err("Give the habit a name."); if (freq === "days" && !days.length) return err("Pick at least one weekday.");
    if ((freq === "week" && !(Number.isInteger(n) && n > 0 && n < 8)) || (freq === "month" && !(Number.isInteger(n) && n > 0 && n < 29))) return err(freq === "week" ? "Enter a whole number from 1 to 7." : "Enter a whole number from 1 to 28.");
    const h = was ? structuredClone(was) : { id: uid(), start: T, end: null, order: Math.max(-1, ...H.map(x => x.order)) + 1, rev: [] };
    Object.assign(h, { name, cat: $("#e-cat").value, when: $("#e-when").value, cue: $("#e-cue").value.trim(), min: $("#e-min").value.trim(), how: $("#e-how").value.trim() });
    const s = was && E.sched(was, T), r = { freq, days: freq === "days" ? days : [], n: freq === "week" || freq === "month" ? n : 1 };
    if (!was) h.rev = [{ from: T, ...r }];
    else if (s.freq !== r.freq || s.n !== r.n || String(s.days || []) !== String(r.days)) {
      const k = [s.freq, r.freq]; let from = k.includes("month") ? E.first(T) : k.includes("week") ? E.monday(T) : T; if (from < h.start) from = h.start;
      h.rev = h.rev.filter(x => x.from < from); h.rev.push({ from, ...r });
    }
    saveH(h); close(); toast(was ? "Saved. Earlier results keep the old goal." : "Habit added");
  },
  fweigh(f) { const w = nval("#w-w"), s = nval("#w-s"); if ((w !== null && !(w > 40 && w < 900)) || (s !== null && !(s > 10 && s < 300))) return err("Check the number and try again."); setDay(f.dataset.x, { w, waist: s }); close(); },
  fnote(f) { setDay(f.dataset.x, { note: $("#n-t").value.trim() || null }); close(); },
  frev(f) { Store.push(["merge", "settings", { reviews: { [f.dataset.x]: { good: $("#r-good").value.trim(), hard: $("#r-hard").value.trim(), next: $("#r-next").value.trim() } } }]); close(); toast("Review saved"); },
  fpause() { const from = $("#z-a").value, to = $("#z-b").value; if (!from || !to || to < from) return err("The last day has to be on or after the first."); Store.push(["merge", "settings", { pauses: [...(S.pauses || []), { from, to }] }]); close(); },
  fwo(f) {
    const d = f.dataset.x, ex = $$(".ex", f).map(r => { const [n, s, p, w] = $$("input", r).map(i => i.value.trim()); return { n, s: +s || null, r: +p || null, w: +w.replace(",", ".") || null }; }).filter(e => e.n), name = $("#wo-n").value.trim() || "Workout";
    const h = cur().find(x => x.cat === "Training" && /workout|gym|lift|train/i.test(x.name)), v = { wo: { name, ex } }; if (h && E.live(h, d)) v.h = { [h.id]: 1 };
    setDay(d, v); close(); toast(h ? `Saved, and ${h.name} is ticked` : "Workout saved");
  },
  frestore() { let b; try { b = JSON.parse($("#rs-t").value); } catch { return err("That isn't a full backup. Copy it again and paste all of it."); } const e = b?.app === "habit-tracker" && b.docs && typeof b.docs === "object" ? Object.entries(b.docs).filter(([k, v]) => /^(settings|food|prices|games|todo|pickup|h-[\w-]+|g-[\w-]+|[mj]-\d{4}-\d{2}|w-\d{4}-\d{2}-\d{2})$/.test(k) && v && typeof v === "object") : []; if (!e.length) return err("That isn't a backup from this app."); Store.push(...e.map(([k, v]) => [/^(h-|g-|w-|food|games)/.test(k) ? "set" : "merge", k, v])); close(); toast("Backup restored"); }
};
const csv = () => { const q = v => { let s = String(v ?? ""); if (/^[=+\-@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }, days = allDays(), a = days[0]?.[0] || T, r = [["Date", ...H.map(h => h.name), `Weight (${unit()})`, "Waist", "Screen time (min)", "Workout", "Day rating", "Win", "In the way", "One thing for the next day", "Journal"]]; for (let d = a; d <= T; d = E.add(d, 1)) { const x = rec(d), j = LF.J(d) || {}; r.push([d, ...H.map(h => (!E.live(h, d) ? "" : x.h?.[h.id] === 1 ? 1 : x.h?.[h.id] === "s" ? "skip" : E.isDaily(E.sched(h, d)) && !E.dueOn(h, d) ? "" : 0)), x.w, x.waist, x.st, x.wo?.name, j.r, j.win, j.hard, j.tom, j.t]); } return r.map(l => l.map(q).join(",")).join("\r\n"); };
const copy = async (t, m) => { try { await navigator.clipboard.writeText(t); toast(m); } catch { toast("Copying was blocked. Try again."); } };
const sure = (b, t) => { if (b.dataset.ok) return true; b.dataset.ok = 1; b.textContent = t; return false; };

const ACT = {
  tab(b) { tab = b.dataset.t; if (tab === "today") day = T; if (tab === "meals") MU.home(); paint(); scrollTo(0, 0); },
  day(b) { day = b.dataset.d; paint(); }, wk(b) { const d = E.add(day, +b.dataset.n); day = d > T ? T : d; paint(); },
  mon(b) { const [y, m] = ym.split("-").map(Number), t = y * 12 + m - 1 + +b.dataset.n; ym = Math.floor(t / 12) + "-" + String(t % 12 + 1).padStart(2, "0"); paint(); },
  yr(b) { yr += +b.dataset.n; paint(); }, range(b) { range = +b.dataset.n; paint(); },
  tog(b) { const { id, d } = b.dataset, on = log(d)?.[id] !== 1; if (on) { fx.pop = id; fx.popAt = Date.now(); } mark(id, d, on ? 1 : null); },
  set(b) { mark(b.dataset.id, day, b.dataset.v || null); close(); },
  open(b) { open(b.dataset.k, b.dataset.x); }, close, undo() { undo?.(); $("#toast").hidden = true; },
  up(b) { const c = cur(), i = c.findIndex(h => h.id === b.dataset.id), n = [...c]; n.splice(i - 1, 0, n.splice(i, 1)[0]); Store.push(...n.map((h, j) => ["set", "h-" + h.id, { ...h, order: j }]).filter((o, j) => n[j].order !== j)); },
  stop(b) { const h = H.find(x => x.id === b.dataset.id), y = E.add(T, -1); if (h.start > y) { toast("It started today, so there is no history yet. Delete it instead."); return; } saveH({ ...h, end: y }); close(); toast("Stopped. Its history stays in Month and Year.", () => saveH(h)); },
  resume(b) { const h = H.find(x => x.id === b.dataset.id), n = { ...h, id: uid(), start: T, end: null, rev: [{ ...E.sched(h, h.end), from: T }] }; saveH(n); close(); toast("Started again from today"); },
  del(b) { if (!sure(b, "Tap again to delete for good")) return; const h = H.find(x => x.id === b.dataset.id); Store.push(["del", "h-" + h.id]); close(); toast(h.name + " deleted", () => saveH(h)); },
  unpause(b) { const p = [...S.pauses]; p.splice(+b.dataset.n, 1); Store.push(["merge", "settings", { pauses: p }]); },
  idea(b) {
    const p = ALL[+b.dataset.n], h = { id: uid(), name: p.name, cat: p.cat, when: p.when, order: Math.max(-1, ...H.map(x => x.order)) + 1, cue: "", min: "", start: T, end: null, rev: [{ from: T, freq: p.freq, days: p.days || [], n: p.n }] };
    b.disabled = true; b.textContent = "Added"; b.style.opacity = .55; saveH(h);
  },
  gdone(b) { fx.pop = b.dataset.id; fx.popAt = Date.now(); mark(b.dataset.id, T, 1); close(); const n = nextUp(); toast(n ? "Done. Next up: " + n.name : "Done. Nothing else for now."); },
  timer() { TM ? stopT() : startT(); },
  addx() { $("#exs").insertAdjacentHTML("beforeend", exRow({}, exn++)); $("#exs").lastElementChild.querySelector("input").focus(); }, rmx(b) { b.closest(".ex").remove(); },
  copywo(b) { const w = allDays().filter(([, v]) => v.wo?.name === b.dataset.x).pop()[1].wo; $("#wo-n").value = w.name; $("#exs").innerHTML = (w.ex || []).map(e => exRow(e, exn++)).join(""); },
  delwo(b) { if (!sure(b, "Tap again to delete")) return; const d = b.dataset.x, w = rec(d).wo; setDay(d, { wo: null }); close(); toast("Workout details deleted", () => setDay(d, { wo: w })); },
  async csv() { try { await downloads.save({ filename: `habits-${T}.csv`, data: "\ufeff" + csv() }); toast("Spreadsheet saved"); } catch (e) { if (e?.code !== "declined") toast("Couldn't save the file here."); } },
  csvcopy() { copy(csv(), "Copied. Paste it into a text file ending in .csv."); }, backup() { copy(JSON.stringify({ app: "habit-tracker", made: T, docs: Store.docs }), "Backup copied. Paste it into Notes to keep it."); }
};
MU = Meals({ $, esc, ic, I, TICK, nice, E, head, open, close, redraw, toast, err, copy, setDay, weights, paint: () => paint(), get T() { return T; }, get H() { return H; }, log });
// The reminder files live with the copy of the app that runs as its own site; this copy links to them there.
XT = Extras({ esc, head, E, site: window.hubFiles ? "" : "https://kushalpatel-dusc.github.io/personal-hub/", get S() { return S; } });
LF = Life({ $, $$, esc, ic, TICK, nice, E, head, open, close, toast, sure, uid, rec, log, paused, allDays, weights, unit, cur, U, CAT, revDue, meal: d => MU.sum(d), paint: () => paint(), get T() { return T; }, get H() { return H; }, get S() { return S; } });
TV = Todo({ $, $$, esc, ic, I, TICK, nice, E, head, open, close, redraw, toast, sure, uid, plural, paint: () => paint(), get T() { return T; } });
ST = Stretch({ $, esc, ic, head, E, TICK, redraw, mark, log, beep, sound, get T() { return T; }, get H() { return H; } });
SC = Screen({ $, esc, head, E, nice, rec, setDay, close, toast, redraw, err, get T() { return T; }, get S() { return S; } });
Object.assign(DLG, MU.dlg, LF.dlg, XT.dlg, TV.dlg, ST.dlg, SC.dlg); Object.assign(ACT, MU.act, LF.act, XT.act, TV.act, ST.act, SC.act, { pseg(b) { pv = b.dataset.v; paint(); scrollTo(0, 0); } }); Object.assign(SUB, MU.sub, LF.sub, TV.sub, SC.sub);
// The copy that runs as its own site adds its sync screens here (site/sync.js). In Claude nothing is listening.
window.hubExt?.({ DLG, ACT, SUB, $, esc, head, open, close, redraw, toast, sure, copy, plural, nice });
document.addEventListener("click", e => { if (e.target.id === "dlg") return close(); const b = e.target.closest("[data-a]"); if (b && !b.disabled && b.tagName !== "SELECT") ACT[b.dataset.a]?.(b); });
document.addEventListener("submit", e => { e.preventDefault(); SUB[e.target.id]?.(e.target); });
document.addEventListener("change", e => { if (e.target.id === "e-freq") freqUI(); if (e.target.id === "g-kind") LF.kindUI(); if (e.target.id === "g-start") e.target.dataset.auto = "0"; if (e.target.id === "unit") Store.push(["merge", "settings", { unit: e.target.value }]); });

/* ---------- Painting ---------- */
// Light or dark, compact or roomy. A copy stays on the phone so the page opens in the right look before the saved settings arrive.
const mql = matchMedia("(prefers-color-scheme: light)");
function look() { const th = ["light", "dark", "auto"].includes(S.theme) ? S.theme : "dark", dense = S.dense !== false, r = document.documentElement; r.dataset.theme = th === "auto" ? (mql.matches ? "light" : "dark") : th; if (dense) r.dataset.dense = "1"; else delete r.dataset.dense; try { localStorage.setItem("ht-look", JSON.stringify({ theme: th, dense })); } catch {} }
mql.addEventListener?.("change", () => { if (ready) look(); });
let lastKey = "";
// Someone who already ticks off a stretch habit gets a morning one, once, to go with the morning routine. Added after midday it starts tomorrow, so today's score is not marked down for it.
function seedStretch() {
  if (S.seedStretch || !["db", "local", "sync"].includes(Store.mode)) return false;
  const st = cur().filter(h => /stretch/i.test(h.name)), ops = [["merge", "settings", { seedStretch: T }]];
  if (st.length && !st.some(h => h.when === "am" || /morning/i.test(h.name)) && !Store.docs["h-stretch-am"]) {
    const start = (new Date().getHours() + 21) % 24 + 3 < 12 ? T : E.add(T, 1);
    ops.unshift(["set", "h-stretch-am", { id: "stretch-am", name: "Morning stretch", cat: "Training", when: "am", order: Math.max(-1, ...H.map(x => x.order)) + 1, cue: "Right after you get up", min: "2 minutes counts", start, end: null, rev: [{ from: start, freq: "day", days: [], n: 1 }] }]);
  }
  Store.push(...ops); return true;
}
function paint() {
  const n = E.today(); if (n !== T) { if (day === T) day = n; if (ym === T.slice(0, 7)) ym = n.slice(0, 7); T = n; }
  read(); const m = Store.mode, el = $("#app"), empty = !H.length && !S.started, w = $("#msg");
  const t = m === "local-only" ? "This view can't save to your account, so entries stay on this device only. Open this page at claude.ai in Safari, signed in, to save them properly." : m === "slow" ? "Can't reach your saved data yet. Entries made now will be sent when it answers." : m === "lost" ? "Lost the connection to your saved data. Close this page and open it again." : m === "none" ? "This browser is blocking storage, so nothing you enter will be kept." : m === "sync" ? window.hubNote?.() || "" : Store.stuck ? `${plural(Store.pending, "change")} not saved yet. Trying again.` : "";
  w.hidden = !t; w.textContent = t;
  if (m === "wait" || (empty && (m === "slow" || m === "lost"))) return;
  look();
  if (empty) { $("#nav").hidden = true; if (!$("#start")) el.innerHTML = vStart(); return done(); }
  if (seedStretch()) return;
  $("#nav").hidden = false; const due = TV.count().n;
  $("#nav div").innerHTML = TABS.map(([k, l, p]) => `<button data-a="tab" data-t="${k}" ${k === tab ? 'aria-current="page"' : ""}><span>${ic(p)}${k === "todo" && due ? `<i class="bdg" aria-label="${due} due">${due > 9 ? "9+" : due}</i>` : ""}</span>${l}</button>`).join("");
  const key = tab + pv + ym, g = $("#mg"), sx = g && lastKey === key ? g.scrollLeft : null, foc = document.activeElement?.closest?.("#app [data-a]"), fk = foc && { ...foc.dataset };
  el.innerHTML = { today: vToday, todo: TV.tab, meals: MU.tab, journal: LF.journal, goals: LF.goals, progress: vProgress, habits: vHabits }[tab]();
  if (tab === "progress" && $("#mg")) $("#mg").scrollLeft = sx ?? Math.max(0, ($("#mg [data-wk0]")?.offsetLeft || 0) - $("#mg .n").offsetWidth);
  if (fk) $$("#app [data-a]").find(b => Object.keys(fk).every(k => b.dataset[k] === fk[k]))?.focus({ preventScroll: true });
  lastKey = key; if (tab === "progress" && pv === "body") chart(); done();
}
/* After an update of the page, put back the view and any half-typed form. */
const hot = window.claude?.hot; let kept = {};
function done() { if (ready) return; ready = true; if (kept.dlg && (/^td/.test(kept.dlg[0]) || (kept.dlg[0] === "guide" && !ST.kind(H.find(h => h.id === kept.dlg[1]))))) kept.dlg = null; if (kept.dlg && DLG[kept.dlg[0]] && !(kept.dlg[1] && ["hist", "hday", "edit", "guide"].includes(kept.dlg[0]) && !H.some(h => h.id === kept.dlg[1])) && !(["gnext", "gnum"].includes(kept.dlg[0]) && !Store.docs["g-" + kept.dlg[1]])) { open(...kept.dlg); for (let i = $$(".ex").length; i < (kept.ex || 0); i++) ACT.addx(); } for (const [i, v] of kept.vals || []) { const e = document.getElementById(i); if (e) typeof v === "boolean" ? (e.checked = v) : (e.value = v); } freqUI(); LF.kindUI(); TV.ui(); }
hot?.snapshot?.(() => ({ tab, pv, mu: MU.state, day, ym, yr, dlg, ex: $$(".ex").length, vals: $$("#dlg input,#dlg textarea,#dlg select,#start input,#start select").filter(e => e.id).map(e => [e.id, e.type === "checkbox" ? e.checked : e.value]) }));
const boot = d => { kept = d || {}; if (kept.tab) { ({ tab, day, ym, yr } = kept); if (["month", "year", "body"].includes(tab)) { pv = tab; tab = "progress"; } else if (["year", "body"].includes(kept.pv)) pv = kept.pv; if (!TABS.some(t => t[0] === tab)) tab = "today"; MU.state = kept.mu; } Store.start(paint); (window.claude?.use ? claude.use("downloads") : Promise.resolve(window.hubFiles)).then(x => { downloads = x || null; if (tab === "habits" && ready) paint(); }).catch(() => {}); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
addEventListener("resize", chart);
document.addEventListener("visibilitychange", () => { if (!document.hidden && ready && !dlg) paint(); });
}
