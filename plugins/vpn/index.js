'use strict';
// A VPN on the TV through vpn (formerly nordtv), the WireGuard client whose source is in core/ (from
// github.com/piecifra/vpn-for-vetro): NordVPN (NordLynx, through its API) or saved WireGuard configs (profiles) for
// any other provider or a server of your own. A bundle is text only and at most 512 KiB, so the 3 MB binary is not
// inside it: it sits next to the Shards in the catalog repository (helpers/), whose CI rebuilds it from core/ and
// checks it byte for byte.
//  - /opt/vpn/vpn is used when it is there (installed by hand, or by this or an earlier VPN version).
//  - When it is missing, or was installed by an older plugin version, the plugin downloads BINARY.url, refuses it
//    unless its SHA-256 is BINARY.sha256, unpacks it and records the checksum in /opt/vpn/.source. This runs at
//    start, from the page, and again every 2 minutes while it has not succeeded (an update waiting for the Wi-Fi),
//    never on every call, so a slow download cannot hold Vetro's command queue.
//  - Before each command it is copied to /dev/shm/vpn.d, a root-only folder in memory where older TVs let it run
//    (also after every boot); the binary keeps its lock and pid files there too. If executing that copy does not
//    print the pinned version, the Shard installs the small in-memory loader (loader-data.js, source in
//    helpers/uep-loader) and runs the same pinned program through the signed /usr/bin/dotnet: the loader maps
//    anonymous executable memory, so UEP has no unsigned file to execute. The exit status alone is not enough:
//    some Tizen shells return 0 even when UEP refuses the exec with "Operation not permitted".
// State lives in the binary's own files (/opt/vpn/config, token, log); the same commands work from a shell.
// The token and the profiles' .conf text never go on a command line, where every process on the TV could read them
// in /proc (the root agent runs each command as `sh -c TEXT`): they are written to a file of their own in this
// Shard's folder (handoff), which the command reads and deletes. They are never read back: the binary's state lists
// a profile's endpoint, address, AllowedIPs and DNS, never its keys. Plain ES5: older TVs run Node 4.4.
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var BINARY = { url: 'https://raw.githubusercontent.com/andrearicci93/vetro-plugins/main/helpers/vpn-1.2.0.gz', sha256: 'd16088ef23ffa3a8065c9dfe63ad627c186d853682e971464da7f91b39e41aea', elfSha256: '8c407bf1e129e14c01ce306f7e313b766a4f8df1a18a20acb3753d77e44f8901', version: '1.2.0' };   // helpers/vpn-1.2.0.gz in the catalog, rebuilt from core/ by its CI; elfSha256 is the program inside it
var LOADER = require('./loader-data.js');   // the in-memory fallback for firmware that refuses unsigned programs
var DIR = '/opt/vpn', RUNDIR = '/dev/shm/vpn.d', RUN = RUNDIR + '/vpn';
// vpn 1.2.0 replaces nordtv 1.1.x. The old names are kept only to stop an old process and import its settings once.
var LEGACY_DIR = '/opt/nordtv', LEGACY_RUNDIR = '/dev/shm/nordtv.d', LEGACY_RUN = LEGACY_RUNDIR + '/nordtv';
var DOTNET = '/usr/bin/dotnet', LOADER_DIR = DIR + '/uep-loader', LOADER_DLL = LOADER_DIR + '/uep-loader.dll', LOADER_CFG = LOADER_DIR + '/uep-loader.runtimeconfig.json', LOADER_MARK = RUNDIR + '/loader';
var COUNTRY = /^[A-Z]{2}$/, PROFILE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/, PROVIDERS = ['nordvpn', 'wireguard'], MAX_CONF = 8192, TOKEN = /^[A-Za-z0-9_-]{16,256}$/, SHA = /^[0-9a-f]{64}$/, URL_RE = /^https:\/\/[A-Za-z0-9.\/_~%+-]+$/;
var RETRY_MS = 120000, TICK_MS = 60000, FIRST_TICK_MS = 15000, AGENT_TICK_MS = 1000, MAX_BODY = 16384;

// /opt/vpn holds a binary that runs as root, the account token and the profiles: root only. Folders 0700, files
// 0600, the binary 0700 (the TV's default umask had left the folder 0777). Vetro reaches it only through the root
// agent. The binary, and one being unpacked (vpn.new.*), are left out of the 0600 loop, so a command running at
// the same time never sees it non-executable. The running copy goes to RUNDIR: /dev/shm is writable by everyone,
// so RUNDIR is used only as a real folder owned by root (anything else there is removed first), and the copy is
// made inside it.
// Some firmware (reported on Tizen 8, 9 and 10: vetro-plugins#49, vetro-plugins#70, vetro#364, piecifra/nordtv#1) runs only
// programs Samsung signed: every exec of vpn fails with "Operation not permitted" and the kernel logs "is not signed".
// A fresh copy is run once (`vpn version`) before anything else. That probe requires the pinned version on stdout;
// its exit status is not reliable, because some Tizen shells return 0 for the refused exec (#49, #70). If the direct
// probe fails, the Shard falls back to the loader installed from loader-data.js: the signed /usr/bin/dotnet reads
// vpn as data, maps anonymous executable memory and jumps to it, so there is no unsigned file for UEP to check.
// The first verified version leaves LOADER_MARK; every command then goes through the loader. The loader's own probe
// must also exit 0 and print the pinned version. If both fail, REFUSED_FILE stops the retry loop and the tab explains it.
// RUNDIR is in memory, so a restart starts over.
var REFUSED_FILE = RUNDIR + '/refused';
var PROBE = 'if [ $fresh = 1 ] || [ -e ' + REFUSED_FILE + ' ]; then\n' +
    '  rm -f ' + LOADER_MARK + '\n' +
    '  out=$(' + RUN + ' version 2>/dev/null); rc=$?\n' +
    '  if [ $rc = 0 ] && [ "$out" = ' + BINARY.version + ' ]; then\n' +
    '    rm -f ' + REFUSED_FILE + '\n' +
    '  else\n' +
    '    if [ ! -s ' + LOADER_DLL + ' ] || [ ! -s ' + LOADER_CFG + ' ]; then echo __PREPARING__; exit 0; fi\n' +
    '    out=$(' + DOTNET + ' ' + LOADER_DLL + ' --sha256 ' + BINARY.elfSha256 + ' ' + DIR + '/vpn version 2>/dev/null); rc=$?\n' +
    '    if [ $rc = 0 ] && [ "$out" = ' + BINARY.version + ' ]; then\n' +
    '      : > ' + LOADER_MARK + '; rm -f ' + REFUSED_FILE + '\n' +
    '    else\n' +
    '      : > ' + REFUSED_FILE + '; echo __REFUSED__; exit 0\n' +
    '    fi\n' +
    '  fi\n' +
    'fi\n';
