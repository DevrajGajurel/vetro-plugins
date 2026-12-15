# Arn0+

Lets the Arn0+ launcher switch the TV panel off when its screen saver goes black. The screen-off request is a fixed command through Vetro's root agent; any remote button wakes the panel. Arn0+ sends a best-effort wake notification when it receives a key after screen-off, so Vetro can report the awake state for future support and troubleshooting. The TV can consume the key that physically wakes the panel, so the notification may arrive on the next key.

## Permissions

`exec`: required to ask Vetro's root agent to run Samsung's display-service command.

## Commands it runs

| Command | Why |
| --- | --- |
| `[ $(( $(date +%s) - <request-time> )) -le 15 ]` | Refuse a command if Vetro's root agent is executing it more than 15 seconds after the launcher asked. |
| `date +%s` | Read the current time for the age guard. |
| `busctl --timeout=3 call org.tizen.system.deviced /Org/Tizen/System/DeviceD/Display org.tizen.system.deviced.display ChangeState s lcdoff` | Switch the display to Samsung's Picture Off state while leaving sound on. |

The command is fixed; request data is never interpolated into it. `ctx.execute` has an 8-second timeout. The Shard reports success only when the TV returns `i 0`. The wake notification only updates in-memory state and runs no command.

## Network

None. The Shard exposes only its Vetro-local API routes under `/plugins/arn0/api/`.

## Data it keeps

Only the current screen state (`unknown`, `off` or `awake`) and the most recent action's timestamp/result, in memory. Nothing is written to disk or `ctx.config`.

## API

- `POST /plugins/arn0/api/off` asks the TV to switch the panel off. A request received more than 15 seconds before the command runs is refused.
- `POST /plugins/arn0/api/wake` records that Arn0+ received a key following screen-off; it does not run a command.
- `GET /plugins/arn0/api/status` reports the Shard version, current screen state and most recent action.

## Install and test

Install the Shard from Vetro's catalog, switch it on, then in Arn0+ open **Settings → Screen saver → Screen off** and use **Test**. Press any remote button to wake the screen. Check the Shard status to see whether Arn0+ reported the wake. If the TV consumes the wake key, press another key after the panel is on.
