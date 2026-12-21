// Pure helpers for the epg-alerts Shard. Plain ES5, Node 4.4 compatible, ASCII only.
// No HTTP, no config: index.js injects everything so this file can be unit tested.
var HOUR = 3600000;
var DAY = 24 * HOUR;

// Curated from the MEO Portugal (Fibra/ADSL) channel line-up, restricted to ids that exist in
// the Open-EPG Portugal feed. The panel can switch between this pack and all feed channels,
// and every channel can still be added/removed by hand.
var MEO_IDS = [
    'RTP1.pt', 'RTP2.pt', 'SIC.pt', 'TVI.pt', 'PortoCanal.pt', 'LocalvisaoTV.pt', 'Localvisao.pt',
    'Canal180.pt', 'RTPAfrica.pt', 'RTPAcores.pt', 'RTPMadeira.pt', 'RTPMemoria.pt',
    'SICNoticas.pt', 'CMTV.pt', 'CNNPortugal.pt', 'Bloomberg.pt', 'SkyNews.pt', 'France24Eng.pt',
    'FR24F.pt', 'FR24I.pt', 'I24F.pt', 'I24I.pt', 'Euronews.pt', 'NHKWorldTV.pt', 'AlJazeera.pt',
    'CGTNDHD.pt', 'RussiaToday.pt', 'TVE24h.pt', 'BFM.pt', 'BFMB.pt', 'KBSWorldTV.pt', 'ARTV.pt',
    'RecordNews.pt', 'NewsNow.pt',
    'SICMulher.pt', 'Globo.pt', 'TVIReality.pt', 'CanalQ.pt', 'SICRadical.pt', 'MTVPortugal.pt',
    'FuelTV.pt', 'Gametoon.pt', 'IDInvestigationDiscovery.pt', 'CanalGaleria.pt', 'SICCaras.pt',
    'EEntertainment.pt', 'Splus.pt', 'RecordTV.pt', 'ABolaTV.pt',
    'Canal11.pt', 'SportTVplus.pt', 'SportingTV.pt', 'Eurosport1.pt', 'Eurosport2.pt', 'BTV1.pt',
    'DAZN1.pt', 'DAZN2.pt', 'DAZN3.pt', 'DAZN4.pt', 'DAZN5.pt',
    'DisneyChannel.pt', 'CartoonNetwork.pt', 'SICK.pt', 'Nickelodeon.pt', 'DisneyJunior.pt',
    'CanalPanda.pt', 'BabyTV.pt', 'NickJr.pt',
    'Cinemundo.pt', 'Hollywood.pt', 'AMC.pt', 'AXNMovies.pt', 'AMCBreak.pt', 'AMCCrime.pt',
    'AXN.pt', 'AXNWhite.pt', 'Syfy.pt', 'StarChannel.pt', 'StarComedy.pt', 'StarCrime.pt',
    'StarLife.pt', 'StarMovies.pt',
    'TLC.pt', '24Kitchen.pt', 'TravelChannel.pt', 'KuriakosTV.pt', 'CancaoNova.pt', 'UME.pt',
    'Discovery.pt', 'CanalHistoria.pt', 'Odisseia.pt', 'NationalGeographic.pt', 'NationalGeographicWILD.pt',
    'MCMTop.pt', 'MCMPop.pt', 'TraceUrban.pt', 'AfroMusic.pt', 'TraceToca.pt', 'TraceBrasil.pt',
    'Mezzo.pt', 'MezzoLive.pt',
    'TPAInternacional.pt', 'TVEi.pt', 'TVGalicia.pt', 'Cubavision.pt', 'TV5Monde.pt', 'BVN.pt',
    'PROTVInternational.pt', 'BNT4.pt', 'CCTV4.pt', 'PhoenixInfoNews.pt'
];

