/* To-do lists and their calendar. One saved document, "todo": { lists: { id: { name, c, o } }, items: { id: item }, seeded, v }.
   Both are kept by id so that a change writes only the to-do it touches; a removed one is saved as null.
   c is a list's color slot, kept with the list so that removing another list never repaints it. o is its place in the order.
   An item is { l: list id, t: title, n: note } plus one of
     a one-off: due (a date, or null for any time) and done (the day it was ticked)
     a repeat:  rep { k: "w", n: every n weeks, days: [0 Monday .. 6 Sunday] } or { k: "m", n: every n months, on the day of the month in from },
                from (the first day it can fall on), last (latest occurrence dealt with),
                log (occurrences ticked), at (day of the latest tick), pl (last before that tick, so it can be undone),
                exp: 1 when it only makes sense on the day, such as putting the trash out,
                hol: 1 when it follows the pickup calendar (see "Pickup days" below), 0 when it does not.
   A repeat follows its schedule, not the day it was ticked: a Saturday job done late on Tuesday is due again on Saturday. */
const TD = (() => {
  const p2 = n => String(n).padStart(2, "0"), DN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const mi = d => +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1;
  const inMonth = (it, i) => { const f = Math.floor(i / 12) + "-" + p2(i % 12 + 1) + "-01"; return f.slice(0, 8) + p2(Math.min(+it.from.slice(8), +E.last(f).slice(8))); };
  const ok = it => !!it && !!it.rep && /^\d{4}-\d\d-\d\d$/.test(it.from || "") && [1, 2, 3, 4, 6, 12].includes(it.rep.n) && (it.rep.k === "m" || (it.rep.k === "w" && Array.isArray(it.rep.days) && it.rep.days.length > 0));
  // "Every 2 weeks" counts from the week of the first day the to-do falls on, so one written on Sunday for Wednesdays starts this coming Wednesday.
  const anc = new WeakMap();
  const week0 = it => { let a = anc.get(it); if (a === undefined) { let x = it.from; for (let i = 0; i < 7 && !it.rep.days.includes(E.dow(x)); i++) x = E.add(x, 1); anc.set(it, a = E.num(E.monday(x))); } return a; };
  const sched = (it, d) => {
    if (d < it.from) return false; const r = it.rep;
    if (r.k === "w") return r.days.includes(E.dow(d)) && (r.n === 1 || ((E.num(E.monday(d)) - week0(it)) / 7) % r.n === 0);
    return (mi(d) - mi(it.from)) % r.n === 0 && d === inMonth(it, mi(d));
  };
  // A day can be called off or added from outside the schedule, such as a holiday with no pickup. hook.cal(it, d) answers -1 (off), 1 (added) or 0.
  const hook = { cal: () => 0 };
  const isOcc = (it, d) => { const c = hook.cal(it, d); return c < 0 ? false : c > 0 ? d >= it.from : sched(it, d); };
  const span = it => (it.rep.k === "w" ? it.rep.n * 7 : it.rep.n * 31) + 28;
  const nextOn = (it, d) => { let x = d < it.from ? it.from : d; for (let i = span(it); i-- >= 0; x = E.add(x, 1)) if (isOcc(it, x)) return x; return null; };
  const prevOn = (it, d) => { let x = d; for (let i = span(it); i-- >= 0 && x >= it.from; x = E.add(x, -1)) if (isOcc(it, x)) return x; return null; };

  // Where a to-do stands on a day: late or due (needs doing), open (no date), soon (not yet), done. d is the date it is due or next falls on.
  const state = (it, now) => {
    if (!it.rep) return it.done ? { st: "done", d: it.done } : !it.due ? { st: "open", d: null } : { st: it.due < now ? "late" : it.due === now ? "due" : "soon", d: it.due };
    const o = prevOn(it, now);
    if (o && !(it.last >= o) && (!it.exp || o === now)) return { st: o < now ? "late" : "due", d: o };
    return { st: "soon", d: nextOn(it, E.add(it.last > now ? it.last : now, 1)) };
  };
  const tick = (it, now) => { if (!it.rep) return { ...it, done: now }; const d = state(it, now).d; return d ? { ...it, pl: it.last || null, last: d, at: now, log: [...(it.log || []).filter(x => x !== d), d].sort().slice(-30) } : it; };
  const untick = it => (it.rep ? { ...it, last: it.pl || null, pl: null, at: null, log: (it.log || []).filter(x => x !== it.last) } : { ...it, done: null });
  const skip = (it, now) => { const d = state(it, now).d; return d ? { ...it, pl: it.last || null, last: d, at: null } : it; };

  const ord = n => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
  const and = a => (a.length < 3 ? a.join(" and ") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
  const says = it => {
    const r = it.rep;
    if (r.k === "w") { const all = r.days.length === 7, ds = and([...r.days].sort().map(i => DN[i])); return r.n === 1 ? (all ? "every day" : "every " + ds) : `every ${r.n} weeks${all ? "" : " on " + ds}`; }
    return r.n === 12 ? "every year" : (r.n === 1 ? "every month" : `every ${r.n} months`) + " on the " + ord(+it.from.slice(8));
  };

  // Home is for home projects. The jobs that repeat have lists of their own, placed right after it.
  const START = [{ id: "home", name: "Home", c: 0, o: 0 }, { id: "clean", name: "Cleaning", c: 4, o: 0.3 }, { id: "trash", name: "Trash", c: 3, o: 0.6 }, { id: "tasks", name: "Tasks", c: 1, o: 1 }, { id: "people", name: "People", c: 2, o: 2 }];
  // Starter chores. Weekly jobs are spread over the week and the every-other-week jobs are split between the two weeks.
  // The "out tonight" ones fall on the evening before a pickup and drop off if the evening passes.
  const starter = now => {
    const b = E.add(E.monday(now), 7), j = (id, t, days, x = {}) => ({ id, l: x.exp ? "trash" : "clean", t, n: x.note || "", rep: { k: "w", n: x.n || 1, days }, from: x.b ? b : now, last: null, log: [], exp: x.exp ? 1 : 0, hol: x.exp ? 1 : 0 });
    return [
      j("s1", "Garbage out tonight", [0, 3], { exp: 1, note: "After 8 PM. Bulk items and yard waste on Monday nights only." }),
      j("s2", "Paper and cardboard out tonight", [1], { exp: 1, note: "After 8 PM." }),
      j("s3", "Glass, plastic and cans out tonight", [2], { exp: 1, note: "After 8 PM. Bulk metal goes out with these." }),
      j("s4", "Vacuum and mop", [5]),
      j("s5", "Clean the bathroom", [5]),
      j("s6", "Laundry", [6]),
      j("s7", "10-minute declutter", [1], { note: "Pick one spot and stop when the timer ends." }),
      j("s8", "Wipe down counters and appliances", [2]),
      j("s9", "Change the sheets", [6], { n: 2 }),
      j("s10", "Clean out the fridge", [0], { n: 2, b: 1, note: "Old food can go out with tonight's garbage." }),
      j("s11", "Dust", [5], { n: 2, b: 1, note: "Dust before you vacuum." })];
  };
  // First projects for the Home list, each with a small first step.
  const projects = () => [["p1", "Organize the basement", "First step: take 15 minutes to sort one corner into keep, donate and trash."], ["p2", "Donate items", "First step: fill one bag with clothes."], ["p3", "Start composting", "First step: pick up a kitchen pail."]].map(([id, t, n]) => ({ id, l: "home", t, n, due: null, done: null }));
  return { ok, sched, hook, and, isOcc, nextOn, prevOn, state, tick, untick, skip, says, START, starter, projects };
})();
if (typeof module !== "undefined") module.exports = TD;

const Todo = c => {
  const { $, $$, esc, ic, I, TICK, nice, E, head, open, close, redraw, toast, sure, uid, plural } = c;
  const D = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const ICON = '<path d="M4 6.5l1.5 1.5 3-3M4 12.5l1.5 1.5 3-3M4 18.5l1.5 1.5 3-3M12.5 6.5H20M12.5 12.5H20M12.5 18.5H20"/>', PLUS = ic('<path d="M12 5v14M5 12h14"/>');
  const REPS = [["", "Doesn't repeat"], ["w1", "Every week"], ["w2", "Every 2 weeks"], ["w3", "Every 3 weeks"], ["w4", "Every 4 weeks"], ["m1", "Every month"], ["m3", "Every 3 months"], ["m6", "Every 6 months"], ["m12", "Every year"]];
  let view = "lists", wk = null, mo = null, sel = null, old = false, seeding = false, tidied = false, memo = [];
  const col = l => `var(--k${((l?.c || 0) % 6) + 1})`;
  const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || "");
  const rel = d => (d === c.T ? "today" : d === E.add(c.T, 1) ? "tomorrow" : d === E.add(c.T, -1) ? "yesterday" : nice(d));
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const err = t => { $("#dlg .err").textContent = t; };

  /* ---------- Reading and saving ---------- */
  const raw = () => Store.docs.todo;
  const doc = () => {
    const d = raw(), pk = Store.docs.pickup; if (memo[0] === d && memo[1] === c.T && memo[3] === pk && memo[2]) return memo[2];
    let lists = Object.entries(d?.lists && typeof d.lists === "object" ? d.lists : {}).filter(([, l]) => l && l.name).map(([id, l]) => ({ id, name: String(l.name), c: +l.c || 0, o: +l.o || 0 })).sort((a, b) => a.o - b.o);
    if (!lists.length) lists = TD.START;
    const ids = new Set(lists.map(l => l.id));
    const items = Object.entries(d?.items && typeof d.items === "object" ? d.items : {}).filter(([, i]) => i && typeof i.t === "string" && i.t).map(([id, i]) => ({ ...i, id, l: ids.has(i.l) ? i.l : lists[0].id, rep: TD.ok(i) ? i.rep : null, due: isDate(i.due) ? i.due : null, done: isDate(i.done) ? i.done : null }));
    memo = [d, c.T, { lists, items }, pk]; return memo[2];
  };
  const goals = () => Object.entries(Store.docs).filter(([k, v]) => k.startsWith("g-") && v && v.name && isDate(v.by) && !v.done).map(([, v]) => v);
  // Every field is written, with null for the ones that do not apply, so that a to-do can change from one-off to repeating and back.
  const flat = it => ({ l: it.l, t: it.t, n: it.n || null, due: it.rep ? null : it.due || null, done: it.rep ? null : it.done || null, rep: it.rep ? { k: it.rep.k, n: it.rep.n, days: it.rep.k === "w" ? it.rep.days : null } : null, from: it.rep ? it.from : null, last: it.rep ? it.last || null : null, log: it.rep ? it.log || [] : null, at: it.rep ? it.at || null : null, pl: it.rep ? it.pl || null : null, exp: it.rep && it.exp ? 1 : null, hol: it.rep ? it.hol ?? null : null });
  const listMap = ls => Object.fromEntries(ls.map(l => [l.id, { name: l.name, c: l.c, o: l.o }]));
  const VER = 2;   // v in the saved document: 2 once the chores and trash nights have lists of their own
  const put = (items, lists) => { const ls = { ...(raw()?.lists ? {} : listMap(doc().lists)), ...lists }, o = { seeded: 1 }; if (!raw()) o.v = VER; if (Object.keys(ls).length) o.lists = ls; if (Object.keys(items).length) o.items = items; Store.push(["merge", "todo", o]); };
  const write = it => put({ [it.id]: flat(it) });
  // Saved data has loaded. With sync, that means this device has heard from the shared copy since it opened.
  const healthy = () => ["db", "local", "local-only"].includes(Store.mode) || (Store.mode === "sync" && !!Store.sync?.status().at);
  // The list for a kind of starter to-do: one with that id or name if there is one, and otherwise it is added after Home.
  const spot = (d, add, want) => {
    const l = d.lists.find(x => x.id === want.id) || d.lists.find(x => x.name.trim().toLowerCase() === want.name.toLowerCase()); if (l) return l.id;
    const all = [...d.lists, ...Object.values(add)], used = new Set(all.map(x => x.c)), home = d.lists.find(x => x.id === "home"), nxt = home ? Math.min(home.o + 1, ...d.lists.filter(x => x.o > home.o).map(x => x.o)) : 0;
    add[want.id] = { name: want.name, c: used.has(want.c) ? [0, 1, 2, 3, 4, 5].find(n => !used.has(n)) ?? want.c : want.c, o: home ? home.o + (nxt - home.o) * want.o : Math.max(...all.map(x => x.o)) + 1 };
    return want.id;
  };
  const spots = (d, add) => ({ clean: spot(d, add, TD.START[1]), trash: spot(d, add, TD.START[2]) });
  // Made once to a list started before the chores had lists of their own: the starter chores and trash nights still on Home move to
  // Cleaning and Trash, and Home gets its first projects. Only the list a to-do is on changes, so its ticks and edits stay as they are.
  const upgrade = () => {
    const d = raw(), cur = doc(), lists = {}, items = {}, to = spots(cur, lists);
    for (const s of TD.starter(c.T)) if (d.items?.[s.id]?.l === "home") items[s.id] = { l: to[s.l] };
    if (cur.lists.some(l => l.id === "home")) for (const p of TD.projects()) if (!(p.id in (d.items || {}))) items[p.id] = flat(p);
    const o = { v: VER }; if (Object.keys(lists).length) o.lists = lists; if (Object.keys(items).length) o.items = items; Store.push(["merge", "todo", o]);
  };
  // The starter lists are added once, the first time there is no to-do document at all. Never while saved data is still loading.
  const seed = () => {
    if (seeding || raw()?.v >= VER || !healthy()) return; seeding = true;
    setTimeout(() => { seeding = false; if (!healthy()) return; const d = raw(); if (!d) put(Object.fromEntries([...TD.starter(c.T), ...TD.projects()].map(i => [i.id, flat(i)]))); else if (!(d.v >= VER)) upgrade(); }, 0);
  };
  // One-offs ticked more than a month ago are dropped, and the nulls left by removed to-dos are cleared out now and then.
  const tidy = () => {
    const d = raw(); if (tidied || !d || Store.mode !== "db" && Store.mode !== "local") return; tidied = true;
    const cut = E.add(c.T, -30), all = Object.entries(d.items || {}), keepI = all.filter(([, i]) => i && !(!i.rep && isDate(i.done) && i.done < cut));
    if (all.length - keepI.length < 25) return;
    setTimeout(() => Store.push(["set", "todo", { lists: Object.fromEntries(Object.entries(d.lists || {}).filter(([, l]) => l)), items: Object.fromEntries(keepI), seeded: 1, v: d.v || null }]), 0);
  };

  /* ---------- Pickup days ---------- */
  // "pickup" is a small saved document of dates, refreshed from outside the app: off { date: "all" or [kinds] } for days with no pickup,
  // add { date: [kinds] } for extra ones, asOf the day it was last checked. A to-do that follows it belongs to the evening before a pickup,
  // so it looks at the next day. The starter trash nights follow it unless that is switched off.
  const KIND = { s1: "garbage", s2: "paper", s3: "cans" };
  const follows = it => !!it.rep && (it.hol === 1 || (it.hol == null && it.id in KIND));
  const hit = (v, it) => v === "all" || (Array.isArray(v) && v.includes(KIND[it.id]));
  TD.hook.cal = (it, d) => { const p = Store.docs.pickup; if (!p || !follows(it)) return 0; const n = E.add(d, 1); return hit(p.off?.[n], it) ? -1 : Array.isArray(p.add?.[n]) && hit(p.add[n], it) ? 1 : 0; };
  const isOff = (it, d) => TD.sched(it, d) && TD.hook.cal(it, d) < 0;
  // In words, for the weeks ahead: the days without a pickup that take one of these to-dos off the evening before.
  const holNote = d => {
    const p = Store.docs.pickup, its = d.items.filter(follows); if (!p || !its.length) return "";
    const now = c.T, end = E.add(now, 42), days = Object.keys(p.off || {}).filter(x => isDate(x) && x > now && x <= end && its.some(it => isOff(it, E.add(x, -1)))).sort();
    return `<p class="pad mut sm">Trash nights follow the holiday calendar${isDate(p.asOf) ? ", last checked " + rel(p.asOf) : ""}. ${days.length ? `No pickup on ${TD.and(days.map(nice))} because of a holiday, so nothing goes out the evening before.` : "No holiday changes in the next six weeks."} Pickup changes for other reasons, such as snow, are not in here.</p>`;
  };

  /* ---------- What falls on a day ---------- */
  const tickedToday = it => (it.rep ? it.at : it.done) === c.T;
  let stc = new WeakMap();
  const st = it => { let s = stc.get(it); if (!s) stc.set(it, s = TD.state(it, c.T)); return s; };
  // Past days show what was ticked or not, today shows what needs doing (with anything overdue), later days show the plan.
  const entries = (x, d, gs) => {
    const now = c.T, out = [];
    for (const it of d.items) {
      if (!it.rep) {
        if (it.done) { if (it.done === x) out.push({ it, k: "done" }); }
        else if (it.due && (x === now ? it.due <= now : x > now && it.due === x)) out.push({ it, k: x > now ? "plan" : it.due < now ? "late" : "due", d: it.due });
        continue;
      }
      const log = it.log || [];
      if (x >= now && isOff(it, x)) { out.push({ it, k: "off" }); continue; }
      if (x === now) { const s = st(it); if (s.st === "due" || s.st === "late") out.push({ it, k: s.st, d: s.d }); else if (it.at === now || (TD.isOcc(it, now) && log.includes(now))) out.push({ it, k: "done" }); }
      else if (!TD.isOcc(it, x)) continue;
      else if (log.includes(x)) out.push({ it, k: "done" });
      else if (x > now) { if (!(it.last >= x)) out.push({ it, k: "plan" }); }
      else { const s = st(it); if (!(s.st === "late" && s.d === x)) out.push({ it, k: "missed" }); }
    }
    const rank = { late: 0, due: 1, plan: 1, missed: 2, done: 3, off: 4 };
    out.sort((a, b) => rank[a.k] - rank[b.k] || a.it.t.localeCompare(b.it.t));
    return [...(gs || []).filter(g => g.by === x).map(g => ({ g, k: "goal" })), ...out];
  };
  const count = () => { const now = c.T; let late = 0, due = 0; for (const it of doc().items) { const s = st(it).st; if (s === "late") late++; else if (s === "due") due++; } return { late, due, n: late + due }; };

  /* ---------- Rows ---------- */
  function row(it, d, o = {}) {
    const now = c.T, s = st(it), l = d.lists.find(x => x.id === it.l), tk = tickedToday(it) || (!it.rep && !!it.done), late = s.st === "late" && !tk, bits = [];
    if (o.list) bits.push(l.name);
    if (tk) { if (!o.today) bits.push(it.rep ? "Done today" + (s.d ? ", next " + rel(s.d) : "") : it.done === now ? "Done today" : "Done " + rel(it.done)); }
    else if (late) bits.push((o.list ? "overdue since " : "Overdue since ") + rel(s.d));
    else if (s.st === "due") { if (!o.today) bits.push("Today"); }
    else if (s.st === "soon" && s.d) bits.push(cap(rel(s.d)));
    else if (s.st === "open" && it.n) bits.push(it.n);
    if (it.rep && !o.today) bits.push(TD.says(it));
    if (it.n && o.today && !tk) bits.push(it.n);
    return `<div class="hb td${tk ? " done" : ""}${late ? " late" : ""}" style="--c:${col(l)}"><button class="t" data-a="tdtog" data-id="${it.id}" role="checkbox" aria-checked="${tk}"><span class="chk"><span class="tk">${TICK}</span></span><span><span class="nm">${esc(it.t)}</span>${bits.length ? `<span class="sm mut">${esc(bits.join(" · "))}</span>` : ""}</span></button><button class="ico more" data-a="open" data-k="tdedit" data-x="${it.id}" aria-label="Edit ${esc(it.t)}">${I.more}</button></div>`;
  }
  const ORD = { late: 0, due: 1, open: 2, soon: 3, done: 4 };
  const sorted = its => its.map(it => [it, st(it)]).sort((a, b) => ORD[a[1].st] - ORD[b[1].st] || (a[1].d || "").localeCompare(b[1].d || "") || a[0].t.localeCompare(b[0].t)).map(x => x[0]);

  // The group on Today: what is due today or overdue, and what was ticked today.
  function today(day) {
    seed(); if (day !== c.T) return "";
    const d = doc(), all = entries(c.T, d), es = all.filter(e => e.k !== "off" && (e.k !== "done" || tickedToday(e.it))), offs = all.filter(e => e.k === "off"), free = d.items.filter(i => !i.rep && !i.done && !i.due).length;
    if (!es.length && !offs.length) return "";
    return `<div class="grp">${ic(ICON)}To-do</div>` + es.map(e => row(e.it, d, { today: 1, list: 1 })).join("") + offs.map(e => `<p class="tdm sm mut">Holiday tomorrow, so no pickup. Skip "${esc(e.it.t)}" tonight.</p>`).join("") + (free ? `<p class="tdm sm mut">${plural(free, "more to-do")} without a date. <button class="lnk" data-a="tab" data-t="todo">Open To-do</button></p>` : "");
  }

  /* ---------- The tab ---------- */
  function lists() {
    const d = doc(), now = c.T, cut = E.add(now, -7);
    const sect = l => {
      const live = sorted(d.items.filter(i => i.l === l.id && (i.rep || !i.done || i.done === now))), n = live.filter(i => ["late", "due"].includes(st(i).st)).length;
      return `<div class="grp tdh"><i class="tag" style="background:${col(l)}"></i><h2 class="g">${esc(l.name)}</h2>${n ? `<span>${n} due</span>` : ""}<button class="ico" data-a="open" data-k="tdedit" data-x="+${l.id}" aria-label="Add a to-do to ${esc(l.name)}">${PLUS}</button></div>` + (live.length ? live.map(i => row(i, d)).join("") : `<p class="tde sm mut">${l.id === "home" ? "No home projects yet. Add one with the plus button." : "Nothing on this list."}</p>`);
    };
    const gone = d.items.filter(i => !i.rep && i.done && i.done < now && i.done >= cut).sort((a, b) => (a.done < b.done ? 1 : -1));
    return d.lists.map(sect).join("") + (gone.length ? `<div class="grp tdh"><h2 class="g">Done this past week</h2><button class="lnk" data-a="tdold" aria-expanded="${old}">${old ? "Hide" : "Show " + gone.length}</button></div>` + (old ? gone.map(i => row(i, d, { list: 1 })).join("") : "") : "") +
      `<div class="tdf"><button class="btn q" data-a="open" data-k="tdlists">Edit lists</button></div>${holNote(d)}<p class="pad mut sm">Repeating to-dos come back on their days by themselves. This app can't send alerts, so anything with a hard deadline also belongs in the Reminders app on your iPhone.</p>`;
  }
  function entry(e, d, x) {
    if (e.k === "goal") return `<div class="ce"><span class="cm"><i class="gdm"></i></span><button class="cn" data-a="tab" data-t="goals"><span class="nm">${esc(e.g.name)}</span><span class="sm mut">Goal date</span></button></div>`;
    const it = e.it, l = d.lists.find(y => y.id === it.l), live = x === c.T && e.k !== "off" && (e.k !== "done" || tickedToday(it)), on = e.k === "done";
    if (e.k === "off") return `<div class="ce off" style="--c:${col(l)}"><span class="cm"><span class="rg no"></span></span><button class="cn" data-a="open" data-k="tdedit" data-x="${it.id}"><span class="nm">${esc(it.t)}</span><span class="sm mut">${esc(l.name)} · off, no pickup the next day (holiday)</span></button></div>`;
    const bits = [l.name, e.k === "late" ? "overdue since " + rel(e.d) : e.k === "missed" ? "not ticked" : on && !live ? "done" : "", it.rep ? TD.says(it) : ""].filter(Boolean).join(" · ");
    const mark = `<span class="rg${on ? " on" : e.k === "missed" ? " no" : e.k === "plan" ? " pl" : ""}">${on ? TICK : ""}</span>`;
    return `<div class="ce${on ? " done" : ""}${e.k === "late" ? " late" : ""}" style="--c:${col(l)}">${live ? `<button class="cm" data-a="tdtog" data-id="${it.id}" role="checkbox" aria-checked="${on}" aria-label="${esc(it.t)}">${mark}</button>` : `<span class="cm">${mark}</span>`}<button class="cn" data-a="open" data-k="tdedit" data-x="${it.id}"><span class="nm">${esc(it.t)}</span><span class="sm mut">${esc(bits)}</span></button></div>`;
  }
  const dayBlock = (x, d, gs) => {
    const es = entries(x, d, gs), now = c.T;
    return `<section class="cd${x === now ? " now" : ""}"><div class="cdh"><h3 class="g">${x === now ? "Today" : D[E.dow(x)]} <span>${x === now ? nice(x) : nice(x).slice(5)}</span></h3>${x >= now ? `<button class="ico" data-a="open" data-k="tdedit" data-x="@${x}" aria-label="Add a to-do on ${nice(x)}">${PLUS}</button>` : ""}</div>${es.length ? es.map(e => entry(e, d, x)).join("") : `<p class="sm mut ce0">${x < now ? "Nothing here" : "Nothing planned"}</p>`}</section>`;
  };
  const key = d => `<p class="lg sm mut">${d.lists.map(l => `<span><i class="tag" style="background:${col(l)}"></i>${esc(l.name)}</span>`).join("")}<span><i class="gdm"></i>Goal date</span></p>`;
  function week() {
    const mon = wk || E.monday(c.T), d = doc(), gs = goals();
    return [0, 1, 2, 3, 4, 5, 6].map(i => dayBlock(E.add(mon, i), d, gs)).join("") + key(d);
  }
  function month() {
    const now = c.T, m = mo || now.slice(0, 7), f = m + "-01", a = E.monday(f), z = E.add(E.monday(E.last(f)), 6), d = doc(), gs = goals();
    const s = sel && sel >= a && sel <= z ? sel : m === now.slice(0, 7) ? now : f;
    let cells = "";
    for (let x = a; x <= z; x = E.add(x, 1)) {
      const es = entries(x, d, gs).filter(e => e.k !== "off"), dots = es.slice(0, es.length > 4 ? 3 : 4).map(e => (e.k === "goal" ? '<i class="gdm"></i>' : `<i class="${e.k === "done" ? "f" : e.k === "missed" ? "h" : ""}" style="--c:${col(d.lists.find(l => l.id === e.it.l))}"></i>`)).join("") + (es.length > 4 ? "<em>+</em>" : "");
      cells += `<button class="cc${x.slice(0, 7) !== m ? " out" : ""}${x === now ? " now" : ""}${x === s ? " sel" : ""}" data-a="tdsel" data-d="${x}" aria-label="${nice(x)}, ${es.length ? plural(es.length, "item") : "nothing"}"${x === s ? ' aria-current="date"' : ""}><b>${+x.slice(8)}</b><span class="dots">${dots}</span></button>`;
    }
    return `<div class="cal">${D.map(n => `<span class="wd">${n}</span>`).join("")}${cells}</div>${key(d)}<p class="lg sm mut" style="margin-top:0">A faded dot is done. A ring was not ticked.</p>${dayBlock(s, d, gs)}`;
  }
  function tab() {
    seed(); tidy();
    const n = count(), now = c.T, mon = wk || E.monday(now), m = mo || now.slice(0, 7);
    const nav = view === "week" ? `<div class="wknav"><button class="ico" data-a="tdwk" data-n="-7" aria-label="Previous week">${I.l}</button><span>Week of ${nice(mon).slice(5)}</span><button class="ico" data-a="tdwk" data-n="7" aria-label="Next week">${I.r}</button></div>`
      : view === "month" ? `<div class="wknav"><button class="ico" data-a="tdmo" data-n="-1" aria-label="Previous month">${I.l}</button><span>${MN[+m.slice(5) - 1]} ${m.slice(0, 4)}</span><button class="ico" data-a="tdmo" data-n="1" aria-label="Next month">${I.r}</button></div>` : "";
    const back = view === "week" && mon !== E.monday(now) ? "this week" : view === "month" && m !== now.slice(0, 7) ? "this month" : "";
    return `<header class="hero"><div class="row"><h1 class="g">To-do</h1><button class="btn" data-a="open" data-k="tdedit" data-x="">Add to-do</button></div><p class="sub">${n.n ? [n.due ? n.due + " due today" : "", n.late ? n.late + " overdue" : ""].filter(Boolean).join(", ") : "Nothing due today"}</p>
    <div class="seg" role="group" aria-label="To-do view">${[["lists", "Lists"], ["week", "Week"], ["month", "Month"]].map(([k, l]) => `<button data-a="tdview" data-v="${k}" aria-pressed="${view === k}">${l}</button>`).join("")}</div>${nav}</header>
    <div class="sheet">${back ? `<p class="tdb"><button class="lnk" data-a="tdnow">Back to ${back}</button></p>` : ""}${view === "week" ? week() : view === "month" ? month() : lists()}</div>`;
  }

  /* ---------- Forms ---------- */
  // The to-do as the form has it. A changed schedule starts from today, so nothing shows as overdue from before the change.
  function draft(was) {
    const v = $("#td-r").value, date = $("#td-d").value, now = c.T, it = { id: was?.id || uid(), l: $("#td-l").value, t: $("#td-t").value.trim().slice(0, 120), n: $("#td-n").value.trim().slice(0, 160) };
    if (!v) return { ...it, due: isDate(date) ? date : null, done: was && !was.rep ? was.done || null : null };
    const k = v[0], days = k === "w" ? $$("#td-wd input:checked").map(e => +e.value) : null, y = E.add(now, -1);
    Object.assign(it, { rep: { k, n: +v.slice(1), days }, from: isDate(date) ? date : now, exp: $("#td-x").checked ? 1 : 0, hol: $("#td-h").checked ? 1 : 0 });
    const same = was?.rep && was.from === it.from && JSON.stringify([was.rep.k, was.rep.n, was.rep.days || null]) === JSON.stringify([k, it.rep.n, days]);
    return Object.assign(it, same ? { last: was.last, log: was.log, at: was.at, pl: was.pl } : { last: was?.rep && was.last > y ? was.last : y, log: was?.rep ? was.log || [] : [], at: was?.rep ? was.at : null, pl: null });
  }
  function ui() {
    const r = $("#td-r"); if (!r) return; const v = r.value;
    $("#td-wd").style.display = v[0] === "w" ? "" : "none"; $("#td-xw").style.display = $("#td-hw").style.display = v ? "" : "none"; $("#td-dl").textContent = v ? "Starting (optional)" : "Due date (optional)";
    const it = v ? draft(doc().items.find(i => i.id === $("#ftd").dataset.x)) : null, d = it && TD.ok(it) ? TD.state(it, c.T).d : null;
    $("#td-nx").textContent = d ? "Next: " + rel(d) + ", then " + TD.says(it) + "." : "";
  }
  document.addEventListener("change", e => { if (e.target.closest?.("#ftd")) ui(); });

  const dlg = {
    tdedit(x) {
      const d = doc(), it = d.items.find(i => i.id === x), l = it?.l || (x && x[0] === "+" ? x.slice(1) : d.lists[0].id), date = it ? (it.rep ? it.from : it.due || "") : x && x[0] === "@" ? x.slice(1) : "";
      const rv = it?.rep ? it.rep.k + it.rep.n : "", days = it?.rep?.days || [E.dow(isDate(date) ? date : c.T)], s = it ? TD.state(it, c.T) : null;
      return head(it ? "Edit to-do" : "New to-do") + `<form class="form" id="ftd" data-x="${it ? it.id : ""}">
      <label>What needs doing<input id="td-t" maxlength="120" value="${esc(it?.t || "")}" autocomplete="off" enterkeyhint="done"></label>
      <label>List<select id="td-l">${d.lists.map(y => `<option value="${y.id}" ${y.id === l ? "selected" : ""}>${esc(y.name)}</option>`).join("")}</select></label>
      <label>Repeats<select id="td-r">${REPS.map(([k, t]) => `<option value="${k}" ${k === rv ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      <div id="td-wd"><p class="tfl">On these days</p><div class="dys">${D.map((n, i) => `<label><input type="checkbox" value="${i}" ${days.includes(i) ? "checked" : ""}><span>${n}</span></label>`).join("")}</div></div>
      <label><span id="td-dl">Due date (optional)</span><input type="date" id="td-d" value="${date}"></label>
      <label class="pick" id="td-xw"><input type="checkbox" id="td-x" ${it?.exp ? "checked" : ""}><span><b>Only on the day</b>Drop it if the day passes without a tick. Good for putting the trash out.</span></label>
      <label class="pick" id="td-hw"><input type="checkbox" id="td-h" ${it && follows(it) ? "checked" : ""}><span><b>Skip before a holiday</b>For trash nights: leave it out when there is no pickup the next day.</span></label>
      <label>Note (optional)<input id="td-n" maxlength="160" value="${esc(it?.n || "")}" autocomplete="off"></label>
      <p class="sm mut" id="td-nx"></p><p class="err sm" style="color:var(--bad)" role="alert"></p>
      <button class="btn">${it ? "Save" : "Add"}</button>${it ? `<div class="f2">${it.rep && (s.st === "due" || s.st === "late") ? `<button type="button" class="btn q" data-a="tdskip" data-id="${it.id}">Skip this time</button>` : ""}<button type="button" class="btn d" data-a="tddel" data-id="${it.id}">Delete</button></div>` : ""}</form>`;
    },
    tdlists() {
      const d = doc();
      return head("Lists", "Rename, add or remove a list.") + `<form class="form" id="ftdl">${d.lists.map((l, i) => `<div class="row"><i class="tag" style="background:${col(l)}"></i><input class="g" data-id="${l.id}" value="${esc(l.name)}" maxlength="24" aria-label="Name of list ${i + 1}" autocomplete="off">${d.lists.length > 1 ? `<button type="button" class="lnk" data-a="tdlrm" data-id="${l.id}">Remove</button>` : ""}</div>`).join("")}
      <label>Add a list (optional)<input id="tdl-new" maxlength="24" placeholder="Such as Errands or Health" autocomplete="off"></label><p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Save</button>
      ${d.items.some(i => /^s\d+$/.test(i.id)) ? "" : `<button type="button" class="btn q" data-a="tdstart">Add starter chores</button><p class="sm mut">Eight weekly and every-other-week jobs on a Cleaning list and three trash nights on a Trash list, all set to repeat. You can edit or delete any of them.</p>`}</form>`;
    }
  };
  // Names as typed in the Lists form, so a rename is kept when another button in the form is used.
  const typed = () => Object.fromEntries($$("#ftdl input[data-id]").map(e => [e.dataset.id, e.value.trim().slice(0, 24)]));
  const act = {
    tdview(b) { view = b.dataset.v; c.paint(); },
    tdwk(b) { wk = E.add(wk || E.monday(c.T), +b.dataset.n); c.paint(); },
    tdmo(b) { const m = mo || c.T.slice(0, 7), i = +m.slice(0, 4) * 12 + +m.slice(5) - 1 + +b.dataset.n; mo = Math.floor(i / 12) + "-" + String(i % 12 + 1).padStart(2, "0"); sel = null; c.paint(); },
    tdnow() { wk = mo = sel = null; c.paint(); },
    tdsel(b) { sel = b.dataset.d; c.paint(); },
    tdold() { old = !old; c.paint(); },
    tdtog(b) {
      const it = doc().items.find(i => i.id === b.dataset.id), now = c.T; if (!it) return;
      const on = it.rep ? it.at === now : !!it.done, nx = on ? TD.untick(it) : TD.tick(it, now); write(nx);
      if (!on) { const d = it.rep ? TD.state(nx, now).d : null; toast(d ? "Done. Next: " + rel(d) + "." : "Done", () => write(it)); }
    },
    tdskip(b) { const it = doc().items.find(i => i.id === b.dataset.id); if (!it) return; const nx = TD.skip(it, c.T), d = TD.state(nx, c.T).d; write(nx); close(); toast(d ? "Skipped. Next: " + rel(d) + "." : "Skipped", () => write(it)); },
    tddel(b) { const it = doc().items.find(i => i.id === b.dataset.id); if (!it || !sure(b, "Tap again to delete")) return; put({ [it.id]: null }); close(); toast("Deleted", () => write(it)); },
    tdlrm(b) {
      const d = doc(), id = b.dataset.id, its = d.items.filter(i => i.l === id); if (d.lists.length < 2) return;
      if (its.length && !sure(b, `Remove with its ${plural(its.length, "to-do")}?`)) return;
      const names = typed(); put(Object.fromEntries(its.map(i => [i.id, null])), { ...listMap(d.lists.map(l => ({ ...l, name: names[l.id] || l.name }))), [id]: null }); redraw();
    },
    tdstart() { const d = doc(), lists = {}, to = spots(d, lists); put(Object.fromEntries(TD.starter(c.T).filter(i => !d.items.some(x => x.id === i.id)).map(i => [i.id, flat({ ...i, l: to[i.l] })])), lists); close(); toast("Starter chores added"); }
  };
  const sub = {
    ftd(f) {
      const d = doc(), was = d.items.find(i => i.id === f.dataset.x), it = draft(was);
      if (!it.t) return err("Write what needs doing."); if (it.rep && it.rep.k === "w" && !it.rep.days.length) return err("Pick at least one day.");
      write(it); close(); toast(was ? "Saved" : "Added", was ? null : () => put({ [it.id]: null }));
    },
    ftdl() {
      const d = doc(), names = typed(), add = $("#tdl-new").value.trim().slice(0, 24);
      if (d.lists.some(l => !names[l.id])) return err("Every list needs a name."); if (add && d.lists.length >= 8) return err("Eight lists is the most this holds.");
      const ls = d.lists.map(l => ({ ...l, name: names[l.id] })), used = new Set(ls.map(l => l.c)), free = [0, 1, 2, 3, 4, 5].find(n => !used.has(n));
      if (add) ls.push({ id: uid(), name: add, c: free ?? ls.length % 6, o: Math.max(...ls.map(l => l.o)) + 1 });
      put({}, listMap(ls)); close(); toast("Lists saved");
    }
  };
  return { tab, today, count, ui, ICON, dlg, act, sub };
};