var REFUSED = 'This TV refused to run the VPN program, directly and from memory: its firmware runs only programs ' +
    'signed by Samsung, as some newer firmware does. The VPN cannot work on this TV yet (see the Shard README).';
// The root agent's PATH can omit the system administration directories (reported on Tizen 10, vetro-plugins#70:
// /usr/local/bin:/usr/bin:/bin:/usr/local/games:/usr/games). vpn runs ip, iptables and ip6tables by name, and
// the cleanup below uses them too, so every staged command starts with sbin directories on PATH. The exported
// value is inherited by vpn directly, through the loader, and by a daemon started with setsid.
var STAGE ='PATH=/usr/local/sbin:/usr/sbin:/sbin:${PATH:-/usr/local/bin:/usr/bin:/bin}; export PATH\n' +
    'umask 077\nchmod 700 ' + DIR + ' 2>/dev/null\n' +
    'for f in ' + DIR + '/*; do case "$f" in ' + DIR + '/vpn|' + DIR + '/vpn.new*) ;; *) [ -f "$f" ] && chmod 600 "$f";; esac; done\n' +
    'chmod 700 ' + DIR + '/vpn ' + DIR + '/profiles 2>/dev/null\n' +
    '[ -x ' + DIR + '/vpn ] || { echo __NOBIN__; exit 0; }\n' +
    'if [ -L ' + RUNDIR + ' ] || [ ! -d ' + RUNDIR + ' ] || [ "$(stat -c %u ' + RUNDIR + ')" != 0 ]; then rm -rf ' + RUNDIR + '; mkdir -m 700 ' + RUNDIR + ' || { echo __NORUNDIR__; exit 1; }; fi\n' +
    'chmod 700 ' + RUNDIR + '\nchmod 600 ' + LOADER_DLL + ' ' + LOADER_CFG + ' 2>/dev/null\n' +
    'if [ -e ' + LOADER_MARK + ' ] && { [ ! -s ' + LOADER_DLL + ' ] || [ ! -s ' + LOADER_CFG + ' ]; }; then rm -f ' + LOADER_MARK + '; fi\n' +
    'a=$(md5sum < ' + DIR + '/vpn); b=$(md5sum 2>/dev/null < ' + RUN + '); fresh=0\n' +
    'if [ "$a" != "$b" ]; then cp ' + DIR + '/vpn ' + RUN + '.new && chmod 700 ' + RUN + '.new && mv -f ' + RUN + '.new ' + RUN + '; fresh=1; rm -f ' + LOADER_MARK + '; fi\nchmod 700 ' + RUN + '\n' +
    'vpnrun() { if [ -e ' + LOADER_MARK + ' ]; then ' + DOTNET + ' ' + LOADER_DLL + ' --sha256 ' + BINARY.elfSha256 + ' ' + DIR + '/vpn "$@"; else ' + RUN + ' "$@"; fi; }\n' +
    PROBE + 'cd /\n';

