'use strict';
// Desporto (Shard A, id match-alerts): football only. ESPN public scoreboard / optional
// API-Football, goals, match scenes and the next-fixture warning, sent as banners through the
// Notification Center Shard. Plain ES5 (old TVs run Node 4.4).
// This Shard was split out of the old combined "News" Shard: the news / civil-protection /
// weather modules now live in ../news (Shard B). The shared transport (HTTP, the Notification
// Center sender, helpers, scheduler) is required from ../shared/core; the scene builder from
// ../shared/scenes. A Shard never imports the other.
var fs = require('fs');
var path = require('path');
var scenes = require('./shared/scenes');

var TITLE_PRE = 'PRE-MATCH';   // exact title for the kick-off warning, real or tested
var GOAL_LAYOUTS = ['bar', 'corner', 'bottom'];   // bar = today's normal banner; the others draw a scene
var SCENE_HOLD = 19;           // scene stays 19 s, the event line goes at 17 s (hold - 2)
var DEFAULT_SOUND = 'soft';    // every football notice has a sound unless another one is chosen
var SCENE_KINDS = { goal: 1, against: 1, varNo: 1, var: 1, cardY: 1, cardR: 1, penalty: 1, penMiss: 1, sub: 1, start: 1, half: 1, end: 1, score: 1 };
// With a drawn layout these show the scoreboard; every other event shows the card of one player or club, in the same box.
var BOARD_KINDS = { goal: 1, against: 1, half: 1, end: 1, score: 1 };
// Sports this Shard supports: football only (every watch, provider path and crest URL is soccer).
var SPORTS = { soccer: 1 };
var MAX_CLUBS = 3, MAX_COMPS = 8;
var E = {
    ball: String.fromCharCode(0x26BD),
    net: String.fromCharCode(0xD83E, 0xDD45),
    no: String.fromCharCode(0xD83D, 0xDEAB),
    flag: String.fromCharCode(0xD83C, 0xDFC1),
    whistle: String.fromCharCode(0x23F1, 0xFE0F),
    pause: String.fromCharCode(0x23F8, 0xFE0F),
    yellow: String.fromCharCode(0xD83D, 0xDFE8),
    red: String.fromCharCode(0xD83D, 0xDFE5)
};
// Football competitions. `af` is the API-Football league id, used only by that provider.
// All slugs were checked against ESPN; a wrong slug answers 400 and is logged, never fatal.
var COMPS = [
    { id: 'por.1', name: 'Liga Portugal', country: 'pt', af: 94 },
    { id: 'por.taca.portugal', name: 'Taca de Portugal', country: 'pt', af: 96 },
    { id: 'eng.1', name: 'Premier League', country: 'en', af: 39 },
    { id: 'eng.2', name: 'Championship', country: 'en', af: 40 },
    { id: 'eng.fa', name: 'FA Cup', country: 'en', af: 45 },
    { id: 'eng.league_cup', name: 'League Cup', country: 'en', af: 48 },
    { id: 'esp.1', name: 'La Liga', country: 'es', af: 140 },
    { id: 'esp.2', name: 'LaLiga 2', country: 'es', af: 141 },
    { id: 'esp.copa_del_rey', name: 'Copa del Rey', country: 'es', af: 143 },
    { id: 'ita.1', name: 'Serie A', country: 'it', af: 135 },
    { id: 'ita.2', name: 'Serie B', country: 'it', af: 136 },
    { id: 'ita.coppa_italia', name: 'Coppa Italia', country: 'it', af: 137 },
    { id: 'ger.1', name: 'Bundesliga', country: 'de', af: 78 },
    { id: 'ger.2', name: '2. Bundesliga', country: 'de', af: 79 },
    { id: 'ger.dfb_pokal', name: 'DFB Pokal', country: 'de', af: 81 },
    { id: 'fra.1', name: 'Ligue 1', country: 'fr', af: 61 },
    { id: 'fra.2', name: 'Ligue 2', country: 'fr', af: 62 },
    { id: 'fra.coupe_de_france', name: 'Coupe de France', country: 'fr', af: 66 },
    { id: 'ned.1', name: 'Eredivisie', country: 'nl', af: 88 },
    { id: 'uefa.champions', name: 'Champions League', country: 'eu', af: 2 },
    { id: 'uefa.europa', name: 'Europa League', country: 'eu', af: 3 },
    { id: 'uefa.europa.conf', name: 'Conference League', country: 'eu', af: 848 }
];
// Leagues whose team list the panel can load when adding a club.
var CLUB_LEAGUES = ['por.1', 'eng.1', 'eng.2', 'esp.1', 'esp.2', 'ita.1', 'ita.2',
    'ger.1', 'ger.2', 'fra.1', 'fra.2', 'ned.1'];
var PROVIDERS = {
    espn: { label: 'ESPN (public scoreboard, no key)', needsKey: false },
    apifootball: { label: 'API-Football (your key, 100 requests/day)', needsKey: true }
};
var DEFAULTS = {
    modules: { sport: true },
    football: {
        provider: 'espn', clubs: [],
        alerts: { goal: true, card: true, sub: true, varNo: true, penalty: true, penMiss: true, start: true, half: true, end: true },
        goalSeconds: 0, sound: '', mode: '', volume: 0,
        // Layout of match events: bar (today's notification) or a scene in the corner / bottom bar.
        goalLayout: 'bar',
        // Release match alerts this many seconds after the provider reports them. ESPN can run
        // ahead of the broadcast (especially streaming), so a goal may otherwise be announced
        // before the viewer sees it. 0 = announce straight away.
        nextGame: { enabled: true, minutes: 30 }
    },
    // Test-only goal buttons in the Match panel. Separate from the clubs the Shard actually follows.
    sim: {
        clubs: [
            { id: '2250', name: 'Sporting', level: 'ok', msg: 'Sporting 1-0 Benfica' },
            { id: '1929', name: 'Benfica', level: 'alert', msg: 'Sporting 0-1 Benfica' },
            { id: '437', name: 'Porto', level: 'info', msg: 'Porto 1-0 Feyenoord' },
            { id: '142', name: 'Feyenoord', level: 'alert', msg: 'Porto 0-1 Feyenoord' }
        ]
    },
    lang: 'en'
};
var TXT = {
    en: {
        goal: 'GOAL', scored: 'Goal scored', conceded: 'Goal conceded', byPen: ' (penalty)', cardY: 'Yellow card', cardR: 'Red card', sub: 'Substitution',
        varNo: 'Goal disallowed', penalty: 'Penalty awarded', penMiss: 'Penalty missed', start: 'Kick-off', half: 'Half-time', end: 'Full time',
        test: 'Test', team: 'Team', soon: TITLE_PRE,
        today: 'today', tomorrow: 'tomorrow'
    },
    pt: {
        goal: 'GOLO', scored: 'Golo marcado', conceded: 'Golo sofrido', byPen: ' de pen\u00E1lti', cardY: 'Cart\u00E3o amarelo', cardR: 'Cart\u00E3o vermelho',
        sub: 'Substitui\u00E7\u00E3o', varNo: 'Golo anulado', penalty: 'Pen\u00E1lti assinalado', penMiss: 'Pen\u00E1lti falhado', start: 'Come\u00E7ou o jogo', half: 'Intervalo',
        end: 'Fim do jogo', test: 'Teste', team: 'Equipa', soon: TITLE_PRE,
        today: 'hoje', tomorrow: 'amanh\u00E3'
    }
};

// What the match looks like for a layout: a pure function, nothing is sent. The Notification Center knows nothing of this;
// the Shard turns the event into generic fields (two sides, a centre text, a label and its colour). ES5 only.
var VIEW_EVENTS = {
    goal: ['GOLO', '16a34a'], against: ['GOLO', '16a34a'], varNo: ['GOLO ANULADO', 'c8102e'],
    cardY: ['CART\u00C3O AMARELO', 'f5c400'], cardR: ['CART\u00C3O VERMELHO', 'c8102e'],
    penalty: ['PENALTI', 'f5c400'], penMiss: ['PENALTI FALHADO', 'c8102e'], sub: ['SUBSTITUI\u00C7\u00C3O', '1b6dd8'],
    start: ['IN\u00CDCIO', '16a34a'], half: ['INTERVALO', '1b6dd8'], end: ['FIM', '6b7280'], score: ['RESULTADO', '1b6dd8']   // score = fallback label for an unknown event
};
// The club colour that can be seen on the navy card: the main one, or the second when the main one is nearly black; '' = unknown.
function clubColour(t) {
    var list = [t.color, t.alt], i, c, n;
    for (i = 0; i < list.length; i++) {
        c = viewColour(list[i]); n = parseInt(c, 16);
        if (c && Math.max((n >> 16) & 255, (n >> 8) & 255, n & 255) >= 80) { return c; }
    }
    return '';
}
var LEAGUE_LOGOS = { 'por.1': '14', 'eng.1': '23', 'eng.2': '24', 'eng.fa': '40', 'eng.league_cup': '41', 'esp.1': '15', 'esp.2': '107',
    'esp.copa_del_rey': '80', 'ita.1': '12', 'ita.2': '99', 'ita.coppa_italia': '2192', 'ger.1': '10', 'ger.2': '97', 'ger.dfb_pokal': '2061', 'fra.1': '9',
    'fra.2': '96', 'fra.coupe_de_france': '182', 'ned.1': '11', 'uefa.champions': '2', 'uefa.europa': '2310', 'uefa.europa.conf': '20296' };
