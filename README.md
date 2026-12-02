# Movement

Responsive exercise-snack app with private account-based sync, posture guides and a flexible weekly tracker.

## Run / build / test

- `npm run dev`: Node 24 local preview with SQLite. The local-only adapter uses a dedicated fake identity, never included in production.
- `npm run build`: embeds the UI assets and sync API in `dist/server/index.js` for Cloudflare Workers.
- `npm test`: application and multi-device sync integration checks.

No npm dependencies or installation required. The hosted runtime uses the Sites-provided identity headers and the D1 binding `DB`. SQL migrations live in `drizzle/` and are applied by Sites on publication. Development uses `.local/preview.sqlite` and does not touch hosted user data.

## Features

70 exercises with muscle/benefit/equipment tags, including all 12 exercises of the original seven-minute workout (Klika & Jordan, ACSM Health & Fitness Journal, 2013) plus burpees, and 17 beginner yoga poses across the Balance, Strength, Mobility and Recovery categories (filter: Yoga); a flexible movement menu and custom exercises; a skip button for the next suggested break; readiness-aware suggestions; spoken instructions; a 30–120 second timer; activity logs and weekly coverage.

Every exercise has an illustrated form guide: two or three outline figures (start, movement, return/switch) drawn to standard anthropometric body proportions, with the previous position dashed underneath, arrows for the direction of movement and labels on key angles. Each pose is set from a listed reference photo (NHS exercise pages where available) and the written steps. Sixteen exercises also link the original NHS photograph for comparison, and each yoga pose links a freely licensed Wikimedia Commons photo with its author and licence shown. The illustrations are not clinically reviewed demonstrations. Open the guide before starting or pause the timer to review it.

## Movement points

Every logged break earns points: **minutes × exercise rating × effort factor**. The exercise rating is its approximate energy cost in METs from the Compendium of Physical Activities (e.g. breathing reset 1.3, march in place 4.0, stair climbing 6.0); custom exercises use a typical value for their category. The effort factor is 0.6 + 0.1 × the felt effort (1–10), so 4/10 counts as-is. The Today page shows three rings: today's points against the daily goal, this week's points against the weekly goal, and variety (categories covered this week). Goals default to 15 and 90 points and can be changed in Settings, which also lists every exercise's rating. The Progress tab shows points per day and by category. Points are calculated from the stored logs, so no extra data is synced.

To log something you did without the timer, use **Log activity** on the Today page (a floating button on phones), the check button next to any exercise on your movement menu, or Progress → Log an activity. The picker has search, category filters and each exercise's drawing and intensity; the next step sets the time and felt effort and shows the points breakdown and its effect on today's ring before saving.

The four summary cards (today's breaks, this week's breaks, vigorous minutes, weekly variety) open a list of the matching activities, grouped by day or category, with the date and time, duration, felt effort, points and notes. Each entry can be edited (date and time, duration, effort, vigorous minutes, notes) or deleted, and the Recent movement list on Progress has the same edit and delete buttons. Edits replace the stored log rather than changing it in place, so they sync to other devices.

## Sync behavior

The app reads and writes `/api/sync`. The server requires a trusted Sites identity or a signed, account-scoped Pages token, isolates every query by user ID, accepts bounded JSON batches and restricts cross-origin requests to the published Pages origin.

Activity logs and custom exercises are independent records, readiness is stored by date, settings by key, and the menu as one record. A persistent browser outbox queues offline edits. Record timestamps use a monotonic logical clock with a device tie-breaker; conflicts on the same record use the later stamp. Tombstones preserve deletions. Independent records from simultaneous devices are merged rather than replacing the entire history.

The first successful sync imports legacy local activities/preferences without overwriting records already present in the account. Polling runs every 15 seconds while visible and idle, and reconnection/focus triggers a refresh. In-progress sessions remain device-local. Importing a backup replaces synced data after confirmation. Last-write-wins assumes roughly accurate device clocks and does not merge simultaneous changes to the same menu or note.

## Files

- `dist/data.js`: exercise library
- `dist/motion.js`: outline figure renderer (body proportions, poses, props, arrows)
- `dist/poses.js`: per-exercise poses, captions and reference sources
- `dist/guides.js`: three-step cues and NHS photo source mappings
- `dist/logging.js`: Log activity picker and the save step with points breakdown
- `dist/score.js`: movement points, intensity ratings, rings and score panels
- `dist/sync.js`: outbox, merge, migration and sync status
- `dist/app.js`: UI and session tracking
- `worker/api.mjs`: authenticated D1 API
- `scripts/build.mjs`: deterministic Worker build
- `drizzle/0000_movement_sync.sql`: record table migration

## Scope

Voice uses the browser/OS speech engine. Timers pause when the page becomes hidden. Reminders only run while the app is open. Vigorous minutes are self-reported and never inferred from exercise selection. Visual category bars show variety, not a prescribed exercise dose. User data is not sent to photo providers; external images are ordinary browser image requests. NHS imagery remains externally hosted with attribution; network access is needed to view it.

## Sources

https://www.nhs.uk/live-well/exercise/strength-exercises/
https://www.nhs.uk/live-well/exercise/sitting-exercises/
https://www.nhs.uk/live-well/exercise/balance-exercises/
https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/
https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure/getting-active-to-control-high-blood-pressure/

## Public GitHub Pages deployment

The frontend is published from `main` → `/docs` in `pandaguin/movement`. Run `node scripts/build-pages.mjs` after editing the UI. The generated files are committed so Pages needs no build workflow or additional repository permissions.

The full app is public. Signing in uses the existing Sites authentication on the backend; successful login returns to Pages with a 30-day, account-scoped API credential in the URL fragment. The frontend checks a random per-navigation state and immediately removes the fragment. The signing key is a server runtime secret (`PAGES_SYNC_SIGNING_KEY`), never included in source or Pages assets. The backend accepts only the exact Pages origin for CORS; every data query still checks user identity. Changing the GitHub owner or repository path requires updating `worker/pages-auth.mjs` and rebuilding both deployments. Tokens expire after 30 days; signing in again reconnects the browser.

Site access is public; stored movement records remain account-private. Signing out or switching accounts separates cached data, with local per-account snapshots preserved on the same device.
