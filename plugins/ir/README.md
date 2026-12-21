# IR remote

A universal IR remote on the TV, with the TV's own IR receiver and emitter: a library of named codes, a live log of
everything the receiver hears (decoded with 219 IRP protocols), about 292,000 devices from four remote databases as
virtual remotes, **your own remotes** laid out on a grid, each of them also **an app on a phone**, and sending either
from the TV or from the Samsung smart remote's own IR LED.

**Control center card "IR remote":** it shows only the codes you tick under **Card** in the code list (up to seven,
none at first), and OK on a row sends that code from the TV's IR emitter, once. A row that is not one of your ticked
codes does nothing. A **macro** on the card is started and then runs on its own, because a macro can take longer than
the 10 seconds a card has to answer: its row reads "Running…", OK on it while it runs does nothing, and if it fails the
row reads "Failed" with the reason in the card's note.

Source, tests and the tools that build the data: https://github.com/sSpeaker/vetro-ir

## My remotes

Remotes made from the saved codes, on the Shard's page: New, then Edit. Each button is placed on its own on a grid of 2
to 8 columns: click an empty cell to add one, drag it to move it, drag its corner to resize it (up to the full width and
6 rows high). Every move snaps to the grid, and a button never overlaps another. A button has its own code, label or
symbol (drawn as an icon, the same on every phone), shape (rounded, square, round, pill) and colour, and sends from the
TV or from the smart remote. "Add all saved codes" fills the free cells. Up to 20 remotes of 150 buttons.

A button can **repeat while it is held** (for volume or channels; off by default): it is sent again once the TV has
answered the send before, not sooner than 450 ms after the press. A tap stays one send. A hold ends after 60 sends, or
when the page goes to the background or loses focus.

## Macros

A saved code of the kind **Macro** sends up to 12 of your saved codes one after another, each followed by its own
pause (0 to 5 seconds). It is a code like any other: put it on a remote's button or on the Control center card, send it
by name from another device, from the TV or from the smart remote. It stops at the first step that fails and says
which one. A macro cannot hold another macro (refused when it is saved, imported or run), and a held button never
repeats one. Macros run one at a time, and a macro that is running or waiting its turn is not started a second time,
so a second press cannot undo the first. A request that runs a macro answers when it has finished (up to about a
minute); the Control center card is the exception, above. **Switching the Shard off** ends a macro between its steps and
drops everything that is queued: nothing is sent after it.

## A remote as an app on a phone

Every remote also has its own page, shown under it in Edit:
`http://<tv>:8099/plugins/ir/api/r/<id>?k=<key>`. It is drawn like a physical remote: a rounded body, raised keys that
sink when pressed with a short vibration, an IR window that blinks on every send, and an OLED black page in the dark
theme. `k` is the remote's own secret (20 hex digits, made when it is saved): without it the page and its keys answer
403, so another web page cannot press them. Vetro refuses requests from a sandboxed page there (origin "null"), so a key
loads `r/<id>/press.js?k=<key>&b=<button>` as a script, which carries no Origin.

