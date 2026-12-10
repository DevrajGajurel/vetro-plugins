'use strict';
// The optional .NET proxy engine of the Ad-free YouTube Shard: the user's choice of engine (engine.js), the service adapter
// (dotnet-proxy.js), the Shard's UI and route, and, when YOUTUBE_PROXY_DLL names a built VetroYouTubeProxy.dll (CI:
// scripts/build-youtube-proxy-helper.cjs --check, with a .NET 6 runtime), the same requests through proxy.js and the .NET proxy.
// No TV is used: root commands go to a fake execute(), and "YouTube" is a local TLS server with a throwaway certificate.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');
const tls = require('tls');
const http = require('http');
const zlib = require('zlib');
const crypto = require('crypto');
const cp = require('child_process');

const pluginFolder = path.join(__dirname, '../plugins/youtube');
const engineLib = require('../plugins/youtube/engine.js');
const dotnetLib = require('../plugins/youtube/dotnet-proxy.js');
const proxyLib = require('../plugins/youtube/proxy.js');
const inject = require('../plugins/youtube/inject.js');
const setup = require('../plugins/youtube/setup.js');
const scriptLib = require('../plugins/youtube/userscript.js');
const shardFactory = require('../plugins/youtube/index.js');

const builtDll = process.env.YOUTUBE_PROXY_DLL || '';
const decodeShell = (command) => Buffer.from(command.split(' ')[1], 'base64').toString('utf8');

function freePort() {
    return new Promise((resolve) => {
        const probeServer = net.createServer();
        probeServer.listen(0, '127.0.0.1', () => { const port = probeServer.address().port; probeServer.close(() => resolve(port)); });
    });
}

// ---- engine.js: the user chooses, nothing changes by itself ----

function fakeEngine(extra) {
    const engine = {
        calls: [], up: false, live: 0, listenError: null,
        listen(cb) { engine.calls.push('listen'); setImmediate(() => { if (engine.listenError) return cb(engine.listenError); engine.up = true; cb(null); }); },
        close(hard) { engine.calls.push(hard ? 'close-hard' : 'close'); engine.up = false; },
        listening() { return engine.up; },
        stats() { return { live: engine.live }; }
    };
    return Object.assign(engine, extra);
}

function makeEngine(selected) {
    const nodeEngine = fakeEngine();
    const dotnetEngine = fakeEngine({ port: 8102 });
    dotnetEngine.stop = () => { dotnetEngine.calls.push('stop'); dotnetEngine.up = false; return Promise.resolve(); };
    dotnetEngine.verify = () => (dotnetEngine.listenError ? Promise.reject(dotnetEngine.listenError) : Promise.resolve());
    dotnetEngine.info = () => ({ ready: dotnetEngine.up });
    const events = [];
    let idle = true;
    const facade = engineLib.create({
        selected, node: nodeEngine, nodePort: 8101, dotnet: dotnetEngine,
        log: (message) => events.push('log ' + message),
        idle: () => Promise.resolve(idle),
        onSwitch: () => { events.push('switch to port ' + facade.port()); return Promise.resolve(); }
    });
    return { facade, nodeEngine, dotnetEngine, events, setIdle: (value) => { idle = value; } };
}

const listenOn = (facade) => new Promise((resolve) => facade.listen((error) => resolve(error || null)));

test('engine: Node.js is the default; choosing .NET starts it, points the TV entry at it, then stops Node.js, and back', async () => {
    const { facade, nodeEngine, dotnetEngine, events } = makeEngine(undefined);
    assert.deepEqual([facade.engine(), facade.port()], ['node', 8101]);
    assert.equal(await listenOn(facade), null);
    const state = await facade.select('dotnet');
    assert.deepEqual(state, { ok: true, engine: 'dotnet' });
    assert.equal(facade.port(), 8102);
    assert.deepEqual(dotnetEngine.calls, ['listen']);
    assert.ok(events.includes('switch to port 8102'), 'the TV entry is pointed at the new engine before the old one goes');
    assert.deepEqual(nodeEngine.calls, ['listen', 'close']);
    const back = await facade.select('node');
    assert.deepEqual(back, { ok: true, engine: 'node' });
    assert.deepEqual(dotnetEngine.calls.slice(-1), ['stop'], 'the .NET service stops when the user leaves it');
    assert.equal((await facade.select('java')).ok, false);
});

