'use strict';
// Catalog-side contract checks for the EPG alerts Shard. The full mocked tests live in the Shard's own repository.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const DIR = path.join(__dirname, '..', 'plugins', 'epg-alerts');
const factory = require(path.join(DIR, 'index.js'));

function make() {
  let store = {};
  return factory({ id: 'epg-alerts', dir: DIR, config: { get: () => store, set: s => { store = s; } } });
}
function get(shard, sub) {
  return new Promise(resolve => {
    const res = { writeHead() {}, end(body) { resolve(JSON.parse(body)); } };
    shard.route({ method: 'GET', url: '/plugins/epg-alerts/api/' + sub, headers: {}, on() {} }, res, sub);
  });
}

test('EPG alerts asks for no permissions', () => {
  assert.deepEqual(require(path.join(DIR, 'manifest.json')).permissions, []);
});

test('a fresh install follows no channel, so nothing is announced by itself', async () => {
  const shard = make();
  const state = await get(shard, 'state');
  assert.deepEqual(state.config.channels, []);
});

test('/api/last is public and never carries config', async () => {
  const shard = make();
  const last = await get(shard, 'last');
  assert.equal(last.config, undefined);
});

test('a scene the hub refuses goes out again as a text banner', async () => {
  const http = require('node:http');
  const { EventEmitter } = require('node:events');
  const original = http.request;
  const sent = [];
  http.request = (options, onResponse) => {
    const req = new EventEmitter();
    req.setTimeout = () => {};
    req.destroy = () => {};
    req.write = text => sent.push(JSON.parse(text));
    req.end = () => {
      const res = new EventEmitter();
      res.statusCode = sent.length === 1 ? 400 : 200;
      res.resume = () => {};
      onResponse(res);
      res.emit('end');
    };
    return req;
  };
  try {
    const shard = make();
    await new Promise(resolve => {
      shard.route({ method: 'POST', url: '/plugins/epg-alerts/api/test', headers: {}, on() {} }, { writeHead() {}, end: resolve }, 'test');
    });
    assert.equal(sent.length, 2);
    assert.ok(sent[0].scene);
    assert.equal(sent[1].scene, undefined);
    assert.match(sent[1].title, /^Vai começar: /);
    shard.stop();
  } finally {
    http.request = original;
  }
});
