# Lumen

A Home screen for the Home key, in the style of [Glasshouse](https://github.com/rorygallagher2024/glasshouse) Home on LG TVs:
a large clock, the weather and up to four Home Assistant values at the top, then rows of apps and inputs (and, if you
want them, Home Assistant cards) over a wallpaper that changes with the time of day.

The Shard serves the Home page; a small TV app (`Lumen.wgt`, in the Apps2Samsung catalog and TV-Store, or from the
[project's releases](https://github.com/itsjustdeepred/lumen/releases)) opens it, and Vetro starts that app when
the Home key is pressed (Vetro → Launcher → Custom launcher). Setup is described in the
[project's README](https://github.com/itsjustdeepred/lumen#install). Its settings are the **Home** tab under Vetro Shards.

## What it talks to

- Vetro on 127.0.0.1: the app row from the launcher's lists, app icons, the list of inputs, and switching input.
- api.open-meteo.com and geocoding-api.open-meteo.com, only with the weather set to "From the internet": the
  current weather for the place you chose, every 15 minutes, and the place search on the settings page.
- Your Home Assistant, only if you connect it: the entities you put on the Home, and the services of the cards
  you press. The token is kept in the Shard's config and never sent anywhere else.
- raw.githubusercontent.com, only when you choose a wallpaper set, four JPEGs each time, every one checked against a
  SHA-256 fixed in `index.js` and refused (not written) on a mismatch:
  - Landscape and Abstract: from [glasshouse-wallpapers](https://github.com/rorygallagher2024/glasshouse-wallpapers),
    tag `v2`;
  - Hearth: from this project's own repository, `itsjustdeepred/lumen`, `main/wallpapers/hearth/`.

  Pictures you upload stay on the TV.

Nothing else is contacted and nothing about the TV or the network is collected.

## The Home's own port

The Home is served on port 8131 of every address of the TV, because Tizen does not let an app connect to another
package's process on 127.0.0.1 but does let it reach the TV's LAN address. A request from any other machine is refused
(403), as is a page from another origin.

## Commands it runs (`exec`)

- `app_launcher -s <appId>`: opens the app you picked on the Home (after `app_launcher -k <appId>` when Vetro's launcher
  list says that app must be closed first).
- `app_launcher -s org.tizen.tv-viewer`: shows the picture after you pick an input, as Samsung's Home does.
- `/usr/bin/dotnet …/lumen/bin/lumen-audio.dll state|set <n>|bt <address>`: the Audio tile, as root. A 9 KB .NET
  helper that reads and sets Samsung's speaker selection (`sound_manager_get/set_speaker_selection`), lists the paired
  Bluetooth devices (`bt_adapter_foreach_bonded_device`), connects one (`bt_audio_connect`) and reads one TV capability
  (`system_info_get_custom_bool`): the calls Vetro's launcher makes for its Audio output card. It starts no processes
  and opens no sockets. Only the outputs 0, 1, 2, 8, 9, 11, 12, 14, 17, 18 and a paired device's address are accepted.
  Its source is in the catalog under `helpers/lumen/` (and in the project's `helper/`), and CI rebuilds it byte for byte with .NET SDK 8.0.100
  (`node scripts/build-lumen-helper.cjs --check`). It travels as base64 in `audio-helper.json`, is written to
  `…/lumen/bin` with `base64 -d` once, and is run only when its SHA-256 matches the one in that file.
  - `lumen-audio.dll`: SHA-256 `0fa07383f3d86fcebe9aa5f0981dd49ba2f2e2e9e582c14db91d3ae0496a5ec8`
  - `audio-helper.json` (the file in the bundle): SHA-256 `509fbd70e2fe0d82a3a801156ee2ba747ee84d24cf4b220bbb72d6850ac8c05d`

Uninstalling an app from All apps goes through Vetro's `/components/action` (`uninstall`), only for a user package the
TV marks removable with nothing protected in it, never Vetro or this Home's app, and only after a second OK.

The app ids come from Vetro's own launcher lists and are checked against `[A-Za-z0-9_.-]`. Without `exec` it falls back
to Vetro's `/apps/launch`.

## Data

Settings in `ctx.config`. Wallpapers in `/opt/usr/home/owner/share/lumen/walls`, the audio helper in `…/lumen/bin`.

## The TV app

The Shard does nothing without its TV app, which the Home key opens. It is not in this repository: it is built from
[`wgt/`](https://github.com/itsjustdeepred/lumen/tree/main/wgt) of the project and published on its
[releases](https://github.com/itsjustdeepred/lumen/releases) as `Lumen.wgt` (unsigned: the installer signs it).

- The release that goes with this Shard version: `Lumen.wgt` 0.7.0, SHA-256 `16171564462c9b02facf996455edd537ea6b26a9565ec11aabd8fa8ee2256c44`.
- Package `LumenTV001`, app id `LumenTV001.Lumen`.
- Privileges in its `config.xml`: `http://tizen.org/privilege/internet` (to open the Home page) and
  `http://tizen.org/privilege/tv.inputdevice` (to receive CH +/−, used by the Home Assistant cards).
- It holds only a loading page (`index.html`, `loader.js`, `loader.css`, the icon). It asks the Shard's `/api/ping` on the
  TV's own addresses, read from `tizen.systeminfo` (port 8131; the address it found last time first, then 127.0.0.1) and, when one answers, moves to
  the Home page there. It loads nothing else. Its `access` and `allow-navigation` are open (`*`) because the TV's LAN
  address is not known when the app is built.

## Remote

Two looks: Glass (large clock and weather, rows in the middle) and Minimal (small clock, one row of square tiles along
the bottom with the inputs at its end, after Hearth for LG TVs). Arrows move, OK opens an app or switches input. On a Home Assistant card OK switches it; holding OK adjusts it
(left/right or CH −/+). Holding OK on an app opens a menu: move or remove on the Home row; open, add to Home or
uninstall in All apps. The All apps and gear tiles move like the apps; the gear tile (quick settings), the TV tile (live TV)
and the Audio tile (sound output: ↑ ↓ and OK; both can be turned off in the settings) and Samsung's own Home can leave the Home and always stay in All apps, to come back from there; the All apps tile always stays. Back does nothing on the Home.

Tested on a Samsung TV with Tizen 9.0 and Vetro 0.7.3. Written with the help of an AI coding assistant (Claude);
the author reviewed it and tested it on that TV.