test('engine: while YouTube uses the proxy a change is refused and nothing is started or stopped', async () => {
    const { facade, nodeEngine, dotnetEngine, setIdle } = makeEngine('node');
    await listenOn(facade);
    setIdle(false);
    const state = await facade.select('dotnet');
    assert.equal(state.ok, false);
    assert.match(state.error, /close it, then choose again/);
    assert.equal(facade.engine(), 'node');
    assert.deepEqual(dotnetEngine.calls, []);
    assert.deepEqual(nodeEngine.calls, ['listen']);
});

test('engine: if the chosen engine cannot start, the one in use keeps serving and the other is not left half-started', async () => {
    const { facade, nodeEngine, dotnetEngine, events } = makeEngine('node');
    await listenOn(facade);
    dotnetEngine.listenError = new Error('this TV has no .NET runtime (/usr/bin/dotnet)');
    const state = await facade.select('dotnet');
    assert.deepEqual([state.ok, state.engine], [false, 'node']);
    assert.match(state.error, /no \.NET runtime/);
    assert.equal(nodeEngine.up, true);
    assert.deepEqual(dotnetEngine.calls, ['listen', 'stop']);
    assert.ok(!events.some((line) => /switch to/.test(line)), 'the TV entry is left alone');
});

test('engine: .NET chosen and not running at start stays chosen: no automatic change to Node.js', async () => {
    const { facade, nodeEngine, dotnetEngine } = makeEngine('dotnet');
    dotnetEngine.listenError = new Error('this TV has no .NET runtime (/usr/bin/dotnet)');
    const error = await listenOn(facade);
    assert.match(error.message, /no \.NET runtime/);
    assert.deepEqual([facade.engine(), facade.port(), facade.listening()], ['dotnet', 8102, false]);
    assert.deepEqual(nodeEngine.calls, [], 'Node.js is never started behind the user\'s back');
    await assert.rejects(facade.verify(), /no \.NET runtime/, 'so YouTube is not started with the proxy flags');
    // The user can still choose Node.js: nothing listens, so the choice takes effect at once.
    const state = await facade.select('node');
    assert.deepEqual(state, { ok: true, engine: 'node' });
    assert.deepEqual(dotnetEngine.calls.slice(-1), ['stop']);
});

test('engine: switching the Shard off keeps the .NET service; Remove certificate and files stops both engines', async () => {
    const { facade, nodeEngine, dotnetEngine } = makeEngine('dotnet');
    await listenOn(facade);
    facade.close(false);
    assert.deepEqual(dotnetEngine.calls, ['listen', 'close'], 'close(false) only stops watching (see dotnet-proxy.js)');
    facade.close(true);
    assert.deepEqual(dotnetEngine.calls.slice(-1), ['close-hard']);
    assert.deepEqual(nodeEngine.calls, ['close-hard']);
});

// ---- dotnet-proxy.js ----

const scriptOptions = { port: 8102, sha256: 'a'.repeat(64), runtimeconfig: '{"runtimeOptions":{}}' };

