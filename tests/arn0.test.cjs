'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var createArn0 = require('../plugins/arn0');

function setup(execute) {
    var calls = [];
    var output = { status: 0, headers: {}, body: '' };
    var shard = createArn0({
        execute: function (command, timeout) {
            calls.push({ command: command, timeout: timeout });
            return execute(command, timeout);
        }
    });
    var res = {
        writeHead: function (status, headers) {
            output.status = status;
            output.headers = headers;
        },
        end: function (body) { output.body = body; }
    };
    return { shard: shard, calls: calls, output: output, res: res };
}

function response(output) {
    return JSON.parse(output.body);
}

test('POST off runs only the fixed age-guarded Picture Off command and reports success', async function () {
    var f = setup(function () { return Promise.resolve({ stdout: 'i 0', exit_code: 0 }); });
    var resumed = false;
    var handled = f.shard.route({ method: 'POST', resume: function () { resumed = true; }, body: 'ignore this' }, f.res, 'off');
    await new Promise(setImmediate);

    assert.equal(handled, true);
    assert.equal(resumed, true);
    assert.equal(f.calls.length, 1);
    assert.equal(f.calls[0].timeout, 8000);
    assert.match(f.calls[0].command, /^\[ \$\(\( \$\(date \+%s\) - \d+ \)\) -le 15 \] && busctl --timeout=3 call /);
    assert.match(f.calls[0].command, /ChangeState s lcdoff$/);
    assert.doesNotMatch(f.calls[0].command, /ignore this/);
    assert.equal(f.output.status, 200);
    assert.deepEqual(response(f.output), { ok: true, state: 'off' });
});

test('POST wake records awake without executing a root command', function () {
    var f = setup(function () { throw new Error('wake must not execute a command'); });
    var resumed = false;
    var handled = f.shard.route({ method: 'POST', resume: function () { resumed = true; } }, f.res, 'wake');

    assert.equal(handled, true);
    assert.equal(resumed, true);
    assert.equal(f.calls.length, 0);
    assert.equal(f.output.status, 200);
    assert.deepEqual(response(f.output), { ok: true, state: 'awake' });
});

test('status reports version, current state and last action; unrelated routes are left alone', async function () {
    var f = setup(function () { return Promise.resolve({ stdout: 'i 0', exit_code: 0 }); });
    assert.equal(f.shard.route({ method: 'POST' }, f.res, 'off'), true);
    await new Promise(setImmediate);

    var statusRes = { writeHead: function () {}, end: function (body) { this.body = body; } };
    assert.equal(f.shard.route({ method: 'GET' }, statusRes, 'status'), true);
    var status = JSON.parse(statusRes.body);
    assert.equal(status.ok, true);
    assert.equal(status.version, '0.1.2');
    assert.equal(status.state, 'off');
    assert.equal(status.last.action, 'off');
    assert.equal(status.last.ok, true);
    assert.equal(typeof status.last.at, 'number');

    assert.equal(f.shard.route({ method: 'GET' }, statusRes, 'off'), false);
    assert.equal(f.shard.route({ method: 'POST' }, statusRes, 'unknown'), false);
    assert.equal(f.shard.route({ method: 'POST' }, statusRes, 'status'), false);

    assert.equal(f.shard.route({ method: 'POST' }, statusRes, 'wake'), true);
    assert.equal(f.shard.status().state, 'awake');
});

test('a refused command and an unavailable agent are reported as failures', async function () {
    var refused = setup(function () { return Promise.resolve({ stdout: '', exit_code: 1 }); });
    refused.shard.route({ method: 'POST' }, refused.res, 'off');
    await new Promise(setImmediate);
    assert.equal(refused.output.status, 502);
    assert.deepEqual(response(refused.output), { ok: false, reason: 'refused' });

    var unavailable = setup(function () { return Promise.reject(new Error('agent unavailable')); });
    unavailable.shard.route({ method: 'POST' }, unavailable.res, 'off');
    await new Promise(setImmediate);
    assert.equal(unavailable.output.status, 503);
    assert.deepEqual(response(unavailable.output), { ok: false, reason: 'agent-unavailable' });
});
