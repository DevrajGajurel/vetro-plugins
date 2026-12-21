# EPG alerts

**Support the project:** if this is useful to you, you can support its author at https://ko-fi.com/L5S82BTAEM

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/L5S82BTAEM)

## Network and permissions

No permissions (`permissions: []`), no `exec`, no downloaded code. The Shard talks to Notification Center on the TV
(`127.0.0.1:8099`) and downloads one XMLTV guide from the source chosen in the panel: `open-epg.com`,
`iptv-epg.org` or `epg.lat` (the guides used by default list Portuguese channels). Channel logos are image addresses
from `raw.githubusercontent.com` (tv-logo/tv-logos) and, in the text banner, from the channel's
`<icon src>` in the guide, an `http` or `https` address on any host; Notification Center fetches them. A custom
`feed.url` may redirect only on its own host.

The drawn scenes need Notification Center 0.37 or later. With an older one, or when it refuses a scene (a 4xx or `status: failed`),
the reminder goes out as a text banner.

## 0.5.15 (2026-12-14)

When the Notification Center is stopped or busy, a notice is tried again (growing waits, or what the hub asks on a 429) only while it is still current: never after its ttl (2 minutes when it has none).

## 0.5.14 (2026-12-12)

The panel settings follow the same order as the News: mode, banner seconds, sound, volume, Test; a line with the last send and the quiet-hours state. Same words in PT/EN.

## 0.5.13 (2026-12-12)

The alert window is chosen in plain words ("Alert 30 minutes before", "Until 5 minutes after the start"; an old value outside the list shows as Custom), and the XMLTV source, minutes and hours sit in a collapsed Advanced block. The saved configuration keeps the same format.

## 0.5.12 (2026-12-11)

The panel shows the last answer of the Notification Center (time, status and reason).

## 0.5.11 (2026-12-11)

The guide is refused above 40 MB unpacked (`guide too large`), and when the list of announced items is full the oldest go instead of the new one being lost.

## 0.5.10 (2026-12-11)

A notice that the Notification Center did not take is no longer retried after its own `ttl` has passed.

## 0.5.9 (2026-12-11)

- A reminder still fires when the guide moves the programme by up to 30 minutes.
- The alert card waits in the queue until the alert window ends and carries the programme's start time.
- A request with odd values no longer stops the Shard; the panel shows the right version.

## 0.5.7 (2026-12-07)

The "A começar na TV" alert is now a glass scene drawn exactly like the news card (`REF-newsscene.js`): a 720 px wide dark blue card in the top right corner, the same colours, radius, margins and 88 % opacity, with three lines all in white (an `ALERTA - <channel>` / `ALERT - <channel>` header at 26 px with the start time at 20 px on the right and the channel name cut with an ellipsis only when it is long, the big `daqui a N min` countdown at 46 px right under the rule, and a 34 px title that folds onto up to two hyphenated lines in the ~220 px card; there is no separate channel line), and **one programme per alert** (channel, title, countdown, start time). There is no yellow anywhere. Only one alert appears at a time: when several programmes are due, the Shard sends the earliest one and keeps the others for the following ticks (one every 30 s, and never before the card on the screen has had its hold), so two cards never overlap. The scene is used when `mode` is `glass`, `overlay` or empty; the text banner stays as the fallback when the scene fails or the mode is another one. A channel logo is drawn when the Shard knows one for the channel id. The panel's general "Testar" button sends a single fake programme (`Desporto Teste`).

## 0.5.6 (2026-12-04)

The panel now follows the Notification Center's own enums (modes, levels, sounds), read from `/api` at start and on every refresh, so newer modes such as `glass` and `panel` appear in the dropdown as soon as the hub reports them; unknown values still fall back to safe defaults.

## 0.5.5 (2026-11-29)

Reminders whose programme started more than an hour ago are deleted and not taken back; alerts carry a `ttl`; the version shown comes from the manifest.

## 0.5.4 (2026-11-27)

The panel follows the common Shard interface: three tabs (Guide, Settings, System), a 44 px header icon with a sentence, status chips, segmented EN/PT, Settings cards General/Notification/Sound/Backup, and System in two columns with "Recently sent" on the right. The quiet-hours card was removed — the backend has no `quiet` field and quiet hours belong to Notification Center.

Sound, volume, mode and duration now default to "Notification Center default": the Mode and Sound selects have an empty first option and the Volume/Duration fields start at 0, so those fields are left out of the POST and the hub applies its own values. Switch labels (On/Off, Ligado/Desligado) were removed; each toggle shows only the switch. 4/4 mocked tests pass; installed on the living room TV.


Vetro Shard for Samsung TVs that turns an XMLTV guide into reminders. It is a **new, standalone**
Shard: it does not change `match-alerts` or `notification-center`.

Everything runs on the TV. The Shard downloads one public XMLTV guide (gzip), unpacks it, keeps only
the relevant channels/programmes in memory, checks every 30 seconds for programmes about to start,
and sends one `POST` to the **Notification Center**. It never draws anything on the TV itself.

