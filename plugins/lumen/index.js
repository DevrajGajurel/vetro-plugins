// Lumen: a Vetro Shard that serves a Home screen on 127.0.0.1 for the small Tizen app that Vetro opens
// as its custom launcher. Plain ES5: Vetro loads Shards in its own Node (12 on 2021 TVs, 4.4 on older ones).
//
// What it serves on its own port (to the TV itself only):
//   GET  /                  the Home page            GET  /fonts.css         the fonts, inlined
//   GET  /wall/<slot>       the wallpaper of a slot  GET  /api/state         settings the page needs, apps, inputs
//   GET  /api/icon/<slug>   an app's icon            POST /api/open          {slug} or {sourceType}
//   GET  /api/ha            weather, values, cards   POST /api/ha/act        {entity, op: toggle|up|down}
//   GET  /api/audio         the TV's sound outputs   POST /api/audio         {id}: where the sound goes
// And inside Vetro (/plugins/lumen/api/<sub>, behind Vetro's own sign-in): ui, config, entities, test, values, geocode,
// apps, icon, wallset, wall, upload.
//
// The weather comes from Open-Meteo (open-meteo.com, no key, CC BY 4.0) for a place chosen by name, or from a weather entity
// in Home Assistant. Home Assistant is optional: without it the Home shows the clock, the weather, apps and inputs.

var http = require('http');
var https = require('https');
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');
var os = require('os');

var SHARE = process.env.LUMEN_SHARE || '/opt/usr/home/owner/share';
var DATA = path.join(SHARE, 'lumen');
var WALLS = path.join(DATA, 'walls');
var APPS_TSV = path.join(SHARE, 'vetro-dock-apps.tsv');
var ALLAPPS_TSV = path.join(SHARE, 'vetro-dock-allapps.tsv');

var SLOTS = ['morning', 'afternoon', 'evening', 'night'];
var GLASSHOUSE = 'https://raw.githubusercontent.com/rorygallagher2024/glasshouse-wallpapers/v2/';
// every set names its four files with their SHA-256 fixed here: a picture that does not match is refused, not written
var WALL_SETS = {
    // the Glasshouse wallpapers (github.com/rorygallagher2024/glasshouse-wallpapers, tag v2), hashes taken on 2026-12-09
    landscape: { base: GLASSHOUSE, files: {
        morning: ['morning.jpg', '07b116a4e124b5fa7021638c4653fab3ee1ad55dedeaed75dbcb3cd31cb13cc5'],
        afternoon: ['afternoon.jpg', '5c55ec973573e88f37805a65536ec1a07b5950de40ff19f9e54a30ef808f221c'],
        evening: ['evening.jpg', '651cf5c2123d35b4c06b2d317d3dc13e66806eea16a1d5e82c9e060eb8a1a743'],
        night: ['night.jpg', '710be1cc3b9fb79f574f256eda6c64bb28e429c58e3a9d123ff6d5d40e8466eb'] } },
    abstract: { base: GLASSHOUSE, files: {
        morning: ['abstract/morning.jpg', 'c8418d6a80e95c10644a2bad08b9355bea7bd337d32814e7fb298386ac3d7e56'],
        afternoon: ['abstract/afternoon.jpg', 'debe27bb99fb15cf51d82d9ad78363d6fa116f20913024d73c584182f040b3e0'],
        evening: ['abstract/evening.jpg', '1ccb4bbc5b176f26f643c84cdd255bac36707515093b64892630d5b3925e18d1'],
        night: ['abstract/night.jpg', '189e934db4b5aff8608110e3cd4562cb70d50c32a044a1f8c441ac924baa84a7'] } },
    // four of the photos bundled with Hearth (github.com/rudra-avatar/Hearth, MIT; the photos marked public domain by its
    // maintainer), kept in this repository (wallpapers/hearth) and checked against hashes fixed here
    hearth: { base: 'https://raw.githubusercontent.com/itsjustdeepred/lumen/main/wallpapers/hearth/', files: {
        morning: ['morning.jpg', '76a17bcb68d7265c325b58830062377a7035810263cf596458b60a6cb7746a58'],
        afternoon: ['afternoon.jpg', '21cdbe7047d8b7d9a1f011910e9dd80c84a18bba9f896217a7f2be06a782d284'],
        evening: ['evening.jpg', '9b515ee95360f2783b51742439fd15bc6602847b873b48e20aa8b83645fa2132'],
        night: ['night.jpg', 'bc84ec8e7fcac9efe51d276e00bd0ea8316ee35269ee1ca90a937fcb90205189'] } }
};
// the Home's look: 'glass' (clock and weather large, frosted tiles, rows in the middle) or 'minimal' (a small clock with one
// weather line, one row of square tiles along the bottom with the inputs at its end; at rest only the clock, in the middle)
var STYLES = ['glass', 'minimal'];

// Open-Meteo's addresses; the local preview points them at a stand-in.
var METEO = process.env.LUMEN_METEO || 'https://api.open-meteo.com';
var GEO = process.env.LUMEN_GEO || 'https://geocoding-api.open-meteo.com';
var BUILD = String(Date.now());   // changes with every install or restart: an open Home reloads itself
var DEFAULTS = {
    port: 8131,
    bind: '0.0.0.0',
    vetroPort: 8099,
    selfAppId: 'LumenTV001.Lumen',
    ha: { url: '', token: '' },
    // source: 'internet' (Open-Meteo, for lat/lon found from the place's name), 'ha' (a weather entity) or 'off'
    weather: { source: 'internet', city: '', lat: null, lon: null, unit: 'c', entity: '' },
    info: [],
    cards: [],
    rows: { apps: true, inputs: true, ha: false },
    inputs: { connectedOnly: true, hideTv: false },
    labels: true,
    style: 'glass',
    // a TV tile in the app row that opens live TV, there even when the inputs row is shown
    liveTile: true,
    // an Audio tile in the app row: TV speakers, a soundbar on HDMI (ARC), both, optical, paired Bluetooth
    audioTile: true,
    // the numbers this TV uses for "TV + soundbar" and "TV + optical" (two per firmware family), learnt when seen
    audio: { tvArc: 8, tvOptical: 9 },
    hidden: [],
    // the Home row as arranged on the TV: its order, and apps added to it from All apps
    order: [],
    added: [],
    wallpaper: { set: 'landscape', drift: true, crossfade: true },
    darkening: 100,
    idleMinutes: 5
};

var ENTITY_RE = /^[a-z_]+\.[a-z0-9_]+$/;
var SLUG_RE = /^[A-Za-z0-9_.-]{1,64}$/;
var APP_ID_RE = /^[A-Za-z0-9_.-]{1,120}$/;
var ICONS = ['sun', 'bolt', 'battery', 'wifi', 'thermo', 'home', 'leaf', 'power', 'drop', 'car', 'dot'];

// The TV's own addresses. The Home is served on all of them because Tizen's Smack blocks an app's loopback connection to a
// process of another package, while the TV's LAN address is allowed; requests from any other machine are refused.
function ownAddresses() {
    var out = ['127.0.0.1', '::1'], ifs = os.networkInterfaces();
    Object.keys(ifs).forEach(function (n) { (ifs[n] || []).forEach(function (a) { out.push(a.address); }); });
    return out;
}
function isOwnAddress(addr, own) {
    return (own || ownAddresses()).indexOf(String(addr || '').replace(/^::ffff:/, '')) >= 0;
}
function fromThisTv(req) { return isOwnAddress(req.socket && req.socket.remoteAddress); }
// A page may call the Home only from the TV itself: no Origin, the TV app's local page (file: or 'null'), or a page served
// on one of the TV's own addresses.
function originAllowed(origin, own) {
    if (!origin || origin === 'null' || /^file:/.test(origin)) return true;
    var oh = /^http:\/\/([^\/:]+|\[[^\]]+\])(?::(\d+))?$/.exec(origin);
    return !!oh && (own || ownAddresses()).concat(['localhost']).indexOf(oh[1].replace(/^\[|\]$/g, '')) >= 0;
}
// The same rule as Vetro's own page for uninstalling: a user package the TV marks removable, with nothing protected in it,
// and never Vetro itself or this Home's app.
function removableIn(inv, appId, selfAppId) {
    var a = inv.filter(function (x) { return x && x.appId === appId; })[0];
    if (!a || a.system !== false || a.removable !== true || typeof a.packageId !== 'string') return false;
    var bad = function (x) { return x.protected === true || /^vetrotvapp(\.|$)/.test(x.appId || '') || /^com\.samsung\.tv\.coba\.adagent/.test(x.appId || '') || x.appId === selfAppId; };
    return !inv.filter(function (x) { return x && x.packageId === a.packageId; }).some(bad);
}

// Node 4.4 (older TVs) has no Buffer.from for strings and no Promise#finally.
function buf(v, enc) { return typeof Buffer.alloc === 'function' ? Buffer.from(v, enc) : new Buffer(v, enc); }
function always(p, fn) { return p.then(function (v) { fn(); return v; }, function (e) { fn(); throw e; }); }

function clone(o) { return JSON.parse(JSON.stringify(o)); }

function merge(base, over) {
    var out = clone(base);
    if (!over || typeof over !== 'object') return out;
    Object.keys(over).forEach(function (k) {
        if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) out[k] = merge(out[k], over[k]);
        else if (over[k] !== undefined) out[k] = over[k];
    });
    return out;
}

function clampInt(v, lo, hi, dflt) { v = parseInt(v, 10); return isNaN(v) ? dflt : Math.max(lo, Math.min(hi, v)); }
function str(v, max) { return typeof v === 'string' ? v.slice(0, max || 200) : ''; }

