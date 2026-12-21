# HomeKit TV Remote

HomeKit TV Remote is a community Shard for controlling a Samsung TV from Apple Home and the iPhone’s Control Center remote. It offers navigation, playback, volume, mute, TV and HDMI source selection, and power off. The Info button opens Samsung Home.

## Setup and compatibility

1. Use Vetro **0.7.5 or later** with TV-side Node.js **18.18.2 or later**. Enable the Shard. The dashboard-wide **Require pairing** setting can stay off.
2. Open **HomeKit TV Remote** in Vetro’s Shards panel. The QR appears on that screen. With **Require pairing** off, anyone who can reach the dashboard can access the QR and the HomeKit PIN encoded in it until the accessory is paired. With **Require pairing** on, the panel requires an active Vetro sign-in.
3. Scan the QR from Apple Home. The Shard generates a PIN per installation and stops serving the QR once paired.

Whoever pairs first retains HomeKit control, even if you later turn on Vetro’s **Require pairing**. To reset HomeKit access, disable and remove the Shard in Vetro. Removal deletes its `config.json`, including the accessory identity, pairings, and saved settings. Reinstall it, enable it, and pair the new accessory from Apple Home.

Use the pencil next to **Accessory name** at the top of the panel to change the name advertised to Apple Home. The default is **Samsung TV**. Leave the field blank to restore it. The setting accepts up to 48 UTF-8 bytes. Switch the Shard off and back on to apply the name. Pairing data and the model label **Samsung TV Remote (community Shard)** are preserved. Apple Home may continue to show a name set in the Home app.

The wrapper loads Vetro’s internal `auth.js` from the directory of the Shard host. It checks Vetro’s dashboard pairing mode on the scoped Shard panel, revalidates the browser’s session when pairing is required, and always requires sign-in on the direct QR routes. The helper uses the internal loopback `/dock` route as a fallback for reading the selected audio output. These are private implementation details and may change in any Vetro release. Vetro 0.7.5 is the minimum supported version and the version used to validate those interfaces. Older Node runtimes show a compatibility message before the wrapper loads the helper or starts listeners.

## Commands and network

- The helper runs inside the Vetro process without a sandbox, with whatever privileges Vetro has, potentially including root. The Shard also requests `exec` permission for TV commands.
- Anyone with control access in the Apple Home where the TV is paired can turn the TV off and change its input.
- The helper listens on a TCP port bound to `0.0.0.0` and announces the accessory over IPv4 mDNS. On first start it downloads the versioned helper over HTTPS from `raw.githubusercontent.com`. It verifies the pinned SHA-256 before caching or loading the file. There is no telemetry.
- Fixed allowlisted `/usr/bin/input_keyevent` commands send navigation and playback keys. While at least one Apple Home client or hub subscribes to power status, the Shard polls once per second by running `/usr/bin/buxton2ctl get memory memory/pm/state` as root through Vetro. Mute subscriptions poll every two seconds using root reads with `buxton2ctl`, `vconftool`, `sed`, and `head`. Polling continues while a subscribed hub stays connected. The helper uses Vetro’s loopback control and input routes for Home, audio, source selection, and power off.
- Optional Sonos Arc mute control uses the receiver’s local RenderingControl service when a `sonosAddress` is set in the Shard configuration. There is no UI for setting that address. The Sonos control path has simulated test coverage and has yet to be tested with real Sonos hardware.

## Hardware validation

The personal preview was tested on a Samsung **QN100QN80FFXZA** (QN80F) with Vetro 0.7.5 and Tizen Node.js 20.18.1 on 32-bit ARM. It paired with Apple Home, appeared as **Samsung TV** in the iPhone remote, and the tester confirmed the navigation/playback buttons and volume up/down worked. Mute/unmute, power, and input switching remained unresolved in that preview. Their command handling has local coverage.

The 0.2.3 local build was tested on the same QN80F with **Require pairing** off. The QR appeared in the Shard panel, pairing succeeded, and the accessory appeared in Apple Home as **Test TV**. On the same TV, 0.2.4 kept the existing pairing and Apple Home reflected On and Standby when the Samsung remote was used. Tizen 9 hardware validation is pending. The helper also passed local tests on Node.js 18.18.2.

## Storage and build

Vetro’s private Shard config stores the per-installation PIN, accessory identity, and Apple Home pairing data. Writable HomeKit settings are stored under `homekitSettings`. These settings cover input names, configured state and visibility, and the TV speaker’s Active setting. The cached helper is stored in the Shard directory. Disabling the Shard stops the HomeKit server and mDNS responder.

The helper source and locked dependencies live in `helpers/homekit-remote-source/`. The downloaded file and executable are the same uncompressed file, `homekit-remote-0.2.4.cjs`. Download and executable SHA-256:

    cce272896c333f7cb72c6e688f65b2ad8e4090d8a2716f092c6da7782961121b

The catalog’s `scripts/check-helpers.sh` rebuilds it byte for byte on Node.js 18.18.2 using the locked toolchain and verifies the digest.
