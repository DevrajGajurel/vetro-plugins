'use strict';
// Civil protection widget scene: one square in the top right corner, like the weather one.
// The Shard owns the subject (words, colours); the Notification Center only draws the scene.
// ES5, no dependencies, ASCII only (accents are \uXXXX escapes).
var scenes = require('./shared/scenes');
var W = 560, H = 330;
var COL = { red: ['8f1a22', 'c93c3c', 'b95a5a'], orange: ['9a4608', 'dd7a1a', 'd48a45'], yellow: ['7d6200', 'c9a010', 'b9a03a'], warn: ['1f3f9a', '3a6fc8', '4d86a8'], white: 'ffffff', dim: 'e8eef8' };
var R = scenes.R, box = scenes.box, txt = scenes.txt;
// Words cut at spaces into at most `n` lines of `max` characters (the last one is shortened with an ellipsis).
function lines(text, max, n) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' '), out = [], cur = '', i;
    for (i = 0; i < words.length; i++) {
        if (cur && (cur + ' ' + words[i]).length > max) { out.push(cur); cur = words[i]; }
        else { cur = cur ? cur + ' ' + words[i] : words[i]; }
        if (out.length === n) { break; }
    }
    if (out.length < n && cur) { out.push(cur); }
    if (out.length > n) { out.length = n; }
    if (words.join(' ').length > out.join(' ').length + 1 && out.length) {
        var last = out[out.length - 1];
        out[out.length - 1] = (last.length >= max ? last.slice(0, max - 1) : last) + '\u2026';
    }
    return out;
}
// IPMA warning type -> drawn icon of the hub (NC 0.34+); anything else keeps the warning triangle of the level.
var TYPE_ICONS = { 'Agita\u00E7\u00E3o Mar\u00EDtima': 'wx-waves', 'Vento': 'wx-wind', 'Precipita\u00E7\u00E3o': 'wx-heavy-rain', 'Trovoada': 'wx-storm',
    'Tempo Quente': 'wx-thermometer', 'Tempo Frio': 'wx-cold', 'Neve': 'wx-snow', 'Nevoeiro': 'wx-fog' };
