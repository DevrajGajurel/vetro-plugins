'use strict';
// The real IL patcher on Samsung's real files. They cannot be in this repository: set ART_APP_DLL_DIR to a folder
// holding the original ArtApp.dll and ArtDataManagement.dll of Art App 3.61.72 (from
// /opt/usr/apps/org.tizen.art-app/bin before any change, or the Shard's backup folder).
// Without it, only the parts that need no Samsung file run.
const assert = require('assert').strict;
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const il = require('../plugins/art-mode-tweaks/ilpatch.js');

const VALIDATED = {
  app: 'b88343fb0d64b28bf2ade8be585c0131d67a431526e8d2af54914352c0f7787e',
  data: 'c7eee5f16aa37fd23706591d28e25ebaaf2573f642e628b2564e9ac5542835ca',
  card: 'de7a7696b9946f8d85f2a4114ceb1d8642389204a5c1be299e01192507846eef',
  date: '28ede2a0de933a6a41c4a57e89e4a0ef546c8ad87e90aa09ec175fee0793dd2d'
};
function sha(buffer) { return crypto.createHash('sha256').update(buffer).digest('hex'); }
function changed(a, b) { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; }

// The validated hashes in the Shard are the ones this test checks.
const source = fs.readFileSync(path.join(__dirname, '..', 'plugins', 'art-mode-tweaks', 'index.js'), 'utf8');
Object.keys(VALIDATED).forEach(key => assert.ok(source.includes("'" + VALIDATED[key] + "'"), 'index.js lists ' + key));

// Anything that is not a .NET assembly is refused before any patching.
assert.throws(() => new il.Assembly(Buffer.from('not a dll at all, just some text that is long enough'.repeat(10))), /not a PE file/);

const dir = process.env.ART_APP_DLL_DIR;
if (!dir) {
  console.log('SKIP art-mode-tweaks IL patches on the real DLLs: set ART_APP_DLL_DIR');
} else {
  const app = fs.readFileSync(path.join(dir, 'ArtApp.dll'));
  const data = fs.readFileSync(path.join(dir, 'ArtDataManagement.dll'));
  assert.equal(sha(app), VALIDATED.app);
  assert.equal(sha(data), VALIDATED.data);

  // Samsung's own list of the content types that show a photo date: USB, Mobile, MobileCollageMatte, AICast,
  // USBStorage and Invalid.
  const types = il.photoTypes(new il.Assembly(data));
  assert.deepEqual(types, [2, 3, 15, 13, 4, 12]);

  // Date: a br.s over the photo test.
  const date = il.patchDate(data);
  assert.equal(date.length, data.length);
  assert.equal(sha(date), VALIDATED.date);
  assert.ok(changed(data, date) <= 41, 'only the bytes of the test');

  // Card: the log call at the start of the card's ShowAnimation becomes the photo test, and nothing else moves.
  const card = il.patchCard(app, types);
  assert.equal(card.length, app.length);
  assert.equal(sha(card), VALIDATED.card);
  assert.ok(changed(app, card) <= 64, 'a few bytes in one method body');
  const body = new il.Assembly(card).findMethod('InfoCardWithGuideView', 'ShowAnimation');
  const mask = body.instructions.find(ins => ins.op === 0x20);
  assert.equal(mask.operand, (1 << 2) | (1 << 3) | (1 << 4) | (1 << 12) | (1 << 13) | (1 << 15));

  // A patched file has lost the code shape the patch looks for, so it is never patched twice.
  assert.throws(() => il.patchCard(card, types), /has branches/);
  assert.throws(() => il.patchDate(date), /found 0 times/);
  // The original files are not changed by patching.
  assert.equal(sha(app), VALIDATED.app);
  assert.equal(sha(data), VALIDATED.data);

  console.log('PASS art-mode-tweaks IL patches on the real Art App 3.61.72 DLLs');
}