// The fallback guide uses slightly different ids for a few MEO channels. Normalise them to the
// ids of the primary feed so channel packs and saved reminders keep working after a switch.
var FALLBACK_ALIASES = {
    'SPORTTV1.pt': 'SportTV1.pt', 'SPORTTV2.pt': 'SportTV2.pt', 'SPORTTV3.pt': 'SportTV3.pt',
    'SPORTTV4.pt': 'SportTV4.pt', 'SPORTTV5.pt': 'SportTV5.pt', 'SPORTTV6.pt': 'SportTV6.pt',
    'SPORTTV7.pt': 'SportTV7.pt', 'SPORTTV+.pt': 'SportTVplus.pt',
    'SICNoticias.pt': 'SICNoticas.pt', 'SICk.pt': 'SICK.pt',
    'BenficaTV.pt': 'BTV1.pt', 'AfroMusicPortugal.pt': 'AfroMusic.pt',
    'ALMALUSA.pt': 'ALMALUS.pt', 'ARTE.pt': 'arte.pt',
    'BFMTV.pt': 'BFM.pt', 'BFMBusiness.pt': 'BFMB.pt', 'V+TVI.pt': 'VPlusTVI.pt'
};

// epg.lat uses dotted ids with ".HD"; map the channels that matter to the primary ids.
var EPG_LAT_ALIASES = {
    'RTP.1.HD.pt': 'RTP1.pt', 'RTP.2.HD.pt': 'RTP2.pt', 'RTP.Açores.pt': 'RTPAcores.pt',
    'RTP.Internacional.pt': 'RTPMundo.pt', 'RTP.Madeira.pt': 'RTPMadeira.pt',
    'RTP.Memória.pt': 'RTPMemoria.pt', 'RTP.Notícias.HD.pt': 'RTPNoticias.pt',
    'RTP.Notícias.pt': 'RTPNoticias.pt', 'RTP.África.pt': 'RTPAfrica.pt',
    'SIC.HD.pt': 'SIC.pt', 'SIC.Alta.Definição.pt': 'SICAltaDefinicao.pt',
    'SIC.Caras.HD.pt': 'SICCaras.pt', 'SIC.K.HD.pt': 'SICK.pt',
    'SIC.Mulher.HD.pt': 'SICMulher.pt', 'SIC.Notícias.HD.pt': 'SICNoticas.pt',
    'SIC.Notícias.pt': 'SICNoticas.pt', 'SIC.Novelas.pt': 'SICNovelas.pt',
    'SIC.Radical.HD.pt': 'SICRadical.pt', 'SIC.Replay.pt': 'SICReplay.pt',
    'SPORT.TV1.HD.pt': 'SportTV1.pt', 'SPORT.TV2.HD.pt': 'SportTV2.pt',
    'SPORT.TV3.HD.pt': 'SportTV3.pt', 'SPORT.TV4.HD.pt': 'SportTV4.pt',
    'SPORT.TV5.HD.pt': 'SportTV5.pt', 'Sport.TV.6.HD.pt': 'SportTV6.pt',
    'Sport.TV.7.HD.pt': 'SportTV7.pt', 'SPORT.TV+.HD.pt': 'SportTVplus.pt',
    'Sporting.TV.HD.pt': 'SportingTV.pt',
    'TVI.HD.pt': 'TVI.pt', 'TVI.Reality.HD.pt': 'TVIReality.pt',
    'tvi.reality.pt': 'TVIReality.pt', 'V+TVI.pt': 'VPlusTVI.pt', 'W-Sport.pt': 'WSport.pt',
    'Eurosport.1.HD.pt': 'Eurosport1.pt', 'Eurosport.2.HD.pt': 'Eurosport2.pt',
    'Afro.Music.Channel.pt': 'AfroMusicChannel.pt', 'ARTV.pt': 'ARTV.pt'
};
var SOURCE_ALIASES = { 'iptv-org': FALLBACK_ALIASES, 'epg-lat': EPG_LAT_ALIASES };

