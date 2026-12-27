/* Journal and goals. Saved documents: "j-YYYY-MM" holds a month of journal entries, days[date] =
   { r: 1 to 5, win, hard, tom, t, od }, where od marks the "one thing" set the night before as done.
   "g-<id>" holds one goal. A goal reads its progress from what is already logged wherever it can:
   the weight trend, waist, or the ticks of a habit. Only "num" goals are typed in by hand. */
const Life = c => {
  const { $, $$, esc, ic, TICK, nice, E, head, open, close, toast } = c, D = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const MS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const RATE = ["", "Rough", "Low", "OK", "Good", "Great"];
  const ASK = ["What did you do today that you want to repeat tomorrow?", "When were you closest to skipping something, and what happened next?", "What did you eat today that you would happily eat again?", "What drained your energy today, and what gave some back?", "What made the workout easier or harder to start?", "What are you putting off, and what is the smallest first step?", "What did you spend money on this week that you would skip next time?", "What went better than you expected today?", "What would you tell a friend who had the day you just had?", "What is one thing you learned about yourself this week?", "Where did your time go today that you did not plan for?", "What are you looking forward to tomorrow?", "What felt hard today that would have felt impossible a month ago?", "What is worrying you, and which part of it can you act on?", "Who made your day better, and did you tell them?", "What did your body feel like today, and what helped?", "What is one choice this month that moves you toward your money goal?", "What did you say no to today, and was it the right call?", "What would make tomorrow a good day?", "Which habit felt easiest today, and why?", "If today repeated for a year, where would it take you?"];
  const TARGET = '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>';
  const WORK = /work ?out|gym|lift|train/i, JOUR = /journal|diary/i;
  let jn = 20;

  const err = t => { $("#dlg .err").textContent = t; };
  const tv = id => $(id).value.trim();
  // "5,000", "$5,000.50" and "184,5" all read as the number that was meant.
  const nv = id => { let s = tv(id).replace(/[^\d.,-]/g, ""); if (s === "") return null; s = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replace(/,/g, "") : s.replace(",", "."); const n = Number(s); return Number.isFinite(n) ? n : NaN; };
  const bad = n => n === null || Number.isNaN(n);
  const nf = v => (Math.abs(v) >= 1000 ? Math.round(v) : +v.toFixed(1)).toLocaleString("en-US");
  const sgn = v => (v > .04 ? "+" : v < -.04 ? "−" : "") + Math.abs(v).toFixed(1);
  const md = d => MS[+d.slice(5, 7) - 1] + " " + +d.slice(8) + (d.slice(0, 4) !== c.T.slice(0, 4) ? ", " + d.slice(0, 4) : "");
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

  /* ----- journal: reading ----- */
  const jdoc = d => Store.docs["j-" + d.slice(0, 7)]?.days?.[d] || null;
  const has = j => !!(j && (j.r || j.win || j.hard || j.tom || j.t));
  // An entry, with the older one-line day note standing in for the text until the entry has its own.
  const J = d => { const j = jdoc(d), n = c.rec(d).note; return j ? { ...j, t: j.t ?? n ?? "" } : n ? { t: n } : null; };
  const saveJ = (d, v) => Store.push(["merge", "j-" + d.slice(0, 7), { days: { [d]: v } }]);
  const entries = () => {
    const o = {};
    for (const [k, v] of Object.entries(Store.docs)) if (k.startsWith("j-")) for (const [d, x] of Object.entries(v?.days || {})) if (x) o[d] = { ...x };
    for (const [d, v] of c.allDays()) if (v.note && o[d]?.t == null) o[d] = { ...(o[d] || {}), t: v.note };
    return Object.entries(o).filter(([d, x]) => has(x) && d <= c.T).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  };
  const ask = d => ASK[E.num(d) % ASK.length];
  // What the app already knows about a day, shown beside its entry.
  const facts = d => {
    const f = [], ds = E.day(c.H, d, c.T, c.log, c.paused), x = c.rec(d), m = c.meal(d);
    if (ds.due) f.push(`${ds.done} of ${ds.due} habits`);
    if (x.wo || c.H.some(h => h.cat === "Training" && WORK.test(h.name) && x.h?.[h.id] === 1)) f.push(x.wo?.name && x.wo.name !== "Workout" ? x.wo.name : "Workout");
    if (m && m.k > 0) f.push(`${nf(m.k)} of ${nf(m.target)} cal`);
    if (x.w) f.push(`${x.w} ${c.unit()}`);
    return f;
  };
  // Average day rating on days a habit was kept, against days it was not.
  function patterns() {
    const days = entries().filter(([, x]) => x.r).map(([d, x]) => [d, x.r]), rows = [];
    if (days.length >= 7) for (const h of c.H) {
      if (JOUR.test(h.name)) continue; const a = [], b = [];
      for (const [d, r] of days) { if (!E.live(h, d) || c.paused(d)) continue; const v = c.log(d)?.[h.id]; if (v === 1) a.push(r); else if (v !== "s") b.push(r); }
      if (a.length < 3 || b.length < 3) continue; const ma = mean(a), mb = mean(b);
      if (ma - mb >= .4) rows.push([h.name, ma, mb, a.length, b.length]);
    }
    return { n: days.length, rows: rows.sort((x, y) => y[1] - y[2] - (x[1] - x[2])).slice(0, 4) };
  }

  /* ----- journal: screens ----- */
  const part = (k, t) => (t ? `<span class="p">${k ? `<span class="k">${k}</span>` : ""}${esc(t)}</span>` : "");
  const entry = (d, x) => { const f = facts(d), t = x.t || ""; return `<button class="sec je" data-a="open" data-k="jour" data-x="${d}"><span class="row"><b class="g">${nice(d)}</b>${x.r ? `<span class="pill">${x.r} of 5, ${RATE[x.r]}</span>` : ""}</span>${f.length ? `<span class="p sm mut">${esc(f.join(", "))}</span>` : ""}${part("Win", x.win)}${part("In the way", x.hard)}${part("One thing for the next day", x.tom)}${part(x.win || x.hard || x.tom ? "Notes" : "", t.length > 280 ? t.slice(0, 280).trimEnd() + "…" : t)}</button>`; };
  function journal() {
    const T = c.T, es = entries(), mine = has(J(T)), wk = [6, 5, 4, 3, 2, 1, 0].map(i => E.add(T, -i)), rw = c.revDue();
    let run = 0; for (let d = mine ? T : E.add(T, -1); has(J(d)); d = E.add(d, -1)) run++;
    const r30 = es.filter(([d, x]) => x.r && d > E.add(T, -30)).map(([, x]) => x.r), jh = c.cur().some(h => JOUR.test(h.name));
    const sub = es.length ? [es.length + (es.length === 1 ? " entry" : " entries"), run > 1 ? run + " days in a row" : "", r30.length > 2 ? "average day " + mean(r30).toFixed(1) + " of 5 over the last 30 days" : ""].filter(Boolean).join(", ") + "." : "Two minutes at night: rate the day, one win, one snag, and one thing for tomorrow.";
    const strip = `<div class="wk jw" role="group" aria-label="Day ratings, last 7 days">${wk.map(d => { const j = J(d), r = j?.r || 0, h = has(j); return `<button data-a="open" data-k="jour" data-x="${d}" class="${r > 3 ? "hi" : ""}${d === T ? " sel" : ""}" aria-label="${nice(d)}, ${r ? `rated ${r} of 5, ${RATE[r]}` : h ? "entry without a rating" : "no entry"}"><span>${D[E.dow(d)]}</span><span class="d"${r ? ` style="background:rgba(var(--ac1),${(r * .15).toFixed(2)})"` : ""}>${r || (h ? "•" : "")}</span></button>`; }).join("")}</div>`;
    const p = patterns();
    const pat = es.length ? `<div class="sec"><h2>What your better days share</h2>` + (p.rows.length ? p.rows.map(([n, a, b, na, nb]) => `<div style="margin-top:14px"><h3>${esc(n)}</h3><div class="cmp"><span>Done</span><i style="--w:${a * 20}%;--c:var(--a1)"></i><b>${a.toFixed(1)}</b><span>Not done</span><i style="--w:${b * 20}%;--c:var(--edge)"></i><b>${b.toFixed(1)}</b></div><p class="sm mut" style="margin-top:6px">Average day rating out of 5. ${plural(na, "day")} done, ${nb} not.</p></div>`).join("") + `<p class="sm mut" style="margin-top:12px">These go together. That doesn't prove one causes the other.</p>` : `<p class="mut" style="margin-top:6px">${p.n < 7 ? `After 7 rated days, this compares your rating on days you kept each habit with days you didn't. ${p.n} so far.` : "No habit stands out yet. This fills in as you rate more days."}</p>`) + `</div>` : "";
    const revs = Object.entries(c.S.reviews || {}).filter(([, v]) => v && (v.good || v.hard || v.next)).map(([w, v]) => [E.add(w, 6), { rev: w, ...v }]);
    const all = [...es, ...revs].sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : a[1].rev ? -1 : 1));
    let mo = "", list = "";
    for (const [d, x] of all.slice(0, jn)) {
      const m = MN[+d.slice(5, 7) - 1] + " " + d.slice(0, 4); if (m !== mo) { mo = m; list += `<div class="grp">${m}</div>`; }
      list += x.rev ? `<button class="sec je" data-a="open" data-k="review" data-x="${x.rev}"><span class="row"><b class="g">Weekly review</b><span class="pill">Week of ${md(x.rev)}</span></span>${part("Went well", x.good)}${part("In the way", x.hard)}${part("Change next week", x.next)}</button>` : entry(d, x);
    }
    if (all.length > jn) list += `<div style="padding:4px 14px 14px"><button class="btn q" style="width:100%" data-a="jmore">Show older entries</button></div>`;
    const how = `<div class="sec"><h2>How it works</h2><ol class="steps"><li>Rate the day from 1 to 5. After a week, this page shows which habits go with your better days.</li><li>Write one win, what got in the way, and one thing for tomorrow. That one thing sits at the top of Today the next morning.</li><li>Answer the night's question if you have more to say.${jh ? " Saving an entry ticks your journal habit." : ""}</li></ol></div>`;
    return `<header class="hero"><div class="row"><h1 class="g">Journal</h1><button class="btn" data-a="open" data-k="jour" data-x="${T}">${mine ? "Edit today" : "Write"}</button></div><p class="sub">${sub}</p>${es.length ? strip : ""}</header>
    <div class="sheet">${mine ? "" : `<div class="next"><div class="g"><p class="lb">Tonight's question</p><p class="nm">${esc(ask(T))}</p></div><button class="btn" data-a="open" data-k="jour" data-x="${T}">Write</button></div>`}
    ${rw ? `<div class="sec row"><div class="g"><h3>Weekly review</h3><p class="sm mut">Three short questions about the week of ${md(rw)}.</p></div><button class="btn" data-a="open" data-k="review" data-x="${rw}">Review</button></div>` : ""}
    ${es.length ? "" : how}${pat}${list}</div>`;
  }
  // Last night's "one thing for tomorrow", as a tick at the top of Today.
  function one(d) {
    const t = jdoc(E.add(d, -1))?.tom; if (!t) return "";
    const on = jdoc(d)?.od === 1;
    return `<div class="grp">${ic(TARGET)}One thing${d === c.T ? " today" : ""}</div><div class="hb ${on ? "done" : ""}" style="--c:var(--a1)"><button class="t" data-a="jone" data-d="${d}" role="checkbox" aria-checked="${on}"><span class="chk"><span class="hi">${ic(TARGET)}</span><span class="tk">${TICK}</span></span><span><span class="nm">${esc(t)}</span><span class="sm mut">From the journal the night before</span></span></button></div>`;
  }
  const preview = d => { const j = J(d); if (!has(j)) return ""; const t = j.win || j.t || j.hard || j.tom || ""; return [j.r ? `${j.r} of 5` : "", t.length > 90 ? t.slice(0, 90).trimEnd() + "…" : t].filter(Boolean).join(". "); };

  /* ----- goals: reading ----- */
  const KIND = { weight: "My weight, from the weigh-ins", waist: "My waist, from the measurements", habit: "Times I do a habit", num: "A number I update, like savings", list: "A list of steps", view: "Nothing to measure, just keep it in view" };
  const PH = { weight: "Reach 160 lb", waist: "Get to a 34 inch waist", habit: "36 workouts in 12 weeks", num: "Save a $3,000 emergency fund", list: "Run a 5K", view: "Own a home by 40" };
  const goals = () => Object.entries(Store.docs).filter(([k, v]) => k.startsWith("g-") && v && v.name && KIND[v.kind]).map(([k, v]) => ({ ...v, id: k.slice(2) })).sort((a, b) => (a.order || 0) - (b.order || 0));
  const saveG = g => Store.push(["set", "g-" + g.id, g]);
  const find = id => goals().find(g => g.id === id);
  const cash = g => g.kind === "num" && /^[$€£¥₹]$/.test(g.unit || "");
  const un = g => (g.kind === "weight" ? c.unit() : g.kind === "waist" ? (c.unit() === "lb" ? "in" : "cm") : g.kind === "num" ? g.unit || "" : "");
  const cf = v => (v >= 100 ? Math.round(v) : +v.toFixed(2)).toLocaleString("en-US");
  const gv = (g, v) => (cash(g) ? (v < 0 ? "−" : "") + g.unit + cf(Math.abs(v)) : nf(v) + (un(g) ? " " + un(g) : ""));
  const lastWaist = () => { const w = c.allDays().filter(([, v]) => v.waist > 0).pop(); return w ? w[1].waist : null; };
  const trendNow = () => { const tr = E.trend(c.weights()); return tr.length ? tr[tr.length - 1][2] : null; };
  const ticks = (g, since) => c.allDays().filter(([d, v]) => d >= g.from && d >= since && d <= c.T && v.h?.[g.hid] === 1).length;
  const span = n => (n > 400 ? +(n / 365).toFixed(1) + " years" : n > 90 ? Math.round(n / 30.44) + " months" : n > 13 ? Math.round(n / 7) + " weeks" : plural(n, "day"));
  function prog(g) {
    const T = c.T; let now = null, start = g.start ?? 0, target = g.target ?? 0, exp = null, left = null, st = null;
    if (g.by) { left = E.num(g.by) - E.num(T); exp = Math.min(1, Math.max(0, (E.num(T) - E.num(g.from)) / Math.max(1, E.num(g.by) - E.num(g.from)))); }
    if (g.kind === "view") return { now: null, start: 0, target: 0, frac: 0, exp: null, left, st: g.done ? ["ok", "Reached"] : g.by && left < 0 ? ["over", "Past the date"] : null, hit: false, rem: null, need: null };
    if (g.kind === "weight") now = trendNow(); else if (g.kind === "waist") now = lastWaist();
    else if (g.kind === "habit") { now = ticks(g, g.from); start = 0; }
    else if (g.kind === "num") now = g.cur ?? g.start;
    else { const s = g.steps || []; now = s.filter(x => x.d).length; start = 0; target = s.length; }
    const span = target - start, frac = now === null ? 0 : span ? Math.min(1, Math.max(0, (now - start) / span)) : 1;
    const hit = now !== null && (g.kind === "list" ? target > 0 && now >= target : span >= 0 ? now >= target : now <= target);
    if (g.done || hit) st = ["ok", "Reached"]; else if (g.by && left < 0) st = ["over", "Past the date"]; else if (now === null) st = ["", "No data yet"]; else if (E.num(T) - E.num(g.from) < 7) st = ["", "Just started"]; else if (g.by) st = frac >= exp - .04 ? ["ok", "On pace"] : ["under", "Behind pace"];
    const rem = now === null ? null : Math.abs(target - now), need = rem !== null && left > 0 && !hit ? rem / (left / 7) : null;
    return { now, start, target, frac, exp, left, st, hit, rem, need };
  }
  function say(g, p) {
    const u = c.unit(), t = [];
    if (g.done) return `Reached ${md(g.done)}.`;
    if (g.kind === "view") return p.left > 0 ? span(p.left) + " left." : "";
    if (p.hit) return "You got there. Mark it reached, or edit it to aim further.";
    if (p.now === null) return g.kind === "weight" ? "Weigh in to start the line. It follows your trend, so one heavy morning doesn't move it much." : "Add a waist measurement to start.";
    if (g.kind === "list") return p.target ? plural(p.target - p.now, "step") + " to go." + (p.left > 0 ? ` ${span(p.left)} left.` : "") : "Edit this goal to add steps.";
    t.push(`${g.kind === "habit" ? nf(p.rem) : gv(g, p.rem)} to go` + (p.left > 0 ? `, ${span(p.left)} left` : "") + ".");
    if (p.need !== null) {
      if (g.kind === "weight") {
        const fast = u === "lb" ? 2 : .9, pc = E.pace(c.weights(), c.T);
        t.push(`That needs ${nf(p.need)} ${u} a week.`);
        if (g.target < g.start && p.need > fast) t.push(`That is faster than the usual advice of ${u === "lb" ? "1 to 2 lb" : "0.5 to 0.9 kg"} a week. A later date would be easier to keep.`);
        if (pc !== null) t.push(`Your last four weeks: ${sgn(pc)} ${u} a week.`);
      } else if (g.kind === "habit") {
        const wks = Math.min(4, Math.max(1, (E.num(c.T) - E.num(g.from) + 1) / 7));
        t.push(`That needs ${nf(p.need)} a week.` + (E.num(c.T) - E.num(g.from) >= 7 ? ` You are doing ${nf(ticks(g, E.add(c.T, -27)) / wks)}.` : ""));
      } else t.push(p.left > 60 || g.kind === "waist" ? `That needs ${gv(g, p.need * 30.44 / 7)} a month.` : `That needs ${gv(g, p.need)} a week.`);
    }
    return t.join(" ");
  }

  /* ----- goals: screens ----- */
  const work = g => {
    const hs = (g.links || []).map(id => c.H.find(h => h.id === id)).filter(h => h && (!h.end || h.end >= c.T)); if (!hs.length) return "";
    return `<h3 style="margin-top:18px">The habits behind it, last 4 weeks</h3><div class="cmp">${hs.map(h => { const r = E.rate(c.U(h), E.add(c.T, -27), c.T, c.T); return `<span>${esc(h.name)}</span><i style="--w:${(r.pct || 0) * 100}%;--c:${c.CAT[h.cat]}"></i><b>${r.pct === null ? "–" : Math.round(r.pct * 100) + "%"}</b>`; }).join("")}</div>`;
  };
  const stepRow = (g, t, i, on) => `<button class="gr" role="checkbox" aria-checked="${on}" data-a="gstep" data-id="${g.id}" data-n="${i}"><span class="bx">${TICK}</span><span class="g"><b>${esc(t)}</b>${i < 0 ? "<small>Next step</small>" : ""}</span></button>`;
  function card(g) {
    const p = prog(g), k = g.kind, cnt = k === "habit" || k === "list", h = k === "habit" && c.H.find(x => x.id === g.hid);
    const big = p.now === null ? "–" : cnt ? `${p.now} of ${p.target}` : esc(gv(g, p.now));
    const plain = k === "view", txt = say(g, p);
    const sub = (cnt ? (k === "habit" ? esc(h ? h.name : "This habit was deleted") : "steps done") : "Goal: " + esc(gv(g, p.target))) + (g.by ? (cnt && k === "list" ? ", by " : " by ") + md(g.by) : "");
    const steps = g.done ? "" : k === "list" ? (g.steps || []).map((s, i) => stepRow(g, s.t, i, !!s.d)).join("") : g.next ? stepRow(g, g.next, -1, false) : `<button class="lnk" style="margin-top:8px" data-a="open" data-k="gnext" data-x="${g.id}">Add a next step</button>`;
    const btn = (g.done ? "" : (p.hit ? `<button class="btn" data-a="greach" data-id="${g.id}">Mark reached</button>` : k === "num" ? `<button class="btn" data-a="open" data-k="gnum" data-x="${g.id}">Update</button>` : k === "weight" || k === "waist" ? `<button class="btn" data-a="open" data-k="weigh" data-x="${c.T}">${k === "weight" ? "Weigh in" : "Measure"}</button>` : "")) + `<button class="btn q" data-a="open" data-k="goal" data-x="${g.id}">Edit</button>`;
    return `<section class="sec gl"><div class="row" style="align-items:flex-start"><h2 class="g">${esc(g.name)}</h2>${g.long && !g.done ? `<span class="pill pin">Pinned</span>` : ""}${p.st ? `<span class="pill ${p.st[0]}">${p.st[1]}</span>` : ""}</div>${g.why ? `<p class="mut sm" style="margin-top:5px;overflow-wrap:anywhere">${esc(g.why)}</p>` : ""}
    ${plain ? (g.by ? `<p style="margin-top:12px">By ${md(g.by)}</p>` : "") : `<div class="gnum"><b>${big}</b><span>${sub}</span></div>
    <span class="bar" style="--w:${(p.frac * 100).toFixed(1)}%;--p:${g.done || p.exp === null ? 0 : (p.exp * 100).toFixed(1)}%" role="img" aria-label="${Math.round(p.frac * 100)} percent of the way${p.exp !== null && !g.done ? `, ${Math.round(p.exp * 100)} percent of the time used` : ""}"></span>`}
    ${txt ? `<p class="sm mut" style="margin-top:9px">${esc(txt)}${p.exp !== null && !g.done && !p.hit && p.exp > p.frac + .02 ? " The pale part of the bar is where the date says you should be." : ""}</p>` : ""}
    ${work(g)}${steps}<div class="gact">${btn}</div></section>`;
  }
  function goalsTab() {
    const gs = goals(), act = gs.filter(g => !g.done), old = gs.filter(g => g.done), long = act.filter(g => g.long), rest = act.filter(g => !g.long), used = new Set(act.map(g => g.kind)), wh = c.cur().find(h => h.cat === "Training" && WORK.test(h.name));
    const ideas = [...(long.length ? [] : [["long", "Set a long-term goal", "Something years away. It stays pinned at the top of Today, so you see it every day."]]), ["weight", "Reach a target weight", "Follows your weight trend and checks your date against a safe pace."], ["habit", wh ? "Hit a number of workouts" : "Do a habit a set number of times", wh ? `Counts your ${wh.name} ticks. For example, 36 in 12 weeks.` : "Counts the ticks of any habit up to a number you set."], ["num", "Save a set amount", "A number you update yourself, such as an emergency fund or a debt paid down."], ["list", "Finish a project", "A short list of steps you tick off, with a date."]].filter(([k]) => !used.has(k));
    return `<header class="hero"><div class="row"><h1 class="g">Goals</h1><button class="btn" data-a="open" data-k="goal" data-x="">Add goal</button></div><p class="sub">${act.length ? `${plural(act.length, "goal")} in progress.${act.length > 3 ? " Three or fewer is easier to keep moving." : ""}` : "A goal here has a finish line, a date, the habits that get you there, and a next step."}</p></header>
    <div class="sheet">${long.length ? `<div class="grp">Long term, pinned on Today</div>` + long.map(card).join("") + (rest.length ? `<div class="grp">In progress</div>` : "") : ""}${rest.map(card).join("")}
    ${ideas.length ? `<div class="sec"><h2>${act.length ? "More to aim for" : "Start from one of these"}</h2>${ideas.map(([k, t, s]) => `<button class="li" data-a="open" data-k="goal" data-x="+${k}"><b>${esc(t)}</b><span class="mut sm" style="display:block">${esc(s)}</span></button>`).join("")}</div>` : ""}
    ${old.length ? `<div class="grp">Reached</div>` + old.map(card).join("") : ""}</div>`;
  }
  // Long-term goals, pinned at the top of Today.
  function pins() {
    const gs = goals().filter(g => g.long && !g.done); if (!gs.length) return "";
    return `<section class="lt" aria-label="Long-term goals"><p class="lb">Long-term goals</p>${gs.map(g => {
      const p = prog(g), m = g.kind !== "view" && p.now !== null, cnt = g.kind === "habit" || g.kind === "list";
      const det = [m ? (cnt ? `${p.now} of ${p.target}` : `${gv(g, p.now)} now, goal ${gv(g, p.target)}`) : g.why || "", g.by ? "by " + md(g.by) : ""].filter(Boolean).join(", ");
      return `<button class="ltg" data-a="tab" data-t="goals"><span class="row"><b class="g">${esc(g.name)}</b>${m ? `<span class="num">${Math.round(p.frac * 100)}%</span>` : ""}</span>${det ? `<small>${esc(det)}</small>` : ""}${m ? `<span class="bar" style="--w:${(p.frac * 100).toFixed(1)}%;--p:0%"></span>` : ""}</button>`;
    }).join("")}</section>`;
  }
  const autoStart = k => { const v = k === "weight" ? trendNow() : k === "waist" ? lastWaist() : null; return v === null ? "" : String(+v.toFixed(1)); };
  // Show only the fields that fit the way the goal is measured.
  function kindUI() {
    const s = $("#g-kind"); if (!s) return; const k = s.value;
    for (const e of $$("#fgoal [data-k]")) { const on = e.dataset.k.split(" ").includes(k); e.hidden = !on; e.style.display = on ? "" : "none"; }
    const st = $("#g-start"); if (st.dataset.auto === "1") st.value = autoStart(k);
    $("#g-name").placeholder = PH[k];
  }
  const review = () => { const gs = goals().filter(g => !g.done); return gs.length ? `<h3 style="margin-top:18px">Goals</h3>` + gs.map(g => { const p = prog(g); return `<div class="row" style="padding:7px 0;border-bottom:1px solid var(--line)"><span class="g">${esc(g.name)}</span><b>${Math.round(p.frac * 100)}%</b></div>`; }).join("") : ""; };

  const dlg = {
    jour(d) {
      const j = J(d) || {}, f = facts(d), steps = [...new Set(goals().filter(g => !g.done).map(g => (g.kind === "list" ? (g.steps || []).find(s => !s.d)?.t : g.next)).filter(Boolean))].slice(0, 4);
      return head("Journal", nice(d)) + (f.length ? `<p class="sm mut" style="margin-top:10px">${esc(f.join(", "))}</p>` : "") +
        `<form class="form" id="fjour" data-x="${d}"><div><p class="lab" id="j-rl">How was the day?</p><div class="rate" role="group" aria-labelledby="j-rl">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-a="jrate" data-v="${n}" aria-pressed="${j.r === n}"><b>${n}</b><span>${RATE[n]}</span></button>`).join("")}</div></div>
        <label>One win<input id="j-win" maxlength="200" autocomplete="off" value="${esc(j.win)}" placeholder="Something that went right"></label>
        <label>What got in the way<input id="j-hard" maxlength="200" autocomplete="off" value="${esc(j.hard)}" placeholder="Leave empty if nothing did"></label>
        <div><label>One thing for ${d === c.T ? "tomorrow" : "the next day"}<input id="j-tom" maxlength="120" autocomplete="off" value="${esc(j.tom)}" placeholder="It shows at the top of Today"></label>${steps.length ? `<p class="sm mut" style="margin-top:10px">From your goals:</p><div class="chips" style="margin-top:6px">${steps.map(s => `<button type="button" class="chip" data-a="jstep" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>` : ""}</div>
        <label>${esc(ask(d))}<textarea id="j-t" maxlength="4000" rows="5">${esc(j.t)}</textarea></label>
        <p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Save entry</button>${has(J(d)) ? `<button type="button" class="btn d" data-a="jdel" data-x="${d}">Delete entry</button>` : ""}</form>`;
    },
    goal(x) {
      const T = c.T, was = find(x), tpl = !was && x && x[0] === "+" ? x.slice(1) : "", k = was ? was.kind : tpl === "long" ? "view" : KIND[tpl] ? tpl : "weight", hs = c.cur(), wh = hs.find(h => h.cat === "Training" && WORK.test(h.name)), food = Store.docs.food, fg = c.unit() === "lb" && food?.goal > 0 ? food.goal : null;
      const g = was || { name: "", why: "", next: "", by: "", links: [], ...(tpl === "weight" ? { name: fg ? `Reach ${fg} lb` : "", target: fg ?? "", links: hs.filter(h => h.cat === "Training" || h.cat === "Food").map(h => h.id) } : tpl === "habit" && wh ? { name: "36 workouts in 12 weeks", hid: wh.id, target: 36, by: E.add(T, 84), links: [wh.id] } : tpl === "num" ? { unit: "$" } : tpl === "long" ? { long: true } : {}) };
      const start = was ? g.start ?? "" : autoStart(k);
      return head(was ? "Edit goal" : "New goal", was ? KIND[k] : "") + `<form class="form" id="fgoal" data-x="${was ? esc(was.id) : ""}">
        <label>What do you want to reach?<input id="g-name" maxlength="80" autocomplete="off" value="${esc(g.name)}"></label>
        ${was ? `<input type="hidden" id="g-kind" value="${k}">` : `<label>How will you measure it?<select id="g-kind">${Object.entries(KIND).map(([v, t]) => `<option value="${v}" ${v === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>`}
        <label class="pick" style="padding:0;border:0"><input type="checkbox" id="g-long" ${g.long ? "checked" : ""}><span><b style="font-size:16px">Long-term goal</b><span class="mut sm">Pinned at the top of Today, so you see it every day.</span></span></label>
        <div class="f2" data-k="weight waist num"><label>Starting point<input id="g-start" inputmode="decimal" autocomplete="off" data-auto="${was ? 0 : 1}" value="${esc(start)}"></label><label>Target<input id="g-target" inputmode="decimal" autocomplete="off" value="${esc(k === "habit" ? "" : g.target ?? "")}"></label></div>
        <label data-k="num">Counted in<input id="g-unit" maxlength="12" autocomplete="off" value="${esc(g.unit ?? "$")}" placeholder="$, miles, books"></label>
        <div class="f2" data-k="habit"><label>Habit<select id="g-hid">${hs.map(h => `<option value="${esc(h.id)}" ${h.id === g.hid ? "selected" : ""}>${esc(h.name)}</option>`).join("")}</select></label><label>How many times<input id="g-n" inputmode="numeric" autocomplete="off" value="${esc(k === "habit" ? g.target ?? "" : "")}"></label></div>
        <label data-k="list">Steps, one per line<textarea id="g-steps" rows="5" placeholder="Sign up for a race&#10;Run 1 mile without stopping">${esc((g.steps || []).map(s => s.t).join("\n"))}</textarea></label>
        <label>By when? Optional<input type="date" id="g-by" value="${esc(g.by || "")}"></label>
        <label>Why does it matter to you?<input id="g-why" maxlength="140" autocomplete="off" value="${esc(g.why)}" placeholder="One honest sentence"></label>
        ${hs.length ? `<div><p class="lab">Habits that get you there</p><div class="chips" style="margin-top:8px">${hs.map(h => `<label class="ck"><input type="checkbox" value="${esc(h.id)}" ${(g.links || []).includes(h.id) ? "checked" : ""}><span>${esc(h.name)}</span></label>`).join("")}</div></div>` : ""}
        <label data-k="weight waist num habit view">Next step<input id="g-next" maxlength="120" autocomplete="off" value="${esc(g.next)}" placeholder="Small enough to do this week"></label>
        <p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Save goal</button>
        ${was ? (was.done ? `<button type="button" class="btn q" data-a="greopen" data-id="${esc(was.id)}">Reopen this goal</button>` : `<button type="button" class="btn q" data-a="greach" data-id="${esc(was.id)}">Mark reached</button>`) + `<button type="button" class="btn d" data-a="gdel" data-id="${esc(was.id)}">Delete goal</button>` : ""}</form>` +
        (was?.log?.length ? `<h3 style="margin-top:22px">Steps done</h3>` + [...was.log].reverse().slice(0, 12).map(s => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="g">${esc(s.t)}</span><span class="mut sm">${md(s.d)}</span></div>`).join("") : "");
    },
    gnext(id) {
      const g = find(id), last = (g.log || [])[(g.log || []).length - 1], fresh = !!last && last.d === c.T && !g.next;
      return head(fresh ? "Step done" : "Next step", g.name) + `<form class="form" id="fgnext" data-x="${esc(id)}">${fresh ? `<p>Done: <b>${esc(last.t)}</b></p>` : ""}<label>What comes next?<input id="gn-t" maxlength="120" autocomplete="off" value="${esc(g.next)}" placeholder="Small enough to do this week"></label><button class="btn">Save</button>${fresh ? `<button type="button" class="btn q" data-a="gundo" data-id="${esc(id)}">Not done yet, put it back</button>` : ""}</form>`;
    },
    gnum(id) {
      const g = find(id), hist = [...(g.hist || [])].reverse().slice(0, 8);
      return head("Update", g.name) + `<form class="form" id="fgnum" data-x="${esc(id)}"><label>Where is it now?${g.unit ? ` (${esc(g.unit)})` : ""}<input id="gu-v" inputmode="decimal" autocomplete="off" value="${esc(g.cur ?? g.start)}"></label><p class="sm mut">Started at ${esc(gv(g, g.start))}. Goal: ${esc(gv(g, g.target))}.</p><p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Save</button></form>` +
        (hist.length ? `<h3 style="margin-top:22px">Earlier updates</h3>` + hist.map(x => `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span class="g">${md(x.d)}</span><b>${esc(gv(g, x.v))}</b></div>`).join("") : "");
    }
  };
  const act = {
    jrate(b) { const on = b.getAttribute("aria-pressed") === "true"; for (const x of $$(".rate button")) x.setAttribute("aria-pressed", "false"); if (!on) b.setAttribute("aria-pressed", "true"); },
    jstep(b) { $("#j-tom").value = b.dataset.v; },
    jmore() { jn += 30; c.paint(); },
    jone(b) { const d = b.dataset.d; saveJ(d, { od: jdoc(d)?.od === 1 ? null : 1 }); },
    jdel(b) {
      if (!c.sure(b, "Tap again to delete")) return;
      const d = b.dataset.x, was = jdoc(d) || {}, note = c.rec(d).note, jk = "j-" + d.slice(0, 7), mk = "m-" + d.slice(0, 7), put = (v, n) => Store.push(["merge", jk, { days: { [d]: v } }], ...(note ? [["merge", mk, { days: { [d]: { note: n } } }]] : []));
      put({ r: null, win: null, hard: null, tom: null, t: "" }, null); close();
      toast("Entry deleted", () => put({ r: was.r ?? null, win: was.win ?? null, hard: was.hard ?? null, tom: was.tom ?? null, t: was.t ?? null }, note));
    },
    gstep(b) {
      const g = find(b.dataset.id), i = +b.dataset.n; if (!g) return;
      if (g.kind === "list") return saveG({ ...g, steps: g.steps.map((s, j) => (j === i ? { ...s, d: s.d ? null : c.T } : s)) });
      saveG({ ...g, log: [...(g.log || []), { t: g.next, d: c.T }].slice(-60), next: "" }); open("gnext", g.id);
    },
    gundo(b) { const g = find(b.dataset.id), log = [...(g.log || [])], last = log.pop(); if (last) saveG({ ...g, log, next: last.t }); close(); },
    greach(b) { const g = find(b.dataset.id); if (!g) return; saveG({ ...g, done: c.T }); close(); toast("Marked reached. Well done.", () => saveG(g)); },
    greopen(b) { const g = find(b.dataset.id); saveG({ ...g, done: null }); close(); },
    gdel(b) { if (!c.sure(b, "Tap again to delete for good")) return; const g = find(b.dataset.id); Store.push(["del", "g-" + g.id]); close(); toast(g.name + " deleted", () => saveG(g)); }
  };
  const sub = {
    fjour(f) {
      const d = f.dataset.x, r = +($(".rate [aria-pressed=true]", f)?.dataset.v || 0) || null, v = { r, win: tv("#j-win") || null, hard: tv("#j-hard") || null, tom: tv("#j-tom") || null, t: tv("#j-t") };
      if (!has(v)) return err("Pick a rating or write a line first.");
      const h = c.cur().find(x => JOUR.test(x.name)), tick = h && E.live(h, d) && c.log(d)?.[h.id] !== 1, ops = [["merge", "j-" + d.slice(0, 7), { days: { [d]: v } }]];
      if (tick) ops.push(["merge", "m-" + d.slice(0, 7), { days: { [d]: { h: { [h.id]: 1 } } } }]);
      Store.push(...ops); close(); toast(tick ? `Saved, and ${h.name} is ticked` : "Entry saved");
    },
    fgoal(f) {
      const T = c.T, was = find(f.dataset.x), k = $("#g-kind").value, name = tv("#g-name"); if (!name) return err("Give the goal a name.");
      const g = was ? { ...was } : { id: c.uid(), kind: k, from: T, order: Math.max(-1, ...goals().map(x => x.order || 0)) + 1, done: null };
      Object.assign(g, { name, why: tv("#g-why"), by: $("#g-by").value || null, long: $("#g-long").checked, links: $$("#fgoal .ck input:checked").map(e => e.value) });
      if (g.by && g.by <= g.from) return err(was ? "The date has to be after the day the goal started." : "Pick a date after today.");
      if (k === "weight" || k === "waist" || k === "num") {
        const a = nv("#g-start"), b = nv("#g-target");
        if (bad(b)) return err("Enter the target as a number."); if (bad(a)) return err(k === "num" ? "Enter where you are starting from. Zero is fine." : "Enter a starting point.");
        if (a === b) return err("The target has to differ from the starting point."); if (k !== "num" && !(a > 0 && b > 0)) return err("Check the numbers and try again.");
        if (k === "num") { g.unit = tv("#g-unit"); if (!was || was.cur == null || was.cur === was.start) g.cur = a; }
        g.start = a; g.target = b;
      } else if (k === "habit") {
        const n = nv("#g-n"), hid = $("#g-hid").value; if (!hid) return err("Add a habit first, under Setup.");
        if (!(Number.isInteger(n) && n > 0 && n < 10000)) return err("Enter how many times as a whole number."); g.hid = hid; g.target = n;
      } else if (k === "list") {
        const lines = [...new Set($("#g-steps").value.split("\n").map(s => s.trim().slice(0, 120)).filter(Boolean))].slice(0, 30); if (!lines.length) return err("Write at least one step.");
        g.steps = lines.map(t => ({ t, d: (was?.steps || []).find(o => o.t === t)?.d || null }));
      }
      if (k !== "list") g.next = tv("#g-next");
      saveG(g); close(); toast(was ? "Goal saved" : "Goal added");
    },
    fgnext(f) { const g = find(f.dataset.x); saveG({ ...g, next: tv("#gn-t") }); close(); },
    fgnum(f) { const g = find(f.dataset.x), v = nv("#gu-v"); if (bad(v)) return err("Enter a number."); saveG({ ...g, cur: v, hist: [...(g.hist || []).filter(x => x.d !== c.T), { d: c.T, v }].slice(-200) }); close(); toast("Updated"); }
  };
  return { journal, goals: goalsTab, one, pins, preview, review, kindUI, J, has, dlg, act, sub };
};
