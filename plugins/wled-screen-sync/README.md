# Ambilight Studio 0.9.136

Samples TV picture colors and sends them to a configured WLED controller over DDP (UDP 4048). Configure the controller's private IPv4 address under Connections. Supported ranges are 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. The default strip count is 538. Full-picture capture depends on firmware and input mode. The color sampler can provide lower resolution fallback.

See the [setup and calibration guide](../../docs/ambilight-studio.md) for guided setup, lighting profiles, camera calibration and capture test history.

During capture, failed WLED HTTP checks are logged. Capture and UDP output continue until power is confirmed off or TV supervision stops. Confirmed WLED off or TV standby suspends output immediately. Startup still requires confirmed power.

## Home Assistant MQTT controls

This optional feature is off by default. The public shard API does not provide MQTT. Enabling the controls loads Vetro’s internal `mqtt-bridge.js` and `mqtt.js` service modules, reads the broker username, password and CA configuration, and opens a second MQTT connection to that broker. Vetro updates can break this integration.

## Capture diagnostics

Advanced → Capture diagnostics → Interruption history shows recent events in UTC, newest first. Monitoring runs on the TV without an open dashboard. Each log retains 64 entries across helper restarts. A send confirms local UDP submission only. See the [settings guide](../../docs/ambilight-studio.md) for MQTT, capture, audio and build details.

The TV color sampler checks three Samsung API families in order: `ppi_ve`, `ve`, then `cs_ve`. It uses the first family that exports all three required functions and shows it as **sampler API** in Capture statistics.

- `ppi_ve`: Ambilight Studio 0.9.13 sent the correct colors on the Samsung S92C (QE77S92CATXXH). [Issue #61 test results](https://github.com/andrearicci93/vetro-plugins/issues/61#issuecomment-7568287392)
- `ve`: Verified by TizenAmbilight on a 2023 Samsung S90C running Tizen 8. [TizenAmbilight 1.0.2 release notes](https://github.com/RitwickVerma/TizenAmbilight/blob/master/CHANGELOG.md)
- `cs_ve`: Ambilight Studio 0.9.13 verified sampler-only capture and automatic fallback on the Samsung QN85B (QN55QN85BAFXZC).

## Commands it runs

Uses systemctl and systemd-run to manage the root .NET helper, Samsung private video libraries for capture, arecord for audio, busctl for HDR and Game Mode, and WLED HTTP and UDP for output. See the [command and runtime details](../../docs/ambilight-studio.md#commands-it-runs).

### Restore native capture

Select **Advanced → Capture → Restore native capture** while picture sync is running. Stay on the same input. Picture and audio can briefly cut out. On supported TVs the plugin reads the configured and active Game Mode, switches the active state, restores the original setting (including Auto), then restarts capture and checks for changing native frames. If restoration cannot be verified, check Game Mode in TV settings.

Restart capture skips Game Mode. Sampler speed defaults to Adaptive (validate readings). Automatic Game Mode recovery in Advanced → Capture is off by default. It requires three consecutive new reports of `vplane rc=-2` or `vplane rc=-4` (including a mix of both), tries once until native frames change again, and waits at least ten minutes between automatic attempts. Protected content may still require sampler fallback.
