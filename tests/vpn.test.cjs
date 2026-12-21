'use strict';
// The vpn Shard's side of the review of vpn 1.1.2 and its follow-ups (vetro-plugins#13), against a fake root agent: the install runs
// one at a time and never next to another change, it is retried while the pinned binary is missing, a start without
// what the provider needs never takes a tunnel down, and an `up` still connecting is left alone. The shell scripts
// themselves ran on the TV (see the Shard README, "Tested").
const { test } = require('node:test'), assert = require('node:assert/strict');
const vpn = require('../plugins/vpn/index.js');

const SHA = vpn.BINARY.sha256;
const decode = cmd => { const m = /^echo (\S+) \| base64 -d \| sh$/.exec(cmd); assert.ok(m, 'commands are wrapped in base64'); return Buffer.from(m[1], 'base64').toString(); };
const state = o => JSON.stringify(Object.assign({ provider: 'nordvpn', profile: '', profiles: [], ready: true, running: false, connecting: false, country: 'IT', killswitch: true, enabled: true, autostart: true, hasToken: true }, o));

// A fake agent: `answer(script)` gives stdout for each decoded script; every script is recorded, with a way to hold
// one until the test lets it go.
function agent(answer) {
    const seen = [];
    const execute = cmd => { const script = decode(cmd); seen.push(script); return Promise.resolve(answer(script)).then(out => ({ exit_code: 0, stdout: out || '', stderr: '' })); };
    return { seen, execute };
}
const isInstall = s => s.includes('curl -fsSL');
const isState = s => / state$| status -json$/.test(s);

test('install: a download of its own (mktemp), checked and unpacked from that same file; no fixed .part', () => {
    const s = vpn.installScript(vpn.BINARY);
    assert.ok(!/\.part/.test(s));
    assert.match(s, /gz=\$\(mktemp \/opt\/vpn\/vpn\.gz\.XXXXXX\)/);
    assert.match(s, /curl -fsSL --max-time 90 -o "\$gz" /);
    assert.match(s, /sha256sum < "\$gz"/);
    assert.match(s, /gunzip -c < "\$gz" > "\$new" && chmod 700 "\$new" && mv -f "\$new" \/opt\/vpn\/vpn/);
    assert.match(s, /trap 'rm -f "\$gz" "\$new"' EXIT/);
    assert.match(s, /uep-loader\.dll\.new/);
    assert.match(s, /__LOADER_CURRENT__/);
    assert.match(s, /__LOADER_INSTALLED__/);
});

test('staging: the binary is never made 0600, and the run folder must be root\'s own', () => {
    assert.ok(vpn.STAGE.startsWith('PATH=/usr/local/sbin:/usr/sbin:/sbin:${PATH:-/usr/local/bin:/usr/bin:/bin}; export PATH\n'), 'sbin directories come first, without an empty PATH entry');
    assert.match(vpn.STAGE, /case "\$f" in \/opt\/vpn\/vpn\|\/opt\/vpn\/vpn\.new\*\) ;;/);
    assert.match(vpn.STAGE, /\[ -L \/dev\/shm\/vpn\.d \] \|\| \[ ! -d \/dev\/shm\/vpn\.d \] \|\| \[ "\$\(stat -c %u \/dev\/shm\/vpn\.d\)" != 0 \]; then rm -rf \/dev\/shm\/vpn\.d; mkdir -m 700 /);
    assert.ok(!/\/dev\/shm\/vpn\.new/.test(vpn.STAGE), 'no fixed file in /dev/shm itself');
    assert.equal(vpn.RUN, '/dev/shm/vpn.d/vpn');
    assert.match(vpn.STAGE, /vpnrun\(\) \{/);
    assert.match(vpn.STAGE, /uep-loader\.dll --sha256/);
});

