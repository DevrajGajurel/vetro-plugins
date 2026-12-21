# Art mode tweaks

For Samsung Art Mode (`org.tizen.art-app`): hides the date or the whole info card on personal photos, sets a custom slideshow interval, keeps the Vetro launcher from opening by itself over Art Mode, and adds Previous/Next and Start slideshow buttons to the dashboard, with the slideshow's state, and can keep the slideshow going on Previous/Next.

Not supported by Samsung: it patches Art App's DLLs on the TV. Nothing changes until **Apply**, and **Restore originals** puts everything back. Restore before removing the Shard.

## How it works

The patches are computed on the TV from the installed Samsung files by `ilpatch.js`. It finds the code by type and method names and by the shape of the IL, and rewrites a few bytes inside one method for each patch. If Samsung changed that code, the patch is refused and nothing is written.

- **Hide the date**: in `DBControl::CreateContentObject` (`ArtDataManagement.dll`), a `br.s` jumps over the code that sets a photo's date as its title.
- **Hide the whole card**: in `InfoCardWithGuideView::ShowAnimation` (`ArtApp.dll`), the card's fade-in is skipped for photo content types, so the card stays transparent. The photo types are Samsung's own list, read from the date code.
- **Keep the slideshow going** (on by default): see [Previous and next](#previous-and-next).
- **Slideshow interval**: written to the test key `db/art-app/slideshow_test_interval`, which is not a supported Samsung setting. Art App reads it in seconds and checks every 10 s whether the photo is due, and only while a slideshow runs: on a single photo, nothing moves. 0 puts back the value that was there before.

Apply backs up each original DLL once, moves Art App's native image (`.native_image`, precompiled original code) aside so the patched IL runs, installs the patched file by an atomic rename after checking its SHA-256, and restarts Art App if Art Mode is on screen. Art App running behind another app is only stopped, so Apply never brings Art Mode over what you are watching; the new files load the next time Art Mode starts. Changing only the interval touches no file.

An installed DLL that is neither a kept original nor a patch the Shard recorded is taken as a new original, as after a Samsung update, only when the kept originals came with another Art App version (read from `pkgcmd -l`). Otherwise it may be a patched file whose record was lost, and Apply and Restore refuse to touch it rather than back it up as an original. Each patch computed for a version in `VALIDATED` must also match the hash tested on screen before it is installed.

Versions tested on screen are listed in `VALIDATED` in `index.js`, today Art App 3.21.72. On any other version, Apply asks for a confirmation.

## Vetro launcher over Art Mode

Off until **Apply**: the option is checked in the page, and the first Apply turns it on. Before that, the Shard runs no command in the background. The Vetro launcher opens by itself when the TV wakes and after a cold start, which can put it over Art Mode as Art Mode comes on screen. Every 1.5 s the Shard reads the window list; when the launcher's window appears within 8 s of Art Mode coming on screen, it sends `hide` to the launcher's FIFO. A launcher opened later, with the Home key, is left alone.

**Private integration:** `/home/owner/tvlauncher.fifo` is a Vetro launcher implementation detail, not Shard API. It is not supported and a Vetro update can break it; the rest of the Shard does not depend on it.

## Previous and next

The dashboard buttons send Right or Left (`ctx.keys.send`, or `input_keyevent` on older Vetro), only while Art Mode is on screen.

Samsung's Art App turns Left/Right in Art Mode into a single-photo request (`ContentControl::NavigateContentList`, `ArtApp.dll`), which ends the slideshow: the photo then stays until the slideshow is started again from Art Mode's menu. This applies to the remote's arrows too. With **Keep the slideshow going**, the request keeps the slideshow type when a slideshow is running (`if (request.Type != SlideShow) request.Type = Full`, in the bytes of the log call that followed). The step is then saved as a slideshow step: the slideshow goes on from the new photo, and its timer starts again. Outside a slideshow nothing changes. The enum values are read from `ArtDataManagement.dll`. This patch goes with either info card setting, and alone it also needs the native image moved aside.

The dashboard shows whether a slideshow runs, of which category, and its interval, from Art App's saved state (`ArtLatestFullScreenData` in its preferences). **Start slideshow** plays the category on screen, as the SmartThings app does (`launch_app org.tizen.art-app mode slideshow categoryid … interval …`). The interval passed is the one in use, so Art App changes no setting; when neither the test key nor Samsung's setting is known, start it once from Art Mode's menu.

## Permissions

`exec`: Art App's files, its native image and the slideshow key belong to root, as do restarting Art App, reading the window list and sending keys.

## Commands it runs

| Command | Why |
| --- | --- |
| `sha256sum`, `[ -f … ]`, `[ -e … ]`, `cat <backup>/patches/…` | identify the installed DLLs and the files kept |
| `for f in <backup>/originals/<stem>-*.dll …`, `pkgcmd -l \| grep -F '[org.tizen.art-app]'` | for an unknown DLL, compare the Art App version of the kept originals with the installed one |
| `printf %s <version> > <backup>/originals/<stem>-<sha256>.version` | record the Art App version a kept original came with |
| `mkdir -p <backup>`, `chmod 700 <backup>` | create the backup folder |
| `cp <dll> <ctx.dir>/… && chmod 644 …` | let the Shard read a kept original to compute a patch |
| `printf %s '<sha256> <patches>' > <backup>/patches/…` | record which original a patched file came from, and its patches |
| `cp -a`, `cat <patched> > <staged>`, `mv -f`, `rm -f` | back up originals, stage the new DLL with the original's owner and label, install it |
| `mv`, `rm -rf` on `.native_image` | move the native image aside and back, drop one Art App regenerated meanwhile |
| `vconftool get`, `set`, `unset` on `db/art-app/slideshow_test_interval` | read, set and restore the interval |
| `app_launcher -r`, `-k`, `-s org.tizen.art-app` | check whether Art App runs, then stop it, and start it again if it was on screen, after a file change |
| `enlightenment_info -topvwins \| awk …` | check that Art Mode is on screen before sending a key or restarting Art App, and whether the launcher is open over it |
| `echo hide` into `/home/owner/tvlauncher.fifo` | close the launcher when it opened by itself over Art Mode |
| `/usr/bin/input_keyevent Right` / `Left` | send the key when `ctx.keys` is not available |
| `tr … < <Art App data>/.pref/<sha1>` | read Art App's saved state and slideshow interval for the dashboard |
| `launch_app org.tizen.art-app mode slideshow categoryid <id> interval <s>` | start the slideshow of the category on screen |
| `printf %s <value> > <backup>/interval-original`, `rm -f` | keep the interval found before the first change, until it is put back |
| `rm -rf <backup>` | delete the backup once Restore has put everything back |

## Network

None.

## Data it keeps

- `config.json`: the applied mode, interval, launcher and slideshow options.
- `/opt/usr/home/owner/share/art-mode-tweaks-backup`, the one place it keeps data outside its own folder: the original DLLs (`originals/ArtApp-<sha256>.dll`, `originals/ArtDataManagement-<sha256>.dll`) with the Art App version each came with (`.version`), the native image moved aside (`native/`), and for each patched file computed, the SHA-256 of the original it came from and its patches (`patches/<stem>-<patched sha256>`). While a custom interval is applied, `interval-original` holds the value found before the first change (`none`: no key). It is outside `ctx.dir`, which a Shard update replaces, and Remove leaves it, so Restore still works after a reinstall. A successful Restore deletes it.

## Supporting another Art App version

1. Apply on the TV. If the code shape changed, the error says what was not found: adapt `datePatchSite`, `cardPatchSite` or `slideshowPatchSite` in `ilpatch.js`.
2. Check on screen, from a cold start (power button held or unplugged): Art Mode on the first press, no date or card on photos, Previous/Next during a slideshow, which must go on.
3. Add the original and patched hashes to `VALIDATED` in `index.js` and to `tests/art-mode-tweaks-ilpatch.test.cjs`, then run that test with `ART_APP_DLL_DIR` set to a folder holding the originals.

## Tested

The Frame 2022, 65" (TQ65LS03BGUXXC), Tizen 6.5, Art App 3.21.72, Vetro 0.7.7, from cold starts: Art Mode shows on the first power press, without the date (Hide the date) or the card (Hide the whole card); the interval applies, Previous/Next work right after a photo appears, and Restore puts the originals back. With Keep the slideshow going and a 1 min interval: the slideshow advances on its own, Next moves on and keeps it going, and the next step comes 1 min after Next. Off-device: `tests/art-mode-tweaks.test.cjs` (fake TV) and `tests/art-mode-tweaks-ilpatch.test.cjs` (real DLLs, with `ART_APP_DLL_DIR`).
