# Personal hub

A phone-sized web app for habits, meals, a short nightly journal, goals and fitness, with a games list for the Knicks and Liverpool.

Open it at https://kushalpatel-dusc.github.io/personal-hub/ and, on an iPhone, use Share, then Add to Home Screen, to get it as an app with its own icon.

## Where your entries are kept

Nothing you enter leaves the device. Entries are kept in the browser's own storage on that phone or computer, and this repository holds only the app's code. That means:

- Each device has its own copy, and they do not sync.
- An iPhone Home Screen app keeps its own storage, separate from Safari.
- Clearing the browser's website data removes the entries. Use Setup, Copy backup, now and then, and Setup, Restore to bring a backup back.

## Files

- `index.html`, `style.css` and the `.js` files are the app. `store.js` does the saving, `engine.js` the habit maths, `meals*.js` the meal plan, `life.js` the journal and goals, `extras.js` the quote and games.
- `site.js`, `sw.js`, `manifest.webmanifest` and the icons make it installable and let it open without a signal.
- `games.json` is the games list, with US TV and streaming. It is refreshed weekly, and the app picks up a new copy the next time it opens.

There is no build step. The site is these files, served by GitHub Pages from the `main` branch.
