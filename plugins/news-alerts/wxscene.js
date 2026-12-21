'use strict';
// Weather widget scene. The Shard owns the subject (what is shown, words, colours, icons);
// the Notification Center only checks and draws the scene (boxes, text, pictures).
// Icons are drawn with rounded boxes, so no picture has to be downloaded or stored.
// ES5, no dependencies, ASCII only (accents are \uXXXX escapes).
var scenes = require('./shared/scenes');
var R = scenes.R, box = scenes.box, txt = scenes.txtAuto;
var MAX_ANIM = scenes.LIMITS.animated;
var COL = { bg: '1f5fb0', bg2: '2d7fd8', white: 'ffffff', dim: 'cfe3fa', sun: 'ffd23c', cloud: 'f4f7fb', rain: '63b8ff', fog: 'b9c8dc' };
var DAYS = {
    en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    pt: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'S\u00E1b']
};
var WORDS = {
    en: { now: 'Now', tomorrow: 'Tomorrow', hours: 'Hours', days: 'Next days', rain: 'Rain', feels: 'Feels', sunrise: 'Sunrise', sunset: 'Sunset', wind: 'Wind' },
    pt: { now: 'Agora', tomorrow: 'Amanh\u00E3', hours: 'Horas', days: 'Pr\u00F3ximos dias', rain: 'Chuva', feels: 'Sensa\u00E7\u00E3o', sunrise: 'Nascer', sunset: 'P\u00F4r', wind: 'Vento' }
};
var DEG = '\u00B0';

function num(v) { var n = parseFloat(v); return n === n ? Math.round(n) : null; }
function temp(v) { return v === null || v === undefined ? '-' : v + DEG; }
function pair(hi, lo) { return temp(hi) + ' / ' + temp(lo); }

// Open-Meteo weather_code -> icon kind.
function kindOm(code) {
    var n = parseInt(code, 10) || 0;
    if (n === 0) { return 'clear'; }
    if (n <= 2) { return 'partly'; }
    if (n === 3) { return 'cloud'; }
    if (n === 45 || n === 48) { return 'fog'; }
    if ((n >= 51 && n <= 67) || (n >= 80 && n <= 82)) { return 'rain'; }
    if ((n >= 71 && n <= 77) || n === 85 || n === 86) { return 'snow'; }
    if (n >= 95) { return 'storm'; }
    return 'cloud';
}
// IPMA idWeatherType -> icon kind.
function kindIpma(id) {
    var n = parseInt(id, 10) || 0;
    if (n === 1) { return 'clear'; }
    if (n === 2 || n === 3 || n === 25) { return 'partly'; }
    if (n >= 6 && n <= 15) { return 'rain'; }
    if (n === 16 || n === 17 || n === 26) { return 'fog'; }
    if (n === 18 || n === 21 || n === 22) { return 'snow'; }
    if (n === 19 || n === 20 || n === 23) { return 'storm'; }
    return 'cloud';
}
function dayName(iso, lang) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
    if (!m) { return '-'; }
    return (DAYS[lang] || DAYS.en)[new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)).getDay()];
}

// "2026-12-19T07:51" -> "07:51".
function clock(iso) { return String(iso || '').slice(11, 16); }

