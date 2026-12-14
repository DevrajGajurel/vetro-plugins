# HomeKit Remote

Pair Samsung TV in Apple Home to use the iPhone’s Control Center remote. The Shard offers navigation, playback, volume, mute, TV and HDMI source selection, and power off. The Info button opens Samsung Home. Wake is outside this release.

## Setup

1. Use a Vetro build with dashboard pairing enabled and TV-side Node.js 18.18.2 or newer. Enable the Shard.
2. Sign in to Vetro and open the pairing page path shown in the Shard tab in a regular browser tab on the same dashboard. The iframe does not receive the dashboard sign-in cookie. The pairing page uses your existing Vetro sign-in and shows the QR without a second unlock key.
3. Scan the QR from Apple Home. The Shard generates a PIN per TV installation and stops serving the QR when paired.

Older Node runtimes display a compatibility message without loading the helper or opening network listeners. The earlier personal preview was tested on Vetro 0.7.5 with Tizen Node.js 20.18.1 on ARM. Node 18.18.2 and the new pairing flow have local test coverage. Tizen 9 hardware validation is pending.

## Commands and network

- Fixed allowlisted /usr/bin/input_keyevent commands send navigation and playback keys.
- Read-only buxton2ctl and vconftool queries read mute and the selected audio output. The Shard uses Vetro’s loopback control and inputs routes for Home, audio, source and power-off.
- When a local Sonos Arc address is configured as sonosAddress in Shard config, HDMI receiver mute uses that verified Arc’s local RenderingControl service. This is optional and has no built-in address.
- The Shard advertises HomeKit over IPv4 mDNS and accepts paired clients on a local TCP port. On first start it downloads the versioned helper from this repository over HTTPS. It checks the pinned digest before caching or loading it. No telemetry.

## Storage and helper

Vetro’s private Shard config stores the per-installation PIN, accessory identity, and Apple Home pairing data. The cached helper is stored in the Shard directory. Disabling stops the HomeKit server and its discovery responder.

The readable helper is larger than the Shard text limit. Its source and locked dependencies live in helpers/homekit-remote-source. The download and executable are the same uncompressed file, SHA-256:

    361f5353d4b5d20a6bc21a55968a58255bb39b523d1ac137081f2a34f9f0f867

CI rebuilds the helper using Node.js 18.18.2 and the locked toolchain. The pairing page uses the existing Vetro host auth gate for /auth/devices. It requires a live sign-in and rejects an open dashboard, an opaque iframe origin, or a local TV bypass.
