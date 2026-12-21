'use strict';
// =============================================================================
// shared/scenes.js - the base scene builder (part of the shared library).
//
// WHAT THIS IS
//   A strict, dependency-free validator + builder for the Notification Center
//   scene format (version 1). It turns a plain "match view" object (two sides,
//   a centre text, a label and its colour) into a validated notify fragment:
//   { ok:true, body:{scene,lane,replace,ttl,image,image2,image3}, bytes, elements }
//   or { ok:false, error }. The hub only checks and draws; this file owns the
//   size/colour/element limits so a bad scene is caught before it is sent.
//
//   It holds no state and sends nothing, so it is safe to copy into any Shard
//   that wants to draw a scene. It stores no logos or trademarks: the crests
//   are runtime image URLs the caller provides.
//
// HOW TO COPY IT INTO ANOTHER SHARD
//   1. Copy this file into your Shard (e.g. shared/scenes.js).
//   2. Build a "view" (see build() below) from your own event and call:
//        var s = scenes.build(view, { layout: 'corner' | 'bottom', hold: 12, key: 'my-key' });
//      Use s.body inside the notify payload you send through shared/core.js.
//
// This file is the single source of truth for the scene builder; the Shard
// keeps a tiny compatibility shim at scenes.js so old require('./scenes')
// calls keep resolving (see the shim's own comment).
// =============================================================================
//
// The Shard owns the subject (what a goal is, the words, the colours, the
// event clock and the layout); the Notification Center only checks and draws
// the scene. Input is a "match view" (see build()); output is the scene part
// of a notify body. ES5, no dependencies.
var LIMITS = { bytes: 4096, elements: 40, images: 3, animated: 12, text: 64, marqueeText: 300, w: 1920, h: 1080 };
var ANCHORS = ['tl', 'tr', 'bl', 'br', 'bc', 'tc', 'cc'];
var SRCS = ['image', 'image2', 'image3'];
var COLOR = {
    cell: '0c1226', white: 'ffffff', paper: 'f2f4f8', foot: 'd9dee8', line: '4a78c8',
    accent: 'c8102e', home: '283652', away: '4a78c8'
};
// The dark blue glass card palette, shared by the bottom bar here, the news card and the
// weather bar (values unchanged: bg 0b1832 to bg2 173560, alert is the BREAKING red).
var CARD = { bg: '0b1832', bg2: '173560', white: 'ffffff', dim: 'b9c8de', line: '2a4a7a', alert: 'e0283c' };
var HOLD_DEFAULT = 12;   // the scene stays HOLD seconds; the event line goes at HOLD-2 seconds

