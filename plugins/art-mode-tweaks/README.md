# Art mode tweaks

For Samsung Art Mode (`org.tizen.art-app`): hides the date or the whole info card on personal photos, sets a custom slideshow interval, keeps the Vetro launcher from opening by itself over Art Mode, and adds Previous/Next photo buttons to the dashboard.

Not supported by Samsung: it patches Art App's DLLs on the TV. Nothing changes until **Apply**, and **Restore originals** puts everything back. Restore before removing the Shard.

## How it works

The patches are computed on the TV from the installed Samsung files by `ilpatch.js`. It finds the code by type and method names and by the shape of the IL, and rewrites a few bytes inside one method. If Samsung changed that code, the patch is refused and nothing is written.

- **Hide the date**: in `DBControl::CreateContentObject` (`ArtDataManagement.dll`), a `br.s` jumps over the code that sets a photo's date as its title.
- **Hide the whole card**: in `InfoCardWithGuideView::ShowAnimation` (`ArtApp.dll`), the card's fade-in is skipped for photo content types, so the card stays transparent. The photo types are Samsung's own list, read from the date code.
- **Slideshow interval**: written to the test key `db/art-app/slideshow_test_interval`, which is not a supported Samsung setting. 0 puts back the value that was there before.

Apply backs up each original DLL once, moves Art App's native image (`.native_image`, precompiled original code) aside so the patched IL runs, installs the patched file by an atomic rename after checking its SHA-256, and restarts Art App if Art Mode is on screen. Art App running behind another app is only stopped, so Apply never brings Art Mode over what you are watching; the new files load the next time Art Mode starts. Changing only the interval touches no file.

Versions tested on screen are listed in `VALIDATED` in `index.js`, today Art App 3.61.72. On any other version, Apply asks for a confirmation.

## Vetro launcher over Art Mode

On by default. The Vetro launcher opens by itself when the TV wakes and after a cold start, which can put it over Art Mode as Art Mode comes on screen. Every 1.5 s the Shard reads the window list; when the launcher's window appears within 8 s of Art Mode coming on screen, it sends `hide` to the launcher's FIFO. A launcher opened later, with the Home key, is left alone.

**Private integration:** `/home/owner/tvlauncher.fifo` is a Vetro launcher implementation detail, not Shard API. It is not supported and a Vetro update can break it; the rest of the Shard does not depend on it.

## Previous and next

The dashboard buttons send Right or Left (`ctx.keys.send`, or `input_keyevent` on older Vetro), only while Art Mode is on screen.

## Permissions

`exec`: Art App's files, its native image and the slideshow key belong to root, as do restarting Art App, reading the window list and sending keys.

## Commands it runs

| Command | Why |
| --- | --- |
| `sha256sum`, `[ -f … ]`, `[ -e … ]`, `cat <backup>/patches/…` | identify the installed DLLs and the files kept |
| `mkdir -p <backup>`, `chmod 700 <backup>` | create the backup folder |
| `cp <dll> <ctx.dir>/… && chmod 644 …` | let the Shard read a kept original to compute a patch |
| `printf %s <sha256> > <backup>/patches/…` | record which original a patch came from |
| `cp -a`, `cat <patched> > <staged>`, `mv -f`, `rm -f` | back up originals, stage the new DLL with the original's owner and label, install it |
| `mv`, `rm -rf` on `.native_image` | move the native image aside and back, drop one Art App regenerated meanwhile |
| `vconftool get`, `set`, `unset` on `db/art-app/slideshow_test_interval` | read, set and restore the interval |
| `app_launcher -r`, `-k`, `-s org.tizen.art-app` | check whether Art App runs, then stop it, and start it again if it was on screen, after a file change |
| `enlightenment_info -topvwins \| awk …` | check that Art Mode is on screen before sending a key or restarting Art App, and whether the launcher is open over it |
| `echo hide` into `/home/owner/tvlauncher.fifo` | close the launcher when it opened by itself over Art Mode |
| `/usr/bin/input_keyevent Right` / `Left` | send the key when `ctx.keys` is not available |

## Network

None.

## Data it keeps

- `config.json`: the applied mode, interval and launcher option, and the interval found before the first change.
- `/opt/usr/home/owner/share/art-mode-tweaks-backup`: the original DLLs (`originals/ArtApp-<sha256>.dll`, `originals/ArtDataManagement-<sha256>.dll`) the native image moved aside (`native/`), and for each patch computed, the SHA-256 of the original it came from (`patches/<stem>-<patched sha256>`). It is outside `ctx.dir`, which a Shard update replaces, and Remove leaves it, so Restore still works after a reinstall.

## Supporting another Art App version

1. Apply on the TV. If the code shape changed, the error says what was not found: adapt `datePatchSite` or `cardPatchSite` in `ilpatch.js`.
2. Check on screen, from a cold start (power button held or unplugged): Art Mode on the first press, no date or card on photos, Previous/Next.
3. Add the original and patched hashes to `VALIDATED` in `index.js` and to `tests/art-mode-tweaks-ilpatch.test.cjs`, then run that test with `ART_APP_DLL_DIR` set to a folder holding the originals.

## Tested

The Frame, Tizen 6.5, Art App 3.61.72, Vetro 0.7.7, from cold starts: Art Mode shows on the first power press, without the date (Hide the date) or the card (Hide the whole card); the interval applies, Previous/Next work right after a photo appears, and Restore puts the originals back. Off-device: `tests/art-mode-tweaks.test.cjs` (fake TV) and `tests/art-mode-tweaks-ilpatch.test.cjs` (real DLLs, with `ART_APP_DLL_DIR`).
