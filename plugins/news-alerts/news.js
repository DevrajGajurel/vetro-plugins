'use strict';
// News module: public RSS feeds (club news was removed).
// Plain ES5. The Shard injects the HTTP client, config, status, scheduler and the one notify path.
var relevance = require('./relevance');
module.exports = function (env) {
    var getUrl = env.getUrl, clean = env.clean, cutWord = env.cutWord, stripTags = env.stripTags, byId = env.byId;
    var FEEDS = env.FEEDS, MAX_FEEDS = env.MAX_FEEDS;
    var TXT = env.TXT, E = env.E;
    var banner = env.banner, addLog = env.addLog, cfg = env.cfg;
    var status = env.status, schedule = env.schedule, persistHistory = env.persistHistory;
    var hasScene = env.hasScene, newsscene = env.newsscene;
    // Second logo slot of a sequence scene (the notify body's image2 field); absent in a test
    // that builds this module without it, which simply cannot sequence two logos (see below).
    var hasImage2 = typeof env.hasImage2 === 'function' ? env.hasImage2 : null;
    // Feed id -> a public logo URL, or '' when the feed has none (see logos.js). Injected by the
    // Shard; a test that builds this module directly without it simply gets no logos.
    var logoUrl = typeof env.logoUrl === 'function' ? env.logoUrl : function () { return ''; };
    var logoRatio = typeof env.logoRatio === 'function' ? env.logoRatio : function () { return 1; };
    var logoPlate = typeof env.logoPlate === 'function' ? env.logoPlate : function () { return false; };
    var newsSeen = {};             // feed id -> last seen item keys (persisted by the Shard)
    var recentBuffer = [];         // { feedId, tokens, at } of recent headlines, for cross-feed confirmation
    var breakingAt = [];           // timestamps of the breaking stories announced in the last hour
    var NEWS_MAX_AGE = 3600000, lineDate = 0;
    // Published at most an hour ago; a headline without a readable date is not recent.
    function ageOf(item) { var at = Date.parse(String(item.date || '')); return at > 0 ? Date.now() - at : Infinity; }
    function recent(item) { return ageOf(item) <= NEWS_MAX_AGE; }

    function rssTag(block, name, max) {
        var re = new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + name + '>', 'i');
        var m = re.exec(block);
        return m ? clean(stripTags(m[1]), max || 180) : '';
    }
    // Temas vistos nos feeds (o <category> do RSS), os mais recentes primeiro. So em memoria.
    var topics = [], MAX_TOPICS = 40;
    function noteTopic(t) {
        var at = topics.indexOf(t);
        if (!t) { return; }
        if (at >= 0) { topics.splice(at, 1); }
        topics.unshift(t);
        if (topics.length > MAX_TOPICS) { topics.length = MAX_TOPICS; }
    }
    function rssItems(xml, max) {
        var blocks = (String(xml || '').match(/<item[\s\S]*?<\/item>/gi) || []), out = [], i, title;
        for (i = 0; i < blocks.length && out.length < max; i++) {
            // The headline is kept long enough for the 200-char message; the dedupe key stays at the
            // old 180 characters, so a restart does not announce the same item again.
            title = rssTag(blocks[i], 'title', 300);
            var topic = rssTag(blocks[i], 'category', 40);
            noteTopic(topic);
            out.push({ key: rssTag(blocks[i], 'link') || clean(title, 180), title: title, date: rssTag(blocks[i], 'pubDate'), topic: topic });
        }
        return out;
    }
    // Selected feeds only: club news was removed (the club headlines are no longer fetched).
    function feedList(c) {
        var out = [], i, f;
        for (i = 0; i < c.news.feeds.length; i++) {
            f = byId(FEEDS, c.news.feeds[i]);
            if (f) { out.push(f); }
        }
        return out.slice(0, MAX_FEEDS);
    }

    // ---- breaking buffer and filter helpers ----------------------------------------------------------
    // Headlines already announced (3 hours): the same story coming back, from any feed, is not told again.
    var told = [];
    function alreadyTold(title) {
        var now = Date.now(), toks = relevance.tokens(title), i;
        told = told.filter(function (t) { return now - t.at <= 10800000; });
        for (i = 0; i < told.length; i++) { if (relevance.similar(toks, told[i].tokens)) { return true; } }
        return false;
    }
    function pruneBuffer(now) {
        var keep = [], i, r;
        for (i = 0; i < recentBuffer.length; i++) {
            r = recentBuffer[i];
            if (now - r.at <= 2400000) { keep.push(r); }   // last 40 minutes
        }
        if (keep.length > 200) { keep = keep.slice(keep.length - 200); }
        recentBuffer = keep;
    }
    function breakingLeft(now) {
        while (breakingAt.length && now - breakingAt[0] > 3600000) { breakingAt.shift(); }
        return Math.max(0, 3 - breakingAt.length);
    }
    // A headline matching an ignore entry is dropped even when a keep entry matches (the ignore
    // list wins); with entries in `keep`, a headline matching none of them is dropped too. An
    // empty `keep` list keeps the old behaviour. A dropped headline is not announced but is
    // still marked seen.
    function isFiltered(item, c) {
        // Um tema escondido pelo utilizador vale mesmo com o filtro de palavras desligado.
        if (item.topic && (c.news.hidden || []).indexOf(item.topic) >= 0) { return true; }
        return c.news.filter !== false && relevance.filtered(item.title, c.news.ignore, c.news.keep);
    }
    function markSeen(feedId, keys) {
        var list = newsSeen[feedId] || [], i;
        for (i = 0; i < keys.length; i++) {
            if (keys[i] && list.indexOf(keys[i]) < 0) { list.push(keys[i]); }
        }
        newsSeen[feedId] = list.slice(-40);
    }

    var NEWS_MAX_PER_POLL = 4, NEWS_MIN_GAP = 1000;
    function sendNews(items, feed, c, budget, cb) {
        var i = 0, sent = 0;
        function step() {
            if (i >= items.length || budget.left <= 0) { return cb(sent); }
            var item = items[i++];
            var delay = Math.max(0, NEWS_MIN_GAP - (Date.now() - budget.lastAt));
            // The scene stays on the screen for `hold` seconds; the next headline must not replace it
            // before that time is over, or the reader only sees the beginning of each one.
            var hold = c.news.seconds > 0 ? c.news.seconds : 10;
            function fire() {
                if (env.isRunning && !env.isRunning()) { return cb(sent); }
                var breaking = !!item.breaking;
                var lvl = breaking ? 'alert' : 'info';
                var msg = cutWord(item.title, 200);
                // The feed's logo, when the Shard knows one and the user kept the switch on (Settings
                // -> news.logo): the scene draws it on the left and the notify body carries it in
                // "image" for the hub to fetch. No logo = today's look, no img and full-width text.
                var logo = c.news.logo === false ? '' : logoUrl(feed.id);
                // Like the weather and the civil protection: a corner scene when the hub offers it and
                // the user did not choose the Samsung banner or the full screen on purpose. The text
                // banner above stays the fallback for an old hub, a refused scene or a failed build.
                var sc = null;
                if (hasScene() && (!c.news.mode || c.news.mode === 'glass' || c.news.mode === 'overlay')) {
                    sc = newsscene.build({ title: item.title, source: feed.name, date: item.date, logo: logo, plate: !!logo && logoPlate(feed.id), logoRatio: logo ? logoRatio(feed.id) : 1, breaking: breaking },
                        { hold: hold, key: feed.id, lang: c.lang, size: c.news.textSize });
                    if (!sc.ok) { addLog('news', 'scene', 'scene not sent: ' + sc.error); sc = null; }
                }
                // The ticker draws "title • message": with the logo on screen the source name is redundant.
                // The plain banner carries the same replace key its scene would use
                // ('news-' + feed.id, cleaned and cut at 24 chars exactly like newsscene.build).
                var newsReplace = 'news-' + (String(feed.id || '').replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 24) || 'news');
                banner(logo && c.news.mode === 'ticker' ? '' : feed.name, msg,lvl, E.news, c.news.seconds,
                    { category: 'news', sound: c.news.sound || '', mode: c.news.mode, volume: c.news.volume, replace: newsReplace,
                        ttl: item.test ? 0 : Math.max(1, (NEWS_MAX_AGE - ageOf(item)) / 1000),
                        // Only sent when the feed has a logo and the switch is on; an empty value
                        // is dropped by the sender, so a feed without a logo (or with the switch
                        // off) keeps exactly the same body and replace key as before.
                        image: logo,
                        scene: sc ? { ok: true, body: sc.body } : null,
                        // An automatic poll keeps the next headline back until this scene has finished
                        // its hold (hold + 1 s). A manual "Check now" shows what it fetched at once.
                        spacing: (sc && !budget.manual) ? (hold + 1) * 1000 : 0,
                        // The publication date of the headline; never in a test. The scene already
                        // shows the age ("h\u00E1 X"), so the hub's own clock is not drawn with it.
                        sourceTime: sc ? 0 : (budget.manual || item.test ? 0 : Date.parse(item.date) || 0) });
                addLog('news', 'news', item.title);
                budget.left--; sent++;
                budget.lastAt = Date.now();
                step();
            }
            if (delay > 0) { setTimeout(fire, delay); } else { fire(); }
        }
        step();
    }
    // news.sequence: 2-3 new headlines of the same poll go out as ONE scene whose frame stays on
    // screen while the logo and text of each headline take turns (newsscene.buildSequence). The
    // plain body of the single notification is the first headline, so a hub that refuses the
    // scene still shows something. Returns cb(0) without sending when the scene cannot be built
    // or carried (over the hub limits, a second logo on a hub without image2): the caller then
    // sends the same headlines one by one, exactly as before this option existed.
    // A hub with "longticker" takes a longer ticker message (limits.tickerMessage) and keeps no-break
    // spaces. An older one cuts at 200 characters and collapses every run of white space (no-break
    // spaces included): there a zero-width space between them keeps the gap. A ticker takes only headlines that fit whole; the rest go in the next
    // ticker of the same source. Only a single headline longer than the limit is shortened.
    function tickerRoom() {
        var long = env.tickerMax ? env.tickerMax() : 0;
        var gap = long ? new Array(9).join('\u00A0') : new Array(8).join('\u00A0\u200B') + '\u00A0';
        return { max: long || 200, sep: gap + '|' + gap };
    }
    function fitsTicker(group, item) {
        var room = tickerRoom(), n = String(item.title).length, i;
        for (i = 0; i < group.length; i++) { n += String(group[i].item.title).length + room.sep.length; }
        return !group.length || n <= room.max;
    }
    // One send never mixes sources, so the logo never changes: the plan is regrouped by feed, in the
    // order each feed first appears (a breaking story keeps its feed in front).
    function bySource(plan) {
        var ids = [], lists = {}, i, id, out = [];
        for (i = 0; i < plan.length; i++) {
            id = String(plan[i].feed.id);
            if (!lists[id]) { lists[id] = []; ids.push(id); }
            lists[id].push(plan[i]);
        }
        for (i = 0; i < ids.length; i++) { out = out.concat(lists[ids[i]]); }
        return out;
    }
    // The ticker has no scene to animate: up to 3 headlines of one source go out as ONE ticker line,
    // separated by "|" with a wide gap, with that source's logo.
    function sendTickerJoin(group, c, budget, cb) {
        if (env.isRunning && !env.isRunning()) { return cb(0); }
        var i, parts = [], lvl = 'info', ttl = 0, t, logo = c.news.logo === false ? '' : logoUrl(group[0].feed.id);
        if (!/^(https?:\/\/|symbol:)/.test(logo) || logo.length > 290) { logo = ''; }
        for (i = 0; i < group.length; i++) {
            parts.push(String(group[i].item.title));
            if (group[i].breaking) { lvl = 'alert'; }
            t = group[i].item.test ? 0 : Math.max(1, Math.min(3600000, (group[0].feed.maxAge || NEWS_MAX_AGE) - ageOf(group[i].item)) / 1000);
            if (t > 0 && (ttl === 0 || t < ttl)) { ttl = t; }
        }
        var room = tickerRoom(), msg = cutWord(parts.join(room.sep), room.max);
        var newsReplace = 'news-' + (String(group[0].feed.id || '').replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 24) || 'news');
        // Uma fonte local tem sempre o seu ticker e a sua categoria, para a regra das noticias nao a mudar.
        var local = !!group[0].feed.ticker;
        banner(logo ? '' : group[0].feed.name, msg, lvl, E.news, c.news.seconds,
            { category: local ? 'local' : 'news', sound: c.news.sound || '', mode: local ? 'ticker' : c.news.mode, volume: c.news.volume, replace: newsReplace,
                ttl: ttl, image: logo, scene: null, spacing: 0, sourceTime: 0, long: true });
        for (i = 0; i < group.length; i++) { addLog('news', 'news', group[i].item.title); }
        budget.left--;
        budget.lastAt = Date.now();
        cb(group.length);
    }
    // As fontes com ticker proprio saem juntas numa linha; as que nao couberem ficam para a proxima leitura.
    function sendLocal(plan, c, cb) {
        var group = [], rest = [], i, p;
        for (i = 0; i < plan.length; i++) {
            p = plan[i];
            if (!p.feed.ticker) { rest.push(p); continue; }
            if (group.length && (p.feed.id !== group[0].feed.id || !fitsTicker(group, p.item))) { continue; }
            p.item.breaking = false;
            group.push(p);
        }
        if (!group.length) { return cb(rest, 0); }
        sendTickerJoin(group, c, { left: 1, lastAt: 0 }, function (n) {
            for (var k = 0; n > 0 && k < group.length; k++) { markSeen(group[k].feed.id, [group[k].item.key]); }
            cb(rest, n);
        });
    }
    function sendSequence(group, c, budget, cb) {
        if (c.news.mode === 'ticker') { return sendTickerJoin(group, c, budget, cb); }
        if (env.isRunning && !env.isRunning()) { return cb(0); }
        var hold = c.news.seconds > 0 ? c.news.seconds : 10;
        var items = [], logos = [], i, logo, item, feed;
        for (i = 0; i < group.length; i++) {
            item = group[i].item; feed = group[i].feed;
            logo = c.news.logo === false ? '' : logoUrl(feed.id);
            if (!/^https?:\/\//.test(logo) || logo.length > 290) { logo = ''; }
            items.push({ title: item.title, source: feed.name, date: item.date, logo: logo,
                logoRatio: logo ? logoRatio(feed.id) : 1, plate: !!logo && logoPlate(feed.id), breaking: !!group[i].breaking });
            if (logo && logos.indexOf(logo) < 0) { logos.push(logo); }
        }
        // The scene slots are image / image2 / image3 and the sender only forwards image2 when
        // the hub offers it: a second logo would be drawn blank there, so do not sequence at all.
        if (logos.length > 1 && !(hasImage2 && hasImage2())) {
            addLog('news', 'scene', 'sequence not sent: hub has no image2 for the second logo');
            return cb(0);
        }
        var sc = newsscene.buildSequence(items, { hold: hold, key: group[0].feed.id, lang: c.lang, size: c.news.textSize });
        if (!sc.ok) { addLog('news', 'scene', 'sequence not sent: ' + sc.error); return cb(0); }
        var lvl = 'info', ttl = 0, t;
        for (i = 0; i < group.length; i++) {
            if (group[i].breaking) { lvl = 'alert'; }
            t = group[i].item.test ? 0 : Math.max(1, (NEWS_MAX_AGE - ageOf(group[i].item)) / 1000);
            if (t > 0 && (ttl === 0 || t < ttl)) { ttl = t; }
        }
        var first = group[0];
        var newsReplace = 'news-' + (String(first.feed.id || '').replace(/[^A-Za-z0-9:_-]/g, '').slice(0, 24) || 'news');
        banner(first.feed.name, cutWord(first.item.title, 200), lvl, E.news, sc.hold,
            { category: 'news', sound: c.news.sound || '', mode: c.news.mode, volume: c.news.volume, replace: newsReplace,
                ttl: ttl, image: sc.logos[0] || '', image2: sc.logos[1] || '',
                scene: { ok: true, body: sc.body },
                // The whole sequence holds the screen for hold x headlines; the next banner
                // waits for all of it, like a single scene waits for its own hold.
                spacing: budget.manual ? 0 : (sc.hold + 1) * 1000, sourceTime: 0 });
        for (i = 0; i < group.length; i++) { addLog('news', 'news', group[i].item.title); }
        budget.left--;
        budget.lastAt = Date.now();
        cb(group.length);
    }
    function fetchFeed(feed, c, manual, cb) {
        getUrl(feed.url, {}, false, function (err, xml) {
            if (err) { addLog('news', 'error', feed.name + ': ' + err); return cb([]); }
            var all = rssItems(xml, 30), items = all.filter(function (x) { return ageOf(x) <= (feed.maxAge || NEWS_MAX_AGE) && (!feed.must || String(x.title).toLowerCase().indexOf(feed.must) >= 0); }), seen = newsSeen[feed.id], i, fresh = [], keys, filteredKeys = [];
            if (!all.length) { return cb([]); }
            if (!status.news.line && items.length) { status.news.line = clean(items[0].title, 180); status.news.state = feed.name; lineDate = Date.parse(items[0].date); }
            keys = all.map(function (x) { return x.key; });
            if (!seen) {
                // First read of a feed is a baseline: the headlines already there are marked as seen
                // and not announced, so a restart (or a new install) does not repeat yesterday's news.
                newsSeen[feed.id] = keys;
                seen = keys;
                addLog('news', 'base', feed.name + ': baseline ' + items.length);
                if (!manual) { return cb([]); }
                if (items[0] && !isFiltered(items[0], c)) { fresh.push(items[0]); }
            } else {
                for (i = 0; i < items.length; i++) {
                    if (items[i].key && seen.indexOf(items[i].key) < 0) {
                        if (isFiltered(items[i], c)) { filteredKeys.push(items[i].key); }
                        else { fresh.push(items[i]); }
                    }
                }
            }
            // A filtered headline is not announced but is still marked as seen (it never reappears).
            if (filteredKeys.length) {
                markSeen(feed.id, filteredKeys);
                addLog('news', 'filter', feed.name + ': ' + filteredKeys.length + ' filtered');
            }
            if (!fresh.length) {
                // A test must show something even when nothing changed: fall back to the newest
                // headline of the feed. Only one banner per test, so it never floods the screen.
                if (manual && items[0] && !isFiltered(items[0], c)) { fresh.push(items[0]); }
                else { return cb([]); }
            }
            // "Headlines per source" caps how many of this feed go out in one poll. Headlines that
            // do not fit the later global budget are NOT marked seen, so they appear next poll.
            cb(fresh.slice(0, feed.ticker ? 6 : c.news.count));
        });
    }
    // Decide which collected headlines are breaking and build the send order: breaking stories
    // first (at most 3 per hour, the rest as normal news), each breaking story announced once.
    function planBreaking(pool, c, now) {
        pruneBuffer(now);
        var recent = recentBuffer.slice(0), i, e, res, groups = [], assigned = {}, j, b, plan = [], left;
        // Cross-feed confirmation looks at the buffer plus every headline of this read.
        for (i = 0; i < pool.length; i++) {
            recent.push({ feedId: pool[i].feed.id, tokens: pool[i].tokens, at: pool[i].at });
        }
        for (i = 0; i < pool.length; i++) {
            e = pool[i];
            res = c.news.breaking === false ? { breaking: false, reason: '' } :
                relevance.isBreaking({ feedId: e.feed.id, title: e.item.title }, recent, now);
            e.breaking = res.breaking; e.reason = res.reason;
        }
        // A breaking story is a group of similar headlines across different feeds; only its first
        // member is announced, the rest are marked seen.
        for (i = 0; i < pool.length; i++) {
            if (assigned[i] || !pool[i].breaking) { continue; }
            var group = [i];
            for (j = i + 1; j < pool.length; j++) {
                if (assigned[j] || !pool[j].breaking) { continue; }
                if (pool[j].feed.id !== pool[i].feed.id && relevance.similar(pool[i].tokens, pool[j].tokens)) {
                    group.push(j); assigned[j] = true;
                }
            }
            assigned[i] = true;
            groups.push(group);
        }
        // Announce each breaking group once; beyond 3 per hour a breaking story goes as normal news.
        left = breakingLeft(now);
        for (i = 0; i < groups.length; i++) {
            b = groups[i][0];
            if (left > 0) { plan.push({ item: pool[b].item, feed: pool[b].feed, breaking: true }); left--; breakingAt.push(now); }
            else { plan.push({ item: pool[b].item, feed: pool[b].feed, breaking: false }); }
            for (j = 1; j < groups[i].length; j++) { markSeen(pool[groups[i][j]].feed.id, [pool[groups[i][j]].key]); }
        }
        // Every headline not part of a breaking story goes out as normal news.
        for (i = 0; i < pool.length; i++) {
            if (!assigned[i]) { plan.push({ item: pool[i].item, feed: pool[i].feed, breaking: false }); }
        }
        // Keep this read in the buffer for the next read's cross-feed confirmation.
        for (i = 0; i < pool.length; i++) {
            recentBuffer.push({ feedId: pool[i].feed.id, tokens: pool[i].tokens, at: pool[i].at });
        }
        pruneBuffer(now);
        return plan;
    }
    function sendPlan(all, c, budget, done) {
        sendLocal(all, c, function (rest, n) {
            sendOthers(rest, c, budget, function (sent) { done(sent + n); });
        });
    }
    function sendOthers(plan, c, budget, cb) {
        var i = 0, sent = 0, seqDone = false;
        plan = bySource(plan);
        // One scene for 2-3 headlines of this same poll, only where a single headline would
        // also go out as a scene (hub offers scenes, mode empty/glass/overlay) and the user
        // kept news.sequence on. A manual poll has a budget of 1, so it never sequences.
        function sequenceOn() {
            return !seqDone && c.news.sequence !== false && (c.news.mode === 'ticker' ||
                (hasScene() && (!c.news.mode || c.news.mode === 'glass' || c.news.mode === 'overlay')));
        }
        function step() {
            if (i >= plan.length || budget.left <= 0) { return cb(sent); }
            if (sequenceOn()) {
                var group = [], j = i, q, firstAt = -1;
                // budget.left counts sends: a group is one, whatever it carries. A "Check now" stays one headline.
                var max = budget.manual ? 1 : 3;
                while (j < plan.length && group.length < max && plan[j].feed.id === plan[i].feed.id) {
                    q = plan[j];
                    if (!budget.manual && !q.item.test && !budget.burst && alreadyTold(q.item.title)) { markSeen(q.feed.id, [q.item.key]); j++; continue; }
                    if (c.news.mode === 'ticker' && !fitsTicker(group, q.item)) { break; }
                    if (firstAt < 0) { firstAt = j; }
                    group.push(q); j++;
                }
                if (group.length >= 2) {
                    var gi;
                    for (gi = 0; gi < group.length; gi++) { group[gi].item.breaking = !!group[gi].breaking; }
                    return sendSequence(group, c, budget, function (n) {
                        if (n > 0) {
                            i = j; sent += n;
                            for (var k = 0; k < group.length; k++) {
                                markSeen(group[k].feed.id, [group[k].item.key]);
                                if (!budget.manual) { told.push({ tokens: relevance.tokens(group[k].item.title), at: Date.now() }); }
                            }
                            return step();
                        }
                        // The sequence scene did not fit or cannot be carried: no more
                        // sequencing in this poll, the headlines go one by one as before.
                        seqDone = true; i = firstAt;
                        return stepOne();
                    });
                }
            }
            return stepOne();
        }
        function stepOne() {
            if (i >= plan.length || budget.left <= 0) { return cb(sent); }
            var p = plan[i++];
            p.item.breaking = !!p.breaking;
            if (!budget.manual && !p.item.test && !budget.burst && alreadyTold(p.item.title)) { markSeen(p.feed.id, [p.item.key]); return step(); }
            sendNews([p.item], p.feed, c, budget, function (n) {
                if (n > 0) {
                    markSeen(p.feed.id, [p.item.key]); sent += n;
                    if (!budget.manual) { told.push({ tokens: relevance.tokens(p.item.title), at: Date.now() }); }
                }
                step();
            });
        }
        step();
    }
    // Urgent headlines are looked for every few minutes; the others go out only every news.interval.
    var URGENT_MINUTES = 5, lastNormalAt = 0;
    function pollNews(manual, burst) {
        var c = cfg(), list = feedList(c);
        status.news.at = Date.now();
        status.news.error = '';
        var now = Date.now(), timed = !!status.news.next && now >= status.news.next - 1000, normal = !!manual || !timed || c.news.breaking === false || now - lastNormalAt >= c.news.interval * 60000 - 30000;
        var every = (c.news.breaking === false ? c.news.interval : Math.min(c.news.interval, URGENT_MINUTES)) * 60000;
        if (normal) { status.news.line = ''; status.news.state = ''; lineDate = 0; }   // do not keep the previous source on screen
        if (normal && !manual) { lastNormalAt = now; }
        status.news.source = list.map(function (f) { return f.name; }).join(', ');
        if (!list.length) { status.news.line = ''; status.news.state = ''; return schedule('news', 300000); }
        // burst (test kind sequence-real): a manual read of the real feeds, but with the budget of an automatic poll, so 2-3 real headlines go out together.
        var i = 0, budget = { left: manual && !burst ? 1 : NEWS_MAX_PER_POLL, lastAt: 0, manual: !!manual && !burst, burst: !!burst };
        var pool = [];
        function step() {
            if (i >= list.length) {
                var plan = planBreaking(pool, c, Date.now());
                // Between two normal turns only the urgent ones go out; the rest stay unseen until then.
                if (!normal) { plan = plan.filter(function (p) { return p.breaking; }); }
                return sendPlan(plan, c, budget, function (sent) {
                    if (manual && !burst && !sent) {
                        // A test must show something: a made-up headline, never an old one.
                        sendNews([{ test: true, title: c.lang === 'pt' ? 'Teste de not\u00EDcias: isto \u00E9 apenas um teste.' : 'News test: this is only a test.' }],
                            { name: c.lang === 'pt' ? 'Teste' : 'Test' }, c, budget, function () {});
                    }
                    persistHistory(false); return schedule('news', every);
                });
            }
            var f = list[i++];
            fetchFeed(f, c, manual, function (fresh) {
                for (var j = 0; j < fresh.length; j++) {
                    pool.push({ item: fresh[j], feed: f, key: fresh[j].key, tokens: relevance.tokens(fresh[j].title), at: Date.now() });
                }
                step();
            });
        }
        step();
    }

    // Test of the sequence scene: three made-up headlines (never real ones) sent as one poll would.
    function sequenceTest() {
        var c = cfg(), list = feedList(c), pt = c.lang === 'pt', i, plan = [], f;
        var titles = pt ? ['Teste 1 de 3: primeira notícia de teste.', 'Teste 2 de 3: segunda notícia de teste.', 'Teste 3 de 3: terceira notícia de teste.']
            : ['Test 1 of 3: first test headline.', 'Test 2 of 3: second test headline.', 'Test 3 of 3: third test headline.'];
        for (i = 0; i < 3; i++) {
            f = { id: 'rtp', name: 'RTP' };   // one source: one logo for the three
            plan.push({ item: { test: true, key: 'seqtest-' + i, title: titles[i], date: new Date().toUTCString() }, feed: f, breaking: false });
        }
        sendPlan(plan, c, { left: 3, lastAt: 0, manual: false }, function () {});
    }

    return {
        topics: function () { return topics.slice(); },
        sequenceTest: sequenceTest,
        rssTag: rssTag, rssItems: rssItems, feedList: feedList, pollNews: pollNews,
        load: function (h) { newsSeen = h && typeof h === 'object' ? h : {}; },
        lineDate: function () { return lineDate; },
        seen: function () { return newsSeen; },
        clear: function () { newsSeen = {}; recentBuffer = []; breakingAt = []; told = []; },
        // Keep the persisted history small: at most 40 seen keys per feed.
        trim: function () {
            var keys = Object.keys(newsSeen), i;
            for (i = 0; i < keys.length; i++) {
                if (Array.isArray(newsSeen[keys[i]]) && newsSeen[keys[i]].length > 40) {
                    newsSeen[keys[i]] = newsSeen[keys[i]].slice(-40);
                }
            }
            return newsSeen;
        }
    };
};