function isInt(v, lo, hi) { return typeof v === 'number' && v % 1 === 0 && v >= lo && v <= hi; }
function isNum(v, lo, hi) { return typeof v === 'number' && v === v && v >= lo && v <= hi; }
function isHex(v) { return typeof v === 'string' && /^[0-9a-fA-F]{6}$/.test(v); }
function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
function only(o, keys) {
    var k;
    for (k in o) { if (Object.prototype.hasOwnProperty.call(o, k) && keys.indexOf(k) < 0) { return k; } }
    return '';
}
function text(v, n, dflt) {
    var s = String(v === undefined || v === null ? '' : v).replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim();
    return s ? s.slice(0, n) : (dflt || '-');
}
function url(v) { var s = String(v === undefined || v === null ? '' : v); return /^https?:\/\//.test(s) && s.length <= 290 ? s : ''; }
function colour(v, dflt) { var s = String(v === undefined || v === null ? '' : v).replace(/^#/, '').toLowerCase(); return /^[0-9a-f]{6}$/.test(s) ? s : dflt; }
function keyOf(v) { return 'm-' + (text(v, 38, 'match').replace(/[^A-Za-z0-9:_-]/g, '') || 'match'); }
function bright(c) {
    var n = parseInt(c, 16);
    return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150;
}
function scaler(size) { var k = size === 's' ? 0.8 : (size === 'l' ? 1.3 : 1); return function (v) { return Math.round(v * k); }; }
// Undefined properties are absent: the hub refuses unknown or invalid keys, it does not correct them.
function add(els, el) {
    if (el.pulse === undefined) { delete el.pulse; }
    if (el.until === undefined) { delete el.until; }
    if (el.anim === undefined) { delete el.anim; }
    els.push(el);
}
function crest(els, have, src, c, x, y, s, anim) {
    if (have) { add(els, { t: 'img', x: x, y: y, w: s, h: s, src: src, anim: anim }); }
    else { add(els, { t: 'box', x: x, y: y, w: s, h: s, c: c }); }
}
function pulse(ev, side, n) { return ev && ev.side === side ? { c: ev.colour, p: 2, n: n } : undefined; }

// The view of the event, made only from matchView(): all values are clamped to the hub's limits.
function sceneData(view) {
    view = view || {};
    var l = view.left || {}, r = view.right || {}, comp = view.competition || {};
    var scorer = view.highlight === 'left' ? 'home' : (view.highlight === 'right' ? 'away' : '');
    return {
        home: text(l.short || l.name, 4), away: text(r.short || r.name, 4),
        homeName: text(l.name, 20), awayName: text(r.name, 20),
        homeScore: text(l.value, 3, '0'), awayScore: text(r.value, 3, '0'),
        homeColour: colour(l.color, COLOR.home), awayColour: colour(r.color, COLOR.away),
        homeClub: colour(l.color, ''), awayClub: colour(r.color, ''),   // '' = unknown: the marks are then neutral
        images: { image: url(l.logo), image2: url(r.logo), image3: url(comp.logo) },
        clock: text(view.center, 8, '0\''),
        // Match statistics from the provider (shots, fouls, possession) - only for bottom bar
        stats: {
            home: { shots: l.shots, fouls: l.fouls, possession: l.possession },
            away: { shots: r.shots, fouls: r.fouls, possession: r.possession }
        },
        // Only a goal (ours or against) gets the approved goal effects; a disallowed goal or a
        // card is still written on the scene, but without the crest pop and score bounce.
        ev: view.label ? { label: text(view.label, 32), colour: colour(view.labelColor, '1b6dd8'), side: scorer,
            fx: view.kind === 'goal' || view.kind === 'against',
            word: watermark(view), club: scorer ? colour(scorer === 'home' ? l.color : r.color, '') : '', who: (view.kind === 'goal' || view.kind === 'against') && view.scorer ? text(view.scorer, 24) : '', both: view.kind === 'half' || view.kind === 'end' } : null
    };
}
function timing(o) {
    var hold = isInt(o.hold, 3, 3600) ? o.hold : HOLD_DEFAULT;
    var until = hold > 2 ? hold - 2 : undefined;             // the event line lives until 2 s before the end
    return { hold: hold, until: until, n: until ? Math.min(8, until) : 8 };
}
var POP = { t: 'pop', at: 0.15, d: 0.7, n: 2, amp: 1.25, lift: 4 };
var BOUNCE = { t: 'bounce', at: 0.3, d: 0.5, n: 2, amp: 14 };
// When the scorer is known, the event pill takes turns: the event words, then the name, in the same place.
function eventLine(els, ev, tm, el, anim) {
    var end = tm.until || tm.hold, steps = ev.who && end >= 6 ? [0, 3, 6, 8].filter(function (t) { return t < end - 1; }) : [0];
    steps.forEach(function (from, i) {
        var e = { t: 'text', x: el.x, y: el.y, w: el.w, h: el.h, c: el.c, s: nameSize(ev.label, el.w, el.s, Math.round(el.s * 0.65)), v: ev.label }, to = steps[i + 1] || tm.until;
        if (i % 2) { e.v = ev.who.toUpperCase(); e.s = nameSize(e.v, el.w, el.s, Math.round(el.s * 0.65)); }
        if (to !== undefined) { e.until = to; }
        if (anim) { e.anim = { t: 'slide', from: 'l', d: 0.35, dist: anim.dist }; if (from) { e.anim.at = from; } if (i === steps.length - 1) { e.anim.out = anim.out; } }
        add(els, e);
        if (ev.who) { add(els, { t: e.t, x: e.x + 1, y: e.y, w: e.w, h: e.h, c: e.c, s: e.s, v: e.v, until: e.until, anim: e.anim }); }   // drawn twice 1 px apart: the hub has no bold
    });
}
// The mark on the side that scored is in the club colour, there from the first frame; an unknown colour gives a neutral mark.
var NEUTRAL = 'b9c8de', NEUTRAL_BACK = '3a4a6a', NEUTRAL_WORD = '2b4a80';
function mix(a, b, k) {
    var x = parseInt(a, 16), y = parseInt(b, 16), out = 0, s;
    for (s = 16; s >= 0; s -= 8) { out = out * 256 + Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k); }
    return ('00000' + out.toString(16)).slice(-6);
}
function markColour(club) { return club || NEUTRAL; }
function markBack(club) { return club ? mix(club, CARD.bg, 0.45) : NEUTRAL_BACK; }
// The running name is lighter than the mark behind it and never so light that the white text is lost on it.
function wordColour(club) {
    if (!club) { return NEUTRAL_WORD; }
    var c = mix(mix(club, '8fa6d6', 0.45), '000000', 0.2), n = parseInt(c, 16);
    var light = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    return light > 105 ? mix(c, CARD.bg, (light - 105) / light) : c;
}
// What runs behind: the event and the team it belongs to ("GOLO BENFICA" already says both).
function watermark(view) {
    var side = view.highlight === 'left' ? view.left : (view.highlight === 'right' ? view.right : null);
    var goal = view.kind === 'goal' || view.kind === 'against';
    return (String(view.label || '') + (!goal && side && side.name ? ' ' + side.name : '')).toUpperCase().slice(0, 40);
}
// One very large line that crosses the card once: long and fast enough to be moving for the whole notice and to end
// before it (the hub would make the notice longer for a text that does not fit its time).
function runningName(els, x, y, w, h, s, word, c, hold) {
    var unit = word + '  \u2022  ', v = unit, seconds = Math.max(2, hold - 1.5), em = 0.65;
    while (v.length * s * em + w < 220 * seconds && v.length + unit.length <= LIMITS.marqueeText) { v += unit; }
    els.push({ t: 'text', x: x, y: y, w: w, h: h, c: c, s: s, v: v, al: 'l',
        anim: { t: 'marquee', v: Math.max(40, Math.min(400, Math.ceil((v.length * s * em + w) / seconds))), gap: 0, n: 1 } });
}
function mark(els, x, y, w, h, c, r) { els.push({ t: 'box', x: x, y: y, w: w, h: h, c: c, r: r }); }
function slide(dist, until) {
    var a = { t: 'slide', from: 'l', d: 0.35, dist: dist };
    if (until && until >= 0.7 + 0.15) { a.out = true; }
    return a;
}

// Type size for a name in a box: the normal size while it fits, then smaller down to min (about 0.56 of the size per character).
function nameSize(name, width, size, min) {
    var len = String(name || '').length || 1, fit = Math.floor((width - 8) / (0.56 * len));
    return Math.max(min, Math.min(size, fit));
}

// Scoreboard in a corner, shown for an event: the navy card in two rows, event pill and minute on
// top, crest, name and score per team.
function corner(m, o, tm, ev) {
    var u = scaler(o.size), W = u(520), H = u(240), i, ry, side, hot;
    var names = [m.homeName || m.home, m.awayName || m.away], scores = [m.homeScore, m.awayScore];
    var cols = [m.homeColour, m.awayColour], srcs = ['image', 'image2'];
    var have = [m.images.image, m.images.image2];
    var fx = !!(ev && ev.fx && ev.side), both = !!(ev && ev.both);
    var els = [{ t: 'box', x: 0, y: 0, w: W, h: H, c: CARD.bg, c2: CARD.bg2, r: u(28) }];
    var club = fx ? ev.club : '';
    if (fx) { mark(els, u(30), u(ev.side === 'away' ? 152 : 62) - u(4), u(470), u(88), markBack(club), u(20)); }
    if (ev) { runningName(els, u(20), u(66), W - u(40), u(140), u(110), ev.word, wordColour(ev.club), tm.hold); }
    if (ev) {
        add(els, { t: 'box', x: u(40), y: u(14), w: u(230), h: u(36), c: ev.colour, r: u(16), until: tm.until });
        eventLine(els, ev, tm, { x: u(44), y: u(14), w: u(222), h: u(36), c: bright(ev.colour) ? COLOR.cell : COLOR.white, s: u(22) }, ev.fx ? slide(u(200), tm.until) : undefined);
    }
    if (m.images.image3) { add(els, { t: 'img', x: u(366), y: u(14), w: u(36), h: u(36), src: 'image3' }); }
    add(els, { t: 'text', x: u(410), y: u(14), w: u(90), h: u(36), c: CARD.dim, s: u(24), v: m.clock });
    for (i = 0; i < 2; i += 1) {
        ry = u(i ? 152 : 62); side = i === 0 ? 'home' : 'away'; hot = fx && ev.side === side;
        if (hot) { mark(els, u(8), ry, u(14), u(80), markColour(club), u(6)); }
        add(els, { t: 'box', x: u(40), y: ry, w: u(80), h: u(80), c: '3d5a85', r: u(24) });
        crest(els, have[i], srcs[i], cols[i], u(48), ry + u(8), u(64),
            both || hot ? { t: 'pop', at: 0.15, d: 0.8, n: 3, amp: 1.3, lift: u(8) } : undefined);
        add(els, { t: 'text', x: u(136), y: ry + u(16), w: u(280), h: u(48), c: COLOR.white, s: nameSize(names[i], u(280), u(36), u(22)),
            v: String(names[i]).toUpperCase() });
        add(els, { t: 'text', x: u(425), y: ry, w: u(90), h: u(80), c: COLOR.white, s: u(62), v: scores[i],
            anim: hot ? BOUNCE : undefined });
    }
    add(els, { t: 'box', x: u(140), y: u(146), w: u(360), h: 3, c: CARD.line, r: 1 });
    return { v: 1, area: { w: W, h: H, anchor: o.anchor }, opacity: o.opacity, hold: tm.hold, els: els };
}

// Bottom bar, the design the user approved on the TV: navy card, event pill and minute on top, crests, names in
// capitals, big score, and up to three match numbers below (only those the provider really gave).
function bar(m, o, tm, ev) {
    var W = 1050, STATS = [['shots', 'REMATES', 36], ['fouls', 'FALTAS', 455], ['possession', 'POSSE', 874]];
    var st = m.stats, row = STATS.filter(function (k) { return given(st.home[k[0]]) && given(st.away[k[0]]); });
    var H = row.length ? 210 : 160;
    var fx = !!(ev && ev.fx && ev.side);
    var els = [{ t: 'box', x: 0, y: 0, w: W, h: H, c: CARD.bg, c2: CARD.bg2, r: 28 }];
    if (row.length) { els.push({ t: 'box', x: 36, y: 150, w: 978, h: 3, c: CARD.line, r: 1 }); }
    if (ev) { runningName(els, 20, 10, W - 40, 140, 110, ev.word, wordColour(ev.club), tm.hold); }
    if (ev) {
        add(els, { t: 'box', x: 355, y: 12, w: 230, h: 30, c: ev.colour, r: 14, until: tm.until });
        eventLine(els, ev, tm, { x: 359, y: 12, w: 222, h: 30, c: bright(ev.colour) ? COLOR.cell : COLOR.white, s: 20 }, ev.who ? { dist: 200 } : undefined);
    }
    if (m.images.image3) { add(els, { t: 'img', x: 309, y: 9, w: 36, h: 36, src: 'image3' }); }
    add(els, { t: 'text', x: ev ? 595 : 420, y: 12, w: ev ? 120 : 210, h: 30, c: CARD.dim, s: 24, v: m.clock });
    add(els, { t: 'box', x: 36, y: 53, w: 90, h: 90, c: '3d5a85', r: 28 });
    add(els, { t: 'box', x: 924, y: 53, w: 90, h: 90, c: '3d5a85', r: 28 });
    var both = !!(ev && ev.both);   // half and full time: both emblems pop
    if (fx && ev.side) { mark(els, ev.side === 'home' ? 140 : 637, 126, 273, 10, markColour(ev.club), 4); }
    crest(els, m.images.image, 'image', m.homeColour, 46, 63, 70,
        both || (fx && ev.side === 'home') ? { t: 'pop', at: 0.15, d: 0.8, n: 3, amp: 1.3, lift: 8 } : undefined);
    crest(els, m.images.image2, 'image2', m.awayColour, 934, 63, 70,
        both || (fx && ev.side === 'away') ? { t: 'pop', at: 0.15, d: 0.8, n: 3, amp: 1.3, lift: 8 } : undefined);
    add(els, { t: 'text', x: 140, y: 76, w: 273, h: 45, c: COLOR.white, s: 40, v: String(m.homeName).toUpperCase() });
    add(els, { t: 'text', x: 637, y: 76, w: 273, h: 45, c: COLOR.white, s: 40, v: String(m.awayName).toUpperCase() });
    add(els, { t: 'text', x: 420, y: 48, w: 210, h: 101, c: COLOR.white, s: 77,
        v: m.homeScore + ' : ' + m.awayScore, anim: fx ? BOUNCE : undefined });
    row.forEach(function (k) {
        var unit = k[0] === 'possession' ? '%' : '';
        add(els, { t: 'text', x: k[2], y: 156, w: 140, h: 26, c: COLOR.white, s: 22,
            v: String(st.home[k[0]]).replace('%', '').slice(0, 3) + unit + ' - ' + String(st.away[k[0]]).replace('%', '').slice(0, 3) + unit });
        add(els, { t: 'text', x: k[2], y: 183, w: 140, h: 18, c: CARD.dim, s: 14, v: k[1] });
    });
    return { v: 1, area: { w: W, h: H, anchor: 'bc' }, opacity: o.opacity, hold: tm.hold, els: els };
}
function given(v) { return v !== undefined && v !== null && v !== ''; }

// The match line of a card: standing still, smaller when the names are long.
function matchLine(els, x, y, w, h, s, v) {
    var t = String(v || '-').slice(0, LIMITS.text), size = nameSize(t, w, s, Math.round(s * 0.55));
    els.push({ t: 'text', x: x, y: y, w: w, h: h, c: COLOR.white, s: size, v: t });
}

// An event of one player or club (card, substitution and so on): the same box as the scoreboard of its layout, with the
// name running behind it. card = { title, sub, line, mark (colour of a referee card, or ''), side }.
function eventCard(m, o, tm, ev, card, bottom) {
    var u = scaler(bottom ? '' : o.size), W = bottom ? 1050 : u(520), H = bottom ? 160 : u(240);
    var src = card.side === 'away' ? 'image2' : 'image', have = card.side === 'away' ? m.images.image2 : m.images.image;
    var tile = bottom ? { x: 36, y: 53, s: 90 } : { x: u(40), y: u(62), s: u(80) };
    var tx = bottom ? 150 : u(136), tw = (bottom ? W - 36 : W - u(20)) - tx;
    var els = [{ t: 'box', x: 0, y: 0, w: W, h: H, c: CARD.bg, c2: CARD.bg2, r: u(28) }];
    if (ev) { runningName(els, u(20), bottom ? 10 : u(66), W - u(40), u(140), u(110), ev.word, wordColour(ev.club), tm.hold); }
    var pill = bottom ? { x: 355, y: 12, w: 230, h: 30, s: 20 } : { x: u(40), y: u(14), w: u(230), h: u(36), s: u(22) };
    if (ev) {
        add(els, { t: 'box', x: pill.x, y: pill.y, w: pill.w, h: pill.h, c: ev.colour, r: u(16) });
        add(els, { t: 'text', x: pill.x + 4, y: pill.y, w: pill.w - 8, h: pill.h, c: bright(ev.colour) ? COLOR.cell : COLOR.white, s: pill.s, v: ev.label });
    }
    if (m.images.image3) { add(els, { t: 'img', x: bottom ? 309 : u(366), y: bottom ? 9 : u(14), w: u(36), h: u(36), src: 'image3' }); }
    add(els, bottom ? { t: 'text', x: 595, y: 12, w: 120, h: 30, c: CARD.dim, s: 24, v: m.clock } : { t: 'text', x: u(410), y: u(14), w: u(90), h: u(36), c: CARD.dim, s: u(24), v: m.clock });
    add(els, { t: 'box', x: tile.x, y: tile.y, w: tile.s, h: tile.s, c: '3d5a85', r: u(24) });
    var ci = { x: tile.x + u(8), y: tile.y + u(8), s: tile.s - 2 * u(8) }, side = src === 'image' ? m.homeColour : m.awayColour;
    if (!card.mark) { crest(els, have, src, side, ci.x, ci.y, ci.s); }
    else {
        // the referee card and the club emblem take turns in the tile (two turns each; the hub allows 3 pictures)
        var ref = { t: 'box', x: tile.x + Math.round(tile.s * 0.28), y: tile.y + Math.round(tile.s * 0.17), w: Math.round(tile.s * 0.44), h: Math.round(tile.s * 0.66), c: card.mark, r: u(6) };
        var turn = function (el, from, to) {
            if (from) { el.anim = { t: 'slide', from: 't', at: from, d: 0.35, dist: 20 }; }
            if (to) { el.until = to; }
            els.push(el);
        };
        var again = { t: ref.t, x: ref.x, y: ref.y, w: ref.w, h: ref.h, c: ref.c, r: ref.r };
        turn(ref, 0, have ? 3 : 0);
        if (have) {
            turn({ t: 'img', x: ci.x, y: ci.y, w: ci.s, h: ci.s, src: src }, 3, 6);
            turn(again, 6, 9);
            turn({ t: 'img', x: ci.x, y: ci.y, w: ci.s, h: ci.s, src: src }, 9, 0);
        }
    }
    var title = String(card.title).toUpperCase(), tsize = nameSize(title, tw, u(40), u(24));
    add(els, { t: 'text', x: tx, y: bottom ? 48 : u(card.sub ? 62 : 78), w: tw, h: u(52), c: COLOR.white, s: tsize, v: title, al: 'l' });
    if (card.sub) { add(els, { t: 'text', x: tx, y: bottom ? 95 : u(114), w: tw, h: u(32), c: CARD.dim, s: u(24), v: card.sub, al: 'l' }); }
    if (bottom) { matchLine(els, 505, 96, 509, 40, 28, card.line); }
    else {
        add(els, { t: 'box', x: u(40), y: u(166), w: u(440), h: 3, c: CARD.line, r: 1 });
        matchLine(els, u(40), u(180), u(440), u(42), u(30), card.line);
    }
    return { v: 1, area: { w: W, h: H, anchor: bottom ? 'bc' : o.anchor }, opacity: o.opacity, hold: tm.hold, els: els };
}
function cardData(view, m) {
    var c = view.card;
    if (!c) { return null; }
    var line = m.homeName + ' ' + m.homeScore + ' - ' + m.awayScore + ' ' + m.awayName;
    var team = c.team ? text(c.team, 24) : '';
    return { title: c.player ? text(c.player, 24) : (team || m.homeName), sub: c.player ? team : '', line: line,
        mark: colour(c.mark, ''), side: c.side === 'away' ? 'away' : 'home' };
}

// ---- card drawing helpers (shared with the news/weather/civil scenes) ---------------------------------------------------
// Exact bodies moved from news/newsscene.js, news/wxscene.js and news/civscene.js: the callers in
// those files now alias these, so every element drawn is unchanged.
function R(v) { return Math.round(v); }
function box(els, x, y, w, h, c, r, c2) {
    var e = { t: 'box', x: R(x), y: R(y), w: Math.max(1, R(w)), h: Math.max(1, R(h)), c: c };
    if (c2) { e.c2 = c2; }
    if (r) { e.r = Math.min(60, R(r)); }
    els.push(e);
}
// Text cut by character count with an ellipsis (news/civil variant), default left-aligned.
function txt(els, x, y, w, h, c, s, v, al) {
    var t = String(v === undefined || v === null || v === '' ? '-' : v);
    var max = Math.max(1, Math.floor((w - 6) / (0.56 * s)));
    els.push({ t: 'text', x: R(x), y: R(y), w: R(w), h: R(h), c: c, s: s, v: (t.length > max ? t.slice(0, max - 1) + '\u2026' : t).slice(0, 64), al: al || 'l' });
}
// A text element already measured in pixels: not cut by character count (news variant).
function txtFit(els, x, y, w, h, c, s, v, al) {
    els.push({ t: 'text', x: R(x), y: R(y), w: R(w), h: R(h), c: c, s: s, v: String(v || '-').slice(0, 64), al: al || 'l' });
}
// Type size that fits a value in a width in pixels (weather variant); a text that still does not fit is cut.
function fit(v, w, s, min) {
    var t = String(v === undefined || v === null || v === '' ? '-' : v), size = Math.max(min, Math.min(s, Math.floor((w - 6) / (0.56 * t.length))));
    var max = Math.max(1, Math.floor((w - 6) / (0.56 * size)));
    return { v: t.length > max ? t.slice(0, max) : t, s: size };
}
function txtAuto(els, x, y, w, h, c, s, v, al) {
    var f = fit(v, w, s, 22);
    els.push({ t: 'text', x: R(x), y: R(y), w: R(w), h: R(h), c: c, s: f.s, v: f.v.slice(0, 64), al: al || 'c' });
}
function holdOf(o, def, max) {
    o = o || {};
    return typeof o.hold === 'number' && o.hold % 1 === 0 && o.hold >= 3 && o.hold <= max ? o.hold : def;
}
function cleanKey(v, def) { return String(v || def).replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 24) || def; }
// Every element slides in from the right edge and out the same way, gone gap seconds before the end.
function slideAll(els, hold, gap) {
    var i;
    for (i = 0; i < els.length; i++) {
        els[i].until = hold - gap;
        els[i].anim = { t: 'slide', from: 'r', d: 0.45, dist: 400, out: true };
    }
}

// Strict checker, same rules as the hub (GET api -> scene). Nothing is corrected or invented.
function animCheck(a, t, e, state) {
    var k, kind = a && a.t;
    if (!isObj(a)) { return 'anim must be an object'; }
    if (kind === 'marquee') {
        if (t !== 'text') { return 'marquee is for text only'; }
        if ((k = only(a, ['t', 'v', 'gap', 'n', 'at']))) { return 'anim.' + k; }
        if (a.v !== undefined && !isNum(a.v, 40, 400)) { return 'anim.v'; }
        if (a.gap !== undefined && !isNum(a.gap, 0, 400)) { return 'anim.gap'; }
        if (a.n !== undefined && !isInt(a.n, 1, 5)) { return 'anim.n'; }
        if (a.at !== undefined && !isNum(a.at, 0, 60)) { return 'anim.at'; }
        state.marquee += 1;
        return state.marquee > 1 ? 'more than 1 marquee' : '';
    }
    if (kind !== 'pop' && kind !== 'slide' && kind !== 'bounce') { return 'anim.t must be pop, slide, bounce or marquee'; }
    if (kind === 'pop' && t === 'text') { return 'pop is not for text'; }
    k = only(a, kind === 'slide' ? ['t', 'd', 'at', 'from', 'dist', 'out'] :
        (kind === 'pop' ? ['t', 'd', 'at', 'n', 'amp', 'lift'] : ['t', 'd', 'at', 'n', 'amp']));
    if (k) { return 'anim.' + k; }
    if (a.lift !== undefined && !isNum(a.lift, 0, 60)) { return 'anim.lift'; }
    if (a.out !== undefined && typeof a.out !== 'boolean') { return 'anim.out'; }
    if (a.d !== undefined && !isNum(a.d, 0.2, 3)) { return 'anim.d'; }
    if (a.at !== undefined && !isNum(a.at, 0, 60)) { return 'anim.at'; }
    if (a.n !== undefined && !isInt(a.n, 1, 5)) { return 'anim.n'; }
    if (a.amp !== undefined && !(kind === 'pop' ? isNum(a.amp, 1.05, 2) : isNum(a.amp, 4, 100))) { return 'anim.amp'; }
    if (a.from !== undefined && ['l', 'r', 't', 'b'].indexOf(a.from) < 0) { return 'anim.from'; }
    if (a.dist !== undefined && !isNum(a.dist, 10, 400)) { return 'anim.dist'; }
    if ((a.d === undefined ? 0.6 : a.d) * (a.n === undefined ? 1 : a.n) > 10) { return 'anim longer than 10 s'; }
    state.animated += 1;
    if (state.animated > LIMITS.animated) { return 'more than ' + LIMITS.animated + ' animated elements'; }
    if (a.out === true && !(typeof e.until === 'number' && e.until >= (a.at === undefined ? 0 : a.at) + 2 * (a.d === undefined ? 0.6 : a.d))) {
        return 'anim.out needs until after the slide in';
    }
    return '';
}
function elementCheck(e, area, state) {
    var k, t;
    if (!isObj(e)) { return 'must be an object'; }
    t = e.t;
    if (t !== 'box' && t !== 'text' && t !== 'img') { return 't must be box, text or img'; }
    k = only(e, t === 'box' ? ['t', 'x', 'y', 'w', 'h', 'c', 'c2', 'r', 'edge', 'until', 'pulse', 'anim'] :
        (t === 'text' ? ['t', 'x', 'y', 'w', 'h', 'c', 's', 'b', 'v', 'al', 'until', 'pulse', 'anim'] :
            ['t', 'x', 'y', 'w', 'h', 'src', 'until', 'anim']));
    if (k) { return 'unknown key ' + k; }
    if (!isInt(e.x, 0, LIMITS.w) || !isInt(e.y, 0, LIMITS.h) || !isInt(e.w, 1, LIMITS.w) || !isInt(e.h, 1, LIMITS.h)) { return 'x, y, w, h must be whole pixels'; }
    if (e.x + e.w > area.w || e.y + e.h > area.h) { return 'outside the area'; }
    if (t !== 'img' && !isHex(e.c)) { return 'c must be 6 hex digits'; }
    if (e.c2 !== undefined && !isHex(e.c2)) { return 'c2 must be 6 hex digits'; }
    if (e.edge !== undefined && !isHex(e.edge)) { return 'edge must be 6 hex digits'; }
    if (e.r !== undefined && !isInt(e.r, 0, 60)) { return 'r'; }
    if (e.b !== undefined && e.b !== 0 && e.b !== 1) { return 'b must be 0 or 1'; }   // bold, NC 0.37.1+
    if (e.until !== undefined && !isNum(e.until, 0.5, 3600)) { return 'until'; }
    if (e.anim !== undefined && (k = animCheck(e.anim, t, e, state))) { return k; }
    if (e.pulse !== undefined) {
        if (!isObj(e.pulse)) { return 'pulse must be an object'; }
        if (e.c2 !== undefined || e.r !== undefined || e.edge !== undefined) { return 'pulse is for plain boxes and text'; }
        if ((k = only(e.pulse, ['c', 'p', 'n']))) { return 'unknown key pulse.' + k; }
        if (!isHex(e.pulse.c)) { return 'pulse.c'; }
        if (e.pulse.p !== undefined && !isNum(e.pulse.p, 0.5, 10)) { return 'pulse.p'; }
        if (e.pulse.n !== undefined && !isNum(e.pulse.n, 0.5, 3600)) { return 'pulse.n'; }
    }
    if (t === 'text') {
        var max = e.anim && e.anim.t === 'marquee' ? LIMITS.marqueeText : LIMITS.text;
        if (typeof e.v !== 'string' || e.v.length < 1 || e.v.length > max) { return 'v must be 1-' + max + ' characters'; }
        if (/[\x00-\x1f\x7f]/.test(e.v)) { return 'v has a control character'; }
        if (e.s !== undefined && !isInt(e.s, 8, 120)) { return 's'; }
        if (e.al !== undefined && ['l', 'c', 'r'].indexOf(e.al) < 0) { return 'al'; }
    }
    if (t === 'img') {
        if (SRCS.indexOf(e.src) < 0) { return 'src must be image, image2 or image3'; }
        state.images += 1;
        if (state.images > LIMITS.images) { return 'more than ' + LIMITS.images + ' images'; }
    }
    return '';
}
function validate(scene) {
    var k, i, bytes, area, wide, margin, err, state = { images: 0, animated: 0, marquee: 0 };
    if (!isObj(scene)) { return { ok: false, error: 'scene must be an object' }; }
    try { bytes = Buffer.byteLength(JSON.stringify(scene), 'utf8'); } catch (e) { return { ok: false, error: 'not JSON' }; }
    if (bytes > LIMITS.bytes) { return { ok: false, error: 'scene over ' + LIMITS.bytes + ' bytes' }; }
    if ((k = only(scene, ['v', 'area', 'opacity', 'hold', 'els', 'intro']))) { return { ok: false, error: 'unknown key ' + k }; }
    area = scene.area;
    if (!isObj(area)) { return { ok: false, error: 'scene needs area and els' }; }
    if ((k = only(area, ['w', 'h', 'anchor', 'margin']))) { return { ok: false, error: 'unknown key area.' + k }; }
    if (!isInt(area.w, 1, LIMITS.w) || !isInt(area.h, 1, LIMITS.h)) { return { ok: false, error: 'area.w / area.h' }; }
    if (area.margin !== undefined && !isInt(area.margin, 0, 200)) { return { ok: false, error: 'area.margin' }; }
    if (area.anchor !== undefined && ANCHORS.indexOf(area.anchor) < 0) { return { ok: false, error: 'area.anchor' }; }
    if (scene.v !== undefined && scene.v !== 1) { return { ok: false, error: 'v (format version) must be 1' }; }
    if (scene.opacity !== undefined && !isInt(scene.opacity, 20, 100)) { return { ok: false, error: 'opacity' }; }
    if (scene.hold !== undefined && !isInt(scene.hold, 0, 3600)) { return { ok: false, error: 'hold' }; }
    if (!Array.isArray(scene.els)) { return { ok: false, error: 'scene needs area and els' }; }
    wide = area.anchor === 'bc' || area.anchor === 'tc' || area.anchor === 'cc';
    margin = area.margin === undefined ? 60 : area.margin;
    if ((wide ? area.w : area.w + margin) > LIMITS.w || area.h + (area.anchor === 'cc' ? 0 : margin) > LIMITS.h) {
        return { ok: false, error: 'area outside the screen' };
    }
    if (!scene.els.length) { return { ok: false, error: 'els is empty' }; }
    if (scene.els.length > LIMITS.elements) { return { ok: false, error: 'more than ' + LIMITS.elements + ' elements' }; }
    for (i = 0; i < scene.els.length; i += 1) {
        err = elementCheck(scene.els[i], area, state);
        if (err) { return { ok: false, error: 'els[' + i + ']: ' + err }; }
    }
    return { ok: true, scene: scene, bytes: bytes, elements: scene.els.length };
}

// The separator of the hub (feature intro): the competition logo is shown large and shrinks to its place, then the notice.
// Everything that has a time of its own is moved by those seconds, and the notice lasts that much longer.
function opening(scene, seconds) {
    scene.els.forEach(function (e) {
        if (e.anim) { e.anim.at = (e.anim.at || 0) + seconds; }
        if (e.until !== undefined) { e.until += seconds; }
    });
    scene.hold += seconds;
    scene.intro = { src: 'image3', d: seconds };
}

// Builds a validated notify fragment: {ok:true, body:{scene,lane,replace,ttl,image,image2,image3}, bytes, elements}
// or {ok:false,error}. The Shard merges body with message/title/source/category and the sound settings.
function build(view, o) {
    o = o || {};
    var bottom = o.layout === 'bottom';
    var hold = isInt(o.hold, 3, 3600) ? o.hold : HOLD_DEFAULT;
    var tm = timing({ hold: hold });
    var opts = {
        opacity: isInt(o.opacity, 20, 100) ? o.opacity : 92,
        anchor: bottom ? 'bc' : (ANCHORS.indexOf(o.anchor) >= 0 ? o.anchor : 'tl'),
        size: o.size
    };
    var m = sceneData(view), card = cardData(view || {}, m);
    var scene = card ? eventCard(m, opts, tm, m.ev, card, bottom) : (bottom ? bar(m, opts, tm, m.ev) : corner(m, opts, tm, m.ev));
    if (o.intro > 0 && m.images.image3) { opening(scene, o.intro); hold += o.intro; }
    var r = validate(scene);
    if (!r.ok) { return { ok: false, error: r.error }; }
    var body = { scene: r.scene, lane: bottom ? 'bar' : 'corner', replace: keyOf(o.key), ttl: hold + 30 };
    if (m.images.image) { body.image = m.images.image; }
    if (m.images.image2) { body.image2 = m.images.image2; }
    if (m.images.image3) { body.image3 = m.images.image3; }
    return { ok: true, body: body, bytes: r.bytes, elements: r.elements, lane: body.lane, hold: hold };
}
module.exports = { build: build, validate: validate, LIMITS: LIMITS, CARD: CARD, SRCS: SRCS, R: R, box: box, txt: txt,
    txtFit: txtFit, fit: fit, txtAuto: txtAuto, holdOf: holdOf, cleanKey: cleanKey, slideAll: slideAll, url: url, keyOf: keyOf };
