'use strict';
// Which proxy serves YouTube: "node" (proxy.js inside Vetro, the original, default) or "dotnet" (dotnet-proxy.js, a service of
// its own). The user chooses; nothing here changes engine by itself. If the chosen engine cannot run, the proxy is simply down
// (the Shard then does not start YouTube with the proxy flags, as for any proxy error) and the error says why.
//
// A change of engine is done only while YouTube is not using the proxy (opts.idle()); otherwise it is refused and nothing
// changes. It starts the new engine, lets the Shard point Samsung's YouTube entry at it (opts.onSwitch), then stops the old one.
// Plain ES5.

var LABELS = { node: 'Node.js (original)', dotnet: '.NET (autonomous)' };

// opts: selected ('node' | 'dotnet'), node and dotnet (proxy objects; node from proxy.js createProxy, dotnet from
// dotnet-proxy.js create), nodePort, log(msg), idle() -> Promise(bool), onSwitch() -> Promise.
function create(opts) {
    var engines = { node: opts.node, dotnet: opts.dotnet };
    var ports = { node: opts.nodePort, dotnet: opts.dotnet.port };
    var active = opts.selected === 'dotnet' ? 'dotnet' : 'node';
    var switching = null;

    function listenOn(name) {
        return new Promise(function (resolve, reject) { engines[name].listen(function (e) { if (e) reject(e); else resolve(); }); });
    }
    // Stops an engine that is no longer chosen: proxy.js closes its listener, the .NET service is stopped for good.
    function retire(name) {
        if (name === 'dotnet') return Promise.resolve().then(function () { return engines.dotnet.stop(); }).catch(function (e) { opts.log('proxy stop: ' + e.message); });
        engines.node.close();
        return Promise.resolve();
    }

    return {
        engine: function () { return active; },
        port: function () { return ports[active]; },
        listen: function (cb) { engines[active].listen(cb); },
        listening: function () { return engines[active].listening(); },
        stats: function () { return engines[active].stats(); },
        // Right before YouTube is started with the proxy flags: the engine it will be pointed at must answer now.
        verify: function () {
            if (engines[active].verify) return engines[active].verify();
            return engines[active].listening() ? Promise.resolve() : listenOn(active);
        },
        // Stops watching (Shard switched off, or Vetro stopping). Not hard: the .NET service keeps running, see dotnet-proxy.js.
        // hard (cleanup): every engine stops.
        close: function (hard) {
            engines[active].close(hard);
            if (hard) engines[active === 'node' ? 'dotnet' : 'node'].close(true);
        },
        // -> Promise({ok, engine, error}). Never rejects.
        select: function (name) {
            if (name !== 'node' && name !== 'dotnet') return Promise.resolve({ ok: false, engine: active, error: 'Send {"engine": "node"|"dotnet"}' });
            if (name === active) return Promise.resolve({ ok: true, engine: active });
            if (switching) return Promise.resolve({ ok: false, engine: active, error: 'A change of engine is already running' });
            var previous = active, started = false;
            // Nothing serves YouTube yet (first run, or the chosen engine could not start): the choice simply takes effect, and the
            // Shard starts it when it starts the proxy.
            if (!engines[active].listening() && engines[active].stats().live === 0) {
                active = name;
                opts.log('proxy engine: ' + LABELS[name]);
                return retire(previous).then(function () { return { ok: true, engine: active }; });
            }
            switching = Promise.resolve().then(opts.idle).then(function (idle) {
                if (!idle) throw new Error('YouTube is open through the proxy: close it, then choose again');
                started = true;
                return listenOn(name);
            }).then(function () {
                active = name;
                opts.log('proxy engine: ' + LABELS[name]);
                return Promise.resolve().then(opts.onSwitch).catch(function (e) { opts.log('engine switch: ' + e.message); });
            }).then(function () {
                return retire(previous);
            }).then(function () {
                switching = null;
                return { ok: true, engine: active };
            }, function (e) {
                switching = null;
                // The new engine could not start: the old one keeps serving, and the new one is not left half-started.
                if (started && active !== name) retire(name);
                return { ok: false, engine: active, error: e.message };
            });
            return switching;
        },
        info: function () {
            var info = { running: active, label: LABELS[active], port: ports[active], listening: engines[active].listening() };
            if (engines.dotnet && engines.dotnet.info) info.dotnet = engines.dotnet.info();
            return info;
        }
    };
}

module.exports = { create: create, LABELS: LABELS };
