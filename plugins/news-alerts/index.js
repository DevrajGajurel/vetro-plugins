'use strict';
// News (Shard B, id news-alerts): news (RSS/Google News), civil protection (IPMA/ANEPC/Fogos.pt/
// Alerta Portugal) and weather (Open-Meteo/IPMA), sent as banners and scene widgets through the
// Notification Center Shard. Plain ES5 (old TVs run Node 4.4).
// This Shard was split out of the old combined "News" Shard: the football module now lives in
// ../desporto (Shard A). The shared transport (HTTP, the Notification Center sender, helpers,
// scheduler) is required from ../shared/core; the scene builder from ../shared/scenes. A Shard
// never imports the other.
var fs = require('fs');
var path = require('path');

var WX_LAYOUTS = ['samsung', 'ticker', 'lateral', 'rodape'];   // samsung = the TV banner; ticker = now; lateral = next hours (right); rodape = extended forecast (bottom)
var MAX_FEEDS = 12, MAX_PLACES = 10, MAX_WEATHER = 2;
var E = {
    no: String.fromCharCode(0xD83D, 0xDEAB),
    sun: String.fromCharCode(0x2600),
    cloud: String.fromCharCode(0x2601),
    rain: String.fromCharCode(0xD83C, 0xDF27),
    storm: String.fromCharCode(0x26C8),
    warn: String.fromCharCode(0x26A0, 0xFE0F),
    news: String.fromCharCode(0xD83D, 0xDCF0)
};

