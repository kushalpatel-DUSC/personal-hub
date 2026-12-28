/* Stretching: a morning and an evening routine, with a picture of every pose.
   The pictures are drawn here from joint angles, so every one shows the same simple figure and no image files are needed.
   Angles are screen directions in degrees: 0 points right, 90 down, -90 up, 180 left. A pair [angle, scale] shortens a limb that points toward the viewer. */
const Pose = (() => {
  const LEN = { torso: 21, neck: 7.4, head: 4.7, ua: 11.5, fa: 11, th: 16, sh: 16, ft: 5.5 }, GROUND = 86;
  const dir = (a, l = 1) => [Math.cos(a * Math.PI / 180) * l, Math.sin(a * Math.PI / 180) * l], add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const n1 = n => String(Math.round(n * 10) / 10), pt = p => n1(p[0]) + " " + n1(p[1]);
  const chain = (from, segs, lens) => { const ps = [from]; segs.forEach((s, i) => { if (s == null) return; const [a, k] = Array.isArray(s) ? s : [s, 1]; ps.push(add(ps[ps.length - 1], dir(a, lens[i] * k))); }); return ps; };
  const line = ps => "M" + ps.map(pt).join("L");
  // One figure: s.hip is the middle of the pelvis, s.t the direction of the spine, s.tb how far the back rounds, s.hd where the head points.
  // sw and hw spread the shoulders and hips apart for a view from the front or from above. N is the near (or right-hand) limb, F the far one.
  function figure(s) {
    const t = s.t ?? -90, tl = LEN.torso * (s.tl || 1), side = dir(t + 90), wide = s.sw ? 10.5 : 5.6, cap = s.sw ? 4.5 : 1.5;
    const top = add(s.hip, dir(t, tl)), mid = add(add(s.hip, dir(t, tl / 2)), [side[0] * (s.tb || 0) * 2, side[1] * (s.tb || 0) * 2]);
    const sh = add(add(s.hip, dir(t, tl - 2.2)), [side[0] * (s.tb || 0) * .35, side[1] * (s.tb || 0) * .35]), off = (p, k) => add(p, [side[0] * k, side[1] * k]);
    const far = s.sw ? "n" : "f", arm = a => [LEN.ua, LEN.fa], leg = [LEN.th, LEN.sh, LEN.ft];
    const part = { T: { d: `M${pt(add(s.hip, dir(t, cap - 1.5)))}Q${pt(mid)} ${pt(add(s.hip, dir(t, tl - cap)))}`, w: wide, c: "n" }, H: { head: add(top, dir(s.hd ?? t, LEN.neck)), c: "n" } };
    if (s.aN) part.aN = { d: line(chain(off(sh, s.sw || 0), s.aN, arm())), w: 3.4, c: "n" };
    if (s.aF) part.aF = { d: line(chain(off(sh, -(s.sw || 0)), s.aF, arm())), w: 3.4, c: far };
    if (s.lN) part.lN = { d: line(chain(off(s.hip, s.hw || 0), s.lN, leg)), w: 3.9, c: "n" };
    if (s.lF) part.lF = { d: line(chain(off(s.hip, -(s.hw || 0)), s.lF, leg)), w: 3.9, c: far };
    return (s.order || (s.sw ? "lF lN T H aF aN" : "aF lF T H lN aN")).split(" ").map(k => { const p = part[k]; if (!p) return "";
      return p.head ? `<circle class="h" cx="${n1(p.head[0])}" cy="${n1(p.head[1])}" r="${LEN.head + 1.1}"/><circle class="k" cx="${n1(p.head[0])}" cy="${n1(p.head[1])}" r="${LEN.head}"/>` : `<path class="h" d="${p.d}" stroke-width="${p.w + 2.2}"/><path class="${p.c}" d="${p.d}" stroke-width="${p.w}"/>`; }).join("");
  }
  // A curved arrow in the accent color, for poses that move.
  const arrow = ([a, c, b, both]) => { const head = (p, q) => { const an = Math.atan2(p[1] - q[1], p[0] - q[0]) * 180 / Math.PI; return `M${pt(add(p, dir(an + 150, 3.2)))}L${pt(p)}L${pt(add(p, dir(an - 150, 3.2)))}`; }; return `<path class="ar" d="M${pt(a)}Q${pt(c)} ${pt(b)}${head(b, c)}${both ? head(a, c) : ""}"/>`; };
  const P = {
    reach: { hip: [60, 51.5], sw: 6.4, hw: 4, hd: -90, aN: [-78, -128], aF: [-102, -52], lN: [89, 90, [0, .7]], lF: [91, 90, [180, .7]] },
    side: { hip: [61, 51.5], sw: 6.4, hw: 4, t: -100, tb: 1.5, hd: -110, aN: [-97, -153], aF: [98, 94], lN: [89, 90, [0, .7]], lF: [91, 90, [180, .7]], arrows: [[[73, 21], [69, 9], [57, 8]]] },
    neck: { hip: [60, 51.5], sw: 6.4, hw: 4, hd: -47, aN: [85, 88], aF: [97, 93], lN: [89, 90, [0, .7]], lF: [91, 90, [180, .7]], arrows: [[[58, 15], [67, 11], [73.5, 19]]] },
    chest: { hip: [58, 51.5], t: -87, tb: 1.2, hd: -99, aN: [127, 126], aF: [133, 131], lN: [90, 90, 0], lF: [94, 89, 0], arrows: [[[68, 45], [71.5, 39], [68, 33]]] },
    fold: { hip: [53, 52], t: 46, tb: -2.4, hd: 82, aN: [84, [58, .8]], aF: [90, [64, .8]], lN: [79, 91, 0], lF: [83, 89, 0] },
    catcow: { hip: [48, 67.5], t: -13, tb: -3, hd: 60, aN: [90, 90], aF: [86, 90], lN: [90, 180, 180], lF: [94, 180, 180], alt: { tb: 2.4, hd: -35 }, arrows: [[[57, 55], [55, 50], [57, 45], 1]] },
    dog: { hip: [52, 54.5], t: 43.6, hd: 60, aN: [43.6, 43.6], aF: [47, 41], lN: [115, 115, 0], lF: [100, 133, 28] },
    lunge: { hip: [58, 71.6], t: -88, hd: -90, aN: [70, 20], aF: [64, 16], lN: [-15, 90, 0], lF: [135, 178, 180] },
    child: { hip: [46, 76], t: 6, tb: -3, hd: 16, aN: [-14, 48], aF: [-20, 50], lN: [29, 180, 180], lF: [25, 180, 180] },
    sitfold: { hip: [42, 80.5], t: -52, tb: -2.4, hd: -24, aN: [42, 24], aF: [36, 20], lN: [-7, 9, -82], lF: [-10, 11, -84] },
    butterfly: { hip: [60, 76.5], tl: .88, sw: 6.4, hw: 4.5, hd: -90, aN: [78, 124], aF: [102, 56], lN: [[18, .82], 171, [180, .3]], lF: [[162, .82], 9, [0, .3]], order: "T H lF lN aF aN" },
    four: { hip: [66, 81.8], t: 180, hd: 187, aN: [[4, .9], [-110, .5]], lF: [-58, 66, 0], lN: [[-100, .7], [-24, .61], [-65, .6]], order: "lF T H aN lN" },
    knees: { hip: [66, 81.8], t: 180, hd: 187, aN: [-52, -36], aF: [-58, -40], lN: [-126, -6, -75], lF: [-120, -10, -78] },
    twist: { hip: [62, 50], t: 180, sw: 6.4, hw: 2, hd: 180, aN: [-92, -86], aF: [92, 86], lN: [66, -4, 0], lF: [58, -2, 0], mat: [25, 35, 72, 30], ground: 0, top: 12, order: "T H aF aN lF lN" },
    wall: { hip: [80, 81.8], t: 180, hd: 187, aN: [[4, .9], [-110, .5]], lN: [-89, -89, 180], lF: [-86, -87, 180], wall: 85.4 }
  };
  // The part of the drawing each picture shows: left edge, width, and how far up the picture the floor sits (pictures are square; low poses get more room below them).
  const VB = { reach: [16, 88], side: [14, 88], neck: [20, 80], chest: [18, 80], fold: [22, 76, .12], catcow: [14, 76, .2], dog: [18, 84, .17], lunge: [14, 76, .1], child: [24, 76, .3], sitfold: [20, 76, .24], butterfly: [22, 76, .2], four: [22, 76, .3], knees: [18.5, 72, .3], twist: [22.5, 76], wall: [31, 72, .2] };
  // flip mirrors the picture, for the second side of a pose done on each side.
  function svg(key, label, flip) {
    const s = P[key]; if (!s) return ""; const [x, w, up = .07] = VB[key], y = s.top ?? GROUND - (1 - up) * w;
    return `<svg class="pz" viewBox="${x} ${n1(y)} ${w} ${w}" role="img" aria-label="${label || ""}"><g${flip ? ` transform="translate(${n1(2 * x + w)}) scale(-1 1)"` : ""}>` +
      (s.mat ? `<rect class="pm" x="${s.mat[0]}" y="${s.mat[1]}" width="${s.mat[2]}" height="${s.mat[3]}" rx="4"/>` : "") +
      (s.ground === 0 ? "" : `<path class="pg" d="M${n1(x + 5)} ${GROUND + .4}H${n1(x + w - 5)}"/>`) + (s.wall ? `<path class="pw" d="M${s.wall} ${n1(y + 8)}V${GROUND + .4}"/>` : "") +
      (s.alt ? `<g class="gh">${figure({ ...s, ...s.alt })}</g>` : "") + figure(s) + (s.arrows || []).map(arrow).join("") + "</g></svg>";
  }
  return { svg, keys: Object.keys(P) };
})();