// Settings coming from the settings page: only the known keys, each checked. The token is kept when left blank.
function cleanConfig(p, old) {
    var c = merge(DEFAULTS, old);
    if (!p || typeof p !== 'object') return c;
    if (p.ha) {
        var u = str(p.ha.url, 200).replace(/\/+$/, '');
        if (/^https?:\/\/[A-Za-z0-9.:\[\]-]+(\/.*)?$/.test(u)) c.ha.url = u;
        if (typeof p.ha.token === 'string' && p.ha.token.trim()) c.ha.token = p.ha.token.trim().slice(0, 400);
        if (p.ha.clearToken === true) c.ha.token = '';
    }
    if (p.weather) {
        var w = p.weather;
        if (w.source === 'internet' || w.source === 'ha' || w.source === 'off') c.weather.source = w.source;
        if (w.entity !== undefined) c.weather.entity = ENTITY_RE.test(w.entity || '') ? w.entity : '';
        if (w.city !== undefined) c.weather.city = str(w.city, 40);
        if (w.unit === 'c' || w.unit === 'f') c.weather.unit = w.unit;
        if (w.lat !== undefined || w.lon !== undefined) {
            var la = parseFloat(w.lat), lo = parseFloat(w.lon);
            var good = !isNaN(la) && !isNaN(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180;
            c.weather.lat = good ? Math.round(la * 1e4) / 1e4 : null;
            c.weather.lon = good ? Math.round(lo * 1e4) / 1e4 : null;
        }
    }
    if (Array.isArray(p.info)) {
        c.info = p.info.filter(function (l) { return l && ENTITY_RE.test(l.entity || ''); }).slice(0, 4).map(function (l) {
            var m = null;
            if (l.map && typeof l.map === 'object') { m = {}; Object.keys(l.map).slice(0, 8).forEach(function (k) { m[str(k, 40)] = str(l.map[k], 40); }); }
            return { entity: l.entity, label: str(l.label, 30), icon: ICONS.indexOf(l.icon) >= 0 ? l.icon : 'dot', map: m };
        });
    }
    if (Array.isArray(p.cards)) {
        c.cards = p.cards.filter(function (x) { return x && ENTITY_RE.test(x.entity || ''); }).slice(0, 12).map(function (x) {
            return { entity: x.entity, name: str(x.name, 30) };
        });
    }
    if (p.rows) ['apps', 'inputs', 'ha'].forEach(function (k) { if (typeof p.rows[k] === 'boolean') c.rows[k] = p.rows[k]; });
    if (p.inputs) ['connectedOnly', 'hideTv'].forEach(function (k) { if (typeof p.inputs[k] === 'boolean') c.inputs[k] = p.inputs[k]; });
    if (typeof p.labels === 'boolean') c.labels = p.labels;
    if (STYLES.indexOf(p.style) >= 0) c.style = p.style;
    if (typeof p.liveTile === 'boolean') c.liveTile = p.liveTile;
    if (typeof p.audioTile === 'boolean') c.audioTile = p.audioTile;
    if (p.audio) {
        c.audio = { tvArc: c.audio && c.audio.tvArc || 8, tvOptical: c.audio && c.audio.tvOptical || 9 };
        if (p.audio.tvArc === 8 || p.audio.tvArc === 17) c.audio.tvArc = p.audio.tvArc;
        if (p.audio.tvOptical === 9 || p.audio.tvOptical === 18) c.audio.tvOptical = p.audio.tvOptical;
    }
    if (Array.isArray(p.hidden)) c.hidden = p.hidden.filter(function (s) { return SLUG_RE.test(s); }).slice(0, 100);
    if (Array.isArray(p.order)) c.order = p.order.filter(function (s, i, a) { return SLUG_RE.test(s) && a.indexOf(s) === i; }).slice(0, 200);
    if (Array.isArray(p.added)) c.added = p.added.filter(function (s, i, a) { return SLUG_RE.test(s) && a.indexOf(s) === i; }).slice(0, 100);
    if (p.wallpaper) {
        if (p.wallpaper.set === 'none' || WALL_SETS[p.wallpaper.set] || p.wallpaper.set === 'own') c.wallpaper.set = p.wallpaper.set;
        if (typeof p.wallpaper.drift === 'boolean') c.wallpaper.drift = p.wallpaper.drift;
        if (typeof p.wallpaper.crossfade === 'boolean') c.wallpaper.crossfade = p.wallpaper.crossfade;
    }
    if (p.darkening !== undefined) c.darkening = clampInt(p.darkening, 0, 100, c.darkening);
    if (p.idleMinutes !== undefined) c.idleMinutes = clampInt(p.idleMinutes, 0, 120, c.idleMinutes);
    if (typeof p.selfAppId === 'string' && (p.selfAppId === '' || APP_ID_RE.test(p.selfAppId))) c.selfAppId = p.selfAppId;
    return c;
}

// --- small HTTP helpers -----------------------------------------------------------------------------------------

function send(res, code, type, body, extra) {
    var h = { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    res.writeHead(code, h);
    res.end(body);
}
function json(res, obj, code) { send(res, code || 200, 'application/json; charset=utf-8', JSON.stringify(obj)); }

function readBody(req, max, cb) {
    var chunks = [], size = 0, done = false;
    req.on('data', function (c) {
        if (done) return;
        size += c.length;
        if (size > max) { done = true; cb(new Error('Body too large')); req.destroy(); return; }
        chunks.push(c);
    });
    req.on('end', function () { if (!done) { done = true; cb(null, Buffer.concat(chunks)); } });
    req.on('error', function (e) { if (!done) { done = true; cb(e); } });
}
function readJson(req, max, cb) {
    readBody(req, max, function (e, buf) {
        if (e) return cb(e);
        var p;
        try { p = JSON.parse(buf.toString('utf8') || '{}'); } catch (x) { return cb(new Error('Invalid JSON')); }
        cb(null, p);
    });
}

// A request to Vetro or Home Assistant. Resolves {status, body (Buffer), headers}.
function request(url, opts) {
    opts = opts || {};
    return new Promise(function (resolve, reject) {
        var u;
        try { u = require('url').parse(url); } catch (e) { return reject(e); }
        var mod = u.protocol === 'https:' ? https : http;
        var body = opts.body === undefined ? null : (Buffer.isBuffer(opts.body) ? opts.body : buf(typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)));
        var headers = opts.headers || {};
        if (body) { headers['content-length'] = body.length; if (!headers['content-type']) headers['content-type'] = 'application/json'; }
        var req = mod.request({ protocol: u.protocol, hostname: u.hostname, port: u.port, path: u.path, method: opts.method || 'GET', headers: headers }, function (res) {
            var chunks = [], size = 0;
            res.on('data', function (c) { size += c.length; if (size <= (opts.max || 4194304)) chunks.push(c); });
            res.on('end', function () { resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }); });
            res.on('error', reject);
        });
        req.setTimeout(opts.timeout || 6000, function () { req.abort(); reject(new Error('Timed out: ' + u.hostname)); });
        req.on('error', reject);
        if (body) req.write(body);
        req.end();
    });
}
function jsonOf(r) { try { return JSON.parse(r.body.toString('utf8')); } catch (e) { return null; } }

// --- the plugin ---------------------------------------------------------------------------------------------------

