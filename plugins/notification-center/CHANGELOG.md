# Changelog

## 0.37.5

- The screen helper no longer starts with the Shard unless the new setting `warmStart` is on.
- An updated install keeps the banner as its default look; the ticker is the default on new installs only.
- When the helper does not come up, notifications go out as banners, also those that name a bar `mode`. Its SHA-256 is checked before every start.
- The camera video test buttons in System ask for the camera address instead of carrying a fixed one.

## 0.37.4

- Live video on TVs whose decoder has no `keep-yuv-format` (seen on one monitor): when the first pipeline dies before any frame, the helper tries the plain `ffdec_h264`, then `decodebin`. A TV where the first one works is unchanged.

## 0.37.3

- The reason of a failed video keeps the player's text as it comes (punctuation included, 80 characters at most); 0.37.2 dropped it when it had a `/` or `,`.

## 0.37.2

- A video that fails says why: the status reason ends with the player's word (for example `the video did not play or stopped (no_frames)`).

## 0.37.1

- The ticker text is bold. A scene `text` accepts `b` (0 or 1).

## 0.37.0

- **Separator** (feature `intro`): a scene may carry `intro {src, d}`. The picture of the element with that `src` is shown first, large in the middle of the area, and shrinks to its place in `d` seconds (0.5-4); the other elements appear after it.

## 0.36.0

- **Rules the user can fix:** a rule of a sender or category may now set `position` (ticker or bar, `top`/`bottom`), `force: true` (the rule wins over what the Shard sends, its `scene` included), `mode: "off"` (notices turned off) and `sound: "none"`.
- A forced `banner` is the Samsung banner, also with `bannerAsOverlay` on.
- A category ending in `-<digits>` without its own rule uses the one without the number; up to 48 categories per sender.
- `POST rules/preview`: try a rule on the next notification (30 s), nothing is saved.

## 0.35.4

- **Bigger video:** a video box may now be up to 1920×1080, full screen (hub and screen helper).

## 0.35.3

- **Fix:** the screen helper also accepts a video up to 960×540 (0.35.2 raised only the hub limit, so bigger videos did not show).

## 0.35.2

- **Bigger video in a scene:** a video box may now be up to 960×540 (was 640×360), for a camera shown in the middle of the screen.

## 0.35.1

- **Long ticker at reading speed:** a long message keeps 150 px/s and stays longer on screen instead of running faster. A marquee (and so a ticker) may now last 120 s (was 60; helper updated).

## 0.35.0

- **Longer ticker:** a notification shown as a ticker takes up to 500 characters (other modes still 200). `GET api` and `GET caps` announce it: feature `longticker`, `limits.tickerMessage`. The ticker keeps no-break spaces, so a sender can set a wide gap. A text too long to cross the screen within 55 s at 400 px/s (large `tickerSize`) is cut with an ellipsis. Scene marquee texts may have 600 characters (helper updated).

## 0.34.7

- **Dark-ink logos in scenes:** the pictures of a scene (image, image2, image3) go through the same colour inversion as the ticker, so a logo drawn in black or grey on a transparent background shows on the dark card. Logos with colour or without transparency are untouched.

## 0.34.6

- **Queue in the panel:** the panel's Notices tab gains a "Queue" card next to "Do not disturb", refreshed every 3 s while it is open. `GET queue` (read-only) answers `{lanes:{bar:{showing,waiting},corner:{...},panel:{...}},waiting:[...]}` with `{id,source,category,title,replace,status,lane,expiresInS}` per item; it never returns scene bodies, pictures or source keys. An item with a `replace` key has a Dismiss button (`dismiss-self`); "Queue is empty" when there is nothing.

## 0.34.5

- **Do not disturb for a while:** the panel's Notices tab gains a small "Do not disturb" card (30 min, 1 h, 2 h, Turn off, with the time left). `POST dnd` `{minutes}` (`0`, `15`, `30`, `60` or `120`; `0` turns it off, anything else `400`) and `GET dnd` `{active, until, minutesLeft}`; while on, normal notifications answer `suppressed` with reason `do not disturb` (`priority: "high"` still passes). It expires on its own and survives a restart (kept in the saved configuration).

## 0.34.4

- `GET caps`: short capabilities answer `{version, features, modes, levels, limits:{title, message, queue}}`, much smaller than `GET api`.

## 0.34.3

- `POST validate`: checks a notify body (message, priority, ttl, lane, scene) without queuing, showing or using the rate limit.

