'use strict';
// Art mode tweaks: hides the date or the info card of personal photos in Samsung Art App, sets the slideshow interval
// and sends Left/Right to Art Mode, which can keep the slideshow going. Plain ES5 for the TV's Node 4.4. Nothing changes until Apply.
// The DLL patches are computed on the TV from the installed Samsung files (ilpatch.js).
// Once applied with that option, the Vetro launcher is closed when it opens by itself as Art Mode comes on screen.

var fs = require('fs');
var path = require('path');
var crypto = require('crypto');
var il = require('./ilpatch.js');

var APP_ID = 'org.tizen.art-app';
var BIN = '/opt/usr/apps/org.tizen.art-app/bin';
var NATIVE = BIN + '/.native_image';
// The one place the Shard keeps data outside ctx.dir, which a Shard update replaces. Restore deletes it.
var BACKUP = '/opt/usr/home/owner/share/art-mode-tweaks-backup';
var INTERVAL_KEY = 'db/art-app/slideshow_test_interval';
// The interval key's value before the first change: a number, or "none" when the key was absent. Kept while a custom
// interval is applied.
var INTERVAL_ORIGINAL = BACKUP + '/interval-original';
// Art App's preferences: one file per key, named by the key's SHA-1, holding the key and its string value.
var PREFS = '/opt/usr/home/owner/apps_rw/org.tizen.art-app/data/.pref';
var MAX_INTERVAL = 604800;
var FILES = {
    app: { file: BIN + '/ArtApp.dll', stem: 'ArtApp' },
    data: { file: BIN + '/ArtDataManagement.dll', stem: 'ArtDataManagement' }
};
// Original pairs whose patches were checked on screen, with the hashes the patches give.
var VALIDATED = [{
    version: '3.21.72',
    app: 'b88343fb0d64b28bf2ade8be585c0131d67a431526e8d2af54914352c0f7787e',
    data: 'c7eee5f16aa37fd23706591d28e25ebaaf2573f642e628b2564e9ac5542835ca',
    card: 'de7a7696b9946f8d85f2a4114ceb1d8642389204a5c1be299e01192507846eef',
    date: '28ede2a0de933a6a41c4a57e89e4a0ef546c8ad87e90aa09ec175fee0793dd2d',
    slideshow: '229051db3485ae3a14e8af1dd2942a4b1928877bde197e1a8d7bd40312aec54e',
    cardSlideshow: '86030a781a740fce9759f6e6deb26ac54f315cf6b12b1f62c9559a7b432ba0ed'
}];
// The patches each hash of VALIDATED carries, by file.
var KNOWN = { app: { card: ['card'], slideshow: ['slideshow'], cardSlideshow: ['card', 'slideshow'] }, data: { date: ['date'] } };
var MODES = { off: true, date: true, card: true };
var ART_WINDOW = '($NF == "ArtMainWindow" || index($NF, "org.tizen.art-app/bin/ArtApp.dll") > 0)';
// ArtMainWindow is visible when Map=V, Vis=1, Icon=0 and Vsbt is neither 2 nor negative. The Map column is NF-4,
// or NF-5 when the TP column is filled.
var ART_FOREGROUND_AWK = ART_WINDOW + ' ' +
    '{ m = 0; if (NF >= 8 && $(NF-4) ~ /^[VN]$/ && $(NF-3) ~ /^[01]$/) m = NF - 4; ' +
    'else if (NF >= 9 && $(NF-5) ~ /^[VN]$/ && $(NF-4) ~ /^[01]$/) m = NF - 5; ' +
    'if (m && $m == "V" && $(m-1) == "1" && $(m-2) == "0" && $(m-3) ~ /^[0-9]+$/ && $(m-3) != 2) f = 1 } ' +
    'END { exit !f }';
