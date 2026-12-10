#!/usr/bin/env node
'use strict';
// Rebuild the Ad-free YouTube Shard's .NET proxy (plugins/youtube/VetroYouTubeProxy.cs) from its readable C# source; no TV is used.
// --check: rebuild, run tests/youtube-dotnet.test.cjs against the rebuilt DLL (a local stand-in for YouTube), and compare the
// result byte for byte with the committed payload (plugin folder and dist/ bundle).
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const zlib = require('zlib');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const project = path.join(root, 'helpers/youtube-proxy');
const plugin = path.join(root, 'plugins/youtube');
const check = process.argv.includes('--check');
const sdk = JSON.parse(fs.readFileSync(path.join(project, 'global.json'), 'utf8')).sdk.version;
const NAME = 'VetroYouTubeProxy';

const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');
const normalizeLf = (text) => text.replace(/\r\n/g, '\n');

function verifyPayload(rebuilt, encoded) {
    const rebuiltSha256 = sha256(rebuilt);
    const embeddedSha256 = sha256(zlib.gunzipSync(Buffer.from(encoded.trim(), 'base64')));
    if (rebuiltSha256 !== embeddedSha256) {
        throw Error('Helper DLL SHA-256 mismatch: rebuilt ' + rebuiltSha256 + ', embedded ' + embeddedSha256);
    }
    return { rebuiltSha256, embeddedSha256 };
}

function run(command, args, extraEnv) {
    const result = cp.spawnSync(command, args, { cwd: project, stdio: 'inherit', env: { ...process.env, ...extraEnv } });
    if (result.error) throw result.error;
    if (result.status !== 0) throw Error(command + ' ' + args[0] + ' failed with status ' + result.status);
}

function main() {
    try {
        const version = cp.spawnSync('dotnet', ['--version'], { cwd: project, encoding: 'utf8' });
        if (version.error || version.status !== 0 || version.stdout.trim() !== sdk) {
            throw Error('Build requires exact .NET SDK ' + sdk + ' (found: ' + (version.stdout || '').trim() + ')');
        }
        console.log('YouTube proxy .NET SDK: ' + sdk);
        run('dotnet', ['build', NAME + '.csproj', '-c', 'Release', '--nologo', '-p:UseSharedCompilation=false', '-p:MSBuildEnableWorkloadResolver=false']);

        const out = path.join(project, 'bin/Release/net6.0');
        const dllPath = path.join(out, NAME + '.dll');
        if (check) {
            // Needs a .NET 6 runtime (the DLL does not roll forward to another major version, as on the TV).
            run(process.execPath, ['--test', path.join(root, 'tests/youtube-dotnet.test.cjs')], { YOUTUBE_PROXY_DLL: dllPath, DOTNET_CLI_TELEMETRY_OPTOUT: '1' });
        }

        const dllBytes = fs.readFileSync(dllPath);
        const files = {
            [NAME + '.dll.gz.b64']: zlib.gzipSync(dllBytes, { level: 9 }).toString('base64') + '\n',
            [NAME + '.runtimeconfig.json']: normalizeLf(fs.readFileSync(path.join(out, NAME + '.runtimeconfig.json'), 'utf8'))
        };

        for (const [name, content] of Object.entries(files)) {
            const target = path.join(plugin, name);
            if (check) {
                let matches = fs.existsSync(target);
                if (matches && name.endsWith('.b64')) {
                    const hashes = verifyPayload(dllBytes, fs.readFileSync(target, 'utf8'));
                    console.log('Rebuilt DLL SHA-256: ' + hashes.rebuiltSha256);
                    console.log('Embedded DLL SHA-256: ' + hashes.embeddedSha256);
                } else if (matches) {
                    matches = normalizeLf(fs.readFileSync(target, 'utf8')) === content;
                }
                if (!matches) {
                    throw Error(name + ' differs from the helper rebuilt from source; run node scripts/build-youtube-proxy-helper.cjs');
                }
            } else {
                fs.writeFileSync(target, content, 'utf8');
            }
        }

        if (check) {
            const manifest = JSON.parse(fs.readFileSync(path.join(plugin, 'manifest.json'), 'utf8'));
            const bundlePath = path.join(root, 'dist', manifest.id + '-' + manifest.version + '.vplugin');
            const bundle = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
            const hashes = verifyPayload(dllBytes, bundle.files[NAME + '.dll.gz.b64']);
            console.log('Committed .vplugin DLL SHA-256: ' + hashes.embeddedSha256);
        }
        console.log(check ? 'YouTube proxy helper payload matches its source' : 'Rebuilt YouTube proxy helper payload');
    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    }
}

module.exports = { verifyPayload };
if (require.main === module) main();
