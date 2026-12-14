'use strict';

const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

if (!process.argv[2]) throw new Error('Pass the file path for the generated helper');
const output = path.resolve(process.argv[2]);
const source = path.join(__dirname, 'shard');
const nativeCryptoPath = require.resolve('hap-nodejs/dist/lib/util/hapCrypto');

function replaceOnce(sourceText, expression, replacement) {
    const matches = sourceText.match(expression);
    if (!matches || matches.length !== 1) throw new Error('Unexpected HAP-NodeJS distribution: ' + expression);
    return sourceText.replace(expression, replacement);
}

function patchCipher(filename) {
    let code = fs.readFileSync(filename, 'utf8');
    code = replaceOnce(code, /if \(!crypto_1\.default\.getCiphers\(\)\.includes\("chacha20-poly1305"\)\) \{.*?\n\}/gs,
        'var vetroCipher = require("@noble/ciphers/chacha").chacha20poly1305;');
    code = replaceOnce(code,
        /    var decipher = .*?\n    return plaintext;/gs,
        '    return Buffer.from(vetroCipher(key, nonce, aad || undefined).decrypt(Buffer.concat([ciphertext, authTag])));');
    code = replaceOnce(code,
        /    var cipher = .*?\n    };\s*\n}/gs,
        '    var sealed = Buffer.from(vetroCipher(key, nonce, aad || undefined).encrypt(plaintext));\n' +
        '    return {ciphertext: sealed.subarray(0, -16), authTag: sealed.subarray(-16)};\n}');
    return code;
}

async function build() {
    const result = await esbuild.build({
        entryPoints: [path.join(source, 'index.js')],
        absWorkingDir: __dirname,
        write: false,
        bundle: true,
        platform: 'node',
        target: 'node18.18',
        format: 'cjs',
        legalComments: 'eof',
        metafile: true,
        plugins: [{
            name: 'vetro-hap-adapters',
            setup(build) {
                build.onResolve({filter: /(?:^|\/)HAPStorage$/}, () =>
                    ({namespace: 'vetro-config', path: 'HAPStorage'}));
                build.onLoad({filter: /^HAPStorage$/, namespace: 'vetro-config'}, () =>
                    ({contents: 'exports.HAPStorage = {}'}));
                build.onLoad({filter: /[\\/]hapCrypto\.js$/}, args =>
                    args.path === nativeCryptoPath
                        ? {contents: patchCipher(args.path), resolveDir: path.dirname(args.path)}
                        : undefined);
            }
        }]
    });

    const packageRoots = new Set();
    for (const filename of Object.keys(result.metafile.inputs)) {
        if (!filename.includes('node_modules/')) continue;
        let directory = path.dirname(path.resolve(__dirname, filename));
        while (!fs.existsSync(path.join(directory, 'package.json'))) directory = path.dirname(directory);
        while (!JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8')).name) {
            do { directory = path.dirname(directory); }
            while (!fs.existsSync(path.join(directory, 'package.json')));
        }
        packageRoots.add(directory);
    }
    const notices = [...packageRoots].sort().map(directory => {
        const pkg = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'));
        const names = fs.readdirSync(directory).filter(name => /^(licen[sc]e|notice|copyright)([.-]|$)/i.test(name));
        if (!names.length && pkg.license !== 'Unlicense') throw new Error('Missing license text for ' + pkg.name);
        return pkg.name + ' ' + pkg.version + ' (' + pkg.license + ')\n\n' +
            names.map(name => fs.readFileSync(path.join(directory, name), 'utf8')).join('\n\n');
    }).join('\n\n--------------------\n\n');
    const normalized = notices.replace(/\r\n/g, '\n').replace(/\*\//g, '* /');
    fs.writeFileSync(output, result.outputFiles[0].text + '\n/*\n' + normalized + '\n*/\n');
}

build().catch(error => { console.error(error.message); process.exitCode = 1; });