test('install: a second call while one runs waits for it; other changes are refused meanwhile', async () => {
    let release;
    const hold = new Promise(r => { release = r; });
    const a = agent(s => isInstall(s) ? hold.then(() => '__LOADER_CURRENT__\n__INSTALLED__') : isState(s) ? '__SOURCE_' + SHA + '__\n' + state() : '');
    const v = new vpn.Vpn(a.execute);
    const first = v.install(), second = v.install();
    assert.equal(first, second);
    await assert.rejects(v.start({}), /already in progress/);
    await assert.rejects(v.reset(), /already in progress/);
    release();
    assert.equal((await first).result, 'installed');
    assert.equal(a.seen.filter(isInstall).length, 1);
    assert.equal(v.needInstall, false);
});

test('install retried from the timer while it fails, at most every 2 minutes; update pending is shown', async () => {
    let src = 'a7f033196957c03ae867ce5d4791b8590ac9cf024b15fcf4392abe9e30622af3'; // vpn 1.0.0, from the nordvpn Shard
    const a = agent(s => isInstall(s) ? '__LOADER_CURRENT__\n__DOWNLOAD_FAILED__' : isState(s) ? '__SOURCE_' + src + '__\n' + state() : '');
    const v = new vpn.Vpn(a.execute);
    assert.equal((await v.maybeInstall()).result, 'download-failed');
    assert.equal(await v.maybeInstall(), null, 'not again within 2 minutes');
    const s = await v.read(false);
    assert.equal(s.updatePending, true);
    v.lastInstall.at -= 121000;
    assert.equal((await v.maybeInstall()).result, 'download-failed');
    assert.equal(a.seen.filter(isInstall).length, 2);
    src = SHA;
    assert.equal((await v.read(false)).updatePending, false);
    v.lastInstall.at -= 121000;
    assert.equal(await v.maybeInstall(), null, 'nothing to do once the pinned binary is there');
});

test('NordVPN without a token: refused before anything is stopped', async () => {
    const a = agent(s => isState(s) ? '__SOURCE_' + SHA + '__\n' + state({ running: true, provider: 'wireguard', profile: 'home', profiles: [{ name: 'home', allowedIps: ['0.0.0.0/0'], dns: [] }], hasToken: false }) : '');
    const v = new vpn.Vpn(a.execute);
    await assert.rejects(v.configure({ provider: 'nordvpn' }), /token/);
    await assert.rejects(v.start({ provider: 'nordvpn' }), /token/);
    assert.ok(!a.seen.some(s => / start\b| stop\b| down\b/.test(s)), 'no start, stop or down was sent');
});

test('supervise leaves an `up` that is still connecting alone', async () => {
    const a = agent(s => isState(s) ? '__SOURCE_' + SHA + '__\n' + state({ connecting: true, pid: 4242 }) : '');
    const v = new vpn.Vpn(a.execute);
    assert.deepEqual(await v.supervise(), { started: false });
    assert.ok(!a.seen.some(s => / start\b| down\b/.test(s) || s.includes('NORDTV_DNS')), 'no start and no leftover cleanup');
});

test('the leftover check recognises a starting `up` of this and of older versions, direct or loaded', () => {
    assert.match(vpn.LEFTOVER, /grep -q -e "\^\/dev\/shm\/vpn\.d\/vpn up" -e "\^\/dev\/shm\/nordtv\.d\/nordtv up" -e "\^\/dev\/shm\/nordtv up"/);
    assert.match(vpn.LEFTOVER, /uep-loader\[\.\]dll \.\*vpn up/);
    assert.match(vpn.LEFTOVER, /uep-loader\[\.\]dll \.\*nordtv up/, 'also recognises a nordtv up still starting after an update');
});