// Channel logos are never part of this Shard or its bundle: the scene draws one from a public
// address (the notify "image" field, http/https, at most 290 characters, see the Notification
// Center API "Scenes"). This map holds only the channels the Shard knows: the curated MEO pack
// (MEO_IDS), the ids the fallback feeds are normalised to, and it keeps only the ones the
// tv-logo/tv-logos Portuguese folder really has a file for (checked against
// https://api.github.com/repos/tv-logo/tv-logos/contents/countries/portugal ). A channel that is
// not here is drawn without a logo (just the coloured dot), never with a wrong one.
var LOGO_BASE = 'https://raw.githubusercontent.com/tv-logo/tv-logos/main/countries/portugal/';
var LOGO_FILES = {
    'RTP1.pt': 'rtp-1-pt.png', 'RTP2.pt': 'rtp-2-pt.png', 'RTPAfrica.pt': 'rtp-africa-pt.png',
    'RTPAcores.pt': 'rtp-acores-pt.png', 'RTPMadeira.pt': 'rtp-madeira-pt.png',
    'RTPMemoria.pt': 'rtp-memoria-pt.png', 'RTPNoticias.pt': 'rtp-noticias-pt.png',
    'SIC.pt': 'sic-pt.png', 'SICNoticas.pt': 'sic-noticias-pt.png', 'SICMulher.pt': 'sic-mulher-pt.png',
    'SICRadical.pt': 'sic-radical-pt.png', 'SICCaras.pt': 'sic-caras-pt.png', 'SICK.pt': 'sic-k-pt.png',
    'TVI.pt': 'tvi-pt.png', 'TVIReality.pt': 'tvi-reality-pt.png', 'VPlusTVI.pt': 'v+tvi-pt.png',
    'PortoCanal.pt': 'porto-canal-pt.png', 'LocalvisaoTV.pt': 'localvisao-tv-pt.png',
    'Localvisao.pt': 'localvisao-tv-pt.png', 'Canal11.pt': 'canal11-pt.png', 'CanalQ.pt': 'canal-q-pt.png',
    'CMTV.pt': 'cmtv-pt.png', 'CNNPortugal.pt': 'cnn-portugal-pt.png',
    'Globo.pt': 'globo-internacional-pt.png', 'Splus.pt': 'canal-s-mais-pt.png',
    'ABolaTV.pt': 'a-bola-tv-pt.png', 'SportingTV.pt': 'sporting-tv-pt.png',
    'SportTV1.pt': 'sport-tv-1-pt.png', 'SportTV2.pt': 'sport-tv-2-pt.png',
    'SportTV3.pt': 'sport-tv-3-pt.png', 'SportTV4.pt': 'sport-tv-4-pt.png',
    'SportTV5.pt': 'sport-tv-5-pt.png', 'SportTV6.pt': 'sport-tv-6-pt.png',
    'SportTVplus.pt': 'sport-tv-mais-pt.png', 'BTV1.pt': 'btv-pt.png', 'FuelTV.pt': 'fueltv-pt.png',
    'CanalPanda.pt': 'canal-panda-pt.png', 'Cinemundo.pt': 'cine-mundo-pt.png',
    'Hollywood.pt': 'canal-hollywood-pt.png', 'AMC.pt': 'amc-pt.png', 'AXN.pt': 'axn-pt.png',
    'AXNMovies.pt': 'axn-movies-pt.png', 'AXNWhite.pt': 'axn-white-pt.png',
    'StarChannel.pt': 'star-channel-pt.png', 'StarComedy.pt': 'star-comedy-pt.png',
    'StarCrime.pt': 'star-crime-pt.png', 'StarLife.pt': 'star-life-pt.png',
    'StarMovies.pt': 'star-movies-pt.png', '24Kitchen.pt': '24-kitchen-pt.png', 'Odisseia.pt': 'odisseia-pt.png'
};
// The public address of a channel logo, or '' when the Shard has none for that id.
function logoUrl(id) {
    var f = Object.prototype.hasOwnProperty.call(LOGO_FILES, id) ? LOGO_FILES[id] : '';
    return f ? LOGO_BASE + f : '';
}

function clamp(v, lo, hi, def) {
    var n = parseInt(v, 10);
    if (!(n >= lo)) { return def; }
    return n > hi ? hi : n;
}
function pad(n) { return (n < 10 ? '0' : '') + n; }

// Case and accent folding, so "Sporting" also matches "sporting" and "Sao" matches "Sao".
function fold(s) {
    var map = {
        '\u00e0': 'a', '\u00e1': 'a', '\u00e2': 'a', '\u00e3': 'a', '\u00e4': 'a',
        '\u00e7': 'c', '\u00d0': 'd', '\u00e8': 'e', '\u00e9': 'e', '\u00ea': 'e', '\u00eb': 'e',
        '\u00ec': 'i', '\u00ed': 'i', '\u00ee': 'i', '\u00ef': 'i',
        '\u00f1': 'n', '\u00f2': 'o', '\u00f3': 'o', '\u00f4': 'o', '\u00f5': 'o', '\u00f6': 'o',
        '\u00f9': 'u', '\u00fa': 'u', '\u00fb': 'u', '\u00fc': 'u', '\u00dd': 'y'
    };
    return String(s == null ? '' : s).toLowerCase().replace(/[^\x00-\x7f]/g, function (c) {
        return map[c] || '';
    });
}

