'use strict';
// News widget scene. The Shard owns the subject (the source, the words, the colours, the age of
// the headline); the Notification Center only checks and draws the scene (boxes and text).
// A dark blue glass card, rounded, with a big headline readable from across the room, up to three
// lines, in the style of the news panels seen on TV. ES5, no dependencies, ASCII only (accents
// are \uXXXX escapes).
var scenes = require('./shared/scenes');
var W = 720, H = 360;
var COL = scenes.CARD;
var BREAK = scenes.CARD.alert;   // red of the "ULTIMA HORA"/"BREAKING" label
var R = scenes.R, box = scenes.box, txt = scenes.txt, txtFit = scenes.txtFit;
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
    var logo = scenes.url(it.logo);
    var els = [], ls, i, hold, scene, r, key, x0, colW, headMax, ratio, lh = 0, lw = 0, dy = 0, H2;
    var breaking = !!it.breaking, blabel = breaking ? breakLabel(lang) : '', blw = blabel ? R(textW(blabel, BS)) + 36 : 0;
    if (!title) { return { ok: false, error: 'no headline' }; }
    hold = scenes.holdOf(o, 10, 300);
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
    if (logo) {
        if (it.plate) { box(els, LOGO_PAD - 8, LOGO_PAD - 4, lw + 16, lh + 8, 'eef2f8', 12); }   // pale plate behind a dark-ink logo
        els.push({ t: 'img', x: LOGO_PAD, y: LOGO_PAD, w: lw, h: lh, src: 'image' });
    }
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
    scenes.slideAll(els, hold, 0.8);
    scene = { v: 1, area: { w: W, h: H2, anchor: 'tr' }, opacity: 88, hold: hold, els: els };
    r = scenes.validate(scene);
    if (!r.ok) { return { ok: false, error: r.error }; }
    key = scenes.cleanKey(o.key, 'news');
    return { ok: true, body: { scene: r.scene, lane: 'corner', replace: 'news-' + key, ttl: Math.min(3600, hold + 30) },
        elements: r.elements, bytes: r.bytes };
}
// Several headlines in ONE scene (news.sequence): the card frame (background plate and divider)
// stays on screen for the whole scene and only the logo and text of each headline change. The hub
// has no element-level start time, so a headline group appears through its slide animation delayed
// with anim.at (the hub holds the element displaced until that second) and disappears through
// until, exactly the per-slot version of the single headline's slide in/out above. The catch is
// the hub limit of 12 animated elements (shared/scenes.js LIMITS): three groups can move at most
// four elements each, so a sequence group is leaner than a single card - with no logo the source
// badge, name and age are merged into one header text instead of box + badge text + name + age,
// and a breaking group drops the age. The headline is tried with 3 lines and retried with 2
// before giving up; when even that does not fit, the scene is refused and the caller sends the
// headlines one by one exactly as before.
var SLOT_SRC = scenes.SRCS;
var slotLogo = scenes.url;
function sequenceScene(items, o, maxLines) {
    var lang = o.lang === 'pt' ? 'pt' : 'en';
    var S = SIZES[o.size] || SIZES.normal;
    var hold = scenes.holdOf(o, 10, 300);
    var n = items.length, total = hold * n, i, it, ratio, lh, lw, blabel, blw;
    var infos = [], logos = [], lhSeq = 0, dy = 0, H2, x0 = LOGO_PAD, colW = W - 2 * LOGO_PAD;
    var els = [], g0, k, ls, jj, r, scene;
    if ((n - 1) * hold > 60) { return { ok: false, error: 'a later headline would start past the anim.at limit' }; }
    for (i = 0; i < n; i++) {
        it = items[i] || {};
        var title = String(it.title || '').replace(/\s+/g, ' ').trim();
        if (!title) { return { ok: false, error: 'no headline' }; }
        var logo = slotLogo(it.logo);
        lh = 0; lw = 0;
        if (logo) {
            ratio = typeof it.logoRatio === 'number' && it.logoRatio >= 0.5 && it.logoRatio <= 12 ? it.logoRatio : 1;
            lh = Math.min(LOGO_MAXH, R(LOGO_MAXW / ratio)); lw = Math.min(LOGO_MAXW, R(lh * ratio));
            if (lh > lhSeq) { lhSeq = lh; }
            logos.push(logo);
        }
        var breaking = !!it.breaking;
        blabel = breaking ? breakLabel(lang) : '';
        blw = blabel ? R(textW(blabel, BS)) + 36 : 0;
        if (breaking && logo && LOGO_PAD + lw + 12 + blw > W - 148 - 8) {
            return { ok: false, error: 'breaking label has no room beside the logo' };
        }
        infos.push({ plate: !!it.plate, title: title, source: String(it.source || '').replace(/\s+/g, ' ').trim() || 'News',
            at: typeof it.at === 'number' ? it.at : (Date.parse(String(it.date || '')) || 0),
            logo: logo, lh: lh, lw: lw, breaking: breaking, blabel: blabel, blw: blw });
    }
    if (lhSeq) { dy = lhSeq + LOGO_BELOW - 44; }
    for (i = 0; i < n; i++) { if (infos[i].breaking && !infos[i].logo) { dy = Math.max(dy, BH - 34); } }
    H2 = H + dy;
    // The frame: background plate and divider, no anim and no until, so they stay for the whole scene.
    box(els, 0, 0, W, H2, COL.bg, 28, COL.bg2);
    box(els, x0, 62 + dy, colW, 3, COL.line, 1);
    var slot = 0;
    for (i = 0; i < n; i++) {
        it = infos[i];
        g0 = els.length;
        if (it.logo) {
            if (it.plate) { box(els, LOGO_PAD - 8, LOGO_PAD - 4, it.lw + 16, it.lh + 8, 'eef2f8', 12); }
            els.push({ t: 'img', x: LOGO_PAD, y: LOGO_PAD, w: it.lw, h: it.lh, src: SLOT_SRC[slot] });
            slot++;
        }
        if (it.breaking) {
            var bx = it.logo ? W - 148 - 8 - it.blw : LOGO_PAD;
            var by = it.logo ? R(LOGO_PAD + (it.lh - BH) / 2) : 12;
            box(els, bx, by, it.blw, BH, BREAK, 14);
            txtFit(els, bx + 18, by + 4, it.blw - 36, BH - 8, COL.white, BS, it.blabel, 'l');
        } else if (it.logo) {
            txt(els, W - 148, R(LOGO_PAD + (lhSeq - 32) / 2), 130, 32, COL.dim, 20, ageLabel(it.at, lang), 'r');
        } else {
            txt(els, x0, 18, colW, 32, COL.white, 26, abbr(it.source) + ' \u00B7 ' + it.source + ' \u00B7 ' + ageLabel(it.at, lang), 'l');
        }
        ls = linesPx(it.title, colW - 6, maxLines, S.text);
        for (jj = 0; jj < ls.length; jj++) { txtFit(els, x0, 78 + dy + jj * S.line, colW, S.line, COL.white, S.text, ls[jj], 'l'); }
        for (k = g0; k < els.length; k++) {
            // The frame stays; only logo and text change. The first headline appears with the frame
            // (no anim); the next ones replace the previous at once with a tiny shift, never a second entry.
            els[k].until = (i + 1) * hold;
            if (i > 0) { els[k].anim = { t: 'slide', from: 'r', d: 0.2, dist: 24, at: i * hold }; }
        }
    }
    scene = { v: 1, area: { w: W, h: H2, anchor: 'tr' }, opacity: 88, hold: total, els: els };
    r = scenes.validate(scene);
    if (!r.ok) { return { ok: false, error: r.error }; }
    return { ok: true, scene: r.scene, bytes: r.bytes, elements: r.elements, logos: logos, hold: total };
}
// items: 2 or 3 of { title, source, at or date, logo, logoRatio, breaking } (the build() item shape).
// o: { hold: seconds of reading time per headline (3-300), key: replace-key suffix, lang, size }
// Returns { ok: true, body: { scene, lane, replace, ttl, image3? }, bytes, elements, logos, hold } or
// { ok: false, error }. logos holds the valid logo URLs in scene-slot order (image, image2, image3):
// the caller puts the first two in the notify body's image/image2 fields, the third (when there is
// one) already travels in body.image3, which the sender forwards from the scene body.
function buildSequence(items, o) {
    o = o || {};
    if (!Array.isArray(items) || items.length < 2 || items.length > 3) { return { ok: false, error: 'sequence needs 2 or 3 headlines' }; }
    var r = sequenceScene(items, o, 3);
    if (!r.ok) { r = sequenceScene(items, o, 2); }
    if (!r.ok) { return { ok: false, error: r.error }; }
    var key = scenes.cleanKey(o.key, 'news');
    var body = { scene: r.scene, lane: 'corner', replace: 'news-' + key, ttl: Math.min(3600, r.hold + 30) };
    if (r.logos[2]) { body.image3 = r.logos[2]; }
    return { ok: true, body: body, bytes: r.bytes, elements: r.elements, logos: r.logos, hold: r.hold };
}
module.exports = { abbr: abbr, build: build, buildSequence: buildSequence, lines: lines, linesPx: linesPx, textW: textW, sourceColor: sourceColor, ageLabel: ageLabel, breakLabel: breakLabel, BREAK: BREAK };