test('dotnet-proxy: the service runs as owner on 127.0.0.2 from a root-owned copy checked by hash, restarted if it dies', () => {
    const script = dotnetLib.startScript(scriptOptions, false);
    assert.match(script, /-p User=owner -p Group=users/);
    assert.doesNotMatch(script, /User=root/);
    assert.match(script, /systemd-run --unit="\$U" --collect --no-block/);
    assert.match(script, /-p Restart=always -p RestartSec=1/);
    assert.match(script, /'--listen' '127\.0\.0\.2:8102'/);
    assert.match(script, /'--ca-cert' '\/opt\/usr\/home\/owner\/share\/vetro-youtube\/ca\.crt'/);
    assert.match(script, /'--script-sha256' '[0-9a-f]{64}'/);
    assert.match(script, /chown root:root "\$P" && chmod 755 "\$P"/);
    assert.match(script, /\[ "\$\(sha256sum "\$P\/VetroYouTubeProxy\.dll\.tmp" \| cut -d" " -f1\)" = "\$H" \] \|\| \{ rm -f/);
    assert.match(script, /\[ -x \/usr\/bin\/dotnet \] \|\| \{ echo nodotnet/);
    assert.match(script, /command -v systemd-run >\/dev\/null 2>&1 \|\| \{ echo nosystemd/);
    assert.match(script, /active\|activating\|reloading\) echo running; exit 0;;/, 'a running service is reused, never duplicated');
    assert.doesNotMatch(script, /systemctl stop/);
    assert.match(dotnetLib.startScript(scriptOptions, true), /systemctl stop "\$U\.service"/);
    assert.equal(dotnetLib.stopScript(), 'systemctl stop vetro-youtube-proxy.service >/dev/null 2>&1; systemctl reset-failed vetro-youtube-proxy.service >/dev/null 2>&1; echo stopped');
});

test('dotnet-proxy: the shell scripts parse', { skip: cp.spawnSync('sh', ['-c', 'exit 0']).status !== 0 && 'no sh (Windows without one on PATH)' }, () => {
    for (const script of [dotnetLib.startScript(scriptOptions, false), dotnetLib.startScript(scriptOptions, true), dotnetLib.stopScript()]) {
        const parsed = cp.spawnSync('sh', ['-n'], { input: script, encoding: 'utf8' });
        assert.equal(parsed.status, 0, parsed.stderr + '\n' + script);
    }
});

test('dotnet-proxy: the bundled payload is the .NET 6 assembly with the runtime settings it was tested with', () => {
    const binary = dotnetLib.binary(pluginFolder);
    assert.equal(binary.dll.slice(0, 2).toString('latin1'), 'MZ');
    assert.match(binary.sha256, /^[0-9a-f]{64}$/);
    const runtime = JSON.parse(binary.runtimeconfig).runtimeOptions;
    assert.equal(runtime.tfm, 'net6.0');
    assert.equal(runtime.rollForward, 'LatestPatch');
    assert.deepEqual(runtime.framework, { name: 'Microsoft.NETCore.App', version: '6.0.0' });
    const properties = runtime.configProperties;
    assert.equal(properties['System.GC.HeapHardLimit'], 67108864);
    assert.equal(properties['System.Net.Http.SocketsHttpHandler.Http2Support'], false);
    assert.deepEqual([properties['System.GC.Server'], properties['System.GC.Concurrent'], properties['System.GC.RetainVM']], [false, false, false]);
    assert.equal(properties['System.Globalization.Invariant'], true);
    const source = fs.readFileSync(path.join(pluginFolder, 'VetroYouTubeProxy.cs'), 'utf8');
    assert.ok(source.includes('private const string ServiceVersion = "' + dotnetLib.SERVICE_VERSION + '";'), 'the adapter expects the version the source reports');
});

// A stand-in for the service's status endpoint, and an execute() that plays root.
async function adapterHarness(t, answers) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yt-dotnet-adapter-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    let serving = false;
    const statusServer = http.createServer((req, res) => {
        if (!serving || req.url !== '/vetro-youtube-proxy/status') { res.writeHead(404); res.end(); return; }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(status));
    });
    await new Promise((resolve) => statusServer.listen(0, '127.0.0.1', resolve));
    t.after(() => statusServer.close());
    const port = statusServer.address().port;
    const status = { service: 'vetro-youtube-proxy', version: dotnetLib.SERVICE_VERSION, scriptSha256: scriptLib.SHA256,
        listen: '127.0.0.2:' + port, live: 0, pages: 0 };
    const scripts = [], pages = [], logs = [];
    const adapter = dotnetLib.create({
        port, statusHost: '127.0.0.1', unit: 'test-youtube-proxy', installDir: path.join(tmp, 'proxy'), stageFile: path.join(tmp, 'stage.dll'),
        folder: pluginFolder, log: (line) => logs.push(line), onPage: (page) => pages.push(page),
        exec: (script) => {
            scripts.push(script);
            const kind = /systemd-run/.test(script) ? 'start' : 'stop';
            const answer = answers[kind] ? answers[kind](script) : null;
            if (answer != null) return Promise.resolve({ stdout: answer });
            if (kind === 'start') { serving = true; return Promise.resolve({ stdout: 'started\n' }); }
            serving = false;
            return Promise.resolve({ stdout: 'stopped\n' });
        }
    });
    t.after(() => adapter.close(false));
    return { adapter, status, scripts, pages, logs, tmp, setServing: (value) => { serving = value; } };
}

const listenAdapter = (adapter) => new Promise((resolve) => adapter.listen((error) => resolve(error || null)));

