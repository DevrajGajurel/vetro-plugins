'use strict';
// news/relevance.js - pure helpers for the news filter and the "breaking" detection.
// No state, no I/O: the Shard (news.js) owns the in-memory buffer and calls these functions.
// ES5 only, ASCII source (accents are \uXXXX escapes), no dependencies.

var ACCENT_FROM = '\u00E0\u00E1\u00E2\u00E3\u00E4\u00E7\u00E8\u00E9\u00EA\u00EB\u00EC\u00ED\u00EE\u00EF\u00F2\u00F3\u00F4\u00F5\u00F6\u00F9\u00FA\u00FB\u00FC';
var ACCENT_TO = 'aaaaaceeeeiiiiooooouuuu';

// Strong words for a breaking headline, already folded (lower case, no accents). The trailing
// space in "morre " keeps the present tense apart from "morreu".
var STRONG = [
    'ultima hora', 'urgente', 'sismo', 'terramoto', 'atentado', 'explosao',
    'tiroteio', 'evacuacao', 'morreu', 'morre ', 'incendio de grande', 'estado de emergencia', 'em atualizacao'
];

// Common PT/EN stopwords (folded), dropped before two headlines are compared for similarity.
var STOP_WORDS = 'para tudo isso isto de do da dos das em no na nos nas num numa nuns numas por com que como quando onde qual quais mas sem sobre entre pelo pela pelos pelas apos ate desde contra depois antes ainda tambem muito muitos pouca pouco mais menos este esta estes estas esse essa esses essas aquele aquela aqueles aquelas outro outra outros outras seu sua seus suas ser foi era eram sao sera sendo ter tem tinha haver havia ou nao sim ja ele ela eles elas nos vos lhe lhes ao aos the and for with that this from have has had not are was were will would can could should about after before between under over into which what when where while their there these those them they other more most some such than then but his her its our been being';
var STOPWORDS = {};
(function () {
    var words = STOP_WORDS.split(' '), i;
    for (i = 0; i < words.length; i++) { STOPWORDS[words[i]] = 1; }
})();

// Lower case and strip accents only (whitespace is left as-is, so a phrase that ends in a space
// keeps it for matching).
function fold(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[\u00E0-\u00FC]/g, function (ch) {
        var i = ACCENT_FROM.indexOf(ch);
        return i >= 0 ? ACCENT_TO.charAt(i) : ch;
    });
}
// Fold, then collapse every run of non-alphanumerics to a single space and trim.
function foldText(s) {
    return fold(s).replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}
// Significant words of a headline: folded, at least 4 letters, without the common PT/EN stopwords.
function tokens(title) {
    var words = foldText(title).split(' '), out = [], seen = {}, i, w;
    for (i = 0; i < words.length; i++) {
        w = words[i];
        if (w.length < 4 || STOPWORDS[w] || seen[w]) { continue; }
        seen[w] = 1;
        out.push(w);
    }
    return out;
}
// True when the folded title contains one of the folded ignore entries as a substring (not a regex).
function ignored(title, list) {
    var t = foldText(title), i, e;
    if (!t || !list || !list.length) { return false; }
    for (i = 0; i < list.length; i++) {
        e = foldText(list[i]);
        if (e && t.indexOf(e) >= 0) { return true; }
    }
    return false;
}
// True when the folded title contains at least one folded keep entry as a substring (not a
// regex). An empty list - or one with no usable entry - keeps every headline, so a config
// without `keep` behaves exactly as before.
function kept(title, list) {
    var t = foldText(title), i, e, any = false;
    if (!list || !list.length) { return true; }
    for (i = 0; i < list.length; i++) {
        e = foldText(list[i]);
        if (!e) { continue; }
        any = true;
        if (t && t.indexOf(e) >= 0) { return true; }
    }
    return !any;
}
// The full news filter: an ignore entry drops a headline even when a keep entry matches (the
// ignore list wins); with entries in `keep`, a headline matching none of them is dropped too.
function filtered(title, ignoreList, keepList) {
    return ignored(title, ignoreList) || !kept(title, keepList);
}
// The strong phrase found in the folded title, or '' when none.
function strongWord(title) {
    var t = foldText(title), i;
    if (!t) { return ''; }
    for (i = 0; i < STRONG.length; i++) {
        if (t.indexOf(STRONG[i]) >= 0) { return STRONG[i]; }
    }
    return '';
}
// Two token sets describe the same story: at least 4 shared words, or a Jaccard index >= 0.5.
function similar(a, b) {
    var set = {}, i, shared = 0, union;
    if (!a || !b || !a.length || !b.length) { return false; }
    for (i = 0; i < a.length; i++) { set[a[i]] = 1; }
    for (i = 0; i < b.length; i++) { if (set[b[i]]) { shared++; } }
    if (shared >= 4) { return true; }
    union = a.length + b.length - shared;
    return union > 0 && (shared / union) >= 0.5;
}
// A headline is breaking when it carries a strong word (a), or the same story also appears in
// another feed within the last 20 minutes (b). recentItems are { feedId, tokens, at }.
function isBreaking(item, recentItems, now) {
    var w = strongWord(item.title), toks, i, r;
    if (w) { return { breaking: true, reason: 'word', word: w }; }
    toks = tokens(item.title);
    if (!toks.length) { return { breaking: false, reason: '' }; }
    for (i = 0; i < recentItems.length; i++) {
        r = recentItems[i];
        if (r.feedId === item.feedId) { continue; }
        if (!r.at || now - r.at > 1200000) { continue; }   // older than 20 minutes
        if (similar(toks, r.tokens)) { return { breaking: true, reason: 'confirm' }; }
    }
    return { breaking: false, reason: '' };
}

module.exports = {
    foldText: foldText, tokens: tokens, ignored: ignored, kept: kept, filtered: filtered,
    strongWord: strongWord, similar: similar, isBreaking: isBreaking, STRONG: STRONG
};
