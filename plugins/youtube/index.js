'use strict';
// Ad-free YouTube: opens Samsung's own YouTube app with a script added to its page (ad blocking, Shorts, SponsorBlock, DeArrow).
// Nothing is installed on the TV: the app is started with a proxy and a trust store of its own, both owned by this plugin.
// See README.md for what runs, what is written, and how to undo it. Plain ES5.
//
// Two ways in: the Open button, and (when switched on) Samsung's own YouTube button, by adding the same flags to the row
// that tile reads (tile.js). The row is only ever patched while everything it needs is up, and is put back when anything is
// not, when the plugin is switched off, and when Vetro stops. If Vetro dies without a chance to do that, the proxy list ends
// in direct:// so YouTube still opens.

var fs = require('fs');
var path = require('path');
var proxyLib = require('./proxy.js');
var setup = require('./setup.js');
var tile = require('./tile.js');
var scriptLib = require('./userscript.js');
var os = require('os');
var address = require('./address.js');
var watchLib = require('./watch.js');
var dotnetLib = require('./dotnet-proxy.js');
var engineLib = require('./engine.js');

var PROXY_HOST = '127.0.0.2', DEFAULT_PORT = 8101;
var TICK_MS = 60 * 1000, SETUP_EVERY_MS = 24 * 3600 * 1000, SCRIPT_RETRY_MS = 5 * 60 * 1000;

