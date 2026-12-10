'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const cec = require(path.join(__dirname, '../plugins/anynet/cec.js'));
const {internals} = require(path.join(__dirname, '../plugins/anynet/index.js'));

test('micom framing: TX writes, received frames, TX reports and the Shard\'s own sends', () => {
    const tx = cec.parseLine('09:03:53.876 TX 882 [5] 04:0F:86:31:30');
    assert.deepEqual([tx.dir, tx.from, tx.to, tx.name, tx.info, tx.hex], ['out', 0, 15, 'Set Stream Path', '3.1.3.0', '0F:86:31:30']);
    const rx = cec.parseLine('09:03:57.098 RX 885 [5] 84:8F:82:31:30');
    assert.deepEqual([rx.dir, rx.from, rx.to, rx.name, rx.info], ['in', 8, 15, 'Active Source', '3.1.3.0']);
    const report = cec.parseLine('09:03:54.077 RX 885 [4] E3:99:86:01');
    assert.deepEqual([report.dir, report.name, report.info], ['status', 'TX report', 'Set Stream Path: acked']);
    const nack = cec.parseLine('09:03:54.077 RX 885 [4] E3:99:8F:02');
    assert.equal(nack.info, 'Give Device Power Status: status 02');
    const sent = cec.parseLine('09:04:51.000 SEND 0 [3] 02:08:8F');
    assert.deepEqual([sent.dir, sent.from, sent.to, sent.name], ['sent', 0, 8, 'Give Device Power Status']);
});

test('CEC parameters are decoded for the common messages', () => {
    const at = hex => cec.frame(hex.split(':').map(x => parseInt(x, 16)));
    assert.equal(at('40:47:50:6C:61:79:53:74:61:74:69:6F:6E:20:35').info, '"PlayStation 5"');
    assert.equal(at('80:90:00').info, 'on');
    assert.equal(at('08:44:72').info, 'F2 Red');
    assert.equal(at('5F:80:31:00:31:30').info, '3.1.0.0 -> 3.1.3.0');
    assert.equal(at('4F:84:31:20:04').info, '3.1.2.0, playback');
    assert.equal(at('80:00:90:00').info, 'Report Power Status: unrecognized opcode');
    assert.equal(at('50:7A:88').info, 'volume 8, muted');
    assert.equal(at('00').name, 'Poll');
});

test('lines that are not frames are skipped', () => {
    for (const line of ['# hdmicec-service pid 839, fd 32, 9 threads, at most 3600 s', '# detached', '[GC_INFO] GC_Start #1',
        '09:00:00.000 TX 1 [2] ZZ:00', '', 'garbage']) assert.equal(cec.parseLine(line), null, line);
    const odd = cec.parseLine('09:00:00.000 RX 885 [3] 12:34:56');
    assert.equal(odd.name, 'Raw');
});

test('busctl replies: strings with quotes and escapes, failed calls and port records', () => {
    assert.equal(internals.parseIs('is 0 "PlayStation 5"'), 'PlayStation 5');
    assert.equal(internals.parseIs('is 0 "My \\"TV\\" box"'), 'My "TV" box');
    assert.equal(internals.parseIs('is -1 "[Invalid UTF-8]"'), null);
    assert.equal(internals.parseIs('Call failed: Connection timed out'), null);
    assert.equal(internals.parseIi('ii 0 3'), 3);
    assert.equal(internals.parseIi('ii -1 0'), null);
    assert.deepEqual(internals.parseSiii('siii "Q-Series  Q990H" 5 240 1'), {name: 'Q-Series  Q990H', logical: 5});
});

test('the TV\'s list: devices, active device, ports, source cache and current input', () => {
    const cache = Buffer.from(JSON.stringify({HDMI1: {SourceType: 13, ConnectionState: true}, HDMI3: {SourceType: 15, ConnectionState: true, EditName: 'Soundbar'}})).toString('base64');
    const out = ['D\t0\tis 0 "PlayStation 5"\tis 0 "PLAYBACK_DEVICE1"\tii 0 3',
        'D\t1\tis 0 "SHIELD"\tis 0 "PLAYBACK_DEVICE2"\tii 0 3',
        'D\t2\tis -1 "[Invalid UTF-8]"\tis 0 ""\tii -1 0',
        'A\tis 0 "SHIELD"',
        'P\t1\tsiii "" 15 0 1', 'P\t2\tsiii "" 15 0 1', 'P\t3\tsiii "Q-Series  Q990H" 5 240 1', 'P\t4\tsiii "" 15 0 1',
        'S\t' + cache, 'C\tmemory/system/source_type, value = 15 (Int32)', ''].join('\n');
    const l = internals.parseList(out);
    assert.deepEqual(l.devices.map(d => [d.name, d.type, d.port]), [['PlayStation 5', 'PLAYBACK_DEVICE1', 3], ['SHIELD', 'PLAYBACK_DEVICE2', 3]]);
    assert.equal(l.active, 'SHIELD');
    assert.equal(l.current, 15);
    assert.equal(l.ports[3].logical, 5);
    // HDMI 3 has CEC devices, HDMI 1 has something plugged in and no CEC, HDMI 2 and 4 have nothing.
    assert.deepEqual(internals.directPorts(l, {3: true}, false).map(p => [p.port, p.name, p.connected]), [[1, 'HDMI 1', true]]);
    assert.deepEqual(internals.directPorts(l, {3: true}, true).map(p => p.port), [1, 2, 4]);
    assert.deepEqual(internals.directPorts(internals.parseList(''), {}, false), []);
});