test('dotnet-proxy: listen stages the DLL, starts the unit and waits until it answers; switching the Shard off leaves it running', async (t) => {
    const harness = await adapterHarness(t, {});
    assert.equal(await listenAdapter(harness.adapter), null);
    assert.equal(harness.adapter.listening(), true);
    assert.equal(harness.scripts.length, 1);
    assert.match(harness.scripts[0], /systemd-run/);
    const staged = fs.readFileSync(path.join(harness.tmp, 'stage.dll'));
    assert.equal(crypto.createHash('sha256').update(staged).digest('hex'), dotnetLib.binary(pluginFolder).sha256);
    harness.status.pages = 2;
    harness.status.lastPageUnix = 1700000000;
    await harness.adapter.verify();
    assert.deepEqual(harness.pages, [{ count: 2, unix: 1700000000 }], 'pages served by the service are counted by the Shard');
    harness.adapter.close(false);
    assert.equal(harness.scripts.length, 1, 'no root command: the service stays for a YouTube that may still be open');
    await harness.adapter.stop();
    assert.match(harness.scripts[harness.scripts.length - 1], /^systemctl stop test-youtube-proxy\.service/);
    assert.equal(harness.adapter.listening(), false);
});

test('dotnet-proxy: an out-of-date service is restarted only once YouTube has no connection through it', async (t) => {
    let harness = null;
    // The restarted service reports the version the adapter expects.
    harness = await adapterHarness(t, { start: () => { harness.status.version = dotnetLib.SERVICE_VERSION; harness.setServing(true); return 'started\n'; } });
    assert.equal(await listenAdapter(harness.adapter), null);
    harness.status.version = '0.9.0';
    harness.status.live = 3;
    await harness.adapter.verify();
    assert.equal(harness.adapter.info().restartPending, true);
    assert.equal(harness.scripts.filter((script) => /systemctl stop "\$U\.service"/.test(script)).length, 0, 'never cut while in use');
    harness.status.live = 0;
    await harness.adapter.verify();
    assert.equal(harness.scripts.filter((script) => /systemctl stop "\$U\.service"/.test(script)).length, 1);
    assert.equal(harness.adapter.info().restartPending, false);
});

test('dotnet-proxy: a TV without the runtime or systemd-run says so; another program on the port is never taken for the service', async (t) => {
    for (const [word, message] of [['nodotnet', /no \.NET runtime/], ['nosystemd', /no systemd-run/], ['nodir', /certificate is not ready/]]) {
        const harness = await adapterHarness(t, { start: () => word + '\n' });
        const error = await listenAdapter(harness.adapter);
        assert.match(error.message, message);
        assert.match(harness.adapter.info().error, message, 'the tab shows why');
    }
    const foreign = await adapterHarness(t, {});
    foreign.status.service = 'something-else';
    foreign.setServing(true);
    const error = await listenAdapter(foreign.adapter);
    assert.match(error.message, /another service answers/);
});

// ---- the Shard (index.js) ----

function shardInstance(config, execute) {
    let current = { ...config };
    const instance = shardFactory({ config: { get: () => ({ ...current }), set: (value) => { current = { ...value }; } }, execute });
    return { instance, config: () => current };
}

