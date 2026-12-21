'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const {EventEmitter} = require('events');

const folder = path.join(__dirname, '../plugins/notification-center');
const create = require(path.join(folder, 'index.js'));
const manifest = JSON.parse(fs.readFileSync(path.join(folder, 'manifest.json'), 'utf8'));

function start() {
    let config = {settings: {defaultMode: 'banner'}};
    const shard = create({
        id: 'notification-center', dir: fs.mkdtempSync(path.join(os.tmpdir(), 'nc-self-')),
        config: {get: () => JSON.parse(JSON.stringify(config)), set: v => { config = JSON.parse(JSON.stringify(v)); }},
        queueFile: path.join(os.tmpdir(), 'nc-self-q-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.json'),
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

test('GET caps endpoint tests', async () => {
    const shard = start();
    try {
        const caps = await call(shard, 'GET', 'caps');
        const api = await call(shard, 'GET', 'api');

        assert.equal(caps.code, 200);
        assert.equal(caps.json.version, manifest.version);
        assert.ok(Array.isArray(caps.json.features));
        if (api.json.features.includes('validate')) assert.ok(caps.json.features.includes('validate'));
        assert.deepEqual(caps.json.features, api.json.features);
        assert.deepEqual(caps.json.modes, api.json.enums.mode);
        assert.deepEqual(caps.json.levels, api.json.enums.level);
        assert.deepEqual(caps.json.limits, {title: api.json.limits.title, message: api.json.limits.message, tickerMessage: api.json.limits.tickerMessage, queue: api.json.limits.queue});
        assert.ok(caps.text.length < api.text.length / 2);

    } finally {
        if (shard.stop) shard.stop();
    }
});