**The key travels in the address.** Over `http://<tv>:8099` the address, and so the key, crosses your home network in
clear text: anyone who can see that traffic, or the phone's browser history, can press that remote's keys (only that
remote's, and only its saved codes). Behind an HTTPS proxy (below) it is encrypted. **New address** next to the link
makes a new key: the old address stops working at once, and phones that had it need the new one.

**All remotes in one app:** with more than one remote, a second link, `.../r/all?k=<key>`, opens one page with a tab
for each remote. It has its own key (and its own New address); that key also presses the keys of every remote.

To put it on a phone's home screen:

- **iPhone / iPad (Safari):** Share, then Add to Home Screen. It opens full screen with its own icon, over plain
  `http://<tv>:8099` too.
- **Android (Chrome):** Menu, then Add to Home screen. Over `http://<tv>:8099` this is a shortcut that opens in the
  browser. To install it as an app (full screen, no address bar) Chrome needs:
  1. **HTTPS**: a reverse proxy with a certificate in front of the TV, for example `https://vetro.example.home`;
  2. that proxy sends Vetro what it accepts: `Host: <tv ip>:8099`, and the browser's own `Origin` rewritten to
     `http://<tv ip>:8099` (Vetro refuses other hosts and origins);
  3. Vetro's sandbox removed for these pages only: `proxy_hide_header Content-Security-Policy` on
     `/plugins/ir/api/r/`, so Chrome can read the page's manifest. Every other Shard page keeps the sandbox.

  Then Menu, Install app. The phone has to reach the proxy's name (home Wi-Fi and its DNS).

An nginx example (tested with Nginx Proxy Manager):

```nginx
set $vetro_origin $http_origin;
if ($http_origin = "https://vetro.example.home") { set $vetro_origin "http://192.168.1.50:8099"; }
location / {
  proxy_pass http://192.168.1.50:8099;
  proxy_http_version 1.1;
  proxy_set_header Host 192.168.1.50:8099;
  proxy_set_header Origin $vetro_origin;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection $http_connection;
}
location ^~ /plugins/ir/api/r/ {
  proxy_pass http://192.168.1.50:8099;
  proxy_set_header Host 192.168.1.50:8099;
  proxy_hide_header Content-Security-Policy;
}
```

## Backup and sharing

**Export** writes every saved code, macro and remote into a box on the page as one JSON text, to copy or (when the page
is open on its own, outside the dashboard's sandbox) to save as a file. The phone addresses are not part of it. The
codes can also be exported as a Flipper `.ir` file of raw timings. **Import** takes either text, pasted or read from a
file: a code that is here already (the same code, or the same signal saved another way) is not added twice, a remote
that is here unchanged is left alone, and an imported remote gets its own address. Nothing leaves the TV by itself.

## Permissions

`exec`: the IR devices (`/dev/lirc0`, `/dev/lirc1`) and the Bluetooth service that reaches the smart remote are for
root only.

## Commands it runs

| Command | Why |
| --- | --- |
| `dotnet irtool.dll send <hz> <duty> <timings>` (in the Shard's `bin/` folder) | send a code from the TV's IR emitter (`/dev/lirc0`) |
| `systemd-run --unit=vetro-ir-monitor --collect -p Nice=-15 ... dotnet irtool.dll monitor <folder>` | read the TV's IR receiver (`/dev/lirc1`) after Start on the IR log (the log opens paused); appends frames to `rx.log` in the Shard's folder and stops by itself 20 s after the page stops asking |
| `gdbus call --system --dest org.projectx.bt_product ... service_request_product 1 <request> ...` | the TV's Bluetooth service: read the paired smart remote's address (0x1079) and connection state (0x107f), load the library's codes into the remote's universal-remote memory and press a key there (0x1071). Only when you press Remote |

Every command goes through `echo <base64> | base64 -d | sh` (quotes do not survive the way to Vetro's root agent),
with a 10 second timeout (8 for `gdbus`).

`irtool.dll` is built from [`helpers/ir/Program.cs`](../../helpers/ir/Program.cs) (.NET SDK 8.0.100,
`node scripts/build-ir-helper.cjs --check`) and carried in the bundle as `irtool.dll.gz.b64`. DLL SHA-256:
`038fc2fb6613153bb9bf627196c5f6586e117a497b7faede572995158c8c9310`, pinned in `index.js` and checked before the DLL is
written out. It has two commands, `send` and `monitor`, runs as root with the TV's own `dotnet`, uses only libc and
only opens `/dev/lirc0`, `/dev/lirc1` and the Shard's folder; it refuses to run anywhere but on 32-bit ARM. The smart
remote is reached with `gdbus` above, not by the helper.

## Network

HTTPS GET only, to the two hosts below and nowhere else: the Shard checks every address before it connects and does
not follow a redirect. Nothing about the user, the TV or the network is sent.

| Host | What |
| --- | --- |
| `raw.githubusercontent.com/sSpeaker/vetro-ir/main/data/` | the data packs, only when you press **Download** on the page (about 10 MB, gzip; each SHA-256 is pinned in `data-packs.json` and checked before it is unpacked). See [Data packs](#data-packs) |
| `raw.githubusercontent.com` (`pickysysadmin/logitech-harmony-ir-archive`, `Lucaslhm/Flipper-IRDB`, `probonopd/irdb`) | a database's lists and a remote, when you open them |
| `api.github.com` | the file list of Flipper-IRDB |
| an IR sniffer on your network (optional, plain http) | if you enter its address on the page, its log is read while the IR log runs (after Start) |

## Data it keeps

- `ctx.config`: the code library with its macros, My remotes (layout, labels, the code of each button, each remote's
  secret key), the key of the app with all remotes, the optional sniffer address and which code sets are loaded into
  the smart remote.
- `.data-ir` beside the Shard folder (kept across updates, about 100 MB with the data packs): the data packs,
  downloaded lists and remotes, and `rx.log` while the receiver runs.

## Data packs

The model search without a brand, the Harmony categories, the Xiaomi codes and Find on a log row need four files built
off the TV: the Harmony model list and device types, the Xiaomi code sets and the "which devices send this code" index.
They are data, not code. The page offers **Download** (about 10 MB); nothing is fetched before you press it. Each file's
SHA-256 is pinned in `data-packs.json` of this Shard version, checked before anything is unpacked, and a new version
downloads only the files that changed.

**They are hosted in the author's repository, [sSpeaker/vetro-ir](https://github.com/sSpeaker/vetro-ir) (`data/`).**
If that repository or file is gone, Download fails and says so; everything else keeps working: the code library, the
log, sending and receiving, My remotes, the phone pages, the smart remote and browsing Flipper-IRDB and irdb.

## Databases and their terms

| Database | What the Shard uses | Terms |
| --- | --- | --- |
| [Flipper-IRDB](https://github.com/Lucaslhm/Flipper-IRDB) | its files, downloaded from GitHub when you open a remote; the code index holds only file paths and decoded codes | CC0 for contributions from its dedication on; the files themselves are not redistributed here |
| [irdb](https://github.com/probonopd/irdb) | its CSV files, downloaded from GitHub when you open one; the code index holds only file paths and decoded codes | Contains/accesses irdb by Simon Peter and contributors, used under permission. For licensing details and for information on how to contribute to the database, see https://github.com/probonopd/irdb. Its maintainer was told before use, as its terms ask, and welcomed it ([probonopd/irdb#268](https://github.com/probonopd/irdb/issues/268)) |
| [Logitech Harmony IR archive](https://github.com/pickysysadmin/logitech-harmony-ir-archive) | devices downloaded from GitHub when you open one; the data packs hold derived lists (device id, type, brand, model) and the decoded codes of its code sets | the archive's author dedicated it to the public domain (CC0). The data itself was captured from Logitech's Harmony service; Logitech gave no licence for it |
| Xiaomi Mi Remote database, from [ysard/mi_remote_database](https://github.com/ysard/mi_remote_database) | the decrypted timings of its code sets, in a data pack | the codes are Xiaomi's; ysard's tool that decrypted them is AGPL-3.0, and Xiaomi gave no licence. They are published for interoperability, and the pack is removed if Xiaomi asks |

## Tested

Samsung S93 (Tizen 9, firmware T-PTMCDEUC-2220.4), Vetro 0.7.5 and 0.7.6, its SolarCell remote (firmware E1371440):

- sent from the TV and read back by the TV's receiver: NEC1, Sony12, RC5, RC6, JVC, Samsung36, Denon, Sharp,
  Mitsubishi; an IRremoteESP8266 sniffer decoded the TV's NEC, Samsung, LG, JVC, Panasonic and Sony codes the same;
- a soundbar remote (Samsung36) received, also with the screen off;
- sent from the smart remote's IR LED (codes loaded over Bluetooth): a Samsung36 and an NEC code, read back by the
  TV's receiver;
- data packs downloaded and checked; database browsing, model search and Find on a log row in the dashboard;
- My remotes: a remote laid out, moved, resized and used in the dashboard; its phone page at 390 px in dark and light
  theme, keys sent from the TV and from the smart remote; on an Android phone over `http://`; installable over HTTPS
  behind Nginx Proxy Manager (Chrome reports no installability errors);
- again on Vetro 0.7.6 (send and echo, receiver, data packs, databases, Find, the smart remote's state, phone pages, the
  page in the dashboard);
- the .NET Core 3.1 `irtool.dll` (it runs on 3.1.3 there too) against the .NET 6 one, five frames each: NEC, Samsung36
  and Sony12 sent and read back complete and decoded exactly by both;
- the IR log opens paused: the receiver and the sniffer start only after Start and stop after Pause;
- 0.15.4: send and echo, the receiver stopping 1.4 s after Pause, the search across the four databases, devices of
  Harmony, Xiaomi and irdb, Find, a phone page over HTTPS with a key press, the page in the dashboard;
- 0.16.0: a macro of two codes with a 0.6 s pause sent and heard back by the TV's receiver; a held key on the phone
  page over HTTPS (4 sends in 3 s: a send takes about half a second), one send for a tap and for a key that does not
  repeat; the app with all remotes; the backup panel inside the dashboard (export, copy, a file read into the box).

It was also run off the TV with a stand-in for Vetro (`tests/shard.test.cjs` in
[sSpeaker/vetro-ir](https://github.com/sSpeaker/vetro-ir): every route, 104 checks, 125 with downloads) on Node 4.4.7,
12.4.0 and 22, and its page was driven in a browser (macros, held keys, export and import, the app with all remotes,
new addresses). On Node 4.4.7 the downloads ran with the certificate check off, for the test only: that Node's own
2016 CA list does not know GitHub's chain. What a TV with Node 4.4 trusts was not checked.

Samsung Q80A (Tizen 6.0, firmware 2310.0, .NET Core 3.1.3), `irtool.dll` alone, run by hand (the Shard itself, its
page, the card and the smart remote's IR LED were not tried there):

- sent from the TV and read back by the TV's receiver: NEC (67 values) and a 152-bit Mitsubishi Heavy frame (307
  values), one bit misread in one of the two long frames;
- commands captured from an air conditioner's own remote, sent from the TV, and the air conditioner obeyed them.

Not tried: other TV models or remotes, a TV with Node 4.4. The Control center card was not checked on the TV.
