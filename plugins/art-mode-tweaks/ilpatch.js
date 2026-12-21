'use strict';
// In-place IL patches for Samsung Art App, found by member names and code shape instead of pinned offsets.
// Plain ES5 for Node 4.4. Each patch rewrites a few bytes inside one method body: the file keeps its size and layout,
// so nothing of Samsung's code is shipped, and a version whose code has another shape is refused, not guessed at.

// ---------------------------------------------------------------- PE and ECMA-335 metadata

var CODED = {
    TypeDefOrRef: [2, [0x02, 0x01, 0x1B]],
    HasConstant: [2, [0x04, 0x08, 0x17]],
    HasCustomAttribute: [5, [0x06, 0x04, 0x01, 0x02, 0x08, 0x09, 0x0A, 0x00, 0x0E, 0x17, 0x14, 0x11, 0x1A, 0x1B, 0x20, 0x23, 0x26, 0x27, 0x28, 0x2A, 0x2C, 0x2B]],
    HasFieldMarshal: [1, [0x04, 0x08]],
    HasDeclSecurity: [2, [0x02, 0x06, 0x20]],
    MemberRefParent: [3, [0x02, 0x01, 0x1A, 0x06, 0x1B]],
    HasSemantics: [1, [0x14, 0x17]],
    MethodDefOrRef: [1, [0x06, 0x0A]],
    MemberForwarded: [1, [0x04, 0x06]],
    Implementation: [2, [0x26, 0x23, 0x27]],
    CustomAttributeType: [3, [-1, -1, 0x06, 0x0A, -1]],
    ResolutionScope: [2, [0x00, 0x1A, 0x23, 0x01]],
    TypeOrMethodDef: [1, [0x02, 0x06]]
};
// Columns of each table (ECMA-335 II.22): 2 or 4 fixed bytes, s/g/b heap indexes, t<n> a table index, a coded index name.
var SCHEMA = {
    0x00: [2, 's', 'g', 'g', 'g'], 0x01: ['ResolutionScope', 's', 's'],
    0x02: [4, 's', 's', 'TypeDefOrRef', 't4', 't6'], 0x03: ['t4'], 0x04: [2, 's', 'b'], 0x05: ['t6'],
    0x06: [4, 2, 2, 's', 'b', 't8'], 0x07: ['t8'], 0x08: [2, 2, 's'], 0x09: ['t2', 'TypeDefOrRef'],
    0x0A: ['MemberRefParent', 's', 'b'], 0x0B: [2, 'HasConstant', 'b'], 0x0C: ['HasCustomAttribute', 'CustomAttributeType', 'b'],
    0x0D: ['HasFieldMarshal', 'b'], 0x0E: [2, 'HasDeclSecurity', 'b'], 0x0F: [2, 4, 't2'], 0x10: [4, 't4'], 0x11: ['b'],
    0x12: ['t2', 't20'], 0x13: ['t20'], 0x14: [2, 's', 'TypeDefOrRef'], 0x15: ['t2', 't23'], 0x16: ['t23'], 0x17: [2, 's', 'b'],
    0x18: [2, 't6', 'HasSemantics'], 0x19: ['t2', 'MethodDefOrRef', 'MethodDefOrRef'], 0x1A: ['s'], 0x1B: ['b'],
    0x1C: [2, 'MemberForwarded', 's', 't26'], 0x1D: [4, 't4'], 0x1E: [4, 4], 0x1F: [4],
    0x20: [4, 2, 2, 2, 2, 4, 'b', 's', 's'], 0x21: [4], 0x22: [4, 4, 4], 0x23: [2, 2, 2, 2, 4, 'b', 's', 's', 'b'],
    0x24: [4, 't35'], 0x25: [4, 4, 4, 't35'], 0x26: [4, 's', 'b'], 0x27: [4, 4, 's', 's', 'Implementation'],
    0x28: [4, 4, 's', 'Implementation'], 0x29: ['t2', 't2'], 0x2A: [2, 2, 'TypeOrMethodDef', 's'], 0x2B: ['MethodDefOrRef', 'b'],
    0x2C: ['t42', 'TypeDefOrRef']
};

function fail(message) { throw new Error(message); }

// A copy of a buffer: Buffer.alloc on current Node, new Buffer on Node 4.4, which has no Buffer.alloc.
function clone(buffer) {
    var out = Buffer.alloc ? Buffer.alloc(buffer.length) : new Buffer(buffer.length);
    buffer.copy(out);
    return out;
}

