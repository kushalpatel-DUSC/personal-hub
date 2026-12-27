/* Sync for the copy of the app that runs as its own site. Off until the person turns it on, on each device.
   Entries then live in a private GitHub repository in the person's own account, one JSON file per saved document, under data/.
   Each device holds a key (a fine-grained GitHub token for that one repository) in its own storage. The key is never part of this code
   and is only ever sent to api.github.com. store.js keeps a copy of everything and an outbox on the device, so the app opens and
   saves without a signal; this file trades changes with the repository when it can.
   Two devices changing the same document are combined field by field: a change is always applied to the newest copy from GitHub. */
(() => {
  const API = "https://api.github.com", REPO = "personal-hub-data", CFG = "ht-gh", SHAS = "ht-gh-shas", ASIDE = "ht-set-aside";
  const LOCAL = ["games", "pickup"];   // these come with the site itself, so they stay on the device
  const LS = { get(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
  const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) ? merge(o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) ? o[k] : {}, b[k]) : b[k]; return o; };
  const enc = o => { const u = new TextEncoder().encode(JSON.stringify(o)); let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
  const dec = b => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(String(b).replace(/\s/g, "")), ch => ch.charCodeAt(0))));
  const isDoc = n => /^[\w-]+\.json$/.test(n);
  const wait = ms => new Promise(r => setTimeout(r, Math.max(0, ms)));

  async function call(token, path, o = {}) {
    try {
      return await fetch(API + path, { method: o.method || "GET", cache: "no-store", headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token, ...(o.body ? { "Content-Type": "application/json" } : {}), ...(o.etag ? { "If-None-Match": o.etag } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined });
    } catch { throw { kind: "offline" }; }
  }
  // Why a request failed, as one word the rest of this file acts on.
  async function bad(r) {
    let m = ""; try { m = (await r.json()).message || ""; } catch {}
    return { kind: r.status === 401 ? "auth" : r.status === 403 || r.status === 429 ? (/rate limit|abuse/i.test(m) || r.headers.get("retry-after") ? "limit" : "denied") : r.status === 404 ? "gone" : "error", status: r.status };
  }
  const each = async (list, n, fn) => { let i = 0; await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) await fn(list[i++]); })); };

  /* ---------- The link to the repository, as store.js uses it ---------- */
  function open(cached) {
    const cfg = LS.get(CFG, null); if (!cfg?.token || !cfg.owner) return null;
    const base = `/repos/${cfg.owner}/${REPO}/contents/data`, subs = [], recent = {};
    let docs = { ...cached }, shas = LS.get(SHAS, {}), etag = null, pulling = null, st = "start", at = 0, checked = false, line = Promise.resolve(), wrote = 0;
    const emit = () => subs.forEach(f => f());
    const set = k => { if (k === "ok") at = Date.now(); if (st !== k) { st = k; emit(); } };
    // Fetching and saving take turns, so that a fetch never puts an older copy over one this device has just saved.
    const turn = fn => { const p = line.then(fn, fn); line = p.catch(() => {}); return p; };
    async function getFile(id) {
      const r = await call(cfg.token, `${base}/${id}.json`);
      if (r.status === 404) { delete docs[id]; delete shas[id]; return; }
      if (!r.ok) throw await bad(r);
      const j = await r.json(); docs[id] = dec(j.content); shas[id] = j.sha;
    }
    // Fetch what changed in the repository since the last look. A key GitHub has refused is not tried again until the person asks.
    function pull(force) {
      if (pulling) return pulling;
      if (st === "auth" && !force) return Promise.resolve();
      return pulling = turn(async () => {
        try {
          if (!checked || force) {   // once each time the app opens: the repository must still be there and private
            const q = await call(cfg.token, `/repos/${cfg.owner}/${REPO}`); if (!q.ok) throw await bad(q);
            if (!(await q.json()).private) throw { kind: "public" }; checked = true;
          }
          const r = await call(cfg.token, base, { etag: force ? null : etag });
          if (r.status === 304) return set("ok");
          let list = [];
          if (r.status !== 404) { if (!r.ok) throw await bad(r); list = (await r.json()).filter(f => f.type === "file" && isDoc(f.name)).map(f => [f.name.slice(0, -5), f.sha]); }
          // An emptied folder is never taken as "delete everything on this device".
          if (!list.length && Object.keys(shas).length) throw { kind: "gone" };
          etag = r.status === 404 ? null : r.headers.get("etag");
          const now = Date.now(), seen = new Set(list.map(x => x[0]));
          // A listing can lag a moment behind a save made from here: skip a file that still shows a version this device has just replaced.
          const stale = (id, sha) => (recent[id] || []).some(([s, t]) => s === sha && now - t < 120000);
          const changed = list.filter(([id, sha]) => shas[id] !== sha && !stale(id, sha)).map(x => x[0]);
          const gone = Object.keys(shas).filter(id => !seen.has(id));
          await each(changed, 5, getFile);
          for (const id of gone) { delete docs[id]; delete shas[id]; }
          if (changed.length || gone.length) emit();
          set("ok");
        } catch (e) { set(e?.kind || "error"); } finally { pulling = null; }
      });
    }
    // Save one document. make() is given the newest copy and returns what to save, or null to remove it.
    const write = (id, make) => turn(async () => {
      if (LOCAL.includes(id)) { const v = make(docs[id]); if (v === null) delete docs[id]; else docs[id] = v; return; }
      if (!/^[\w-]+$/.test(id)) throw { kind: "error" };
      if (["auth", "public", "gone"].includes(st)) throw { kind: st };
      try {
        for (let i = 0; i < 4; i++) {
          const next = make(docs[id]), old = shas[id];
          if (next === null && !old) { delete docs[id]; return; }
          await wait(wrote + 1000 - Date.now());   // GitHub asks for a second between saves
          const r = await call(cfg.token, `${base}/${id}.json`, next === null ? { method: "DELETE", body: { message: "Remove " + id, sha: old } } : { method: "PUT", body: { message: "Save " + id, content: enc(next), ...(old ? { sha: old } : {}) } });
          wrote = Date.now();
          if (r.ok) {
            const j = await r.json(); if (next === null) { delete docs[id]; delete shas[id]; } else { docs[id] = next; shas[id] = j.content.sha; }
            if (old) recent[id] = [...(recent[id] || []).filter(x => wrote - x[1] < 120000), [old, wrote]];
            return set("ok");
          }
          if (r.status === 404 && next === null) { delete docs[id]; delete shas[id]; return; }
          // Someone else saved or removed it first: take theirs and apply this change on top.
          if (r.status !== 409 && r.status !== 422 && !(r.status === 404 && old)) throw await bad(r);
          await getFile(id);
        }
        throw { kind: "error" };
      } catch (e) { set(e?.kind || "error"); throw e; }
    });
    return {
      batch: true,
      doc: id => ({ set: v => write(id, () => v), update: v => write(id, b => merge(b || {}, v)), delete: () => write(id, () => null) }),
      all: () => ({ ...docs }),
      kept: () => { if (localStorage.getItem(CFG)) LS.set(SHAS, shas); },   // not after sync was turned off here
      onSnapshot(fn) {
        subs.push(fn); pull();
        setInterval(() => { if (!document.hidden) pull(); }, 45000);
        document.addEventListener("visibilitychange", () => { if (!document.hidden) pull(); });
        addEventListener("online", () => pull());
      },
      pull, status: () => ({ st, at }), owner: cfg.owner
    };
  }

  /* ---------- Turning it on ---------- */
  const SAY = { offline: "Couldn't reach GitHub. Check the connection and try again.", auth: "GitHub did not accept that key. Copy it again and paste all of it.", limit: "GitHub is asking to slow down. Wait a minute and try again.", error: "GitHub gave an error. Try again in a minute." };
  // Checks a key and reads everything the repository holds. Throws { say } with words for the person.
  async function connect(token, tell) {
    const fail = async (r, map = {}) => { const e = r.kind ? r : await bad(r); throw { say: map[e.kind] || SAY[e.kind] || SAY.error }; };
    try {
      let r = await call(token, "/user"); if (!r.ok) await fail(r);
      const owner = (await r.json()).login, noRepo = `This key can't open a repository named ${REPO}. When you make the key, choose "Only select repositories" and pick ${REPO}.`;
      r = await call(token, `/repos/${owner}/${REPO}`); if (!r.ok) await fail(r, { gone: noRepo, denied: noRepo });
      if (!(await r.json()).private) throw { say: `Your ${REPO} repository is public. Make it private in its Settings on GitHub first, so that only you can read your entries.` };
      tell("Reading your saved entries.");
      const base = `/repos/${owner}/${REPO}/contents/data`, docs = {}, shas = {}; let list = [];
      r = await call(token, base); if (r.ok) list = await r.json(); else if (r.status !== 404) await fail(r);
      await each(list.filter(f => f.type === "file" && isDoc(f.name)), 5, async f => { const q = await call(token, `${base}/${f.name}`); if (!q.ok) await fail(q); const j = await q.json(); docs[f.name.slice(0, -5)] = dec(j.content); shas[f.name.slice(0, -5)] = j.sha; });
      // Prove that the key can save, with a small file the app does not read.
      tell("Checking that this key can save.");
      const mark = list.find(f => f.name === ".check");
      r = await call(token, `${base}/.check`, { method: "PUT", body: { message: "Check that this device can save", content: btoa("A device was connected on " + new Date().toISOString().slice(0, 10) + "\n"), ...(mark ? { sha: mark.sha } : {}) } });
      if (!r.ok && r.status !== 409 && r.status !== 422) await fail(r, { denied: "This key can read but not save. Make a new key and leave Contents set to Read and write.", gone: "This key can read but not save. Make a new key and leave Contents set to Read and write." });
      return { token, owner, docs, shas };
    } catch (e) { throw e?.say ? e : { say: SAY[e?.kind] || SAY.error }; }
  }
  const started = d => !!d.settings?.started || Object.keys(d).some(k => k.startsWith("h-"));
  const mine = () => Object.fromEntries(Object.entries(Store.docs).filter(([k, v]) => !LOCAL.includes(k) && v));
  // A short description of a set of entries, to help choose between two.
  function sum(d) {
    const days = Object.entries(d).filter(([k]) => k.startsWith("m-")).flatMap(([, v]) => Object.entries(v?.days || {})).filter(([, v]) => v && Object.values(v.h || {}).some(Boolean)).map(x => x[0]).sort();
    return { days: days.length, last: days[days.length - 1] || null, habits: Object.keys(d).filter(k => k.startsWith("h-")).length };
  }
  // Put the chosen entries in place on this device and restart in sync mode. "up" keeps this device's entries, "down" takes the synced ones.
  function finish(found, kind) {
    const local = mine(), rd = found.docs, own = Object.fromEntries(LOCAL.filter(id => Store.docs[id]).map(id => [id, Store.docs[id]]));
    let box = [];
    if (kind === "up") {
      box = [...Object.keys(rd).filter(id => !(id in local)).map(id => ["del", id]), ...Object.entries(local).filter(([id, v]) => JSON.stringify(v) !== JSON.stringify(rd[id])).map(([id, v]) => ["set", id, v])];
      if (started(rd)) LS.set(ASIDE, { made: new Date().toISOString().slice(0, 10), from: "the synced copy", docs: rd });
    } else if (started(local)) LS.set(ASIDE, { made: new Date().toISOString().slice(0, 10), from: "this device", docs: local });
    const ok = LS.set("ht-docs", { ...rd, ...own }) && LS.set("ht-box", box) && LS.set(SHAS, found.shas) && LS.set(CFG, { token: found.token, owner: found.owner });
    if (!ok) { localStorage.removeItem(CFG); return false; }
    try { sessionStorage.setItem("ht-sy", "1"); } catch {}
    location.reload(); return true;
  }

  /* ---------- What the person sees ---------- */
  const device = /iPhone|iPad|iPod/.test(navigator.userAgent) ? "iPhone" : /Android/.test(navigator.userAgent) ? "phone" : "computer";
  const keyUrl = () => { const t = new Date(), nm = `Hub ${device} ${t.toLocaleDateString("en-US", { month: "short", day: "numeric" })} ${t.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(":", "-")}`.replace(/[^\w -]/g, " "); return `https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent(nm)}&description=${encodeURIComponent("Lets my Personal hub app on this " + device + " save to my private " + REPO + " repository.")}&expires_in=none&contents=write`; };
  const clock = ms => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const TROUBLE = { auth: "GitHub no longer accepts this device's key, so sync has stopped. Turn sync off and on again with a new key. Your entries are safe on this device.", public: `Sync is paused because your ${REPO} repository is public. Make it private again in its Settings on GitHub.`, gone: `Sync can't find ${REPO} or the entries in it on GitHub. Nothing was removed from this device.`, denied: "This device's key can read but not save. Turn sync off and on again with a new key that has Contents set to Read and write." };
  window.hubNote = () => TROUBLE[Store.sync?.status().st] || "";
  window.hubStart = () => `<p class="sm mut">Use this app on another device with sync on? <button type="button" class="lnk" data-a="open" data-k="sync">Turn on sync here</button></p>`;
  let step = "key", note = "", found = null, typed = "", oops = "";

  window.hubExt = a => {
    const { DLG, ACT, SUB, $, esc, head, open, close, redraw, toast, sure, copy, plural, nice } = a;
    const say = s => (s.days ? `${plural(s.days, "day")} logged, the last on ${nice(s.last)}` : "no days logged yet") + `, ${plural(s.habits, "habit")}`;
    window.hubSetup = () => {
      const s = Store.sync, as = LS.get(ASIDE, null), asBtn = as ? `<button class="btn q" data-a="syaside">Copy what was set aside</button>` : "";
      if (!s) return `<div class="sec"><h2>Sync</h2><p class="mut" style="margin-top:6px">Use the same entries on your phone and your computer. They are kept in your own private GitHub repository, ${REPO}.</p><div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px"><button class="btn q" data-a="open" data-k="sync">Turn on sync</button>${asBtn}</div></div>`;
      const { st, at } = s.status(), n = Store.pending;
      const line = TROUBLE[st] || (st === "offline" ? "No connection right now. " + (n ? plural(n, "change") + " will be sent when there is one." : "Changes made here will be sent when there is one.") : st === "limit" ? "GitHub asked to slow down. Trying again shortly." : st === "error" ? "GitHub gave an error. Trying again shortly." : n ? `Sending ${plural(n, "change")}.` : at ? `In sync. Last checked at ${clock(at)}.` : "Checking for changes.");
      return `<div class="sec"><h2>Sync</h2><p class="mut" style="margin-top:6px" id="sy-line">${esc(line)}</p><p class="sm mut" style="margin-top:6px">On for this device. Entries are kept in ${esc(s.owner)}/${REPO} on GitHub, which only you can open.</p><div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px"><button class="btn q" data-a="synow">Sync now</button><button class="btn q" data-a="syoff">Turn off on this device</button>${asBtn}</div>${as ? `<p class="sm mut" style="margin-top:8px">Entries from ${esc(as.from)} were set aside on ${esc(nice(as.made))} when sync was turned on. Copy them to keep a backup.</p>` : ""}</div>`;
    };
    DLG.sync = () => {
      if (Store.sync) return head("Sync is on") + `<p style="margin-top:12px">This device is already syncing. You can turn it off in Setup.</p>`;
      if (step === "busy") return head("Sync this device") + `<p style="margin-top:16px" role="status">${esc(note)}</p>`;
      if (step === "choose") {
        const l = sum(mine()), r = sum(found.docs), up = l.days > r.days;
        return head("Which entries should this device use?", "Your synced copy and this device both have entries.") + `<div class="form">
        <div><h3>Synced copy</h3><p class="sm mut">${esc(say(r))}</p><button class="btn${up ? " q" : ""}" style="margin-top:8px;width:100%" data-a="sypick" data-v="down">Use the synced entries</button></div>
        <div><h3>This ${device}</h3><p class="sm mut">${esc(say(l))}</p><button class="btn${up ? "" : " q"}" style="margin-top:8px;width:100%" data-a="sypick" data-v="up">Use this ${device}'s entries everywhere</button></div>
        <p class="sm mut">The entries you don't pick are set aside on this device, and you can copy them from Setup as a backup. Nothing is thrown away.</p><p class="err sm" style="color:var(--bad)" role="alert"></p></div>`;
      }
      return head("Sync this device", `Your entries are kept in your private GitHub repository, ${REPO}.`) + `<ol class="steps"><li><a class="lnk" href="${esc(keyUrl())}" target="_blank" rel="noopener">Open GitHub's key page</a> and sign in if it asks.</li><li>Under <b>Repository access</b>, choose <b>Only select repositories</b> and pick <b>${REPO}</b>.</li><li>Press <b>Generate token</b> at the bottom, then copy the key. It starts with github_pat_.</li><li>Come back here and paste it below.</li></ol>
      <form class="form" id="fsync"><label>Key<input id="sy-k" value="${esc(typed)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="github_pat_..."></label><p class="err sm" style="color:var(--bad)" role="alert">${esc(oops)}</p><button class="btn">Connect</button>
      <p class="sm mut">The key stays on this device and is only ever sent to GitHub. It opens that one repository and nothing else. Every device gets its own key, so you can cancel one on GitHub if a device is lost.</p></form>`;
    };
    SUB.fsync = async () => {
      typed = $("#sy-k").value.trim(); oops = "";
      if (!/^(github_pat_|ghp_)\w{20,}$/.test(typed)) { $("#dlg .err").textContent = "That doesn't look like a GitHub key. It starts with github_pat_ and is about 90 characters long."; return; }
      step = "busy"; note = "Checking the key with GitHub."; redraw();
      try { found = await connect(typed, m => { note = m; redraw(); }); } catch (e) { step = "key"; oops = e.say; return redraw(); }
      typed = "";
      if (!started(found.docs)) done("up"); else if (!started(mine())) done("down"); else { step = "choose"; redraw(); }
    };
    const done = kind => { step = "busy"; note = kind === "up" ? "Sync is on. Sending this device's entries." : "Sync is on. Loading your entries."; redraw(); if (!finish(found, kind)) { step = "key"; oops = "This device's storage is full, so sync could not be turned on."; redraw(); } };
    ACT.sypick = b => done(b.dataset.v);
    ACT.synow = () => { const s = Store.sync; if (!s) return; s.pull(true).then(() => { Store.flush(); toast(TROUBLE[s.status().st] ? "Sync has a problem. See the Sync section." : s.status().st === "offline" ? "No connection right now" : "Checked just now"); }); };
    ACT.syoff = b => { if (!sure(b, Store.pending ? `Tap again. ${plural(Store.pending, "change")} not sent yet will stay on this device only` : "Tap again to turn off")) return; LS.set("ht-docs", Store.docs); LS.set("ht-box", []); localStorage.removeItem(CFG); localStorage.removeItem(SHAS); location.reload(); };
    ACT.syaside = () => { const as = LS.get(ASIDE, null); if (as) copy(JSON.stringify({ app: "habit-tracker", made: as.made, docs: as.docs }), "Copied. Paste it into Notes to keep it, or into Restore to bring it back."); };
    try { if (sessionStorage.getItem("ht-sy")) { sessionStorage.removeItem("ht-sy"); setTimeout(() => toast("Sync is on for this device"), 800); } } catch {}
    const wasOpen = ACT.open; ACT.open = b => { if (b.dataset.k === "sync" && step !== "choose") { step = "key"; oops = ""; } wasOpen(b); };
  };
  window.hubSync = { open };
})();
