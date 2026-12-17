# uep-loader

The in-memory fallback the VPN Shard uses on firmware that refuses unsigned native programs
(Samsung UEP/SFD). It is a small managed assembly; the TV's signed `/usr/bin/dotnet` loads it as
data, so UEP never checks it as native code.

How it runs `vpn` (the executable formerly called `nordtv`):

1. reads the pinned `vpn` ELF as a file (data only);
2. maps anonymous RWX memory at the ELF's link base (`0x10000`, the Go build is static, non-PIE);
3. copies the image, sets up the initial stack, `argv`, `env` and `auxv`;
4. forks, and the child maps the image over the `dotnet` host and its heap, then jumps to the
   ELF entry. The parent waits and returns the child's exit status.

It passes the host's environment to `vpn` unchanged (apart from `GODEBUG` and its own legacy
`NORDTV_LOADER*` markers). In particular it inherits the `PATH` exported by the Shard, which includes
`/usr/sbin` and `/sbin` so `vpn` can find `ip`, `iptables` and `ip6tables` on TVs whose root-agent
`PATH` omits them.

The native step is 172 bytes of ARM EABI code in `thunk.c` (built to the base64 `THUNK_B64` in
`Program.cs`): `mmap2(MAP_FIXED)`, a word copy, then `mov sp` / `bx entry`. There are no
relocations, so the blob can be copied anywhere and called.

It is deliberately narrow: it only loads the ELF path it is given, and the Shard passes
`--sha256 <the pinned program hash>`, so a replaced `/opt/vpn/vpn` is refused. The loader is
not a general UEP disable and does not patch the kernel.

## Build

```
./build.sh
```

This needs the .NET SDK (the assembly targets `netcoreapp3.1`, with `rollForward: LatestMajor`,
so it also runs on a TV with only .NET 6). It writes `dll.b64` and `cfg.b64` and prints both
SHA-256 values. Copy those four values into `plugins/vpn/loader-data.js`; the Shard embeds that
file and installs the pair under `/opt/vpn/uep-loader`, checking both hashes.

If `thunk.c` changes, rebuild the native blob and update `THUNK_B64`:

```
clang --target=armv7-linux-gnueabihf -march=armv7-a -mfloat-abi=soft -nostdlib -ffreestanding \
  -fPIC -fno-builtin -fno-stack-protector -fomit-frame-pointer -O2 -c thunk.c -o thunk.o
python3 extract-thunk.py thunk.o
```

Paste the printed base64 into `THUNK_B64` in `Program.cs` and rebuild.

## Try it on a TV

With the loader installed by the Shard (or copied by hand):

```
UEP_LOADER_DEBUG=1 /usr/bin/dotnet /opt/vpn/uep-loader/uep-loader.dll \
  --sha256 <program sha256> /opt/vpn/vpn version
```

`version` and `state` do not change the tunnel. A wrong hash must print `sha256 mismatch` and
exit 3. The debug lines go to stderr only when `UEP_LOADER_DEBUG=1`.

On a TV that refuses `/dev/shm/vpn.d/vpn`, the Shard selects this path when the direct
`vpn version` probe does not exit 0 and print the pinned version (`1.2.0`). Check the
version, not only the exit status: on Tizen 9 and Tizen 10 TVs the refused direct exec still
returned 0 in the shell (vetro-plugins#49, #70). The loader's own `version` probe must also
print `1.2.0` and exit 0 before its marker is written.

The loader was first verified on a Q60B (Tizen 6.5) with a split WireGuard profile. It was then
validated on firmware that enforces signatures: a reporter's Tizen 9 TV (#49) and an S99H on
Tizen 10 (#70) ran it successfully, and the S99H selected it automatically and connected through
a WireGuard profile with the PATH fix in the `nordtv` 1.1.3 test build. The 1.2.0 binary is the same
loader design with the neutral executable name and state paths. The QN85F, QN85D (Tizen 8) and S90H
have not been confirmed end to end. Catalog VPN releases through 1.1.1 execute `nordtv` directly and
do not run on that firmware.