function Assembly(buffer) {
    var b = buffer;
    this.buffer = b;
    if (b.length < 0x100 || b.readUInt16LE(0) !== 0x5A4D) fail('not a PE file');
    var pe = b.readUInt32LE(0x3C);
    if (b.readUInt32LE(pe) !== 0x4550) fail('not a PE file');
    var sections = b.readUInt16LE(pe + 6), optional = pe + 24, magic = b.readUInt16LE(optional);
    var directories = optional + (magic === 0x20B ? 112 : 96);
    var first = optional + b.readUInt16LE(pe + 20);
    this.sections = [];
    for (var i = 0; i < sections; i++) {
        var s = first + i * 40;
        this.sections.push({ va: b.readUInt32LE(s + 12), size: Math.max(b.readUInt32LE(s + 8), b.readUInt32LE(s + 16)), raw: b.readUInt32LE(s + 20) });
    }
    var cli = this.offset(b.readUInt32LE(directories + 14 * 8));
    this.cliFlags = b.readUInt32LE(cli + 16);
    if (!(this.cliFlags & 1)) fail('not an IL-only assembly');
    if (b.readUInt32LE(cli + 64)) fail('ReadyToRun assembly: its native code would ignore an IL patch');
    var md = this.offset(b.readUInt32LE(cli + 8));
    if (b.readUInt32LE(md) !== 0x424A5342) fail('bad metadata signature');
    var streamsAt = md + 16 + b.readUInt32LE(md + 12), count = b.readUInt16LE(streamsAt + 2), p = streamsAt + 4;
    this.streams = {};
    for (var k = 0; k < count; k++) {
        var off = b.readUInt32LE(p), size = b.readUInt32LE(p + 4), name = '';
        p += 8;
        while (b[p]) name += String.fromCharCode(b[p++]);
        p = (p + 4) & ~3;
        this.streams[name] = { offset: md + off, size: size };
    }
    if (!this.streams['#~']) fail('no compressed metadata tables');
    this.readTables();
}

Assembly.prototype.offset = function (rva) {
    for (var i = 0; i < this.sections.length; i++) {
        var s = this.sections[i];
        if (rva >= s.va && rva < s.va + s.size) return rva - s.va + s.raw;
    }
    fail('RVA 0x' + rva.toString(16) + ' is outside every section');
};

Assembly.prototype.readTables = function () {
    var b = this.buffer, t = this.streams['#~'].offset, heaps = b[t + 6];
    var lo = b.readUInt32LE(t + 8), hi = b.readUInt32LE(t + 12), p = t + 24, rows = {}, id;
    for (id = 0; id < 64; id++) {
        var present = id < 32 ? (lo >>> id) & 1 : (hi >>> (id - 32)) & 1;
        if (present) { rows[id] = b.readUInt32LE(p); p += 4; }
    }
    if (heaps & 0x40) p += 4;
    var sizes = { s: heaps & 1 ? 4 : 2, g: heaps & 2 ? 4 : 2, b: heaps & 4 ? 4 : 2 };
    function columnSize(type) {
        if (typeof type === 'number') return type;
        if (sizes[type]) return sizes[type];
        if (type.charAt(0) === 't' && /^t\d+$/.test(type)) return (rows[+type.slice(1)] || 0) < 0x10000 ? 2 : 4;
        var coded = CODED[type], max = 0;
        coded[1].forEach(function (table) { if (table >= 0) max = Math.max(max, rows[table] || 0); });
        return max < (1 << (16 - coded[0])) ? 2 : 4;
    }
    this.rows = rows;
    this.tables = {};
    for (id = 0; id < 64; id++) {
        if (!rows[id]) continue;
        if (!SCHEMA[id]) fail('unknown metadata table 0x' + id.toString(16));
        var columns = SCHEMA[id].map(function (type) { return { type: type, size: columnSize(type) }; });
        var width = columns.reduce(function (sum, c) { return sum + c.size; }, 0);
        this.tables[id] = { offset: p, width: width, columns: columns, count: rows[id] };
        p += width * rows[id];
    }
};

// One row as an array of numbers; rid counts from 1.
Assembly.prototype.row = function (table, rid) {
    var t = this.tables[table];
    if (!t || rid < 1 || rid > t.count) fail('no row ' + rid + ' in table 0x' + table.toString(16));
    var b = this.buffer, p = t.offset + (rid - 1) * t.width;
    return t.columns.map(function (c) {
        var v = c.size === 2 ? b.readUInt16LE(p) : b.readUInt32LE(p);
        p += c.size;
        return v;
    });
};

Assembly.prototype.string = function (index) {
    var b = this.buffer, p = this.streams['#Strings'].offset + index, end = p;
    while (b[end]) end++;
    return b.toString('utf8', p, end);
};

Assembly.prototype.decodeCoded = function (name, value) {
    var coded = CODED[name], bits = coded[0];
    return { table: coded[1][value & ((1 << bits) - 1)], rid: value >>> bits };
};

