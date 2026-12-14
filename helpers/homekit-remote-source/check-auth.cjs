'use strict';

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {setTimeout: delay} = require('node:timers/promises');

async function check(authPath) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vetro-homekit-auth-'));
    const setup = process.env.VETRO_AUTH_PATH;
    const originalRequire = require.main.require;
    const helper = path.join(dir, 'homekit-remote-0.2.0.cjs');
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
        fs.copyFileSync(path.join(__dirname, '../homekit-remote-0.2.0.cjs'), helper);
        function runtime() {
            return {start() {}, stop() {}, pairingInfo: () => paired ? null : render,
                status: () => ({state: 'advertising', paired})};
        }
        runtime.makeQr = info => { assert.equal(info, render); return '<svg />'; };
        require.cache[require.resolve(helper)] = {loaded: true, exports: runtime};
        require.main.require = function (id) {
            return id === './auth.js' ? auth : originalRequire.call(this, id);
        };
        const create = require('../../plugins/vetro-homekit-remote');
        instance = create({dir});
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
        paired = true;
        assert.equal(route(request(cookie), 'pairing').code, 409);
        paired = false;
        auth.gate(request(cookie, undefined, '192.0.2.10', 'POST'), {writeHead() {}, end() {}}, '/auth/signout');
        assert.equal(route(request(cookie), 'qr').code, 403);
        auth.setPairingEnabled(false);
        assert.equal(route(request(cookie), 'qr').code, 403);
    } finally {
        await instance?.stop();
        require.main.require = originalRequire;
        delete require.cache[helper];
        if (setup === undefined) delete process.env.VETRO_AUTH_PATH;
        else process.env.VETRO_AUTH_PATH = setup;
        fs.rmSync(dir, {recursive: true, force: true});
    }
    console.log('Existing Vetro sign-in validated: anonymous, cross-origin, opaque, local bypass, paired and signed-out access blocked.');
}

check(process.argv[2]).catch(error => { console.error(error); process.exitCode = 1; });