// XML entities appear in titles and descriptions; decode numeric and the usual named ones.
function decodeEnt(s) {
    function num(n, base) {
        var c = parseInt(n, base);
        if (!(c > 0) || c > 0x10FFFF) { return null; }
        if (c > 0xFFFF) {
            c -= 0x10000;
            return String.fromCharCode(0xD800 + (c >> 10), 0xDC00 + (c & 0x3FF));
        }
        return String.fromCharCode(c);
    }
    return String(s == null ? '' : s)
        .replace(/&#(\d{1,7});/g, function (a, n) { var r = num(n, 10); return r === null ? a : r; })
        .replace(/&#x([0-9a-f]{1,6});/gi, function (a, n) { var r = num(n, 16); return r === null ? a : r; })
        .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
        .replace(/&hellip;/g, '\u2026').replace(/&mdash;/g, '\u2014').replace(/&ndash;/g, '\u2013')
        .replace(/&rsquo;/g, '\u2019').replace(/&euro;/g, '\u20AC')
        .replace(/&amp;/g, '&'); // last, so &amp;lt; cannot become a '<'
}
function cleanText(s) {
    return decodeEnt(String(s == null ? '' : s)
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
        .replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
}
function attr(block, name) {
    var m = new RegExp('\\b' + name + '\\s*=\\s*"([^"]*)"').exec(block);
    return m ? decodeEnt(m[1]) : '';
}
function tag(body, name) {
    var m = new RegExp('<' + name + '\\b[^>]*>([\\s\\S]*?)<\\/' + name + '>').exec(body);
    return m ? cleanText(m[1]) : '';
}

// XMLTV times look like "20261125200000 +0000". Convert to UTC milliseconds.
function parseTime(s) {
    var m = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})\s*([+-])(\d{2})(\d{2})?$/.exec(String(s || '').replace(/^\s+|\s+$/g, ''));
    if (!m) { return 0; }
    var utc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
    var off = (+m[8]) * 60 + (+m[9] || 0);
    var ms = utc + (m[7] === '-' ? off : -off) * 60000;
    return isFinite(ms) ? ms : 0;
}

// Europe/Lisbon: UTC+0 in winter, UTC+1 between the last Sunday of March and of October.
function lastSunday(year, month, hour) {
    var last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    var dow = new Date(Date.UTC(year, month, last)).getUTCDay();
    return Date.UTC(year, month, last - dow, hour, 0, 0);
}
function offsetHours(ms) {
    var y = new Date(ms).getUTCFullYear();
    return (ms >= lastSunday(y, 2, 1) && ms < lastSunday(y, 9, 1)) ? 1 : 0;
}
function localClock(ms) {
    var d = new Date(ms + offsetHours(ms) * HOUR);
    return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes());
}
function localDate(ms) {
    var d = new Date(ms + offsetHours(ms) * HOUR);
    return pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1);
}

function mapOf(list) {
    var o = {}, i;
    list = list || [];
    for (i = 0; i < list.length; i++) { o[String(list[i])] = true; }
    return o;
}
function meoChannels(channels) {
    var ids = mapOf(MEO_IDS), out = [], i;
    channels = channels || [];
    for (i = 0; i < channels.length; i++) { if (ids[channels[i].id]) { out.push(channels[i]); } }
    return out;
}
// Start of a local (Europe/Lisbon) day, expressed in UTC milliseconds.
function localDayStart(offsetDays) {
    var target = Date.now() + (offsetDays || 0) * DAY;
    return dayStartForDate(dateKey(target));
}
function dateKey(ms) {
    var d = new Date(ms + offsetHours(ms) * HOUR);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
}
function dayStartForDate(key) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key || ''));
    if (!m) { return localDayStart(0); }
    var y = +m[1], mo = +m[2], d = +m[3];
    var off = offsetHours(Date.UTC(y, mo - 1, d, 12)) * HOUR;
    return Date.UTC(y, mo - 1, d) - off;
}
// The distinct dates present in an XMLTV document, for the day strip in the panel.
function scanDays(xml) {
    var re = /<programme start="(\d{4})(\d{2})(\d{2})/g, seen = {}, days = [], m, key;
    while ((m = re.exec(String(xml || ''))) !== null) {
        key = m[1] + '-' + m[2] + '-' + m[3];
        if (!seen[key]) { seen[key] = true; days.push(key); }
    }
    days.sort();
    return days;
}