Assembly.prototype.typeName = function (table, rid) {
    if (table === 0x01 || table === 0x02) {
        var r = this.row(table, rid), ns = this.string(r[2]), name = this.string(r[1]);
        return ns ? ns + '.' + name : name;
    }
    return null;   // TypeSpec, ModuleRef...: not matched by name
};

// The TypeDef that owns each MethodDef, from the MethodList ranges.
Assembly.prototype.methodOwners = function () {
    if (this.owners) return this.owners;
    var owners = [], types = this.rows[0x02] || 0, methods = this.rows[0x06] || 0;
    for (var rid = 1; rid <= types; rid++) {
        var start = this.row(0x02, rid)[5], end = rid < types ? this.row(0x02, rid + 1)[5] : methods + 1;
        for (var m = start; m < end; m++) owners[m] = rid;
    }
    this.owners = owners;
    return owners;
};

// 'Type::member' for a method, field or member reference token; null when it cannot be named.
Assembly.prototype.memberName = function (token) {
    var table = token >>> 24, rid = token & 0xFFFFFF, r;
    if (table === 0x06) return this.typeName(0x02, this.methodOwners()[rid]) + '::' + this.string(this.row(0x06, rid)[3]);
    if (table === 0x0A) {
        r = this.row(0x0A, rid);
        var parent = this.decodeCoded('MemberRefParent', r[0]), owner = this.typeName(parent.table, parent.rid);
        return owner === null ? null : owner + '::' + this.string(r[1]);
    }
    if (table === 0x04) {
        var types = this.rows[0x02] || 0, fields = this.rows[0x04] || 0;
        for (var t = 1; t <= types; t++) {
            var start = this.row(0x02, t)[4], end = t < types ? this.row(0x02, t + 1)[4] : fields + 1;
            if (rid >= start && rid < end) return this.typeName(0x02, t) + '::' + this.string(this.row(0x04, rid)[1]);
        }
    }
    return null;
};

// Token of a member reference or method definition by type and member name, the type matched on its last segment.
Assembly.prototype.findMember = function (typeName, memberName) {
    var found = [], self = this;
    [0x0A, 0x06].forEach(function (table) {
        for (var rid = 1; rid <= (self.rows[table] || 0); rid++) {
            var token = (table << 24) | rid, name = self.memberName(token);
            if (name && sameMember(name, typeName, memberName)) found.push(token >>> 0);
        }
    });
    if (found.length !== 1) fail(typeName + '::' + memberName + ' found ' + found.length + ' times');
    return found[0];
};

function sameMember(fullName, typeName, memberName) {
    var at = fullName.lastIndexOf('::'), type = fullName.slice(0, at), member = fullName.slice(at + 2);
    var last = type.slice(type.lastIndexOf('.') + 1);
    return member === memberName && (type === typeName || last === typeName);
}

Assembly.prototype.findMethod = function (typeName, methodName) {
    var found = [], owners = this.methodOwners();
    for (var rid = 1; rid <= (this.rows[0x06] || 0); rid++) {
        var r = this.row(0x06, rid);
        if (this.string(r[3]) !== methodName) continue;
        var type = this.typeName(0x02, owners[rid]);
        if (type === typeName || type.slice(type.lastIndexOf('.') + 1) === typeName) found.push(rid);
    }
    if (found.length !== 1) fail(typeName + '::' + methodName + ' found ' + found.length + ' times');
    return this.methodBody(found[0]);
};

// ---------------------------------------------------------------- method bodies and IL

Assembly.prototype.methodBody = function (rid) {
    var b = this.buffer, rva = this.row(0x06, rid)[0];
    if (!rva) fail('method has no body');
    var at = this.offset(rva), first = b[at], body = { rid: rid, header: at, clauses: [] };
    if ((first & 3) === 2) {
        body.code = at + 1; body.size = first >> 2; body.maxStack = 8; body.fat = false;
    } else if ((first & 3) === 3) {
        var flags = b.readUInt16LE(at);
        body.code = at + ((flags >> 12) & 0xF) * 4; body.size = b.readUInt32LE(at + 4); body.maxStack = b.readUInt16LE(at + 2); body.fat = true;
        if (flags & 8) body.clauses = this.clauses((body.code + body.size + 3) & ~3);
    } else fail('bad method header');
    body.instructions = decode(b, body.code, body.size);
    return body;
};

