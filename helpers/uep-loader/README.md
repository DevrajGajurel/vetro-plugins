# uep-loader

`uep-loader` is the VPN Shard's in-memory fallback for Samsung TVs whose firmware refuses to execute
unsigned native programs (Samsung UEP/SFD, the check whose kernel message is `file … is not signed`).

## What it does — plainly

**It works around the firmware's signature check.** On those TVs the firmware normally lets only
Samsung-signed native programs run, even as root. `vpn` (formerly `nordtv`) is an unsigned native
ELF, so executing it directly returns `Operation not permitted`.

When the direct probe is refused, the Shard uses the TV's Samsung-signed `/usr/bin/dotnet` to run
this small unsigned managed assembly. CoreCLR treats managed assemblies as data. The loader then
reads the Shard's pinned `vpn` ELF as a file, maps writable and executable anonymous memory, copies
the ELF image and native entry thunk into it, and jumps to the ELF entry point. The result is that
the **native `vpn` program runs with root privileges on the TV without the firmware having verified
a Samsung signature for it**. It is not a kernel patch and does not disable UEP globally, but it is
deliberately a way around that signature enforcement. Samsung does not support this. A firmware
update may block anonymous executable memory, managed loading, the thunk or `/usr/bin/dotnet`, and
the fallback can stop working after an update.

It is used only when a direct `vpn version` probe does not exit 0 and print the pinned version, and
the loader is accepted only when its own `vpn version` probe prints the pinned version and exits 0.
Only the program whose SHA-256 is pinned in the Shard is loaded. The current loader is **vpn 1.2.0**.
It has been confirmed end to end on a Samsung **Q60B** (Tizen 6.5, with a split WireGuard profile),
an **S99H** (Tizen 10, WireGuard profile) and a **QN85D** (Tizen 8). A Tizen 9 reporter also ran it
successfully. The QN85F and S90H have no confirming report yet. Catalog VPN releases through 1.1.1
execute `nordtv` directly and do not run on that firmware.

## How it runs `vpn`

1. reads the pinned `vpn` ELF as a file (data only);
2. maps anonymous RWX memory at the ELF's link base (`0x10000`, the Go build is static, non-PIE);
3. copies the image, sets up the initial stack, `argv`, `env` and `auxv`;
4. forks, and the child maps the image over the `dotnet` host and its heap, then jumps to the
   ELF entry. The parent waits and returns the child's exit status.

It passes the host's environment to `vpn` unchanged (apart from `GODEBUG` and its own legacy
`NORDTV_LOADER*` markers). In particular it inherits the `PATH` exported by the Shard, which includes
`/usr/sbin` and `/sbin` so `vpn` can find `ip`, `iptables` and `ip6tables` on TVs whose root-agent
`PATH` omits them.

The native step is 172 bytes of ARM EABI code in `thunk.c`, compiled into the base64 `THUNK_B64`
constant in `Program.cs`: `mmap2(MAP_FIXED)`, a word copy, then `mov sp` / `bx entry`. There are no
relocations, so the blob can be copied anywhere and called.

It is deliberately narrow: it only loads the ELF path it is given, and the Shard passes
`--sha256 <the pinned program hash>`, so a replaced `/opt/vpn/vpn` is refused.

## Pinned files and hashes

The Shard embeds the loader in `plugins/vpn/loader-data.js` and installs the two files under
`/opt/vpn/uep-loader`, verifying both SHA-256 values before use.

| File | SHA-256 |
|---|---|
| `uep-loader.dll` (13,824 bytes) | `6b4b47118dcc61a54de4165dc54b6fa8262764534dc81c39ff1599f4bfcd428b` |
| `uep-loader.runtimeconfig.json` (329 bytes) | `fe281e6de4ad75ec046c20c6160953a5317b082ee9932efb88194641b5d554dc` |

The runtimeconfig targets `netcoreapp3.1` with `rollForward: LatestMajor`; the DLL runs on the
TV's .NET 3.1 runtime and may roll forward to a newer installed major version.

## Build and CI check

The build is pinned to **.NET SDK 6.0.418** by `helpers/uep-loader/global.json` with
`rollForward: disable`. `uep-loader.csproj` sets `Deterministic`, disables debug symbols/apphost/
source-revision metadata and maps the repository path, so the same SDK produces the same bytes.

```
node scripts/build-uep-loader-helper.cjs           # rebuild and update plugins/vpn/loader-data.js
node scripts/build-uep-loader-helper.cjs --check   # CI: fail on any difference; writes nothing
```

`./build.sh` invokes the same script. It removes `bin/` and `obj/` first, rebuilds the ARM thunk
with `clang --target=armv7-linux-gnueabihf -march=armv7-a -mfloat-abi=soft -nostdlib -ffreestanding
-fPIC -fno-builtin -fno-stack-protector -fomit-frame-pointer -O2`, extracts and compares the 172-byte
`.text` section, builds `uep-loader.csproj` in Release with shared compilation disabled, and compares
the rebuilt DLL and runtimeconfig byte for byte with what `loader-data.js` embeds. The catalog CI job
`uep-loader-helper` runs `--check` with SDK 6.0.418 and is required by the aggregate `check` job.

## Try it on a TV

With the loader installed by the Shard (or copied by hand):

```
UEP_LOADER_DEBUG=1 /usr/bin/dotnet /opt/vpn/uep-loader/uep-loader.dll \
  --sha256 <program sha256> /opt/vpn/vpn version
```

`version` and `state` do not change the tunnel. A wrong hash must print `sha256 mismatch` and
exit 3. The debug lines go to stderr only when `UEP_LOADER_DEBUG=1`.

On a TV that refuses `/dev/shm/vpn.d/vpn`, the Shard selects this path when the direct
`vpn version` probe does not exit 0 and print the pinned version (`1.2.0`). Check the version, not
only the exit status: on Tizen 8, 9 and 10 TVs the refused direct exec still returned 0 in the shell
(vetro-plugins#49, #70). The loader's own `version` probe must also print `1.2.0` and exit 0 before
its marker is written. If the runtime decision markers (`/dev/shm/vpn.d/loader` or `refused`) are
cleared by hand, remove the staged `/dev/shm/vpn.d/vpn` too so the Shard copies it again and reruns
the probe.