// ---- views: provider data -> the one shape the builder draws -------------------------------------------------------------
function dayOm(daily, i, lang) {
    var t = daily.time || [];
    if (!t[i]) { return null; }
    return { label: dayName(t[i], lang), hi: num((daily.temperature_2m_max || [])[i]), lo: num((daily.temperature_2m_min || [])[i]),
        rain: parseInt((daily.precipitation_probability_max || [])[i], 10) || 0, kind: kindOm((daily.weather_code || [])[i]) };
}
function viewOpenMeteo(d, place, lang, state) {
    d = d || {};
    var cur = d.current || {}, daily = d.daily || {}, hr = d.hourly || {}, times = hr.time || [], i, start = -1, hours = [], days = [];
    var key = String(cur.time || '').slice(0, 13), today = dayOm(daily, 0, lang);
    for (i = 0; i < times.length; i++) { if (String(times[i]).slice(0, 13) > key) { start = i; break; } }
    for (i = start; start >= 0 && i < times.length && hours.length < 4; i += 3) {
        hours.push({ label: String(times[i]).slice(11, 13) + 'h', rain: num((hr.precipitation_probability || [])[i]), temp: num((hr.temperature_2m || [])[i]), kind: kindOm((hr.weather_code || [])[i]) });
    }
    for (i = 2; i < 5; i++) { if (dayOm(daily, i, lang)) { days.push(dayOm(daily, i, lang)); } }
    return { place: place, lang: lang,
        now: { temp: num(cur.temperature_2m), kind: kindOm(cur.weather_code), state: state || '',
            hi: today ? today.hi : null, lo: today ? today.lo : null, rain: today ? today.rain : 0,
            feels: num(cur.apparent_temperature), wind: num(cur.wind_speed_10m),
            windDir: num(cur.wind_direction_10m), sunrise: clock((daily.sunrise || [])[0]), sunset: clock((daily.sunset || [])[0]) },
        tomorrow: dayOm(daily, 1, lang), hours: hours, days: days };
}
function dayIpma(row, lang) {
    if (!row) { return null; }
    return { label: dayName(row.forecastDate, lang), hi: num(row.tMax), lo: num(row.tMin),
        rain: parseInt(row.precipitaProb, 10) || 0, kind: kindIpma(row.idWeatherType) };
}
function viewIpma(data, place, lang, state) {
    data = data || [];
    var today = dayIpma(data[0], lang), days = [], i;
    for (i = 2; i < 5; i++) { if (data[i]) { days.push(dayIpma(data[i], lang)); } }
    return { place: place, lang: lang,
        now: { temp: null, kind: today ? today.kind : 'cloud', state: state || '',
            hi: today ? today.hi : null, lo: today ? today.lo : null, rain: today ? today.rain : 0 },
        tomorrow: dayIpma(data[1], lang), hours: [], days: days };
}

// ---- drawing -------------------------------------------------------------------------------------------------------------
function cloud(els, x, y, s, c) {
    box(els, x + 0.08 * s, y + 0.30 * s, 0.84 * s, 0.32 * s, c, 0.16 * s);
    box(els, x + 0.27 * s, y + 0.08 * s, 0.42 * s, 0.42 * s, c, 0.21 * s);
}
// Gentle looping motion for the icons (each one stays under the hub's 10 s).
var FALL = { t: 'bounce', amp: 12, d: 1.4, n: 5 }, BEAT = { t: 'pop', amp: 1.2, d: 1.8, n: 5 };
function move(els, from, a) { for (var i = from; i < els.length; i++) { els[i].anim = { t: a.t, d: a.d, n: a.n }; els[i].anim.amp = a.amp; } }
// Only the first MAX_ANIM stay animated; the rest of the icons stand still.
function capAnim(els) { var n = 0, i; for (i = 0; i < els.length; i++) { if (els[i].anim && ++n > MAX_ANIM) { delete els[i].anim; } } return els; }
// An icon in an s x s square at x, y; 1 to 4 elements (3 at most below 100 px).
function icon(els, kind, x, y, s) {
    var at = els.length;
    shape(els, kind, x, y, s);
    // Rain and snow fall; everything else (sun, cloud, bolt, fog) beats slowly.
    if (kind === 'rain' || kind === 'snow') { move(els, at + 2, FALL); } else { move(els, at, BEAT); }
}
function shape(els, kind, x, y, s) {
    if (kind === 'clear') { box(els, x + 0.2 * s, y + 0.2 * s, 0.6 * s, 0.6 * s, COL.sun, 0.3 * s); return; }
    if (kind === 'partly') {
        box(els, x + 0.06 * s, y + 0.04 * s, 0.5 * s, 0.5 * s, COL.sun, 0.25 * s);
        cloud(els, x + 0.18 * s, y + 0.2 * s, 0.82 * s, COL.cloud);
        return;
    }
    if (kind === 'fog') {
        box(els, x + 0.12 * s, y + 0.32 * s, 0.76 * s, 0.1 * s, COL.fog, 0.05 * s);
        box(els, x + 0.12 * s, y + 0.54 * s, 0.76 * s, 0.1 * s, COL.fog, 0.05 * s);
        return;
    }
    if (kind === 'cloud') { cloud(els, x, y + 0.1 * s, s, COL.cloud); return; }
    cloud(els, x, y, s, kind === 'storm' ? 'cdd6e4' : COL.cloud);
    if (kind === 'storm') { box(els, x + 0.44 * s, y + 0.62 * s, 0.13 * s, 0.34 * s, COL.sun, 0.03 * s); return; }
    if (kind === 'snow') {
        box(els, x + (s < 100 ? 0.45 : 0.30) * s, y + 0.72 * s, 0.1 * s, 0.1 * s, COL.white, 0.05 * s);
        if (s >= 100) { box(els, x + 0.60 * s, y + 0.72 * s, 0.1 * s, 0.1 * s, COL.white, 0.05 * s); }
        return;
    }
    box(els, x + (s < 100 ? 0.46 : 0.30) * s, y + 0.68 * s, 0.08 * s, 0.24 * s, COL.rain, 0.04 * s);
    if (s >= 100) { box(els, x + 0.60 * s, y + 0.68 * s, 0.08 * s, 0.24 * s, COL.rain, 0.04 * s); }
}


