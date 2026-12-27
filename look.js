/* Runs before the page draws, so it opens in the look last chosen on this phone: light or dark, compact or roomy.
   The choice itself is saved with the other settings; this copy only avoids a flash of the wrong look. */
(() => {
  let o = {}; try { o = JSON.parse(localStorage.getItem("ht-look")) || {}; } catch {}
  const r = document.documentElement;
  r.dataset.theme = o.theme === "light" || (o.theme === "auto" && matchMedia("(prefers-color-scheme: light)").matches) ? "light" : "dark";
  if (o.dense !== false) r.dataset.dense = "1";
})();
