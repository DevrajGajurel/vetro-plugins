'use strict';
// HDMI-CEC decoding for the log: the micom's framing (cecspy lines) and CEC 1.4/2.0 names. Plain ES5.
//
// cecspy prints:  HH:mm:ss.fff TX|RX <tid> [<len>] AA:BB:...   and the Shard adds  HH:mm:ss.fff SEND 0 [<len>] AA:...
//  TX   bytes written by hdmicec-service to /dev/micom-cec: [frame length][frame]
//  RX   bytes read by hdmicec-service: 0x80+n + a received frame of n bytes (1-16, so 0x81-0x90), or 0xE0|n + a TX report:
//       0x99 <opcode> <status> (01 = sent), or 0x9A <opcode> <status> when the frame's destination did not acknowledge it
//  SEND a frame written by this Shard (same framing as TX)

var LA = ['TV', 'Recorder 1', 'Recorder 2', 'Tuner 1', 'Playback 1', 'Audio system', 'Tuner 2', 'Tuner 3',
    'Playback 2', 'Recorder 3', 'Tuner 4', 'Playback 3', 'Backup 1', 'Backup 2', 'Specific use', 'Broadcast'];

var OPCODES = {
    0x00: 'Feature Abort', 0x04: 'Image View On', 0x05: 'Tuner Step Increment', 0x06: 'Tuner Step Decrement',
    0x07: 'Tuner Device Status', 0x08: 'Give Tuner Device Status', 0x09: 'Record On', 0x0A: 'Record Status', 0x0B: 'Record Off',
    0x0D: 'Text View On', 0x0F: 'Record TV Screen', 0x1A: 'Give Deck Status', 0x1B: 'Deck Status', 0x32: 'Set Menu Language',
    0x33: 'Clear Analogue Timer', 0x34: 'Set Analogue Timer', 0x35: 'Timer Status', 0x36: 'Standby', 0x41: 'Play', 0x42: 'Deck Control',
    0x43: 'Timer Cleared Status', 0x44: 'User Control Pressed', 0x45: 'User Control Released', 0x46: 'Give OSD Name', 0x47: 'Set OSD Name',
    0x64: 'Set OSD String', 0x67: 'Set Timer Program Title', 0x70: 'System Audio Mode Request', 0x71: 'Give Audio Status',
    0x72: 'Set System Audio Mode', 0x7A: 'Report Audio Status', 0x7D: 'Give System Audio Mode Status', 0x7E: 'System Audio Mode Status',
    0x80: 'Routing Change', 0x81: 'Routing Information', 0x82: 'Active Source', 0x83: 'Give Physical Address',
    0x84: 'Report Physical Address', 0x85: 'Request Active Source', 0x86: 'Set Stream Path', 0x87: 'Device Vendor ID',
    0x89: 'Vendor Command', 0x8A: 'Vendor Remote Button Down', 0x8B: 'Vendor Remote Button Up', 0x8C: 'Give Device Vendor ID',
    0x8D: 'Menu Request', 0x8E: 'Menu Status', 0x8F: 'Give Device Power Status', 0x90: 'Report Power Status', 0x91: 'Get Menu Language',
    0x92: 'Select Analogue Service', 0x93: 'Select Digital Service', 0x97: 'Set Digital Timer', 0x99: 'Clear Digital Timer',
    0x9A: 'Set Audio Rate', 0x9D: 'Inactive Source', 0x9E: 'CEC Version', 0x9F: 'Get CEC Version', 0xA0: 'Vendor Command With ID',
    0xA1: 'Clear External Timer', 0xA2: 'Set External Timer', 0xA3: 'Report Short Audio Descriptor', 0xA4: 'Request Short Audio Descriptor',
    0xA5: 'Give Features', 0xA6: 'Report Features', 0xA7: 'Request Current Latency', 0xA8: 'Report Current Latency',
    0xC0: 'Initiate ARC', 0xC1: 'Report ARC Initiated', 0xC2: 'Report ARC Terminated', 0xC3: 'Request ARC Initiation',
    0xC4: 'Request ARC Termination', 0xC5: 'Terminate ARC', 0xF8: 'CDC Message', 0xFF: 'Abort'
};

var KEYS = {
    0x00: 'Select', 0x01: 'Up', 0x02: 'Down', 0x03: 'Left', 0x04: 'Right', 0x09: 'Root Menu', 0x0A: 'Setup Menu', 0x0B: 'Contents Menu',
    0x0D: 'Exit', 0x10: 'Media Top Menu', 0x11: 'Media Context Menu', 0x20: '0', 0x21: '1', 0x22: '2', 0x23: '3', 0x24: '4', 0x25: '5',
    0x26: '6', 0x27: '7', 0x28: '8', 0x29: '9', 0x2A: 'Dot', 0x2B: 'Enter', 0x2C: 'Clear', 0x30: 'Channel Up', 0x31: 'Channel Down',
    0x32: 'Previous Channel', 0x35: 'Display Info', 0x40: 'Power', 0x41: 'Volume Up', 0x42: 'Volume Down', 0x43: 'Mute', 0x44: 'Play',
    0x45: 'Stop', 0x46: 'Pause', 0x47: 'Record', 0x48: 'Rewind', 0x49: 'Fast Forward', 0x4A: 'Eject', 0x4B: 'Forward', 0x4C: 'Backward',
    0x53: 'EPG', 0x6B: 'Power Toggle', 0x6C: 'Power Off', 0x6D: 'Power On', 0x71: 'F1 Blue', 0x72: 'F2 Red', 0x73: 'F3 Green',
    0x74: 'F4 Yellow', 0x75: 'F5'
};

