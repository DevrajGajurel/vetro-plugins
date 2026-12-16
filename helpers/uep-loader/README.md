# uep-loader

The in-memory fallback the VPN Shard uses on firmware that refuses unsigned native programs
(Samsung UEP/SFD). It is a small managed assembly; the TV's signed `/usr/bin/dotnet` loads it as
data, so UEP never checks it as native code.

How it runs `nordtv`:

1. reads the pinned `nordtv` ELF as a file (data only);
2. maps anonymous RWX memory at the ELF's link base (`0x10000`, the Go build is static, non-PIE);
3. copies the image, sets up the initial stack, `argv`, `env` and `auxv`;
4. forks, and the child maps the image over the `dotnet` host and its heap, then jumps to the
   ELF entry. The parent waits and returns the child's exit status.

The native step is 172 bytes of ARM EABI code in `thunk.c` (built to the base64 `THUNK_B64` in
`Program.cs`): `mmap2(MAP_FIXED)`, a word copy, then `mov sp` / `bx entry`. There are no
relocations, so the blob can be copied anywhere and called.

It is deliberately narrow: it only loads the ELF path it is given, and the Shard passes
`--sha256 <the pinned program hash>`, so a replaced `/opt/nordtv/nordtv` is refused. The loader is
not a general UEP disable and does not patch the kernel.

## Build

```
./build.sh
```

This needs the .NET SDK (the assembly targets `netcoreapp3.1`, with `rollForward: LatestMajor`,
so it also runs on a TV with only .NET 6). It writes `dll.b64` and `cfg.b64` and prints both
SHA-256 values. Copy those four values into `plugins/vpn/loader-data.js`; the Shard embeds that
file and installs the pair under `/opt/nordtv/uep-loader`, checking both hashes.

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
UEP_LOADER_DEBUG=1 /usr/bin/dotnet /opt/nordtv/uep-loader/uep-loader.dll \
  --sha256 <program sha256> /opt/nordtv/nordtv version
```

`version` and `state` do not change the tunnel. A wrong hash must print `sha256 mismatch` and
exit 3. The debug lines go to stderr only when `UEP_LOADER_DEBUG=1`.

On a TV that refuses `/dev/shm/nordtv.d/nordtv`, this is the path the Shard selects after the
direct `version` probe returns 126. It was first verified on a Q60B (Tizen 6.5) with a split
WireGuard profile; the firmware families in vetro-plugins#49 and #70 (QN85F, QN85D, S90H,
S99H) have not been tested with it yet; treat them as unsupported until a report confirms it
there. Catalog VPN releases through 1.1.1 execute `nordtv` directly and do not run on that
firmware; the S99H report in #70 was made against 1.1.1 and predates this fallback.
