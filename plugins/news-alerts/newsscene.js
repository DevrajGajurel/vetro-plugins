'use strict';
// News widget scene. The Shard owns the subject (the source, the words, the colours, the age of
// the headline); the Notification Center only checks and draws the scene (boxes and text).
// A dark blue glass card, rounded, with a big headline readable from across the room, up to three
// lines, in the style of the news panels seen on TV. ES5, no dependencies, ASCII only (accents
// are \uXXXX escapes).
var scenes = require('./shared/scenes');
var W = 720, H = 360;
var COL = { bg: '0b1832', bg2: '173560', white: 'ffffff', dim: 'b9c8de', line: '2a4a7a' };
var BREAK = 'e0283c';   // red of the "ULTIMA HORA"/"BREAKING" label
// A short fixed palette of readable accent colours: one per source, chosen from its name, so the
// same source keeps the same colour across news items (and is never a random colour).
var PALETTE = ['e74c3c', 'e67e22', 'f1c40f', '2ecc71', '1abc9c', '4aa3df', '9b59b6', 'e84393'];
var WORDS = { en: { now: 'now', min: 'min ago', h: 'h ago' }, pt: { now: 'agora', min: 'min', h: 'h' } };
// Headline text size. Normal is the current look (34 px, 62 px lines, about 35 characters per
// line); large is the older, bigger headline (40 px, 72 px lines, about 30 characters per line),
// still with the hyphen. The card stays 720 wide. The characters per line are not fixed here:
// build() derives them from the real text column width, so a logo on the left reflows the
// headline into the narrower column instead of cutting each line with an ellipsis.
var SIZES = {
    normal: { text: 34, line: 62 },
    large: { text: 40, line: 72 }
};
// Optional source logo: a band at the top of the card, sized to the real shape of the logo (the
// feed logos are wide, 512 x 58 up to 512 x 376), so a wide logo is not squeezed into a square.
// The band is at most 420 x 90 px; the card grows by the band height and the rest is drawn lower,
// so the headline keeps the full card width and its three lines whatever the logo.
var LOGO_MAXW = 420, LOGO_MAXH = 90, LOGO_PAD = 18, LOGO_BELOW = 12;

