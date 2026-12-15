'use strict';

var crypto = require('crypto');
var fs = require('fs');
var path = require('path');
var helper = {
    name: 'homekit-remote-0.2.1.cjs',
    url: 'https://raw.githubusercontent.com/andrearicci93/vetro-plugins/main/helpers/homekit-remote-0.2.1.cjs',
    sha256: 'ea8ed62c0fe9eddb750b074e75e51b8be9b28cc9720472d48de4914b88aea2de'
};
var maxBytes = 1024 * 1024;
var pairingPath = '/plugins/homekit-tv-remote/api/pairing';
var pageHead = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" ' +
    'content="width=device-width,initial-scale=1"><title>HomeKit TV Remote</title><h2>HomeKit TV Remote</h2>';

function supportsRuntime(version) {
    var match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(version);
    return !!match && (+match[1] > 18 || (+match[1] === 18 &&
        (+match[2] > 18 || (+match[2] === 18 && +match[3] >= 2))));
}

function vetroAuth() {
    try { return require.main.require('./auth.js'); } catch (error) { return null; }
}

function dashboardSignedIn(auth, req) {
    if (!auth || !auth.pairingMode().enabled || !req.headers || req.headers.origin === 'null' ||
        !auth.hostOk(req) || !auth.originOk(req) || auth.selfTv(req, '/auth/devices')) return false;
    var code, body;
    var handled = auth.gate(req, {
        writeHead: function (status) { code = status; },
        setHeader: function () {},
        end: function (value) { body = value; }
    }, '/auth/devices');
    if (!handled || code !== 200) return false;
    try {
        return JSON.parse(body).devices.some(function (device) { return device.current === true; });
    } catch (error) { return false; }
}

function verify(bytes) {
    return bytes.length <= maxBytes && crypto.createHash('sha256').update(bytes).digest('hex') === helper.sha256;
}

function download(file, signal) {
    return fetch(helper.url, {signal: signal, redirect: 'error'}).then(function (response) {
        if (!response.ok || !response.body || Number(response.headers.get('content-length')) > maxBytes) {
            if (response.body) response.body.cancel().catch(function () {});
            throw new Error('HomeKit helper unavailable');
        }
        var reader = response.body.getReader(), chunks = [], length = 0;
        function next() {
            return reader.read().then(function (part) {
                if (part.done) return Buffer.concat(chunks, length);
                length += part.value.byteLength;
                if (length > maxBytes) {
                    reader.cancel().catch(function () {});
                    throw new Error('HomeKit helper exceeded its size limit');
                }
                chunks.push(Buffer.from(part.value));
                return next();
            });
        }
        return next();
    }).then(function (bytes) {
        if (!verify(bytes)) throw new Error('HomeKit helper checksum mismatch');
        if (signal.aborted) return;
        var temporary = file + '.tmp';
        try {
            fs.writeFileSync(temporary, bytes, {mode: 384});
            fs.renameSync(temporary, file);
        } finally {
            try { fs.unlinkSync(temporary); } catch (error) { if (error.code !== 'ENOENT') throw error; }
        }
    });
}

function reply(res, code, type, body) {
    res.writeHead(code, {'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store'});
    res.end(body);
    return true;
}

module.exports = function (ctx) {
    var auth = vetroAuth(), runtime, makeQr, active, timer, pending;
    var state = {state: 'stopped'};
    var file = path.join(ctx.dir, helper.name);

    function start() {
        if (active || runtime) return;
        if (!supportsRuntime(process.version)) {
            state = {state: 'unsupported', message: 'HomeKit TV Remote requires Node.js 18.18.2 or newer.'};
            return;
        }
        if (!auth || !auth.pairingMode().enabled) {
            state = {state: 'sign-in-required', message: 'Enable Vetro dashboard pairing and restart this Shard.'};
            return;
        }
        active = new AbortController();
        var signal = active.signal;
        timer = setTimeout(function () { if (active) active.abort(); }, 10000);
        state = {state: 'starting'};
        pending = Promise.resolve().then(function () {
            try { if (verify(fs.readFileSync(file))) return; } catch (error) { if (error.code !== 'ENOENT') throw error; }
            return download(file, signal);
        }).then(function () {
            if (signal.aborted) throw new Error('HomeKit helper start cancelled');
            if (!verify(fs.readFileSync(file))) throw new Error('HomeKit helper checksum mismatch');
            var create = require(file);
            makeQr = create.makeQr;
            runtime = create(ctx);
            runtime.start();
        }).catch(function (error) {
            state = {state: 'error', message: error.message};
            var failed = runtime;
            runtime = null;
            if (failed) return failed.stop();
        }).finally(function () {
            clearTimeout(timer);
            active = null;
            pending = null;
        });
    }

    function stop() {
        if (active) active.abort();
        clearTimeout(timer);
        return Promise.resolve(pending).then(function () {
            var previous = runtime;
            runtime = null;
            makeQr = null;
            state = {state: 'stopped'};
            if (previous) return previous.stop();
        });
    }

    function status() { return runtime ? runtime.status() : state; }

    function route(req, res, sub) {
        if (req.method !== 'GET') return false;
        if (sub === 'status') return reply(res, 200, 'application/json', JSON.stringify(status()));
        if (sub === 'ui') {
            return reply(res, 200, 'text/html', pageHead + '<p id="status" role="status"></p>' +
                '<p>Open the following path in a regular tab on this dashboard to scan the pairing QR.</p>' +
                '<p><a href="' + pairingPath + '">' + pairingPath + '</a></p>' +
                '<p>From the Shards panel, right-click the link and choose Open link in new tab, or copy the path to the dashboard address.</p>' +
                '<script>fetch("status").then(function(r){return r.json()}).then(function(s){' +
                'document.getElementById("status").textContent=s.message||(s.paired?"Paired with Apple Home.":s.state);' +
                '}).catch(function(){document.getElementById("status").textContent="Status unavailable.";});</script>');
        }
        if (sub !== 'pairing' && sub !== 'qr') return false;
        if (!dashboardSignedIn(auth, req)) {
            return reply(res, 403, 'text/html', pageHead + '<p>Sign in to Vetro in this browser and reopen the pairing page.</p>');
        }
        var info = runtime && runtime.pairingInfo();
        if (!info) return reply(res, 409, 'text/html', pageHead + '<p>QR is available only while ready and unpaired.</p>');
        if (sub === 'qr') return reply(res, 200, 'image/svg+xml', makeQr(info));
        return reply(res, 200, 'text/html', pageHead + '<meta http-equiv="refresh" content="5">' +
            '<p>In Apple Home, choose Add Accessory and scan this code.</p>' + makeQr(info));
    }

    return {start: start, stop: stop, status: status, route: route};
};