function callRoute(instance, method, sub, body) {
    return new Promise((resolve) => {
        const { EventEmitter } = require('events');
        const req = new EventEmitter();
        req.method = method;
        req.destroy = () => {};
        const res = { writeHead() { return this; }, end(text) { resolve(/^\s*[{[]/.test(text) ? JSON.parse(text) : text); } };
        assert.notEqual(instance.route(req, res, sub), false, sub + ' is handled');
        setImmediate(() => { if (body !== undefined) req.emit('data', JSON.stringify(body)); req.emit('end'); });
    });
}

test('Shard UI: a "Proxy engine" section with both engines, which one runs and the service; Node.js by default', async () => {
    const { instance } = shardInstance({ tile: false }, () => Promise.resolve({ stdout: '' }));
    const html = await callRoute(instance, 'GET', 'ui');
    assert.match(html, /<h3>Proxy engine<\/h3>/);
    assert.match(html, /id="eng_node" value="node"/);
    assert.match(html, /id="eng_dotnet" value="dotnet"/);
    assert.match(html, /Node\.js \(original\)/);
    assert.match(html, /\.NET \(autonomous\)/);
    assert.match(html, /id="s_engine"/);
    assert.match(html, /id="s_service"/);
    assert.doesNotMatch(html, /\bconfirm\(/);
    const snapshot = await callRoute(instance, 'GET', 'status');
    assert.equal(snapshot.engine.running, 'node');
    assert.match(snapshot.proxyAddress, /:8101$/);
});

test('Shard route: the choice is saved in config.json, and an invalid one changes nothing', async () => {
    const execute = (command) => {
        const script = decodeShell(command);
        return Promise.resolve({ stdout: /systemd-run/.test(script) ? 'nodir\n' : '' });
    };
    const { instance, config } = shardInstance({ tile: false }, execute);
    const chosen = await callRoute(instance, 'POST', 'engine', { engine: 'dotnet' });
    assert.deepEqual([chosen.ok, chosen.engine.running, config().engine], [true, 'dotnet', 'dotnet']);
    const back = await callRoute(instance, 'POST', 'engine', { engine: 'node' });
    assert.deepEqual([back.ok, back.engine.running, config().engine], [true, 'node', 'node']);
    const invalid = await callRoute(instance, 'POST', 'engine', { engine: 'java' });
    assert.equal(invalid.ok, false);
    assert.equal(config().engine, 'node');
    await instance.stop();
});

test('Shard: with .NET chosen on a TV that cannot run it, YouTube is not started with the proxy flags (no Node.js behind the back)', async (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yt-dotnet-shard-'));
    const originalDir = setup.DIR, originalContent = setup.CONTENT, originalCache = setup.CACHE;
    setup.DIR = path.join(tmp, 'vy'); setup.CONTENT = path.join(tmp, 'vyt'); setup.CACHE = path.join(tmp, 'vy', 'cache');
    fs.mkdirSync(path.join(setup.CONTENT, 'ssl', 'certs'), { recursive: true });
    fs.mkdirSync(setup.CACHE, { recursive: true });
    for (const name of ['leaf.key', 'leaf.crt', 'ca.crt']) fs.writeFileSync(path.join(setup.DIR, name), 'x');
    t.after(() => { setup.DIR = originalDir; setup.CONTENT = originalContent; setup.CACHE = originalCache; fs.rmSync(tmp, { recursive: true, force: true }); });
    const scripts = [];
    const { instance } = shardInstance({ tile: false, engine: 'dotnet' }, (command) => {
        const script = decodeShell(command);
        scripts.push(script);
        if (/systemd-run/.test(script)) return Promise.resolve({ stdout: 'nodotnet\n' });
        if (/app_launcher -s/.test(script)) return Promise.resolve({ stdout: '... successfully launched\n' });
        return Promise.resolve({ stdout: 'ready\n' });
    });
    await assert.rejects(instance.launch('com.samsung.tv.cobalt-yt'), /no \.NET runtime|script|not/);
    assert.ok(!scripts.some((script) => /app_launcher -s/.test(script)), 'Vetro then starts YouTube the normal way, without a proxy');
    const snapshot = await callRoute(instance, 'GET', 'status');
    assert.deepEqual([snapshot.engine.running, snapshot.proxy], ['dotnet', 'down']);
    await instance.stop();
});

// ---- the same requests through proxy.js and the .NET proxy (needs a built DLL and a .NET 6 runtime) ----

function makeCertificates(folder) {
    fs.writeFileSync(path.join(folder, 'ca.cnf'), '[req]\ndistinguished_name=dn\nx509_extensions=v3\nprompt=no\n[dn]\nCN=Test CA\n[v3]\nbasicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign,cRLSign\nsubjectKeyIdentifier=hash\n');
    fs.writeFileSync(path.join(folder, 'leaf.ext'), 'subjectAltName=DNS:www.youtube.com,DNS:youtube.com\nbasicConstraints=CA:FALSE\nkeyUsage=digitalSignature,keyEncipherment\nextendedKeyUsage=serverAuth\n');
    const openssl = (args) => { const result = cp.spawnSync('openssl', args, { cwd: folder }); if (result.status !== 0) throw new Error(String(result.stderr || result.error)); };
    openssl(['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'ca.key', '-out', 'ca.crt', '-days', '2', '-sha256', '-config', 'ca.cnf']);
    openssl(['req', '-new', '-newkey', 'rsa:2048', '-nodes', '-keyout', 'leaf.key', '-subj', '/CN=www.youtube.com', '-out', 'leaf.csr']);
    openssl(['x509', '-req', '-in', 'leaf.csr', '-CA', 'ca.crt', '-CAkey', 'ca.key', '-CAcreateserial', '-out', 'leaf.crt', '-days', '2', '-sha256', '-extfile', 'leaf.ext']);
    return { authority: fs.readFileSync(path.join(folder, 'ca.crt')), key: fs.readFileSync(path.join(folder, 'leaf.key')), cert: fs.readFileSync(path.join(folder, 'leaf.crt'), 'utf8') };
}

const PAGE = '<html><head><meta http-equiv=Content-Security-Policy content="default-src none"></head><BODY>TV<script>var x="</body>";</script></BODY></html>';

// "YouTube": records what each request looked like when it arrived.
function fakeYouTube(certificates) {
    const seen = [];
    const server = tls.createServer({ key: certificates.key, cert: certificates.cert }, (socket) => {
        socket.on('error', () => {});
        let received = Buffer.alloc(0);
        socket.on('data', function onData(chunk) {
            received = Buffer.concat([received, chunk]);
            const headEnd = received.indexOf('\r\n\r\n');
            if (headEnd < 0) return;
            const head = received.slice(0, headEnd).toString('latin1');
            const declared = /\r\ncontent-length: (\d+)/i.exec(head);
            const body = received.slice(headEnd + 4);
            if (declared && body.length < +declared[1]) return;
            socket.removeListener('data', onData);
            const requestPath = head.split('\r\n')[0].split(' ')[1];
            seen.push({ head, body: body.toString('utf8') });
            const route = requestPath.split('?')[0];
            if (route === '/tv' || route === '/tv/') {
                if (/\r\n(if-none-match|range):/i.test(head)) { socket.end('HTTP/1.1 304 Not Modified\r\netag: "cached"\r\n\r\n'); return; }
                if (/gzip=1/.test(requestPath)) {
                    const compressed = zlib.gzipSync(Buffer.from(PAGE));
                    socket.end(Buffer.concat([Buffer.from('HTTP/1.1 200 OK\r\ncontent-type: text/html; charset=utf-8\r\ncontent-encoding: gzip\r\ncontent-length: ' + compressed.length + '\r\n\r\n'), compressed]));
                    return;
                }
                socket.end('HTTP/1.1 200 OK\r\ncontent-type: text/html; charset=utf-8\r\netag: "cached"\r\ncache-control: private, max-age=600\r\n' +
                    'content-length: ' + Buffer.byteLength(PAGE) + '\r\n\r\n' + PAGE);
            } else if (route === '/youtubei/v1/next') {
                const answer = JSON.stringify({ got: body.toString('utf8') });
                socket.end('HTTP/1.1 200 OK\r\ncontent-type: application/json\r\nx-test: kept\r\ncontent-length: ' + answer.length + '\r\n\r\n' + answer);
            } else if (route === '/chunked') {
                socket.end('HTTP/1.1 200 OK\r\ncontent-type: text/plain\r\ntransfer-encoding: chunked\r\n\r\n5\r\nhello\r\n6\r\n world\r\n0\r\n\r\n');
            } else {
                socket.end('HTTP/1.1 404 Not Found\r\ncontent-length: 0\r\n\r\n');
            }
        });
    });
    return { server, seen };
}

// CONNECT through the proxy at proxyPort; resolves with the socket once the proxy answered 200.
function openTunnel(proxyPort, target) {
    return new Promise((resolve, reject) => {
        const socket = net.connect(proxyPort, '127.0.0.1', () => socket.write('CONNECT ' + target + ' HTTP/1.1\r\nHost: ' + target + '\r\n\r\n'));
        let received = Buffer.alloc(0);
        socket.on('error', reject);
        socket.on('data', function onData(chunk) {
            received = Buffer.concat([received, chunk]);
            const headEnd = received.indexOf('\r\n\r\n');
            if (headEnd < 0) return;
            socket.removeListener('data', onData);
            socket.pause();
            const statusLine = received.slice(0, headEnd).toString('latin1').split('\r\n')[0];
            if (!/^HTTP\/1\.1 200 /.test(statusLine)) { socket.destroy(); reject(new Error(statusLine)); return; }
            resolve(socket);
        });
    });
}

async function requestThrough(proxyPort, authority, options) {
    const socket = await openTunnel(proxyPort, 'www.youtube.com:443');
    const secure = tls.connect({ socket, servername: 'www.youtube.com', ca: authority });
    await new Promise((resolve, reject) => { secure.once('secureConnect', resolve); secure.once('error', reject); });
    return new Promise((resolve) => {
        const req = http.request({ createConnection: () => secure, method: options.method || 'GET', path: options.path,
            headers: Object.assign({ host: options.host || 'www.youtube.com', connection: 'close' }, options.headers || {}) }, (res) => {
            const parts = [];
            res.on('data', (chunk) => parts.push(chunk));
            res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(parts).toString('utf8') }));
            res.on('error', () => resolve({ status: res.statusCode, aborted: true }));
        });
        req.on('error', (error) => resolve({ error: error.code || error.message }));
        req.end(options.body);
    });
}

const header = (head, name) => ((new RegExp('\\r\\n' + name + ':\\s*([^\\r]*)', 'i').exec(head) || [])[1]);

// Linux only, like the TV: on Windows, SslStream refuses a certificate whose key was loaded from PEM (an ephemeral key), so the
// proxy's TLS handshake fails there by design of Windows' TLS stack, not of the proxy.
test('the same requests through proxy.js and the .NET proxy: same page rewrite, script, API and tunnel behaviour', {
    skip: (!builtDll && 'set YOUTUBE_PROXY_DLL to a built VetroYouTubeProxy.dll (scripts/build-youtube-proxy-helper.cjs --check does)') ||
        (process.platform === 'win32' && 'Linux only: Windows TLS does not take a PEM-loaded (ephemeral) key'), timeout: 120000
}, async (t) => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'yt-dotnet-e2e-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const certificates = makeCertificates(tmp);
    const scriptBody = Buffer.from('/* stand-in for TizenTube */ window.vetroTest = 1;\n');
    const scriptPath = path.join(tmp, 'userscript.js');
    fs.writeFileSync(scriptPath, scriptBody);
    const scriptSha = crypto.createHash('sha256').update(scriptBody).digest('hex');

    const youtube = fakeYouTube(certificates);
    await new Promise((resolve) => youtube.server.listen(0, '127.0.0.1', resolve));
    t.after(() => youtube.server.close());
    const upstreamPort = youtube.server.address().port;

    const echo = net.createServer((socket) => { socket.on('error', () => {}); socket.pipe(socket); });
    await new Promise((resolve) => echo.listen(0, '127.0.0.1', resolve));
    t.after(() => echo.close());

    // proxy.js, with tls-client.js pointed at the stand-in.
    const realTlsConnect = tls.connect;
    tls.connect = function (options) {
        if (options && options.socket) return realTlsConnect.apply(tls, arguments);
        return realTlsConnect.call(tls, { host: '127.0.0.1', port: upstreamPort, servername: options.servername, ca: certificates.authority });
    };
    t.after(() => { tls.connect = realTlsConnect; });
    const nodePort = await freePort();
    const nodeProxy = proxyLib.createProxy({ host: '127.0.0.1', port: nodePort, log: () => {},
        leaf: () => ({ key: certificates.key, cert: certificates.cert + certificates.authority.toString('utf8') }),
        script: () => ({ body: scriptBody, version: scriptLib.VERSION }) });
    await new Promise((resolve, reject) => nodeProxy.listen((error) => (error ? reject(error) : resolve())));
    t.after(() => nodeProxy.close(true));

    // The .NET proxy, as the Shard starts it, plus the two test-only options that point it at the stand-in.
    const dotnetPort = await freePort();
    const service = cp.spawn('dotnet', [builtDll, '--listen', '127.0.0.1:' + dotnetPort,
        '--leaf-cert', path.join(tmp, 'leaf.crt'), '--leaf-key', path.join(tmp, 'leaf.key'), '--ca-cert', path.join(tmp, 'ca.crt'),
        '--script', scriptPath, '--script-sha256', scriptSha, '--script-version', scriptLib.VERSION,
        '--upstream-address', '127.0.0.1:' + upstreamPort, '--upstream-ca', path.join(tmp, 'ca.crt')],
        { env: { ...process.env, DOTNET_EnableDiagnostics: '0' }, stdio: ['ignore', 'ignore', 'pipe'] });
    let serviceErrors = '';
    service.stderr.on('data', (chunk) => { serviceErrors += chunk; });
    t.after(() => { if (service.exitCode === null) service.kill(); });

    const readStatus = () => new Promise((resolve) => {
        const req = http.get({ host: '127.0.0.1', port: dotnetPort, path: '/vetro-youtube-proxy/status', agent: false }, (res) => {
            let text = ''; res.on('data', (chunk) => { text += chunk; }); res.on('end', () => { try { resolve(JSON.parse(text)); } catch (e) { resolve(null); } });
        });
        req.on('error', () => resolve(null));
    });
    let status = null;
    for (let attempt = 0; attempt < 100 && !status && service.exitCode === null; attempt++) {
        status = await readStatus();
        if (!status) await new Promise((resolve) => setTimeout(resolve, 200));
    }
    assert.ok(status, 'the .NET proxy answers its status (' + serviceErrors + ')');
    assert.deepEqual([status.service, status.version, status.scriptSha256, status.scriptReady, status.certificateReady],
        ['vetro-youtube-proxy', dotnetLib.SERVICE_VERSION, scriptSha, true, true]);

    const cases = [
        { name: 'TV page', path: '/tv?launch=menu', headers: { 'if-none-match': '"cached"', 'accept-encoding': 'gzip' } },
        { name: 'compressed TV page', path: '/tv/?gzip=1' },
        { name: 'the script', path: inject.SCRIPT_PATH + '?v=' + scriptLib.VERSION },
        { name: 'an API call with a body', method: 'POST', path: '/youtubei/v1/next', body: '{"a":1}', headers: { 'content-type': 'application/json' } },
        { name: 'a chunked answer', path: '/chunked' },
        { name: 'a host that is not YouTube', path: '/', host: 'example.com' }
    ];
    for (const testCase of cases) {
        const answers = {}, heads = {};
        for (const [engine, port] of [['node', nodePort], ['dotnet', dotnetPort]]) {
            const before = youtube.seen.length;
            answers[engine] = await requestThrough(port, certificates.authority, testCase);
            heads[engine] = youtube.seen.slice(before);
        }
        for (const engine of ['node', 'dotnet']) {
            const answer = answers[engine], label = testCase.name + ' (' + engine + ')';
            assert.equal(answer.status, answers.node.status, label + ': same status');
            assert.equal(answer.body, answers.node.body, label + ': same body');
            if (/TV page/.test(testCase.name)) {
                assert.equal(answer.status, 200, label);
                assert.ok(answer.body.includes(inject.scriptTag(scriptLib.VERSION) + '</BODY>'), label + ': the script tag before the last </body>');
                assert.ok(!/Content-Security-Policy/.test(answer.body), label + ': the page\'s own CSP is gone');
                assert.equal(answer.headers['content-security-policy'], inject.CSP, label);
                assert.equal(answer.headers.etag, undefined, label + ': no validator is kept');
                assert.equal(answer.headers['content-encoding'], undefined, label);
                assert.equal(heads[engine].length, 1, label);
                assert.equal(header(heads[engine][0].head, 'accept-encoding'), 'identity', label + ': asked uncompressed');
                assert.equal(header(heads[engine][0].head, 'if-none-match'), undefined, label + ': no validator sent');
            }
            if (testCase.method === 'POST') {
                assert.equal(heads[engine][0].body, '{"a":1}', label + ': the body reaches YouTube');
                assert.equal(answer.headers['x-test'], 'kept', label);
            }
            if (testCase.host) {
                assert.equal(answer.status, 421, label);
                assert.equal(heads[engine].length, 0, label + ': nothing reaches YouTube');
            }
            if (testCase.path === inject.SCRIPT_PATH + '?v=' + scriptLib.VERSION) {
                assert.equal(answer.body, scriptBody.toString(), label);
                assert.equal(heads[engine].length, 0, label + ': served locally');
            }
            if (testCase.path === '/chunked') assert.equal(answer.body, 'hello world', label);
        }
    }

    // A plain tunnel carries bytes both ways.
    for (const port of [nodePort, dotnetPort]) {
        const socket = await openTunnel(port, '127.0.0.1:' + echo.address().port);
        socket.resume();
        const echoed = await new Promise((resolve) => { socket.once('data', (chunk) => resolve(chunk.toString())); socket.write('ping'); });
        socket.destroy();
        assert.equal(echoed, 'ping');
    }

    status = await readStatus();
    assert.ok(status.pages >= 2 && status.opened >= 6 && status.tunnels >= 1 && status.scriptServed >= 1, JSON.stringify(status));
});

test('the .NET proxy refuses bad options with exit code 64', { skip: !builtDll && 'set YOUTUBE_PROXY_DLL to a built VetroYouTubeProxy.dll' }, () => {
    for (const args of [['--listen', 'nowhere'], ['--unknown', 'x'], ['--listen', '127.0.0.2:8102'], ['--upstream-address', '192.0.2.10:443']]) {
        const result = cp.spawnSync('dotnet', [builtDll].concat(args), { encoding: 'utf8' });
        assert.equal(result.status, 64, args.join(' ') + ': ' + result.stderr);
    }
});
