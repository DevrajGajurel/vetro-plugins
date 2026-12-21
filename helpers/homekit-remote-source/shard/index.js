'use strict';

const {randomBytes, randomInt, createHash} = require('crypto');
const {HAPServer, HAPStatus, TLVErrorCode} = require('hap-nodejs/dist/lib/HAPServer');
const {AccessoryInfo} = require('hap-nodejs/dist/lib/model/AccessoryInfo');
const {HAPStorage} = require('hap-nodejs/dist/lib/model/HAPStorage');
const {getResponder} = require('@homebridge/ciao');
const {keys, muteKey, powerKey, remoteKey, television, volumeKeys, volumeSelector, sourceTypes} = require('./television');
const {createMuteControl} = require('./mute-control');
const {createSonosMute} = require('./sonos-mute');

const invalidRequest = {httpCode: 400, status: HAPStatus.INVALID_VALUE_IN_REQUEST};
const unauthorized = {httpCode: 470, status: HAPStatus.INSUFFICIENT_PRIVILEGES};
const settingsTypes = new Set(['E3', 'D6', '134']);
const powerCommand = '/usr/bin/buxton2ctl get memory memory/pm/state';

function configurable(item) {
    return item.iid === 33 || settingsTypes.has(item.type);
}

function validSetting(item, value) {
    return item.type === 'E3' ? typeof value === 'string' && value.trim().length > 0 &&
        Buffer.byteLength(value, 'utf8') <= item.maxLen && !/[\x00-\x1f\x7f-\x9f]/.test(value) :
        value === 0 || value === 1;
}

function pairingIdValid(id) {
    return typeof id === 'string' && /^[a-zA-Z0-9:-]{1,64}$/.test(id);
}

