# News (Vetro Shard)

**Version 1.0.54.** This Shard sends **news**, **weather** and **civil-protection** alerts through
[Notification Center](https://github.com/mclaudiopt/tv-notification-center). Everything runs on the TV; no PC is needed
at runtime.

"News" is one of the two Shards split out of the old combined *News* Shard. It uses the new id **`news-alerts`** (the
football half kept `match-alerts`). Because the id is new, the Shard starts empty; the section **Migrating from the old
Shard** below copies the user's choices over in one step.

## What it does

- **News**: new headlines from the public RSS feeds and Google News searches you pick, every 5-240 minutes. The first
  read of a feed is only a baseline (the current headlines are marked as seen, not announced).
- **Weather**: temperature, condition, min/max and rain chance for up to two place slots, from Open-Meteo (worldwide)
  or IPMA (Portugal), drawn as a widget (square, horizontal or vertical) or as the plain text banner. Optional advance
  warnings from Open-Meteo's hourly forecast (rain, wind, heat, storm).
- **Civil protection**: IPMA warnings, ANEPC notices, Fogos.pt occurrences and Alerta Portugal, filtered by district
  and municipality and by level. Civil-protection warnings are sent with high priority, so the Notification Center can
  show them even during quiet hours.

With urgent headlines on, the feeds are read every 5 minutes (`URGENT_MINUTES`), or sooner if `news.interval` is
shorter; other headlines still go out only every `news.interval` minutes.

## Changes since 1.0.0

- Weather through the day: a side bar in the morning (today, sunrise, sunset, wind, rain chance, felt temperature, next hours, animated icons), a ticker during the day and, in the evening, a ticker plus a bottom bar.
- Civil protection: new colour-card look for IPMA warnings, four-card fire notice, a notice when an orange or red warning ends, longer time on screen for longer texts.
- News: Noticias ao Minuto and New York Times sources and logos, whole headlines in the long ticker, up to three headlines of one source per send, an optional list of words that matter.
- A notice is retried while the Notification Center is stopped or busy, only while it is still current.
- The pictures named `prociv` and `fogo-icons` are optional: upload your own with the Notification Center's `api/symbol-upload`, otherwise the scene goes without them.

Needs Notification Center 0.37 or later for the drawn layouts; with an older one they show as plain banners.

## Network and permissions

No permissions (`permissions: []`), no `exec`, no downloaded code. The Shard talks to Notification Center on the TV
(`127.0.0.1:8099`) and to:

- Weather: `api.open-meteo.com`, `geocoding-api.open-meteo.com`, `api.ipma.pt`
- Civil protection: `api.ipma.pt`, `prociv.gov.pt`, `api.fogos.pt`, `alertaportugal.pt`
- News feeds (only the ones you switch on): `www.rtp.pt`, `feeds.feedburner.com`, `observador.pt`, `www.record.pt`, `maisfutebol.iol.pt`, `www.cmjornal.pt`, `feeds.bbci.co.uk`, `rss.cnn.com`, `feeds.skynews.com`, `rss.nytimes.com`, `feeds.a.dj.com`, `www.espn.com`, `news.google.com`, `www.noticiasaominuto.com`
- Source logos (image addresses only, fetched by Notification Center): `raw.githubusercontent.com`,
  `upload.wikimedia.org`, `thumb.wikimedia.org`, `noticiasaominuto-img.com`

## What civil protection counts as current

- **IPMA** warnings last until their own end time.
- **ANEPC** (prociv.gov.pt) gives only a date: only notices dated today are kept. A notice from an earlier day that is
  still in force is **not** sent.
- **ANEPC, Fogos.pt and Alerta Portugal** notices stop being current one hour after the Shard first sees them.

## Configuration

Saved in `ctx.config` under `news`, `weather`, `civ`, `lang`, `history.newsSeen`, `civMemory` and `weatherNotified`.
The panel has five tabs — **Settings**, **News**, **Weather**, **Emergency** and **System** — with a section per
module. Seen state (`history.newsSeen`, `civMemory`, `weatherNotified`) re-baselines on first read; it is never moved
between Shards.

## Routes (`/plugins/news-alerts/api/`)

| Route | Method | Purpose |
|---|---|---|
| `ui` | GET | the panel |
| `state` | GET | full state + config (panel only) |
| `last` | GET | public, read-only widget snapshot (no config) |
| `geocode` | POST | search a place by name (Open-Meteo geocoder) |
| `test` | POST | test one module (`weather`, `news`, `civ`) |
| `poll` | POST | poll `news`, `weather` or `civ` now |
| `config` | POST | save the panel settings |
| `migrate` | POST | seed this Shard from the old Shard's `state` (see below) |
| `clearlog` | POST | empty the in-memory log |

## Migrating from the old Shard

Install this Shard (`news-alerts`), then copy the user's choices in one call. The body is either the
whole object returned by the old Shard's `GET /plugins/match-alerts/api/state` (e.g. `{ "config": { ... } }`) or just its
`config`. Desporto 1.0.0 (`match-alerts`) still returns these stored blocks, so updating it first loses nothing. Only **`news`, `weather`, `civ` and `lang`** are taken; everything else (`football`, `sim`, `keys`, …) is
ignored and no secret is ever accepted.

```
curl -s http://<TV-IP>:8099/plugins/match-alerts/api/state \
  | curl -s -X POST http://<TV-IP>:8099/plugins/news-alerts/api/migrate \
      -H "Content-Type: application/json" --data-binary @-
```

The answer is `{"ok":true,"migrated":["lang","news","weather","civ"]}` (only the keys present in the body). The call is
idempotent. Once the Shard has been migrated (or configured), a second call without `force` is refused with HTTP **409**;
add `"force":true` to the body to apply it again. The same validation and normalisation the `config` route uses is
applied here, so an invalid body answers HTTP **400**. State that was already "seen" (headlines, civil notices, advance
warnings) is **not** migrated — it re-baselines on the first read, which is why an old headline is never repeated.

The module on/off switches (`modules.news`, `modules.weather`) are **not** part of the migrated choices: after the
migration, open **Settings** and switch on the News and Weather modules (civil protection carries its own switch, which
is migrated with `civ`).

## Build, install, test

From the repository root: `node scripts/build.cjs` packs the Shard, `node --test tests/news-alerts.test.cjs` runs its
checks and `npm run test:runtime` the lifecycle smoke test. Install the `.vplugin` from the Vetro panel.
