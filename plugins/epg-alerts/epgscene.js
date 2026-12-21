'use strict';
// EPG "starting now" scene: ONE programme per alert. The card is the NEWS card (REF-newsscene.js):
// a 720 px dark blue glass panel in the top right corner, the news colours and the same glass
// (0b1832 with the 173560 gradient, 2a4a7a rule), the same 28 px radius, the same 18 px margins and
// the same 88 % opacity. Everything is white (ffffff) with the dim b9c8de start time: there is no
// yellow anywhere. The card is ~220 px tall and reads, from top to bottom:
//   line 1 the header "ALERTA - <channel>" / "ALERT - <channel>" (26 px white) with the start time
//          at the right (20 px dim b9c8de), the channel name cut with an ellipsis when it is long
//          (the word ALERTA/ALERT is never cut) and a thin 2a4a7a rule under it;
//   line 2 the main line "daqui a N min" / "in N min" (46 px white), right under the rule;
//   line 3 the programme title (34 px white) on up to two lines, hyphenated by lines() when it is
//          long, taking the space the old channel line freed. The card only grows past ~220 px if a
//          second title line ever needed more room.
// With a channel logo the big 170 px square sits on the left (18 px margin, centred vertically) and
// the text column starts at x ~210; without a logo the text column takes the whole width and the
// coloured news dot is kept left of the header.
// The Shard owns the subject (the channel id, the display name, the title and the start); the
// Notification Center only checks and draws the scene. ES5, no dependencies, ASCII only (accents
// are \uXXXX escapes).
var scenes = require('./scenes');
var W = 720;                          // the card is always 720 wide
var H = 220;                          // ... and keeps a ~220 px height (two title lines fit)
var HMAX = 250;                       // ... but may grow to 250 if a line ever did not fit
var LOGO = 170, GAP = 22;             // the square logo and the gap to the text column
var X0 = 18 + LOGO + GAP;             // 210: the text column starts here when a logo is drawn
var PAD = 18;                         // the news 18 px drawing margin
var HEAD_Y = 14, HEAD_H = 34;         // line 1: the "ALERTA - <channel>" header and the time
var RULE_Y = 50, RULE_H = 3;          // the thin separator under the header
var SOON_Y = 58, SOON_H = 56;         // line 2: the big countdown (the main line)
var TITLE_Y = 118, TITLE_H = 42;      // line 3: the programme title, up to two of these lines
var TITLE_MAX = 2;                    // ... two at most, folded by lines()
var HEAD_S = 26, TIME_S = 20, SOON_S = 46, TITLE_S = 34;
var COL = {
    bg: '0b1832', bg2: '173560', white: 'ffffff', dim: 'b9c8de', line: '2a4a7a'
};
// The news palette: the channel dot keeps the same family of accent colours as a news source.
var PALETTE = ['e74c3c', 'e67e22', 'f1c40f', '2ecc71', '1abc9c', '4aa3df', '9b59b6', 'e84393'];
var WORDS = {
    pt: { alert: 'ALERTA', soon: 'daqui a ', min: 'min', now: 'agora' },
    en: { alert: 'ALERT', soon: 'in ', min: 'min', now: 'now' }
};

