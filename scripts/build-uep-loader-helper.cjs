#!/usr/bin/env node
'use strict';
// Rebuild the embedded in-memory loader (managed DLL, runtimeconfig and native ARM thunk) from source.
//   node scripts/build-uep-loader-helper.cjs            update plugins/vpn/loader-data.js (and THUNK_B64 if needed)
//   node scripts/build-uep-loader-helper.cjs --check    fail on any byte/hash difference; used by CI
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const zlib = require('zlib');
const crypto = require('crypto');

const root = path.join(__dirname, '..');
const project = path.join(root, 'helpers/uep-loader');
const plugin = path.join(root, 'plugins/vpn');
const programPath = path.join(project, 'Program.cs');
const dataPath = path.join(plugin, 'loader-data.js');
const helperReadme = path.join(project, 'README.md');
const shardReadme = path.join(plugin, 'README.md');
const check = process.argv.includes('--check');
const sdk = JSON.parse(fs.readFileSync(path.join(project, 'global.json'), 'utf8')).sdk.version;

const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
const normalizeLf = text => text.replace(/\r\n/g, '\n');
const read = p => fs.readFileSync(p);
const readText = p => normalizeLf(read(p).toString('utf8'));

function run(command, args, options) {
    const result = cp.spawnSync(command, args, { encoding: 'utf8', ...options });
    if (result.error) throw result.error;
    if (result.status !== 0) {
        throw Error(command + ' ' + args.join(' ') + ' failed (' + result.status + '):\n' + (result.stdout || '') + (result.stderr || ''));
    }
    return result.stdout || '';
}

// The native step is a 172-byte, position-independent ARM EABI .text section. Assemble the hand-written
// thunk.S with clang's integrated assembler using the flags below and extract .text; no C optimizer, libc,
// headers, relocations or linker are involved, so the bytes do not depend on a compiler release.
function rebuildThunk() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uep-thunk-'));
    try {
        const obj = path.join(dir, 'thunk.o');
        run('clang', [
            '--target=armv7-linux-gnueabihf', '-march=armv7-a', '-mfloat-abi=soft', '-nostdlib',
            '-c', path.join(project, 'thunk.S'), '-o', obj
        ]);
        const elf = read(obj);
        if (elf.length < 52 || elf.readUInt32BE(0) !== 0x7f454c46) throw Error('thunk object is not ELF');
        if (elf[4] !== 1 || elf[5] !== 1) throw Error('thunk object is not ELF32 little-endian');
        const shoff = elf.readUInt32LE(32), shentsize = elf.readUInt16LE(46), shnum = elf.readUInt16LE(48), shstrndx = elf.readUInt16LE(50);
        const section = i => {
            const o = shoff + i * shentsize;
            return { name: elf.readUInt32LE(o), type: elf.readUInt32LE(o + 4), offset: elf.readUInt32LE(o + 16), size: elf.readUInt32LE(o + 20) };
        };
        const names = section(shstrndx);
        const strings = elf.subarray(names.offset, names.offset + names.size);
        for (let i = 0; i < shnum; i++) {
            const s = section(i), end = strings.indexOf(0, s.name);
            if (strings.subarray(s.name, end).toString('latin1') !== '.text') continue;
            const text = Buffer.from(elf.subarray(s.offset, s.offset + s.size));
            if (text.length !== 172) throw Error('thunk .text is ' + text.length + ' bytes, expected 172');
            return text.toString('base64');
        }
        throw Error('thunk object has no .text section');
    } finally {
        fs.rmSync(dir, { recursive: true, force: true });
    }
}