var POWER = ['on', 'standby', 'standby -> on', 'on -> standby'];
var DEVICE_TYPES = ['TV', 'recorder', 'reserved', 'tuner', 'playback', 'audio system', 'switch', 'video processor'];
var ABORT = ['unrecognized opcode', 'not in correct mode', 'cannot provide source', 'invalid operand', 'refused', 'unable to determine'];

function hex2(v) { return (v < 16 ? '0' : '') + v.toString(16).toUpperCase(); }
function hexOf(bytes) { return bytes.map(hex2).join(':'); }
function path(a, b) { return (a >> 4) + '.' + (a & 15) + '.' + (b >> 4) + '.' + (b & 15); }
function ascii(bytes) { return bytes.map(function (c) { return c >= 32 && c < 127 ? String.fromCharCode(c) : '.'; }).join(''); }

// Readable parameters for the common messages; '' when there is nothing to add.
function params(op, p) {
    if (!p.length) return '';
    switch (op) {
        case 0x80: return p.length >= 4 ? path(p[0], p[1]) + ' -> ' + path(p[2], p[3]) : '';
        case 0x81: case 0x82: case 0x86: case 0x9D: case 0x70: return p.length >= 2 ? path(p[0], p[1]) : '';
        case 0x84: return p.length >= 2 ? path(p[0], p[1]) + (p.length > 2 ? ', ' + (DEVICE_TYPES[p[2]] || 'type ' + hex2(p[2])) : '') : '';
        case 0x47: case 0x64: return '"' + ascii(op === 0x64 ? p.slice(1) : p) + '"';
        case 0x44: return KEYS[p[0]] || 'key ' + hex2(p[0]);
        case 0x90: return POWER[p[0]] || hex2(p[0]);
        case 0x00: return (OPCODES[p[0]] || hex2(p[0])) + ': ' + (ABORT[p[1]] || hex2(p[1] || 0));
        case 0x72: case 0x7E: return p[0] ? 'on' : 'off';
        case 0x7A: return 'volume ' + (p[0] & 0x7F) + (p[0] & 0x80 ? ', muted' : '');
        case 0x87: return p.length >= 3 ? hex2(p[0]) + hex2(p[1]) + hex2(p[2]) : '';
        case 0x9E: return ['1.1', '1.2', '1.2a', '1.3', '1.3a', '1.4', '2.0'][p[0]] || hex2(p[0]);
        default: return '';
    }
}

// One CEC frame (header first) as a log entry.
function frame(bytes) {
    var h = bytes[0], src = h >> 4, dst = h & 15;
    var e = { from: src, to: dst, hex: hexOf(bytes) };
    if (bytes.length === 1) { e.op = null; e.name = 'Poll'; e.info = ''; return e; }
    e.op = bytes[1];
    e.name = OPCODES[e.op] || 'Opcode ' + hex2(e.op);
    e.info = params(e.op, bytes.slice(2));
    return e;
}

var LINE = /^(\d\d:\d\d:\d\d\.\d{3}) (TX|RX|SEND) \d+ \[(\d+)\] ([0-9A-F:]+)\s*$/;

// A cecspy / Shard log line -> entry, or null for anything else (comments, runtime noise).
function parseLine(line) {
    var m = LINE.exec(line);
    if (!m) return null;
    var bytes = m[4].split(':').map(function (x) { return parseInt(x, 16); });
    var kind = m[2], e;
    if (kind === 'TX' || kind === 'SEND') {
        if (bytes.length < 2 || bytes[0] !== bytes.length - 1) return { time: m[1], dir: kind === 'TX' ? 'out' : 'sent', raw: m[4], name: 'Raw' };
        e = frame(bytes.slice(1));
        e.dir = kind === 'TX' ? 'out' : 'sent';
    } else if ((bytes[0] & 0xE0) === 0xE0 && (bytes[1] === 0x99 || bytes[1] === 0x9A) && bytes.length >= 4) {
        var result = bytes[1] === 0x9A ? 'not acknowledged' + (bytes[3] === 1 ? '' : ', status ' + hex2(bytes[3])) : bytes[3] === 1 ? 'acked' : 'status ' + hex2(bytes[3]);
        e = { dir: 'status', op: bytes[2], name: 'TX report', info: (OPCODES[bytes[2]] || hex2(bytes[2])) + ': ' + result, hex: hexOf(bytes.slice(1)) };
    } else if (bytes[0] >= 0x81 && bytes[0] <= 0x90 && bytes[0] - 0x80 === bytes.length - 1) {
        e = frame(bytes.slice(1));
        e.dir = 'in';
    } else {
        e = { dir: 'in', name: 'Raw', info: '', hex: m[4] };
    }
    e.time = m[1];
    e.raw = m[4];
    return e;
}

module.exports = { LA: LA, OPCODES: OPCODES, KEYS: KEYS, parseLine: parseLine, frame: frame, hexOf: hexOf };