// Parse a whole XMLTV document. Keeps only channels/programmes relevant now, because the
// Portuguese feed has ~31k programmes and we do not want to hold all of them on the TV.
function parseFeed(xml, opts) {
    opts = opts || {};
    var now = opts.now || Date.now();
    var look = clamp(opts.lookaheadMs, HOUR, 48 * HOUR, DAY);
    var channels = [], byId = {}, programs = [];
    var sel = mapOf(opts.channels), keywords = opts.keywords || [], alias = opts.aliases || {};
    var pos = 0, a, b, block, id, ch, name;
    xml = String(xml || '');

    while ((a = xml.indexOf('<channel ', pos)) !== -1) {
        b = xml.indexOf('</channel>', a);
        if (b < 0) { break; }
        block = xml.slice(a, b + 10);
        pos = b + 10;
        var rawId = attr(block, 'id');
        id = alias[rawId] || rawId;
        if (!id || byId[id]) { continue; }
        name = tag(block, 'display-name') || id;
        ch = { id: id, name: name, icon: attr(block, 'src') };
        channels.push(ch);
        byId[id] = ch;
    }

    var from = now - 2 * HOUR, until = now + look;
    pos = 0;
    while ((a = xml.indexOf('<programme ', pos)) !== -1) {
        var gt = xml.indexOf('>', a);
        if (gt < 0) { break; }
        b = xml.indexOf('</programme>', gt);
        if (b < 0) { break; }
        var attrs = xml.slice(a + 11, gt);
        var body = xml.slice(gt + 1, b);
        pos = b + 12;
        var start = parseTime(attr(attrs, 'start')), stop = parseTime(attr(attrs, 'stop'));
        var rawPid = attr(attrs, 'channel');
        var pid = alias[rawPid] || rawPid;
        if (!start || !stop || !pid || stop <= from || start > until) { continue; }
        // With no keywords, only selected channels are worth parsing. With keywords, any
        // channel can match, so keep every programme in the time window.
        if (!sel[pid] && !keywords.length) { continue; }
        var title = tag(body, 'title');
        var desc = tag(body, 'desc');
        var meta = byId[pid] || { id: pid, name: pid, icon: '' };
        programs.push({
            key: pid + '|' + start + '|' + title,
            ch: pid, chName: meta.name, title: title, desc: desc,
            image: meta.icon || '', start: start, stop: stop
        });
    }
    programs.sort(function (x, y) { return x.start - y.start || (x.ch < y.ch ? -1 : 1); });
    return { channels: channels, programs: programs, at: now };
}

function keywordHit(p, keywords) {
    var text = fold(p.title + ' ' + p.desc), i;
    keywords = keywords || [];
    for (i = 0; i < keywords.length; i++) {
        var k = fold(keywords[i]);
        if (k && text.indexOf(k) !== -1) { return true; }
    }
    return false;
}

// Rules: a programme picked explicitly from the guide always matches; otherwise channels and
// keywords, combined with OR ('any') or AND ('all').
function matches(p, cfg) {
    cfg = cfg || {};
    if (!p) { return false; }
    var reminders = cfg.reminders || [], i, r;
    for (i = 0; i < reminders.length; i++) {
        r = reminders[i];
        if (r && (r.key === p.key || (r.ch === p.ch && r.start === p.start))) { return true; }
        // The guide moved it a little: same channel and title, up to 30 minutes away.
        if (r && r.title && r.ch === p.ch && r.title === p.title && Math.abs(r.start - p.start) <= 1800000) { return true; }
    }
    var onChannel = !!mapOf(cfg.channels)[p.ch];
    var words = cfg.keywords || [];
    var hit = words.length ? keywordHit(p, words) : false;
    if (cfg.ruleMode === 'all') { return onChannel && (words.length === 0 || hit); }
    return onChannel || hit;
}