function R(v) { return Math.round(v); }
// The channel name never carries an id suffix nor a leading country prefix: the Shard passes the
// guide display name when it has one and the raw id when it does not, so a trailing domain-like
// suffix (".pt", ".com", ...) is dropped and a leading two-letter country tag with a separator
// ("PT - ", "PT: ", "PT | ") is removed: "PT - Sport TV 1.pt" reads "Sport TV 1" and
// "SICNoticas.pt" reads "SICNoticas". A name without a prefix is untouched. Spaces are folded and
// the ends trimmed; an empty result is left for the caller to replace with "-".
function cleanName(name) {
    var s = String(name === undefined || name === null ? '' : name).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
    s = s.replace(/^[A-Za-z]{2}\s*[-:|]\s+/, '');
    return s.replace(/\.[a-z]{2,3}$/i, '');
}
function sourceColor(name) {
    var s = String(name || ''), h = 0, i;
    for (i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) >>> 0; }
    return PALETTE[h % PALETTE.length];
}
// "daqui a N min" / "in N min" from the programme start; a start that already passed (or is
// missing) reads "agora" / "now". Same shape as the news age label.
function soonLabel(start, lang) {
    var w = WORDS[lang] || WORDS.en, n;
    if (!start || start <= 0) { return w.now; }
    n = Math.ceil((start - Date.now()) / 60000);
    if (n <= 0) { return w.now; }
    return w.soon + n + ' ' + w.min;
}
// Fallback HH:MM when the Shard does not pass a pre-formatted "at" (tests, direct calls).
function clock(start) {
    if (!start || start <= 0) { return ''; }
    var d = new Date(start);
    return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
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
// The header label "ALERTA - <channel>" / "ALERT - <channel>": the word ALERTA/ALERT always stays,
// only the channel name is cut with an ellipsis when the line is too long for its column. A missing
// name leaves just the word.
function headLabel(word, name, w, s) {
    name = String(name === undefined || name === null ? '' : name);
    if (!name || name === '-') { return word; }
    var max = Math.max(1, Math.floor((w - 6) / (0.56 * s)));
    var full = word + ' - ' + name;
    if (full.length <= max) { return full; }
    var keep = max - word.length - 4;   // " - " plus the ellipsis
    if (keep < 1) { return word; }
    return word + ' - ' + name.slice(0, keep) + '\u2026';
}
// Words are folded into at most 'n' lines of 'max' characters, exactly as the news scene does: a
// word that does not fit in the space left on a line is broken with a hyphen (at least four
// letters on each side) instead of jumping a line or being cut; when the headline still does not
// fit, the last line ends with an ellipsis.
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
// item: { programs: [ { ch, chName, title, start, at, logo } ] }   (at is the pre-formatted "HH:MM")
// o: { hold: seconds (3-300), key: replace-key suffix, lang: 'pt' | 'en' }
// One alert, one programme: only the first programme of the list is drawn, even if the caller
// passes more (the Shard sends one notification per programme anyway).
// Returns { ok: true, body: { scene, lane, replace, ttl }, bytes, elements } or { ok: false, error }.
function build(item, o) {
    o = o || {};
    var it = item || {};
    var programs = it.programs instanceof Array ? it.programs : [];
    var p = programs.length && programs[0] ? programs[0] : null;
    var lang = o.lang === 'pt' ? 'pt' : 'en';
    var words = WORDS[lang] || WORDS.en;
    var els = [], i, hold, scene, r, key, name, logo, colW, nameX, textX, nameW, cardH, tmax, tlines;
    if (!p) { return { ok: false, error: 'no programme' }; }
    hold = typeof o.hold === 'number' && o.hold % 1 === 0 && o.hold >= 3 && o.hold <= 300 ? o.hold : 15;
    name = cleanName(p.chName || p.ch) || '-';
    // A channel logo is an img element whose source is the notify body's "image" field (API.md,
    // "Scenes"): only drawn when the Shard passes a usable address (http/https, at most 290
    // characters). With a logo the card puts a big square logo on the left; without one the text
    // column takes the whole width and the coloured news dot is kept left of the header.
    logo = /^https?:\/\//.test(String(p.logo || '')) && String(p.logo).length <= 290 ? String(p.logo) : '';
    // The text column: right of the logo when one is drawn, the whole width when it is not.
    if (logo) {
        nameX = textX = X0;
        colW = W - textX - PAD;
    } else {
        nameX = 46;
        textX = PAD;
        colW = W - 2 * PAD;
    }
    nameW = W - 148 - nameX;
    // The programme title folds into at most two 34 px lines (hyphenated by lines() when a word is
    // too long), taking the room the old channel line freed. The card stays ~220 px and only grows
    // to HMAX if the two lines ever need more.
    tmax = Math.max(1, Math.floor((colW - 6) / (0.56 * TITLE_S)));
    tlines = lines(p.title || '-', tmax, TITLE_MAX);
    if (!tlines.length) { tlines = ['-']; }
    cardH = Math.min(HMAX, Math.max(H, TITLE_Y + tlines.length * TITLE_H + PAD));
    box(els, 0, 0, W, cardH, COL.bg, 28, COL.bg2);
    if (logo) {
        els.push({ t: 'img', x: PAD, y: R((cardH - LOGO) / 2), w: LOGO, h: LOGO, src: 'image' });
    } else {
        box(els, PAD, 24, 16, 16, sourceColor(name), 8);
    }
    // Line 1: the header "ALERTA - <channel>" / "ALERT - <channel>" on the left, the start time in
    // the top right corner, then the thin rule under it. Without a logo the coloured dot stays left
    // of the header. Only the channel name is cut, never the word ALERTA/ALERT.
    txt(els, nameX, HEAD_Y, nameW, HEAD_H, COL.white, HEAD_S, headLabel(words.alert, name, nameW, HEAD_S), 'l');
    txt(els, W - 148, HEAD_Y, 130, HEAD_H, COL.dim, TIME_S, p.at || clock(p.start) || '-', 'r');
    box(els, textX, RULE_Y, colW, RULE_H, COL.line, 1);
    // Line 2: the main line "daqui a N min" / "in N min", right under the rule, much bigger and white.
    txt(els, textX, SOON_Y, colW, SOON_H, COL.white, SOON_S, soonLabel(p.start, lang), 'l');
    // Line 3: the programme title on up to two 34 px white lines.
    for (i = 0; i < tlines.length; i++) {
        txt(els, textX, TITLE_Y + i * TITLE_H, colW, TITLE_H, COL.white, TITLE_S, tlines[i], 'l');
    }
    // The whole card slides in from the right, as the news card does (at most 8 of the 12 allowed).
    for (i = 0; i < els.length; i++) {
        els[i].until = hold - 0.8;
        els[i].anim = { t: 'slide', from: 'r', d: 0.45, dist: 400, out: true };
    }
    scene = { v: 1, area: { w: W, h: cardH, anchor: 'tr' }, opacity: 88, hold: hold, els: els };
    r = scenes.validate(scene);
    if (!r.ok) { return { ok: false, error: r.error }; }
    key = String(o.key || 'start').replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 24) || 'start';
    return { ok: true, body: { scene: r.scene, lane: 'corner', replace: 'epg-' + key, ttl: Math.min(3600, hold + 30) }, elements: r.elements, bytes: r.bytes };
}
module.exports = { build: build, lines: lines, sourceColor: sourceColor, soonLabel: soonLabel, cleanName: cleanName };
