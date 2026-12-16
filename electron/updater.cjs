// WebPsize updater (since 1.4.5).
//
// 1. check:    GET https://webpsize.eu/verze.json → { verze, poznamkaCs, poznamkaEn, soubory: { 'darwin-arm64': {url, sha512, velikost}, 'win32-x64': {...} } }
// 2. download: the installer for this platform, streamed to userData/aktualizace, SHA-512 checked against verze.json
// 3. install:  macOS – the app is copied out of the DMG and swapped for the running bundle by a small script
//              after the app quits; Windows – the NSIS installer runs silently (/S) over the installed copy.
//
// No Apple Developer ID is needed (electron-updater/Squirrel.Mac would require one). Integrity comes from
// HTTPS + the SHA-512 published on webpsize.eu. Nothing about the user or their photos is sent.
const { app, ipcMain, net, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn, execFile } = require('child_process');

const DEV = !app.isPackaged;
const INFO_URL = (DEV && process.env.WEBPSIZE_UPDATE_URL) || 'https://webpsize.eu/verze.json';
const PLATFORM_KEY = `${process.platform}-${process.arch}`;
const MAX_SIZE = 1024 * 1024 * 1024;
const ALLOWED_HOSTS = ['webpsize.eu', 'github.com', 'objects.githubusercontent.com', 'release-assets.githubusercontent.com'];

let getWindow = () => null;
// phase: idle | available | downloading | ready | installing | error
let state = { phase: 'idle' };
let latestInfo = null;
let downloadPromise = null;
let installOnQuit = true;
let installStarted = false;

const send = (patch) => {
  state = { ...state, ...patch };
  const win = getWindow();
  if (win && !win.isDestroyed()) win.webContents.send('update-status', state);
};

