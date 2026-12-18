'use strict';

const {author, version} = require('../../../plugins/homekit-tv-remote/manifest.json');

const keys = new Map([
    [0, 'XF86AudioRewind'], [1, 'XF86AudioForward'],
    [2, 'XF86AudioNext'], [3, 'XF86AudioPrev'],
    [4, 'Up'], [5, 'Down'], [6, 'Left'], [7, 'Right'],
    [8, 'Return'], [9, 'XF86Back'], [10, 'XF86Exit'],
    [11, 'XF86PlayBack'], [15, 'XF86Home']
]);
const remoteKey = 16;
const muteKey = 32;
const powerKey = 12;
const volumeSelector = 35;
const volumeKeys = new Map([[0, 'XF86AudioRaiseVolume'], [1, 'XF86AudioLowerVolume']]);
const sourceTypes = new Map([[1, 0], [2, 13], [3, 14], [4, 15], [5, 16]]);

function characteristic(iid, type, format, perms, value, props = {}) {
    return {iid, type, format, perms: perms.split(' '), ...(value === undefined ? {} : {value}), ...props};
}

function television(info) {
    const name = info.displayName;
    const string = (iid, type, value, perms = 'pr') =>
        characteristic(iid, type, 'string', perms, value, {maxLen: 64});
    const sources = Array.from(sourceTypes, ([identifier, sourceType]) => {
        const slot = identifier === 1 ? 20 : 20 + identifier * 10;
        const label = sourceType === 0 ? 'TV' : 'HDMI ' + (sourceType - 12);
        return {iid: slot, type: 'D9', characteristics: [
            string(slot + 1, '23', label),
            string(slot + 2, 'E3', label, 'pr pw ev'),
            characteristic(slot + 3, 'E6', 'uint32', 'pr', identifier),
            characteristic(slot + 4, 'DB', 'uint8', 'pr ev', sourceType === 0 ? 2 : 3),
            characteristic(slot + 5, 'D6', 'uint8', 'pr pw ev', 1, {'valid-values': [0, 1]}),
            characteristic(slot + 6, '135', 'uint8', 'pr ev', 0, {'valid-values': [0, 1]}),
            characteristic(slot + 7, '134', 'uint8', 'pr pw ev', 0, {'valid-values': [0, 1]})
        ]};
    });
    return {accessories: [{aid: 1, services: [
        {iid: 1, type: '3E', characteristics: [
            characteristic(2, '14', 'bool', 'pw'),
            string(3, '20', author),
            string(4, '21', info.model),
            string(5, '23', name),
            string(6, '30', info.username),
            string(7, '52', version)
        ]},
        {iid: 10, type: 'D8', primary: true, linked: [...sources.map(source => source.iid), 30], characteristics: [
            string(11, '23', name),
            characteristic(powerKey, 'B0', 'uint8', 'pr pw ev', null, {minValue: 0, maxValue: 1, minStep: 1}),
            characteristic(13, 'E7', 'uint32', 'pr pw ev', 1),
            string(14, 'E3', name, 'pr pw ev'),
            characteristic(15, 'E8', 'uint8', 'pr ev', 0),
            characteristic(remoteKey, 'E1', 'uint8', 'pw', undefined, {'valid-values': [...keys.keys()]})
        ]},
        ...sources,
        {iid: 30, type: '113', characteristics: [
            string(31, '23', 'TV audio'),
            characteristic(muteKey, '11A', 'bool', 'pr pw ev', false),
            characteristic(33, 'B0', 'uint8', 'pr pw ev', 1, {'valid-values': [0, 1]}),
            characteristic(34, 'E9', 'uint8', 'pr ev', 1, {minValue: 0, maxValue: 3, minStep: 1}),
            characteristic(volumeSelector, 'EA', 'uint8', 'pw', undefined, {'valid-values': [0, 1]})
        ]}
    ]}]};
}

module.exports = {keys, muteKey, powerKey, remoteKey, television, volumeKeys, volumeSelector, sourceTypes};