Assembly.prototype.clauses = function (p) {
    var b = this.buffer, clauses = [], more = true;
    while (more) {
        var kind = b[p], fat = kind & 0x40, size, n, i;
        more = !!(kind & 0x80);
        if (fat) {
            size = b.readUInt32LE(p) >>> 8; n = Math.floor((size - 4) / 24);
            for (i = 0; i < n; i++) {
                var c = p + 4 + i * 24;
                clauses.push({ tryStart: b.readUInt32LE(c + 4), tryEnd: b.readUInt32LE(c + 4) + b.readUInt32LE(c + 8),
                    handlerStart: b.readUInt32LE(c + 12), handlerEnd: b.readUInt32LE(c + 12) + b.readUInt32LE(c + 16) });
            }
        } else {
            size = b[p + 1]; n = Math.floor((size - 4) / 12);
            for (i = 0; i < n; i++) {
                var d = p + 4 + i * 12;
                clauses.push({ tryStart: b.readUInt16LE(d + 2), tryEnd: b.readUInt16LE(d + 2) + b[d + 4],
                    handlerStart: b.readUInt16LE(d + 5), handlerEnd: b.readUInt16LE(d + 5) + b[d + 7] });
            }
        }
        p += size;
    }
    return clauses;
};

// Operand size of each opcode; undefined opcodes are refused.
var OPERAND = {};
(function () {
    function set(from, to, size) { for (var op = from; op <= to; op++) OPERAND[op] = size; }
    set(0x00, 0x0D, 0); set(0x0E, 0x13, 1); set(0x14, 0x1E, 0); OPERAND[0x1F] = 1; OPERAND[0x20] = 4; OPERAND[0x21] = 8;
    OPERAND[0x22] = 4; OPERAND[0x23] = 8; OPERAND[0x25] = 0; OPERAND[0x26] = 0; set(0x27, 0x29, 4); OPERAND[0x2A] = 0;
    set(0x2B, 0x37, 1); set(0x38, 0x44, 4); OPERAND[0x45] = 'switch'; set(0x46, 0x6E, 0); set(0x6F, 0x75, 4); OPERAND[0x76] = 0;
    OPERAND[0x79] = 4; OPERAND[0x7A] = 0; set(0x7B, 0x81, 4); set(0x82, 0x8B, 0); set(0x8C, 0x8D, 4); OPERAND[0x8E] = 0;
    OPERAND[0x8F] = 4; set(0x90, 0xA2, 0); set(0xA3, 0xA5, 4); set(0xB3, 0xBA, 0); OPERAND[0xC2] = 4; OPERAND[0xC3] = 0;
    OPERAND[0xC6] = 4; OPERAND[0xD0] = 4; set(0xD1, 0xDC, 0); OPERAND[0xDD] = 4; OPERAND[0xDE] = 1; set(0xDF, 0xE0, 0);
    var two = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 4, 7: 4, 9: 2, 10: 2, 11: 2, 12: 2, 13: 2, 14: 2, 15: 0, 17: 0, 18: 1,
        19: 0, 20: 0, 21: 4, 22: 4, 23: 0, 24: 0, 25: 1, 26: 0, 28: 4, 29: 0, 30: 0 };
    Object.keys(two).forEach(function (k) { OPERAND[0xFE00 | +k] = two[k]; });
}());

var OP = {
    nop: 0x00, ldarg0: 0x02, ldfld: 0x7B, ldcI4_0: 0x16, ldcI4_1: 0x17, ldcI4s: 0x1F, ldcI4: 0x20, dup: 0x25, pop: 0x26, call: 0x28,
    callvirt: 0x6F, ldsfld: 0x7E, brS: 0x2B, brtrueS: 0x2D, bltUnS: 0x37, shrUn: 0x64, and: 0x5F
};

// [{ at, op, size, operand, targets }] with offsets relative to the start of the code.
function decode(b, start, size) {
    var list = [], p = 0;
    while (p < size) {
        var at = p, op = b[start + p++];
        if (op === 0xFE) op = 0xFE00 | b[start + p++];
        var kind = OPERAND[op];
        if (kind === undefined) fail('unknown opcode 0x' + op.toString(16) + ' at IL_' + hex(at));
        var ins = { at: at, op: op, operand: null, targets: null };
        if (kind === 'switch') {
            var n = b.readUInt32LE(start + p), base = p + 4 + 4 * n;
            ins.targets = [];
            for (var i = 0; i < n; i++) ins.targets.push(base + b.readInt32LE(start + p + 4 + 4 * i));
            p = base;
        } else {
            if (kind === 1) ins.operand = (op >= 0x2B && op <= 0x37) || op === 0xDE ? b.readInt8(start + p) : b[start + p];
            else if (kind === 2) ins.operand = b.readUInt16LE(start + p);
            else if (kind === 4) ins.operand = b.readInt32LE(start + p);
            p += kind;
            if ((op >= 0x2B && op <= 0x37) || op === 0xDE || (op >= 0x38 && op <= 0x44) || op === 0xDD) ins.targets = [p + ins.operand];
        }
        ins.size = p - at;
        if (p > size) fail('instruction past the end of the method at IL_' + hex(at));
        list.push(ins);
    }
    return list;
}