// Node 4.4 has a Buffer.from inherited from Uint8Array that does not take a string; Node 5.10+ has the real one.
function bytes(s) { return Buffer.from && Buffer.from !== Uint8Array.from ? Buffer.from(s) : new Buffer(s); }
// The loader is two small files under /opt/vpn/uep-loader, installed before the binary so a TV that refuses
// unsigned programs has the fallback ready. Both are checked against the SHA-256 pinned in loader-data.js; a failed
// write leaves the old pair in place and is reported as __LOADER_FAILED__, and the timer tries again.
function loaderInstallScript() {
    return 'mkdir -p ' + LOADER_DIR + ' && chmod 700 ' + LOADER_DIR + '\n' +
        'if [ "$(sha256sum < ' + LOADER_DLL + ' 2>/dev/null | cut -d" " -f1)" = ' + LOADER.dllSha256 + ' ] && [ "$(sha256sum < ' + LOADER_CFG + ' 2>/dev/null | cut -d" " -f1)" = ' + LOADER.cfgSha256 + ' ]; then chmod 600 ' + LOADER_DLL + ' ' + LOADER_CFG + ' 2>/dev/null; echo __LOADER_CURRENT__\n' +
        'else\n' +
        '  ok=1\n' +
        '  rm -f ' + LOADER_DLL + '.new ' + LOADER_CFG + '.new\n' +
        '  echo ' + LOADER.dllGzB64 + ' | base64 -d | gunzip > ' + LOADER_DLL + '.new || ok=0\n' +
        '  if [ $ok = 1 ] && [ "$(sha256sum < ' + LOADER_DLL + '.new 2>/dev/null | cut -d" " -f1)" = ' + LOADER.dllSha256 + ' ]; then chmod 600 ' + LOADER_DLL + '.new && mv -f ' + LOADER_DLL + '.new ' + LOADER_DLL + '; else rm -f ' + LOADER_DLL + '.new; ok=0; fi\n' +
        '  echo ' + LOADER.cfgB64 + ' | base64 -d > ' + LOADER_CFG + '.new || ok=0\n' +
        '  if [ $ok = 1 ] && [ "$(sha256sum < ' + LOADER_CFG + '.new 2>/dev/null | cut -d" " -f1)" = ' + LOADER.cfgSha256 + ' ]; then chmod 600 ' + LOADER_CFG + '.new && mv -f ' + LOADER_CFG + '.new ' + LOADER_CFG + '; else rm -f ' + LOADER_CFG + '.new; ok=0; fi\n' +
        '  rm -f ' + LOADER_MARK + ' ' + REFUSED_FILE + '\n' +
        '  if [ $ok = 1 ]; then echo __LOADER_INSTALLED__; else echo __LOADER_FAILED__; fi\n' +
        'fi\n';
}
// vpn 1.2.0 replaces nordtv 1.1.x. One-time, idempotent import of the old root-only state from /opt/nordtv into
// /opt/vpn: config, token, profiles and log are copied only where the new file does not exist yet. A running old
// engine (direct, through the loader, or a pre-1.1.2 copy in /dev/shm) is stopped first so it restores its routes
// and firewall rules before the new version takes over. The old folder is left untouched for a downgrade.
function migrateLegacyScript() {
    return 'if [ -d ' + LEGACY_DIR + ' ]; then\n' +
        '  pids=""\n' +
        '  for p in /proc/[0-9]*; do\n' +
        '    cmd=$(tr "\\000" " " < "$p/cmdline" 2>/dev/null) || continue\n' +
        '    case "$cmd" in\n' +
        '      "' + LEGACY_RUN + ' up"*|"/dev/shm/nordtv up"*|"' + LEGACY_DIR + '/nordtv up"*|"' + DOTNET + '"*"uep-loader.dll "*"' + LEGACY_DIR + '/nordtv up"*) kill -TERM "${p##*/}" 2>/dev/null && pids="$pids ${p##*/}" ;;\n' +
        '    esac\n' +
        '  done\n' +
        '  if [ -n "$pids" ]; then sleep 3; for p in $pids; do kill -KILL "$p" 2>/dev/null; done; fi\n' +
        '  for f in config token log; do if [ -f ' + LEGACY_DIR + '/$f ] && [ ! -e ' + DIR + '/$f ]; then cp -p ' + LEGACY_DIR + '/$f ' + DIR + '/$f && chmod 600 ' + DIR + '/$f 2>/dev/null; fi; done\n' +
        '  if [ -d ' + LEGACY_DIR + '/profiles ] && [ ! -e ' + DIR + '/profiles ]; then cp -Rp ' + LEGACY_DIR + '/profiles ' + DIR + '/profiles && chmod 700 ' + DIR + '/profiles 2>/dev/null && chmod 600 ' + DIR + '/profiles/* 2>/dev/null; fi\n' +
        'fi\n';
}
// Downloads into a file of its own (mktemp), checks that file's SHA-256 and unpacks that same file into another
// one of its own, so nothing else can swap the download between the check and gunzip. Runs under lock(), like
// every change. Leftovers of an install that was cut off (older than 5 minutes) are removed first.
function installScript(bin) {
    if (!bin || !URL_RE.test(bin.url || '') || !SHA.test(bin.sha256 || '')) return null;
    return 'umask 077\nmkdir -p ' + DIR + ' && chmod 700 ' + DIR + '\n' +
        migrateLegacyScript() +
        loaderInstallScript() +
        'if [ -x ' + DIR + '/vpn ] && [ "$(cat ' + DIR + '/.source 2>/dev/null)" = ' + bin.sha256 + ' ]; then echo __CURRENT__; exit 0; fi\n' +
        'find ' + DIR + ' -maxdepth 1 -type f \\( -name "vpn.gz.*" -o -name "vpn.new.*" \\) -mmin +5 -exec rm -f {} + 2>/dev/null\n' +
        'gz=$(mktemp ' + DIR + '/vpn.gz.XXXXXX) && new=$(mktemp ' + DIR + '/vpn.new.XXXXXX) || { echo __NO_TEMP__; exit 0; }\n' +
        'trap \'rm -f "$gz" "$new"\' EXIT\n' +
        'curl -fsSL --max-time 90 -o "$gz" \'' + bin.url + '\' || { echo __DOWNLOAD_FAILED__; exit 0; }\n' +
        'if [ "$(sha256sum < "$gz" | cut -d" " -f1)" != ' + bin.sha256 + ' ]; then echo __CHECKSUM_MISMATCH__; exit 0; fi\n' +
        'gunzip -c < "$gz" > "$new" && chmod 700 "$new" && mv -f "$new" ' + DIR + '/vpn && echo ' + bin.sha256 + ' > ' + DIR + '/.source && echo __INSTALLED__\n';
}