// Follow-up of the review: the token and a .conf never go on a command line (the root agent runs `sh -c TEXT`,
// readable by every process in /proc). They go through a 0600 file in the Shard's folder, removed afterwards.
test('secrets go through a handoff file, never through the command', async () => {
    const fs = require('fs'), os = require('os'), path = require('path');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpn-handoff-'));
    const TOKEN = 'abcdefghijklmnop0123456789ABCDEF', CONF = '[Interface]\nPrivateKey = c2VjcmV0LWtleS1zZWNyZXQta2V5LXNlY3JldC1rZXk=\nAddress = 10.0.0.2/32\n[Peer]\nPublicKey = x\nEndpoint = 1.2.3.4:51820\nAllowedIPs = 0.0.0.0/0\n';
    const during = [];
    const a = agent(s => {
        const m = /< '([^']+)'|cat '([^']+)'/.exec(s);
        if (m) { const f = m[1] || m[2]; during.push({ f, text: fs.readFileSync(f, 'utf8'), mode: fs.statSync(f).mode & 0o777 }); }
        if (/ verify$/.test(s)) return '{"ok":true}';
        if (/ profile add /.test(s)) return 'saved profile home';
        return isState(s) ? '__SOURCE_' + SHA + '__\n' + state() : '';
    });
    const v = new vpn.Vpn(a.execute, null, dir);
    await v.setToken(TOKEN);
    await v.addProfile('home', CONF);
    assert.deepEqual(during.map(d => d.text), [TOKEN + '\n', CONF]);
    assert.ok(during.every(d => d.mode === 0o600 && path.dirname(d.f) === dir && /\/handoff-[0-9a-f]{32}$/.test(d.f)));
    assert.ok(during.every(d => !fs.existsSync(d.f)), 'removed afterwards');
    const all = a.seen.join('\n');
    for (const secret of [TOKEN, 'c2VjcmV0LWtleS1zZWNyZXQta2V5LXNlY3JldC1rZXk', Buffer.from(TOKEN + '\n').toString('base64'), Buffer.from(CONF).toString('base64')]) {
        assert.ok(!all.includes(secret), 'not in any command');
    }
    assert.deepEqual(fs.readdirSync(dir), []);
    await assert.rejects(new vpn.Vpn(a.execute).setToken(TOKEN), /No folder/);
});

// 1.1.2/1.2.0: some firmware refuses unsigned programs (vetro-plugins#49, vetro#70, vetro#364, piecifra/nordtv#1).
// The probe runs a fresh copy once and requires the pinned version on stdout. A refused exec without an installed
// loader says preparing; with a failing loader says refused. The exit status alone is not enough: on the TVs in #49
// and #70 the shell returned 0 for the refused exec.
test('probe: a refused direct exec without the loader says preparing; a program that prints its version clears the markers', () => {
    const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpn-probe-'));
    const probe = vpn.PROBE.split('/dev/shm/vpn.d').join(dir);
    const bin = path.join(dir, 'vpn');
    const run = fresh => execFileSync('sh', ['-c', 'fresh=' + fresh + '\n' + probe + 'echo __AFTER__'], { encoding: 'utf8' });
    fs.writeFileSync(bin, '#!/nonexistent/interpreter\n', { mode: 0o700 });   // exec fails: the shell gives 126
    assert.equal(run(1).trim(), '__PREPARING__');
    assert.ok(!fs.existsSync(path.join(dir, 'refused')));
    fs.writeFileSync(bin, '#!/bin/sh\necho 1.2.0\n', { mode: 0o700 });
    assert.equal(run(1).trim(), '__AFTER__');
    assert.ok(!fs.existsSync(path.join(dir, 'refused')), 'cleared once it runs');
    assert.equal(run(0).trim(), '__AFTER__', 'no probe without a fresh copy or a marker');
    fs.rmSync(dir, { recursive: true });
});

test('preparing: shown before the loader is installed; no start', async () => {
    const a = agent(() => '__PREPARING__');
    const v = new vpn.Vpn(a.execute);
    const s = await v.read(false);
    assert.equal(s.preparing, true);
    assert.match(s.error, /Preparing/);
    await assert.rejects(v.start({}), /prepared/);
    assert.deepEqual(await v.supervise(), { started: false });
});

