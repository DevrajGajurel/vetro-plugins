'use strict';
// The art-mode-tweaks Shard against a fake TV. Samsung's DLLs cannot be in this repository, so the IL patcher is
// replaced by a fake one; tests/art-mode-tweaks-ilpatch.test.cjs runs the real one on the real files.
const assert = require('assert').strict;
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { EventEmitter } = require('events');

const ROOT = path.join(__dirname, '..', 'plugins', 'art-mode-tweaks');
const APP_DLL = '/opt/usr/apps/org.tizen.art-app/bin/ArtApp.dll';
const DATA_DLL = '/opt/usr/apps/org.tizen.art-app/bin/ArtDataManagement.dll';
const NATIVE = '/opt/usr/apps/org.tizen.art-app/bin/.native_image';
const BACKUP = '/opt/usr/home/owner/share/art-mode-tweaks-backup';
const KEY = 'db/art-app/slideshow_test_interval';

function sha(value) { return crypto.createHash('sha256').update(value).digest('hex'); }

// The fake patcher appends a marker, and refuses a file that says it has another shape.
const fakeIl = {
  Assembly: function (buffer) { this.buffer = buffer; },
  photoTypes: () => [2, 3],
  patchDate(buffer) {
    if (buffer.includes('NODATE')) throw new Error('photo date assignment found 0 times');
    return Buffer.concat([buffer, Buffer.from('+date')]);
  },
  patchCard(buffer, types) {
    assert.deepEqual(types, [2, 3]);
    if (buffer.includes('NOCARD')) throw new Error('ShowAnimation found 0 times');
    return Buffer.concat([buffer, Buffer.from('+card')]);
  }
};
const ilPath = require.resolve(path.join(ROOT, 'ilpatch.js'));
require.cache[ilPath] = { id: ilPath, filename: ilPath, loaded: true, exports: fakeIl };
const createPlugin = require(path.join(ROOT, 'index.js'));

