'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const {EventEmitter} = require('events');

const folder = path.join(__dirname, '../plugins/notification-center');
const create = require(path.join(folder, 'index.js'));

function start(box, secondMs) {
    box = box || {settings: {defaultMode: 'banner'}};
    const shard = create({
        id: 'notification-center', dir: fs.mkdtempSync(path.join(os.tmpdir(), 'nc-queue-')),
        config: {get: () => JSON.parse(JSON.stringify(box)), set: v => { const c = JSON.parse(JSON.stringify(v)); Object.keys(box).forEach(k => delete box[k]); Object.assign(box, c); }},
        queueFile: path.join(os.tmpdir(), 'nc-queue-q-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.json'),
        overlay: {dir: fs.mkdtempSync(path.join(os.tmpdir(), 'nc-queue-ovl-')), secondMs: secondMs || 1000},
        execute: () => Promise.resolve({stdout: 'started'})
    });
    if (shard.start) shard.start();
    return shard;
}

function call(shard, method, sub, body, headers) {
    return new Promise((resolve, reject) => {
        const req = new EventEmitter();
        req.method = method; req.url = '/' + sub; req.headers = headers || {}; req.destroy = () => {};
        const res = {writeHead(code) { this.code = code; }, end(text) { let j = null; try { j = JSON.parse(text); } catch (e) { /* not JSON */ } resolve({code: this.code, json: j, text}); }};
        if (!shard.route(req, res, sub)) return reject(new Error('route not handled: ' + method + ' ' + sub));
        setImmediate(() => { if (body != null) req.emit('data', Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))); req.emit('end'); });
    });
}

test('GET queue on an empty hub: every lane empty and nothing waiting', async () => {
    const shard = start();
    try {
        const r = await call(shard, 'GET', 'queue');
        assert.equal(r.code, 200);
        assert.deepEqual(Object.keys(r.json.lanes).sort(), ['bar', 'corner', 'panel']);
        for (const lane of ['bar', 'corner', 'panel']) {
            assert.equal(r.json.lanes[lane].showing, null, lane);
            assert.deepEqual(r.json.lanes[lane].waiting, [], lane);
        }
        assert.deepEqual(r.json.waiting, []);

        const api = (await call(shard, 'GET', 'api')).json;
        assert.ok(api.endpoints.some(e => e.method === 'GET' && e.path === 'queue'));
    } finally {
        if (shard.stop) shard.stop();
    }
});

test('a waiting notification appears with status waiting, and its source key never appears', async () => {
    const shard = start();
    try {
        await call(shard, 'POST', 'profiles', {source: 'door', key: 'queue-secret-key-1'});
        const sent = await call(shard, 'POST', 'notify', {message: 'waiting one', title: 'Waiting title', mode: 'full', open: false, group: false, source: 'door', category: 'goal', replace: 'wait-1', key: 'queue-secret-key-1'});
        assert.equal(sent.code, 200);
        assert.equal(sent.json.status, 'queued');

        const r = await call(shard, 'GET', 'queue');
        assert.equal(r.code, 200);
        assert.equal(r.json.waiting.length, 1);
        const item = r.json.waiting[0];
        assert.equal(item.id, sent.json.id);
        assert.equal(item.source, 'door');
        assert.equal(item.category, 'goal');
        assert.equal(item.title, 'Waiting title');
        assert.equal(item.replace, 'wait-1');
        assert.equal(item.status, 'waiting');
        assert.equal(typeof item.lane, 'string');
        assert.ok(Number.isInteger(item.expiresInS) && item.expiresInS > 0, 'expiresInS: ' + item.expiresInS);
        assert.deepEqual(Object.keys(item).sort(), ['category', 'expiresInS', 'id', 'lane', 'replace', 'source', 'status', 'title']);

        assert.ok(!r.text.includes('queue-secret-key-1'), 'the response must not contain the source key');
        assert.ok(!/"key"\s*:/.test(r.text), 'the response must not contain a key field');
    } finally {
        if (shard.stop) shard.stop();
    }
});

test('a scene on screen is showing and the next one waits in its lane, with no scene body or key in the answer', async () => {
    const shard = start();
    try {
        const secret = 'SCENESECRET42';
        const mini = text => ({area: {w: 300, h: 100, anchor: 'tl'}, hold: 30, els: [{t: 'box', x: 0, y: 0, w: 300, h: 100, c: '112233'}, {t: 'text', x: 0, y: 0, w: 300, h: 40, c: 'ffffff', s: 30, v: text}]});
        await call(shard, 'POST', 'profiles', {source: 'scenesrc', key: 'scene-secret-key-9'});
        const head = {'x-nc-key': 'scene-secret-key-9'};
        const first = await call(shard, 'POST', 'notify', {message: 'first message', title: 'First title', source: 'scenesrc', category: 'testcat', replace: 'first-key', lane: 'bar', group: false, scene: mini(secret)}, head);
        assert.equal(first.code, 200, first.text);
        assert.equal(first.json.status, 'shown');
        const second = await call(shard, 'POST', 'notify', {message: 'second message', title: 'Second title', source: 'scenesrc', category: 'testcat', replace: 'second-key', lane: 'bar', group: false, scene: mini(secret)}, head);
        assert.equal(second.code, 200, second.text);
        assert.equal(second.json.status, 'queued');

        const r = await call(shard, 'GET', 'queue');
        assert.equal(r.code, 200);
        const showing = r.json.lanes.bar.showing;
        assert.ok(showing, 'the bar has something on screen');
        assert.deepEqual([showing.id, showing.source, showing.category, showing.title, showing.replace, showing.status, showing.lane], [first.json.id, 'scenesrc', 'testcat', 'First title', 'first-key', 'showing', 'bar']);
        assert.ok(showing.expiresInS > 0, 'showing expiresInS: ' + showing.expiresInS);

        assert.equal(r.json.lanes.bar.waiting.length, 1);
        const waiting = r.json.lanes.bar.waiting[0];
        assert.deepEqual([waiting.id, waiting.source, waiting.category, waiting.title, waiting.replace, waiting.status, waiting.lane], [second.json.id, 'scenesrc', 'testcat', 'Second title', 'second-key', 'waiting', 'bar']);
        assert.ok(waiting.expiresInS > 0, 'waiting expiresInS: ' + waiting.expiresInS);
        assert.deepEqual(r.json.waiting, [], 'scenes wait in their lane, not in the notification queue');
        assert.equal(r.json.lanes.corner.showing, null);
        assert.equal(r.json.lanes.panel.showing, null);

        assert.ok(!r.text.includes(secret), 'the response must not contain the scene body');
        assert.ok(!r.text.includes('"els"'), 'the response must not contain scene elements');
        assert.ok(!r.text.includes('scene-secret-key-9'), 'the response must not contain the source key');
        assert.ok(!/"key"\s*:/.test(r.text), 'the response must not contain a key field');
    } finally {
        if (shard.stop) shard.stop();
    }
});
