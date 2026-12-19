'use strict';
// node helpers/notification-center/pack.cjs [--check]
// Compiles src/*.cs with the SDK pinned in global.json and writes plugins/notification-center/overlay/ncoverlay.dll.b64
// (gzip, then base64). With --check nothing is written: it fails when the shipped dll is not what the source builds to.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), cp = require('child_process'), crypto = require('crypto');
const here = __dirname;
const out = path.join(here, '..', '..', 'plugins', 'notification-center', 'overlay', 'ncoverlay.dll.b64');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');

const given = process.argv.indexOf('--dll') >= 0 ? process.argv[process.argv.indexOf('--dll') + 1] : '';   // a dll already built (CI)
if (!given) {
for (const d of ['bin', 'obj']) { fs.rmSync(path.join(here, d), { recursive: true, force: true }); }
cp.execFileSync('dotnet', ['build', 'ncoverlay.csproj', '-c', 'Release', '-nologo', '-v', 'q', '-p:UseSharedCompilation=false'], { cwd: here, stdio: 'inherit' });
}
const dll = fs.readFileSync(given || path.join(here, 'bin', 'Release', 'netcoreapp3.1', 'ncoverlay.dll'));
if (process.argv.includes('--check')) {
    const shipped = zlib.gunzipSync(Buffer.from(fs.readFileSync(out, 'utf8').trim(), 'base64'));
    console.log('rebuilt ' + sha(dll) + '\nshipped ' + sha(shipped));
    if (sha(dll) !== sha(shipped)) { console.error('ncoverlay.dll differs from the source; run node helpers/notification-center/pack.cjs'); process.exit(1); }
} else {
    fs.writeFileSync(out, zlib.gzipSync(dll, { level: 9 }).toString('base64'));
    console.log(out + ' ' + fs.statSync(out).size + ' bytes (dll ' + dll.length + ', sha256 ' + sha(dll) + ')');
}