// ---- the square: one block at a time, all the same size -------------------------------------------------------------------
// The Notification Center shows scenes of one lane one after the other, so every block is its own scene with its own
// replace key. Every block has the place on top and its own title, slides in from the right edge of the screen and
// slides out the same way (all of its elements move together, so a block has at most 12 elements).
var SQ = 340, HEAD = 88;
function card(els, v, title) {
    box(els, 0, 0, SQ, SQ, COL.bg, 28, COL.bg2);
    txt(els, 12, 6, SQ - 24, 38, COL.white, 28, v.place, 'c');
    txt(els, 12, 44, SQ - 24, 36, COL.dim, 28, title, 'c');
}
function nowSq(els, v) {
    var n = v.now, hi = n.temp === null ? n.hi : n.temp;
    card(els, v, WORDS[v.lang].now);
    icon(els, n.kind, 14, HEAD + 6, 120);
    txt(els, 146, HEAD + 4, 182, 100, COL.white, 80, temp(hi), 'c');
    txt(els, 14, HEAD + 124, SQ - 28, 40, COL.white, 30, pair(n.hi, n.lo) + ' \u00B7 ' + n.rain + '%', 'c');
    txt(els, 14, HEAD + 164, SQ - 28, 38, COL.white, 28, n.state, 'c');
    if (n.feels !== null && n.feels !== undefined && n.wind !== null && n.wind !== undefined) {
        txt(els, 14, HEAD + 204, SQ - 28, 36, COL.dim, 24, WORDS[v.lang].feels + ' ' + n.feels + DEG + ' \u00B7 ' + n.wind + ' km/h', 'c');
    }
}
function tomorrowSq(els, v) {
    var t = v.tomorrow;
    card(els, v, WORDS[v.lang].tomorrow);
    icon(els, t.kind, 14, HEAD + 10, 120);
    txt(els, 146, HEAD + 6, 182, 86, COL.white, 70, temp(t.hi), 'c');
    txt(els, 146, HEAD + 92, 182, 56, COL.dim, 44, temp(t.lo), 'c');
    txt(els, 14, HEAD + 166, SQ - 28, 50, COL.white, 34, WORDS[v.lang].rain + ' ' + t.rain + '%', 'c');
}
// n rows, each: "15h  21" at the left and the icon at the right
function rowsSq(els, v, title, list, n, size, text) {
    var i, rh = (SQ - HEAD - 12) / n, y0, is = Math.min(Math.round(rh - 14), 80);
    card(els, v, title);
    for (i = 0; i < n; i++) {
        y0 = HEAD + i * rh;
        txt(els, 16, y0, 214, rh, COL.white, size, text(list[i]), 'l');
        icon(els, list[i].kind, SQ - 16 - is, y0 + (rh - is) / 2, is);
    }
}
function hoursSq(els, v, n) { rowsSq(els, v, WORDS[v.lang].hours, v.hours, n, 40, function (x) { return x.label + '  ' + temp(x.temp); }); }
function daysSq(els, v, n) { rowsSq(els, v, WORDS[v.lang].days, v.days, n, 34, function (x) { return x.label + '  ' + x.hi + DEG + '/' + x.lo + DEG; }); }