test('a refused program: shown in the state, no start, no automatic start, no setting written', async () => {
    const a = agent(s => s.includes('curl -fsSL') ? '__CURRENT__' : '__REFUSED__');
    const v = new vpn.Vpn(a.execute);
    const s = await v.read(true);
    assert.equal(s.refused, true);
    assert.equal(s.error, vpn.REFUSED);
    assert.equal(s.installed, true, 'not offered as a download: downloading again would not help');
    await assert.rejects(v.start({}), /refused to run/);
    await assert.rejects(v.configure({ killswitch: false }), /refused to run/);
    await assert.rejects(v.stop(), /refused to run/);
    assert.deepEqual(await v.supervise(), { started: false });
    assert.equal(v.autoFailedAt, 0, 'not counted as a failed automatic start');
    assert.ok(!a.seen.some(s => / start\b| set /.test(s)));
});

test('probe: a direct 126 falls back to the loader that prints the pinned version and leaves the loader marker', () => {
    const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpn-loader-probe-'));
    const bin = path.join(dir, 'vpn'), loader = path.join(dir, 'uep-loader.dll'), cfg = path.join(dir, 'uep-loader.runtimeconfig.json'), dotnet = path.join(dir, 'dotnet');
    fs.writeFileSync(bin, '#!/nonexistent/interpreter\n', { mode: 0o700 });
    fs.writeFileSync(loader, 'x', { mode: 0o600 });
    fs.writeFileSync(cfg, 'x', { mode: 0o600 });
    fs.writeFileSync(dotnet, '#!/bin/sh\necho 1.2.0\n', { mode: 0o700 });
    const probe = vpn.PROBE.split('/dev/shm/vpn.d').join(dir)
        .split('/opt/vpn/uep-loader/uep-loader.dll').join(loader)
        .split('/opt/vpn/uep-loader/uep-loader.runtimeconfig.json').join(cfg)
        .split('/usr/bin/dotnet').join(dotnet)
        .split('/opt/vpn/vpn').join(bin);
    const out = execFileSync('sh', ['-c', 'fresh=1\n' + probe + 'echo __AFTER__'], { encoding: 'utf8' });
    assert.equal(out.trim(), '__AFTER__');
    assert.ok(fs.existsSync(path.join(dir, 'loader')));
    assert.ok(!fs.existsSync(path.join(dir, 'refused')));
    fs.rmSync(dir, { recursive: true });
});

// Regression from #49 (Tizen 9) and #70 (S99H, Tizen 10): the shell gave exit status 0 with no stdout when UEP
// refused the direct exec. Requiring the pinned version, not only a zero status, selects the loader there.
test('probe: exit 0 with no version from the direct exec still falls back to the loader', () => {
    const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpn-loader-zero-status-'));
    const bin = path.join(dir, 'vpn'), loader = path.join(dir, 'uep-loader.dll'), cfg = path.join(dir, 'uep-loader.runtimeconfig.json'), dotnet = path.join(dir, 'dotnet');
    fs.writeFileSync(bin, '#!/bin/sh\nprintf "%s\\n" "bash: line 1: /dev/shm/vpn.d/vpn: Operation not permitted" >&2\nexit 0\n', { mode: 0o700 });
    fs.writeFileSync(loader, 'x', { mode: 0o600 });
    fs.writeFileSync(cfg, 'x', { mode: 0o600 });
    fs.writeFileSync(dotnet, '#!/bin/sh\nprintf "1.2.0\\n"\n', { mode: 0o700 });
    const probe = vpn.PROBE.split('/dev/shm/vpn.d').join(dir)
        .split('/opt/vpn/uep-loader/uep-loader.dll').join(loader)
        .split('/opt/vpn/uep-loader/uep-loader.runtimeconfig.json').join(cfg)
        .split('/usr/bin/dotnet').join(dotnet)
        .split('/opt/vpn/vpn').join(bin);
    const out = execFileSync('sh', ['-c', 'fresh=1\n' + probe + 'echo __AFTER__'], { encoding: 'utf8' });
    assert.equal(out.trim(), '__AFTER__');
    assert.ok(fs.existsSync(path.join(dir, 'loader')), 'the loader was selected despite the direct status 0');
    assert.ok(!fs.existsSync(path.join(dir, 'refused')));
    fs.rmSync(dir, { recursive: true });
});