test('a frame to send is 1 to 16 bytes of hex, header first', () => {
    assert.deepEqual(internals.parseFrame('08:8F'), [0x08, 0x8F]);
    assert.deepEqual(internals.parseFrame(' 08 44 72 '), [0x08, 0x44, 0x72]);
    assert.deepEqual(internals.parseFrame('0f86-3130'), [0x0F, 0x86, 0x31, 0x30]);
    for (const bad of ['', '8', '08:8', 'xyz', '00'.repeat(17), null]) assert.equal(internals.parseFrame(bad), null, String(bad));
});

test('a CEC sniffer address stays on the home network', () => {
    for (const ok of ['http://192.168.1.50', 'http://10.0.0.7:8080/', 'http://172.20.1.2', 'http://cec-sniffer.local', 'http://a.b.local:81'])
        assert.notEqual(internals.snifferAddress(ok), null, ok);
    assert.equal(internals.snifferAddress('http://192.168.1.50/'), 'http://192.168.1.50');
    assert.equal(internals.snifferAddress('  '), '');
    for (const bad of ['http://8.8.8.8', 'http://example.com', 'https://192.168.1.50', 'http://172.32.0.1', 'http://192.168.1.300',
        'http://user@192.168.1.5', 'http://192.168.1.5/api', 'http://local', 'http://127.0.0.1', 'http://192.168.1.5:70000', 'ftp://10.0.0.1'])
        assert.equal(internals.snifferAddress(bad), null, bad);
});

test('remembered devices: the one learned or changed longest ago goes first', () => {
    const map = {};
    for (let i = 0; i < 22; i++) map['cec:dev' + i] = {name: 'dev' + i, at: 1000 + i};
    const kept = internals.keepNewest(map, 20);
    assert.equal(Object.keys(kept).length, 20);
    assert.ok(!kept['cec:dev0'] && !kept['cec:dev1'] && kept['cec:dev21']);
    assert.equal(internals.keepNewest({a: {at: 1}}, 20).a.at, 1);
});

test('a physical address typed by hand: TV port first, zeros only at the end', () => {
    const {physAddr} = internals;
    assert.deepEqual(physAddr('3.1.1.0'), {text: '3.1.1.0', bytes: [0x31, 0x10], port: 3});
    assert.deepEqual(physAddr(' 3.1.1 '), {text: '3.1.1.0', bytes: [0x31, 0x10], port: 3});
    assert.deepEqual(physAddr('3110'), {text: '3.1.1.0', bytes: [0x31, 0x10], port: 3});
    assert.equal(physAddr('4').text, '4.0.0.0');
    assert.equal(physAddr('3.f.2.0').text, '3.F.2.0');
    for (const bad of ['', '0.1.0.0', '5.0.0.0', '3.0.1.0', '3.1.1.0.0', '3..1', 'a.b', '31100', null]) assert.equal(physAddr(bad), null, String(bad));
});

test('devices added by hand: named, one per address, at most eight', () => {
    const {manualList} = internals;
    assert.deepEqual(manualList([{name: ' PC ', addr: '3.1.1'}, {name: 'Again', addr: '3110'}, {name: '', addr: '2'}, {name: 'Bad', addr: '9'}, null]),
        [{name: 'PC', addr: '3.1.1.0'}]);
    const many = [];
    for (let i = 1; i <= 12; i++) many.push({name: 'D' + i, addr: '1.' + i.toString(16)});
    assert.equal(manualList(many).length, 8);
    assert.deepEqual(manualList('nope'), []);
});

test('a device added by hand: the HDMI key is skipped only when a fresh read shows the TV on that port', () => {
    const {onPortNow} = internals;
    const now = 1000000;
    assert.equal(onPortNow({at: now - 1000, current: 15}, 3, now), true);
    assert.equal(onPortNow({at: now - 1000, current: 14}, 3, now), false);
    assert.equal(onPortNow({at: now - 5 * 60000, current: 15}, 3, now), false, 'minutes-old read');
    assert.equal(onPortNow({at: 0, current: 15}, 3, now), false, 'read again after an OK');
    assert.equal(onPortNow(null, 3, now), false);
});

test('a device added by hand is a row of the card, with its HDMI port', async () => {
    const factory = require(path.join(__dirname, '../plugins/anynet/index.js'));
    let config = {manual: [{name: 'PC', addr: '3.1.1.0'}], remember: false};
    const out = 'D\t0\tis 0 "PlayStation 5"\tis 0 "PLAYBACK_DEVICE1"\tii 0 3\nA\tis 0 ""\nC\tmemory/system/source_type, value = 15\n';
    const shard = factory({id: 'anynet', dir: '/nonexistent', config: {get: () => config, set: c => { config = c; }},
        execute: () => Promise.resolve({stdout: out})});
    shard.start();
    const card = await shard.card();
    assert.deepEqual(card.rows.map(r => [r.label, r.value]), [['PlayStation 5', 'HDMI 3'], ['PC', 'HDMI 3']]);
    assert.match(card.rows[1].id, /^man/);
    shard.stop();
});
