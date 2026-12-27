/* Small extras on Today: the daily quote and the games list.
   Saved document "games": { asOf, teams: [{ id, name, full, note, games: [{ ts, opp, home, comp, tv, st, tvq, tbc }] }] }. tv and st are the US channel and stream.
   ts is the start in UTC, shown in the phone's own time zone. The app only reads this document:
   the list is refreshed by writing it again, so a fixture change needs no change to the app. */
const Extras = c => {
  const { esc, head } = c;
  const QUOTES = [
    ["We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "Will Durant"],
    ["A journey of a thousand miles begins with a single step.", "Lao Tzu"],
    ["First say to yourself what you would be; and then do what you have to do.", "Epictetus"],
    ["Waste no more time arguing about what a good man should be. Be one.", "Marcus Aurelius"],
    ["Beware of little expenses. A small leak will sink a great ship.", "Benjamin Franklin"],
    ["You miss 100 percent of the shots you don't take.", "Wayne Gretzky"],
    ["Aim for the sky and you'll reach the ceiling. Aim for the ceiling and you'll stay on the floor.", "Bill Shankly"],
    ["It is not that we have a short time to live, but that we waste a lot of it.", "Seneca"],
    ["Discipline is the bridge between goals and accomplishment.", "Jim Rohn"],
    ["How we spend our days is, of course, how we spend our lives.", "Annie Dillard"],
    ["Well done is better than well said.", "Benjamin Franklin"],
    ["Fall seven times, stand up eight.", "Japanese proverb"],
    ["You do not rise to the level of your goals. You fall to the level of your systems.", "James Clear"],
    ["I hated every minute of training, but I said, don't quit. Suffer now and live the rest of your life as a champion.", "Muhammad Ali"],
    ["The impediment to action advances action. What stands in the way becomes the way.", "Marcus Aurelius"],
    ["The strength of the team is each individual member. The strength of each member is the team.", "Phil Jackson"],
    ["The cost of a thing is the amount of what I will call life which is required to be exchanged for it.", "Henry David Thoreau"],
    ["Champions keep playing until they get it right.", "Billie Jean King"],
    ["Little strokes fell great oaks.", "Benjamin Franklin"],
    ["He who has a why to live for can bear almost any how.", "Friedrich Nietzsche"],
    ["Take care of your body. It's the only place you have to live.", "Jim Rohn"],
    ["We have to change from doubters to believers.", "Jürgen Klopp"],
    ["Begin at once to live, and count each separate day as a separate life.", "Seneca"],
    ["Every action you take is a vote for the type of person you wish to become.", "James Clear"],
    ["It's not whether you get knocked down. It's whether you get up.", "Vince Lombardi"],
    ["Do not spoil what you have by desiring what you have not.", "Epicurus"],
    ["Don't count the days. Make the days count.", "Muhammad Ali"],
    ["Lost time is never found again.", "Benjamin Franklin"],
    ["Nothing will work unless you do.", "Maya Angelou"],
    ["The best time to plant a tree was twenty years ago. The second best time is now.", "Proverb"],
    ["Money is a terrible master but an excellent servant.", "P. T. Barnum"],
    ["What you do every day matters more than what you do once in a while.", "Gretchen Rubin"],
    ["Hard work beats talent when talent doesn't work hard.", "Tim Notke"],
    ["Either you run the day or the day runs you.", "Jim Rohn"],
    ["Slow and steady wins the race.", "Aesop"]
  ];
  const TC = ["var(--k1)", "var(--fuel)", "var(--k5)", "var(--k4)"];
  const quote = d => { if (c.S.quotes === false) return ""; const [t, a] = QUOTES[c.E.num(d) % QUOTES.length]; return `<figure class="qt"><blockquote>${esc(t)}</blockquote><figcaption>${esc(a)}</figcaption></figure>`; };

  /* ----- games ----- */
  const pad = n => String(n).padStart(2, "0"), ld = x => x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate());
  const teams = () => (Array.isArray(Store.docs.games?.teams) ? Store.docs.games.teams : []).filter(t => t && t.name && Array.isArray(t.games)).map((t, i) => ({ ...t, col: TC[i % TC.length] }));
  // Games that have not finished: anything from three hours ago onward, soonest first.
  const coming = (ts, now) => ts.flatMap(t => t.games.map(g => ({ ...g, at: new Date(g.ts), team: t }))).filter(g => !isNaN(g.at) && g.at.getTime() > now - 3 * 36e5).sort((a, b) => a.at - b.at);
  const time = g => g.at.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) + (g.tbc ? ", time to be confirmed" : "");
  const dayOf = (g, now) => { const d = ld(g.at); return d === ld(new Date(now)) ? "Today" : d === ld(new Date(now + 864e5)) ? "Tomorrow" : g.at.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); };
  const vs = g => (g.home ? "vs " : "at ") + g.opp;
  // Where to watch in the USA. tv = channel, st = stream; tvq marks a match whose channel has not been named yet.
  const watch = g => g.tvq ? `TV not named yet${g.tv ? ": " + esc(g.tv) : ""}` : [g.tv && "TV: " + esc(g.tv), g.st && "Stream: " + esc(g.st)].filter(Boolean).join(". ");
  const on = g => g.tvq ? "" : g.tv ? " on " + esc(g.tv) : g.st ? " on " + esc(g.st) : "";
  const tag = t => `<span class="tg"><i class="tag" style="background:${t.col}"></i>${esc(t.name)}</span>`;
  const asOf = () => { const a = Store.docs.games?.asOf; return /^\d{4}-\d\d-\d\d$/.test(a || "") ? new Date(a + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""; };
  // A line at the top of Today on a game day.
  function gameDay() {
    const now = Date.now(), gs = coming(teams(), now).filter(g => ld(g.at) === ld(new Date(now))); if (!gs.length) return "";
    return `<div class="note row"><span class="g">${gs.map(g => `<b>${esc(g.team.name)} ${esc(vs(g))}</b> today at ${time(g)}${on(g)}`).join("<br>")}</span><button class="lnk" data-a="open" data-k="games" data-x="">All games</button></div>`;
  }
  function card() {
    const ts = teams(), now = Date.now(); if (!ts.length) return "";
    return `<div class="sec"><div class="row"><h3 class="g">Games</h3><button class="lnk" data-a="open" data-k="games" data-x="">All games</button></div>${ts.map(t => { const g = coming([t], now)[0]; return `<div class="gm">${tag(t)}<span class="g">${g ? `<b>${esc(vs(g))}</b><small>${dayOf(g, now)}, ${time(g)}</small>${watch(g) ? `<small>${watch(g)}</small>` : ""}` : `<small>No games listed</small>`}</span></div>`; }).join("")}</div>`;
  }
  const dlg = {
    games(x) {
      const ts = teams(), now = Date.now(), one = ts.find(t => t.id === x), gs = coming(one ? [one] : ts, now); let mo = "", list = "";
      for (const g of gs) {
        const m = g.at.toLocaleDateString("en-US", { month: "long", year: "numeric" }); if (m !== mo) { mo = m; list += `<h3 class="gmo">${m}</h3>`; }
        list += `<div class="gm"><span class="dt">${g.at.toLocaleDateString("en-US", { weekday: "short" })}<b>${g.at.getDate()}</b></span><span class="g"><b>${one ? "" : esc(g.team.name) + " "}${esc(vs(g))}</b><small>${[time(g), esc(g.comp || "")].filter(Boolean).join(", ")}</small>${watch(g) ? `<small>${watch(g)}</small>` : ""}</span>${one ? "" : `<i class="tag" style="background:${g.team.col}"></i>`}</div>`;
      }
      return head("Games", "Times are in this phone's time zone. TV and streaming are for the USA.") + (ts.length > 1 ? `<div class="seg" role="group" aria-label="Team">${[["", "All"], ...ts.map(t => [t.id, t.name])].map(([k, l]) => `<button data-a="open" data-k="games" data-x="${esc(k)}" aria-pressed="${(one ? one.id : "") === k}">${esc(l)}</button>`).join("")}</div>` : "") +
        (list || `<p class="mut" style="margin-top:16px">No upcoming games in the list.</p>`) + `<p class="sm mut" style="margin-top:18px">${[one?.note || ts.map(t => t.note).filter(Boolean).join(" "), asOf() ? `List checked ${asOf()}. It is refreshed every week.` : ""].filter(Boolean).map(esc).join(" ")}</p>`;
    }
  };
  const act = {
    qtog() { Store.push(["merge", "settings", { quotes: c.S.quotes === false }]); },
    look(b) { Store.push(["merge", "settings", { theme: b.dataset.v }]); },
    dense(b) { Store.push(["merge", "settings", { dense: b.dataset.v === "1" }]); }
  };
  const seg = (a, l, opts, cur) => `<p class="lab" style="margin-top:14px">${l}</p><div class="seg" role="group" aria-label="${l}" style="margin-top:6px">${opts.map(([k, t]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${cur === k}">${t}</button>`).join("")}</div>`;
  const setupCard = () => `<div class="sec"><h2>Display</h2>${seg("look", "Look", [["dark", "Dark"], ["light", "Light"], ["auto", "Match phone"]], ["light", "dark", "auto"].includes(c.S.theme) ? c.S.theme : "dark")}${seg("dense", "Spacing", [["1", "Compact"], ["0", "Roomy"]], c.S.dense !== false ? "1" : "0")}
    <div class="row" style="margin-top:16px"><span class="g">Daily quote at the top of Today</span><button class="btn q" data-a="qtog" role="switch" aria-checked="${c.S.quotes !== false}">${c.S.quotes === false ? "Off" : "On"}</button></div>${teams().length ? `<p class="mut sm" style="margin-top:12px">Games listed for ${esc(teams().map(t => t.name).join(" and "))}${asOf() ? ", checked " + asOf() : ""}.</p>` : ""}</div>`;
  return { quote, gameDay, card, setupCard, dlg, act };
};