// Alert window around the EPG start time: fromMin is negative (before), toMin positive (after).
function due(programs, now, fromMin, toMin, seen, max, cfg) {
    var out = [], early = (fromMin || 0) * 60000, late = (toMin || 0) * 60000, i, p;
    programs = programs || [];
    seen = seen || {};
    for (i = 0; i < programs.length && out.length < max; i++) {
        p = programs[i];
        if (p.stop <= now) { continue; }
        if (now < p.start + early || now > p.start + late) { continue; }
        if (seen[p.key]) { continue; }
        if (!matches(p, cfg)) { continue; }
        out.push(p);
    }
    return out;
}
// On the first load, forget programmes whose window has already passed, but keep live ones
// that are still inside it so a reminder can appear immediately.
function tooOld(p, now, toMin) {
    return p.stop <= now || now > p.start + (toMin || 0) * 60000;
}

var MAX_SEEN = 200;
// The stored "already announced" list is capped. Keep the newest entries and drop the oldest
// ones, so an entry announced when the list is already full is still kept (and the oldest go).
function trimSeen(list, limit) {
    var out = [], start, i;
    list = list instanceof Array ? list : [];
    limit = clamp(limit, 0, list.length, MAX_SEEN);
    start = list.length > limit ? list.length - limit : 0;
    for (i = start; i < list.length; i++) { out.push(list[i]); }
    return out;
}

// Browse the cached XMLTV guide by channel/day or by search text, as the panel asks.
function guide(xml, opts) {
    opts = opts || {};
    var date = /^\d{4}-\d{2}-\d{2}$/.test(String(opts.date || '')) ? opts.date : '';
    var day = clamp(opts.day, 0, 6, 0);
    var from = date ? dayStartForDate(date) : localDayStart(day);
    var ch = String(opts.ch || ''), q = String(opts.q || '').replace(/^\s+|\s+$/g, '');
    var words = q ? [q] : [];
    var parsed = parseFeed(xml, {
        now: from, lookaheadMs: DAY,
        channels: ch ? [ch] : [], keywords: words, aliases: opts.aliases
    });
    var now = Date.now(), out = [], i, p;
    for (i = 0; i < parsed.programs.length && out.length < (opts.limit || 200); i++) {
        p = parsed.programs[i];
        if (ch && p.ch !== ch) { continue; }
        if (q && !keywordHit(p, words)) { continue; }
        out.push({
            key: p.key, ch: p.ch, chName: p.chName, title: p.title, desc: p.desc,
            image: p.image, start: p.start, stop: p.stop,
            at: localDate(p.start) + ' ' + localClock(p.start),
            live: p.start <= now && p.stop > now
        });
    }
    return {
        channels: parsed.channels, programs: out, day: day,
        date: dateKey(from), today: dateKey(Date.now()), at: from
    };
}

// Short read-only list for the panel ("next on screen").
function upcoming(programs, now, count, cfg) {
    var out = [], i, p;
    programs = programs || [];
    for (i = 0; i < programs.length && out.length < count; i++) {
        p = programs[i];
        if (p.stop <= now || !matches(p, cfg)) { continue; }
        out.push({
            ch: p.chName || p.ch, title: p.title,
            at: localDate(p.start) + ' ' + localClock(p.start),
            start: p.start
        });
    }
    return out;
}

var api = {
    HOUR: HOUR, DAY: DAY, clamp: clamp, fold: fold, decodeEnt: decodeEnt, cleanText: cleanText,
    parseTime: parseTime, parseFeed: parseFeed, matches: matches, keywordHit: keywordHit,
    due: due, tooOld: tooOld, trimSeen: trimSeen, MAX_SEEN: MAX_SEEN, guide: guide, upcoming: upcoming, MEO_IDS: MEO_IDS,
    SOURCE_ALIASES: SOURCE_ALIASES, FALLBACK_ALIASES: FALLBACK_ALIASES,
    LOGO_FILES: LOGO_FILES, LOGO_BASE: LOGO_BASE, logoUrl: logoUrl,
    meoChannels: meoChannels, localDayStart: localDayStart, dateKey: dateKey,
    dayStartForDate: dayStartForDate, scanDays: scanDays,
    offsetHours: offsetHours, localClock: localClock, localDate: localDate, mapOf: mapOf
};
if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
else if (typeof window !== 'undefined') { window.epg = api; }
