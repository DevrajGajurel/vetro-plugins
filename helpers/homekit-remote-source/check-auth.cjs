'use strict';

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {Readable} = require('node:stream');
const {setTimeout: delay} = require('node:timers/promises');

async function check(authPath) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vetro-homekit-auth-'));
    const setup = process.env.VETRO_AUTH_PATH;
    const originalRequire = require.main.require;
    const helper = path.join(dir, 'homekit-remote-0.2.2.cjs');
    const token = 'ab'.repeat(32);
    const request = (cookie, origin, remoteAddress = '192.0.2.10', method = 'GET') =>
        ({method, headers: {host: '192.0.2.20:8099', cookie, origin}, socket: {remoteAddress}});
    const cookie = 'vetro_session=' + token;
    const render = {};
    let instance;
    let paired = false;
    try {
        process.env.VETRO_AUTH_PATH = path.join(dir, 'auth.json');
        fs.writeFileSync(process.env.VETRO_AUTH_PATH + '.mode', '{"enabled":true}');
        fs.writeFileSync(process.env.VETRO_AUTH_PATH, JSON.stringify({sessions: [{
            hash: createHash('sha256').update(token).digest('hex'),
            name: 'Browser test', seen: Date.now(), expires: Date.now() + 60000
        }]}));
        const auth = require(path.resolve(authPath));
        fs.copyFileSync(path.join(__dirname, '../homekit-remote-0.2.2.cjs'), helper);
        function runtime(ctx, options) {
            return {start() {}, stop() {}, pairingInfo: () => paired ? null : render,
                status: () => ({state: 'advertising', name: options.accessoryName, paired})};
        }
        runtime.makeQr = info => { assert.equal(info, render); return '<svg />'; };
        require.cache[require.resolve(helper)] = {loaded: true, exports: runtime};
        require.main.require = function (id) {
            return id === './auth.js' ? auth : originalRequire.call(this, id);
        };
        const create = require('../../plugins/homekit-tv-remote');
        let config = {username: 'test-accessory', pairingFixture: {retained: true}};
        instance = create({dir, config: {get: () => structuredClone(config), set: value => { config = value; }}});
        instance.start();
        for (let attempt = 0; attempt < 30 && instance.status().state === 'starting'; attempt++) await delay(10);
        assert.equal(instance.status().state, 'advertising');

        function route(req, sub) {
            const observed = {};
            assert.equal(instance.route(req, {
                writeHead(code, headers) { Object.assign(observed, {code, headers}); },
                end(body) { observed.body = body; }
            }, sub), true);
            return observed;
        }
        assert.equal(route(request(), 'ui').code, 200);
        assert.equal(route(request(), 'pairing').code, 403);
        assert.equal(route(request(cookie, 'null'), 'qr').code, 403);
        assert.equal(route(request(cookie, 'http://wrong.example'), 'qr').code, 403);
        assert.equal(route(request(undefined, undefined, '127.0.0.1'), 'qr').code, 403);
        const allowed = route(request(cookie), 'pairing');
        assert.equal(allowed.code, 200);
        assert.match(allowed.body, /<svg \/>/);
        assert.equal(allowed.headers['Cache-Control'], 'no-store');

        const {PluginHost} = require(path.join(path.dirname(authPath), 'plugin-host.js'));
        const host = new PluginHost({dir});
        const id = 'homekit-tv-remote';
        host.entries[id] = {instance, errors: 0};
        const pageToken = host._openSession(id);
        const endpoint = '/plugins/' + id + '/s/' + pageToken + '/api/accessory-name';
        function nameRequest(url, method = 'GET', body = '') {
            const req = Object.assign(Readable.from([Buffer.from(body)]), {
                url, method, headers: {origin: 'null', 'content-type': 'application/json'}
            });
            return new Promise(resolve => {
                const res = {
                    setHeader() {},
                    writeHead(code) { this.statusCode = code; this.headersSent = true; },
                    end(data) { resolve({code: this.statusCode, data: JSON.parse(data)}); }
                };
                function json(response, data, code = 200) {
                    response.writeHead(code);
                    response.end(JSON.stringify(data));
                }
                assert.equal(host.handle(req, res, url, json), true);
            });
        }
        assert.deepEqual((await nameRequest(endpoint)).data, {name: '', pending: false});
        assert.equal((await nameRequest('/plugins/' + id + '/api/accessory-name', 'POST', '{"name":"Other"}')).code, 403);
        assert.equal((await nameRequest(endpoint.replace(pageToken, '0'.repeat(32)))).code, 401);
        assert.equal((await nameRequest(endpoint, 'POST', JSON.stringify({name: '🚀'.repeat(13)}))).code, 400);
        assert.equal((await nameRequest(endpoint, 'POST', ' '.repeat(513))).code, 413);
        assert.deepEqual((await nameRequest(endpoint, 'POST', '{"name":"  Living Room TV  "}')).data,
            {name: 'Living Room TV', pending: true});
        assert.deepEqual(config, {username: 'test-accessory', pairingFixture: {retained: true}, accessoryName: 'Living Room TV'});
        await instance.stop();
        instance.start();
        for (let attempt = 0; attempt < 30 && instance.status().state === 'starting'; attempt++) await delay(10);
        assert.equal(instance.status().name, 'Living Room TV');
        assert.deepEqual((await nameRequest(endpoint)).data, {name: 'Living Room TV', pending: false});
        assert.deepEqual((await nameRequest(endpoint, 'POST', '{"name":""}')).data, {name: '', pending: true});
        paired = true;
        assert.equal(route(request(cookie), 'pairing').code, 409);
        paired = false;
        auth.gate(request(cookie, undefined, '192.0.2.10', 'POST'), {writeHead() {}, end() {}}, '/auth/signout');
        assert.equal(route(request(cookie), 'qr').code, 403);
        auth.setPairingEnabled(false);
        assert.equal(route(request(cookie), 'qr').code, 403);
        assert.equal((await nameRequest(endpoint)).code, 403);
    } finally {
        await instance?.stop();
        require.main.require = originalRequire;
        delete require.cache[helper];
        if (setup === undefined) delete process.env.VETRO_AUTH_PATH;
        else process.env.VETRO_AUTH_PATH = setup;
        fs.rmSync(dir, {recursive: true, force: true});
    }
    console.log('Vetro sign-in, scoped accessory name save, and restart persistence passed.');
}

check(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });
