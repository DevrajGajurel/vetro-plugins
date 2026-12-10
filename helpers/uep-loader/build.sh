#!/bin/sh
# Builds the managed loader and prints the values that go into plugins/vpn/loader-data.js.
set -eu
cd "$(dirname "$0")"
dotnet build -c Release
dll=bin/Release/netcoreapp3.1/uep-loader.dll
cfg=bin/Release/netcoreapp3.1/uep-loader.runtimeconfig.json
[ -f "$dll" ] && [ -f "$cfg" ] || { echo "build output missing" >&2; exit 1; }
gzip -9 -n -c "$dll" | base64 | tr -d '\n' > dll.b64
base64 < "$cfg" | tr -d '\n' > cfg.b64
sum() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1" | cut -d' ' -f1; else shasum -a 256 "$1" | cut -d' ' -f1; fi; }
echo "dllSha256: $(sum "$dll")"
echo "dllGzB64 length: $(wc -c < dll.b64 | tr -d ' ')"
echo "cfgSha256: $(sum "$cfg")"
echo "cfgB64 length: $(wc -c < cfg.b64 | tr -d ' ')"
echo
echo "Copy dll.b64 into loader-data.js as dllGzB64, cfg.b64 as cfgB64, and the two hashes as above."