function iconFor(type, level) {
    return TYPE_ICONS[type] || ('wx-warning-' + (level === 'red' ? 'red' : (level === 'yellow' ? 'yellow' : 'orange')));
}
// Colour card of an IPMA warning: the card is in the colour of the level, inside the same dark frame as the other
// notices. Top left the icon of the type (the only animated mark, it grows in place), beside it the level; the
// headline and the detail below; the frame carries the logo of Protecao Civil and the place.
var LEVELS = {
    yellow: { name: 'Amarelo', sub: '', bg: ['f6d65e', 'f0c93e'], ink: '3a2e05', fg: 'f6d65e' },
    orange: { name: 'Laranja', sub: 'Risco elevado', bg: ['f0a04a', 'e68a2c'], ink: 'ffffff', fg: 'f2a24a' },
    red: { name: 'Vermelho', sub: 'Risco extremo', bg: ['c23a40', 'a82a30'], ink: 'ffffff', fg: 'f2757c' }
};
function buildCard(v, o) {
    var L = LEVELS[v.level], PAD = 14, HD = 56, FT = 68, CW = 560, hold = scenes.holdOf(o, 10, 300), els = [], ls, H, i, nw, key, r, text, place, title;
    text = String(v.text || '').split(/Impactos\s*:/)[0];
    ls = lines(text, 25, 2);   // the scene allows 12 animated elements: the footer bar and its time cost a text line
    H = 22 + 104 + 18 + 50 + 10 + (ls.length || 1) * 46 + 22;
    function t(x, y, w, h, c, s, val, al) { els.push({ t: 'text', x: R(x + PAD), y: R(y + PAD + HD), w: R(w), h: h, c: c, s: s, v: String(val).slice(0, 64), al: al || 'l' }); }
    function bold(x, y, w, h, c, s, val) { t(x, y, w, h, c, s, val); t(x + 1, y, w, h, c, s, val); }   // the hub has no bold: drawn twice 1 px apart
    place = String(v.place || '').trim();
    title = 'Prote\u00E7\u00E3o Civil' + (place ? ' \u00B7 ' + place : '');
    els.push({ t: 'box', x: 0, y: 0, w: CW + 2 * PAD, h: H + 2 * PAD + HD + FT, c: scenes.CARD.bg, r: 44, c2: scenes.CARD.bg2 });
    els.push({ t: 'img', x: PAD + 12, y: 8, w: 48, h: 48, src: 'image3' });
    els.push({ t: 'text', x: PAD + 72, y: 14, w: CW - 80, h: 40, c: scenes.CARD.white, s: 26, v: title.slice(0, 40), al: 'l' });
    // pill option: the card stays neutral (blue) and only a pill carries the colour of the level
    var ink = v.pill ? scenes.CARD.white : L.ink, pw;
    els.push({ t: 'box', x: PAD, y: PAD + HD, w: CW, h: H, c: v.pill ? '1b3b72' : L.bg[0], r: 40, c2: v.pill ? '2a5496' : L.bg[1], edge: scenes.CARD.line });
    els.push({ t: 'img', x: PAD + 24, y: PAD + HD + 22, w: 104, h: 104, src: 'image' });
    nw = L.name.length * 31;
    if (v.pill) {
        nw = L.name.length * 24;
        pw = CW - 140 - 24;   // the pill runs to the end of the card   // the pill holds the level name only; the risk wording sits outside it
        els.push({ t: 'box', x: PAD + 140, y: PAD + HD + 30, w: pw, h: 64, c: L.bg[0], r: 32, c2: L.bg[1] });
        t(140, 34, pw, 56, L.ink, 44, L.name, 'c');   // no second drawing here: the scene allows 12 animated elements
    } else {
        bold(148, 34, nw + 20, 76, L.ink, 56, L.name);
    }
    // when the warning is in force: in the footer of the frame, under the card (the colour already says the level)
    // the footer bar is always there, as wide as the card, so the notice keeps one shape with or without a time
    els.push({ t: 'box', x: PAD, y: PAD + HD + H + 8, w: CW, h: 42, c: L.bg[0], r: 21, c2: L.bg[1] });
    if (v.when) { els.push({ t: 'text', x: PAD, y: PAD + HD + H + 13, w: CW, h: 34, c: L.ink, s: 26, b: 1, v: v.when, al: 'c' }); }
    t(26, 148, CW - 52, 50, ink, 44, v.title || v.type || '');
    for (i = 0; i < ls.length; i++) { t(26, 206 + i * 46, CW - 52, 46, ink, 38, ls[i]); }
    scenes.slideAll(els, hold, 0.8);
    // countdown: a thin line under the footer bar that drains from left to right, in 28 short segments that go out one by one
    // (no animation, so they do not count against the 12 animated elements)
    for (i = 0; i < 28; i++) {
        els.push({ t: 'box', x: PAD + i * 20, y: PAD + HD + H + 56, w: 20, h: 4, c: L.fg, until: Math.round((hold - 0.8) * (i + 1) / 28 * 10) / 10 });
    }
    // the icon grows and shrinks in place, so the card keeps its size
    els[4].anim = { t: 'pop', at: 0.9, d: 2, n: 5, amp: 1.5 };   // 10 s of slow breathing, the longest the hub allows
    r = scenes.validate({ v: 1, area: { w: CW + 2 * PAD, h: H + 2 * PAD + HD + FT, anchor: 'tr' }, opacity: 78, hold: hold, els: els });
    if (!r.ok) { return { ok: false, error: r.error }; }
    key = scenes.cleanKey(o.key, 'civ');
    return { ok: true, body: { scene: r.scene, lane: 'corner', replace: 'civ-' + key, ttl: Math.min(3600, Math.max(600, hold + 30)), image3: 'symbol:prociv' }, elements: r.elements, bytes: r.bytes };
}
// Fire occurrence (Fogos.pt): the same dark frame, a title row with the flame and the place, four cards with big numbers:
// fires in the municipality, people, vehicles and aircraft on the ground. Everything is drawn at once (the scene allows
// only 12 animated elements and this look has 15), with a draining line as the countdown and a flame that grows in place.
function buildFire(v, o) {
    var PAD = 12, CW = 440, CH = 138, HD = 50, CWD = 102, GAP = 11, hold = scenes.holdOf(o, 10, 300), els = [], f = v.fire || {}, i, r, key, cx, cards, place, FH = HD + CH + 2 * PAD + 22;
    function num(x) { var k = Math.round(Number(x)); return isFinite(k) && k >= 0 ? String(Math.min(k, 9999)) : '-'; }
    cards = [num(f.count), num(f.man), num(f.terrain), num(f.aerial)];
    place = String(f.place || v.place || '').trim();
    els.push({ t: 'box', x: 0, y: 0, w: CW + 2 * PAD, h: FH, c: scenes.CARD.bg, r: 36, c2: scenes.CARD.bg2 });
    els.push({ t: 'img', x: PAD + 10, y: 8, w: 36, h: 36, src: 'image' });
    els.push({ t: 'text', x: PAD + 54, y: 11, w: CW - 60, h: 32, c: scenes.CARD.white, s: 21, v: ('Inc\u00EAndio \u00B7 ' + place).slice(0, 40), al: 'l' });
    for (i = 0; i < 4; i++) {
        cx = PAD + i * (CWD + GAP);
        els.push({ t: 'box', x: cx, y: HD + PAD, w: CWD, h: CH, c: i ? '8a1f2a' : 'b3392a', r: 22, c2: i ? 'a82a36' : 'd2552c', edge: 'e9a09a' });
        els.push({ t: 'text', x: cx, y: HD + PAD + 18, w: CWD, h: 66, c: 'ffffff', s: 50, b: 1, v: cards[i], al: 'c' });
    }
    // one strip with the four icons (fire, people, vehicle, aircraft) aligned with the cards: the scene has only three image slots
    els.push({ t: 'img', x: PAD, y: HD + PAD + 84, w: 440, h: 50, src: 'image3' });
    for (i = 0; i < 24; i++) {
        els.push({ t: 'box', x: PAD + Math.round(i * CW / 24), y: HD + PAD + CH + 10, w: 19, h: 4, c: 'f2757c', until: Math.round((hold - 0.8) * (i + 1) / 24 * 10) / 10 });
    }
    els[1].anim = { t: 'pop', at: 0.5, d: 2, n: 5, amp: 1.4 };
    r = scenes.validate({ v: 1, area: { w: CW + 2 * PAD, h: FH, anchor: 'tr' }, opacity: 78, hold: hold, els: els });
    if (!r.ok) { return { ok: false, error: r.error }; }
    key = scenes.cleanKey(o.key, 'civ');
    return { ok: true, body: { scene: r.scene, lane: 'corner', replace: 'civ-' + key, ttl: Math.min(3600, Math.max(600, hold + 30)), image3: 'symbol:fogo-icons' }, elements: r.elements, bytes: r.bytes };
}
// view: { level: red|orange|yellow|warn, head: 'Protecao Civil', title: 'headline', text: 'detail', where: 'source / place' }
// A fire occurrence is the Fogos.pt source (head 'Fogos.pt'): it is drawn exactly like a red warning
// (the red plate, the normal height and the same sliding in/out), with no flames of its own.
function build(view, o) {
    o = o || {};
    var v = view || {};
    // A fire occurrence keeps its own red look; everything else follows the level (warn as the fallback).
    var c = v.head === 'Fogos.pt' ? COL.red : (COL[v.level] || COL.warn);
    var els = [], i, ls, hold, scene, r, key;
    if (!v.title) { return { ok: false, error: 'no title' }; }
    if (v.card && LEVELS[v.level] && v.head !== 'Fogos.pt') { return buildCard(v, o); }
    if (v.head === 'Fogos.pt' && v.fire && v.card) { return buildFire(v, o); }
    hold = scenes.holdOf(o, 10, 300);
    // Same dark blue plate and cards as the weather widget; the level shows in the warning sign and in a side bar.
    box(els, 0, 0, W, H, scenes.CARD.bg, 28, scenes.CARD.bg2);
    if (v.symbol) {
        els.push({ t: 'img', x: 18, y: 12, w: 46, h: 46, src: 'image' });
        txt(els, 74, 12, W - 92, 46, COL.white, 36, v.head || 'Prote\u00E7\u00E3o Civil', 'l');
    } else {
        txt(els, 18, 12, W - 36, 46, COL.white, 36, '\u26A0 ' + (v.head || 'Prote\u00E7\u00E3o Civil'), 'l');
    }
    box(els, 14, 66, W - 28, 56, scenes.CARD.line, 22);
    box(els, 14, 132, 12, 184, c[1], 6);
    txt(els, 28, 78, W - 56, 32, COL.dim, 26, v.where || '', 'l');
    box(els, 34, 132, W - 48, 184, scenes.CARD.line, 22);
    ls = lines(v.title, 24, 3);
    for (i = 0; i < ls.length; i++) { txt(els, 48, 142 + i * 44, W - 76, 44, COL.white, 36, ls[i], 'l'); }
    ls = lines(v.text, 40, 1);
    if (ls.length) { txt(els, 48, 280, W - 76, 30, COL.dim, 24, ls[0], 'l'); }
    scenes.slideAll(els, hold, 0.8);
    // Red: the warning sign jumps (the hub cannot blink).
    if (c === COL.red) { for (i = 0; i < els.length; i++) { if (els[i].t === 'img') { els[i].anim = { t: 'bounce', at: 0.3, d: 0.5, n: 3, amp: 14 }; } } }
    scene = { v: 1, area: { w: W, h: H, anchor: 'tr' }, opacity: 90, hold: hold, els: els };
    r = scenes.validate(scene);
    if (!r.ok) { return { ok: false, error: r.error }; }
    key = scenes.cleanKey(o.key, 'civ');
    return { ok: true, body: { scene: r.scene, lane: 'corner', replace: 'civ-' + key, ttl: Math.min(3600, Math.max(600, hold + 30)) }, elements: r.elements, bytes: r.bytes };
}
module.exports = { build: build, lines: lines, iconFor: iconFor };