// A TV as a map of paths: files have content, folders a tree id.
function fakeTv(options) {
  options = options || {};
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'art-mode-tweaks-test-'));
  const fsx = new Map();
  const file = content => ({ type: 'file', content: Buffer.from(content) });
  fsx.set(APP_DLL, file(options.app || 'APP-1'));
  fsx.set(DATA_DLL, file(options.data || 'DATA-1'));
  fsx.set(NATIVE, { type: 'dir', tree: 'aot-1' });
  let config = {};
  const state = Object.assign({ interval: null, running: true, failsToStart: false, artForeground: true, artMapped: false, launcher: false, fifo: [], catFails: null,
    commands: [], sentKeys: [], restarts: 0 }, options.state || {});

  function step(part, result) {
    let m;
    if ((m = /^mv (?:-f )?'([^']+)' '([^']+)'$/.exec(part))) {
      assert.ok(fsx.has(m[1]), 'mv source exists: ' + m[1]);
      assert.ok(!fsx.has(m[2]) || fsx.get(m[2]).type === 'file', 'mv never lands on a folder: ' + m[2]);
      for (const [p, entry] of [...fsx]) if (p === m[1] || p.startsWith(m[1] + '/')) { fsx.delete(p); fsx.set(m[2] + p.slice(m[1].length), entry); }
      return true;
    }
    if ((m = /^cp -a '([^']+)' '([^']+)'$/.exec(part))) { fsx.set(m[2], file(fsx.get(m[1]).content)); return true; }
    if ((m = /^cp '([^']+)' '([^']+)'$/.exec(part))) { fs.writeFileSync(m[2], fsx.get(m[1]).content); return true; }
    if (/^(chmod|mkdir -p) /.test(part)) return true;
    if ((m = /^rm -r?f '([^']+)'$/.exec(part))) { for (const p of [...fsx.keys()]) if (p === m[1] || p.startsWith(m[1] + '/')) fsx.delete(p); return true; }
    if ((m = /^cat '([^']+)' > '([^']+)'$/.exec(part))) {
      assert.ok(m[2].endsWith('.art-mode-tweaks-new'), 'cat only into a staged copy');
      if (state.catFails && m[2].includes(state.catFails)) return false;
      fsx.set(m[2], file(fs.readFileSync(m[1])));
      return true;
    }
    if ((m = /^printf %s '([0-9a-f]{64})' > '([^']+)'$/.exec(part))) {
      assert.ok(m[2].startsWith(BACKUP + '/patches/'), 'records only in the backup');
      fsx.set(m[2], file(m[1]));
      return true;
    }
    if ((m = /^sha256sum '([^']+)'$/.exec(part))) { result.stdout = sha(fsx.get(m[1]).content) + '  ' + m[1] + '\n'; return true; }
    return assert.fail('Unexpected command: ' + part);
  }

  function execute(command) {
    state.commands.push(command);
    const result = { exit_code: 0, timed_out: false, stdout: '', stderr: '' };
    const fail = text => { result.exit_code = 1; result.stderr = text; return Promise.resolve(result); };
    let m;
    if (command.startsWith('enlightenment_info -topvwins') && command.includes('tvlauncher')) result.stdout = (state.artMapped ? 1 : 0) + ' ' + (state.launcher ? 1 : 0) + '\n';
    else if (command.startsWith('enlightenment_info -topvwins')) result.exit_code = state.artForeground ? 0 : 1;
    else if (command.includes('tvlauncher.fifo')) { assert.match(command, /echo hide >&3/); state.fifo.push('hide'); state.launcher = false; }
    else if (command.startsWith('/usr/bin/input_keyevent ')) state.sentKeys.push({ name: command.split(' ')[1], action: 'native' });
    else if (command.startsWith('app_launcher -k')) { state.running = false; state.restarts++; }
    else if (command.startsWith('app_launcher -s')) state.running = !state.failsToStart;
    else if (command.startsWith('app_launcher -r')) result.stdout = state.running ? 'result: running' : 'result: not running';
    else if (command.startsWith('vconftool get')) {
      if (state.interval === null) return fail('No such key');
      result.stdout = KEY + ', value = ' + state.interval + ' (Int32)';
    } else if (command.startsWith('vconftool set')) state.interval = Number(/ (-?\d+)$/.exec(command)[1]);
    else if (command.startsWith('vconftool unset')) state.interval = null;
    else if ((m = /^\[ -f '([^']+)' \] && sha256sum '[^']+' \|\| true$/.exec(command))) {
      const entry = fsx.get(m[1]);
      result.stdout = entry && entry.type === 'file' ? sha(entry.content) + '  ' + m[1] + '\n' : '';
    } else if ((m = /^\[ -f '([^']+)' \] && cat '[^']+' \|\| true$/.exec(command))) {
      const entry = fsx.get(m[1]);
      result.stdout = entry && entry.type === 'file' ? entry.content.toString() : '';
    } else if ((m = /^\[ -e '([^']+)' \] && echo yes \|\| echo no$/.exec(command))) result.stdout = fsx.has(m[1]) ? 'yes\n' : 'no\n';
    else for (const part of command.split(' && ')) if (!step(part, result)) return fail('write error');
    return Promise.resolve(result);
  }

  return {
    state, fsx,
    config: () => config,
    text: p => fsx.has(p) ? fsx.get(p).content.toString() : null,
    ctx: {
      dir, execute,
      keys: { names: ['Left', 'Right'], send: (name, action) => { state.sentKeys.push({ name, action }); return Promise.resolve(); } },
      config: { get: () => config, set: value => { config = JSON.parse(JSON.stringify(value)); } }
    }
  };
}