const parseSemver = (v) => {
  const m = /^(\d{1,4})\.(\d{1,4})\.(\d{1,4})$/.exec(String(v || '').trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};
const isNewer = (a, b) => {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
};

const allowedUrl = (u) => {
  try {
    const url = new URL(u);
    if (DEV && url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')) return true;
    return url.protocol === 'https:' && ALLOWED_HOSTS.includes(url.hostname);
  } catch (_) {
    return false;
  }
};

const run = (cmd, args) => new Promise((resolve, reject) => {
  execFile(cmd, args, { maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) => {
    if (err) { err.stderr = String(stderr || ''); reject(err); } else resolve(String(stdout || ''));
  });
});

const updatesDir = () => path.join(app.getPath('userData'), 'aktualizace');

// Where the running copy lives and whether we can replace it ourselves.
function installTarget() {
  if (process.platform === 'darwin') {
    const bundle = (DEV && process.env.WEBPSIZE_UPDATE_TARGET) || path.resolve(process.execPath, '..', '..', '..');
    if (!bundle.endsWith('.app')) return { ok: false, reason: 'not-bundle' };
    // Started straight from the DMG or from a translocated (quarantined) location: cannot be replaced
    if (bundle.startsWith('/Volumes/') || bundle.includes('/AppTranslocation/')) return { ok: false, reason: 'readonly-location' };
    try {
      fs.accessSync(path.dirname(bundle), fs.constants.W_OK);
      fs.accessSync(bundle, fs.constants.W_OK);
    } catch (_) {
      return { ok: false, reason: 'no-permission' };
    }
    return { ok: true, bundle };
  }
  if (process.platform === 'win32') {
    if (process.env.PORTABLE_EXECUTABLE_DIR) return { ok: false, reason: 'portable' };
    const dir = path.dirname(process.execPath);
    const uninstaller = fs.readdirSync(dir).find((f) => /^Uninstall .*\.exe$/i.test(f));
    if (!uninstaller) return { ok: false, reason: 'not-installed' }; // ZIP copy
    return { ok: true, dir };
  }
  return { ok: false, reason: 'platform' };
}

function fileForPlatform(info) {
  const f = info && info.soubory && info.soubory[PLATFORM_KEY];
  if (!f || typeof f !== 'object') return null;
  const sha512 = String(f.sha512 || '').toLowerCase();
  if (!allowedUrl(f.url) || !/^[0-9a-f]{128}$/.test(sha512)) return null;
  const size = Number(f.velikost) || 0;
  if (size < 0 || size > MAX_SIZE) return null;
  return { url: String(f.url), sha512, size };
}

async function check() {
  const current = app.getVersion();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await net.fetch(INFO_URL, { signal: controller.signal, cache: 'no-store', headers: { Accept: 'application/json' } });
    if (!res.ok) return { ok: false, current, error: `HTTP ${res.status}` };
    const text = await res.text();
    if (text.length > 32768) return { ok: false, current, error: 'too-large' };
    const data = JSON.parse(text);
    const latestParts = parseSemver(data && data.verze);
    const currentParts = parseSemver(current);
    if (!latestParts || !currentParts) return { ok: false, current, error: 'bad-version' };
    const clip = (s) => (typeof s === 'string' ? s.slice(0, 1000) : '');
    const latest = latestParts.join('.');
    const newer = isNewer(latestParts, currentParts);
    const file = newer ? fileForPlatform(data) : null;
    const target = installTarget();
    const canAutoInstall = Boolean(newer && file && target.ok);
    latestInfo = newer ? { latest, file } : null;
    if (newer && !['downloading', 'ready', 'installing'].includes(state.phase)) {
      send({ phase: 'available', latest, percent: 0, error: null });
    } else if (!newer) {
      send({ phase: 'idle', latest: null });
    }
    return {
      ok: true, current, latest, newer, canAutoInstall,
      manualReason: newer && !canAutoInstall ? (file ? target.reason : 'no-file') : null,
      notes: { cs: clip(data.poznamkaCs), en: clip(data.poznamkaEn) }
    };
  } catch (err) {
    return { ok: false, current, error: err && err.name === 'AbortError' ? 'timeout' : 'network' };
  } finally {
    clearTimeout(timer);
  }
}

async function downloadFile(file, dest) {
  const res = await net.fetch(file.url, { cache: 'no-store' });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
  const total = Number(res.headers.get('content-length')) || file.size || 0;
  if (total > MAX_SIZE) throw new Error('too-large');
  const hash = crypto.createHash('sha512');
  const out = fs.createWriteStream(dest);
  let received = 0;
  let lastSent = 0;
  try {
    const reader = res.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value.length;
      if (received > MAX_SIZE) throw new Error('too-large');
      hash.update(value);
      if (!out.write(Buffer.from(value))) await new Promise((r) => out.once('drain', r));
      const now = Date.now();
      if (total && now - lastSent > 250) {
        lastSent = now;
        send({ percent: Math.min(99, Math.floor((received / total) * 100)), received, total });
      }
    }
  } finally {
    await new Promise((r) => out.end(r));
  }
  if (file.size && received !== file.size) throw new Error('size-mismatch');
  if (hash.digest('hex') !== file.sha512) throw new Error('checksum-mismatch');
}

const plistValue = (plist, key) => run('/usr/libexec/PlistBuddy', ['-c', `Print :${key}`, plist]).then((s) => s.trim());

// Copies WebPsize.app out of the downloaded DMG and checks it really is the expected version of this app.
async function stageMac(dmg, dir, latest) {
  const mount = fs.mkdtempSync(path.join(dir, 'mnt-'));
  const staged = path.join(dir, 'WebPsize.app');
  fs.rmSync(staged, { recursive: true, force: true });
  await run('/usr/bin/hdiutil', ['attach', '-nobrowse', '-noautoopen', '-readonly', '-mountpoint', mount, dmg]);
  try {
    const src = path.join(mount, 'WebPsize.app');
    if (!fs.existsSync(src)) throw new Error('app-missing-in-dmg');
    await run('/usr/bin/ditto', [src, staged]);
  } finally {
    await run('/usr/bin/hdiutil', ['detach', mount, '-force']).catch(() => {});
    fs.rmSync(mount, { recursive: true, force: true });
  }
  const plist = path.join(staged, 'Contents', 'Info.plist');
  const [id, version] = await Promise.all([plistValue(plist, 'CFBundleIdentifier'), plistValue(plist, 'CFBundleShortVersionString')]);
  if (id !== 'com.webpsize.app' || version !== latest) throw new Error('unexpected-bundle');
  await run('/usr/bin/codesign', ['--verify', '--deep', '--strict', staged]);
  return staged;
}

