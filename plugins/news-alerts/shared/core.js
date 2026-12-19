'use strict';
// =============================================================================
// shared/core.js - the reusable core of a Vetro "alerts" Shard.
//
// WHAT THIS IS
//   Every notification Shard needs the same plumbing: an HTTP client for the
//   public sources, the sender that posts to the Notification Center (with the
//   4-per-minute rate limit, the bounded queue and the retry rules), a set of
//   small text/JSON helpers and a per-module scheduler. This file bundles all
//   of that into one factory, deliberately plain ES5 so it runs on the old
//   Node (4.4) the TVs ship with, and with NO dependency on any one Shard.
//
//   It never draws on the TV and never calls webapis: its only output is the
//   Notification Center endpoints on 127.0.0.1:8099 (notify + dismiss).
//
// HOW TO COPY IT INTO ANOTHER SHARD
//   1. Copy this file into the Shard (for example shared/core.js) and require
//      it once, injecting only the pieces that are the Shard's own:
//
//        var core = require('./shared/core')({
//          // name -> poll(manual); the scheduler dispatches by module name
//          pollers: {
//            sport:   function (manual) { pollSport(); },
//            weather: function (manual) { pollWeather(!!manual); },
//            news:    function (manual) { pollNews(!!manual); },
//            civ:     function (manual) { pollCiv(!!manual); }
//          },
//          all: ['sport', 'weather', 'news', 'civ'],   // order of poll('all')
//          isEnabled: function (name) { /* false = module off */ },
//          status: statusObject,     // core writes status[name].next into it
//          dir: __dirname,           // for sendFile() (the Shard's own folder)
//          source: 'tv-alerts'       // optional: hub emitter label (default)
//        });
//
//   2. Use the returned functions - core.banner, core.getJson, core.clean,
//      core.schedule, ... - and keep the module-specific code in your Shard.
//   3. Call core.start() / core.stop() from your own start/stop so the banner
//      queue, the scheduler timers and the hub-capability refresh are owned
//      correctly (start/stop also reset `running`/`stopped`).
//
// WHAT STAYS IN THE SHARD (by design)
//   The Shard owns the meaning of its own data: the config schema (cfg()),
//   the module pollers (pollSport/pollWeather/pollNews/pollCiv), the words
//   (TXT/E), the scene builders and the routes that expose them. core.js is
//   generic transport + helpers, never the subject matter.
// =============================================================================

