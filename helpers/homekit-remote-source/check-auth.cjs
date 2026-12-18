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
    const id = 'homekit-tv-remote';
    const shardDir = path.join(dir, id);
    const helper = path.join(shardDir, 'homekit-remote-0.2.4.cjs');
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
        fs.mkdirSync(shardDir);
        const source = path.join(__dirname, '../../plugins', id);
        for (const file of ['manifest.json', 'index.js']) fs.copyFileSync(path.join(source, file), path.join(shardDir, file));
        fs.copyFileSync(path.join(__dirname, '../homekit-remote-0.2.4.cjs'), helper);
        function runtime(ctx, options) {
            return {start() {}, stop() {}, pairingInfo: () => paired ? null : render,
                status: () => ({state: 'advertising', name: options.accessoryName, paired})};
        }
        runtime.makeQr = info => { assert.equal(info, render); return '<svg />'; };
        const {PluginHost} = require(path.join(path.dirname(authPath), 'plugin-host.js'));
        const host = new PluginHost({dir});
        host._loadFolder(id, shardDir);
        require.cache[require.resolve(helper)] = {loaded: true, exports: runtime};
        let config = {username: 'test-accessory', pairingFixture: {retained: true}};
        instance = host.entries[id].def.create({
            dir: shardDir, config: {get: () => structuredClone(config), set: value => { config = value; }}
        });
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

        host.entries[id].instance = instance;
        const pageToken = host._openSession(id);
        const endpoint = '/plugins/' + id + '/s/' + pageToken + '/api/accessory-name';
        function nameRequest(url, method = 'GET', body = '', navigationCookie) {
            const req = Object.assign(Readable.from([Buffer.from(body)]), {
                url, method, socket: {remoteAddress: '192.0.2.10'},
                headers: {host: '192.0.2.20:8099', origin: navigationCookie === undefined ? 'null' : undefined,
                    cookie: navigationCookie, 'content-type': 'application/json'}
            });
            return new Promise(resolve => {
                const res = {
                    setHeader() {},
                    writeHead(code) { this.statusCode = code; this.headersSent = true; },
                    end(data) { resolve({code: this.statusCode, data: url.endsWith('/ui') ? data : JSON.parse(data)}); }
                };
                function json(response, data, code = 200) {
                    response.writeHead(code);
                    response.end(JSON.stringify(data));
                }
                assert.equal(host.handle(req, res, url, json), true);
            });
        }
        const ui = endpoint.replace('accessory-name', 'ui');
        const svg = 'data:image/svg+xml;base64,' + Buffer.from('<svg />').toString('base64');
        assert.equal((await nameRequest(ui)).code, 200);
        assert.equal((await nameRequest(endpoint)).code, 403);
        assert.match((await nameRequest(ui, 'GET', '', cookie)).data, /placeholder="Samsung TV"/);
        assert.deepEqual((await nameRequest(endpoint)).data, {name: '', pending: false, paired: false, qr: svg});
        assert.equal((await nameRequest('/plugins/' + id + '/api/accessory-name', 'POST', '{"name":"Other"}')).code, 403);
        assert.equal((await nameRequest(endpoint.replace(pageToken, '0'.repeat(32)))).code, 401);
        assert.equal((await nameRequest(endpoint, 'POST', JSON.stringify({name: '🚀'.repeat(13)}))).code, 400);
        assert.equal((await nameRequest(endpoint, 'POST', ' '.repeat(513))).code, 413);
        assert.deepEqual((await nameRequest(endpoint, 'POST', '{"name":"  Living Room TV  "}')).data,
            {name: 'Living Room TV', pending: true, paired: false, qr: svg});
        assert.deepEqual(config, {username: 'test-accessory', pairingFixture: {retained: true}, accessoryName: 'Living Room TV'});
        await instance.stop();
        instance.start();
        for (let attempt = 0; attempt < 30 && instance.status().state === 'starting'; attempt++) await delay(10);
        assert.equal(instance.status().name, 'Living Room TV');
        assert.equal((await nameRequest(endpoint)).code, 403);
        await nameRequest(ui, 'GET', '', cookie);
        assert.deepEqual((await nameRequest(endpoint)).data, {name: 'Living Room TV', pending: false, paired: false, qr: svg});
        assert.deepEqual((await nameRequest(endpoint, 'POST', '{"name":""}')).data, {name: '', pending: true, paired: false, qr: svg});
        paired = true;
        assert.equal(route(request(cookie), 'pairing').code, 409);
        paired = false;
        auth.setPairingEnabled(false);
        await instance.stop();
        instance.start();
        for (let attempt = 0; attempt < 30 && instance.status().state === 'starting'; attempt++) await delay(10);
        assert.equal(instance.status().state, 'advertising');
        assert.match(route(request(cookie), 'pairing').body, /<svg \/>/);
        assert.equal(route(request(cookie), 'qr').code, 200);
        assert.equal(route(request(), 'pairing').code, 403);
        assert.equal(route(request(cookie, 'null'), 'qr').code, 403);
        assert.equal(route(request(cookie, 'http://wrong.example'), 'qr').code, 403);
        assert.equal(route(request(cookie, undefined, '127.0.0.1'), 'qr').code, 403);
        assert.equal((await nameRequest(endpoint)).code, 403);
        await nameRequest(ui, 'GET', '', '');
        assert.deepEqual((await nameRequest(endpoint)).data, {name: '', pending: false, paired: false, qr: svg});
        paired = true;
        assert.equal(route(request(cookie), 'qr').code, 409);
        assert.deepEqual((await nameRequest(endpoint)).data, {name: '', pending: false, paired: true, qr: null});
        paired = false;
        auth.setPairingEnabled(true);
        assert.equal((await nameRequest(endpoint)).code, 403);
        await nameRequest(ui, 'GET', '', cookie);
        assert.equal((await nameRequest(endpoint)).code, 200);
        auth.gate(request(cookie, undefined, '192.0.2.10', 'POST'), {writeHead() {}, end() {}}, '/auth/signout');
        assert.equal(route(request(cookie), 'qr').code, 403);
        assert.equal((await nameRequest(endpoint)).code, 403);
    } finally {
        await instance?.stop();
        delete require.cache[helper];
        if (setup === undefined) delete process.env.VETRO_AUTH_PATH;
        else process.env.VETRO_AUTH_PATH = setup;
        fs.rmSync(dir, {recursive: true, force: true});
    }
    console.log('Vetro sign-in, scoped accessory name save, and restart persistence passed.');
}

check(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });
