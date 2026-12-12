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
    // Feed id -> a public logo URL, or '' when the feed has none (see logos.js). Injected by the
    // Shard; a test that builds this module directly without it simply gets no logos.
    var logoUrl = typeof env.logoUrl === 'function' ? env.logoUrl : function () { return ''; };
    var logoRatio = typeof env.logoRatio === 'function' ? env.logoRatio : function () { return 1; };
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
    function rssItems(xml, max) {
        var blocks = (String(xml || '').match(/<item[\s\S]*?<\/item>/gi) || []), out = [], i, title;
        for (i = 0; i < blocks.length && out.length < max; i++) {
            // The headline is kept long enough for the 200-char message; the dedupe key stays at the
            // old 180 characters, so a restart does not announce the same item again.
            title = rssTag(blocks[i], 'title', 300);
            out.push({ key: rssTag(blocks[i], 'link') || clean(title, 180), title: title, date: rssTag(blocks[i], 'pubDate') });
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
    // A headline that matches an ignore entry is not announced but is still marked seen.
    function isIgnored(item, c) {
        return c.news.filter !== false && relevance.ignored(item.title, c.news.ignore);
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
                    sc = newsscene.build({ title: item.title, source: feed.name, date: item.date, logo: logo, logoRatio: logo ? logoRatio(feed.id) : 1, breaking: breaking },
                        { hold: hold, key: feed.id, lang: c.lang, size: c.news.textSize });
                    if (!sc.ok) { addLog('news', 'scene', 'scene not sent: ' + sc.error); sc = null; }
                }
                banner(feed.name, msg, lvl, E.news, c.news.seconds,
                    { category: 'news', sound: c.news.sound || '', mode: c.news.mode, volume: c.news.volume,
                        priority: breaking ? 'high' : '',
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
    function fetchFeed(feed, c, manual, cb) {
        getUrl(feed.url, {}, false, function (err, xml) {
            if (err) { addLog('news', 'error', feed.name + ': ' + err); return cb([]); }
            var all = rssItems(xml, 30), items = all.filter(recent), seen = newsSeen[feed.id], i, fresh = [], keys, ignoredKeys = [];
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
                if (items[0] && !isIgnored(items[0], c)) { fresh.push(items[0]); }
            } else {
                for (i = 0; i < items.length; i++) {
                    if (items[i].key && seen.indexOf(items[i].key) < 0) {
                        if (isIgnored(items[i], c)) { ignoredKeys.push(items[i].key); }
                        else { fresh.push(items[i]); }
                    }
                }
            }
            // An ignored headline is not announced but is still marked as seen (it never reappears).
            if (ignoredKeys.length) {
                markSeen(feed.id, ignoredKeys);
                addLog('news', 'ignore', feed.name + ': ' + ignoredKeys.length + ' ignored');
            }
            if (!fresh.length) {
                // A test must show something even when nothing changed: fall back to the newest
                // headline of the feed. Only one banner per test, so it never floods the screen.
                if (manual && items[0] && !isIgnored(items[0], c)) { fresh.push(items[0]); }
                else { return cb([]); }
            }
            // "Headlines per source" caps how many of this feed go out in one poll. Headlines that
            // do not fit the later global budget are NOT marked seen, so they appear next poll.
            cb(fresh.slice(0, c.news.count));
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
    function sendPlan(plan, c, budget, cb) {
        var i = 0, sent = 0;
        function step() {
            if (i >= plan.length || budget.left <= 0) { return cb(sent); }
            var p = plan[i++];
            p.item.breaking = !!p.breaking;
            sendNews([p.item], p.feed, c, budget, function (n) {
                if (n > 0) { markSeen(p.feed.id, [p.item.key]); sent += n; }
                step();
            });
        }
        step();
    }
    function pollNews(manual) {
        var c = cfg(), list = feedList(c);
        status.news.at = Date.now();
        status.news.error = '';
        status.news.line = ''; status.news.state = ''; lineDate = 0;   // do not keep the previous source on screen
        status.news.source = list.map(function (f) { return f.name; }).join(', ');
        if (!list.length) { status.news.line = ''; status.news.state = ''; return schedule('news', 300000); }
        var i = 0, budget = { left: manual ? 1 : NEWS_MAX_PER_POLL, lastAt: 0, manual: !!manual };
        var pool = [];
        function step() {
            if (i >= list.length) {
                var plan = planBreaking(pool, c, Date.now());
                return sendPlan(plan, c, budget, function (sent) {
                    if (manual && !sent) {
                        // A test must show something: a made-up headline, never an old one.
                        sendNews([{ test: true, title: c.lang === 'pt' ? 'Teste de not\u00EDcias: isto \u00E9 apenas um teste.' : 'News test: this is only a test.' }],
                            { name: c.lang === 'pt' ? 'Teste' : 'Test' }, c, budget, function () {});
                    }
                    persistHistory(false); return schedule('news', c.news.interval * 60000);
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

    return {
        rssTag: rssTag, rssItems: rssItems, feedList: feedList, pollNews: pollNews,
        load: function (h) { newsSeen = h && typeof h === 'object' ? h : {}; },
        lineDate: function () { return lineDate; },
        seen: function () { return newsSeen; },
        clear: function () { newsSeen = {}; recentBuffer = []; breakingAt = []; },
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
