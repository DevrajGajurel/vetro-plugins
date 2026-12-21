#!/bin/sh
# Rebuilds the ARM thunk, the managed loader and its runtimeconfig with the pinned .NET SDK, then updates
# plugins/vpn/loader-data.js. Use --check to fail on any difference instead of writing (the CI mode).
set -eu
cd "$(dirname "$0")"
exec node ../../scripts/build-uep-loader-helper.cjs "$@"