function hex(n) { return ('000' + n.toString(16).toUpperCase()).slice(-4); }

function isLdcI4(ins) { return (ins.op >= 0x15 && ins.op <= 0x1E) || ins.op === OP.ldcI4s || ins.op === OP.ldcI4; }
function ldcValue(ins) { return ins.op <= 0x1E ? ins.op - 0x16 : ins.operand; }
function isStloc(ins) { return (ins.op >= 0x0A && ins.op <= 0x0D) || ins.op === 0x13 || ins.op === 0xFE0E; }
function isLdloc(ins) { return (ins.op >= 0x06 && ins.op <= 0x09) || ins.op === 0x11 || ins.op === 0xFE0C; }
function localIndex(ins) { return ins.op <= 0x0D ? (ins.op >= 0x0A ? ins.op - 0x0A : ins.op - 0x06) : ins.operand; }

function calls(asm, ins, op, typeName, memberName) {
    if (ins.op !== op) return false;
    var name = asm.memberName(ins.operand >>> 0);
    return !!name && sameMember(name, typeName, memberName);
}

// No branch from outside [from, to) may land strictly inside it.
function checkIncoming(body, from, to) {
    body.instructions.forEach(function (ins) {
        if (!ins.targets || (ins.at >= from && ins.at < to)) return;
        ins.targets.forEach(function (target) {
            if (target > from && target < to) fail('a branch at IL_' + hex(ins.at) + ' lands inside the patched range');
        });
    });
}

// A patched range must not cross the edge of a try block or a handler.
function checkClauses(body, from, to) {
    body.clauses.forEach(function (c) {
        [c.tryStart, c.tryEnd, c.handlerStart, c.handlerEnd].forEach(function (edge) {
            if (edge > from && edge < to) fail('the patched range crosses an exception clause');
        });
    });
}

function verify(buffer, body, label) {
    var list = decode(buffer, body.code, body.size), starts = {};
    list.forEach(function (ins) { starts[ins.at] = true; });
    list.forEach(function (ins) {
        (ins.targets || []).forEach(function (target) {
            if (!starts[target]) fail(label + ': branch at IL_' + hex(ins.at) + ' does not land on an instruction');
        });
    });
}

// ---------------------------------------------------------------- the two patches

// ArtDataManagement.dll, DBControl::CreateContentObject:
//     title = artistInfo.ArtworkTitle;
//     if (type == 2 || type == 3 || ...) title = GetStrDateTime(basicInfo.ImagePhotoDate, ...);
// becomes a br.s over the if, padded with nop. The content types of that test are Samsung's own list of photo types,
// which the card patch reuses.
function photoTypes(asm) {
    return datePatchSite(asm).types;
}

function datePatchSite(asm) {
    var body = asm.findMethod('DBControl', 'CreateContentObject'), list = body.instructions, sites = [];
    for (var i = 0; i + 2 < list.length; i++) {
        if (!calls(asm, list[i + 1], OP.callvirt, 'ContentArtistInfo', 'get_ArtworkTitle') || !isStloc(list[i + 2])) continue;
        var title = localIndex(list[i + 2]), start = list[i + 3], j = i + 3, types = [], typeLocal = null, end = null;
        // The test: ldloc type; ldc.i4 n; beq.s/bne.un.s ... repeated.
        while (j + 2 < list.length && isLdloc(list[j]) && isLdcI4(list[j + 1]) && list[j + 2].targets) {
            if (typeLocal === null) typeLocal = localIndex(list[j]);
            if (localIndex(list[j]) !== typeLocal) fail('date test reads two locals');
            types.push(ldcValue(list[j + 1]));
            if (list[j + 2].op === 0x33 || list[j + 2].op === 0x40) { end = list[j + 2].targets[0]; j += 3; break; }   // bne.un: else branch
            j += 3;
        }
        if (end === null || !types.length) continue;
        // The assignment: ... callvirt ContentBasicInfo::get_ImagePhotoDate ... stloc title, ending where the else branch lands.
        var k = j, sawDate = false;
        while (k < list.length && list[k].at < end) {
            if (calls(asm, list[k], OP.callvirt, 'ContentBasicInfo', 'get_ImagePhotoDate')) sawDate = true;
            if (list[k].targets) break;
            k++;
        }
        if (!sawDate || list[k].at !== end || !isStloc(list[k - 1]) || localIndex(list[k - 1]) !== title) continue;
        sites.push({ body: body, from: start.at, to: end, types: types });
    }
    if (sites.length !== 1) fail('photo date assignment found ' + sites.length + ' times in CreateContentObject');
    var site = sites[0];
    if (site.to - site.from - 2 > 127) fail('photo date test too long for a short branch');
    checkIncoming(body, site.from, site.to);
    checkClauses(body, site.from, site.to);
    return site;
}

