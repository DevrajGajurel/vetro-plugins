'use strict';
// The pure parts of the Lumen Shard: settings cleaning, the uninstall rule, and who may call the Home.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
// plugins/lumen in the Vetro Shards catalog, shard/lumen in the project's own repository
const dir = ['../plugins/lumen', '../shard/lumen'].map(d => path.join(__dirname, d)).find(d => fs.existsSync(d));
const lumen = require(path.join(dir, 'index.js'));

test('cleanConfig keeps only known keys, each checked', () => {
    const c = lumen.cleanConfig({
        ha: {url: 'http://ha.local:8123///', token: '  abc  '},
        weather: {source: 'internet', city: 'x'.repeat(100), unit: 'k', lat: '45.12345', lon: '12.5'},
        info: [{entity: 'sensor.power', label: 'Power', icon: 'bolt'}, {entity: 'bad entity'}, {entity: 'sensor.a'},
            {entity: 'sensor.b'}, {entity: 'sensor.c'}],
        hidden: ['ok.slug', 'rm -rf /', 'a;b'],
        order: ['a', 'b', 'a'],
        wallpaper: {set: 'https://elsewhere.example/'},
        darkening: 500, idleMinutes: 'x',
        selfAppId: 'x; reboot',
        evil: true
    }, {});
    assert.equal(c.ha.url, 'http://ha.local:8123');
    assert.equal(c.ha.token, 'abc');
    assert.equal(c.weather.source, 'internet');
    assert.equal(c.weather.city.length, 40);
    assert.equal(c.weather.unit, lumen.DEFAULTS.weather.unit);
    assert.equal(c.weather.lat, 45.1235);
    assert.equal(c.info.length, 4);
    assert.equal(c.info[0].icon, 'bolt');
    assert.equal(c.info[1].icon, 'dot');
    assert.deepEqual(c.hidden, ['ok.slug']);
    assert.deepEqual(c.order, ['a', 'b']);
    assert.equal(c.wallpaper.set, lumen.DEFAULTS.wallpaper.set);
    assert.equal(c.darkening, 100);
    assert.equal(c.idleMinutes, lumen.DEFAULTS.idleMinutes);
    assert.equal(c.selfAppId, lumen.DEFAULTS.selfAppId);
    assert.equal(c.evil, undefined);
});

test('cleanConfig keeps the token when left blank and clears it only when asked', () => {
    const old = {ha: {url: 'http://ha:8123', token: 'secret'}};
    assert.equal(lumen.cleanConfig({ha: {token: '   '}}, old).ha.token, 'secret');
    assert.equal(lumen.cleanConfig({ha: {clearToken: true}}, old).ha.token, '');
    assert.equal(lumen.cleanConfig({ha: {url: 'javascript:alert(1)'}}, old).ha.url, 'http://ha:8123');
    assert.equal(lumen.cleanConfig(null, old).ha.token, 'secret');
});

test('removableIn follows Vetro\'s rule: user package, removable, nothing protected, never Vetro or Lumen', () => {
    const inv = [
        {appId: 'AbCdEfGhIj.App', packageId: 'AbCdEfGhIj', system: false, removable: true},
        {appId: 'com.samsung.tv.store', packageId: 'store', system: true, removable: true},
        {appId: 'KlMnOpQrSt.App', packageId: 'KlMnOpQrSt', system: false, removable: false},
        {appId: 'UvWxYz0123.Main', packageId: 'UvWxYz0123', system: false, removable: true},
        {appId: 'UvWxYz0123.Service', packageId: 'UvWxYz0123', system: false, removable: true, protected: true},
        {appId: 'vetrotvapp.Vetro', packageId: 'vetrotvapp', system: false, removable: true},
        {appId: 'LumenTV001.Lumen', packageId: 'LumenTV001', system: false, removable: true}
    ];
    assert.equal(lumen.removableIn(inv, 'AbCdEfGhIj.App', 'LumenTV001.Lumen'), true);
    assert.equal(lumen.removableIn(inv, 'com.samsung.tv.store', 'LumenTV001.Lumen'), false);
    assert.equal(lumen.removableIn(inv, 'KlMnOpQrSt.App', 'LumenTV001.Lumen'), false);
    assert.equal(lumen.removableIn(inv, 'UvWxYz0123.Main', 'LumenTV001.Lumen'), false, 'a protected app in the package');
    assert.equal(lumen.removableIn(inv, 'vetrotvapp.Vetro', 'LumenTV001.Lumen'), false);
    assert.equal(lumen.removableIn(inv, 'LumenTV001.Lumen', 'LumenTV001.Lumen'), false);
    assert.equal(lumen.removableIn(inv, 'Missing000.App', 'LumenTV001.Lumen'), false);
});

