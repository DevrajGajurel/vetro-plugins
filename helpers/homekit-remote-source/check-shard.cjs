'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const crypto = require('node:crypto');
const {createServer} = require('node:http');
const {once} = require('node:events');
const {setTimeout: delay} = require('node:timers/promises');
const decodeQr = require('jsqr');
const HttpClient = require('hap-controller/lib/transport/ip/http-client').default;
const {Service} = require('hap-nodejs');

function checkService(service, Definition) {
    assert.equal(service.type, Definition.UUID);
    const definition = new Definition('Test');
    const definitions = [...definition.characteristics, ...definition.optionalCharacteristics];
    for (const expected of definition.characteristics) {
        assert(service.characteristics.some(item => item.type === expected.UUID), 'Missing ' + expected.displayName);
    }
    for (const actual of service.characteristics) {
        const expected = definitions.find(item => item.UUID === actual.type);
        assert(expected, 'Unexpected characteristic ' + actual.type);
        assert.equal(actual.format, expected.props.format, expected.displayName);
        assert.deepEqual([...actual.perms].sort(), [...expected.props.perms].sort(), expected.displayName);
        if (actual.perms.includes('pr')) assert.notEqual(actual.value, undefined, expected.displayName);
    }
}

async function validate(helper) {
    const createRemote = require(path.resolve(helper));
    let config = {};
    const sent = [];
    const receivedControls = [];
    let samsungMuted = false;
    let muteReadable = true;
    let tvPower = 1;
    let sourceType = 0;
    let audioOutput = 0;
    let showAudioOutputInRootRead = true;
    let sonosMuted = false;
    const receiverWrites = [];
    const mockVetro = createServer(async (request, response) => {
        let body = '';
        for await (const chunk of request) body += chunk;
        if (request.url === '/inputs') {
            if (request.method === 'POST') sourceType = JSON.parse(body).sourceType;
            response.writeHead(200, {'Content-Type': 'application/json'});
            return response.end(JSON.stringify({ok: true, sourceType, currentSourceType: sourceType}));
        }
        if (request.url === '/dock' && request.method === 'GET') {
            response.writeHead(200, {'Content-Type': 'application/json'});
            return response.end(JSON.stringify({audioOutput: {selection: audioOutput}}));
        }
        const {key} = JSON.parse(body);
        receivedControls.push({method: request.method, path: request.url, key});
        if (key === 'XF86AudioMute') samsungMuted = !samsungMuted;
        response.writeHead(200, {'Content-Type': 'application/json'});
        response.end('{"ok":true}');
    });
    mockVetro.listen(0, '127.0.0.1');
    await once(mockVetro, 'listening');
    const ctx = {
        config: {
            get: () => structuredClone(config),
            set: value => { config = structuredClone(value); }
        },
        execute: async (command, timeout) => {
            assert.equal(timeout, 3000);
            if (command === '/usr/bin/buxton2ctl get memory memory/pm/state') {
                return {exit_code: 0, timed_out: false, stdout: '[memory] memory/pm/state = Int32: ' + tvPower};
            }
            if (command.startsWith('/usr/bin/buxton2ctl get memory ')) {
                return {exit_code: 0, timed_out: false, stdout: muteReadable ?
                    '[memory] memory/org.tizen.tv-viewer/mute_status = Boolean: ' + (samsungMuted ? 'True' : 'False') +
                    (showAudioOutputInRootRead ? '\nOUTPUT|' + audioOutput : '') : ''};
            }
            sent.push(command);
            return {exit_code: 0, timed_out: false};
        }
    };
    let instance;
    async function start(accessoryName) {
        instance = createRemote(ctx, {listenHost: '127.0.0.1', advertise: false, accessoryName,
            vetroPort: mockVetro.address().port,
            receiver: {
                read: async () => sonosMuted,
                set: async value => { receiverWrites.push(value); sonosMuted = value; }
            }});
        instance.start();
        for (let attempt = 0; !instance.status().port && attempt < 50; attempt++) await delay(20);
        assert.equal(instance.status().state, 'listening');
        return instance.status();
    }
    try {
        const first = await start();
        assert.equal(first.name, 'Samsung TV');
        assert.equal(first.paired, false);
        const setup = instance.pairingInfo().pincode;
        assert.match(setup, /^\d{3}-\d{2}-\d{3}$/);
        const graphic = createRemote.makeQr(instance.pairingInfo());
        const side = Number(graphic.match(/viewBox="0 0 (\d+)/)[1]);
        const scale = 8;
        const width = side * scale;
        const pixels = new Uint8ClampedArray(width * width * 4).fill(255);
        for (const [, column, row] of graphic.matchAll(/<rect x="(\d+)" y="(\d+)"/g)) {
            for (let dy = 0; dy < scale; dy++) {
                for (let dx = 0; dx < scale; dx++) {
                    const offset = ((Number(row) * scale + dy) * width + Number(column) * scale + dx) * 4;
                    pixels.fill(0, offset, offset + 3);
                }
            }
        }
        const uri = decodeQr(pixels, width, width)?.data;
        const info = config[Object.keys(config).find(key => key.startsWith('AccessoryInfo.'))];
        assert.equal(uri?.slice(0, 7), 'X-HM://');
        const payload = parseInt(uri.slice(7, 16), 36);
        assert.equal(Math.floor(payload / 2 ** 31), 31);
        assert.equal(payload % 2 ** 31, 2 ** 28 + Number(setup.replaceAll('-', '')));
        assert.equal(uri.slice(16), info.setupID);
        const unpaired = await fetch('http://127.0.0.1:' + first.port + '/accessories');
        assert.equal(unpaired.status, 470);
        const client = new HttpClient(config.username, '127.0.0.1', first.port);
        await client.pairSetup(setup);
        assert.equal(instance.status().paired, true);
        assert.equal(instance.pairingInfo(), null);
        const auth = client.getLongTermData();
        const data = await client.getAccessories();
        const information = data.accessories[0].services.find(service => service.type.startsWith('0000003E'));
        checkService(information, Service.AccessoryInformation);
        const model = information.characteristics.find(characteristic => characteristic.type.startsWith('00000021'));
        assert.equal(model.value, 'Samsung TV Remote (community Shard)');
        const manufacturer = information.characteristics.find(characteristic => characteristic.type.startsWith('00000020'));
        assert.equal(manufacturer.value, 'DevrajGajurel');
        const tv = data.accessories[0].services.find(service => service.type.startsWith('000000D8'));
        assert(tv && tv.primary);
        checkService(tv, Service.Television);
        const tvName = tv.characteristics.find(characteristic => characteristic.type.startsWith('00000023'));
        assert.equal(tvName.value, 'Samsung TV');
        const speaker = data.accessories[0].services.find(service => service.type.startsWith('00000113'));
        assert(speaker && tv.linked.includes(speaker.iid));
        checkService(speaker, Service.TelevisionSpeaker);
        const inputSources = data.accessories[0].services.filter(service => service.type === Service.InputSource.UUID);
        assert.equal(inputSources.length, 5);
        for (const input of inputSources) {
            assert(tv.linked.includes(input.iid));
            checkService(input, Service.InputSource);
        }
        const input = inputSources[1];
        const inputName = '1.' + input.characteristics.find(item => item.type.startsWith('000000E3')).iid;
        const inputConfigured = '1.' + input.characteristics.find(item => item.type.startsWith('000000D6')).iid;
        const inputVisibility = '1.' + input.characteristics.find(item => item.type.startsWith('00000134')).iid;
        await client.setCharacteristics({[inputName]: 'Game console', [inputConfigured]: 0, [inputVisibility]: 1});
        const configured = await client.getCharacteristics([inputName, inputConfigured, inputVisibility]);
        assert.deepEqual(configured.characteristics.map(item => item.value), ['Game console', 0, 1]);
        const volume = speaker.characteristics.find(characteristic => characteristic.type.startsWith('000000EA'));
        assert(volume);
        const volumePath = '1.' + volume.iid;
        await client.setCharacteristics({[volumePath]: 0});
        await client.setCharacteristics({[volumePath]: 1});
        await client.setCharacteristics({[volumePath]: 2}).catch(() => {});
        assert.deepEqual(instance.status().volume, {up: 1, down: 1, failed: 0});
        const key = tv.characteristics.find(characteristic => characteristic.type.startsWith('000000E1'));
        assert(key);
        const keyPath = '1.' + key.iid;
        const active = tv.characteristics.find(characteristic => characteristic.type.startsWith('000000B0'));
        const activePath = '1.' + active.iid;
        const readPower = async () => (await client.getCharacteristics([activePath])).characteristics[0].value;
        assert.equal(active.value, 1);
        assert.equal(await readPower(), 1);
        const powerObserver = new HttpClient(config.username, '127.0.0.1', first.port, auth,
            {usePersistentConnections: true, subscriptionsUseSameConnection: true});
        try {
            await powerObserver.subscribeCharacteristics([activePath]);
            for (const [nativeState, expected] of [[4, 0], [2, 1]]) {
                const event = once(powerObserver, 'event', {signal: AbortSignal.timeout(5000)});
                tvPower = nativeState;
                const [notice] = await event;
                assert(notice.characteristics.some(item => item.iid === active.iid && item.value === expected));
                assert.equal(await readPower(), expected);
                if (expected === 0) {
                    const correction = once(powerObserver, 'event', {signal: AbortSignal.timeout(5000)});
                    const controls = receivedControls.length;
                    await powerObserver.setCharacteristics({[activePath]: 1});
                    const [reported] = await correction;
                    assert(reported.characteristics.some(item => item.iid === active.iid && item.value === 0));
                    assert.equal(receivedControls.length, controls);
                }
            }
        } finally {
            await powerObserver.close();
        }
        tvPower = 5;
        assert.equal(await readPower(), 0);
        tvPower = 1;
        await client.setCharacteristics({[keyPath]: 4});
        await client.setCharacteristics({[keyPath]: 11});
        await client.setCharacteristics({[keyPath]: 9});
        await client.setCharacteristics({[keyPath]: 15});
        assert.deepEqual(receivedControls, [
            {method: 'POST', path: '/control', key: 'XF86AudioRaiseVolume'},
            {method: 'POST', path: '/control', key: 'XF86AudioLowerVolume'},
            {method: 'POST', path: '/control', key: 'XF86Home'}
        ]);
        const mute = speaker.characteristics.find(characteristic => characteristic.type.startsWith('0000011A'));
        assert(mute && mute.perms.includes('pw') && mute.perms.includes('ev'));
        const mutePath = '1.' + mute.iid;
        const readMute = async () => (await client.getCharacteristics([mutePath])).characteristics[0].value;
        const mutePresses = () => receivedControls.filter(item => item.key === 'XF86AudioMute').length;
        assert.equal(await readMute(), false);
        await client.setCharacteristics({[mutePath]: true});
        assert.equal(await readMute(), true);
        await client.setCharacteristics({[mutePath]: true});
        assert.equal(mutePresses(), 1);
        await client.setCharacteristics({[mutePath]: false});
        assert.equal(await readMute(), false);
        assert.equal(mutePresses(), 2);

        await client.subscribeCharacteristics([mutePath]);
        const signal = AbortSignal.timeout(6000);
        const event = once(client, 'event', {signal});
        samsungMuted = true;
        const [notice] = await event;
        assert(notice.characteristics.some(item => item.iid === mute.iid && item.value === true));
        assert.equal(await readMute(), true);
        await client.unsubscribeCharacteristics([mutePath]);
        assert.equal(mutePresses(), 2);
        muteReadable = false;
        sourceType = 999;
        const unavailable = await client.getAccessories();
        const snapshot = unavailable.accessories[0].services;
        checkService(snapshot.find(service => service.type === Service.Television.UUID), Service.Television);
        checkService(snapshot.find(service => service.type === Service.TelevisionSpeaker.UUID), Service.TelevisionSpeaker);
        sourceType = 0;
        await client.setCharacteristics({[mutePath]: false}).catch(() => {});
        assert.equal(mutePresses(), 2);
        muteReadable = true;
        audioOutput = 2;
        showAudioOutputInRootRead = false;
        await delay(5100);
        assert.equal(await readMute(), false);
        await client.setCharacteristics({[mutePath]: true});
        assert.equal(await readMute(), true);
        await client.setCharacteristics({[mutePath]: false});
        assert.equal(await readMute(), false);
        assert.deepEqual(receiverWrites, [true, false]);
        assert.equal(mutePresses(), 2);

        const source = tv.characteristics.find(characteristic => characteristic.type.startsWith('000000E7'));
        const sourcePath = '1.' + source.iid;
        assert.equal(data.accessories[0].services.filter(service => service.type.startsWith('000000D9')).length, 5);
        assert.equal((await client.getCharacteristics([sourcePath])).characteristics[0].value, 1);
        await client.setCharacteristics({[sourcePath]: 5});
        assert.equal(sourceType, 16);
        assert.equal((await client.getCharacteristics([sourcePath])).characteristics[0].value, 5);
        sourceType = 13;
        assert.equal((await client.getCharacteristics([sourcePath])).characteristics[0].value, 2);
        await client.setCharacteristics({[sourcePath]: 6}).catch(() => {});
        assert.equal(sourceType, 13);
        await client.setCharacteristics({[activePath]: 1});
        assert.equal(receivedControls.filter(item => item.key === 'XF86PowerOff').length, 0);
        await client.setCharacteristics({[activePath]: 0});
        assert.equal(receivedControls.filter(item => item.key === 'XF86PowerOff').length, 1);
        await client.setCharacteristics({[keyPath]: 16}).catch(() => {});
        assert.deepEqual(sent, ['/usr/bin/input_keyevent Up', '/usr/bin/input_keyevent XF86PlayBack',
            '/usr/bin/input_keyevent XF86Back']);
        const reread = await client.getCharacteristics([activePath]);
        assert.equal(reread.characteristics[0].value, 1);
        await instance.stop();

        const accessoryKey = Object.keys(config).find(key => key.startsWith('AccessoryInfo.'));
        config[accessoryKey].displayName = 'Vetro TV 4171';
        const second = await start('Living Room TV');
        assert.equal(second.name, 'Living Room TV');
        assert.equal(second.paired, true);
        assert.equal(config[accessoryKey].pincode, setup);
        const restored = new HttpClient(config.username, '127.0.0.1', second.port, auth);
        const renamed = await restored.getAccessories();
        const renamedTv = renamed.accessories[0].services.find(service => service.type.startsWith('000000D8'));
        assert.equal(renamedTv.characteristics.find(item => item.type.startsWith('00000023')).value, 'Living Room TV');
        const restoredSettings = await restored.getCharacteristics([inputName, inputConfigured, inputVisibility]);
        assert.deepEqual(restoredSettings.characteristics.map(item => item.value), ['Game console', 0, 1]);
        await restored.setCharacteristics({[keyPath]: 8});
        assert.equal(sent.at(-1), '/usr/bin/input_keyevent Return');
    } finally {
        await instance?.stop();
        mockVetro.closeAllConnections();
        await new Promise(resolve => mockVetro.close(resolve));
    }
    console.log('Node ' + process.version + ' without native ChaCha: pairing, remote commands, power and mute updates, and restart persistence passed on loopback.');
}

const getCiphers = crypto.getCiphers;
crypto.getCiphers = () => getCiphers().filter(cipher => cipher !== 'chacha20-poly1305');
for (const method of ['createCipheriv', 'createDecipheriv']) {
    const native = crypto[method];
    crypto[method] = (cipher, ...params) => {
        assert.notEqual(cipher, 'chacha20-poly1305', 'The accessory called unavailable native ChaCha');
        return native(cipher, ...params);
    };
}
const helper = process.argv[2] || path.join(__dirname, '../homekit-remote-0.2.4.cjs');
validate(helper).catch(error => { console.error(error); process.exitCode = 1; });