module.exports = function (ctx) {
    var server = null, listening = false, lastError = null, lastPing = null, recent = [], haCache = null, haAt = 0, haPending = null, wallJob = null;
    var cfg = merge(DEFAULTS, safeConfig());

    function safeConfig() {
        var c;
        try { c = ctx.config.get() || {}; } catch (e) { c = {}; }
        delete c.bind;                       // where to listen is the code's decision, never a saved setting
        // saved before the weather had a source: it came from a Home Assistant entity
        if (c.weather && c.weather.entity && !c.weather.source) c.weather.source = 'ha';
        return c;
    }
    function save(c) { cfg = c; ctx.config.set(c); }
    function file(name) { return path.join(__dirname, name); }   // the Shard's own files (ctx.dir may be elsewhere)
    function vetro(p) { return 'http://127.0.0.1:' + cfg.vetroPort + p; }
    function mkdirs(d) { if (!fs.existsSync(d)) { mkdirs(path.dirname(d)); fs.mkdirSync(d); } }
    function exec(cmd, ms) { return typeof ctx.execute === 'function' ? ctx.execute(cmd, ms || 15000) : Promise.reject(new Error('No exec')); }

    // --- apps and inputs ---

    function parseTsv(text) {
        return String(text || '').split('\n').filter(function (l) { return l.trim() && l.trim()[0] !== '#'; }).map(function (l) {
            var f = l.split('\t');
            return { slug: (f[0] || '').trim(), label: (f[1] || '').trim(), target: (f[2] || '').trim(), fallback: (f[3] || '').trim(), killFirst: (f[5] || '').trim(), shard: (f[6] || '').trim() === 'shard' };
        }).filter(function (e) { return SLUG_RE.test(e.slug) && e.label; });
    }
    function readTsv(p) { try { return parseTsv(fs.readFileSync(p, 'utf8')); } catch (e) { return []; } }

    // Vetro's launcher writes Samsung's Home row (in the user's order) to a list; that is the row shown here. Inputs and the
    // launcher's own pills (key:, panel:) are left out: inputs have their own row. Without the list, the installed apps.
    function appRow() { return baseRow().then(arrange).then(lockTag); }
    // The Home row as the TV shows it: the All apps and Settings tiles are entries of the row too, first unless moved.
    var ALL_SLUG = 'lumen-all', SET_SLUG = 'lumen-settings', LIVE_SLUG = 'lumen-live', AUDIO_SLUG = 'lumen-audio';
    function specials() {
        return [{ slug: ALL_SLUG, label: 'All apps', special: 'all' }, { slug: SET_SLUG, label: 'Settings', special: 'settings' }]
            .concat(cfg.liveTile ? [{ slug: LIVE_SLUG, label: 'TV', special: 'live' }] : [])
            .concat(cfg.audioTile ? [{ slug: AUDIO_SLUG, label: 'Audio', special: 'audio' }] : []);
    }
    function homeRow() {
        return baseRow().then(function (r) {
            r.apps = specials().concat(r.apps);
            return r;
        }).then(arrange).then(lockTag);
    }
    // The All apps tile never leaves the row: it can only move.
    function isLocked(a) { return a.slug === ALL_SLUG; }
    // Samsung's own Home (the way back to the stock screen) is in the TV's Home row but not in its app list.
    function isStockHome(a) { return a.appId === 'com.samsung.tv.csfs'; }
    function lockTag(r) { r.apps.forEach(function (a) { if (isLocked(a)) a.locked = true; }); return r; }
    function shownIn(hidden) { return function (a) { return a.locked || hidden.indexOf(a.slug) < 0; }; }
    // The apps added from All apps join the row; then the order chosen on the TV, with apps it has not seen yet at the end.
    function arrange(r) {
        var list = r.apps.slice(), have = list.map(function (a) { return a.slug; });
        var want = (cfg.added || []).filter(function (s) { return have.indexOf(s) < 0; });
        return (want.length ? allApps().catch(function () { return []; }) : Promise.resolve([])).then(function (all) {
            want.forEach(function (s) { var a = all.filter(function (x) { return x.slug === s; })[0]; if (a) { list.push({ slug: a.slug, label: a.label, appId: a.appId, added: true }); } });
            var order = cfg.order || [], bySlug = {};
            list.forEach(function (a) { bySlug[a.slug] = a; });
            var out = order.filter(function (s) { return bySlug[s]; }).map(function (s) { return bySlug[s]; });
            list.forEach(function (a) { if (order.indexOf(a.slug) < 0) out.push(a); });
            return { from: r.from, apps: out };
        });
    }
    // Vetro's lists are written when the launcher is set up: an app uninstalled since stays in them, so a list entry
    // whose app the TV no longer has is dropped (system entries, sys:, are kept; without the inventory, all are).
    function installedOnly(list) {
        return rawInventory().then(function (inv) {
            var ids = {};
            inv.forEach(function (a) { if (a && a.appId) ids[a.appId] = true; });
            return list.filter(function (a) { return a.sys || ids[a.appId]; });
        }, function () { return list; });
    }
    function baseRow() {
        var rows = readTsv(APPS_TSV).filter(function (e) { return !/^(key|panel|source):/.test(e.target) && e.target.replace(/^sys:/, '') !== cfg.selfAppId && !/^custom$/.test(e.slug); });
        if (rows.length) return installedOnly(rows.map(function (e) { return { slug: e.slug, label: e.label, appId: e.target.replace(/^sys:/, ''), sys: /^sys:/.test(e.target) }; }))
            .then(function (apps) { apps.forEach(function (a) { delete a.sys; }); return { from: 'launcher', apps: apps }; });
        return inventory().then(function (list) { return { from: 'inventory', apps: list }; });
    }
    var SAMSUNG_STORE = 'org.volt.apps';
    function inventory() {
        return rawInventory().then(function (apps) {
            return apps.filter(function (a) { return a && a.show === true && a.disabled !== true && APP_ID_RE.test(a.appId || '') && !/^vetrotvapp/.test(a.appId) && a.appId !== cfg.selfAppId && a.system !== true; })
                .map(function (a) { return { slug: 'app-' + a.appId.replace(/[^A-Za-z0-9_.-]/g, ''), label: a.name || a.appId, appId: a.appId, inv: true }; })
                .sort(function (a, b) { return a.label.localeCompare(b.label); });
        });
    }
    function allApps() {
        var rows = readTsv(ALLAPPS_TSV).filter(function (e) { return !/^(key|panel|source):/.test(e.target) && e.target.replace(/^sys:/, '') !== cfg.selfAppId; });
        if (!rows.length) return inventory();
        var listed = rows.map(function (e) { return { slug: e.slug, label: e.label, appId: e.target.replace(/^sys:/, ''), sys: /^sys:/.test(e.target) }; });
        // Vetro writes its list when the launcher is set up: apps installed later come from its live inventory
        return installedOnly(listed).then(function (l) {
            // the same app listed twice (TV-Store is there as an app and as the launcher's own tile): once is enough
            var once = {};
            listed = l.filter(function (a) { delete a.sys; if (once[a.appId]) return false; once[a.appId] = true; return true; });
            return inventory();
        }).then(function (inv) {
            var have = listed.map(function (a) { return a.appId; });
            // Samsung's own store, which Vetro's list leaves out: it stays one OK away, to install from there too
            var store = inv.filter(function (a) { return a.appId === SAMSUNG_STORE; })[0];
            if (store && have.indexOf(SAMSUNG_STORE) < 0) { listed = listed.concat([{ slug: store.slug, label: 'Samsung Apps', appId: SAMSUNG_STORE, inv: true, keep: true }]); have.push(SAMSUNG_STORE); }
            // only packages installed by the user (a ten-character package id), not Samsung's own helpers the list leaves out
            var added = inv.filter(function (a) { return have.indexOf(a.appId) < 0 && /^[A-Za-z0-9]{10}\./.test(a.appId); });
            return listed.concat(added).sort(function (a, b) { return a.label.localeCompare(b.label); });
        }, function () { return listed; });
    }
    // Vetro's full inventory, kept for half a minute: it says which packages the TV lets go.
    var invRaw = null, invAt = 0;
    function rawInventory(fresh) {
        if (!fresh && invRaw && Date.now() - invAt < 30000) return Promise.resolve(invRaw);
        return request(vetro('/apps'), { timeout: 20000, max: 8388608 }).then(function (r) {
            var d = jsonOf(r);
            if (!d || !Array.isArray(d.apps)) throw new Error('Vetro did not list the apps');
            invRaw = d.apps; invAt = Date.now();
            return invRaw;
        });
    }
    function removable(inv, appId) { return removableIn(inv, appId, cfg.selfAppId); }
    function allAppsForPage() {
        return Promise.all([allApps(), homeRow(), rawInventory().catch(function () { return null; })]).then(function (r) {
            var home = r[1].apps.filter(shownIn(cfg.hidden || [])).map(function (a) { return a.slug; });
            // Settings, the TV tile and Samsung's own Home sit in the grid too, so each can come back once taken off the Home
            var have = r[0].map(function (a) { return a.slug; });
            var extra = r[1].apps.filter(function (a) { return isStockHome(a) && have.indexOf(a.slug) < 0; });
            var own = specials().filter(function (a) { return a.slug !== ALL_SLUG; }).map(function (a) { return { slug: a.slug, label: a.label, special: a.special, inHome: home.indexOf(a.slug) >= 0, removable: false }; });
            return own.concat(extra.concat(r[0]).map(function (a) {
                return { slug: a.slug, label: a.label, inHome: home.indexOf(a.slug) >= 0, locked: isLocked(a) || undefined, removable: !!(r[2] && a.appId && !a.keep && removable(r[2], a.appId)) };
            }));
        });
    }
    function keepOnly(list, slug) { return (list || []).filter(function (s) { return s !== slug; }); }
    // Changes to the Home row made on the TV: hide, add, or a new order of the apps shown.
    function editRow(p) {
        var c = clone(cfg), slug = p && p.slug;
        if (p.op === 'order') {
            if (!Array.isArray(p.slugs)) return Promise.reject(new Error('No order'));
            return homeRow().then(function (r) {
                var known = r.apps.map(function (a) { return a.slug; });
                var shown = p.slugs.filter(function (s) { return known.indexOf(s) >= 0; });
                // the hidden ones keep their place after the shown ones
                c.order = shown.concat(known.filter(function (s) { return shown.indexOf(s) < 0; }));
                save(cleanConfig({ order: c.order }, cfg));
                return { ok: true };
            });
        }
        if (!SLUG_RE.test(slug || '')) return Promise.reject(new Error('No app'));
        if (p.op === 'hide') {
            return homeRow().then(function (r) {
                var a = r.apps.filter(function (x) { return x.slug === slug; })[0];
                if (a && a.locked) throw new Error('This one stays on the Home');
                if ((c.added || []).indexOf(slug) >= 0) c.added = keepOnly(c.added, slug);
                else if (c.hidden.indexOf(slug) < 0) c.hidden.push(slug);
                save(cleanConfig({ hidden: c.hidden, added: c.added }, cfg));
                return { ok: true };
            });
        }
        if (p.op === 'add' && (slug === SET_SLUG || slug === LIVE_SLUG || slug === AUDIO_SLUG)) {
            save(cleanConfig({ hidden: keepOnly(c.hidden, slug) }, cfg));
            return Promise.resolve({ ok: true });
        }
        if (p.op === 'add') {
            return Promise.all([baseRow(), allApps()]).then(function (r) {
                if (!r[1].some(function (a) { return a.slug === slug; }) && !r[0].apps.some(function (a) { return a.slug === slug; })) throw new Error('Unknown app');
                c.hidden = keepOnly(c.hidden, slug);
                if (!r[0].apps.some(function (a) { return a.slug === slug; }) && c.added.indexOf(slug) < 0) c.added.push(slug);
                c.order = keepOnly(c.order, slug);
                if (c.order.length) c.order.push(slug);
                save(cleanConfig({ hidden: c.hidden, added: c.added, order: c.order }, cfg));
                return { ok: true };
            });
        }
        return Promise.reject(new Error('Unknown change'));
    }
    function uninstall(slug) {
        return findEntry(slug).then(function (e) {
            if (!e || e.shard) throw new Error('Not an app');
            var appId = String(e.target || '').replace(/^sys:/, '');
            return rawInventory(true).then(function (inv) {
                if (!removable(inv, appId)) throw new Error('The TV does not let this app go');
                return request(vetro('/components/action'), { method: 'POST', body: { action: 'uninstall', appId: appId }, timeout: 180000 });
            }).then(function (r) {
                var d = jsonOf(r) || {};
                if (r.status !== 200 || d.ok === false) throw new Error(d.error || ('Vetro answered ' + r.status));
                if (d.verified !== true) throw new Error('The TV did not confirm it');
                invRaw = null;
                save(cleanConfig({ hidden: keepOnly(cfg.hidden, slug), added: keepOnly(cfg.added, slug), order: keepOnly(cfg.order, slug) }, cfg));
                return { ok: true };
            });
        });
    }
    // --- sound output ---
    // Where the TV's sound goes is Samsung's speaker selection (0 TV speakers, 1 optical, 2 receiver on HDMI, 5 Bluetooth, 8/17
    // TV + receiver, 9/18 TV + optical...). Node cannot make that call, so a small .NET helper does, run as root with the TV's own
    // dotnet: the same calls Vetro's launcher makes for its Audio output card. The helper travels in the bundle as base64 text
    // (helper/, built by scripts/build.sh) and is written next to the wallpapers the first time it is needed.
    var AUDIO_DIR = path.join(DATA, 'bin'), AUDIO_DLL = path.join(AUDIO_DIR, 'lumen-audio.dll');
    var AUDIO_RUN = 'HOME=/home/owner XDG_RUNTIME_DIR=/run DOTNET_EnableDiagnostics=0 /usr/bin/dotnet ' + shq(AUDIO_DLL);
    var EXTERNAL = { 1: 'opt', 2: 'arc', 3: 'Sound Share', 4: 'Wi-Fi speaker', 8: 'tvarc', 9: 'tvopt', 10: 'TV + Wi-Fi speaker', 11: 'opt', 12: 'arc',
        13: 'Headphones', 14: 'Line out', 15: 'USB headset', 16: 'TV + Wi-Fi speaker', 17: 'tvarc', 18: 'tvopt', 19: 'Auracast' };
    var audioReady = null, audioCache = null, audioAt = 0, audioJob = Promise.resolve();
    function shq(s) { return "'" + String(s).replace(/'/g, "'\\''") + "'"; }
    function audioInstall() {
        if (audioReady) return audioReady;
        var h = JSON.parse(fs.readFileSync(file('audio-helper.json'), 'utf8'));
        var sum = 'sha256sum lumen-audio.dll 2>/dev/null | cut -c1-64';
        audioReady = exec('mkdir -p ' + shq(AUDIO_DIR) + ' && cd ' + shq(AUDIO_DIR) + ' && if [ "$(' + sum + ')" != "' + h.sha256 + '" ]; then ' +
            'echo ' + h.runtimeconfig + ' | base64 -d > lumen-audio.runtimeconfig.json && echo ' + h.dll + ' | base64 -d > lumen-audio.dll.new && mv -f lumen-audio.dll.new lumen-audio.dll; fi; ' + sum, 20000)
            .then(function (r) { if (String(r && r.stdout || '').trim() !== h.sha256) throw new Error('The audio helper did not install'); });
        audioReady.catch(function () { audioReady = null; });
        return audioReady;
    }
    // S|selection  O|optical port  D|address|major class|connected|name  R|result of a set  C|result of a connect  E|an error
    function parseAudio(text) {
        var st = { selection: -1, optical: false, devices: [], result: null, error: null };
        String(text || '').split('\n').forEach(function (l) {
            var f = l.trim().split('|');
            if (f[0] === 'S') st.selection = parseInt(f[1], 10);
            else if (f[0] === 'O') st.optical = f[1] === '1';
            else if (f[0] === 'D' && f.length >= 5) st.devices.push({ address: f[1], major: parseInt(f[2], 10), connected: f[3] === '1', name: f.slice(4).join('|') || f[1] });
            else if (f[0] === 'R' || f[0] === 'C') { var n = parseInt(f[1], 10); if (n !== 0) st.result = (f[0] === 'C' ? 'connect ' : 'set ') + n; }
            else if (f[0] === 'E' && !st.error) st.error = f.slice(1).join('|');
        });
        if (isNaN(st.selection)) st.selection = -1;
        return st;
    }
    function audioRun(args) {
        var job = audioJob.then(function () { return audioInstall(); }).then(function () { return exec(AUDIO_RUN + ' ' + args, 30000); }).then(function (r) {
            var st = parseAudio(r && r.stdout);
            if (st.selection < 0 && !st.devices.length) throw new Error(st.error || 'The TV did not say where its sound goes');
            // the numbers this firmware uses for the combined outputs, so that choosing them again sends the same one
            var s = st.selection, a = cfg.audio || {};
            if ((s === 8 || s === 17) && a.tvArc !== s) save(cleanConfig({ audio: { tvArc: s } }, cfg));
            if ((s === 9 || s === 18) && a.tvOptical !== s) save(cleanConfig({ audio: { tvOptical: s } }, cfg));
            audioCache = st; audioAt = Date.now();
            return st;
        });
        audioJob = job.catch(function () {});
        return job;
    }
    function audioOutputs(st) {
        var s = st.selection, a = cfg.audio || {}, kind = EXTERNAL[s], rows = [];
        var bt = st.devices.filter(function (d) { return d.major === 4 || d.major === 0; }).sort(function (x, y) {
            return x.connected !== y.connected ? (x.connected ? -1 : 1) : x.name.localeCompare(y.name);
        });
        var onBt = s === 5 || s === 6 || (s < 0 && bt.some(function (d) { return d.connected; }));
        rows.push({ id: '0', kind: 'tv', active: s === 0 });
        rows.push({ id: '2', kind: 'arc', active: kind === 'arc' });
        rows.push({ id: String(a.tvArc || 8), kind: 'tvarc', active: kind === 'tvarc' });
        if (st.optical || kind === 'opt' || kind === 'tvopt') {
            rows.push({ id: '1', kind: 'opt', active: kind === 'opt' });
            rows.push({ id: String(a.tvOptical || 9), kind: 'tvopt', active: kind === 'tvopt' });
        }
        // an output this list does not offer (Sound Share, a Wi-Fi speaker...): shown while it plays, not offered again
        if (kind && ['arc', 'tvarc', 'opt', 'tvopt'].indexOf(kind) < 0) rows.push({ id: 'x', kind: 'other', name: kind, active: true, fixed: true });
        var first = true;
        bt.forEach(function (d) {
            rows.push({ id: 'bt:' + d.address, kind: 'bt', name: d.name, connected: d.connected, active: onBt && d.connected && first });
            if (d.connected) first = false;
        });
        return { selection: s, outputs: rows, result: st.result };
    }
    function audioState(fresh) {
        if (!fresh && audioCache && Date.now() - audioAt < 10000) return Promise.resolve(audioOutputs(audioCache));
        return audioRun('state').then(audioOutputs);
    }
    function setAudio(id) {
        var m;
        id = String(id || '');
        if (/^\d{1,2}$/.test(id) && [0, 1, 2, 8, 9, 11, 12, 14, 17, 18].indexOf(+id) >= 0) return audioRun('set ' + id).then(audioOutputs);
        if ((m = /^bt:((?:[0-9A-Fa-f]{2}:){5}[0-9A-Fa-f]{2})$/.exec(id))) return audioRun('bt ' + m[1]).then(audioOutputs);
        return Promise.reject(new Error('Unknown output'));
    }

    // The quick settings on the TV itself: only what a remote can change in a second. The address, the token, the place
    // and the entities stay on the page inside Vetro.
    function tvSettings() {
        return {
            wallpaper: { set: cfg.wallpaper.set, drift: cfg.wallpaper.drift, crossfade: cfg.wallpaper.crossfade },
            style: cfg.style, styles: STYLES,
            sets: ['landscape', 'abstract', 'hearth'].concat(ownWalls().length ? ['own'] : []).concat(['none']),
            darkening: cfg.darkening, idleMinutes: cfg.idleMinutes, labels: cfg.labels,
            weather: { source: cfg.weather.source, unit: cfg.weather.unit },
            weatherSources: ['internet'].concat(cfg.weather.entity && cfg.ha.token ? ['ha'] : []).concat(['off']),
            rows: { inputs: cfg.rows.inputs, ha: cfg.rows.ha }, hasCards: cfg.cards.length > 0 && !!cfg.ha.token, liveTile: cfg.liveTile, audioTile: cfg.audioTile,
            inputs: { connectedOnly: cfg.inputs.connectedOnly }
        };
    }
    function setTvSettings(p) {
        var q = {};
        if (p.wallpaper) q.wallpaper = { set: p.wallpaper.set, drift: p.wallpaper.drift, crossfade: p.wallpaper.crossfade };
        if (p.darkening !== undefined) q.darkening = p.darkening;
        if (p.idleMinutes !== undefined) q.idleMinutes = p.idleMinutes;
        if (typeof p.labels === 'boolean') q.labels = p.labels;
        if (typeof p.style === 'string') q.style = p.style;
        if (typeof p.liveTile === 'boolean') q.liveTile = p.liveTile;
        if (typeof p.audioTile === 'boolean') q.audioTile = p.audioTile;
        if (p.weather) q.weather = { source: p.weather.source, unit: p.weather.unit };
        if (p.rows) q.rows = { inputs: p.rows.inputs, ha: p.rows.ha };      // the apps row stays: these settings live on it
        if (p.inputs) q.inputs = { connectedOnly: p.inputs.connectedOnly };
        var setWas = cfg.wallpaper.set;
        save(cleanConfig(q, cfg));
        haCache = null; wxCache = null;
        var name = cfg.wallpaper.set, missing = WALL_SETS[name] && SLOTS.some(function (sl) { return !fs.existsSync(path.join(WALLS, name + '-' + sl + '.jpg')); });
        if (name !== setWas && missing) return downloadSet(name).then(tvSettings);
        return Promise.resolve(tvSettings());
    }
    function inputs() {
        return request(vetro('/inputs'), { timeout: 8000 }).then(function (r) {
            var d = jsonOf(r) || {};
            var items = (d.items || []).filter(function (i) { return i && typeof i.sourceType === 'number'; }).map(function (i) {
                return { sourceType: i.sourceType, family: i.family, label: i.family === 'tv' ? 'TV' : (i.label || ('HDMI ' + i.port)), name: i.name && i.name !== i.label ? i.name : '', connected: i.connected };
            });
            if (cfg.inputs.hideTv) items = items.filter(function (i) { return i.family !== 'tv'; });
            // Samsung leaves ConnectionState out for an empty port: only a port it says is connected stays.
            if (cfg.inputs.connectedOnly) items = items.filter(function (i) { return i.family === 'tv' || i.connected === true; });
            return { items: items, current: typeof d.currentSourceType === 'number' ? d.currentSourceType : null };
        }).catch(function () { return { items: [], current: null }; });
    }

    function findEntry(slug) {
        var all = readTsv(APPS_TSV).concat(readTsv(ALLAPPS_TSV));
        var e = all.filter(function (x) { return x.slug === slug; })[0];
        if (e) return Promise.resolve(e);
        return inventory().then(function (list) {
            var a = list.filter(function (x) { return x.slug === slug; })[0];
            return a ? { slug: a.slug, label: a.label, target: a.appId, inv: true } : null;
        });
    }
    function openSlug(slug) {
        return findEntry(slug).then(function (e) {
            if (!e) throw new Error('No such app');
            if (e.shard) return request(vetro('/plugins/launcher/api/open?slug=' + encodeURIComponent(e.slug)), { method: 'POST', body: '{}' }).then(function (r) {
                if (r.status >= 300) throw new Error('Vetro did not open it (' + r.status + ')');
                return { ok: true, via: 'shard' };
            });
            var appId = e.target.replace(/^sys:/, '');
            if (!APP_ID_RE.test(appId)) throw new Error('Bad app id');
            var cmd = (e.killFirst && APP_ID_RE.test(e.killFirst) ? 'app_launcher -k ' + e.killFirst + '; ' : '') + 'app_launcher -s ' + appId;
            return exec(cmd, 15000).then(function () { return { ok: true, via: 'exec' }; }, function () {
                return request(vetro('/apps/launch'), { method: 'POST', body: { appId: appId, confirmed: true } }).then(function (r) {
                    if (r.status >= 300) throw new Error(((jsonOf(r) || {}).error) || ('Launch failed (' + r.status + ')'));
                    return { ok: true, via: 'vetro' };
                });
            });
        });
    }
    // Switching the input does not take the Home off the screen: the TV's viewer app is brought up afterwards, as Samsung's
    // Home does, and it shows whatever input is now selected (live TV or HDMI). Choosing the input already on also just shows it.
    var VIEWER = 'org.tizen.tv-viewer';
    function showViewer() {
        return exec('app_launcher -s ' + VIEWER, 15000).catch(function () {
            return request(vetro('/apps/launch'), { method: 'POST', body: { appId: VIEWER, confirmed: true } });
        });
    }
    function openSource(type) {
        return request(vetro('/inputs'), { timeout: 8000 }).then(function (r) {
            var cur = (jsonOf(r) || {}).currentSourceType;
            if (cur === type) return null;
            return request(vetro('/inputs'), { method: 'POST', body: { sourceType: type }, timeout: 15000 }).then(function (r2) {
                var d = jsonOf(r2) || {};
                if (r2.status >= 300 || d.ok === false) throw new Error(d.error || ('Input change failed (' + r2.status + ')'));
            });
        }).then(showViewer).then(function () { return { ok: true }; });
    }
    // The TV tile: the live TV input as Vetro lists it (the aerial, sourceType 0 when Vetro does not say).
    function openLive() {
        return request(vetro('/inputs'), { timeout: 8000 }).then(function (r) {
            var tv = ((jsonOf(r) || {}).items || []).filter(function (i) { return i && i.family === 'tv' && typeof i.sourceType === 'number'; })[0];
            return openSource(tv ? tv.sourceType : 0);
        });
    }
    function iconFor(slug, res) {
        return findEntry(slug).then(function (e) {
            if (!e) return null;
            var url = e.inv ? vetro('/apps/icon?appId=' + encodeURIComponent(e.target)) : vetro('/plugins/launcher/api/icon?slug=' + encodeURIComponent(e.slug));
            return request(url, { max: 1048576 }).then(function (r) {
                if (r.status !== 200 && e.inv !== true) return request(vetro('/apps/icon?appId=' + encodeURIComponent(e.target.replace(/^sys:/, ''))), { max: 1048576 });
                return r;
            });
        }).then(function (r) {
            if (r && r.status === 200) return send(res, 200, r.headers['content-type'] || 'image/png', r.body, { 'cache-control': 'private, max-age=600' });
            return findEntry(slug).then(function (e) { return e ? ownIcon(String(e.target || '').replace(/^sys:/, '')) : null; }).then(function (png) {
                if (!png) return send(res, 404, 'text/plain', 'no icon');
                send(res, 200, png[0] === 0xff ? 'image/jpeg' : 'image/png', png, { 'cache-control': 'private, max-age=600' });
            });
        }).catch(function () { send(res, 404, 'text/plain', 'no icon'); });
    }
    // An icon Vetro does not hand over: Vetro reads only the icon the TV registered, up to 256 KB, and some web apps register a
    // big 16:9 picture first (TizenTube: icon_16b9.png, 318 KB, before its square icon.png). The icons the app's config.xml
    // lists are read here instead, the square one first, and kept in share/lumen/icons.
    var ICONS_DIR = path.join(DATA, 'icons'), ownIcons = {};
    function pngSize(hex) {
        if (/^89504e470d0a1a0a/.test(hex) && hex.length >= 48) return { w: parseInt(hex.slice(32, 40), 16), h: parseInt(hex.slice(40, 48), 16) };
        return /^ffd8/.test(hex) ? { w: 0, h: 0 } : null;
    }
    function ownIcon(appId) {
        if (!APP_ID_RE.test(appId)) return Promise.resolve(null);
        if (ownIcons[appId] !== undefined) return Promise.resolve(ownIcons[appId]);
        var cached = path.join(ICONS_DIR, appId + '.img');
        try { return Promise.resolve(ownIcons[appId] = fs.readFileSync(cached)); } catch (x) { /* not read yet */ }
        return rawInventory().then(function (inv) {
            var row = inv.filter(function (a) { return a && a.appId === appId; })[0];
            if (!row) return null;
            var pkg = String(row.packageId || appId.split('.')[0]), reg = String(row.iconPath || '');
            if (!APP_ID_RE.test(pkg)) return null;
            if (!/^\/[A-Za-z0-9_.\/-]+$/.test(reg) || reg.split('/').indexOf('..') >= 0) reg = '';
            var list = 'for d in /opt/usr/globalapps/' + pkg + '/res/wgt /opt/usr/apps/' + pkg + '/res/wgt; do [ -f "$d/config.xml" ] || continue; ' +
                'for f in $(sed -n \'/<icon /{s/.*src="//;s/".*//;p;}\' "$d/config.xml"); do case "$f" in *..*|*[!-A-Za-z0-9_./]*) continue;; esac; echo "$d/$f"; done; done' +
                (reg ? '; echo ' + shq(reg) : '');
            var probe = '(' + list + ') | while read -r p; do [ -f "$p" ] && echo "F|$p|$(stat -c %s "$p")|$(head -c 24 "$p" | od -An -v -tx1 -w24 | tr -d \' \\n\')"; done; true';
            return exec(probe, 10000).then(function (r) {
                var best = null;
                String(r && r.stdout || '').split('\n').forEach(function (l) {
                    var f = l.trim().split('|');
                    if (f[0] !== 'F' || f.length < 4) return;
                    var size = parseInt(f[2], 10), dim = pngSize(f[3]);
                    if (!dim || !(size > 0) || size > 1048576) return;
                    // square first, then the smaller file
                    var score = (dim.w && dim.w === dim.h ? 0 : 1) * 1e8 + size;
                    if (!best || score < best.score) best = { path: f[1], score: score };
                });
                if (!best) return null;
                return exec('base64 ' + shq(best.path), 10000).then(function (r2) {
                    var img = Buffer.from(String(r2 && r2.stdout || '').replace(/\s+/g, ''), 'base64');
                    if (!pngSize(img.slice(0, 24).toString('hex'))) return null;
                    try { mkdirs(ICONS_DIR); fs.writeFileSync(cached, img); } catch (x) { /* kept in memory only */ }
                    return img;
                });
            });
        }).then(function (img) { ownIcons[appId] = img || null; return img; }, function () { return null; });
    }

    // --- Home Assistant ---

    function haGet(entity) {
        if (!cfg.ha.token || !cfg.ha.url) return Promise.resolve(null);
        return request(cfg.ha.url + '/api/states/' + entity, { headers: { authorization: 'Bearer ' + cfg.ha.token } }).then(function (r) {
            return r.status === 200 ? jsonOf(r) : null;
        }).catch(function () { return null; });
    }
    function haCall(domain, service, data) {
        // LUMEN_DRY=1 (the local preview) never changes anything in Home Assistant
        if (process.env.LUMEN_DRY === '1') { console.log('[dry] ' + domain + '.' + service + ' ' + JSON.stringify(data)); return Promise.resolve(true); }
        return request(cfg.ha.url + '/api/services/' + domain + '/' + service, { method: 'POST', body: data, headers: { authorization: 'Bearer ' + cfg.ha.token } }).then(function (r) {
            if (r.status >= 300) throw new Error('Home Assistant answered ' + r.status);
            return true;
        });
    }
    // Words the Home shows, in the TV's language when there is a list for it (the page sends ?lang=), else English.
    var WORDS = {
        en: { on: 'On', off: 'Off', onF: 'On', offF: 'Off', na: 'Unavailable', open: 'Open', closed: 'Closed', opening: 'Opening', closing: 'Closing',
            heat: 'Heat', cool: 'Cool', auto: 'Auto', dry: 'Dry', fan_only: 'Fan', now: 'Now', scene: 'Scene', script: 'Script', locked: 'Locked', unlocked: 'Unlocked', jammed: 'Jammed' },
        it: { on: 'Acceso', off: 'Spento', onF: 'Accesa', offF: 'Spenta', na: 'Non disponibile', open: 'Aperta', closed: 'Chiusa', opening: 'In apertura', closing: 'In chiusura',
            heat: 'Caldo', cool: 'Freddo', auto: 'Auto', dry: 'Deumidifica', fan_only: 'Ventola', now: 'Ora', scene: 'Scena', script: 'Script', locked: 'Chiusa', unlocked: 'Aperta', jammed: 'Bloccata' },
        es: { on: 'Encendido', off: 'Apagado', onF: 'Encendida', offF: 'Apagada', na: 'No disponible', open: 'Abierta', closed: 'Cerrada', opening: 'Abriendo', closing: 'Cerrando',
            heat: 'Calor', cool: 'Frío', auto: 'Auto', dry: 'Deshumidificar', fan_only: 'Ventilador', now: 'Ahora', scene: 'Escena', script: 'Script', locked: 'Cerrada', unlocked: 'Abierta', jammed: 'Atascada' },
        fr: { on: 'Allumé', off: 'Éteint', onF: 'Allumée', offF: 'Éteinte', na: 'Indisponible', open: 'Ouverte', closed: 'Fermée', opening: 'Ouverture', closing: 'Fermeture',
            heat: 'Chauffage', cool: 'Froid', auto: 'Auto', dry: 'Déshumidif.', fan_only: 'Ventilation', now: 'Maintenant', scene: 'Scène', script: 'Script', locked: 'Verrouillée', unlocked: 'Déverrouillée', jammed: 'Bloquée' },
        pt: { on: 'Ligado', off: 'Desligado', onF: 'Ligada', offF: 'Desligada', na: 'Indisponível', open: 'Aberta', closed: 'Fechada', opening: 'A abrir', closing: 'A fechar',
            heat: 'Aquecer', cool: 'Arrefecer', auto: 'Auto', dry: 'Desumidificar', fan_only: 'Ventilação', now: 'Agora', scene: 'Cena', script: 'Script', locked: 'Trancada', unlocked: 'Destrancada', jammed: 'Encravada' },
        de: { on: 'An', off: 'Aus', onF: 'An', offF: 'Aus', na: 'Nicht verfügbar', open: 'Offen', closed: 'Geschlossen', opening: 'Öffnet', closing: 'Schließt',
            heat: 'Heizen', cool: 'Kühlen', auto: 'Auto', dry: 'Entfeuchten', fan_only: 'Lüfter', now: 'Jetzt', scene: 'Szene', script: 'Skript', locked: 'Verriegelt', unlocked: 'Entriegelt', jammed: 'Blockiert' }
    };
    var W = WORDS.en, DEC = '.';
    function setLang(l) { l = String(l || '').slice(0, 2).toLowerCase(); W = WORDS[l] || WORDS.en; DEC = l === 'en' || !WORDS[l] ? '.' : ','; }
    function num(v) { var n = parseFloat(v); return isNaN(n) ? null : n; }
    function fmt(n, dec) { return n === null ? '' : n.toFixed(dec).replace('.', DEC); }

    function valueOf(st, line) {
        if (!st) return '—';
        var s = String(st.state);
        if (line && line.map && line.map[s] !== undefined) return line.map[s];
        if (s === 'unavailable' || s === 'unknown') return '—';
        var unit = st.attributes && st.attributes.unit_of_measurement || '';
        var n = num(s);
        if (n !== null && /^-?\d+(\.\d+)?$/.test(s)) {
            if (unit === 'W' && Math.abs(n) >= 1000) return fmt(n / 1000, 1) + ' kW';
            var dec = Math.abs(n) >= 100 || Math.round(n) === n ? 0 : 1;
            return fmt(n, dec) + (unit ? (unit === '%' || unit === '°C' ? '' : ' ') + unit : '');
        }
        if (s === 'on') return W.on;
        if (s === 'off') return W.off;
        return s;
    }

    function hvac(s) { return s === 'heat_cool' ? W.auto : (W[s] && /^(heat|cool|auto|dry|fan_only|off)$/.test(s) ? W[s] : ''); }
    function card(def, st) {
        var id = def.entity, domain = id.split('.')[0];
        var c = { entity: id, domain: domain, name: def.name || (st && st.attributes && st.attributes.friendly_name) || id, on: false, value: '—', sub: '', pct: null, adjustable: false, choosable: true, state: st ? st.state : 'unavailable' };
        if (!st || st.state === 'unavailable') { c.value = W.na; c.choosable = false; return c; }
        var a = st.attributes || {};
        if (domain === 'light') {
            c.on = st.state === 'on';
            var modes = a.supported_color_modes || [];
            c.adjustable = modes.length > 0 && !(modes.length === 1 && modes[0] === 'onoff');
            c.pct = c.on && typeof a.brightness === 'number' ? Math.round(a.brightness / 2.55) : (c.on ? 100 : 0);
            c.value = c.on ? (c.adjustable ? c.pct + '%' : W.onF) : W.offF;
        } else if (domain === 'cover') {
            var pos = typeof a.current_position === 'number' ? a.current_position : null;
            c.on = st.state !== 'closed';
            c.adjustable = pos !== null;
            c.pct = pos;
            var word = /^(open|closed|opening|closing)$/.test(st.state) ? W[st.state] : st.state;
            c.value = pos !== null && st.state !== 'closed' ? word + ' (' + pos + '%)' : word;
        } else if (domain === 'climate') {
            c.on = st.state !== 'off';
            c.adjustable = typeof a.temperature === 'number';
            c.choosable = false;
            c.value = (typeof a.temperature === 'number' ? fmt(a.temperature, 1) + '°' : '') + (hvac(st.state) ? ' · ' + hvac(st.state) : '');
            if (typeof a.current_temperature === 'number') c.sub = W.now + ' ' + fmt(a.current_temperature, 1) + '°';
        } else if (domain === 'switch' || domain === 'input_boolean' || domain === 'fan') {
            c.on = st.state === 'on';
            c.value = c.on ? W.on : W.off;
            if (domain === 'fan' && typeof a.percentage === 'number') { c.adjustable = true; c.pct = a.percentage; if (c.on) c.value = a.percentage + '%'; }
        } else if (domain === 'scene' || domain === 'script') {
            c.value = domain === 'scene' ? W.scene : W.script;
        } else if (domain === 'lock') {
            c.on = st.state === 'unlocked';
            c.choosable = false;
            c.value = /^(locked|unlocked|jammed)$/.test(st.state) ? W[st.state] : st.state;
        } else {
            c.choosable = false;
            c.on = st.state === 'on';
            c.value = valueOf(st, null);
        }
        return c;
    }

    // --- the weather from Open-Meteo ---
    // WMO weather codes to the conditions Home Assistant uses, so both sources draw the same icons and words.
    function wmo(code, day) {
        if (code === 0 || code === 1) return day ? 'sunny' : 'clear-night';
        if (code === 2) return 'partlycloudy';
        if (code === 3) return 'cloudy';
        if (code === 45 || code === 48) return 'fog';
        if (code >= 51 && code <= 67) return code === 65 || code === 67 ? 'pouring' : 'rainy';
        if (code >= 71 && code <= 77) return 'snowy';
        if (code >= 80 && code <= 82) return code === 82 ? 'pouring' : 'rainy';
        if (code === 85 || code === 86) return 'snowy';
        if (code >= 95) return code === 95 ? 'lightning' : 'lightning-rainy';
        return 'cloudy';
    }
    var wxCache = null, wxAt = 0, wxKey = '', wxPending = null;
    function netWeather() {
        var w = cfg.weather;
        if (w.lat === null || w.lon === null) return Promise.resolve(null);
        var key = w.lat + ',' + w.lon + ',' + w.unit;
        if (wxCache && wxKey === key && Date.now() - wxAt < 900000) return Promise.resolve(wxCache);
        if (wxPending) return wxPending;
        var url = METEO + '/v1/forecast?latitude=' + w.lat + '&longitude=' + w.lon +
            '&current=temperature_2m,weather_code,is_day&timezone=auto' + (w.unit === 'f' ? '&temperature_unit=fahrenheit' : '');
        wxPending = always(request(url, { timeout: 10000, max: 65536 }).then(function (r) {
            var d = r.status === 200 ? jsonOf(r) : null, cur = d && d.current;
            if (!cur || typeof cur.temperature_2m !== 'number') throw new Error('Open-Meteo answered ' + r.status);
            wxCache = { condition: wmo(cur.weather_code, cur.is_day === 1), temp: cur.temperature_2m, unit: w.unit === 'f' ? '°F' : '°C', city: w.city, credit: 'Open-Meteo' };
            wxAt = Date.now(); wxKey = key;
            return wxCache;
        }).catch(function () { return wxKey === key ? wxCache : null; }), function () { wxPending = null; });
        return wxPending;
    }
    function geocode(q, lang) {
        var url = GEO + '/v1/search?count=6&format=json&language=' + encodeURIComponent(lang) + '&name=' + encodeURIComponent(q);
        return request(url, { timeout: 10000, max: 262144 }).then(function (r) {
            var d = r.status === 200 ? jsonOf(r) : null;
            return ((d && d.results) || []).map(function (x) {
                return { name: x.name, region: [x.admin1, x.country].filter(Boolean).join(', '), lat: x.latitude, lon: x.longitude };
            });
        });
    }

    function haState() {
        if (haCache && Date.now() - haAt < 8000) return Promise.resolve(haCache);
        if (haPending) return haPending;
        var ids = [];
        if (cfg.weather.source === 'ha' && cfg.weather.entity) ids.push(cfg.weather.entity);
        cfg.info.forEach(function (l) { ids.push(l.entity); });
        cfg.cards.forEach(function (c) { ids.push(c.entity); });
        var unique = ids.filter(function (x, i) { return ids.indexOf(x) === i; }), map = {};
        var net = cfg.weather.source === 'internet' ? netWeather() : Promise.resolve(null);
        haPending = Promise.all(unique.map(function (id) { return haGet(id).then(function (s) { map[id] = s; }); }).concat([net])).then(function (all) {
            var w = cfg.weather.source === 'ha' && cfg.weather.entity ? map[cfg.weather.entity] : null, wa = w && w.attributes || {};
            var out = {
                configured: !!cfg.ha.token,
                weather: cfg.weather.source === 'internet' ? all[all.length - 1] :
                    (w && w.state !== 'unavailable' ? { condition: w.state, temp: typeof wa.temperature === 'number' ? wa.temperature : null, unit: wa.temperature_unit || '°C', city: cfg.weather.city } : null),
                info: cfg.info.map(function (l) { return { icon: l.icon, label: l.label || (map[l.entity] && map[l.entity].attributes.friendly_name) || l.entity, value: valueOf(map[l.entity], l) }; }),
                cards: cfg.cards.map(function (c) { return card(c, map[c.entity]); })
            };
            haCache = out; haAt = Date.now();
            return out;
        });
        haPending = always(haPending, function () { haPending = null; });
        return haPending;
    }

    function haAct(entity, op) {
        var def = cfg.cards.filter(function (c) { return c.entity === entity; })[0];
        if (!def) return Promise.reject(new Error('Not a card on Home'));
        return haGet(entity).then(function (st) {
            if (!st) throw new Error('Entity unavailable');
            var c = card(def, st), d = c.domain, a = st.attributes || {}, data = { entity_id: entity };
            haCache = null;
            if (op === 'toggle') {
                if (!c.choosable) throw new Error('Nothing to switch');
                if (d === 'scene' || d === 'script') return haCall(d, 'turn_on', data);
                if (d === 'cover') return haCall('cover', 'toggle', data);
                return haCall(d === 'input_boolean' ? 'input_boolean' : d, 'toggle', data);
            }
            var up = op === 'up';
            if (op !== 'up' && op !== 'down') throw new Error('Unknown action');
            if (d === 'light') { data.brightness_step_pct = up ? 10 : -10; return haCall('light', 'turn_on', data); }
            if (d === 'cover' && typeof a.current_position === 'number') { data.position = Math.max(0, Math.min(100, a.current_position + (up ? 10 : -10))); return haCall('cover', 'set_cover_position', data); }
            if (d === 'climate' && typeof a.temperature === 'number') {
                var step = a.target_temp_step || 0.5;
                data.temperature = Math.round((a.temperature + (up ? step : -step)) * 10) / 10;
                if (typeof a.max_temp === 'number') data.temperature = Math.min(a.max_temp, data.temperature);
                if (typeof a.min_temp === 'number') data.temperature = Math.max(a.min_temp, data.temperature);
                return haCall('climate', 'set_temperature', data);
            }
            if (d === 'fan') { data.percentage_step = 10; return haCall('fan', up ? 'increase_speed' : 'decrease_speed', data); }
            throw new Error('Cannot adjust this one');
        });
    }

    // --- wallpapers ---

    function wallFile(slot) {
        var own = path.join(WALLS, 'own-' + slot + '.jpg'), set = path.join(WALLS, cfg.wallpaper.set + '-' + slot + '.jpg');
        if (cfg.wallpaper.set === 'none') return null;
        if (fs.existsSync(own)) return own;          // an uploaded picture wins over the set, for its slot
        if (fs.existsSync(set)) return set;
        return null;
    }
    function wallVersions() {
        var v = {};
        SLOTS.forEach(function (s) { var f = wallFile(s); if (f) { try { v[s] = Math.round(fs.statSync(f).mtime.getTime() / 1000); } catch (e) { /* none */ } } });
        return v;
    }
    function ownWalls() { return SLOTS.filter(function (s) { return fs.existsSync(path.join(WALLS, 'own-' + s + '.jpg')); }); }
    function downloadSet(name) {
        var set = WALL_SETS[name];
        if (!set) return Promise.reject(new Error('Unknown set'));
        if (wallJob) return wallJob;
        mkdirs(WALLS);
        wallJob = SLOTS.reduce(function (p, slot) {
            return p.then(function () {
                var rel = set.files[slot][0], want = set.files[slot][1];
                return request(set.base + rel, { timeout: 30000, max: 8388608 }).then(function (img) {
                    if (img.status !== 200) throw new Error(rel + ': ' + img.status);
                    if (crypto.createHash('sha256').update(img.body).digest('hex') !== want) throw new Error(rel + ': checksum does not match');
                    fs.writeFileSync(path.join(WALLS, name + '-' + slot + '.jpg'), img.body);
                });
            });
        }, Promise.resolve()).then(function () { return { ok: true }; });
        wallJob = always(wallJob, function () { wallJob = null; });
        return wallJob;
    }
    function saveUpload(slot, b64) {
        if (SLOTS.indexOf(slot) < 0) throw new Error('Unknown slot');
        mkdirs(WALLS);
        var f = path.join(WALLS, 'own-' + slot + '.jpg');
        if (!b64) { try { fs.unlinkSync(f); } catch (e) { /* none */ } return; }
        var jpg = buf(String(b64).replace(/^data:image\/jpeg;base64,/, ''), 'base64');
        if (jpg.length < 4 || jpg[0] !== 0xff || jpg[1] !== 0xd8) throw new Error('Not a JPEG');
        fs.writeFileSync(f, jpg);
    }

    // --- the Home page server ---

    function pageState() {
        return Promise.all([cfg.rows.apps ? homeRow() : Promise.resolve({ apps: [] }), cfg.rows.inputs ? inputs() : Promise.resolve({ items: [], current: null })]).then(function (r) {
            var hidden = cfg.hidden || [];
            return {
                build: BUILD, labels: cfg.labels, style: cfg.style, rows: cfg.rows, darkening: cfg.darkening, idleMinutes: cfg.idleMinutes,
                wallpaper: { drift: cfg.wallpaper.drift, crossfade: cfg.wallpaper.crossfade, versions: wallVersions() },
                apps: r[0].apps.filter(shownIn(hidden)), appsFrom: r[0].from || null,
                appsShown: r[0].apps.filter(function (a) { return !a.special && shownIn(hidden)(a); }).length, appsTotal: r[0].apps.filter(function (a) { return !a.special; }).length,
                inputs: r[1].items, currentSource: r[1].current, haCards: cfg.rows.ha && cfg.cards.length > 0
            };
        });
    }

    function handle(req, res) {
        var url = req.url.split('?')[0], m;
        if (!fromThisTv(req)) { res.writeHead(403); return res.end(); }
        recent.push(new Date().toISOString().slice(11, 19) + ' ' + req.method + ' ' + req.url.slice(0, 60) + ' o=' + (req.headers.origin || '-'));
        if (recent.length > 12) recent.shift();
        // The TV app asks for /api/ping from its own (local file) page: answered to any origin, with CORS, and noted for status().
        if (url === '/api/ping') {
            lastPing = { at: new Date().toISOString(), origin: req.headers.origin || null, ua: String(req.headers['user-agent'] || '').slice(0, 120) };
            if (req.method === 'OPTIONS') return send(res, 204, 'text/plain', '', { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET' });
            return send(res, 200, 'application/json', '{"ok":true}', { 'access-control-allow-origin': '*' });
        }
        // The page is opened by the TV app only; a browser page elsewhere has no business here.
        if (!originAllowed(req.headers.origin)) return json(res, { error: 'origin' }, 403);
        if (req.method === 'GET' && (url === '/' || url === '/index.html')) return fs.readFile(file('home.html'), function (e, d) { e ? send(res, 500, 'text/plain', 'missing') : send(res, 200, 'text/html; charset=utf-8', d); });
        if (req.method === 'GET' && (url === '/home.js' || url === '/home.css')) return fs.readFile(file(url.slice(1)), function (e, d) { e ? send(res, 404, 'text/plain', '') : send(res, 200, url === '/home.js' ? 'application/javascript; charset=utf-8' : 'text/css; charset=utf-8', d); });
        if (req.method === 'GET' && url === '/fonts.css') return fs.readFile(file('fonts.css'), function (e, d) { e ? send(res, 404, 'text/plain', '') : send(res, 200, 'text/css', d, { 'cache-control': 'max-age=86400' }); });
        if (req.method === 'GET' && url === '/api/state') return pageState().then(function (d) { json(res, d); }, function (e) { json(res, { error: e.message }, 503); });
        if (req.method === 'GET' && url === '/api/allapps') return allAppsForPage().then(function (d) { json(res, { apps: d }); }, function (e) { json(res, { error: e.message }, 503); });
        var lm = /[?&]lang=([A-Za-z-]{2,10})/.exec(req.url);
        if (lm) { var was = W; setLang(lm[1]); if (W !== was) haCache = null; }
        if (req.method === 'GET' && url === '/api/ha') return haState().then(function (d) { json(res, d); }, function (e) { json(res, { error: e.message }, 503); });
        if (req.method === 'GET' && (m = /^\/api\/icon\/([A-Za-z0-9_.-]{1,64})$/.exec(url))) return iconFor(m[1], res);
        if (req.method === 'GET' && (m = /^\/wall\/(morning|afternoon|evening|night)$/.exec(url))) {
            var f = wallFile(m[1]);
            if (!f) return send(res, 404, 'text/plain', '');
            return fs.readFile(f, function (e, d) { e ? send(res, 404, 'text/plain', '') : send(res, 200, 'image/jpeg', d, { 'cache-control': 'max-age=31536000' }); });
        }
        if (req.method === 'POST' && url === '/api/open') return readJson(req, 4096, function (e, p) {
            if (e) return json(res, { error: e.message }, 400);
            var job = typeof p.sourceType === 'number' ? openSource(p.sourceType) : p.slug === LIVE_SLUG ? openLive() :
                (SLUG_RE.test(p.slug || '') ? openSlug(p.slug) : Promise.reject(new Error('Nothing to open')));
            job.then(function (d) { json(res, d); }, function (x) { json(res, { ok: false, error: x.message }, 409); });
        });
        if (req.method === 'GET' && url === '/api/settings') return json(res, tvSettings());
        if (req.method === 'POST' && url === '/api/settings') return readJson(req, 4096, function (e, p) {
            if (e) return json(res, { error: e.message }, 400);
            req.setTimeout(240000);
            setTvSettings(p || {}).then(function (d) { json(res, d); }, function (x) { json(res, { ok: false, error: x.message }, 409); });
        });
        if (req.method === 'POST' && url === '/api/row') return readJson(req, 16384, function (e, p) {
            if (e) return json(res, { error: e.message }, 400);
            editRow(p || {}).then(function (d) { json(res, d); }, function (x) { json(res, { ok: false, error: x.message }, 409); });
        });
        if (req.method === 'POST' && url === '/api/uninstall') return readJson(req, 4096, function (e, p) {
            if (e) return json(res, { error: e.message }, 400);
            if (!SLUG_RE.test((p && p.slug) || '')) return json(res, { ok: false, error: 'No app' }, 400);
            req.setTimeout(240000);   // removing a package can take a minute or more
            uninstall(p.slug).then(function (d) { json(res, d); }, function (x) { json(res, { ok: false, error: x.message }, 409); });
        });
        if (req.method === 'GET' && url === '/api/audio') return audioState(/[?&]fresh=1/.test(req.url)).then(function (d) { json(res, d); }, function (e) { json(res, { error: e.message }, 503); });
        if (req.method === 'POST' && url === '/api/audio') return readJson(req, 1024, function (e, p) {
            if (e) return json(res, { error: e.message }, 400);
            req.setTimeout(60000);
            setAudio(p && p.id).then(function (d) { json(res, d); }, function (x) { json(res, { ok: false, error: x.message }, 409); });
        });
        if (req.method === 'POST' && url === '/api/ha/act') return readJson(req, 4096, function (e, p) {
            if (e) return json(res, { error: e.message }, 400);
            haAct(p.entity, p.op).then(function () { return haState(); }).then(function (d) { json(res, d); }, function (x) { json(res, { ok: false, error: x.message }, 409); });
        });
        json(res, { error: 'not found' }, 404);
    }

    function startServer() {
        if (server) return;
        server = http.createServer(function (req, res) {
            try { handle(req, res); } catch (e) { lastError = e.message; try { json(res, { error: 'internal' }, 500); } catch (x) { /* gone */ } }
        });
        server.on('error', function (e) { lastError = 'Server: ' + e.message; listening = false; });
        server.listen(cfg.port, process.env.LUMEN_BIND || DEFAULTS.bind, function () { listening = true; lastError = null; });
    }
    function stopServer() {
        if (!server) return;
        try { server.close(); } catch (e) { /* closed */ }
        server = null; listening = false;
    }

    // --- inside Vetro: the settings page and its routes ---

    function publicConfig() {
        var c = clone(cfg);
        c.ha.hasToken = !!cfg.ha.token;
        delete c.ha.token;
        return c;
    }
    function entities() {
        if (!cfg.ha.token) return Promise.resolve([]);
        return request(cfg.ha.url + '/api/states', { headers: { authorization: 'Bearer ' + cfg.ha.token }, timeout: 15000, max: 33554432 }).then(function (r) {
            var list = r.status === 200 ? jsonOf(r) || [] : [];
            return list.map(function (s) { var a = s.attributes || {}; return { id: s.entity_id, name: a.friendly_name || '', state: valueOf(s, null), raw: String(s.state).slice(0, 40), unit: a.unit_of_measurement || '' }; })
                .sort(function (a, b) { return a.id < b.id ? -1 : 1; });
        });
    }

    return {
        start: function () { cfg = merge(DEFAULTS, safeConfig()); startServer(); },
        stop: function () { stopServer(); },
        status: function () { return { port: cfg.port, listening: listening, error: lastError, lastPing: lastPing, recent: recent, ha: !!cfg.ha.token, wallpaper: cfg.wallpaper.set }; },
        route: function (req, res, sub) {
            if (sub === 'ui' && req.method === 'GET') { fs.readFile(file('ui.html'), function (e, d) { e ? send(res, 500, 'text/plain', 'missing') : send(res, 200, 'text/html; charset=utf-8', d); }); return true; }
            if (sub === 'config' && req.method === 'GET') { json(res, { config: publicConfig(), status: { listening: listening, error: lastError, walls: wallVersions(), own: ownWalls() } }); return true; }
            if (sub === 'config' && req.method === 'POST') {
                readJson(req, 65536, function (e, p) {
                    if (e) return json(res, { ok: false, error: e.message }, 400);
                    var portWas = cfg.port;
                    try { save(cleanConfig(p, cfg)); } catch (x) { return json(res, { ok: false, error: x.message }, 500); }
                    haCache = null; wxCache = null;
                    if (cfg.port !== portWas) { stopServer(); startServer(); }
                    json(res, { ok: true, config: publicConfig() });
                });
                return true;
            }
            if (sub === 'entities' && req.method === 'GET') { entities().then(function (d) { json(res, { entities: d }); }, function (e) { json(res, { entities: [], error: e.message }); }); return true; }
            // Try an address and a token (or the saved one) before keeping them.
            if (sub === 'test' && req.method === 'POST') {
                readJson(req, 4096, function (e, p) {
                    if (e) return json(res, { ok: false, error: e.message }, 400);
                    var url = str(p.url, 200).replace(/\/+$/, '') || cfg.ha.url, tok = (typeof p.token === 'string' && p.token.trim()) || cfg.ha.token;
                    if (!/^https?:\/\/[A-Za-z0-9.:\[\]-]+(\/.*)?$/.test(url)) return json(res, { ok: false, error: 'Not a valid address' });
                    if (!tok) return json(res, { ok: false, error: 'A token is needed' });
                    request(url + '/api/config', { headers: { authorization: 'Bearer ' + tok }, timeout: 8000 }).then(function (r) {
                        if (r.status === 401) return json(res, { ok: false, error: 'Home Assistant refused the token' });
                        if (r.status !== 200) return json(res, { ok: false, error: 'Home Assistant answered ' + r.status });
                        var d = jsonOf(r) || {};
                        json(res, { ok: true, name: d.location_name || 'Home Assistant', version: d.version || '' });
                    }, function (x) { json(res, { ok: false, error: 'Cannot reach it: ' + x.message }); });
                });
                return true;
            }
            // How lines would read on the TV, for the preview on the settings page.
            if (sub === 'values' && req.method === 'POST') {
                readJson(req, 16384, function (e, p) {
                    if (e) return json(res, { ok: false, error: e.message }, 400);
                    var lines = (Array.isArray(p.lines) ? p.lines : []).slice(0, 4).filter(function (l) { return l && ENTITY_RE.test(l.entity || ''); });
                    Promise.all(lines.map(function (l) { return haGet(l.entity).then(function (st) { return valueOf(st, l); }); }))
                        .then(function (v) { json(res, { values: v }); }, function (x) { json(res, { values: [], error: x.message }); });
                });
                return true;
            }
            if (sub === 'icon' && req.method === 'GET') {
                var is = /[?&]slug=([A-Za-z0-9_.-]{1,64})/.exec(req.url);
                if (!is) { send(res, 404, 'text/plain', ''); return true; }
                iconFor(is[1], res);
                return true;
            }
            if (sub === 'geocode' && req.method === 'GET') {
                var gq = /[?&]q=([^&]{1,120})/.exec(req.url), gl = /[?&]lang=([a-z]{2})/.exec(req.url), q = '';
                try { q = gq ? decodeURIComponent(gq[1].replace(/\+/g, ' ')).trim() : ''; } catch (x) { q = ''; }
                if (q.length < 2) { json(res, { results: [] }); return true; }
                geocode(q, gl ? gl[1] : 'en').then(function (d) { json(res, { results: d }); }, function (x) { json(res, { results: [], error: x.message }); });
                return true;
            }
            if (sub === 'weather' && req.method === 'GET') {
                setLang('en'); haCache = null;
                haState().then(function (d) { json(res, { weather: d.weather }); }, function (x) { json(res, { weather: null, error: x.message }); });
                return true;
            }
            if (sub === 'apps' && req.method === 'GET') { appRow().then(function (d) { json(res, d); }, function (e) { json(res, { apps: [], error: e.message }); }); return true; }
            if (sub === 'wallset' && req.method === 'POST') {
                readJson(req, 4096, function (e, p) {
                    if (e) return json(res, { ok: false, error: e.message }, 400);
                    var name = p && p.set;
                    var next = cleanConfig({ wallpaper: { set: name } }, cfg);
                    save(next);
                    if (!WALL_SETS[name]) return json(res, { ok: true, walls: wallVersions(), own: ownWalls() });
                    downloadSet(name).then(function () { json(res, { ok: true, walls: wallVersions(), own: ownWalls() }); }, function (x) { json(res, { ok: false, error: x.message }, 502); });
                });
                return true;
            }
            if (sub === 'wall' && req.method === 'GET') {
                var ws = /[?&]slot=(morning|afternoon|evening|night)/.exec(req.url), wf = ws && wallFile(ws[1]);
                if (!wf) { send(res, 404, 'text/plain', ''); return true; }
                fs.readFile(wf, function (e, d) { e ? send(res, 404, 'text/plain', '') : send(res, 200, 'image/jpeg', d, { 'cache-control': 'private, max-age=60' }); });
                return true;
            }
            if (sub === 'upload' && req.method === 'POST') {
                readJson(req, 12582912, function (e, p) {
                    if (e) return json(res, { ok: false, error: e.message }, 400);
                    try { saveUpload(p.slot, p.data); } catch (x) { return json(res, { ok: false, error: x.message }, 400); }
                    json(res, { ok: true, walls: wallVersions(), own: ownWalls() });
                });
                return true;
            }
            return false;
        }
    };
};

module.exports.cleanConfig = cleanConfig;
module.exports.DEFAULTS = DEFAULTS;
module.exports.originAllowed = originAllowed;
module.exports.isOwnAddress = isOwnAddress;
module.exports.removableIn = removableIn;
module.exports.WALL_SETS = WALL_SETS;
