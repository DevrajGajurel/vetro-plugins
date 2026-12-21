'use strict';

const {isIPv4} = require('net');
const type = 'urn:schemas-upnp-org:service:RenderingControl:1';

function createSonosMute(address) {
    if (!address) return null;
    if (!isIPv4(address) || !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address)) {
        throw new Error('Sonos address must be a private IPv4 address');
    }
    const base = 'http://' + address + ':1400';
    let checkedAt = 0;

    async function verify() {
        if (Date.now() - checkedAt < 300000) return;
        const response = await fetch(base + '/xml/device_description.xml', {
            signal: AbortSignal.timeout(1500), redirect: 'error'
        });
        if (!response.ok || !/<modelName>Sonos Arc<\/modelName>/i.test(await response.text())) {
            throw new Error('Configured Sonos Arc unavailable');
        }
        checkedAt = Date.now();
    }
    async function request(action, args = '') {
        await verify();
        const response = await fetch(base + '/MediaRenderer/RenderingControl/Control', {
            method: 'POST', signal: AbortSignal.timeout(1800), redirect: 'error',
            headers: {'Content-Type': 'text/xml; charset=utf-8', SOAPACTION: '"' + type + '#' + action + '"'},
            body: '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body>' +
                '<u:' + action + ' xmlns:u="' + type + '"><InstanceID>0</InstanceID><Channel>Master</Channel>' +
                args + '</u:' + action + '></s:Body></s:Envelope>'
        });
        if (!response.ok) throw new Error('Sonos mute request failed');
        return response.text();
    }
    return {
        async read() {
            const state = /<CurrentMute>([01])<\/CurrentMute>/.exec(await request('GetMute'));
            if (!state) throw new Error('Sonos mute state unavailable');
            return state[1] === '1';
        },
        set(value) { return request('SetMute', '<DesiredMute>' + (value ? '1' : '0') + '</DesiredMute>'); }
    };
}

module.exports = {createSonosMute};