test('probe: a loader that exits 0 without printing the pinned version is refused', () => {
    const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpn-loader-zero-output-'));
    const bin = path.join(dir, 'vpn'), loader = path.join(dir, 'uep-loader.dll'), cfg = path.join(dir, 'uep-loader.runtimeconfig.json'), dotnet = path.join(dir, 'dotnet');
    fs.writeFileSync(bin, '#!/bin/sh\nexit 0\n', { mode: 0o700 });
    fs.writeFileSync(loader, 'x', { mode: 0o600 });
    fs.writeFileSync(cfg, 'x', { mode: 0o600 });
    fs.writeFileSync(dotnet, '#!/bin/sh\nexit 0\n', { mode: 0o700 });
    const probe = vpn.PROBE.split('/dev/shm/vpn.d').join(dir)
        .split('/opt/vpn/uep-loader/uep-loader.dll').join(loader)
        .split('/opt/vpn/uep-loader/uep-loader.runtimeconfig.json').join(cfg)
        .split('/usr/bin/dotnet').join(dotnet)
        .split('/opt/vpn/vpn').join(bin);
    const out = execFileSync('sh', ['-c', 'fresh=1\n' + probe + 'echo __AFTER__'], { encoding: 'utf8' });
    assert.equal(out.trim(), '__REFUSED__');
    assert.ok(!fs.existsSync(path.join(dir, 'loader')));
    assert.ok(fs.existsSync(path.join(dir, 'refused')));
    fs.rmSync(dir, { recursive: true });
});

test('probe: a loader that also fails leaves refused', () => {
    const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpn-loader-refused-'));
    const bin = path.join(dir, 'vpn'), loader = path.join(dir, 'uep-loader.dll'), cfg = path.join(dir, 'uep-loader.runtimeconfig.json'), dotnet = path.join(dir, 'dotnet');
    fs.writeFileSync(bin, '#!/nonexistent/interpreter\n', { mode: 0o700 });
    fs.writeFileSync(loader, 'x', { mode: 0o600 });
    fs.writeFileSync(cfg, 'x', { mode: 0o600 });
    fs.writeFileSync(dotnet, '#!/bin/sh\nexit 126\n', { mode: 0o700 });
    const probe = vpn.PROBE.split('/dev/shm/vpn.d').join(dir)
        .split('/opt/vpn/uep-loader/uep-loader.dll').join(loader)
        .split('/opt/vpn/uep-loader/uep-loader.runtimeconfig.json').join(cfg)
        .split('/usr/bin/dotnet').join(dotnet)
        .split('/opt/vpn/vpn').join(bin);
    const out = execFileSync('sh', ['-c', 'fresh=1\n' + probe + 'echo __AFTER__'], { encoding: 'utf8' });
    assert.equal(out.trim(), '__REFUSED__');
    assert.ok(fs.existsSync(path.join(dir, 'refused')));
    fs.rmSync(dir, { recursive: true });
});

test('loader start: same up args, ENABLED, and a wait for the pid file', () => {
    const s = vpn.loaderStartScript({ provider: 'wireguard', profile: 'home', killswitch: false }, { provider: 'nordvpn', profile: '', country: 'IT', killswitch: true });
    assert.match(s, /up -deadline 40s -conf \/opt\/vpn\/profiles\/home\.conf/);
    assert.ok(!/-killswitch/.test(s));
    assert.match(s, /setsid \/usr\/bin\/dotnet/);
    assert.match(s, /ENABLED=1/);
    assert.match(s, /\[ -s \/dev\/shm\/vpn\.d\/pid \]/);
    assert.match(s, /__START_FAILED__/);
    const c = vpn.loaderStartScript({ country: 'DE' }, { provider: 'nordvpn', country: 'IT', killswitch: true });
    assert.match(c, /-country DE -killswitch/);
});