// "art dock": 1 when ArtMainWindow, or the Vetro launcher's window, is mapped and not iconified (Map=V, Icon=0), even
// when another window covers it.
var WINDOWS_AWK = '{ m = 0; if (NF >= 8 && $(NF-4) ~ /^[VN]$/ && $(NF-3) ~ /^[01]$/) m = NF - 4; ' +
    'else if (NF >= 9 && $(NF-5) ~ /^[VN]$/ && $(NF-4) ~ /^[01]$/) m = NF - 5; s = m && $m == "V" && $(m-2) == "0" } ' +
    's && ' + ART_WINDOW + ' { a = 1 } s && $NF == "tvlauncher" { d = 1 } END { print a + 0, d + 0 }';
var LAUNCHER_FIFO = '/home/owner/tvlauncher.fifo';
var WATCH_MS = 1500;
var LAUNCHER_GRACE_MS = 8000;   // a launcher opening this soon after Art Mode came on screen opened by itself

function sh(value) { return "'" + String(value).replace(/'/g, "'\\''") + "'"; }
function out(result) { return String((result && result.stdout) || '').trim(); }
function hashBuffer(buffer) { return crypto.createHash('sha256').update(buffer).digest('hex'); }
function isInteger(value) { return typeof value === 'number' && isFinite(value) && Math.floor(value) === value; }
function failure(status, message, code) { var e = new Error(message); e.status = status; if (code) e.code = code; return e; }
function message(error) { return String(error && error.message || error); }
function originalPath(role, sha) { return BACKUP + '/originals/' + FILES[role].stem + '-' + sha + '.dll'; }
// The Art App version a kept original came with.
function versionPath(role, sha) { return BACKUP + '/originals/' + FILES[role].stem + '-' + sha + '.version'; }
function patchRecord(role, patched) { return BACKUP + '/patches/' + FILES[role].stem + '-' + patched; }
function nativePath(app, data) { return BACKUP + '/native/' + app.slice(0, 16) + '-' + data.slice(0, 16); }
function validatedFor(app, data) {
    for (var i = 0; i < VALIDATED.length; i++) if (VALIDATED[i].app === app && VALIDATED[i].data === data) return VALIDATED[i];
    return null;
}
function samePatches(a, b) { return a.slice().sort().join('+') === b.slice().sort().join('+'); }

function validSettings(body) {
    body = body || {};
    if (typeof body.mode !== 'string' || !MODES[body.mode]) throw failure(400, 'mode must be off, date or card');
    if (!isInteger(body.intervalSeconds) || body.intervalSeconds < 0 || body.intervalSeconds > MAX_INTERVAL) {
        throw failure(400, 'intervalSeconds must be an integer from 0 to ' + MAX_INTERVAL);
    }
    ['hideLauncher', 'keepSlideshow'].forEach(function (key) {
        if (body[key] !== undefined && typeof body[key] !== 'boolean') throw failure(400, key + ' must be true or false');
    });
    return { mode: body.mode, intervalSeconds: body.intervalSeconds, allowUntested: body.allowUntested === true,
        hideLauncher: body.hideLauncher !== false, keepSlideshow: body.keepSlideshow !== false };
}

module.exports = function (ctx) {
    var busy = false;
    var lastError = null;
    var timer = null, watching = false, artSince = null, launcherHides = 0;

    // ---------------------------------------------------------------- config
    // mode, intervalSeconds and the options: last applied. The interval found before the first change and which original
    // a patched file came from are kept in BACKUP, not here: Remove deletes the config, and Restore must still work
    // after a reinstall.

    function cfg() {
        var c;
        try { c = ctx.config.get(); } catch (e) { c = null; }
        return c && typeof c === 'object' && !Array.isArray(c) ? c : {};
    }

    function save(changes) {
        var c = cfg();
        Object.keys(changes).forEach(function (key) { c[key] = changes[key]; });
        ctx.config.set(c);
    }

    // ---------------------------------------------------------------- shell

    function run(command, timeoutMs, allowFailure) {
        return Promise.resolve().then(function () { return ctx.execute(command, timeoutMs || 30000); }).then(function (result) {
            result = result || {};
            if (result.timed_out) throw new Error('Command timed out: ' + command);
            if (!allowFailure && result.exit_code !== 0) {
                throw new Error(String(result.stderr || result.stdout || ('exit ' + result.exit_code)).slice(0, 600));
            }
            return result;
        });
    }

    function sha(file) {
        return run('[ -f ' + sh(file) + ' ] && sha256sum ' + sh(file) + ' || true', 10000).then(function (result) {
            var match = /^([0-9a-f]{64})/m.exec(out(result));
            return match ? match[1] : null;
        });
    }

    function exists(file) {
        return run('[ -e ' + sh(file) + ' ] && echo yes || echo no', 10000).then(function (result) { return out(result) === 'yes'; });
    }

    function getInterval() {
        return run('vconftool get ' + sh(INTERVAL_KEY), 10000, true).then(function (result) {
            var match = /value = (-?\d+)/.exec(out(result));
            return match ? parseInt(match[1], 10) : null;
        });
    }

    // Art App's package version, as the package manager lists it; null when not found.
    function artVersion() {
        return run('pkgcmd -l 2>/dev/null | grep -F ' + sh('[' + APP_ID + ']'), 20000, true).then(function (result) {
            var match = /version \[([0-9A-Za-z.\-]+)\]/.exec(out(result));
            return match ? match[1] : null;
        });
    }

    function writeInterval(value) {
        return run('vconftool set -t int -f ' + sh(INTERVAL_KEY) + ' ' + value, 10000).then(getInterval).then(function (actual) {
            if (actual !== value) throw new Error('Slideshow interval verification failed');
        });
    }

    function delay(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
    function isRunning(result) { return /(^|\n)\s*result:\s*running\s*(\n|$)/.test(out(result)); }

    function artOnScreen() {
        return run('enlightenment_info -topvwins 2>/dev/null | awk \'' + ART_FOREGROUND_AWK + '\'', 5000, true).then(function (result) {
            return result.exit_code === 0;
        });
    }

    // Read before the files change. 'screen': Art Mode is showing; 'background': running behind another app; null.
    function appState() {
        return run('app_launcher -r ' + APP_ID, 10000, true).then(function (result) {
            if (!isRunning(result)) return null;
            return artOnScreen().then(function (shown) { return shown ? 'screen' : 'background'; });
        });
    }

    // The new files load at Art App's next start. It is started again only if Art Mode was on screen, so Apply never
    // brings Art Mode over what is being watched; one running behind is only stopped.
    function restartApp(was) {
        if (!was) return Promise.resolve();
        var stop = run('app_launcher -k ' + APP_ID, 15000, true);
        if (was !== 'screen') return stop.then(function () { return null; });
        return stop.then(function () { return delay(1000); }).then(function () {
            return run('app_launcher -s ' + APP_ID, 20000, true);
        }).then(function () { return run('app_launcher -r ' + APP_ID, 10000, true); }).then(function (result) {
            if (!isRunning(result)) throw new Error('Art App did not restart: ' + out(result));
        });
    }

    // A root-only file, copied into ctx.dir to be read by Node.
    function readFromTv(file) {
        // An unpredictable name: root copies to it, so nothing may be waiting there as a link.
        var local = path.join(ctx.dir, 'read-' + crypto.randomBytes(8).toString('hex') + '.dll');
        function unlink() { try { fs.unlinkSync(local); } catch (e) { /* gone */ } }
        return run('cp ' + sh(file) + ' ' + sh(local) + ' && chmod 644 ' + sh(local), 30000).then(function () {
            var buffer = fs.readFileSync(local);
            unlink();
            return buffer;
        }, function (error) { unlink(); throw error; });
    }

    // ---------------------------------------------------------------- state

    // The originals of one file kept in BACKUP: [{ sha, version }], version null when not recorded.
    function keptOriginals(role) {
        var prefix = BACKUP + '/originals/' + FILES[role].stem + '-';
        return run('for f in ' + sh(prefix) + '*.dll; do [ -f "$f" ] && echo "$f $(cat "${f%.dll}.version" 2>/dev/null)"; done; true', 10000).then(function (result) {
            return out(result).split('\n').map(function (line) {
                var match = /-([0-9a-f]{64})\.dll ?(\S*)$/.exec(line);
                return match && { sha: match[1], version: match[2] || null };
            }).filter(Boolean);
        });
    }

    // The original behind an installed hash, and the patches it carries ([] for an original). A record holds
    // "<original> <patch>+<patch>". An unknown hash is a new original, as after a Samsung update, unless BACKUP keeps an
    // original of the same Art App version: then it may be a patched file whose record was lost, and `conflict` says so.
    function identify(role, installed) {
        for (var i = 0; i < VALIDATED.length; i++) {
            for (var key in KNOWN[role]) {
                if (VALIDATED[i][key] === installed) return Promise.resolve({ original: VALIDATED[i][role], patches: KNOWN[role][key] });
            }
        }
        var record = patchRecord(role, installed);
        return run('[ -f ' + sh(record) + ' ] && cat ' + sh(record) + ' || true', 10000).then(function (result) {
            var known = /^([0-9a-f]{64}) ([a-z]+(?:\+[a-z]+)*)$/.exec(out(result));
            if (known) return { original: known[1], patches: known[2].split('+') };
            return keptOriginals(role).then(function (kept) {
                var others = kept.filter(function (k) { return k.sha !== installed; });
                // A kept original is never a lost patch.
                if (!others.length || others.length < kept.length) return { original: installed, patches: [] };
                return artVersion().then(function (version) {
                    var updated = version && others.every(function (k) { return k.version && k.version !== version; });
                    return updated ? { original: installed, patches: [] } : { original: installed, patches: [],
                        conflict: 'The installed ' + FILES[role].stem + '.dll is neither a kept original nor a patch this Shard made, ' +
                            'and ' + BACKUP + ' keeps another original of the same Art App version. Nothing is changed: if Samsung ' +
                            'reinstalled Art App, delete that folder and try again.' };
                });
            });
        });
    }

    function probe() {
        return Promise.all([sha(FILES.app.file), sha(FILES.data.file), exists(NATIVE), getInterval()]).then(function (v) {
            if (!v[0] || !v[1]) throw new Error('Art App DLLs not found in ' + BIN);
            return Promise.all([identify('app', v[0]), identify('data', v[1])]).then(function (ids) { return { v: v, app: ids[0], data: ids[1] }; });
        }).then(function (r) {
            var v = r.v, app = r.app, data = r.data;
            return exists(nativePath(app.original, data.original)).then(function (aside) {
                var validated = validatedFor(app.original, data.original);
                return {
                    mode: app.patches.indexOf('card') >= 0 ? 'card' : data.patches.indexOf('date') >= 0 ? 'date' : 'off',
                    keepSlideshow: app.patches.indexOf('slideshow') >= 0, appPatches: app.patches, dataPatches: data.patches,
                    appSha: v[0], dataSha: v[1], appOriginal: app.original, dataOriginal: data.original,
                    validatedVersion: validated ? validated.version : null,
                    nativePresent: v[2], nativeAside: aside, interval: v[3], conflict: app.conflict || data.conflict || null
                };
            });
        });
    }

    // ---------------------------------------------------------------- files

    // The Art App version of an installed original, written once it is known: without it, a later Samsung update could
    // not be told from a lost patch.
    function recordVersion(role, original) {
        return exists(versionPath(role, original)).then(function (known) {
            return known ? null : artVersion().then(function (version) {
                if (version) return run('printf %s ' + sh(version) + ' > ' + sh(versionPath(role, original)), 10000);
            });
        });
    }

    // Keeps a verified copy of each original, once, with the Art App version it came with.
    function backupOriginal(role, original, installed) {
        var target = originalPath(role, original);
        return sha(target).then(function (kept) {
            // The installed file is this original or a patch of it, so the Art App version is the original's.
            if (kept === original) return recordVersion(role, original);
            if (installed !== original) throw new Error('The original of the installed ' + FILES[role].stem + '.dll is not in ' + BACKUP);
            return run('cp -a ' + sh(FILES[role].file) + ' ' + sh(target), 15000).then(function () { return sha(target); }).then(function (hash) {
                if (hash !== original) throw new Error('Backup of ' + FILES[role].stem + '.dll changed while it was copied');
                return recordVersion(role, original);
            });
        });
    }

    // Copies the original next to the installed file, writes the patch into the copy (which keeps the original's owner,
    // mode and SMACK label), checks it, then renames it over the installed file.
    function installFile(role, original, wanted, buffer) {
        var file = FILES[role].file, temp = file + '.art-mode-tweaks-new', local = path.join(ctx.dir, FILES[role].stem + '.patched.dll');
        return sha(file).then(function (current) {
            if (current === wanted) return null;
            return run('rm -f ' + sh(temp) + ' && cp -a ' + sh(originalPath(role, original)) + ' ' + sh(temp), 15000).then(function () {
                if (wanted === original) return null;
                fs.writeFileSync(local, buffer, { mode: 384 });
                return run('cat ' + sh(local) + ' > ' + sh(temp), 15000);
            }).then(function () {
                try { fs.unlinkSync(local); } catch (e) { /* not written */ }
                return sha(temp);
            }).then(function (hash) {
                if (hash !== wanted) throw new Error('Staged ' + FILES[role].stem + '.dll SHA-256 mismatch');
                return run('mv -f ' + sh(temp) + ' ' + sh(file) + ' && sha256sum ' + sh(file), 10000);
            }).then(function (result) {
                if (out(result).slice(0, 64) !== wanted) throw new Error('Installed ' + FILES[role].stem + '.dll SHA-256 mismatch');
            });
        });
    }

    // The patched bytes of one file, from its kept original; null for none. The card patch reads the photo types from
    // the date code, and the slideshow patch the request types from ArtDataManagement.dll.
    function computePatch(role, patches, s) {
        if (!patches.length) return Promise.resolve(null);
        return Promise.all([readFromTv(originalPath('app', s.appOriginal)), readFromTv(originalPath('data', s.dataOriginal))]).then(function (b) {
            if (hashBuffer(b[0]) !== s.appOriginal || hashBuffer(b[1]) !== s.dataOriginal) throw new Error('A kept original changed');
            var buffer = role === 'app' ? b[0] : b[1];
            patches.forEach(function (patch) {
                try {
                    if (patch === 'card') buffer = il.patchCard(buffer, il.photoTypes(new il.Assembly(b[1])));
                    else if (patch === 'slideshow') buffer = il.patchSlideshow(buffer, il.requestTypes(new il.Assembly(b[1])));
                    else buffer = il.patchDate(buffer);
                } catch (e) {
                    throw failure(409, 'This Art App version cannot get the ' + patch + ' patch: ' + message(e));
                }
            });
            var hash = hashBuffer(buffer), from = role === 'app' ? s.appOriginal : s.dataOriginal;
            var validated = validatedFor(s.appOriginal, s.dataOriginal);
            for (var key in KNOWN[role]) {
                if (validated && samePatches(KNOWN[role][key], patches) && validated[key] !== hash) {
                    throw failure(409, 'The ' + patches.join('+') + ' patch of ' + FILES[role].stem + '.dll is not the one tested on Art App ' + validated.version);
                }
            }
            // Recorded before the patch is installed, so an installed patch is always recognised.
            return run('printf %s ' + sh(from + ' ' + patches.join('+')) + ' > ' + sh(patchRecord(role, hash)), 10000).then(function () {
                return { hash: hash, buffer: buffer };
            });
        });
    }

    // The native image runs Samsung's original code, so it is moved aside while a patch is installed. One that Art App
    // generated since is dropped.
    function setNative(s, patched) {
        var aside = nativePath(s.appOriginal, s.dataOriginal);
        if (patched) {
            if (!s.nativePresent) return Promise.resolve();
            return run(s.nativeAside ? 'rm -rf ' + sh(NATIVE) : 'mv ' + sh(NATIVE) + ' ' + sh(aside), 15000);
        }
        if (!s.nativeAside) return Promise.resolve();
        return run('rm -rf ' + sh(NATIVE) + ' && mv ' + sh(aside) + ' ' + sh(NATIVE), 15000);
    }

    function setFiles(mode, keepSlideshow, allowUntested) {
        var appPatches = (mode === 'card' ? ['card'] : []).concat(keepSlideshow ? ['slideshow'] : []);
        var dataPatches = mode === 'date' ? ['date'] : [], patched = appPatches.length + dataPatches.length > 0;
        return run('mkdir -p ' + sh(BACKUP + '/originals') + ' ' + sh(BACKUP + '/native') + ' ' + sh(BACKUP + '/patches') + ' && chmod 700 ' + sh(BACKUP), 10000).then(probe).then(function (s) {
            if (s.conflict) throw failure(409, s.conflict, 'conflict');
            if (samePatches(appPatches, s.appPatches) && samePatches(dataPatches, s.dataPatches) && (patched || !s.nativeAside)) return null;
            if (patched && !s.validatedVersion && !allowUntested) {
                throw failure(409, 'This Art App version was never tested with the patch', 'untested');
            }
            var was, files;
            return appState().then(function (state) {
                was = state;
                return backupOriginal('app', s.appOriginal, s.appSha);
            }).then(function () {
                return backupOriginal('data', s.dataOriginal, s.dataSha);
            }).then(function () {
                return Promise.all([computePatch('app', appPatches, s), computePatch('data', dataPatches, s)]);
            }).then(function (patches) {
                files = patches;
                return setNative(s, patched);
            }).then(function () {
                return installFile('app', s.appOriginal, files[0] ? files[0].hash : s.appOriginal, files[0] && files[0].buffer);
            }).then(function () {
                return installFile('data', s.dataOriginal, files[1] ? files[1].hash : s.dataOriginal, files[1] && files[1].buffer);
            }).then(function () { return restartApp(was); });
        });
    }

    // The interval found before the first change: a number, null for an absent key, undefined when none is kept.
    function originalInterval() {
        return run('[ -f ' + sh(INTERVAL_ORIGINAL) + ' ] && cat ' + sh(INTERVAL_ORIGINAL) + ' || true', 10000).then(function (result) {
            var text = out(result);
            if (text === 'none') return null;
            return /^-?\d+$/.test(text) ? parseInt(text, 10) : undefined;
        });
    }

    function setIntervalSeconds(seconds) {
        return originalInterval().then(function (original) {
            if (seconds > 0) {
                return (original !== undefined ? Promise.resolve() : getInterval().then(function (value) {
                    return run('printf %s ' + sh(value === null ? 'none' : String(value)) + ' > ' + sh(INTERVAL_ORIGINAL), 10000);
                })).then(function () { return writeInterval(seconds); });
            }
            if (original === undefined) return null;
            // A key that is already gone is what unset wants: only a key still there is an error, so Restore can go on.
            // The key can still be read for a moment after unset, so it is read again for a few seconds.
            function gone(unset, tries) {
                return getInterval().then(function (left) {
                    if (left === null) return null;
                    if (!tries) throw new Error('Slideshow interval could not be removed: ' + (String(unset.stderr || unset.stdout || '').trim() || 'exit ' + unset.exit_code));
                    return delay(500).then(function () { return gone(unset, tries - 1); });
                });
            }
            var back = original === null ? run('vconftool unset ' + sh(INTERVAL_KEY), 10000, true).then(function (unset) { return gone(unset, 10); }) : writeInterval(original);
            return back.then(function () { return run('rm -f ' + sh(INTERVAL_ORIGINAL), 10000); });
        });
    }

    function exclusive(work) {
        if (busy) return Promise.reject(failure(409, 'Another change is under way'));
        busy = true;
        lastError = null;
        return Promise.resolve().then(work).then(function (value) {
            busy = false;
            return value;
        }, function (error) {
            busy = false;
            lastError = message(error);
            throw error;
        });
    }

    function apply(settings) {
        return exclusive(function () {
            return setFiles(settings.mode, settings.keepSlideshow, settings.allowUntested).then(function () {
                return setIntervalSeconds(settings.intervalSeconds);
            }).then(function () {
                save({ mode: settings.mode, intervalSeconds: settings.intervalSeconds, hideLauncher: settings.hideLauncher, keepSlideshow: settings.keepSlideshow });
            });
        });
    }

    // The files are put back even when the interval fails, whose error then comes last. Once everything is back, nothing
    // in BACKUP is needed any more; until then it is kept, so Restore can be tried again.
    function restore() {
        return exclusive(function () {
            var intervalError = null;
            return setIntervalSeconds(0).then(null, function (error) { intervalError = error; })
                .then(function () { return setFiles('off', false, true); })
                .then(function () {
                    save({ mode: 'off', keepSlideshow: false });
                    if (intervalError) throw intervalError;
                    return run('rm -rf ' + sh(BACKUP), 15000);
                })
                .then(function () { save({ intervalSeconds: 0 }); });
        });
    }

    // ---------------------------------------------------------------- slideshow

    // One of Art App's preferences, as a string; null when it is not set.
    function readPref(key) {
        var file = PREFS + '/' + crypto.createHash('sha1').update(key).digest('hex');
        return run('[ -f ' + sh(file) + ' ] && tr ' + sh('\\000-\\037') + ' ' + sh('\\n') + ' < ' + sh(file) + ' || true', 10000).then(function (result) {
            var lines = String(result.stdout || '').split('\n').filter(function (line) { return line; });
            // The value is the file's last field: a length written before it can leave a printable byte on its own line.
            return lines[0] === key && lines.length > 1 ? lines[lines.length - 1] : null;
        });
    }

    // What Art Mode shows: a slideshow (Samsung's saved type 1) or a single photo, from which category, and the interval
    // the slideshow uses: the test key when set, else Samsung's setting (seconds).
    function slideshowState() {
        return Promise.all([readPref('ArtLatestFullScreenData'), readPref('ArtSlideShowInterval'), getInterval()]).then(function (v) {
            var saved = null;
            try { saved = JSON.parse(v[0]); } catch (e) { /* not set or unreadable */ }
            var samsung = /^\d+$/.test(v[1] || '') ? parseInt(v[1], 10) : null;
            if (!saved || typeof saved !== 'object') return { known: false };
            var category = saved.Category || {};
            return { known: true, running: saved.Type === 1, categoryId: category.CategoryID || null,
                category: category.CategoryName || category.EnglishName || null,
                interval: v[2] > 0 ? v[2] : samsung };
        });
    }

    // Starts the slideshow of the category on screen, as the SmartThings app does. The interval passed is the one in
    // use, so Art App changes no setting.
    function startSlideshow() {
        return artOnScreen().then(function (shown) {
            if (!shown) throw failure(409, 'Art Mode is not on screen');
            return slideshowState();
        }).then(function (state) {
            if (!state.categoryId) throw failure(409, 'No category on screen to start a slideshow from');
            if (!state.interval) throw failure(409, 'Slideshow interval unknown: start the slideshow once from Art Mode');
            return run('launch_app ' + APP_ID + ' mode slideshow categoryid ' + sh(state.categoryId) + ' interval ' + state.interval, 15000);
        }).then(function () { return { ok: true }; });
    }

    // ---------------------------------------------------------------- navigation

    function navigate(direction) {
        var key = direction === 'next' ? 'Right' : 'Left';
        return artOnScreen().then(function (shown) {
            if (!shown) throw failure(409, 'Art Mode is not on screen');
            if (ctx.keys && Array.isArray(ctx.keys.names) && ctx.keys.names.indexOf(key) >= 0) return ctx.keys.send(key, 'press');
            return run('/usr/bin/input_keyevent ' + key, 5000);
        }).then(function () { return { ok: true, key: key }; });
    }

    // ---------------------------------------------------------------- launcher over Art Mode

    // The launcher opens by itself at wake and after a cold start. When that happens as Art Mode comes on screen, it is
    // closed through its FIFO. A launcher opened later (the Home key) is left alone. Off until an Apply turns it on.
    function watchLauncher() {
        if (watching || cfg().hideLauncher !== true) return;
        watching = true;
        run('enlightenment_info -topvwins 2>/dev/null | awk \'' + WINDOWS_AWK + '\'', 5000, true).then(function (result) {
            var seen = out(result).split(/\s+/), art = seen[0] === '1', dock = seen[1] === '1', now = Date.now();
            if (!art) { artSince = null; return null; }
            if (artSince === null) artSince = now;
            if (!dock || now - artSince > LAUNCHER_GRACE_MS) return null;
            return run('[ -p ' + sh(LAUNCHER_FIFO) + ' ] && ( exec 3<>' + sh(LAUNCHER_FIFO) + ' && echo hide >&3 ) && echo sent', 5000, true).then(function (sent) {
                if (out(sent) === 'sent') launcherHides++;
            });
        }).then(function () { watching = false; }, function () { watching = false; });
    }

    // ---------------------------------------------------------------- HTTP

    function readBody(req) {
        return new Promise(function (resolve, reject) {
            var text = '';
            req.on('data', function (chunk) {
                text += chunk;
                if (text.length > 65536) { req.destroy(); reject(failure(413, 'Body too large')); }
            });
            req.on('end', function () {
                try { resolve(JSON.parse(text || '{}')); } catch (e) { reject(failure(400, 'Invalid JSON body')); }
            });
            req.on('error', reject);
        });
    }

    function json(res, body, code) {
        res.writeHead(code || 200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
        res.end(JSON.stringify(body));
    }

    function status() {
        var c = cfg();
        return Promise.all([probe(), slideshowState()]).then(function (v) {
            var actual = v[0];
            return { busy: busy, lastError: lastError, launcherHides: launcherHides, actual: actual, slideshow: v[1],
                // null for what was never applied: a reinstall deletes the config, and the page then shows what is installed.
                config: { mode: MODES[c.mode] ? c.mode : null, intervalSeconds: isInteger(c.intervalSeconds) ? c.intervalSeconds : null,
                    hideLauncher: typeof c.hideLauncher === 'boolean' ? c.hideLauncher : null,
                    keepSlideshow: typeof c.keepSlideshow === 'boolean' ? c.keepSlideshow : null } };
        });
    }

    function answer(res, promise) {
        promise.then(function (body) { json(res, body); }, function (error) {
            json(res, { ok: false, error: message(error), code: error && error.code }, error && error.status || 500);
        });
    }

    return {
        start: function () { timer = setInterval(watchLauncher, WATCH_MS); },
        stop: function () { clearInterval(timer); timer = null; },
        status: function () { return { busy: busy, lastError: lastError, launcherHides: launcherHides }; },
        route: function (req, res, sub) {
            if (sub === 'ui' && req.method === 'GET') {
                res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
                res.end(fs.readFileSync(path.join(__dirname, 'ui.html'), 'utf8'));
                return true;
            }
            if (sub === 'status' && req.method === 'GET') {
                answer(res, status());
                return true;
            }
            if (sub === 'slideshow' && req.method === 'POST') {
                answer(res, startSlideshow());
                return true;
            }
            if ((sub === 'next' || sub === 'previous') && req.method === 'POST') {
                answer(res, navigate(sub));
                return true;
            }
            if (sub === 'apply' && req.method === 'POST') {
                answer(res, readBody(req).then(function (body) { return apply(validSettings(body)); }).then(status).then(function (s) { return { ok: true, status: s }; }));
                return true;
            }
            if (sub === 'restore' && req.method === 'POST') {
                answer(res, restore().then(status).then(function (s) { return { ok: true, status: s }; }));
                return true;
            }
            return false;
        }
    };
};
