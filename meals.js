/* Meals inside the app: the day's meals on Today, the Meals tab (week plan, recipes, groceries) and the meal sheets.
   Saved documents: "food" holds the meal numbers, "prices" holds the grocery prices typed in (p: item to dollars, d: item to the day it was typed), "w-<monday>" holds one week: its grocery ticks and the days with
   something picked or eaten. You choose each meal: a day stays empty until you pick, or ask for the rest to be filled in. */
const Meals = c => {
  const { $, esc, ic, I, TICK, nice, E, head, open, close, toast, copy } = c, D = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const clone = o => JSON.parse(JSON.stringify(o)), fi = K.fmtInt, num = (id, lo, hi) => Math.min(hi, Math.max(lo, +$(id).value || 0));
  const SLOT = { b: "Breakfast", l: "Lunch", d: "Dinner", s: "Snack" }, SI = { b: "glass", l: "bag", d: "pot", s: "leaf" }, GROUP = { am: ["b"], day: ["l", "s"], pm: ["d"] };
  let mv = "week", mw = null, mf = "d", pall = false, sn = 1, dk = "", sk = "", Sv = null, early = false;

  /* ----- reading ----- */
  const on = () => !!Store.docs.food;
  const S = () => { const k = JSON.stringify(Store.docs.food || 0); if (k !== sk) { sk = k; Sv = K.withDefaults(Store.docs.food); } return Sv; };
  const wk = mon => Store.docs["w-" + mon] || {};
  const rec = d => wk(E.monday(d)).days?.[d] || {};
  // A day is a training day if you said so, if Workout is ticked, or if it is one of your usual training days.
  const worked = d => c.H.some(h => /work ?out|gym|lift/i.test(h.name) && c.log(d)?.[h.id] === 1);
  const defTr = d => S().trainDays.includes(E.dow(d));
  const trOf = d => { const x = rec(d); return typeof x.tr === "boolean" ? x.tr : worked(d) || defTr(d); };
  // What is picked for a day. Nothing is there until you pick it or ask for the rest to be filled in.
  // A meal that has since left the recipes only stays where it was already eaten.
  const live = it => !!it && (it.id === "home" || it.id === "own" || !!it.done || (!!K.MEALS[it.id] && !K.MEALS[it.id].off));
  const planOf = d => { const p = rec(d).plan || {}, o = { sn: (p.sn || []).filter(live) }; for (const k of ["b", "l", "d"]) if (live(p[k])) o[k] = p[k]; return o; };
  const exK = d => (rec(d).extra || []).reduce((a, x) => a + (x.k || 0), 0);
  const view = d => {
    const x = rec(d), plan = planOf(d), T = K.targetsOf(S()), training = trOf(d), target = training ? T.train : T.rest, tot = K.dayTotals(plan, x.extra, S());
    const open = ["b", "l", "d"].filter(k => !plan[k]).length, none = open === 3 && !plan.sn.length && !(x.extra || []).length;
    return { x, plan, T, training, target, tot, open, none, status: none ? { key: "empty", text: "Nothing picked" } : open && d >= c.T ? { key: "part", text: open + " to pick" } : K.dayStatus(tot, target, T.protein) };
  };
  const at = x => { const [d, slot, i] = String(x).split("|"); return { d, slot, i: +i }; };
  const itemAt = (p, slot, i) => (slot === "s" ? (p.sn || [])[i] : p[slot]);
  const week = mon => [0, 1, 2, 3, 4, 5, 6].map(i => E.add(mon, i));
  const span = ds => (ds.length > 1 ? D[E.dow(ds[0])] + " to " + D[E.dow(ds[ds.length - 1])] : D[E.dow(ds[0])]);
  const batchAt = d => K.lunchBatches([-4, -3, -2, -1, 0, 1, 2, 3, 4].map(i => E.add(d, i)), planOf).find(b => b.days.includes(d)) || null;
  const meta = m => { const b = [m.time + " min"], t = x => K.hasTag(m, x); if (t("fav")) b.unshift("favorite"); if (t("smoothie")) b.push("smoothie"); if (t("ahead")) b.push("make the night before"); if (m.type === "l") b.push(m.keeps > 1 ? "keeps " + m.keeps + " days" : "pack that morning"); if (t("nocook") && !t("smoothie") && !t("ahead")) b.push("no cooking"); if (t("pre")) b.push("before training"); if (t("post")) b.push("after training"); if (t("nofish")) b.push("no fish", "gluten-free, soy-free"); if (t("gf")) b.push("gluten-free, soy-free, low fructose"); if (t("kid")) b.push("kid-friendly"); return b.join(" · "); };
  const favs = l => l.filter(m => K.hasTag(m, "fav")).concat(l.filter(m => !K.hasTag(m, "fav")));
  // Things typed in by hand before, newest week first, to pick again with one tap.
  const mine = () => { const seen = new Map(), add = o => { const k = String(o?.n || "").trim().toLowerCase(); if (k && !seen.has(k)) seen.set(k, { n: String(o.n).trim(), k: Math.round(+o.k || 0), p: Math.round(+o.p || 0) }); };
    for (const id of Object.keys(Store.docs).filter(k => /^w-\d/.test(k)).sort().reverse()) for (const d of Object.keys(Store.docs[id]?.days || {}).sort().reverse()) { const x = Store.docs[id].days[d] || {}, p = x.plan || {}; for (const it of [p.b, p.l, p.d, ...(p.sn || [])]) if (it?.id === "own") add(it); (x.extra || []).forEach(add); }
    return [...seen.values()].slice(0, 6); };

  /* ----- saving ----- */
  const saveWeek = (mon, fn) => { const w = clone(wk(mon)); w.days ||= {}; fn(w); Store.push(["set", "w-" + mon, w]); };
  const editDay = (d, fn) => saveWeek(E.monday(d), w => fn(w.days[d] ||= {}));
  const withPlan = (d, fn) => { const p = clone(planOf(d)); editDay(d, x => { x.plan = p; fn(x.plan, x); }); };
  const put = (p, slot, i, it) => { if (slot === "s") { p.sn ||= []; if (i < 0 || !p.sn[i]) p.sn.push(it); else p.sn[i] = it; } else p[slot] = it; };
  // Snacks are only ever added, up to the target, around what is already picked and anything logged by hand.
  const fit = (d, p, tr) => { const T = K.targetsOf(S()); return K.fillSnacks(p, Math.max(0, (tr ? T.train : T.rest) - exK(d)), tr, S(), T); };
  const roomy = d => { const v = view(d); return v.open > 0 || (v.status.key === "under" && v.plan.sn.length < 4); };
  // "Fill the rest": suggestions for what is still empty, from today on. What you picked is left alone.
  function fill(ds) {
    ds = ds.filter(d => d >= c.T); if (!ds.length) return;
    const mon = E.monday(ds[0]), was = clone(wk(mon)), seed = (was.seed || 0) + 1, out = K.fillPlans(mon, S(), seed, planOf, trOf, ds, exK), n = Object.keys(out).length;
    if (!n) return toast("Nothing left to fill");
    saveWeek(mon, w => { w.seed = seed; for (const d in out) (w.days[d] ||= {}).plan = out[d]; });
    toast((n > 1 ? `Filled ${n} days` : "Filled") + ". Swap or remove anything you don't want.", () => Store.push(["set", "w-" + mon, { ...was, days: was.days || {}, seed }]));
  }

  // The week the Meals tab opens on. From Friday on that is the coming week, because this one is nearly over.
  const planWeek = () => E.add(E.monday(c.T), E.dow(c.T) >= 4 ? 7 : 0);
  // "Copy the week before": the same weekday's picks, into slots that are still empty, from today on. Nothing is overwritten.
  const offer = it => !!it && (it.id === "home" || it.id === "own" || (!!K.MEALS[it.id] && !K.MEALS[it.id].off));
  const fresh = it => { const o = clone(it); delete o.done; return o; };
  const carry = d => { const src = planOf(E.add(d, -7)), p = clone(planOf(d)); let n = 0; for (const k of ["b", "l", "d"]) if (!p[k] && offer(src[k])) { p[k] = fresh(src[k]); n++; } if (!p.sn.length) { const l = src.sn.filter(offer).map(fresh); if (l.length) { p.sn = l; n++; } } return n ? p : null; };

  /* ----- Today ----- */
  const bar = (v, plan, max) => `<i class="bar" style="--w:${Math.min(100, v / max * 100).toFixed(1)}%;--p:${Math.min(100, plan / max * 100).toFixed(1)}%"></i>`;
  function fuel(d) {
    if (!on()) return "";
    const v = view(d), k = v.status.key, gap = Math.abs(v.target - v.tot.k), soon = d >= c.T;
    const say = v.none ? (soon ? "Nothing picked for this day yet." : "") : k === "part" ? `${v.open === 1 ? "One meal" : v.open + " meals"} still to pick.` : k === "under" ? `This day's plan is ${fi(gap)} cal under your target.` : k === "over" ? `This day's plan is ${fi(gap)} cal over your target.` : k === "lowp" ? "This day's plan is low on protein. A protein shake or a yogurt bowl would close the gap." : "";
    const btn = soon && (v.none || k === "part") ? `<button class="btn q" data-a="mfill" data-d="${d}">Fill the rest</button>` : k === "under" && v.plan.sn.length < 4 ? `<button class="btn q" data-a="mfit" data-d="${d}">Add snacks to fit</button>` : "";
    return `<section class="fuel" aria-label="Calories and protein"><div class="row"><p class="lb g">${v.training ? "Training day" : "Rest day"} fuel</p><button class="lnk sm" data-a="mtrain" data-d="${d}" data-v="${v.training ? 0 : 1}">Make it a ${v.training ? "rest" : "training"} day</button></div>
    <div class="fm"><div><b>${fi(v.tot.ek)}</b><span class="sm mut"> of ${fi(v.target)} cal</span>${bar(v.tot.ek, v.tot.k, Math.max(v.target, v.tot.k, 1))}</div><div><b>${v.tot.ep}</b><span class="sm mut"> of ${v.T.protein} g protein</span>${bar(v.tot.ep, v.tot.p, Math.max(v.T.protein, v.tot.p, 1))}</div></div>
    ${say ? `<div class="row" style="margin-top:12px"><p class="sm g">${say}</p>${btn}</div>` : ""}${S().example ? `<p class="sm mut" style="margin-top:10px">These targets use example numbers. <button class="lnk" data-a="open" data-k="msetup">Set yours</button></p>` : ""}</section>`;
  }
  const row = (d, r) => {
    const done = !!r.item.done, x = `${d}|${r.slot}|${r.idx}`, home = r.info.home, lab = SLOT[r.slot] + (r.info.s && r.info.s !== 1 ? ", " + K.fmtQty(r.info.s) + " × portion" : "");
    return `<div class="hb ml${done ? " done" : ""}"><button class="t" data-a="eat" data-x="${x}" role="checkbox" aria-checked="${done}"><span class="chk"><span class="hi">${ic(ICONS[home ? "cutlery" : SI[r.slot]])}</span><span class="tk">${TICK}</span></span><span><span class="nm">${esc(r.info.name)}</span><span class="sm mut">${lab} · ${fi(r.info.k)} cal${home ? " est." : ""} · ${r.info.p} g protein</span></span></button><button class="ico more" data-a="open" data-k="meal" data-x="${x}" aria-label="Recipe and options for ${esc(r.info.name)}">${I.more}</button></div>`;
  };
  const blank = (d, slot) => `<div class="hb ml em"><button class="t" data-a="open" data-k="mpick" data-x="${d}|${slot}|0"><span class="chk"><span class="hi">${ic(ICONS[SI[slot]])}</span></span><span><span class="nm">Choose ${SLOT[slot].toLowerCase()}</span><span class="sm mut">Nothing picked yet</span></span></button></div>`;
  // Meal rows for one part of the day on Today: breakfast in the morning, lunch and snacks during the day, dinner in the evening.
  function rows(d, when) {
    if (!on()) return "";
    const v = view(d), rs = K.planRows(v.plan, S());
    let h = GROUP[when].map(slot => { const l = rs.filter(r => r.slot === slot); return l.length ? l.map(r => row(d, r)).join("") : slot === "s" ? "" : blank(d, slot); }).join("");
    if (when === "day") h += (v.x.extra || []).map((x, i) => `<div class="hb ml done"><div class="t"><span class="chk"><span class="tk" style="display:block">${TICK}</span></span><span><span class="nm">${esc(x.n)}</span><span class="sm mut">Added · ${fi(x.k || 0)} cal · ${x.p || 0} g protein</span></span></div><button class="ico more" data-a="mdelx" data-d="${d}" data-i="${i}" aria-label="Remove ${esc(x.n)}">${I.x}</button></div>`).join("");
    return h;
  }
  const adds = d => (on() ? `<div class="madd"><button class="btn q" data-a="open" data-k="mpick" data-x="${d}|s|-1">Add a snack</button><button class="btn q" data-a="open" data-k="mquick" data-x="${d}">Log something else</button></div>` : "");
  // Small jobs tonight that make tomorrow easy.
  function prep(d) {
    if (!on()) return "";
    const S0 = S(), out = [], tm = E.add(d, 1), b = K.lunchBatches([-3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(i => E.add(d, i)), planOf).find(x => x.days[0] === tm), dn = planOf(d).d, tb = planOf(tm).b, bm = tb && K.MEALS[tb.id];
    if (dn && dn.id !== "home" && K.MEALS[dn.id]) out.push(`You cook tonight: ${K.MEALS[dn.id].name} for ${S0.people}.`);
    if (b) { const m = K.MEALS[b.id], packed = b.days.some(x => S0.lunchDays.includes(E.dow(x))); if (b.days.length > 1) out.push(`Cook ${b.days.length} lunches: ${m.name}, for ${span(b.days)}.`); else if (packed && K.hasTag(m, "assemble")) out.push(`Tomorrow's lunch takes ${m.time} minutes to pack in the morning: ${m.name.toLowerCase()}.`); else if (packed) out.push(`Make tomorrow's lunch: ${m.name}.`); }
    if (bm && K.hasTag(bm, "kid")) out.push(`Family breakfast tomorrow: ${bm.name.toLowerCase()} for ${K.tableOf(bm, S0)}.`); else if (bm && K.hasTag(bm, "ahead")) out.push(`Mix tomorrow's breakfast: ${bm.name}. It sets overnight.`); else if (bm && K.hasTag(bm, "smoothie")) out.push(`Tomorrow's breakfast is a ${bm.name.toLowerCase()}. Measure the dry ingredients into the blender cup tonight.`);
    return out.length ? `<div class="note"><b>Kitchen jobs tonight</b><ul class="jobs">${out.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : "";
  }

  /* ----- Meals tab ----- */
  function tab() {
    mw ||= planWeek();
    if (!on()) return `<header class="hero"><h1>Meals</h1><p class="sub">Plan a week of meals around calorie and protein targets, with recipes and a grocery list.</p></header><div class="sheet"><div class="sec"><h2>Set your numbers first</h2><p class="mut" style="margin-top:6px">Your age, height, weight and goal set the targets the plan is built around.</p><button class="btn" style="margin-top:14px" data-a="open" data-k="msetup">Set my numbers</button></div></div>`;
    const S0 = S(), T = K.targetsOf(S0), wd = week(mw), now = E.monday(c.T), dates = mw === now && !early ? wd.filter(d => d >= c.T) : wd, to = `${nice(mw).slice(5)} to ${nice(E.add(mw, 6)).slice(5)}`;
    const seg = `<div class="seg" role="group" aria-label="Meals section">${[["week", "Week"], ["recipes", "Recipes"], ["shop", "Groceries"]].map(([k, l]) => `<button data-a="mseg" data-v="${k}" aria-pressed="${mv === k}">${l}</button>`).join("")}</div>`;
    const nav = mv === "recipes" ? "" : `<div class="wknav"><button class="ico" data-a="mwk" data-n="-7" aria-label="Previous week">${I.l}</button><span>${mw === now ? "This week · " : mw === E.add(now, 7) ? "Next week · " : mw === E.add(now, -7) ? "Last week · " : ""}${to}</span><button class="ico" data-a="mwk" data-n="7" aria-label="Next week" ${mw >= E.add(now, 28) ? "disabled" : ""}>${I.r}</button></div>`;
    const hero = `<header class="hero"><h1>Meals</h1><p class="sub">${T.train === T.rest ? `${fi(T.avg)} cal a day` : `Training days ${fi(T.train)} cal, rest days ${fi(T.rest)} cal`}, ${T.protein} g protein.</p>${seg}${nav}${mv !== "recipes" && mw !== now ? `<p class="wkb"><button class="lnk sm" data-a="mwk0">Go to this week</button></p>` : ""}</header>`;
    let body = "";
    if (mv === "week") {
      const bs = K.lunchBatches(dates, planOf).filter(b => b.days.length > 1 && K.MEALS[b.id]);
      const line = (d, r) => `<button class="li pk" data-a="open" data-k="meal" data-x="${d}|${r.slot}|${r.idx}"><span class="sl">${SLOT[r.slot]}</span><span class="g">${esc(r.info.name)}</span><span class="mut sm">${fi(r.info.k)}</span></button>`;
      const pick = (d, k) => `<button class="li pk" data-a="open" data-k="mpick" data-x="${d}|${k}|0"><span class="sl">${SLOT[k]}</span><span class="g mut">Choose</span><span class="mut sm">+</span></button>`;
      const todo = wd.filter(d => d >= c.T), canFill = todo.some(roomy), canCopy = todo.some(d => carry(d));
      body = `<div class="pad" style="padding-top:8px;padding-bottom:10px"><p class="sm mut">You choose each meal. Tap a slot to pick one.</p>${canFill || canCopy ? `<div class="madd wka">${canFill ? `<button class="btn q" data-a="mfillw">Fill the rest for me</button>` : ""}${canCopy ? `<button class="btn q" data-a="mcarry">Copy the week before</button>` : ""}</div>` : ""}</div>` +
        (mw === now && wd[0] < c.T ? `<p class="pad" style="padding-top:0;padding-bottom:8px"><button class="lnk sm" data-a="mearly">${early ? "Hide earlier days" : "Show earlier days this week"}</button></p>` : "") +
        (bs.length ? `<div class="note"><b>Lunch prep</b><ul class="jobs">${bs.map(b => `<li>Cook ${b.days.length} lunches of ${esc(K.MEALS[b.id].name.toLowerCase())} for ${span(b.days)}.</li>`).join("")}</ul></div>` : "") + dates.map(d => {
        const v = view(d), rs = K.planRows(v.plan, S0);
        return `<div class="sec md" data-d="${d}"><div class="row"><div class="g"><h3>${nice(d)}${d === c.T ? " · today" : ""}</h3><p class="sm mut">${fi(v.tot.k)} of ${fi(v.target)} cal · ${v.tot.p} g protein</p></div><span class="pill ${v.status.key}">${v.status.text}</span></div>
        ${["b", "l", "d"].map(k => { const r = rs.find(r => r.slot === k); return r ? line(d, r) : pick(d, k); }).join("")}${rs.filter(r => r.slot === "s").map(r => line(d, r)).join("")}
        <div class="chips"><button class="chip" data-a="mtrain" data-d="${d}" data-v="${v.training ? 0 : 1}" aria-pressed="${v.training}">Training day</button><button class="chip" data-a="open" data-k="mpick" data-x="${d}|s|-1">Add a snack</button></div></div>`;
      }).join("") + `<p class="pad sm mut" style="padding-top:8px">Tap any meal for its recipe, to swap it or to remove it. Filling in only touches what is still empty, from today on.</p>`;
    } else if (mv === "recipes") {
      body = `<div style="padding:6px 14px 12px"><div class="seg" role="group" aria-label="Kind of meal">${Object.entries(SLOT).map(([k, l]) => `<button data-a="mfilt" data-v="${k}" aria-pressed="${mf === k}">${l}${k === "s" ? "s" : ""}</button>`).join("")}</div></div>` +
        favs(K.mealsOf(mf)).map(m => `<div class="hb ml"><button class="t" data-a="open" data-k="recipe" data-x="${m.id}"><span class="chk">${ic(ICONS[SI[m.type]])}</span><span><span class="nm">${esc(m.name)}</span><span class="sm mut">${esc(meta(m))}</span></span></button><span class="kp" style="padding:0 14px 0 6px;align-self:center"><b>${m.k}</b> cal<br>${m.p} g</span></div>`).join("");
    } else {
      const gl = K.groceryList(wd, planOf, S0, Store.docs.prices), chk = wk(mw).chk || {}, all = gl.groups.flatMap(g => g.rows), left = all.filter(r => !chk[r.key]).length;
      const $m = K.fmtMoney, priced = all.filter(r => r.cost != null), add = rs => rs.reduce((t, r) => t + r.cost, 0), est = priced.filter(r => r.est).length, tAll = add(priced), tLeft = add(priced.filter(r => !chk[r.key])), ab = est ? "about " : "", Ab = est ? "About " : "";
      const total = !priced.length ? "" : `<p class="tot"${est ? "" : ' data-own="1"'}>${left === all.length ? `<b>${Ab}${$m(tAll)}</b> for this list` : !left ? `All ticked. The list comes to <b>${ab}${$m(tAll)}</b>` : `<b>${Ab}${$m(tLeft)}</b> left to buy, ${$m(tAll)} for the whole list`}.</p><p class="sm mut">${est === priced.length ? "These prices are estimates for an organic grocery store, not your store's shelf prices. Tap Prices to type what you see on the shelf or your receipt." : est ? `${est} of ${priced.length} prices are still estimates, marked est. Tap Prices to type the rest.` : "Every price here is one you typed."}${gl.pantry.length ? " Pantry staples are not counted." : ""}</p>`;
      const gr = (r, pantry) => `<button class="gr" data-a="mshop" data-k="${r.key}" role="checkbox" aria-checked="${!!chk[r.key]}"><span class="bx">${TICK}</span><span class="g"><b>${esc(r.name)}</b>${r.note ? `<small class="${r.flag ? "fl" : ""}">${esc(r.note)}</small>` : ""}</span><span class="kp">${pantry ? "" : `<b>${esc(r.buy)}</b>`}<small>${pantry ? "uses " : "need "}${esc(r.need)}</small>${r.cost != null ? `<small class="pr">${$m(r.cost)}${r.est ? "<i> est.</i>" : ""}</small>` : ""}</span></button>`;
      body = `<div class="pad" style="padding-top:8px;padding-bottom:4px"><div class="row"><h2 class="g">${left} to buy</h2>${priced.length ? `<button class="btn q" data-a="open" data-k="prices">Prices</button>` : ""}<button class="btn q" data-a="mcopy">Copy list</button></div>${total}<p class="sm mut" style="margin-top:6px">Built from the meals picked for this week, lunch prep included. Cook-night dinners count for ${S0.people}${S0.kidWeekend ? ", weekend family breakfasts for " + S0.brunch : ""}.</p></div>` +
        gl.groups.map(g => `<div class="grp">${esc(g.sec)}</div>` + g.rows.map(r => gr(r)).join("")).join("") + (gl.pantry.length ? `<div class="grp">Pantry staples, check you have them</div>` + gl.pantry.map(r => gr(r, 1)).join("") : "") +
        (all.length ? `<div class="pad" style="padding-top:10px"><button class="btn q" data-a="mclear">Untick all</button></div>` : `<p class="pad mut">Nothing to buy yet. Pick meals for this week and the list builds itself.</p>`);
    }
    return hero + `<div class="sheet">${body}</div>`;
  }
  function shopText() {
    const gl = K.groceryList(week(mw), planOf, S(), Store.docs.prices), chk = wk(mw).chk || {}; let t = `Groceries, ${nice(mw).slice(5)} to ${nice(E.add(mw, 6)).slice(5)}\n`;
    for (const g of gl.groups) { const r = g.rows.filter(x => !chk[x.key]); if (r.length) t += `\n${g.sec.toUpperCase()}\n` + r.map(x => `- ${x.name}: ${x.buy}${x.flag ? ` (${x.note})` : ""}`).join("\n") + "\n"; }
    const p = gl.pantry.filter(x => !chk[x.key]); if (p.length) t += "\nPANTRY, CHECK YOU HAVE\n" + p.map(x => `- ${x.name}${x.flag ? ` (${x.note})` : ""}`).join("\n") + "\n";
    const pr = gl.groups.flatMap(g => g.rows).filter(x => !chk[x.key] && x.cost != null), es = pr.filter(x => x.est).length;
    if (pr.length) t += `\n${es ? "About " : ""}${K.fmtMoney(pr.reduce((a, x) => a + x.cost, 0))} to buy${es ? `, with ${es} of ${pr.length} prices estimated` : ""}${p.length ? ", pantry staples not counted" : ""}.\n`;
    return t;
  }
  function setupCard() {
    if (!on()) return `<div class="sec"><div class="row"><div class="g"><h2>Meal planning</h2><p class="mut">Weekly meal plan, recipes and a grocery list built around your calorie and protein targets.</p></div><button class="btn q" data-a="open" data-k="msetup">Turn on</button></div></div>`;
    const S0 = S(), T = K.targetsOf(S0);
    return `<div class="sec"><div class="row"><div class="g"><h2>Meal numbers</h2><p class="mut">Training days ${fi(T.train)} cal, rest days ${fi(T.rest)} cal, ${T.protein} g protein.${T.toGo > 0 ? ` About ${T.weeks} weeks to ${S0.goal} lb at ${S0.pace} lb a week.` : ""}</p></div><button class="btn q" data-a="open" data-k="msetup">Edit</button></div>${T.floored ? `<p class="sm" style="margin-top:10px">Your target is held at ${fi(T.floor)} cal, the lowest this app will plan. A slower pace would be easier to keep up.</p>` : ""}${T.fast ? `<p class="sm" style="margin-top:10px">That pace is more than 1% of your body weight a week. Consider a slower pace, and check with your doctor before keeping it up.</p>` : ""}</div>`;
  }

  /* ----- sheets ----- */
  const stats = (m, s) => `<div class="stat s4">${[[fi(m.k * s), "cal"], [Math.round(m.p * s), "g protein"], [Math.round(m.c * s), "g carbs"], [Math.round(m.f * s), "g fat"]].map(([a, b]) => `<div><b>${a}</b><span class="sm mut">${b}</span></div>`).join("")}</div>`;
  function recipe(m, size, n) {
    const shared = m.type === "d" || K.hasTag(m, "kid"), mult = shared ? size + (n - 1) : size * n, nl = shared ? "Serves " + n : n + " " + (m.type === "l" ? "lunch" + (n > 1 ? "es" : "") : "serving" + (n > 1 ? "s" : ""));
    return stats(m, size) + `<p class="sm mut" style="margin-top:10px">Per portion${size !== 1 ? " at " + K.fmtQty(size) + " × the base recipe" : ""}. ${esc(meta(m))}</p>
    <div class="row" style="margin-top:20px"><h3 class="g">Ingredients</h3><span class="stp"><button type="button" data-a="mn" data-n="-1" aria-label="Fewer">−</button><output class="sm">${nl}</output><button type="button" data-a="mn" data-n="1" aria-label="More">+</button></span></div>
    <ul class="ings">${m.ing.map(x => { const g = K.ING[x[0]], fl = /^(Check label|Pea or soy)/.test(g.note); return `<li>${esc(K.ingLine(x[0], x[1] * mult))}${fl ? `<small class="fl">${esc(g.note)}</small>` : ""}</li>`; }).join("")}</ul>
    <h3 style="margin-top:20px">Method</h3><ol class="steps">${m.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>${m.tip ? `<p class="note" style="margin:14px 0 0">${esc(m.tip)}</p>` : ""}
    ${K.hasTag(m, "kid") ? `<p class="note" style="margin:14px 0 0">Dairy-free, with no eggs or meat. Uses wheat, soy, fruit or maple syrup.</p>` : ""}${K.hasTag(m, "gf") ? `<p class="note" style="margin:14px 0 0">Made without gluten, soy, honey, fruit, added sugar, onion or garlic. Buy plain fish and single-ingredient spices, and read every label. Lemon or lime is added at the table.</p>` : ""}${K.hasTag(m, "nofish") ? `<p class="note" style="margin:14px 0 0">No fish or shellfish. Also made without gluten, soy, honey, fruit, added sugar, onion or garlic. Buy plain canned beans and single-ingredient spices, and read every label. Lemon or lime is added at the table.</p>` : ""}`;
  }
  const gone = t => head(t) + '<p class="mut" style="margin-top:12px">This meal is no longer in the plan.</p>';
  const dlg = {
    meal(x) {
      const { d, slot, i } = at(x), v = on() && view(d), it = v && itemAt(v.plan, slot, i), S0 = S(), ds = `data-x="${esc(x)}"`; if (!it) return gone("Meal");
      if (it.id === "home") {
        const info = K.itemInfo(it, S0), room = Math.max(0, v.target - (v.tot.k - info.k));
        return head("Home dinner", "Dinner · " + nice(d)) + `<p style="margin-top:14px">Not your night to cook. There is room for about ${fi(room)} cal.</p><h3 style="margin-top:18px">How big was the plate?</h3><div class="chips">${["light", "typical", "hearty"].map(l => `<button class="chip" data-a="mhome" ${ds} data-v="${l}" aria-pressed="${(it.lvl || "typical") === l}">${K.HOME_LEVELS[l][2]}</button>`).join("")}</div><p class="sm mut" style="margin-top:10px">Counts as ${fi(info.k)} cal and ${info.p} g protein. You can change the estimate in Setup.</p><div class="form"><button class="btn" data-a="open" data-k="mpick" ${ds}>I'm cooking: choose a dinner</button><button class="btn q" data-a="mrm" ${ds}>Remove from this day</button></div>`;
      }
      if (it.id === "own") { const info = K.itemInfo(it, S0); return head(info.name, SLOT[slot] + " · " + nice(d)) + `<p style="margin-top:14px">${fi(info.k)} cal and ${info.p} g protein. Your own entry.</p><div class="form"><button class="btn" data-a="open" data-k="mown" ${ds}>Edit</button><button class="btn q" data-a="open" data-k="mpick" ${ds}>Swap for something else</button><button class="btn q" data-a="mrm" ${ds}>Remove ${slot === "s" ? "this snack" : "from this day"}</button></div>`; }
      const m = K.MEALS[it.id], size = it.s || 1; if (!m) return gone("Meal"); if (dk !== x) { dk = x; sn = K.tableOf(m, S0); }
      return head(m.name, SLOT[slot] + " · " + nice(d)) + recipe(m, size, sn) + `<h3 style="margin-top:20px">Your portion</h3><div class="chips">${[0.75, 1, 1.25, 1.5].map(s => `<button class="chip" data-a="msize" ${ds} data-v="${s}" aria-pressed="${s === size}">${K.fmtQty(s)} ×</button>`).join("")}</div>
      <div class="form"><button class="btn" data-a="open" data-k="mpick" ${ds}>Swap for something else</button><button class="btn q" data-a="mrm" ${ds}>Remove ${slot === "s" ? "this snack" : "from this day"}</button>${slot === "d" ? `<button class="btn q" data-a="mchoose" ${ds} data-id="home">Not cooking: home dinner</button>` : ""}</div>`;
    },
    mpick(x) {
      const { d, slot, i } = at(x); if (!on() || !SLOT[slot]) return gone("Choose a meal");
      const v = view(d), S0 = S(), cur = slot === "s" ? (i >= 0 ? v.plan.sn[i] : null) : v.plan[slot], curK = cur ? K.itemInfo(cur, S0).k : Math.max(120, v.target - v.tot.k), b = slot === "l" ? batchAt(d) : null, ds = `data-x="${esc(x)}"`;
      const all = K.mealsOf(slot), list = cur || slot === "s" ? all.slice().sort((a, z) => (cur && a.id === cur.id ? -1 : cur && z.id === cur.id ? 1 : Math.abs(a.k - curK) - Math.abs(z.k - curK))) : all;
      const li = (m, grp) => `<button class="li pk" data-a="mchoose" ${ds} data-id="${m.id}"><span class="g"><b>${esc(m.name)}${cur?.id === m.id ? " (now)" : ""}</b><span class="sm mut" style="display:block">${esc(grp ? meta(m).replace(" · no fish", "") : meta(m).replace(/^favorite · /, ""))}</span></span><span class="kp"><b>${m.k}</b> cal<br>${m.p} g</span></button>`;
      const nof = list.filter(m => K.hasTag(m, "nofish")), fav = list.filter(m => K.hasTag(m, "fav") && !nof.includes(m)), rest = list.filter(m => !K.hasTag(m, "fav") && !nof.includes(m)), own = mine(), kind = slot === "s" ? "snacks" : SLOT[slot].toLowerCase() + "s";
      return head(i < 0 ? "Add a snack" : "Choose " + (slot === "s" ? "a snack" : SLOT[slot].toLowerCase()), nice(d)) + (b && b.days.length > 1 ? `<div class="chips"><button class="chip" data-a="mall" aria-pressed="${pall}">Change all ${b.days.length} days, ${span(b.days)}</button></div>` : "") +
        `<button class="li pk" data-a="open" data-k="mown" ${ds}><span class="g"><b>Something of your own</b><span class="sm mut" style="display:block">Type its name, calories and protein.</span></span><span class="kp"><b>+</b></span></button>` +
        (slot === "d" ? `<button class="li pk" data-a="mchoose" ${ds} data-id="home"><span class="g"><b>Home dinner${cur?.id === "home" ? " (now)" : ""}</b><span class="sm mut" style="display:block">Someone else cooks. The app holds an estimate.</span></span><span class="kp"><b>${fi(S0.homeK)}</b> cal<br>${S0.homeP} g</span></button>` : "") +
        own.map((o, j) => `<button class="li pk" data-a="mchoose" ${ds} data-id="own" data-j="${j}"><span class="g"><b>${esc(o.n)}</b><span class="sm mut" style="display:block">Your own, used before</span></span><span class="kp"><b>${fi(o.k)}</b> cal<br>${o.p} g</span></button>`).join("") +
        (fav.length ? `<h3 class="pkh">Your favorites</h3>` + fav.map(m => li(m)).join("") : "") + (nof.length ? `<h3 class="pkh">Without fish</h3>` + nof.map(m => li(m, 1)).join("") : "") + (rest.length ? `<h3 class="pkh">${fav.length || nof.length ? "More " + kind : "All " + kind}</h3>` + rest.map(m => li(m)).join("") : "");
    },
    mown(x) {
      const { d, slot, i } = at(x); if (!on() || !SLOT[slot]) return gone("Something of your own");
      const cur = itemAt(planOf(d), slot, i), o = cur?.id === "own" ? cur : null;
      return head(o ? "Edit your entry" : "Something of your own", SLOT[slot] + " · " + nice(d)) + `<form class="form" id="fown" data-x="${esc(x)}"><label>What is it<input id="o-n" maxlength="60" required autocomplete="off" placeholder="Bagel with peanut butter" value="${esc(o?.n || "")}"></label><div class="f2"><label>Calories<input id="o-k" type="number" inputmode="numeric" min="0" max="5000" required value="${o ? +o.k || 0 : ""}"></label><label>Protein, g<input id="o-p" type="number" inputmode="numeric" min="0" max="400" value="${o ? +o.p || 0 : 0}"></label></div><p class="sm mut">The numbers on the pack, or a rough guess, are fine. It goes on your plan, and you tick it when you eat it.</p><button class="btn">Save</button></form>`;
    },
    recipe(id) {
      const m = K.MEALS[id]; if (!m) return gone("Recipe"); if (dk !== "r" + id) { dk = "r" + id; sn = K.tableOf(m, S()); }
      return head(m.name, SLOT[m.type]) + recipe(m, 1, sn) + (on() && !m.off ? `<h3 style="margin-top:20px">Add to a day</h3><div class="chips">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = E.add(c.T, i); return `<button class="chip" data-a="madd" data-d="${d}" data-id="${m.id}">${i === 0 ? "Today" : i === 1 ? "Tomorrow" : D[E.dow(d)] + " " + +d.slice(8)}</button>`; }).join("")}</div><p class="sm mut" style="margin-top:10px">${m.type === "s" ? "Adds it as an extra snack." : "Replaces that day's " + SLOT[m.type].toLowerCase() + "."}</p>` : "");
    },
    mquick(d) { return head("Log something else", nice(d)) + `<form class="form" id="fquick" data-d="${esc(d)}"><label>What was it<input id="q-n" maxlength="60" required autocomplete="off" placeholder="Restaurant burrito"></label><div class="f2"><label>Calories<input id="q-k" type="number" inputmode="numeric" min="0" max="5000" required></label><label>Protein, g<input id="q-p" type="number" inputmode="numeric" min="0" max="400" value="0"></label></div><p class="sm mut">A rough guess is fine. It counts toward the day right away.</p><button class="btn">Add</button></form>`; },
    prices() {
      const gl = K.groceryList(week(mw), planOf, S(), Store.docs.prices);
      if (!gl.groups.length) return head("Prices", "This week's list") + `<p class="mut" style="margin-top:14px">Nothing to buy yet. Pick meals for this week and the list builds itself.</p>`;
      const row = r => { const e = K.PRICE_EST[r.key]; return `<label class="prw"><span class="g">${esc(r.name)}<small>${esc(r.per)}${r.est ? "" : r.on ? " · typed " + esc(nice(r.on).slice(5)) : " · your price"}</small></span><span class="pin"><i>$</i><input data-k="${r.key}" inputmode="decimal" autocomplete="off" maxlength="8" value="${r.est ? "" : r.price.toFixed(2)}" placeholder="${e ? e.toFixed(2) : ""}" aria-label="Price of ${esc(r.name)}, ${esc(r.per)}"></span></label>`; };
      return head("Prices", "For the items on this week's list") + `<form class="form" id="fprices"><p class="sm mut">Type what you pay at your store, from the shelf tag or your receipt. A box left empty uses the estimate shown in it.</p><div class="prl">${gl.groups.map(g => `<h3>${esc(g.sec)}</h3>` + g.rows.map(row).join("")).join("")}</div><p class="err sm" style="color:var(--bad)" role="alert"></p><button class="btn">Save prices</button></form>`;
    },
    msetup() {
      const s = S(), ws = c.weights(), tw = ws.length ? E.trend(ws).pop()[2] : 0, n = (id, l, v, a) => `<label>${l}<input id="${id}" type="number" inputmode="decimal" required value="${v}" ${a}></label>`, days = (p, on) => `<div class="dys">${D.map((x, i) => `<label><input type="checkbox" id="${p}${i}" ${on.includes(i) ? "checked" : ""}><span>${x}</span></label>`).join("")}</div>`;
      return head("Meal numbers", "These set your calorie and protein targets.") + `<form class="form" id="fmsetup"><div class="f2"><label>Sex<select id="ms-sex"><option value="male" ${s.sex === "male" ? "selected" : ""}>Male</option><option value="female" ${s.sex === "female" ? "selected" : ""}>Female</option></select></label>${n("ms-age", "Age", s.age, 'min="14" max="100" step="1"')}</div>
      <div class="f2">${n("ms-ft", "Height, ft", s.hFt, 'min="3" max="7" step="1"')}${n("ms-in", "and inches", s.hIn, 'min="0" max="11" step="1"')}</div>
      <div class="f2">${n("ms-w", "Weight now, lb", s.weight, 'min="70" max="600" step="0.1"')}${n("ms-g", "Goal weight, lb", s.goal, 'min="70" max="600" step="0.1"')}</div>
      ${tw && Math.abs(tw - s.weight) >= 0.5 ? `<p class="sm mut" style="margin-top:-8px">Your trend weight on the Body tab is ${tw.toFixed(1)} lb. <button type="button" class="lnk" data-a="mtw" data-v="${tw.toFixed(1)}">Use it</button></p>` : ""}
      <label>How active you are<select id="ms-act">${K.ACTIVITY.map((a, i) => `<option value="${i}" ${s.activity === i ? "selected" : ""}>${a[0]}</option>`).join("")}</select></label>
      <div class="f2"><label>Pace<select id="ms-pace">${[0.5, 1, 1.5, 2].map(p => `<option value="${p}" ${s.pace === p ? "selected" : ""}>${p} lb a week</option>`).join("")}</select></label>${n("ms-bump", "Extra on training days, cal", s.bump, 'min="0" max="600" step="10"')}</div>
      ${n("ms-ppl", "Protein, g per lb of goal weight", s.proteinPerLb, 'min="0.5" max="1.2" step="0.05"')}
      <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:650;font-size:15px;padding:0;margin-bottom:6px">Usual training days</legend>${days("ms-t", s.trainDays)}</fieldset>
      <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:650;font-size:15px;padding:0;margin-bottom:6px">Days you need a packed lunch</legend>${days("ms-l", s.lunchDays)}</fieldset>
      <fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:650;font-size:15px;padding:0;margin-bottom:6px">Nights you cook dinner</legend>${days("ms-c", s.cookDays)}</fieldset>
      <div class="f2">${n("ms-people", "People at dinner", s.people, 'min="1" max="10" step="1"')}${n("ms-brunch", "At weekend breakfast", s.brunch, 'min="1" max="10" step="1"')}</div>
      <div class="f2">${n("ms-hk", "Home dinner, cal", s.homeK, 'min="200" max="2000" step="10"')}${n("ms-hp", "Home dinner, g protein", s.homeP, 'min="0" max="150" step="1"')}</div>
      <label class="pick" style="border:0;padding:0"><input type="checkbox" id="ms-kid" ${s.kidWeekend ? "checked" : ""}><span><b>Family breakfasts on weekends</b><span class="mut sm">Saturday and Sunday breakfasts come from the kid-friendly recipes.</span></span></label>
      <button class="btn">Save</button></form>`;
    }
  };

  /* ----- actions ----- */
  const act = {
    eat(b) {
      const { d, slot, i } = at(b.dataset.x); let nowDone = false, it;
      withPlan(d, p => { it = itemAt(p, slot, i); if (!it) return; if (it.done) delete it.done; else it.done = nowDone = true; });
      const h = nowDone && slot === "d" && K.MEALS[it.id] && d <= c.T && c.H.find(x => /cook/i.test(x.name) && /dinner/i.test(x.name) && E.live(x, d) && c.log(d)?.[x.id] !== 1);
      if (h) { c.setDay(d, { h: { [h.id]: 1 } }); toast(`Eaten, and ${h.name} is ticked`); }
    },
    mtrain(b) { const d = b.dataset.d, v = b.dataset.v === "1"; editDay(d, x => { x.tr = v; }); toast(`${nice(d)} is now a ${v ? "training" : "rest"} day`); },
    mfit(b) { const d = b.dataset.d, was = planOf(d).sn.length, n = fit(d, clone(planOf(d)), trOf(d)).sn.length - was; if (!n) return toast("No snack fits the gap. Add one yourself below."); withPlan(d, p => fit(d, p, trOf(d))); toast((n > 1 ? n + " snacks added" : "Snack added") + ". Swap or remove any you don't want."); },
    mfill(b) { fill([b.dataset.d]); }, mfillw() { fill(week(mw)); },
    mcarry() {
      const m = mw, was = clone(wk(m)), out = {}; for (const d of week(m)) if (d >= c.T) { const p = carry(d); if (p) out[d] = p; }
      const n = Object.keys(out).length; if (!n) return toast("Nothing to copy from the week before");
      saveWeek(m, w => { for (const d in out) (w.days[d] ||= {}).plan = out[d]; });
      toast(`Copied ${n > 1 ? n + " days" : "1 day"} from the week before`, () => Store.push(["set", "w-" + m, { ...was, days: was.days || {} }]));
    },
    mwk0() { mw = E.monday(c.T); early = false; c.paint(); }, mearly() { early = !early; c.paint(); },
    msize(b) { const { d, slot, i } = at(b.dataset.x); withPlan(d, p => { const it = itemAt(p, slot, i); if (it) it.s = +b.dataset.v; }); c.redraw(); },
    mhome(b) { const { d } = at(b.dataset.x); withPlan(d, p => { p.d = { id: "home", lvl: b.dataset.v, ...(p.d?.done ? { done: true } : {}) }; }); c.redraw(); },
    mrm(b) { const { d, slot, i } = at(b.dataset.x), mon = E.monday(d), was = clone(wk(mon)); if (!itemAt(planOf(d), slot, i)) return close(); withPlan(d, p => { if (slot === "s") p.sn.splice(i, 1); else delete p[slot]; }); close(); toast(slot === "s" ? "Snack removed" : SLOT[slot] + " removed", () => Store.push(["set", "w-" + mon, was])); },
    mchoose(b) {
      const { d, slot, i } = at(b.dataset.x), id = b.dataset.id, days = slot === "l" && pall ? batchAt(d)?.days || [d] : [d], own = id === "own" ? mine()[+b.dataset.j] : null;
      if (!SLOT[slot] || (id === "own" ? !own : id !== "home" && (!K.MEALS[id] || K.MEALS[id].off || K.MEALS[id].type !== slot)) || (id === "home" && slot !== "d")) return;
      const had = !!itemAt(planOf(d), slot, i);
      for (const x of days) withPlan(x, p => { const old = itemAt(p, slot, i); put(p, slot, i, id === "home" ? { id, lvl: "typical" } : own ? { id, n: own.n, k: own.k, p: own.p } : { id, s: slot !== "s" && old && K.MEALS[old.id] && old.s ? old.s : 1 }); });
      pall = false; close(); toast(i < 0 ? "Snack added" : days.length > 1 ? `Lunch changed for ${span(days)}` : SLOT[slot] + (had ? " changed" : " picked"));
    },
    mall() { pall = !pall; c.redraw(); },
    mn(b) { sn = Math.max(1, Math.min(12, sn + +b.dataset.n)); c.redraw(); },
    madd(b) { const { d, id } = b.dataset, m = K.MEALS[id]; if (!m || m.off) return; withPlan(d, p => { if (m.type === "s") (p.sn ||= []).push({ id, s: 1 }); else p[m.type] = { id, s: 1 }; }); close(); toast(`Added to ${nice(d)}`); },
    mdelx(b) { const { d, i } = b.dataset; editDay(d, x => { (x.extra || []).splice(+i, 1); }); },
    mseg(b) { mv = b.dataset.v; c.paint(); }, mfilt(b) { mf = b.dataset.v; c.paint(); },
    mwk(b) { mw = E.add(mw, +b.dataset.n); c.paint(); },
    mshop(b) { const k = b.dataset.k; saveWeek(mw, w => { w.chk ||= {}; if (w.chk[k]) delete w.chk[k]; else w.chk[k] = 1; }); },
    mclear() { const was = wk(mw).chk || {}; saveWeek(mw, w => { w.chk = {}; }); toast("All unticked", () => saveWeek(mw, w => { w.chk = was; })); },
    mcopy() { copy(shopText(), "Grocery list copied. Paste it into Notes or a message."); },
    mtw(b) { $("#ms-w").value = b.dataset.v; }
  };
  const sub = {
    fquick(f) { const n = $("#q-n").value.trim(), d = f.dataset.d; if (!n) return; editDay(d, x => { (x.extra ||= []).push({ n, k: Math.round(num("#q-k", 0, 5000)), p: Math.round(num("#q-p", 0, 400)) }); }); close(); toast("Added to " + nice(d)); },
    fown(f) {
      const { d, slot, i } = at(f.dataset.x), n = $("#o-n").value.trim(); if (!n || !SLOT[slot]) return;
      const it = { id: "own", n, k: Math.round(num("#o-k", 0, 5000)), p: Math.round(num("#o-p", 0, 400)) }, had = !!itemAt(planOf(d), slot, i);
      withPlan(d, p => { const old = itemAt(p, slot, i); if (old?.id === "own" && old.done) it.done = true; put(p, slot, i, it); });
      close(); toast(i < 0 ? "Snack added" : SLOT[slot] + (had ? " changed" : " picked"));
    },
    fprices(f) {
      const P = Store.docs.prices || {}, p = {}, d = {}, was = {}, wasD = {}; let n = 0;
      for (const i of f.querySelectorAll("input[data-k]")) {
        i.removeAttribute("aria-invalid"); const k = i.dataset.k, t = i.value.trim().replace(/^\$\s*/, ""), old = K.priceOf(k, P), cur = old.est ? null : old.v; let v = null;
        if (t) { if (!/^(\d{1,3}(\.\d{0,2})?|\.\d{1,2})$/.test(t) || !(+t > 0)) { i.setAttribute("aria-invalid", "true"); return c.err(`The price for ${K.ING[k].name} doesn't read as an amount. Type it like 3.99.`); } v = Math.round(+t * 100) / 100; }
        if (v !== cur) { p[k] = v; d[k] = v == null ? null : c.T; was[k] = cur; wasD[k] = cur == null ? null : old.on || null; n++; }
      }
      if (!n) { close(); return toast("No prices changed"); }
      Store.push(["merge", "prices", { p, d }]); close();
      toast(n === 1 ? "1 price saved" : n + " prices saved", () => Store.push(["merge", "prices", { p: was, d: wasD }]));
    },
    fmsetup() {
      const pick = p => D.map((_, i) => i).filter(i => $("#" + p + i).checked), was = Store.docs.food;
      Store.push(["set", "food", { example: false, sex: $("#ms-sex").value === "female" ? "female" : "male", age: Math.round(num("#ms-age", 14, 100)), hFt: Math.round(num("#ms-ft", 3, 7)), hIn: Math.round(num("#ms-in", 0, 11)), weight: num("#ms-w", 70, 600), goal: num("#ms-g", 70, 600), activity: Math.round(num("#ms-act", 0, 4)), pace: num("#ms-pace", 0.5, 2), bump: Math.round(num("#ms-bump", 0, 600)), proteinPerLb: num("#ms-ppl", 0.5, 1.2), trainDays: pick("ms-t"), lunchDays: pick("ms-l"), cookDays: pick("ms-c"), people: Math.round(num("#ms-people", 1, 10)), brunch: Math.round(num("#ms-brunch", 1, 10)), homeK: Math.round(num("#ms-hk", 200, 2000)), homeP: Math.round(num("#ms-hp", 0, 150)), kidWeekend: $("#ms-kid").checked }]);
      close(); toast(was ? "Meal numbers saved" : "Meal planning is on. Pick your meals in the Meals tab.");
    }
  };
  return { on, fuel, rows, adds, prep, tab, setupCard, dlg, act, sub, sum(d) { if (!on()) return null; const v = view(d); return { k: v.tot.ek, target: v.target }; }, home() { mw = planWeek(); early = false; }, get state() { return { mv, mw, mf }; }, set state(s) { if (s) { if (["week", "recipes", "shop"].includes(s.mv)) mv = s.mv; if (/^\d{4}-\d\d-\d\d$/.test(s.mw || "")) mw = s.mw; if (SLOT[s.mf]) mf = s.mf; } } };
};