/* The two routines, the sheet that lists their poses, and the guided run-through.
   A pose is [picture, name, seconds, done on each side, how to do it]. Nothing is saved except the tick on the habit. */
const Stretch = c => {
  const { $, esc, ic, head, E } = c, READY = 5;
  const R = {
    am: { name: "Morning stretch", short: "Morning", why: "Wakes up your back, hips and shoulders.", poses: [
      ["reach", "Overhead reach", 30, 0, "Stand tall, lace your fingers and press your palms toward the ceiling. Take slow, deep breaths."],
      ["side", "Side bend", 20, 1, "Reach one arm up and over, and lean away from it. Keep both feet flat and your hips still."],
      ["neck", "Neck stretch", 20, 1, "Let one ear drop toward your shoulder. Keep both shoulders low and relaxed."],
      ["chest", "Chest opener", 30, 0, "Clasp your hands behind your back, straighten your arms and lift your chest."],
      ["fold", "Forward fold", 40, 0, "Bend your knees a little and let your head and arms hang. Come back up slowly."],
      ["catcow", "Cat-cow", 40, 0, "On hands and knees, round your back as you breathe out, then let your belly drop as you breathe in.", "Move slowly"],
      ["dog", "Downward dog", 30, 0, "Hands and feet on the floor, hips high. Bend one knee, then the other.", "Keep moving gently"],
      ["lunge", "Low lunge", 30, 1, "Step one foot forward and lower your back knee to the floor. Ease your hips forward and keep your chest up."]] },
    pm: { name: "Evening stretch", short: "Evening", why: "Slow holds that help you wind down for sleep.", poses: [
      ["child", "Child's pose", 45, 0, "Kneel, sit back on your heels and reach your arms forward. Rest your forehead down and breathe slowly."],
      ["sitfold", "Seated forward fold", 45, 0, "Sit with your legs out in front and your knees soft. Reach toward your feet and let your back relax."],
      ["butterfly", "Butterfly", 45, 0, "Sit with the soles of your feet together and let your knees fall open. Sit tall, or lean forward a little."],
      ["four", "Figure four", 40, 1, "Lie on your back with your knees bent. Rest one ankle on the other knee and let that knee open. For more, pull both legs toward you."],
      ["knees", "Knees to chest", 30, 0, "Hug both knees in and let your lower back settle into the floor."],
      ["twist", "Lying twist", 40, 1, "Arms out wide. Let both knees fall to one side and turn your head the other way."],
      ["wall", "Legs up the wall", 90, 0, "Lie with your hips close to a wall and rest your legs up it. Breathe in for 4 counts and out for 6."]] } };
  const segs = k => R[k].poses.flatMap(p => (p[3] ? [[p, 0], [p, 1]] : [[p, -1]]));
  const total = k => segs(k).reduce((a, [p]) => a + p[2] + READY, 0), mins = k => Math.round(total(k) / 60);
  const mm = n => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"), hour = () => (new Date().getHours() + 21) % 24 + 3;
  // Which routine goes with a habit: its own steps win, then the time of day it is set for.
  const kind = h => !h || h.how || !/stretch/i.test(h.name) ? null : h.when === "am" || /morning|wak/i.test(h.name) ? "am" : h.when === "pm" || /bed|evening|night/i.test(h.name) ? "pm" : hour() < 12 ? "am" : "pm";
  const habit = id => c.H.find(h => h.id === id), live = h => h && E.live(h, c.T) && (!h.end || h.end >= c.T);
  let view = null, run = null, lock = null;
  // The habit a finished routine ticks: the one the sheet was opened from if it matches, else the first that goes with this routine.
  const link = () => { const h = habit(view?.x); return live(h) && kind(h) === view.key ? h : c.H.find(x => live(x) && kind(x) === view.key) || null; };
  const awake = async on => { try { if (!on) { const l = lock; lock = null; await l?.release(); } else if (!lock && navigator.wakeLock && !document.hidden) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); } } catch {} };

  function list(k) {
    return `<ol class="psl">${R[k].poses.map(([pk, n, s, each, how]) => `<li>${Pose.svg(pk, n)}<div><b>${esc(n)}</b> <span class="mut sm">${s} sec${each ? " each side" : ""}</span><p class="sm">${esc(how)}</p></div></li>`).join("")}</ol>`;
  }
  function sheet(x) {
    if (!view || view.x !== x) view = { x, key: R[x] ? x : kind(habit(x)) || (hour() < 12 ? "am" : "pm") };
    if (run && run.key === view.key) return run.i < 0 ? finished() : player();
    const k = view.key, r = R[k], h = link(), done = h && c.log(c.T)?.[h.id] === 1;
    return head(r.name, h?.cue || "") + `<div class="seg" role="group" aria-label="Routine">${["am", "pm"].map(v => `<button data-a="stset" data-v="${v}" aria-pressed="${v === k}">${R[v].short}</button>`).join("")}</div>
      <p style="margin-top:12px">About ${mins(k)} minutes, ${r.poses.length} poses. ${esc(r.why)}</p><div class="form" style="margin-top:14px"><button class="btn" data-a="stgo">Start the routine</button></div>` + list(k) +
      `<p class="sm mut" style="margin-top:14px">Ease into each stretch. It should feel like a gentle pull, so stop if anything hurts. Short on time? The first three poses still count.</p>` +
      (h ? `<div class="form">${done ? '<p class="mut">Already ticked today.</p>' : `<button class="btn q" data-a="gdone" data-id="${h.id}">Mark done today</button>`}</div>` : "");
  }
  function player() {
    const s = segs(run.key), [p, sd] = s[run.i], n = R[run.key].poses.indexOf(p) + 1, nx = s[run.i + 1], hold = run.phase === "hold";
    const left = Math.max(0, Math.ceil(((run.left ?? run.end - Date.now())) / 1000)), went = s.slice(0, run.i).reduce((a, [q]) => a + q[2] + READY, 0) + (hold ? READY : 0);
    return head(R[run.key].name, `Pose ${n} of ${R[run.key].poses.length}`) + `<div class="stbar"><i id="stbar" style="width:${Math.round(went / total(run.key) * 100)}%"></i></div>
      <div class="stpic">${Pose.svg(p[0], p[1], sd === 1)}</div><h2 class="stnm">${esc(p[1])}${sd >= 0 ? ` <span class="sttag">${sd ? "Other side" : "First side"}</span>` : ""}</h2><p class="stcue">${esc(p[4])}</p>
      <p class="clock stclk${hold ? "" : " rdy"}" id="stclk">${hold ? mm(left) : left}</p><p class="stph" id="stph">${run.left != null ? "Paused" : hold ? esc(p[5] || "Hold and breathe") : sd === 1 ? "Switch sides" : "Get into position"}</p>
      <div class="stctl"><button class="btn q" data-a="stprev" ${run.i ? "" : "disabled"}>Back</button><button class="btn" data-a="stpause">${run.left != null ? "Resume" : "Pause"}</button><button class="btn q" data-a="stnext">Skip</button></div>
      <p class="sm mut" style="text-align:center;margin-top:12px">${nx ? "Next: " + esc(nx[0][1]) + (nx[1] === 1 ? ", other side" : "") : "Last one"}</p>`;
  }
  function finished() {
    const h = link();
    return head(R[run.key].name, "Finished") + `<div class="stdone"><span class="chk">${c.TICK}</span><h2>Done</h2><p>About ${mins(run.key)} minutes of stretching.${h && c.log(c.T)?.[h.id] === 1 ? " " + esc(h.name) + " is ticked for today." : ""}</p></div>
      <div class="form"><button class="btn" data-a="close">Close</button><button class="btn q" data-a="stlist">See the poses again</button></div>`;
  }
  // The countdown works from the clock, so it is still right after the phone was locked for a while.
  function step(to, at) {
    const s = segs(run.key);
    if (to >= s.length) { clearInterval(run.tm); run.i = -1; awake(false); const h = link(); if (h && c.log(c.T)?.[h.id] !== 1) c.mark(h.id, c.T, 1); return; }
    run.i = Math.max(0, to); run.phase = "ready"; run.end = at + READY * 1000; run.left = null;
  }
  function tick() {
    if (!run || run.i < 0 || !$("#stclk")) return; if (run.left != null) return;
    let now = Date.now(), moved = false;
    // Back after a long gap, say the phone was put away: wait at the pose that was showing, and tick nothing.
    if (now - run.end > 120000) { run.phase = "ready"; run.left = READY * 1000; awake(false); return c.redraw(); }
    while (run.i >= 0 && now >= run.end) { const fresh = now - run.end < 1500; if (run.phase === "ready") { run.phase = "hold"; run.end += segs(run.key)[run.i][0][2] * 1000; if (fresh) c.beep(1); } else { step(run.i + 1, run.end); if (fresh) c.beep(run.i < 0 ? 3 : 2); } moved = true; }
    if (moved) return c.redraw();
    const left = Math.ceil((run.end - now) / 1000); $("#stclk").textContent = run.phase === "hold" ? mm(left) : left;
  }
  const stop = () => { if (run) { clearInterval(run.tm); run = null; awake(false); } };
  document.addEventListener("visibilitychange", () => { if (run && run.i >= 0 && !document.hidden) { awake(true); tick(); } });
  const act = {
    stset(b) { view.key = b.dataset.v; c.redraw(); },
    stgo() { stop(); c.sound(); run = { key: view.key, i: 0, phase: "ready", end: Date.now() + READY * 1000, left: null, tm: setInterval(tick, 250) }; awake(true); c.redraw(); $("#dlg").scrollTop = 0; },
    stpause() { if (!run || run.i < 0) return; if (run.left != null) { run.end = Date.now() + run.left; run.left = null; awake(true); } else { run.left = Math.max(0, run.end - Date.now()); awake(false); } c.redraw(); },
    stnext() { if (!run || run.i < 0) return; step(run.i + 1, Date.now()); if (run.i < 0) c.beep(3); c.redraw(); },
    stprev() { if (!run || run.i < 0) return; step(run.i - 1, Date.now()); c.redraw(); },
    stlist() { stop(); c.redraw(); $("#dlg").scrollTop = 0; }
  };
  // Shown on the Body tab, so both routines can be opened at any time of day.
  const card = () => `<div class="sec"><h2>Stretching</h2><p class="mut sm" style="margin-top:6px">Two short routines with a picture of every pose.</p>${["am", "pm"].map(k => `<button class="li" data-a="open" data-k="stretch" data-x="${k}"><b>${R[k].name}</b> <span class="mut">about ${mins(k)} minutes, ${R[k].poses.length} poses</span></button>`).join("")}</div>`;
  return { kind, sheet, stop, card, act, dlg: { stretch: sheet }, reset() { stop(); view = null; }, about: k => `A ${mins(k)}-minute routine with pictures is built in.`, R };
};
