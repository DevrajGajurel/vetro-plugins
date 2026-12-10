'use strict';
// The ".NET (autonomous)" proxy engine: VetroYouTubeProxy (.NET 6, VetroYouTubeProxy.cs) in a systemd unit of its own, instead of
// proxy.js inside Vetro. On some Samsung TVs wrt-service (Vetro's process) is restarted while YouTube opens, and a proxy that
// vanishes under the app can make it crash; the unit stays up whatever happens to wrt-service, like Vetro's dock and tuner do.
//
// Same interface as proxy.js's createProxy(): listen(cb), close(hard), listening(), stats(), plus verify() (a fresh check, used
// right before YouTube is started), stop() and info() for the status page. Plain ES5.
//
// The binary travels inside this plugin as gzip + base64 (VetroYouTubeProxy.dll.gz.b64, rebuilt from source in CI). It is written
// to the plugin's cache, copied by root into DIR/proxy (root-owned) and used only when its SHA-256 matches. The service runs as
// owner, listens on 127.0.0.2 only, and reads the same certificate, authority and script that the plugin keeps in DIR.

var fs = require('fs');
var path = require('path');
var http = require('http');
var crypto = require('crypto');
var zlib = require('zlib');
var setup = require('./setup.js');
var scriptLib = require('./userscript.js');

var UNIT = 'vetro-youtube-proxy';
var HOST = '127.0.0.2';
var DOTNET = '/usr/bin/dotnet';
var DLL = 'VetroYouTubeProxy.dll';
var RUNTIMECONFIG = 'VetroYouTubeProxy.runtimeconfig.json';
var SERVICE_VERSION = '1.0.0';     // ServiceVersion in VetroYouTubeProxy.cs
var STATUS_PATH = '/vetro-youtube-proxy/status';
var POLL_MS = 5000;
var PROBE_MS = 1500;
var START_WAIT_MS = 15000;
var RECOVER_EVERY_MS = 10000;
var MESSAGES = {
    nodir: 'the certificate is not ready',
    nodotnet: 'this TV has no .NET runtime (' + DOTNET + ')',
    nosystemd: 'this TV has no systemd-run',
    badhash: 'the proxy binary could not be installed'
};

