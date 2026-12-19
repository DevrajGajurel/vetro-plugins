'use strict';
// ESPN public scoreboard: teams, matches, summaries, next-fixture scan and normalization.
// Plain ES5 (the TV runs Node 4.4). No network or notification code lives here: the Shard injects
// getJson/clean/addLog/fmtKick and owns the local HTTP client and the notify path.
module.exports = function (env) {
    var getJson = env.getJson, clean = env.clean, addLog = env.addLog;
    var fmtKick = env.fmtKick;
    var compCache = {};            // "soccer/por.1" -> { at, nextAt, events }
    var sumCache = {};             // event id -> { at, events } (summary: scorer, cards, subs)
    var sumPending = {}, sumWait = {}; // one in-flight summary per match, shared by all my clubs in it
    var dayCache = {};             // "soccer/<comp>|YYYYMMDD" -> { at, events }, shared by every club
    var nextHint = {};             // watch key -> { date: YYYYMMDD } of the last found fixture

    function espnSide(c) {
        var t = c.team || c.athlete || {};
        return {
            id: String(t.id || c.id || ''),
            name: String(t.displayName || t.fullName || t.name || ''),
            short: String(t.shortDisplayName || t.shortName || t.name || t.displayName || ''),
            score: parseInt(c.score, 10) || 0,
            color: String(t.color || ''), alt: String(t.alternateColor || '')
        };
    }
    function espnEvent(d) {
        var typ = (d.type && d.type.text) || '', tl = typ.toLowerCase();
        var kind = '';
        if (d.scoringPlay || /goal|penalty - scored|own goal/.test(tl)) { kind = 'goal'; }
        // ESPN reports a saved/missed penalty as "Penalty - Saved" with scoringPlay=false, so it
        // used to be dropped entirely: no goal and no banner. Announce it as its own event.
        else if (/penalty/.test(tl)) { kind = /award/.test(tl) ? 'penalty' : 'penMiss'; }
        else if (/yellow card/.test(tl)) { kind = 'cardY'; }
        else if (/red card/.test(tl)) { kind = 'cardR'; }
        else if (/substitution/.test(tl)) { kind = 'sub'; }
        else { return null; }
        var parts = d.participants || [], i, p = null, q = null, role;
        // ESPN key events mark the scorer/assist explicitly in some feeds and only order them in
        // others. Prefer the explicit role, then the first athlete involved, then the first player.
        for (i = 0; i < parts.length; i++) {
            role = String(parts[i].type || '');
            if (!p && /scor|goal/i.test(role)) { p = parts[i].athlete || parts[i]; }
            else if (!q && /assist/i.test(role)) { q = parts[i].athlete || parts[i]; }
        }
        if (!p) { p = (d.athletesInvolved && d.athletesInvolved[0]) || (parts[0] && parts[0].athlete) || null; }
        if (!q) { q = (parts[1] && parts[1].athlete) || null; }
        p = p || {}; q = q || {};
        var player = String(p.displayName || p.fullName || p.shortName || '');
        if (!player && kind === 'goal') {
            // Last resort: the scorer is named in the event text but has no athlete object.
            var txt = String(d.text || typ);
            var g1 = /(?:scored\s+by|goal\s+by|golo\s+de)\s+([A-Za-z\u00C0-\u024F][^,.!?]+)/i.exec(txt);
            var g2 = /^([A-Za-z\u00C0-\u024F][^,.!?]+?)\s+(?:scores?|goals?|marca)/i.exec(txt);
            player = g1 ? clean(g1[1], 40) : (g2 ? clean(g2[1], 40) : '');
        }
        return {
            kind: kind, teamId: String((d.team && d.team.id) || ''),
            pen: kind === 'goal' && /penalty/.test(tl),
            minute: (d.clock && d.clock.displayValue) || '',
            player: player,
            detail: String(q.displayName || q.fullName || q.shortName || ''),
            text: String(d.text || typ),
            at: String(d.wallclock || '')          // when it happened (summary key events only)
        };
    }
    function espnEvents(items) {
        var out = [], i, ev;
        for (i = 0; i < items.length; i++) { ev = espnEvent(items[i]); if (ev) { out.push(ev); } }
        return out;
    }
    function espnNorm(e) {
        var comp = (e.competitions && e.competitions[0]) || {}, cs = comp.competitors || [], i;
        var home = null, away = null, st = (e.status && e.status.type) || {};
        for (i = 0; i < cs.length; i++) {
            if (cs[i].homeAway === 'home') { home = espnSide(cs[i]); }
            else { away = espnSide(cs[i]); }
        }
        if (!home || !away) { return null; }
        return {
            id: 'espn-' + e.id, state: st.state || '', desc: st.description || '',
            clock: (e.status && e.status.displayClock) || '', date: e.date,
            home: home, away: away, events: espnEvents(comp.details || []),
            competition: comp.name || ''
        };
    }
    function espnTeams(sport, league, cb) {
        var p = 'soccer/' + league;
        getJson('site.api.espn.com', '/apis/site/v2/sports/' + p + '/teams', {}, function (err, d) {
            if (err) { return cb(err); }
            var list = [];
            try {
                d.sports[0].leagues[0].teams.forEach(function (t) {
                    var side = espnSide({ team: t.team || t, score: 0 });
                    if (side.id && side.name) { list.push({ id: side.id, name: side.name }); }
                });
            } catch (e) { return cb('unexpected answer'); }
            cb(null, list);
        });
    }
    // One scoreboard per competition, cached: 20 s while a match is live or about to start (within
    // 30 min), 2 min otherwise and 5 min when it is empty. Five competitions = five fetches, not one
    // per club; two picks of the same sport share that one fetch but keep their own baselines.
    function compEvents(sportPath, cb) {
        var hit = compCache[sportPath];
        if (hit && Date.now() < hit.nextAt) { return cb(null, hit.events); }
        getJson('site.api.espn.com', '/apis/site/v2/sports/' + sportPath + '/scoreboard', {}, function (err, data) {
            if (err) { return cb(err); }
            var evs = (data && data.events) || [], live = false, soon = false, i, st, kick;
            for (i = 0; i < evs.length; i++) {
                st = (evs[i].status || {}).type || {};
                if (st.state === 'in') { live = true; }
                if (st.state === 'pre') {
                    kick = new Date(evs[i].date).getTime();
                    if (kick - Date.now() < 1800000) { soon = true; }
                }
            }
            var ttl = (live || soon) ? 20000 : (evs.length ? 120000 : 300000);
            compCache[sportPath] = { at: Date.now(), events: evs, nextAt: Date.now() + ttl };
            cb(null, evs);
        });
    }
    function findMatch(evs, sport, teamId, name) {
        var i, j, m;
        for (i = 0; i < evs.length; i++) {
            var cs = ((evs[i].competitions || [])[0] || {}).competitors || [];
            for (j = 0; j < cs.length; j++) {
                if (espnSide(cs[j]).id === teamId) {
                    m = espnNorm(evs[i]);
                    if (m) { return { m: m, raw: evs[i] }; }
                }
            }
        }
        return null;
    }
    // The summary adds scorer, substitutions and team statistics. It is kept after the final whistle too: going back
    // to the scoreboard details at "post" made the last goal look new and repeat.
    function withSummary(sportPath, raw, m, cb) {
        if (m.state === 'pre' || sportPath.indexOf('soccer') !== 0) { return cb(); }
        var id = raw.id, hit = sumCache[id], ttl = m.state === 'post' ? 600000 : 60000;
        // The scoreboard is ahead of the cached summary (a goal with no scorer yet): ask again sooner.
        if (hit && m.state === 'in') {
            var told = 0, g;
            for (g = 0; g < hit.events.length; g++) { if (hit.events[g].kind === 'goal' && hit.events[g].player) { told++; } }
            if (told < m.home.score + m.away.score) { ttl = 15000; }
        }
        if (hit && Date.now() - hit.at < ttl) {
            m.events = hit.events;
            if (hit.stats) { m.stats = hit.stats; }
            return cb();
        }
        function finish() {
            if (sumCache[id]) {
                m.events = sumCache[id].events;
                if (sumCache[id].stats) { m.stats = sumCache[id].stats; }
            }
            cb();
        }
        // Two of my clubs in the same match used to fire two identical summary requests before
        // either filled the cache. Queue the second caller and give it the same result.
        if (sumPending[id]) {
            sumWait[id] = sumWait[id] || [];
            sumWait[id].push(finish);
            return;
        }
        sumPending[id] = true;
        getJson('site.api.espn.com', '/apis/site/v2/sports/' + sportPath + '/summary?event=' + id, {}, function (e2, sum) {
            if (!e2 && sum && sum.keyEvents) {
                if (Object.keys(sumCache).length > 60) { sumCache = {}; }
                var stats = extractStats(sum);
                sumCache[id] = { at: Date.now(), events: espnEvents(sum.keyEvents), stats: stats };
            } else if (hit) { sumCache[id] = hit; }
            delete sumPending[id];
            var q = sumWait[id] || [], i;
            delete sumWait[id];
            for (i = 0; i < q.length; i++) { q[i](); }
            finish();
        });
    }
    // Extract team statistics from ESPN summary response.
    // Expected structure: sum.boxscore.teams[i].statistics[] with name/displayName and value.
    function extractStats(sum) {
        var out = { home: {}, away: {} };
        try {
            var box = sum.boxscore;
            if (!box || !box.teams) { return out; }
            for (var i = 0; i < box.teams.length; i++) {
                var t = box.teams[i];
                var side = (t.homeAway === 'home' || t.homeAway === 'Home') ? 'home' : 'away';
                var stats = t.statistics || t.stats || [];
                for (var j = 0; j < stats.length; j++) {
                    var st = stats[j];
                    var name = st.name, val = st.displayValue !== undefined ? st.displayValue : st.value;
                    // The ESPN names, exactly: "blockedShots" or "shotPct" must not pass for the shots.
                    if (name === 'totalShots') { out[side].shots = String(val); }
                    else if (name === 'foulsCommitted') { out[side].fouls = String(val); }
                    else if (name === 'possessionPct') { out[side].possession = String(Math.round(parseFloat(val))); }
                }
            }
        } catch (e) {
            // Ignore parsing errors, return empty stats
        }
        return out;
    }

    // ---- next fixture: day-by-day scoreboard scan, shared by every club of a competition ---------
    function ymd(d) {
        return String(d.getFullYear()) + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    }
    function dayEvents(path, day, cb) {
        var key = path + '|' + ymd(day), hit = dayCache[key];
        if (hit && Date.now() - hit.at < 3600000) { return cb(null, hit.events); }
        getJson('site.api.espn.com', '/apis/site/v2/sports/' + path + '/scoreboard?dates=' + ymd(day), {}, function (err, data) {
            if (err) { return cb(err); }
            var evs = (data && data.events) || [];
            dayCache[key] = { at: Date.now(), events: evs };
            if (Object.keys(dayCache).length > 80) {
                Object.keys(dayCache).forEach(function (k) {
                    if (Date.now() - dayCache[k].at > 7200000) { delete dayCache[k]; }
                });
            }
            cb(null, evs);
        });
    }
    function dateFromYmd(s) {
        var m = /^(\d{4})(\d{2})(\d{2})$/.exec(String(s || ''));
        return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
    }
    // The ESPN scoreboard accepts one date at a time (a date range returns 400). Scan day by day,
    // but start at the day of the last found fixture: normally fixtures do not move earlier, so
    // following 5 competitions costs one request instead of 5 x 5.
    function scanNext(w, cb) {
        var now = Date.now(), day = new Date(), hd, diff;
        day.setHours(0, 0, 0, 0);
        var hint = nextHint[w.key], dnum = 0, found = null;
        if (hint && (hd = dateFromYmd(hint.date))) {
            diff = Math.round((hd.getTime() - day.getTime()) / 86400000);
            if (diff >= 0 && diff <= 7) { dnum = diff; }
        }
        function nextDay() {
            if (found || dnum > 7) { return cb(found); }
            var d = new Date(day.getTime() + dnum * 86400000), comps = w.comps, ci = 0;
            function nextComp() {
                if (ci >= comps.length) { dnum++; return nextDay(); }
                var path = 'soccer/' + comps[ci++];
                // Today's scoreboard is already in compCache from the normal poll: reuse it.
                if (dnum === 0) {
                    var hit0 = compCache[path];
                    if (hit0 && Date.now() - hit0.at < 120000) { return use(hit0.events, nextComp); }
                }
                dayEvents(path, d, function (err, evs) { use(err ? [] : evs, nextComp); });
            }
            function use(evs, next) {
                var i, j, cs, m, t, comp = comps[ci - 1];
                for (i = 0; i < evs.length; i++) {
                    if (((evs[i].status || {}).type || {}).state !== 'pre') { continue; }
                    t = new Date(evs[i].date).getTime();
                    if (!(t > now - 1800000)) { continue; }
                    cs = ((evs[i].competitions || [])[0] || {}).competitors || [];
                    for (j = 0; j < cs.length; j++) {
                        if (espnSide(cs[j]).id !== w.teamId) { continue; }
                        m = espnNorm(evs[i]);
                        if (!m) { break; }
                        var g = {
                            key: w.key, id: m.id, club: w.name, comp: comp,
                            home: m.home.name, away: m.away.name,
                            date: evs[i].date, dateMs: t, line: fmtKick(t, w.lang)
                        };
                        if (!found || t < found.dateMs) { found = g; }
                        break;
                    }
                }
                next();
            }
            nextComp();
        }
        nextDay();
    }
    function sportPath(w, comp) {
        return 'soccer/' + comp;
    }
    // Clubs ESPN has no crest for (lower Portuguese leagues, cup rounds): ESPN team id -> badge name at a public image host.
    // Only the addresses are kept, never the pictures; the small size (about 50 KB) is used.
    var CREST_BASE = 'https://r2.thesportsdb.com/images/media/team/badge/';
    var CRESTS = {
    '2543': '6le5bu1580389318', '2724': 'bd9ohv1719887142', '3695': '91hl741593020134', '9810': 'qcg4971626101851', '21595': 'vsgc0v1732658206',
    '21596': 'hj7rvw1659018898', '21597': 'b7jtu71724861721', '21599': 'feb6ku1756940353', '21600': 'ylu6gh1724861536', '21601': 'l1xtoi1732591919',
    '21604': 'pqx77f1678159729', '21606': '1pnga71640272263', '21609': '9ucv1u1732600907', '21611': 'ezi6qi1580389283', '21616': 't3jwzz1690674575',
    '21617': 'v5jhof1640272391', '21618': 'qt3tjv1628850849', '21620': 'fuorcz1756791346', '21622': 'mbze9t1580389164', '21624': 'pkzock1640271920',
    '21626': 'yrywsc1732596140', '21627': '52o7qf1732592355', '21628': '7bdrmi1689642994', '21686': 'opputp1691989554', '21687': 'rh5s4n1724862325',
    '21692': 'thl3ou1732587075', '21693': 'hk9ii51630265203', '21694': '6pg4zq1785386768', '21695': 'wd0e6x1732593860', '21699': 'vkceje1732597996',
    '21700': '6r7ows1697826120', '21701': '46gie81678157648', '21703': 'uzflbz1732589615', '21704': 'n20qot1678157914', '22050': 'oo1lqi1720941451',
    '22051': 'jozmvf1724861466', '22052': 'dxb01n1756792305', '22056': '123ga71732596888', '22063': 'q774oj1732594146', '22066': '02oljp1732597508',
    '22067': 'bcfe3y1732589345', '22068': 'sv86g21759211456', '22392': 'dc0qxl1732600641', '22393': 'k9yb781732595711', '22394': 'jt1hb51732596442',
    '22396': 'blyv0w1732586791', '22397': '3oxd6q1733414297', '22399': 'lz77u61724862002', '22400': 'o4uxf21732771338', '22402': 'v9e9pv1732591272',
    '130232': 'n5ynmz1732587442', '131437': 'lk6s5p1756943914', '131438': '1gllh01757042493', '131439': 'n95rqy1757042985',
    '131442': 'bcf9yk1759209780', '131444': 'mbicwe1732595263', '131445': 'yz8eg51759210523', '132772': 'w4xc8n1732594980',
    '132776': 'l3lkz51759209432', '132831': '0xmhjt1786511904', '132832': 'sjuxc31757043408', '132833': 'iuszrs1786514518',
    '132834': 'hus9dt1732772659', '132835': '1en0001785384683', '132838': 'sckhyn1786516111', '132839': 'ljr3ez1740458478',
    '132842': 'p9m7qt1786515786', '132843': 'q1sstj1740458363', '132846': '5526ra1740457655', '132848': 'fiksyr1786512175',
    '132849': '98o84f1756793150', '132850': 'y10n0t1739551684', '132851': 'av6ukq1786515512', '132852': '2d3vsb1756794670',
    '132853': 's1lnys1756938796', '132854': '5fj2tb1757043612', '132856': 'vk58ga1786512315', '132857': '2rssvm1756939087',
    '132858': 'soti9e1786516457', '132859': '2n0b161737783254', '132860': '9fo5tq1786515184', '132861': 'gfj0ag1732594415',
    '132862': 'd6zdbt1737784094', '132863': '1atj9o1739547322', '132864': 'jzenen1756944367', '132866': 'q7xl3e1733415978',
    '132867': 'jzlksq1732659111', '132868': '1bulw91732593288', '132869': '7zfd0v1737784857', '132894': 'vjx6y01739547761',
    '133190': '0oydnq1785386177', '133191': 'blc2eg1756945261', '133192': 'ioilsf1786514837', '133193': 'wecj641724862890',
    '133194': '2jchbk1756795526', '133195': 'siqadu1756789924', '133196': '105w0v1732588919', '133197': 'pfubod1786515926',
    '133198': '57kyth1785365992', '133199': '5w5e521739548410', '133200': 'ibth5c1785383560', '133251': '2thugu1739548179'
    };
    // ESPN serves club crests as PNGs.
    function logoFor(kind, provider, sport, teamId) {
        if (!teamId || !/^\d{1,8}$/.test(String(teamId))) { return ''; }
        if (kind === 'club') {
            if (provider !== 'espn') { return ''; }
            if (CRESTS.hasOwnProperty(String(teamId))) { return CREST_BASE + CRESTS[String(teamId)] + '.png/small'; }
            return 'https://a.espncdn.com/i/teamlogos/soccer/500/' + teamId + '.png';
        }
        return '';
    }

    return {
        espnSide: espnSide, espnEvent: espnEvent, espnEvents: espnEvents,
        espnNorm: espnNorm, espnTeams: espnTeams,
        compEvents: compEvents, findMatch: findMatch, withSummary: withSummary,
        ymd: ymd, dayEvents: dayEvents, scanNext: scanNext,
        sportPath: sportPath, logoFor: logoFor,
        cache: function (path) { return compCache[path]; },
        // A failed competition gets a short cache so it is retried in 2 min without holding back
        // the clubs whose competitions were analysed successfully.
        cacheFail: function (path) { compCache[path] = { at: Date.now(), events: [], nextAt: Date.now() + 120000 }; },
        hints: function () { return nextHint; },
        setHints: function (h) { nextHint = h && typeof h === 'object' ? h : {}; },
        clearHint: function (key) { if (!nextHint[key]) { return false; } delete nextHint[key]; return true; },
        cacheForTest: function (path) { return compCache[path]; },
        reset: function () {
            compCache = {}; sumCache = {}; sumPending = {}; sumWait = {}; dayCache = {}; nextHint = {};
        }
    };
};
