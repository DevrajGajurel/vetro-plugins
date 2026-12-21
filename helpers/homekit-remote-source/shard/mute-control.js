'use strict';

const {setTimeout: delay} = require('timers/promises');
const readCommand = '/usr/bin/buxton2ctl get memory memory/org.tizen.tv-viewer/mute_status 2>/dev/null; ' +
    '/usr/bin/buxton2ctl get system file/private/sound/volume/MasterMuteOn 2>/dev/null; ' +
    'echo "OUTPUT|$(vconftool get file/private/sound/feature/SpeakerSelection 2>/dev/null | ' +
    'sed -n \'s/.*value = \\(.*\\) (.*)$/\\1/p\' | head -n 1)"';

function decodeMute(text) {
    const physical = /^\[memory\] memory\/org\.tizen\.tv-viewer\/mute_status = Boolean: (True|False)\s*$/m.exec(text);
    const audio = /^\[system\] file\/private\/sound\/volume\/MasterMuteOn = Int32: ([01])\s*$/m.exec(text);
    if (physical?.[1] === 'True' || audio?.[1] === '1') return true;
    if (physical?.[1] === 'False' || audio?.[1] === '0') return false;
    return null;
}

function createMuteControl(execute, sendKey, onChange, receiver, readOutput) {
    let pending, value = null, output = null;
    let cachedOutput = null, outputCheckedAt = 0;

    function read(forceOutput = false) {
        if (!pending) {
            pending = execute(readCommand, 3000).then(async result => {
                if (!result || result.exit_code !== 0 || result.timed_out) throw new Error('TV mute read failed');
                const text = String(result.stdout || '');
                const route = /^OUTPUT\|(\d+)\s*$/m.exec(text);
                output = route ? Number(route[1]) : null;
                if (output === null && (forceOutput || Date.now() - outputCheckedAt > 5000)) {
                    cachedOutput = await readOutput().catch(() => null);
                    outputCheckedAt = Date.now();
                }
                if (output === null) output = cachedOutput;
                if (receiver && output === null) throw new Error('Cannot determine the active audio output');
                if (output === 2 && !receiver) throw new Error('HDMI receiver mute has no state provider');
                const state = output === 2 ? await receiver.read() : decodeMute(text);
                if (state === null) throw new Error('TV mute state unavailable');
                if (value !== state) {
                    const previous = value;
                    value = state;
                    if (previous !== null) onChange(state);
                }
                return state;
            }).catch(error => {
                value = null;
                throw error;
            }).finally(() => { pending = null; });
        }
        return pending;
    }

    async function set(target, authorized) {
        if (await read(true) === target) return;
        if (!authorized()) throw new Error('Remote authorization ended');
        if (output === 2) await receiver.set(target);
        else await sendKey('XF86AudioMute');
        for (let attempt = 0; attempt < 4 && authorized(); attempt++) {
            await delay(160);
            if (await read().catch(() => null) === target) return;
        }
        throw new Error('TV did not confirm the requested mute state');
    }

    return {read, set, value: () => value, output: () => output};
}

module.exports = {createMuteControl};