// Every element of a block gets the same motion: in from the right edge of the screen and out the same way
// (scenes.slideAll with a 0.1 s gap: gone just before the scene ends, the next block takes over at once).
// A block's elements; a list block takes the most rows that keep it within the animated-element limit.
function blockEls(kind, v) {
    var els, n, max = kind === 'hours' ? Math.min(3, v.hours.length) : Math.min(3, v.days.length);
    if (kind === 'now') { els = []; nowSq(els, v); return els; }
    if (kind === 'tomorrow') { els = []; tomorrowSq(els, v); return els; }
    for (n = max; n >= 2; n--) {
        els = [];
        (kind === 'hours' ? hoursSq : daysSq)(els, v, n);
        if (els.length <= MAX_ANIM) { return els; }
    }
    return els;
}

// Builds the sequence: {ok:true, list:[{body, bytes, elements, lane, hold, kind}], count} or {ok:false,error}.
// o: { show: {now,tomorrow,hours,days}, hold: seconds per block (3-300), key }
function buildSquare(v, o) {
    o = o || {};
    var show = o.show || {}, kinds = [], list = [], i, els, scene, r, key, hold, total;
    if (!v || !v.now) { return { ok: false, error: 'no weather data' }; }
    if (show.now !== false) { kinds.push('now'); }
    if (show.tomorrow !== false && v.tomorrow) { kinds.push('tomorrow'); }
    if (show.hours !== false && v.hours.length >= 2) { kinds.push('hours'); }
    if (show.days !== false && v.days.length >= 2) { kinds.push('days'); }
    if (!kinds.length) { return { ok: false, error: 'nothing to show' }; }
    hold = scenes.holdOf(o, 8, 300);
    total = hold * kinds.length + 30;
    key = scenes.cleanKey(o.key, 'weather');
    for (i = 0; i < kinds.length; i++) {
        els = blockEls(kinds[i], v);
        if (els.length > MAX_ANIM) { return { ok: false, error: kinds[i] + ' block has too many elements to move' }; }
        scenes.slideAll(els, hold, 0.1);
        scene = { v: 1, area: { w: SQ, h: SQ, anchor: 'tr' }, opacity: 88, hold: hold, els: els };
        r = scenes.validate(scene);
        if (!r.ok) { return { ok: false, error: kinds[i] + ': ' + r.error }; }
        // Blocks alternate between two lanes (same place on the screen): a lane waits for its scene to end and fades it out,
        // which would leave a gap, while the other lane can start the next block at the very moment the last one has gone.
        list.push({ body: { scene: r.scene, lane: i % 2 ? 'bar' : 'corner', replace: 'wx-' + key + '-' + (i + 1), ttl: Math.min(3600, total) },
            bytes: r.bytes, elements: r.elements, lane: i % 2 ? 'bar' : 'corner', hold: hold, kind: kinds[i] });
    }
    // Seconds between two sends: a little before the previous block ends, to cover the time the hub takes to draw it.
    return { ok: true, list: list, count: list.length, step: Math.max(2, hold - 0.35) };
}

