#!/usr/bin/env node
'use strict';
// Rebuild the ir Shard's irtool helper from its readable source (helpers/ir/Program.cs); no TV is used.
//   node scripts/build-ir-helper.cjs              rebuild and write irtool.dll.gz.b64 and irtool.runtimeconfig.json
//   node scripts/build-ir-helper.cjs     --check  fail unless the embedded payload, the committed bundle, the SHA-256
//                                                 pinned in index.js and the one stated in README.md match the rebuild
const fs = require('fs'), path = require('path'), cp = require('child_process'), zlib = require('zlib'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const project = path.join(root, 'helpers/ir');
const plugin = path.join(root, 'plugins/ir');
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
    console.log('irtool .NET SDK: ' + sdk);
    run(['build', 'irtool.csproj', '-c', 'Release', '--nologo', '-p:UseSharedCompilation=false']);
    const out = path.join(project, 'bin/Release/netcoreapp3.1');
    const dll = fs.readFileSync(path.join(out, 'irtool.dll'));
    const rebuilt = sha256(dll);
    // The helper runs only on the TV's 32-bit ARM runtime: anywhere else it must refuse before touching a device.
    if (process.arch === 'x64' || process.arch === 'arm64') {
        const guard = run([path.join(out, 'irtool.dll'), 'send', '38000', '33', '9000,4500,560'], { DOTNET_ROLL_FORWARD: 'Major' }, 1);
        if (!/32-bit ARM TV only/.test(guard.stdout + guard.stderr)) throw Error('irtool did not refuse a 64-bit runtime');
        console.log('irtool refuses a 64-bit runtime');
    }
    const files = {
        'irtool.dll.gz.b64': zlib.gzipSync(dll, { level: 9 }).toString('base64') + '\n',
        'irtool.runtimeconfig.json': fs.readFileSync(path.join(out, 'irtool.runtimeconfig.json'), 'utf8')
    };
    if (!check) {
        for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(plugin, name), content);
        console.log('Rebuilt irtool, DLL SHA-256 ' + rebuilt + ' (pin it in index.js and README.md)');
        return;
    }
    const embedded = sha256(zlib.gunzipSync(Buffer.from(fs.readFileSync(path.join(plugin, 'irtool.dll.gz.b64'), 'utf8').trim(), 'base64')));
    if (embedded !== rebuilt) throw Error('irtool.dll.gz.b64 is not what Program.cs builds to: rebuilt ' + rebuilt + ', embedded ' + embedded);
    if (fs.readFileSync(path.join(plugin, 'irtool.runtimeconfig.json'), 'utf8') !== files['irtool.runtimeconfig.json']) throw Error('irtool.runtimeconfig.json differs from the build');
    const pin = /var IRTOOL_SHA256 = '([0-9a-f]{64})'/.exec(fs.readFileSync(path.join(plugin, 'index.js'), 'utf8'));
    if (!pin || pin[1] !== rebuilt) throw Error('index.js must pin the DLL SHA-256: var IRTOOL_SHA256 = \'' + rebuilt + '\'');
    if (fs.readFileSync(path.join(plugin, 'README.md'), 'utf8').indexOf(rebuilt) < 0) throw Error('README.md must state the DLL SHA-256 ' + rebuilt);
    const manifest = JSON.parse(fs.readFileSync(path.join(plugin, 'manifest.json'), 'utf8'));
    const bundle = JSON.parse(fs.readFileSync(path.join(root, 'dist', manifest.id + '-' + manifest.version + '.vplugin'), 'utf8'));
    const inBundle = sha256(zlib.gunzipSync(Buffer.from(bundle.files['irtool.dll.gz.b64'].trim(), 'base64')));
    if (inBundle !== rebuilt) throw Error('The committed .vplugin carries another irtool: ' + inBundle);
    console.log('Rebuilt, embedded, bundled and pinned irtool DLL SHA-256: ' + rebuilt);
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} }

if (require.main === module) main();