// Regression from vetro-plugins#70: on a S99H / Tizen 10 the root agent PATH had no /sbin or /usr/sbin, so the
// loaded vpn could not find `ip` when it reached interface setup. Every staged command must export a PATH with
// both directories ahead of the inherited path, and the loader/parent must pass it on.
test('staging: PATH includes sbin directories for direct and loaded vpn and its network tools', () => {
    const first = vpn.STAGE.split('\n')[0];
    assert.equal(first, 'PATH=/usr/local/sbin:/usr/sbin:/sbin:${PATH:-/usr/local/bin:/usr/bin:/bin}; export PATH');
    assert.ok(!first.includes(':$PATH'), 'no trailing empty entry when PATH is unset');
    assert.ok(vpn.STAGE.indexOf('export PATH') < vpn.STAGE.indexOf('vpnrun() {'), 'exported before the runner is called');
    const out = require('child_process').execFileSync('/bin/sh', ['-c', first + '\nprintf "%s\\n" "$PATH"\n/usr/bin/env | grep "^PATH="'], { encoding: 'utf8', env: { PATH: '/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games' } });
    assert.deepEqual(out.trim().split('\n'), ['/usr/local/sbin:/usr/sbin:/sbin:/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games', 'PATH=/usr/local/sbin:/usr/sbin:/sbin:/usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games']);
    const empty = require('child_process').execFileSync('/bin/sh', ['-c', first + '\nprintf "%s\\n" "$PATH"'], { encoding: 'utf8', env: { PATH: '' } });
    assert.equal(empty.trim(), '/usr/local/sbin:/usr/sbin:/sbin:/usr/local/bin:/usr/bin:/bin');
});

// vpn 1.2.0 renames nordtv's executable, folders and state to vpn. Existing settings and profiles are imported
// once from /opt/nordtv; the old folder is left alone for a downgrade and nothing in the new folder is overwritten.
test('migration: copies config, token, log and profiles to /opt/vpn once; never overwrites new state', () => {
    const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'vpn-migrate-'));
    const oldDir = path.join(root, 'nordtv'), newDir = path.join(root, 'vpn');
    fs.mkdirSync(oldDir, { mode: 0o700 });
    fs.mkdirSync(path.join(oldDir, 'profiles'), { mode: 0o700 });
    const oldConfig = 'PROVIDER=wireguard\nPROFILE=home\nENABLED=1\nAUTOSTART=1\n';
    fs.writeFileSync(path.join(oldDir, 'config'), oldConfig, { mode: 0o600 });
    fs.writeFileSync(path.join(oldDir, 'token'), 'not-a-real-token\n', { mode: 0o600 });
    fs.writeFileSync(path.join(oldDir, 'log'), 'tunnel up\n', { mode: 0o600 });
    fs.writeFileSync(path.join(oldDir, 'profiles', 'home.conf'), '[Interface]\nPrivateKey = secret\n', { mode: 0o600 });
    fs.mkdirSync(newDir, { mode: 0o700 });
    const script = vpn.migrateLegacyScript().split('/opt/nordtv').join(oldDir).split('/opt/vpn').join(newDir);
    execFileSync('/bin/sh', ['-c', script]);
    assert.equal(fs.readFileSync(path.join(newDir, 'config'), 'utf8'), oldConfig);
    assert.equal(fs.readFileSync(path.join(newDir, 'token'), 'utf8'), 'not-a-real-token\n');
    assert.equal(fs.readFileSync(path.join(newDir, 'log'), 'utf8'), 'tunnel up\n');
    assert.equal(fs.readFileSync(path.join(newDir, 'profiles', 'home.conf'), 'utf8'), '[Interface]\nPrivateKey = secret\n');
    assert.equal(fs.statSync(path.join(newDir, 'profiles')).mode & 0o777, 0o700);
    assert.equal(fs.statSync(path.join(newDir, 'token')).mode & 0o777, 0o600);
    assert.equal(fs.statSync(path.join(newDir, 'profiles', 'home.conf')).mode & 0o777, 0o600);
    assert.ok(fs.existsSync(path.join(oldDir, 'token')), 'old state stays for a downgrade');
    fs.writeFileSync(path.join(newDir, 'config'), 'new settings\n');
    fs.writeFileSync(path.join(oldDir, 'config'), 'stale old settings\n');
    execFileSync('/bin/sh', ['-c', script]);
    assert.equal(fs.readFileSync(path.join(newDir, 'config'), 'utf8'), 'new settings\n', 'migration is idempotent');
    assert.equal(fs.readFileSync(path.join(newDir, 'token'), 'utf8'), 'not-a-real-token\n');
    fs.rmSync(root, { recursive: true });
});