// ---- the whole bars: every block at once, horizontal on top or vertical on the right ---------------------------------------
// One scene (at most 40 elements, 4096 bytes); a block that does not fit is left out. They fade in and out with the hub's own fade.
var MAX_EL = scenes.LIMITS.elements, MAX_BYTES = scenes.LIMITS.bytes, MAX_BAR_H = 1000;
var HB = 190;
var WV = 340, ROWV = 66;
function nowV(els, oy, v) {
    var n = v.now, hi = n.temp === null ? n.hi : n.temp, en = v.lang === 'en';
    var h = 352;
    box(els, 0, oy, WV, h, COL.bg, 22, COL.bg2);
    txt(els, 16, oy + 8, WV - 32, 40, COL.white, 32, en ? 'Weather today' : 'Tempo hoje', 'c');
    txt(els, 16, oy + 50, WV - 32, 32, COL.dim, 24, v.place, 'c');
    icon(els, n.kind, 16, oy + 92, 120);
    txt(els, 146, oy + 102, 184, 100, COL.white, 80, temp(hi), 'c');
    txt(els, 16, oy + 216, WV - 32, 40, COL.white, 30, n.state, 'c');
    txt(els, 16, oy + 256, WV - 32, 34, COL.dim, 26, pair(n.hi, n.lo), 'c');
    txt(els, 16, oy + 292, WV - 32, 52, COL.white, 42, (en ? 'Rain today ' : 'Chuva hoje ') + n.rain + '%', 'c');
    return h;
}
// Sunrise, sunset, wind and felt temperature: one panel, two by two (half sun, wind lines, thermometer).
var COMPASS = { en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], pt: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'] };
function compass(deg, lang) { var n = parseFloat(deg); return n === n ? (COMPASS[lang] || COMPASS.en)[Math.round(n / 45) % 8] : ''; }
function sunV(els, oy, v) {
    var rh = 150, w = WV / 2, bg = '4a7fd0', n = v.now, cells = [];
    var wind = n.wind !== null && n.wind !== undefined, feels = n.feels !== null && n.feels !== undefined;
    var h = (wind || feels ? 2 : 1) * rh + 8;
    box(els, 0, oy, WV, h, bg, 22);
    function words(col, row, label, value) {
        txt(els, col * w + 4, oy + row * rh + 62, w - 8, 30, COL.dim, 24, label, 'c');
        txt(els, col * w + 4, oy + row * rh + 96, w - 8, 46, COL.white, 36, value, 'c');
    }
    [[WORDS[v.lang].sunrise, n.sunrise, COL.sun], [WORDS[v.lang].sunset, n.sunset, 'ffb46b']].forEach(function (c, i) {
        var x = i * w;
        box(els, x + w / 2 - 20, oy + 16, 40, 40, c[2], 20);
        move(els, els.length - 1, FALL);
        box(els, x + w / 2 - 24, oy + 38, 48, 22, bg, 0);
        box(els, x + w / 2 - 32, oy + 42, 64, 6, c[2], 3);
        words(i, 0, c[0], c[1]);
    });
    if (wind) {
        box(els, w / 2 - 30, oy + rh + 22, 52, 7, COL.white, 3);
        box(els, w / 2 - 22, oy + rh + 40, 56, 7, COL.white, 3);
        move(els, els.length - 2, BEAT);
        words(0, 1, WORDS[v.lang].wind, n.wind + ' km/h ' + compass(n.windDir, v.lang));
    }
    if (feels) {
        box(els, w + w / 2 - 6, oy + rh + 10, 12, 36, COL.white, 6);
        box(els, w + w / 2 - 11, oy + rh + 36, 22, 22, 'ef8f6b', 11);
        move(els, els.length - 1, BEAT);
        words(1, 1, WORDS[v.lang].feels, n.feels + DEG + 'C');
    }
    return h;
}
function tomorrowV(els, oy, v) {
    var t = v.tomorrow, h = 130;
    box(els, 0, oy, WV, h, COL.bg, 22, COL.bg2);
    txt(els, 16, oy + 8, WV - 32, 34, COL.dim, 28, WORDS[v.lang].tomorrow, 'l');
    icon(els, t.kind, 16, oy + 44, 80);
    txt(els, 110, oy + 46, WV - 122, 56, COL.white, 42, pair(t.hi, t.lo), 'c');
    txt(els, 110, oy + 98, WV - 122, 30, COL.dim, 24, WORDS[v.lang].rain + ' ' + t.rain + '%', 'c');
    return h;
}
function rowsV(els, oy, list, n, size, text) {
    var i, y0, h = n * ROWV + 16;
    box(els, 0, oy, WV, h, COL.bg, 22, COL.bg2);
    for (i = 0; i < n; i++) {
        y0 = oy + 8 + i * ROWV;
        txt(els, 14, y0, 90, ROWV, COL.dim, 30, list[i].label, 'l');
        icon(els, list[i].kind, 112, y0 + 7, 52);
        txt(els, WV - 164, y0, 150, ROWV, COL.white, size, text(list[i]), 'r');
    }
    return h;
}
// A one-element icon for the hour rows, so three rows fit: a falling drop or flake, else a sun or a cloud.
function mark(els, kind, x, y) {
    if (kind === 'rain' || kind === 'storm') { box(els, x + 14, y + 4, 14, 32, kind === 'rain' ? COL.rain : COL.sun, 7); }
    else if (kind === 'snow') { box(els, x + 11, y + 10, 20, 20, COL.white, 10); }
    else if (kind === 'clear') { box(els, x + 3, y + 2, 36, 36, COL.sun, 18); }
    else { box(els, x, y + 8, 46, 24, kind === 'fog' ? COL.fog : COL.cloud, 12); }
    move(els, els.length - 1, kind === 'rain' || kind === 'snow' ? FALL : BEAT);
}
function hoursV(els, oy, v, n) {
    var i, y0, h = n * ROWV + 16, x;
    box(els, 0, oy, WV, h, COL.bg, 22, COL.bg2);
    for (i = 0; i < n; i++) {
        y0 = oy + 8 + i * ROWV; x = v.hours[i];
        mark(els, x.kind, 24, y0 + 13);
        txt(els, 84, y0, WV - 98, ROWV, COL.white, 30, x.label + '   ' + temp(x.temp) + (x.rain === null || x.rain === undefined ? '' : '   ' + x.rain + '%'), 'r');
    }
    return h;
}
function daysV(els, oy, v, n) { return rowsV(els, oy, v.days, n, 28, function (x) { return pair(x.hi, x.lo); }); }
function fits(els, tmp, end, vertical) {
    var bytes = Buffer.byteLength(JSON.stringify(els.concat(tmp)), 'utf8') + 150;
    return els.length + tmp.length <= MAX_EL && bytes <= MAX_BYTES && (!vertical || end <= MAX_BAR_H);
}
// Adds a block at `at` when it fits; a list block is tried from `max` rows down to 2. Returns the next position or -1.
function placeBlock(els, at, gap, vertical, fn, max) {
    var n, tmp, size;
    for (n = max || 0; n >= (max ? 2 : 0); n--) {
        tmp = [];
        size = fn(tmp, at, n);
        if (fits(els, tmp, at + size, vertical)) {
            Array.prototype.push.apply(els, tmp);
            return at + size + gap;
        }
    }
    return -1;
}
// The horizontal bar, the design the user approved: three blocks side by side at the bottom (now, next hours, next days).
var TVW = { clear: ['Sol', 'Clear'], partly: ['Nublado', 'Cloudy'], cloud: ['Coberto', 'Overcast'], fog: ['Nevoeiro', 'Fog'],
    rain: ['Chuva', 'Rain'], snow: ['Neve', 'Snow'], storm: ['Trovoada', 'Storm'] };