// After a crash of vpn (the process gone, its rules still there) nothing reconnects when "VPN on" or "Keep
// connected" is off, and a kill switch left behind would keep the TV off the internet. When such rules exist and no
// `vpn up` is starting, `vpn down` removes them. Only the rules vpn makes: its chains and table 51820.
var LEFTOVER = 'if iptables -n -L NORDTV >/dev/null 2>&1 || iptables -t nat -n -L NORDTV_DNS >/dev/null 2>&1 || ip6tables -n -L NORDTV >/dev/null 2>&1 || ip rule | grep -q -e "lookup 51820" -e "lookup 0xca6c"; then\n' +
    '  for p in /proc/[0-9]*; do tr "\\000" " " < $p/cmdline 2>/dev/null | grep -q -e "^' + RUN + ' up" -e "^' + LEGACY_RUN + ' up" -e "^/dev/shm/nordtv up" -e "^' + DOTNET + ' .*uep-loader[.]dll .*vpn up" -e "^' + DOTNET + ' .*uep-loader[.]dll .*nordtv up" && { echo __STARTING__; exit 0; }; done\n' +
    '  vpnrun down >/dev/null 2>&1; echo __CLEANED__\nfi\n';
function wrap(s) { return 'echo ' + bytes(s).toString('base64') + ' | base64 -d | sh'; }
function lastJson(out) {
    var lines = String(out || '').trim().split('\n');
    for (var i = lines.length - 1; i >= 0; i--) { var l = lines[i].trim(); if (l.charAt(0) === '{') { try { return JSON.parse(l); } catch (e) { /* not JSON */ } } }
    return null;
}
function failure(r, fallback) {
    var text = String(r && (r.stderr || r.stdout) || '').trim().split('\n').filter(function (l) { return l && l.indexOf('sendmmsg') < 0; }).slice(-3).join(' · ');
    if (/vpn: Operation not permitted/.test(text)) return new Error(REFUSED);   // refused after the check (see PROBE)
    return new Error(text || fallback);
}
// A staged script stops before running vpn when it is missing (__NOBIN__) or the TV refuses to run it
// (__REFUSED__); either way the command did nothing, so the caller must not read its output as a result.
function ran(self, r) {
    var out = r && r.stdout || '';
    if (/__NOBIN__/.test(out)) throw new Error('The VPN program is not installed');
    if (/__REFUSED__/.test(out)) { self.refused = true; throw new Error(REFUSED); }
    self.refused = false;
    return r;
}
function validate(o) {
    o = o || {}; var out = {};
    if (o.provider !== undefined) { if (PROVIDERS.indexOf(o.provider) < 0) throw new Error('Invalid provider'); out.provider = o.provider; }
    if (o.profile !== undefined) { if (!PROFILE.test(o.profile)) throw new Error('Invalid profile name'); out.profile = o.profile; }
    if (o.country !== undefined) { if (o.country !== '' && !COUNTRY.test(o.country)) throw new Error('Invalid country code'); out.country = o.country; }
    ['killswitch', 'autostart'].forEach(function (k) { if (o[k] !== undefined) { if (typeof o[k] !== 'boolean') throw new Error('Invalid ' + k); out[k] = o[k]; } });
    return out;
}
function settingsScript(o) {
    var s = '';
    if (o.provider !== undefined) s += 'vpnrun set provider ' + o.provider + ' >/dev/null\n';
    if (o.profile !== undefined) s += 'vpnrun set profile ' + o.profile + ' >/dev/null || exit 1\n';
    if (o.country !== undefined) s += 'vpnrun set country "' + o.country + '" >/dev/null\n';
    if (o.killswitch !== undefined) s += 'vpnrun set killswitch ' + (o.killswitch ? 'on' : 'off') + ' >/dev/null\n';
    if (o.autostart !== undefined) s += 'vpnrun set autostart ' + (o.autostart ? 'on' : 'off') + ' >/dev/null\n';
    return s;
}

// `vpn start` re-execs os.Executable(), which under the loader is /usr/bin/dotnet, so on the loader path the
// Shard starts `up` itself: same saved/requested settings, same log file, setsid, and the same ENABLED=1 the binary
// writes. It waits for the pid file, which vpn writes only once the tunnel is up; on failure it removes what the
// up set up and shows the last log lines.
function loaderStartScript(o, s) {
    var provider = o.provider !== undefined ? o.provider : s.provider;
    var profile = o.profile !== undefined ? o.profile : s.profile;
    var country = o.country !== undefined ? o.country : s.country;
    var killswitch = o.killswitch !== undefined ? o.killswitch : s.killswitch;
    var args = 'up -deadline 40s';
    if (provider === 'wireguard') args += ' -conf ' + DIR + '/profiles/' + profile + '.conf';
    else if (country) args += ' -country ' + country;
    if (killswitch) args += ' -killswitch';
    var cmd = DOTNET + ' ' + LOADER_DLL + ' --sha256 ' + BINARY.elfSha256 + ' ' + DIR + '/vpn ' + args;
    return 'umask 077\n' +
        'touch ' + DIR + '/config\n' +
        'sed -i "/^ENABLED=/d" ' + DIR + '/config\n' +
        'echo ENABLED=1 >> ' + DIR + '/config\n' +
        'vpnrun down >/dev/null 2>&1\n' +
        'setsid ' + cmd + ' > ' + DIR + '/log 2>&1 < /dev/null &\n' +
        'i=0\n' +
        'while [ $i -lt 45 ]; do\n' +
        '  sleep 1\n' +
        '  [ -s ' + RUNDIR + '/pid ] && break\n' +
        '  i=$((i+1))\n' +
        'done\n' +
        '[ -s ' + RUNDIR + '/pid ] && echo __STARTED__ || { vpnrun down >/dev/null 2>&1; echo __START_FAILED__; tail -n 10 ' + DIR + '/log; }\n';
}