var INTRO_SECONDS = 2;         // the separator: the competition logo large, shrinking to its place, before the notice   // ESPN league slug -> id of its logo (loaded at run time, never stored)
function viewColour(c) { c = String(c == null ? '' : c).replace(/^#/, '').toLowerCase(); return /^[0-9a-f]{6}$/.test(c) ? c : ''; }
function viewShort(t) { var s = String(t.short || '').replace(/\s/g, '').slice(0, 4); return s || String(t.name || '').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase(); }
// `logoFor(id)` gives the address of a club emblem (or ''); `ex` is the event: { minute, side: 'home'|'away', league }.
function matchView(m, kind, ex, logoFor) {
    ex = ex || {}; m = m || {};
    var ev = VIEW_EVENTS[kind] || VIEW_EVENTS.score, home = m.home || {}, away = m.away || {}, league = String(ex.league || m.league || '');
    var stats = m.stats || { home: {}, away: {} };
    function side(t, s) { return { name: String(t.name || '').slice(0, 24), short: viewShort(t), value: String(t.score == null ? 0 : t.score).slice(0, 3), color: clubColour(t),
        logo: typeof logoFor === 'function' ? String(logoFor(t.id) || '') : '',
        shots: s.shots, fouls: s.fouls, possession: s.possession }; }
    // Every goal is just a goal, with the team that scored; which side it was is shown by the mark on that side.
    var label = ev[0];
    if (kind === 'goal' || kind === 'against') {
        var scored = ex.side === 'away' ? away : (ex.side === 'home' ? home : null);
        var who = String((scored && (scored.short || scored.name)) || ex.team || '').replace(/^\s+|\s+$/g, '');
        if (who && who !== '?') { label = ('GOLO ' + who.toUpperCase()).slice(0, 32); }
    }
    return {
        left: side(home, stats.home), right: side(away, stats.away),
        center: String(ex.minute != null && ex.minute !== '' ? ex.minute : (m.clock || '')).slice(0, 8),   // the time of the event, fixed: nobody counts it afterwards
        label: label, labelColor: ev[1], kind: kind,
        highlight: ex.side === 'away' ? 'right' : (ex.side === 'home' ? 'left' : ''),
        competition: { name: String(m.competition || '').slice(0, 24), logo: LEAGUE_LOGOS.hasOwnProperty(league) ? 'https://a.espncdn.com/i/leaguelogos/soccer/500/' + LEAGUE_LOGOS[league] + '.png' : '' }
    };
}
// Replace groups for match events: events of the same group replace one another on the hub,
// events of a different group do not (a card must not cover the goal scene).
var EVENT_GROUPS = { goal: 'goal', against: 'goal', score: 'goal', cardY: 'card', cardR: 'card',
    var: 'var', varNo: 'var', penalty: 'pen', penMiss: 'pen', sub: 'sub',
    start: 'state', half: 'state', end: 'state' };
function eventGroup(kind) { return EVENT_GROUPS[kind] || 'goal'; }
// Key handed to scenes.build(): 'm-' is added by keyOf() there, which keeps at most 38
// characters, so the club part is cut first and club + '-' + group always fits in those 38.
function eventSceneKey(key, kind) {
    var group = eventGroup(kind);
    var club = String(key == null ? '' : key).replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim() || 'match';
    var room = 38 - group.length - 1;
    if (room < 1) { room = 1; }
    return club.slice(0, room) + '-' + group;
}
// Final replace key of an event: keyOf() in shared/scenes.js, so the plain path (no scene)
// sends through opts.replace exactly the key the scene builder produces.
function eventReplaceKey(key, kind) {
    return scenes.keyOf(eventSceneKey(key, kind));
}

// Map internal kind to short English category name for fine-grained categories.
var KIND_TO_CAT = {
    goal: 'goal', against: 'goal', cardY: 'yellow', cardR: 'red',
    sub: 'sub', var: 'var', varNo: 'var', penalty: 'penalty', penMiss: 'miss',
    start: 'start', half: 'half', end: 'end'
};
// Build fine-grained category: <type>-<clubId> (max 24 chars, a-z 0-9 _ - only).
function eventCategory(kind, clubId) {
    var cat = KIND_TO_CAT[kind] || 'sport';
    var cid = String(clubId || '').replace(/[^a-z0-9_-]/gi, '');
    var out = cat + '-' + cid;
    if (out.length > 24) { out = out.slice(0, 24); }
    return out;
}

// Portuguese names for painel tipos.
var KIND_TO_PT = {
    goal: 'Golo', cardY: 'Cart\u00E3o amarelo', cardR: 'Cart\u00E3o vermelho',
    sub: 'Substitui\u00E7\u00E3o', var: 'VAR (golo anulado)', varNo: 'Golo anulado', penalty: 'Pen\u00E1lti assinalado', penMiss: 'Pen\u00E1lti falhado',
    start: 'In\u00EDcio', half: 'Intervalo', end: 'Fim', reminder: 'Pr\u00F3ximo jogo'
};
// Test kinds accepted by POST /api/test.
var TEST_KINDS = { goal: 1, against: 1, cardY: 1, cardR: 1, sub: 1, var: 1, varNo: 1, penalty: 1, penMiss: 1, start: 1, half: 1, end: 1, next: 1, card: 1 };
// Config fields accepted by POST /api/config (for painel definicoes).
var CONFIG_FIELDS = {
    lang: { tipo: 'escolha', valores: [['en', 'English'], ['pt', 'Portugu\u00EAs']] },
    'football.provider': { tipo: 'escolha', valores: [['espn', 'ESPN (public scoreboard, no key)'], ['apifootball', 'API-Football (your key, 100 requests/day)']] },
    'football.goalSeconds': { tipo: 'escolha', valores: [[0, 'Predefinido'], [5, '5 s'], [10, '10 s'], [15, '15 s'], [20, '20 s'], [30, '30 s'], [60, '60 s']] },
    'football.goalLayout': { tipo: 'escolha', valores: [['bar', 'Banner (hoje)'], ['corner', 'Canto'], ['bottom', 'Barra em baixo']] },
    'football.sound': { tipo: 'escolha', valores: [] }, // filled dynamically from core.sounds()
    'football.mode': { tipo: 'escolha', valores: [] }, // filled dynamically from core.modes()
    'football.volume': { tipo: 'escolha', valores: [[0, 'Predefinido'], [10, '10%'], [20, '20%'], [30, '30%'], [40, '40%'], [50, '50%'], [60, '60%'], [70, '70%'], [80, '80%'], [90, '90%'], [100, '100%']] },
    'football.nextGame.enabled': { tipo: 'booleano' },
    'football.nextGame.minutes': { tipo: 'escolha', valores: [[5, '5 min'], [10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min'], [45, '45 min'], [60, '60 min'], [90, '90 min'], [120, '120 min']] }
};
// Alert types per club (for painel assuntos tipos).
var ALERT_TYPES = ['goal', 'cardY', 'cardR', 'sub', 'var', 'penalty', 'penMiss', 'start', 'half', 'end'];

module.exports = function (ctx) {
    // Shown next to the panel title. Read once from the manifest so it cannot drift from the bundle.
    var VERSION = '';
    try { VERSION = String(JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8')).version || ''); } catch (e) { VERSION = ''; }
    var historyAt = 0;             // last time the history was written to ctx.config
    var historySnapshot = null;    // deep copy of the last written history, for change detection
    var last = {};                 // "<watch>|<match>" -> baseline for score/state/events (persisted)
    var watchStatus = {};          // "<watch>" -> last line/state shown in the panel
    var seenEvent = {};            // dedupe across watches: two of my clubs in the same match (persisted)
    var nextGame = {};                 // watch key -> { at, game } for the next fixture of that club
    var nextWarned = {};               // fixture id -> true, so the pre-kick-off banner is sent once
    var teamsCache = {};
    var status = {
        sport: { at: 0, error: '', line: '', state: '', next: 0, source: '' }
    };
    // Anything older than this is out of date: not sent, not shown. A match is given 2 hours to be played first.
    var STALE_MS = 3600000, OVER_MS = STALE_MS + 2 * 3600000;

    // ---- shared core ---------------------------------------------------------------------------------------------------------
    // HTTP, the Notification Center sender (rate limit + retry), the small helpers and the
    // per-module scheduler all live in shared/core.js. The Shard injects only its own module
    // pollers, its enable check and its status object; the rest is generic transport.
    var core = require('./shared/core')({
        pollers: {
            sport: function () { pollSport(); }
        },
        all: ['sport'],
        isEnabled: function (name) { return !!cfg().modules[name]; },
        status: status,
        dir: __dirname,
        source: 'tv-alerts'   // Shard A keeps the original hub emitter (config/profile preserved)
    });
    // Local aliases keep the module code below unchanged: it still calls clean(), banner(),
    // schedule() and friends by their old names, which now point into the shared core.
    var clean = core.clean, clamp = core.clamp, byId = core.byId, dec = core.dec,
        sendJson = core.sendJson, sendPublicJson = core.sendPublicJson, readBody = core.readBody,
        addLog = core.addLog, normSound = core.normSound, normMode = core.normMode,
        sameValue = core.sameValue, configChanged = core.configChanged, withoutAt = core.withoutAt,
        getJson = core.getJson, getRaw = core.getRaw, getUrl = core.getUrl,
        banner = core.banner, schedule = core.schedule, poll = core.poll, kick = core.kick,
        refreshApi = core.refreshApi, clearSceneDismiss = core.clearSceneDismiss, sendFile = core.sendFile;

    // Split providers: the modules only keep their own caches and expose plain ES5 functions.
    // require() of a file inside the bundle is supported by the Vetro host (it unpacks subfolders
    // before loading the entry file).
    var espn = require('./providers/espn')({
        getJson: getJson, clean: clean, addLog: addLog, fmtKick: fmtKick
    });
    var afApi = require('./providers/af')({
        getJson: getJson, clean: clean, byId: byId, COMPS: COMPS,
        getKey: function () { var k = rawCfg().keys || {}; return k.apifootball || ''; }
    });
    // Pure ES5 scene builder (required at the top of the module): it never sends anything and
    // holds no state. Only used when the hub advertises the feature; an invalid scene is
    // dropped and the normal banner goes out instead.
    // Thin local names keep the polling code below readable and make the move behaviour-neutral.
    function espnTeams(s, l, cb) { return espn.espnTeams(s, l, cb); }
    function compEvents(p, cb) { return espn.compEvents(p, cb); }
    function findMatch(e, s, t, n) { return espn.findMatch(e, s, t, n); }
    function withSummary(p, raw, m, cb) { return espn.withSummary(p, raw, m, cb); }
    function ymd(d) { return espn.ymd(d); }
    function dayEvents(p, d, cb) { return espn.dayEvents(p, d, cb); }
    function scanNext(w, cb) { return espn.scanNext(w, cb); }
    function sportPath(w, c) { return espn.sportPath(w, c); }
    function logoFor(k, p, s, t) { return espn.logoFor(k, p, s, t); }
    function afGet(p, cb) { return afApi.afGet(p, cb); }
    function afNorm(f) { return afApi.afNorm(f); }
    function afTeams(l, cb) { return afApi.afTeams(l, cb); }

    // One banner per event, even when both clubs of the match are followed.
    var ledger = {};               // per watch: goals told by the events before the score moved, and by the score before the events
    function once(key) {
        var now = Date.now();
        if (seenEvent[key] && now - seenEvent[key] < 600000) { return false; }
        if (Object.keys(seenEvent).length > 300) { seenEvent = {}; }
        seenEvent[key] = now;
        return true;
    }

    // `sourceTime` for the hub, from what the source says. A date and time with its zone becomes milliseconds; without a zone old Node
    // would guess the zone, so only the date is kept. Anything else gives 0 (no field).
    function sourceStamp(v) {
        var m = /^(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(Z|[+\-]\d{2}:?\d{2})?)?$/.exec(String(v || ''));
        if (!m) { return 0; }
        if (!m[3]) { return m[1]; }
        return Date.parse(m[0]) || 0;
    }
    function lineOf(m) {
        return clean(m.home.name + ' ' + m.home.score + '-' + m.away.score + ' ' + m.away.name + (m.clock ? ' (' + m.clock + ')' : ''), 160);
    }
    function sendAnnouncement(kind, w, title, msg, level, icon, seconds, opts) {
        // Football alerts are always immediate: the banner goes straight out.
        banner(title, msg, level, icon, seconds, opts);
        addLog('sport', kind, title + ' - ' + msg);
    }
    // `w` is a watch: { key, name, teamId, alerts, goalSeconds, sound, mode, lang }.
    function announce(kind, w, m, ex) {
        ex = ex || {};
        var t = TXT[w.lang], line = lineOf(m), s = w.goalSeconds, title = '', level = 'info', icon = '', msg = line;
        // The scorer is the most useful piece of a goal banner: put it in the message and, when
        // known, in the title too (the NC title limit is 40 characters).
        if (ex.player) { msg = ex.player + (ex.minute ? ' (' + ex.minute + ')' : '') + ' \u00B7 ' + line; }
        if (kind === 'goal' || kind === 'against') {
            // One kind of goal notice: the team that scored in the title; scored / conceded / penalty only in the text.
            var scorerTeam = kind === 'goal' ? w.name : String(ex.team || '');
            title = E.ball + ' ' + t.goal + (scorerTeam ? ' ' + scorerTeam.toUpperCase() : '') + '!';
            if (ex.player) { title += ' ' + clean(ex.player, 16); }
            msg = (kind === 'goal' ? t.scored : t.conceded) + (ex.pen ? t.byPen : '') + ' \u00B7 ' + msg;
            level = 'ok';
        }
        else if (kind === 'cardY') { title = t.cardY + (ex.team ? ' \u00B7 ' + ex.team : ''); level = 'warn'; icon = E.yellow; }
        else if (kind === 'cardR') { title = t.cardR + (ex.team ? ' \u00B7 ' + ex.team : ''); level = 'alert'; icon = E.red; }
        else if (kind === 'sub') { title = t.sub + ' \u00B7 ' + w.name; }
        else if (kind === 'var') { title = t.varNo; level = 'warn'; icon = E.no; }
        else if (kind === 'penalty') { title = t.penalty; icon = E.whistle; }
        else if (kind === 'penMiss') { title = t.penMiss; level = 'warn'; icon = E.no; }
        else if (kind === 'start') { title = t.start; icon = E.whistle; }
        else if (kind === 'half') { title = t.half; icon = E.pause; }
        else { title = t.end; icon = E.flag; }
        // Both crests, home on the left, when the hub takes them and both exist; a goal highlights the side that scored.
        var img = w.logo || '', img2 = '', hl = '';
        if (core.hasImage2()) {
            var homeLogo = logoFor(w.kind, w.provider, w.sport, m.home.id), awayLogo = logoFor(w.kind, w.provider, w.sport, m.away.id);
            if (homeLogo && awayLogo) {
                img = homeLogo; img2 = awayLogo;
                if (kind === 'goal' || kind === 'against') { hl = (kind === 'goal') === (String(m.home.id) === String(w.teamId)) ? 'image' : 'image2'; }
            }
        }
        // A match event can be drawn as a scene when the hub offers it and the user picked a
        // layout. The Shard still builds the ordinary notification: it is the fallback if the hub
        // is old, refuses the scene, or the scene cannot be built from this match.
        // The replace key carries the event group ('m-<club>-<group>'), so only events of the
        // same group replace one another; the plain path below sends the same key.
        var evReplace = eventReplaceKey(w.key, kind), sc = null;
        var layout = (w.layouts && w.layouts[kind]) || w.goalLayout;
        var drawn = !!(layout && layout !== 'bar'), evMode = drawn && !BOARD_KINDS[kind] ? 'ticker' : w.mode;
        if (core.hasScene() && drawn && w.mode !== 'ticker' && SCENE_KINDS[kind]) {
            var vw = matchView(m, kind === 'var' ? 'varNo' : kind, ex, function (id) {
                return logoFor(w.kind, w.provider, w.sport, id);
            });
            vw.scorer = (ex.player || '') + (ex.pen ? (ex.player ? ' (pen.)' : 'de pen\u00E1lti') : '');
            if (!BOARD_KINDS[kind]) {
                var own = ex.side === 'away' ? m.away : (ex.side === 'home' ? m.home : null);
                vw.card = { player: ex.player || '', team: own ? own.name : (ex.team || ''), side: ex.side || '',
                    mark: kind === 'cardY' ? 'f5c400' : (kind === 'cardR' ? 'c8102e' : '') };
            }
            sc = scenes.build(vw, { layout: layout, hold: SCENE_HOLD, key: eventSceneKey(w.key, kind), intro: core.hasIntro() ? INTRO_SECONDS : 0 });
            if (!sc.ok) { addLog('sport', 'scene', 'scene not sent: ' + sc.error); sc = null; }
        }
        // category: fine-grained <type>-<clubId>
        var cat = eventCategory(kind, w.teamId);
        var modeToSend = w.mode || evMode;   // the user's choice wins; without one, drawn events keep the ticker
        sendAnnouncement(kind, w, title, msg, level, icon, s, {
            category: cat,
            // The chosen sound name (or '' = hub default). Legacy boolean true was migrated to 'soft'.
            sound: w.sound || DEFAULT_SOUND,
            group: false,
            mode: modeToSend,
            scene: sc,
            replace: evReplace,
            ttl: sc ? sc.body.ttl : 0,
            image: img,
            image2: img2,
            highlight: hl,
            volume: w.volume,
            // The time of the event when the provider gives it; the scheduled kick-off only for the kick-off alert. Tests have neither.
            sourceTime: sourceStamp(ex.at) || (kind === 'start' ? sourceStamp(m.date) : 0)
        });
    }

    // ---- config ----------------------------------------------------------------------------------------------------------------
    function rawCfg() { return ctx.config.get() || {}; }
    // A club is polled only in the competitions saved for it (an explicitly empty list stays empty). An old config
    // that has no `comps` at all keeps the previous behaviour: the club's league, the cups of its country and the European ones.
    function compsForClub(league) {
        var lg = byId(COMPS, league), country = lg ? lg.country : '';
        var out = [], i;
        for (i = 0; i < COMPS.length; i++) {
            if (COMPS[i].country === country || COMPS[i].country === 'eu') { out.push(COMPS[i].id); }
        }
        return out.slice(0, MAX_COMPS);
    }
    function normClub(x, lang) {
        if (!x || typeof x !== 'object') { return null; }
        var id = String(x.id || '');
        if (!/^\d{1,8}$/.test(id)) { return null; }
        var lg = byId(COMPS, String(x.league || ''));
        var comps = [], i, src = Array.isArray(x.comps) ? x.comps : (lg ? compsForClub(lg.id) : []);
        for (i = 0; i < src.length && comps.length < MAX_COMPS; i++) {
            if (byId(COMPS, String(src[i])) && comps.indexOf(String(src[i])) < 0) { comps.push(String(src[i])); }
        }
        // Optional per-club overrides: when absent, the global football alerts apply.
        var alerts = null;
        if (x.alerts && typeof x.alerts === 'object') {
            alerts = {};
            Object.keys(DEFAULTS.football.alerts).forEach(function (k) {
                if (typeof x.alerts[k] === 'boolean') { alerts[k] = x.alerts[k]; }
            });
            if (!Object.keys(alerts).length) { alerts = null; }
        }
        return {
            id: id, name: clean(x.name || id, 40), league: lg ? lg.id : 'por.1',
            comps: comps, alerts: alerts
        };
    }
    function normSimClub(x) {
        if (!x || typeof x !== 'object') { return null; }
        var id = String(x.id || '');
        if (!/^\d{1,8}$/.test(id)) { return null; }
        var level = ['info', 'ok', 'warn', 'alert'].indexOf(String(x.level || '')) >= 0 ? String(x.level) : 'ok';
        return {
            id: id, name: clean(x.name || id, 30), level: level,
            msg: clean(x.msg || '', 120),
            logo: 'https://a.espncdn.com/i/teamlogos/soccer/500/' + id + '.png' // built from the id only, never taken from the config
        };
    }
    function cfg() {
        var r = rawCfg(), d = DEFAULTS, o = {
            lang: r.lang === 'pt' ? 'pt' : 'en',
            modules: {}, football: {}
        };
        var m = r.modules || {}, f = {}, i;
        o.modules.sport = typeof m.sport === 'boolean' ? m.sport : d.modules.sport;

        var sv = r.sim && typeof r.sim === 'object' ? r.sim : {}, sl = Array.isArray(sv.clubs) ? sv.clubs : d.sim.clubs;
        o.sim = { clubs: [] };
        for (i = 0; i < sl.length && o.sim.clubs.length < 10; i++) {
            var sc = normSimClub(sl[i]);
            if (sc) { o.sim.clubs.push(sc); }
        }

        // 0.4.0 keeps `football`. Older configs had one team under `sport` (0.2-0.3) or
        // flat at the root (0.1); both are converted to a single club, never dropped.
        if (r.football && typeof r.football === 'object') {
            f = r.football;
        } else if (r.sport && typeof r.sport === 'object') {
            f = { provider: r.sport.provider, clubs: [], alerts: r.sport.on, goalSeconds: r.sport.goalSeconds,
                sound: r.sport.sound, mode: r.sport.mode };
            if (r.sport.teamId) {
                f.clubs = [{ id: r.sport.teamId, name: r.sport.teamName, league: r.sport.league, news: false }];
            }
        } else if (r.teamId) {
            f = { provider: r.provider, clubs: [{ id: r.teamId, name: r.teamName, league: r.league }],
                alerts: r.on, goalSeconds: r.goalSeconds, sound: r.sound, mode: r.mode };
        }
        o.football.provider = PROVIDERS.hasOwnProperty(f.provider) ? f.provider : d.football.provider;
        o.football.clubs = [];
        var clubs = Array.isArray(f.clubs) ? f.clubs : [], cl;
        for (i = 0; i < clubs.length && o.football.clubs.length < MAX_CLUBS; i++) {
            cl = normClub(clubs[i], o.lang);
            if (cl && !byId(o.football.clubs, cl.id)) { o.football.clubs.push(cl); }
        }
        o.football.alerts = {};
        Object.keys(d.football.alerts).forEach(function (k) {
            o.football.alerts[k] = typeof (f.alerts && f.alerts[k]) === 'boolean' ? f.alerts[k] : d.football.alerts[k];
        });
        o.football.goalSeconds = clamp(f.goalSeconds, 0, 60, d.football.goalSeconds);
        o.football.goalLayout = GOAL_LAYOUTS.indexOf(f.goalLayout) >= 0 ? f.goalLayout : d.football.goalLayout;
        o.football.layouts = {};   // drawing chosen per kind of event; a kind without one uses goalLayout
        Object.keys(SCENE_KINDS).forEach(function (k) { if (f.layouts && GOAL_LAYOUTS.indexOf(f.layouts[k]) >= 0) { o.football.layouts[k] = f.layouts[k]; } });
        o.football.sound = normSound(f.sound);
        o.football.mode = normMode(f.mode, d.football.mode);
        o.football.volume = clamp(f.volume, 0, 100, d.football.volume);
        o.football.nextGame = {
            enabled: !(f.nextGame && f.nextGame.enabled === false),
            minutes: clamp(f.nextGame && f.nextGame.minutes, 0, 120, d.football.nextGame.minutes)
        };
        return o;
    }
    function publicCfg() {
        var o = cfg(), keys = rawCfg().keys || {};
        o.version = VERSION;
        o.maxClubs = MAX_CLUBS;
        o.hasKey = !!keys.apifootball;
        o.providers = Object.keys(PROVIDERS).map(function (k) { return { id: k, label: PROVIDERS[k].label, needsKey: PROVIDERS[k].needsKey }; });
        o.comps = COMPS;
        o.clubLeagues = CLUB_LEAGUES.map(function (id) { var c = byId(COMPS, id); return { id: id, name: c ? c.name : id }; });
        o.modes = core.modes();
        o.sounds = core.sounds();         // for the Sound selects in the panel
        o.goalLayouts = GOAL_LAYOUTS.slice(0);
        o.scene = core.hasScene();        // the panel hides the layout card on an old hub
        return o;
    }
    // The settings the News Shard migrates from (news-alerts, POST api/migrate): the stored blocks of the
    // old combined Shard, returned read-only so that updating before migrating loses nothing.
    function stateCfg() {
        var o = publicCfg(), raw = rawCfg(), keys = ['news', 'weather', 'civ'], i;
        for (i = 0; i < keys.length; i++) { if (raw[keys[i]] !== undefined) { o[keys[i]] = raw[keys[i]]; } }
        return o;
    }
    // The clean, copyable configuration for the panel's Backup card (GET /api/config): only the
    // settings themselves, from the normalised cfg() - no version, providers/comps/leagues lists,
    // modes/sounds, scene flag or hasKey flag, and never the API key itself (cfg() reads no secret;
    // the stored key stays in rawCfg().keys, which this never touches). defaultCfg() is the same
    // clean shape with the initial values, so Reset can POST it through the validated
    // POST /api/config route, as the EPG shard does; a body without apiKey leaves the key saved.
    function exportCfg() {
        var o = cfg();
        return { lang: o.lang, modules: o.modules, football: o.football, sim: o.sim };
    }
    function defaultCfg() {
        var d = JSON.parse(JSON.stringify(DEFAULTS));
        return { lang: d.lang, modules: d.modules, football: d.football, sim: d.sim };
    }
    // Public, read-only view of the last known state. Only status lines and match baselines:
    // event dedupe keys, ctx.config, the API key and the saved history of other modules stay out.
    function publicLast() {
        var out = {}, k, v;
        for (k in last) {
            if (!last.hasOwnProperty(k)) { continue; }
            v = last[k] || {};
            out[k] = { at: v.at || 0, state: v.state || '', desc: v.desc || '', our: v.our || 0, opp: v.opp || 0 };
        }
        return out;
    }

    // ---- watches: one per club ----------------------------------------------------------------
    function buildWatches(c) {
        var out = [], i, cl;
        for (i = 0; i < c.football.clubs.length; i++) {
            cl = c.football.clubs[i];
            out.push({
                key: 'club:' + cl.id, kind: 'club', provider: c.football.provider, sport: 'soccer',
                league: cl.league, comps: cl.comps, teamId: cl.id, name: cl.name,
                alerts: cl.alerts || c.football.alerts, goalSeconds: c.football.goalSeconds,
                sound: c.football.sound,
                mode: c.football.mode, lang: c.lang, volume: c.football.volume,
                goalLayout: c.football.goalLayout,
                layouts: c.football.layouts,
                logo: logoFor('club', c.football.provider, 'soccer', cl.id)
            });
        }
        return out;
    }
    // ---- kick-off labels -------------------------------------------------------------------------------------------------------
    function fmtKick(ms, lang) {
        var d = new Date(ms), now = new Date();
        var a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
        var b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        var diff = Math.round((a - b) / 86400000), day;
        if (diff === 0) { day = TXT[lang].today; }
        else if (diff === 1) { day = TXT[lang].tomorrow; }
        else {
            var en = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            var pt = ['domingo', 'segunda', 'ter\u00E7a', 'quarta', 'quinta', 'sexta', 's\u00E1bado'];
            day = (lang === 'pt' ? pt : en)[d.getDay()];
        }
        return day + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }

    // ---- persisted warnings and next-fixture hints -----------------------------------------------------------------------------
    // The warning must survive a Shard or TV restart: keep the already-warned fixture ids in
    // ctx.config (memory-only used to repeat the banner inside the pre-kick-off window).
    function persistNextWarned() {
        var store = rawCfg(), prev = store.nextNotified || {}, keys = Object.keys(nextWarned);
        var out = {}, i, list;
        for (i = 0; i < keys.length; i++) { out[keys[i]] = prev[keys[i]] || Date.now(); }
        list = Object.keys(out);
        if (list.length > 20) {
            list.sort(function (a, b) { return out[b] - out[a]; });
            out = {};
            for (i = 0; i < 20; i++) { out[list[i]] = prev[list[i]] || Date.now(); }
        }
        if (configChanged(store, 'nextNotified', out)) {
            store.nextNotified = out;
            try { ctx.config.set(store); }
            catch (e) { addLog('sport', 'error', 'persist warning: ' + String(e && e.message || e)); }
        }
    }
    function persistNextHints() {
        var store = rawCfg(), keys = Object.keys(espn.hints()), out = {}, i, trimmed, hints;
        hints = espn.hints();
        if (keys.length > 20) {
            // Keep the most recently used hints, not whatever happened to be inserted last.
            keys.sort(function (a, b) { return (hints[b] && hints[b].at || 0) - (hints[a] && hints[a].at || 0); });
            keys = keys.slice(0, 20);
            trimmed = {};
            for (i = 0; i < keys.length; i++) { trimmed[keys[i]] = hints[keys[i]]; }
            espn.setHints(trimmed);
            hints = espn.hints();
        }
        for (i = 0; i < keys.length; i++) { out[keys[i]] = hints[keys[i]]; }
        if (configChanged(store, 'nextHints', out)) {
            store.nextHints = out;
            try { ctx.config.set(store); }
            catch (e) { addLog('sport', 'error', 'persist next hints: ' + String(e && e.message || e)); }
        }
    }
    function loadNextHints() {
        var saved = rawCfg().nextHints || {};
        espn.setHints(saved && typeof saved === 'object' ? saved : {});
    }
    function warnIfDue(w, g, minutes) {
        if (!g || !(minutes > 0) || nextWarned[g.id]) { return; }
        var left = g.dateMs - Date.now();
        if (left <= 0 || left > minutes * 60000) { return; }
        nextWarned[g.id] = true;
        persistNextWarned();
        var msg = g.home + ' \u00D7 ' + g.away + ' \u00B7 ' + g.line;
        banner(TITLE_PRE, msg, 'info', E.whistle, w.goalSeconds,
            { category: 'reminder-' + w.teamId, sound: w.sound || DEFAULT_SOUND, group: false, mode: w.mode, image: w.logo || '', volume: w.volume });
        addLog('sport', 'next', msg);
    }
    function checkNext(ws) {
        var c = cfg(), ng = c.football.nextGame;
        if (!ng.enabled || c.football.provider !== 'espn') { return; }
        var clubs = ws.filter(function (w) { return w.kind === 'club'; }), i;
        for (i = 0; i < clubs.length; i++) {
            (function (w) {
                var hit = nextGame[w.key];
                if (hit && Date.now() - hit.at < 3600000) { return warnIfDue(w, hit.game, ng.minutes); }
                scanNext(w, function (g) {
                    nextGame[w.key] = { at: Date.now(), game: g };
                    if (g) {
                        var hints = espn.hints();
                        hints[w.key] = { date: ymd(new Date(g.dateMs)), at: Date.now() };
                        persistNextHints();
                    }
                    warnIfDue(w, g, ng.minutes);
                });
            })(clubs[i]);
        }
    }
    function nextList() {
        var out = [], k, hit;
        for (k in nextGame) {
            if (nextGame.hasOwnProperty(k)) {
                hit = nextGame[k];
                if (hit && hit.game) { out.push(hit.game); }
            }
        }
        out.sort(function (a, b) { return a.dateMs - b.dateMs; });
        return out;
    }

    // ---- sport analysis -------------------------------------------------------------------------------------------------------
    function evKey(ev) {
        return (ev.kind || '') + '|' + (ev.teamId || '') + '|' + (ev.minute || '') + '|' + clean(ev.player || '', 30).toLowerCase();
    }
    function announceEvent(ev, w, m, quiet) {
        var side = ev.teamId === m.home.id ? m.home : m.away;
        var mine = ev.teamId === w.teamId;
        var team = mine ? w.name : side.short;
        // `side` is the side of the match that produced the event (home/away), used by the scene
        // to pulse that strip and crest; it is not the same as "my club".
        var ex = { player: ev.player, pen: !!ev.pen, minute: ev.minute, detail: ev.detail, team: team, at: ev.at,
            side: ev.teamId === m.home.id ? 'home' : 'away', league: m.league, quiet: !!quiet };
        if (ev.kind === 'goal') {
            if (!once('ev|' + m.id + '|' + evKey(ev))) { return; }
            announce(mine ? 'goal' : 'against', w, m, ex); return;
        }
        if (ev.kind === 'cardY' || ev.kind === 'cardR') {
            if (w.alerts.card && once('ev|' + m.id + '|' + evKey(ev))) { announce(ev.kind, w, m, ex); }
            return;
        }
        if (ev.kind === 'penalty' || ev.kind === 'penMiss') {
            // A saved/missed penalty has no goal, so it used to be silent. Announce the outcome
            // (and the taker) for either team, deduped like every other event.
            if (w.alerts[ev.kind] && once('ev|' + m.id + '|' + evKey(ev))) { announce(ev.kind, w, m, ex); }
            return;
        }
        if (ev.kind === 'sub' && w.alerts.sub && mine && once('ev|' + m.id + '|' + evKey(ev))) {
            announce('sub', w, m, ex);
        }
    }
    // ESPN describes the two halves as "First Half" / "Second Half": those are playing time,
    // not the break. Only the real interval ("Halftime", "Half Time", "HT", "Intervalo") counts,
    // otherwise a kick-off announced "Intervalo" together with "Come\u00E7ou o jogo".
    function isHalfTime(m) {
        var d = String(m.desc || '').replace(/^\s+|\s+$/g, '');
        return m.state === 'in' && /^(half[\s-]?time|ht|intervalo|descanso)\b/i.test(d);
    }
    function analyse(m, w) {
        var key = w.key + '|' + m.id, prev = last[key], keys = {}, i, ev, fresh = [], goals = [], us, them;
        // A baseline written by an older version may lack `keys`. Treat it as an empty one instead
        // of throwing inside an async provider callback (which used to stall sport polling forever).
        if (prev && !prev.keys) { prev = { keys: {}, our: 0, opp: 0, state: prev.state || '' }; }
        // A match finished more than an hour ago leaves the panel and the dashboard (the source gives the kick-off, not the end).
        var kicked = Date.parse(m.date || ''), over = m.state === 'post' && kicked > 0 && Date.now() - kicked > OVER_MS;
        watchStatus[w.key] = { line: over ? '' : lineOf(m), state: over ? '' : m.desc, at: Date.now(), error: '' };
        if (m.state === 'in' || m.state === 'post') {
            nextGame[w.key] = null;
            if (espn.clearHint(w.key)) { persistNextHints(); }
        }
        us = m.home.id === w.teamId ? m.home : m.away;
        them = us === m.home ? m.away : m.home;
        for (i = 0; i < m.events.length; i++) { keys[evKey(m.events[i])] = true; }
        var baseline = { at: Date.now(), state: m.state, desc: m.desc, our: us.score, opp: them.score, keys: keys };
        // The clock is refreshed on every poll, but an unchanged match is not new history. Keep the
        // original timestamp so a stable baseline does not look like a change to persistHistory().
        if (prev && sameValue(withoutAt(prev), withoutAt(baseline))) { baseline.at = prev.at; }
        last[key] = baseline;
        if (!prev) { return; }                              // first sight: baseline only

        for (i = 0; i < m.events.length; i++) {
            ev = m.events[i];
            if (!prev.keys[evKey(ev)]) {
                fresh.push(ev);
                if (ev.kind === 'goal') { goals.push(ev); }
            }
        }
        // Two goals between polls: announce every new one, not just the first. The baseline is
        // already advanced above, so anything not announced here would be lost for good.
        // The score and the goal events arrive at different times: each goal is told once, by whichever comes first.
        var led = ledger[w.key] || (ledger[w.key] = { byScore: 0, byEvent: 0 });
        var late = Math.min(led.byScore, goals.length), ourUp = Math.max(0, us.score - prev.our), theirUp = Math.max(0, them.score - prev.opp);
        led.byScore -= late;
        led.byEvent += goals.length - late;
        // A goal already told from the scoreboard: when its details bring the scorer, say it again.
        for (i = 0; i < late; i++) {
            if (w.alerts.goal && goals[i].player) { announceEvent(goals[i], w, m, true); }
        }
        for (i = late; i < goals.length; i++) {
            if (w.alerts.goal) { announceEvent(goals[i], w, m); }
        }
        var told = Math.min(led.byEvent, ourUp + theirUp), rest = ourUp + theirUp - told;
        led.byEvent -= told;
        if (rest > 0) {
            // The scoreboard moved before the event details arrived: say the score, without guessing the scorer.
            led.byScore += rest;
            var scoreKey = 'st|' + m.id + '|goal|' + m.home.score + '-' + m.away.score;
            var ourSide = us === m.home ? 'home' : 'away', theirSide = us === m.home ? 'away' : 'home';
            if (w.alerts.goal && ourUp && once(scoreKey)) { announce('goal', w, m, { team: w.name, side: ourSide, league: m.league }); }
            else if (w.alerts.goal && theirUp && once(scoreKey)) { announce('against', w, m, { team: them.short, side: theirSide, league: m.league }); }
        }
        if (us.score < prev.our || them.score < prev.opp) { led.byScore = 0; led.byEvent = 0; }
        if ((us.score < prev.our || them.score < prev.opp) && w.alerts.varNo && once('st|' + m.id + '|var')) {
            announce('var', w, m);
        }
        for (i = 0; i < fresh.length; i++) {
            if (fresh[i].kind !== 'goal') { announceEvent(fresh[i], w, m); }
        }
        if (prev.state === 'pre' && m.state === 'in' && w.alerts.start && once('st|' + m.id + '|start')) { announce('start', w, m); }
        if (isHalfTime(m) && !isHalfTime(prev) && w.alerts.half && once('st|' + m.id + '|half')) { announce('half', w, m); }
        if (prev.state === 'in' && m.state === 'post' && w.alerts.end && once('st|' + m.id + '|end')) { announce('end', w, m); }
    }

    // ---- sport polling --------------------------------------------------------------------------------------------------------
    function pollEspn(ws, done) {
        var paths = [], i, j, p;
        for (i = 0; i < ws.length; i++) {
            if (ws[i].kind === 'club') {
                for (j = 0; j < ws[i].comps.length; j++) {
                    p = sportPath(ws[i], ws[i].comps[j]);
                    if (paths.indexOf(p) < 0) { paths.push(p); }
                }
            } else {
                p = sportPath(ws[i]);
                if (paths.indexOf(p) < 0) { paths.push(p); }
            }
        }
        var idx = 0, errs = [], ok = 0;
        function step() {
            if (idx >= paths.length) {
                // One bad competition must not hide the clubs playing in the good ones. Only a
                // complete failure is reported as an error for the whole module.
                if (errs.length && !ok) { return done(errs[0], 0); }
                var wait = 0, k, w, hit, m, raw, found, usedComp;
                for (k = 0; k < ws.length; k++) {
                    w = ws[k];
                    found = null; usedComp = '';
                    if (w.kind === 'club') {
                        var best = null, bestRank = 99, bestGap = 0, cand, rank, gap;
                        for (j = 0; j < w.comps.length; j++) {
                            hit = espn.cache(sportPath(w, w.comps[j]));
                            if (!hit) { continue; }
                            cand = findMatch(hit.events, 'soccer', w.teamId);
                            if (!cand) { continue; }
                            gap = Math.abs((Date.parse(cand.m.date) || 0) - Date.now());
                            if (cand.m.state === 'in') { rank = 0; }
                            else if (cand.m.state === 'post' && gap < 4 * 3600000) { rank = 1; }
                            else if (cand.m.state === 'pre') { rank = 2; }
                            else { rank = 3; }
                            if (rank < bestRank || (rank === bestRank && gap < bestGap)) {
                                best = cand; bestRank = rank; bestGap = gap; usedComp = w.comps[j];
                            }
                        }
                        found = best;
                    } else {
                        hit = espn.cache(sportPath(w));
                        if (hit) { found = findMatch(hit.events, w.sport, w.teamId, w.name); }
                    }
                    if (!found) { watchStatus[w.key] = { line: '', state: '', at: Date.now(), error: '' }; continue; }
                    m = found.m; raw = found.raw;
                    if (usedComp) { m.league = usedComp; }      // for the competition logo
                    // Hard guard: only a match with one of my teams may ever reach the screen.
                    if (m.home.id !== w.teamId && m.away.id !== w.teamId) { continue; }
                    withSummary(sportPath(w, usedComp), raw, m, (function (mm, ww) {
                        return function () {
                            try { analyse(mm, ww); }
                            catch (e) { addLog('sport', 'error', 'analyse: ' + String(e && e.message || e)); }
                        };
                    })(m, w));
                    var w2 = m.state === 'in' ? 20000 : (m.state === 'pre' ? 30000 : 120000);
                    wait = wait ? Math.min(wait, w2) : w2;
                }
                return done(null, wait || 180000);
            }
            var cur = paths[idx++];
            compEvents(cur, function (err, evs) {
                if (err) {
                    errs.push(cur + ': ' + err);
                    addLog('sport', 'error', cur + ': ' + err);
                    // A failed competition gets a short cache so it is retried in 2 min, without
                    // holding back the clubs that were analysed successfully this cycle.
                    espn.cacheFail(cur);
                } else { ok++; }
                step();
            });
        }
        step();
    }
    function pollAf(ws, done) {
        var af = afApi.state();
        var clubs = ws.filter(function (w) { return w.kind === 'club'; }), now = Date.now(), i;
        if (!clubs.length) { return done(null, 180000); }
        if (af.live) {
            return afGet('/fixtures?live=all', function (err, list) {
                if (err) { return done(err, 0); }
                var any = false;
                var pending = 0;
                for (i = 0; i < clubs.length; i++) {
                    var f = null, j;
                    for (j = 0; j < (list || []).length && !f; j++) {
                        if (String(list[j].teams.home.id) === clubs[i].teamId || String(list[j].teams.away.id) === clubs[i].teamId) { f = list[j]; }
                    }
                    if (f) {
                        any = true;
                        analyse(afNorm(f), clubs[i]);
                    } else {
                        // Match not in live list: check if we were tracking it and it was live.
                        // If so, fetch the fixture directly to see if it ended (FT/AET/PEN/etc.).
                        var w = clubs[i];
                        var lastKey = null, lastMatch = null;
                        for (var lk in last) {
                            if (last.hasOwnProperty(lk) && lk.indexOf(w.key + '|') === 0) {
                                lastKey = lk;
                                lastMatch = last[lk];
                                break;
                            }
                        }
                        if (lastMatch && lastMatch.state === 'in') {
                            // Extract fixture id from lastKey (format: "club:2250|af-12345")
                            var fixtureId = lastKey.split('|')[1];
                            if (fixtureId && fixtureId.indexOf('af-') === 0) {
                                var numId = fixtureId.slice(3);
                                pending++;
                                afGet('/fixtures?id=' + numId, (function (ww) {
                                    return function (err, flist) {
                                        pending--;
                                        if (!err && flist && flist[0]) {
                                            var mm = afNorm(flist[0]);
                                            if (mm.state === 'post') {
                                                analyse(mm, ww);
                                            }
                                        }
                                        // Always clear watch status for missing match
                                        watchStatus[ww.key] = { line: '', state: '', at: now, error: '' };
                                        if (pending === 0) {
                                            af.live = any;
                                            done(null, any ? 100000 : 120000);
                                        }
                                    };
                                })(w));
                                continue; // wait for async fetch
                            }
                        }
                        watchStatus[w.key] = { line: '', state: '', at: now, error: '' };
                    }
                }
                if (pending === 0) {
                    af.live = any;
                    done(null, any ? 100000 : 120000);
                }
            });
        }
        // Nothing live: ask each club for its next fixture, at most once every two hours per club.
        var idx = 0, wait = 7200000;
        function step() {
            if (idx >= clubs.length) { return done(null, wait); }
            var cl = clubs[idx++];
            if (af.nextKick[cl.key] && now < af.nextKick[cl.key] - 300000) {
                wait = Math.min(wait, Math.max(af.nextKick[cl.key] - 300000 - now, 60000));
                return step();
            }
            afGet('/fixtures?team=' + cl.teamId + '&next=1', function (err, list) {
                if (err) { return done(err, 0); }
                var f = list && list[0], mm;
                af.nextKick[cl.key] = f ? new Date(f.fixture.date).getTime() : now + 7200000;
                if (f) {
                    mm = afNorm(f);
                    nextGame[cl.key] = { at: now, game: {
                        key: cl.key, id: mm.id, club: cl.name, comp: cl.league,
                        home: mm.home.name, away: mm.away.name,
                        date: f.fixture.date, dateMs: af.nextKick[cl.key], line: fmtKick(af.nextKick[cl.key], cl.lang)
                    } };
                    if (cfg().football.nextGame.enabled) { warnIfDue(cl, nextGame[cl.key].game, cfg().football.nextGame.minutes); }
                    if (af.nextKick[cl.key] - now < 300000) { af.live = true; }
                }
                wait = Math.min(wait, Math.max(af.nextKick[cl.key] - 300000 - Date.now(), 60000));
                step();
            });
        }
        step();
    }
    function pollSport() {
        var c = cfg(), ws = buildWatches(c);
        status.sport.source = c.football.provider === 'apifootball' ? 'API-Football' : 'ESPN';
        if (!ws.length) {
            status.sport.at = Date.now(); status.sport.error = ''; status.sport.line = ''; status.sport.state = '';
            addLog('sport', 'idle', 'no club or sport selected');
            return schedule('sport', 300000);
        }
        var runner = c.football.provider === 'apifootball' ? pollAf : pollEspn;
        runner(ws, function (err, wait) {
            status.sport.at = Date.now();
            if (err) {
                status.sport.error = String(err); addLog('sport', 'error', String(err));
                return schedule('sport', 120000);
            }
            status.sport.error = '';
            var i, k, best = '';
            for (k in watchStatus) {
                if (watchStatus.hasOwnProperty(k) && watchStatus[k].line && !best) { best = watchStatus[k].line; }
            }
            status.sport.line = best;
            status.sport.state = ws.length + (c.lang === 'pt' ? (ws.length === 1 ? ' acompanhado' : ' acompanhados') : (ws.length === 1 ? ' watch' : ' watches'));
            // The next fixture is fetched at most once an hour per competition (shared cache), so
            // this adds no work to the 20 s live poll and keeps the panel useful between matches.
            checkNext(ws);
            persistHistory(false);
            schedule('sport', wait || 120000);
        });
    }

    function teams(sport, league, provider, cb) {
        var key = provider + '|' + sport + '|' + league, hit = teamsCache[key];
        if (hit && Date.now() - hit.at < 86400000) { return cb(null, hit.list); }
        function store(err, list) {
            if (err) { return cb(err); }
            list.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
            teamsCache[key] = { at: Date.now(), list: list };
            cb(null, list);
        }
        if (provider === 'apifootball') { return afTeams(league, store); }
        espnTeams(sport, league, store);
    }
    // Baselines and dedupe keys live in ctx.config so a restart (or a TV reboot) does not re-announce
    // yesterday's news or lose a goal that happened while the Shard was down.
    function loadHistory() {
        var h = rawCfg().history || {};
        last = h.last && typeof h.last === 'object' ? h.last : {};
        seenEvent = h.seenEvent && typeof h.seenEvent === 'object' ? h.seenEvent : {};
        historyAt = h.at || 0;
        historySnapshot = rawCfg().history ? JSON.parse(JSON.stringify(h)) : null;
    }
    function persistHistory(force) {
        if (!force && Date.now() - historyAt < 60000) { return; }
        var store = rawCfg(), i, lk, ek;
        // Keep it small: 40 match baselines, 300 event keys.
        lk = Object.keys(last);
        if (lk.length > 40) {
            lk.sort(function (a, b) { return (last[b].at || 0) - (last[a].at || 0); });
            for (i = 40; i < lk.length; i++) { delete last[lk[i]]; }
        }
        ek = Object.keys(seenEvent);
        if (ek.length > 300) {
            ek.sort(function (a, b) { return seenEvent[b] - seenEvent[a]; });
            for (i = 300; i < ek.length; i++) { delete seenEvent[ek[i]]; }
        }
        var newHistory = { last: last, seenEvent: seenEvent, at: historyAt };
        if (!sameValue(historySnapshot, newHistory)) {
            historyAt = Date.now();
            newHistory.at = historyAt;
            store.history = newHistory;
            historySnapshot = JSON.parse(JSON.stringify(newHistory));
            try { ctx.config.set(store); }
            catch (e) { addLog('sport', 'error', 'persist history: ' + String(e && e.message || e)); }
        }
    }
    function resetSport() {
        last = {}; watchStatus = {}; seenEvent = {}; nextGame = {};
        espn.reset(); afApi.reset();
    }
    // Called before anything is shown: a watch that has not been read for an hour (source down)
    // is no longer shown on the panel or the dashboard.
    function expireLines() {
        var now = Date.now();
        Object.keys(watchStatus).forEach(function (k) {
            var w = watchStatus[k];
            if (w.line && now - w.at > STALE_MS) {
                if (status.sport.line === w.line) { status.sport.line = ''; }
                w.line = ''; w.state = '';
            }
        });
    }

    // ---- painel helper --------------------------------------------------------------------------------------------------------
    function buildPainel(c, coreSounds, coreModes) {
        var t = TXT[c.lang];
        var assuntos = [];
        for (var i = 0; i < c.football.clubs.length; i++) {
            var cl = c.football.clubs[i];
            var tipos = [];
            var alerts = cl.alerts || c.football.alerts;
            for (var j = 0; j < ALERT_TYPES.length; j++) {
                var kind = ALERT_TYPES[j];
                var ligado = false;
                if (kind === 'against') {
                    ligado = !!alerts.goal;   // opponent goals follow the goal switch
                } else if (kind === 'cardY' || kind === 'cardR') {
                    ligado = !!alerts.card;
                } else if (kind === 'var') {
                    ligado = !!alerts.varNo;
                } else {
                    ligado = !!alerts[kind];
                }
                tipos.push({
                        categoria: eventCategory(kind, cl.id),
                        nome: KIND_TO_PT[kind] || kind,
                        teste: TEST_KINDS[kind] ? kind : 'goal',
                        ligado: ligado
                });
            }
            // reminder is global per club (nextGame), not in alerts
            tipos.push({
                    categoria: 'reminder-' + cl.id,
                    nome: KIND_TO_PT.reminder,
                    teste: 'next',
                    ligado: !!c.football.nextGame.enabled
            });
            assuntos.push({
                id: 'clube-' + cl.id,
                nome: cl.name,
                imagem: logoFor('club', c.football.provider, 'soccer', cl.id),
                tipos: tipos
            });
        }
        var definicoes = [];
        // lang
        var langField = CONFIG_FIELDS.lang;
        definicoes.push({ id: 'lang', nome: 'Idioma', tipo: langField.tipo, valores: langField.valores, valor: c.lang });
        // football.provider
        var provField = CONFIG_FIELDS['football.provider'];
        definicoes.push({ id: 'football.provider', nome: 'Fonte', tipo: provField.tipo, valores: provField.valores, valor: c.football.provider });
        // football.goalSeconds
        var gsField = CONFIG_FIELDS['football.goalSeconds'];
        definicoes.push({ id: 'football.goalSeconds', nome: 'Dura\u00E7\u00E3o do golo', tipo: gsField.tipo, valores: gsField.valores, valor: c.football.goalSeconds });
        // football.goalLayout
        var glField = CONFIG_FIELDS['football.goalLayout'];
        definicoes.push({ id: 'football.goalLayout', nome: 'Desenho do golo', tipo: glField.tipo, valores: glField.valores, valor: c.football.goalLayout });
        // football.sound (dynamic from core)
        var soundField = CONFIG_FIELDS['football.sound'];
        var soundVals = [['', 'Predefinido (' + DEFAULT_SOUND + ')']].concat(coreSounds.map(function (s) { return [s, s]; }));
        definicoes.push({ id: 'football.sound', nome: 'Som', tipo: 'escolha', valores: soundVals, valor: c.football.sound || '' });
        // football.mode (dynamic from core)
        var modeField = CONFIG_FIELDS['football.mode'];
        var modeVals = [['', 'Predefinido']].concat(coreModes.map(function (m) { return [m, m]; }));
        definicoes.push({ id: 'football.mode', nome: 'Forma', tipo: 'escolha', valores: modeVals, valor: c.football.mode || '' });
        // football.volume
        var volField = CONFIG_FIELDS['football.volume'];
        definicoes.push({ id: 'football.volume', nome: 'Volume', tipo: volField.tipo, valores: volField.valores, valor: c.football.volume });
        // football.nextGame.enabled
        var ngEnField = CONFIG_FIELDS['football.nextGame.enabled'];
        definicoes.push({ id: 'football.nextGame.enabled', nome: 'Aviso pr\u00F3ximo jogo', tipo: ngEnField.tipo, valores: [[true, 'Sim'], [false, 'N\u00E3o']], valor: c.football.nextGame.enabled });
        // football.nextGame.minutes
        var ngMinField = CONFIG_FIELDS['football.nextGame.minutes'];
        definicoes.push({ id: 'football.nextGame.minutes', nome: 'Minutos antes', tipo: ngMinField.tipo, valores: ngMinField.valores, valor: c.football.nextGame.minutes });
        // avancado
        var avancado = '/plugins/match-alerts/ui.html';
        return { assuntos: assuntos, definicoes: definicoes, avancado: avancado };
    }

    return {
        start: function () {
            core.start();
            loadHistory();
            loadNextHints();
            // Restore the ids already warned before a restart/TV reboot.
            var saved = rawCfg().nextNotified || {}, wk;
            for (wk in saved) { if (saved.hasOwnProperty(wk)) { nextWarned[wk] = true; } }
            kick('sport', 3000);
        },
        stop: function () {
            core.stop();
            persistHistory(true);
            resetSport();
        },
        status: function () {
            expireLines();
            var s = status.sport, ph = core.health(), hk = Object.keys(ph), hs = [], i, h;
            for (i = 0; i < hk.length; i++) {
                h = ph[hk[i]];
                hs.push(hk[i] + ':' + (h.fails ? ('fail/' + h.fails) : 'ok'));
            }
            return {
                sport: s.line || null, error: s.error || null, health: hs.length ? hs.join(' ') : null
            };
        },
        // One card in the launcher's Control center (Vetro 0.7+): quick "Check now" actions
        // plus the current status lines. No extra permissions, no drawing on the TV.
        card: function () {
            var c = cfg(), next = nextList()[0], rows = [
                { id: 'check-sport', label: c.lang === 'pt' ? 'Verificar desporto' : 'Check sport', value: status.sport.line || (c.lang === 'pt' ? 'parado' : 'idle') }
            ];
            if (next) { rows.push({ id: 'next-game', label: c.lang === 'pt' ? 'Proximo jogo' : 'Next match', value: next.home + ' - ' + next.away + ' ' + next.line }); }
            return { rows: rows.slice(0, 7), note: c.lang === 'pt' ? 'Acoes rapidas' : 'Quick actions', choosable: true };
        },
        cardSelect: function (rowId) {
            if (!core.isRunning()) { return { ok: false, note: 'offline' }; }
            var names = { 'check-sport': 'sport' };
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
                sendJson(res, 200, { config: stateCfg(), status: status, watches: watchStatus, next: nextList(),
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
                    status: status, watches: watchStatus, next: nextList(),
                    civ: [], last: publicLast(),
                    notify: { queued: core.queued(), sentMinute: core.sentMinute() }, health: core.health(),
                    log: core.log().slice(0, 10)
                });
                return true;
            }
            // Painel endpoint (GET /api/painel): no keys/tokens, describes assuntos, definicoes, avancado.
            if (sub === 'painel' && req.method === 'GET') {
                var c = cfg();
                var painel = buildPainel(c, core.sounds(), core.modes());
                sendPublicJson(res, 200, painel);
                return true;
            }
            if (sub === 'teams' && (req.method === 'GET' || req.method === 'POST')) {
                var p = {}, parts = qs.split('&'), i, kv;
                for (i = 0; i < parts.length; i++) {
                    kv = parts[i].split('=');
                    if (kv[0]) { p[dec(kv[0])] = dec(kv[1] || ''); }
                }
                var answer = function () {
                    var sport = p.sport || 'soccer', league = p.league || 'por.1';
                    var prov = p.provider || cfg().football.provider;
                    if (!SPORTS.hasOwnProperty(sport)) { sendJson(res, 400, { error: 'unknown sport' }); return; }
                    teams(sport, league, prov, function (err, list) {
                        sendJson(res, err ? 502 : 200, err ? { error: String(err) } : { teams: list });
                    });
                };
                // POST keeps the arguments out of the URL: the Vetro frame does not always forward
                // the query string to the Shard.
                if (req.method === 'POST') {
                    readBody(req, function (raw) {
                        var b = {}; try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
                        if (b.sport) { p.sport = String(b.sport); }
                        if (b.league) { p.league = String(b.league); }
                        if (b.provider) { p.provider = String(b.provider); }
                        answer();
                    });
                } else { answer(); }
                return true;
            }
            if (sub === 'poll' && req.method === 'POST') {
                readBody(req, function (raw) {
                    var b = {}; try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
                    if (b.module === 'sport') { poll(b.module, !!b.manual); }
                    else { poll('all'); }
                    sendJson(res, 200, { ok: true });
                });
                return true;
            }
            if (sub === 'keycheck' && req.method === 'POST') {
                afGet('/status', function (err, d) {
                    if (err) { return sendJson(res, 502, { error: String(err) }); }
                    var r = d && d.response || {}, q = r.requests || {}, s2 = r.subscription || {};
                    var limit = parseInt(q.limit_day, 10) || 0, used = parseInt(q.current, 10) || 0;
                    sendJson(res, 200, { ok: true, plan: s2.plan || '', limit: limit, used: used, remaining: Math.max(0, limit - used) });
                });
                return true;
            }
            if (sub === 'config' && req.method === 'GET') {
                sendJson(res, 200, { config: exportCfg(), defaults: defaultCfg() });
                return true;
            }
            if (sub === 'config' && req.method === 'POST') {
                readBody(req, function (raw) {
                    var b = {}, store = rawCfg(), c = cfg();
                    var rawBefore = JSON.parse(JSON.stringify(store));
                    var before = {
                        clubs: JSON.stringify(c.football.clubs), prov: c.football.provider
                    };
                    try { b = JSON.parse(raw); } catch (e) { return sendJson(res, 400, { error: 'invalid JSON' }); }
                    if (!b || typeof b !== 'object' || Array.isArray(b)) { return sendJson(res, 400, { error: 'expected an object' }); }
                    // Wrong types must be refused instead of silently clamped to a default.
                    var numeric = [
                        ['football', 'goalSeconds'], ['football', 'volume']
                    ];
                    for (var np = 0; np < numeric.length; np++) {
                        var node = b, ni;
                        for (ni = 0; ni < numeric[np].length && node; ni++) { node = node[numeric[np][ni]]; }
                        if (node !== undefined && typeof node !== 'number') {
                            return sendJson(res, 400, { error: 'expected a number: ' + numeric[np].join('.') });
                        }
                    }
                    var f = b.football || {}, mo = b.modules || {}, sv = b.sim || {};
                    if (b.lang === 'en' || b.lang === 'pt') { c.lang = b.lang; }
                    Object.keys(c.modules).forEach(function (k) { if (typeof mo[k] === 'boolean') { c.modules[k] = mo[k]; } });

                    if (f.provider !== undefined) {
                        if (!PROVIDERS.hasOwnProperty(f.provider)) { return sendJson(res, 400, { error: 'unknown provider' }); }
                        c.football.provider = f.provider;
                    }
                    if (f.clubs !== undefined) {
                        if (!Array.isArray(f.clubs)) { return sendJson(res, 400, { error: 'clubs must be a list' }); }
                        if (f.clubs.length > MAX_CLUBS) { return sendJson(res, 400, { error: 'too many clubs' }); }
                        var i, cl, list = [];
                        for (i = 0; i < f.clubs.length; i++) {
                            cl = normClub(f.clubs[i], c.lang);
                            if (!cl) { return sendJson(res, 400, { error: 'bad club' }); }
                            // A club being added now, with no per-club alerts of its own, starts
                            // with goals only. Clubs already saved keep their alerts exactly as
                            // they are (explicit switches included); normClub validation is unchanged.
                            if (!cl.alerts && !byId(c.football.clubs, cl.id)) {
                                cl.alerts = {};
                                Object.keys(DEFAULTS.football.alerts).forEach(function (k) { cl.alerts[k] = (k === 'goal'); });
                            }
                            if (!byId(list, cl.id)) { list.push(cl); }
                        }
                        c.football.clubs = list;
                    }
                    if (f.alerts && typeof f.alerts === 'object') {
                        Object.keys(c.football.alerts).forEach(function (k) { if (typeof f.alerts[k] === 'boolean') { c.football.alerts[k] = f.alerts[k]; } });
                    }
                    if (f.goalSeconds !== undefined) { c.football.goalSeconds = clamp(f.goalSeconds, 0, 60, c.football.goalSeconds); }
                    if (f.goalLayout !== undefined) {
                        if (GOAL_LAYOUTS.indexOf(f.goalLayout) < 0) { return sendJson(res, 400, { error: 'unknown goal layout' }); }
                        c.football.goalLayout = f.goalLayout;
                    }
                    if (f.layouts !== undefined) {
                        var lk = f.layouts && typeof f.layouts === 'object' ? Object.keys(f.layouts) : [];
                        if (!f.layouts || typeof f.layouts !== 'object' || lk.some(function (k) { return !SCENE_KINDS[k] || GOAL_LAYOUTS.indexOf(f.layouts[k]) < 0; })) { return sendJson(res, 400, { error: 'unknown layout' }); }
                        c.football.layouts = c.football.layouts || {};
                        lk.forEach(function (k) { c.football.layouts[k] = f.layouts[k]; });
                    }
                    if (f.sound !== undefined) { c.football.sound = normSound(f.sound); }
                    if (f.mode !== undefined) { c.football.mode = normMode(f.mode, c.football.mode); }
                    if (f.volume !== undefined) { c.football.volume = clamp(f.volume, 0, 100, c.football.volume); }
                    if (f.nextGame && typeof f.nextGame === 'object') {
                        if (typeof f.nextGame.enabled === 'boolean') { c.football.nextGame.enabled = f.nextGame.enabled; }
                        if (f.nextGame.minutes !== undefined) {
                            c.football.nextGame.minutes = clamp(f.nextGame.minutes, 0, 120, c.football.nextGame.minutes);
                        }
                    }

                    if (sv.clubs !== undefined) {
                        if (!Array.isArray(sv.clubs)) { return sendJson(res, 400, { error: 'clubs must be a list' }); }
                        if (sv.clubs.length > 10) { return sendJson(res, 400, { error: 'too many test clubs' }); }
                        var scl = [], sn, si;
                        for (si = 0; si < sv.clubs.length; si++) {
                            sn = normSimClub(sv.clubs[si]);
                            if (!sn) { return sendJson(res, 400, { error: 'bad test club' }); }
                            scl.push(sn);
                        }
                        c.sim.clubs = scl;
                    }

                    if (b.apiKey !== undefined) {
                        var key = String(b.apiKey).trim();
                        if (key && !/^[A-Za-z0-9_-]{8,80}$/.test(key)) { return sendJson(res, 400, { error: 'that does not look like an API key' }); }
                        store.keys = store.keys || {};
                        if (key) { store.keys.apifootball = key; } else { delete store.keys.apifootball; }
                    }
                    store.lang = c.lang; store.modules = c.modules;
                    store.football = c.football; store.sim = c.sim;
                    delete store.others;                      // other sports were removed: football only
                    delete store.sport;                       // migrated into football
                    ctx.config.set(store);
                    // Only restart what actually changed: saving anything used to reset the news
                    // baseline and re-poll every module, repeating the same banner.
                    var sportReset = before.clubs !== JSON.stringify(c.football.clubs) || before.prov !== c.football.provider;
                    if (sportReset) { resetSport(); }
                    sendJson(res, 200, { config: publicCfg() });
                    if (sportReset || (!rawBefore.modules || !rawBefore.modules.sport) && c.modules.sport) { kick('sport', 1000); }
                });
                return true;
            }
            // Goal simulation buttons: same notify path as real goals, but silent and without
            // touching the clubs the Shard actually follows.
            if (sub === 'test-club' && req.method === 'POST') {
                readBody(req, function (raw) {
                    var b = {}, c = cfg();
                    try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
                    var cl = byId(c.sim.clubs, String(b.id || ''));
                    if (!cl) { return sendJson(res, 400, { error: 'unknown test club' }); }
                    var title = 'Golo! ' + cl.name, msg = cl.msg || ('Golo do ' + cl.name);
                    banner(title, msg, cl.level, '', 8, {
                        category: 'goal-' + cl.id, sound: c.football.sound || DEFAULT_SOUND, mode: c.football.mode, theme: 'sport', image: cl.logo, highlight: 'image', group: false
                    });
                    addLog('test', 'goalSim', title + ' - ' + msg);
                    sendJson(res, 200, { ok: true, title: title, message: msg });
                });
                return true;
            }
            if (sub === 'test' && req.method === 'POST') {
                readBody(req, function (raw) {
                    var b = {}, c = cfg(), t = TXT[c.lang];
                    try { b = JSON.parse(raw) || {}; } catch (e) { b = {}; }
                    var kind = b.kind || 'goal';
                    var club = byId(c.football.clubs, String(b.club || '')) || c.football.clubs[0];
                    if (kind === 'next') {
                        // Test the kick-off warning without consuming the real one (nextWarned untouched).
                        var ng = nextList()[0];
                        var title = TITLE_PRE;
                        var msg = ng ? (ng.home + ' \u00D7 ' + ng.away + ' \u00B7 ' + ng.line) :
                            (t.team + ' \u00D7 ' + t.test + ' \u00B7 ' + t.today + ' 20:30');
                        banner(title, msg, 'info', E.whistle, c.football.goalSeconds,
                            { category: 'reminder-' + (club ? club.id : ''), sound: c.football.sound || DEFAULT_SOUND, group: false, mode: c.football.mode,
                              image: logoFor('club', c.football.provider, 'soccer', club ? club.id : ''),
                              volume: c.football.volume });
                        addLog('test', 'next', msg);
                        sendJson(res, 200, { ok: true });
                        return;
                    }
                    // The opponent of the test match is another followed club, so that there are two real crests.
                    var rival = c.football.clubs.filter(function (x) { return !club || x.id !== club.id; })[0];
                    var w = {
                        provider: c.football.provider, sport: 'soccer',
                        key: 'test', kind: 'club', name: club ? club.name : t.team, teamId: club ? club.id : '0',
                        alerts: club && club.alerts ? club.alerts : c.football.alerts,
                        goalSeconds: c.football.goalSeconds,
                        sound: c.football.sound,
                        mode: c.football.mode, lang: c.lang, volume: c.football.volume,
                        goalLayout: c.football.goalLayout,
                        layouts: c.football.layouts,
                        logo: logoFor('club', c.football.provider, 'soccer', club ? club.id : '')
                    };
                    var known = { goal: 1, against: 1, cardY: 1, cardR: 1, sub: 1, var: 1, penalty: 1, penMiss: 1, start: 1, half: 1, end: 1 };
                    if (kind === 'card') { kind = 'cardY'; }
                    var line = status.sport.line || (w.name + ' 1-0 ' + t.test);
                    var m = {
                        id: 'test', state: 'in', desc: t.test, clock: "22'",
                        league: club ? club.league : 'por.1',
                        home: { name: w.name, short: w.name, score: 1, id: w.teamId, color: '' },
                        away: { name: rival ? rival.name : t.test, short: rival ? rival.name : t.test, score: 0, id: rival ? rival.id : '0', color: '' }
                    };
                    announce(known[kind] ? kind : 'goal', w, m, { player: t.test, minute: "22'", detail: t.test,
                        team: kind === 'against' ? m.away.short : t.test, side: kind === 'against' ? 'away' : 'home' });
                    addLog('test', kind, line);
                    sendJson(res, 200, { ok: true });
                });
                return true;
            }
            return false;
        }
    };
};

module.exports.matchView = matchView;   // pure, used by the layouts and by the tests
module.exports.eventGroup = eventGroup;
module.exports.eventSceneKey = eventSceneKey;
module.exports.eventReplaceKey = eventReplaceKey;
module.exports.eventCategory = eventCategory;