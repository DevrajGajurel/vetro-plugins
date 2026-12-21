'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const {EventEmitter} = require('events');

const folder = path.join(__dirname, '../plugins/notification-center');
const create = require(path.join(folder, 'index.js'));
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function start(box) {
    box = box || {settings: {defaultMode: 'banner'}};
    const shard = create({
        id: 'notification-center', dir: fs.mkdtempSync(path.join(os.tmpdir(), 'nc-dnd-')),
        config: {get: () => JSON.parse(JSON.stringify(box)), set: v => { const c = JSON.parse(JSON.stringify(v)); Object.keys(box).forEach(k => delete box[k]); Object.assign(box, c); }},
        queueFile: path.join(os.tmpdir(), 'nc-dnd-q-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.json'),
        execute: () => Promise.reject(new Error('no exec'))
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

test('POST/GET dnd endpoint tests', async () => {
    const shard = start();
    try {
        // 1. initially off: GET dnd gives active false, until null, minutesLeft 0
        const r0 = await call(shard, 'GET', 'dnd');
        assert.equal(r0.code, 200);
        assert.equal(r0.json.active, false);
        assert.equal(r0.json.until, null);
        assert.equal(r0.json.minutesLeft, 0);

        // 2. POST {minutes:30} turns it on for 30 minutes
        const before = Date.now();
        const r1 = await call(shard, 'POST', 'dnd', {minutes: 30});
        assert.equal(r1.code, 200);
        assert.equal(r1.json.ok, true);
        assert.equal(r1.json.active, true);
        assert.equal(r1.json.minutesLeft, 30);
        assert.ok(r1.json.until - before > 29 * 60000 && r1.json.until - before <= 30 * 60000 + 5000);
        const r1g = await call(shard, 'GET', 'dnd');
        assert.equal(r1g.json.active, true);
        assert.equal(r1g.json.minutesLeft, 30);
        assert.equal(r1g.json.until, r1.json.until);

        // 3. while active, a normal notification is suppressed with reason 'do not disturb' and is not queued
        const held = await call(shard, 'POST', 'notify', {message: 'held one', mode: 'full', group: false});
        assert.equal(held.code, 200);
        assert.equal(held.json.status, 'suppressed');
        assert.equal(held.json.reason, 'do not disturb');
        assert.equal(held.json.suppressed, 'do not disturb');
        assert.ok(!(await call(shard, 'GET', 'notifications')).json.notifications.some(n => n.message === 'held one'));
        const rec = (await call(shard, 'GET', 'recent')).json.recent.find(n => n.message === 'held one');
        assert.equal(rec.status, 'suppressed');
        assert.equal(rec.reason, 'do not disturb');

        // 4. priority high still passes while active
        const urgent = await call(shard, 'POST', 'notify', {message: 'urgent one', mode: 'full', group: false, priority: 'high'});
        assert.equal(urgent.code, 200);
        assert.equal(urgent.json.status, 'queued');
        assert.equal(urgent.json.suppressed, undefined);
        assert.ok((await call(shard, 'GET', 'notifications')).json.notifications.some(n => n.message === 'urgent one'));

        // 5. another value gives 400 and leaves the state as it was
        for (const bad of [{minutes: 45}, {minutes: 10}, {minutes: -30}, {minutes: '30'}, {}, {minutes: null}]) {
            const r = await call(shard, 'POST', 'dnd', bad);
            assert.equal(r.code, 400, 'minutes: ' + JSON.stringify(bad));
        }
        const rBad = await call(shard, 'POST', 'dnd', 'nao json');
        assert.equal(rBad.code, 400);
        assert.equal((await call(shard, 'GET', 'dnd')).json.active, true);

        // 6. GET api lists the two dnd routes
        const api = (await call(shard, 'GET', 'api')).json;
        assert.ok(api.endpoints.some(e => e.method === 'GET' && e.path === 'dnd'));
        assert.ok(api.endpoints.some(e => e.method === 'POST' && e.path === 'dnd'));

        // 7. POST {minutes:0} turns it off and a normal notification is queued again
        const off = await call(shard, 'POST', 'dnd', {minutes: 0});
        assert.equal(off.code, 200);
        assert.equal(off.json.active, false);
        assert.equal(off.json.until, null);
        assert.equal(off.json.minutesLeft, 0);
        assert.equal((await call(shard, 'GET', 'dnd')).json.active, false);
        const through = await call(shard, 'POST', 'notify', {message: 'through again', mode: 'full', group: false});
        assert.equal(through.json.status, 'queued');
        assert.ok((await call(shard, 'GET', 'notifications')).json.notifications.some(n => n.message === 'through again'));

    } finally {
        if (shard.stop) shard.stop();
    }
});

test('dnd survives a restart through ctx.config', async () => {
    const box = {settings: {defaultMode: 'banner'}};
    const first = start(box);
    const on = await call(first, 'POST', 'dnd', {minutes: 60});
    assert.equal(on.json.active, true);
    assert.ok(box.dndUntil > Date.now(), 'the until time is kept in the saved configuration');
    if (first.stop) first.stop();

    const second = start(box);
    try {
        const g = await call(second, 'GET', 'dnd');
        assert.equal(g.json.active, true);
        assert.ok(g.json.minutesLeft >= 59 && g.json.minutesLeft <= 60);
        assert.equal(g.json.until, box.dndUntil);
        const held = await call(second, 'POST', 'notify', {message: 'held after restart', mode: 'full', group: false});
        assert.equal(held.json.status, 'suppressed');
        assert.equal(held.json.reason, 'do not disturb');
    } finally {
        if (second.stop) second.stop();
    }
});

test('dnd expires on its own', async () => {
    const box = {settings: {defaultMode: 'banner'}, dndUntil: Date.now() + 1200};
    const shard = start(box);
    try {
        const g1 = await call(shard, 'GET', 'dnd');
        assert.equal(g1.json.active, true);
        await wait(1500);
        const g2 = await call(shard, 'GET', 'dnd');
        assert.equal(g2.code, 200);
        assert.equal(g2.json.active, false);
        assert.equal(g2.json.until, null);
        assert.equal(g2.json.minutesLeft, 0);
        assert.equal(box.dndUntil, 0);
        const through = await call(shard, 'POST', 'notify', {message: 'after expiry', mode: 'full', group: false});
        assert.equal(through.json.status, 'queued');
    } finally {
        if (shard.stop) shard.stop();
    }
});
