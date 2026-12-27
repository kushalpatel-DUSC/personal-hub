# Personal hub

A phone-sized web app for habits, meals, a short nightly journal, goals and fitness, with a games list for the Knicks and Liverpool.

Open it at https://kushalpatel-dusc.github.io/personal-hub/ and, on an iPhone, use Share, then Add to Home Screen, to get it as an app with its own icon.

## Where your entries are kept

This repository holds only the app's code. Entries are kept in the browser's own storage on the phone or computer you use, so:

- Each device has its own copy unless you turn on sync (below).
- An iPhone Home Screen app keeps its own storage, separate from Safari.
- Clearing the browser's website data removes the entries. Use Setup, Copy backup, now and then, and Setup, Restore to bring a backup back.

## Sync between devices

Sync is off until you turn it on in Setup, on each device. Entries then also go to a private repository in your own GitHub account, named `personal-hub-data`, one small file per month, habit, goal and so on. Each device gets its own key (a fine-grained GitHub token limited to that one repository), which you paste into the app once. The key is kept on that device and sent only to GitHub. There is no key or personal entry in this repository, and the app refuses to sync to a repository that is public.

The app keeps working without a signal and sends its changes when it is back online. If two devices change the same thing, both changes are combined.

## Files

- `index.html`, `style.css` and the `.js` files are the app. `store.js` does the saving, `engine.js` the habit maths, `meals*.js` the meal plan, `life.js` the journal and goals, `extras.js` the quote and games.
- `todo.js` is the to-do lists and their calendar.
- `site.js`, `sw.js`, `manifest.webmanifest` and the icons make it installable and let it open without a signal. `sync.js` is the sync described above.
- `games.json` is the games list, with US TV and streaming. It is refreshed weekly, and the app picks up a new copy the next time it opens.
- `pickup.json` lists the dates when a holiday means no trash pickup, and nothing else. Trash-night to-dos skip the evening before. It is checked weekly too.
- `r/` holds small calendar files, one per alert and quarter hour, and `reminders.html` is a plain page that links to them. Setup, Reminders in the app hands one to the phone's Calendar, which then does the alerting.

There is no build step. The site is these files, served by GitHub Pages from the `main` branch.
