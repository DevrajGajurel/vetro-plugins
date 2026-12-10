#!/usr/bin/env node
'use strict';
// Rebuild Lumen's audio helper (helpers/lumen) from its readable source; no TV is used.
//   node scripts/build-lumen-helper.cjs           rewrite plugins/lumen/audio-helper.json
//   node scripts/build-lumen-helper.cjs --check   fail when the helper in the Shard or in its bundle is not what the source builds to
const fs = require('fs'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const project = path.join(root, 'helpers/lumen');
const plugin = path.join(root, 'plugins/lumen');
const check = process.argv.includes('--check');
const sdk = JSON.parse(fs.readFileSync(path.join(project, 'global.json'), 'utf8')).sdk.version;
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');

// audio-helper.json holds the DLL and its runtimeconfig as base64, and the DLL's SHA-256 the Shard checks before running it.
function verifyHelper(dll, runtimeconfig, text) {
    const h = JSON.parse(text);
    const rebuilt = sha256(dll), embedded = sha256(Buffer.from(h.dll, 'base64'));
    if (rebuilt !== embedded) throw Error('Helper DLL SHA-256 mismatch: rebuilt ' + rebuilt + ', embedded ' + embedded);
    if (h.sha256 !== rebuilt) throw Error('audio-helper.json declares ' + h.sha256 + ', the DLL is ' + rebuilt);
    if (!Buffer.from(h.runtimeconfig, 'base64').equals(runtimeconfig)) throw Error('Helper runtimeconfig differs from the rebuilt one');
    return {rebuilt, embedded};
}
function run(args) {
    const result = cp.spawnSync('dotnet', args, {cwd: project, stdio: 'inherit', env: {...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1'}});
    if (result.error) throw result.error;
    if (result.status !== 0) throw Error('dotnet ' + args[0] + ' failed');
}
function main() { try {
    const version = cp.spawnSync('dotnet', ['--version'], {cwd: project, encoding: 'utf8'});
    if (version.error || version.status !== 0 || version.stdout.trim() !== sdk) throw Error('Build requires exact .NET SDK ' + sdk);
    console.log('Lumen helper .NET SDK: ' + sdk);
    run(['build', 'LumenAudio.csproj', '-c', 'Release', '--nologo', '-p:UseSharedCompilation=false']);
    const out = path.join(project, 'bin/Release/netcoreapp3.1');
    const dll = fs.readFileSync(path.join(out, 'lumen-audio.dll'));
    const runtimeconfig = fs.readFileSync(path.join(out, 'lumen-audio.runtimeconfig.json'));
    const target = path.join(plugin, 'audio-helper.json');
    if (!check) {
        fs.writeFileSync(target, JSON.stringify({sha256: sha256(dll), dll: dll.toString('base64'), runtimeconfig: runtimeconfig.toString('base64')}));
        console.log('Rebuilt Lumen helper: ' + sha256(dll));
        return;
    }
    let hashes = verifyHelper(dll, runtimeconfig, fs.readFileSync(target, 'utf8'));
    console.log('Rebuilt DLL SHA-256: ' + hashes.rebuilt);
    console.log('Embedded DLL SHA-256: ' + hashes.embedded);
    const manifest = JSON.parse(fs.readFileSync(path.join(plugin, 'manifest.json'), 'utf8'));
    const bundle = JSON.parse(fs.readFileSync(path.join(root, 'dist', manifest.id + '-' + manifest.version + '.vplugin'), 'utf8'));
    hashes = verifyHelper(dll, runtimeconfig, bundle.files['audio-helper.json']);
    console.log('Committed .vplugin DLL SHA-256: ' + hashes.embedded);
    // the README states both hashes: keep them true
    const readme = fs.readFileSync(path.join(plugin, 'README.md'), 'utf8');
    for (const h of [sha256(dll), sha256(fs.readFileSync(target))]) {
        if (readme.indexOf(h) < 0) throw Error('plugins/lumen/README.md does not state ' + h);
    }
    console.log('Lumen helper matches its source');
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} }
module.exports = {verifyHelper};
if (require.main === module) main();