function patchDate(buffer) {
    var out = clone(buffer);
    var asm = new Assembly(out), site = datePatchSite(asm), at = site.body.code + site.from;
    out[at] = OP.brS;
    out[at + 1] = site.to - site.from - 2;
    out.fill(OP.nop, at + 2, site.body.code + site.to);
    verify(out, site.body, 'date patch');
    return out;
}

// ArtApp.dll, InfoCardWithGuideView::ShowAnimation:
//     ArtLog.I(...);  PrepareAppearAnimaiton();      (both card layouts at opacity 0)
//     showAnimation: fade both layouts to opacity 1, Play();  ArtLog.I(...);
// The first log call is dropped, and its bytes hold a photo test after PrepareAppearAnimaiton:
//     PrepareAppearAnimaiton();
//     if ((mask >> content.ContentType & 1) != 0 when ContentType < 32) goto after Play;
// The card view is still created, shown, timed out and destroyed as Samsung wrote it, only left transparent:
// Art Mode needs that view to appear on the first power press after a cold start.
function cardPatchSite(asm) {
    var body = asm.findMethod('InfoCardWithGuideView', 'ShowAnimation'), list = body.instructions;
    if (list.some(function (ins) { return ins.targets; })) fail('ShowAnimation has branches, unexpected');
    var prepare = -1, play = -1;
    list.forEach(function (ins, i) {
        if (calls(asm, ins, OP.call, 'InfoCardWithGuideView', 'PrepareAppearAnimaiton')) prepare = prepare < 0 ? i : fail('PrepareAppearAnimaiton called twice');
        if (calls(asm, ins, OP.callvirt, 'Animation', 'Play')) play = play < 0 ? i : fail('Animation::Play called twice');
    });
    if (prepare < 1 || list[prepare - 1].op !== OP.ldarg0) fail('PrepareAppearAnimaiton not found as this.PrepareAppearAnimaiton()');
    if (play < prepare || play + 1 >= list.length) fail('Animation::Play not found after PrepareAppearAnimaiton');
    // Before them, only the log statement: ldsfld ArtLog::I, strings, ldc.i4, callvirt Log::Invoke.
    if (!(list[0].op === OP.ldsfld && sameMember(asm.memberName(list[0].operand >>> 0) || '', 'ArtLog', 'I'))) fail('ShowAnimation does not start with a log statement');
    for (var i = 1; i < prepare - 1; i++) {
        var ins = list[i];
        if (ins.op === 0x72 || isLdcI4(ins)) continue;
        if (i === prepare - 2 && ins.op === OP.callvirt && /::Invoke$/.test(asm.memberName(ins.operand >>> 0) || '')) continue;
        fail('unexpected instruction in the log statement at IL_' + hex(ins.at));
    }
    return { body: body, prepare: [list[prepare - 1], list[prepare]], room: list[prepare].at + list[prepare].size,
        skip: list[play + 1].at, content: contentField(asm), getContentType: asm.findMember('Content', 'get_ContentType') };
}

// The view's content field, set by ThrowIfViewInfoIsInvalid from ViewInfo.ContentInfo, which throws when it is null:
// so ShowAnimation, which runs after it, always finds a content.
function contentField(asm) {
    var list = asm.findMethod('InfoCardWithGuideView', 'ThrowIfViewInfoIsInvalid').instructions, field = null, throws = false;
    list.forEach(function (ins, i) {
        if (ins.op === 0x7A) throws = true;
        if (ins.op === 0x7D && i > 0 && calls(asm, list[i - 1], OP.callvirt, 'ViewInfo', 'get_ContentInfo') &&
            sameMember(asm.memberName(ins.operand >>> 0) || '', 'InfoCardWithGuideView', 'content')) field = ins.operand >>> 0;
    });
    if (field === null || !throws) fail('InfoCardWithGuideView content field not found as expected');
    return field;
}