function buildTv(v, o) {
    var els = [], show = o.show || {}, n, x = 16, en, r, hold, scene, key, hi, cols;
    if (!v || !v.now) { return { ok: false, error: 'no weather data' }; }
    n = v.now; en = v.lang === 'en'; hi = n.temp === null ? n.hi : n.temp;
    function word(k) { return (TVW[k] || TVW.cloud)[en ? 1 : 0]; }
    function block(title, list) {
        box(els, x, 16, 480, 44, scenes.CARD.line, 10);
        txt(els, x + 12, 20, 456, 36, COL.white, 26, title, 'l');
        box(els, x, 66, 480, 168, scenes.CARD.bg2, 10);
        list.forEach(function (c, i) {
            var cx = x + i * 160;
            txt(els, cx, 76, 160, 34, COL.white, 24, c[0], 'c');
            txt(els, cx, 116, 160, 60, COL.white, 46, c[1], 'c');
            txt(els, cx, 184, 160, 32, COL.dim, 22, c[2], 'c');
        });
        x += 496;
    }
    if (show.now !== false) {
        box(els, x, 16, 440, 44, n.state ? scenes.CARD.alert : scenes.CARD.line, 10);
        txt(els, x + 12, 20, 416, 36, COL.white, 24, (n.state ? n.state : (en ? 'Now' : 'Agora')) + ' \u00B7 ' + v.place, 'l');
        box(els, x, 66, 440, 168, scenes.CARD.bg2, 10);
        icon(els, n.kind, x + 12, 96, 104);
        txt(els, x + 124, 96, 150, 104, COL.white, 76, temp(hi), 'c');
        txt(els, x + 276, 100, 158, 40, COL.dim, 22, n.feels === null || n.feels === undefined ? word(n.kind) : (en ? 'Feels ' : 'Sente ') + temp(n.feels), 'c');
        txt(els, x + 276, 154, 158, 40, COL.dim, 22, n.wind === null || n.wind === undefined ? pair(n.hi, n.lo) : n.wind + ' km/h', 'c');
        x += 456;
    }
    if (show.hours !== false && v.hours.length >= 2) {
        block(en ? 'Next hours' : 'Pr\u00F3ximas horas', v.hours.slice(0, 3).map(function (h) {
            return [h.label + ' ' + word(h.kind), temp(h.temp), h.rain === null || h.rain === undefined ? '' : h.rain + '%'];
        }));
    }
    cols = (v.tomorrow && show.tomorrow !== false ? [v.tomorrow] : []).concat(show.days !== false ? v.days : []).slice(0, 3);
    if (cols.length) {
        block(en ? 'Next days' : 'Pr\u00F3ximos dias', cols.map(function (d) { return [d.label + ' ' + word(d.kind), temp(d.hi), 'min. ' + temp(d.lo)]; }));
    }
    if (!els.length) { return { ok: false, error: 'nothing to show' }; }
    capAnim(els);
    hold = scenes.holdOf(o, 20, 3600);
    scene = { v: 1, area: { w: x, h: 300, anchor: 'bc' }, opacity: 88, hold: hold,
        els: [{ t: 'box', x: 0, y: 0, w: x, h: 300, c: scenes.CARD.bg, c2: scenes.CARD.bg2, r: 28 },
            { t: 'text', x: 28, y: 12, w: 600, h: 44, c: COL.white, s: 32, v: en ? 'Weather' : 'Meteorologia', al: 'l' }]
            .concat(els.map(function (e) { e.y += 50; return e; })) };
    r = scenes.validate(scene);
    if (!r.ok) { return { ok: false, error: r.error }; }
    key = scenes.cleanKey(o.key, 'weather');
    return { ok: true, count: 1, list: [{ body: { scene: r.scene, lane: 'bar', replace: 'wx-' + key + '-1', ttl: 600 },
        bytes: r.bytes, elements: r.elements, lane: 'bar', hold: hold, kind: 'bar' }] };
}