async function download() {
  if (downloadPromise) return downloadPromise;
  if (state.phase === 'ready') return { ok: true };
  if (!latestInfo || !latestInfo.file) return { ok: false, error: 'nothing-to-download' };
  const target = installTarget();
  if (!target.ok) return { ok: false, error: target.reason };
  const { latest, file } = latestInfo;
  downloadPromise = (async () => {
    send({ phase: 'downloading', latest, percent: 0, received: 0, total: file.size || 0, error: null });
    const dir = path.join(updatesDir(), latest);
    try {
      fs.rmSync(updatesDir(), { recursive: true, force: true }); // only our own previous downloads
      fs.mkdirSync(dir, { recursive: true });
      const ext = process.platform === 'darwin' ? '.dmg' : '.exe';
      const dest = path.join(dir, `WebPsize-${latest}${ext}`);
      await downloadFile(file, dest);
      let payload = dest;
      if (process.platform === 'darwin') {
        send({ percent: 100, preparing: true });
        payload = await stageMac(dest, dir, latest);
        fs.rmSync(dest, { force: true });
      }
      state.payload = payload;
      send({ phase: 'ready', percent: 100, preparing: false });
      return { ok: true };
    } catch (err) {
      console.error('[WebPsize Update] download failed:', err);
      fs.rmSync(dir, { recursive: true, force: true });
      send({ phase: 'error', preparing: false, error: String((err && err.message) || err) });
      return { ok: false, error: String((err && err.message) || err) };
    } finally {
      downloadPromise = null;
    }
  })();
  return downloadPromise;
}

const MAC_SWAP_SCRIPT = `#!/bin/bash
# WebPsize – swap in the downloaded version once the running app has quit
PID="$1"; NEW="$2"; TARGET="$3"; RELAUNCH="$4"; WORK="$5"
for i in $(seq 1 600); do kill -0 "$PID" 2>/dev/null || break; sleep 0.2; done
BACKUP="$TARGET.predchozi-$$"
if ! mv "$TARGET" "$BACKUP"; then exit 1; fi
if mv "$NEW" "$TARGET" 2>/dev/null || /usr/bin/ditto "$NEW" "$TARGET"; then
  rm -rf "$BACKUP"
  /usr/bin/xattr -dr com.apple.quarantine "$TARGET" 2>/dev/null
  touch "$TARGET"
else
  rm -rf "$TARGET"; mv "$BACKUP" "$TARGET"
fi
rm -rf "$WORK"
if [ "$RELAUNCH" = "1" ]; then /usr/bin/open "$TARGET"; fi
`;

// Starts the installer detached from this process. Returns false when there is nothing to install.
function launchInstaller(relaunch) {
  if (installStarted || state.phase !== 'ready' || !state.payload || !fs.existsSync(state.payload)) return false;
  const target = installTarget();
  if (!target.ok) return false;
  installStarted = true;
  if (process.platform === 'darwin') {
    const work = path.dirname(state.payload);
    const script = path.join(updatesDir(), 'nainstalovat.sh');
    fs.writeFileSync(script, MAC_SWAP_SCRIPT, { mode: 0o700 });
    spawn('/bin/bash', [script, String(process.pid), state.payload, target.bundle, relaunch ? '1' : '0', work], {
      detached: true, stdio: 'ignore'
    }).unref();
  } else {
    const args = ['/S', '--updated'];
    if (relaunch) args.push('--force-run');
    spawn(state.payload, args, { detached: true, stdio: 'ignore' }).unref();
  }
  send({ phase: 'installing' });
  return true;
}

function setup(windowGetter) {
  getWindow = windowGetter;
  ipcMain.handle('check-for-update', () => check());
  ipcMain.handle('download-update', () => download());
  ipcMain.handle('get-update-status', () => state);
  ipcMain.handle('get-app-version', () => app.getVersion());
  ipcMain.handle('set-install-update-on-quit', (_e, value) => { installOnQuit = value !== false; return installOnQuit; });
  ipcMain.handle('install-update', () => {
    if (!launchInstaller(true)) return { ok: false };
    setTimeout(() => app.quit(), 150);
    return { ok: true };
  });
  ipcMain.handle('open-download-page', (_e, language) => {
    shell.openExternal(language === 'en' ? 'https://webpsize.eu/en/#stazeni' : 'https://webpsize.eu/#stazeni');
    return true;
  });
  // A downloaded update is installed when the user simply quits the app (no relaunch).
  app.on('before-quit', () => {
    if (installOnQuit && state.phase === 'ready') launchInstaller(false);
  });
}

module.exports = { setup };