function patchCard(buffer, types) {
    if (!types || !types.length) fail('no photo content types');
    var mask = 0;
    types.forEach(function (t) {
        // Not 0: a type of 32 or more is tested as type 0 below, and must come out as no photo.
        if (t < 1 || t > 30) fail('photo content type ' + t + ' does not fit the mask');
        mask |= 1 << t;
    });
    var out = clone(buffer);
    var asm = new Assembly(out), site = cardPatchSite(asm), body = site.body, code = [], labels = {}, fixups = [];
    function bytes() { for (var i = 0; i < arguments.length; i++) code.push(arguments[i] & 0xFF); }
    function token(op, value) { bytes(op, value, value >>> 8, value >>> 16, value >>> 24); }
    function copy(ins) { for (var i = 0; i < ins.size; i++) code.push(out[body.code + ins.at + i]); }
    function branch(op, label) { bytes(op, 0); fixups.push({ at: code.length - 1, label: label }); }

    copy(site.prepare[0]); copy(site.prepare[1]);                   // this.PrepareAppearAnimaiton(): opacity 0
    token(OP.ldcI4, mask);                                          // mask
    bytes(OP.ldarg0); token(OP.ldfld, site.content);                // mask, content
    token(OP.callvirt, site.getContentType);                        // mask, type
    bytes(OP.dup, OP.ldcI4s, 32); branch(OP.bltUnS, 'shift');       // mask, type
    bytes(OP.pop, OP.ldcI4_0);                                      // mask, 0 (out of range: bit 0, never a photo)
    labels.shift = code.length;
    bytes(OP.shrUn, OP.ldcI4_1, OP.and);                            // mask >> type & 1
    branch(OP.brtrueS, 'skip');                                     // photo: no fade in, the card stays transparent
    if (code.length > site.room) fail('not enough room for the photo test (' + code.length + ' > ' + site.room + ')');
    while (code.length < site.room) code.push(OP.nop);             // falls through to the fade in
    labels.skip = site.skip;
    fixups.forEach(function (f) {
        var delta = labels[f.label] - (f.at + 1);
        if (delta < -128 || delta > 127) fail('branch to ' + f.label + ' out of short range');
        code[f.at] = delta & 0xFF;
    });
    for (var i = 0; i < code.length; i++) out[body.code + i] = code[i];
    if (body.maxStack < 4) {                                        // mask, type, type, 32
        if (!body.fat) fail('tiny method header: max stack 8 is enough, unexpected');
        out.writeUInt16LE(4, body.header + 2);
    }
    verify(out, body, 'card patch');
    return out;
}

// ---------------------------------------------------------------- the slideshow patch

// The int32 value of an enum member, from the Constant table.
function enumValue(asm, typeName, memberName) {
    var types = asm.rows[0x02] || 0, fields = asm.rows[0x04] || 0, found = [];
    for (var t = 1; t <= types; t++) {
        var name = asm.typeName(0x02, t);
        if (name !== typeName && name.slice(name.lastIndexOf('.') + 1) !== typeName) continue;
        var start = asm.row(0x02, t)[4], end = t < types ? asm.row(0x02, t + 1)[4] : fields + 1;
        for (var f = start; f < end; f++) if (asm.string(asm.row(0x04, f)[1]) === memberName) found.push(f);
    }
    if (found.length !== 1) fail(typeName + '.' + memberName + ' found ' + found.length + ' times');
    for (var c = 1; c <= (asm.rows[0x0B] || 0); c++) {
        var r = asm.row(0x0B, c), parent = asm.decodeCoded('HasConstant', r[1]);
        if (parent.table !== 0x04 || parent.rid !== found[0]) continue;
        var p = asm.streams['#Blob'].offset + r[2];
        if ((r[0] & 0xFF) !== 0x08 || asm.buffer[p] !== 4) fail(typeName + '.' + memberName + ' is not an int32 constant');
        return asm.buffer.readInt32LE(p + 1);
    }
    fail(typeName + '.' + memberName + ' has no value');
}

// The RequestFullScreenType values the slideshow patch reads and writes, from ArtDataManagement.dll.
function requestTypes(asm) {
    return { full: enumValue(asm, 'RequestFullScreenType', 'Full'), slideShow: enumValue(asm, 'RequestFullScreenType', 'SlideShow') };
}