## 0.34.2

- `show` works for a sender with a key sent in the body, and charges its rate limit once; `dismiss` is not rate limited.
- `notify-self` and `dismiss-self` answer only the panel page.
- The screen helper no longer leaves after three hours while a scene is on screen; the count restarts with every job.
- A scene whose boxes cover more than four screens is refused.
- Documentation: the default look is the ticker; `export?keys=1` is the one route that returns keys.

## 0.34.1

- **Smaller package:** the C# sources of the screen helper are no longer copied into the Shard; they are in `helpers/notification-center/src/`.

- **Even steps:** a marquee moves the same whole number of pixels every frame of the display (3 px at 50 Hz for 150 px/s), whatever the callback jitter; the speed is rounded up to a whole step.

- **High priority waits for high priority:** a new `high` notice no longer takes the lane from another `high` one (its text was cut); it comes next and does not expire in the queue for 3 minutes. It still takes the lane from a normal one.
- **Ticker line:** the 8 px bar in the level colour is now a thin soft grey line.

- **Closes when the text ends:** the helper, which knows the real width, takes a ticker off just after its text has gone (the hub's longer estimate stays as the upper bound).
- **Frame timing:** `GET status` `helper` now counts late frames (`late`, `veryLate`).
- **Ticker no longer leaves too early:** the hub kept a ticker on screen for `duration` (8 s by default) although its text takes longer to run. A scene with a `marquee` now stays until the run is over (estimated generously, at most 60 s), even if the sender asked for less; `hold` 0 still means until dismissed.

## 0.34.0

- **Symbol library:** `image`, `image2` and `image3` also take `symbol:<name>`, a picture shipped with the Shard (`assets.json`, 80x80, original drawings: weather, alerts, sport, neutral crests; no brand, club or channel logo). It is read from disk, not downloaded, so it works with no network and counts as a picture of the scene (at most 3). `GET symbols` lists the names; `GET api` lists the feature `symbol`. Logos of brands, channels and clubs stay with the Shard that owns the subject, which sends its own URL as before. The pack is drawn by `scripts/nc-make-symbols.cjs`. **Your own symbols:** a new **Symbols** tab in the panel shows the library, copies `symbol:<name>`, adds a PNG (16-512 px, 256 KB, up to 40) and deletes your own; the API is `POST symbol-upload`, `POST symbol-delete` and `GET symbol`. They are kept outside the Shard, so an update does not remove them.

## 0.33.0

- **Marquee (prototype):** a scene `text` can have `anim` `{t:'marquee', v, gap, n, at}`: the text runs from the right to the left inside its own strip (the helper clips it to `x,y,w,h`), like a news ticker. Text up to 300 characters, at most 1 marquee per scene, at most 60 s, no endless loop. The Shard and the helper check the same rules; the hub still knows no subject. Tried on the Sala TV: smooth, cut by the strip.

## 0.32.5

- **Smoother helper (test build):** the screen helper draws smooth animations with `ecore_animator`, looks at the job file every 0.1 s, starts with the Shard at lower priority, and reports job-to-frame time and fps in `GET status` (`helper`).

## 0.32.4

- **Hidden scrollbar everywhere:** the senders list on the System tab no longer has a height or a wide scrollbar of its own (the page scrolls, with the mouse wheel and the keyboard, and no visible bar). The tabs wrap instead of sliding sideways. Only the side drawer of the icon picker scrolls by itself, with its bar hidden.

## 0.32.3

- **Log:** a little space between the resend buttons.

## 0.32.2

- **Log:** the resend and Refresh buttons are more compact (32 px, exception accepted).

## 0.32.1

- **Panel:** the status list on the Notices tab (Shard, App, Service, Drawing, Pairing, Senders) is gone; the chips on the System tab stay.
- **sourceTime:** the time of the source is shown as its age ("🕒 há 3 h", "há 12 min", "agora", "há 2 d") instead of the clock; a bare date or a time in the future keeps the old form.

## 0.32.0

- **Scenes: live video.** A scene in the `corner` lane may hold one `video` element, `{"t":"video","x","y","w","h","src"}` (`src` an `rtsp://`, `http://` or `https://` address, `w` 64-640, `h` 36-360), for example the picture of a door camera over the broadcast. The helper starts the TV's own `gst-launch-1.0` as a child process (fixed pipeline: only the address and the size come from the scene) and shows its frames, silent, about 10 a second; the child is killed when the scene goes, when its `hold` ends and when the helper exits. If the video does not start, stops or gives no frame for 12 seconds, the request gets the status `failed` ("the video did not play or stopped") and the scene is taken off. It uses about a quarter of one core while it is on screen. `GET api` lists the feature `video` and its limits in `scene.limits.video`. A scene with a `video` anywhere but the corner lane, a second `video`, an unsafe address (spaces, quotes, `#`, `user:password@`, any other scheme) or a size outside the limits is refused with 400. Tried on the living-room TV with an `rtsp://` camera; `http(s)` addresses use a generic decoder that was not tried on a TV yet.
- **Helper restart:** a screen helper that is still running from before an update of `ncoverlay.dll` is replaced the next time a scene is shown (it would not know the new elements, such as `video`, and would ignore them without a word).
- **Panel:** a second button "Camera video test (HD, with date and time)" uses the camera's stream 0 (1280x720, 25 frames a second), the one that has the camera's own date and time in the picture. A button "Camera video test" (System tab, with the other tests) sends a 30 s `video` scene of the door camera in the bottom right corner (480x270), to repeat whenever wanted; the automatic removal of test scenes now waits for the scene's `hold`.
- **Package:** the description in the manifest is shorter (the Vetro limit is 160 characters; the Ko-fi line stays).

## 0.31.4

- **Scenes:** a wide picture in an `img` element (for example a camera photo) now has nearly straight corners (radius up to 6 px); a logo, which is about square, keeps its rounded corners.

## 0.31.3

- **Scenes:** the picture of an `img` element now fills its rectangle, keeping its shape (before it was fitted into a square of the shorter side, so a photo came out small). Logos in a square element look the same as before.

## 0.31.2

- **Panel:** a scene sent from "Try" (for example the scoreboard bar) is removed from the screen by itself after 20 seconds, and a new button "Remove from screen" removes the test scenes at once (`POST dismiss`).

## 0.31.1

- **Fix:** the glass bar, the panel and `overlay` move again when `overlayMotion` is on, as with the old helper: they come in after 0.6 s over 0.6 s (the bar also slides 90 px from its edge, bottom or top), leave over the last 0.4 s, a light runs along the bottom and the highlighted logo swells every 2.5 s. With `overlayMotion` off the bar is simply there and then gone. The scene format for Shards is unchanged: the motion belongs to the Shard's own looks and travels in the helper's job file (`fx`), which a sender's scene cannot set.

## 0.31.0

- **Scenes:** `POST notify` accepts `scene`, a limited drawing (boxes, texts, up to three pictures: `image`, `image2`, new `image3`) that the sender builds and the hub only checks and draws; an invalid scene is refused with 400 and the reason. New field `lane` (`bar`, `corner`, `panel`). New routes `POST show`, `POST dismiss` and `GET examples`. `GET api` lists the features `scene`, `show` and `dismiss` and describes the format.
- **One helper, three lanes:** the overlay helper stays running with one window per lane (no kill and launch for each notification); one scene at a time per lane, `priority: high` first, a panel puts the bar and the corner aside.
- **Change inside:** `glass`, `panel` and `overlay` are now scenes built by the hub and drawn by the same helper; the look is meant to be the same, but it was not seen on a TV yet. `overlay/Overlay.cs` is gone.
- **Removed:** the "Surprise" tunes. `POST play` takes only `{sound, volume?}` (`song` now answers 400) and `GET sounds` has no `songs`.
- **Smaller package:** `emoji.json` (the full Unicode list) is gone; `GET emoji` answers a short built-in list of about 60 common emoji in the same shape.
- The Shard's button in the Vetro list now says "Notification Center" (`ui.label`).
- **New panel** (4 tabs: Notices with the status and the log, one line per message, Senders, Settings, System with the tests; the version checked on a TV): it replaces the old one and uses only routes the hub already had, plus `GET examples` for the test scenes. The icon picker is gone from it. Requests without `scene` work as before.

## 0.30.22

- Smaller panel. Removed the TV preview, the "Request for other apps and Shards" block, the documentation list and the webhook editor.
- Instead, a card "Help on GitHub" links to a request generator (English and Portuguese, also creates and deletes webhooks) and to the documentation, each with a button that copies the address.
- Saved webhooks keep working and every API route is unchanged. "Repeats and unknown senders" stays.

## 0.30.21

- New field `sourceTime`: the time the source published the news, shown before the message.

## 0.30.20

- Removed `imageFull` (0.30.18, 0.30.19): the picture stayed black on the TV it was tried on.
- Removed the unreleased try at a button on the `panel` look: a `panel` request with an `action` is the full-screen card again.

## 0.30.19

- `imageFull`: the picture is drawn as the screen background; as an element it stayed black on a TV.

## 0.30.18

- New field `imageFull`: the picture fills the full-screen card, not darkened, with the text in a small strip at the bottom.

## 0.30.17

- A notification older than one hour is deleted from the sent list (**Recently sent**, `GET recent`, `GET notify-status`) and from the TV's storage.

## 0.30.16

- Panel: the pairing chip left the top bar; pairing is still listed in **System**.

## 0.30.15

- Panel: the choice for sending from another device is labelled **OTHER**.

## 0.30.14

- Panel: **Send from another device** is now one more choice in the selector of **Request for other apps and Shards**, with the same Copy button.
- Panel: the read-only list of senders left **System**; they are switched in **Settings**.

## 0.30.13

- Panel: the **Companion app** note left **System**.

## 0.30.12

- Panel: **Repeats, unknown senders and webhooks** moved to **System**.

## 0.30.11

- Panel: the **Senders** tab joined **Settings**: senders above the quiet hours, repeats and webhooks folded below them.

## 0.30.10

- Panel: **Recently sent** is back in **System**, and the tab left behind is now **Senders**.
- Panel: the API reference and **Try the API** gave way to links to the guide and API.md on GitHub. **Send from another device** and **Request for other apps and Shards** stay.

## 0.30.9

- Panel: the **Try it** tab joined **Send**: examples, ways to show a message, sounds and songs sit under the preview, with compact buttons that show only the name.

## 0.30.8

- Panel: in **Recently sent**, **Refresh** sits on the same line as the filters, aligned to the right, instead of touching them from above.

## 0.30.7

- The **Senders and rules** tab is now **Senders and history**: each sender is only switched on or off (what it sends is set in its own Shard), and the log moved there from System. The sender editor left the panel; `profiles` works as before, and saved defaults, keys and categories are kept. Repeats, unknown senders and webhooks are in a folded group.

## 0.30.6

- The Settings tab no longer has the Backup card; `GET export` and `POST import` work as before. Reset settings stays, in a card of its own.

## 0.30.5

- The Send tab no longer asks how urgent a notification is; `priority` in a request and the sender rule work as before.

## 0.30.4

- Documentation brought up to date. No change in behaviour.

## 0.30.3

- The default look is now `glass`: a request without `mode` is the glass bar (the banner when the helper cannot run). A TV that saved another default keeps it.
- One bar only: the panel offers the glass bar, and `mode: overlay` is drawn as it. Turn "Animate the bar" off for a still bar.
- Panel: the native banner look is now called "Samsung".

## 0.30.2

- The panel no longer offers "Both"; requests with `mode: both` work as before.

## 0.30.1

- The club goal examples left the panel: the news Shard (Match alerts) simulates goals itself, with its own clubs and options.

## 0.30.0

- New field `highlight` (`image` or `image2`): that logo fades in and out in `glass` and `panel` (setting `overlayMotion` on), for example the club that scored.

## 0.29.0

- New looks: `mode: glass` (animated glass bar) and `mode: panel` (large dark panel, no buttons). `overlay` stays the flat bar.
- A banner with a picture is a banner again unless `bannerImageAsBar` is on.
- Settings `defaultMode`, `overlayPosition`, `overlayMotion`, `overlayDuration`.
- Titles and messages are cut by their real width.

## 0.27.0

- **Pictures for every Shard (club logos and the like):** new field `image2`, a second picture with the same rules as `image` (home and away). The bottom toast draws `image` on the left and `image2` on the right; the full-screen card shows both. `GET api` lists the feature `image2`; `GET notifications`, `GET recent` and `GET img?kind=image2` carry it, and Resend keeps it.
- **Change:** a banner request (or one without `mode`) that has a picture (`image`, `app` or `image2`) is shown as the bottom toast, because the Samsung banner cannot show pictures. When the bar cannot be drawn it stays a banner; requests without a picture are unchanged.
- **Bottom toast:** palette and grey PNGs with 1, 2 or 4 bits are drawn too; a logo that is not square keeps its shape; no empty space is left for a picture that cannot be decoded.

## 0.26.2

- This release is the notification hub: the overlay bar and its .NET helper are left out and will follow in a later version, built in CI from source.

Older versions: see the git history of this folder.
