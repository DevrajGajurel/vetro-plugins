'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const rules = require('../plugins/notification-center/rules.js');

const p = (cats, extra) => rules.sanitizeProfile(Object.assign({categories: cats}, extra), s => s);

test('a rule keeps the new fields; more than 12 categories fit', () => {
    const many = {};
    for (let i = 0; i < 60; i++) { many['c' + i] = {mode: 'off'}; }
    assert.equal(Object.keys(p(many).categories).length, 48);
    assert.deepEqual(p({golo: {mode: 'ticker', position: 'bottom', sound: 'none', force: true, x: 1}}).categories.golo,
        {mode: 'ticker', position: 'bottom', sound: 'none', force: true});
    assert.deepEqual(p({golo: {force: true}}).categories, {});
});

test('without force the sender wins; with force the rule wins', () => {
    const body = {category: 'golo', mode: 'panel', duration: 20};
    const free = rules.applyProfile(body, p({golo: {mode: 'ticker', duration: 5}}));
    assert.equal(free.mode, 'panel');
    assert.equal(free.ruled.mode, '');
    const fixed = rules.applyProfile(body, p({golo: {mode: 'ticker', duration: 5, force: true}}));
    assert.equal(fixed.mode, 'ticker');
    assert.equal(fixed.duration, 5);
    assert.equal(fixed.ruled.mode, 'ticker');
});

test('a numbered category falls back to the one without the number', () => {
    const prof = p({golo: {mode: 'ticker', force: true}, 'golo-7': {mode: 'off'}});
    assert.equal(rules.applyProfile({category: 'golo-2250'}, prof).ruled.mode, 'ticker');
    assert.equal(rules.applyProfile({category: 'golo-7'}, prof).ruled.off, true);
    assert.equal(rules.applyProfile({category: 'golo-contra'}, prof).ruled.mode, '');
});

test('a sender cannot set ruled itself', () => {
    assert.equal(rules.applyProfile({ruled: {off: true}}, null).ruled, undefined);
});

const path = require('path'), fs = require('fs'), os = require('os');
const {EventEmitter} = require('events');
const create = require('../plugins/notification-center/index.js');

function hub(settings) {
    let config = settings ? {settings} : {};
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nc-rules-'));
    const shard = create({
        id: 'notification-center', dir: fs.mkdtempSync(path.join(os.tmpdir(), 'nc-rules-shard-')),
        config: {get: () => JSON.parse(JSON.stringify(config)), set: v => { config = v; }},
        queueFile: path.join(dir, 'queue.json'), overlay: {dir, secondMs: 0}, sound: {gapMs: 0, waitMs: 0, songScale: 0.01},
        execute: () => Promise.resolve({exit_code: 0, stdout: '', stderr: ''})
    });
    if (shard.start) shard.start();
    const post = (sub, body) => new Promise((resolve, reject) => {
        const req = new EventEmitter(); req.method = 'POST'; req.url = '/' + sub; req.headers = {}; req.destroy = () => {};
        const res = {writeHead(c) { this.code = c; }, setHeader() {}, end(t) { resolve(Object.assign({code: this.code}, JSON.parse(t))); }};
        if (!shard.route(req, res, sub)) return reject(new Error('no route ' + sub));
        setImmediate(() => { req.emit('data', Buffer.from(JSON.stringify(body))); req.emit('end'); });
    });
    return {post, job: () => fs.readFileSync(path.join(dir, 'job.json'), 'utf8'), stop: () => shard.stop && shard.stop()};
}
const SCENE = {area: {w: 300, h: 100, anchor: 'tl'}, hold: 30, els: [{t: 'box', x: 0, y: 0, w: 300, h: 100, c: '112233'}]};
const note = extra => Object.assign({source: 'demo', category: 'goal-7', title: 't', message: 'm', scene: SCENE, mode: 'panel', sound: 'alert'}, extra);

test('hub: a forced rule beats the scene, look, sound and oneSound of the Shard', async () => {
    const h = hub({oneSound: 'chime'});
    await h.post('profiles', {source: 'demo', categories: {goal: {mode: 'ticker', position: 'bottom', sound: 'soft', duration: 5, force: true}}});
    const r = await h.post('notify', note());
    assert.deepEqual(r.effective, {mode: 'ticker', sound: 'soft', volume: r.effective.volume, duration: 5});
    h.stop();
});

test('hub: without force the scene stays; off turns it off; preview is used once', async () => {
    const h = hub();
    await h.post('profiles', {source: 'demo', categories: {goal: {mode: 'ticker'}}});
    assert.equal((await h.post('notify', note())).effective.mode, 'scene');
    assert.equal((await h.post('rules/preview', {source: 'demo', category: 'goal-7', rule: {mode: 'off'}})).code, 200);
    assert.equal((await h.post('notify', note({category: 'news'}))).effective.mode, 'scene');
    const off = await h.post('notify', note());
    assert.equal(off.status, 'suppressed');
    assert.equal(off.reason, 'turned off');
    assert.equal((await h.post('notify', note({replace: 'x'}))).effective.mode, 'scene');
    h.stop();
});

test('hub: a forced banner stays the Samsung banner with bannerAsOverlay on', async () => {
    const h = hub({bannerAsOverlay: true});
    assert.equal((await h.post('notify', note({scene: undefined, mode: 'banner'}))).effective.mode, 'overlay');
    await h.post('profiles', {source: 'demo', mode: 'banner', force: true});
    assert.equal((await h.post('notify', note({message: 'n'}))).effective.mode, 'banner');
    h.stop();
});