function R(v) { return Math.round(v); }
function sourceColor(name) {
    var s = String(name || ''), h = 0, i;
    for (i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) >>> 0; }
    return PALETTE[h % PALETTE.length];
}
var BH = 52, BS = 36;
// Short badge text for a source without a logo: a known short form, else the initials of its words
// (at most 3), else the first 3 letters. The name is cut at the first bracket ("Record (PT, desporto)").
var ABBR = { publico: 'PUB', record: 'REC', maisfutebol: 'MF', 'new york times': 'NYT' };
function abbr(name) {
    var n = String(name || '').replace(/\(.*$/, '').replace(/\s+/g, ' ').trim(), k = n.toLowerCase().replace(/[^a-z ]/g, ''), w, out = '', i;
    if (Object.prototype.hasOwnProperty.call(ABBR, k)) { return ABBR[k]; }
    w = n.split(' ');
    if (w.length > 1) { for (i = 0; i < w.length && out.length < 3; i++) { out += w[i].charAt(0); } return out.toUpperCase(); }
    return n.substring(0, 3).toUpperCase();
}
function breakLabel(lang) { return lang === 'pt' ? 'ULTIMA HORA' : 'BREAKING'; }
// Age of the headline from its publication time (milliseconds): minutes under an hour, hours above.
// No readable time (a test headline, for instance) reads "now"/"agora".
function ageLabel(at, lang) {
    var pt = lang === 'pt', w = WORDS[lang] || WORDS.en, ms, n;
    if (!at || at <= 0) { return w.now; }
    ms = Date.now() - at;
    if (ms < 0) { return w.now; }
    if (ms < 3600000) {
        n = Math.max(0, Math.floor(ms / 60000));
        return pt ? 'h\u00E1 ' + n + ' ' + w.min : n + ' ' + w.min;
    }
    n = Math.min(99, Math.floor(ms / 3600000));
    return pt ? 'h\u00E1 ' + n + ' ' + w.h : n + ' ' + w.h;
}
function box(els, x, y, w, h, c, r, c2) {
    var e = { t: 'box', x: R(x), y: R(y), w: Math.max(1, R(w)), h: Math.max(1, R(h)), c: c };
    if (c2) { e.c2 = c2; }
    if (r) { e.r = Math.min(60, R(r)); }
    els.push(e);
}
function txt(els, x, y, w, h, c, s, v, al) {
    var t = String(v === undefined || v === null || v === '' ? '-' : v);
    var max = Math.max(1, Math.floor((w - 6) / (0.56 * s)));
    els.push({ t: 'text', x: R(x), y: R(y), w: R(w), h: R(h), c: c, s: s, v: (t.length > max ? t.slice(0, max - 1) + '\u2026' : t).slice(0, 64), al: al || 'l' });
}
// Width of a text in pixels, from a width per character (em fractions of a common sans-serif),
// so a line can use the whole column instead of a fixed character count with a wide safety margin.
function charW(ch) {
    if ("il.,;:'!| ".indexOf(ch) >= 0) { return 0.27; }
    if (("tfI()[]-/" + String.fromCharCode(34, 8211, 183)).indexOf(ch) >= 0) { return 0.34; }
    if (ch === 'r') { return 0.37; }
    if (ch === 'm' || ch === 'w') { return 0.80; }
    if (ch === 'M' || ch === 'W') { return 0.90; }
    if (ch >= '0' && ch <= '9') { return 0.56; }
    if (ch >= 'A' && ch <= 'Z') { return 0.66; }
    return 0.53;
}
function textW(t, size) {
    var w = 0, i;
    for (i = 0; i < t.length; i++) { w += charW(t.charAt(i)); }
    return w * size;
}
// Like lines(), but the limit is a width in pixels at the given type size.
function linesPx(text, widthPx, n, size) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
    var out = [], cur = '', truncated = false, i, word, k, keep, cand, last;
    function fits(t) { return textW(t, size) <= widthPx; }
    for (i = 0; i < words.length && !truncated; i++) {
        word = words[i];
        while (word) {
            if (out.length >= n) { truncated = true; break; }
            cand = cur ? cur + ' ' + word : word;
            if (fits(cand)) { cur = cand; word = ''; break; }
            // Hyphenate: the longest start of the word that still fits, 4+ letters on each side.
            keep = 0;
            for (k = word.length - 4; k >= 4; k--) {
                if (fits((cur ? cur + ' ' : '') + word.slice(0, k) + '-')) { keep = k; break; }
            }
            if (keep >= 4) { cur = (cur ? cur + ' ' : '') + word.slice(0, keep) + '-'; word = word.slice(keep); }
            else if (cur) { out.push(cur); cur = ''; }
            else { cur = word; word = ''; }   // too short to hyphenate: whole, the hub cuts it if needed
            if (cur && !word) { break; }
            if (keep >= 4) { out.push(cur); cur = ''; }
        }
    }
    if (out.length < n && cur) { out.push(cur); }
    else if (cur && out.length >= n) { truncated = true; }
    if (out.length > n) { out.length = n; }
    if (truncated && out.length) {
        last = out[out.length - 1];
        while (last.length > 1 && !fits(last + '\u2026')) { last = last.slice(0, -1); }
        out[out.length - 1] = last + '\u2026';
    }
    return out;
}
// A text element that is not cut by a character count: it is already measured in pixels.
function txtFit(els, x, y, w, h, c, s, v, al) {
    els.push({ t: 'text', x: R(x), y: R(y), w: R(w), h: R(h), c: c, s: s, v: String(v || '-').slice(0, 64), al: al || 'l' });
}
// Words are folded into at most 'n' lines of 'max' characters. A word that does not fit in the
// space left on a line is broken with a hyphen (at least four letters on each side) instead of
// jumping a line or being cut; when the headline still does not fit, the last line ends with an
// ellipsis.
function lines(text, max, n) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
    var out = [], cur = '', truncated = false, i, word, avail, keep, prefix, last;
    for (i = 0; i < words.length; i++) {
        word = words[i];
        if (!word) { continue; }
        while (word.length > 0) {
            if (out.length >= n) { truncated = true; break; }
            avail = max - cur.length - (cur.length ? 1 : 0);
            if (word.length <= avail) {
                cur = cur.length ? cur + ' ' + word : word;
                word = '';
            } else {
                // Keep as much of the word as fits, minus one char for the hyphen, but never less
                // than four letters on this line and four letters on the next.
                keep = Math.min(avail - 1, word.length - 4);
                if (keep >= 4) {
                    prefix = word.slice(0, keep) + '-';
                    word = word.slice(keep);
                    cur = cur.length ? cur + ' ' + prefix : prefix;
                } else if (cur.length) {
                    out.push(cur);
                    cur = '';
                } else {
                    // A fresh line cannot hold the whole word: hyphenate it here to make progress.
                    keep = Math.min(max - 1, word.length - 4);
                    if (keep >= 4) {
                        prefix = word.slice(0, keep) + '-';
                        word = word.slice(keep);
                        cur = prefix;
                    } else {
                        // Too short to hyphenate (fewer than 4+4 letters): take it whole; the text
                        // element shortens it with an ellipsis if it still overflows.
                        cur = word;
                        word = '';
                    }
                }
            }
        }
        if (truncated) { break; }
    }
    if (out.length < n && cur.length) { out.push(cur); }
    if (out.length > n) { out.length = n; }
    if (truncated && out.length) {
        last = out[out.length - 1];
        out[out.length - 1] = (last.length >= max ? last.slice(0, max - 1) : last) + '\u2026';
    }
    return out;
}
// item: { title: the whole headline, source: the feed name, at: publication time in ms, or date: a
//         parseable date, logo: an optional http/https logo URL (at most 290 characters) }
// o: { hold: seconds (3-300), key: replace-key suffix, lang: 'pt' | 'en', size: 'normal' | 'large' }
// Returns { ok: true, body: { scene, lane, replace, ttl }, bytes, elements } or { ok: false, error }.
function build(item, o) {
    o = o || {};
    var it = item || {}, title = String(it.title || '').replace(/\s+/g, ' ').trim();
    var source = String(it.source || '').replace(/\s+/g, ' ').trim() || 'News';
    var lang = o.lang === 'pt' ? 'pt' : 'en';
    var at = typeof it.at === 'number' ? it.at : (Date.parse(String(it.date || '')) || 0);
    var S = SIZES[o.size] || SIZES.normal;
    // A logo is only drawn when it is a usable address: the hub fetches the notify body's "image"
    // field at draw time, so an invalid one would leave the img blank.
    var logo = /^https?:\/\//.test(String(it.logo || '')) && String(it.logo).length <= 290 ? String(it.logo) : '';
    var els = [], ls, i, hold, scene, r, key, x0, colW, headMax, ratio, lh = 0, lw = 0, dy = 0, H2;
    var breaking = !!it.breaking, blabel = breaking ? breakLabel(lang) : '', blw = blabel ? R(textW(blabel, BS)) + 36 : 0;
    if (!title) { return { ok: false, error: 'no headline' }; }
    hold = typeof o.hold === 'number' && o.hold % 1 === 0 && o.hold >= 3 && o.hold <= 300 ? o.hold : 10;
    // The logo band: width/height ratio of the logo (default square), fitted into 420 x 90.
    if (logo) {
        ratio = typeof it.logoRatio === 'number' && it.logoRatio >= 0.5 && it.logoRatio <= 12 ? it.logoRatio : 1;
        lh = Math.min(LOGO_MAXH, R(LOGO_MAXW / ratio)); lw = Math.min(LOGO_MAXW, R(lh * ratio)); dy = lh + LOGO_BELOW - 44;   // the logo replaces the 44 px header row (dot and source name)
    }
    // The label is a big red pill (BH high). With a logo it sits level with the logo, left of the age, when
    // there is room; otherwise (a wide logo) it gets its own row under the logo. Without a logo it is the header row.
    var bx = 0, by = 0;
    if (breaking && logo) {
        if (LOGO_PAD + lw + 12 + blw <= W - 148 - 8) { bx = W - 148 - 8 - blw; by = R(LOGO_PAD + (lh - BH) / 2); }
        else { bx = LOGO_PAD; by = LOGO_PAD + lh + 8; dy += BH + 8; }
    } else if (breaking) { bx = LOGO_PAD; by = 12; dy = Math.max(dy, BH - 34); }
    H2 = H + dy;
    x0 = LOGO_PAD; colW = W - 2 * LOGO_PAD;
    // Characters per headline line follow the real column width, so the narrower column with a
    // logo reflows the text (the full-width value is the old ~35/~30, so nothing changes without a logo).
    headMax = Math.max(1, Math.floor((colW - 6) / (0.56 * S.text)));
    // The dark blue glass card: gradient plate, rounded, with a coloured source dot on top.
    box(els, 0, 0, W, H2, COL.bg, 28, COL.bg2);
    // The logo is an img whose src is the notify body's "image" field, in the band at the top.
    if (logo) { els.push({ t: 'img', x: LOGO_PAD, y: LOGO_PAD, w: lw, h: lh, src: 'image' }); }
    // With a logo the logo says the source: no dot and no name, only the age, level with the logo.
    if (!logo) {
        if (breaking) {
            // The red label takes the place of the source name (no dot, no name).
            box(els, bx, by, blw, BH, BREAK, 14);
            txtFit(els, bx + 18, by + 4, blw - 36, BH - 8, COL.white, BS, blabel, 'l');
        } else {
            var ab = abbr(source), abw = R(textW(ab, 24)) + 24;
            box(els, x0, 16, abw, 34, sourceColor(source), 10);
            txtFit(els, x0 + 12, 17, abw - 24, 32, COL.white, 24, ab, 'l');
            txt(els, x0 + abw + 12, 18, W - 148 - (x0 + abw + 12), 32, COL.white, 26, source, 'l');
        }
    }
    // With a logo the label sits on the same line as the logo, to the left of the age.
    if (breaking && logo) {
        box(els, bx, by, blw, BH, BREAK, 14);
        txtFit(els, bx + 18, by + 4, blw - 36, BH - 8, COL.white, BS, blabel, 'l');
    }
    txt(els, W - 148, logo ? R(LOGO_PAD + (lh - 32) / 2) : 18, 130, 32, COL.dim, 20, ageLabel(at, lang), 'r');
    box(els, x0, 62 + dy, colW, 3, COL.line, 1);
    ls = linesPx(title, colW - 6, 3, S.text);
    for (i = 0; i < ls.length; i++) { txtFit(els, x0, 78 + dy + i * S.line, colW, S.line, COL.white, S.text, ls[i], 'l'); }
    for (i = 0; i < els.length; i++) {
        els[i].until = hold - 0.8;
        els[i].anim = { t: 'slide', from: 'r', d: 0.45, dist: 400, out: true };
    }
    scene = { v: 1, area: { w: W, h: H2, anchor: 'tr' }, opacity: 88, hold: hold, els: els };
    r = scenes.validate(scene);
    if (!r.ok) { return { ok: false, error: r.error }; }
    key = String(o.key || 'news').replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 24) || 'news';
    return { ok: true, body: { scene: r.scene, lane: 'corner', replace: 'news-' + key, ttl: Math.min(3600, hold + 30) },
        elements: r.elements, bytes: r.bytes };
}
module.exports = { abbr: abbr, build: build, lines: lines, linesPx: linesPx, textW: textW, sourceColor: sourceColor, ageLabel: ageLabel, breakLabel: breakLabel, BREAK: BREAK };
