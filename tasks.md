# Tasks

Use this file as the lightweight task board for this project unless the project explicitly uses GitHub Issues, Linear, Notion, or another tracker.

Current constraint: implementation is approved. Keep changes scoped to getting the project onto a clean runnable baseline.

## Next

- [ ] Verify the PWA manually in a browser after starting the local server with `npm.cmd run start`
- [ ] Add custom dinner lists so users can create a named list, choose imported restaurants into it, and run the existing dice/slot/card tools against that list

## In Progress

## Backlog

- [ ] Create an approved migration plan for future changes beyond the imported baseline
- [ ] Design the nearby popular-restaurant API contract: backend-only Google Places access, request quota limits, field masks, response shape, and error states
- [ ] Add common-location settings for nearby discovery: current device location permission, manual address/common-point entry, and radius choices of 1 / 3 / 6 / 10 km
- [ ] Build a backend Places proxy for nearby discovery using Text Search queries such as restaurant plus fallback cuisine/category queries, without exposing API keys in the PWA
- [ ] Implement nearby candidate collection that deduplicates by place id, filters by selected radius, targets roughly 60-150 candidates, and supports a user-triggered "find more" action
- [ ] Rank nearby candidates by a popularity score based on rating, userRatingCount, and distance, avoiding over-ranking very high ratings with very few reviews
- [ ] Add a nearby-candidates review UI so users choose which restaurants to save; saved nearby places must use a non-Google-import source and must not be removed by later Takeout imports
- [ ] Add tests for nearby discovery scoring, dedupe, radius filtering, quota-aware request limits, and local persistence of saved nearby/manual restaurants
- [ ] Add restaurant/place classification and simple filtering by range or context
- [ ] Plan the Supabase schema and RLS policies for local-first opt-in sync, covering profiles, places, tags, meal logs, settings, import batches, import items, randomizer sessions, groups, members, and votes
- [ ] Add Supabase project foundation: environment template, client initialization, migrations, and user-owned RLS policies without exposing service-role keys in the PWA
- [ ] Add opt-in authentication for sync while keeping no-login local usage available
- [ ] Add one-way cloud backup and restore for local app state before building full bidirectional sync
- [ ] Add bidirectional sync with updated_at tracking, soft deletes, local dirty queue, and conflict handling for edited places and meal logs
- [ ] Add group decision backend primitives with short-lived share codes, explicit member access, and no sharing of private reviews or notes by default
- [ ] Add privacy controls for synced Google Maps review text, coordinates, and import history, including a clear local-only mode

## Done

- [x] Add Google Maps share-link paste support for manual place entry: `GMImport.parseMapsShare` reads the phone share text (name line + short link), full place URLs, `q`/`query` searches and pins; it keeps only the link in `mapUrl` and leaves anything it cannot read empty. Covered by `tests/maps-share.test.mjs`.
- [x] Add a minimal manual place entry flow: 設定 → 自行新增餐廳 needs only a name; city, cuisine, coordinates and link are optional and default safely (already shipped in `screens/ManualPlaceSheet.jsx`; recorded here).
- [x] Add app-state export/import backup before backend sync: Settings → 備份 exports one JSON file (format `dinner-by-destiny-backup`, version 1) and restores it only after the file is validated and the user confirms; unknown formats, other versions and incomplete files change nothing. Covered by `tests/backup.test.mjs`.
- [x] Fix sheet UX on mobile: stop horizontal swipe revealing the white backdrop, make sheet content scroll while the keyboard is open (and auto-scroll the focused field into view), let the top handle drag up to enlarge / down to dismiss, and make the bottom nav center tab label follow the selected interaction mode (骰子/拉霸/抽卡)
- [x] Fix stale mobile app shells so real phones leave the old preview frame after deployment
- [x] Add a Settings manual latest-version refresh action that clears only app shell caches while preserving imported local data
- [x] Add local manual restaurant entry and protect those restaurants from Google Maps import deletions
- [x] Add a Settings developer-mode reset action for first-run QA
- [x] Add a PWA update prompt that detects new app versions while preserving local imported restaurant data
- [x] Remove the production phone-preview frame so the PWA always renders as a real full-screen app on mobile and desktop
- [x] Make randomizer pages use the Explore scope instead of owning a city filter, with a help toggle explaining where to adjust the range
- [x] Redesign first-run guidance as a low-friction demo flow before asking users to import Google Maps data
- [x] Fix imported-state persistence so seed restaurants removed during import do not reappear after reopening the app
- [x] Clarify no-backend group voting as local/pass-and-play simulation until synced rooms are implemented
- [x] Update Google Maps import guidance to only export `地圖（你的地點）`, add ZIP-or-JSON import support, and move the safety notice into an info-popup dialog
- [x] Add first-run onboarding tutorial explaining what the app does, why users should import Google Maps restaurant data, where to export that data from Google Maps, how to import it into this app, and add a Settings action to reopen the tutorial later
- [x] Fix Google Maps review import details and review-screen excluded-place correction
- [x] Fix real-device import and layout issues: support multi-file Google Maps imports and remove the desktop phone frame from mobile viewports
- [x] Fix project review findings for imported restaurant persistence, local date handling, import id collisions, PWA cache versioning, Pages workflow coverage, and regression tests
- [x] Configure GitHub Pages deployment for the static PWA
- [x] Capture initial project context in `AGENTS.md` and seed the first planning task board
- [x] Connect this local folder to the GitHub repo `yoyoCadence/Dinner-by-Destiny` and establish a clean `main` baseline
- [x] Inspect and apply the reusable PWA baseline from `晚餐選擇.zip` without overwriting collaboration files
- [x] Rename app branding and user-facing identity to `今晚吃命`
- [x] Build the mobile-first installable app / PWA shell
- [x] Implement baseline Google Maps export import and normalization
- [x] Add baseline game-style randomizers: slot machine, dice, and card draw
- [x] Add verification commands for local serving and smoke checks
- [x] Decide backend direction, including Supabase vs alternatives, auth needs, privacy model, and data ownership rules
- [x] Draft the Google Maps import data model for places, categories, visit records, filters, and random-selection inputs
- [x] Add import parser unit tests using sanitized Google Maps-style fixtures
- [x] Add broader Node coverage for demo data, docs, privacy boundaries, PWA structure, static server behavior, store operations, and theme helpers