var PAGE = '<!doctype html><meta charset="utf-8"><meta name="color-scheme" content="light dark">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<style>body{font:15px system-ui;margin:16px;max-width:42rem}h2{margin:0 0 4px}.row{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}' +
    'button{font:inherit;padding:8px 14px}table{border-collapse:collapse;margin:8px 0;width:100%}td{padding:4px 8px 4px 0;vertical-align:top}' +
    'td:first-child{opacity:.7;white-space:nowrap}#msg{min-height:1.4em;margin:8px 0}.err{color:#c0392b}small{opacity:.75;display:block;margin-top:14px;line-height:1.45}' +
    'label.sw{display:flex;gap:10px;align-items:flex-start;margin:14px 0 4px}label.sw input{margin-top:3px;width:18px;height:18px}#tilenote{opacity:.75;margin:0 0 8px 28px;min-height:1.2em}' +
    'h3{margin:22px 0 0;font-size:1em}</style>' +
    '<body><h2>Ad-free YouTube</h2><div>Samsung’s own YouTube app, with ads, Shorts and sponsor segments handled.</div>' +
    '<div class="row"><button id="open">Open YouTube</button><button id="close">Close YouTube</button></div><div id="msg"></div>' +
    '<label class="sw"><input type="checkbox" id="tile"><span><b>Samsung’s YouTube button opens this</b><br>The Home tile, the remote’s YouTube key and voice start the patched app. ' +
    'If Vetro is not running, YouTube still opens, just without the patches.</span></label><div id="tilenote"></div>' +
    '<table><tr><td>Certificate</td><td id="s_setup">…</td></tr><tr><td>Script</td><td id="s_script">…</td></tr>' +
    '<tr><td>Proxy</td><td id="s_proxy">…</td></tr><tr><td>Pages patched</td><td id="s_pages">…</td></tr></table>' +
    '<h3>Proxy engine</h3>' +
    '<label class="sw"><input type="radio" name="engine" id="eng_node" value="node"><span><b>Node.js (original)</b><br>Runs inside Vetro.</span></label>' +
    '<label class="sw"><input type="radio" name="engine" id="eng_dotnet" value="dotnet"><span><b>.NET (autonomous)</b><br>Runs as a service of its own with the TV’s .NET runtime, ' +
    'so it stays up when the TV restarts Vetro’s process while YouTube opens. Change the engine with YouTube closed.</span></label>' +
    '<table><tr><td>Running</td><td id="s_engine">…</td></tr><tr><td>Service</td><td id="s_service">…</td></tr></table>' +
    '<div class="row"><button id="clean">Remove certificate and files</button></div>' +
    '<small>The first start makes a certificate that only this YouTube app trusts (the TV does not) and downloads the script once, ' +
    'checked against a fixed SHA-256. The script is <b>TizenTube</b> by reisxd (GPL-3.0); sponsor segments come from the ' +
    '<b>SponsorBlock</b> database (sponsor.ajay.app, CC BY-NC-SA 4.0). Unofficial: YouTube’s terms do not allow ad blocking.</small>' +
    '<script>' +
    'function $(i){return document.getElementById(i)}' +
    'function say(t,bad){var m=$("msg");m.textContent=t;m.className=bad?"err":""}' +
    'function post(p,b){return fetch(p,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(b||{})}).then(function(r){return r.json()})}' +
    'var busy=false,engineBusy=false,pollBusy=false,pollSeq=0,cleanArmed=false,cleanReset=0;' +
    'function showEngine(e){var n=e.dotnet||{};if(!engineBusy){$("eng_node").checked=e.running!=="dotnet";$("eng_dotnet").checked=e.running==="dotnet"}' +
    '$("s_engine").textContent=e.label||"…";' +
    '$("s_service").textContent=e.running!=="dotnet"?"not used":n.ready?"running on "+n.address+(n.rssKiB?", "+Math.round(n.rssKiB/1024)+" MiB":""):n.error?"error: "+n.error:"starting…"}' +
    'function resetClean(){cleanArmed=false;clearTimeout(cleanReset);$("clean").textContent="Remove certificate and files";}' +
    'function show(d){$("s_setup").textContent=d.setup==="ready"?"ready":d.setup==="working"?"setting up…":d.setup==="nocobalt"?"Samsung YouTube not found":d.setup==="error"?"error: "+d.error:"not made yet";' +
    '$("s_script").textContent=d.script==="ready"?"TizenTube "+d.scriptVersion:d.script==="error"?"error: "+d.scriptError:"not downloaded yet";' +
    '$("s_proxy").textContent=d.proxy==="up"?"listening on "+d.proxyAddress:d.proxyError?"error: "+d.proxyError:"stopped";' +
    '$("s_pages").textContent=d.pages?d.pages+(d.lastPage?" (last "+d.lastPage+")":""):"none yet";' +
    'if(!busy){$("tile").checked=!!d.tileOn}' +
    '$("tilenote").textContent=d.tileState==="on"?"On.":d.tileState==="waiting"?"Waiting: "+d.tileNote:d.tileState==="unsupported"||d.tileState==="error"?d.tileNote:"";if(d.engine)showEngine(d.engine)}' +
    'function poll(force){if(pollBusy&&!force)return;pollBusy=true;var seq=++pollSeq;fetch("status").then(function(r){return r.json()}).then(function(d){if(seq===pollSeq){pollBusy=false;show(d)}},function(){if(seq===pollSeq)pollBusy=false})}' +
    'function fail(e){say(e&&e.message||"Request failed",true)}' +
    '$("open").onclick=function(){say("Preparing and starting… the first time takes up to a minute.");post("open").then(function(d){say(d.ok?(d.warning||"YouTube is starting on the TV."):d.error,!d.ok||!!d.warning);poll(true)}).catch(fail)};' +
    '$("close").onclick=function(){post("close").then(function(d){say(d&&d.ok===false?(d.error||"Failed to close."):"YouTube closed.",d&&d.ok===false);poll(true)}).catch(fail)};' +
    '$("tile").onchange=function(){busy=true;var on=$("tile").checked;say(on?"Preparing…":"Switching off…");post("tile",{on:on}).then(function(d){busy=false;say(d.ok?"":d.error,!d.ok);poll(true)},function(e){busy=false;fail(e)})};' +
    'function pickEngine(){var v=this.value;engineBusy=true;say("Switching…");' +
    'post("engine",{engine:v}).then(function(d){engineBusy=false;say(d.ok?(d.error||"Done."):d.error,!d.ok||!!d.error);poll(true)},function(e){engineBusy=false;fail(e)})}' +
    '$("eng_node").onchange=pickEngine;$("eng_dotnet").onchange=pickEngine;' +
    '$("clean").onclick=function(){if(!cleanArmed){cleanArmed=true;$("clean").textContent="Click again to remove files";clearTimeout(cleanReset);cleanReset=setTimeout(resetClean,5000);return;}resetClean();post("cleanup").then(function(d){say(d.ok?"Removed.":d.error,!d.ok);poll(true)}).catch(fail)};' +
    'document.addEventListener("visibilitychange",function(){if(!document.hidden)poll(true)});' +
    'poll();setInterval(function(){if(!document.hidden)poll()},3000);' +
    '</script></body>';

