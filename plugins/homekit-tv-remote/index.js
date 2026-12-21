'use strict';

var crypto = require('crypto');
var fs = require('fs');
var path = require('path');
var helper = {
    name: 'homekit-remote-0.2.4.cjs',
    url: 'https://raw.githubusercontent.com/andrearicci93/vetro-plugins/main/helpers/homekit-remote-0.2.4.cjs',
    sha256: 'cce272896c333f7cb72c6e688f65b2ad8e4090d8a2716f092c6da7782961121b'
};
var maxBytes = 1024 * 1024;
var panelRoute = /^\/plugins\/homekit-tv-remote\/s\/([0-9a-f]{32})\/api\/(?:ui|accessory-name)$/;
var defaultName = 'Samsung TV';
var panel = '<style>:root{color-scheme:dark;--bg:#080f23;--surface:#101c35;--raised:#192943;' +
    '--border:#344360;--text:#f5f8ff;--muted:#aab8d1;--accent:#8fbaff;background:var(--bg);color:var(--text)}' +
    'body{font:16px/1.5 system-ui,sans-serif;margin:0;padding:clamp(.75rem,3vw,1.5rem)}' +
    'main{max-width:26rem;margin:0 auto;padding:1rem;text-align:center;background:var(--surface);' +
    'border:1px solid var(--border);border-radius:.75rem}' +
    'p{margin:.75rem 0;color:var(--muted)}p:empty{display:none}' +
    '.name-label{display:block;font-size:.875rem;margin-bottom:.25rem;color:var(--muted)}' +
    '.name-row{display:flex;align-items:center;justify-content:center;gap:.5rem;margin-bottom:.5rem}' +
    '#current-name{font-weight:600;overflow-wrap:anywhere}' +
    'input,button{box-sizing:border-box;font:inherit;padding:.4rem .6rem;color:var(--text);' +
    'background:var(--raised);border:1px solid var(--border);border-radius:.45rem}' +
    'input{max-width:100%;margin-bottom:.4rem}input::placeholder{color:var(--muted)}' +
    'button:enabled{cursor:pointer}button:enabled:hover{border-color:var(--accent)}' +
    'button:disabled{opacity:.55}button:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '#edit-name{display:inline-grid;place-items:center;flex:none;width:2rem;height:2rem;padding:0;' +
    'color:var(--accent);background:transparent}' +
    '#edit-name:enabled:hover{background:var(--raised)}' +
    '#save-name{background:#123bb5;border-color:#4568cf}' +
    'img{display:block;width:200px;max-width:100%;height:auto;margin:0 auto;background:#fff;border-radius:.4rem}' +
    '[hidden]{display:none!important}</style>' +
    '<main><span id="name-label" class="name-label">Accessory name</span>' +
    '<div class="name-row"><span id="current-name">Samsung TV</span>' +
    '<button id="edit-name" type="button" aria-label="Edit accessory name" title="Edit accessory name" ' +
    'aria-controls="name-editor" aria-expanded="false" disabled>' +
    '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M16 4l4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15z"/></svg></button></div>' +
    '<div id="name-editor" hidden><input id="accessory-name" aria-labelledby="name-label" ' +
    'maxlength="48" placeholder="Samsung TV" disabled> ' +
    '<button id="save-name" type="button" disabled>Save</button> ' +
    '<button id="cancel-name" type="button">Cancel</button></div>' +
    '<p id="name-message" role="status"></p><p id="pairing-message" role="status"></p>' +
    '<img id="pairing-qr" alt="Apple Home pairing QR code" width="200" height="200" hidden></main>' +
    '<script>(function(){' +
    'var input=document.getElementById("accessory-name"),save=document.getElementById("save-name"),' +
    'message=document.getElementById("name-message"),qr=document.getElementById("pairing-qr"),' +
    'pairing=document.getElementById("pairing-message"),edit=document.getElementById("edit-name"),' +
    'editor=document.getElementById("name-editor"),current=document.getElementById("current-name"),' +
    'cancel=document.getElementById("cancel-name"),name="",loaded=false,saving=false;' +
    'function setEditing(open){editor.hidden=!open;edit.setAttribute("aria-expanded",String(open));' +
    'if(open){input.value=name;input.focus();input.select();}else{edit.focus();}}' +
    'function show(result,reset){' +
    'name=result.name;current.textContent=name||input.placeholder;' +
    'loaded=true;input.disabled=false;edit.disabled=saving;save.disabled=saving;cancel.disabled=saving;' +
    'if(reset)message.textContent=result.pending?"Name saved. Restart the Shard to apply it.":"Name saved.";' +
    'if(result.qr){if(qr.getAttribute("src")!==result.qr)qr.src=result.qr;qr.hidden=false;}' +
    'else{qr.hidden=true;qr.removeAttribute("src");}' +
    'pairing.textContent=result.paired?"Paired with Apple Home.":result.qr?"Scan in Apple Home.":' +
    '(result.message||"Waiting for the pairing code…");' +
    '}' +
    'function read(response){return response.json().then(function(result){' +
    'if(!response.ok)throw Error(result.error||"Open the Shard again from Vetro.");return result;});}' +
    'function refresh(){fetch("accessory-name").then(read).then(function(result){' +
    'show(result,false);if(!result.paired)setTimeout(refresh,2500);' +
    '}).catch(function(error){loaded=false;qr.hidden=true;qr.removeAttribute("src");editor.hidden=true;' +
    'edit.setAttribute("aria-expanded","false");input.disabled=true;edit.disabled=true;save.disabled=true;' +
    'pairing.textContent=error.message;});}' +
    'edit.addEventListener("click",function(){if(!saving)setEditing(editor.hidden);});' +
    'cancel.addEventListener("click",function(){if(!saving)setEditing(false);});' +
    'input.addEventListener("keydown",function(event){' +
    'if(event.key==="Enter")saveName();else if(event.key==="Escape"&&!saving)setEditing(false);});' +
    'function saveName(){if(!loaded||saving)return;saving=true;save.disabled=true;edit.disabled=true;cancel.disabled=true;' +
    'fetch("accessory-name",{method:"POST",headers:{"Content-Type":"application/json"},' +
    'body:JSON.stringify({name:input.value})}).then(read).then(function(result){saving=false;show(result,true);setEditing(false);}' +
    ').catch(function(error){message.textContent=error.message;}).then(function(){' +
    'saving=false;save.disabled=!loaded;edit.disabled=!loaded;cancel.disabled=false;});}' +
    'save.addEventListener("click",saveName);refresh();})();</script>';