function main() {
    try {
        const version = run('dotnet', ['--version'], { cwd: project, env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1' } }).trim();
        if (version !== sdk) throw Error('Build requires exact .NET SDK ' + sdk + ' (found: ' + version + ')');
        console.log('UEP loader .NET SDK: ' + sdk);

        let program = readText(programPath);
        const thunkMatch = /private const string THUNK_B64 =\s*\n?\s*"([^"]+)"/.exec(program);
        if (!thunkMatch) throw Error('THUNK_B64 not found in helpers/uep-loader/Program.cs');
        const rebuiltThunk = rebuildThunk();
        console.log('Rebuilt ARM thunk: ' + rebuiltThunk.length + ' base64 chars');
        if (rebuiltThunk !== thunkMatch[1]) {
            if (check) throw Error('THUNK_B64 differs from thunk.S assembled with clang; run node scripts/build-uep-loader-helper.cjs');
            program = program.replace(thunkMatch[0], thunkMatch[0].replace(thunkMatch[1], rebuiltThunk));
            fs.writeFileSync(programPath, program);
            console.log('Updated THUNK_B64 in helpers/uep-loader/Program.cs');
        }

        const env = { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1' };
        // MSBuild incremental outputs could hide a stale DLL: start each build from clean bin/obj.
        fs.rmSync(path.join(project, 'bin'), { recursive: true, force: true });
        fs.rmSync(path.join(project, 'obj'), { recursive: true, force: true });
        run('dotnet', ['build', 'uep-loader.csproj', '-c', 'Release', '--nologo', '-p:UseSharedCompilation=false', '-p:MSBuildEnableWorkloadResolver=false'], { cwd: project, env });
        const out = path.join(project, 'bin/Release/netcoreapp3.1');
        const dll = read(path.join(out, 'uep-loader.dll'));
        const cfg = Buffer.from(readText(path.join(out, 'uep-loader.runtimeconfig.json')), 'utf8');
        const dllSha256 = sha256(dll), cfgSha256 = sha256(cfg);
        console.log('Rebuilt DLL SHA-256: ' + dllSha256 + ' (' + dll.length + ' bytes)');
        console.log('Rebuilt runtimeconfig SHA-256: ' + cfgSha256 + ' (' + cfg.length + ' bytes)');
        const generated = [
            "'use strict';",
            '// The in-memory fallback for firmware that refuses unsigned native programs (UEP/SFD). A managed',
            '// netcoreapp3.1 assembly is loaded by the TV\'s signed /usr/bin/dotnet, reads vpn as data,',
            '// maps anonymous executable memory and jumps to it; no unsigned file is executed.',
            '// Source: helpers/uep-loader/ (Program.cs, thunk.S). Generated by scripts/build-uep-loader-helper.cjs',
            '// with .NET SDK ' + sdk + '; do not edit by hand. The Shard installs these two files under /opt/vpn/uep-loader.',
            'module.exports = {',
            "    dllSha256: '" + dllSha256 + "',",
            "    dllGzB64: '" + zlib.gzipSync(dll, { level: 9 }).toString('base64') + "',",
            "    cfgSha256: '" + cfgSha256 + "',",
            "    cfgB64: '" + cfg.toString('base64') + "'",
            '};', ''
        ].join('\n');

        if (check) {
            delete require.cache[require.resolve(dataPath)];
            const embedded = require(dataPath);
            if (embedded.dllSha256 !== dllSha256) throw Error('loader-data.js dllSha256 differs: ' + embedded.dllSha256 + ' != ' + dllSha256);
            if (embedded.cfgSha256 !== cfgSha256) throw Error('loader-data.js cfgSha256 differs: ' + embedded.cfgSha256 + ' != ' + cfgSha256);
            const embeddedDll = zlib.gunzipSync(Buffer.from(embedded.dllGzB64, 'base64'));
            if (!embeddedDll.equals(dll)) throw Error('Embedded DLL differs byte for byte from the rebuilt release DLL');
            const embeddedCfg = Buffer.from(embedded.cfgB64, 'base64');
            if (!embeddedCfg.equals(cfg)) throw Error('Embedded runtimeconfig differs byte for byte from the rebuilt file');
            for (const readme of [helperReadme, shardReadme]) {
                const text = readText(readme);
                if (!text.includes(dllSha256)) throw Error(path.relative(root, readme) + ' does not state the loader DLL SHA-256 ' + dllSha256);
                if (!text.includes(cfgSha256)) throw Error(path.relative(root, readme) + ' does not state the loader runtimeconfig SHA-256 ' + cfgSha256);
            }
            console.log('UEP loader DLL, runtimeconfig and ARM thunk match their sources and pinned hashes');
        } else {
            fs.writeFileSync(dataPath, generated);
            console.log('Updated plugins/vpn/loader-data.js');
        }
    } catch (error) {
        console.error(error.message || error);
        process.exitCode = 1;
    }
}

if (require.main === module) main();
module.exports = { rebuildThunk };