module.exports = function (ctx, {listenHost = '0.0.0.0', advertise = true, accessoryName = 'Samsung TV',
    vetroPort = Number(process.env.VETRO_PORT) || 8099, receiver = createSonosMute(ctx.config.get().sonosAddress)} = {}) {
    let info, server, responder, service;
    let state = 'stopped', error = null, port = null;
    let running = false, sending = false, closing, muteTimer;
    let power = null, powerRead, powerTimer;
    const volume = {up: 0, down: 0, failed: 0};
    const writes = {mute: 0, muteFailed: 0, source: 0, sourceFailed: 0, powerOff: 0, powerFailed: 0};
    const muteSubscribers = new Set();
    const powerSubscribers = new Set();
    const mute = createMuteControl(ctx.execute, sendVetroKey, value => {
        if (running && server) server.sendEventNotifications(1, muteKey, value);
    }, receiver, async () => {
        const selection = (await vetroRequest('/dock', null, 4000)).audioOutput?.selection;
        return Number.isInteger(selection) ? selection : null;
    });

    async function vetroRequest(route, body, timeout) {
        const remote = await fetch('http://127.0.0.1:' + vetroPort + route, {
            ...(body ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)} : {}),
            signal: AbortSignal.timeout(timeout), redirect: 'error'
        });
        if (!remote.ok) throw new Error('Vetro request failed');
        return remote.json();
    }

    async function sendVetroKey(key) {
        if ((await vetroRequest('/control', {key}, 3000)).ok !== true) throw new Error('Key dispatch failed');
    }

    function readPower() {
        if (powerRead) return powerRead;
        powerRead = Promise.resolve().then(() => ctx.execute(powerCommand, 3000)).then(result => {
            const match = result?.exit_code === 0 && !result.timed_out &&
                /^\[memory\] memory\/pm\/state = Int32: ([1-5])\s*$/m.exec(result.stdout || '');
            if (!match) throw new Error('TV power state is unavailable');
            const value = Number(match[1]) <= 2 ? 1 : 0;
            if (running && value !== power) {
                power = value;
                server.sendEventNotifications(1, powerKey, value);
            }
            return value;
        }).finally(() => { powerRead = null; });
        return powerRead;
    }

    function refreshPower() {
        if (running && !sending) readPower().catch(() => {});
    }

    function powerSubscription(connection, subscribed) {
        if (subscribed) powerSubscribers.add(connection);
        else powerSubscribers.delete(connection);
        if (powerSubscribers.size && !powerTimer) {
            powerTimer = setInterval(refreshPower, 1000);
            refreshPower();
        } else if (!powerSubscribers.size && powerTimer) {
            clearInterval(powerTimer);
            powerTimer = null;
        }
    }

    async function readSource() {
        const current = (await vetroRequest('/inputs', null, 5500)).currentSourceType;
        for (const [identifier, sourceType] of sourceTypes) {
            if (sourceType === current) return identifier;
        }
        throw new Error('Current source is unavailable');
    }

    async function setSource(identifier) {
        const sourceType = sourceTypes.get(identifier);
        const result = await vetroRequest('/inputs', {sourceType}, 8500);
        if (result.ok !== true || result.sourceType !== sourceType) throw new Error('Source change was not confirmed');
        if (running && server) server.sendEventNotifications(1, 13, identifier);
    }

    function refreshMute() {
        if (running && !sending) mute.read().catch(() => {});
    }

    function muteSubscription(connection, subscribed) {
        if (subscribed) muteSubscribers.add(connection);
        else muteSubscribers.delete(connection);
        if (muteSubscribers.size && !muteTimer) {
            muteTimer = setInterval(refreshMute, 2000);
            refreshMute();
        } else if (!muteSubscribers.size && muteTimer) {
            clearInterval(muteTimer);
            muteTimer = null;
        }
    }

    function txt() {
        const hash = createHash('sha512').update(info.setupID + info.username).digest();
        return {'c#': info.getConfigVersion(), ff: 0, id: info.username, md: info.model, pv: '1.1',
            's#': 1, sf: info.paired() ? 0 : 1, ci: 31, sh: hash.subarray(0, 4).toString('base64')};
    }

    function stop() {
        running = false;
        clearInterval(muteTimer);
        muteTimer = null;
        muteSubscribers.clear();
        clearInterval(powerTimer);
        powerTimer = null;
        powerSubscribers.clear();
        if (server) {
            server.destroy();
            server = null;
        }
        if (responder) {
            closing = responder.shutdown().catch(() => {});
            responder = null;
            service = null;
        }
        port = null;
        if (state !== 'error') state = 'stopped';
        return closing;
    }

    function fail(failure) {
        error = failure.code || 'HomeKit startup or storage failed';
        state = 'error';
        stop();
    }

    function authenticated(connection) {
        return running && connection.isAuthenticated() && info.isPaired(connection.username);
    }

    function installPairingHandlers() {
        function persist(callback, initial = false) {
            try {
                info.save();
            } catch (failure) {
                fail(failure);
                return callback(initial ? failure : TLVErrorCode.UNAVAILABLE);
            }
            if (service) service.updateTxt(txt());
            return initial ? callback() : callback(0);
        }

        server.on('identify', callback => callback());
        server.on('pair', (id, publicKey, callback) => {
            if (!running || info.paired() || !pairingIdValid(id) || publicKey.length !== 32) {
                return callback(new Error('Pairing unavailable'));
            }
            info.addPairedClient(id, publicKey, 1);
            persist(callback, true);
        });
        server.on('add-pairing', (connection, id, publicKey, permission, callback) => {
            if (!authenticated(connection) || !info.hasAdminPermissions(connection.username)) {
                return callback(TLVErrorCode.AUTHENTICATION);
            }
            if (!pairingIdValid(id) || publicKey.length !== 32 || ![0, 1].includes(permission)) {
                return callback(TLVErrorCode.UNKNOWN);
            }
            const existing = info.getClientPublicKey(id);
            if (existing && (!existing.equals(publicKey) || (permission === 0 &&
                info.hasAdminPermissions(id) && info.pairedAdminClients === 1))) {
                return callback(TLVErrorCode.UNKNOWN);
            }
            if (existing) info.updatePermission(id, permission);
            else info.addPairedClient(id, publicKey, permission);
            persist(callback);
        });
        server.on('remove-pairing', (connection, id, callback) => {
            if (!authenticated(connection) || !info.hasAdminPermissions(connection.username)) {
                return callback(TLVErrorCode.AUTHENTICATION);
            }
            if (!pairingIdValid(id)) return callback(TLVErrorCode.UNKNOWN);
            info.removePairedClient(connection, id);
            persist(callback);
        });
        server.on('list-pairings', (connection, callback) => {
            if (!authenticated(connection) || !info.hasAdminPermissions(connection.username)) {
                return callback(TLVErrorCode.AUTHENTICATION);
            }
            callback(0, info.listPairings());
        });
    }

    function installAccessoryHandlers(database) {
        const characteristics = new Map(database.accessories[0].services
            .flatMap(service => service.characteristics.map(item => [item.iid, item])));
        const settings = ctx.config.get().homekitSettings || {};

        for (const item of characteristics.values()) {
            if (!configurable(item) || !validSetting(item, settings[item.iid])) continue;
            item.value = settings[item.iid];
            if (item.type === '134') characteristics.get(item.iid - 1).value = item.value;
        }

        server.on('connection-closed', connection => {
            muteSubscription(connection, false);
            powerSubscription(connection, false);
        });
        server.on('accessories', (connection, callback) => {
            if (!authenticated(connection)) return callback(unauthorized);
            const muteCharacteristic = characteristics.get(muteKey);
            const activeSource = characteristics.get(13);
            const activePower = characteristics.get(powerKey);
            Promise.all([
                mute.read().then(value => { muteCharacteristic.value = value; }, () => {}),
                readSource().then(value => { activeSource.value = value; }, () => {}),
                readPower().catch(() => {})
            ])
                .then(() => {
                    activePower.value = power;
                    callback(undefined, database);
                });
        });
        server.on('get-characteristics', (connection, request, callback) => {
            if (!authenticated(connection)) return callback(unauthorized);
            if (request.ids.length > 32) return callback(invalidRequest);
            const reads = request.ids.map(async ({aid, iid}) => {
                const item = aid === 1 && characteristics.get(iid);
                const response = {aid, iid};
                if (!item) return {...response, status: HAPStatus.RESOURCE_DOES_NOT_EXIST};
                if (!item.perms.includes('pr')) return {...response, status: HAPStatus.WRITE_ONLY_CHARACTERISTIC};
                try {
                    if (iid === powerKey) response.value = await readPower();
                    else response.value = iid === muteKey ? await mute.read() : iid === 13 ? await readSource() : item.value;
                } catch {
                    return {...response, status: HAPStatus.SERVICE_COMMUNICATION_FAILURE};
                }
                if (request.includeType) response.type = item.type;
                if (request.includePerms) response.perms = item.perms;
                if (request.includeEvent) response.ev = connection.hasEventNotifications(aid, iid);
                if (request.includeMeta) {
                    for (const key of ['format', 'minValue', 'maxValue', 'minStep', 'maxLen', 'valid-values']) {
                        if (key in item) response[key] = item[key];
                    }
                }
                return response;
            });
            Promise.all(reads).then(results => callback(undefined, {characteristics: results}), () => callback(invalidRequest));
        });
        server.on('set-characteristics', (connection, request, callback) => {
            if (!authenticated(connection)) return callback(unauthorized);
            const writes = request && request.characteristics;
            if (!Array.isArray(writes) || !writes.length || writes.length > 32 ||
                writes.some(write => !write || !Number.isInteger(write.aid) || !Number.isInteger(write.iid))) {
                return callback(invalidRequest);
            }
            const seen = new Set(writes.map(({aid, iid}) => aid + '.' + iid));
            if (seen.size !== writes.length) return callback(invalidRequest);
            Promise.all(writes.map(async ({aid, iid, ev, value, r}) => {
                const response = {aid, iid, status: HAPStatus.SUCCESS};
                const item = aid === 1 && characteristics.get(iid);
                if (!item) return {...response, status: HAPStatus.RESOURCE_DOES_NOT_EXIST};
                let confirmedPower;
                if (ev !== undefined && (typeof ev !== 'boolean' || !item.perms.includes('ev'))) {
                    return {...response, status: HAPStatus.NOTIFICATION_NOT_SUPPORTED};
                }
                if (value !== undefined) {
                    if (!item.perms.includes('pw')) return {...response, status: HAPStatus.READ_ONLY_CHARACTERISTIC};
                    if (configurable(item)) {
                        if (!validSetting(item, value)) return {...response, status: HAPStatus.INVALID_VALUE_IN_REQUEST};
                        try {
                            ctx.config.set({...ctx.config.get(), homekitSettings: {...settings, [iid]: value}});
                        } catch {
                            return {...response, status: HAPStatus.SERVICE_COMMUNICATION_FAILURE};
                        }
                        settings[iid] = value;
                        item.value = value;
                        server.sendEventNotifications(aid, iid, value, connection);
                        if (item.type === '134') {
                            const visible = characteristics.get(iid - 1);
                            visible.value = value;
                            server.sendEventNotifications(aid, visible.iid, value);
                        }
                        if (r === true) response.value = value;
                    } else {
                        if (iid === 2 && value === true) return response;
                        const isVolume = iid === volumeSelector;
                        const isMute = iid === muteKey;
                        const isSource = iid === 13;
                        const isPower = iid === powerKey;
                        if (iid !== remoteKey && !isVolume && !isMute && !isSource && !isPower) {
                            return {...response, status: HAPStatus.NOT_ALLOWED_IN_CURRENT_STATE};
                        }
                        const key = (isVolume ? volumeKeys : keys).get(value);
                        const valid = isMute ? [true, false, 0, 1].includes(value) :
                            isSource ? sourceTypes.has(value) : isPower ? value === 0 || value === 1 : Boolean(key);
                        if (!valid) {
                            return {...response, status: HAPStatus.INVALID_VALUE_IN_REQUEST};
                        }
                        if (sending) return {...response, status: HAPStatus.RESOURCE_BUSY};
                        sending = true;
                        try {
                            if (isMute) {
                                writes.mute++;
                                await mute.set(Boolean(value), () => authenticated(connection));
                            } else if (isSource) {
                                writes.source++;
                                await setSource(value);
                            } else if (isPower && value === 1) {
                                confirmedPower = await readPower();
                            } else if (isPower) {
                                writes.powerOff++;
                                await sendVetroKey('XF86PowerOff');
                            } else if (isVolume || key === 'XF86Home') {
                                await sendVetroKey(key);
                                if (isVolume) volume[value === 0 ? 'up' : 'down']++;
                            } else {
                                const result = await ctx.execute('/usr/bin/input_keyevent ' + key, 3000);
                                if (!result || result.exit_code !== 0 || result.timed_out) throw new Error('Key dispatch failed');
                            }
                        } catch {
                            if (isVolume) volume.failed++;
                            if (isMute) writes.muteFailed++;
                            if (isSource) writes.sourceFailed++;
                            if (isPower) writes.powerFailed++;
                            return {...response, status: HAPStatus.SERVICE_COMMUNICATION_FAILURE};
                        } finally {
                            sending = false;
                        }
                        if (r === true) response.value = confirmedPower ?? (isMute ? Boolean(value) : value);
                    }
                }
                if (ev === true) connection.enableEventNotifications(aid, iid);
                if (ev === false) connection.disableEventNotifications(aid, iid);
                if (iid === muteKey && ev !== undefined) muteSubscription(connection, ev);
                if (iid === powerKey && ev !== undefined) powerSubscription(connection, ev);
                if (confirmedPower !== undefined) server?.sendEventNotifications(aid, iid, confirmedPower);
                return response;
            })).then(results => callback(undefined, {characteristics: results}), () => callback(invalidRequest));
        });
        server.on('request-resource', (_request, callback) =>
            callback({httpCode: 404, status: HAPStatus.RESOURCE_DOES_NOT_EXIST}));
    }

    function start() {
        state = 'starting';
        HAPStorage.storage = () => ({
            getItem: key => ctx.config.get()[key],
            setItemSync: (key, value) => ctx.config.set({...ctx.config.get(), [key]: value})
        });
        let username = ctx.config.get().username;
        if (!username) {
            const identifier = randomBytes(6);
            identifier[0] = (identifier[0] & 0xfc) | 2;
            username = identifier.toString('hex').match(/../g).join(':').toUpperCase();
            ctx.config.set({...ctx.config.get(), username});
        }
        info = AccessoryInfo.load(username) || AccessoryInfo.create(username);
        info.pairedClients = Object.assign(Object.create(null), info.pairedClients);
        info.displayName = accessoryName;
        info.model = 'Samsung TV Remote (community Shard)';
        info.category = 31;
        if (!info.setupID) info.setupID = randomInt(36 ** 4).toString(36).toUpperCase().padStart(4, '0');
        if (!/^\d{3}-\d{2}-\d{3}$/.test(info.pincode || '')) {
            let digits;
            do {
                digits = randomInt(100000000).toString().padStart(8, '0');
            } while (/^(\d)\1{7}$/.test(digits) || ['12345678', '87654321'].includes(digits));
            info.pincode = digits.replace(/^(\d{3})(\d{2})(\d{3})$/, '$1-$2-$3');
        }
        const database = television(info);
        info.checkForCurrentConfigurationNumberIncrement(database.accessories, false);
        info.save();

        server = new HAPServer(info);
        server.httpServer.tcpServer.on('error', fail);
        installPairingHandlers();
        installAccessoryHandlers(database);
        server.on('listening', listeningPort => {
            port = listeningPort;
            running = true;
            refreshMute();
            refreshPower();
            if (!advertise) {
                state = 'listening';
                return;
            }
            try {
                responder = getResponder({disableIpv6: true});
                service = responder.createService({name: info.displayName, type: 'hap', port,
                    txt: txt(), disabledIpv6: true});
                service.advertise().then(() => {
                    if (running) state = 'advertising';
                }, failure => { if (running) fail(failure); });
            } catch (failure) {
                fail(failure);
            }
        });
        server.listen(0, listenHost);
    }

    function status() {
        return {state, port, error, name: info?.displayName, paired: Boolean(info?.paired()),
            power: power === null ? null : power === 1 ? 'on' : 'standby',
            volume: {...volume}, muted: mute.value(), audioOutput: mute.output(), writes: {...writes}};
    }

    function pairingInfo() {
        return running && !info.paired() && (state === 'advertising' || !advertise) ? info : null;
    }

    return {start, stop, status, pairingInfo};
};

module.exports.makeQr = require('./qr-image').makeQr;
