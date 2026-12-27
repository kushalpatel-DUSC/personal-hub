/* Line icons on a 24 by 24 grid, drawn in the current text color.
   iconKey picks one from a habit's name; if nothing matches, from its type. */
const ICONS = {
  dumbbell: '<path d="M3 9.5v5M6.5 6.5v11M17.5 6.5v11M21 9.5v5M6.5 12h11"/>',
  shoe: '<path d="M2.5 17V9.2c1 .9 2.3 1.4 3.7 1.4 1.2 0 2.3-.4 3.1-1l2.6 3.7 5.9 1.6c2.2.6 3.7 1.5 3.7 3.1v0z"/><path d="M2.5 17h19v1.3a1.7 1.7 0 01-1.7 1.7H4.2a1.7 1.7 0 01-1.7-1.7zM11.3 11.5l-1.7 1.4M13.4 13.5l-1.5 1.5"/>',
  stretch: '<circle cx="12" cy="4.7" r="2"/><path d="M12 8.5v6.5M12 10.8L6.5 6.5M12 10.8l5.5-4.3M12 15l-4 6M12 15l4 6"/>',
  notebook: '<path d="M6.5 3.5h10A1.5 1.5 0 0118 5v14a1.5 1.5 0 01-1.5 1.5h-10zM6.5 3.5v17M4 7.5h2.5M4 12h2.5M4 16.5h2.5M10 8.5h4.5M10 12h4.5"/>',
  list: '<path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20"/><path d="M3.8 6.3l1.2 1.2 2-2.3M3.8 11.8L5 13l2-2.3M3.8 17.3L5 18.5l2-2.3"/>',
  phoneoff: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3M3.5 4.5l17 15"/>',
  screenoff: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4M4 3l16 15"/>',
  moon: '<path d="M20.5 13.3A8.5 8.5 0 1110.7 3.5a6.6 6.6 0 009.8 9.8z"/>',
  alarm: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M5 3.5L2.5 6M19 3.5L21.5 6"/>',
  leaf: '<path d="M5 19C5 10.5 10 5.5 19.5 4.5 19 14 14 19 5 19zM5 19l8-8"/>',
  cutlery: '<path d="M7 3v18M4.5 3v4.5a2.5 2.5 0 005 0V3M17.5 3c-2.2 1.8-3.3 4.8-3.3 9h3.3zM17.5 12v9"/>',
  pot: '<path d="M5 10.5h14V16a4 4 0 01-4 4H9a4 4 0 01-4-4zM2.5 10.5h19M9.5 7c0-1.2 1-1.5 1-2.8M14 7c0-1.2 1-1.5 1-2.8"/>',
  glass: '<path d="M7 3.5h10l-.6 5.2a4.4 4.4 0 01-8.8 0zM12 13.2v7.3M8.5 20.5h7"/>',
  cup: '<path d="M4.5 9h11.5v5.5a5 5 0 01-5 5H9.5a5 5 0 01-5-5zM16 10.5h1.8a2.7 2.7 0 010 5.4H16M8 3.5V6M12 3.5V6"/>',
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
  ruler: '<rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6.5 8v3M10 8v4M13.5 8v3M17 8v4"/>',
  camera: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20a1.5 1.5 0 011.5 1.5v9A1.5 1.5 0 0120 20H4a1.5 1.5 0 01-1.5-1.5v-9A1.5 1.5 0 014 8z"/><circle cx="12" cy="13.5" r="3.5"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.6 9.3c-.5-.8-1.4-1.3-2.6-1.3-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2 2.7.9 2.7 2.1-1.2 2-2.7 2c-1.2 0-2.2-.5-2.7-1.4M12 6.3V8M12 16.1v1.6"/>',
  bag: '<path d="M4 8.5h16l-1 11.5H5zM9 8.5V7a3 3 0 016 0v1.5"/>',
  spark: '<path d="M12 3.5l2.2 6.3 6.3 2.2-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',
  sunrise: '<path d="M2.5 18.5h19M6.5 18.5a5.5 5.5 0 0111 0M12 5.5V9M4.8 11.3l2.2 2.2M19.2 11.3L17 13.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7"/>'
};
const ICON_RULES = [[/gym bag/i, "bag"], [/workout|\bgym\b|\blift|\btrain/i, "dumbbell"], [/\bwalk|\bstep|\brun/i, "shoe"], [/stretch|yoga|mobility/i, "stretch"], [/journal|wrote down|diary/i, "notebook"], [/\btasks?\b|\bplan/i, "list"],
  [/phone|social media/i, "phoneoff"], [/screen/i, "screenoff"], [/lights out|sleep|bedtime/i, "moon"], [/got up|wake|woke/i, "alarm"], [/vegetable|salad|fruit/i, "leaf"], [/protein|nothing to eat|snack|\bate\b/i, "cutlery"],
  [/cook|dinner|lunch|prep|meal/i, "pot"], [/alcohol|drink/i, "glass"], [/caffeine|coffee/i, "cup"], [/\bread\b|pages|book/i, "book"], [/waist|measure/i, "ruler"], [/photo/i, "camera"], [/money|saving|purchase|subscription|spend/i, "coin"]];
const ICON_CAT = { Training: "dumbbell", Food: "cutlery", Sleep: "moon", Mind: "spark", Money: "coin", Other: "target" };
const iconKey = h => (ICON_RULES.find(r => r[0].test(h.name)) || [0, ICON_CAT[h.cat] || "target"])[1];
