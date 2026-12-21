// epg-alerts: EPG channel/keyword reminders on Samsung TVs, sent through Notification Center.
// Plain ES5, Node 4.4 compatible, ASCII only. No exec permission, no downloads of code.
// Tests can inject transports through global.__epgTestDeps before calling the factory.
module.exports = function (ctx) {
    var deps = (typeof global !== 'undefined' && global.__epgTestDeps) || {};
    var http = deps.http || require('http');
    var https = deps.https || require('https');
    var zlib = deps.zlib || require('zlib');
    var fs = require('fs');
    var path = require('path');
    var epg = require('./epg.js');
    var epgscene = require('./epgscene.js');
    var VERSION = '';
    try { VERSION = String(JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8')).version || ''); } catch (e) { VERSION = ''; }
    var NOTIFY = '/plugins/notification-center/api/notify';
    var API = '/plugins/notification-center/api/api';
    var FEED_URL = 'https://www.open-epg.com/files/portugal.xml.gz';
    var URL_IPTV = 'https://iptv-epg.org/files/epg-pt.xml.gz';
    var URL_LAT = 'https://epg.lat/files/pt.xml.gz';
    var HOUR = 3600000, MIN = 60000;
    var MAX_BODY = 65536, MAX_FEED = 12 * 1024 * 1024, MAX_HTTP = 262144, MAX_LOG = 60;
    var MAX_GUIDE = 40 * 1024 * 1024, MAX_SEEN = 200;
    var BANNER_MAX_MIN = 4, BANNER_GAP = 1000, BANNER_QUEUE_MAX = 12;
    // The panel test buttons (/test, /test-program) ask the scene to stay 20 s on the TV, instead
    // of the configured alert.duration (typically 8), so a test card can be read.
    var TEST_HOLD = 20;
    var DEFAULTS = {
        enabled: true,
        channelPack: 'meo',
        ruleMode: 'any',
        lang: 'pt',
        channels: [],
        keywords: [],
        reminders: [],
        feed: { source: 'auto', url: FEED_URL, intervalMin: 180, lookaheadHours: 24 },
        // 0 / '' = "Predefinição do Notification Center": those fields are not sent to the hub.
        alert: { fromMin: -30, toMin: 5, mode: '', level: 'info', sound: '', volume: 0, theme: '', duration: 0, group: false },
        seen: []
    };
    var DEFAULT_MODES = ['banner', 'full', 'both', 'overlay'];
    var DEFAULT_LEVELS = ['info', 'ok', 'warn', 'alert'];
    var DEFAULT_SOUNDS = ['chime', 'soft', 'reward', 'success', 'alert', 'rotation', 'open', 'poweron'];

    var store = ctx.config || { get: function () { return {}; }, set: function () { } };
    var allowedModes = DEFAULT_MODES, allowedLevels = DEFAULT_LEVELS, allowedSounds = DEFAULT_SOUNDS;
    var cfg = normalize(store.get() || {});
    var state = {
        xml: '', channels: [], programs: [], days: [],
        lastFetch: 0, lastError: '', retryAt: 0, loggedError: '',
        source: 'primary', aliases: null
    };
    var ncVersion = '';
    var ncFeatures = [];
    var lastNotify = null;
    var seen = {}, log = [], sendTimes = [], bannerQueue = [], bannerTimer = null;
    var lastSceneAt = 0, lastSceneHold = 0;
    var pollTimer = null, tickTimer = null, apiTimer = null, rebuildTimer = null;
    var stopped = false, polling = false, hasBaseline = false;

    // ---- helpers --------------------------------------------------------------------------------
    function clean(s, max) { return (typeof s === 'string' || typeof s === 'number' || typeof s === 'boolean' ? String(s) : '').replace(/[\x00-\x1f]/g, ' ').slice(0, max); }
    function isObj(v) { return !!v && typeof v === 'object' && !(v instanceof Array); }
    function clamp(v, lo, hi, def) { var n = parseInt(v, 10); if (!(n >= lo)) { return def; } return n > hi ? hi : n; }
    function byId(list, id) { var i; for (i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } } return null; }
    function dec(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
    function oneOf(v, list, def) { list = list || []; return list.indexOf(v) !== -1 ? v : def; }
    function addLog(kind, text) {
        log.unshift({ at: Date.now(), kind: kind, text: clean(text, 200) });
        if (log.length > MAX_LOG) { log.pop(); }
    }
    function lastNotifyCopy() {
        if (!lastNotify) { return null; }
        return {
            at: lastNotify.at, status: lastNotify.status, reason: lastNotify.reason,
            category: lastNotify.category, http: lastNotify.http
        };
    }
    function sendJson(res, code, obj) {
        res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify(obj));
    }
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
        // An odd body must never reach Vetro as an exception: it would stop the Shard.
        req.on('end', function () {
            try { cb(s); } catch (e) { addLog('http', 'bad request: ' + String(e && e.message || e)); try { req.destroy(); } catch (e2) { } }
        });
    }
    function sendFile(res, name, type) {
        try {
            var dir = __dirname || ctx.dir || '.';
            res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
            res.end(fs.readFileSync(path.join(dir, name)));
        } catch (e) { sendJson(res, 500, { error: 'cannot read ' + name }); }
    }

    // Normalize everything coming from ctx.config or from the panel: bad types never reach the TV.
    // A reminder whose programme started more than an hour ago is out of date: dropped, and not taken back from the panel or the store.
    function stale(start) { return Date.now() - start > 3600000; }
    function normalize(raw) {
        var c = {}, o = isObj(raw) ? raw : {};
        var f = isObj(o.feed) ? o.feed : {}, a = isObj(o.alert) ? o.alert : {};
        var i, list;
        c.enabled = o.enabled !== false;
        c.channelPack = o.channelPack === 'all' ? 'all' : 'meo';
        c.ruleMode = o.ruleMode === 'all' ? 'all' : 'any';
        // Language of the Shard: 'pt' by default, 'en' when the config says so. The scene and the
        // fake test programmes follow it, so the panel preview matches the language of the panel.
        c.lang = o.lang === 'en' ? 'en' : 'pt';
        list = o.channels instanceof Array ? o.channels : DEFAULTS.channels;
        c.channels = [];
        for (i = 0; i < list.length && c.channels.length < 60; i++) {
            var ch = clean(list[i], 60);
            if (ch && c.channels.indexOf(ch) === -1) { c.channels.push(ch); }
        }
        list = o.keywords instanceof Array ? o.keywords : [];
        c.keywords = [];
        for (i = 0; i < list.length && c.keywords.length < 40; i++) {
            var kw = clean(list[i], 60);
            if (kw && c.keywords.indexOf(kw) === -1) { c.keywords.push(kw); }
        }
        list = o.reminders instanceof Array ? o.reminders : [];
        c.reminders = [];
        for (i = 0; i < list.length && c.reminders.length < 60; i++) {
            var rem = isObj(list[i]) ? list[i] : {};
            var rch = clean(rem.ch, 60), rkey = clean(rem.key, 200), rstart = parseInt(rem.start, 10);
            if (!rch || !rkey || !(rstart > 0)) { continue; }
            if (stale(rstart)) { continue; }
            var dup = false, j;
            for (j = 0; j < c.reminders.length; j++) {
                if (c.reminders[j].key === rkey || (c.reminders[j].ch === rch && c.reminders[j].start === rstart)) { dup = true; break; }
            }
            if (!dup) {
                c.reminders.push({
                    key: rkey, ch: rch, title: clean(rem.title, 120), start: rstart,
                    stop: parseInt(rem.stop, 10) || 0, image: clean(rem.image, 290)
                });
            }
        }
        c.feed = {
            source: oneOf(f.source, ['auto', 'primary', 'iptv-org', 'epg-lat'], 'auto'),
            url: /^https?:\/\/[^\s]+$/.test(String(f.url || '')) ? clean(f.url, 300) : FEED_URL,
            intervalMin: clamp(f.intervalMin, 120, 240, DEFAULTS.feed.intervalMin),
            lookaheadHours: clamp(f.lookaheadHours, 2, 48, DEFAULTS.feed.lookaheadHours)
        };
        // Migration: the old single `leadMin` becomes a window ending at the start time.
        var fromMin = typeof a.fromMin === 'number' ? clamp(a.fromMin, -180, 60, -30) :
            (typeof a.leadMin === 'number' ? -clamp(a.leadMin, 1, 180, 30) : -30);
        var toMin = typeof a.toMin === 'number' ? clamp(a.toMin, -60, 120, 5) : 5;
        if (fromMin > toMin) { var swap = fromMin; fromMin = toMin; toMin = swap; }
        c.alert = {
            fromMin: fromMin, toMin: toMin,
            mode: a.mode === '' ? '' : oneOf(a.mode, allowedModes, DEFAULTS.alert.mode),
            level: oneOf(a.level, allowedLevels, DEFAULTS.alert.level),
            sound: /^[a-z0-9-]{1,24}$/.test(String(a.sound || '')) ? String(a.sound) : '',
            volume: clamp(a.volume, 0, 100, DEFAULTS.alert.volume),
            theme: clean(a.theme, 40),
            duration: clamp(a.duration, 0, 60, DEFAULTS.alert.duration),
            group: a.group !== false
        };
        list = o.seen instanceof Array ? o.seen : [];
        c.seen = [];
        for (i = 0; i < list.length; i++) {
            var k = clean(list[i], 200);
            if (k) { c.seen.push(k); }
        }
        // Over the cap the oldest entries go, the newest (at the end) are kept.
        c.seen = epg.trimSeen(c.seen, MAX_SEEN);
        return c;
    }
    // Panel posts are often partial: merge into the current config before validating.
    function applyChanges(next) {
        var m = {
            enabled: cfg.enabled, channelPack: cfg.channelPack, ruleMode: cfg.ruleMode, lang: cfg.lang,
            channels: cfg.channels.slice(), keywords: cfg.keywords.slice(), reminders: cfg.reminders.slice(),
            feed: {
                source: cfg.feed.source, url: cfg.feed.url,
                intervalMin: cfg.feed.intervalMin, lookaheadHours: cfg.feed.lookaheadHours
            },
            alert: {
                fromMin: cfg.alert.fromMin, toMin: cfg.alert.toMin,
                mode: cfg.alert.mode, level: cfg.alert.level,
                sound: cfg.alert.sound, volume: cfg.alert.volume, theme: cfg.alert.theme,
                duration: cfg.alert.duration, group: cfg.alert.group
            },
            seen: cfg.seen.slice()
        };
        var key, k;
        for (key in next) {
            if (!next.hasOwnProperty(key)) { continue; }
            if (key === 'feed' && isObj(next.feed)) {
                for (k in next.feed) { if (next.feed.hasOwnProperty(k)) { m.feed[k] = next.feed[k]; } }
            } else if (key === 'alert' && isObj(next.alert)) {
                for (k in next.alert) { if (next.alert.hasOwnProperty(k)) { m.alert[k] = next.alert[k]; } }
            } else if (key !== 'seen') { m[key] = next[key]; }
        }
        return normalize(m);
    }
    function save() {
        c_seen();
        try { store.set(cfg); } catch (e) { addLog('config', 'save failed: ' + (e && e.message || e)); }
    }
    function c_seen() {
        // Object.keys keeps insertion order, so trimming the front drops the oldest entries and
        // keeps the newest announcement, instead of losing every announcement once the list is full.
        cfg.seen = epg.trimSeen(Object.keys(seen), MAX_SEEN);
    }
    function restoreSeen() {
        var list = cfg.seen || [], i;
        seen = {};
        for (i = 0; i < list.length; i++) { seen[list[i]] = true; }
    }

    // ---- Notification Center ---------------------------------------------------------------------
    // The NC describes itself. Read its enums instead of trusting constants in this file: an
    // unknown mode falls back to banner and an unknown sound is ignored there.
    function localJson(p, cb) {
        var done = false;
        function end(err, d) { if (!done) { done = true; cb(err, d); } }
        try {
            var rq = http.get({ host: '127.0.0.1', port: 8099, path: p, timeout: 4000 }, function (r) {
                var s = '';
                r.setEncoding('utf8');
                r.on('data', function (d) { s += d; if (s.length > MAX_HTTP) { r.destroy(); end('too large'); } });
                r.on('error', function (e) { end(String(e && e.message || e)); });
                r.on('aborted', function () { end('aborted'); });
                r.on('end', function () {
                    if (r && r.statusCode && r.statusCode !== 200) { return end('http ' + r.statusCode); }
                    try { end(null, JSON.parse(s)); } catch (e) { end('bad json'); }
                });
            });
            rq.on('error', function (e) { end(String(e && e.message || e)); });
            rq.on('timeout', function () { rq.destroy(); end('timeout'); });
        } catch (e) { end('request failed'); }
    }
    function refreshApi() {
        localJson(API, function (err, d) {
            if (err || !d || !d.enums) { return; }
            ncVersion = String(d.version || '');
            if (d.enums.mode instanceof Array && d.enums.mode.length) { allowedModes = d.enums.mode; }
            if (d.enums.level instanceof Array && d.enums.level.length) { allowedLevels = d.enums.level; }
            if (d.enums.sound instanceof Array && d.enums.sound.length) { allowedSounds = d.enums.sound; }
            ncFeatures = d.features instanceof Array ? d.features : [];
        });
    }
    // The Notification Center says whether it took the notification. A network error, a timeout, a 5xx or an answer
    // "failed" is tried again (3 retries at most, with growing waits); a 429 (the hub's rate limit) is also tried
    // again, waiting the hub's retryAfter instead, and does not count towards those 3 retries, so repeated 429s cannot
    // lose a notice still within its ttl - only the ttl bounds those retries. Every other 4xx is final.
    // Nothing is sent after the item's ttl (2 minutes when the body carries none). stop() cancels what still waits.
    // `lost` runs when the temporary tries are used up (or the ttl passes while waiting to retry a 429).
    var NC_TRIES = 3, NC_WAIT = 30000, NC_RETRY_MAX = 300000, NC_DEFAULT_TTL = 120, retryTimers = [];
    function clearRetries() { retryTimers.forEach(function (t) { clearTimeout(t); }); retryTimers = []; }
    function itemTtl(item) {
        if (item.ttl == null) { try { item.ttl = Math.floor(Number(JSON.parse(item.text).ttl)) || NC_DEFAULT_TTL; } catch (e0) { item.ttl = NC_DEFAULT_TTL; } }
        return item.ttl;
    }
    function ttlPassed(item) { return itemTtl(item) > 0 && !!item.at && Date.now() - item.at >= item.ttl * 1000; }
    function bannerSend(item, tries) {
        if (stopped) { return; }
        var done = false, text = item.text, recorded = false, notifyCategory = '';
        tries = tries || 0;
        try { notifyCategory = clean(JSON.parse(text).category, 60); } catch (eCat) { notifyCategory = ''; }
        if (!item.at) { item.at = Date.now(); }
        itemTtl(item);
        // An item that waited in the queue past its ttl is never sent; `lost` frees it for a later tick.
        if (ttlPassed(item)) {
            addLog('notify', 'error: ttl expired, dropped');
            if (item.lost) { item.lost(); }
            return;
        }
        function mark(status, reason, code) {
            if (recorded) { return; }
            recorded = true;
            lastNotify = {
                at: Date.now(), status: clean(status, 60), reason: clean(reason, 200),
                category: notifyCategory, http: parseInt(code, 10) || 0
            };
        }
        function fail(e, again, rateLimited) {
            if (done) { return; }
            done = true;
            mark('error', String(e && e.message || e || 'notify failed'), 0);
            // A 429 waits the hub's retryAfter (again, capped at 5 min) and uses none of the NC_TRIES counted
            // retries; the others wait a growing 30s, 60s, 120s (capped). Either way the next attempt must land
            // inside the ttl.
            var waitMs = rateLimited ? Math.min(again, NC_RETRY_MAX) :
                Math.min(NC_WAIT * Math.pow(2, tries), NC_RETRY_MAX);
            var retry = again > 0 && (rateLimited || tries < NC_TRIES) && !stopped &&
                !(item.ttl > 0 && Date.now() + waitMs >= item.at + item.ttl * 1000);
            addLog('notify', 'error: ' + String(e && e.message || e || 'notify failed') + (retry ? ' (will try again)' : ''));
            if (!retry) {
                if (again > 0 && item.lost) { item.lost(); }
                return;
            }
            var timer = setTimeout(function () {
                retryTimers.splice(retryTimers.indexOf(timer), 1);
                bannerSend(item, rateLimited ? tries : tries + 1);
            }, waitMs);
            retryTimers.push(timer);
        }
        // The text banner takes the refused scene's place in the queue, so the rate limit and the ttl still apply.
        function sendFallback(reason) {
            done = true;
            addLog('notify', 'error: ' + reason + ' (sending a text banner)');
            item.text = item.fallback;
            item.fallback = '';
            requeueNotify(item);
        }
        function answer(code, raw) {
            var j = null, wait, reason;
            try { j = JSON.parse(raw); } catch (e) { j = null; }
            if (code && code !== 200) {
                // A 429 waits the hub's retryAfter; a 5xx is retried as before; every other 4xx is final.
                wait = code === 429 ? (j && j.retryAfter > 0 ? Math.min(j.retryAfter, 300) * 1000 : NC_WAIT) : (code >= 500 ? NC_WAIT : 0);
                reason = 'http ' + code + (j && j.error ? ': ' + j.error : (j && j.reason ? ': ' + j.reason : ''));
                mark('error', reason, code);
                // A refused scene (any 4xx but the rate limit) goes out once more as a text banner.
                if (item.fallback && code >= 400 && code < 500 && code !== 429) { return sendFallback(reason); }
                return fail(reason, wait, code === 429);
            }
            if (j && j.status === 'failed') {
                reason = j.reason || 'failed';
                mark('failed', reason, code || 200);
                if (item.fallback) { return sendFallback('Notification Center: ' + reason); }
                return fail('Notification Center: ' + reason, NC_WAIT);
            }
            mark(j && j.status ? String(j.status) : 'shown', j && j.reason ? String(j.reason) : '', code || 200);
            done = true;
        }
        try {
            var rq = http.request({
                host: '127.0.0.1', port: 8099, path: NOTIFY, method: 'POST', timeout: 5000,
                headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(text) }
            }, function (r) {
                var raw = '';
                if (!r) { return; }
                // With a readable body, wait for its end: the error/reason in it is what the panel shows as lastNotify.
                if (r.statusCode && r.statusCode !== 200 && !r.on) { answer(r.statusCode, ''); }
                if (r.on) {
                    r.on('data', function (d) { if (raw.length < 4000) { raw += d; } });
                    r.on('end', function () { if (!done) { answer(r.statusCode, raw); } });
                }
                if (r.resume) { r.resume(); }
            });
            rq.on('error', function (e) { fail(e, NC_WAIT); });
            rq.on('timeout', function () { fail('timeout', NC_WAIT); rq.destroy(); });
            // The `timeout` option does nothing on the old Node of some TVs.
            if (rq.setTimeout) { rq.setTimeout(5000); }
            rq.write(text);
            rq.end();
        } catch (e) { fail(e, 0); }
    }
    function drain() {
        var fired = bannerTimer;
        bannerTimer = null;
        clearTimeout(fired);
        var now = Date.now(), wait, qi;
        while (sendTimes.length && now - sendTimes[0] >= 60000) { sendTimes.shift(); }
        // A queued alert whose ttl passed while it waited for its turn is dropped, never sent.
        for (qi = 0; qi < bannerQueue.length; qi++) {
            if (ttlPassed(bannerQueue[qi])) {
                var dropped = bannerQueue.splice(qi, 1)[0]; qi--;
                addLog('notify', 'error: ttl expired, dropped');
                if (dropped.lost) { dropped.lost(); }
            }
        }
        while (bannerQueue.length) {
            if (sendTimes.length >= BANNER_MAX_MIN) { break; }
            if (sendTimes.length && now - sendTimes[sendTimes.length - 1] < BANNER_GAP) { break; }
            bannerSend(bannerQueue.shift());
            sendTimes.push(Date.now());
            now = Date.now();
        }
        if (bannerQueue.length) {
            wait = sendTimes.length >= BANNER_MAX_MIN ?
                Math.max(100, 60000 - (now - sendTimes[0])) :
                Math.max(100, BANNER_GAP - (now - sendTimes[sendTimes.length - 1]));
            bannerTimer = setTimeout(drain, wait);
        }
    }
    // The only output of this Shard: one POST to the Notification Center.
    function enqueueNotify(body, lost, fallback) {
        requeueNotify({ text: JSON.stringify(body), fallback: fallback ? JSON.stringify(fallback) : '', lost: lost, at: Date.now() });
    }
    function requeueNotify(item) {
        while (bannerQueue.length >= BANNER_QUEUE_MAX) {
            bannerQueue.shift();
            addLog('notify', 'queue full, oldest banner dropped');
        }
        bannerQueue.push(item);
        drain();
    }
    function bannerBody(title, message, opts) {
        var a = cfg.alert;
        // Regra 4: sound, volume, mode and duration go out only when the user chose them in the
        // Shard. ''/0 means "Notification Center default" and the field is omitted.
        var body = {
            title: clean(title, 40), message: clean(message, 200),
            level: oneOf(a.level, allowedLevels, 'info'),
            source: 'epg-alerts', category: 'reminder'
        };
        if (a.mode) { body.mode = oneOf(a.mode, allowedModes, 'banner'); }
        if (a.duration > 0) { body.duration = a.duration; }
        // Before the hub's list is known the saved name is sent as it is (the hub ignores a sound it does not have).
        if (a.sound && (!ncVersion || allowedSounds.indexOf(a.sound) !== -1)) { body.sound = a.sound; }
        if (a.volume >= 10 && a.volume <= 100) { body.volume = a.volume; }
        if (a.theme) { body.theme = a.theme; }
        if (a.group === false) { body.group = false; }
        if (opts.ttl >= 1) { body.ttl = Math.min(3600, Math.floor(opts.ttl)); }
        var img = opts.image || '';
        if (/^https?:\/\//.test(img) && img.length <= 290) { body.image = img; }
        if (opts.sourceTime && ncFeatures.indexOf('sourceTime') !== -1) { body.sourceTime = opts.sourceTime; }
        return body;
    }

    // The glass scene for "A começar na TV": one programme per card. Only the card changes; the
    // sound, level and the retry/queue behaviour are the same as a banner. sendScene() returns false
    // when the scene cannot be built, and the caller falls back to a text banner.
    function sceneMode() {
        var m = cfg.alert.mode || '';
        return m === '' || m === 'glass' || m === 'overlay';
    }
    function sceneTitle() { return lang() === 'en' ? 'Starting on TV' : 'A começar na TV'; }
    function sceneSummary(list) {
        var parts = [], i;
        for (i = 0; i < list.length; i++) {
            parts.push(epgscene.cleanName(list[i].chName || list[i].ch) + ' · ' + list[i].title);
        }
        return parts.join(', ');
    }
    function sceneView(list) {
        var view = [], i, p;
        for (i = 0; i < list.length; i++) {
            p = list[i];
            // The channel logo, when the Shard knows one for that id: a public address the scene
            // draws as an img element (see epgscene.js). No logo, no url.
            view.push({ ch: p.ch, chName: epgscene.cleanName(p.chName || p.ch), title: p.title, start: p.start, at: epg.localClock(p.start), logo: epg.logoUrl(p.ch) });
        }
        return view;
    }
    function sendScene(programs, remembered, dur) {
        var a = cfg.alert;
        // A hub that lists its features without "scene" gets the text banner.
        if (ncVersion && ncFeatures.indexOf('scene') === -1) { return false; }
        // A real alert holds alert.duration (or 15 s when the hub default is asked); the panel
        // tests pass an explicit duration (TEST_HOLD) so their card stays longer on the screen.
        var hold = typeof dur === 'number' && dur % 1 === 0 && dur >= 3 && dur <= 300 ? dur : (a.duration >= 3 ? a.duration : 15);
        var view = sceneView(programs);
        var built = epgscene.build({ programs: view }, { lang: lang(), hold: hold });
        if (!built.ok) {
            addLog('notify', 'scene not built: ' + built.error);
            return false;
        }
        var body = {
            title: clean(sceneTitle(), 40), message: clean(sceneSummary(programs), 200),
            level: oneOf(a.level, allowedLevels, 'info'),
            source: 'epg-alerts', category: 'reminder'
        };
        body.scene = built.body.scene;
        // The channel logo fills the scene's img element whose src is "image" (API.md, "Scenes");
        // it goes out only when the channel really has one, never as an empty field.
        if (view.length && view[0].logo) { body.image = view[0].logo; }
        body.lane = built.body.lane;
        body.replace = built.body.replace;
        // It may wait in the queue for as long as the notice still makes sense (the end of the alert window), not just its hold.
        var start = programs.length ? Number(programs[0].start) : 0;
        var left = start ? Math.round((start + (a.toMin || 0) * 60000 - Date.now()) / 1000) : 0;
        body.ttl = Math.min(3600, Math.max(built.body.ttl, left));
        if (remembered && start && ncFeatures.indexOf('sourceTime') !== -1) { body.sourceTime = start; }
        if (a.duration > 0) { body.duration = a.duration; }
        if (a.sound && (!ncVersion || allowedSounds.indexOf(a.sound) !== -1)) { body.sound = a.sound; }
        if (a.volume >= 10 && a.volume <= 100) { body.volume = a.volume; }
        if (a.theme) { body.theme = a.theme; }
        if (a.group === false) { body.group = false; }
        enqueueNotify(body, remembered ? function () {
            var j;
            for (j = 0; j < programs.length; j++) { delete seen[programs[j].key]; }
            c_seen();
            save();
        } : null, programs.length ? alertBody(programs[0], remembered) : null);
        // Remember when this card went out and for how long it stays: the next one waits for it.
        lastSceneAt = Date.now();
        lastSceneHold = hold;
        return true;
    }

    // ---- feed ------------------------------------------------------------------------------------
    function resolveUrl(base, loc) {
        var m = /^(https?):\/\/([^\/]+)(\/.*)?$/.exec(String(base || ''));
        if (!m) { return String(loc || ''); }
        loc = String(loc || '');
        if (/^https?:\/\//.test(loc)) { return loc; }
        if (loc.charAt(0) === '/') { return m[1] + '://' + m[2] + loc; }
        var p = m[3] || '/';
        p = p.slice(0, p.lastIndexOf('/') + 1) + loc;
        return m[1] + '://' + m[2] + p;
    }
    function guideTooLarge(e) {
        // A zlib that honours maxOutputLength refuses the output itself (ERR_BUFFER_TOO_LARGE on
        // current Node, a maxOutputLength message elsewhere); both mean the same source error.
        return !!e && (e.code === 'ERR_BUFFER_TOO_LARGE' || /maxOutputLength|too large|Buffer larger than/i.test(String(e && e.message || e)));
    }
    function gunzipLimited(buf) {
        try {
            return zlib.gunzipSync(buf, { maxOutputLength: MAX_GUIDE });
        } catch (e) {
            if (guideTooLarge(e)) { throw e; }
            // An older zlib may not accept the option at all: retry plainly and let the caller
            // check the size of the result.
            return zlib.gunzipSync(buf);
        }
    }
    function getBinary(url, cb, hops, pin) {
        var done = false;
        hops = hops || 0;
        function end(err, data, retryMs) { if (!done) { done = true; cb(err, data, retryMs); } }
        var m = /^(https?):\/\/([^\/]+)(\/.*)?$/.exec(String(url || ''));
        if (!m) { return end('bad feed url'); }
        // A custom feed.url may only redirect on its own host; the built-in guides choose their own file hosts.
        if (!hops && url !== FEED_URL && url !== URL_IPTV && url !== URL_LAT) { pin = m[2].toLowerCase(); }
        if (pin && m[2].toLowerCase() !== pin) { return end('redirect to another host refused'); }
        try {
            var lib = m[1] === 'https' ? https : http;
            var rq = lib.get({ host: m[2], path: m[3] || '/', timeout: 30000, headers: { 'User-Agent': 'vetro-epg-alerts' } }, function (r) {
                var code = r && r.statusCode || 0;
                // The guide site redirects to a per-file URL; Node does not follow it for us.
                if (code === 301 || code === 302 || code === 303 || code === 307 || code === 308) {
                    if (r.resume) { r.resume(); }
                    if (hops >= 3 || !r.headers || !r.headers.location) { return end('redirect without target'); }
                    return getBinary(resolveUrl(url, r.headers.location), cb, hops + 1, pin);
                }
                if (code && code !== 200) {
                    if (r.resume) { r.resume(); }
                    if (code === 429) {
                        // The guide asks for at most 20 downloads/day and answers 429 with Retry-After.
                        var after = parseInt((r.headers || {})['retry-after'], 10);
                        var wait = isFinite(after) && after > 0 ? after * 1000 : 60 * MIN;
                        return end('http 429', null, clamp(wait, 5 * MIN, 12 * HOUR));
                    }
                    return end('http ' + code);
                }
                var parts = [], len = 0;
                r.on('data', function (d) {
                    len += d.length;
                    if (len > MAX_FEED) { if (r.destroy) { r.destroy(); } return end('feed too large'); }
                    parts.push(d);
                });
                r.on('error', function (e) { end(String(e && e.message || e)); });
                r.on('aborted', function () { end('aborted'); });
                r.on('end', function () {
                    try {
                        var buf = Buffer.isBuffer(parts[0]) ? Buffer.concat(parts, len) : new Buffer(String(parts.join('')), 'utf8');
                        if (buf.length > 2 && buf[0] === 0x1F && buf[1] === 0x8B) {
                            buf = gunzipLimited(buf);
                            // Also confirm by the size of the result (an older zlib ignores the option).
                            if (buf && buf.length > MAX_GUIDE) { return end('guide too large'); }
                        }
                        end(null, buf.toString('utf8'));
                    } catch (e) { end(guideTooLarge(e) ? 'guide too large' : 'cannot unpack feed: ' + (e && e.message || e)); }
                });
            });
            rq.on('error', function (e) { end(String(e && e.message || e)); });
            rq.on('timeout', function () { rq.destroy(); end('timeout'); });
        } catch (e) { end('feed request failed: ' + (e && e.message || e)); }
    }
    function rebuild(reason) {
        if (!state.xml) { return; }
        // Programmes picked from the guide must stay in memory even when no channel/keyword rule
        // covers them, so add their channels to the parse filter.
        var chans = cfg.channels.slice(), i;
        for (i = 0; i < cfg.reminders.length; i++) {
            if (cfg.reminders[i].ch && chans.indexOf(cfg.reminders[i].ch) === -1) { chans.push(cfg.reminders[i].ch); }
        }
        var parsed = epg.parseFeed(state.xml, {
            now: Date.now(), lookaheadMs: cfg.feed.lookaheadHours * HOUR,
            channels: chans, keywords: cfg.keywords, aliases: state.aliases
        });
        state.channels = parsed.channels;
        state.programs = parsed.programs;
        state.days = epg.scanDays(state.xml);
        if (!hasBaseline) { baseline(); }
        addLog('epg', reason + ': ' + parsed.channels.length + ' channels, ' + parsed.programs.length + ' programmes');
    }
    function baseline() {
        var now = Date.now(), i, p;
        for (i = 0; i < state.programs.length; i++) {
            p = state.programs[i];
            if (epg.tooOld(p, now, cfg.alert.toMin)) { seen[p.key] = true; }
        }
        hasBaseline = true;
        c_seen();
        save();
    }
    function sourceUrl(id) {
        if (id === 'iptv-org') { return URL_IPTV; }
        if (id === 'epg-lat') { return URL_LAT; }
        return cfg.feed.url;
    }
    function aliasesFor(id) { return id === 'primary' ? null : (epg.SOURCE_ALIASES[id] || null); }
    function feedSources() {
        var ids = cfg.feed.source === 'auto' ? ['primary', 'iptv-org', 'epg-lat'] : [cfg.feed.source];
        var out = [], i, url;
        for (i = 0; i < ids.length; i++) {
            url = sourceUrl(ids[i]);
            if (out.indexOf(url) === -1) { out.push({ id: ids[i], url: url }); }
        }
        return out;
    }
    function schedulePoll(ms) {
        clearTimeout(pollTimer);
        if (stopped) { return; }
        pollTimer = setTimeout(function () { pollFeed(false); }, ms);
    }
    function pollFeed(manual) {
        if (stopped) { return; }
        if (manual && state.retryAt && Date.now() < state.retryAt) {
            addLog('epg', 'atualizacao ignorada: guia em pausa ate ' +
                epg.localDate(state.retryAt) + ' ' + epg.localClock(state.retryAt));
            return;
        }
        if (polling) {
            if (manual) { addLog('epg', 'refresh already running'); }
            return;
        }
        polling = true;
        addLog('epg', 'refreshing guide (' + cfg.feed.source + ')');
        var sources = feedSources(), index = 0, retryMs = 0;
        function next() {
            if (stopped) { polling = false; return; }
            if (index >= sources.length) {
                polling = false;
                state.lastError = state.lastError || 'empty guide';
                state.retryAt = retryMs ? Date.now() + retryMs : 0;
                var at = state.retryAt ? (epg.localDate(state.retryAt) + ' ' + epg.localClock(state.retryAt)) : '';
                var text = 'refresh failed: ' + state.lastError + (at ? (' - proxima tentativa ' + at) : '');
                if (text !== state.loggedError) { addLog('epg', text); state.loggedError = text; }
                schedulePoll(retryMs || 5 * MIN);
                return;
            }
            var src = sources[index++];
            getBinary(src.url, function (err, xml, retry) {
                if (!stopped && (!err && xml && xml.length >= 200 && /<programme[\s>]/.test(xml))) {
                    polling = false;
                    state.xml = xml;
                    state.source = src.id;
                    state.aliases = aliasesFor(src.id);
                    state.lastFetch = Date.now();
                    state.lastError = '';
                    state.retryAt = 0;
                    state.loggedError = '';
                    rebuild('guia ' + src.id);
                    refreshApi();
                    schedulePoll(cfg.feed.intervalMin * MIN);
                    if (manual || src.id !== 'primary') { addLog('epg', 'guia de ' + src.id + ' carregada'); }
                    return;
                }
                if (retry) { retryMs = retryMs ? Math.min(retryMs, retry) : retry; }
                state.lastError = String(err || 'empty guide');
                if (sources.length > 1) { addLog('epg', src.id + ': ' + state.lastError); }
                next();
            });
        }
        next();
    }

    // ---- rules -----------------------------------------------------------------------------------
    // One place builds the notification, so the Test button in the panel shows exactly what a
    // real alert for that programme looks like. `remembered` is false for manual tests.
    function announce(p, remembered) {
        if (!p) { return; }
        if (remembered) { seen[p.key] = true; }
        if (!stopped) {
            // Never arrived: forget that it was announced, so a later tick tries again while it is inside its window.
            enqueueNotify(alertBody(p, remembered), remembered ? function () { delete seen[p.key]; c_seen(); save(); } : null);
        }
        addLog(remembered ? 'alert' : 'test', p.ch + ': ' + p.title);
    }
    function alertBody(p, remembered) {
        var desc = p.desc ? ' - ' + clean(p.desc, 90) : '';
        // The hub may only show it while the programme is still inside its window.
        return bannerBody('Vai começar: ' + p.title,
            epgscene.cleanName(p.chName || p.ch) + ' às ' + epg.localClock(p.start) + desc,
            { image: p.image, sourceTime: remembered ? Number(p.start) : 0, ttl: Math.max(60, (p.start + (cfg.alert.toMin || 0) * 60000 - Date.now()) / 1000) });
    }
    // The earliest programme of the list: several can be due at the same time, but only one is
    // announced per cycle.
    function earliest(list) {
        var best = null, i, p;
        if (!(list instanceof Array)) { return null; }
        for (i = 0; i < list.length; i++) {
            p = list[i];
            if (!p) { continue; }
            if (!best || p.start < best.start) { best = p; }
        }
        return best;
    }
    // One alert at a time: only the earliest due programme goes out now. The others stay unseen and
    // are picked up by the next ticks (30 s apart), so a second scene never leaves before the hub
    // has answered the first and the first card has had its time on the screen. A manual test
    // (remembered=false) goes out at once, replacing the card that is showing; it may pass an
    // explicit scene hold (the test buttons use TEST_HOLD) that overrides alert.duration.
    function announceAll(list, remembered, hold) {
        var p = earliest(list);
        if (!p) { return; }
        if (sceneMode()) {
            if (remembered && lastSceneHold > 0 && Date.now() - lastSceneAt < lastSceneHold * 1000) { return; }
            if (remembered) { seen[p.key] = true; }
            if (sendScene([p], remembered, hold)) {
                addLog(remembered ? 'alert' : 'test', sceneSummary([p]));
                return;
            }
            // The scene could not be built: undo the mark (announce() sets it again) and fall back
            // to the text banner.
            if (remembered) { delete seen[p.key]; }
        }
        announce(p, remembered);
    }
    // The Shard language: 'pt' by default, 'en' when the saved config says so. Both the scene and
    // the fake test programmes below follow it, so a real alert and the panel test look the same.
    function lang() { return cfg.lang === 'en' ? 'en' : 'pt'; }
    // The clearly fake programme for the panel's general "Test" button: just one, on a sport channel,
    // sent through announceAll() exactly like a real alert (same scene/banner, same hub enums), so the
    // button previews the real style, but it is never marked as seen, never saved and never touches the
    // real guide. The channel name is plain text.
    function testPrograms() {
        var pt = lang() === 'pt', start = Date.now() + 2 * MIN;
        return [{
            key: 'teste|sport-teste.pt|' + start,
            ch: 'sport-teste.pt', chName: pt ? 'Desporto Teste' : 'Test Sport',
            title: pt ? 'Jogo de Teste' : 'Test Match', desc: '',
            start: start, stop: start + 30 * MIN, image: ''
        }];
    }
    function dropOld() {
        var kept = cfg.reminders.filter(function (r) { return !stale(r.start); });
        if (kept.length !== cfg.reminders.length) { cfg.reminders = kept; save(); }
    }
    function tick() {
        if (stopped) { return; }
        dropOld();
        if (!cfg.enabled) { return; }
        var now = Date.now();
        // Every due programme is a candidate, so announceAll() always finds the earliest start;
        // only that one is sent now and the rest wait for the next ticks.
        var list = epg.due(state.programs, now, cfg.alert.fromMin, cfg.alert.toMin, seen, state.programs.length, cfg);
        if (!list.length) { return; }
        announceAll(list, true);
        c_seen();
        save();
    }
    function publicState() {
        return {
            at: Date.now(), version: VERSION, enabled: cfg.enabled, ruleMode: cfg.ruleMode,
            channelPack: cfg.channelPack, channelsSelected: cfg.channels.length,
            keywords: cfg.keywords.length, reminders: cfg.reminders.length,
            nc: { version: ncVersion },
            window: { fromMin: cfg.alert.fromMin, toMin: cfg.alert.toMin },
            feed: {
                lastFetch: state.lastFetch, lastError: state.lastError, retryAt: state.retryAt,
                source: state.source, configuredSource: cfg.feed.source,
                channels: state.channels.length, programmes: state.programs.length
            },
            next: epg.upcoming(state.programs, Date.now(), 8, cfg),
            notify: { queued: bannerQueue.length, sentMinute: sendTimes.length },
            lastNotify: lastNotifyCopy(),
            log: log.slice(0, 30)
        };
    }

    // ---- Shard interface -------------------------------------------------------------------------
    function start() {
        stopped = false;
        restoreSeen();
        // What is already out of date in the store is removed from it at once.
        save();
        refreshApi();
        pollFeed(false);
        tickTimer = setInterval(tick, 30000);
        apiTimer = setInterval(refreshApi, 10 * MIN);
    }
    function stop() {
        stopped = true;
        clearTimeout(pollTimer);
        clearInterval(tickTimer);
        clearInterval(apiTimer);
        clearTimeout(rebuildTimer);
        clearTimeout(bannerTimer);
        pollTimer = tickTimer = apiTimer = rebuildTimer = bannerTimer = null;
        bannerQueue = [];
        sendTimes = [];
        clearRetries();
    }
    function status() { return { version: VERSION, state: stopped ? 'stopped' : 'running', lastFetch: state.lastFetch }; }

    function route(req, res, sub) {
        var method = String(req.method || 'GET').toUpperCase();
        function qp(name) {
            var m = new RegExp('[?&]' + name + '=([^&]*)').exec(String(req.url || ''));
            return m ? dec(m[1]) : '';
        }
        if (sub === 'ui' && method === 'GET') { sendFile(res, 'ui.html', 'text/html; charset=utf-8'); return true; }
        if (sub === 'state' && method === 'GET') {
            var pub = publicState();
            sendJson(res, 200, {
                config: cfg, status: status(), state: pub, lastNotify: pub.lastNotify,
                enums: { mode: allowedModes, level: allowedLevels, sound: allowedSounds }
            });
            return true;
        }
        if (sub === 'last' && (method === 'GET' || method === 'OPTIONS')) { sendPublicJson(res, 200, publicState()); return true; }
        if (sub === 'channels' && method === 'GET') {
            var q = epg.fold(qp('q'));
            var pack = cfg.channelPack === 'meo' ? epg.meoChannels(state.channels) : state.channels;
            var list = [], i;
            for (i = 0; i < pack.length && list.length < 400; i++) {
                var c = pack[i];
                if (q && epg.fold(c.name).indexOf(q) === -1 && epg.fold(c.id).indexOf(q) === -1) { continue; }
                list.push({ id: c.id, name: c.name, icon: c.icon, selected: cfg.channels.indexOf(c.id) !== -1 });
            }
            sendJson(res, 200, { channels: list, total: pack.length, allTotal: state.channels.length, pack: cfg.channelPack });
            return true;
        }
        if (sub === 'guide' && method === 'GET') {
            if (!state.xml) { return sendJson(res, 200, { channels: [], programs: [], total: 0, error: 'guide not loaded yet' }); }
            var g = epg.guide(state.xml, {
                ch: qp('ch'), date: qp('date'), day: clamp(qp('day'), 0, 6, 0),
                q: qp('q'), limit: 200, aliases: state.aliases
            });
            var gpack = cfg.channelPack === 'meo' ? epg.meoChannels(g.channels) : g.channels;
            sendJson(res, 200, {
                channels: gpack, programs: g.programs, day: g.day, date: g.date,
                today: g.today, days: state.days,
                pack: cfg.channelPack, total: g.programs.length
            });
            return true;
        }
        if (sub === 'config' && method === 'POST') {
            readBody(req, function (body) {
                var next;
                try { next = JSON.parse(body); } catch (e) { return sendJson(res, 400, { error: 'bad json' }); }
                if (!isObj(next)) { return sendJson(res, 400, { error: 'expected an object' }); }
                var old = cfg;
                cfg = applyChanges(next);
                save();
                schedulePoll(cfg.feed.intervalMin * MIN);
                if (old.feed.url !== cfg.feed.url || state.xml) {
                    clearTimeout(rebuildTimer);
                    rebuildTimer = setTimeout(function () { rebuild('config'); }, 0);
                }
                addLog('config', 'saved');
                sendJson(res, 200, { ok: true, config: cfg });
            });
            return true;
        }
        if (sub === 'poll' && method === 'POST') { pollFeed(true); sendJson(res, 200, { ok: true }); return true; }
        if (sub === 'test' && method === 'POST') {
            // Same path as a real alert (announceAll honours the configured mode: a scene when it is
            // glass/overlay/empty, a text banner as the fallback otherwise), with one clearly fake
            // programme (a sport channel) and remembered=false, so nothing is marked as seen or
            // saved. One alert, one programme.
            var samples = testPrograms();
            announceAll(samples, false, TEST_HOLD);
            sendJson(res, 200, { ok: true, programs: samples.length });
            return true;
        }
        if (sub === 'test-program' && method === 'POST') {
            readBody(req, function (body) {
                var d, p = null, i, meta;
                try { d = JSON.parse(body); } catch (e) { return sendJson(res, 400, { error: 'bad json' }); }
                if (!isObj(d) || !d.ch || !(parseInt(d.start, 10) > 0)) {
                    return sendJson(res, 400, { error: 'ch and start are required' });
                }
                // Prefer the cached programme (real channel name, description and image).
                for (i = 0; i < state.programs.length; i++) {
                    if (state.programs[i].ch === d.ch && state.programs[i].start === parseInt(d.start, 10)) {
                        p = state.programs[i]; break;
                    }
                }
                if (!p) {
                    meta = byId(state.channels, d.ch) || { name: d.ch, icon: '' };
                    p = {
                        key: String(d.key || (d.ch + '|' + d.start + '|' + (d.title || ''))),
                        ch: d.ch, chName: meta.name, title: clean(d.title, 120), desc: clean(d.desc, 200),
                        image: d.image || meta.icon || '', start: parseInt(d.start, 10), stop: parseInt(d.stop, 10) || 0
                    };
                }
                announceAll([p], false, TEST_HOLD);
                sendJson(res, 200, { ok: true, title: p.title, ch: p.chName || p.ch });
            });
            return true;
        }
        if (sub === 'clearlog' && method === 'POST') { log.length = 0; sendJson(res, 200, { ok: true }); return true; }
        return false;
    }
    return { start: start, stop: stop, status: status, route: route };
};