## Rules (chosen in the panel)

- **Picked programmes only**: the panel has one EPG browser. Filter by channel (searchable
  dropdown), pick one of the days available in the guide (today highlighted), then add as many
  programmes as wanted, one after the other. Each programme gets its own reminder.
- There are **no automatic "all programmes on this channel" or keyword rules** in the panel:
  `channels` and `keywords` are saved as empty arrays. The backend still accepts them for
  backwards compatibility with older configs.
- `Testar` on a guide row (or on a saved reminder) shows the exact alert on the TV without saving
  it or marking it as notified.
- `alert.fromMin` / `alert.toMin`: the alert window around the EPG start time, in minutes
  (default -30 to +5). A programme can therefore be announced up to 30 min before and up to 5 min
  after it starts. Config migrations from the old `leadMin` keep working.
- One reminder per programme, remembered in `ctx.config.seen` (max 200) so a TV reboot does not
  repeat it. On the first guide load, programmes whose window has already passed are baselined;
  programmes still live inside the window can be announced immediately.

## Guide source

Default: `https://www.open-epg.com/files/portugal.xml.gz` - public, no key, ~708 KB compressed,
~4.7 MB XML, 282 channels, two days of listings, channel ids such as `RTP1.pt`, `SIC.pt`,
`TVI.pt`, `SportTV1.pt`. The site asks for at most 20 downloads per day, so the default refresh is
every 180 minutes (configurable 120-240). The site answers `429` with `Retry-After` when the limit
is hit. The **`source`** setting (in Settings) controls what happens next:

- `auto` (default): try open-epg first, then `iptv-epg.org` (7 days), then `epg.lat`; use the first
  one that answers. If all fail, obey the shortest `Retry-After` (up to 12 h).
- `primary`, `iptv-org` or `epg-lat`: use only that guide.

Alternative feeds use slightly different channel ids (`SPORTTV1.pt` vs `SportTV1.pt`,
`RTP.1.HD.pt` vs `RTP1.pt`, ...); the Shard maps them back to the primary ids, so channel packs and
saved reminders keep working after a fallback. A custom XMLTV gzip URL can still be set with
`feed.url`.

`channelPack` defaults to `meo`: the panel shows a curated list of the channels present on MEO in
Portugal (generic, news, sport, kids, movies, music and international channels that exist in this
feed), instead of all 282 feed channels. Switch it to `all` for the full list. Picked programmes are
stored in the config and remain after switching packs. The day strip only lists dates actually
present in the feed (currently about four, because the source is a two-day guide); today is marked.

XMLTV times are converted from UTC to Europe/Lisbon (WET/WEST) before display; comparisons use UTC
milliseconds, so daylight saving is handled without relying on the TV timezone.

## Style of the reminder

`mode` (`banner`, `full`, `both`, `overlay`), `level`, `sound`, `volume`, `theme`, `duration` and
`group` are all configurable in the panel. The Shard reads the installed Notification Center's
`/api` enums at start and on every refresh, and falls back to safe values for unknown ones.
`source` is always `epg-alerts`, and `group:false` is sent by default so repeated reminders show.
Sounds/filters/quiet hours belong to the Notification Center, not to this Shard.

When `mode` is `glass`, `overlay` or empty, the reminder is drawn as a glass scene: a dark blue card in the top right corner with **one** programme (channel and start time on the top line, the title over up to three lines, `daqui a N min` under it), in exactly the same style as the news card. One alert at a time: the Shard sends the earliest due programme and leaves the others
unseen for the next ticks, so a new card never goes out before the previous one has had its time
on the screen. The Shard builds the scene with `epgscene.js` and `scenes.js`; if the scene cannot
be built, or the mode is another one, the plain text banner is sent instead.

## Routes

Under `/plugins/epg-alerts/api/`:

| Route | What it does |
|---|---|
| `GET ui` | Panel page |
| `GET state` | Config, status, enums and recent log (internal) |
| `GET last` | Read-only public summary (`Access-Control-Allow-Origin: *`), no config or secrets |
| `GET channels?q=...` | Channels from the last guide, with `selected` flags (max 400), filtered by `channelPack` |
| `GET guide?ch=<id>&date=<YYYY-MM-DD>` | One channel's listings for that date, plus the available `days`, today and local times |
| `GET guide?q=<text>` | Search programmes by title/description across all channels |
| `POST config` | Save config; partial updates are merged and validated |
| `POST poll` | Force a guide refresh |
| `POST test` | Send one sample notification (`Desporto Teste`) with the current style |
| `POST test-program` | Send the real alert for a chosen programme, without saving or marking it as seen |
| `POST clearlog` | Clear the in-memory log |


## Shard constraints

Plain ES5, Node 4.4 compatible, UTF-8 sources, no `eval`, no downloaded code, no `exec`
permission, at most 20 files / 512 KB. The panel uses buttons and `addEventListener` only: the
Vetro dashboard iframe has no `allow-forms`. No keys, tokens or personal addresses in this repo.