module.exports = function createCore(host) {
    host = host || {};
    var fs = require('fs');
    var path = require('path');
    var http = require('http');
    var https = require('https');

    // ---- constants ------------------------------------------------------------------------------------------------------------
    var NOTIFY = '/plugins/notification-center/api/notify';
    var DISMISS = '/plugins/notification-center/api/dismiss';
    var MAX_BODY = 32768, MAX_HTTP = 5000000, MAX_LOG = 60;
    var SCENE_HOLD = 12;           // fallback scene hold when the scene does not say its own
    var BANNER_MAX_MIN = 4, BANNER_GAP = 1000, BANNER_QUEUE_MAX = 12;
    var NC_WAIT = 30000, NC_RETRY_MAX = 300000, NC_RETRIES = 3;  // base wait 30s, max backoff 5 min, at most 3 retries
    var SOURCE = host.source || 'tv-alerts';

    // ---- state ----------------------------------------------------------------------------------------------------------------
    var running = false, stopped = false;
    var timers = {}, busy = {}, busyAt = {};
    var log = [];
    var providerHealth = {};       // host -> { okAt, failAt, fails, last }
    var HEALTH_HOSTS = host.healthHosts || {
        'site.api.espn.com': 'espn',
        'api.open-meteo.com': 'open-meteo',
        'geocoding-api.open-meteo.com': 'open-meteo',
        'api.ipma.pt': 'civ', 'prociv.gov.pt': 'civ',
        'api.fogos.pt': 'civ', 'alertaportugal.pt': 'civ'
    };
    var allowedSounds = null, soundTimer = null;
    var allowedModes = host.modes || ['banner', 'full', 'overlay'];   // grown from the hub's enums.mode
    var tickerMax = 0;             // NC 0.35+ (longticker): characters a ticker takes; 0 = 200 like the rest
    var hasImage2 = false;         // NC 0.29+: hub offers image2 field for away logo
    var hasHighlight = false;      // NC 0.30+: hub offers highlight field for scoring team logo
    var hasSourceTime = false;     // NC 0.30.21+: hub shows when the source published it
    var hasSymbol = false;         // NC 0.34+: image may be a built-in drawing, 'symbol:<name>'
    var hasIntro = false;
    var ownSymbols = {};           // symbols the owner of this TV uploaded to the Notification Center
    var hasScene = false;          // NC 0.31+: hub accepts a JSON scene and draws it
    var hasDismiss = false;        // NC 0.31+: POST dismiss can take a scene off the screen
    var sceneDismiss = {};         // replace key -> timer, so a newer event cancels the old removal
    var sendTimes = [], bannerQueue = [], bannerTimer = null;
    var sentSpacing = 0, sentHigh = false;   // spacing (ms) and priority of the last banner actually sent
    var lastSent = null;           // last notification the hub accepted, for the panel preview
    var lastNotify = null;         // last hub answer to a notify POST, accepted or not, for the panel
    var status = host.status || {};

    // ---- small helpers --------------------------------------------------------------------------------------------------------
    function clamp(v, lo, hi, def) { var n = parseInt(v, 10); if (!(n >= lo)) { return def; } return n > hi ? hi : n; }
    // '' means "use the Notification Center default", never a hardcoded mode.
    function normMode(v, def) { return v === '' ? '' : (allowedModes.indexOf(v) >= 0 ? v : def); }
    function clean(s, max) { return String(s == null ? '' : s).replace(/[\x00-\x1f]/g, ' ').slice(0, max); }
    // Cut at a word boundary and add an ellipsis: never longer than `max`, never inside a word and
    // never between the two halves of an emoji. For text that has to fit whole on the screen.
    function cutWord(s, max) {
        var str = String(s == null ? '' : s), cut, sp;
        if (str.length <= max) { return str; }
        cut = str.slice(0, max > 1 ? max - 1 : 0);
        if (cut && /[\uD800-\uDBFF]/.test(cut.charAt(cut.length - 1))) { cut = cut.slice(0, -1); }
        sp = cut.lastIndexOf(' ');
        if (sp > 0) { cut = cut.slice(0, sp); }
        return cut + '\u2026';
    }
    function byId(list, id) { var i; for (i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } } return null; }
    function dec(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
    // Feeds escape apostrophes as &#039; and friends. Decode every numeric entity plus the usual named
    // ones, otherwise the TV shows the raw code. &amp; goes last so "&amp;lt;" cannot become "<".
    function decodeEnt(s) {
        function num(n, base) {
            var c = parseInt(n, base);
            if (!(c > 0) || c > 0x10FFFF) { return null; }
            if (c > 0xFFFF) {
                c -= 0x10000;
                return String.fromCharCode(0xD800 + (c >> 10), 0xDC00 + (c & 0x3FF));
            }
            return String.fromCharCode(c);
        }
        return String(s == null ? '' : s)
            .replace(/&#(\d{1,7});/g, function (a, n) { var r = num(n, 10); return r === null ? a : r; })
            .replace(/&#x([0-9a-f]{1,6});/gi, function (a, n) { var r = num(n, 16); return r === null ? a : r; })
            .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
            .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
            .replace(/&hellip;/g, '\u2026').replace(/&mdash;/g, '\u2014').replace(/&ndash;/g, '\u2013')
            .replace(/&lsquo;/g, '\u2018').replace(/&rsquo;/g, '\u2019')
            .replace(/&ldquo;/g, '\u201C').replace(/&rdquo;/g, '\u201D')
            .replace(/&euro;/g, '\u20AC').replace(/&pound;/g, '\u00A3').replace(/&deg;/g, '\u00B0')
            .replace(/&amp;/g, '&');
    }
    // A feed may wrap the text in CDATA, or send the CDATA wrapper itself escaped (&lt;![CDATA[ ... ]]&gt;, as
    // the CM feed does). The wrapper comes off first; after the entities are decoded an escaped wrapper shows
    // up as a real one, so it is taken off once more (and any tag it carried), then the spaces are trimmed.
    function stripTags(s) {
        var t = decodeEnt(String(s == null ? '' : s).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
            .replace(/<[^>]+>/g, ' '));
        if (t.indexOf('<![CDATA[') >= 0) { t = t.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' '); }
        return t.replace(/\s+/g, ' ').trim();
    }
    // A saved boolean on/off sound is migrated to a name: on -> 'soft' (the hub's quiet default), off -> ''.
    function normSound(v) {
        if (v === true) { return 'soft'; }
        if (v === false || v == null) { return ''; }
        return String(v);
    }
    function sendJson(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
    // Public endpoints (widgets / a mini-site): allow cross-origin reads and never include secrets.
    function sendPublicJson(res, code, obj) {
        res.writeHead(code, {
            'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
            'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS'
        });
        res.end(JSON.stringify(obj));
    }
    function readBody(req, cb) {
        var s = '';
        req.on('data', function (d) { s += d; if (s.length > MAX_BODY) { req.destroy(); } });
        req.on('end', function () { cb(s); });
    }
    function addLog(mod, kind, text) {
        log.unshift({ at: Date.now(), mod: mod, kind: kind, text: clean(text, 200) });
        if (log.length > MAX_LOG) { log.pop(); }
    }
    // Only write to the store when the content actually changed. Key order must not count as a
    // change, so compare values recursively instead of comparing JSON strings.
    function sameValue(a, b) {
        var ka, kb, i;
        if (a === b) { return true; }
        if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') { return false; }
        if (Array.isArray(a) !== Array.isArray(b)) { return false; }
        ka = Object.keys(a); kb = Object.keys(b);
        if (ka.length !== kb.length) { return false; }
        for (i = 0; i < ka.length; i++) {
            if (!Object.prototype.hasOwnProperty.call(b, ka[i]) || !sameValue(a[ka[i]], b[ka[i]])) { return false; }
        }
        return true;
    }
    function configChanged(store, key, newValue) { return !sameValue(store[key], newValue); }
    function withoutAt(v) {
        var o = {}, k;
        for (k in v) { if (k !== 'at' && v.hasOwnProperty(k)) { o[k] = v[k]; } }
        return o;
    }

    // ---- HTTP -----------------------------------------------------------------------------------------------------------------
    function noteHealth(hostName, ok, err) {
        var h = String(hostName || ''), name = HEALTH_HOSTS[h];
        if (!name && /news\.google|rtp\.pt|publico\.pt|observador\.pt|record\.pt|maisfutebol\.pt|cmjornal\.pt|bbc\.|cnn\.|sky\.|nytimes\.|wsj\.|apnews\.|reuters\./.test(h)) { name = 'rss'; }
        if (!name) { return; }
        var p = providerHealth[name] || (providerHealth[name] = { okAt: 0, failAt: 0, fails: 0, last: '' });
        if (ok) { p.okAt = Date.now(); p.fails = 0; p.last = 'ok'; }
        else { p.failAt = Date.now(); p.fails++; p.last = clean(String(err || 'error'), 120); }
    }
    // Split "host[:port]" into {host, port}; IPv6 literals are out of scope for these feeds.
    function hostPort(hp) {
        var m = /^(\[[^\]]+\]|[^:]+)(?::(\d+))?$/.exec(String(hp || ''));
        if (!m) { return { host: String(hp || ''), port: 0 }; }
        return { host: m[1], port: m[2] ? parseInt(m[2], 10) : 0 };
    }
    // Decide the charset of a non-JSON body: the Content-Type header first, then the XML declaration
    // in the first 200 bytes. Latin-1 family is decoded byte-per-byte ('binary', Node 4.4 has no
    // 'latin1'); everything else is UTF-8.
    function decodeBody(bufs, contentType) {
        var body = Buffer.concat(bufs || []);
        var head = body.slice(0, 200).toString('binary');
        var charset = '';
        var m = /charset=["']?([^;"'\s]+)/i.exec(String(contentType || ''));
        if (m) { charset = m[1].toLowerCase(); }
        if (!charset) {
            var xm = /<\?xml[^>]*encoding=["']?([^"'?\s>]+)/i.exec(head);
            if (xm) { charset = xm[1].toLowerCase(); }
        }
        if (charset === 'iso-8859-1' || charset === 'latin1' || charset === 'latin-1' || charset === 'windows-1252') {
            return body.toString('binary');
        }
        return body.toString('utf8');
    }
    // Follow up to 3 redirects (cmjornal.pt/rss answers 302). The scheme, host and path can all
    // change between hops; the original host is still the one noted in the health log.
    function getVia(lib, hostName, p, headers, parse, cb) {
        var done = false, hard = null;
        function end(err, data) { if (!done) { done = true; clearTimeout(hard); noteHealth(hostName, !err, err); cb(err, data); } }
        var h = { 'Accept-Encoding': 'identity', 'User-Agent': 'vetro-tv-alerts' }, k;
        for (k in headers) { if (headers.hasOwnProperty(k)) { h[k] = headers[k]; } }
        function resolveUrl(scheme, host, loc) {
            var s = String(loc || '').trim();
            if (/^https?:\/\//i.test(s)) { return s; }
            if (s.charAt(0) === '/') { return scheme + '://' + host + s; }
            return scheme + '://' + host + '/' + s;
        }
        function hop(scheme, lib, host, path, redirects) {
            var bufs = [], strs = [], len = 0;
            try {
                var hp = hostPort(host);
                var opts = { host: hp.host, path: path, headers: h, timeout: 12000 };
                if (hp.port) { opts.port = hp.port; }
                var rq = lib.get(opts, function (r) {
                    // Collect raw buffers (no setEncoding) so an ISO-8859-1 feed decodes right; a
                    // mocked response in the tests may emit strings, which are kept too.
                    r.on('data', function (d) {
                        if (Buffer.isBuffer(d)) { bufs.push(d); len += d.length; }
                        else { var s = String(d); strs.push(s); len += s.length; }
                        if (len > MAX_HTTP) { r.destroy(); end('too large'); }
                    });
                    // A connection that dies mid-body used to leave the module without a next poll.
                    r.on('error', function (e) { end(String(e && e.message || e)); });
                    r.on('aborted', function () { end('aborted'); });
                    r.on('end', function () {
                        var code = r.statusCode || 0;
                        if (code >= 300 && code < 400 && r.headers && r.headers.location && redirects < 3) {
                            var target = resolveUrl(scheme, host, String(r.headers.location));
                            var tm = /^(https?):\/\/([^\/]+)(\/.*)?$/.exec(target);
                            if (!tm) { return end('bad redirect'); }
                            var nlib = tm[1] === 'http' ? http : https;
                            clearTimeout(hard);
                            return hop(tm[1], nlib, tm[2], tm[3] || '/', redirects + 1);
                        }
                        if (code !== 200) { return end('http ' + code); }
                        var text;
                        if (strs.length) {
                            text = strs.join('');
                            if (bufs.length) { text += Buffer.concat(bufs).toString('utf8'); }
                        } else if (parse) {
                            text = Buffer.concat(bufs).toString('utf8');
                        } else {
                            text = decodeBody(bufs, r.headers && r.headers['content-type']);
                        }
                        if (!parse) { return end(null, text); }
                        try { end(null, JSON.parse(text)); } catch (e) { end('bad json'); }
                    });
                });
                rq.on('error', function (e) { end(String(e && e.message || e)); });
                rq.on('timeout', function () { rq.destroy(); end('timeout'); });
                // The `timeout` option is ignored by Node 4 (old TVs): without these a stalled request kept busy[] set forever.
                if (rq.setTimeout) { rq.setTimeout(12000); }
                hard = setTimeout(function () { if (!done) { try { rq.destroy(); } catch (e2) { } end('timeout'); } }, 20000);
            } catch (e) { end('request failed'); }
        }
        hop(lib === http ? 'http' : 'https', lib, hostName, p, 0);
    }
    // Some feeds (CNN) are only served over plain HTTP; pick the module from the URL scheme.
    function getUrl(url, headers, parse, cb) {
        var m = /^(https?):\/\/([^\/]+)(\/.*)?$/.exec(String(url || ''));
        if (!m) { return cb('bad url'); }
        getVia(m[1] === 'http' ? http : https, m[2], m[3] || '/', headers, parse, cb);
    }
    function getJson(hostName, p, headers, cb) { getRaw(hostName, p, headers, true, cb); }
    function getRaw(hostName, p, headers, parse, cb) { getVia(https, hostName, p, headers, parse, cb); }
    // The Notification Center is local HTTP (not HTTPS) and describes itself. The list of sounds
    // has changed three times in a day, so read it instead of trusting a constant in this file.
    function localJson(p, cb) {
        var done = false;
        function end(err, data) { if (!done) { done = true; cb(err, data); } }
        try {
            var rq = http.get({ host: '127.0.0.1', port: 8099, path: p, timeout: 4000 }, function (r) {
                var s = '';
                r.setEncoding('utf8');
                r.on('data', function (d) { s += d; if (s.length > MAX_HTTP) { r.destroy(); end('too large'); } });
                r.on('error', function (e) { end(String(e && e.message || e)); });
                r.on('aborted', function () { end('aborted'); });
                r.on('end', function () {
                    if (r.statusCode !== 200) { return end('http ' + r.statusCode); }
                    try { end(null, JSON.parse(s)); } catch (e) { end('bad json'); }
                });
            });
            rq.on('error', function (e) { end(String(e && e.message || e)); });
            rq.on('timeout', function () { rq.destroy(); end('timeout'); });
        } catch (e) { end('request failed'); }
    }
    // The only other call to the hub besides notify: take a finished scene off the screen. Like
    // localJson it is fire-and-forget; the hub decides whether a scene is really waiting.
    function localPost(p, obj) {
        var text = JSON.stringify(obj || {});
        try {
            var rq = http.request({
                host: '127.0.0.1', port: 8099, path: p, method: 'POST', timeout: 4000,
                headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(text) }
            }, function (r) { if (r && r.resume) { r.resume(); } });
            rq.on('error', function (e) { addLog('notify', 'error', 'dismiss failed: ' + String(e && e.message || e)); });
            rq.on('timeout', function () { rq.destroy(); });
            if (rq.setTimeout) { rq.setTimeout(4000); }
            rq.write(text);
            rq.end();
        } catch (e) { addLog('notify', 'error', 'dismiss failed: ' + String(e && e.message || e)); }
    }
    function clearSceneDismiss() {
        Object.keys(sceneDismiss).forEach(function (k) { clearTimeout(sceneDismiss[k]); });
        sceneDismiss = {};
    }
    // A scene holds itself for `hold` seconds on the hub; when the hub also offers `dismiss` we
    // remove it explicitly just after the fade. A new event with the same replace key wins.
    function scheduleDismiss(key, hold) {
        if (!hasDismiss || !key) { return; }
        if (sceneDismiss[key]) { clearTimeout(sceneDismiss[key]); }
        sceneDismiss[key] = setTimeout(function () {
            delete sceneDismiss[key];
            if (stopped) { return; }
            localPost(DISMISS, { source: SOURCE, replace: key });
        }, (hold + 1) * 1000);
    }
    // Read the hub's own enums: unknown sounds are silently dropped (fall back to `alert`), and
    // new look modes (glass, panel, both...) only appear in the panel if the hub offers them.
    function refreshApi() {
        localJson('/plugins/notification-center/api/api', function (err, d) {
            if (err || !d || !d.enums) { return; }
            if (d.enums.sound instanceof Array && d.enums.sound.length) {
                var list = {}, i;
                for (i = 0; i < d.enums.sound.length; i++) { list[d.enums.sound[i]] = true; }
                allowedSounds = list;
            }
            if (d.enums.mode instanceof Array && d.enums.mode.length) { allowedModes = d.enums.mode.slice(0); }
            var features = d.features instanceof Array ? d.features : [];
            hasImage2 = features.indexOf('image2') >= 0;
            hasHighlight = features.indexOf('highlight') >= 0;
            hasSourceTime = features.indexOf('sourceTime') >= 0;
            hasSymbol = features.indexOf('symbol') >= 0;
            hasScene = features.indexOf('scene') >= 0;
            hasIntro = features.indexOf('intro') >= 0;   // NC 0.37+: a scene may open with a separator
            hasDismiss = features.indexOf('dismiss') >= 0;
            tickerMax = features.indexOf('longticker') >= 0 && d.limits && d.limits.tickerMessage > 200 ? d.limits.tickerMessage : 0;
            if (!hasScene) { clearSceneDismiss(); }
            if (hasSymbol) {
                localJson('/plugins/notification-center/api/symbols', function (e, s) {
                    if (e || !s || !(s.custom instanceof Array)) { return; }
                    var own = {}, k;
                    for (k = 0; k < s.custom.length; k++) { own['$' + s.custom[k]] = true; }
                    ownSymbols = own;
                });
            }
        });
    }

    // ---- banners --------------------------------------------------------------------------------------------------------------
    function ttlExpired(item) { return item.ttl > 0 && Date.now() - item.createdAt >= item.ttl * 1000; }
    // Point 4: an overflowed queue drops the oldest ROUTINE banner, never the newer high-priority ones.
    function dropOldestBanner() {
        var i, idx = -1;
        for (i = 0; i < bannerQueue.length; i++) { if (!bannerQueue[i].high) { idx = i; break; } }
        if (idx < 0) { idx = 0; }
        bannerQueue.splice(idx, 1);
        addLog('notify', 'queue', 'banner queue full (' + BANNER_QUEUE_MAX + '): oldest banner dropped');
    }
    function requeueBanner(item) {
        while (bannerQueue.length >= BANNER_QUEUE_MAX) { dropOldestBanner(); }
        bannerQueue.push(item);
    }
    // The Notification Center says whether it took the notification. A network error, a timeout, a 5xx or a 200 answer
    // of "failed" is tried again, at most NC_RETRIES times with growing delay (30s, 60s, 120s); a 429 (the hub's rate
    // limit, not a refusal) is also tried again, waiting the hub's retryAfter instead of the growing delay, and it does
    // not count towards NC_RETRIES, so a rate-limited alert still within its ttl is never lost just because the hub kept
    // answering 429 - only the ttl bounds those retries. Every other 4xx is final for this body (a refused scene still
    // falls back to the plain banner below, once). A retry goes back to the main banner queue (4/min, 1 s gap) with a
    // `notBefore`: there is no private retry timer to cancel, and an item is never sent after its ttl. stop() empties
    // the queue and its timer. Nothing is retried past the ttl (2 min when the caller gave the item no ttl of its own).
    function notifyCategory(text) {
        var sent = {};
        try { sent = JSON.parse(text) || {}; } catch (e) { sent = {}; }
        return String(sent.category || '');
    }
    function noteLastNotify(statusValue, reason, category, httpCode) {
        lastNotify = { at: Date.now(), status: String(statusValue || ''), reason: clean(reason == null ? '' : reason, 200),
            category: String(category || ''), http: httpCode || 0 };
    }
    function bannerSend(item) {
        if (stopped) { return; }
        // An item whose ttl already passed is never sent, not even its first attempt (the queue normally drops
        // it before this, but bannerSend is also reachable directly).
        if (ttlExpired(item)) { addLog('notify', 'queue', 'banner ttl expired, dropped'); return; }
        var text = item.text, tries = item.tries || 0, done = false, category = notifyCategory(text);
        function fail(e, again, httpCode, noteStatus, noteReason) {
            if (done) { return; }
            done = true;
            var failMsg = String(e && e.message || e || 'notify failed');
            noteLastNotify(noteStatus || 'error', noteReason != null ? noteReason : failMsg, category, httpCode || 0);
            // Retry only a temporary error (again > 0), and only when the next attempt still lands inside the
            // item's ttl: an old alert must never appear. A 429 waits the hub's retryAfter (again, capped at
            // 5 min) and does not consume one of the NC_RETRIES counted retries (network error, timeout, 5xx,
            // "failed": growing delay 30s * 2^tries, capped at 5 min, at most NC_RETRIES of those).
            var rateLimited = httpCode === 429;
            var backoff = rateLimited ? Math.min(again, NC_RETRY_MAX) :
                Math.min(NC_WAIT * Math.pow(2, tries), NC_RETRY_MAX);
            var retry = again > 0 && (rateLimited || tries < NC_RETRIES) && !stopped && !ttlExpired(item) &&
                Date.now() + backoff < item.createdAt + item.ttl * 1000;
            addLog('notify', 'error', failMsg + (retry ? ' (will retry via queue)' : ''));
            if (!retry) { return; }
            // Same notification, one more attempt. It re-enters the normal queue instead of using a
            // private timer, so the 4/minute and 1 s rules still apply to every retry as well.
            requeueBanner({ text: text, high: item.high, goal: item.goal, ttl: item.ttl, createdAt: item.createdAt,
                tries: rateLimited ? tries : tries + 1, notBefore: Date.now() + Math.max(100, backoff),
                spacing: item.spacing });
            drainBannerQueue();
        }
        function answer(code, raw) {
            var j = null, wait;
            try { j = JSON.parse(raw); } catch (e) { j = null; }
            // A 400 on a scene request is not retried as-is: the hub says the scene is invalid,
            // so deliver the ordinary banner instead. `fallback` exists only on scene requests.
            if ((code === 400 && item.fallback) || (j && j.status === 'failed')) {
                if (item.fallback) {
                    done = true;
                    if (code && code !== 200) {
                        noteLastNotify('error', 'http ' + code + (j && j.error ? ': ' + j.error : ''), category, code);
                    } else {
                        noteLastNotify('failed', (j && j.reason) || 'failed', category, code || 200);
                    }
                    addLog('notify', 'scene', 'scene refused by the hub, sending the normal banner');
                    requeueBanner({ text: item.fallback, high: item.high, ttl: item.ttl,
                        createdAt: item.createdAt, tries: 0, notBefore: 0, spacing: item.spacing });
                    drainBannerQueue();
                    return;
                }
            }
            if (code && code !== 200) {
                // A 429 waits the hub's retryAfter; a 5xx waits the usual growing delay; every other 4xx is final.
                wait = code === 429 ? (j && j.retryAfter > 0 ? Math.min(j.retryAfter, 300) * 1000 : NC_WAIT) : (code >= 500 ? NC_WAIT : 0);
                return fail('http ' + code + (j && j.error ? ': ' + j.error : ''), wait, code);
            }
            if (j && j.status === 'failed') { return fail('Notification Center: ' + (j.reason || 'failed'), NC_WAIT, code || 200, 'failed', j.reason || 'failed'); }
            // The hub accepted it: remember exactly what is now on the TV for the panel preview.
            var sent = {};
            try { sent = JSON.parse(text) || {}; } catch (e) { sent = {}; }
            lastSent = {
                at: Date.now(), title: String(sent.title || '').slice(0, 40),
                message: String(sent.message || '').slice(0, 200),
                status: (j && j.status) || 'queued', category: String(sent.category || '')
            };
            noteLastNotify((j && j.status) || 'queued', (j && j.reason) || '', category, code || 200);
            // A queued scene starts its hold when it is shown; dismissing it from the send time
            // could cut it short. Dismiss only what the hub says is on screen.
            if (sent.scene && sent.replace && (!j || !j.status || j.status === 'shown')) {
                scheduleDismiss(sent.replace, sent.scene.hold || SCENE_HOLD);
            }
            done = true;
        }
        try {
            var rq = http.request({
                host: '127.0.0.1', port: 8099, path: NOTIFY, method: 'POST', timeout: 5000,
                headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(text) }
            }, function (r) {
                var raw = '', noted = null;
                // Mocks in the tests may omit statusCode and events; real Node responses always have them.
                if (!r) { return; }
                // Only a 429 needs its body to decide (retryAfter): any other error is decided by the
                // status alone, at once. Its body is still read below, only to enrich the recorded
                // reason (lastNotify) with the hub's `error` field; it never re-decides the answer.
                if (r.statusCode && r.statusCode !== 200 && (r.statusCode !== 429 || !r.on)) { answer(r.statusCode, ''); noted = lastNotify; }
                if (r.on) {
                    r.on('data', function (d) { if (raw.length < 4000) { raw += d; } });
                    r.on('end', function () {
                        if (!done) { answer(r.statusCode, raw); return; }
                        var ej = null;
                        try { ej = JSON.parse(raw); } catch (e) { ej = null; }
                        if (ej && ej.error && noted && lastNotify === noted && lastNotify.status === 'error') {
                            lastNotify = { at: lastNotify.at, status: lastNotify.status,
                                reason: clean('http ' + lastNotify.http + ': ' + ej.error, 200),
                                category: lastNotify.category, http: lastNotify.http };
                        }
                    });
                }
                if (r.resume) { r.resume(); }
            });
            var late = function () { fail('Notification Center timeout', NC_WAIT); rq.destroy(); };
            rq.on('error', function (e) { fail(e, NC_WAIT); });
            rq.on('timeout', late);
            // The `timeout` option does nothing on the old Node of some TVs.
            if (rq.setTimeout) { rq.setTimeout(5000); }
            rq.write(text);
            rq.end();
        } catch (e) { fail(e, 0); }
    }
    // The banner that goes out next: a high-priority one first (civil protection goes ahead of routine
    // news), otherwise the oldest one that is not waiting its Retry-After.
    function pickBanner(now) {
        var i;
        for (i = 0; i < bannerQueue.length; i++) {
            if (bannerQueue[i].high && (!bannerQueue[i].notBefore || bannerQueue[i].notBefore <= now)) { return i; }
        }
        // A goal does not wait behind substitutions and cards.
        for (i = 0; i < bannerQueue.length; i++) {
            if (bannerQueue[i].goal && (!bannerQueue[i].notBefore || bannerQueue[i].notBefore <= now)) { return i; }
        }
        for (i = 0; i < bannerQueue.length; i++) {
            if (!bannerQueue[i].notBefore || bannerQueue[i].notBefore <= now) { return i; }
        }
        return -1;
    }
    // Smallest gap, counted since the last send, before this banner may go out.
    // Point 1/2: an item that carries `spacing` (a scene with its own hold) waits for the previous
    // scene to finish, so the next banner never replaces it while it is still being read.
    // Point 3: a high-priority notice only waits for the scene that is on the screen when that scene
    // asked for its own time and was not itself high; otherwise it goes out at once (never behind
    // routine banners, and never waiting on another emergency).
    function gapFor(item) {
        if (item.high) { return (sentSpacing > BANNER_GAP && !sentHigh) ? sentSpacing : 0; }
        return item.spacing > 0 ? Math.max(BANNER_GAP, sentSpacing) : BANNER_GAP;
    }
    function drainBannerQueue() {
        // Cancel the handle that fired (or the one scheduled by the previous call). Clearing the
        // field first used to leave orphan timers running after stop().
        var fired = bannerTimer;
        bannerTimer = null;
        clearTimeout(fired);
        var now = Date.now(), wait = 0, i, item, picked, retryWait, gap, nxt;
        while (sendTimes.length && now - sendTimes[0] >= 60000) { sendTimes.shift(); }
        while (bannerQueue.length) {
            // A notification whose ttl has passed is stale: never deliver it, not even a retry.
            for (i = 0; i < bannerQueue.length; i++) {
                if (ttlExpired(bannerQueue[i])) {
                    bannerQueue.splice(i, 1);
                    addLog('notify', 'queue', 'banner ttl expired, dropped');
                    i--;
                }
            }
            if (!bannerQueue.length) { break; }
            picked = pickBanner(now);
            if (picked < 0) { break; }
            item = bannerQueue[picked];
            // The 4-per-minute rule holds for routine banners (point 4); an emergency never waits on it.
            if (!item.high && sendTimes.length >= BANNER_MAX_MIN) { break; }
            gap = gapFor(item);
            if (sendTimes.length && now - sendTimes[sendTimes.length - 1] < gap) { break; }
            bannerQueue.splice(picked, 1);
            bannerSend(item);
            sentSpacing = item.spacing > 0 ? item.spacing : 0;
            sentHigh = !!item.high;
            sendTimes.push(Date.now());
            now = Date.now();
        }
        if (bannerQueue.length) {
            nxt = pickBanner(now);
            if (sendTimes.length >= BANNER_MAX_MIN && !(nxt >= 0 && bannerQueue[nxt].high)) {
                wait = Math.max(100, 60000 - (now - sendTimes[0]));
            } else if (sendTimes.length) {
                gap = nxt >= 0 ? gapFor(bannerQueue[nxt]) : BANNER_GAP;
                wait = gap > 0 ? Math.max(100, gap - (now - sendTimes[sendTimes.length - 1])) : 0;
            }
            // Wake up at the earliest Retry-After of the items that are still waiting.
            for (i = 0; i < bannerQueue.length; i++) {
                item = bannerQueue[i];
                if (item.notBefore && item.notBefore > now) {
                    retryWait = Math.max(100, item.notBefore - now);
                    wait = wait ? Math.min(wait, retryWait) : retryWait;
                }
            }
            if (wait) {
                // A synchronous notify failure can re-enter this function and schedule a timer of
                // its own; do not leave that handle behind when setting the next one.
                clearTimeout(bannerTimer);
                bannerTimer = setTimeout(drainBannerQueue, wait);
            }
        }
    }
    // Notification Center 0.8.0: `source` labels the origin, `sound` plays a chime, `group:false`
    // shows every banner even when two look identical, `mode` picks banner / full / overlay.
    function banner(title, message, level, icon, seconds, opts) {
        if (stopped) { return; }
        opts = opts || {};
        // Regra 4: sound, volume, mode and duration go out only when the user chose them in the
        // Shard. An empty/zero value means "Notification Center default" and the field is omitted.
        var body = {
            title: clean(title, 40), message: clean(message, opts.long && opts.mode === 'ticker' && tickerMax ? tickerMax : 200), level: level, icon: icon || '',
            source: SOURCE, category: opts.category || 'sport'
        };
        if (opts.mode) { body.mode = opts.mode; }
        if (seconds > 0) { body.duration = seconds; }
        if (opts.sound) {
            var snd = opts.sound;
            if (allowedSounds && !allowedSounds[snd]) { snd = allowedSounds.alert ? 'alert' : ''; }
            if (snd) { body.sound = snd; }
        }
        if (opts.group === false) { body.group = false; }
        if (opts.ttl >= 1) { body.ttl = Math.min(3600, Math.floor(opts.ttl)); }
        if (opts.volume >= 10 && opts.volume <= 100) { body.volume = opts.volume; }
        if (opts.theme === 'sport' || opts.theme === 'news') { body.theme = opts.theme; }
        // NC 0.8+: a PNG URL becomes the icon of the overlay bar; the emoji `icon` stays as fallback.
        if (opts.image && /^(https?:\/\/|symbol:)/.test(opts.image) && opts.image.length <= 290) { body.image = opts.image; }
        // NC 0.29+: away crest next to the home one; NC 0.30+: the crest of the scorer fades in and out.
        if (hasImage2 && opts.image2 && /^https?:\/\//.test(opts.image2) && opts.image2.length <= 290) { body.image2 = opts.image2; }
        if (hasHighlight && opts.highlight && body.image) { body.highlight = opts.highlight; }
        if (hasSourceTime && opts.sourceTime) { body.sourceTime = opts.sourceTime; }
        // NC 0.13+: high priority goes first and is shown even during quiet hours (civil protection).
        if (opts.priority === 'high') { body.priority = 'high'; }
        // A plain notification may carry the caller's replace key too (the same key its scene
        // would use), so a newer text banner replaces the older one without touching other
        // groups. Only a non-empty string counts; a scene below overrides it with its own key.
        if (typeof opts.replace === 'string' && opts.replace) { body.replace = opts.replace; }
        // `createdAt` and `ttl` travel with the item: a retry is never sent after the point where
        // the notification stops being meaningful (the hub's ttl, or 2 minutes when none was given).
        // `spacing` (ms) travels too: the least time that must pass after this banner before the next
        // one may go out, so a scene is not replaced before its own hold is over.
        var spacing = 0;
        if (typeof opts.spacing === 'number' && opts.spacing > 0) { spacing = Math.min(86400000, Math.floor(opts.spacing)); }
        var item = { text: JSON.stringify(body), high: opts.priority === 'high', goal: body.category === 'goal',
            ttl: opts.ttl >= 1 ? Math.min(3600, Math.floor(opts.ttl)) : 120,
            createdAt: Date.now(), tries: 0, notBefore: 0, spacing: spacing };
        // NC 0.31+: a scene is extra data on the same notification. The plain body above is kept
        // untouched as the fallback: an old hub ignores `scene`, and a refusal is answered with
        // the normal banner instead of losing the alert.
        var scene = hasScene && opts.scene && opts.scene.ok ? opts.scene : null;
        if (scene) {
            if (!opts.sceneOnly) { item.fallback = JSON.stringify(body); }
            body.scene = scene.body.scene;
            body.lane = scene.body.lane;
            body.replace = scene.body.replace;
            if (scene.body.image3) { body.image3 = scene.body.image3; }
            delete body.mode;
            delete body.duration;
            delete body.highlight;
            item.text = JSON.stringify(body);
        }
        // Every banner is queued: a high-priority notice jumps ahead of routine banners in
        // drainBannerQueue (point 3) but still lets the scene on the screen finish its time.
        while (bannerQueue.length >= BANNER_QUEUE_MAX) { dropOldestBanner(); }
        bannerQueue.push(item);
        drainBannerQueue();
    }

    // ---- scheduler -----------------------------------------------------------------------------------------------------------
    // Modules register by name (host.pollers); the scheduler only owns the timers, the busy guard
    // and the enable check, never what a module actually polls.
    function schedule(name, ms) {
        busy[name] = false;
        if (!running) { return; }
        status[name].next = Date.now() + ms;
        clearTimeout(timers[name]);
        timers[name] = setTimeout(function () { poll(name); }, ms);
    }
    function poll(name, manual) {
        if (!running) { return; }
        if (name === 'all') { host.all.forEach(function (n) { poll(n); }); return; }
        // A disabled module must not be polled again: "Check now" used to restart the timers of every
        // module, including the ones switched off. Manual tests are the exception: they must work
        // even when the module is off, but still go through the busy[] guard below.
        if (!manual && !host.isEnabled(name)) { status[name].next = 0; return; }
        // One poll at a time per module: "Check now" plus the timer used to run two requests and
        // two banners for the same goal. A poll stuck for over 90 s must not block the module forever.
        if (busy[name] && Date.now() - (busyAt[name] || 0) < 90000) { return; }
        busy[name] = true; busyAt[name] = Date.now();
        clearTimeout(timers[name]);
        try {
            host.pollers[name](!!manual);
        } catch (e) {
            busy[name] = false;
            addLog(name, 'error', String(e && e.message || e));
            schedule(name, 120000);
        }
    }
    function kick(name, delay) {
        clearTimeout(timers[name]);
        if (!running || !host.isEnabled(name)) { status[name].next = 0; return; }
        timers[name] = setTimeout(function () { poll(name); }, delay);
    }

    // ---- file + lifecycle ----------------------------------------------------------------------------------------------------
    function sendFile(res, name, type) {
        fs.readFile(path.join(host.dir, name), 'utf8', function (err, text) {
            if (err) { return sendJson(res, 500, { error: name + ' is missing' }); }
            res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
            res.end(text);
        });
    }
    function start() {
        running = true; stopped = false;
        bannerQueue.length = 0; sendTimes.length = 0; sentSpacing = 0; sentHigh = false; clearSceneDismiss();
        busy = {};
        refreshApi();
        clearInterval(soundTimer);
        soundTimer = setInterval(refreshApi, 600000);
    }
    function stop() {
        running = false; stopped = true;
        // Nothing queued before shutdown may be delivered later.
        bannerQueue.length = 0; sendTimes.length = 0; sentSpacing = 0; sentHigh = false; clearSceneDismiss();
        clearInterval(soundTimer); soundTimer = null;
        clearTimeout(bannerTimer); bannerTimer = null;
        Object.keys(timers).forEach(function (k) { clearTimeout(timers[k]); });
        busy = {};
    }

    return {
        // HTTP
        getVia: getVia, getUrl: getUrl, getJson: getJson, getRaw: getRaw,
        localJson: localJson, localPost: localPost, noteHealth: noteHealth,
        // hub sending
        banner: banner, bannerSend: bannerSend, drainBannerQueue: drainBannerQueue,
        requeueBanner: requeueBanner, ttlExpired: ttlExpired,
        refreshApi: refreshApi, scheduleDismiss: scheduleDismiss, clearSceneDismiss: clearSceneDismiss,
        // helpers
        clamp: clamp, normMode: normMode, normSound: normSound, clean: clean, cutWord: cutWord,
        byId: byId, dec: dec, decodeEnt: decodeEnt, stripTags: stripTags,
        sameValue: sameValue, configChanged: configChanged, withoutAt: withoutAt,
        sendJson: sendJson, sendPublicJson: sendPublicJson, readBody: readBody, addLog: addLog,
        // scheduler
        schedule: schedule, poll: poll, kick: kick,
        // file + lifecycle
        sendFile: sendFile, start: start, stop: stop,
        // state accessors (the Shard reads these, it never mutates core's state directly)
        isRunning: function () { return running && !stopped; },
        isStopped: function () { return stopped; },
        hasScene: function () { return hasScene; },
        hasIntro: function () { return hasIntro; },
        hasSymbol: function () { return hasSymbol; },
        hasOwnSymbol: function (name) { return ownSymbols['$' + name] === true; },
        hasImage2: function () { return hasImage2; },
        tickerMax: function () { return tickerMax; },
        hasHighlight: function () { return hasHighlight; },
        hasSourceTime: function () { return hasSourceTime; },
        hasDismiss: function () { return hasDismiss; },
        modes: function () { return allowedModes.slice(0); },
        sounds: function () { return allowedSounds ? Object.keys(allowedSounds) : []; },
        lastSent: function () { return lastSent; },
        lastNotify: function () { return lastNotify; },
        log: function () { return log; },
        clearLog: function () { log.length = 0; },
        health: function () { return providerHealth; },
        queued: function () { return bannerQueue.length; },
        sentMinute: function () { return sendTimes.length; }
    };
};