// ArtApp.dll, ContentControl::NavigateContentList (Left/Right in Art Mode):
//     request = launchedFullScreenInfo.Clone();
//     request.Type = Full;  request.Requester = navigate;  request.Content = next;
//     ArtLog.E(string.Format("Navigate content: ...", ...));
// A Full request is saved as a single photo, which ends the slideshow. The log call is dropped, and its bytes hold:
//     if (request.Type != SlideShow) request.Type = Full;
//     request.Requester = navigate;  request.Content = next;
// so a step during a slideshow is saved as a slideshow step, with its timer started again, and any other stays Full.
function slideshowPatchSite(asm, values) {
    var body = asm.findMethod('ContentControl', 'NavigateContentList'), list = body.instructions, sites = [];
    for (var i = 0; i + 9 < list.length; i++) {
        if (!isLdloc(list[i]) || !isLdcI4(list[i + 1]) || ldcValue(list[i + 1]) !== values.full ||
            !calls(asm, list[i + 2], OP.callvirt, 'RequestFullScreen', 'set_Type')) continue;
        var request = localIndex(list[i]);
        if (!(isLdloc(list[i + 3]) && localIndex(list[i + 3]) === request && isLdcI4(list[i + 4]) &&
              calls(asm, list[i + 5], OP.callvirt, 'RequestFullScreen', 'set_Requester') &&
              isLdloc(list[i + 6]) && localIndex(list[i + 6]) === request && isLdloc(list[i + 7]) &&
              calls(asm, list[i + 8], OP.callvirt, 'RequestFullScreen', 'set_Content'))) fail('NavigateContentList: unexpected code after set_Type');
        // The log statement: ldsfld ArtLog::E, then only loads, boxing, getters and string.Format, up to Log::Invoke.
        if (!(list[i + 9].op === OP.ldsfld && sameMember(asm.memberName(list[i + 9].operand >>> 0) || '', 'ArtLog', 'E'))) fail('NavigateContentList: no log after the request');
        var j = i + 10;
        for (; j < list.length; j++) {
            var ins = list[j], name = (ins.op === OP.call || ins.op === OP.callvirt || ins.op === OP.ldsfld) ? asm.memberName(ins.operand >>> 0) || '' : '';
            if (ins.op === OP.callvirt && /::Invoke$/.test(name)) break;
            if (ins.op === 0x72 || isLdcI4(ins) || isLdloc(ins) || (ins.op >= 0x02 && ins.op <= 0x05) || ins.op === 0x0E || ins.op === 0x8C) continue;
            if (ins.op === OP.ldsfld || (ins.op === OP.callvirt && /::get_\w+$/.test(name)) || (ins.op === OP.call && /^System\.String::Format$/.test(name))) continue;
            fail('NavigateContentList: unexpected instruction in the log statement at IL_' + hex(ins.at));
        }
        if (j === list.length) fail('NavigateContentList: log statement has no end');
        sites.push({ body: body, from: list[i].at, to: list[j].at + list[j].size, setType: list.slice(i, i + 3), rest: list.slice(i + 3, i + 9) });
    }
    if (sites.length !== 1) fail('navigation request found ' + sites.length + ' times in NavigateContentList');
    checkIncoming(body, sites[0].from, sites[0].to);
    checkClauses(body, sites[0].from, sites[0].to);
    return sites[0];
}

function patchSlideshow(buffer, values) {
    if (!values || !isFinite(values.full) || !isFinite(values.slideShow) || values.full === values.slideShow) fail('no request types');
    var out = clone(buffer);
    var asm = new Assembly(out), site = slideshowPatchSite(asm, values), body = site.body, code = [], labels = {}, fixups = [];
    var getType = asm.findMember('RequestFullScreen', 'get_Type');
    function bytes() { for (var i = 0; i < arguments.length; i++) code.push(arguments[i] & 0xFF); }
    function token(op, value) { bytes(op, value, value >>> 8, value >>> 16, value >>> 24); }
    function copy(ins) { for (var i = 0; i < ins.size; i++) code.push(out[body.code + ins.at + i]); }
    function branch(op, label) { bytes(op, 0); fixups.push({ at: code.length - 1, label: label }); }

    copy(site.setType[0]); bytes(OP.dup); token(OP.callvirt, getType);  // request, type
    token(OP.ldcI4, values.slideShow); branch(0x2E, 'keep');           // beq.s: request
    copy(site.setType[1]); copy(site.setType[2]);                       // request.Type = Full
    branch(OP.brS, 'rest');
    labels.keep = code.length;
    bytes(OP.pop);                                                      // a slideshow stays a slideshow
    labels.rest = code.length;
    site.rest.forEach(copy);                                            // Requester = navigate, Content = next
    var room = site.to - site.from;
    if (code.length > room) fail('not enough room for the slideshow test (' + code.length + ' > ' + room + ')');
    while (code.length < room) code.push(OP.nop);
    fixups.forEach(function (f) { code[f.at] = (labels[f.label] - (f.at + 1)) & 0xFF; });
    for (var i = 0; i < code.length; i++) out[body.code + site.from + i] = code[i];
    if (body.maxStack < 3) {                                            // request, type, SlideShow
        if (!body.fat) fail('tiny method header: max stack 8 is enough, unexpected');
        out.writeUInt16LE(3, body.header + 2);
    }
    verify(out, body, 'slideshow patch');
    return out;
}

module.exports = { Assembly: Assembly, photoTypes: photoTypes, patchDate: patchDate, patchCard: patchCard,
    requestTypes: requestTypes, patchSlideshow: patchSlideshow };
