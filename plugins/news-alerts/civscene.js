'use strict';
// Civil protection widget scene: one square in the top right corner, like the weather one.
// The Shard owns the subject (words, colours); the Notification Center only draws the scene.
// ES5, no dependencies, ASCII only (accents are \uXXXX escapes).
var scenes = require('./shared/scenes');
var W = 560, H = 330;
var COL = { red: ['8f1a22', 'c93c3c', 'b95a5a'], orange: ['9a4608', 'dd7a1a', 'd48a45'], yellow: ['7d6200', 'c9a010', 'b9a03a'], warn: ['1f3f9a', '3a6fc8', '4d86a8'], white: 'ffffff', dim: 'e8eef8' };
function R(v) { return Math.round(v); }
function box(els, x, y, w, h, c, r, c2) {
    var e = { t: 'box', x: R(x), y: R(y), w: Math.max(1, R(w)), h: Math.max(1, R(h)), c: c };
    if (c2) { e.c2 = c2; }
    if (r) { e.r = Math.min(60, R(r)); }
    els.push(e);
}
function txt(els, x, y, w, h, c, s, v, al) {
    var t = String(v === undefined || v === null || v === '' ? '-' : v), max = Math.max(1, Math.floor((w - 6) / (0.56 * s)));
    els.push({ t: 'text', x: R(x), y: R(y), w: R(w), h: R(h), c: c, s: s, v: (t.length > max ? t.slice(0, max - 1) + '\u2026' : t).slice(0, 64), al: al || 'l' });
}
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
    hold = typeof o.hold === 'number' && o.hold % 1 === 0 && o.hold >= 3 && o.hold <= 300 ? o.hold : 10;
    // The look of the Notification Center panels: a coloured plate, a title with the warning sign, and lighter rounded cards.
    box(els, 0, 0, W, H, c[0], 28, c[1]);
    txt(els, 18, 12, W - 36, 46, COL.white, 36, '\u26A0 ' + (v.head || 'Prote\u00E7\u00E3o Civil'), 'l');
    box(els, 14, 66, W - 28, 56, c[2], 22);
    txt(els, 28, 78, W - 56, 32, COL.dim, 26, v.where || '', 'l');
    box(els, 14, 132, W - 28, 184, c[2], 22);
    ls = lines(v.title, 24, 3);
    for (i = 0; i < ls.length; i++) { txt(els, 28, 142 + i * 44, W - 56, 44, COL.white, 36, ls[i], 'l'); }
    ls = lines(v.text, 40, 1);
    if (ls.length) { txt(els, 28, 280, W - 56, 30, COL.dim, 24, ls[0], 'l'); }
    for (i = 0; i < els.length; i++) {
        els[i].until = hold - 0.8;
        els[i].anim = { t: 'slide', from: 'r', d: 0.45, dist: 400, out: true };
    }
    scene = { v: 1, area: { w: W, h: H, anchor: 'tr' }, opacity: 90, hold: hold, els: els };
    r = scenes.validate(scene);
    if (!r.ok) { return { ok: false, error: r.error }; }
    key = String(o.key || 'civ').replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 24) || 'civ';
    return { ok: true, body: { scene: r.scene, lane: 'corner', replace: 'civ-' + key, ttl: Math.min(3600, hold + 30) }, elements: r.elements, bytes: r.bytes };
}
module.exports = { build: build, lines: lines };