function bufferFrom(text, encoding) { return Buffer.from && Buffer.from !== Uint8Array.from ? Buffer.from(text, encoding) : new Buffer(text, encoding); }
function sha256(buffer) { return crypto.createHash('sha256').update(buffer).digest('hex'); }
function quote(text) { return "'" + String(text).replace(/'/g, "'\\''") + "'"; }

// The DLL and its runtimeconfig, out of the plugin's folder (read once).
var binaryCache = null;
function binary(folder) {
    folder = folder || __dirname;
    if (binaryCache && binaryCache.folder === folder) return binaryCache;
    var dll = zlib.gunzipSync(bufferFrom(fs.readFileSync(path.join(folder, DLL + '.gz.b64'), 'utf8').replace(/\s+/g, ''), 'base64'));
    binaryCache = { folder: folder, dll: dll, sha256: sha256(dll), runtimeconfig: fs.readFileSync(path.join(folder, RUNTIMECONFIG), 'utf8') };
    return binaryCache;
}

// Root shell: install the staged binary when it differs, then start the unit unless it already runs.
// restart: stop a running unit first (new binary, new script or new port).
// Prints one word: running | started | nodir | nodotnet | nosystemd | badhash | failed.
// o: port, sha256, runtimeconfig; tests only: unit, installDir, stageFile.
function startScript(o, restart) {
    var dir = setup.DIR, installDir = o.installDir || setup.DIR + '/proxy', stageFile = o.stageFile || setup.CACHE + '/' + DLL + '.stage';
    var args = ['/usr/bin/env', 'HOME=/home/owner', 'DOTNET_EnableDiagnostics=0', DOTNET, DLL,
        '--listen', HOST + ':' + o.port,
        '--leaf-cert', dir + '/leaf.crt', '--leaf-key', dir + '/leaf.key', '--ca-cert', dir + '/ca.crt',
        '--script', setup.CACHE + '/userscript-' + scriptLib.VERSION + '.js',
        '--script-sha256', scriptLib.SHA256, '--script-version', scriptLib.VERSION];
    return [
        "D=" + quote(dir), "P=" + quote(installDir), "S=" + quote(stageFile), "H=" + o.sha256, "U=" + (o.unit || UNIT),
        '[ -d "$D" ] && [ -O "$D" ] || { echo nodir; exit 0; }',
        '[ -x ' + DOTNET + ' ] || { echo nodotnet; exit 0; }',
        'command -v systemd-run >/dev/null 2>&1 || { echo nosystemd; exit 0; }',
        '[ -L "$P" ] && rm -f "$P"',
        'mkdir -p "$P" && chown root:root "$P" && chmod 755 "$P" || { echo failed; exit 0; }',
        'if [ "$(sha256sum "$P/' + DLL + '" 2>/dev/null | cut -d" " -f1)" != "$H" ]; then',
        '  rm -f "$P/' + DLL + '.tmp"; cp "$S" "$P/' + DLL + '.tmp" 2>/dev/null || { echo badhash; exit 0; }',
        '  chown root:root "$P/' + DLL + '.tmp"; chmod 644 "$P/' + DLL + '.tmp"',
        '  [ "$(sha256sum "$P/' + DLL + '.tmp" | cut -d" " -f1)" = "$H" ] || { rm -f "$P/' + DLL + '.tmp"; echo badhash; exit 0; }',
        '  mv "$P/' + DLL + '.tmp" "$P/' + DLL + '"',
        'fi',
        'echo ' + bufferFrom(o.runtimeconfig, 'utf8').toString('base64') + ' | base64 -d > "$P/' + RUNTIMECONFIG + '.tmp" && mv "$P/' + RUNTIMECONFIG + '.tmp" "$P/' + RUNTIMECONFIG + '"',
        'chmod 644 "$P/' + RUNTIMECONFIG + '"',
        restart ? 'systemctl stop "$U.service" >/dev/null 2>&1' : ':',
        'case "$(systemctl is-active "$U.service" 2>/dev/null)" in active|activating|reloading) echo running; exit 0;; esac',
        'systemctl reset-failed "$U.service" >/dev/null 2>&1',
        'systemd-run --unit="$U" --collect --no-block -p User=owner -p Group=users -p WorkingDirectory="$P" ' +
            '-p Restart=always -p RestartSec=1 -p StandardOutput=null -p StandardError=null ' +
            args.map(quote).join(' ') + ' >/dev/null 2>&1 && echo started || echo failed'
    ].join('\n');
}

function stopScript(unit) {
    unit = unit || UNIT;
    return 'systemctl stop ' + unit + '.service >/dev/null 2>&1; systemctl reset-failed ' + unit + '.service >/dev/null 2>&1; echo stopped';
}

// opts: port, exec(shell, ms) -> Promise({stdout}), log(msg), onPage({count, unix}).
// Tests only: unit, installDir, stageFile, folder, statusHost.
function create(opts) {
    var port = opts.port, unit = opts.unit || UNIT, statusHost = opts.statusHost || HOST;
    var stageFile = opts.stageFile || setup.CACHE + '/' + DLL + '.stage';
    var ready = false, wanted = false, last = null, lastOkAt = 0, failures = 0, pollTimer = null, ensuring = null, lastRecover = 0;
    var seenPages = null, restartPending = false, lastError = null;

    function probe(cb) {
        var done = false;
        function finish(err, value) { if (!done) { done = true; cb(err, value); } }
        var req = http.get({ host: statusHost, port: port, path: STATUS_PATH, agent: false }, function (res) {
            var body = '';
            res.setEncoding('utf8');
            res.on('data', function (chunk) { if (body.length < 65536) body += chunk; });
            res.on('end', function () {
                if (res.statusCode !== 200) return finish(new Error('status HTTP ' + res.statusCode));
                var parsed;
                try { parsed = JSON.parse(body); } catch (e) { return finish(new Error('status is not JSON')); }
                if (!parsed || parsed.service !== 'vetro-youtube-proxy') return finish(new Error('another service answers on port ' + port));
                finish(null, parsed);
            });
            res.on('error', function (e) { finish(e); });
        });
        req.on('error', function (e) { finish(e); });
        req.setTimeout(PROBE_MS, function () { req.abort(); finish(new Error('status timed out')); });
    }

    // What the running service must match; anything else means it was started for another binary, script or port.
    function current(status) {
        return status.version === SERVICE_VERSION && status.scriptSha256 === scriptLib.SHA256 && status.listen === HOST + ':' + port;
    }

    function record(status) {
        last = status; lastOkAt = Date.now(); failures = 0; ready = true; lastError = null;
        // The service counts pages since it started, across Vetro restarts; a lower number means the service itself restarted.
        var pages = +status.pages || 0;
        if (seenPages === null || pages < seenPages) seenPages = 0;
        var fresh = pages - seenPages;
        seenPages = pages;
        if (fresh > 0 && opts.onPage) {
            try { opts.onPage({ count: fresh, unix: +status.lastPageUnix || Math.floor(Date.now() / 1000) }); } catch (e) { /* the page counter only */ }
        }
    }

    function stage() {
        var bin = binary(opts.folder);
        var staged = null;
        try { staged = fs.readFileSync(stageFile); } catch (e) { /* not staged yet */ }
        if (staged && sha256(staged) === bin.sha256) return bin;
        var temporary = stageFile + '.' + process.pid + '.tmp';
        fs.writeFileSync(temporary, bin.dll, { mode: 420 });
        fs.renameSync(temporary, stageFile);
        return bin;
    }

    function waitReady(deadline, cb) {
        probe(function (err, status) {
            if (!err && current(status)) { record(status); return cb(null); }
            if (Date.now() > deadline) return cb(err || new Error('the proxy service answers for another version'));
            setTimeout(function () { waitReady(deadline, cb); }, 400);
        });
    }

    // Makes sure the service runs and matches. Concurrent callers share one run.
    function ensure(restart) {
        if (ensuring) return ensuring;
        ensuring = new Promise(function (resolve, reject) {
            var bin;
            try { bin = stage(); } catch (e) { reject(new Error('proxy binary: ' + e.message)); return; }
            var o = { port: port, sha256: bin.sha256, runtimeconfig: bin.runtimeconfig, unit: unit, installDir: opts.installDir, stageFile: stageFile };
            opts.exec(startScript(o, restart), 30000).then(function (r) {
                var out = String((r && r.stdout) || '');
                var word = /^(nodir|nodotnet|nosystemd|badhash)$/m.exec(out);
                if (word) throw new Error(MESSAGES[word[1]]);
                if (!/^(running|started)$/m.test(out)) throw new Error('the proxy service could not be started: ' + out.replace(/\s+/g, ' ').slice(0, 120));
                if (/^started$/m.test(out)) opts.log('proxy service started (' + unit + ', ' + HOST + ':' + port + ')');
                waitReady(Date.now() + START_WAIT_MS, function (err) { if (err) reject(new Error('the proxy service did not answer: ' + err.message)); else resolve(); });
            }).catch(reject);
        }).then(function () { ensuring = null; restartPending = false; }, function (e) { ensuring = null; ready = false; lastError = e.message; throw e; });
        return ensuring;
    }

    // Probe, and start or restart the service when needed. A service that is out of date is only restarted while the app has no
    // connection open through it, so YouTube is never cut while in use.
    function check(forceStart) {
        return new Promise(function (resolve) { probe(function (err, status) { resolve({ err: err, status: status }); }); }).then(function (result) {
            if (!result.err && current(result.status)) { record(result.status); return null; }
            if (!result.err) {
                record(result.status);
                if ((+result.status.live || 0) > 0) {
                    if (!restartPending) opts.log('proxy service is out of date: restarting it once YouTube is closed');
                    restartPending = true;
                    return null;
                }
                opts.log('proxy service is out of date: restarting it');
                return ensure(true);
            }
            if (++failures >= 2 || forceStart) ready = false;
            if (!forceStart && Date.now() - lastRecover < RECOVER_EVERY_MS) return null;
            lastRecover = Date.now();
            return ensure(false);
        });
    }

    function poll() {
        if (!wanted) return;
        check(false).catch(function (e) { opts.log('proxy: ' + e.message); });
    }

    function stopWatching() {
        wanted = false;
        if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    }

    return {
        port: port,
        listen: function (cb) {
            wanted = true;
            if (!pollTimer) {
                pollTimer = setInterval(poll, POLL_MS);
                if (pollTimer.unref) pollTimer.unref();
            }
            check(true).then(function () { cb(ready ? null : new Error('the proxy service is not answering')); }, function (e) { cb(e); });
        },
        // Fresh check right before YouTube is started with the proxy flags: resolves only when the service answers now.
        verify: function () {
            wanted = true;
            return check(true).then(function () { if (!ready) throw new Error('the proxy service is not answering'); });
        },
        // Stops watching. The service itself keeps running unless hard: a YouTube started through it may still be open, and
        // Tizen may be restarting Vetro around YouTube's start, exactly when the proxy must stay. hard (cleanup) stops it.
        close: function (hard) {
            stopWatching();
            if (hard) {
                ready = false; last = null; seenPages = null;
                opts.exec(stopScript(unit), 15000).catch(function (e) { opts.log('proxy stop: ' + e.message); });
            }
        },
        // The user chose the other engine (with YouTube closed): the service stops now. Resolves when it did.
        stop: function () {
            stopWatching();
            ready = false; last = null; seenPages = null;
            return opts.exec(stopScript(unit), 15000);
        },
        listening: function () { return ready; },
        stats: function () {
            var s = last || {};
            return { tunnels: +s.tunnels || 0, relayed: +s.relayed || 0, opened: +s.opened || 0, live: +s.live || 0,
                refused: +s.refused || 0, accepted: +s.accepted || 0, foreign: +s.foreign || 0 };
        },
        info: function () {
            var s = last || {};
            return { unit: unit, address: HOST + ':' + port, ready: ready, error: lastError, version: s.version || null, pid: s.pid || null,
                startedUnix: s.startedUnix || null, rssKiB: s.rssKiB || null, cpuMilliseconds: s.cpuMilliseconds || null,
                pages: s.pages || 0, scriptServed: s.scriptServed || 0, upstreamFailures: s.upstreamFailures || 0, tlsRefused: s.tlsRefused || 0,
                certificateReady: !!s.certificateReady, scriptReady: !!s.scriptReady, restartPending: restartPending,
                lastAnswer: lastOkAt ? new Date(lastOkAt).toISOString().slice(11, 19) : null, log: s.log || [] };
        }
    };
}

module.exports = { create: create, startScript: startScript, stopScript: stopScript, binary: binary, UNIT: UNIT, HOST: HOST, DLL: DLL,
    SERVICE_VERSION: SERVICE_VERSION, STATUS_PATH: STATUS_PATH };
