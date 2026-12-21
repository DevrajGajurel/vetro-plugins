# Desporto (Vetro Shard)

**Version 1.0.28.** This Shard sends **football** alerts — goals, opponent goals, cards, substitutions, disallowed
goals, kick-off, half-time, full time and the next-fixture warning — on top of whatever is running, through
[Notification Center](https://github.com/mclaudiopt/tv-notification-center). Everything runs on the TV; no PC is needed
at runtime.

"Desporto" is one of the two Shards split out of the old combined *News* Shard. It keeps the id **`match-alerts`**, so
an existing installation keeps all of its configuration (followed clubs, alerts, the API-Football key, the goal layout)
without any migration step. The other half is **News** (id `news-alerts`): news, weather and civil protection.

## If you are updating from NEWS 0.5.x, read this

- **Install News (`news-alerts`)** for news, weather and civil protection: this Shard no longer does them. Your saved
  settings for them are kept, and `GET api/state` still returns them read-only so News can migrate them (before or after
  this update).
- **NBA, MLB, NHL, NFL and F1 are removed**, and the picks you saved for them are deleted the first time you save.
- **Sounds change**: 0.5.49 played `reward` for sport events. A saved "on" is now `soft`, and a fresh install sends no
  sound (the Notification Center decides). Pick the sound you want in the panel.

## What it does

- **Clubs**: follow up to 3 clubs at once, each with its own competition list and alert switches. A competition is
  fetched once and shared by every club following it.
- **Provider**: the public ESPN scoreboard (no key) by default, or API-Football if you save a key.
- **Events**: every new goal between two polls, opponent goals, cards, substitutions, disallowed goals, kick-off,
  half-time and full time; two of your clubs in the same match never announce the same goal twice.
- **Next fixture**: a warning (default 30 min) before the next match, restored after a reboot.
- **Goal scenes**: the event can be drawn as a scene (bar, corner or bottom) when the Notification Center offers it;
  the plain banner is always built too, so an old hub still shows the alert.
- **Goal simulation**: a test button per club, silent, so you can check the look without waiting for a match.

## Changes since 1.0.0

- Drawn layouts per kind of match event (card or bottom bar), competition logo as an opening separator, bigger crests, a gold mark and the scorer's name on the scoring side.
- Goals go first in the queue; a second goal is no longer lost and the same goal is not announced twice.
- Crests for clubs ESPN has none for (https addresses on `r2.thesportsdb.com`, no image files in the Shard).
- A new club starts with goals on; fine alert categories per club.
- An alert is retried while the Notification Center is stopped or busy, only while it is still current.

Needs Notification Center 0.37 or later for the drawn layouts; with an older one they show as plain banners.

## Network and permissions

No permissions (`permissions: []`), no `exec`, no downloaded code. The Shard talks to Notification Center on the TV
(`127.0.0.1:8099`) and to `site.api.espn.com` (scores), `a.espncdn.com` and `r2.thesportsdb.com` (crest image addresses) and, only if you save a
key, `v3.football.api-sports.io`.

## Configuration

Saved in `ctx.config` under `football` (clubs, alerts, provider, goal layout, next-fixture window), `sim` (the
simulation clubs), `keys.apifootball` and `history.last`/`history.seenEvent`. The panel has three tabs — **Settings**,
**Football** and **System** — and every option is grouped in collapsible sections.

## Routes (`/plugins/match-alerts/api/`)

| Route | Method | Purpose |
|---|---|---|
| `ui` | GET | the panel |
| `state` | GET | full state + config (panel only) |
| `last` | GET | public, read-only widget snapshot (no config, no key) |
| `teams` | POST | search clubs for a league |
| `keycheck` | POST | validate the API-Football key (never returns it) |
| `test-club` | POST | silent goal simulation for one club |
| `test` | POST | test one event (`goal`, `against`, `card`, `sub`, `var`, `penalty`, `penMiss`, `start`, `half`, `end`, `next`) |
| `poll` | POST | poll the sport module now |
| `config` | POST | save the panel settings |
| `clearlog` | POST | empty the in-memory log |

## Build, install, test

From the repository root: `node scripts/build.cjs` packs the Shard, `node --test tests/match-alerts.test.cjs` runs its
checks and `npm run test:runtime` the lifecycle smoke test. Install the `.vplugin` from the Vetro panel.
