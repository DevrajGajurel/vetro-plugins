#!/usr/bin/env node
'use strict';
// Rebuild the anynet Shard's cecspy helper from its readable source (plugins/anynet/CecSpy.cs); no TV is used.
//   node scripts/build-anynet-helper.cjs          rebuild and write cecspy.dll.gz.b64 and cecspy.runtimeconfig.json
//   node scripts/build-anynet-helper.cjs --check  fail unless the embedded payload, the committed bundle, the SHA-256
//                                                 pinned in index.js and the one stated in README.md match the rebuild
const fs = require('fs'), path = require('path'), cp = require('child_process'), zlib = require('zlib'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const project = path.join(root, 'helpers/anynet');
const plugin = path.join(root, 'plugins/anynet');
const check = process.argv.includes('--check');
const sdk = JSON.parse(fs.readFileSync(path.join(project, 'global.json'), 'utf8')).sdk.version;
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');

function run(args, extraEnv, expectStatus) {
    const result = cp.spawnSync('dotnet', args, { cwd: project, encoding: 'utf8', env: { ...process.env, ...extraEnv } });
    if (result.error) throw result.error;
    if (result.status !== (expectStatus || 0)) {
        process.stdout.write(result.stdout || ''); process.stderr.write(result.stderr || '');
        throw Error('dotnet ' + args.join(' ') + ' exited ' + result.status);
    }
    return result;
}

function main() { try {
    const version = cp.spawnSync('dotnet', ['--version'], { cwd: project, encoding: 'utf8' });
    if (version.error || version.status !== 0 || version.stdout.trim() !== sdk) throw Error('Build requires exact .NET SDK ' + sdk);
    console.log('cecspy .NET SDK: ' + sdk);
    run(['build', 'CecSpy.csproj', '-c', 'Release', '--nologo', '-p:UseSharedCompilation=false']);
    const out = path.join(project, 'bin/Release/netcoreapp3.1');
    const dll = fs.readFileSync(path.join(out, 'cecspy.dll'));
    const rebuilt = sha256(dll);
    // The decoding of the system-call stops is checked on the build machine; the platform guard must refuse it.
    run([path.join(out, 'cecspy.dll'), '--self-test'], { DOTNET_ROLL_FORWARD: 'Major' });
    if (process.arch === 'x64' || process.arch === 'arm64') {
        const guard = run([path.join(out, 'cecspy.dll'), '--check-platform'], { DOTNET_ROLL_FORWARD: 'Major' }, 2);
        if (!/32-bit little-endian ARM only/.test(guard.stderr)) throw Error('cecspy did not refuse a 64-bit runtime');
        console.log('cecspy refuses a 64-bit runtime');
    }
    const files = {
        'cecspy.dll.gz.b64': zlib.gzipSync(dll, { level: 9 }).toString('base64') + '\n',
        'cecspy.runtimeconfig.json': fs.readFileSync(path.join(out, 'cecspy.runtimeconfig.json'), 'utf8')
    };
    if (!check) {
        for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(plugin, name), content);
        console.log('Rebuilt cecspy, DLL SHA-256 ' + rebuilt + ' (pin it in index.js and README.md)');
        return;
    }
    const embedded = sha256(zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(plugin, 'cecspy.dll.gz.b64'), 'utf8').trim(), 'base64')));
    if (embedded !== rebuilt) throw Error('cecspy.dll.gz.b64 is not what CecSpy.cs builds to: rebuilt ' + rebuilt + ', embedded ' + embedded);
    if (fs.readFileSync(path.join(plugin, 'cecspy.runtimeconfig.json'), 'utf8') !== files['cecspy.runtimeconfig.json']) throw Error('cecspy.runtimeconfig.json differs from the build');
    const pin = /var CECSPY_SHA256 = '([0-9a-f]{64})'/.exec(fs.readFileSync(path.join(plugin, 'index.js'), 'utf8'));
    if (!pin || pin[1] !== rebuilt) throw Error('index.js must pin the DLL SHA-256: var CECSPY_SHA256 = \'' + rebuilt + '\'');
    if (fs.readFileSync(path.join(plugin, 'README.md'), 'utf8').indexOf(rebuilt) < 0) throw Error('README.md must state the DLL SHA-256 ' + rebuilt);
    const manifest = JSON.parse(fs.readFileSync(path.join(plugin, 'manifest.json'), 'utf8'));
    const bundle = JSON.parse(fs.readFileSync(path.join(root, 'dist', manifest.id + '-' + manifest.version + '.vplugin'), 'utf8'));
    const inBundle = sha256(zlib.gunzipSync(Buffer.from(bundle.files['cecspy.dll.gz.b64'].trim(), 'base64')));
    if (inBundle !== rebuilt) throw Error('The committed .vplugin carries another cecspy: ' + inBundle);
    console.log('Rebuilt, embedded, bundled and pinned cecspy DLL SHA-256: ' + rebuilt);
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} }

if (require.main === module) main();
