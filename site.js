/* Only in the copy of the app that runs as its own site, outside Claude. Entries there are kept on this device (store.js, "local").
   This file adds what the other copy gets from Claude: the games and pickup lists, saving a file, and opening without a signal. */
(() => {
  // Two lists ship with the site as files and are refreshed weekly: the games (games.json) and the days when a holiday changes trash pickup
  // (pickup.json, dates only). Take each whenever it differs from the copy on this device.
  const take = (file, id, ok) => fetch(file, { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(g => {
    if (g && ok(g) && JSON.stringify(g) !== JSON.stringify(Store.docs[id])) Store.push(["set", id, g]);
  }).catch(() => {});
  const lists = () => { take("games.json", "games", g => Array.isArray(g.teams)); take("pickup.json", "pickup", g => !!g.off && typeof g.off === "object"); };
  // This file loads before app.js, so wait until the app has started before handing them over.
  addEventListener("DOMContentLoaded", lists); document.addEventListener("visibilitychange", () => { if (!document.hidden) lists(); });

  // Saving a file: the share sheet on a phone (Save to Files, open in Excel), a plain download on a computer. app.js picks this up when it starts.
  window.hubFiles = {
    async save({ filename, data }) {
      const file = new File([data], filename, { type: /\.csv$/.test(filename) ? "text/csv" : "text/plain" });
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file] }); return; } catch (e) { if (e?.name === "AbortError") throw { code: "declined" }; }
      }
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: filename });
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
  };

  // The browser's top bar follows the light or dark look.
  const bar = document.querySelector('meta[name="theme-color"]'), tint = () => bar && (bar.content = document.documentElement.dataset.theme === "light" ? "#f3f5fa" : "#1b1f26");
  tint(); new MutationObserver(tint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