var pageHead = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" ' +
    'content="width=device-width,initial-scale=1"><title>HomeKit TV Remote</title>';

function supportsRuntime(version) {
    var match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(version);
    return !!match && (+match[1] > 18 || (+match[1] === 18 &&
        (+match[2] > 18 || (+match[2] === 18 && +match[3] >= 2))));
}

function vetroAuth() {
    // Resolve next to the host that loaded this Shard. The TV's Node entry
    // point can be a launcher outside the Vetro service directory.
    var host = module.parent;
    if (!host || path.basename(host.filename) !== 'plugin-host.js') return null;
    try { return host.require('./auth.js'); } catch (error) { return null; }
}

function dashboardSignedIn(auth, req) {
    if (!auth || !req.headers || req.headers.origin === 'null' ||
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

function validName(value) {
    return typeof value === 'string' && !/[\x00-\x1f\x7f-\x9f]/.test(value) &&
        Buffer.byteLength(value, 'utf8') <= 48 && Buffer.from(value, 'utf8').toString('utf8') === value;
}

module.exports = function (ctx) {
    var auth = vetroAuth(), runtime, makeQr, active, timer, pending;
    var state = {state: 'stopped'};
    var file = path.join(ctx.dir, helper.name);
    var panels = new Map();

    function savedName() {
        var name = (ctx.config.get() || {}).accessoryName;
        return validName(name) ? name.trim() : '';
    }

    function start() {
        if (active || runtime) return;
        if (!supportsRuntime(process.version)) {
            state = {state: 'unsupported', message: 'HomeKit TV Remote requires Node.js 18.18.2 or newer.'};
            return;
        }
        if (!auth) {
            state = {state: 'unsupported', message: 'Vetro’s browser sign-in service is unavailable.'};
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
            runtime = create(ctx, {accessoryName: savedName() || defaultName});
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
        panels.clear();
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

    function openPanel(req) {
        var scope = panelRoute.exec(req.url);
        if (!scope || !auth || !auth.hostOk(req) || !auth.originOk(req) || req.headers.origin === 'null') return;
        if (auth.pairingMode().enabled && !dashboardSignedIn(auth, req)) return;
        // Vetro validates the scoped token. Keep the navigation's sign-in proof
        // for requests from the sandbox, which cannot send the cookie themselves.
        panels.set(scope[1], {method: 'GET', headers: {host: req.headers.host, cookie: req.headers.cookie},
            socket: {remoteAddress: req.socket && req.socket.remoteAddress}});
        if (panels.size > 20) panels.delete(panels.keys().next().value);
    }

    function dashboardPanelAllowed(req) {
        var scope = panelRoute.exec(req.url);
        var proof = scope && panels.get(scope[1]);
        return !!proof && auth.originOk(req) && proof.headers.host === req.headers.host &&
            proof.socket.remoteAddress === (req.socket && req.socket.remoteAddress) &&
            (!auth.pairingMode().enabled || dashboardSignedIn(auth, proof));
    }

    function nameSettings(res) {
        var name = savedName(), current = status(), info = runtime && runtime.pairingInfo();
        return reply(res, 200, 'application/json', JSON.stringify({
            name: name, pending: current.name !== (name || defaultName), paired: !!current.paired,
            qr: info ? 'data:image/svg+xml;base64,' + Buffer.from(makeQr(info), 'utf8').toString('base64') : null,
            message: current.message
        }));
    }

    function nameError(res, code, message) {
        return reply(res, code, 'application/json', JSON.stringify({error: message}));
    }

    function accessoryName(req, res) {
        if (!dashboardPanelAllowed(req)) {
            return nameError(res, 403, 'Open HomeKit TV Remote again from the Vetro dashboard.');
        }
        if (req.method === 'GET') return nameSettings(res);
        if (req.method !== 'POST') return false;
        if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
            return nameError(res, 415, 'Expected a JSON name.');
        }
        var chunks = [], size = 0, finished = false;
        req.on('data', function (chunk) {
            if (finished) return;
            size += chunk.length;
            if (size > 512) {
                finished = true;
                nameError(res, 413, 'Name request is too large.');
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', function () {
            if (finished) return;
            finished = true;
            var input;
            try { input = JSON.parse(Buffer.concat(chunks, size).toString('utf8')); }
            catch (error) { return nameError(res, 400, 'Invalid JSON name.'); }
            if (!input || !validName(input.name)) {
                return nameError(res, 400, 'Use up to 48 UTF-8 bytes without control characters.');
            }
            if (!dashboardPanelAllowed(req)) {
                return nameError(res, 403, 'Open HomeKit TV Remote again from the Vetro dashboard.');
            }
            try {
                // HAP stores pairing keys in this same object. Update only the name.
                var config = ctx.config.get() || {};
                config.accessoryName = input.name.trim();
                ctx.config.set(config);
            } catch (error) {
                return nameError(res, 500, 'Could not save the accessory name.');
            }
            return nameSettings(res);
        });
        req.on('error', function () {
            if (finished) return;
            finished = true;
            nameError(res, 400, 'Could not read the name request.');
        });
        return true;
    }

    function route(req, res, sub) {
        if (sub === 'accessory-name') return accessoryName(req, res);
        if (req.method !== 'GET') return false;
        if (sub === 'status') return reply(res, 200, 'application/json', JSON.stringify(status()));
        if (sub === 'ui') {
            openPanel(req);
            return reply(res, 200, 'text/html', pageHead + panel);
        }
        if (sub !== 'pairing' && sub !== 'qr') return false;
        if (!dashboardSignedIn(auth, req)) {
            return reply(res, 403, 'text/html', pageHead + '<p>Open this page in a browser with an active Vetro sign-in. ' +
                'The dashboard-wide Require pairing setting can stay off.</p>');
        }
        var info = runtime && runtime.pairingInfo();
        if (!info) return reply(res, 409, 'text/html', pageHead + '<p>QR is available only while ready and unpaired.</p>');
        if (sub === 'qr') return reply(res, 200, 'image/svg+xml', makeQr(info));
        return reply(res, 200, 'text/html', pageHead + '<meta http-equiv="refresh" content="5">' +
            '<p>In Apple Home, choose Add Accessory and scan this code.</p>' + makeQr(info));
    }

    return {start: start, stop: stop, status: status, route: route};
};
