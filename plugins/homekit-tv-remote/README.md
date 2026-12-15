# HomeKit TV Remote

HomeKit TV Remote is a community Shard for controlling a Samsung TV from Apple Home and the iPhone’s Control Center remote. It offers navigation, playback, volume, mute, TV and HDMI source selection, and power off. The Info button opens Samsung Home.

## Setup and compatibility

1. Use Vetro **0.7.5 or later** with dashboard pairing enabled and TV-side Node.js **18.18.2 or later**. Enable the Shard.
2. Sign in to Vetro and open the pairing path shown in the Shard tab in a regular browser tab on the same dashboard. This gives the pairing page access to the existing dashboard sign-in cookie.
3. Scan the QR from Apple Home. The Shard generates a PIN per installation and stops serving the QR once paired.

Use **Accessory name** in the Shard’s dashboard panel to change the name advertised to Apple Home. The default is **Samsung TV**. Leave the field blank to restore it. The setting accepts up to 48 UTF-8 bytes. Switch the Shard off and back on to apply the name. Pairing data and the model label **Samsung TV Remote (community Shard)** are preserved. Apple Home may continue to show a name set in the Home app.

The wrapper uses Vetro’s internal `auth.js` via `require.main.require('./auth.js')`, including `pairingMode`, `gate`, and `selfTv`, to require a live dashboard sign-in. The helper uses the internal loopback `/dock` route as a fallback for reading the selected audio output. These are private implementation details and may change in any Vetro release. Vetro 0.7.5 is the minimum supported version and the version used to validate those interfaces. Older Node runtimes show a compatibility message before the wrapper loads the helper or starts listeners.

## Commands and network

- The helper runs inside the Vetro process without a sandbox, with whatever privileges Vetro has, potentially including root. The Shard also requests `exec` permission for TV commands.
- Anyone with control access in the Apple Home where the TV is paired can turn the TV off and change its input.
- The helper listens on a TCP port bound to `0.0.0.0` and announces the accessory over IPv4 mDNS. On first start it downloads the versioned helper over HTTPS from `raw.githubusercontent.com`. It verifies the pinned SHA-256 before caching or loading the file. There is no telemetry.
- Fixed allowlisted `/usr/bin/input_keyevent` commands send navigation and playback keys. Read-only mute and audio-output checks use `buxton2ctl`, `vconftool`, `sed`, and `head`. The helper uses Vetro’s loopback control and input routes for Home, audio, source selection, and power off.
- Optional Sonos Arc mute control uses the receiver’s local RenderingControl service when a `sonosAddress` is set in the Shard configuration. There is no UI for setting that address. The Sonos control path has simulated test coverage and has yet to be tested with real Sonos hardware.

## Hardware validation

The personal preview was tested on a Samsung **QN100QN80FFXZA** (QN80F) with Vetro 0.7.5 and Tizen Node.js 20.18.1 on 32-bit ARM. It paired with Apple Home, appeared as **Samsung TV** in the iPhone remote, and the tester confirmed the navigation/playback buttons and volume up/down worked. Mute/unmute, power, and input switching remained unresolved in the last hardware test. Their command handling has local coverage.

The catalog build, the new Vetro sign-in pairing flow, and Tizen 9 hardware still need on-TV validation. The bundled HomeKit helper and the pairing flow passed local tests on Node.js 18.18.2.

## Storage and build

Vetro’s private Shard config stores the per-installation PIN, accessory identity, and Apple Home pairing data. The cached helper is stored in the Shard directory. Disabling the Shard stops the HomeKit server and mDNS responder.

The helper source and locked dependencies live in `helpers/homekit-remote-source/`. The downloaded file and executable are the same uncompressed file, `homekit-remote-0.2.2.cjs`. Download and executable SHA-256:

    4c55814e9b020938de2d421577372cca1b0265ecd6a0cc4dcd27a5c0c8690af5

The catalog’s `scripts/check-helpers.sh` rebuilds it byte for byte on Node.js 18.18.2 using the locked toolchain and verifies the digest.