// A start must have what the provider needs (a saved token, or a saved profile the binary can read), so it never
// trades a working tunnel for none.
function checkChoice(o, s) {
    var provider = o.provider !== undefined ? o.provider : s.provider, profile = o.profile !== undefined ? o.profile : s.profile;
    if (provider !== 'wireguard') { if (!s.hasToken) throw new Error('Save your NordVPN access token first'); return; }
    var p = (s.profiles || []).filter(function (x) { return x.name === profile; })[0];
    if (!p) throw new Error(profile ? 'No saved profile ' + profile : 'Add or pick a WireGuard profile first');
    if (p.error) throw new Error('Profile ' + profile + ': ' + p.error);
}

function Vpn(execute, bin, dir) { this.execute = execute; this.bin = bin || BINARY; this.dir = dir || ''; this.busy = false; this.countryList = null; this.autoFailedAt = 0; this.lastAuto = null; this.lastInstall = null; this.last = null; this.installing = null; this.needInstall = true; this.needLoader = true; this.loaderReady = false; this.refused = false; }
function lock(self, work) {
    if (self.busy) return Promise.reject(new Error('VPN change already in progress'));
    self.busy = true;
    return Promise.resolve().then(work).then(function (v) { self.busy = false; return v; }, function (e) { self.busy = false; throw e; });
}
// Installs the pinned binary, under lock() like every change. A second call while one runs (the page's button
// during the automatic install) waits for that one instead of starting another download.
Vpn.prototype.install = function () {
    var self = this, script = installScript(this.bin);
    if (!script) { this.lastInstall = { at: Date.now(), result: 'no-download' }; return Promise.resolve(this.lastInstall); }
    if (this.installing) return this.installing;
    var p = lock(this, function () {
        return self.execute(wrap(script), 120000).then(function (r) {
            var m = /__(CURRENT|INSTALLED|DOWNLOAD_FAILED|CHECKSUM_MISMATCH|NO_TEMP)__/.exec(r.stdout || '');
            var lm = /__(LOADER_CURRENT|LOADER_INSTALLED|LOADER_FAILED)__/.exec(r.stdout || '');
            if (lm) { self.loaderReady = lm[1] !== 'LOADER_FAILED'; self.needLoader = !self.loaderReady; }
            self.lastInstall = { at: Date.now(), result: m ? m[1].toLowerCase().replace(/_/g, '-') : 'failed' };
            if (lm) self.lastInstall.loader = lm[1].toLowerCase().replace(/_/g, '-');
            if (!m) self.lastInstall.error = failure(r, 'Install failed').message;
            if (m && (m[1] === 'CURRENT' || m[1] === 'INSTALLED')) self.needInstall = false;
            return self.lastInstall;
        }, function (e) { self.lastInstall = { at: Date.now(), result: 'failed', error: e.message }; throw e; });
    });
    this.installing = p.then(function (v) { self.installing = null; return v; }, function (e) { self.installing = null; throw e; });
    return this.installing;
};
// From the timer: installs when the binary is missing or is not the pinned one (someone coming from nordvpn whose
// first download failed, Wi-Fi not up yet), at most every 2 minutes, never while another change runs.
Vpn.prototype.maybeInstall = function () {
    var li = this.lastInstall;
    if ((!this.needInstall && !this.needLoader) || this.busy || !installScript(this.bin) || (li && Date.now() - li.at < RETRY_MS)) return Promise.resolve(null);
    return this.install();
};
Vpn.prototype.read = function (withIp) {
    var self = this;
    var script = STAGE + 'echo "__MODE_$( [ -e ' + LOADER_MARK + ' ] && echo loader || echo direct )__"\n' +
        'echo "__SOURCE_$(cat ' + DIR + '/.source 2>/dev/null)__"\n' + 'vpnrun ' + (withIp ? 'status -json' : 'state');
    return this.execute(wrap(script), withIp ? 20000 : 10000).then(function (r) {
        var canDownload = !!installScript(self.bin);
        if (/__NOBIN__/.test(r.stdout || '')) { self.needInstall = true; return (self.last = { installed: false, canDownload: canDownload, lastInstall: self.lastInstall }); }
        if (/__REFUSED__/.test(r.stdout || '')) { self.refused = true; return (self.last = { installed: true, refused: true, error: REFUSED, canDownload: canDownload, lastInstall: self.lastInstall }); }
        if (/__PREPARING__/.test(r.stdout || '')) { self.refused = false; return (self.last = { installed: true, preparing: true, error: 'Preparing the VPN program; this can take a few seconds.', canDownload: canDownload, lastInstall: self.lastInstall }); }
        self.refused = false;
        var s = lastJson(r.stdout); if (!s) throw failure(r, 'VPN state unreadable');
        var src = /__SOURCE_([0-9a-f]*)__/.exec(r.stdout || '');
        self.needInstall = canDownload && !!src && src[1] !== self.bin.sha256;
        s.loader = /__MODE_loader__/.test(r.stdout || '');
        if (s.loader) self.loaderReady = true;
        s.installed = true; s.loaderReady = self.loaderReady; s.lastAuto = self.lastAuto; s.lastInstall = self.lastInstall; s.canDownload = canDownload; s.updatePending = self.needInstall;
        return (self.last = s);
    });
};
Vpn.prototype.countries = function () {
    var self = this;
    if (this.countryList) return Promise.resolve(this.countryList);
    return this.execute(wrap(STAGE + 'vpnrun countries'), 25000).then(function (r) {
        ran(self, r);
        var list = String(r.stdout || '').split('\n').map(function (l) { var p = l.split('\t'); return p.length === 2 && COUNTRY.test(p[0]) ? { code: p[0], name: p[1].trim() } : null; }).filter(Boolean);
        if (!list.length) throw failure(r, 'Country list unavailable');
        return (self.countryList = list);
    });
};
Vpn.prototype.start = function (opts) {
    var self = this, o;
    try { o = validate(opts); } catch (e) { return Promise.reject(e); }
    return lock(this, function () {
        return self.read(false).then(function (before) {
            if (!before.installed) throw new Error('The VPN program is not installed');
            if (before.refused) throw new Error(REFUSED);
            if (before.preparing) throw new Error('The VPN program is still being prepared; try again in a moment');
            checkChoice(o, before);
            var script = STAGE + settingsScript(o) + (before.loader ? loaderStartScript(o, before) : RUN + ' start 2>&1');
            return self.execute(wrap(script), 90000);
        }).then(function (r) {
            ran(self, r);
            if (/__START_FAILED__/.test(r.stdout || '')) throw failure(r, 'VPN did not start');
            return self.read(true).then(function (s) {
                if (!s.running) throw failure(r, 'VPN did not start');
                if (o.provider !== undefined && s.provider !== o.provider) throw new Error('Provider not confirmed');
                if (o.profile !== undefined && s.provider === 'wireguard' && s.profile !== o.profile) throw new Error('Profile not confirmed');
                if (o.country !== undefined && s.country !== o.country) throw new Error('Country not confirmed');
                if (o.killswitch !== undefined && s.killswitch !== o.killswitch) throw new Error('Kill switch not confirmed');
                return s;
            });
        });
    });
};
Vpn.prototype.stop = function () {
    var self = this;
    return lock(this, function () {
        return self.execute(wrap(STAGE + 'vpnrun stop 2>&1'), 30000).then(function (r) { ran(self, r); return self.read(false); }).then(function (s) {
            if (s.running) throw new Error('VPN still running');
            return s;
        });
    });
};
Vpn.prototype.configure = function (opts) {
    var self = this, o;
    try { o = validate(opts); } catch (e) { return Promise.reject(e); }
    return this.read(false).then(function (s) {
        if (!s.installed) throw new Error('The VPN program is not installed');
        if (s.refused) throw new Error(REFUSED);
        if (s.preparing) throw new Error('The VPN program is still being prepared; try again in a moment');
        if (s.running) checkChoice(o, s);   // while off, WireGuard may be picked before a profile is added
        var restart = s.running && ['provider', 'profile', 'country', 'killswitch'].some(function (k) { return o[k] !== undefined && o[k] !== s[k]; });
        if (restart) return self.start(o);
        return lock(self, function () {
            return self.execute(wrap(STAGE + settingsScript(o)), 15000).then(function (r) {
                ran(self, r);
                if (r.exit_code !== 0) throw failure(r, 'Settings not saved');
                return self.read(false);
            });
        });
    });
};
// Hands a secret to a root command without a command line: the text goes to a new file in the Shard's folder
// (mode 0600, made with O_EXCL under a random name, so nothing can be there first), `use(file)` returns the script
// that reads it, and the script deletes it, as this does again whatever happens. Leftovers of a crash are removed
// at start (clearHandoffs).
var HANDOFF = /^handoff-[0-9a-f]{32}$/;
function handoff(self, text, use) {
    if (!self.dir) return Promise.reject(new Error('No folder for this Shard'));
    var file = path.join(self.dir, 'handoff-' + crypto.randomBytes(16).toString('hex'));
    if (!/^\/[A-Za-z0-9_.\/-]+$/.test(file)) return Promise.reject(new Error('Unexpected Shard folder ' + self.dir));   // it goes in a script
    try { var fd = fs.openSync(file, 'wx', 384); try { fs.writeSync(fd, bytes(text), 0, bytes(text).length, 0); } finally { fs.closeSync(fd); } }
    catch (e) { try { fs.unlinkSync(file); } catch (x) { /* not made */ } return Promise.reject(new Error('Could not hand the data over: ' + e.message)); }
    function gone() { try { fs.unlinkSync(file); } catch (e) { /* the script removed it */ } }
    return Promise.resolve().then(function () { return use("'" + file + "'"); }).then(function (r) { gone(); return r; }, function (e) { gone(); throw e; });
}
function clearHandoffs(dir) {
    var names = []; try { names = fs.readdirSync(dir || ''); } catch (e) { return; }
    names.forEach(function (n) { if (HANDOFF.test(n)) { try { fs.unlinkSync(path.join(dir, n)); } catch (e) { /* gone */ } } });
}