// Places offered in the panel. Coordinates only; no personal data.
var PLACES = [
    { id: 'lisbon', name: 'Lisboa', lat: 38.7223, lon: -9.1393 },
    { id: 'porto', name: 'Porto', lat: 41.1579, lon: -8.6291 },
    { id: 'braga', name: 'Braga', lat: 41.5454, lon: -8.4265 },
    { id: 'coimbra', name: 'Coimbra', lat: 40.2033, lon: -8.4103 },
    { id: 'faro', name: 'Faro', lat: 37.0194, lon: -7.9304 },
    { id: 'fun-chal', name: 'Funchal', lat: 32.6484, lon: -16.9108 },
    { id: 'ponta', name: 'Ponta Delgada', lat: 37.7412, lon: -25.6756 },
    { id: 'madrid', name: 'Madrid', lat: 40.4168, lon: -3.7038 },
    { id: 'barcelona', name: 'Barcelona', lat: 41.3874, lon: 2.1686 },
    { id: 'london', name: 'London', lat: 51.5074, lon: -0.1278 },
    { id: 'paris', name: 'Paris', lat: 48.8566, lon: 2.3522 },
    { id: 'rome', name: 'Roma', lat: 41.9028, lon: 12.4964 }
];
var WEATHER_PROVIDERS = [
    { id: 'openmeteo', name: 'Open-Meteo (no key)' },
    { id: 'ipma', name: 'IPMA (Portugal, no key)' }
];
var WEATHER_WHEN = [
    { id: 'always', name: 'Always' },
    { id: 'morning', name: 'Morning until 10h (today)' },
    { id: 'night', name: 'Night after 18h (tomorrow)' },
    { id: 'both', name: 'Morning until 9:30 and night after 20h' }
];
// IPMA warning areas (idAreaAviso -> district), from the official distrits-islands.json feed.
var CIV_AREAS = [
    { id: 'ACE', name: 'Angra do Hero\u00EDsmo' }, { id: 'AOC', name: 'Santa Cruz das Flores' },
    { id: 'AOR', name: 'Vila do Porto' }, { id: 'AVR', name: 'Aveiro' },
    { id: 'BGC', name: 'Bragan\u00E7a' }, { id: 'BJA', name: 'Beja' },
    { id: 'BRG', name: 'Braga' }, { id: 'CBO', name: 'Castelo Branco' },
    { id: 'CBR', name: 'Coimbra' }, { id: 'EVR', name: '\u00C9vora' },
    { id: 'FAR', name: 'Faro' }, { id: 'GDA', name: 'Guarda' },
    { id: 'LRA', name: 'Leiria' }, { id: 'LSB', name: 'Lisboa' },
    { id: 'MCS', name: 'Funchal' }, { id: 'MPS', name: 'Porto Santo' },
    { id: 'PTG', name: 'Portalegre' }, { id: 'PTO', name: 'Porto' },
    { id: 'STB', name: 'Set\u00FAbal' }, { id: 'STM', name: 'Santar\u00E9m' },
    { id: 'VCT', name: 'Viana do Castelo' }, { id: 'VIS', name: 'Viseu' },
    { id: 'VRL', name: 'Vila Real' }
];
// Public RSS feeds, no key, all verified reachable from the TV network. Reuters and AP have no
// public RSS any more, so they go through Google News, which indexes their articles.
var GN = 'https://news.google.com/rss/search?q=';
var FEEDS = [
    { id: 'rtp', name: 'RTP Noticias (PT)', url: 'https://www.rtp.pt/noticias/rss' },
    { id: 'publico', name: 'Publico (PT)', url: 'https://feeds.feedburner.com/PublicoRSS' },
    { id: 'observador', name: 'Observador (PT)', url: 'https://observador.pt/feed/' },
    { id: 'nam', name: 'Not\u00EDcias ao Minuto (PT)', url: 'https://www.noticiasaominuto.com/rss/ultima-hora' },
    { id: 'record', name: 'Record (PT, desporto)', url: 'https://www.record.pt/rss' },
    { id: 'maisfutebol', name: 'Maisfutebol (PT, desporto)', url: 'https://maisfutebol.iol.pt/rss' },
    { id: 'cmtv', name: 'CMTV (PT)', url: 'https://www.cmjornal.pt/rss' },
    { id: 'bbc', name: 'BBC World (EN)', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    { id: 'cnn', name: 'CNN (EN)', url: 'http://rss.cnn.com/rss/edition.rss' },
    { id: 'sky', name: 'Sky News (EN)', url: 'https://feeds.skynews.com/feeds/rss/world.xml' },
    { id: 'nyt', name: 'New York Times (EN)', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml' },
    { id: 'wsj', name: 'Wall Street Journal (EN)', url: 'https://feeds.a.dj.com/rss/RSSWorldNews.xml' },
    { id: 'espn', name: 'ESPN (EN, desporto)', url: 'https://www.espn.com/espn/rss/news' },
    { id: 'reuters', name: 'Reuters (via Google News)', url: GN + 'site:reuters.com&hl=en-US&gl=US&ceid=US:en' },
    { id: 'ap', name: 'AP (via Google News)', url: GN + 'site:apnews.com&hl=en-US&gl=US&ceid=US:en' },
    { id: 'gnewspt', name: 'Google News (PT)', url: 'https://news.google.com/rss?hl=pt-PT&gl=PT&ceid=PT:pt-150' },
    { id: 'gnewscaldas', name: 'Caldas da Rainha', url: GN + '%22Caldas%20da%20Rainha%22%20when%3A2d&hl=pt-PT&gl=PT&ceid=PT:pt-150', ticker: true, maxAge: 86400000, must: 'caldas' }
];
var ALERT_FIELDS = ['mode', 'seconds', 'sound', 'volume'];
var DEFAULTS = {
    modules: { weather: false, news: false },
    civ: {
        enabled: false, district: 'LRA', concelho: '', fires: true, alertapt: true,
        levels: { yellow: false, orange: true, red: true },
        anepc: true, endNotice: true, style: 'pill',   // style: 'pill' (neutral card, coloured pill) or 'color' (card all in the level colour)
        interval: 10, seconds: 0, sound: '', mode: '', volume: 0
    },
    weather: { places: [{ id: 'lisbon', name: 'Lisboa', lat: 38.7223, lon: -9.1393, when: 'always' }], provider: 'openmeteo', interval: 60, seconds: 0, sound: '', mode: '', volume: 0,
        layout: 'square', show: { now: true, tomorrow: true, hours: true, days: true },
        // By default the normal weather sends (the existing slots/windows) go out as a ticker
        // (mode 'ticker', category 'weather'); the banner replaces the ticker only in the hour
        // beginning at bannerMorning and in the hour beginning at bannerEvening. With style
        // 'banner' every normal send is the banner, exactly as before. `layout`/`mode` apply to
        // the banner sends; the proactive advance warnings keep their own thresholds and always
        // go out as a banner. An old saved config without these fields reads exactly these
        // defaults: cfg() normalises on read and writes nothing back, so what is stored stays
        // untouched until the user saves something in the panel.
        morning: 'lateral', day: 'ticker', evening: 'rodape', bannerMorning: '08:00', bannerEvening: '20:00',
        proactive: { enabled: true, minutes: 120, rain: true, wind: true, heat: true, storm: true,
            rainPct: 60, windKmh: 50, heatC: 35, stormCode: 95 } },
    news: { feeds: ['gnewspt'], interval: 30, seconds: 0, count: 1, sound: '', mode: '', volume: 0, textSize: 'normal',
        logo: true, filter: true, breaking: true, sequence: true,
        // filter drops summaries/opinion headlines (the ignore list) and, when `keep` has
        // entries, headlines matching none of them; breaking announces urgent or
        // cross-confirmed stories. Both lists hold folded entries (no accents); an empty
        // keep list passes everything through, exactly as a config without the field does.
        ignore: ['as noticias das', 'noticias das', 'resumo', 'opiniao', 'comentario', 'editorial', 'cronica', 'podcast', 'horoscopo', 'agenda'],
        keep: [] },
    lang: 'en'
};
var TXT = {
    en: {
        test: 'Test', weather: 'Weather', news: 'News', rain: 'Rain',
        wxNow: 'Now', wxFcToday: 'Forecast today', wxFcTomorrow: 'Forecast tomorrow',
        today: 'today', tomorrow: 'tomorrow', weatherSoon: 'Weather ahead',
        wRain: 'Rain', wWind: 'Wind', wHeat: 'Heat', wStorm: 'Thunderstorm'
    },
    pt: {
        test: 'Teste', weather: 'Tempo', news: 'Not\u00EDcias',
        rain: 'Chuva',
        wxNow: 'Agora', wxFcToday: 'Previs\u00E3o hoje', wxFcTomorrow: 'Previs\u00E3o amanh\u00E3',
        today: 'hoje', tomorrow: 'amanh\u00E3', weatherSoon: 'Tempo a caminho',
        wRain: 'Chuva', wWind: 'Vento', wHeat: 'Calor', wStorm: 'Trovoada'
    }
};

module.exports = function (ctx) {
    // Shown next to the panel title. Read once from the manifest so it cannot drift from the bundle.
    var VERSION = '';
    try { VERSION = String(JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8')).version || ''); } catch (e) { VERSION = ''; }
    var status = {
        weather: { at: 0, error: '', line: '', state: '', next: 0, source: '' },
        civ: { at: 0, error: '', line: '', state: '', next: 0, source: '' },
        news: { at: 0, error: '', line: '', state: '', next: 0, source: '' }
    };
    var civAlerts = [];
    // Civil protection memory, kept in ctx.config: when each notice was first seen, when an
    // Alerta Portugal notice was last announced, and which sources were read at least once.
    var civSeen = {}, civAnnounced = {}, civBase = {}, civQuiet = false;
    // End of an IPMA warning (feature 2.5): `civLive` holds every orange/red IPMA warning that was
    // actually announced and has not ended yet (key -> {at, type, area, level, startsAt}); when such
    // a warning leaves the list (or its end time passes) its scene is dismissed and one short end
    // notice is sent. `civEnded` (key -> when) is the once-only guard for that notice. Both live in
    // the same persisted civMemory as seen/announced/base, with the same entry limit, and an old
    // config without them simply starts with empty maps.
    var civEnded = {}, civLive = {};
    // Anything older than this is out of date: not sent, not shown. Alerta Portugal occurrences
    // carry no date, so the same one counts as new again this long after its last announcement
    // instead of dropping out of the list after the stale hour.
    var STALE_MS = 3600000, CIV_SEEN_MAX = 200, AP_REPEAT_MS = 6 * 3600000;
    var weatherAt = 0;
    var historyAt = 0, historySnapshot = null;   // news history (newsSeen baseline) persistence

    // ---- shared core ---------------------------------------------------------------------------------------------------------
    // HTTP, the Notification Center sender (rate limit + retry), the small helpers and the
    // per-module scheduler all live in shared/core.js. The Shard injects only its own module
    // pollers, its enable check and its status object; the rest is generic transport.
    var core = require('./shared/core')({
        pollers: {
            civ: function (manual) { pollCiv(!!manual); },
            weather: function (manual) { pollWeather(!!manual); },
            news: function (manual) { pollNews(!!manual); }
        },
        all: ['news', 'civ', 'weather'],
        isEnabled: function (name) { return name === 'civ' ? !!cfg().civ.enabled : !!cfg().modules[name]; },
        status: status,
        dir: __dirname,
        source: 'tv-info'   // Shard B is a new hub emitter, so the NC has its own sound/theme/queue
    });
    // Local aliases keep the module code below unchanged: it still calls clean(), banner(),
    // schedule() and friends by their old names, which now point into the shared core.
    var clean = core.clean, clamp = core.clamp, byId = core.byId, dec = core.dec,
        decodeEnt = core.decodeEnt, stripTags = core.stripTags, cutWord = core.cutWord,
        sendJson = core.sendJson, sendPublicJson = core.sendPublicJson, readBody = core.readBody,
        addLog = core.addLog, normSound = core.normSound, normMode = core.normMode,
        sameValue = core.sameValue, configChanged = core.configChanged, withoutAt = core.withoutAt,
        getJson = core.getJson, getRaw = core.getRaw, getUrl = core.getUrl,
        banner = core.banner, schedule = core.schedule, poll = core.poll, kick = core.kick,
        refreshApi = core.refreshApi, clearSceneDismiss = core.clearSceneDismiss, scheduleDismiss = core.scheduleDismiss, sendFile = core.sendFile;

    var newsscene = require('./newsscene');
    var logos = require('./logos');
    // A logo kept as an own symbol only exists on a TV where it was uploaded; elsewhere the public address is used.
    function logoUrl(id) {
        var u = logos.logoUrl(id);
        if (u === 'symbol:nam' && !core.hasOwnSymbol('nam')) { return 'https://noticiasaominuto-img.com/meta/apple-touch-icon.png'; }
        return u;
    }
    var newsApi = require('./news')({
        getUrl: getUrl, clean: clean, cutWord: cutWord, stripTags: stripTags, byId: byId,
        FEEDS: FEEDS, MAX_FEEDS: MAX_FEEDS,
        TXT: TXT, E: E, banner: banner, addLog: addLog,
        cfg: cfg, status: status, schedule: schedule, persistHistory: persistHistory,
        isRunning: core.isRunning,
        hasScene: core.hasScene,
        hasImage2: core.hasImage2,
        tickerMax: core.tickerMax,
        newsscene: newsscene,
        logoUrl: logoUrl,
        logoRatio: logos.logoRatio,
        logoPlate: logos.logoPlate
    });
    // Pure ES5 scene builder: it never sends anything and holds no state. Only used when the hub
    // advertises the feature; an invalid scene is dropped and the normal banner goes out instead.
    var scenes = require('./shared/scenes');
    var wxscene = require('./wxscene');
    var civscene = require('./civscene');
    function pollNews(manual, burst) { return newsApi.pollNews(manual, burst); }

    // ---- config ----------------------------------------------------------------------------------------------------------------
    function rawCfg() { return ctx.config.get() || {}; }
    // A custom place is just a name and coordinates, added from the panel by searching Open-Meteo's
    // geocoder. The id comes from that geocoder (`c` + its numeric id), so a name can be typed in
    // Portuguese and the coordinates are never guessed by the user.
    function normPlace(x) {
        if (!x || typeof x !== 'object') { return null; }
        var id = String(x.id || '');
        if (!/^c\d{1,12}$/.test(id)) { return null; }
        var lat = parseFloat(x.lat), lon = parseFloat(x.lon);
        var name = clean(x.name || '', 60).trim();
        if (!name || !(lat >= -90 && lat <= 90) || !(lon >= -180 && lon <= 180)) { return null; }
        return { id: id, name: name, lat: lat, lon: lon };
    }
    // The weather has two fixed place slots. A slot carries the full place (built-in or custom)
    // plus its own schedule: `when` (when to notify).
    function customPlaces(c) {
        var list = (c && c.weather && c.weather.places) || [], out = [], i;
        for (i = 0; i < list.length; i++) {
            if (list[i] && String(list[i].id || '').charAt(0) === 'c') { out.push(list[i]); }
        }
        return out;
    }
    function allPlaces(c) { return PLACES.concat(customPlaces(c)); }
    // A place id resolves against the built-in list first, then against a pool of custom places.
    function resolvePlace(id, pool) {
        var p = byId(PLACES, id);
        if (p) { return { id: p.id, name: p.name, lat: p.lat, lon: p.lon }; }
        return byId(pool || [], id) || null;
    }
    function normWeatherSlot(x, pool, defWhen) {
        if (!x || typeof x !== 'object') { return null; }
        var id = String(x.id || ''), base = resolvePlace(id, pool);
        if (!base) { return null; }
        return { id: base.id, name: base.name, lat: base.lat, lon: base.lon,
            when: byId(WEATHER_WHEN, x.when) ? x.when : (defWhen || 'always') };
    }
    function buildPlaces(slot1Id, customList, defWhen) {
        var out = [], seen = {}, i, p;
        p = normWeatherSlot({ id: slot1Id }, customList, defWhen);
        if (p && !seen[p.id]) { seen[p.id] = true; out.push(p); }
        for (i = 0; i < (customList || []).length && out.length < MAX_WEATHER; i++) {
            p = normWeatherSlot(customList[i], customList, defWhen);
            if (p && !seen[p.id]) { seen[p.id] = true; out.push(p); }
        }
        return out;
    }
    // Temas escondidos: tal como vem no feed (maiusculas e acentos contam).
    function normTopics(list) {
        var out = [], i, t;
        for (i = 0; Array.isArray(list) && i < list.length && out.length < 40; i++) {
            t = String(list[i]).trim().slice(0, 40);
            if (t && out.indexOf(t) < 0) { out.push(t); }
        }
        return out;
    }
    // The ignore/keep word lists: at most 30 entries of at most 40 characters, trimmed, no
    // empties, no dupes. One normaliser for both lists, so they can never drift apart.
    function normWordList(list, def) {
        var out = [], i, raw, s;
        if (!Array.isArray(list)) { list = def; }
        for (i = 0; i < list.length && out.length < 30; i++) {
            raw = String(list[i] == null ? '' : list[i]).trim();
            s = clean(raw, 40);
            if (s && out.indexOf(s) < 0) { out.push(s); }
        }
        return out;
    }
    // A HH:MM clock time, the same strict shape everywhere it is read: anything else falls back to
    // the default on read and is refused by applyConfig when the panel posts it.
    function normHour(v, def) {
        var m = /^([01]\d|2[0-3]):[0-5]\d$/.exec(String(v == null ? '' : v));
        return m ? m[0] : def;
    }
    function hourMins(s) {
        var p = String(s || '').split(':');
        return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
    }
    // The settings as stored. cfg() below is what a send uses.
    function baseCfg() {
        var r = rawCfg(), d = DEFAULTS, o = {
            lang: r.lang === 'pt' ? 'pt' : 'en',
            modules: {}, weather: {}, news: {}
        };
        var m = r.modules || {}, w = r.weather || {}, n = r.news || {};
        o.modules.weather = typeof m.weather === 'boolean' ? m.weather : d.modules.weather;
        o.modules.news = typeof m.news === 'boolean' ? m.news : d.modules.news;

        var savedCiv = !!(r.civ && typeof r.civ === 'object'), cv = savedCiv ? r.civ : {};
        o.civ = {
            // A fresh install has civil protection off. An installation that already saved a `civ`
            // block keeps exactly what it had, including the old implicit "on" without the field.
            enabled: savedCiv ? !(cv.enabled === false) : d.civ.enabled,
            district: byId(CIV_AREAS, cv.district) ? cv.district : d.civ.district,
            concelho: clean(cv.concelho == null ? d.civ.concelho : cv.concelho, 60),
            fires: cv.fires == null ? d.civ.fires : cv.fires === true, alertapt: cv.alertapt == null ? d.civ.alertapt : cv.alertapt === true,
            levels: {}, anepc: !(cv.anepc === false),
            endNotice: typeof cv.endNotice === 'boolean' ? cv.endNotice : d.civ.endNotice,
            style: cv.style === 'color' ? 'color' : 'pill',
            interval: clamp(cv.interval, 5, 240, d.civ.interval),
            seconds: clamp(cv.seconds, 0, 60, d.civ.seconds),
            sound: normSound(cv.sound),
            mode: normMode(cv.mode, d.civ.mode),
            volume: clamp(cv.volume, 0, 100, d.civ.volume)
        };
        Object.keys(d.civ.levels).forEach(function (k) {
            o.civ.levels[k] = typeof (cv.levels && cv.levels[k]) === 'boolean' ? cv.levels[k] : d.civ.levels[k];
        });

        // Two fixed place slots (max 2). A new config carries `places`; an old config with a single
        // `place` and a `custom` list migrates: the selected place and the first custom become
        // slots 1 and 2, the rest is dropped, and the old global `when` applies to both.
        var wpl = Array.isArray(w.places) ? w.places : null;
        var wCustom = Array.isArray(w.custom) ? w.custom : [];
        var defWhen = byId(WEATHER_WHEN, w.when) ? w.when : d.weather.places[0].when;
        var src = wpl ? wpl.slice(0) : [], seenWp = {}, wp, i;
        if (!wpl) {
            if (w.place) { src.push({ id: w.place }); }
            for (i = 0; i < wCustom.length; i++) { src.push({ id: wCustom[i] && wCustom[i].id }); }
        }
        o.weather.places = [];
        for (i = 0; i < src.length && o.weather.places.length < MAX_WEATHER; i++) {
            wp = normWeatherSlot(src[i], wpl ? wpl : wCustom, defWhen);
            if (wp && !seenWp[wp.id]) { seenWp[wp.id] = true; o.weather.places.push(wp); }
        }
        if (!o.weather.places.length) { o.weather.places = [normWeatherSlot(d.weather.places[0], wCustom, defWhen)]; }
        // Backward-compatible views (the panel used these before two place slots existed).
        o.weather.place = o.weather.places[0] ? o.weather.places[0].id : d.weather.places[0].id;
        o.weather.custom = customPlaces(o);
        o.weather.when = o.weather.places[0] ? o.weather.places[0].when : defWhen;
        o.weather.interval = clamp(w.interval, 5, 240, d.weather.interval);
        o.weather.seconds = clamp(w.seconds, 0, 30, d.weather.seconds);
        o.weather.sound = normSound(w.sound);
        o.weather.mode = normMode(w.mode, d.weather.mode);
        o.weather.volume = clamp(w.volume, 0, 100, d.weather.volume);
        o.weather.provider = byId(WEATHER_PROVIDERS, w.provider) ? w.provider : d.weather.provider;
        ['morning', 'day', 'evening'].forEach(function (k) { o.weather[k] = WX_LAYOUTS.indexOf(w[k]) >= 0 ? w[k] : d.weather[k]; });
        o.weather.mode = '';   // the form decides; an old saved mode is ignored
        var wsh = w.show || {};
        o.weather.show = { now: wsh.now !== false, tomorrow: wsh.tomorrow !== false, hours: wsh.hours !== false, days: wsh.days !== false };
        o.weather.bannerMorning = normHour(w.bannerMorning, d.weather.bannerMorning);
        o.weather.bannerEvening = normHour(w.bannerEvening, d.weather.bannerEvening);
        var wp = w.proactive || {}, dwp = d.weather.proactive;
        o.weather.proactive = {
            enabled: !(wp.enabled === false),
            minutes: clamp(wp.minutes, 30, 180, dwp.minutes),
            rain: wp.rain !== false, wind: wp.wind !== false,
            heat: wp.heat !== false, storm: wp.storm !== false,
            rainPct: clamp(wp.rainPct, 10, 100, dwp.rainPct),
            windKmh: clamp(wp.windKmh, 10, 120, dwp.windKmh),
            heatC: clamp(wp.heatC, 20, 50, dwp.heatC),
            stormCode: clamp(wp.stormCode, 80, 99, dwp.stormCode)
        };

        o.news.feeds = [];
        var feeds = Array.isArray(n.feeds) ? n.feeds : (n.feed ? [n.feed] : d.news.feeds);
        for (i = 0; i < feeds.length && o.news.feeds.length < MAX_FEEDS; i++) {
            if (byId(FEEDS, String(feeds[i])) && o.news.feeds.indexOf(String(feeds[i])) < 0) { o.news.feeds.push(String(feeds[i])); }
        }
        if (!o.news.feeds.length) { o.news.feeds = d.news.feeds.slice(0); }
        o.news.interval = clamp(n.interval, 5, 240, d.news.interval);
        o.news.seconds = clamp(n.seconds, 0, 30, d.news.seconds);
        o.news.count = clamp(n.count, 1, 3, d.news.count);
        o.news.sound = normSound(n.sound);
        o.news.mode = normMode(n.mode, d.news.mode);
        o.news.volume = clamp(n.volume, 0, 100, d.news.volume);
        o.news.textSize = n.textSize === 'large' ? 'large' : 'normal';
        // Only a boolean switches the logo off; a saved value of any other type (or none at all,
        // which is what an installation from before this option has) keeps the default: on.
        o.news.logo = typeof n.logo === 'boolean' ? n.logo : d.news.logo;
        o.news.filter = typeof n.filter === 'boolean' ? n.filter : d.news.filter;
        o.news.breaking = typeof n.breaking === 'boolean' ? n.breaking : d.news.breaking;
        o.news.sequence = typeof n.sequence === 'boolean' ? n.sequence : d.news.sequence;
        o.news.ignore = normWordList(n.ignore, d.news.ignore);
        o.news.hidden = normTopics(n.hidden);
        o.news.keep = normWordList(n.keep, d.news.keep);
        // Only present once saved: an older configuration keeps its per-module values untouched.
        if (r.common && typeof r.common === 'object') { o.common = normCommon(r.common); }
        return o;
    }
    function normCommon(x) {
        return { on: x.on === true, mode: normMode(x.mode, ''), seconds: clamp(x.seconds, 0, 30, 0),
            sound: normSound(x.sound), volume: clamp(x.volume, 0, 100, 0) };
    }
    // With "same for all three" on, the common block replaces mode/seconds/sound/volume of every
    // module for sending; the per-module values stay stored and come back when it is switched off.
    function useCommon(o) {
        ['civ', 'weather', 'news'].forEach(function (k) {
            ALERT_FIELDS.forEach(function (x) { o[k][x] = o.common[x]; });
        });
    }
    function cfg() {
        var o = baseCfg();
        if (o.common && o.common.on) { useCommon(o); }
        return o;
    }
    function publicCfg() {
        var o = baseCfg();
        o.topics = newsApi.topics();
        o.version = VERSION;
        o.places = allPlaces(o);
        o.civAreas = CIV_AREAS;
        o.weatherProviders = WEATHER_PROVIDERS;
        o.weatherWhen = WEATHER_WHEN;
        o.maxWeather = MAX_WEATHER;
        o.feeds = FEEDS;
        o.modes = core.modes();
        o.sounds = core.sounds();         // for the Sound selects in the panel
        o.weatherLayouts = WX_LAYOUTS.slice(0);
        
        o.scene = core.hasScene();        // the panel hides the layout card on an old hub
        return o;
    }
    // The clean, copyable configuration for the panel's Backup card (GET /api/config): only the
    // settings themselves, from the normalised cfg() - no version, catalogues (feeds/places/modes/
    // sounds), scene flag or derived weather views (place/custom/when), and never a key or token
    // (cfg() reads no secret). defaultCfg() is the same clean shape with the initial values, so the
    // card's Reset can POST it through the validated POST /api/config route, as the EPG shard does.
    function exportCfg() {
        var o = baseCfg(), w = o.weather;
        var out = {
            lang: o.lang, modules: o.modules, civ: o.civ,
            weather: {
                places: w.places, provider: w.provider, morning: w.morning, day: w.day, evening: w.evening,
                bannerMorning: w.bannerMorning, bannerEvening: w.bannerEvening,
                show: w.show, interval: w.interval, seconds: w.seconds, sound: w.sound, mode: w.mode, volume: w.volume,
                proactive: w.proactive
            },
            news: o.news
        };
        if (o.common) { out.common = o.common; }
        return out;
    }
    function defaultCfg() {
        var d = JSON.parse(JSON.stringify(DEFAULTS));
        return { lang: d.lang, modules: d.modules, common: { on: true, mode: '', seconds: 0, sound: '', volume: 0 },
            civ: d.civ, weather: d.weather, news: d.news };
    }

    function setsAlert(m) { return ALERT_FIELDS.some(function (x) { return m[x] !== undefined; }); }

    // Validate and apply a panel config body onto the normalised `c`. This is the single place both
    // POST /api/config and POST /api/migrate go through, so the migration can never drift from the
    // panel's own rules. Returns null when the body was applied, or an error message the caller
    // sends as HTTP 400. Unknown top-level keys (football, sim, keys, ...) are simply not read.
    function applyConfig(b, c) {
        // Wrong types must be refused instead of silently clamped to a default.
        var numeric = [
            ['weather', 'interval'], ['weather', 'seconds'], ['weather', 'volume'],
            ['weather', 'proactive', 'minutes'], ['weather', 'proactive', 'rainPct'],
            ['weather', 'proactive', 'windKmh'], ['weather', 'proactive', 'heatC'], ['weather', 'proactive', 'stormCode'],
            ['weather', 'alert', 'windKmh'], ['weather', 'alert', 'rainPct'],
            ['weather', 'alert', 'heatC'], ['weather', 'alert', 'coldC'], ['weather', 'alert', 'stormCode'],
            ['news', 'interval'], ['news', 'seconds'], ['news', 'count'], ['news', 'volume'],
            ['civ', 'interval'], ['civ', 'seconds'], ['civ', 'volume'], ['common', 'seconds'], ['common', 'volume']
        ];
        for (var np = 0; np < numeric.length; np++) {
            var node = b, ni;
            for (ni = 0; ni < numeric[np].length && node; ni++) { node = node[numeric[np][ni]]; }
            if (node !== undefined && typeof node !== 'number') {
                return 'expected a number: ' + numeric[np].join('.');
            }
        }
        var we = b.weather || {}, ne = b.news || {}, mo = b.modules || {}, cv = b.civ || {};
        if (b.common !== undefined) {
            if (!b.common || typeof b.common !== 'object' || Array.isArray(b.common)) { return 'common must be an object'; }
            var cm = c.common || { on: false, mode: '', seconds: 0, sound: '', volume: 0 }, merged = {};
            Object.keys(cm).forEach(function (k) { merged[k] = b.common[k] === undefined ? cm[k] : b.common[k]; });
            c.common = normCommon(merged);
        } else if (c.common && c.common.on && [we, ne, cv].some(setsAlert)) {
            // A body from before the common block (old export, other client) sets per-module values:
            // keep what is in force for the rest and let these apply.
            useCommon(c);
            delete c.common;
        }
        if (b.lang === 'en' || b.lang === 'pt') { c.lang = b.lang; }
        Object.keys(c.modules).forEach(function (k) { if (typeof mo[k] === 'boolean') { c.modules[k] = mo[k]; } });

        if (we.places !== undefined) {
            if (!Array.isArray(we.places)) { return 'places must be a list'; }
            if (we.places.length > MAX_WEATHER) { return 'too many places'; }
            var npl = [], nseen = {}, ni2, nslot;
            for (ni2 = 0; ni2 < we.places.length; ni2++) {
                nslot = normWeatherSlot(we.places[ni2], we.places, 'always');
                if (!nslot) { return 'unknown place'; }
                if (!nseen[nslot.id]) { nseen[nslot.id] = true; npl.push(nslot); }
            }
            c.weather.places = npl;
        } else if (we.custom !== undefined) {
            if (!Array.isArray(we.custom)) { return 'custom must be a list'; }
            if (we.custom.length > MAX_PLACES) { return 'too many places'; }
            var cpl = [], cseen = {}, cj, cn;
            for (cj = 0; cj < we.custom.length; cj++) {
                cn = normPlace(we.custom[cj]);
                if (!cn) { return 'bad place'; }
                if (!cseen[cn.id]) { cseen[cn.id] = true; cpl.push(cn); }
            }
            // Rebuild the slots from the new custom list plus the kept selected place.
            var slot1 = c.weather.places[0] ? c.weather.places[0].id : DEFAULTS.weather.places[0].id;
            var defWhen2 = c.weather.places[0] ? c.weather.places[0].when : 'always';
            if (slot1.charAt(0) === 'c' && !byId(cpl, slot1)) { slot1 = DEFAULTS.weather.places[0].id; }
            c.weather.places = buildPlaces(slot1, cpl, defWhen2);
        }
        if (typeof cv.enabled === 'boolean') { c.civ.enabled = cv.enabled; }
        if (cv.district !== undefined) {
            if (!byId(CIV_AREAS, cv.district)) { return 'unknown district'; }
            c.civ.district = cv.district;
        }
        if (cv.levels && typeof cv.levels === 'object') {
            Object.keys(c.civ.levels).forEach(function (k) {
                if (typeof cv.levels[k] === 'boolean') { c.civ.levels[k] = cv.levels[k]; }
            });
        }
        if (typeof cv.anepc === 'boolean') { c.civ.anepc = cv.anepc; }
        if (typeof cv.endNotice === 'boolean') { c.civ.endNotice = cv.endNotice; }
        if (cv.style !== undefined) {
            if (cv.style !== 'pill' && cv.style !== 'color') { return 'civ.style must be pill or color'; }
            c.civ.style = cv.style;
        }
        if (typeof cv.fires === 'boolean') { c.civ.fires = cv.fires; }
        if (typeof cv.alertapt === 'boolean') { c.civ.alertapt = cv.alertapt; }
        if (cv.concelho !== undefined) { c.civ.concelho = clean(cv.concelho, 60); }
        if (cv.interval !== undefined) { c.civ.interval = clamp(cv.interval, 5, 240, c.civ.interval); }
        if (cv.seconds !== undefined) { c.civ.seconds = clamp(cv.seconds, 0, 60, c.civ.seconds); }
        if (cv.sound !== undefined) { c.civ.sound = normSound(cv.sound); }
        if (cv.mode !== undefined) { c.civ.mode = normMode(cv.mode, c.civ.mode); }
        if (cv.volume !== undefined) { c.civ.volume = clamp(cv.volume, 0, 100, c.civ.volume); }

        if (we.place !== undefined && we.places === undefined) {
            var cust2 = customPlaces(c);
            if (!byId(PLACES, we.place) && !byId(cust2, we.place)) { return 'unknown place'; }
            var defWhen3 = c.weather.places[0] ? c.weather.places[0].when : 'always';
            c.weather.places = buildPlaces(we.place, cust2, defWhen3);
        }
        if (we.interval !== undefined) { c.weather.interval = clamp(we.interval, 5, 240, c.weather.interval); }
        if (we.seconds !== undefined) { c.weather.seconds = clamp(we.seconds, 0, 30, c.weather.seconds); }
        if (we.sound !== undefined) { c.weather.sound = normSound(we.sound); }
        if (we.mode !== undefined) { c.weather.mode = normMode(we.mode, c.weather.mode); }
        if (we.volume !== undefined) { c.weather.volume = clamp(we.volume, 0, 100, c.weather.volume); }
        if (we.provider !== undefined) {
            if (!byId(WEATHER_PROVIDERS, we.provider)) { return 'unknown weather provider'; }
            c.weather.provider = we.provider;
        }
        if (we.when !== undefined) {
            if (!byId(WEATHER_WHEN, we.when)) { return 'unknown weather schedule'; }
            for (var wj = 0; wj < c.weather.places.length; wj++) { c.weather.places[wj].when = we.when; }
        }
        var badForm = ['morning', 'day', 'evening'].filter(function (k) { return we[k] !== undefined && WX_LAYOUTS.indexOf(we[k]) < 0; })[0];
        if (badForm) { return 'unknown weather form'; }
        ['morning', 'day', 'evening'].forEach(function (k) { if (we[k] !== undefined) { c.weather[k] = we[k]; } });
        if (we.bannerMorning !== undefined) {
            if (normHour(we.bannerMorning, '') !== we.bannerMorning) { return 'bad bannerMorning time'; }
            c.weather.bannerMorning = we.bannerMorning;
        }
        if (we.bannerEvening !== undefined) {
            if (normHour(we.bannerEvening, '') !== we.bannerEvening) { return 'bad bannerEvening time'; }
            c.weather.bannerEvening = we.bannerEvening;
        }
        if (we.show && typeof we.show === 'object') {
            Object.keys(c.weather.show).forEach(function (k) { if (typeof we.show[k] === 'boolean') { c.weather.show[k] = we.show[k]; } });
        }
        if (we.proactive && typeof we.proactive === 'object') {
            var wpa = we.proactive;
            if (typeof wpa.enabled === 'boolean') { c.weather.proactive.enabled = wpa.enabled; }
            if (wpa.minutes !== undefined) { c.weather.proactive.minutes = clamp(wpa.minutes, 30, 180, c.weather.proactive.minutes); }
            if (typeof wpa.rain === 'boolean') { c.weather.proactive.rain = wpa.rain; }
            if (typeof wpa.wind === 'boolean') { c.weather.proactive.wind = wpa.wind; }
            if (typeof wpa.heat === 'boolean') { c.weather.proactive.heat = wpa.heat; }
            if (typeof wpa.storm === 'boolean') { c.weather.proactive.storm = wpa.storm; }
            if (wpa.rainPct !== undefined) { c.weather.proactive.rainPct = clamp(wpa.rainPct, 10, 100, c.weather.proactive.rainPct); }
            if (wpa.windKmh !== undefined) { c.weather.proactive.windKmh = clamp(wpa.windKmh, 10, 120, c.weather.proactive.windKmh); }
            if (wpa.heatC !== undefined) { c.weather.proactive.heatC = clamp(wpa.heatC, 20, 50, c.weather.proactive.heatC); }
            if (wpa.stormCode !== undefined) { c.weather.proactive.stormCode = clamp(wpa.stormCode, 80, 99, c.weather.proactive.stormCode); }
        }

        if (ne.feeds !== undefined) {
            if (!Array.isArray(ne.feeds)) { return 'feeds must be a list'; }
            var k2, fl = [];
            for (k2 = 0; k2 < ne.feeds.length && fl.length < MAX_FEEDS; k2++) {
                if (!byId(FEEDS, String(ne.feeds[k2]))) { return 'unknown feed'; }
                if (fl.indexOf(String(ne.feeds[k2])) < 0) { fl.push(String(ne.feeds[k2])); }
            }
            if (!fl.length) { return 'choose at least one feed'; }
            c.news.feeds = fl;
        }
        if (ne.interval !== undefined) { c.news.interval = clamp(ne.interval, 5, 240, c.news.interval); }
        if (ne.seconds !== undefined) { c.news.seconds = clamp(ne.seconds, 0, 30, c.news.seconds); }
        if (ne.count !== undefined) { c.news.count = clamp(ne.count, 1, 3, c.news.count); }
        if (ne.sound !== undefined) { c.news.sound = normSound(ne.sound); }
        if (ne.mode !== undefined) { c.news.mode = normMode(ne.mode, c.news.mode); }
        if (ne.volume !== undefined) { c.news.volume = clamp(ne.volume, 0, 100, c.news.volume); }
        if (ne.textSize !== undefined) {
            if (ne.textSize !== 'normal' && ne.textSize !== 'large') { return 'unknown text size'; }
            c.news.textSize = ne.textSize;
        }
        // Like the module switches: only a real boolean is taken, anything else is ignored and the
        // previous value stays (a form that posts "true" as a string cannot switch the logo on).
        if (typeof ne.logo === 'boolean') { c.news.logo = ne.logo; }
        if (typeof ne.filter === 'boolean') { c.news.filter = ne.filter; }
        if (typeof ne.breaking === 'boolean') { c.news.breaking = ne.breaking; }
        if (typeof ne.sequence === 'boolean') { c.news.sequence = ne.sequence; }
        if (ne.hidden !== undefined) {
            if (!Array.isArray(ne.hidden)) { return 'hidden must be a list'; }
            c.news.hidden = normTopics(ne.hidden);
        }
        if (ne.ignore !== undefined) {
            if (!Array.isArray(ne.ignore)) { return 'ignore must be a list'; }
            c.news.ignore = normWordList(ne.ignore, c.news.ignore);
        }
        if (ne.keep !== undefined) {
            if (!Array.isArray(ne.keep)) { return 'keep must be a list'; }
            c.news.keep = normWordList(ne.keep, c.news.keep);
        }
        return null;
    }
    // Keep the backward-compatible weather views (place/when/custom) in sync with the two slots.
    function syncWeatherViews(c) {
        c.weather.place = c.weather.places[0] ? c.weather.places[0].id : DEFAULTS.weather.places[0].id;
        c.weather.custom = customPlaces(c);
        c.weather.when = c.weather.places[0] ? c.weather.places[0].when : 'always';
    }

    // ---- helpers shared by the weather and civil modules ---------------------------------------------------------------
    function sourceStamp(v) {
        var m = /^(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(Z|[+\-]\d{2}:?\d{2})?)?$/.exec(String(v || ''));
        if (!m) { return 0; }
        if (!m[3]) { return m[1]; }
        return Date.parse(m[0]) || 0;
    }
    // Open-Meteo gives the reading in the local time of the place, with its offset in seconds.
    function readingStamp(time, offset) {
        var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(time || ''));
        if (!m || typeof offset !== 'number') { return 0; }
        return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5])) - offset * 1000;
    }

    // ---- civil protection: IPMA warnings + ANEPC notices + filtered breaking news ------------------------------------------------
    // Include the level and the notice title/url: an orange warning upgraded to red (or a second
    // ANEPC notice on the same day) is a different alert and must be announced again.
    function civKey(a) {
        return a.source + '|' + a.area + '|' + a.type + '|' + a.startsAt + '|' + a.level + '|' + clean(a.title || a.url || '', 60);
    }
    function parseEuroDate(s) {
        var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(s || '').trim());
        return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime() : 0;
    }
    function civLevelName(l) {
        return l === 'red' ? 'Vermelho' : (l === 'orange' ? 'Laranja' : (l === 'yellow' ? 'Amarelo' : 'Verde'));
    }
    function ipmaAlerts(c, cb) {
        getJson('api.ipma.pt', '/open-data/forecast/warnings/warnings_www.json', {}, function (err, list) {
            if (err) { addLog('civ', 'error', 'IPMA: ' + err); return cb([], true); }
            var out = [], i, w, lv, end;
            for (i = 0; i < (list || []).length; i++) {
                w = list[i] || {};
                if (w.idAreaAviso !== c.civ.district) { continue; }
                lv = String(w.awarenessLevelID || '').toLowerCase();
                if (lv !== 'yellow' && lv !== 'orange' && lv !== 'red') { continue; }
                end = new Date(w.endTime).getTime();
                if (end && end <= Date.now()) { continue; }   // a warning stays while it is in force, however old
                out.push({
                    id: '', source: 'IPMA', area: w.idAreaAviso, type: String(w.awarenessTypeName || ''),
                    level: lv, title: civLevelName(lv) + ' \u00B7 ' + String(w.awarenessTypeName || ''),
                    message: String(w.text || ''), startsAt: w.startTime || '', endsAt: w.endTime || '',
                    url: 'https://www.ipma.pt/'
                });
            }
            cb(out);
        });
    }
    function anepcAlerts(c, cb) {
        if (!c.civ.anepc) { return cb([]); }
        getRaw('prociv.gov.pt', '/pt/avisos-a-populacao/', {}, false, function (err, html) {
            if (err) { addLog('civ', 'error', 'ANEPC: ' + err); return cb([], true); }
            var parts = String(html || '').split('<div class="box-avisos">'), out = [], i, p, href, when, title, day;
            for (i = 1; i < parts.length && out.length < 8; i++) {
                p = parts[i];
                if (!/Ativo/.test(p.slice(0, 600))) { continue; }
                href = /window\.location\.href='([^']+)'/.exec(p);
                when = /<div class="fs-14">([^<]+)<\/div>/.exec(p);
                title = /<p class=h3-style[^>]*>([\s\S]*?)<\/p>/.exec(p);
                if (!href) { continue; }
                day = when ? clean(when[1], 20) : '';
                // The page marks old notices as "Ativo" and gives only a date: today's notices only.
                if (parseEuroDate(day) !== new Date().setHours(0, 0, 0, 0)) { continue; }
                title = title ? clean(stripTags(title[1]), 100) : '';
                if (!title) {
                    // Some older cards have no <p> title; a slug would look ugly on the TV.
                    title = 'Aviso ANEPC' + (day ? ' \u00B7 ' + day : '');
                }
                out.push({
                    id: '', source: 'ANEPC', area: '', type: 'Aviso \u00E0 popula\u00E7\u00E3o',
                    level: 'warn', title: title, message: 'Publicado a ' + day + '. Siga as orienta\u00E7\u00F5es oficiais.',
                    startsAt: day, endsAt: '', url: /^https?:\/\//.test(href[1]) ? href[1] : ('https://prociv.gov.pt' + (href[1].charAt(0) === '/' ? '' : '/') + href[1])
                });
            }
            cb(out);
        });
    }
    // ---- fires (fogos.pt) and Alerta Portugal occurrences, filtered by district and municipality ----------------------------------
    // Lower case without accents, so "Set\u00FAbal" matches "Setubal" and "Caldas Da Rainha" matches "Caldas da Rainha".
    function fold(s) {
        var from = '\u00E0\u00E1\u00E2\u00E3\u00E4\u00E7\u00E8\u00E9\u00EA\u00EB\u00EC\u00ED\u00EE\u00EF\u00F2\u00F3\u00F4\u00F5\u00F6\u00F9\u00FA\u00FB\u00FC', to = 'aaaaaceeeeiiiiooooouuuu';
        return String(s || '').toLowerCase().replace(/[\u00E0-\u00FC]/g, function (ch) {
            var i = from.indexOf(ch);
            return i >= 0 ? to.charAt(i) : ch;
        }).replace(/[^a-z0-9]+/g, ' ').trim();
    }
    // The place on the card: the chosen municipality in capitals ('caldas da rainha' -> 'Caldas da Rainha'), else the district.
    function civPlaceName(c) {
        var n = String(c.civ.concelho || '').trim();
        if (!n) { return civDistrictName(c) || ''; }
        return n.split(/\s+/).map(function (w, i) {
            return (i && /^(da|de|do|das|dos|e)$/i.test(w)) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
        }).join(' ');
    }
    // 'sab 19, 09:00' style stamp; the IPMA times are UTC, often without the Z.
    function civWhen(a) {
        var DAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 's\u00E1b'];
        function ms(v) { var x = String(v || ''); return x ? Date.parse(/(Z|[+-]\d\d:?\d\d)$/i.test(x) ? x : x + 'Z') : NaN; }
        function fmt(t) {
            var d = new Date(t);
            return DAYS[d.getDay()] + ' ' + d.getDate() + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
        }
        var st = ms(a.startsAt), en = ms(a.endsAt);
        if (isNaN(en)) { return ''; }
        return (isNaN(st) || st <= Date.now()) ? 'at\u00E9 ' + fmt(en) : fmt(st) + ' \u2192 ' + fmt(en);
    }
    function civDistrictName(c) {
        var a = byId(CIV_AREAS, c.civ.district);
        return a ? a.name : '';
    }
    // Small cache so that a short interval or repeated manual checks do not hit the public sites every time.
    var civCache = {};
    function civCached(key, ttl, manual, load, cb) {
        var hit = civCache[key];
        if (hit && !manual && Date.now() - hit.at < ttl) { return cb(null, hit.data); }
        load(function (err, data) {
            if (!err) { civCache[key] = { at: Date.now(), data: data }; }
            cb(err, data);
        });
    }
    function fireAlerts(c, manual, cb) {
        if (!c.civ.fires) { return cb([]); }
        civCached('fogos', 240000, manual, function (done) {
            getJson('api.fogos.pt', '/v2/incidents/active?all=1', { 'User-Agent': 'Mozilla/5.0 (compatible; vetro-tv-alerts)' }, done);
        }, function (err, json) {
            if (err) { addLog('civ', 'error', 'Fogos.pt: ' + err); return cb([], true); }
            var list = (json && json.data) || [], out = [], i, f, dist = fold(civDistrictName(c)), conc = fold(c.civ.concelho), where, total = 0;
            for (i = 0; i < list.length; i++) {
                f = list[i] || {};
                if (f.isFire !== false && f.active !== false && fold(f.district) === dist && (!conc || fold(f.concelho) === conc)) { total += 1; }
            }
            for (i = 0; i < list.length && out.length < 6; i++) {
                f = list[i] || {};
                if (f.isFire === false || f.active === false) { continue; }
                if (fold(f.district) !== dist) { continue; }
                if (conc && fold(f.concelho) !== conc) { continue; }
                where = clean([f.localidade, f.concelho].filter(function (x) { return !!x; }).join(', '), 90);
                out.push({
                    id: '', source: 'Fogos.pt', area: '', type: String(f.id || ''),
                    level: 'warn', title: clean('Inc\u00EAndio \u00B7 ' + String(f.natureza || '') + ' \u00B7 ' + where, 140),
                    message: clean(String(f.status || ''), 40) + (f.hour ? ' \u00B7 ' + f.hour : ''),
                    startsAt: '', endsAt: '', url: 'https://fogos.pt/',
                    fire: { count: total, man: f.man, terrain: f.terrain, aerial: f.aerial, place: clean(String(f.concelho || f.localidade || ''), 30) }
                });
            }
            cb(out);
        });
    }
    // Only occurrences that matter: routine services (assistance, road cleaning...) are left out.
    var AP_RELEVANT = /inc[e\u00EA]ndio|inunda|cheia|movimento de massa|deslizamento|derrocada|desabamento|colapso|explos|fuga de g|situa..o cr.tica|acidente grave|queda de|ardeu|fogo/i;
    function apAlerts(c, manual, cb) {
        if (!c.civ.alertapt) { return cb([]); }
        var slug = fold(civDistrictName(c)).replace(/ /g, '-'), conc = fold(c.civ.concelho);
        if (!slug) { return cb([]); }
        civCached('ap|' + slug, 480000, manual, function (done) {
            getRaw('alertaportugal.pt', '/distrito/' + slug + '/', { 'User-Agent': 'Mozilla/5.0 (compatible; vetro-tv-alerts)' }, false, done);
        }, function (err, html) {
            if (err) { addLog('civ', 'error', 'Alerta Portugal: ' + err); return cb([], true); }
            var re = /<span cla[s]s=\x22font-semibold leading-snug\x22>([^<]+)<\/span><span cla[s]s=\x22[^\x22]*\x22>([^<]+)<\/span><\/span><span cla[s]s=\x22[^\x22]*\x22>([^<]+)<\/span>/g;
            var out = [], m, title, place, parts, hit, j, seen = {};
            while ((m = re.exec(String(html || ''))) !== null && out.length < 6) {
                title = clean(decodeEnt(m[1]), 110);
                place = clean(decodeEnt(m[3]), 110);
                if (!AP_RELEVANT.test(title) || seen[title + place]) { continue; }
                seen[title + place] = true;
                if (conc) {
                    hit = false;
                    parts = place.split(',');
                    // The place reads "parish, municipality, district": only the municipality counts ("Leiria" is also every district name).
                    j = parts.length >= 2 ? parts.length - 2 : 0;
                    hit = fold(parts[j]) === conc;
                    if (!hit) { continue; }
                }
                out.push({
                    id: '', source: 'Alerta Portugal', area: '', type: place,
                    level: 'warn', title: title, message: clean(decodeEnt(m[2]), 30) + ' \u00B7 ' + place,
                    startsAt: '', endsAt: '', url: 'https://alertaportugal.pt/distrito/' + slug + '/'
                });
            }
            cb(out);
        });
    }
    // IPMA: while in force. Alerta Portugal: while the source still lists it (it gives no date).
    // ANEPC and the other sources: one hour from the first sight.
    function civCurrent(a) {
        var end;
        if (a.source === 'IPMA') { end = Date.parse(a.endsAt || ''); return !end || end > Date.now(); }
        if (a.source === 'Alerta Portugal') { return true; }
        return !civSeen[a.id] || Date.now() - civSeen[a.id] <= STALE_MS;
    }
    function loadCivSeen() {
        var m = rawCfg().civMemory || {};
        civSeen = m.seen && typeof m.seen === 'object' ? m.seen : {};
        civAnnounced = m.announced && typeof m.announced === 'object' ? m.announced : {};
        civBase = m.base && typeof m.base === 'object' ? m.base : {};
        civEnded = m.ended && typeof m.ended === 'object' ? m.ended : {};
        civLive = m.live && typeof m.live === 'object' ? m.live : {};
    }
    // Timestamp of a civMemory entry: a plain number (seen/announced/ended) or a live snapshot ({at}).
    function civMemoryAt(v) {
        return typeof v === 'number' ? v : (v && typeof v.at === 'number' ? v.at : 0);
    }
    function pruneCivMemory(map) {
        var keys = Object.keys(map), i;
        if (keys.length > CIV_SEEN_MAX) {
            keys.sort(function (a, b) { return civMemoryAt(map[b]) - civMemoryAt(map[a]); });   // only the oldest go
            for (i = CIV_SEEN_MAX; i < keys.length; i++) { delete map[keys[i]]; }
        }
    }
    function persistCivSeen() {
        var store = rawCfg();
        pruneCivMemory(civSeen);
        pruneCivMemory(civAnnounced);
        pruneCivMemory(civEnded);
        pruneCivMemory(civLive);
        var newCivMemory = { seen: civSeen, announced: civAnnounced, base: civBase, ended: civEnded, live: civLive };
        if (configChanged(store, 'civMemory', newCivMemory)) {
            store.civMemory = newCivMemory;
            try { ctx.config.set(store); }
            catch (e) { addLog('civ', 'error', 'persist civil memory: ' + String(e && e.message || e)); }
        }
    }
    function persistWeatherWarned() {
        var store = rawCfg(), prev = store.weatherNotified || {}, keys = Object.keys(weatherWarned);
        var out = {}, i, list;
        for (i = 0; i < keys.length; i++) { out[keys[i]] = prev[keys[i]] || Date.now(); }
        list = Object.keys(out);
        if (list.length > 60) {
            list.sort(function (a, b) { return out[b] - out[a]; });
            out = {};
            for (i = 0; i < 60; i++) { out[list[i]] = prev[list[i]] || Date.now(); }
        }
        if (configChanged(store, 'weatherNotified', out)) {
            store.weatherNotified = out;
            try { ctx.config.set(store); }
            catch (e) { addLog('weather', 'error', 'persist alert: ' + String(e && e.message || e)); }
        }
    }
    function loadWeatherWarned() {
        var saved = rawCfg().weatherNotified || {}, k;
        for (k in saved) { if (saved.hasOwnProperty(k)) { weatherWarned[k] = true; } }
    }
    // Called before anything is shown: what was current at the last poll may have gone stale since.
    function expireLines() {
        var now = Date.now(), before = civAlerts.length;
        civAlerts = civAlerts.filter(civCurrent);
        if (before !== civAlerts.length) {
            status.civ.line = civAlerts.length ? clean(civAlerts[0].title, 140) : '';
            status.civ.state = civAlerts.length + (cfg().lang === 'pt' ? ' avisos' : ' alerts');
        }
        if (weatherAt && now - weatherAt > STALE_MS + 60000) { status.weather.line = ''; status.weather.state = ''; weatherAt = 0; }
        if (newsApi.lineDate() && now - newsApi.lineDate() > STALE_MS) { status.news.line = ''; status.news.state = ''; }
    }
    // ANEPC gives only the date of the notice; IPMA gives only the period in force: nothing.
    function civStamp(a) {
        var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(String(a.startsAt || ''));
        return a.source === 'ANEPC' && m ? m[3] + '-' + m[2] + '-' + m[1] : 0;
    }
    // One replace key per warning, so a warning does not cover another one from the same source.
    function civKey(a) {
        var t = String(a.id || a.key || (a.title + '|' + a.message + '|' + a.type)), h = 0, i;
        for (i = 0; i < t.length; i++) { h = (h * 31 + t.charCodeAt(i)) | 0; }
        return String(a.source || '').slice(0, 10) + '-' + (h >>> 0).toString(36);
    }
    // The scene replace key of a warning ('civ-<chave>'), exactly as civAnnounce builds it: the plain
    // banner carries it too, civscene turns it into the scene's own 'civ-<chave>', and the end of the
    // warning dismisses it by this same key. An explicit key (the test sequence) wins over civKey(a).
    function civReplaceFor(a, key) {
        var k = String(key || civKey(a)).replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 24) || 'civ';
        return 'civ-' + k;
    }
    function civAlertBase(a) {
        return String(a.source || '') + '|' + String(a.area || '') + '|' + String(a.type || '') + '|' + String(a.startsAt || '');
    }
    // The warning has ended: take its scene off the screen and send one short, silent text notice.
    // scheduleDismiss(replace, 0) is the shared core's dismiss (POST .../api/dismiss with this replace
    // key, just after the usual 1 s grace); it also cancels the scene's own pending auto-dismiss, so
    // the scene is removed exactly once. The notice carries no sound and no high priority, and its own
    // replace key 'civ-end-<chave>' keeps it apart from the warning's scene. Called at most once per
    // warning: the caller records civEnded before calling.
    // Time a civil-protection notice stays on screen: about 10 characters a second (read from the sofa)
    // plus 5 s to notice it, between 12 and 45 s. A longer time chosen by the user still wins.
    function civSeconds(c, text) {
        return Math.max(c.civ.seconds || 0, Math.min(45, Math.max(12, Math.ceil(String(text).length / 10) + 5)));
    }

    function civAnnounceEnd(a, c) {
        var replace = civReplaceFor(a);
        var msg = clean('Aviso terminado: ' + clean(a.type || '', 60) + (a.area ? ' ' + clean(a.area, 20) : ''), 200);
        scheduleDismiss(replace, 0);
        banner('Prote\u00E7\u00E3o Civil', msg, 'info', '', civSeconds(c, msg),
            { category: 'civil', replace: 'civ-end-' + replace.slice(4), ttl: 600, sound: '', group: false });
        addLog('civ', 'end', msg);
    }

    function civAnnounce(a, c, test, opts) {
        opts = opts || {};
        var lv = a.level, icon = (lv === 'red') ? E.no : E.warn;
        var level = (lv === 'red') ? 'alert' : (lv === 'orange' ? 'warn' : 'info');
        var mode = (lv === 'yellow') ? 'banner' : c.civ.mode;
        var snd = (lv === 'yellow') ? '' : (c.civ.sound || '');
        var title, msg, tail, hold;
        // The title is only the source (it is cut at 40 characters, so a long warning title was cut in the middle);
        // the headline goes first in the message, followed by the detail and the end time, cut at a word.
        // A drawn warning triangle in the colour of the level replaces the emoji when the hub has it.
        var symbol = core.hasSymbol() ? 'symbol:' + (a.source === 'IPMA' ? civscene.iconFor(a.type, lv) : 'wx-warning-' + (lv === 'red' || a.source === 'Fogos.pt' ? 'red' : (lv === 'yellow' ? 'yellow' : 'orange'))) : '';
        if (symbol) { icon = ''; }
        title = (symbol ? '' : icon + ' ') + (a.source === 'IPMA' ? 'Prote\u00E7\u00E3o Civil' : a.source);
        tail = ((a.message || a.type) ? ' \u00B7 ' + (a.message || a.type) : '') + (a.endsAt ? ' \u00B7 at\u00E9 ' + clean(String(a.endsAt).slice(0, 16), 16) : '');
        msg = cutWord(a.title, 200 - tail.length) + tail;
        // Like the weather: a square widget in the corner (the text banner stays as the fallback), unless the user
        // chose the Samsung banner or full screen on purpose. A test can force the scene (opts.scene) and set its
        // hold and replace key (opts.hold, opts.key) so several test scenes do not replace one another.
        var secs = civSeconds(c, title + ' ' + msg);
        if (a.source === 'IPMA') { secs = Math.max(secs, 30); }   // an IPMA warning stays 30 s on the screen
        hold = (typeof opts.hold === 'number' && opts.hold % 1 === 0 && opts.hold >= 3 && opts.hold <= 300) ? opts.hold : secs;
        // One key per warning: civscene.build() turns this key into 'civ-<key>' (cleaned, at
        // most 24 chars); the plain text banner carries that same final key as its replace.
        var civSceneKey = String(opts.key || civKey(a));
        var civReplace = civReplaceFor(a, civSceneKey);
        var seq = null, sc;
        if (core.hasScene() && c.civ.mode !== 'ticker' && (opts.scene || !c.civ.mode || c.civ.mode === 'glass' || c.civ.mode === 'overlay')) {
            sc = civscene.build({
                level: lv === 'warn' ? 'warn' : lv, head: (a.source === 'IPMA' ? 'Prote\u00E7\u00E3o Civil' : a.source),
                symbol: !!symbol, title: a.title, text: (a.message || a.type || ''), where: (a.source + ' \u00B7 ' + (civDistrictName(c) || '')),
                card: (a.source === 'IPMA' || a.source === 'Fogos.pt') && !!symbol, fire: a.fire, pill: c.civ.style !== 'color', when: civWhen(a), type: a.type, place: civPlaceName(c)
            }, { hold: hold, key: civSceneKey });
            // 'prociv' and 'fogo-icons' are symbols the owner uploads himself; without them the scene goes without that picture.
            if (sc.ok && sc.body.image3 && !core.hasOwnSymbol(sc.body.image3.slice(7))) {
                delete sc.body.image3;
                sc.body.scene.els = sc.body.scene.els.filter(function (el) { return el.src !== 'image3'; });
            }
            if (sc.ok) { seq = sc; } else { addLog('civ', 'scene', 'scene not sent: ' + sc.error); }
        }
        // Civil-protection warnings are not routine: NC 0.13+ shows high priority even in quiet hours.
        banner(title, msg, level, icon, secs,
            { image: symbol, scene: seq ? { ok: true, body: seq.body } : null, replace: civReplace, ttl: seq ? seq.body.ttl : 3600, category: 'civil', sound: snd, group: false, mode: mode, priority: (lv === 'yellow') ? '' : 'high', volume: c.civ.volume,
              // The scene keeps the next notice back until it has finished its time on the screen.
              // The test sequence has its own 8 s spacing between notices, so it is left as it is.
              spacing: (seq && !test) ? (hold + 1) * 1000 : 0,
              sourceTime: test ? 0 : civStamp(a) });
        addLog('civ', lv, title + ' - ' + msg);
    }
    // The Test button sends four made-up notices in a row, one every CIV_TEST_GAP ms, so the user
    // sees each look in turn: yellow (info, discreet, no sound), orange (warn), red (alert) and a
    // fire occurrence (the module's Fogos.pt shape). Each scene carries its own replace key, so a
    // later scene never replaces an earlier one, and a fixed hold makes each one visible before the
    // next. The timers are tracked and cancelled on stop().
    var CIV_TEST_GAP = 8000, CIV_TEST_HOLD = 8, civTestTimers = [];
    function clearCivTest() {
        while (civTestTimers.length) { clearTimeout(civTestTimers.pop()); }
    }
    function civTest(c) {
        clearCivTest();
        var pt = c.lang === 'pt';
        var seq = [
            { level: 'yellow', source: 'IPMA', key: 'test-yellow', type: pt ? 'Aviso de teste' : 'Test warning',
              title: pt ? 'Vento forte' : 'Strong wind', message: pt ? 'Concelho de Teste \u00B7 apenas um ensaio.' : 'Test municipality \u00B7 test only.' },
            { level: 'orange', source: 'IPMA', key: 'test-orange', type: pt ? 'Aviso de teste' : 'Test warning',
              title: pt ? 'Chuva intensa' : 'Heavy rain', message: pt ? 'Vila Fict\u00EDcia \u00B7 apenas um ensaio.' : 'Fictional village \u00B7 test only.' },
            { level: 'red', source: 'IPMA', key: 'test-red', type: pt ? 'Aviso de teste' : 'Test warning',
              title: pt ? 'Agita\u00E7\u00E3o mar\u00EDtima' : 'High waves', message: pt ? 'Praia de Ensaio \u00B7 apenas um teste.' : 'Test beach \u00B7 test only.' },
            { level: 'warn', source: 'Fogos.pt', key: 'test-fire', type: pt ? 'Ocorr\u00EAncia' : 'Occurrence',
              title: pt ? 'Inc\u00EAndio \u00B7 Monte Fict\u00EDcio' : 'Fire \u00B7 Fictional hill', message: pt ? 'Concelho de Teste \u00B7 em resolu\u00E7\u00E3o.' : 'Test municipality \u00B7 in progress.' }
        ];
        var i;
        for (i = 0; i < seq.length; i++) {
            (function (a, gap) {
                var t = setTimeout(function () {
                    var k = civTestTimers.indexOf(t);
                    if (k >= 0) { civTestTimers.splice(k, 1); }
                    if (core.isStopped()) { return; }
                    civAnnounce(a, c, true, { key: a.key, hold: CIV_TEST_HOLD, scene: true });
                }, gap);
                civTestTimers.push(t);
            })(seq[i], i * CIV_TEST_GAP);
        }
        addLog('test', 'civ', pt ? 'Sequ\u00EAncia de teste (4 avisos)' : 'Test sequence (4 warnings)');
    }
    function pollCiv(manual) {
        var c = cfg();
        status.civ.at = Date.now();
        status.civ.error = '';
        var civSrcs = ['IPMA'];
        if (c.civ.anepc) { civSrcs.push('ANEPC'); }
        if (c.civ.fires) { civSrcs.push('Fogos.pt'); }
        if (c.civ.alertapt) { civSrcs.push('Alerta Portugal'); }
        status.civ.source = civSrcs.join(' + ');
        // A manual test must still show something when the module is switched off.
        if (!c.civ.enabled && !manual) { status.civ.line = ''; status.civ.state = ''; return schedule('civ', 300000); }
        ipmaAlerts(c, function (ipma, ipmaFailed) {
            anepcAlerts(c, function (anepc, anepcFailed) {
                fireAlerts(c, manual, function (fires, firesFailed) {
                    apAlerts(c, manual, function (aps, apFailed) {
                        var all = ipma.concat(anepc).concat(fires).concat(aps), i, a, order = { red: 0, warn: 1, orange: 1, yellow: 2 };
                    for (i = 0; i < all.length; i++) {
                        a = all[i];
                        a.id = civKey(a);
                        if (order[a.level] == null) { order[a.level] = 3; }
                    }
                    all.sort(function (x, y) { return (order[x.level] - order[y.level]); });
                    // The warnings in force at the previous poll, by id: what was announced then and
                    // is gone now has ended (see the civLive check after the announce loop).
                    var prevById = {}, pi;
                    for (pi = 0; pi < civAlerts.length; pi++) {
                        if (civAlerts[pi] && civAlerts[pi].id) { prevById[civAlerts[pi].id] = civAlerts[pi]; }
                    }
                    var current = all.filter(civCurrent);
                    civAlerts = current.slice(0, 8);
                    status.civ.line = civAlerts.length ? clean(civAlerts[0].title, 140) : '';
                    status.civ.state = civAlerts.length + (c.lang === 'pt' ? ' avisos' : ' alerts');
                    var sent = 0, src;
                    for (i = 0; i < civAlerts.length; i++) {
                        a = civAlerts[i];
                        if (!c.civ.levels[a.level] && a.level !== 'warn') { continue; }
                        if (!civSeen[a.id]) {
                            civSeen[a.id] = Date.now();
                            src = a.source;
                            // The first successful read of a source is only a baseline. An Alerta
                            // Portugal notice announced less than 6 h ago (its seen entry was
                            // pruned) is not announced again yet.
                            if (src === 'Alerta Portugal' && civAnnounced[a.id] && Date.now() - civAnnounced[a.id] < AP_REPEAT_MS) { continue; }
                            if (civBase[src] && !civQuiet) {
                                civAnnounce(a, c, manual); sent++;
                                if (src === 'Alerta Portugal') { civAnnounced[a.id] = civSeen[a.id]; }
                                // Only an IPMA warning that was really announced (not a baseline
                                // sighting) can later produce an end notice; keep its snapshot so the
                                // end message still has type/area after a restart.
                                if (src === 'IPMA' && (a.level === 'orange' || a.level === 'red')) {
                                    civLive[a.id] = { at: Date.now(), type: a.type || '', area: a.area || '', level: a.level || '', startsAt: a.startsAt || '' };
                                }
                            }
                        } else if (a.source === 'Alerta Portugal' && civBase[a.source] && !civQuiet &&
                            Date.now() - (civAnnounced[a.id] || civSeen[a.id]) >= AP_REPEAT_MS) {
                            // Alerta Portugal gives no date for an occurrence, so the same notice
                            // counts as new again 6 h after its last announcement. Configs saved
                            // before civAnnounced existed fall back to the first-sight time. The
                            // other sources are announced only on their first sight, as before.
                            civAnnounce(a, c, manual); sent++;
                            civAnnounced[a.id] = Date.now();
                            civSeen[a.id] = civAnnounced[a.id];
                        }
                    }
                    // End of a warning (2.5): an announced orange/red IPMA warning that is no longer
                    // in force (gone from the list, or its end time has passed, so civCurrent left it
                    // out) loses its scene and gets one silent end notice. A failed IPMA read proves
                    // nothing, a poll right after a civ config change (civQuiet) drops the old entries
                    // silently, and a successor with the same type/area/start (an escalation) is still
                    // in force under a new level, so it is dropped silently too. Yellow warnings and
                    // the other sources are never in civLive, so they never reach this. civEnded makes
                    // the notice once-only, also across restarts; with endNotice off the warning is
                    // still recorded as ended, just without dismiss or notice.
                    if (!ipmaFailed) {
                        var currentIds = {}, successor = {}, ci, cur;
                        for (ci = 0; ci < current.length; ci++) {
                            cur = current[ci];
                            currentIds[cur.id] = true;
                            if (cur.source === 'IPMA') { successor[civAlertBase(cur)] = true; }
                        }
                        var liveKeys = Object.keys(civLive), lk, liveKey, info, old, endedAlert;
                        for (lk = 0; lk < liveKeys.length; lk++) {
                            liveKey = liveKeys[lk];
                            if (currentIds[liveKey]) { continue; }
                            info = civLive[liveKey];
                            old = prevById[liveKey];
                            endedAlert = {
                                id: liveKey,
                                source: (old && old.source) || 'IPMA',
                                type: (old && old.type) || (info && info.type) || '',
                                area: (old && old.area) || (info && info.area) || '',
                                level: (old && old.level) || (info && info.level) || '',
                                startsAt: (old && old.startsAt) || (info && info.startsAt) || '',
                                title: (old && old.title) || '', message: (old && old.message) || ''
                            };
                            var wasEnded = !!civEnded[liveKey];
                            delete civLive[liveKey];
                            if (endedAlert.source !== 'IPMA' || (endedAlert.level !== 'orange' && endedAlert.level !== 'red')) { continue; }
                            if (civQuiet || wasEnded) { continue; }
                            if (successor[civAlertBase(endedAlert)]) { continue; }
                            civEnded[liveKey] = Date.now();
                            if (c.civ.endNotice) { civAnnounceEnd(endedAlert, c); }
                        }
                    }
                    if (!ipmaFailed) { civBase.IPMA = true; }
                    if (c.civ.anepc && !anepcFailed) { civBase.ANEPC = true; }
                    if (c.civ.fires && !firesFailed) { civBase['Fogos.pt'] = true; }
                    if (c.civ.alertapt && !apFailed) { civBase['Alerta Portugal'] = true; }
                    civQuiet = false;
                    persistCivSeen();
                    addLog('civ', 'poll', civAlerts.length + ' alerts, ' + sent + ' sent');
                    schedule('civ', c.civ.interval * 60000);
                    });
                });
            });
        });
    }

    // ---- weather -------------------------------------------------------------------------------------------------------------
    function wxText(code, lang) {
        var n = parseInt(code, 10) || 0, pt = lang === 'pt';
        if (n === 0) { return pt ? 'C\u00E9u limpo' : 'Clear sky'; }
        if (n <= 2) { return pt ? 'Algumas nuvens' : 'Partly cloudy'; }
        if (n === 3) { return pt ? 'Nublado' : 'Cloudy'; }
        if (n === 45 || n === 48) { return pt ? 'Nevoeiro' : 'Fog'; }
        if (n >= 51 && n <= 57) { return pt ? 'Garoa' : 'Drizzle'; }
        if (n >= 61 && n <= 67) { return pt ? 'Chuva' : 'Rain'; }
        if (n >= 71 && n <= 77) { return pt ? 'Neve' : 'Snow'; }
        if (n >= 80 && n <= 82) { return pt ? 'Chuva forte' : 'Showers'; }
        if (n >= 95) { return pt ? 'Trovoada' : 'Thunderstorm'; }
        return pt ? 'Tempo vari\u00E1vel' : 'Changeable';
    }
    var ipmaMeta = null, ipmaMetaAt = 0, ipmaTypes = null;
    function ipmaWeatherData(cb) {
        if (ipmaMeta && ipmaTypes && Date.now() - ipmaMetaAt < 86400000) { return cb(null); }
        getJson('api.ipma.pt', '/open-data/distrits-islands.json', {}, function (e1, d1) {
            if (e1) { return cb(String(e1)); }
            ipmaMeta = (d1 && d1.data) || [];
            getJson('api.ipma.pt', '/open-data/weather-type-classe.json', {}, function (e2, d2) {
                if (e2) { return cb(String(e2)); }
                ipmaTypes = {};
                var i, x;
                for (i = 0; i < ((d2 && d2.data) || []).length; i++) {
                    x = d2.data[i] || {};
                    ipmaTypes[String(x.idWeatherType)] = clean(x.descWeatherTypePT || '', 40);
                }
                ipmaMetaAt = Date.now();
                cb(null);
            });
        });
    }
    function ipmaFindPlace(place) {
        var name = String(place.name || '').replace(/\s*\([^)]*\)$/, '').trim().toLowerCase();
        var i, m, dlat, dlon, d, best = null, bd = 1e9;
        for (i = 0; i < ipmaMeta.length; i++) {
            m = ipmaMeta[i] || {};
            if (String(m.local || '').toLowerCase() === name) { return m; }
            dlat = parseFloat(m.latitude) - place.lat; dlon = parseFloat(m.longitude) - place.lon;
            d = dlat * dlat + dlon * dlon;
            if (d < bd) { bd = d; best = m; }
        }
        return best;
    }
    function openMeteoWeather(place, tomorrow, lang, cb) {
        var idx = tomorrow ? 1 : 0;
        var q = '/v1/forecast?latitude=' + place.lat + '&longitude=' + place.lon +
            '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m' +
            '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,sunrise,sunset' +
            '&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m' +
            '&timezone=auto&forecast_days=5';
        getJson('api.open-meteo.com', q, {}, function (err, d) {
            if (err) { return cb(String(err)); }
            var cur = d.current || {}, daily = d.daily || {}, t = TXT[lang];
            var hi = Math.round(parseFloat((daily.temperature_2m_max || [])[idx]) || 0);
            var lo = Math.round(parseFloat((daily.temperature_2m_min || [])[idx]) || 0);
            var rain = parseInt((daily.precipitation_probability_max || [])[idx], 10) || 0;
            var code = tomorrow ? parseInt((daily.weather_code || [])[idx], 10) : parseInt(cur.weather_code, 10);
            var temp = Math.round(parseFloat(cur.temperature_2m) || 0);
            var line = place.name + ': ' + (tomorrow ? t.tomorrow + ' ' : temp + '\u00B0C, ') + wxText(code, lang) +
                '. Max ' + hi + '\u00B0 / Min ' + lo + '\u00B0. ' + t.rain + ' ' + rain + '%';
            var icon = (code >= 51) ? E.rain : ((code || 0) <= 1 ? E.sun : E.cloud);
            // The same readings, kept apart from the display values (which show 0 when absent): a
            // field the provider did not send stays null here, so the warning check below skips it
            // instead of inventing a value. The current temperature/wind only describe today, so a
            // tomorrow line carries neither.
            var hiV = parseFloat((daily.temperature_2m_max || [])[idx]), loV = parseFloat((daily.temperature_2m_min || [])[idx]);
            var tempV = tomorrow ? NaN : parseFloat(cur.temperature_2m), windV = tomorrow ? NaN : parseFloat(cur.wind_speed_10m);
            // The whole day's forecast (no current reading): what the morning ticker shows.
            var dayCode = parseInt((daily.weather_code || [])[0], 10);
            var day = tomorrow || dayCode !== dayCode ? null : { sym: wxSymbol(dayCode),
                icon: (dayCode >= 51) ? E.rain : (dayCode <= 1 ? E.sun : E.cloud),
                line: place.name + ': ' + wxText(dayCode, lang) + '. Max ' + hi + '\u00B0 / Min ' + lo + '\u00B0. ' + t.rain + ' ' + rain + '%' };
            // Tomorrow's forecast carries no reading or issue time.
            cb(null, { day: day, line: line, state: wxText(code, lang), icon: icon, sym: wxSymbol(code), rain: rain,
                hi: hiV === hiV ? Math.round(hiV) : null, lo: loV === loV ? Math.round(loV) : null,
                temp: tempV === tempV ? Math.round(tempV) : null, wind: windV === windV ? Math.round(windV) : null,
                storm: code >= 95,
                next: wxNext((daily.time || []).map(function (date, n) {
                    return n <= idx ? null : { date: date, tomorrow: n === 1, desc: wxText(parseInt((daily.weather_code || [])[n], 10), lang),
                        hi: (daily.temperature_2m_max || [])[n], lo: (daily.temperature_2m_min || [])[n], rain: (daily.precipitation_probability_max || [])[n] };
                }), lang),
                at: tomorrow ? 0 : readingStamp(cur.time, d.utc_offset_seconds) }, d);
        });
    }
    function ipmaWeather(place, tomorrow, lang, cb) {
        ipmaWeatherData(function (err) {
            if (err) { return cb(String(err)); }
            var loc = ipmaFindPlace(place);
            if (!loc) { return cb('no IPMA location for ' + place.name); }
            getJson('api.ipma.pt', '/open-data/forecast/meteorology/cities/daily/' + loc.globalIdLocal + '.json', {}, function (e, d) {
                if (e) { return cb(String(e)); }
                var data = (d && d.data) || [], row = data[0], i, key, now = new Date(Date.now()), day;
                if (tomorrow) {
                    day = new Date(now.getTime() + 86400000);
                    key = day.getFullYear() + '-' + ('0' + (day.getMonth() + 1)).slice(-2) + '-' + ('0' + day.getDate()).slice(-2);
                    for (i = 0; i < data.length; i++) { if (data[i] && data[i].forecastDate === key) { row = data[i]; break; } }
                    if (!row || row.forecastDate !== key) { row = data[1] || data[0]; }
                }
                if (!row) { return cb('no IPMA forecast'); }
                var rain = parseInt(row.precipitaProb, 10) || 0;
                var desc = ipmaTypes[String(row.idWeatherType)] || wxText(3, lang);
                var line = place.name + ': ' + (tomorrow ? TXT[lang].tomorrow + ' ' : '') + 'Max ' +
                    Math.round(parseFloat(row.tMax) || 0) + '\u00B0 / Min ' + Math.round(parseFloat(row.tMin) || 0) +
                    '\u00B0. ' + desc + '. ' + TXT[lang].rain + ' ' + rain + '%';
                var icon = (rain >= 60) ? E.rain : E.cloud;
                var hiV2 = parseFloat(row.tMax), loV2 = parseFloat(row.tMin);
                // IPMA's daily feed has no current temperature or wind: those stay null (skipped
                // by the warning check); a thunderstorm is its own weather-type class (wxscene).
                cb(null, { line: line, state: desc, icon: icon, sym: rain >= 60 ? 'wx-rain' : 'wx-cloud', rain: rain,
                    hi: hiV2 === hiV2 ? Math.round(hiV2) : null, lo: loV2 === loV2 ? Math.round(loV2) : null,
                    temp: null, wind: null, storm: wxscene.kindIpma(row.idWeatherType) === 'storm',
                    next: wxNext(data.slice(data.indexOf(row) + 1).map(function (r) {
                        return !r ? null : { date: r.forecastDate, tomorrow: data.indexOf(r) === 1, desc: ipmaTypes[String(r.idWeatherType)] || '', hi: r.tMax, lo: r.tMin, rain: r.precipitaProb };
                    }), lang), at: sourceStamp(d.dataUpdate) }, d);
            });
        });
    }
    // Proactive warnings from the hourly forecast: rain/wind/heat/storm before they start.
    // Only Open-Meteo provides hourly data; IPMA's public daily feed does not.
    var weatherWarned = {};
    function checkProactive(raw, placeKey, c, w, manual, skip) {
        var p = w.proactive;
        if (!p || !p.enabled || !raw || !raw.hourly) { return; }
        // Advance warnings obey the same "when to notify" window as the regular weather banner.
        if (skip) { return; }
        var h = raw.hourly, times = h.time || [], i, t, now = Date.now(), end = now + p.minutes * 60000;
        var found = {}, order = [];
        function add(kind, label, msg, icon, at, slot, severity) {
            var e = { kind: kind, label: label, msg: msg, icon: icon, at: at, slot: slot, severity: severity }, j;
            for (j = 0; j < order.length; j++) { if (order[j].kind === kind) { break; } }
            // Keep the strongest occurrence of each phenomenon in the window, not just the first.
            if (j < order.length && order[j].severity >= severity) { return; }
            if (j < order.length) { order[j] = e; } else { order.push(e); }
        }
        for (i = 0; i < times.length; i++) {
            t = new Date(times[i]).getTime();
            if (!(t >= now - 1800000 && t <= end)) { continue; }
            var d = new Date(t), when = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
            var slot = String(times[i] || '').slice(0, 13);   // Open-Meteo returns local time here
            var prob = parseInt((h.precipitation_probability || [])[i], 10) || 0;
            var wind = parseFloat((h.wind_speed_10m || [])[i]) || 0;
            var temp = parseFloat((h.temperature_2m || [])[i]) || 0;
            var code = parseInt((h.weather_code || [])[i], 10) || 0;
            if (p.rain && prob >= p.rainPct) {
                add('rain', TXT[c.lang].wRain, TXT[c.lang].wRain + ' ' + when + ' \u00B7 ' + prob + '%', E.rain, t, slot, prob);
            }
            if (p.wind && wind >= p.windKmh) {
                add('wind', TXT[c.lang].wWind, TXT[c.lang].wWind + ' ' + when + ' \u00B7 ' + Math.round(wind) + ' km/h', E.cloud, t, slot, wind);
            }
            if (p.heat && temp >= p.heatC) {
                add('heat', TXT[c.lang].wHeat, TXT[c.lang].wHeat + ' ' + when + ' \u00B7 ' + Math.round(temp) + '\u00B0C', E.sun, t, slot, temp);
            }
            if (p.storm && code >= p.stormCode) {
                add('storm', TXT[c.lang].wStorm, TXT[c.lang].wStorm + ' ' + when, E.storm, t, slot, code);
            }
        }
        for (i = 0; i < order.length; i++) {
            var a = order[i], key = placeKey + '|' + a.kind + '|' + (a.slot || new Date(a.at).toISOString().slice(0, 13));
            if (weatherWarned[key]) { continue; }
            weatherWarned[key] = true;
            persistWeatherWarned();
            var soonSym = core.hasSymbol() ? 'symbol:wx-' + ({ rain: 'rain', wind: 'wind', heat: 'thermometer', storm: 'storm' }[a.kind] || 'warning-orange') : '';
            // An advance warning is never a ticker, whatever the normal style/mode is: the
            // saved mode stands, except that a saved 'ticker' becomes the plain banner.
            banner((soonSym ? '' : E.warn + ' ') + TXT[c.lang].weatherSoon + ' \u00B7 ' + a.label, a.msg, 'warn', soonSym ? '' : a.icon, w.seconds,
                { image: soonSym, category: 'weather', sound: '', mode: 'banner', volume: w.volume, group: false });
            addLog('weather', 'ahead', a.msg);
        }
    }
    // WMO weather code to the hub's built-in weather drawing.
    function wxSymbol(code) {
        var c = Number(code);
        if (c === 0) { return 'wx-sun'; }
        if (c === 1 || c === 2) { return 'wx-partly-cloudy'; }
        if (c === 45 || c === 48) { return 'wx-fog'; }
        if (c >= 51 && c <= 57) { return 'wx-drizzle'; }
        if (c === 65 || c === 67) { return 'wx-heavy-rain'; }
        if (c >= 61 && c <= 67) { return 'wx-rain'; }
        if ((c >= 71 && c <= 77) || c === 85 || c === 86) { return 'wx-snow'; }
        if (c >= 80 && c <= 82) { return 'wx-showers'; }
        if (c >= 95) { return 'wx-storm'; }
        return 'wx-cloud';
    }
    // "amanh\u00E3: Chuva 18/12\u00B0 60%" for each of the next days, after the day already in the line.
    function wxNext(days, lang) {
        var out = [], i, d, label;
        for (i = 0; i < days.length && out.length < 2; i++) {
            d = days[i];
            if (!d || !d.date) { continue; }
            label = d.tomorrow ? TXT[lang].tomorrow : String(d.date).slice(8, 10) + '/' + String(d.date).slice(5, 7);
            out.push(label + ': ' + d.desc + ' ' + Math.round(parseFloat(d.hi) || 0) + '/' + Math.round(parseFloat(d.lo) || 0) + '\u00B0 ' + (parseInt(d.rain, 10) || 0) + '%');
        }
        return out.join(' \u00B7 ');
    }
    // The day in three parts: the morning layout from 05:00 to 10:30, the day layout (ticker) until
    // the night start (bannerEvening), then the night: a ticker every hour and the evening layout
    // as well every two hours.
    var WX_MORNING_FROM = 300, WX_MORNING_TO = 630;
    function minsOf(d) { return d.getHours() * 60 + d.getMinutes(); }
    function isNight(w, mins) { return mins >= hourMins(w.bannerEvening) || mins < WX_MORNING_FROM; }
    function wxForm(w, nowD) {
        var mins = minsOf(nowD);
        if (isNight(w, mins)) { return 'night'; }
        return mins < WX_MORNING_TO ? w.morning : w.day;
    }
    // Night polls land on the full hour; a day poll never runs past the night start.
    function wxDelay(w, nowD) {
        var mins = minsOf(nowD), secs = nowD.getSeconds();
        if (isNight(w, mins)) { return ((60 - nowD.getMinutes()) * 60 - secs + 60) * 1000; }
        var toNight = ((hourMins(w.bannerEvening) - mins) * 60 - secs + 60) * 1000;
        return Math.min(w.interval * 60000, toNight);
    }
    var wxForce = '';
    var wxBlockTimers = [];
    function clearWxBlocks() { while (wxBlockTimers.length) { clearTimeout(wxBlockTimers.pop()); } }
    function pollWeather(manual) {
        var c = cfg(), w = c.weather;
        var forced = wxForce;
        wxForce = '';
        status.weather.source = w.provider === 'ipma' ? 'IPMA' : 'Open-Meteo';
        status.weather.at = Date.now();
        clearWxBlocks();
        var places = (w.places || []).slice(0, MAX_WEATHER), idx = 0, sawLine = false, failed = false;
        function next() {
            idx++;
            if (idx >= places.length) { schedule('weather', failed ? 300000 : wxDelay(w, new Date(Date.now()))); }
            else { pollOne(places[idx], idx); }
        }
        function pollOne(slot, slotIdx) {
            if (!slot || !slot.id) { return next(); }
            var place = resolvePlace(slot.id, customPlaces(c));
            if (!place) { return next(); }
            var nowD = new Date(Date.now()), hour = nowD.getHours(), mins = hour * 60 + nowD.getMinutes();
            var form = forced || wxForm(w, nowD);
            var when = slot.when || 'always';
            // From 20:00 every slot reports tomorrow's forecast (today is over), whatever its window.
            var tomorrow = (when === 'night') || hour >= 20 || (when === 'both' && hour >= 12);
            // " morning": only up to 10h, today's forecast. "night": only after 18h, tomorrow's forecast.
            var skip = !manual && ((when === 'morning' && hour >= 10) || (when === 'night' && hour < 18) ||
                (when === 'both' && mins > 570 && mins < 1200));   // 'both': until 9:30 and from 20:00
            function done(err, wx, raw) {
                if (err) {
                    status.weather.error = String(err); addLog('weather', 'error', String(err));
                    failed = true;   // go on with the other places; everything is read again in 5 minutes
                    return next();
                }
                if (!failed) { status.weather.error = ''; }
                if (!sawLine) { status.weather.line = wx.line; status.weather.state = wx.state; sawLine = true; }
                weatherAt = Date.now();
                checkProactive(raw, slot.id, c, w, manual, skip);
                // NC limits the title to 40 characters: drop the region a custom place carries in
                // its name, keep the full name in the message line.
                var short = place.name.replace(/\s*\([^)]*\)$/, '');
                var sym = core.hasSymbol() && wx.sym ? 'symbol:' + wx.sym : '';
                var hdr = (sym ? '' : wx.icon + ' ') + TXT[c.lang].weather + ' \u00B7 ' + short;
                // The banner/scene send, exactly as before this style existed: the widget blocks go
                // out one by one, each when the previous one is ending, and the text banner stays the
                // fallback for an old hub or a refused scene.
                function sendBanner() {
                    // The widget is the square (a sequence of scenes, one block at a time) or a whole bar (one scene, horizontal or vertical):
                    // extra data on the same notification.
                    var seq = null, k;
                    if (core.hasScene() && (form === 'lateral' || form === 'rodape')) {
                        var view = w.provider === 'ipma' ? wxscene.viewIpma(raw && raw.data, short, c.lang, wx.state) : wxscene.viewOpenMeteo(raw, short, c.lang, wx.state);
                        var hasHours = !!(view && view.hours && view.hours.length >= 2);
                        var show = form === 'rodape' ? { now: true, tomorrow: true, hours: true, days: true } :
                            { now: true, tomorrow: !hasHours, hours: hasHours, days: false };
                        seq = wxscene.build(view, { layout: form === 'rodape' ? 'horizontal' : 'vertical', show: show, hold: w.seconds > 0 ? w.seconds : 20, key: slot.id });
                        if (!seq.ok) { addLog('weather', 'scene', 'scene not sent: ' + seq.error); seq = null; }
                    }
                    // Only the first block carries the sound and the text fallback; the others are scenes only.
                    var sendBlock = function (n) {
                        var blk = seq ? seq.list[n] : null;
                        banner(hdr, wx.line, wx.rain >= 60 ? 'warn' : 'info', sym ? '' : wx.icon, w.seconds,
                            { image: sym, category: 'weather', sound: n ? '' : (w.sound || ''), mode: form === 'samsung' ? 'banner' : '', volume: w.volume, sourceTime: manual ? 0 : wx.at,
                                scene: blk ? { ok: true, body: blk.body } : null, ttl: blk ? blk.body.ttl : 0, sceneOnly: n > 0,
                                // Each block of the widget keeps the next one back until its own hold is over.
                                spacing: blk ? (blk.hold + 1) * 1000 : 0 });
                    };
                    for (k = 0; k < (seq ? seq.count : 1); k++) {
                        if (!k) { sendBlock(0); }
                        else { wxBlockTimers.push(setTimeout(sendBlock.bind(null, k), Math.round(k * seq.step * 1000))); }
                    }
                    addLog('weather', 'weather', wx.line);
                }
                // The ticker: the summary line the panel shows (status.weather.line, wx.line here),
                // as plain text in the hub's ticker mode, like the news, with the weather icon/logo
                // the banner already uses (the hub weather symbol, or the emoji when there is none).
                function sendTicker() {
                    // The ticker draws 'title - message': the place must show once, so the title is only the word for
                    // weather and the line starts with the short place name (no district or country).
                    // Before noon the ticker gives the day's forecast, not the current reading.
                    var day = !tomorrow && mins < 720 ? wx.day : null;
                    var from = day ? day.line : wx.line;
                    var tline = from.indexOf(place.name) === 0 ? short + from.slice(place.name.length) : from;
                    var tsym = day ? (core.hasSymbol() && day.sym ? 'symbol:' + day.sym : '') : sym;
                    var ticon = day ? day.icon : wx.icon;
                    // Say what the line is: the current reading, or a forecast (today's IPMA feed has no reading).
                    var kindTxt = tomorrow ? TXT[c.lang].wxFcTomorrow : (!day && wx.temp !== null && wx.temp !== undefined ? TXT[c.lang].wxNow : TXT[c.lang].wxFcToday);
                    banner((tsym ? '' : ticon + ' ') + TXT[c.lang].weather + ' \u00B7 ' + kindTxt, tline, wx.rain >= 60 ? 'warn' : 'info', tsym ? '' : ticon, w.seconds,
                        { image: tsym, category: 'weather', sound: w.sound || '', mode: 'ticker', volume: w.volume, sourceTime: manual || day ? 0 : wx.at });
                    addLog('weather', 'ticker', tline);
                }
                // The existing slot windows decide whether this poll sends at all; the style
                // then only chooses how: a ticker, except the banner in the bannerMorning /
                // bannerEvening hours (or in the banner style, or on a layout test button),
                // never both. The advance warnings above keep their own banner send.
                if (skip) { addLog('weather', 'skip', when + ': ' + wx.line); }
                else if (form === 'night') {
                    sendTicker();
                    // Every second hour counted from the night start, a minute later so the two do not collide.
                    if (w.evening !== 'ticker' && (hour - Math.floor(hourMins(w.bannerEvening) / 60) + 24) % 2 === 0) {
                        wxBlockTimers.push(setTimeout(function () { form = w.evening; sendBanner(); }, 60000));
                    }
                }
                else if (form === 'ticker') { sendTicker(); }
                else { sendBanner(); }
                next();
            }
            if (w.provider === 'ipma') { ipmaWeather(place, tomorrow, c.lang, done); }
            else { openMeteoWeather(place, tomorrow, c.lang, done); }
        }
        if (!places.length) { return schedule('weather', w.interval * 60000); }
        pollOne(places[0], 0);
    }

    // Baselines for the news module live in ctx.config so a restart (or a TV reboot) does not
    // re-announce yesterday's headlines.
    function persistHistory(force) {
        if (!force && Date.now() - historyAt < 60000) { return; }
        var store = rawCfg();
        var newHistory = { newsSeen: newsApi.trim(), at: historyAt };
        if (!sameValue(historySnapshot, newHistory)) {
            historyAt = Date.now();
            newHistory.at = historyAt;
            store.history = newHistory;
            historySnapshot = JSON.parse(JSON.stringify(newHistory));
            try { ctx.config.set(store); }
            catch (e) { addLog('news', 'error', 'persist history: ' + String(e && e.message || e)); }
        }
    }
    function loadHistory() {
        var h = rawCfg().history || {};
        newsApi.load(h.newsSeen);
        historyAt = h.at || 0;
        historySnapshot = rawCfg().history ? JSON.parse(JSON.stringify(h)) : null;
    }

    return {
        start: function () {
            core.start();
            clearWxBlocks(); clearCivTest();
            loadHistory();
            loadCivSeen();
            loadWeatherWarned();
            kick('civ', 5000); kick('weather', 8000); kick('news', 13000);
        },
        stop: function () {
            core.stop();
            clearWxBlocks(); clearCivTest();
            persistHistory(true);
            newsApi.clear(); civSeen = {}; civAnnounced = {}; civBase = {}; civEnded = {}; civLive = {}; civAlerts = [];
        },
        status: function () {
            expireLines();
            var ph = core.health(), hk = Object.keys(ph), hs = [], i, h;
            for (i = 0; i < hk.length; i++) {
                h = ph[hk[i]];
                hs.push(hk[i] + ':' + (h.fails ? ('fail/' + h.fails) : 'ok'));
            }
            return {
                weather: status.weather.line || null, news: status.news.line || null,
                civ: status.civ.line || null, error: null, health: hs.length ? hs.join(' ') : null
            };
        },
        // One card in the launcher's Control center (Vetro 0.7+): quick "Check now" actions
        // plus the current status lines. No extra permissions, no drawing on the TV.
        card: function () {
            var c = cfg(), rows = [
                { id: 'check-weather', label: c.lang === 'pt' ? 'Verificar tempo' : 'Check weather', value: status.weather.line || (c.lang === 'pt' ? 'parado' : 'idle') },
                { id: 'check-news', label: c.lang === 'pt' ? 'Verificar noticias' : 'Check news', value: status.news.line || (c.lang === 'pt' ? 'parado' : 'idle') },
                { id: 'check-civ', label: c.lang === 'pt' ? 'Verificar proteccao civil' : 'Check civil protection', value: status.civ.line || (c.lang === 'pt' ? 'parado' : 'idle') }
            ];
            return { rows: rows.slice(0, 7), note: c.lang === 'pt' ? 'Acoes rapidas' : 'Quick actions', choosable: true };
        },
        cardSelect: function (rowId) {
            if (!core.isRunning()) { return { ok: false, note: 'offline' }; }
            var names = { 'check-weather': 'weather', 'check-news': 'news', 'check-civ': 'civ' };
            if (names[rowId]) { poll(names[rowId], true); return { ok: true }; }
            return { ok: false, note: 'unknown action' };
        },
        route: function (req, res, sub) {
            // Vetro passes only the path in `sub`; the query string is in req.url.
            var full = String((req && req.url) || ''), qs = '', qi = full.indexOf('?');
            if (qi >= 0) { qs = full.slice(qi + 1); }
            else { qi = String(sub || '').indexOf('?'); if (qi >= 0) { qs = String(sub).slice(qi + 1); } }
            sub = String(sub || '').split('?')[0].replace(/^\/+|\/+$/g, '');
            if (sub === 'ui' && req.method === 'GET') { sendFile(res, 'ui.html', 'text/html; charset=utf-8'); return true; }
            if (sub === 'clearlog' && req.method === 'POST') { core.clearLog(); sendJson(res, 200, { ok: true }); return true; }
            if (sub === 'state' && req.method === 'GET') {
                expireLines();
                sendJson(res, 200, { config: publicCfg(), status: status, civ: civAlerts,
                    lastSent: core.lastSent(), lastNotify: core.lastNotify(),
                    notify: { queued: core.queued(), sentMinute: core.sentMinute() }, health: core.health(), log: core.log() });
                return true;
            }
            // Public endpoint for widgets / a mini-site. Unlike /state it carries no config,
            // no key flag, no feeds list and no log text beyond the last few lines.
            if (sub === 'last' && (req.method === 'GET' || req.method === 'OPTIONS')) {
                expireLines();
                sendPublicJson(res, 200, {
                    version: VERSION, at: Date.now(), historyAt: historyAt,
                    status: status,
                    civ: civAlerts,
                    notify: { queued: core.queued(), sentMinute: core.sentMinute() }, health: core.health(),
                    log: core.log().slice(0, 10)
                });
                return true;
            }
            // Search a place by name: the user types "Caldas da Rainha" and the panel gets the
            // coordinates from Open-Meteo. POST is the reliable form in the Vetro panel frame.
            if (sub === 'geocode' && (req.method === 'GET' || req.method === 'POST')) {
                var gp = {}, gparts = qs.split('&'), gi, gkv;
                for (gi = 0; gi < gparts.length; gi++) {
                    gkv = gparts[gi].split('=');
                    if (gkv[0]) { gp[dec(gkv[0])] = dec(gkv[1] || ''); }
                }
                function search() {
                    var name = clean(gp.name || '', 80).trim();
                    if (name.length < 2) { return sendJson(res, 400, { error: 'type a place name' }); }
                    var lang = cfg().lang === 'pt' ? 'pt' : 'en';
                    var q = '/v1/search?name=' + encodeURIComponent(name) + '&count=8&language=' + lang + '&format=json';
                    getJson('geocoding-api.open-meteo.com', q, {}, function (err, d) {
                        if (err) { return sendJson(res, 502, { error: String(err) }); }
                        var out = [], i, r, lat, lon, nm, region;
                        var list = (d && d.results) || [];
                        for (i = 0; i < list.length; i++) {
                            r = list[i] || {};
                            lat = parseFloat(r.latitude); lon = parseFloat(r.longitude);
                            nm = clean(r.name || '', 50).trim();
                            if (!nm || !(lat >= -90 && lat <= 90) || !(lon >= -180 && lon <= 180)) { continue; }
                            region = clean(r.admin1 || '', 40);
                            if (r.country) { region += (region ? ', ' : '') + clean(r.country, 30); }
                            out.push({
                                id: 'c' + String(r.id || (Date.now() + i)),
                                name: nm + (region ? ' (' + region + ')' : ''),
                                lat: lat, lon: lon
                            });
                        }
                        sendJson(res, 200, { places: out });
                    });
                }
                if (req.method === 'POST') {
                    readBody(req, function (raw) {
                        var b = {}; try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
                        if (b.name) { gp.name = String(b.name); }
                        search();
                    });
                } else { search(); }
                return true;
            }
            if (sub === 'poll' && req.method === 'POST') {
                readBody(req, function (raw) {
                    var b = {}; try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
                    if (b.module === 'civ' || b.module === 'weather' || b.module === 'news') { poll(b.module, !!b.manual); }
                    else { poll('all'); }
                    sendJson(res, 200, { ok: true });
                });
                return true;
            }
            if (sub === 'config' && req.method === 'GET') {
                sendJson(res, 200, { config: exportCfg(), defaults: defaultCfg() });
                return true;
            }
            if (sub === 'config' && req.method === 'POST') {
                readBody(req, function (raw) {
                    var b = {}, store = rawCfg(), c = baseCfg();
                    var rawBefore = JSON.parse(JSON.stringify(store));
                    var before = {
                        feeds: c.news.feeds.join(','), place: c.weather.place,
                        custom: JSON.stringify(c.weather.custom),
                        wprov: c.weather.provider, wwhen: c.weather.when,
                        civ: JSON.stringify(c.civ),
                        mods: { weather: c.modules.weather, news: c.modules.news }
                    };
                    try { b = JSON.parse(raw); } catch (e) { return sendJson(res, 400, { error: 'invalid JSON' }); }
                    if (!b || typeof b !== 'object' || Array.isArray(b)) { return sendJson(res, 400, { error: 'expected an object' }); }
                    var err = applyConfig(b, c);
                    if (err) { return sendJson(res, 400, { error: err }); }

                    store.lang = c.lang; store.modules = c.modules;
                    // Keep the backward-compatible views in sync with the two place slots.
                    syncWeatherViews(c);
                    store.weather = c.weather; store.news = c.news; store.civ = c.civ;
                    if (c.common) { store.common = c.common; } else { delete store.common; }
                    ctx.config.set(store);
                    // Only restart what actually changed: saving anything used to reset the news
                    // baseline and re-poll every module, repeating the same banner.
                    if (before.feeds !== c.news.feeds.join(',')) { newsApi.clear(); }
                    // A new district or filter starts quietly; what was already seen stays seen.
                    if (before.civ !== JSON.stringify(c.civ)) { civQuiet = true; }
                    sendJson(res, 200, { config: publicCfg() });
                    if (before.place !== c.weather.place || before.custom !== JSON.stringify(c.weather.custom) ||
                        before.wprov !== c.weather.provider || before.wwhen !== c.weather.when ||
                        (!rawBefore.modules || !rawBefore.modules.weather) && c.modules.weather) { kick('weather', 2000); }
                    if (before.feeds !== c.news.feeds.join(',') || (!rawBefore.modules || !rawBefore.modules.news) && c.modules.news) { kick('news', 3000); }
                    if (before.civ !== JSON.stringify(c.civ) || (!rawBefore.civ && c.civ.enabled)) { kick('civ', 4000); }
                });
                return true;
            }
            // Seed this Shard from the old combined Shard. The body is the object returned by the old
            // Shard's GET /api/state ({config:{...}}) or just its config. Only news, weather, civ and
            // lang are taken; football, sim, keys and everything else are ignored, and no secret is
            // ever read. Once the Shard is migrated or configured it is refused (409) unless the body carries force:true.
            // The same validation/normalisation as POST /api/config runs on it, so an invalid body
            // answers 400. The call is idempotent. State that was already "seen" is not migrated:
            // it re-baselines on the first read.
            if (sub === 'migrate' && req.method === 'POST') {
                readBody(req, function (raw) {
                    var b = {}, keys = ['news', 'weather', 'civ', 'lang'], body = {}, migrated = [], mi, k;
                    try { b = JSON.parse(raw); } catch (e) { return sendJson(res, 400, { error: 'invalid JSON' }); }
                    if (!b || typeof b !== 'object' || Array.isArray(b)) { return sendJson(res, 400, { error: 'expected an object' }); }
                    var had = rawCfg();
                    if ((had.migrated || had.news || had.weather || had.civ) && b.force !== true) {
                        return sendJson(res, 409, { error: 'already configured; send force:true to migrate again' });
                    }
                    if (b.config !== undefined && (b.config === null || typeof b.config !== 'object' || Array.isArray(b.config))) {
                        return sendJson(res, 400, { error: 'config must be an object' });
                    }
                    var src = b.config !== undefined ? b.config : b;
                    for (mi = 0; mi < keys.length; mi++) {
                        k = keys[mi];
                        if (src[k] !== undefined) { body[k] = src[k]; migrated.push(k); }
                    }
                    var c = baseCfg();
                    var err = applyConfig(body, c);
                    if (err) { return sendJson(res, 400, { error: err }); }
                    var store = rawCfg();
                    store.lang = c.lang; store.modules = c.modules;
                    syncWeatherViews(c);
                    store.weather = c.weather; store.news = c.news; store.civ = c.civ;
                    if (c.common) { store.common = c.common; } else { delete store.common; }
                    store.migrated = true;
                    try { ctx.config.set(store); }
                    catch (e) { return sendJson(res, 500, { error: 'could not save' }); }
                    addLog('migrate', 'config', 'migrated: ' + (migrated.length ? migrated.join(', ') : 'nothing'));
                    sendJson(res, 200, { ok: true, migrated: migrated });
                });
                return true;
            }
            if (sub === 'test' && req.method === 'POST') {
                readBody(req, function (raw) {
                    var b = {}, c = cfg();
                    try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
                    var kind = b.kind || 'test';
                    var wxl = b.layout === 'vertical' ? 'lateral' : (b.layout === 'horizontal' ? 'rodape' : b.layout);
                    if (kind === 'weather' && WX_LAYOUTS.indexOf(wxl) >= 0) { wxForce = wxl; }   // test button of one form
                    if (kind === 'sequence-real') { sendJson(res, 200, { ok: true }); pollNews(true, true); return; }
                    if (kind === 'sequence') { sendJson(res, 200, { ok: true }); newsApi.sequenceTest(); return; }
                    if (kind === 'weather' || kind === 'news' || kind === 'civ') {
                        sendJson(res, 200, { ok: true });
                        // The civil test sends only its made-up sequence, at once: it must not read the real
                        // sources (a Fogos.pt 429 or a real warning would land on top of the test).
                        if (kind === 'civ') { civTest(c); }
                        else if (kind === 'weather') { poll('weather', true); }
                        else { poll('news', true); }
                        return;
                    }
                    // Any other kind (used by the shared banner-queue/retry tests): a plain test
                    // notification, with no module meaning and no scene.
                    banner(TXT[c.lang].test, TXT[c.lang].test, 'info', '', 0,
                        { category: kind === 'goal' ? 'goal' : 'info', group: false });
                    addLog('test', kind, 'test banner');
                    sendJson(res, 200, { ok: true });
                });
                return true;
            }
            return false;
        }
    };
};