test('migration: installed before the loader and binary; old or current direct/loaded ups are recognised for cleanup', () => {
    const install = vpn.installScript(vpn.BINARY);
    assert.ok(install.indexOf('if [ -d /opt/nordtv ]') >= 0);
    assert.ok(install.indexOf('if [ -d /opt/nordtv ]') < install.indexOf('base64 -d'), 'old state is imported before files are installed');
    assert.match(vpn.migrateLegacyScript(), /"\/dev\/shm\/nordtv\.d\/nordtv up"\*\|"\/dev\/shm\/nordtv up"\*\|"\/opt\/nordtv\/nordtv up"\*/);
    assert.match(vpn.migrateLegacyScript(), /kill -TERM/);
    assert.match(vpn.migrateLegacyScript(), /kill -KILL/);
    for (const s of [vpn.STAGE, vpn.PROBE, vpn.LEFTOVER, vpn.migrateLegacyScript(), install, vpn.loaderStartScript({ country: 'GR' }, { provider: 'nordvpn', country: '', killswitch: false })]) {
        require('child_process').execFileSync('/bin/sh', ['-n', '-c', s]);   // parses as POSIX shell
    }
});

test('an exec refused after the probe still reads as refused', async () => {
    const a = agent(() => 'sh: line 13: /dev/shm/vpn.d/vpn: Operation not permitted');
    await assert.rejects(new vpn.Vpn(a.execute).read(false), /refused to run/);
});

// Vetro 0.7.1+ waits for an asynchronous stop() and tells a Shard when the root agent comes back (onAgent).
function shard(execute) { return vpn({ execute, dir: '' }); }
test('stop() returns a promise that waits for `vpn down` and never rejects', async () => {
    let downDone = false;
    const s = shard(cmd => { const t = decode(cmd); return t.includes(' down ') ? new Promise(r => setTimeout(() => { downDone = true; r({ exit_code: 0, stdout: '' }); }, 30)) : Promise.resolve({ exit_code: 0, stdout: '' }); });
    s.start();
    const p = s.stop();
    assert.equal(typeof p.then, 'function');
    await p;
    assert.ok(downDone);
    const failing = shard(() => Promise.reject(new Error('agent gone')));
    failing.start();
    await failing.stop();
});

test('onAgent(true) checks within a second; nothing while switched off or on a disconnect', async () => {
    const seen = [];
    const s = shard(cmd => { seen.push(decode(cmd)); return Promise.resolve({ exit_code: 0, stdout: '__SOURCE_' + SHA + '__\n' + state({ enabled: false }) }); });
    s.onAgent(true);
    s.start();
    s.onAgent(false);
    await new Promise(r => setTimeout(r, 1300));
    assert.equal(seen.length, 0, 'no check before the Shard starts or on a disconnect');
    s.onAgent(true);
    await new Promise(r => setTimeout(r, 1300));
    assert.ok(seen.some(isState), 'state read 1 s after the agent came back, well before the 15 s first tick');
    await s.stop();
});