// Saves a wg-quick .conf as a profile. The binary checks it (keys, IPv4 Address and Endpoint, AllowedIPs, one peer)
// and refuses it otherwise; its error is passed on. The text goes through handoff() and is never read back.
Vpn.prototype.addProfile = function (name, conf) {
    var self = this;
    if (typeof name !== 'string' || !PROFILE.test(name)) return Promise.reject(new Error('Profile name: letters, digits, - and _, up to 32'));
    if (typeof conf !== 'string' || !/privatekey\s*=/i.test(conf) || !/\[peer\]/i.test(conf)) return Promise.reject(new Error('Paste a WireGuard .conf with [Interface] and [Peer]'));
    if (bytes(conf).length > MAX_CONF) return Promise.reject(new Error('The .conf is too large'));
    return lock(this, function () {
        return handoff(self, conf, function (f) { return self.execute(wrap(STAGE + 'vpnrun profile add ' + name + ' < ' + f + ' 2>&1; rm -f ' + f), 15000); }).then(function (r) {
            ran(self, r);
            if (r.exit_code !== 0 || !/saved profile/.test(r.stdout || '')) throw failure(r, 'Profile not saved');
            return self.read(false);
        });
    });
};
Vpn.prototype.removeProfile = function (name) {
    var self = this;
    if (typeof name !== 'string' || !PROFILE.test(name)) return Promise.reject(new Error('Invalid profile name'));
    return this.read(false).then(function (s) {
        if (s.running && s.provider === 'wireguard' && s.profile === name) throw new Error('This profile is in use: turn the VPN off or pick another profile first');
        return lock(self, function () {
            return self.execute(wrap(STAGE + 'vpnrun profile remove ' + name + ' 2>&1'), 15000).then(function (r) {
                ran(self, r);
                if (r.exit_code !== 0) throw failure(r, 'Profile not removed');
                return self.read(false);
            });
        });
    });
};
Vpn.prototype.setToken = function (token) {
    var self = this;
    if (typeof token !== 'string' || !TOKEN.test(token.trim())) return Promise.reject(new Error('Invalid token format'));
    return lock(this, function () {
        return handoff(self, token.trim() + '\n', function (f) {
            return self.execute(wrap(STAGE + 'umask 077\nmkdir -p ' + DIR + '\ncat ' + f + ' > ' + DIR + '/token.new && mv -f ' + DIR + '/token.new ' + DIR + '/token\nrm -f ' + f + '\n' + 'vpnrun verify'), 30000);
        }).then(function (r) {
            ran(self, r);
            var v = lastJson(r.stdout); if (!v) throw failure(r, 'Token check unavailable');
            return self.read(false).then(function (s) { s.tokenCheck = v; return s; });
        });
    });
};
// Back to a fresh install: the VPN off (routes and firewall restored), then the token, the profiles, the settings
// and the log deleted. The binary and its .source stay, so nothing is downloaded again.
var RESET = 'vpnrun stop >/dev/null 2>&1\nrm -f ' + DIR + '/token ' + DIR + '/token.new ' + DIR + '/config ' + DIR + '/log\nrm -rf ' + DIR + '/profiles\n' +
    '[ -e ' + DIR + '/token ] || [ -e ' + DIR + '/config ] || [ -e ' + DIR + '/profiles ] && { echo __RESET_FAILED__; exit 0; }\necho __RESET__\n';
