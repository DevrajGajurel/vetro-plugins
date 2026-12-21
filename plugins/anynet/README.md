# Anynet+ inputs

A Vetro Shard that puts the TV's inputs on a **Control center card** (Down on the launcher's apps row): the HDMI-CEC
devices the TV knows (its Anynet+ list, also the ones behind a soundbar, a receiver or an HDMI switch) and the HDMI
ports that have something plugged in but no CEC, plus sources without CEC behind a CEC switch that you add by hand
with their physical address. OK on a row opens it the way Samsung's Anynet+ menu does. A page in the
Vetro dashboard sets the card up and has an **HDMI-CEC log** and a **frame sender**.

## What it needs

- **Vetro 0.7.0 or later** for the card, with root (the Shard asks for `exec`).
- Samsung's CEC service, `hdmicec-service`, with its D-Bus API `org.tizen.tv.HdmiCec` (Anynet+ on).
- For the log: the TV's .NET runtime at `/usr/bin/dotnet` (3.1 or later) on 32-bit ARM. Nothing is installed by this Shard.
- The card on: **Vetro UI → Launcher → Control center**, switch **Inputs** on.

## What the card does

| Row | The row shows | OK |
| --- | --- | --- |
| a CEC device from the TV's list (`PlayStation 5`, `SHIELD`) | its HDMI port, or `active` when it is the active source | `ConnectToDevice(name)`: the TV sends `<Set Stream Path>`, the device wakes up and becomes the active source, a CEC-aware switch on the way follows, the TV changes to its input. When the TV answers that the device is the active one already and sends nothing (after a device added by hand, when the switch is on the other input), the Shard sends `<Set Stream Path>` to the device's address if it has learned it, otherwise `<Request Active Source>`: the device says `<Active Source>` again and the switch follows it |
| a remembered CEC device the TV does not list now (it slept through the TV's start) | `not seen` | the same; when the TV refuses: `<Set Stream Path>` to the device's address if the Shard has learned it (the device wakes up and a switch on the way follows), otherwise, with the fallback on, the device's HDMI port |
| an HDMI port with something plugged in and no CEC device | its name, `active` when shown | the port's source key (`XF86DiscretHDMI<n>`), as Vetro does for inputs |
| a device added by hand (a PC behind a CEC switch), with its physical address | its HDMI port, or `active` after its OK while the TV stays on that port and no other CEC device becomes the active source | the source key of the address's HDMI port (skipped when a read from the last 4 s shows the TV on it already), then 2 s later `<Set Stream Path>` from the TV to the address, sent twice 1.5 s apart, so a switch or soundbar on the way selects that input |
| `TV` (option) | `active` when the tuner is shown | the TV source key |

The card is read when the Control center opens (one `busctl` round on the TV, at most 2.5 s; an older list is shown with
a note if the TV is slow). It never turns anything off: every row only selects an input.

**Options** (the Shard's page): which rows are on the card, their names and order, what the right side shows (port and
`active`, only `active`, nothing), audio systems (soundbar, receiver), a `TV` row, ports with nothing plugged in,
remembering CEC devices (on by default, up to 20: the one learned or changed longest ago goes first; **Forget** removes
one), and the HDMI-port fallback (on by default; behind a
soundbar or a switch that port is the soundbar's, so a switch stays on its current input).

**Devices without CEC** (the Shard's page, up to 8): a name and a physical address. The address is the TV's HDMI port,
then the input on each device on the way: `3.1.1.0` is HDMI 3, input 1 of the soundbar there, input 1 of the switch
behind it. The switch's numbers are the ones it uses in CEC, which are not always the ones printed on it; a CEC device
on the same switch shows its own address in the log (`Report Physical Address`), and only the switch's digit differs.
It works only when the switch follows `<Set Stream Path>`; one that ignores CEC stays where it is, and the row then only
selects the TV's HDMI port. Without CEC the TV cannot tell when such a device is shown, and it goes on naming the CEC device that was the active source before. So the card marks the device added by hand `active` after its own OK, and takes the mark off that earlier CEC device, while the TV stays on that HDMI port and names no other CEC device. It cannot see the earlier device taking the input back by itself (the TV's answer does not change): the mark then stays until the next OK.

**Addresses of CEC devices.** Samsung's API gives a device's name and HDMI port, not its physical address, and the TV
keeps its device list in memory only. It does save one address: that of the device behind a soundbar or receiver that
became the active source last. The Shard reads it with the list, and when the TV names another device as the active one
than at the read before, it keeps that address with the remembered device (the page shows it under
**Where**; **Forget** drops it). So a device gets its address the first time it becomes the active source while the Shard
is on, and from then on the card can reach it when the TV cannot: asleep and missing from the TV's list, or behind a
switch that is on another input. A device plugged straight into the TV needs none.

**Limit:** the TV does not poll for CEC devices. It adds one when the device announces itself, so a device that slept
through the TV's start is missing from its list (and from Samsung's own Anynet+ menu) until it speaks.

## HDMI-CEC log and sender

- **Log**: what the TV sends and receives on the CEC bus, decoded (addresses with the devices' names, about 90 message
  names, keys, power states, physical addresses, OSD names). The TV's CEC chip only passes on frames addressed to the TV
  and broadcasts. It runs only while the page is open and polls it: the page keeps a keepalive file fresh, and the
  helper stops 15 s after the polling stops. **Start log** shows frames from that moment on: earlier runs stay in
  `cec.log` but are not shown, since a line has a time and no date. After a frame the TV sent, the log shows the
  chip's report: acked, not acknowledged by the device it was sent to, or a status when it did not go out.
- **Whole bus (optional)**: frames between other devices can be added from a separate CEC sniffer on the line that
  serves `GET /api/cec/log` (for example the ESP32 of [ugreen-switch-cec](https://github.com/sSpeaker/ugreen-switch-cec)).
  Empty by default; nothing is contacted until you enter an address, and only an `http://` address on the home network
  is accepted: a private IPv4 address (10.x, 172.16-31.x, 192.168.x) or a `.local` name, with an optional port.
- **Send**: a frame typed as hex (`08:8F` = the TV asks Playback 2 for its power status; several frames separated by
  `;`) is written to `/dev/micom-cec` as `[length][frame]` by Vetro's service (the device is mode 0666), and the TV's
  CEC chip puts it on the bus. The source address in the header is sent as typed. The page offers harmless examples per
  device (power status, OSD name, physical address, a key press and release).
- The micom reports every sent frame on its read queue (`0xE0|n 99 <opcode> <status>`), so `hdmicec-service` also gets
  the reports of frames sent from here. On the tested TV it ignored them: a frame sent 15 ms before the service's own
  `<Set Stream Path>` (from **Open** on the card) got its report first (`99 8F 02`), the service went on to its own
  report (`99 86 01`), and `ConnectToDevice` succeeded. It seems to match a report by its opcode, so sending the same
  message the service is sending at that moment could be taken for its own.

## Permissions

`exec`, for the commands below (all through Vetro's root agent).

### Commands it runs

| Command | Purpose |
| --- | --- |
| `echo … \| base64 -d \| sh` | pass a fixed script to Vetro's root agent |
| `busctl --timeout=2 call org.tizen.tv.hdmicec /org/tizen/tv/hdmicec org.tizen.tv.HdmiCec GetDeviceCount / GetDeviceName / GetDeviceType / GetDevicePortNum / GetActiveDeviceName / GetDeviceInfoByHdmiPort` | read the TV's CEC device list (the card, the page) |
| `head -c 262144 /opt/usr/home/owner/apps_rw/com.samsung.tv.csfs/data/.sourceCache` (or `com.samsung.tv.home.media`) | read which HDMI ports have something plugged in, as Vetro does |
| `vconftool get memory/system/source_type` | which input is shown |
| `vconftool get db/hdmicec_service/second_depth_address` | the address Samsung's CEC service saved for the device behind a soundbar or receiver that became the active source last (read with the list) |
| `busctl … ConnectToDevice s <name>` | OK on a CEC row |
| `/usr/bin/input_keyevent XF86DiscretHDMI<n>` / `XF86DiscretSourceTV` | OK on a port row, the TV row or a device added by hand, and the fallback |
| `ps -eo args` | whether the log helper already runs |
| `/usr/bin/dotnet cecspy.dll --check-platform`, then `setsid … /usr/bin/dotnet cecspy.dll spy 3600 <keepalive>` | start the log helper in the background (page **Start log**) |

Writing a frame to `/dev/micom-cec` (the sender, and `<Set Stream Path>` for a device added by hand) needs no command: Vetro's service opens the device itself.

### The helper: cecspy

`CecSpy.cs` (this folder) is built by `scripts/build-anynet-helper.cjs` with .NET SDK 8.0.100 (`helpers/anynet/`) into
`cecspy.dll`, shipped gzip + base64 as `cecspy.dll.gz.b64`. CI rebuilds it and fails unless the payload, the bundle and
the pin in `index.js` match. The Shard checks the SHA-256 again before it writes the DLL to its folder.

- `cecspy.dll` SHA-256: `2c46f0f8bd08f920c88698297d0ef2a5d8f09da0d96d2ceded202077527ecfb7`
- What it does as root: attaches with `ptrace` (`PTRACE_SEIZE`) to the threads of `hdmicec-service`, stops them only at
  system calls, and prints the bytes of every `read`/`write` on its `/dev/micom-cec` descriptor. It reads registers and
  memory (`PTRACE_GETREGS`, `PTRACE_PEEKDATA`), never writes them, never writes to the device, and opens no network
  connection. Its loop blocks in `waitpid` and runs only when a thread of the service stops; a watchdog thread checks
  the keepalive and the deadline once a second and, to end the run, sends the service a `SIGCONT` (harmless: the
  service is not stopped) so the loop wakes at once; that signal is not passed on. It detaches after 3600 s, 15 s after
  the keepalive file stops changing, or on SIGTERM; if it dies the kernel detaches it and the service runs on.
- Why ptrace: the micom driver keeps a single read queue and wakes one reader, so a second reader of `/dev/micom-cec`
  would take frames away from the TV. The log shows what `hdmicec-service` reads and writes on its descriptor: on the
  tested TV it is the only process that holds `/dev/micom-cec`, and `libhdmi-cec-impl-sec.so` (its backend) the only
  library that names it. Firmware where another component also reads the device (some list `libbm-nodemanager`) would
  show only the service's share.
- `--check-platform` refuses anything but 32-bit little-endian ARM (the register layout is ARM EABI); `--self-test`
  checks the system-call decoding.

## Network

None by default. Only if you enter a CEC sniffer address: `GET <address>/api/cec/log?n=60` once a second while the log
runs, read only. No other host.

## Data it keeps

In the Shard's folder on the TV: `config.json` (row names, hidden rows, order, options, the sniffer address, and the
remembered CEC devices: name, type, HDMI port and, once learned, physical address; the devices added by hand: name, physical address), `cec.log` (the log, cut at 2 MB), `cec.keepalive`, and `tool/cecspy.dll`
with its runtime config. Removing the Shard in Vetro deletes them.

## Tested

Samsung **TQ65S93CATXXC** (2023), Tizen **9.0**, firmware **T-PTMCDEUC-0090-2220.4**, Vetro **0.7.3**, with an NVIDIA
Shield and a PS5 behind an HDMI switch behind a Samsung soundbar on HDMI 3:

- The TV's CEC API: the device list, `ConnectToDevice` for both devices (the TV sent `0F:86:31:30`, the switch
  followed, the Shield woke up and became the active source), and a refused `ConnectToDevice` (`i -1`) for a device the
  TV did not list.
- The card as Vetro's launcher reads it (`/plugins/launcher/api/card`): PS5, Shield and HDMI 1 with their values.
- cecspy following `hdmicec-service` for 20–30 s at a time: every frame matched an independent bus sniffer, the service
  kept working, and the helper detached by itself. Raw frames written to `/dev/micom-cec` went on the bus, including one
  with another source address.
- This bundle (0.7.2) installed from a file: the Shard wrote `cecspy.dll` with the pinned SHA-256, `--check-platform` and
  `--self-test` passed on the TV's runtime, and after the keepalive stopped the helper detached (`TracerPid` back to 0).
- On the TV: the **Inputs** card in the Control center opened the Shield and the PS5, and its HDMI 1 row switched to
  HDMI 1; on the page, **Send a frame** put the frame on the bus with its reply in the log, and **Start log** /
  **Stop log** started and stopped the helper.
- A 10-minute log run (0.7.2, `CLK_TCK` 250; CPU per minute from `/proc/<pid>/stat`):
  - `hdmicec-service`: 2 ticks a minute without the log, 19–34 with it (about 0.1–0.2 % of one core);
  - cecspy: 44–66 ticks a minute (about 0.3–0.4 %), 202 in its first minute (.NET start);
  - `GetDeviceCount` round trip: 21–31 ms without the log, 21–43 ms (mostly 29–36) with it;
  - **Stop log**, closing the tab (the page sends a stop on `pagehide`) and a keepalive left to go stale (no stop at all,
    detached after 16 s) each ended with `TracerPid` 0 on all 9 threads of `hdmicec-service`.
  - The card while the log ran: OK on the PS5 made the TV send `<Set Stream Path>`, and the PS5 was the active source
    0.34 s later.
- 0.7.3 (the page only: Vetro's colours, panels and switches, POST bodies as `text/plain`) installed from a file on
  Vetro 0.7.4: the page listed the inputs, **Save** kept the options, **Start log** / **Stop log** started and stopped
  the helper; checked at 1280 px and at 390 px (no sideways scroll of the page), in dark and light mode.
- 0.8.0 on Vetro 0.7.5: a device added by hand on the page (a wrong address was refused with its reason), its row on the
  card next to the CEC devices, and OK from the page: the Shard pressed the HDMI key, then sent `0F:86:31:10`
  (`<Set Stream Path>` 3.1.1.0) twice, 1.5 s apart, both acknowledged by the micom.
- 0.8.1, the TV on: OK on the PC row through the launcher's card route (`card-select`) answered `result ok`, the TV was
  on HDMI 3 and the row read `active` while no CEC device was the active source.
- 0.8.1 with a PC (no CEC) added by hand as `3.1.1.0`, on a switch that follows `<Set Stream Path>` behind the soundbar
  on HDMI 3: OK on its card row brought the TV to HDMI 3 and the switch to the PC.
- 0.8.2, the same PC: after the page had read the TV on HDMI 3 and the input was changed to HDMI 1 with the source
  key, **Open** about 7 s later pressed the HDMI 3 key again and the TV went back to HDMI 3.
- 0.8.3 on Vetro 0.7.6, with a PS5 (CEC) and the PC added by hand on the same switch, the switch asked for its input
  after each step (it answers `<Set Stream Path>` 3.1.0.0 with `<Routing Information>`):
  - PS5 active, OK on the PC: the switch reported 3.1.1.0 and the card ticked the PC and no longer the PS5, which the TV
    still named as the active device (0.8.2 ticked the PS5).
  - OK on the PS5 after that, before the Shard had its address: `ConnectToDevice` answered `i 0` and the TV sent nothing
    (0.8.2 left the switch on the PC); the Shard sent `0F:85`, the PS5 said `<Active Source>` 0.2 s later and the switch reported 3.1.2.0. Twice each way.
  - **Start log** showed no frames of earlier runs; the report of a frame nobody acknowledged (`9A`) read
    "not acknowledged" instead of Raw; a query with a stray `%` answered 200 and left the Shard's error count at 0
    (0.8.2: 500, and three in a row switch a Shard off); a 20 KB body answered 400 (0.8.2: no answer).
  - Addresses: after OK on the PS5 and on the Shield, the Shard had kept 3.1.2.0 and 3.1.3.0 for them (the TV's saved
    address read `49 32`, then `49 48`). From the PC back to the PS5 then went by `0F:86:31:20`, and the switch reported
    3.1.2.0.
  - A sleeping device: the Shield asleep and gone from the TV's list after the TV's standby (`not seen`), OK on its row:
    `ConnectToDevice` refused, the Shard sent `0F:86:31:30` twice, the Shield reported its address 1.5 s after the
    first frame and became the active source, the switch reported 3.1.3.0 and the card ticked the Shield. With 0.8.2
    that OK only pressed the HDMI 3 key.
  - Not seen on the TV with 0.8.3: a 16-byte received frame (the soundbar sent none during the run); the test uses a
    line captured with 0.8.2, where it showed as Raw.