async function call(api, sub, body, method) {
  const req = new EventEmitter();
  req.method = method || 'POST';
  const res = { code: 0, body: null, writeHead(code) { this.code = code; }, end(b) { this.body = b; } };
  assert.equal(api.route(req, res, sub), true);
  req.emit('data', Buffer.from(JSON.stringify(body || {})));
  req.emit('end');
  for (let i = 0; res.body === null; i++) {
    if (i > 2000) throw new Error('No response to ' + sub);
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  return { status: res.code, body: JSON.parse(res.body) };
}

function setup(options) {
  const tv = fakeTv(options);
  return { tv, api: createPlugin(tv.ctx) };
}

const writes = commands => commands.filter(c => /(^|&& )(mv |cp -a |cat '[^']+' > |rm |printf )/.test(c) || c.startsWith('app_launcher'));
const original = (stem, content) => BACKUP + '/originals/' + stem + '-' + sha(content) + '.dll';
const aside = (app, data) => BACKUP + '/native/' + sha(app).slice(0, 16) + '-' + sha(data).slice(0, 16);
const card = { mode: 'card', intervalSeconds: 0, allowUntested: true };

async function main() {
  // Bad input is refused, and a new Art App version needs a confirmation before anything changes.
  {
    const { tv, api } = setup();
    assert.equal((await call(api, 'apply', { mode: 'invalid', intervalSeconds: 0 })).status, 400);
    assert.equal((await call(api, 'apply', { mode: 'card', intervalSeconds: 1.5 })).status, 400);
    const refused = await call(api, 'apply', { mode: 'card', intervalSeconds: 0 });
    assert.equal(refused.status, 409);
    assert.equal(refused.body.code, 'untested');
    assert.deepEqual(writes(tv.state.commands), []);
  }

  // Interval only: no file, no restart. Restore removes a key that did not exist, or puts the old value back.
  {
    const { tv, api } = setup();
    assert.equal((await call(api, 'apply', { mode: 'off', intervalSeconds: 600 })).body.ok, true);
    assert.equal(tv.state.interval, 600);
    assert.equal((await call(api, 'restore')).body.ok, true);
    assert.equal(tv.state.interval, null);
    assert.deepEqual(writes(tv.state.commands), []);
    const kept = setup({ state: { interval: 30 } });
    await call(kept.api, 'apply', { mode: 'off', intervalSeconds: 120 });
    await call(kept.api, 'apply', { mode: 'off', intervalSeconds: 240 });
    await call(kept.api, 'restore');
    assert.equal(kept.tv.state.interval, 30);
  }

  // Card, date, an interval change, Restore.
  {
    const { tv, api } = setup();
    const applied = await call(api, 'apply', Object.assign({}, card, { intervalSeconds: 600 }));
    assert.equal(applied.body.ok, true, JSON.stringify(applied.body));
    assert.equal(applied.body.status.actual.mode, 'card');
    assert.equal(tv.text(APP_DLL), 'APP-1+card');
    assert.equal(tv.text(original('ArtApp', 'APP-1')), 'APP-1');
    assert.equal(tv.text(original('ArtDataManagement', 'DATA-1')), 'DATA-1');
    assert.equal(tv.fsx.has(NATIVE), false);
    assert.equal(tv.fsx.get(aside('APP-1', 'DATA-1')).tree, 'aot-1');
    assert.equal(tv.state.restarts, 1);
    assert.deepEqual(fs.readdirSync(tv.ctx.dir), [], 'no file left in ctx.dir');

    // Art App regenerated its native image: an interval change still touches no file.
    tv.fsx.set(NATIVE, { type: 'dir', tree: 'aot-patched' });
    let count = tv.state.commands.length;
    assert.equal((await call(api, 'apply', { mode: 'card', intervalSeconds: 300 })).body.ok, true);
    assert.deepEqual(writes(tv.state.commands.slice(count)), []);
    assert.equal(tv.state.interval, 300);

    count = tv.state.commands.length;
    assert.equal((await call(api, 'apply', { mode: 'date', intervalSeconds: 300, allowUntested: true })).body.ok, true);
    assert.equal(tv.text(APP_DLL), 'APP-1');
    assert.equal(tv.text(DATA_DLL), 'DATA-1+date');
    assert.equal(tv.fsx.has(NATIVE), false, 'the regenerated native image is dropped');
    assert.equal(tv.fsx.get(aside('APP-1', 'DATA-1')).tree, 'aot-1');
    assert.equal(tv.state.commands.slice(count).some(c => c.startsWith('cp -a ') && c.endsWith(".dll'") && c.includes(BACKUP)), false, 'originals kept once');

    const restored = await call(api, 'restore');
    assert.equal(restored.body.ok, true, JSON.stringify(restored.body));
    assert.equal(restored.body.status.actual.mode, 'off');
    assert.equal(tv.text(APP_DLL), 'APP-1');
    assert.equal(tv.text(DATA_DLL), 'DATA-1');
    assert.equal(tv.fsx.get(NATIVE).tree, 'aot-1');
    assert.equal(tv.fsx.has(aside('APP-1', 'DATA-1')), false);
    assert.equal(tv.state.interval, null);
  }

  // A file of another shape gets no patch and nothing is installed; the other patch still works.
  {
    const { tv, api } = setup({ app: 'APP-NOCARD' });
    const refused = await call(api, 'apply', card);
    assert.equal(refused.status, 409);
    assert.match(refused.body.error, /cannot get the card patch: ShowAnimation found 0 times/);
    assert.equal(tv.text(APP_DLL), 'APP-NOCARD');
    assert.equal(tv.fsx.has(NATIVE), true);
    assert.equal((await call(api, 'apply', { mode: 'date', intervalSeconds: 0, allowUntested: true })).body.ok, true);
  }

  // Art App updated while patched: the new files are new originals, with their own backup and native image.
  {
    const { tv, api } = setup();
    assert.equal((await call(api, 'apply', card)).body.ok, true);
    tv.fsx.set(APP_DLL, { type: 'file', content: Buffer.from('APP-2') });
    tv.fsx.set(DATA_DLL, { type: 'file', content: Buffer.from('DATA-2') });
    tv.fsx.set(NATIVE, { type: 'dir', tree: 'aot-2' });
    assert.equal((await call(api, 'status', null, 'GET')).body.actual.mode, 'off');
    assert.equal((await call(api, 'apply', card)).body.ok, true);
    assert.equal(tv.text(APP_DLL), 'APP-2+card');
    assert.equal(tv.fsx.get(aside('APP-2', 'DATA-2')).tree, 'aot-2');
    assert.equal((await call(api, 'restore')).body.ok, true);
    assert.equal(tv.text(APP_DLL), 'APP-2');
    assert.equal(tv.fsx.get(NATIVE).tree, 'aot-2');
  }

  // Art App is started again only if Art Mode was on screen: one behind another app is only stopped, a stopped one is
  // left alone. The new files load at its next start.
  {
    const behind = setup({ state: { artForeground: false } });
    assert.equal((await call(behind.api, 'apply', card)).body.ok, true);
    assert.equal(behind.tv.text(APP_DLL), 'APP-1+card');
    assert.equal(behind.tv.state.restarts, 1);
    assert.equal(behind.tv.state.commands.some(c => c.startsWith('app_launcher -s')), false, 'never brought on screen');
    const stopped = setup({ state: { running: false } });
    assert.equal((await call(stopped.api, 'apply', card)).body.ok, true);
    assert.equal(stopped.tv.state.commands.some(c => /^app_launcher -[ks]/.test(c)), false);
    assert.equal(stopped.tv.state.running, false);
  }

  // Removed without Restore, then installed again: the config is gone, the patch is still recognised and restored.
  {
    const { tv, api } = setup();
    assert.equal((await call(api, 'apply', { mode: 'date', intervalSeconds: 0, allowUntested: true })).body.ok, true);
    tv.ctx.config.set({});
    const again = createPlugin(tv.ctx);
    const seen = await call(again, 'status', null, 'GET');
    assert.equal(seen.body.actual.mode, 'date');
    assert.equal(seen.body.actual.dataOriginal, sha('DATA-1'));
    assert.equal((await call(again, 'restore')).body.ok, true);
    assert.equal(tv.text(DATA_DLL), 'DATA-1');
    assert.equal(tv.fsx.get(NATIVE).tree, 'aot-1');
  }

  // A failed write or restart is reported, and the Shard is not left busy.
  {
    const { tv, api } = setup({ state: { catFails: 'ArtApp' } });
    assert.match((await call(api, 'apply', card)).body.error, /write error/);
    assert.equal(tv.text(APP_DLL), 'APP-1');
    assert.equal(api.status().busy, false);
    const down = setup({ state: { failsToStart: true } });
    assert.match((await call(down.api, 'apply', card)).body.error, /did not restart/);
    assert.equal(down.api.status().busy, false);
  }

  // Navigation: only while Art Mode is on screen, and never a file or a restart.
  {
    const { tv, api } = setup();
    assert.equal((await call(api, 'next')).body.key, 'Right');
    assert.equal((await call(api, 'previous')).body.key, 'Left');
    assert.deepEqual(tv.state.sentKeys, [{ name: 'Right', action: 'press' }, { name: 'Left', action: 'press' }]);
    tv.state.artForeground = false;
    assert.equal((await call(api, 'next')).status, 409);
    assert.equal(tv.state.sentKeys.length, 2);
    assert.deepEqual(writes(tv.state.commands), []);
    const old = fakeTv();
    delete old.ctx.keys;
    await call(createPlugin(old.ctx), 'next');
    assert.ok(old.state.commands.includes('/usr/bin/input_keyevent Right'), 'input_keyevent without ctx.keys');
  }

  // The launcher is closed when it opens within 8 s of Art Mode coming on screen, not later, and not when switched off.
  {
    const { tv, api } = setup();
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    api.start();
    try {
      tv.state.launcher = true;
      await wait(1700);
      assert.deepEqual(tv.state.fifo, [], 'no Art Mode: the launcher stays');
      tv.state.artMapped = true;
      await wait(1700);
      assert.deepEqual(tv.state.fifo, ['hide'], 'opened with Art Mode: closed');
      assert.equal(api.status().launcherHides, 1);
      await wait(8500);
      tv.state.launcher = true;   // the Home key, more than 8 s later
      await wait(1700);
      assert.deepEqual(tv.state.fifo, ['hide']);
      tv.state.artMapped = false;
      await wait(1700);
      tv.state.artMapped = true;
      tv.ctx.config.set({ hideLauncher: false });
      await wait(1700);
      assert.deepEqual(tv.state.fifo, ['hide'], 'option off: never closed');
    } finally { api.stop(); }
  }

  console.log('PASS art-mode-tweaks');
}

main().catch(error => { console.error(error); process.exit(1); });