module.exports = function (ctx) {
    var cfg = ctx.config.get();
    var PORT = typeof cfg.port === 'number' && cfg.port % 1 === 0 && cfg.port >= 1024 && cfg.port < 65536 ? cfg.port : DEFAULT_PORT;
    // The .NET engine's port (as tested): its own, so that the two engines never meet on one port while one takes over.
    var DOTNET_PORT = DEFAULT_PORT + 1;
    var DOTNET_LAN = 'the .NET engine listens on 127.0.0.2 only, and this TV uses its network address (see "Where the proxy listens")';
    var script = new scriptLib.UserScript(setup.CACHE);
    // Where the YouTube app reaches the proxy. 'loopback': 127.0.0.2, as it always was. 'lan': the TV's own network address, for
    // firmware where apps cannot connect to 127.x (then the app silently falls back to a direct connection and the ads stay).
    // The proxy then listens on every address and takes connections from the TV itself only (see address.js). Fixed when the plugin starts.
    var MODE = address.chooseMode(cfg.proxy, address.tizenMajor(readText('/etc/tizen-release')));
    var BIND = MODE === 'lan' ? '0.0.0.0' : PROXY_HOST;
    // The address put in the app's flags: the TV's own when it has one (it can change with the router), else loopback.
    function proxyHost() { return MODE === 'lan' ? (address.lanAddress(os.networkInterfaces()) || PROXY_HOST) : PROXY_HOST; }
    var logLines = [], preparing = null, settingUp = null, opening = null, alive = false, timer = null, watchTimer = null;
    var tileOn = cfg.tile === true;
    var lastSetup = 0, nextScriptTry = 0, lastPageUnix = 0;
    var leafCache = null, leafStamp = null;
    var st = { setup: 'idle', error: null, script: 'idle', scriptError: null, proxyError: null, pages: 0, lastPage: null, tileState: 'off', tileNote: '' };

    function log(m) { logLines.push(new Date().toISOString().slice(11, 19) + ' ' + m); if (logLines.length > 150) logLines.shift(); }
    function exec(shell, ms) { return ctx.execute(setup.wrap(shell), ms); }
    function noop() {}

    function saveConfig(patch) {
        var c = ctx.config.get();
        Object.keys(patch).forEach(function (k) { c[k] = patch[k]; });
        try { ctx.config.set(c); } catch (e) { log('config not saved: ' + e.message); }
    }

    function readText(file) { try { return fs.readFileSync(file, 'utf8'); } catch (e) { return ''; } }

    function readLeaf() {
        var keyFile = path.join(setup.DIR, 'leaf.key');
        var crtFile = path.join(setup.DIR, 'leaf.crt');
        var caFile = path.join(setup.DIR, 'ca.crt');
        try {
            var ks = fs.statSync(keyFile), cs = fs.statSync(crtFile), as = fs.statSync(caFile);
            var stamp = ks.mtime.getTime() + ':' + ks.size + '|' + cs.mtime.getTime() + ':' + cs.size + '|' + as.mtime.getTime() + ':' + as.size;
            if (leafCache && leafStamp === stamp) return leafCache;
            var key = fs.readFileSync(keyFile);
            var cert = fs.readFileSync(crtFile, 'utf8') + fs.readFileSync(caFile, 'utf8');
            leafCache = { key: key, cert: cert };
            leafStamp = stamp;
            return leafCache;
        } catch (e) {
            if (preparing && leafCache) return leafCache;
            if (settingUp && leafCache) return leafCache;
            leafCache = null;
            leafStamp = null;
            return null;
        }
    }
    function contentThere() { try { return fs.statSync(path.join(setup.CONTENT, 'ssl', 'certs')).isDirectory(); } catch (e) { return false; } }

    // page: {count, unix} from the .NET service (pages it served, also while Vetro was being restarted), nothing from proxy.js.
    function onPage(page) {
        st.pages += page && page.count > 0 ? page.count : 1;
        lastPageUnix = page && page.unix > 0 ? page.unix : Math.floor(Date.now() / 1000);
        st.lastPage = new Date(lastPageUnix * 1000).toISOString().slice(11, 19);
        saveConfig({ lastPage: { unix: lastPageUnix, key: pageKey() } });
    }
    // The last page is also kept in config.json, with the script version and the address the app was pointed at. Without it, every
    // restart of Vetro (an update, a crash) forgot it, and the next press of the YouTube tile closed and started again the patched
    // YouTube the user was watching (Q80A, 2026-12-13). It counts again after a restart only when the script and the address are
    // the same: a new script or another address still gets a fresh start, as before.
    function pageKey() { return scriptLib.VERSION + '|' + proxyHost() + ':' + proxy.port(); }
    function rememberedPage() {
        var p = ctx.config.get().lastPage;
        return p && typeof p === 'object' && typeof p.unix === 'number' && p.unix > 0 && p.key === pageKey() ? Math.floor(p.unix) : 0;
    }
    function forgetPage() { lastPageUnix = 0; saveConfig({ lastPage: null }); }
    // The .NET engine was tested on 127.0.0.2 only: on a TV that needs the network address (see address.js) it is not offered.
    var dotnet = MODE === 'loopback' ? dotnetLib.create({ port: DOTNET_PORT, exec: exec, log: log, onPage: onPage }) : {
        port: DOTNET_PORT,
        listen: function (cb) { cb(new Error(DOTNET_LAN)); },
        verify: function () { return Promise.reject(new Error(DOTNET_LAN)); },
        stop: function () { return Promise.resolve(); },
        close: noop,
        listening: function () { return false; },
        stats: function () { return { tunnels: 0, relayed: 0, opened: 0, live: 0, refused: 0, accepted: 0, foreign: 0 }; },
        info: function () { return { address: null, ready: false, error: DOTNET_LAN, log: [] }; }
    };
    // Whether the proxy may change hands now: no connection through it and no patched YouTube running (even in the background).
    function youtubeIdle() {
        if (proxy.stats().live > 0) return Promise.resolve(false);
        return exec(setup.checkScript(), 10000).then(function (r) { return !/^ok$/m.test(String((r && r.stdout) || '')); }, function () { return false; });
    }
    var proxy = engineLib.create({
        selected: cfg.engine === 'dotnet' ? 'dotnet' : 'node',
        nodePort: PORT,
        node: proxyLib.createProxy({
            host: BIND, port: PORT, log: log,
            allow: MODE === 'lan' ? function (remote) { return address.isLocal(remote, os.networkInterfaces()); } : null,
            leaf: readLeaf,
            script: function () { return script.load(); },
            onPage: onPage
        }),
        dotnet: dotnet,
        log: log,
        idle: youtubeIdle,
        onSwitch: function () { return reconcile(); }
    });

    function listen() {
        return new Promise(function (resolve, reject) {
            proxy.listen(function (e) {
                if (e) { st.proxyError = e.code === 'EADDRINUSE' ? 'port ' + proxy.port() + ' is in use (put {"port": 8123} in config.json to change it)' : e.message; reject(new Error(st.proxyError)); }
                else { st.proxyError = null; resolve(); }
            });
        });
    }

    function runSetup() {
        if (settingUp) return settingUp;
        st.setup = 'working'; st.error = null;
        settingUp = exec(setup.setupScript(), 90000).then(function (r) {
            settingUp = null;
            var out = String((r && r.stdout) || '');
            if (/^nocobalt$/m.test(out)) { st.setup = 'nocobalt'; throw new Error('Samsung’s YouTube app was not found on this TV'); }
            if (!/^ready$/m.test(out)) { st.setup = 'error'; st.error = String((r && r.stderr) || out || 'setup failed').slice(0, 200); throw new Error(st.error); }
            st.setup = 'ready'; lastSetup = Date.now();
        }, function (e) {
            settingUp = null;
            if (st.setup === 'working') { st.setup = 'error'; st.error = e.message; }
            throw e;
        });
        return settingUp;
    }

    function runScript() {
        return new Promise(function (resolve, reject) {
            script.ensure(function (e) {
                if (e) { st.script = 'error'; st.scriptError = e.message; nextScriptTry = Date.now() + SCRIPT_RETRY_MS; reject(e); }
                else { st.script = 'ready'; st.scriptError = null; resolve(); }
            });
        });
    }

    // Certificate, script, proxy, in that order. The script is not essential: without it the proxy only tunnels and YouTube
    // runs unpatched, so its failure is reported as a warning. Concurrent callers share one run.
    // Resolves to {warning}; rejects when there is no certificate setup or no proxy.
    function prepare() {
        if (preparing) return preparing;
        log('preparing');
        var warning = null;
        preparing = runSetup().then(function () { return runScript().catch(function (e) { warning = 'The script could not be downloaded (' + e.message + '): YouTube opens without the patches.'; }); })
            .then(function () { return proxy.listening() ? null : listen(); })
            .then(function () { preparing = null; log(warning ? 'ready, without the script' : 'ready'); return { warning: warning }; },
                function (e) { preparing = null; log('prepare failed: ' + e.message); throw e; });
        return preparing;
    }

    // Why the row may not be patched right now ('' when it may).
    function blocker() {
        if (!tileOn) return 'switched off';
        if (!proxy.listening()) return st.proxyError ? st.proxyError : 'the proxy is not running';
        if (!readLeaf() || !contentThere()) return 'the certificate is not ready';
        if (!script.load()) return 'the script is not downloaded yet';
        return '';
    }

    // Everything that changes the row goes through this queue, one job at a time, so a slow patch can never land after a restore.
    var queue = Promise.resolve();
    function serial(fn) { var r = queue.then(fn, fn); queue = r.then(noop, noop); return r; }

    // Makes the row match what is wanted: patched when tile is on and everything is up, original otherwise. Idempotent.
    // The decision is taken when the job runs, not when it is asked for; calls made while one is waiting share it.
    var waiting = null, restoreTries = 0, retryTimer = null, bootTries = 0;
    // The plugin starts before Vetro's root agent has connected (every boot), so the first jobs fail with "no root agent
    // connected". Try again every few seconds instead of waiting for the next minute tick.
    function retrySoon() {
        if (!alive || !tileOn || retryTimer || bootTries++ >= 60) return;
        retryTimer = setTimeout(function () {
            retryTimer = null;
            if (!alive || !tileOn) return;
            var chain = !(readLeaf() && script.load() && contentThere())
                ? prepare().catch(function (e) { log('retry: ' + e.message); retrySoon(); })
                : (!proxy.listening() ? listen().catch(function (e) { log('proxy: ' + e.message); }) : Promise.resolve());
            chain.then(function () { return reconcile(); }).catch(function (e) { log('retry: ' + e.message); });
        }, 3000);
        if (retryTimer && retryTimer.unref) retryTimer.unref();
    }
    function reconcile() {
        if (waiting) return waiting;
        waiting = serial(function () {
            waiting = null;
            var why = alive ? blocker() : 'the plugin is off';
            var job = why ? tile.restore(exec) : tile.apply(exec, proxyHost(), proxy.port());
            return job.then(function (state) {
                if (why) {
                    st.tileState = tileOn && alive ? 'waiting' : 'off'; st.tileNote = tileOn ? why : '';
                    if (state === 'error' || state === 'raced' || state === 'patched' || state === 'stuck') {
                        log('row restore: ' + state);
                        // The flags are still there. Try again soon, a few times; the direct:// fallback keeps YouTube opening meanwhile.
                        if (alive && restoreTries++ < 5 && !retryTimer) {
                            retryTimer = setTimeout(function () { retryTimer = null; if (alive) reconcile(); }, 5000);
                            if (retryTimer && retryTimer.unref) retryTimer.unref();
                        }
                    } else restoreTries = 0;
                    return state;
                }
                restoreTries = 0;
                if (state === 'patched') { if (st.tileState !== 'on') log('Samsung’s YouTube button now opens the patched app'); st.tileState = 'on'; st.tileNote = ''; }
                else if (state === 'absent') { st.tileState = 'unsupported'; st.tileNote = 'This TV has no entry for Samsung’s YouTube app that can be changed.'; }
                else if (state === 'toolong') { st.tileState = 'unsupported'; st.tileNote = 'The TV’s address (' + proxyHost() + ') is too long to fit in Samsung’s YouTube settings. Use the Vetro launcher’s YouTube tile, or the Open button.'; }
                else if (state === 'foreign') { st.tileState = 'unsupported'; st.tileNote = 'Samsung’s YouTube settings are not in the expected form: left as they are.'; }
                else { st.tileState = 'error'; st.tileNote = 'The TV’s app list could not be updated (' + state + '); trying again.'; log('row: ' + state); retrySoon(); }
                if (st.tileState === 'on') bootTries = 0;
                return state;
            }, function (e) { st.tileState = 'error'; st.tileNote = 'Could not reach the TV’s app list: ' + e.message; log('row: ' + e.message); if (!why) retrySoon(); return 'error'; });
        });
        return waiting;
    }

    // Once a minute while the button is on: keeps the proxy up, renews what expires, retries a failed download, and puts the row
    // right again if Samsung rewrote it (an app update does).
    function tick() {
        if (!alive || !tileOn || preparing || settingUp) return;
        bootTries = 0;
        var chain = Promise.resolve();
        if (Date.now() - lastSetup > SETUP_EVERY_MS) chain = chain.then(function () { return runSetup().catch(function (e) { log('setup: ' + e.message); }); });
        if (!script.load() && Date.now() > nextScriptTry && contentThere()) chain = chain.then(function () { return runScript().catch(noop); });
        chain.then(function () { if (!proxy.listening() && readLeaf() && script.load() && contentThere()) return listen().catch(function (e) { log('proxy: ' + e.message); }); })
            .then(function () { return reconcile(); }).catch(function (e) { log('tick: ' + e.message); });
    }

    // Samsung's YouTube started by the remote key, the Home tile or voice, without our flags (the TV's entry for it is missing after
    // a boot, or Samsung rewrote it): close it and start it again through the proxy. At most 3 times in 2 minutes.
    // The root check (setup.checkScript) only runs when the process list shows something new that Vetro cannot read itself
    // (watch.js), on a backstop schedule (1 min, backing off to 10 min while idle), or every CHECK_MS when the process list cannot be read at all.
    var watcher = new watchLib.Watcher(), watchBusy = false, relaunches = [], lastWhy = '', lastOut = null;
    var wst = { checks: 0, seen: 0, backstop: 0 };
    function relaunch(how) {
        relaunches.push(Date.now());
        log('YouTube was started without the patches (' + how + '): starting it again through the proxy');
        return proxy.verify().then(function () { return exec(setup.launchScript(proxyHost(), proxy.port(), { forceRestart: true }), 25000); });
    }
    function watch() {
        if (!alive || !tileOn || watchBusy) return;
        var why = blocker();
        if (why) { if (why !== lastWhy) log('watch idle: ' + why); lastWhy = why; watcher.blocked(); return; }
        lastWhy = '';
        var now = Date.now();
        relaunches = relaunches.filter(function (t) { return now - t < 120000; });
        // live > 0: the patched app is open, and there is only one.
        var a = watcher.step(now, proxy.stats().live > 0, relaunches.length < 3);
        if (a.blind) log('watch: cannot list processes (' + a.blind + '): checking as root every ' + (watchLib.CHECK_MS / 1000) + ' s');
        if (a.relaunch) {
            wst.seen++; watchBusy = true;
            relaunch('seen in the process list').then(function () { watchBusy = false; }, function (e) { watchBusy = false; log('watch: ' + e.message); });
            return;
        }
        if (!a.check) return;
        var backstop = a.check === 'backstop';
        watchBusy = true; wst.checks++;
        exec(setup.checkScript(), 10000).then(function (r) {
            var out = String((r && r.stdout) || '');
            if (!/^relaunch$/m.test(out)) {
                if (/^(bg|unknown)$/m.test(out)) watcher.pending();
                if (out !== lastOut) log('watch: ' + (out.trim() || 'YouTube not running'));
                lastOut = out;
                return null;
            }
            if (backstop) wst.backstop++;
            return relaunch(backstop ? 'found by the backstop check' : 'found by the root check');
        }).then(function () { watchBusy = false; }, function (e) { watchBusy = false; watcher.failed(); log('watch: ' + e.message); });
    }

    function json(res, code, body) { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); }

    function readJson(req, cb) {
        var data = '', done = false;
        function end(v) { if (!done) { done = true; cb(v); } }
        req.on('data', function (c) { data += c; if (data.length > 2048) { req.destroy(); end({}); } });
        req.on('end', function () { var v; try { v = JSON.parse(data || '{}'); } catch (e) { v = {}; } end(v && typeof v === 'object' ? v : {}); });
        req.on('error', function () { end({}); });
    }

    // Gets the certificate and script ready (the first time up to a minute) and starts YouTube through the proxy.
    // Resolves with { warning } and rejects when YouTube did not start. Used by the Open button and by the launcher tile.
    function openYoutube() {
        if (opening) return opening;
        var warning = null;
        // verify(): the proxy the app is about to be pointed at must answer now (a closed port can crash the app).
        var p = prepare().then(function (r) { warning = r.warning; return proxy.verify(); }).then(function () {
            return exec(setup.launchScript(proxyHost(), proxy.port(), { lastPageUnix: lastPageUnix }), 25000);
        }).then(function (r) {
            var out = String((r && r.stdout) || '');
            if (!/successfully launched/.test(out)) throw new Error('YouTube did not start: ' + out.replace(/\s+/g, ' ').slice(0, 120));
            log('YouTube started');
            return { warning: warning };
        }).then(function (res) {
            if (opening === p) opening = null;
            return res;
        }, function (e) {
            if (opening === p) opening = null;
            throw e;
        });
        opening = p;
        return p;
    }

    function snapshot() {
        var have = script.load(), s = proxy.stats();
        return { setup: st.setup, error: st.error, script: have ? 'ready' : st.script, scriptVersion: scriptLib.VERSION, scriptError: st.scriptError,
            proxy: proxy.listening() ? 'up' : 'down', proxyAddress: proxyHost() + ':' + proxy.port(), proxyMode: MODE, engine: proxy.info(), proxyError: st.proxyError, pages: st.pages, lastPage: st.lastPage,
            tileOn: tileOn, tileState: st.tileState, tileNote: st.tileNote, tunnels: s.tunnels, opened: s.opened, live: s.live, accepted: s.accepted, refused: s.refused, foreign: s.foreign,
            watch: { mode: watcher.blind ? 'root' : (watcher.gate.source || 'processes'), rootChecks: wst.checks, foundInList: wst.seen, foundByBackstop: wst.backstop } };
    }

    return {
        // manifest "intercepts": Vetro's launcher calls this when the YouTube tile is pressed, instead of starting the app itself.
        // Anything but a failure to start (declining, an error) makes Vetro start YouTube the normal way, unpatched.
        launch: function (appId) {
            if (appId !== setup.APP) return Promise.resolve(false);
            return openYoutube().then(function () { return true; });
        },
        // Starts the proxy only when certificate, script AND content folder from an earlier run are all present (preventing
        // MITM-before-content TLS errors), and brings the row in line: patched when the button is on, original otherwise.
        // A first run does nothing until the page asks.
        start: function () {
            alive = true;
            lastPageUnix = rememberedPage();
            if (lastPageUnix) { st.lastPage = new Date(lastPageUnix * 1000).toISOString().slice(11, 19); log('last page remembered (' + st.lastPage + ')'); }
            restoreTries = 0;
            bootTries = 0;
            if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
            if (timer) clearInterval(timer);
            timer = setInterval(function () { try { tick(); } catch (e) { log('tick: ' + e.message); } }, TICK_MS);
            if (timer.unref) timer.unref();
            if (watchTimer) clearInterval(watchTimer);
            watchTimer = setInterval(function () { try { watch(); } catch (e) { log('watch: ' + e.message); } }, watchLib.SCAN_MS);
            if (watchTimer.unref) watchTimer.unref();
            var allReady = !!(readLeaf() && script.load() && contentThere());
            var ready = allReady ? listen().catch(function (e) { log('start: ' + e.message); }) : Promise.resolve();
            ready.then(function () { return tileOn && !allReady ? prepare().catch(function (e) { log('start: ' + e.message); retrySoon(); }) : null; })
                .then(function () { return reconcile(); }).catch(function (e) { log('start: ' + e.message); });
        },
        // Puts the tile row back first so YouTube never sees a patched row pointing at a closed port, then stops listening. The .NET
        // service keeps running (Vetro calls stop() when it stops too, and Tizen may be restarting it while YouTube opens): it stops when
        // the user chooses Node.js or presses Remove certificate and files, and in any case at the next boot.
        stop: function () {
            alive = false;
            opening = null;
            lastPageUnix = 0;
            if (timer) { clearInterval(timer); timer = null; }
            if (watchTimer) { clearInterval(watchTimer); watchTimer = null; }
            if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
            // Resolves once the row is restored and the proxy closes (or timeout elapses), so a fallback timer never outlives stop().
            return new Promise(function (resolve) {
                var done = false, late = null;
                var closeProxy = function () {
                    if (done) return;
                    done = true;
                    if (late) clearTimeout(late);
                    lastPageUnix = 0;
                    if (!alive) proxy.close();
                    resolve();
                };
                late = setTimeout(closeProxy, 30000);
                if (late.unref) late.unref();
                reconcile().then(closeProxy, closeProxy);
            });
        },
        status: function () { return { running: alive, proxy: proxy.listening(), setup: st.setup, script: script.load() ? scriptLib.VERSION : null, tile: st.tileState }; },
        onAgent: function (connected) {
            if (!connected || !alive || !tileOn) return;
            bootTries = 0;
            if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
            watcher.failed();
            var chain = !(readLeaf() && script.load() && contentThere())
                ? prepare().catch(function (e) { log('agent: ' + e.message); retrySoon(); })
                : (!proxy.listening() ? listen().catch(function (e) { log('proxy: ' + e.message); }) : Promise.resolve());
            chain.then(function () { return reconcile(); }).catch(function (e) { log('agent: ' + e.message); });
        },

        route: function (req, res, sub) {
            if (sub === 'ui' && req.method === 'GET') {
                res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
                res.end(PAGE);
                return true;
            }
            if (sub === 'status' && req.method === 'GET') { json(res, 200, snapshot()); return true; }
            if (sub === 'log' && req.method === 'GET') { var engineInfo = proxy.info(); json(res, 200, { log: logLines, serviceLog: engineInfo.dotnet ? engineInfo.dotnet.log : [] }); return true; }
            if (req.method !== 'POST') return false;
            if (sub === 'open') {
                openYoutube().then(function (r) {
                    json(res, 200, r.warning ? { ok: true, warning: r.warning } : { ok: true });
                }).catch(function (e) { json(res, 200, { ok: false, error: e.message }); });
                return true;
            }
            if (sub === 'close') {
                forgetPage();
                ctx.execute(setup.closeScript(), 15000).then(function () { json(res, 200, { ok: true }); }, function (e) { json(res, 200, { ok: false, error: e.message }); });
                return true;
            }
            if (sub === 'tile') {
                readJson(req, function (body) {
                    if (typeof body.on !== 'boolean') { json(res, 200, { ok: false, error: 'Send {"on": true|false}' }); return; }
                    tileOn = body.on;
                    saveConfig({ tile: tileOn });
                    var go = tileOn ? prepare().then(noop, function (e) { log('tile: ' + e.message); }) : Promise.resolve();
                    go.then(function () { return reconcile(); }).then(function () { json(res, 200, { ok: true, state: st.tileState, note: st.tileNote }); },
                        function (e) { json(res, 200, { ok: false, error: e.message }); });
                });
                return true;
            }
            if (sub === 'cleanup') {
                // The row first, in line with every other change to it: it points at files that are about to go.
                forgetPage();
                tileOn = false; saveConfig({ tile: false });
                serial(function () {
                    return tile.restore(exec).then(function (state) {
                        if (state !== 'original' && state !== 'absent' && state !== 'foreign') throw new Error('Samsung’s YouTube button could not be put back (' + state + '): nothing was removed');
                        proxy.close(true); script.forget(); leafCache = null; leafStamp = null;
                        return ctx.execute(dotnetLib.stopScript() + '; ' + setup.cleanupScript(), 30000);
                    });
                }).then(function () { st.setup = 'idle'; st.script = 'idle'; st.tileState = 'off'; st.tileNote = ''; lastSetup = 0; lastPageUnix = 0; json(res, 200, { ok: true }); },
                    function (e) { json(res, 200, { ok: false, error: e.message }); });
                return true;
            }
            // {"engine": "node"|"dotnet"}: the user's choice of proxy engine (engine.js). Applied at once, and only while YouTube is
            // not open through the proxy; saved in config.json once it is done.
            if (sub === 'engine') {
                readJson(req, function (body) {
                    proxy.select(body.engine).then(function (state) {
                        if (!state.ok) return state;
                        saveConfig({ engine: state.engine }); st.proxyError = null;
                        // An engine that is not listening yet starts as at start(), when the certificate and script are there.
                        var up = !proxy.listening() && readLeaf() && script.load() && contentThere() ? listen().catch(function (e) { log('proxy: ' + e.message); }) : null;
                        return Promise.resolve(up).then(function () { return reconcile(); }).then(function () { return state; }, function () { return state; });
                    }).then(function (state) {
                        json(res, 200, { ok: state.ok, error: state.error || st.proxyError || null, engine: proxy.info() });
                    });
                });
                return true;
            }
            return false;
        }
    };
};