Vpn.prototype.reset = function () {
    var self = this;
    return lock(this, function () {
        return self.execute(wrap(STAGE + RESET), 30000).then(function (r) {
            ran(self, r);
            if (!/__RESET__/.test(r.stdout || '')) throw failure(r, 'Reset not confirmed');
            self.lastAuto = null; self.autoFailedAt = 0;
            return self.read(false);
        });
    });
};

// The root agent came back (Vetro restarted, or the agent was restarted): waits that only stood for its absence end,
// so the next tick installs and reconnects at once instead of up to 2 minutes later.
Vpn.prototype.agentBack = function () {
    this.autoFailedAt = 0;
    if (this.lastInstall && this.lastInstall.result === 'failed') this.lastInstall.at = 0;
};

// Removes what a crashed vpn left behind (see LEFTOVER). Resolves true when it did.
Vpn.prototype.clearLeftovers = function () {
    var self = this;
    return this.execute(wrap(STAGE + LEFTOVER), 20000).then(function (r) {
        var done = /__CLEANED__/.test(r.stdout || '');
        if (done) self.lastAuto = { at: Date.now(), ok: true, cleaned: true };
        return done;
    });
};

// Starts the tunnel only when it was left on (enabled) with "keep connected" (autostart) and what the provider needs
// (a token, or a valid chosen profile). Never stops a running one. When it will not start it, it removes the rules
// a crashed vpn left behind, so a kill switch cannot keep the TV offline (`vpn up` does the same when it starts).
Vpn.prototype.supervise = function () {
    var self = this;
    if (this.busy || Date.now() - this.autoFailedAt < RETRY_MS) return Promise.resolve({ started: false });
    return this.read(false).then(function (s) {
        var ready = s.ready !== undefined ? s.ready : s.hasToken;   // binaries before 1.1 report only hasToken
        if (!s.installed || s.refused || s.preparing || s.running || s.connecting) return { started: false };
        if (!s.enabled || !s.autostart || !ready) return self.clearLeftovers().then(function (cleaned) { return { started: false, cleaned: cleaned }; });
        return self.start({}).then(function (after) { self.lastAuto = { at: Date.now(), ok: true }; return { started: true, state: after }; },
            function (e) { self.autoFailedAt = Date.now(); self.lastAuto = { at: Date.now(), ok: false, error: e.message }; throw e; });
    });
};