function buildBar(v, o) {
    var vertical = o.layout === 'vertical', show = o.show || {}, els = [], at = 0, gap = 12, r, hold, scene, total, key;
    if (!v || !v.now) { return { ok: false, error: 'no weather data' }; }
    function add(fn, max) {
        r = placeBlock(els, at, gap, vertical, function (tmp, pos, n) { return fn(tmp, pos, v, n); }, max);
        if (r >= 0) { at = r; }
    }
    if (show.now !== false) { add(nowV); }
    if (show.sun !== false && v.now.sunrise && v.now.sunset) { add(sunV); }
    if (show.tomorrow !== false && v.tomorrow) { add(tomorrowV); }
    if (show.hours !== false && v.hours.length >= 2) { add(hoursV, Math.min(3, v.hours.length)); }
    if (show.days !== false && v.days.length >= 2) { add(daysV, Math.min(3, v.days.length)); }
    if (!els.length) { return { ok: false, error: 'nothing to show' }; }
    capAnim(els);
    total = at - gap;
    hold = scenes.holdOf(o, 20, 3600);
    scene = vertical ?
        { v: 1, area: { w: WV, h: total, anchor: 'tr' }, opacity: 88, hold: hold, els: els } :
        { v: 1, area: { w: total, h: HB, anchor: 'tc' }, opacity: 88, hold: hold, els: els };
    r = scenes.validate(scene);
    if (!r.ok) { return { ok: false, error: r.error }; }
    key = scenes.cleanKey(o.key, 'weather');
    return { ok: true, count: 1, list: [{ body: { scene: r.scene, lane: vertical ? 'corner' : 'bar', replace: 'wx-' + key + '-1', ttl: hold + 30 },
        bytes: r.bytes, elements: r.elements, lane: vertical ? 'corner' : 'bar', hold: hold, kind: 'bar' }] };
}

// o.layout: 'square' (one block at a time), 'horizontal' (whole bar on top) or 'vertical' (whole bar on the right).
function build(v, o) {
    o = o || {};
    if (o.layout === 'horizontal') { return buildTv(v, o); }
    return o.layout === 'vertical' ? buildBar(v, o) : buildSquare(v, o);
}
module.exports = { build: build, viewOpenMeteo: viewOpenMeteo, viewIpma: viewIpma, kindOm: kindOm, kindIpma: kindIpma };
