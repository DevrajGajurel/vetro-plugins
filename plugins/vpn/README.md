# VPN

A WireGuard VPN on the TV itself, with no router setup or USB stick. A **VPN** tab switches it on and off, sets the
kill switch and keeps it connected after a restart or a drop, with two providers:

- **NordVPN:** pick a country, or let NordVPN recommend the fastest server. You need a NordVPN subscription and an
  access token: Nord Account → NordVPN → Set up NordVPN manually → Generate new token.
- **WireGuard (your own config):** profiles made from WireGuard config files (`.conf`), from a provider's website
  (Mullvad, Proton VPN, Surfshark, IVPN, AirVPN, Windscribe…) or from your own server (wg-easy, a router, a NAS).
  Paste the file or load it, give it a name, pick it. Up to 20 profiles, one server each.

The token and the profiles, keys included, are kept on the TV only and never shown again. **Reset VPN** (second
click to confirm) turns the VPN off and deletes the token, every profile, the settings and the log, as after a fresh
install; the VPN program stays.

> [!IMPORTANT]
> **The in-memory fallback works around the TV firmware's signature check.** Some firmware runs only native
> programs signed by Samsung (UEP/SFD): even as root, executing an unsigned program fails with *Operation not
> permitted* and the kernel logs `file … is not signed`. `vpn` is not signed by Samsung. When a direct `vpn version`
> probe from `/dev/shm/vpn.d` does not exit 0 and print the pinned version (`1.2.0`), the Shard instead uses the
> TV's Samsung-signed `/usr/bin/dotnet` to run `uep-loader`, a small **unsigned managed assembly**, as root. That
> assembly reads the pinned unsigned native `vpn` ELF as data, maps writable and executable anonymous memory, copies
> the program and a native ARM thunk into it, and jumps to its entry point. In plain terms: **it lets the unsigned
> `vpn` program execute with root privileges on a TV whose firmware would otherwise refuse it, without Samsung
> having verified a signature for that native code.** It is not a kernel patch and does not disable signature checks
> globally, but it is deliberately a bypass of that firmware gate. Samsung does not support this. A firmware update
> may block anonymous executable memory or managed loading and stop the fallback from working.
>
> It is used only after the direct probe is refused, and the loader is accepted only when its own `vpn version`
> probe prints the pinned version and exits 0. The only program it runs is the one whose SHA-256 the Shard pins. The
> version printed is checked, not just the exit status: on the TVs in
> [#49](https://github.com/andrearicci93/vetro-plugins/issues/49) and
> [#70](https://github.com/andrearicci93/vetro-plugins/issues/70) the shell returned 0 for the refused direct exec.
> If both paths are refused, the tab says so and the Shard stops trying to connect.
>
> **Confirmed working:** Q60B (Tizen 6.5, split profile), S99H (Tizen 10, WireGuard profile), QN85D (Tizen 8,
> connected through the loader), and the loader ran successfully on a reporter's Tizen 9 TV. The first three used
> the final 1.1.3 build, then still named `nordtv`; 1.2.0 is the same loader with neutral names and paths and has
> not yet been field-tested under the new name. **Not yet confirmed end to end:** the QN85F (2025) in #49,
> [vetro#364](https://github.com/andrearicci93/vetro/issues/364) and the S90H on Tizen 10 in
> [piecifra/nordtv#1](https://github.com/piecifra/nordtv/issues/1).

## What changed in 1.2.0

- **Neutral names.** The engine executable is now `vpn` instead of `nordtv`: `/opt/vpn/vpn` persistently and
  `/dev/shm/vpn.d/vpn` at runtime. The loader lives in `/opt/vpn/uep-loader`, the source in `plugins/vpn/core/`, the
  Go module is `github.com/piecifra/vpn-for-vetro`, status output starts with `vpn:`, and the pinned helper is
  `helpers/vpn-1.2.0.gz`. The `vpn` executable reports version `1.2.0`.
- **State migration.** On the first install of this version, the Shard stops a running `nordtv` engine (direct or
  loaded; also the pre-1.1.2 `/dev/shm/nordtv` form) and imports `/opt/nordtv/{config,token,log,profiles}` into
  `/opt/vpn` without overwriting anything already there. The old folder is left untouched so going back to a 1.1.x
  Shard still finds its settings. Tokens and WireGuard profiles need not be entered again. The legacy `/tmp/nordtv.*`
  markers of versions through 1.1.1 remain recognised for cleanup.
- **Compatibility names kept internally.** The TUN interface is still `nordtun`, the firewall chains
  `NORDTV`/`NORDTV_DNS` and the routing table/fwmark unchanged. Those names are not user-visible; keeping them lets
  `vpn down` remove rules left by older releases. The in-memory loader's private `NORDTV_LOADER*` environment markers
  also remain.
- The loader selection, `/sbin` PATH fix, and all earlier tunnel behaviour are unchanged from the validated 1.1.3
  build described next.

## What changed in 1.1.3 (as nordtv)

- The Shard now installs a small in-memory loader (`helpers/uep-loader`, embedded in `loader-data.js`) and uses it
  when a direct `vpn version` probe fails to exit 0 and print `1.1.3`. The loader runs the same pinned `vpn`
  through the TV's signed `/usr/bin/dotnet`, maps anonymous executable memory and jumps to it; it is not a kernel
  patch and only runs the SHA-256 pinned program. Both probes require the pinned version on stdout: the refusal can
  return exit status 0 in some Tizen shells (#49, #70), so the status alone is not a reliable test.
- Under the loader the Shard starts `up` itself, because `vpn start` re-execs `/proc/self/exe` (which is `dotnet`
  in that case). It applies the same settings, writes `ENABLED=1`, redirects the log, waits for the pid file and
  cleans up on failure. Before the first install it reports **preparing**, not refused.
- **Every staged command exports `PATH` with `/usr/local/sbin:/usr/sbin:/sbin` first.** Some root agents, reported on
  Tizen 10 in #70, provide only `/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games`. `vpn` calls `ip`,
  `iptables` and `ip6tables` by name, and the Shard's leftover check does too. With the in-memory loader working,
  the S99H then reached interface setup and failed with `exec: "ip": executable file not found in $PATH`; `/sbin/ip`
  and `/usr/sbin/ip` were present. The exported value is inherited by a direct `vpn`, through the loader into the
  Go process, and by a daemon started with `setsid`. The original variables are kept after the sbin directories.
- **End-to-end tested only on my Q60B (Tizen 6.5)**, with a split WireGuard profile and with a `noexec` tmpfs over
  `/dev/shm/vpn.d` to force the fallback; the loader installed from the bundle and was selected automatically.
  On firmware that really enforces signatures, reporters ran the loader's `version` command by hand and it printed
  `1.1.3` and exited 0 on a **Tizen 9 TV (#49)** and an **S99H on Tizen 10 (#70)**. The first 1.1.3 test bundle
  still showed "refused": the Shard had checked the direct probe's exit status, which those shells reported as 0.
  The version-based probe fixed that; on the S99H it then selected the loader automatically and reached interface
  setup. That is where the missing sbin `PATH` above appeared; with it, the S99H connected. A QN85D on Tizen 8 also
  connected through the loader with the final 1.1.3 test build. **The QN85F and S90H are not yet confirmed**; if the
  loader is refused there too, the tab says so and the Shard stops.

## Full tunnel or split

A profile's `AllowedIPs` decides what goes through the VPN:

- `0.0.0.0/0` (or `0.0.0.0/1, 128.0.0.0/1`, or no `AllowedIPs` line): **everything**. DNS is forced to the
  profile's `DNS` server, or to Quad9 (9.9.9.9) through the tunnel if it has none, and the kill switch applies.
- Anything narrower, for example `10.8.0.0/24` (split): **only those addresses** go through the VPN, the rest uses
  your normal connection. DNS is redirected only when the profile names a server, and only while the tunnel
  answers: from its first handshake on, and not after 3 minutes without an answer (back again when it answers), so
  a server that does not answer never takes the whole TV's DNS with it. The kill switch is not used (it would cut
  the internet the profile leaves outside on purpose).

Either way the home network (LAN) stays reachable, Vetro included: its own route always wins over the tunnel.

Limits: IPv4 only (IPv6 addresses, DNS servers and `AllowedIPs` in a config are skipped, and IPv6 is blocked while
the VPN is on; a server reachable only over IPv6 is refused), and one `[Peer]` per config. `PresharedKey`, `MTU`,
`PersistentKeepalive` and a host-name `Endpoint` are supported (next section for when its address changes). With
`PersistentKeepalive = 0` (or none), `vpn` still sends keepalives until the first handshake, then stops.

## When the connection stops working

`vpn` watches the WireGuard handshake, which a working tunnel renews every 2 minutes while it sends. The tunnel
counts as **stalled** when something was sent and no session answered it; the times below count from then. An
idle tunnel is never stalled: with `PersistentKeepalive = 0` nothing is sent while nothing is used, and `vpn`
does not restart it. (When something is sent and gets no answer, it sends keepalives again until the tunnel
answers, so a server coming back, or one that stays away, is seen.)

- **3 minutes stalled, split profile with `DNS`:** the DNS redirect is removed until the tunnel answers again.
- **5 minutes stalled:** it sets the server's endpoint again. A host-name `Endpoint` (a dynamic-DNS name) is
  looked up again first, and the tunnel follows a new address. That lookup goes past the dead tunnel: it asks the
  TV's own DNS servers (`/etc/resolv.conf`) from a socket outside the tunnel, and for the second or so it takes, the
  DNS redirect and the kill switch let through only that socket's query to port 53. (The tested TV's kernel has no
  `iptables` `mark` match, so the rules match the socket's port.) It is tried again every 5 minutes.
- **15 minutes stalled:** it stops, removing its rules, so that the next start connects from scratch: every
  rule removed, the server looked up again, and for NordVPN a new server asked for. With **Keep connected** on,
  the Shard does that within a minute or two. With it off, the VPN stays off and the tab shows why.
- **The kill switch is off during each restart,** as during any start: from the moment the old rules are removed
  until the new tunnel is set up (the API call, and the server's DNS lookup), a few seconds, at most about 40.
  So that a server that keeps not answering does not open that gap every 15 minutes, each restart in a row waits
  longer before giving up: 15 minutes, then 30, then 60 from there on. The first answer, or switching the VPN off
  or on, starts again from 15.

**Your own server at home:** a config whose `Endpoint` is your public address or a dynamic-DNS name (for example
`me.synology.me`) only works from inside your home if the router loops that traffic back (hairpin NAT). Many routers
do not: then make a second profile with the server's LAN address as `Endpoint` for use at home.

## Migrating from nordvpn

This Shard replaces **NordVPN** (id `nordvpn` 1.0.0), which is no longer in the catalog.

- **The id changes** from `nordvpn` to `vpn`, so Vetro sees a new Shard and does not update the old one.
- **Switch NordVPN off, then remove it from the dashboard**, then install VPN. Do not run both: each would start the
  VPN.
- **Your settings are kept:** the token, country, kill switch, "VPN on" and "Keep connected" live in `/opt/vpn`,
  not in the Shard, so VPN finds them and nothing has to be entered again. The first time, VPN replaces the old
  program (nordtv 1.0.0) with 1.1.3 (see below). If that download fails (for example the Wi-Fi is not up yet),
  VPN keeps using 1.0.0, shows **Update pending** in the tab, and tries again every 2 minutes until it works.
- **Going back:** switching NordVPN on again puts nordtv 1.0.0 back (it installs the program it pins), so the fixes
  and the WireGuard profiles of 1.1 are gone until VPN installs 1.1.3 again.
- **The old kill switch and DNS rules are removed:** switching NordVPN off runs `vpn down`, which deletes them.
  If something was left anyway (for example the old program had crashed), VPN removes it within a minute or two of
  starting, and `vpn up` removes it before connecting (next section). To check by hand from the Shell Shard,
  with the VPN off: `iptables -n -L NORDTV`, `iptables -t nat -n -L NORDTV_DNS` and `ip6tables -n -L NORDTV` say
  "No chain/target/match by that name", and `ip rule` has no line with `51820` (or `0xca6c`). `/opt/vpn/vpn
  down` removes anything that is left.

## If the VPN program crashes

The kill switch is a set of firewall rules, so it outlives `vpn` if the program dies. The TV cannot be left
without internet for long:

- The **home network keeps working** in every case, so the dashboard can always reach Vetro and switch the VPN off.
- **VPN on and Keep connected:** the Shard notices within a minute or two (it checks every 60 s) and runs
  `vpn start`. Since 1.1.1 `vpn up`
  first removes every rule left behind, then connects, so the API call and the server's DNS lookup are not blocked
  by the old kill switch. If connecting fails, nothing of it stays (no kill switch, normal internet), and the Shard
  tries again every 2 minutes.
- **A start that does not connect is stopped, not left trying.** Since 1.1.2 `vpn up` takes a lock
  (`/dev/shm/vpn.d/lock`) before anything else. So `vpn down`, **VPN off** and **Reset** stop it even while it
  is still waiting for the API or the server's address, and a second `up` refuses to start while one runs. One
  started by `vpn start` also gives up by itself after 40 s, removing what it set up. It never connects later,
  kill switch included, after the VPN was switched off or the start reported a failure, even if `start` itself was
  killed.
- **Keep connected off, or the VPN switched off:** nothing reconnects, so the Shard removes the leftover rules
  itself (`vpn down`) within a minute or two, and the TV is back on its normal connection.
- **VPN off** in the tab and **switching the Shard off** both run `vpn stop` / `down`, which remove every rule
  even when the program is not running.
- The rules are kept in memory only, never saved: a full restart of the TV clears them too.

## Permissions

`exec`: creating a network interface, routes and firewall rules needs root, and so does running the VPN program.

## The VPN program (`vpn`)

Node cannot drive `/dev/net/tun` without native code, so the VPN itself is a separate program, `vpn`, written
in Go on userspace [wireguard-go](https://git.zx2c4.com/wireguard-go). Its full source is in [`core/`](core)
(also at [piecifra/nordtv](https://github.com/piecifra/nordtv)).

- **Why it is not in the bundle:** the TV accepts bundles of text only, at most 512 KiB; the program is 3 MB
  compressed. It is kept in this catalog instead, as [`helpers/vpn-1.2.0.gz`](../../helpers), next to its source.
  Earlier `nordtv-1.1.2.gz` and `nordtv-1.1.3.gz` stay because published 1.1.x Shards pin them.
- **Checked by CI:** on every pull request and push, the catalog's CI runs `go test` in `core/`, builds it with
  the command below (Go 1.26.0, set up with `actions/setup-go`), and fails unless the result is byte for byte the
  binary inside `helpers/vpn-1.2.0.gz` and that file's SHA-256 is the one pinned in `index.js` and written here.
- **The loader source:** in [`helpers/uep-loader`](../../helpers/uep-loader). `node scripts/build-uep-loader-helper.cjs`
  (or `./build.sh` there) rebuilds the 172-byte ARM thunk from `thunk.S` with clang and the managed DLL and
  runtimeconfig with pinned .NET SDK 6.0.418, then updates `plugins/vpn/loader-data.js`. The required catalog CI job
  `uep-loader-helper` runs it with `--check` and fails on any byte or hash difference; rebuild it when changing
  `Program.cs`, `thunk.S`, `uep-loader.csproj` or `global.json`.
- **Where the TV gets it:** if `/opt/vpn/vpn` is missing, or was installed from another build, the Shard first
  imports the old `nordtv` state (see 1.2.0 above), then downloads
  `https://raw.githubusercontent.com/andrearicci93/vetro-plugins/main/helpers/vpn-1.2.0.gz` and installs it
  **only if its SHA-256 is `d16088ef23ffa3a8065c9dfe63ad627c186d853682e971464da7f91b39e41aea`**, pinned in
  `index.js`. A file with any other hash is deleted and nothing is installed.
- **Rebuild it yourself:** Go 1.26.0 (any Go 1.21 or later fetches it by itself through `GOTOOLCHAIN`), from
  `core/`:

  ```sh
  GOTOOLCHAIN=go1.26.0 CGO_ENABLED=0 GOOS=linux GOARCH=arm GOARM=7 GOFLAGS=-mod=readonly \
    go build -trimpath -buildvcs=false -ldflags='-s -w -buildid=' -o /tmp/vpn-armv7 .
  shasum -a 256 /tmp/vpn-armv7                          # 8c407bf1e129e14c01ce306f7e313b766a4f8df1a18a20acb3753d77e44f8901
  gzip -9 -n -c /tmp/vpn-armv7 | shasum -a 256          # d16088ef23ffa3a8065c9dfe63ad627c186d853682e971464da7f91b39e41aea
  ```

  The first hash is the program itself. The second depends on the gzip in use as well (it was made with the one
  in macOS); CI compares the program and checks the `.gz` against the pinned hash.
- **How it runs:** the Shard keeps it in `/opt/vpn` and first copies it to `/dev/shm/vpn.d/vpn`, because
  older TVs run it from there. `/dev/shm` is writable by everyone, so `/dev/shm/vpn.d` is used only as a real
  folder owned by root with mode `0700`: anything else found there (a file, a link, a folder of another user) is
  removed and the folder made again. The copy is made inside it, and the lock and pid files of `vpn` live there
  too (up to 1.1.1: a fixed `/dev/shm/nordtv.new` and `/tmp/nordtv.pid`). If that copy's `version` probe does not
  exit 0 with `1.2.0` on stdout, the Shard uses the in-memory loader described next. The exit status alone is not
  enough: some Tizen shells return 0 for the refused exec.
- **The in-memory fallback:** `helpers/uep-loader` (source) builds the two small files that the bundle carries as
  `loader-data.js` (gzip+base64, about 10 KiB): `uep-loader.dll`, an unsigned managed assembly, and its
  runtimeconfig. The Shard installs them under `/opt/vpn/uep-loader`, checks both SHA-256 values, and uses them only
  when the direct probe does not report the pinned version. It is used to **work around the firmware's signature
  check** as described in the note at the top: the signed `/usr/bin/dotnet` runs this assembly as root, and it maps
  executable anonymous memory to run the pinned unsigned native `vpn` ELF without a Samsung signature. It is
  accepted only when its own `version` probe exits 0 and prints the pinned version. The assembly reads
  `/opt/vpn/vpn` as data, checks the pinned program SHA-256, maps memory at the ELF's link base, copies the image and
  jumps to its entry point. The Go program keeps its own `/dev/shm/vpn.d` lock and pid files. `/dev/shm/vpn.d/loader`
  marks the choice for the current boot. The loader needs .NET 3.1 or later (the TV's root agent already uses .NET
  3.1; the runtimeconfig rolls forward to a newer major version).
  - `uep-loader.dll` (13,824 bytes) SHA-256: `6b4b47118dcc61a54de4165dc54b6fa8262764534dc81c39ff1599f4bfcd428b`
  - `uep-loader.runtimeconfig.json` (329 bytes) SHA-256: `fe281e6de4ad75ec046c20c6160953a5317b082ee9932efb88194641b5d554dc`
  - These hashes sit next to the `vpn` helper/program hashes above. `helpers/uep-loader/README.md` states the same
    values. The catalog CI job `uep-loader-helper` pins .NET SDK 6.0.418, rebuilds the DLL, runtimeconfig and
    172-byte ARM thunk from source and compares them byte for byte with `loader-data.js` and `Program.cs`.
- Any change to the binary gets a new file in `helpers/`, a new hash and a new version of this Shard.

## Commands it runs

All through `ctx.execute`, as root.

| When | Command | Why |
| --- | --- | --- |
| before every command below | `PATH=/usr/local/sbin:/usr/sbin:/sbin:${PATH:-/usr/local/bin:/usr/bin:/bin}; export PATH`; `umask 077`; `chmod 700 /opt/vpn`, `chmod 600` on each plain file in it except the binary (and one being unpacked), `chmod 700` on `/opt/vpn/vpn` and `/opt/vpn/profiles`; `stat -c %u /dev/shm/vpn.d`, and unless it is a folder owned by root: `rm -rf`, `mkdir -m 700`; `md5sum` of `/opt/vpn/vpn` and `/dev/shm/vpn.d/vpn`; when they differ `cp`, `chmod 700`, `mv` inside `/dev/shm/vpn.d`; define `vpnrun()`, which runs the `/dev/shm` copy or, when `/dev/shm/vpn.d/loader` exists, `dotnet /opt/vpn/uep-loader/uep-loader.dll --sha256 <program hash> /opt/vpn/vpn`; after a new copy, or while `/dev/shm/vpn.d/refused` exists, `vpn version` once directly and requires exit 0 with `1.2.0` on stdout; otherwise it tries the loader once and requires the same exit status and version from it, then writes `loader` or `refused` and stops the command with `__REFUSED__`; a verified direct run removes `refused` | put the system administration directories first so `vpn`, the loader and the Shard's `iptables` / `ip` checks find networking tools even when the root agent's `PATH` omits them (#70); keep the folders root-only, stage the program where it runs, and choose direct or in-memory execution. The status alone is unreliable: some Tizen shells return 0 for the refused exec (#49, #70), so the version printed is checked too (see the note at the top) |
| 15 s after the Shard starts, then every 2 minutes while it has not worked, and on **Download and install**; one at a time, never during another change | `mkdir -p /opt/vpn/uep-loader`; unless `uep-loader.dll` and `uep-loader.runtimeconfig.json` match their pinned SHA-256: `base64 -d \| gunzip` the embedded DLL into a new file, `base64 -d` the config, check both SHA-256s, `chmod 600`, `mv`; remove the `loader` and `refused` markers; `mkdir -p /opt/vpn`; if the binary or its pinned hash is missing: `find` removes leftovers of an interrupted install older than 5 minutes; `mktemp` twice in `/opt/vpn`, `curl -fsSL --max-time 90` the URL above into the first, `sha256sum` check of that file, `gunzip` of that same file into the second, `chmod 700`, `mv` to `/opt/vpn/vpn`, write the hash to `/opt/vpn/.source` | install the in-memory fallback, then the pinned binary (nothing is downloaded when it is already there) |
| page opens, **Refresh**, every 60 s | `cat /opt/vpn/.source`, `vpnrun state` (page: `vpnrun status -json`) | read the state and the profiles (never their keys), and whether the pinned binary is the one installed; `status` also asks NordVPN for the public IP |
| country list (NordVPN only) | `vpnrun countries` | names for the country picker |
| a setting changes | `vpnrun set provider nordvpn\|wireguard` / `set profile NAME` / `set country CC` / `set killswitch on\|off` / `set autostart on\|off`, then the start of **VPN on** when the VPN is on | apply the setting; provider, profile, country and kill switch reconnect |
| **VPN on** / **VPN off** | direct: `vpn start` / `vpn stop`. Loader: `touch` and `sed` set `ENABLED=1`, `setsid dotnet /opt/vpn/uep-loader/uep-loader.dll --sha256 <program hash> /opt/vpn/vpn up -deadline 40s ... > /opt/vpn/log 2>&1 &`, wait up to 45 s for `/dev/shm/vpn.d/pid`; on failure `vpn down` and `tail` the log / `vpn stop` | `stop` also saves "VPN off". Under the loader, `vpn start` cannot re-exec itself (`/proc/self/exe` is `dotnet`), so the Shard starts `up` with the same settings |
| **Save and check token** | `cat HANDOFF > /opt/vpn/token.new`, `mv` to `/opt/vpn/token`, `rm -f HANDOFF`, `vpnrun verify` | store the token and check it with NordVPN |
| **Save profile** | `vpnrun profile add NAME < HANDOFF`, `rm -f HANDOFF` | `vpn` checks the config and saves it as `/opt/vpn/profiles/NAME.conf` |
| **Remove** (a profile) | `vpnrun profile remove NAME` | delete it; the profile in use while connected cannot be removed |
| **Reset VPN** | `vpnrun stop`, then `rm -f /opt/vpn/token /opt/vpn/token.new /opt/vpn/config /opt/vpn/log` and `rm -rf /opt/vpn/profiles` | back to a fresh install; the binary and `.source` stay, so nothing is downloaded again |
| every 60 s, only when "VPN on" and "Keep connected" are saved, the provider has what it needs (a token, or a valid chosen profile) and the tunnel is down and not connecting | the start of **VPN on** | reconnect after a restart or a drop; a failed start waits 2 minutes |
| every 60 s, when it will not reconnect (VPN off, Keep connected off, or nothing to connect with) and the tunnel is down and not connecting | `iptables -n -L NORDTV`, `iptables -t nat -n -L NORDTV_DNS`, `ip6tables -n -L NORDTV`, `ip rule`; only if one of them shows vpn's rules and no `vpn up` is starting (`/proc/*/cmdline`, direct or loader): `vpnrun down` | remove what a crashed `vpn` left, so its kill switch cannot keep the TV offline |
| the Shard is switched off | `vpnrun down` | stop the VPN and remove everything it created, keeping "VPN on" saved so it comes back with the Shard; Vetro 0.7.1 and later wait for it before starting the Shard again |
| the root agent connects (Vetro 0.7.1 and later tell the Shard) | the check of the 60 s row, 1 s later | reconnect soon after a restart of the TV, without waiting for the next minute |

`NAME` is checked before use: letters, digits, `-` and `_`, up to 32. **The token and a profile's text are never on a
command line.** Every command above reaches the root agent as `sh -c TEXT`, and any process on the TV can read
that text in `/proc` while it runs (the base64 around it in VPN 1.1.0 only encoded it). So the Shard writes them to
`HANDOFF`, a new file in its own folder (`handoff-` and 32 random hex digits, mode 600, created only if it does not
exist), and the command reads and deletes it; the Shard deletes it again when the command returns, and removes any
left by a crash when it starts. Inside `vpn`, the commands that change the
system are only `ip addr/link/route/rule`, `iptables` and `ip6tables` (next section). Nothing else on the TV is
changed: no system DNS setting or file, only the redirect rules below.

## What it changes on the TV

All of it is done as root by `vpn`, and all of it is in memory. While the VPN runs:

- a `nordtun` interface and policy routing like `wg-quick`: `ip rule` entries at priority 31000/31001, fwmark
  51820, and in table 51820 a default route (full tunnel) or the profile's `AllowedIPs` (split). The home network
  stays reachable, Vetro included.
- **DNS is forced** (`iptables -t nat`, chain `NORDTV_DNS`, port 53): to NordVPN's resolver (103.86.96.100), to the
  profile's `DNS`, or to Quad9 for a full-tunnel profile without one. A split profile without `DNS` leaves DNS alone.
  The WireGuard server's own address and port are let through first, so a server listening on port 53 still works.
- **IPv6 egress is blocked** (`ip6tables`, chain `NORDTV`): the tunnel is IPv4 only, so this stops IPv6 from
  going around it.
- **Kill switch, on by default** (`iptables`, chain `NORDTV`; not with a split profile): internet traffic outside
  the tunnel is rejected, so nothing leaks if the tunnel drops. **While the VPN is down but still on, the TV has no
  internet until it reconnects**; the LAN keeps working. Switch it off in the tab; a crash is covered above.

`vpn down` / `stop` (and switching the Shard off) remove all of it: on the tested TV, `ip rule`, table 51820, the
interfaces and the `iptables` / `ip6tables` rules were byte-for-byte identical to before the VPN started.

## Network

- **NordVPN:** `api.nordvpn.com`, with the token: the account's NordLynx key (`/v1/users/services/credentials`);
  without it: server recommendations and keys (`/v1/servers/recommendations`, `/v1/servers`), countries
  (`/v1/servers/countries`). The chosen NordVPN server, UDP 51820 (WireGuard).
- **WireGuard:** only the profile's `Endpoint` (UDP), and the DNS lookup of its name when it is one.
- **Both:** `api.nordvpn.com/v1/helpers/ips/insights`, without the token, for the public IP shown in the tab (the
  only NordVPN address a WireGuard profile contacts); `raw.githubusercontent.com` (this catalog), only to download
  the pinned binary when it is missing.

Nothing is sent anywhere else, and nothing about the TV, the user or the network is collected.

## Data it keeps

`/opt/vpn`, root only (folders `0700`, files `0600`, binary `0700`): `config` (provider, profile, country, kill
switch, "VPN on", "Keep connected"), `token` (the NordVPN access token), `profiles/NAME.conf` (the WireGuard
configs, keys included), `log`, `.source` (hash of the installed `.gz`), `vpn`; `/opt/vpn/uep-loader` (root only,
folder `0700`, files `0600`): `uep-loader.dll` and `uep-loader.runtimeconfig.json`. `/dev/shm/vpn.d`, root only,
in memory: `vpn` (the running copy), `lock`, `pid`, `server`, `mode`, `loader` while the in-memory path is
selected, and `refused` while both paths are refused. The Shard does not use `ctx.config`. Removing the Shard leaves
`/opt/vpn`: use **Reset VPN** first to delete the token and the profiles, or `rm -rf /opt/vpn` to remove
everything.

## Tested

End to end on one TV: Samsung QE43Q60BAUXXN (Q60B, 2022, firmware T-NKLBDEUC-1720.7), **Tizen 6.5**, kernel 5.4,
ARMv7, Vetro 0.5.0 for the earlier runs and Vetro 0.7.4 for the loader runs, the Shard installed from a file. **Other
models and Tizen versions are untested end to end**; the field checks on firmware that enforces signatures are listed
below.

**Firmware that refuses unsigned programs is not supported by catalog releases through 1.1.1.** `vpn` does not
run there: the reports are the **QN85F (2025)** in [#49](https://github.com/andrearicci93/vetro-plugins/issues/49) and
[vetro#364](https://github.com/andrearicci93/vetro/issues/364), a **QN85D on Tizen 8** and a Tizen 9 report from
@BennoGAP ([comment](https://github.com/andrearicci93/vetro-plugins/issues/49#issuecomment-7272069017)) in the same
issue, and the S90H / S99H on Tizen 10 in [piecifra/nordtv#1](https://github.com/piecifra/nordtv/issues/1) and
[#70](https://github.com/andrearicci93/vetro-plugins/issues/70). Their firmware logs that the file is not signed and
refuses direct execution with *Operation not permitted*. **1.1.2 adds no workaround**: it reports that refusal
instead of failing silently. **1.1.3 tries the in-memory loader there.** Reporters have confirmed that the loader
runs on a Tizen 9 TV (#49), an S99H on Tizen 10 (#70), and a QN85D on Tizen 8. The S99H and QN85D were confirmed
connected end to end with the final 1.1.3 test build. The QN85F and S90H have not been confirmed end to end; treat
those as unsupported with 1.1.3 until a report confirms them.

**NordVPN**, on that TV:

- on/off, country, kill switch and token check from the tab; about 130 Mbit/s through the tunnel (nordtv 1.0.0);
  NordVPN reports the IP as protected. With 1.1.0: connected, kill switch and DNS redirect in place, IP protected.

**WireGuard**, on the same TV, against a wg-easy 15.3 server on the LAN, with a `PresharedKey`, through the Shard's
routes:

- full tunnel with the kill switch: internet through the server, DNS to the profile's server, LAN reachable;
- a split profile (`AllowedIPs = 10.8.0.0/24`): only that range in the tunnel, no kill switch, no DNS redirect;
- switching profile, and switching back to NordVPN, while connected: reconnected each time;
- the same server through a dynamic-DNS name did not answer from inside the LAN (the router does no hairpin NAT),
  which is why the note above exists.

**A crash of `vpn`** (killed with `kill -9`), on the same TV, NordVPN with the kill switch, nordtv 1.1.1:

- Keep connected on: the TV was offline (LAN reachable), and the Shard reconnected 32 s later with the kill switch
  back, IP protected.
- Keep connected off: the Shard removed the leftover rules about 85 s later (its check waited behind other commands
  on the TV), and the TV was back on its normal connection: no `NORDTV` chains, no `ip rule` entries, no `nordtun`.

**nordtv 1.1.2**, on the same TV (Vetro in safe mode, the binary run by hand and through the Shard's own shell
scripts):

- NordVPN with the kill switch, and the `nas-lan` WireGuard profile: connected; after `vpn down` the routes,
  rules, interfaces and `iptables` / `ip6tables` rules were identical to before (compared by checksum);
- with the tunnel cut (its UDP dropped): a plain lookup of a dynamic-DNS name failed after 10 s, and
  `vpn lookup NAME:51820` found it in 0.2 s, leaving no rule behind;
- `vpn start` with a server name that never resolves: the `up` gave up after 40 s by itself and removed what it
  had set; with `start` killed after 5 s, the same; `vpn down` while it was connecting stopped it at once; a
  second `up` while one ran was refused;
- an `up` of 1.1.1 still running (no lock, pid in `/tmp`): shown as running, a new `up` refused, stopped by the new
  `down`; a planted `/tmp/nordtv.pid` naming another process was ignored;
- the install script: a wrong hash refused and nothing left; two installs at once both ended with the pinned
  binary and no temporary file left; a link or a folder of another user planted at `/dev/shm/vpn.d` replaced
  by root's `0700` folder.

**nordtv 1.1.3 and VPN 1.1.1**, on the same TV, now on Vetro 0.7.0 (the binary run by hand, the Shard installed
from its bundle), with a split copy of the `nas-lan` profile (`AllowedIPs = 10.8.0.0/24`, `DNS = 192.168.0.1`,
`PersistentKeepalive = 0`):

- with a server address that never answers: no DNS redirect for the 3.5 minutes it ran, and the TV's DNS worked;
- with the real server: the first handshake within 30 s, the DNS redirect on from then; idle for 4 minutes, the
  session long expired: not stalled, the redirect kept; 120 s idle after the first handshake: no packet at all to
  the server (the probing keepalives stopped);
- the server's replies dropped while traffic was sent: after 3 minutes stalled the redirect was removed ("DNS back
  to the TV's own servers"), and 15 s after the replies came back the tunnel answered and the redirect returned;
- after `vpn down` the routes, rules, interfaces and firewall rules were identical to before (checksum);
- a profile saved from the Shard: its text reached `vpn` through the handoff file, which was gone afterwards.

**VPN 1.1.2**, on the same TV, on Vetro 0.7.4 (the Shard installed from its bundle):

- a TV that refuses the program, simulated with a `noexec` tmpfs over `/dev/shm/vpn.d` (exit code 126, as the
  signature check gives): the tab showed the refusal, **VPN on** and a setting change were refused with it, nothing
  was started, and the marker was there; with the mount gone, and with a marker planted by hand, the next command ran
  `vpn` once, removed the marker and read the state as before;
- after a restart of the TV, the Shard's first command ran 3 s after the root agent connected (`onAgent`);
- a new copy of the program in `/dev/shm/vpn.d`: checked once, then used as before.

**VPN 1.1.3 and the in-memory loader**, on the same TV on Vetro 0.7.4, through the Shard's own scripts and root
agent, with a split WireGuard profile whose endpoint was a documentation address (`192.0.2.1:51820`):

- `/opt/vpn/vpn` directly: `Operation not permitted`, exit 126, `dmesg` `fsname:vdfs`; the loader ran
  `version`, `state` and `status -json` from the same file;
- the Shard installed the loader, checks its two SHA-256 values, selected it after the direct 126, set a setting,
  started `up` from the loader, saw `/dev/shm/vpn.d/pid` after a few seconds, showed `running` with the split
  mode and the public IP, and `vpnrun stop` removed the interface and rules;
- a wrong `--sha256` was refused (`sha256 mismatch`, exit 3); the loader only runs the pinned program.

**VPN 1.1.3 on firmware that enforces signed executables**, reported from the TVs in #49 and #70:

- a reporter's Tizen 9 TV ran the loader by hand with `UEP_LOADER_DEBUG=1`; it printed `1.1.3` and the loader's
  debug lines and exited 0. With the `loader` marker created by hand the VPN tab worked; a full tunnel test was not
  possible because that reporter's WireGuard endpoint is IPv6-only, which `vpn` does not support.
- an S99H on Tizen 10 (kernel 5.4.261, aarch64 with 32-bit userland) ran the same command: `1.1.3`, normal debug
  lines, `status=0`. NordVPN was selected in the tab.
- on both TVs the first 1.1.3 test bundle still said refused. The direct exec failed with *Operation not permitted*,
  but the shell returned exit status **0**; the Shard had tested only the status. The updated probe checks for the
  pinned version on stdout instead. Automated tests cover direct exit 0 with no version, and a loader that exits 0
  without printing the version (refused).
- with that correction on the S99H (build from commit `68ee984`), the refusal disappeared and the Shard selected the
  loader by itself. It then reached WireGuard interface setup and failed there with
  `ip addr add 10.2.0.2/32 dev nordtun: exec: "ip": executable file not found in $PATH`. The Shell Shard's `PATH`
  was `/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games`; `/sbin/ip` and `/usr/sbin/ip` both existed. The
  Shard now exports the sbin directories ahead of the inherited `PATH` for every staged command, and a test checks
  the exported value with the reporter's `PATH` and with an empty one.
- **confirmed connected on the S99H:** with the final 1.1.3 test build from commit `cdcff8e` (then still named
  `nordtv`), the reporter confirmed the `PATH` fix was installed, the loader was selected automatically, and the
  VPN connected through their `wg-GR-9` WireGuard profile. They later saw the VPN switch off once, before enabling
  **Keep connected**, and were collecting logs if it recurs; that is a separate connection-lifecycle question.
- **confirmed connected on a QN85D / Tizen 8:** a second reporter installed the final 1.1.3 test build from
  `cdcff8e`. The loader's manual `version` command printed `1.1.3` and exited 0. The tab initially stayed refused
  with a stale runtime state; after removing `/dev/shm/nordtv.d/nordtv`, `refused` and `loader` the Shard staged a
  fresh copy, probed again through the loader and connected. Those files are one-time runtime markers; removing the
  staged copy is what forces a new checksum and probe. In 1.2.0 they live under `/dev/shm/vpn.d/`.
- **not yet confirmed end to end on the QN85F or S90H**, or on the Tizen 9 TV with the corrected probe.
  Version 1.2.0 changes executable and state names, not loader or tunnel mechanics; its rename/migration tests run
  off the TV, and the new-name bundle still needs a check on a signature-enforcing TV.

**Both:**

- after every stop, `ip rule`, the routes, the interfaces and the `iptables` / `ip6tables` rules were identical to
  before; switching the Shard off took the VPN down;
- configs refused by `vpn`: no IPv4 address or IPv4 `AllowedIPs`, an IPv6 endpoint, two peers, bad keys, a bad
  MTU, a missing endpoint or port (Go tests); bad profile names (on the TV and in the tests);
- off the TV: the binary download (installed only with the pinned hash, any other file refused), the leftover
  cleanup after a crash (stubbed `iptables` / `ip` in a real shell), the reset, the stall rules (Go tests), the handoff file (never on a command line, mode 600, removed), and the
  Shard inside Vetro 0.5.0's plugin host.