test('only the TV itself may call the Home', () => {
    const own = ['127.0.0.1', '::1', '192.168.1.20'];
    assert.equal(lumen.isOwnAddress('::ffff:192.168.1.20', own), true);
    assert.equal(lumen.isOwnAddress('127.0.0.1', own), true);
    assert.equal(lumen.isOwnAddress('192.168.1.21', own), false);
    assert.equal(lumen.isOwnAddress(undefined, own), false);
});

test('a page from another origin is refused', () => {
    const own = ['127.0.0.1', '::1', '192.168.1.20'];
    for (const ok of [undefined, '', 'null', 'file://', 'http://192.168.1.20:8131', 'http://localhost:8131', 'http://[::1]:8131']) {
        assert.equal(lumen.originAllowed(ok, own), true, String(ok));
    }
    for (const bad of ['http://192.168.1.21:8131', 'https://192.168.1.20', 'http://evil.example', 'http://192.168.1.20.evil.example',
        'http://192.168.1.20:8131/path', 'chrome-extension://x']) {
        assert.equal(lumen.originAllowed(bad, own), false, bad);
    }
});

test('every wallpaper set names four files with a fixed SHA-256 on raw.githubusercontent.com', () => {
    for (const [name, set] of Object.entries(lumen.WALL_SETS)) {
        assert.match(set.base, /^https:\/\/raw\.githubusercontent\.com\/(rorygallagher2024\/glasshouse-wallpapers\/v2|itsjustdeepred\/lumen\/main\/wallpapers\/hearth)\/$/, name);
        assert.deepEqual(Object.keys(set.files).sort(), ['afternoon', 'evening', 'morning', 'night'], name);
        for (const [file, sha] of Object.values(set.files)) {
            assert.match(file, /^[a-z/]+\.jpg$/, name);
            assert.match(sha, /^[0-9a-f]{64}$/, name);
        }
    }
});

const helperScript = path.join(__dirname, '../scripts/build-lumen-helper.cjs');
if (fs.existsSync(helperScript)) test('helper verification compares the DLL, its declared hash and its runtimeconfig', () => {
    const {verifyHelper} = require(helperScript);
    const crypto = require('crypto');
    const dll = Buffer.from('managed helper fixture'), rc = Buffer.from('{"runtimeOptions":{}}');
    const sha = crypto.createHash('sha256').update(dll).digest('hex');
    const file = (d, s, r) => JSON.stringify({sha256: s, dll: d.toString('base64'), runtimeconfig: r.toString('base64')});
    assert.equal(verifyHelper(dll, rc, file(dll, sha, rc)).rebuilt, sha);
    assert.throws(() => verifyHelper(dll, rc, file(Buffer.from('other DLL'), sha, rc)), /SHA-256 mismatch/);
    assert.throws(() => verifyHelper(dll, rc, file(dll, '0'.repeat(64), rc)), /declares/);
    assert.throws(() => verifyHelper(dll, rc, file(dll, sha, Buffer.from('{}'))), /runtimeconfig/);
});