function json(res, body, code) {
    res.writeHead(code || 200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(body));
}
function readJson(req, cb) {
    var chunks = [], size = 0, done = false;
    req.on('data', function (c) { size += c.length; if (size > MAX_BODY) { if (!done) { done = true; cb(new Error('Request too large')); } return; } chunks.push(c); });
    req.on('end', function () { if (done) return; done = true; var p; try { p = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch (e) { return cb(new Error('Invalid JSON')); } if (!p || typeof p !== 'object' || Array.isArray(p)) return cb(new Error('Invalid JSON')); cb(null, p); });
    req.on('error', function (e) { if (!done) { done = true; cb(e); } });
}

// The page ships next to this file. ctx.dir is the plugin's folder on the TV, but a test harness may give an empty
// one: read it from where the code is, fall back to ctx.dir, and never fail start() over it.
function loadPage(ctx) {
    var places = [path.join(__dirname, 'ui.html'), path.join(ctx.dir || '', 'ui.html')];
    for (var i = 0; i < places.length; i++) { try { return fs.readFileSync(places[i], 'utf8'); } catch (e) { /* next */ } }
    return '<!doctype html><meta charset="utf-8"><p>Page file missing: reinstall this Shard.</p>';
}
module.exports = function (ctx) {
    var vpn = new Vpn(ctx.execute, null, ctx.dir), page = null, timer = null, first = null, soon = null, stopped = true;
    function noop() { /* recorded in lastInstall / lastAuto; the root agent may not be up yet */ }
    // One tick at a time: two supervise() calls could both see the tunnel down, and the second start would fail on
    // the lock and count as a failed automatic start (onAgent adds a tick beside the timer's).
    var ticking = false;
    function tick() {
        if (stopped || ticking) return;
        ticking = true;
        vpn.maybeInstall().catch(noop).then(function () { if (!stopped) return vpn.supervise(); }).catch(noop).then(function () { ticking = false; });
    }
    function reply(res, p) { p.then(function (d) { json(res, d); }, function (e) { json(res, { ok: false, error: String(e && e.message || e) }, 409); }); }
    return {
        start: function () {
            stopped = false;
            page = loadPage(ctx);
            clearHandoffs(ctx.dir);
            // Install (or update) the binary first, then begin supervising; neither may throw out of start(). Each
            // tick installs again while that has not worked (maybeInstall).
            first = setTimeout(tick, FIRST_TICK_MS);
            timer = setInterval(tick, TICK_MS);
            if (timer.unref) timer.unref();
        },
        // Switching the Shard off takes the VPN down with it: `vpn down` stops the tunnel and removes every route,
        // rule, firewall chain and the nordtun interface it made, but keeps "VPN on" saved. Switching the Shard on
        // again, or Vetro restarting, brings it back when "Keep connected" is on. Only the page's VPN switch
        // (`vpn stop`) turns it off for good. The promise lets Vetro 0.7.1 and later wait for the `down` before it
        // starts the Shard again (switched off and on at once) or exits (up to 4 s); it never rejects.
        stop: function () {
            stopped = true; clearTimeout(first); clearTimeout(soon); clearInterval(timer); page = null;
            try { return ctx.execute(wrap(STAGE + 'vpnrun down >/dev/null 2>&1; true'), 30000).then(noop, noop); } catch (e) { return null; /* no exec: nothing ran */ }
        },
        // Vetro 0.7.1 and later: the root agent came (true) or went (false). When it comes, check within a second
        // instead of at the next tick: after a restart of the TV the agent connects well after the Shard starts.
        onAgent: function (connected) {
            if (!connected || stopped) return;
            vpn.agentBack();
            clearTimeout(soon); soon = setTimeout(tick, AGENT_TICK_MS);
        },
        status: function () { var s = vpn.last || {}; return { running: !!s.running, connecting: !!s.connecting, provider: s.provider || null, server: s.server || null, installed: s.installed !== false, refused: !!s.refused, preparing: !!s.preparing, loader: !!s.loader, loaderReady: !!vpn.loaderReady, updatePending: !!s.updatePending }; },
        route: function (req, res, sub) {
            if (sub === 'ui' && req.method === 'GET') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); res.end(page || ''); return true; }
            if (sub === 'state' && req.method === 'GET') { reply(res, vpn.read(true)); return true; }
            if (sub === 'countries' && req.method === 'GET') { reply(res, vpn.countries().then(function (c) { return { countries: c }; })); return true; }
            if (sub === 'action' && req.method === 'POST') {
                readJson(req, function (err, p) {
                    if (err) return json(res, { ok: false, error: err.message }, 400);
                    var t = p.action === 'start' ? vpn.start(p.settings) : p.action === 'stop' ? vpn.stop() : p.action === 'configure' ? vpn.configure(p.settings)
                        : p.action === 'token' ? vpn.setToken(p.token) : p.action === 'install' ? vpn.install().then(function () { return vpn.read(false); })
                        : p.action === 'reset' ? vpn.reset()
                        : p.action === 'profile-add' ? vpn.addProfile(p.name, p.conf) : p.action === 'profile-remove' ? vpn.removeProfile(p.name)
                        : Promise.reject(new Error('Invalid VPN action'));
                    reply(res, t);
                });
                return true;
            }
            return false;
        }
    };
};
module.exports.Vpn = Vpn;
module.exports.validate = validate;
module.exports.installScript = installScript;
module.exports.STAGE = STAGE;
module.exports.RESET = RESET;
module.exports.BINARY = BINARY;
module.exports.LEFTOVER = LEFTOVER;
module.exports.RUN = RUN;
module.exports.DIR = DIR;
module.exports.REFUSED = REFUSED;
module.exports.PROBE = PROBE;
module.exports.LOADER = LOADER;
module.exports.LOADER_DLL = LOADER_DLL;
module.exports.LOADER_MARK = LOADER_MARK;
module.exports.loaderInstallScript = loaderInstallScript;
module.exports.loaderStartScript = loaderStartScript;
module.exports.migrateLegacyScript = migrateLegacyScript;
module.exports.LEGACY_DIR = LEGACY_DIR;
module.exports.LEGACY_RUN = LEGACY_RUN;
