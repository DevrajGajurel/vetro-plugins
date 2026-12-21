'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path');
const {EventEmitter} = require('events');

const folder = path.join(__dirname, '../plugins/notification-center');
const create = require(path.join(folder, 'index.js'));
const examples = JSON.parse(fs.readFileSync(path.join(folder, 'examples.json'), 'utf8'));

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

test('POST validate endpoint tests', async () => {
    const shard = start();
    try {
        // 1. {message:'ola'} gives code 200 and json.ok true
        const r1 = await call(shard, 'POST', 'validate', {message: 'ola'});
        assert.equal(r1.code, 200);
        assert.equal(r1.json.ok, true);

        // 2. without message gives ok false and error 'message is required'
        const r2 = await call(shard, 'POST', 'validate', {});
        assert.equal(r2.json.ok, false);
        assert.equal(r2.json.error, 'message is required');

        // 3. {message:'x',ttl:5000} gives ok false error 'ttl must be 1-3600'
        const r3 = await call(shard, 'POST', 'validate', {message: 'x', ttl: 5000});
        assert.equal(r3.json.ok, false);
        assert.equal(r3.json.error, 'ttl must be 1-3600');

        // 4. {message:'x',priority:'urgent'} gives ok false
        const r4 = await call(shard, 'POST', 'validate', {message: 'x', priority: 'urgent'});
        assert.equal(r4.json.ok, false);

        // 5. text 'nao json' gives code 400
        const r5 = await call(shard, 'POST', 'validate', 'nao json');
        assert.equal(r5.code, 400);

        // 6. after a valid validate, shard.status().queued is 0
        const r6 = await call(shard, 'POST', 'validate', {message: 'valid message'});
        assert.equal(r6.code, 200);
        assert.equal(r6.json.ok, true);
        assert.equal(shard.status().queued, 0);

    } finally {
        if (shard.stop) shard.stop();
    }
});
