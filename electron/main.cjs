const { app, BrowserWindow, ipcMain, shell, dialog, Notification } = require('electron');
const path = require('path');

// ─── Main-process UI strings (native menu, dialogs) — follow the renderer's language ───
// The renderer reports its language via 'set-app-language' (see LanguageContext.jsx).
let appLanguage = 'cs';
const MAIN_STRINGS = {
  cs: {
    menuFile: 'Soubor', menuOpenFiles: 'Otevřít soubory…', menuOpenFolder: 'Otevřít složku…',
    menuEdit: 'Úpravy', menuUndo: 'Zpět', menuRedo: 'Znovu', menuCut: 'Vyjmout', menuCopy: 'Kopírovat',
    menuPaste: 'Vložit', menuSelectAll: 'Vybrat vše',
    menuView: 'Zobrazení', menuReload: 'Znovu načíst', menuForceReload: 'Vynutit znovunačtení',
    menuDevTools: 'Vývojářské nástroje', menuResetZoom: 'Skutečná velikost', menuZoomIn: 'Zvětšit',
    menuZoomOut: 'Zmenšit', menuFullscreen: 'Celá obrazovka',
    menuWindow: 'Okno', menuMinimize: 'Minimalizovat', menuZoom: 'Zvětšit/zmenšit okno', menuClose: 'Zavřít okno',
    menuAbout: 'O aplikaci WebPsize', menuServices: 'Služby', menuHide: 'Skrýt WebPsize',
    menuHideOthers: 'Skrýt ostatní', menuUnhide: 'Zobrazit vše', menuQuit: 'Ukončit WebPsize',
    aboutCredit: 'Za pomoci AI vytvořil David Kopal',
    dialogOpen: 'Otevřít', dialogSelectFolder: 'Vybrat složku',
    filterSupported: 'Podporované obrázky a RAW',
    filterBitmap: 'Běžné obrázky (JPG, PNG, WebP, AVIF, HEIC...)',
    filterRaw: 'RAW fotografie (CR2, NEF, ARW, DNG, RAF...)',
    filterAll: 'Všechny soubory (*.*)', filterImages: 'Obrázky', filterProfiles: 'Profily WebPsize (JSON)',
    profilesExportTitle: 'Exportovat profily WebPsize', profilesImportTitle: 'Importovat profily WebPsize',
    profilesFilePrefix: 'webpsize_profily', profilesInvalid: 'Soubor neobsahuje platná data profilů.',
    localDiskC: 'Místní disk (C:)', disk: 'Disk', rootFs: 'Kořenový systém (/)',
    showInFinder: 'Zobrazit ve Finderu', showInExplorer: 'Zobrazit v Průzkumníku'
  },
  en: {
    menuFile: 'File', menuOpenFiles: 'Open Files…', menuOpenFolder: 'Open Folder…',
    menuEdit: 'Edit', menuUndo: 'Undo', menuRedo: 'Redo', menuCut: 'Cut', menuCopy: 'Copy',
    menuPaste: 'Paste', menuSelectAll: 'Select All',
    menuView: 'View', menuReload: 'Reload', menuForceReload: 'Force Reload',
    menuDevTools: 'Toggle Developer Tools', menuResetZoom: 'Actual Size', menuZoomIn: 'Zoom In',
    menuZoomOut: 'Zoom Out', menuFullscreen: 'Toggle Full Screen',
    menuWindow: 'Window', menuMinimize: 'Minimize', menuZoom: 'Zoom', menuClose: 'Close Window',
    menuAbout: 'About WebPsize', menuServices: 'Services', menuHide: 'Hide WebPsize',
    menuHideOthers: 'Hide Others', menuUnhide: 'Show All', menuQuit: 'Quit WebPsize',
    aboutCredit: 'Created by David Kopal with the help of AI',
    dialogOpen: 'Open', dialogSelectFolder: 'Select Folder',
    filterSupported: 'Supported images and RAW',
    filterBitmap: 'Common images (JPG, PNG, WebP, AVIF, HEIC...)',
    filterRaw: 'RAW photos (CR2, NEF, ARW, DNG, RAF...)',
    filterAll: 'All files (*.*)', filterImages: 'Images', filterProfiles: 'WebPsize profiles (JSON)',
    profilesExportTitle: 'Export WebPsize Profiles', profilesImportTitle: 'Import WebPsize Profiles',
    profilesFilePrefix: 'webpsize_profiles', profilesInvalid: 'The file does not contain valid profile data.',
    localDiskC: 'Local Disk (C:)', disk: 'Disk', rootFs: 'File system root (/)',
    showInFinder: 'Show in Finder', showInExplorer: 'Show in Explorer'
  }
};
function tMain(key) {
  return (MAIN_STRINGS[appLanguage] && MAIN_STRINGS[appLanguage][key]) || MAIN_STRINGS.cs[key] || key;
}

// Revert: HW Acceleration enabled for stability (v1.0.31)
// app.disableHardwareAcceleration(); 

// Revert: Remove aggressive Windows switches that might cause crashes
// if (process.platform === 'win32') { ... }

// Ensure single instance to avoid resource contention
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

// Startup optimization: disable background occlusion and spare renderers to accelerate initial window paint
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion,SpareRendererForSitePerProcess');

// Handle squirrel startup events ONLY on Windows (NSIS does not need it, never run on macOS)
if (process.platform === 'win32') {
  try {
    if (require('electron-squirrel-startup')) {
      app.quit();
    }
  } catch (_) {}
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    title: 'WebPsize',
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 680,
    // autoHideMenuBar: true, // Reverting: caused issues on some systems
    titleBarStyle: process.platform === 'darwin' ? 'hidden' : 'default', // Hidden for custom traffic light alignment on Mac
    ...(process.platform === 'darwin' ? {
      trafficLightPosition: { x: 18, y: 17 },
      vibrancy: 'under-window',
      visualEffectState: 'active'
    } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      webSecurity: false
    },
    show: false, // Standard Electron pattern
    backgroundColor: '#0f0f12', // Keep background color
  });

  // Windows: Remove the default menu bar completely (User Request)
  if (process.platform !== 'darwin') {
    mainWindow.removeMenu();
    mainWindow.setMenu(null);
  }

  // Load the index.html of the app.
  const isDev = process.env.NODE_ENV === 'development';
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Fast and resilient ready-to-show logic with safety fallback timer
  let isWindowShown = false;
  const showWindowSafely = () => {
    if (!isWindowShown && mainWindow && !mainWindow.isDestroyed()) {
      isWindowShown = true;
      mainWindow.show();
      if (process.platform === 'win32') {
        mainWindow.focus();
      }
    }
  };

  mainWindow.once('ready-to-show', showWindowSafely);
  // Instant show as soon as React paints first frame (zero blank frames)
  ipcMain.once('app-ready', showWindowSafely);
  // Fallback: if ready-to-show is delayed by macOS compositor/vibrancy, force show after 1200ms
  setTimeout(showWindowSafely, 1200);

  // DevTools can be opened manually via Cmd+Option+I / F12 when needed
  // Disabled automatic opening to keep QA testing clean and prevent window squeezing
  if (process.env.OPEN_DEVTOOLS === 'true') {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('enter-full-screen', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window-fullscreen-change', true);
    }
  });

  mainWindow.on('leave-full-screen', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('window-fullscreen-change', false);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(() => {
  // Global Menu Disable for Windows
  if (process.platform !== 'darwin') {
    const { Menu } = require('electron');
    Menu.setApplicationMenu(null);
  }

  createWindow();

  buildAppMenu();

  app.on('activate', () => {
    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

const fs = require('fs');
const os = require('os');
const { execFile } = require('child_process');
const util = require('util');
const execFileAsync = util.promisify(execFile);
const crypto = require('crypto');
const bmp = require('bmp-js');
const { formatFilenameBase } = require('./filenameUtils.cjs');

// Configure Libvips / Sharp cache tuned to available system RAM (conservative max 200MB)
try {
  const sharp = require('sharp');
  const memMb = Math.round(os.totalmem() / (1024 * 1024));
  const cacheMb = Math.min(200, Math.max(64, Math.round(memMb * 0.015)));
  if (process.platform === 'win32') {
    // Windows NTFS locks files when libvips holds open file descriptors. files: 0 prevents EBUSY/EPERM.
    sharp.cache({ memory: cacheMb, files: 0, items: 200 });
  } else {
    sharp.cache({ memory: cacheMb, files: 50, items: 200 });
  }
} catch (_) {}

const BITMAP_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.tiff', '.tif', '.heic', '.heif', '.bmp', '.avif', '.gif'];
const RAW_EXTENSIONS = ['.nef', '.nrw', '.cr2', '.cr3', '.crw', '.arw', '.srf', '.sr2', '.dng', '.raf', '.rw2', '.orf', '.pef', '.3fr', '.iiq'];
const SUPPORTED_EXTENSIONS = [...BITMAP_EXTENSIONS, ...RAW_EXTENSIONS];

function isRawPath(filePath) {
  if (!filePath || typeof filePath !== 'string') return false;
  const ext = path.extname(filePath).toLowerCase();
  return RAW_EXTENSIONS.includes(ext);
}

function isHeicPath(filePath) {
  if (!filePath || typeof filePath !== 'string') return false;
  const ext = path.extname(filePath).toLowerCase();
  return ext === '.heic' || ext === '.heif';
}

function isBmpPath(filePath) {
  return typeof filePath === 'string' && filePath.toLowerCase().endsWith('.bmp');
}

// Helper: Extract true EXIF orientation from TIFF-based RAW files (NEF, CR2, ARW, DNG, RAF, ORF, PEF)
function extractRawOrientation(buffer) {
  if (!buffer || buffer.length < 16) return 1;

  // 1. Try exif-reader first
  try {
    const exifReader = require('exif-reader');
    const parsed = exifReader(buffer);
    if (parsed) {
      const orient = (parsed.Image && parsed.Image.Orientation) || (parsed.Photo && parsed.Photo.Orientation);
      if (orient && orient >= 1 && orient <= 8) return orient;
    }
  } catch (_) {}

  // 2. Direct high-performance TIFF IFD scanner (IFD0, ExifIFD, SubIFDs, Nikon MakerNotes)
  const isLE = buffer[0] === 0x49 && buffer[1] === 0x49; // Intel
  const isBE = buffer[0] === 0x4D && buffer[1] === 0x4D; // Motorola
  if (!isLE && !isBE) return 1;

  const readU16 = (o) => (o + 2 <= buffer.length) ? (isLE ? buffer.readUInt16LE(o) : buffer.readUInt16BE(o)) : 0;
  const readU32 = (o) => (o + 4 <= buffer.length) ? (isLE ? buffer.readUInt32LE(o) : buffer.readUInt32BE(o)) : 0;

  const magic = readU16(2);
  if (magic !== 42 && magic !== 0x55) return 1;

  let ifdOffset = readU32(4);
  const visited = new Set();

  function scanIfd(offset) {
    if (!offset || offset < 8 || offset >= buffer.length - 2 || visited.has(offset)) return null;
    visited.add(offset);

    const count = readU16(offset);
    if (count <= 0 || count > 1000) return null;

    let exifOffset = 0;
    let makerNoteOffset = 0;
    const subIfds = [];

    for (let i = 0; i < count; i++) {
      const entryPos = offset + 2 + i * 12;
      if (entryPos + 12 > buffer.length) break;

      const tag = readU16(entryPos);
      if (tag === 0x0112) { // Orientation
        const val = readU16(entryPos + 8);
        if (val >= 1 && val <= 8) return val;
      } else if (tag === 0x8769) { // ExifIFD pointer
        exifOffset = readU32(entryPos + 8);
      } else if (tag === 0x927C) { // MakerNote pointer
        makerNoteOffset = readU32(entryPos + 8);
      } else if (tag === 0x014A) { // SubIFDs pointer
        const cnt = readU32(entryPos + 4);
        if (cnt === 1) {
          subIfds.push(readU32(entryPos + 8));
        } else if (cnt > 1 && cnt <= 10) {
          const offList = readU32(entryPos + 8);
          for (let s = 0; s < cnt; s++) {
            if (offList + s * 4 + 4 <= buffer.length) {
              subIfds.push(readU32(offList + s * 4));
            }
          }
        }
      }
    }

    if (exifOffset) {
      const res = scanIfd(exifOffset);
      if (res) return res;
    }
    for (const subOff of subIfds) {
      const res = scanIfd(subOff);
      if (res) return res;
    }

    // Check Nikon MakerNote if present
    if (makerNoteOffset && makerNoteOffset + 18 < buffer.length) {
      const mnStart = makerNoteOffset;
      if (buffer.toString('ascii', mnStart, mnStart + 5) === 'Nikon') {
        const mnTiff = mnStart + 10;
        if (mnTiff + 8 < buffer.length) {
          const mnLE = buffer[mnTiff] === 0x49 && buffer[mnTiff + 1] === 0x49;
          const mnBE = buffer[mnTiff] === 0x4D && buffer[mnTiff + 1] === 0x4D;
          if (mnLE || mnBE) {
            const mnReadU16 = (o) => (o + 2 <= buffer.length) ? (mnLE ? buffer.readUInt16LE(o) : buffer.readUInt16BE(o)) : 0;
            const mnReadU32 = (o) => (o + 4 <= buffer.length) ? (mnLE ? buffer.readUInt32LE(o) : buffer.readUInt32BE(o)) : 0;
            const mnIfdOff = mnTiff + mnReadU32(mnTiff + 4);
            if (mnIfdOff + 2 < buffer.length) {
              const mnCount = mnReadU16(mnIfdOff);
              for (let m = 0; m < Math.min(mnCount, 150); m++) {
                const mPos = mnIfdOff + 2 + m * 12;
                if (mPos + 12 > buffer.length) break;
                const mTag = mnReadU16(mPos);
                if (mTag === 0x001D) { // CameraOrientation
                  const mType = mnReadU16(mPos + 2);
                  if (mType === 2) {
                    const strOff = mnTiff + mnReadU32(mPos + 8);
                    const str = buffer.toString('ascii', strOff, strOff + 30);
                    if (str.includes('90')) return 6;
                    if (str.includes('270')) return 8;
                    if (str.includes('180')) return 3;
                    return 1;
                  }
                  const mVal = mnReadU16(mPos + 8);
                  if (mVal === 3 || mVal === 6) return 6;
                  if (mVal === 4 || mVal === 8) return 8;
                  if (mVal === 2 || mVal === 3) return 3;
                }
              }
            }
          }
        }
      }
    }

    return null;
  }

  let currentOffset = ifdOffset;
  while (currentOffset && currentOffset < buffer.length - 2 && !visited.has(currentOffset)) {
    const res = scanIfd(currentOffset);
    if (res) return res;
    const count = readU16(currentOffset);
    const nextOffsetPos = currentOffset + 2 + count * 12;
    if (nextOffsetPos + 4 <= buffer.length) {
      currentOffset = readU32(nextOffsetPos);
    } else {
      break;
    }
  }

  return 1;
}

function orientationToAngle(orientation) {
  if (orientation === 6) return 90;
  if (orientation === 3) return 180;
  if (orientation === 8) return 270;
  return 0;
}

// Largest image dimensions declared in a TIFF-based RAW (DNG, NEF, ARW, CR2, PEF…): walks IFD0 chain,
// SubIFDs (330) and the EXIF IFD (34665). Header-only and in-memory, so it costs well under 1 ms.
function readTiffMaxDims(buffer) {
  try {
    if (!buffer || buffer.length < 16) return null;
    const order = buffer.toString('latin1', 0, 2);
    if (order !== 'II' && order !== 'MM') return null;
    const le = order === 'II';
    const u16 = (o) => (le ? buffer.readUInt16LE(o) : buffer.readUInt16BE(o));
    const u32 = (o) => (le ? buffer.readUInt32LE(o) : buffer.readUInt32BE(o));
    if (u16(2) !== 42) return null;
    let best = null;
    const seen = new Set();
    const queue = [u32(4)];
    while (queue.length && seen.size < 64) {
      const off = queue.shift();
      if (!off || seen.has(off) || off + 2 > buffer.length) continue;
      seen.add(off);
      const count = u16(off);
      if (count > 1000 || off + 2 + count * 12 + 4 > buffer.length) continue;
      let w = 0;
      let h = 0;
      for (let k = 0; k < count; k++) {
        const e = off + 2 + k * 12;
        const tag = u16(e);
        const type = u16(e + 2);
        const n = u32(e + 4);
        const val = type === 3 ? u16(e + 8) : u32(e + 8);
        if (tag === 256 || tag === 40962) w = Math.max(w, val);
        else if (tag === 257 || tag === 40963) h = Math.max(h, val);
        else if (tag === 34665) queue.push(val);
        else if (tag === 330) {
          if (n === 1) queue.push(val);
          else for (let m = 0; m < n && m < 16; m++) {
            const p = val + m * 4;
            if (p + 4 <= buffer.length) queue.push(u32(p));
          }
        }
      }
      if (w > 0 && h > 0 && (!best || w * h > best.width * best.height)) best = { width: w, height: h };
      const next = u32(off + 2 + count * 12);
      if (next) queue.push(next);
    }
    return best;
  } catch (_) {
    return null;
  }
}

// Full-resolution RAW rendering for export. Some RAWs carry only a small embedded preview
// (DJI drone DNGs ~960×720, older Sony ARW 1616×1080, Fuji RAF 1920×1280); exporting that preview
// would silently shrink the photo. On macOS such files are rendered in full by the system RAW engine.
// Only conversion and the Quick Conversion preview use this; the photo browser stays on the fast preview.
const rawFullDecodeCache = new Map(); // `${path}|${mtime}|${size}` -> JPEG buffer (small LRU)
const rawSensorDimsCache = new Map();
const RAW_FULL_DECODE_CACHE_MAX = 4;

async function rawFileKey(filePath) {
  const st = await fs.promises.stat(filePath);
  return `${filePath}|${st.mtimeMs}|${st.size}`;
}

// Windows counterpart of sips: the system RAW codec ("Raw Image Extension", preinstalled on Windows 11,
// free in the Microsoft Store for Windows 10) is reached through WinRT from PowerShell.
// The generic WIC "DNG Decoder" only returns the embedded preview, so the RAW decoder is chosen explicitly.
// Starting PowerShell costs 0.5 s on a normal PC and several seconds under emulation, so ONE worker process
// is started lazily (and pre-warmed when a small-preview RAW enters the queue) and serves all requests over
// stdin/stdout. Paths travel base64-encoded (UTF-8), so spaces and diacritics are safe. The worker exits
// after a few idle minutes and with the app.
const WIN_RAW_DECODER_ID = '41945702-8302-44a6-9445-ac98e8afa086';
const WIN_RAW_WORKER_PS = `
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$opT = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
$actT = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' })[0]
function Await($op, [Type]$t) { $task = $opT.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result }
function AwaitAction($a) { $task = $actT.Invoke($null, @($a)); $task.Wait(-1) | Out-Null }
function B64($x) { [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($x)) }
[void][Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
[void][Windows.Storage.StorageFolder, Windows.Storage, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
[void][Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType = WindowsRuntime]
$id = [Guid]'${WIN_RAW_DECODER_ID}'
if (-not ([Windows.Graphics.Imaging.BitmapDecoder]::GetDecoderInformationEnumerator() | Where-Object { $_.CodecId -eq $id })) { [Console]::Out.WriteLine('NOCODEC'); [Console]::Out.Flush(); exit 3 }
[Console]::Out.WriteLine('READY'); [Console]::Out.Flush()
while ($true) {
  $line = [Console]::In.ReadLine()
  if ($null -eq $line -or $line -eq 'QUIT') { break }
  $p = $line.Split(' ')
  $rid = $p[0]; $mode = $p[1]
  $inS = $null; $outS = $null
  try {
    $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync((B64 $p[2]))) ([Windows.Storage.StorageFile])
    $inS = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
    $dec = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($id, $inS)) ([Windows.Graphics.Imaging.BitmapDecoder])
    if ($mode -eq 'dims') {
      $res = '' + $dec.PixelWidth + 'x' + $dec.PixelHeight
    } else {
      $outPath = B64 $p[3]
      $sb = Await ($dec.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8, [Windows.Graphics.Imaging.BitmapAlphaMode]::Ignore, (New-Object Windows.Graphics.Imaging.BitmapTransform), [Windows.Graphics.Imaging.ExifOrientationMode]::RespectExifOrientation, [Windows.Graphics.Imaging.ColorManagementMode]::ColorManageToSRgb)) ([Windows.Graphics.Imaging.SoftwareBitmap])
      $folder = Await ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync([IO.Path]::GetDirectoryName($outPath))) ([Windows.Storage.StorageFolder])
      $outF = Await ($folder.CreateFileAsync([IO.Path]::GetFileName($outPath), [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
      $outS = Await ($outF.OpenAsync([Windows.Storage.FileAccessMode]::ReadWrite)) ([Windows.Storage.Streams.IRandomAccessStream])
      $props = New-Object 'System.Collections.Generic.Dictionary[string,Windows.Graphics.Imaging.BitmapTypedValue]'
      $props.Add('ImageQuality', (New-Object Windows.Graphics.Imaging.BitmapTypedValue([single]1.0, [Windows.Foundation.PropertyType]::Single)))
      try { $enc = Await ([Windows.Graphics.Imaging.BitmapEncoder]::CreateAsync([Windows.Graphics.Imaging.BitmapEncoder]::JpegEncoderId, $outS, $props)) ([Windows.Graphics.Imaging.BitmapEncoder]) }
      catch { $enc = Await ([Windows.Graphics.Imaging.BitmapEncoder]::CreateAsync([Windows.Graphics.Imaging.BitmapEncoder]::JpegEncoderId, $outS)) ([Windows.Graphics.Imaging.BitmapEncoder]) }
      $enc.SetSoftwareBitmap($sb)
      AwaitAction ($enc.FlushAsync())
      $res = '' + $sb.PixelWidth + 'x' + $sb.PixelHeight
      $sb.Dispose()
    }
    [Console]::Out.WriteLine("OK $rid $res")
  } catch {
    [Console]::Out.WriteLine("ERR $rid " + ($_.Exception.Message -replace '\\s+', ' '))
  } finally {
    if ($outS) { $outS.Dispose() }
    if ($inS) { $inS.Dispose() }
  }
  [Console]::Out.Flush()
}
`;
let winRawCodecAvailable = process.platform === 'win32'; // flips to false once the worker reports "codec missing"
let winRawWorker = null; // { proc, ready: Promise<boolean>, pending: Map, nextId, idleTimer }
const WIN_RAW_WORKER_IDLE_MS = 5 * 60 * 1000;

function stopWindowsRawWorker() {
  const w = winRawWorker;
  winRawWorker = null;
  if (!w) return;
  clearTimeout(w.idleTimer);
  for (const [, cb] of w.pending) cb(null);
  w.pending.clear();
  try { w.proc.stdin.write('QUIT\n'); } catch (_) {}
  setTimeout(() => { try { w.proc.kill(); } catch (_) {} }, 1500);
}

function startWindowsRawWorker() {
  if (winRawWorker || !winRawCodecAvailable) return winRawWorker;
  const { spawn } = require('child_process');
  const ps = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const encoded = Buffer.from(WIN_RAW_WORKER_PS, 'utf16le').toString('base64');
  let proc;
  try {
    proc = spawn(ps, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encoded], { windowsHide: true, stdio: ['pipe', 'pipe', 'pipe'] });
  } catch (err) {
    winRawCodecAvailable = false;
    return null;
  }
  const w = { proc, pending: new Map(), nextId: 1, idleTimer: null };
  let resolveReady;
  w.ready = new Promise(r => { resolveReady = r; });
  let buf = '';
  proc.stdout.setEncoding('utf8');
  proc.stdout.on('data', chunk => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (line === 'READY') { resolveReady(true); continue; }
      if (line === 'NOCODEC') {
        winRawCodecAvailable = false;
        console.warn('Windows RAW codec (Raw Image Extension) not installed – using embedded RAW previews.');
        resolveReady(false);
        continue;
      }
      const m = line.match(/^(OK|ERR) (\d+) ?(.*)$/);
      if (!m) continue;
      const cb = w.pending.get(m[2]);
      if (!cb) continue;
      w.pending.delete(m[2]);
      if (m[1] === 'OK') {
        const d = m[3].match(/^(\d+)x(\d+)/);
        cb(d ? { width: parseInt(d[1], 10), height: parseInt(d[2], 10) } : null);
      } else {
        console.warn('Windows RAW decode failed:', m[3].slice(0, 300));
        cb(null);
      }
    }
  });
  proc.stderr.on('data', () => {});
  proc.on('error', () => { resolveReady(false); if (winRawWorker === w) stopWindowsRawWorker(); });
  proc.on('exit', () => { resolveReady(false); if (winRawWorker === w) { winRawWorker = null; for (const [, cb] of w.pending) cb(null); w.pending.clear(); } });
  winRawWorker = w;
  return w;
}

async function runWindowsRawHelper(mode, filePath, outPath) {
  if (process.platform !== 'win32' || !winRawCodecAvailable) return null;
  const w = startWindowsRawWorker();
  if (!w || !(await w.ready) || winRawWorker !== w) return null;
  clearTimeout(w.idleTimer);
  const rid = String(w.nextId++);
  const b64 = (x) => Buffer.from(String(x), 'utf8').toString('base64');
  const result = await new Promise(resolve => {
    const timer = setTimeout(() => { if (w.pending.delete(rid)) resolve(null); }, 120000);
    w.pending.set(rid, (r) => { clearTimeout(timer); resolve(r); });
    try {
      w.proc.stdin.write(`${rid} ${mode} ${b64(filePath)}${mode === 'decode' ? ' ' + b64(outPath) : ''}\n`);
    } catch (_) {
      w.pending.delete(rid); clearTimeout(timer); resolve(null);
    }
  });
  if (winRawWorker === w && w.pending.size === 0) {
    w.idleTimer = setTimeout(() => { if (winRawWorker === w && w.pending.size === 0) stopWindowsRawWorker(); }, WIN_RAW_WORKER_IDLE_MS);
  }
  return result;
}

// Start the worker in the background so the first export / preview does not wait for PowerShell
function prewarmWindowsRawWorker() {
  if (process.platform === 'win32' && winRawCodecAvailable && !winRawWorker) startWindowsRawWorker();
}

app.on('will-quit', () => stopWindowsRawWorker());

// Real (unrotated) pixel size of a RAW as the system RAW engine renders it: sips on macOS, Raw Image Extension on Windows
async function getSystemRawDims(filePath) {
  if (process.platform === 'win32') {
    try {
      const key = await rawFileKey(filePath);
      if (rawSensorDimsCache.has(key)) return rawSensorDimsCache.get(key);
      const dims = await runWindowsRawHelper('dims', filePath);
      if (dims || !winRawCodecAvailable) rawSensorDimsCache.set(key, dims);
      return dims;
    } catch (_) {
      return null;
    }
  }
  return getSipsDims(filePath);
}

async function getSipsDims(filePath) {
  if (process.platform !== 'darwin') return null;
  try {
    const key = await rawFileKey(filePath);
    if (rawSensorDimsCache.has(key)) return rawSensorDimsCache.get(key);
    const { stdout } = await execFileAsync('/usr/bin/sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', filePath]);
    const w = parseInt((stdout.match(/pixelWidth:\s*(\d+)/) || [])[1] || '0', 10);
    const h = parseInt((stdout.match(/pixelHeight:\s*(\d+)/) || [])[1] || '0', 10);
    const dims = w > 0 && h > 0 ? { width: w, height: h } : null;
    rawSensorDimsCache.set(key, dims);
    return dims;
  } catch (_) {
    return null;
  }
}

// sips renders RAW pixels unrotated and only tags the JPEG with the EXIF orientation: make it upright
async function uprightSharpFromBuffer(buf, sharp, filePath) {
  let image = sharp(buf);
  const metadata = await image.metadata();
  if (metadata.orientation && metadata.orientation > 1) {
    image = image.rotate();
    if (metadata.orientation >= 5) {
      const tempW = metadata.width;
      metadata.width = metadata.height;
      metadata.height = tempW;
    }
    metadata.orientation = 1;
  }
  metadata.format = path.extname(filePath).replace('.', '').toLowerCase();
  return { image, metadata };
}

// True when the embedded preview is clearly smaller than the photo itself (long side < 2/3 of it)
// spawnAllowed=false: never start a system process (used while files are being added – must stay instant)
async function isRawPreviewTooSmall(filePath, extracted, { spawnAllowed = true } = {}) {
  const systemEngine = process.platform === 'darwin' || (process.platform === 'win32' && winRawCodecAvailable);
  if (!systemEngine || !extracted || !extracted.metadata) return false;
  const previewLong = Math.max(extracted.metadata.width || 0, extracted.metadata.height || 0);
  if (!previewLong) return false;
  let sensor = extracted.sensorDims;
  // Non-TIFF containers (CR3, RAF…) – ask the system only when the preview looks small.
  // TIFF-based RAWs already told us their real size from the header, so no extra process is spawned.
  if (!sensor && previewLong < 2500 && spawnAllowed) {
    sensor = await getSystemRawDims(filePath);
  }
  if (!sensor) return false;
  return Math.max(sensor.width, sensor.height) >= previewLong * 1.5;
}

// Full-resolution, upright JPEG of a RAW rendered by the system RAW engine (sips on macOS, Raw Image Extension on Windows)
async function decodeRawFullViaSips(filePath) {
  if (process.platform !== 'darwin' && process.platform !== 'win32') return null;
  let key = null;
  try {
    key = await rawFileKey(filePath);
    if (rawFullDecodeCache.has(key)) {
      const hit = rawFullDecodeCache.get(key);
      rawFullDecodeCache.delete(key);
      rawFullDecodeCache.set(key, hit);
      return hit;
    }
  } catch (_) {}
  const tmpOut = path.join(os.tmpdir(), `webpsize_rawfull_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.jpg`);
  try {
    if (process.platform === 'win32') {
      const done = await runWindowsRawHelper('decode', filePath, tmpOut);
      if (!done) return null;
    } else {
      await execFileAsync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', 'best', filePath, '--out', tmpOut]);
    }
    const buf = await fs.promises.readFile(tmpOut);
    if (key) {
      rawFullDecodeCache.set(key, buf);
      while (rawFullDecodeCache.size > RAW_FULL_DECODE_CACHE_MAX) {
        rawFullDecodeCache.delete(rawFullDecodeCache.keys().next().value);
      }
    }
    return buf;
  } catch (err) {
    console.warn(`Full RAW decode failed for ${filePath}:`, err.message);
    return null;
  } finally {
    await fs.promises.unlink(tmpOut).catch(() => {});
  }
}

// High-performance embedded RAW preview extractor
// Scans and extracts the embedded camera JPEG stream (Nikon NEF, Canon CR2/CR3, Sony ARW, Adobe DNG, Fuji RAF, etc.)
// Runs in ~5-15ms in pure Node.js + Sharp without external dependencies.
async function extractBestRawJpeg(filePath, sharp) {
  try {
    const buffer = await fs.promises.readFile(filePath);
    const len = buffer.length;
    if (len < 1000) return null;

    // Detect true orientation from RAW TIFF/EXIF container
    let rawOrientation = extractRawOrientation(buffer);

    const jpegs = [];
    // Tables-only JPEG ("abbreviated table specification", e.g. the DNG/TIFF JPEGTables tag 347):
    // SOI + DQT/DHT + EOI. Used to complete preview streams that were stored without their own tables.
    let jpegTables = null;

    for (let i = 0; i < len - 10; i++) {
      if (buffer[i] === 0xFF && buffer[i + 1] === 0xD8 && buffer[i + 2] === 0xFF) {
        let pos = i + 2;
        let dims = null;
        let sosPos = -1;
        let sofMarker = 0;
        let precision = 0;
        let hasDqt = false;

        while (pos < len - 8) {
          if (buffer[pos] !== 0xFF) { pos++; continue; }
          const marker = buffer[pos + 1];
          if (marker === 0xFF || marker === 0x00) { pos++; continue; }
          if ((marker >= 0xC0 && marker <= 0xC3) || (marker >= 0xC5 && marker <= 0xC7) ||
              (marker >= 0xC9 && marker <= 0xCB) || (marker >= 0xCD && marker <= 0xCF)) {
            sofMarker = marker;
            precision = buffer[pos + 4];
            dims = {
              height: buffer.readUInt16BE(pos + 5),
              width: buffer.readUInt16BE(pos + 7)
            };
          }
          if (marker === 0xDB) hasDqt = true;
          if (marker === 0xDA) {
            sosPos = pos;
            break;
          }
          if (marker === 0xD9) {
            if (!dims && hasDqt && !jpegTables) jpegTables = buffer.slice(i + 2, pos);
            break;
          }

          const segLen = buffer.readUInt16BE(pos + 2);
          if (segLen < 2) break;
          pos += 2 + segLen;
        }

        // Only real 8-bit baseline/extended/progressive previews are usable. DNG (and some other RAWs)
        // also store the sensor data itself as lossless JPEG (SOF3, 12–16 bit), which libvips cannot
        // decode, so it must never win over the real preview just because it has more pixels.
        // Streams without quantization tables (DQT) are kept and completed from jpegTables below.
        const isDecodablePreview = (sofMarker === 0xC0 || sofMarker === 0xC1 || sofMarker === 0xC2) &&
          precision === 8;

        if (isDecodablePreview && dims && dims.width > 0 && dims.height > 0 && sosPos > 0) {
          let eoi = -1;
          for (let j = sosPos + 2; j < len - 1; j++) {
            if (buffer[j] === 0xFF && buffer[j + 1] === 0xD9) {
              const testSlice = buffer.slice(i, j + 2);
              try {
                await sharp(testSlice).metadata();
                eoi = j + 2;
                break;
              } catch {}
            }
          }

          if (eoi > 0) {
            jpegs.push({
              start: i,
              end: eoi,
              width: dims.width,
              height: dims.height,
              pixels: dims.width * dims.height,
              abbreviated: !hasDqt
            });
            i = eoi - 1;
          }
        }
      }
    }

    if (jpegs.length === 0) return null;

    // Pick highest resolution preview JPEG that actually decodes (header-only metadata() is not enough:
    // a truncated or otherwise broken stream would pass it and then fail later with no fallback).
    jpegs.sort((a, b) => b.pixels - a.pixels);
    const candidateSlice = (c) => {
      if (!c.abbreviated) return buffer.subarray(c.start, c.end);
      if (!jpegTables) return null;
      return Buffer.concat([Buffer.from([0xFF, 0xD8]), jpegTables, buffer.subarray(c.start + 2, c.end)]);
    };
    let bestSlice = null;
    for (const candidate of jpegs) {
      const slice = candidateSlice(candidate);
      if (!slice) continue;
      try {
        // Tiny shrink-on-load decode (a few ms) proves the stream is really decodable.
        await sharp(slice).resize(64, 64, { fit: 'inside' }).toBuffer();
        bestSlice = slice;
        break;
      } catch (_) {}
    }
    if (!bestSlice) return null;
    let image = sharp(bestSlice);
    const origMeta = await image.metadata();

    if ((!rawOrientation || rawOrientation === 1) && origMeta.orientation && origMeta.orientation > 1) {
      rawOrientation = origMeta.orientation;
    }

    const angle = orientationToAngle(rawOrientation);
    let finalBuffer = bestSlice;
    let finalMeta = { ...origMeta, orientation: rawOrientation };
    finalMeta.format = path.extname(filePath).replace('.', '').toLowerCase();

    // If orientation requires physical rotation, rotate pixels so the image is guaranteed upright!
    if (angle > 0) {
      finalBuffer = await sharp(bestSlice).rotate(angle).jpeg({ quality: 92 }).toBuffer();
      image = sharp(finalBuffer);
      finalMeta.width = (angle === 90 || angle === 270) ? origMeta.height : origMeta.width;
      finalMeta.height = (angle === 90 || angle === 270) ? origMeta.width : origMeta.height;
    }

    return { image, metadata: finalMeta, buffer: finalBuffer, rawOrientation, angle, sensorDims: readTiffMaxDims(buffer) };
  } catch (err) {
    console.warn(`Failed to extract embedded JPEG from ${filePath}:`, err.message);
    return null;
  }
}

function isSamePhysicalFile(targetPath, sourcePath) {
  if (!targetPath || !sourcePath) return false;
  const isCaseInsensitive = process.platform === 'win32' || process.platform === 'darwin';

  const resTarget = path.resolve(targetPath);
  const resSource = path.resolve(sourcePath);

  if (isCaseInsensitive) {
    if (resTarget.toLowerCase() === resSource.toLowerCase()) return true;
  } else {
    if (resTarget === resSource) return true;
  }

  // Canonical realpath check for symlinks/aliases
  try {
    const realTarget = fs.existsSync(resTarget) ? fs.realpathSync(resTarget) : null;
    const realSource = fs.existsSync(resSource) ? fs.realpathSync(resSource) : null;
    if (realTarget && realSource) {
      if (isCaseInsensitive ? realTarget.toLowerCase() === realSource.toLowerCase() : realTarget === realSource) {
        return true;
      }
      const statTarget = fs.statSync(realTarget);
      const statSource = fs.statSync(realSource);
      if (statTarget.dev && statSource.dev && statTarget.ino && statSource.ino) {
        if (statTarget.dev === statSource.dev && statTarget.ino === statSource.ino) {
          return true;
        }
      }
    } else if (realSource && !realTarget) {
      if (isCaseInsensitive ? resTarget.toLowerCase() === realSource.toLowerCase() : resTarget === realSource) {
        return true;
      }
    }
  } catch (_) {}

  return false;
}

function isProtectedSourceFile(candidatePath, protectedSourcePaths) {
  if (!candidatePath || !protectedSourcePaths || protectedSourcePaths.size === 0) return false;
  for (const srcPath of protectedSourcePaths) {
    if (isSamePhysicalFile(candidatePath, srcPath)) {
      return true;
    }
  }
  return false;
}

async function loadSharpImage(filePath, sharp, { fullRaw = false } = {}) {
  if (isHeicPath(filePath)) {
    try {
      const decode = require('heic-decode');
      const fileBuffer = await fs.promises.readFile(filePath);
      const { width, height, data } = await decode({ buffer: fileBuffer });
      let image = sharp(Buffer.from(data), {
        raw: {
          width,
          height,
          channels: 4
        }
      });

      let orientation = 1;
      try {
        const headerMeta = await sharp(fileBuffer, { failOn: 'none' }).metadata();
        if (headerMeta && headerMeta.orientation) {
          orientation = headerMeta.orientation;
        }
      } catch (_) {}

      let finalWidth = width;
      let finalHeight = height;
      if (orientation === 3) {
        image = image.rotate(180);
      } else if (orientation === 6) {
        image = image.rotate(90);
        finalWidth = height;
        finalHeight = width;
      } else if (orientation === 8) {
        image = image.rotate(270);
        finalWidth = height;
        finalHeight = width;
      }

      return {
        image,
        metadata: {
          width: finalWidth,
          height: finalHeight,
          format: 'heic',
          channels: 4,
          size: fileBuffer.length,
          orientation: 1
        },
        buffer: fileBuffer
      };
    } catch (heicErr) {
      console.error(`heic-decode failed for ${filePath}:`, heicErr);
    }
  }

  if (isRawPath(filePath)) {
    // 1. High-fidelity embedded camera preview extraction (NEF, CR2, CR3, ARW, DNG, RAF, RW2, ORF)
    try {
      const extracted = await extractBestRawJpeg(filePath, sharp);
      if (extracted && extracted.image && extracted.metadata && extracted.metadata.width > 0) {
        if (fullRaw && await isRawPreviewTooSmall(filePath, extracted)) {
          const fullBuffer = await decodeRawFullViaSips(filePath);
          if (fullBuffer) {
            try {
              return await uprightSharpFromBuffer(fullBuffer, sharp, filePath);
            } catch (_) {}
          }
        }
        return { image: extracted.image, metadata: extracted.metadata };
      }
    } catch (rawExtractErr) {
      console.warn(`extractBestRawJpeg fallback for ${filePath}:`, rawExtractErr.message);
    }

    // 2. Fallback to sips on macOS
    if (process.platform === 'darwin') {
      const tmpOut = path.join(os.tmpdir(), `webpsize_raw_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.jpg`);
      try {
        await execFileAsync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', 'best', filePath, '--out', tmpOut]);
        if (fs.existsSync(tmpOut)) {
          const fileBuffer = await fs.promises.readFile(tmpOut);
          await fs.promises.unlink(tmpOut).catch(() => {});
          return await uprightSharpFromBuffer(fileBuffer, sharp, filePath);
        }
      } catch (sipsErr) {
        await fs.promises.unlink(tmpOut).catch(() => {});
      }
    }
  }

  if (isBmpPath(filePath)) {
    const fileBuffer = await fs.promises.readFile(filePath);
    const decoded = bmp.decode(fileBuffer);
    const rgba = Buffer.alloc(decoded.width * decoded.height * 4);
    const len = decoded.data.length;
    for (let i = 0; i < len; i += 4) {
      rgba[i] = decoded.data[i + 3];     // R
      rgba[i + 1] = decoded.data[i + 2]; // G
      rgba[i + 2] = decoded.data[i + 1]; // B
      rgba[i + 3] = (decoded.bitPP === 32 && decoded.data[i] !== 0) ? decoded.data[i] : 255; // A
    }
    const image = sharp(rgba, {
      raw: {
        width: decoded.width,
        height: decoded.height,
        channels: 4
      }
    });
    return {
      image,
      metadata: {
        width: decoded.width,
        height: decoded.height,
        format: 'bmp',
        channels: 4,
        size: fileBuffer.length
      }
    };
  }

  let image;
  let metadata;
  try {
    image = sharp(filePath);
    metadata = await image.metadata();
  } catch (pathError) {
    const buffer = await fs.promises.readFile(filePath);
    image = sharp(buffer);
    metadata = await image.metadata();
  }

  // Handle EXIF orientation: rotate pixel buffer to upright and normalize metadata dimensions
  if (metadata.orientation && metadata.orientation >= 5) {
    image = image.rotate();
    const tempW = metadata.width;
    metadata.width = metadata.height;
    metadata.height = tempW;
    metadata.orientation = 1;
  } else if (metadata.orientation && metadata.orientation > 1) {
    image = image.rotate();
    metadata.orientation = 1;
  }

  return { image, metadata };
}

function isRealCrop(crop) {
  if (!crop) return false;
  if (crop.aspectRatio === 'original') return false;
  if (crop.rect && typeof crop.rect.width === 'number' && typeof crop.rect.height === 'number') {
    const { x = 0, y = 0, width = 1, height = 1 } = crop.rect;
    if (x <= 0.005 && y <= 0.005 && width >= 0.995 && height >= 0.995) {
      return false;
    }
    return true;
  }
  if (crop.zoom && Number(crop.zoom) > 1.001) return true;
  if (crop.centerX !== undefined && Math.abs(crop.centerX - 0.5) > 0.01) return true;
  if (crop.centerY !== undefined && Math.abs(crop.centerY - 0.5) > 0.01) return true;
  return false;
}

// ─── Helper: calculate pixel extraction bounds from normalized or legacy crop ───
function getCropExtractBox(crop, origW, origH, targetAspect = null) {
  if (!crop || !isRealCrop(crop)) return null;
  if (!origW || !origH || origW <= 0 || origH <= 0) return null;

  // Format 1: Normalized rectangle { x, y, width, height } in range 0.0 .. 1.0
  if (crop.rect && typeof crop.rect.width === 'number' && typeof crop.rect.height === 'number') {
    let { x, y, width, height } = crop.rect;
    x = Math.max(0, Math.min(0.9999, Number(x) || 0));
    y = Math.max(0, Math.min(0.9999, Number(y) || 0));
    width = Math.max(0.0001, Math.min(1.0 - x, Number(width) || 1.0));
    height = Math.max(0.0001, Math.min(1.0 - y, Number(height) || 1.0));

    // Full uncropped image check - if covering full frame, return null (no cropping)
    if (x <= 0.001 && y <= 0.001 && width >= 0.999 && height >= 0.999) {
      return null;
    }

    let left = Math.round(x * origW);
    let top = Math.round(y * origH);
    let cropW = Math.round(width * origW);
    let cropH = Math.round(height * origH);

    // Strict clamping within original image boundary
    cropW = Math.max(1, Math.min(origW, cropW));
    cropH = Math.max(1, Math.min(origH, cropH));
    left = Math.max(0, Math.min(origW - cropW, left));
    top = Math.max(0, Math.min(origH - cropH, top));

    return { left, top, width: cropW, height: cropH };
  }

  // Format 2: Legacy center & zoom with targetAspect
  if (targetAspect) {
    const zoom = Math.max(1.0, Number(crop.zoom) || 1.0);
    const centerX = typeof crop.centerX === 'number' ? Math.max(0, Math.min(1, crop.centerX)) : 0.5;
    const centerY = typeof crop.centerY === 'number' ? Math.max(0, Math.min(1, crop.centerY)) : 0.5;

    const origAspect = origW / origH;
    let baseCropW, baseCropH;
    if (origAspect >= targetAspect) {
      baseCropH = origH;
      baseCropW = Math.round(origH * targetAspect);
    } else {
      baseCropW = origW;
      baseCropH = Math.round(origW / targetAspect);
    }

    const cropW = Math.max(1, Math.min(origW, Math.round(baseCropW / zoom)));
    const cropH = Math.max(1, Math.min(origH, Math.round(baseCropH / zoom)));

    const maxLeft = Math.max(0, origW - cropW);
    const maxTop = Math.max(0, origH - cropH);

    const left = Math.max(0, Math.min(maxLeft, Math.round(centerX * maxLeft)));
    const top = Math.max(0, Math.min(maxTop, Math.round(centerY * maxTop)));

    return { left, top, width: cropW, height: cropH };
  }

  return null;
}




// IPC handlers

// ─── Helper: apply output format encoding with improved settings ───────────────
function applyOutputFormat(image, outputFormat, settings) {
  const normFormat = (outputFormat === 'jpg') ? 'jpeg' : outputFormat;
  const quality = (settings.formatQualities && settings.formatQualities[normFormat] !== undefined)
    ? Number(settings.formatQualities[normFormat])
    : (settings.quality !== undefined ? Number(settings.quality) : 80);

  if (normFormat === 'jpeg') {
    // MozJPEG with progressive encoding, trellis quantization, and white background flattening for transparency (TC-COL-02)
    return image.flatten({ background: '#ffffff' }).jpeg({
      quality,
      mozjpeg: true,
      progressive: true,          // Progressive JPEG – smoother loading
      optimizeCoding: true,       // Huffman optimization – smaller without quality loss
      trellisQuantisation: true,  // Better quantization (mozjpeg feature)
      overshootDeringing: true,   // Reduce ringing artefacts on edges
      chromaSubsampling: '4:2:0', // Standard chroma subsampling
    });
  } else if (normFormat === 'png') {
    // PNG is lossless – never use palette for photos (destroys color depth)
    return image.png({
      compressionLevel: 9,   // Max lossless compression – smaller without quality loss
      palette: false,         // NEVER palette for photos (palette = 256 colors max)
      adaptiveFiltering: true, // Better compression on complex images
    });
  } else if (normFormat === 'avif') {
    // AVIF: 30–50% smaller than WebP at same quality
    return image.avif({
      quality,
      effort: 4,                    // 0–9; 4 = balanced speed/quality
      chromaSubsampling: '4:2:0',
    });
  } else {
    // Default: WebP with improved settings
    return image.webp({
      quality,
      alphaQuality: Math.min(quality + 10, 100), // Slightly higher alpha quality
      smartSubsample: true,     // Better chroma subsampling decision
      effort: 6,                // 0–6; higher = better compression (~10–20% smaller), slower
      preset: 'photo',          // Optimized for photographic content
    });
  }
}

// ─── Helper: apply sharpening after resize ────────────────────────────────────
function applySharpen(image, settings) {
  if (!settings.sharpeningEnabled) return image;
  // Photographic adaptive unsharp masking (tuned after professional editors like Zoner Photo Studio & Lightroom):
  // - strength: 1–30 (default 15)
  // - sigma: 0.65 to 1.05 px (optimal radius for downscaled photos, clearly restores crispness without halos)
  // - m1: 0.25 to 0.80 (adaptive texture enhancement for fine details like foliage, smoke, cloth, hair)
  // - m2: 1.40 to 3.60 (crisp edge micro-contrast)
  // - x1: 1.5 (smooth threshold avoiding noise amplification in flat areas)
  // - y2: 20.0, y3: 20.0 (preserves highlight/shadow dynamic range without clipping)
  const strength = Number(settings.sharpeningStrength ?? 15);
  const factor = Math.max(1, Math.min(30, strength)) / 30;
  const sigma = 0.65 + factor * 0.40;
  const m1 = 0.25 + factor * 0.55;
  const m2 = 1.40 + factor * 2.20;

  return image.sharpen({
    sigma,
    m1,
    m2,
    x1: 1.5,
    y2: 20.0,
    y3: 20.0,
  });
}

// ─── Helper: bounded search for target file size ─────────────────────────────
/**
 * Binary search to find highest quality matching targetFileSizeKB without exceeding it.
 * Strictly bounded: max 8 iterations.
 * Works entirely in memory with Sharp clone() – zero temporary disk files.
 * Parallel & concurrency safe.
 */
async function findOptimalQualityBuffer(image, outputFormat, settings) {
  const targetBytes = Math.max(1024, Math.round(Number(settings.targetFileSizeKB || 150) * 1024));
  const normFormat = outputFormat === 'jpg' ? 'jpeg' : outputFormat;
  const isLossless = normFormat === 'png';

  if (isLossless) {
    const candidate = applyOutputFormat(image.clone(), outputFormat, settings);
    const buf = await candidate.toBuffer();
    return {
      buffer: buf,
      quality: null,
      targetSizeMet: buf.length <= targetBytes,
      iterations: 1,
      targetBytes,
      actualBytes: buf.length
    };
  }

  const helperWithQuality = (q) => ({
    ...settings,
    quality: q,
    formatQualities: {
      ...(settings.formatQualities || {}),
      [normFormat]: q
    }
  });

  // 1. Check max quality (100) first
  const maxBuf = await applyOutputFormat(image.clone(), outputFormat, helperWithQuality(100)).toBuffer();
  if (maxBuf.length <= targetBytes) {
    return {
      buffer: maxBuf,
      quality: 100,
      targetSizeMet: true,
      iterations: 1,
      targetBytes,
      actualBytes: maxBuf.length
    };
  }

  // 2. Check min quality (1)
  const minBuf = await applyOutputFormat(image.clone(), outputFormat, helperWithQuality(1)).toBuffer();
  if (minBuf.length > targetBytes) {
    // Unattainable limit: even lowest possible quality creates a larger file
    return {
      buffer: minBuf,
      quality: 1,
      targetSizeMet: false,
      iterations: 2,
      targetBytes,
      actualBytes: minBuf.length
    };
  }

  // 3. Binary search in range [2, 99]
  let low = 2;
  let high = 99;
  let bestQuality = 1;
  let bestBuffer = minBuf;
  let iterations = 2;
  const MAX_ITERATIONS = 8;

  while (low <= high && iterations < MAX_ITERATIONS) {
    const mid = Math.floor((low + high) / 2);
    const candidateBuf = await applyOutputFormat(image.clone(), outputFormat, helperWithQuality(mid)).toBuffer();
    iterations++;

    if (candidateBuf.length <= targetBytes) {
      bestQuality = mid;
      bestBuffer = candidateBuf;
      low = mid + 1; // Try higher quality
    } else {
      high = mid - 1; // Exceeds target, lower quality
    }
  }

  return {
    buffer: bestBuffer,
    quality: bestQuality,
    targetSizeMet: bestBuffer.length <= targetBytes,
    iterations,
    targetBytes,
    actualBytes: bestBuffer.length
  };
}

// ─── Helper: convert single file (supports multiple output formats in one run) ─────────────────────────────
async function convertSingleFile(file, fileIndex, total, settings, sharp, hasMultipleSources = false, batchContext = null) {
  // Normalize active formats list
  const rawFormats = (settings.isMultiFormat && Array.isArray(settings.formats) && settings.formats.length > 0)
    ? settings.formats
    : [settings.format || (Array.isArray(settings.formats) && settings.formats[0]) || 'webp'];
  const activeFormats = [];
  for (const f of rawFormats) {
    const norm = (f === 'jpg') ? 'jpeg' : f;
    if (['webp', 'jpeg', 'png', 'avif'].includes(norm) && !activeFormats.includes(norm)) {
      activeFormats.push(norm);
    }
  }
  if (activeFormats.length === 0) activeFormats.push('webp');

  mainWindow.webContents.send('conversion-progress', {
    fileIndex: fileIndex,
    fileName: file.name,
    status: 'converting',
    formats: activeFormats
  });

  if (!file.path || !fs.existsSync(file.path)) {
    throw new Error('ERR_FILE_NOT_FOUND');
  }

  let image;
  let metadata;

  try {
    const loaded = await loadSharpImage(file.path, sharp, { fullRaw: true });
    image = loaded.image;
    metadata = loaded.metadata;
  } catch (loadError) {
    if (loadError.code === 'ENOENT' || loadError.message.includes('ENOENT') || (file.path && !fs.existsSync(file.path))) {
      throw new Error('ERR_FILE_NOT_FOUND');
    }
    throw new Error(`Cannot open: ${loadError.message}`);
  }

  // Color Profile: Force sRGB if not keeping original profile
  if (!settings.keepColorProfile) {
    image = image.toColorspace('srgb');
  }

  // Crops & Resize Pipeline:
  // Strictly honor explicit file crop from state; fresh queue files never resurrect stale crops from disk
  const fileCrop = isRealCrop(file.crop) ? file.crop : null;
  const isSocialPreset = settings.socialPreset && settings.socialPreset.width && settings.socialPreset.height;

  let targetWidth = metadata.width;
  let targetHeight = metadata.height;

  if (isSocialPreset) {
    const presetW = parseInt(settings.socialPreset.width, 10);
    const presetH = parseInt(settings.socialPreset.height, 10);
    const targetAspect = presetW / presetH;

    const extractBox = getCropExtractBox(fileCrop || { centerX: 0.5, centerY: 0.5, zoom: 1.0 }, metadata.width, metadata.height, targetAspect);
    if (extractBox) {
      image = image.extract(extractBox);
      metadata.width = extractBox.width;
      metadata.height = extractBox.height;
    }

    image = image.resize(presetW, presetH, {
      kernel: 'lanczos3'
    });

    targetWidth = presetW;
    targetHeight = presetH;
  } else {
    // Non-social export: apply individual photographic crop if defined
    if (fileCrop) {
      const extractBox = getCropExtractBox(fileCrop, metadata.width, metadata.height);
      if (extractBox) {
        image = image.extract(extractBox);
        targetWidth = extractBox.width;
        targetHeight = extractBox.height;
      }
    }

    // Proportional resize if enabled
    if (settings.resize && settings.maxSize) {
      const maxDim = Math.max(targetWidth, targetHeight);
      if (maxDim > settings.maxSize) {
        const aspect = targetWidth / targetHeight;
        if (targetWidth > targetHeight) {
          targetWidth = settings.maxSize;
          targetHeight = Math.round(targetWidth / aspect);
        } else {
          targetHeight = settings.maxSize;
          targetWidth = Math.round(targetHeight * aspect);
        }
        image = image.resize(targetWidth, targetHeight, {
          withoutEnlargement: true,
          kernel: 'lanczos3', // Best quality downscaling kernel
        });
      }
    }
  }

  // Sharpening after resize (consistent across preview and export for all formats)
  image = applySharpen(image, settings);

  // Watermark (adapted to actual output dimensions)
  if (settings.watermark && settings.watermark.enabled) {
    image = await applyWatermark(image, { width: targetWidth, height: targetHeight }, settings);
  }

  // Metadata retention
  if (settings.keepMetadata) {
    image = image.withMetadata();
  }

  // Destination folder calculation (common across all formats of this file)
  let outDir;
  let rootExportDir;
  const isFromFolder = Boolean(file.rootDir || file.rootName || hasMultipleSources);
  const rootName = file.rootName || (file.rootDir ? path.basename(file.rootDir) : (file.path ? path.basename(path.dirname(file.path)) : null));
  const relDir = file.relDir || '';

  // Smart folder override: if multiple sources exist and user did NOT check useCustomFolderOutput,
  // ignore any leftover settings.outputDir from previous sessions!
  const effectiveOutputDir = (hasMultipleSources && !settings.useCustomFolderOutput)
    ? null
    : (settings.outputDir || null);

  if (isFromFolder && rootName) {
    const exportFolderName = `${rootName} - WebPsize`;
    if (effectiveOutputDir) {
      if (settings.createSubfolder) {
        rootExportDir = path.join(effectiveOutputDir, exportFolderName);
      } else {
        rootExportDir = effectiveOutputDir;
      }
      outDir = path.join(rootExportDir, relDir);
    } else {
      const parentDir = file.rootDir ? path.dirname(file.rootDir) : path.dirname(path.dirname(file.path));
      rootExportDir = path.join(parentDir, exportFolderName);
      outDir = path.join(rootExportDir, relDir);
    }
  } else {
    // Single file or loose files
    const exportFolderName = 'Export WebPsize';
    if (effectiveOutputDir) {
      if (settings.createSubfolder) {
        if (path.basename(effectiveOutputDir) === exportFolderName) {
          rootExportDir = effectiveOutputDir;
        } else {
          rootExportDir = path.join(effectiveOutputDir, exportFolderName);
        }
      } else {
        rootExportDir = effectiveOutputDir;
      }
      outDir = rootExportDir;
    } else if (file.isFromClipboard) {
      // Pasted screenshot saved to Desktop/Export WebPsize by default
      const defaultExportBase = app.getPath('desktop') || app.getPath('pictures') || (file.path ? path.dirname(file.path) : process.cwd());
      rootExportDir = path.join(defaultExportBase, exportFolderName);
      outDir = rootExportDir;
    } else if (file.path) {
      const parentDir = path.dirname(file.path);
      if (path.basename(parentDir) === exportFolderName) {
        rootExportDir = parentDir;
      } else {
        rootExportDir = path.join(parentDir, exportFolderName);
      }
      outDir = rootExportDir;
    } else {
      rootExportDir = null;
      outDir = './';
    }
  }

  console.log(`[Export] Target: "${outDir}" (createSubfolder: ${Boolean(settings.createSubfolder)}, customDir: "${settings.outputDir || 'none'}")`);

  // Ensure directory exists and is writable
  try {
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }
    fs.accessSync(outDir, fs.constants.W_OK);
  } catch (dirErr) {
    console.error('Failed to create or access output dir', dirErr);
    throw new Error('ERR_PERMISSION_DENIED');
  }

  let originalSize = file.size;
  if (!originalSize && file.path && fs.existsSync(file.path)) {
    try { originalSize = fs.statSync(file.path).size; } catch (_) {}
  }

  const template = settings.filenameTemplate || '{name}';
  const webOptimization = Boolean(settings.webOptimization);

  const variants = [];

  const normKey = (p) => {
    const res = path.resolve(p);
    return (process.platform === 'win32' || process.platform === 'darwin') ? res.toLowerCase() : res;
  };
  const claimedPaths = (batchContext && batchContext.claimedOutputPaths) || new Set();
  const protectedPaths = (batchContext && batchContext.protectedSourcePaths) || new Set(file.path ? [file.path] : []);
  if (file.path) protectedPaths.add(file.path);

  // Files of one chunk are processed in parallel. To keep same-batch collision naming deterministic
  // (the file earlier in the queue gets "foto.webp", later ones "_1", "_2"…), output names are reserved
  // in queue order: wait until the previous file has reserved its names. Encoding itself stays parallel.
  const prevClaimGate = batchContext && batchContext.claimGates ? batchContext.claimGates[fileIndex - 1] : null;
  if (prevClaimGate) await prevClaimGate.promise;

  // Pass 1: decide and reserve the output path of every format variant
  const plans = [];
  try {
  for (let vIdx = 0; vIdx < activeFormats.length; vIdx++) {
    const outputFormat = activeFormats[vIdx];
    let outExt = 'webp';
    if (outputFormat === 'jpeg' || outputFormat === 'jpg') outExt = 'jpg';
    if (outputFormat === 'png') outExt = 'png';
    if (outputFormat === 'avif') outExt = 'avif';

    const formattedBase = formatFilenameBase({
      originalName: file.name,
      template,
      targetWidth,
      targetHeight,
      outExt,
      counter: fileIndex + 1,
      webOptimization
    });

    let outName = `${formattedBase}.${outExt}`;
    let outPath = path.join(outDir, outName);

    // 1. Critical Source Protection Guard: Original images MUST NEVER be overwritten!
    let isSourceCollision = isProtectedSourceFile(outPath, protectedPaths);
    if (isSourceCollision) {
      console.warn(`[WebPsize Safety Guard] Output path would overwrite protected source file "${outPath}". Safely renaming to avoid data loss.`);
      outName = `${formattedBase}_converted.${outExt}`;
      outPath = path.join(outDir, outName);
      let convCounter = 1;
      while (isProtectedSourceFile(outPath, protectedPaths) || fs.existsSync(outPath) || claimedPaths.has(normKey(outPath))) {
        outName = `${formattedBase}_converted_${convCounter}.${outExt}`;
        outPath = path.join(outDir, outName);
        convCounter++;
      }
    }

    // 2a. Collision with an output already written by THIS batch (e.g. foto.jpg + foto.png -> foto.webp):
    //     always rename, whatever the collision setting — 'overwrite'/'skip' only apply to files that existed before.
    //     Only paths claimed by this batch are avoided here; a pre-existing file at the new name is then
    //     handled by the user's collision setting below (so repeated 'overwrite' exports reuse foto_1, not foto_2…).
    if (claimedPaths.has(normKey(outPath))) {
      let counter = 1;
      while (isProtectedSourceFile(outPath, protectedPaths) || claimedPaths.has(normKey(outPath))) {
        outName = `${formattedBase}_${counter}.${outExt}`;
        outPath = path.join(outDir, outName);
        counter++;
      }
    }

    // 2b. Standard collision handling per format variant for pre-existing non-source files
    if (fs.existsSync(outPath)) {
      if (settings.filenameCollision === 'skip') {
        plans.push({ vIdx, outputFormat, outPath, skip: true });
        continue;
      } else if (settings.filenameCollision === 'rename') {
        let counter = 1;
        while (isProtectedSourceFile(outPath, protectedPaths) || fs.existsSync(outPath) || claimedPaths.has(normKey(outPath))) {
          outName = `${formattedBase}_${counter}.${outExt}`;
          outPath = path.join(outDir, outName);
          counter++;
        }
      }
      // 'overwrite' – allowed ONLY for non-source output files!
    }

    // Final safety assert right before reserving and writing
    if (isProtectedSourceFile(outPath, protectedPaths)) {
      throw new Error(`CRITICAL_ABORT: Refusing to overwrite protected source photo: ${outPath}`);
    }

    claimedPaths.add(normKey(outPath));
    plans.push({ vIdx, outputFormat, outPath, skip: false });
  }
  } finally {
    // Let the next file in the queue reserve its names (also when this one failed)
    const myClaimGate = batchContext && batchContext.claimGates ? batchContext.claimGates[fileIndex] : null;
    if (myClaimGate) myClaimGate.resolve();
  }

  // Pass 2: encode each chosen format safely using the shared prepared image pipeline
  for (const plan of plans) {
    const { vIdx, outputFormat, outPath } = plan;

    if (plan.skip) {
      variants.push({
        format: outputFormat,
        status: 'skipped',
        outPath,
        outDir,
        rootExportDir
      });
      mainWindow.webContents.send('conversion-progress', {
        fileIndex: fileIndex,
        fileName: file.name,
        format: outputFormat,
        status: 'skipped',
        outPath,
        isVariant: true,
        totalVariants: activeFormats.length,
        variantIndex: vIdx
      });
      continue;
    }

    try {
      let targetResult = null;
      if (settings.sizeMode === 'targetSize') {
        targetResult = await findOptimalQualityBuffer(image.clone(), outputFormat, settings);
        await fs.promises.writeFile(outPath, targetResult.buffer);
      } else {
        const candidate = applyOutputFormat(image.clone(), outputFormat, settings);
        await candidate.toFile(outPath);
      }

      const stats = fs.statSync(outPath);
      const normFormat = outputFormat === 'jpg' ? 'jpeg' : outputFormat;
      const formatQuality = (settings.formatQualities && settings.formatQualities[normFormat] !== undefined)
        ? Number(settings.formatQualities[normFormat])
        : (settings.quality !== undefined ? Number(settings.quality) : 80);

      const variantResult = {
        format: outputFormat,
        status: 'success',
        originalSize: originalSize || 0,
        newSize: stats.size,
        outPath: outPath,
        outDir: outDir,
        rootExportDir: rootExportDir,
        sizeMode: settings.sizeMode || 'quality',
        targetFileSizeKB: settings.targetFileSizeKB,
        targetSizeMet: targetResult ? targetResult.targetSizeMet : null,
        finalQuality: targetResult ? targetResult.quality : formatQuality
      };
      variants.push(variantResult);

      mainWindow.webContents.send('conversion-progress', {
        fileIndex: fileIndex,
        fileName: file.name,
        format: outputFormat,
        status: 'done',
        originalSize: originalSize || 0,
        newSize: stats.size,
        outPath: outPath,
        isVariant: true,
        totalVariants: activeFormats.length,
        variantIndex: vIdx,
        sizeMode: settings.sizeMode || 'quality',
        targetFileSizeKB: settings.targetFileSizeKB,
        targetSizeMet: targetResult ? targetResult.targetSizeMet : null,
        finalQuality: targetResult ? targetResult.quality : formatQuality
      });
    } catch (fmtErr) {
      console.error(`Error encoding format ${outputFormat} for ${file.name}:`, fmtErr);
      let errorMsg = fmtErr.message || 'Encode error';
      if (
        fmtErr.code === 'EACCES' ||
        fmtErr.code === 'EPERM' ||
        fmtErr.code === 'EROFS' ||
        fmtErr.code === 'EBUSY' ||
        errorMsg === 'ERR_PERMISSION_DENIED' ||
        errorMsg.includes('EACCES') ||
        errorMsg.includes('EPERM') ||
        errorMsg.includes('EROFS') ||
        errorMsg.includes('EBUSY') ||
        errorMsg.includes('busy') ||
        errorMsg.includes('locked') ||
        errorMsg.includes('unable to open for write') ||
        errorMsg.includes('write error') ||
        errorMsg.includes('permission') ||
        errorMsg.includes('read-only')
      ) {
        errorMsg = 'ERR_PERMISSION_DENIED';
      } else if (fmtErr.code === 'ENOENT' || errorMsg === 'ERR_FILE_NOT_FOUND' || errorMsg.includes('ERR_FILE_NOT_FOUND') || (file.path && !fs.existsSync(file.path))) {
        errorMsg = 'ERR_FILE_NOT_FOUND';
      } else if (errorMsg.includes('Image to composite must have same dimensions or smaller')) {
        errorMsg = 'ERR_COMPOSITE_TOO_LARGE';
      } else if (errorMsg.includes('unsupported image format') || errorMsg.includes('Cannot open') || errorMsg.includes('corrupt') || errorMsg.includes('VipsJpeg')) {
        errorMsg = 'ERR_UNSUPPORTED_FORMAT';
      }

      variants.push({
        format: outputFormat,
        status: 'error',
        error: errorMsg,
        outPath
      });

      mainWindow.webContents.send('conversion-progress', {
        fileIndex: fileIndex,
        fileName: file.name,
        format: outputFormat,
        status: 'error',
        error: errorMsg,
        isVariant: true,
        totalVariants: activeFormats.length,
        variantIndex: vIdx
      });
    }
  }

  const anySuccess = variants.some(v => v.status === 'success');
  const allSkipped = variants.length > 0 && variants.every(v => v.status === 'skipped');
  const allErrors = variants.length > 0 && variants.every(v => v.status === 'error');

  const firstSuccess = variants.find(v => v.status === 'success') || variants[0] || {};

  return {
    status: anySuccess ? 'success' : (allSkipped ? 'skipped' : 'error'),
    variants,
    fileName: file.name,
    filePath: file.path,
    originalSize: originalSize || 0,
    newSize: variants.filter(v => v.status === 'success').reduce((acc, v) => acc + (v.newSize || 0), 0),
    outPath: firstSuccess.outPath,
    outDir: outDir,
    rootExportDir: rootExportDir,
    sizeMode: settings.sizeMode || 'quality',
    targetFileSizeKB: settings.targetFileSizeKB
  };
}

// "Stop conversion": checked before each chunk starts; photos already being processed are finished
let conversionCancelRequested = false;
ipcMain.handle('cancel-conversion', () => {
  conversionCancelRequested = true;
  return true;
});

ipcMain.handle('convert-images', async (event, { files, settings }) => {
  const batchStartTime = Date.now();
  conversionCancelRequested = false;
  let cancelled = false;
  let processedCount = 0;
  // Input photos whose every output was written (or skipped as already existing): leave the queue on stop
  const completedPaths = [];
  let successCount = 0;
  let errorCount = 0;
  let skippedCount = 0;
  let totalOriginalBytes = 0;
  // Original size counted once per successful OUTPUT: fair savings baseline for multi-format exports
  let comparableOriginalBytes = 0;
  let totalOutputBytes = 0;
  const outputDirs = new Set();
  const total = files.length;
  const sharp = require('sharp');

  // Normalize active formats list
  const rawFormats = (settings.isMultiFormat && Array.isArray(settings.formats) && settings.formats.length > 0)
    ? settings.formats
    : [settings.format || (Array.isArray(settings.formats) && settings.formats[0]) || 'webp'];
  const activeFormats = [];
  for (const f of rawFormats) {
    const norm = (f === 'jpg') ? 'jpeg' : f;
    if (['webp', 'jpeg', 'png', 'avif'].includes(norm) && !activeFormats.includes(norm)) {
      activeFormats.push(norm);
    }
  }
  if (activeFormats.length === 0) activeFormats.push('webp');

  const formatStats = {};
  for (const fmt of activeFormats) {
    formatStats[fmt] = { successCount: 0, errorCount: 0, skippedCount: 0, totalOutputBytes: 0, bytes: 0, success: 0, error: 0 };
  }

  // Smart folder detection: check if files originate from multiple source folders
  const uniqueSourceDirs = new Set(
    files.map(f => f.path ? path.dirname(f.path) : '').filter(Boolean)
  );
  const hasMultipleSources = uniqueSourceDirs.size > 1;

  const failedFiles = [];
  const skippedFiles = [];
  const CONCURRENCY = 4;
  let targetMetCount = 0;
  let targetUnmetCount = 0;

  // Batch context for source protection and concurrency reservation
  const batchContext = {
    protectedSourcePaths: new Set(files.map(f => f.path).filter(Boolean)),
    claimedOutputPaths: new Set(),
    // One gate per file: resolved once that file has reserved its output names (see convertSingleFile)
    claimGates: files.map(() => {
      let resolve;
      const promise = new Promise(r => { resolve = r; });
      return { promise, resolve };
    })
  };

  // Process in chunks of CONCURRENCY
  for (let chunkStart = 0; chunkStart < total; chunkStart += CONCURRENCY) {
    if (conversionCancelRequested) {
      cancelled = true;
      break;
    }
    const chunk = files.slice(chunkStart, chunkStart + CONCURRENCY);
    processedCount += chunk.length;

    const results = await Promise.allSettled(
      chunk.map((file, idx) =>
        convertSingleFile(file, chunkStart + idx, total, settings, sharp, hasMultipleSources, batchContext)
          // A file that fails before reserving its names must not block the next one
          .finally(() => batchContext.claimGates[chunkStart + idx].resolve())
          .catch(error => {
            console.error(`Error converting ${file.name}:`, error);
            let errorMsg = error.message || 'Unknown error';
            if (
              error.code === 'EACCES' ||
              error.code === 'EPERM' ||
              error.code === 'EROFS' ||
              error.code === 'EBUSY' ||
              errorMsg === 'ERR_PERMISSION_DENIED' ||
              errorMsg.includes('EACCES') ||
              errorMsg.includes('EPERM') ||
              errorMsg.includes('EROFS') ||
              errorMsg.includes('EBUSY') ||
              errorMsg.includes('busy') ||
              errorMsg.includes('locked') ||
              errorMsg.includes('unable to open for write') ||
              errorMsg.includes('write error') ||
              errorMsg.includes('permission') ||
              errorMsg.includes('read-only')
            ) {
              errorMsg = 'ERR_PERMISSION_DENIED';
            } else if (error.code === 'ENOENT' || errorMsg === 'ERR_FILE_NOT_FOUND' || errorMsg.includes('ENOENT') || errorMsg.includes('ERR_FILE_NOT_FOUND') || (file.path && !fs.existsSync(file.path))) {
              errorMsg = 'ERR_FILE_NOT_FOUND';
            } else if (errorMsg.includes('Image to composite must have same dimensions or smaller')) {
              errorMsg = 'ERR_COMPOSITE_TOO_LARGE';
            } else if (errorMsg.includes('unsupported image format') || errorMsg.includes('Cannot open') || errorMsg.includes('corrupt') || errorMsg.includes('VipsJpeg')) {
              errorMsg = 'ERR_UNSUPPORTED_FORMAT';
            }
            
            // Mark all formats as failed for this un-openable file
            for (const fmt of activeFormats) {
              if (formatStats[fmt]) formatStats[fmt].errorCount++;
              failedFiles.push({
                name: file.name,
                path: file.path,
                format: fmt,
                error: errorMsg
              });
            }

            mainWindow.webContents.send('conversion-progress', {
              fileIndex: chunkStart + idx,
              fileName: file.name,
              status: 'error',
              error: errorMsg,
              formats: activeFormats
            });
            return { status: 'error', error: errorMsg, fileName: file.name, filePath: file.path };
          })
      )
    );

    results.forEach((result, idx) => {
      const val = result.status === 'fulfilled' ? result.value : { status: 'error' };
      const variants = Array.isArray(val.variants) ? val.variants : [];
      const fileDone = variants.length > 0
        ? variants.every(v => v.status === 'success' || v.status === 'skipped')
        : (val.status === 'success' || val.status === 'skipped');
      if (fileDone && chunk[idx] && chunk[idx].path) completedPaths.push(chunk[idx].path);

      if (val.outDir || val.rootExportDir) {
        const dir = val.rootExportDir || val.outDir;
        if (dir) outputDirs.add(dir);
      }

      // Add original bytes once per input photo
      if (val.originalSize) {
        totalOriginalBytes += val.originalSize;
      }

      // Tally variant-level stats
      if (Array.isArray(val.variants) && val.variants.length > 0) {
        for (const variant of val.variants) {
          const fmt = variant.format || 'unknown';
          if (!formatStats[fmt]) {
            formatStats[fmt] = { successCount: 0, errorCount: 0, skippedCount: 0, totalOutputBytes: 0, bytes: 0, success: 0, error: 0 };
          }
          if (variant.status === 'success') {
            successCount++;
            totalOutputBytes += (variant.newSize || 0);
            comparableOriginalBytes += (variant.originalSize || val.originalSize || 0);
            formatStats[fmt].successCount++;
            formatStats[fmt].success++;
            formatStats[fmt].totalOutputBytes += (variant.newSize || 0);
            formatStats[fmt].bytes += (variant.newSize || 0);

            if (variant.sizeMode === 'targetSize') {
              if (variant.targetSizeMet) {
                targetMetCount++;
              } else {
                targetUnmetCount++;
              }
            }
          } else if (variant.status === 'skipped') {
            skippedCount++;
            formatStats[fmt].skippedCount++;
            skippedFiles.push({
              name: val.fileName || 'unknown',
              path: val.filePath || '',
              format: fmt,
              reason: 'ALREADY_EXISTS'
            });
          } else if (variant.status === 'error') {
            errorCount++;
            formatStats[fmt].errorCount++;
            formatStats[fmt].error++;
            failedFiles.push({
              name: val.fileName || 'unknown',
              path: val.filePath || '',
              format: fmt,
              error: variant.error || 'Encode error'
            });
          }
        }
      } else if (val.status === 'success') {
        successCount++;
        totalOutputBytes += (val.newSize || 0);
      } else if (val.status === 'skipped') {
        skippedCount++;
      } else if (val.status === 'error') {
        errorCount += activeFormats.length;
      }
    });
  }

  // Determine export folder(s)
  const uniqueExportDirs = Array.from(outputDirs).filter(d => fs.existsSync(d));

  let targetDir = null;
  const effectiveBatchOutputDir = (hasMultipleSources && !settings.useCustomFolderOutput) ? null : settings.outputDir;
  if (uniqueExportDirs.length === 1) {
    targetDir = uniqueExportDirs[0];
  } else if (uniqueExportDirs.length > 1) {
    if (effectiveBatchOutputDir && fs.existsSync(effectiveBatchOutputDir)) {
      targetDir = effectiveBatchOutputDir;
    } else {
      targetDir = uniqueExportDirs[0];
    }
  }

  // Post-conversion actions: Auto-open ONLY if exactly 1 export folder!
  // Per user rule: if multiple folders, DO NOT auto-open automatically!
  if (successCount > 0 && settings.openOutputFolder && uniqueExportDirs.length === 1) {
    const { shell } = require('electron');
    shell.openPath(uniqueExportDirs[0]);
  }

  const durationMs = Date.now() - batchStartTime;

  return {
    successCount,
    errorCount,
    skippedCount,
    failedFiles,
    skippedFiles,
    // On stop, the statistics describe the photos that were actually processed
    totalFiles: cancelled ? processedCount : total,
    totalOutputFiles: (cancelled ? processedCount : total) * activeFormats.length,
    cancelled,
    notStartedCount: cancelled ? total - processedCount : 0,
    completedPaths,
    totalOriginalBytes,
    comparableOriginalBytes,
    totalOutputBytes,
    durationMs,
    outputDir: targetDir,
    outputDirs: uniqueExportDirs,
    formats: activeFormats,
    formatStats,
    sizeMode: settings.sizeMode || 'quality',
    targetFileSizeKB: settings.targetFileSizeKB,
    targetMetCount,
    targetUnmetCount
  };
});

// Native About panel + application menu (macOS). Rebuilt whenever the UI language changes.
function buildAppMenu() {
  const { Menu } = require('electron');
  if (process.platform !== 'darwin') {
    // Windows/Linux: Ensure no menu is set
    Menu.setApplicationMenu(null);
    return;
  }

  app.setAboutPanelOptions({
    applicationName: 'WebPsize',
    applicationVersion: app.getVersion(),
    version: app.getVersion(),
    copyright: `Copyright © 2026 David Kopal (dakop.cz)\n${tMain('aboutCredit')}`,
    credits: 'Web:\nhttps://dakop.cz',
    website: 'https://dakop.cz'
  });

  const template = [
    {
      label: app.name,
      submenu: [
        { role: 'about', label: tMain('menuAbout') },
        { type: 'separator' },
        { role: 'services', label: tMain('menuServices') },
        { type: 'separator' },
        { role: 'hide', label: tMain('menuHide') },
        { role: 'hideOthers', label: tMain('menuHideOthers') },
        { role: 'unhide', label: tMain('menuUnhide') },
        { type: 'separator' },
        { role: 'quit', label: tMain('menuQuit') }
      ]
    },
    {
      label: tMain('menuFile'),
      submenu: [
        {
          label: tMain('menuOpenFiles'),
          accelerator: 'CmdOrCtrl+O',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-open-file');
            }
          }
        },
        {
          label: tMain('menuOpenFolder'),
          accelerator: 'CmdOrCtrl+Shift+O',
          click: () => {
            if (mainWindow) {
              mainWindow.webContents.send('menu-open-folder');
            }
          }
        },
        { type: 'separator' },
        { role: 'quit', label: tMain('menuQuit') }
      ]
    },
    {
      label: tMain('menuEdit'),
      submenu: [
        { role: 'undo', label: tMain('menuUndo') },
        { role: 'redo', label: tMain('menuRedo') },
        { type: 'separator' },
        { role: 'cut', label: tMain('menuCut') },
        { role: 'copy', label: tMain('menuCopy') },
        {
          label: tMain('menuPaste'),
          accelerator: 'CmdOrCtrl+V',
          click: (menuItem, browserWindow) => {
            if (browserWindow) {
              browserWindow.webContents.paste();
              browserWindow.webContents.send('menu-paste');
            }
          }
        },
        { role: 'selectAll', label: tMain('menuSelectAll') }
      ]
    },
    {
      label: tMain('menuView'),
      submenu: [
        { role: 'reload', label: tMain('menuReload') },
        { role: 'forceReload', label: tMain('menuForceReload') },
        { role: 'toggleDevTools', label: tMain('menuDevTools') },
        { type: 'separator' },
        { role: 'resetZoom', label: tMain('menuResetZoom') },
        { role: 'zoomIn', label: tMain('menuZoomIn') },
        { role: 'zoomOut', label: tMain('menuZoomOut') },
        { type: 'separator' },
        { role: 'togglefullscreen', label: tMain('menuFullscreen') }
      ]
    },
    {
      label: tMain('menuWindow'),
      submenu: [
        { role: 'minimize', label: tMain('menuMinimize') },
        { role: 'zoom', label: tMain('menuZoom') },
        { role: 'close', label: tMain('menuClose') }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

ipcMain.on('set-app-language', (event, lang) => {
  const next = lang === 'en' ? 'en' : 'cs';
  if (next === appLanguage) return;
  appLanguage = next;
  buildAppMenu();
});

ipcMain.handle('open-file-dialog', async () => {
  const { dialog } = require('electron');
  const isMac = process.platform === 'darwin';
  const result = await dialog.showOpenDialog(mainWindow, {
    buttonLabel: tMain('dialogOpen'),
    properties: isMac
      ? ['openFile', 'openDirectory', 'multiSelections']
      : ['openFile', 'multiSelections'],
    ...(isMac ? {} : {
      filters: [
        { name: tMain('filterSupported'), extensions: SUPPORTED_EXTENSIONS.map(e => e.replace('.', '')) },
        { name: tMain('filterBitmap'), extensions: BITMAP_EXTENSIONS.map(e => e.replace('.', '')) },
        { name: tMain('filterRaw'), extensions: RAW_EXTENSIONS.map(e => e.replace('.', '')) },
        { name: tMain('filterAll'), extensions: ['*'] }
      ]
    })
  });
  return result.filePaths;
});

// Folder Support Logic
// fs and path are already required at top


function isSupportedImage(filePath, allowRaw = true) {
  const ext = path.extname(filePath).toLowerCase();
  if (allowRaw) {
    return SUPPORTED_EXTENSIONS.includes(ext);
  }
  return BITMAP_EXTENSIONS.includes(ext);
}

// Recursive scanner (Async) - supports format counts, subfolders, and unsupported file tracking
async function scanDirectoryRecursive(dirPath, fileList = [], throwOnError = false, allowRaw = true, collector = null, rootPath = null) {
  try {
    const effectiveRoot = rootPath || dirPath;
    const items = await fs.promises.readdir(dirPath, { withFileTypes: true });
    for (const item of items) {
      if (item.name.startsWith('.')) continue; // Skip hidden (.DS_Store, .git, etc.)
      const fullPath = path.join(dirPath, item.name);
      if (item.isDirectory()) {
        if (collector && collector.subfolders) {
          const rel = path.relative(effectiveRoot, fullPath);
          if (rel) collector.subfolders.add(rel);
        }
        await scanDirectoryRecursive(fullPath, fileList, false, allowRaw, collector, effectiveRoot);
      } else if (item.isFile()) {
        const ext = path.extname(fullPath).toLowerCase();
        if (isSupportedImage(fullPath, allowRaw)) {
          fileList.push(fullPath);
          if (collector && collector.formatCounts) {
            const rawExt = ext.replace('.', '').toUpperCase();
            const cleanExt = (rawExt === 'JPEG') ? 'JPG' : rawExt;
            collector.formatCounts[cleanExt] = (collector.formatCounts[cleanExt] || 0) + 1;
          }
        } else {
          // Track non-image user files, ignoring system metadata like Thumbs.db
          const lower = item.name.toLowerCase();
          if (lower !== 'thumbs.db' && lower !== 'desktop.ini') {
            if (collector) {
              const rawExt = ext ? ext.replace('.', '').toUpperCase() : 'OTHER';
              if (collector.unsupportedTypes) {
                collector.unsupportedTypes[rawExt] = (collector.unsupportedTypes[rawExt] || 0) + 1;
              }
              if (collector.unsupported) {
                collector.unsupported.push({
                  path: fullPath,
                  name: item.name,
                  reason: 'ERR_UNSUPPORTED_FORMAT',
                  ext: rawExt
                });
              }
            }
          }
        }
      }
    }
  } catch (e) {
    if (throwOnError) throw e;
    console.warn(`Could not read directory ${dirPath}:`, e);
  }
  return fileList;
}

ipcMain.handle('select-folder', async () => {
  const { dialog } = require('electron');
  const result = await dialog.showOpenDialog(mainWindow, {
    buttonLabel: tMain('dialogSelectFolder'),
    properties: ['openDirectory', 'multiSelections']
  });

  if (result.canceled || result.filePaths.length === 0) return null;

  const allFiles = [];
  const seenPaths = new Set();
  for (const folderPath of result.filePaths) {
    const rootName = path.basename(folderPath);
    const files = await scanDirectoryRecursive(folderPath);
    for (const f of files) {
      if (!seenPaths.has(f)) {
        seenPaths.add(f);
        allFiles.push({
          path: f,
          rootDir: folderPath,
          rootName: rootName,
          relDir: path.relative(folderPath, path.dirname(f))
        });
      }
    }
  }
  return allFiles;
});

ipcMain.handle('select-output-folder', async () => {
  const { dialog } = require('electron');
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory', 'createDirectory']
  });
  if (result.canceled || result.filePaths.length === 0) return null;
  return result.filePaths[0];
});

ipcMain.handle('scan-dropped-paths', async (event, paths) => {
  const allFiles = [];
  const seenPaths = new Set();
  let unsupported = [];
  let scannedFolders = 0;
  const collector = {
    formatCounts: {},
    subfolders: new Set(),
    unsupportedTypes: {},
    unsupported: []
  };

  // Filter out redundant nested paths
  // E.g. if '/Parent' and '/Parent/Sub' are both present, '/Parent/Sub' is already scanned by '/Parent'
  const normalizedPaths = [...new Set((paths || []).filter(Boolean).map(p => path.resolve(p)))];
  normalizedPaths.sort((a, b) => a.length - b.length);
  const cleanPaths = [];
  for (const p of normalizedPaths) {
    const isSub = cleanPaths.some(parent => p.startsWith(parent + path.sep));
    if (!isSub) {
      cleanPaths.push(p);
    }
  }

  for (const p of cleanPaths) {
    try {
      const stats = await fs.promises.stat(p);

      if (stats.isDirectory()) {
        scannedFolders++;
        const rootName = path.basename(p);
        try {
          const folderFiles = await scanDirectoryRecursive(p, [], true, true, collector, p);
          for (const f of folderFiles) {
            if (!seenPaths.has(f)) {
              seenPaths.add(f);
              allFiles.push({
                path: f,
                rootDir: p,
                rootName: rootName,
                relDir: path.relative(p, path.dirname(f))
              });
            }
          }
        } catch (scanErr) {
          unsupported.push({
            path: p,
            name: path.basename(p),
            reason: 'ERR_SCAN_FAILED'
          });
        }
      } else if (stats.isFile()) {
        const ext = path.extname(p).toLowerCase();
        if (isSupportedImage(p)) {
          if (!seenPaths.has(p)) {
            seenPaths.add(p);
            allFiles.push({
              path: p,
              rootDir: null,
              rootName: null,
              relDir: ''
            });
            const rawExt = ext.replace('.', '').toUpperCase();
            const cleanExt = (rawExt === 'JPEG') ? 'JPG' : rawExt;
            collector.formatCounts[cleanExt] = (collector.formatCounts[cleanExt] || 0) + 1;
          }
        } else {
          const rawExt = ext ? ext.replace('.', '').toUpperCase() : 'OTHER';
          collector.unsupportedTypes[rawExt] = (collector.unsupportedTypes[rawExt] || 0) + 1;
          unsupported.push({
            path: p,
            name: path.basename(p),
            reason: 'ERR_UNSUPPORTED_FORMAT',
            ext: rawExt
          });
        }
      } else {
        unsupported.push({
          path: p,
          name: path.basename(p),
          reason: 'ERR_UNKNOWN_TYPE'
        });
      }
    } catch (err) {
      console.warn(`Could not stat path ${p}:`, err);
    }
  }

  // Combine top-level unsupported with folder unsupported
  const allUnsupported = [...unsupported, ...collector.unsupported];

  return {
    files: allFiles,
    unsupported: allUnsupported,
    scannedFolders,
    formatCounts: collector.formatCounts,
    subfolders: Array.from(collector.subfolders),
    unsupportedTypes: collector.unsupportedTypes
  };
});

let lastWatermarkDir = null;

ipcMain.handle('select-watermark-image', async () => {
  const { dialog } = require('electron');
  const dialogOptions = {
    properties: ['openFile'],
    filters: [
      { name: tMain('filterImages'), extensions: ['png', 'svg', 'jpg', 'jpeg'] }
    ]
  };
  if (lastWatermarkDir && fs.existsSync(lastWatermarkDir)) {
    dialogOptions.defaultPath = lastWatermarkDir;
  }
  const result = await dialog.showOpenDialog(mainWindow, dialogOptions);
  if (result.filePaths && result.filePaths.length > 0) {
    lastWatermarkDir = path.dirname(result.filePaths[0]);
    return result.filePaths[0];
  }
  return null;
});

ipcMain.handle('show-item-in-folder', async (event, fullPath) => {
  const { shell } = require('electron');
  if (fullPath && fs.existsSync(fullPath)) {
    shell.showItemInFolder(fullPath);
    return true;
  }
  return false;
});

ipcMain.handle('open-external', async (event, url) => {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      const { shell } = require('electron');
      await shell.openExternal(url);
      return true;
    }
  } catch (_) {}
  console.warn('[WebPsize Security] Blocked unauthorized external URL protocol:', url);
  return false;
});

// Update check, download and install (see updater.cjs)
require('./updater.cjs').setup(() => mainWindow);

ipcMain.handle('open-folder', async (event, folderPath) => {
  const { shell } = require('electron');
  if (Array.isArray(folderPath)) {
    for (const p of folderPath) {
      if (p && typeof p === 'string' && fs.existsSync(p)) {
        await shell.openPath(p);
      }
    }
    return true;
  }
  if (folderPath && typeof folderPath === 'string' && fs.existsSync(folderPath)) {
    await shell.openPath(folderPath);
    return true;
  }
  return false;
});

async function fetchSingleImageMetadata(filePath, sharp, fs) {
  try {
    let size = 0;
    try {
      const stats = await fs.promises.stat(filePath);
      size = stats.size;
    } catch (statErr) {
      console.warn(`Could not stat file ${filePath}`, statErr);
    }

    let width;
    let height;
    if (isBmpPath(filePath)) {
      const fileBuffer = await fs.promises.readFile(filePath);
      const decoded = bmp.decode(fileBuffer);
      width = decoded.width;
      height = decoded.height;
    } else if (isRawPath(filePath)) {
      try {
        const extracted = await extractBestRawJpeg(filePath, sharp);
        if (extracted && extracted.metadata && extracted.metadata.width > 400) {
          width = extracted.metadata.width;
          height = extracted.metadata.height;
          // Export renders small-preview RAWs (drones…) in full – report the size the export will have.
          // Windows: starting the RAW engine is slow, so the size comes from the RAW header and the
          // engine is only warmed up in the background for the coming preview / export.
          const isWin = process.platform === 'win32';
          if (await isRawPreviewTooSmall(filePath, extracted, { spawnAllowed: !isWin })) {
            if (isWin) prewarmWindowsRawWorker();
            const full = isWin ? extracted.sensorDims : await getSystemRawDims(filePath);
            if (full) {
              const swap = (extracted.rawOrientation || 1) >= 5;
              width = swap ? full.height : full.width;
              height = swap ? full.width : full.height;
            }
          }
        }
      } catch {}

      if (!width || !height || (width <= 400 && height <= 400)) {
        if (process.platform === 'darwin') {
          try {
            const { stdout } = await execFileAsync('/usr/bin/sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', filePath]);
            const wMatch = stdout.match(/pixelWidth:\s*(\d+)/);
            const hMatch = stdout.match(/pixelHeight:\s*(\d+)/);
            const sw = wMatch ? parseInt(wMatch[1], 10) : 0;
            const sh = hMatch ? parseInt(hMatch[1], 10) : 0;
            if (sw > 400) {
              width = sw;
              height = sh;
            }
          } catch {}
        }
      }

      if (!width || !height || (width <= 400 && height <= 400)) {
        try {
          const loaded = await loadSharpImage(filePath, sharp);
          width = loaded.metadata.width;
          height = loaded.metadata.height;
        } catch {}
      }

      if (!width || !height) {
        width = 6000;
        height = 4000;
      }
    } else {
      const metadata = await sharp(filePath, { failOn: 'none', sequentialRead: true }).metadata();
      width = metadata.width;
      height = metadata.height;
      if (metadata.orientation && metadata.orientation >= 5) {
        width = metadata.height;
        height = metadata.width;
      }
    }

    // Determine orientation
    let orientation = 'square';
    if (width > height) orientation = 'landscape';
    if (height > width) orientation = 'portrait';

    return {
      path: filePath,
      width,
      height,
      orientation,
      size: size
    };
  } catch (e) {
    console.error(`Failed to read metadata for ${filePath}`, e);
    return { path: filePath, error: 'ERR_UNSUPPORTED_FORMAT' };
  }
}

ipcMain.handle('get-images-metadata', async (event, filePaths) => {
  if (!Array.isArray(filePaths) || filePaths.length === 0) return [];
  const sharp = require('sharp');
  const fs = require('fs');

  const concurrency = Math.max(4, Math.min(16, (os.cpus().length || 4) * 2));
  const results = new Array(filePaths.length);
  let nextIdx = 0;

  const worker = async () => {
    while (nextIdx < filePaths.length) {
      const idx = nextIdx++;
      results[idx] = await fetchSingleImageMetadata(filePaths[idx], sharp, fs);
    }
  };

  await Promise.all(Array.from({ length: Math.min(concurrency, filePaths.length) }, () => worker()));
  return results;
});

// Helper for Watermark Logic (reused for preview & conversion)
async function applyWatermark(image, metadata, settings) {
  if (!settings.watermark || !settings.watermark.enabled) return image;
  const wm = settings.watermark;
  const targetWidth = metadata && metadata.width ? metadata.width : 0;
  const targetHeight = metadata && metadata.height ? metadata.height : 0;
  if (targetWidth <= 0 || targetHeight <= 0) return image;

  const configuredPadX = wm.paddingX !== undefined ? wm.paddingX : (wm.padding !== undefined ? wm.padding : 20);
  const configuredPadY = wm.paddingY !== undefined ? wm.paddingY : (wm.padding !== undefined ? wm.padding : 20);

  const composites = [];
  const sharp = require('sharp');

  try {
    if (wm.type === 'text' && wm.text) {
      // Dynamic padding: clamp padding so it leaves room for text
      let padX = Math.min(configuredPadX, Math.floor(targetWidth * 0.15));
      let padY = Math.min(configuredPadY, Math.floor(targetHeight * 0.15));
      padX = Math.max(0, padX);
      padY = Math.max(0, padY);

      // Base font size: % of height (default 5%)
      const scaleVal = wm.fontSize !== undefined ? wm.fontSize : 5;
      let fontSize = Math.max(8, Math.round(targetHeight * (scaleVal / 100)));

      const safeText = String(wm.text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      // Smart text length constraint: if text would overflow width, scale down font size
      const maxAvailableWidth = Math.max(20, targetWidth - (padX * 2));
      const approxCharWidth = fontSize * 0.62;
      const totalEstimatedTextWidth = safeText.length * approxCharWidth;
      if (totalEstimatedTextWidth > maxAvailableWidth) {
        fontSize = Math.max(8, Math.floor(fontSize * (maxAvailableWidth / totalEstimatedTextWidth)));
      }

      let textAnchor = 'start';
      let x = padX;
      let y = padY;
      let dy = '1em'; // hanging baseline approximation

      // Horizontal
      if (wm.position.includes('right')) {
        textAnchor = 'end';
        x = targetWidth - padX;
      } else if (wm.position.includes('center') || wm.position === 'top-center' || wm.position === 'bottom-center') {
        textAnchor = 'middle';
        x = Math.round(targetWidth / 2);
      }

      // Vertical
      if (wm.position.includes('bottom')) {
        y = targetHeight - padY;
        dy = '0'; // Baseline is bottom
      } else if (wm.position === 'center' || wm.position === 'center-left' || wm.position === 'center-right') {
        y = Math.round(targetHeight / 2);
        dy = '0.35em'; // Approximate vertical centering
      }

      const opacityVal = typeof wm.opacity === 'number' ? Math.max(0, Math.min(100, wm.opacity)) : 100;

      const svg = `
            <svg width="${targetWidth}" height="${targetHeight}" version="1.1" xmlns="http://www.w3.org/2000/svg">
              <text 
                 x="${x}" 
                 y="${y}" 
                 text-anchor="${textAnchor}" 
                 dy="${dy}"
                 fill="${wm.color || '#ffffff'}" 
                 font-family="Arial, sans-serif" 
                 font-size="${fontSize}px"
                 opacity="${opacityVal / 100}"
                 style="text-shadow: 0px 2px 4px rgba(0,0,0,0.5);"
              >${safeText}</text>
            </svg>
          `;
      composites.push({ input: Buffer.from(svg) });

    } else if (wm.type === 'image' && wm.imagePath) {
      if (!fs.existsSync(wm.imagePath)) {
        console.warn('Watermark image file does not exist:', wm.imagePath);
        return image;
      }

      const rawWm = sharp(wm.imagePath);
      const wmRawMeta = await rawWm.metadata();
      const rawW = wmRawMeta.width || 100;
      const rawH = wmRawMeta.height || 100;
      const logoAspect = rawW / rawH;

      // Desired scale: % of targetWidth (default 20%)
      const imgScaleVal = wm.imageScale !== undefined ? wm.imageScale : 20;

      // Smart boundary protection: Logo must never exceed 85% of targetWidth or targetHeight
      const maxAllowedW = Math.max(10, Math.floor(targetWidth * 0.85));
      const maxAllowedH = Math.max(10, Math.floor(targetHeight * 0.85));

      let finalWmW = Math.round(targetWidth * (imgScaleVal / 100));
      let finalWmH = Math.round(finalWmW / logoAspect);

      // If height overflows maxAllowedH, scale down proportionally
      if (finalWmH > maxAllowedH) {
        finalWmH = maxAllowedH;
        finalWmW = Math.round(finalWmH * logoAspect);
      }
      // If width overflows maxAllowedW, scale down proportionally
      if (finalWmW > maxAllowedW) {
        finalWmW = maxAllowedW;
        finalWmH = Math.round(finalWmW / logoAspect);
      }

      // Absolute safety clamp: strictly smaller than target dimensions
      finalWmW = Math.max(1, Math.min(finalWmW, targetWidth - 2));
      finalWmH = Math.max(1, Math.min(finalWmH, targetHeight - 2));

      // Smart padding: clamp padding so logo + padding never exceeds target dimensions
      const maxPadX = Math.max(0, Math.floor((targetWidth - finalWmW) / 2));
      const maxPadY = Math.max(0, Math.floor((targetHeight - finalWmH) / 2));
      let padX = Math.min(configuredPadX, maxPadX);
      let padY = Math.min(configuredPadY, maxPadY);
      padX = Math.max(0, padX);
      padY = Math.max(0, padY);

      let top = padY;
      let left = padX;

      if (wm.position.includes('bottom')) {
        top = targetHeight - finalWmH - padY;
      } else if (wm.position === 'center' || wm.position === 'center-left' || wm.position === 'center-right') {
        top = Math.round((targetHeight - finalWmH) / 2);
      }

      if (wm.position.includes('right')) {
        left = targetWidth - finalWmW - padX;
      } else if (wm.position === 'center' || wm.position === 'top-center' || wm.position === 'bottom-center') {
        left = Math.round((targetWidth - finalWmW) / 2);
      }

      // Hard clamp bounds: 0 <= left <= targetWidth - finalWmW, 0 <= top <= targetHeight - finalWmH
      left = Math.max(0, Math.min(left, targetWidth - finalWmW));
      top = Math.max(0, Math.min(top, targetHeight - finalWmH));

      const opacityVal = typeof wm.opacity === 'number' ? Math.max(0, Math.min(100, wm.opacity)) : 100;

      const wmBuffer = await rawWm
        .resize(finalWmW, finalWmH, { fit: 'fill' })
        .ensureAlpha(1) // opacity is applied once below via dest-in (avoid double fade for logos without alpha)
        .composite([{
          input: Buffer.from([255, 255, 255, Math.round(255 * (opacityVal / 100))]),
          raw: { width: 1, height: 1, channels: 4 },
          tile: true,
          blend: 'dest-in'
        }])
        // Always PNG: a JPG logo would otherwise be re-encoded as JPEG, which drops the alpha channel
        // and turns the semi-transparent logo into a dark rectangle.
        .png()
        .toBuffer();

      composites.push({
        input: wmBuffer,
        top: top,
        left: left
      });
    }

    if (composites.length > 0) {
      // Execute composite safely and return new Sharp instance with composited buffer
      const compositedBuffer = await image.composite(composites).toBuffer();
      return sharp(compositedBuffer);
    }
  } catch (e) {
    console.error("Watermark apply error (safely bypassed):", e);
  }
  return image;
}

ipcMain.handle('generate-preview', async (event, { filePath, settings, crop }) => {
  const sharp = require('sharp');
  const outputFormat = settings.format || (Array.isArray(settings.formats) && settings.formats[0]) || 'webp';

  try {
    const loaded = await loadSharpImage(filePath, sharp, { fullRaw: true });
    let image = loaded.image;
    const metadata = loaded.metadata;

    // Resize & Crop Logic – mirrors convertSingleFile: only crop if explicitly passed
    const activeCrop = isRealCrop(crop) ? crop : null;
    const isSocialPreset = settings.socialPreset && settings.socialPreset.width && settings.socialPreset.height;

    let targetWidth = metadata.width;
    let targetHeight = metadata.height;

    if (isSocialPreset) {
      const presetW = parseInt(settings.socialPreset.width, 10);
      const presetH = parseInt(settings.socialPreset.height, 10);
      const targetAspect = presetW / presetH;

      const extractBox = getCropExtractBox(activeCrop || { centerX: 0.5, centerY: 0.5, zoom: 1.0 }, metadata.width, metadata.height, targetAspect);
      if (extractBox) {
        image = image.extract(extractBox);
        metadata.width = extractBox.width;
        metadata.height = extractBox.height;
      }

      image = image.resize(presetW, presetH, {
        kernel: 'lanczos3'
      });

      targetWidth = presetW;
      targetHeight = presetH;
    } else {
      if (activeCrop) {
        const extractBox = getCropExtractBox(activeCrop, metadata.width, metadata.height);
        if (extractBox) {
          image = image.extract(extractBox);
          targetWidth = extractBox.width;
          targetHeight = extractBox.height;
        }
      }

      if (settings.resize && settings.maxSize) {
        const maxDim = Math.max(targetWidth, targetHeight);
        if (maxDim > settings.maxSize) {
          const aspect = targetWidth / targetHeight;
          if (targetWidth > targetHeight) {
            targetWidth = settings.maxSize;
            targetHeight = Math.round(targetWidth / aspect);
          } else {
            targetHeight = settings.maxSize;
            targetWidth = Math.round(targetHeight * aspect);
          }
          image = image.resize(targetWidth, targetHeight, {
            withoutEnlargement: true,
            kernel: 'lanczos3',
          });
        }
      }
    }

    // FIX: sRGB conversion – assign result back (was missing previously)
    if (!settings.keepColorProfile) {
      image = image.toColorspace('srgb');
    }

    // Materialize resized/color-corrected buffer so watermark can work on correct dimensions
    const resizedBuffer = await image.toBuffer();
    let previewImg = sharp(resizedBuffer);
    const previewMeta = await previewImg.metadata();

    // Watermark is rendered client-side at 60 FPS in PreviewPanel.jsx overlay,
    // so we avoid baking it here to eliminate slider lag and double-rendering.
    // previewImg = await applyWatermark(previewImg, previewMeta, settings);

    // Apply sharpening (mirrors actual conversion)
    previewImg = applySharpen(previewImg, settings);

    // Apply format encoding – use same improved settings as real conversion
    const effectiveQuality = (settings.isMultiFormat && settings.formatQualities && settings.formatQualities[outputFormat] !== undefined)
      ? Number(settings.formatQualities[outputFormat])
      : Number(settings.quality !== undefined ? settings.quality : 80);

    let outputBuffer;
    let previewQuality = effectiveQuality;
    let targetSizeMet = null;

    if (settings.sizeMode === 'targetSize') {
      const targetRes = await findOptimalQualityBuffer(previewImg, outputFormat, settings);
      outputBuffer = targetRes.buffer;
      previewQuality = targetRes.quality;
      targetSizeMet = targetRes.targetSizeMet;
    } else {
      // For AVIF preview use lower effort for snappy live preview (effort:2 vs 4)
      if (outputFormat === 'avif') {
        previewImg = previewImg.avif({ quality: effectiveQuality, effort: 2, chromaSubsampling: '4:2:0' });
      } else {
        previewImg = applyOutputFormat(previewImg, outputFormat, settings);
      }
      outputBuffer = await previewImg.toBuffer();
    }

    let mime = 'image/webp';
    if (outputFormat === 'jpeg' || outputFormat === 'jpg') mime = 'image/jpeg';
    if (outputFormat === 'png') mime = 'image/png';
    if (outputFormat === 'avif') mime = 'image/avif';

    const dataUrl = `data:${mime};base64,${outputBuffer.toString('base64')}`;

    return {
      url: dataUrl,
      size: outputBuffer.length,
      width: previewMeta.width,
      height: previewMeta.height,
      finalQuality: previewQuality,
      targetSizeMet: targetSizeMet,
      format: outputFormat,
      filePath: filePath
    };

  } catch (e) {
    console.error('Preview generation failed', e);
    return null;
  }
});

ipcMain.on('show-context-menu', (event, { index, filePath, labels }) => {
  const { Menu, MenuItem, shell } = require('electron');
  const menu = new Menu();
  const isMac = process.platform === 'darwin';

  const showLabel = labels?.showInFolder || (isMac ? tMain('showInFinder') : tMain('showInExplorer'));
  const removeLabel = labels?.removeFromQueue || 'Odstranit z fronty';

  menu.append(new MenuItem({
    label: showLabel,
    click: () => shell.showItemInFolder(filePath)
  }));

  menu.append(new MenuItem({ type: 'separator' }));

  menu.append(new MenuItem({
    label: removeLabel,
    click: () => mainWindow.webContents.send('menu-action', { action: 'remove', index })
  }));

  menu.popup({ window: mainWindow });
});

ipcMain.handle('show-notification', (event, { title, body, type }) => {
  const { dialog, nativeImage } = require('electron');
  const path = require('path');

  let icon = null;

  // Only use custom warning icon for errors (default)
  if (!type || type === 'error') {
    // Load custom icon to ensure instant appearance (avoid system icon fetch)
    // Use __dirname to locate the icon relative to the main process file
    let iconPath = path.join(__dirname, 'warning.png');
    icon = nativeImage.createFromPath(iconPath);
  }

  dialog.showMessageBox(mainWindow, {
    type: type === 'info' ? 'info' : 'none', // Use 'info' type for success/info messages
    title: title,
    message: title,
    detail: body,
    buttons: ['OK'],
    noLink: true,
    icon: icon
  });
});

// ==========================================
// BROWSER MODE: IPC Handlers & Storage
// ==========================================

const ratingsDbPath = path.join(app.getPath('userData'), 'webpsize_ratings.json');
let ratingsCache = null;
let ratingsSaveTimeout = null;

function loadRatingsDb() {
  if (ratingsCache !== null) return ratingsCache;
  try {
    if (fs.existsSync(ratingsDbPath)) {
      const data = fs.readFileSync(ratingsDbPath, 'utf8');
      ratingsCache = JSON.parse(data);
    } else {
      ratingsCache = {};
    }
  } catch (err) {
    console.warn('Failed to load ratings DB, resetting cache', err);
    ratingsCache = {};
  }
  return ratingsCache;
}

function saveRatingsDbImmediately() {
  if (ratingsSaveTimeout) {
    clearTimeout(ratingsSaveTimeout);
    ratingsSaveTimeout = null;
  }
  try {
    if (ratingsCache) {
      fs.writeFileSync(ratingsDbPath, JSON.stringify(ratingsCache, null, 2), 'utf8');
    }
  } catch (err) {
    console.error('Failed to save ratings DB immediately', err);
  }
}

function scheduleSaveRatings() {
  saveRatingsDbImmediately();
}

function getXmpSidecarPath(filePath) {
  if (!filePath || typeof filePath !== 'string') return null;
  const parsed = path.parse(filePath);
  // Standard sidecar: DSC_0042.xmp
  const sidecarStandard = path.join(parsed.dir, `${parsed.name}.xmp`);
  // Full extension sidecar: DSC_0042.CR3.xmp
  const sidecarFull = filePath + '.xmp';

  if (fs.existsSync(sidecarFull)) return sidecarFull;
  return sidecarStandard;
}

function insertIntoDescription(xmlContent, tagsToInsert) {
  if (/<\/rdf:Description>/i.test(xmlContent)) {
    return xmlContent.replace(/<\/rdf:Description>/i, `   ${tagsToInsert}\n </rdf:Description>`);
  } else if (/<rdf:Description\b[^>]*\/>/i.test(xmlContent)) {
    return xmlContent.replace(/(<rdf:Description\b[^>]*)\/>/i, `$1>\n   ${tagsToInsert}\n </rdf:Description>`);
  } else if (/<\/rdf:RDF>/i.test(xmlContent)) {
    const block = `  <rdf:Description rdf:about="" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:xmpDM="http://ns.adobe.com/xmp/1.0/DynamicMedia/">\n   ${tagsToInsert}\n  </rdf:Description>\n`;
    return xmlContent.replace(/<\/rdf:RDF>/i, `${block} </rdf:RDF>`);
  }
  return xmlContent;
}

function updateXmpContent(originalContent, { rating, colorLabel, flag }) {
  let content = originalContent;

  if (/<rdf:Description\b[^>]*>/i.test(content)) {
    if (!content.includes('xmlns:xmp=')) {
      content = content.replace(/(<rdf:Description\b)/i, '$1 xmlns:xmp="http://ns.adobe.com/xap/1.0/"');
    }
    if ((flag !== undefined) && !content.includes('xmlns:xmpDM=')) {
      content = content.replace(/(<rdf:Description\b)/i, '$1 xmlns:xmpDM="http://ns.adobe.com/xmp/1.0/DynamicMedia/"');
    }
  }

  // 1. Rating
  if (rating !== undefined && rating !== null) {
    const safeRating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    if (/<xmp:Rating>.*?<\/xmp:Rating>/i.test(content)) {
      content = content.replace(/<xmp:Rating>.*?<\/xmp:Rating>/gi, `<xmp:Rating>${safeRating}</xmp:Rating>`);
    } else if (/xmp:Rating=["'].*?["']/i.test(content)) {
      content = content.replace(/xmp:Rating=["'].*?["']/gi, `xmp:Rating="${safeRating}"`);
    } else {
      content = insertIntoDescription(content, `<xmp:Rating>${safeRating}</xmp:Rating>`);
    }
  }

  // 2. Color label (Red, Yellow, Green, Blue)
  if (colorLabel !== undefined) {
    const labelMap = { red: 'Red', yellow: 'Yellow', green: 'Green', blue: 'Blue' };
    const labelVal = colorLabel && labelMap[colorLabel.toLowerCase()] ? labelMap[colorLabel.toLowerCase()] : null;

    if (labelVal) {
      if (/<xmp:Label>.*?<\/xmp:Label>/i.test(content)) {
        content = content.replace(/<xmp:Label>.*?<\/xmp:Label>/gi, `<xmp:Label>${labelVal}</xmp:Label>`);
      } else if (/xmp:Label=["'].*?["']/i.test(content)) {
        content = content.replace(/xmp:Label=["'].*?["']/gi, `xmp:Label="${labelVal}"`);
      } else {
        content = insertIntoDescription(content, `<xmp:Label>${labelVal}</xmp:Label>`);
      }
    } else {
      content = content.replace(/\s*<xmp:Label>.*?<\/xmp:Label>/gi, '');
      content = content.replace(/\s*xmp:Label=["'].*?["']/gi, '');
    }
  }

  // 3. Flag (Pick, Reject, Unflagged) using Adobe standard xmpDM:pick & xmpDM:good
  if (flag !== undefined) {
    content = content.replace(/\s*<xmpDM:pick>.*?<\/xmpDM:pick>/gi, '');
    content = content.replace(/\s*xmpDM:pick=["'].*?["']/gi, '');
    content = content.replace(/\s*<xmpDM:good>.*?<\/xmpDM:good>/gi, '');
    content = content.replace(/\s*xmpDM:good=["'].*?["']/gi, '');

    if (flag === 'pick') {
      content = insertIntoDescription(content, `<xmpDM:pick>1</xmpDM:pick>\n   <xmpDM:good>True</xmpDM:good>`);
    } else if (flag === 'reject') {
      content = insertIntoDescription(content, `<xmpDM:pick>-1</xmpDM:pick>\n   <xmpDM:good>False</xmpDM:good>`);
    }
  }

  return content;
}

function generateNewXmp({ rating = 0, colorLabel = null, flag = 'unflagged' }) {
  const labelMap = { red: 'Red', yellow: 'Yellow', green: 'Green', blue: 'Blue' };
  const labelVal = colorLabel && labelMap[colorLabel.toLowerCase()] ? labelMap[colorLabel.toLowerCase()] : null;
  const safeRating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));

  const innerLines = [];
  if (safeRating > 0) innerLines.push(`   <xmp:Rating>${safeRating}</xmp:Rating>`);
  if (labelVal) innerLines.push(`   <xmp:Label>${labelVal}</xmp:Label>`);
  if (flag === 'pick') {
    innerLines.push(`   <xmpDM:pick>1</xmpDM:pick>`);
    innerLines.push(`   <xmpDM:good>True</xmpDM:good>`);
  } else if (flag === 'reject') {
    innerLines.push(`   <xmpDM:pick>-1</xmpDM:pick>`);
    innerLines.push(`   <xmpDM:good>False</xmpDM:good>`);
  }

  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="WebPsize">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:xmp="http://ns.adobe.com/xap/1.0/"
    xmlns:xmpDM="http://ns.adobe.com/xmp/1.0/DynamicMedia/">
${innerLines.join('\n')}
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>
`;
}

function safeAtomicRename(tmpPath, targetPath) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      fs.renameSync(tmpPath, targetPath);
      return true;
    } catch (rErr) {
      if (attempt === 2) {
        try { fs.unlinkSync(tmpPath); } catch {}
        throw rErr;
      }
      // Short pause to allow transient OS file locks (e.g. Windows Defender/indexer) to clear
      const start = Date.now();
      while (Date.now() - start < 30) {}
    }
  }
  return false;
}

function writeXmpSidecar(filePath, metaOrRating) {
  try {
    if (!filePath || typeof filePath !== 'string') return;
    const meta = typeof metaOrRating === 'object' && metaOrRating !== null
      ? metaOrRating
      : { rating: metaOrRating };

    const targetXmpPath = getXmpSidecarPath(filePath);
    if (!targetXmpPath) return;

    if (fs.existsSync(targetXmpPath)) {
      const original = fs.readFileSync(targetXmpPath, 'utf8');
      const updated = updateXmpContent(original, meta);
      const tmpPath = `${targetXmpPath}.tmp.${Date.now()}`;
      fs.writeFileSync(tmpPath, updated, 'utf8');
      safeAtomicRename(tmpPath, targetXmpPath);
    } else {
      const safeRating = Math.max(0, Math.min(5, Math.round(Number(meta.rating) || 0)));
      const hasColor = Boolean(meta.colorLabel);
      const isFlagged = meta.flag === 'pick' || meta.flag === 'reject';

      if (safeRating === 0 && !hasColor && !isFlagged) {
        return; // Don't create empty XMP if all values are default
      }

      const newXmp = generateNewXmp(meta);
      const tmpPath = `${targetXmpPath}.tmp.${Date.now()}`;
      fs.writeFileSync(tmpPath, newXmp, 'utf8');
      safeAtomicRename(tmpPath, targetXmpPath);
    }
  } catch (err) {
    console.warn(`[WebPsize] Could not write XMP sidecar for ${filePath}:`, err.message);
    notifyXmpWriteFailure(filePath, err);
  }
}

// Tell the UI that a sidecar could not be written (read-only folder, permissions…), at most once per 5 s
let lastXmpFailureNoticeAt = 0;
function notifyXmpWriteFailure(filePath, err) {
  const now = Date.now();
  if (now - lastXmpFailureNoticeAt < 5000) return;
  lastXmpFailureNoticeAt = now;
  try {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('xmp-write-failed', {
        fileName: path.basename(String(filePath || '')),
        error: (err && (err.code || err.message)) || 'unknown'
      });
    }
  } catch {}
}

function extractXmpMetadata(metadata, filePath) {
  const result = { rating: null, colorLabel: null, flag: null };

  const parseString = (str) => {
    if (!str || typeof str !== 'string') return;

    // Rating
    if (result.rating === null) {
      const rMatch = str.match(/<xmp:Rating>([0-5])<\/xmp:Rating>/i) ||
                     str.match(/xmp:Rating=["']([0-5])["']/i);
      if (rMatch) result.rating = parseInt(rMatch[1], 10);
    }

    // Color Label
    if (result.colorLabel === null) {
      const lMatch = str.match(/<xmp:Label>([^<]+)<\/xmp:Label>/i) ||
                     str.match(/xmp:Label=["']([^"']+)["']/i);
      if (lMatch) {
        const raw = lMatch[1].trim().toLowerCase();
        if (['red', 'yellow', 'green', 'blue'].includes(raw)) {
          result.colorLabel = raw;
        }
      }
    }

    // Flag (Pick / Reject)
    if (result.flag === null) {
      const pMatch = str.match(/<xmpDM:pick>(-?1|0)<\/xmpDM:pick>/i) ||
                     str.match(/xmpDM:pick=["'](-?1|0)["']/i);
      const gMatch = str.match(/<xmpDM:good>(True|False)<\/xmpDM:good>/i) ||
                     str.match(/xmpDM:good=["'](True|False)["']/i);
      if (pMatch) {
        const val = pMatch[1];
        if (val === '1') result.flag = 'pick';
        else if (val === '-1') result.flag = 'reject';
        else if (val === '0') result.flag = 'unflagged';
      } else if (gMatch) {
        const val = gMatch[1];
        if (val === 'True') result.flag = 'pick';
        else if (val === 'False') result.flag = 'reject';
      }
    }
  };

  // 1. External sidecar file first
  if (filePath) {
    try {
      const sidecarPath = getXmpSidecarPath(filePath);
      if (sidecarPath && fs.existsSync(sidecarPath)) {
        const content = fs.readFileSync(sidecarPath, 'utf8');
        parseString(content);
      }
    } catch {
      // Ignore read error
    }
  }

  // 2. Embedded XMP in image metadata if still missing
  if (metadata && metadata.xmp) {
    try {
      parseString(metadata.xmp.toString('utf8'));
    } catch {
      // Ignore embedded XMP error
    }
  }

  return result;
}

function extractXmpRating(metadata, filePath) {
  const meta = extractXmpMetadata(metadata, filePath);
  return meta.rating;
}

const thumbnailCache = new Map();
const MAX_THUMBNAIL_CACHE = 3000;

function setThumbnailCache(key, value) {
  if (thumbnailCache.size >= MAX_THUMBNAIL_CACHE) {
    const firstKey = thumbnailCache.keys().next().value;
    thumbnailCache.delete(firstKey);
  }
  thumbnailCache.set(key, value);
}

// Persistent on-disk thumbnail cache
let thumbnailDiskDir = null;
function getThumbnailDiskDir() {
  if (!thumbnailDiskDir) {
    thumbnailDiskDir = path.join(app.getPath('userData'), 'thumbnail_cache');
    try {
      if (!fs.existsSync(thumbnailDiskDir)) {
        fs.mkdirSync(thumbnailDiskDir, { recursive: true });
      }
    } catch (e) {
      console.warn('[WebPsize] Could not create thumbnail_cache dir:', e.message);
    }
  }
  return thumbnailDiskDir;
}

function getThumbnailDiskPath(cacheKey) {
  const dir = getThumbnailDiskDir();
  const hash = crypto.createHash('sha1').update(cacheKey).digest('hex');
  return path.join(dir, `${hash}.json`);
}

async function readDiskThumbnail(cacheKey) {
  try {
    const diskPath = getThumbnailDiskPath(cacheKey);
    const raw = await fs.promises.readFile(diskPath, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && parsed.d) {
      return {
        dataUrl: parsed.d,
        width: parsed.w,
        height: parsed.h,
        format: parsed.f
      };
    }
  } catch {
    // Cache miss or read error
  }
  return null;
}

async function writeDiskThumbnail(cacheKey, thumbData) {
  try {
    const diskPath = getThumbnailDiskPath(cacheKey);
    const payload = JSON.stringify({
      d: thumbData.dataUrl,
      w: thumbData.width,
      h: thumbData.height,
      f: thumbData.format
    });
    const tmpPath = `${diskPath}.tmp.${process.pid}.${Date.now()}`;
    await fs.promises.writeFile(tmpPath, payload, 'utf8');
    await fs.promises.rename(tmpPath, diskPath);
  } catch {
    // Non-fatal if writing disk cache fails
  }
}

// High-speed LRU memory cache for large photo previews
const largePreviewCache = new Map();
const MAX_LARGE_PREVIEW_CACHE = 40;

function setLargePreviewCache(key, value) {
  if (largePreviewCache.size >= MAX_LARGE_PREVIEW_CACHE) {
    const firstKey = largePreviewCache.keys().next().value;
    largePreviewCache.delete(firstKey);
  }
  largePreviewCache.set(key, value);
}

ipcMain.handle('set-fullscreen', async (event, flag) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setFullScreen(Boolean(flag));
    return mainWindow.isFullScreen();
  }
  return false;
});

ipcMain.handle('toggle-fullscreen', async () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    const next = !mainWindow.isFullScreen();
    mainWindow.setFullScreen(next);
    return next;
  }
  return false;
});

ipcMain.handle('is-fullscreen', async () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    return mainWindow.isFullScreen();
  }
  return false;
});

ipcMain.handle('get-folder-for-path', async (event, targetPath) => {
  const sanitized = sanitizeFolderPath(targetPath);
  if (!sanitized) return null;
  try {
    const stats = await fs.promises.stat(sanitized);
    if (stats.isDirectory()) return sanitized;
    return path.dirname(sanitized);
  } catch {
    return null;
  }
});

ipcMain.handle('browser-open-folder-dialog', async (event, defaultPath) => {
  const { dialog } = require('electron');
  const result = await dialog.showOpenDialog(mainWindow, {
    defaultPath: defaultPath && fs.existsSync(defaultPath) ? defaultPath : undefined,
    properties: ['openDirectory']
  });
  if (result.canceled || result.filePaths.length === 0) return null;
  return result.filePaths[0];
});

function sanitizeFolderPath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return null;
  let p = rawPath.trim().replace(/^["']|["']$/g, '').trim();
  if (p.startsWith('file://')) {
    try {
      p = decodeURIComponent(p.replace(/^file:\/\/\/?/i, p.startsWith('file:///') && !p.startsWith('file:////') ? '/' : ''));
    } catch {}
  }
  // On Windows, strip leading slash from /C:/... drive paths
  if (/^\/[a-zA-Z]:[\\/]/.test(p)) {
    p = p.slice(1);
  }
  if (p === '~' || p.startsWith('~/') || p.startsWith('~\\')) {
    p = path.join(os.homedir(), p.slice(1));
  }
  p = p.replace(/\\ /g, ' ');
  return path.resolve(p);
}

ipcMain.handle('browser-read-folder', async (event, { folderPath, showRaw = true }) => {
  const sanitized = sanitizeFolderPath(folderPath);
  if (!sanitized) {
    return { error: 'Invalid folder path' };
  }
  try {
    let stats = await fs.promises.stat(sanitized);
    let targetFolder = sanitized;
    if (!stats.isDirectory()) {
      targetFolder = path.dirname(sanitized);
      stats = await fs.promises.stat(targetFolder);
      if (!stats.isDirectory()) {
        return { error: 'Path is not a directory' };
      }
    }

    const items = await fs.promises.readdir(targetFolder, { withFileTypes: true });
    const ratings = loadRatingsDb();

    const subfolders = [];
    const candidateFiles = [];

    for (const item of items) {
      const nameLower = item.name.toLowerCase();
      if (
        item.name.startsWith('.') ||
        item.name.startsWith('~') ||
        nameLower === '$recycle.bin' ||
        nameLower === 'system volume information' ||
        nameLower === 'recovery' ||
        nameLower === 'msocache' ||
        nameLower === 'config.msi'
      ) {
        continue;
      }
      const fullPath = path.join(targetFolder, item.name);

      if (item.isDirectory()) {
        subfolders.push({
          name: item.name,
          path: fullPath
        });
      } else if (item.isFile() && isSupportedImage(item.name, showRaw !== false)) {
        candidateFiles.push({
          name: item.name,
          path: fullPath
        });
      }
    }

    // High-speed parallel statting in chunks of 64
    const STAT_CHUNK_SIZE = 64;
    const files = [];
    for (let i = 0; i < candidateFiles.length; i += STAT_CHUNK_SIZE) {
      const chunk = candidateFiles.slice(i, i + STAT_CHUNK_SIZE);
      const statResults = await Promise.all(chunk.map(async (f) => {
        try {
          const fileStat = await fs.promises.stat(f.path);
          const cachedEntry = ratings[f.path] || {};
          const rating = cachedEntry.rating !== undefined ? cachedEntry.rating : 0;
          return {
            name: f.name,
            path: f.path,
            size: fileStat.size,
            mtime: fileStat.mtimeMs,
            rating: rating,
            colorLabel: cachedEntry.colorLabel || null,
            flag: cachedEntry.flag || 'unflagged'
          };
        } catch {
          return null;
        }
      }));
      for (const res of statResults) {
        if (res) files.push(res);
      }
    }

    subfolders.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

    const parentDir = path.dirname(targetFolder);
    const parentPath = parentDir !== targetFolder ? parentDir : null;

    return {
      currentPath: targetFolder,
      parentPath: parentPath,
      subfolders,
      files
    };
  } catch (err) {
    console.error(`browser-read-folder error for ${folderPath}:`, err);
    let errorCode = err.code || 'UNKNOWN';
    if (err.message && err.message.includes('ENOENT')) errorCode = 'ENOENT';
    else if (err.message && (err.message.includes('EACCES') || err.message.includes('EPERM'))) errorCode = 'EACCES';
    else if (err.message && err.message.includes('ENOTDIR')) errorCode = 'ENOTDIR';
    return {
      error: errorCode,
      errorCode,
      details: sanitized,
      rawError: err.message
    };
  }
});

ipcMain.handle('browser-get-root-folders', async () => {
  const roots = [];

  // Mounted Volumes / Drives
  if (process.platform === 'darwin') {
    roots.push({
      name: 'Macintosh HD',
      path: '/',
      icon: 'drive'
    });

    try {
      const volumes = await fs.promises.readdir('/Volumes', { withFileTypes: true });
      for (const vol of volumes) {
        if (vol.name.startsWith('.')) continue;
        const vPath = path.join('/Volumes', vol.name);
        if (vol.name.toLowerCase().includes('macintosh hd')) continue;
        try {
          const st = await fs.promises.stat(vPath);
          if (st.isDirectory()) {
            roots.push({
              name: vol.name,
              path: vPath,
              icon: 'drive'
            });
          }
        } catch {}
      }
    } catch {}
  } else if (process.platform === 'win32') {
    for (let i = 65; i <= 90; i++) {
      const letter = String.fromCharCode(i);
      const drive = letter + ':\\';
      try {
        const st = await fs.promises.stat(drive);
        if (st.isDirectory()) {
          roots.push({
            name: letter === 'C' ? tMain('localDiskC') : `${tMain('disk')} (${letter}:)`,
            path: drive,
            icon: 'drive'
          });
        }
      } catch {}
    }
  } else {
    roots.push({ name: tMain('rootFs'), path: '/', icon: 'drive' });
  }

  return roots;
});

ipcMain.handle('browser-get-subfolders', async (event, { folderPath }) => {
  if (!folderPath || typeof folderPath !== 'string') return [];
  try {
    const entries = await fs.promises.readdir(folderPath, { withFileTypes: true });
    const folders = [];
    for (const entry of entries) {
      const nameLower = entry.name.toLowerCase();
      if (
        entry.name.startsWith('.') ||
        entry.name.startsWith('~') ||
        nameLower === '$recycle.bin' ||
        nameLower === 'system volume information' ||
        nameLower === 'recovery' ||
        nameLower === 'msocache' ||
        nameLower === 'config.msi'
      ) {
        continue;
      }
      const fullPath = path.join(folderPath, entry.name);
      let isDir = entry.isDirectory();
      if (!isDir && entry.isSymbolicLink()) {
        // Follow symlinked folders (e.g. volumes) so the tree never needs a full folder scan as fallback
        try {
          isDir = (await fs.promises.stat(fullPath)).isDirectory();
        } catch {
          isDir = false;
        }
      }
      if (isDir) {
        folders.push({
          name: entry.name,
          path: fullPath
        });
      }
    }
    folders.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
    return folders;
  } catch (err) {
    return [];
  }
});

ipcMain.handle('browser-get-ratings-count', async () => {
  try {
    const ratings = loadRatingsDb();
    return Object.keys(ratings).length;
  } catch {
    return 0;
  }
});

let clearThumbnailsOnQuitFlag = false;

ipcMain.handle('browser-set-clear-thumbnails-on-quit', (event, enable) => {
  clearThumbnailsOnQuitFlag = Boolean(enable);
  return { success: true };
});

ipcMain.handle('browser-get-thumbnail-cache-stats', async () => {
  try {
    const dir = getThumbnailDiskDir();
    const files = await fs.promises.readdir(dir).catch(() => []);
    let totalBytes = 0;
    let count = 0;
    for (const f of files) {
      if (f.endsWith('.json')) {
        count++;
        try {
          const st = await fs.promises.stat(path.join(dir, f));
          totalBytes += st.size;
        } catch (_) {}
      }
    }
    return { dir, count, sizeBytes: totalBytes, clearOnQuit: clearThumbnailsOnQuitFlag };
  } catch (err) {
    return { dir: getThumbnailDiskDir(), count: 0, sizeBytes: 0, clearOnQuit: clearThumbnailsOnQuitFlag };
  }
});

ipcMain.handle('browser-clear-thumbnail-cache', async () => {
  try {
    thumbnailCache.clear();
    const dir = getThumbnailDiskDir();
    const files = await fs.promises.readdir(dir).catch(() => []);
    for (const f of files) {
      if (f.endsWith('.json')) {
        await fs.promises.unlink(path.join(dir, f)).catch(() => {});
      }
    }
    return { success: true, dir, count: 0, sizeBytes: 0 };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('browser-open-thumbnail-cache-dir', async () => {
  try {
    const dir = getThumbnailDiskDir();
    await shell.openPath(dir);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// Thumbnails that have to be generated (not cached) run a few at a time. Each one may read a whole
// RAW / large JPEG; hundreds at once (a big imported folder) exhausted memory and froze the app.
const THUMB_GEN_LIMIT = Math.max(2, Math.min(6, (os.cpus().length || 4) - 2));
let thumbGenActive = 0;
const thumbGenWaiters = [];
const acquireThumbSlot = () => new Promise(resolve => {
  if (thumbGenActive < THUMB_GEN_LIMIT) { thumbGenActive++; resolve(); } else thumbGenWaiters.push(resolve);
});
const releaseThumbSlot = () => {
  const next = thumbGenWaiters.shift();
  if (next) next(); else thumbGenActive--;
};

ipcMain.handle('browser-get-thumbnail', async (event, { filePath, mtime, size, readXmp = true }) => {
  if (!filePath || !fs.existsSync(filePath)) {
    return { error: 'File not found' };
  }
  const cacheKey = `${filePath}:${mtime || 0}:${size || 0}`;

  // 1. Check in-memory RAM cache (0ms)
  if (thumbnailCache.has(cacheKey)) {
    const cached = thumbnailCache.get(cacheKey);
    const ratings = loadRatingsDb();
    const currentEntry = ratings[filePath] || { rating: 0, colorLabel: null, flag: 'unflagged' };
    return {
      dataUrl: cached.dataUrl,
      width: cached.width,
      height: cached.height,
      format: cached.format,
      rating: currentEntry.rating !== undefined ? currentEntry.rating : 0,
      colorLabel: currentEntry.colorLabel || null,
      flag: currentEntry.flag || 'unflagged'
    };
  }

  // 2. Check persistent disk cache (~0.1ms)
  const diskThumb = await readDiskThumbnail(cacheKey);
  if (diskThumb) {
    setThumbnailCache(cacheKey, diskThumb);
    const ratings = loadRatingsDb();
    const currentEntry = ratings[filePath] || { rating: 0, colorLabel: null, flag: 'unflagged' };
    return {
      dataUrl: diskThumb.dataUrl,
      width: diskThumb.width,
      height: diskThumb.height,
      format: diskThumb.format,
      rating: currentEntry.rating !== undefined ? currentEntry.rating : 0,
      colorLabel: currentEntry.colorLabel || null,
      flag: currentEntry.flag || 'unflagged'
    };
  }

  // 3. Not in cache: generate using optimized sharp pipeline (limited number at a time)
  await acquireThumbSlot();
  try {
    const sharp = require('sharp');
    let thumbBuffer;
    let imgWidth = 0;
    let imgHeight = 0;
    let imgFormat = path.extname(filePath).replace('.', '').toLowerCase();

    if (isBmpPath(filePath) || isHeicPath(filePath)) {
      const loaded = await loadSharpImage(filePath, sharp);
      imgWidth = loaded.metadata.width;
      imgHeight = loaded.metadata.height;
      imgFormat = isHeicPath(filePath) ? 'heic' : 'bmp';
      thumbBuffer = await loaded.image
        .rotate()
        .resize(320, 320, { fit: 'inside', withoutEnlargement: true, fastShrinkOnLoad: true })
        .webp({ quality: 70, effort: 1 })
        .toBuffer();
    } else if (isRawPath(filePath)) {
      let rawImageBuffer = null;
      let rawMeta = null;

      // 1. Ultra-fast embedded RAW JPEG extraction (~5-15ms, in-memory, cross-platform)
      try {
        const extracted = await extractBestRawJpeg(filePath, sharp);
        if (extracted && extracted.buffer && extracted.metadata && extracted.metadata.width > 200) {
          rawImageBuffer = extracted.buffer;
          rawMeta = extracted.metadata;
        }
      } catch (_) {}

      // 2. Fallback to macOS sips if no embedded preview was found
      if (!rawImageBuffer && process.platform === 'darwin') {
        const tmpOut = path.join(os.tmpdir(), `webpsize_thumb_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.jpg`);
        try {
          await execFileAsync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-Z', '320', filePath, '--out', tmpOut]);
          rawImageBuffer = await fs.promises.readFile(tmpOut);
          await fs.promises.unlink(tmpOut).catch(() => {});
        } catch (_) {
          await fs.promises.unlink(tmpOut).catch(() => {});
        }
      }

      // 3. Fallback to loadSharpImage
      if (!rawImageBuffer) {
        try {
          const loaded = await loadSharpImage(filePath, sharp);
          if (loaded) {
            rawMeta = loaded.metadata;
            rawImageBuffer = await loaded.image.jpeg({ quality: 80 }).toBuffer();
          }
        } catch (_) {}
      }

      if (!rawImageBuffer) {
        throw new Error(`Cannot decode RAW thumbnail for ${filePath}`);
      }

      const sharpInst = sharp(rawImageBuffer, { failOn: 'none', sequentialRead: true });
      const metadata = rawMeta || await sharpInst.metadata();
      imgWidth = metadata.width;
      imgHeight = metadata.height;
      imgFormat = path.extname(filePath).replace('.', '').toLowerCase();

      // XMP Metadata Extraction if enabled
      const ratings = loadRatingsDb();
      let currentEntry = ratings[filePath] || { rating: 0, colorLabel: null, flag: 'unflagged' };
      if (readXmp !== false && (!ratings[filePath] || ratings[filePath].rating === undefined || !ratings[filePath].colorLabel || !ratings[filePath].flag)) {
        const xmpMeta = extractXmpMetadata(null, filePath);
        let changed = false;
        const updated = { ...currentEntry };
        if (xmpMeta.rating !== null && (!ratings[filePath] || ratings[filePath].rating === undefined)) {
          updated.rating = xmpMeta.rating;
          changed = true;
        }
        if (xmpMeta.colorLabel !== null && (!ratings[filePath] || !ratings[filePath].colorLabel)) {
          updated.colorLabel = xmpMeta.colorLabel;
          changed = true;
        }
        if (xmpMeta.flag !== null && (!ratings[filePath] || !ratings[filePath].flag)) {
          updated.flag = xmpMeta.flag;
          changed = true;
        }
        if (changed) {
          ratings[filePath] = {
            ...updated,
            ratedAt: Date.now(),
            size: size || 0,
            mtime: mtime || 0
          };
          scheduleSaveRatings();
        }
      }

      thumbBuffer = await sharpInst
        .rotate()
        .resize(480, 480, { fit: 'inside', withoutEnlargement: true, fastShrinkOnLoad: true })
        .webp({ quality: 75, effort: 1 })
        .toBuffer();
    } else {
      const sharpInst = sharp(filePath, { failOn: 'none', sequentialRead: true });
      const metadata = await sharpInst.metadata();
      imgWidth = metadata.width;
      imgHeight = metadata.height;
      imgFormat = metadata.format || imgFormat;

      // Handle orientation dimensions
      if (metadata.orientation && metadata.orientation >= 5) {
        const temp = imgWidth;
        imgWidth = imgHeight;
        imgHeight = temp;
      }

      // XMP Metadata Extraction if enabled
      const ratings = loadRatingsDb();
      let currentEntry = ratings[filePath] || { rating: 0, colorLabel: null, flag: 'unflagged' };
      if (readXmp !== false && (!ratings[filePath] || ratings[filePath].rating === undefined || !ratings[filePath].colorLabel || !ratings[filePath].flag)) {
        const xmpMeta = extractXmpMetadata(metadata, filePath);
        let changed = false;
        const updated = { ...currentEntry };
        if (xmpMeta.rating !== null && (!ratings[filePath] || ratings[filePath].rating === undefined)) {
          updated.rating = xmpMeta.rating;
          changed = true;
        }
        if (xmpMeta.colorLabel !== null && (!ratings[filePath] || !ratings[filePath].colorLabel)) {
          updated.colorLabel = xmpMeta.colorLabel;
          changed = true;
        }
        if (xmpMeta.flag !== null && (!ratings[filePath] || !ratings[filePath].flag)) {
          updated.flag = xmpMeta.flag;
          changed = true;
        }
        if (changed) {
          ratings[filePath] = {
            ...updated,
            ratedAt: Date.now(),
            size: size || 0,
            mtime: mtime || 0
          };
          scheduleSaveRatings();
        }
      }

      thumbBuffer = await sharpInst
        .rotate()
        .resize(480, 480, { fit: 'inside', withoutEnlargement: true, fastShrinkOnLoad: true })
        .webp({ quality: 75, effort: 1 })
        .toBuffer();
    }

    const dataUrl = `data:image/webp;base64,${thumbBuffer.toString('base64')}`;
    const thumbRecord = {
      dataUrl,
      width: imgWidth,
      height: imgHeight,
      format: imgFormat
    };

    setThumbnailCache(cacheKey, thumbRecord);
    // Asynchronous background disk cache write
    writeDiskThumbnail(cacheKey, thumbRecord).catch(() => {});

    const ratings = loadRatingsDb();
    const finalEntry = ratings[filePath] || { rating: 0, colorLabel: null, flag: 'unflagged' };

    return {
      dataUrl,
      width: imgWidth,
      height: imgHeight,
      format: imgFormat,
      rating: finalEntry.rating !== undefined ? finalEntry.rating : 0,
      colorLabel: finalEntry.colorLabel || null,
      flag: finalEntry.flag || 'unflagged'
    };
  } catch (err) {
    console.warn(`Failed to generate thumbnail for ${filePath}:`, err.message);
    return { error: err.message || 'Thumbnail failed' };
  } finally {
    releaseThumbSlot();
  }
});

ipcMain.handle('browser-set-rating', async (event, { filePath, rating, mtime, size, writeXmp = false }) => {
  if (!filePath) return { success: false };
  const safeRating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  const ratings = loadRatingsDb();
  const existing = ratings[filePath] || {};
  ratings[filePath] = {
    ...existing,
    rating: safeRating,
    ratedAt: Date.now(),
    size: size !== undefined ? size : existing.size || 0,
    mtime: mtime !== undefined ? mtime : existing.mtime || 0
  };
  scheduleSaveRatings();

  if (writeXmp) {
    writeXmpSidecar(filePath, {
      rating: safeRating,
      colorLabel: ratings[filePath].colorLabel,
      flag: ratings[filePath].flag
    });
  }

  return { success: true, rating: safeRating, filePath };
});

ipcMain.handle('browser-set-ratings-batch', async (event, { items, rating, writeXmp = false }) => {
  if (!Array.isArray(items) || items.length === 0) return { success: false };
  const safeRating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  const ratings = loadRatingsDb();
  for (const item of items) {
    const targetPath = item?.path || item;
    if (targetPath && typeof targetPath === 'string') {
      const existing = ratings[targetPath] || {};
      ratings[targetPath] = {
        ...existing,
        rating: safeRating,
        ratedAt: Date.now(),
        size: item?.size !== undefined ? item.size : existing.size || 0,
        mtime: item?.mtime !== undefined ? item.mtime : existing.mtime || 0
      };
      if (writeXmp) {
        writeXmpSidecar(targetPath, {
          rating: safeRating,
          colorLabel: ratings[targetPath].colorLabel,
          flag: ratings[targetPath].flag
        });
      }
    }
  }
  scheduleSaveRatings();
  return { success: true, rating: safeRating, count: items.length };
});

ipcMain.handle('browser-set-metadata', async (event, { filePath, rating, colorLabel, flag, mtime, size, writeXmp = false }) => {
  if (!filePath) return { success: false };
  const ratings = loadRatingsDb();
  const existing = ratings[filePath] || {};

  const updatedEntry = {
    ...existing,
    ratedAt: Date.now(),
    size: size !== undefined ? size : existing.size || 0,
    mtime: mtime !== undefined ? mtime : existing.mtime || 0
  };

  if (rating !== undefined && rating !== null) {
    updatedEntry.rating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  }
  if (colorLabel !== undefined) {
    updatedEntry.colorLabel = colorLabel && ['red', 'yellow', 'green', 'blue'].includes(colorLabel.toLowerCase())
      ? colorLabel.toLowerCase()
      : null;
  }
  if (flag !== undefined) {
    updatedEntry.flag = ['pick', 'reject', 'unflagged'].includes(flag) ? flag : 'unflagged';
  }

  ratings[filePath] = updatedEntry;
  scheduleSaveRatings();

  if (writeXmp) {
    writeXmpSidecar(filePath, {
      rating: updatedEntry.rating,
      colorLabel: updatedEntry.colorLabel,
      flag: updatedEntry.flag
    });
  }

  return { success: true, filePath, entry: updatedEntry };
});

ipcMain.handle('browser-set-metadata-batch', async (event, { items, rating, colorLabel, flag, writeXmp = false }) => {
  if (!Array.isArray(items) || items.length === 0) return { success: false };
  const ratings = loadRatingsDb();

  for (const item of items) {
    const targetPath = item?.path || item;
    if (!targetPath || typeof targetPath !== 'string') continue;

    const existing = ratings[targetPath] || {};
    const updatedEntry = {
      ...existing,
      ratedAt: Date.now(),
      size: item?.size !== undefined ? item.size : existing.size || 0,
      mtime: item?.mtime !== undefined ? item.mtime : existing.mtime || 0
    };

    if (rating !== undefined && rating !== null) {
      updatedEntry.rating = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    }
    if (colorLabel !== undefined) {
      updatedEntry.colorLabel = colorLabel && ['red', 'yellow', 'green', 'blue'].includes(colorLabel.toLowerCase())
        ? colorLabel.toLowerCase()
        : null;
    }
    if (flag !== undefined) {
      updatedEntry.flag = ['pick', 'reject', 'unflagged'].includes(flag) ? flag : 'unflagged';
    }

    ratings[targetPath] = updatedEntry;

    if (writeXmp) {
      writeXmpSidecar(targetPath, {
        rating: updatedEntry.rating,
        colorLabel: updatedEntry.colorLabel,
        flag: updatedEntry.flag
      });
    }
  }

  scheduleSaveRatings();
  return { success: true, count: items.length };
});

function toFileUrl(filePath) {
  if (!filePath) return '';
  if (filePath.startsWith('file:') || filePath.startsWith('data:') || filePath.startsWith('blob:')) {
    return filePath;
  }
  let normalized = filePath.replace(/\\/g, '/');
  if (!normalized.startsWith('/')) {
    normalized = '/' + normalized;
  }
  return encodeURI(`file://${normalized}`).replace(/#/g, '%23').replace(/\?/g, '%3F');
}

ipcMain.handle('browser-get-large-preview', async (event, { filePath }) => {
  if (!filePath || !fs.existsSync(filePath)) {
    return { error: 'File not found' };
  }
  try {
    const stats = await fs.promises.stat(filePath);
    const cacheKey = `${filePath}:${stats.mtimeMs}:${stats.size}`;
    if (largePreviewCache.has(cacheKey)) {
      return largePreviewCache.get(cacheKey);
    }

    const sharp = require('sharp');
    const ext = path.extname(filePath).toLowerCase();
    const isWebNative = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif'].includes(ext);

    // 1. Web-native images: return direct file URL for instant native GPU hardware decoding (0-10ms)
    if (isWebNative) {
      let width = 0;
      let height = 0;
      try {
        const meta = await sharp(filePath, { failOn: 'none', sequentialRead: true }).metadata();
        width = meta.width || 0;
        height = meta.height || 0;
        if (meta.orientation && meta.orientation >= 5) {
          const tmp = width;
          width = height;
          height = tmp;
        }
      } catch (_) {}

      const directUrl = toFileUrl(filePath);
      const result = {
        dataUrl: directUrl,
        width,
        height,
        format: ext.replace('.', ''),
        size: stats.size,
        mtime: stats.mtimeMs
      };
      setLargePreviewCache(cacheKey, result);
      return result;
    }

    // 2. Camera RAW images: ultra-fast embedded preview (~5-15ms)
    if (isRawPath(filePath)) {
      try {
        const extracted = await extractBestRawJpeg(filePath, sharp);
        if (extracted && extracted.image && extracted.metadata) {
          let sharpPipeline = extracted.image;
          // Keep 100% full original resolution (up to 8K) for crystal-clear 1:1 pixel inspection
          if (extracted.metadata.width > 8192 || extracted.metadata.height > 8192) {
            sharpPipeline = sharpPipeline.resize(8192, 8192, { fit: 'inside', withoutEnlargement: true });
          }
          const previewBuffer = await sharpPipeline.jpeg({ quality: 92 }).toBuffer();

          const dataUrl = `data:image/jpeg;base64,${previewBuffer.toString('base64')}`;
          const result = {
            dataUrl,
            width: extracted.metadata.width,
            height: extracted.metadata.height,
            format: ext.replace('.', ''),
            size: stats.size,
            mtime: stats.mtimeMs
          };
          setLargePreviewCache(cacheKey, result);
          return result;
        }
      } catch (_) {}
    }

    // 3. Fallback for other formats (TIFF, BMP, etc.)
    const { image, metadata } = await loadSharpImage(filePath, sharp);

    const previewBuffer = await image
      .rotate()
      .resize(2560, 2560, { fit: 'inside', withoutEnlargement: true, fastShrinkOnLoad: true })
      .webp({ quality: 80, effort: 1 })
      .toBuffer();

    const dataUrl = `data:image/webp;base64,${previewBuffer.toString('base64')}`;

    const result = {
      dataUrl,
      width: metadata.width,
      height: metadata.height,
      format: metadata.format || ext.replace('.', ''),
      size: stats.size,
      mtime: stats.mtimeMs
    };
    setLargePreviewCache(cacheKey, result);
    return result;
  } catch (err) {
    console.error(`Failed to load large preview for ${filePath}:`, err);
    return { error: err.message || 'Preview generation failed' };
  }
});

ipcMain.handle('browser-get-exif', async (event, { filePath }) => {
  if (!filePath || !fs.existsSync(filePath)) {
    return { error: 'File not found' };
  }
  try {
    const sharp = require('sharp');
    const exifReader = require('exif-reader');
    const { image, metadata } = await loadSharpImage(filePath, sharp);
    const stats = await fs.promises.stat(filePath);

    let exifData = null;
    if (metadata.exif) {
      try {
        const raw = exifReader(metadata.exif);
        const imgTags = raw.Image || raw.image || {};
        const photoTags = raw.Photo || raw.photo || raw.exif || {};

        let dateTimeStr = null;
        if (photoTags.DateTimeOriginal) {
          dateTimeStr = photoTags.DateTimeOriginal instanceof Date
            ? photoTags.DateTimeOriginal.toISOString()
            : String(photoTags.DateTimeOriginal);
        } else if (imgTags.DateTime) {
          dateTimeStr = imgTags.DateTime instanceof Date
            ? imgTags.DateTime.toISOString()
            : String(imgTags.DateTime);
        }

        let flashStr = null;
        if (typeof photoTags.Flash === 'number') {
          flashStr = (photoTags.Flash & 1) ? 'Vystřelil' : 'Nevystřelil';
        }

        let colorSpaceStr = null;
        if (photoTags.ColorSpace === 1) {
          colorSpaceStr = 'sRGB';
        } else if (photoTags.ColorSpace === 65535 || photoTags.ColorSpace === 2) {
          colorSpaceStr = 'Adobe RGB';
        }

        let exposureProgramStr = null;
        const progMap = {
          1: 'Manuální (M)',
          2: 'Programová automatika (P)',
          3: 'Priorita clony (A / Av)',
          4: 'Priorita času (S / Tv)',
          5: 'Kreativní režim',
          6: 'Akční / Sport',
          7: 'Portrét',
          8: 'Krajina'
        };
        if (photoTags.ExposureProgram && progMap[photoTags.ExposureProgram]) {
          exposureProgramStr = progMap[photoTags.ExposureProgram];
        }

        let meteringModeStr = null;
        const meterMap = {
          1: 'Průměrové',
          2: 'Se zdůrazněným středem',
          3: 'Bodové (Spot)',
          4: 'Vícebodové (Multi-spot)',
          5: 'Maticové (Pattern / Matrix)',
          6: 'Částečné (Partial)'
        };
        if (photoTags.MeteringMode && meterMap[photoTags.MeteringMode]) {
          meteringModeStr = meterMap[photoTags.MeteringMode];
        }

        let whiteBalanceStr = null;
        if (photoTags.WhiteBalance === 0) whiteBalanceStr = 'Automatické (AWB)';
        else if (photoTags.WhiteBalance === 1) whiteBalanceStr = 'Manuální';

        exifData = {
          make: imgTags.Make ? String(imgTags.Make).trim() : null,
          model: imgTags.Model ? String(imgTags.Model).trim() : null,
          lensModel: photoTags.LensModel ? String(photoTags.LensModel).trim() : null,
          software: imgTags.Software ? String(imgTags.Software).trim() : null,
          dateTimeOriginal: dateTimeStr,
          exposureTime: typeof photoTags.ExposureTime === 'number' ? photoTags.ExposureTime : null,
          fNumber: typeof photoTags.FNumber === 'number' ? photoTags.FNumber : null,
          iso: typeof photoTags.ISOSpeedRatings === 'number' ? photoTags.ISOSpeedRatings : (typeof photoTags.PhotographicSensitivity === 'number' ? photoTags.PhotographicSensitivity : null),
          focalLength: typeof photoTags.FocalLength === 'number' ? photoTags.FocalLength : null,
          focalLength35mm: typeof photoTags.FocalLengthIn35mmFilm === 'number' ? photoTags.FocalLengthIn35mmFilm : null,
          exposureBias: typeof photoTags.ExposureBiasValue === 'number' ? photoTags.ExposureBiasValue : null,
          meteringMode: meteringModeStr,
          meteringModeCode: photoTags.MeteringMode || null,
          exposureProgram: exposureProgramStr,
          exposureProgramCode: photoTags.ExposureProgram || null,
          whiteBalance: whiteBalanceStr,
          whiteBalanceCode: typeof photoTags.WhiteBalance === 'number' ? photoTags.WhiteBalance : null,
          flash: flashStr,
          flashFired: typeof photoTags.Flash === 'number' ? Boolean(photoTags.Flash & 1) : null,
          colorSpace: colorSpaceStr
        };
      } catch (exErr) {
        console.warn(`EXIF parsing error for ${filePath}:`, exErr.message);
      }
    }

    return {
      filePath,
      fileName: path.basename(filePath),
      dirName: path.dirname(filePath),
      width: metadata.width,
      height: metadata.height,
      format: (metadata.format || path.extname(filePath).replace('.', '')).toUpperCase(),
      space: metadata.space || null,
      channels: metadata.channels || null,
      density: metadata.density || null,
      hasAlpha: metadata.hasAlpha || false,
      size: stats.size,
      mtime: stats.mtimeMs,
      exif: exifData
    };
  } catch (err) {
    console.error(`Failed to read EXIF for ${filePath}:`, err);
    return { error: err.message || 'EXIF extraction failed' };
  }
});

// ==========================================
// CROPS PERSISTENCE & IPC HANDLERS
// ==========================================

const cropsDbPath = path.join(app.getPath('userData'), 'webpsize_crops.json');
let cropsCache = null;
let cropsSaveTimeout = null;

function loadCropsDb() {
  if (cropsCache !== null) return cropsCache;
  try {
    if (fs.existsSync(cropsDbPath)) {
      const data = fs.readFileSync(cropsDbPath, 'utf8');
      cropsCache = JSON.parse(data);
      if (!cropsCache || typeof cropsCache !== 'object' || Array.isArray(cropsCache)) {
        cropsCache = {};
      } else {
        // Automatically prune any phantom or full-frame uncropped entries
        let pruned = false;
        for (const k of Object.keys(cropsCache)) {
          if (!isRealCrop(cropsCache[k])) {
            delete cropsCache[k];
            pruned = true;
          }
        }
        if (pruned) {
          scheduleSaveCrops();
        }
      }
    } else {
      cropsCache = {};
    }
  } catch (err) {
    console.warn('[WebPsize] Failed to parse crops DB, creating backup:', err.message);
    try {
      if (fs.existsSync(cropsDbPath)) {
        const backupPath = path.join(app.getPath('userData'), `webpsize_crops.corrupt.${Date.now()}.json`);
        fs.copyFileSync(cropsDbPath, backupPath);
      }
    } catch (copyErr) {
      console.error('[WebPsize] Failed to backup corrupted crops DB:', copyErr);
    }
    cropsCache = {};
  }
  return cropsCache;
}

function saveCropsDbImmediately() {
  if (cropsSaveTimeout) {
    clearTimeout(cropsSaveTimeout);
    cropsSaveTimeout = null;
  }
  try {
    if (cropsCache) {
      const data = JSON.stringify(cropsCache, null, 2);
      const tmpPath = path.join(app.getPath('userData'), `webpsize_crops.tmp.${process.pid}.${Date.now()}`);
      fs.writeFileSync(tmpPath, data, 'utf8');
      try {
        fs.renameSync(tmpPath, cropsDbPath);
      } catch (renameErr) {
        fs.writeFileSync(cropsDbPath, data, 'utf8');
        try { fs.unlinkSync(tmpPath); } catch {}
      }
    }
  } catch (err) {
    console.error('[WebPsize] Failed to save crops DB:', err);
  }
}

function scheduleSaveCrops() {
  if (cropsSaveTimeout) clearTimeout(cropsSaveTimeout);
  cropsSaveTimeout = setTimeout(() => {
    saveCropsDbImmediately();
  }, 250);
}

ipcMain.handle('crops-get-all', async () => {
  return loadCropsDb();
});

ipcMain.handle('crops-get-for-file', async (event, filePath) => {
  if (!filePath || typeof filePath !== 'string') return null;
  const db = loadCropsDb();
  return db[filePath] || null;
});

ipcMain.handle('crops-set', async (event, { filePath, crop }) => {
  if (!filePath || typeof filePath !== 'string') {
    return { success: false, error: 'Invalid parameters' };
  }
  const db = loadCropsDb();
  if (isRealCrop(crop)) {
    db[filePath] = {
      ...crop,
      updatedAt: Date.now()
    };
  } else {
    delete db[filePath];
  }
  scheduleSaveCrops();
  return { success: true, filePath, crop: db[filePath] || null };
});

ipcMain.handle('crops-delete', async (event, { filePath }) => {
  if (!filePath || typeof filePath !== 'string') {
    return { success: false, error: 'Invalid filePath' };
  }
  const db = loadCropsDb();
  if (db[filePath]) {
    delete db[filePath];
    scheduleSaveCrops();
  }
  return { success: true, filePath };
});

ipcMain.handle('crops-set-batch', async (event, { items }) => {
  if (!Array.isArray(items)) {
    return { success: false, error: 'Invalid items array' };
  }
  const db = loadCropsDb();
  let count = 0;
  for (const item of items) {
    if (item && item.filePath) {
      if (isRealCrop(item.crop)) {
        db[item.filePath] = {
          ...item.crop,
          updatedAt: Date.now()
        };
        count++;
      } else {
        delete db[item.filePath];
      }
    }
  }
  scheduleSaveCrops();
  return { success: true, count };
});

// ==========================================
// EXPORT PROFILES PERSISTENCE & IPC HANDLERS
// ==========================================

const profilesDbPath = path.join(app.getPath('userData'), 'webpsize_profiles.json');
let profilesCache = null;

function loadProfilesDb() {
  if (profilesCache !== null) return profilesCache;
  try {
    if (fs.existsSync(profilesDbPath)) {
      const data = fs.readFileSync(profilesDbPath, 'utf8');
      const parsed = JSON.parse(data);
      profilesCache = Array.isArray(parsed) ? parsed : [];
    } else {
      profilesCache = [];
    }
  } catch (err) {
    console.warn('[WebPsize] Failed to parse profiles DB:', err.message);
    profilesCache = [];
  }
  return profilesCache;
}

function saveProfilesDbImmediately() {
  try {
    if (profilesCache !== null) {
      const data = JSON.stringify(profilesCache, null, 2);
      const tmpPath = path.join(app.getPath('userData'), `webpsize_profiles.tmp.${process.pid}.${Date.now()}`);
      fs.writeFileSync(tmpPath, data, 'utf8');
      try {
        fs.renameSync(tmpPath, profilesDbPath);
      } catch (renameErr) {
        fs.writeFileSync(profilesDbPath, data, 'utf8');
        try { fs.unlinkSync(tmpPath); } catch {}
      }
    }
  } catch (err) {
    console.error('[WebPsize] Failed to save profiles DB:', err);
  }
}

ipcMain.handle('profiles-get-all', async () => {
  return loadProfilesDb();
});

ipcMain.handle('profiles-save-all', async (event, profiles) => {
  if (!Array.isArray(profiles)) {
    return { success: false, error: 'Profiles must be an array' };
  }
  profilesCache = profiles;
  saveProfilesDbImmediately();
  return { success: true, profiles: profilesCache };
});

ipcMain.handle('profiles-export-dialog', async (event, profiles) => {
  try {
    const { dialog } = require('electron');
    const dateStr = new Date().toISOString().slice(0, 10);
    const result = await dialog.showSaveDialog(mainWindow, {
      title: tMain('profilesExportTitle'),
      defaultPath: `${tMain('profilesFilePrefix')}_${dateStr}.json`,
      filters: [{ name: tMain('filterProfiles'), extensions: ['json'] }]
    });
    if (result.canceled || !result.filePath) {
      return { canceled: true };
    }
    const payload = {
      app: 'WebPsize',
      version: app.getVersion(),
      exportedAt: new Date().toISOString(),
      profiles: Array.isArray(profiles) ? profiles : []
    };
    fs.writeFileSync(result.filePath, JSON.stringify(payload, null, 2), 'utf8');
    return { success: true, filePath: result.filePath };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('profiles-import-dialog', async () => {
  try {
    const { dialog } = require('electron');
    const result = await dialog.showOpenDialog(mainWindow, {
      title: tMain('profilesImportTitle'),
      properties: ['openFile'],
      filters: [{ name: tMain('filterProfiles'), extensions: ['json'] }]
    });
    if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
      return { canceled: true };
    }
    const content = fs.readFileSync(result.filePaths[0], 'utf8');
    const parsed = JSON.parse(content);
    const profiles = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.profiles) ? parsed.profiles : null);
    if (!profiles) {
      return { success: false, error: tMain('profilesInvalid') };
    }
    return { success: true, profiles, filePath: result.filePaths[0] };
  } catch (err) {
    // A damaged / non-JSON file: show the localized "invalid profile file" text, not a raw parser message
    if (err instanceof SyntaxError) {
      return { success: false, error: tMain('profilesInvalid') };
    }
    return { success: false, error: err.message };
  }
});

// Read and persist image from system clipboard / Finder / recent Desktop screenshot for instant crop/convert workflow
ipcMain.handle('clipboard-read-image', async () => {
  try {
    const { clipboard } = require('electron');
    const sharp = require('sharp');

    // 1. Modern W3C async clipboard.read() (Standard in Electron 44+)
    if (typeof clipboard.read === 'function') {
      try {
        const items = await clipboard.read();
        for (const item of items) {
          // 1A. Direct image types (image/png, image/jpeg, image/tiff, image/webp)
          for (const type of item.types) {
            if (type.startsWith('image/')) {
              try {
                const blob = await item.getType(type);
                const ab = await blob.arrayBuffer();
                const rawBuf = Buffer.from(ab);
                const pngBuf = await sharp(rawBuf).png().toBuffer();
                const meta = await sharp(pngBuf).metadata();

                const clipDir = path.join(os.tmpdir(), 'webpsize_clipboard');
                await fs.promises.mkdir(clipDir, { recursive: true });
                const now = new Date();
                const pad = (n) => String(n).padStart(2, '0');
                const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}_${Date.now().toString().slice(-3)}`;
                const fileName = `Screenshot_${timestamp}.png`;
                const filePath = path.join(clipDir, fileName);
                await fs.promises.writeFile(filePath, pngBuf);

                return {
                  success: true,
                  source: `async_clipboard_${type}`,
                  file: {
                    name: fileName,
                    path: filePath,
                    size: pngBuf.length,
                    width: meta.width,
                    height: meta.height,
                    orientation: meta.width > meta.height ? 'landscape' : 'portrait',
                    preview: `data:image/png;base64,${pngBuf.toString('base64')}`,
                    type: 'image/png',
                    status: 'pending',
                    isFromClipboard: true,
                    autoOpenCrop: true
                  }
                };
              } catch (imgErr) {
                console.warn(`Failed to process image type ${type}:`, imgErr.message);
              }
            }
          }

          // 1B. File URLs, URIs, and Plists (e.g. copied files in Finder or graphic editors)
          for (const type of item.types) {
            if (type === 'text/uri-list' || type.includes('Apple URL') || type.includes('NSFilenamesPboardType') || type.includes('file-url')) {
              try {
                const blob = await item.getType(type);
                const text = await blob.text();

                // Check file:// URLs
                const urlMatches = text.match(/file:\/\/[^\s<"']+/g);
                if (urlMatches) {
                  const unsupportedInUri = [];
                  for (const u of urlMatches) {
                    try {
                      const decodedPath = decodeURIComponent(new URL(u).pathname);
                      if (fs.existsSync(decodedPath)) {
                        if (isSupportedImage(decodedPath)) {
                          return {
                            success: true,
                            source: 'uri_file',
                            filePath: decodedPath,
                            autoOpenCrop: true
                          };
                        } else {
                          unsupportedInUri.push({
                            path: decodedPath,
                            name: path.basename(decodedPath),
                            reason: 'ERR_UNSUPPORTED_FORMAT'
                          });
                        }
                      }
                    } catch {}
                  }
                  if (unsupportedInUri.length > 0) {
                    return {
                      success: false,
                      unsupported: unsupportedInUri
                    };
                  }
                }

                // Check plist strings
                const plistMatches = text.match(/<string>([^<]+)<\/string>/g);
                if (plistMatches) {
                  const existingPaths = plistMatches
                    .map(m => m.replace(/<\/?string>/g, '').trim())
                    .filter(p => fs.existsSync(p));
                  const validPaths = existingPaths.filter(p => isSupportedImage(p));
                  const unsupportedInPlist = existingPaths
                    .filter(p => !isSupportedImage(p))
                    .map(p => ({
                      path: p,
                      name: path.basename(p),
                      reason: 'ERR_UNSUPPORTED_FORMAT'
                    }));

                  if (validPaths.length === 1) {
                    return {
                      success: true,
                      source: 'plist_file',
                      filePath: validPaths[0],
                      autoOpenCrop: true
                    };
                  } else if (validPaths.length > 1) {
                    return {
                      success: true,
                      source: 'plist_files',
                      filePaths: validPaths
                    };
                  } else if (unsupportedInPlist.length > 0) {
                    return {
                      success: false,
                      unsupported: unsupportedInPlist
                    };
                  }
                }
              } catch {}
            }
          }

          // 1C. Proprietary/raw image buffers
          for (const type of item.types) {
            if (type.includes('tiff') || type.includes('png') || type.includes('bitmap') || type.includes('image')) {
              try {
                const blob = await item.getType(type);
                const ab = await blob.arrayBuffer();
                const rawBuf = Buffer.from(ab);
                if (rawBuf.length > 100) {
                  const meta = await sharp(rawBuf).metadata();
                  if (meta && meta.width > 0 && meta.height > 0) {
                    const pngBuf = await sharp(rawBuf).png().toBuffer();
                    const clipDir = path.join(os.tmpdir(), 'webpsize_clipboard');
                    await fs.promises.mkdir(clipDir, { recursive: true });
                    const now = new Date();
                    const pad = (n) => String(n).padStart(2, '0');
                    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}_${Date.now().toString().slice(-3)}`;
                    const fileName = `Screenshot_${timestamp}.png`;
                    const filePath = path.join(clipDir, fileName);
                    await fs.promises.writeFile(filePath, pngBuf);

                    return {
                      success: true,
                      source: `raw_buffer_${type}`,
                      file: {
                        name: fileName,
                        path: filePath,
                        size: pngBuf.length,
                        width: meta.width,
                        height: meta.height,
                        orientation: meta.width > meta.height ? 'landscape' : 'portrait',
                        preview: `data:image/png;base64,${pngBuf.toString('base64')}`,
                        type: 'image/png',
                        status: 'pending',
                        isFromClipboard: true,
                        autoOpenCrop: true
                      }
                    };
                  }
                }
              } catch {}
            }
          }
        }
      } catch (readErr) {
        console.warn("Async clipboard.read error:", readErr.message);
      }
    }

    // 2. Fallback to legacy clipboard.readImage if available
    if (typeof clipboard.readImage === 'function') {
      try {
        const image = clipboard.readImage();
        if (!image.isEmpty()) {
          const size = image.getSize();
          if (size && size.width > 0 && size.height > 0) {
            const pngBuffer = image.toPNG();
            if (pngBuffer && pngBuffer.length > 0) {
              const clipDir = path.join(os.tmpdir(), 'webpsize_clipboard');
              await fs.promises.mkdir(clipDir, { recursive: true });
              const now = new Date();
              const pad = (n) => String(n).padStart(2, '0');
              const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}_${Date.now().toString().slice(-3)}`;
              const fileName = `Screenshot_${timestamp}.png`;
              const filePath = path.join(clipDir, fileName);
              await fs.promises.writeFile(filePath, pngBuffer);

              return {
                success: true,
                source: 'legacy_clipboard_image',
                file: {
                  name: fileName,
                  path: filePath,
                  size: pngBuffer.length,
                  width: size.width,
                  height: size.height,
                  orientation: size.width > size.height ? 'landscape' : 'portrait',
                  preview: `data:image/png;base64,${pngBuffer.toString('base64')}`,
                  type: 'image/png',
                  status: 'pending',
                  isFromClipboard: true,
                  autoOpenCrop: true
                }
              };
            }
          }
        }
      } catch {}
    }

    // 3. Fallback to file path in text (handles Windows "Copy as path" quotes and file:// URLs)
    if (typeof clipboard.readText === 'function') {
      try {
        let text = (await clipboard.readText()).trim();
        text = text.replace(/^["']|["']$/g, '').trim();
        if (text.startsWith('file://')) {
          try {
            text = decodeURIComponent(text.replace(/^file:\/\/\/?/i, text.startsWith('file:///') && !text.startsWith('file:////') ? '/' : ''));
          } catch {}
          if (/^\/[a-zA-Z]:[\\/]/.test(text)) {
            text = text.slice(1);
          }
        }
        if (text && fs.existsSync(text)) {
          if (isSupportedImage(text)) {
            return {
              success: true,
              source: 'path_text',
              filePath: text,
              autoOpenCrop: true
            };
          } else {
            return {
              success: false,
              unsupported: [{
                path: text,
                name: path.basename(text),
                reason: 'ERR_UNSUPPORTED_FORMAT'
              }]
            };
          }
        }
      } catch {}
    }

    // 4. Recent screenshots check (macOS Desktop or Windows Pictures/Screenshots)
    if (process.platform === 'darwin' || process.platform === 'win32') {
      try {
        const screenshotDirs = process.platform === 'darwin'
          ? [path.join(os.homedir(), 'Desktop')]
          : [path.join(os.homedir(), 'Pictures', 'Screenshots'), path.join(os.homedir(), 'Desktop')];

        const nowMs = Date.now();
        let newestScreenshot = null;
        let newestMtime = 0;

        for (const sDir of screenshotDirs) {
          if (sDir && fs.existsSync(sDir)) {
            const files = await fs.promises.readdir(sDir);
            for (const f of files) {
              if (/^(Screenshot|Snímek obrazovky|Screen Shot|CleanShot|Shottr).*\.(png|jpg|jpeg)$/i.test(f)) {
                const fullPath = path.join(sDir, f);
                try {
                  const st = await fs.promises.stat(fullPath);
                  if (nowMs - st.mtimeMs < 120000 && st.mtimeMs > newestMtime) {
                    newestMtime = st.mtimeMs;
                    newestScreenshot = fullPath;
                  }
                } catch {}
              }
            }
          }
        }

        if (newestScreenshot) {
          return {
            success: true,
            source: 'recent_desktop_screenshot',
            filePath: newestScreenshot,
            autoOpenCrop: true
          };
        }
      } catch (err) {
        console.warn('Recent screenshot check failed:', err);
      }
    }

    return { success: false, reason: 'empty' };
  } catch (err) {
    console.error('Failed to read clipboard image:', err);
    return { success: false, error: err.message };
  }
});

// Save raw image buffer from frontend paste event to disk for editing and cropping
ipcMain.handle('save-clipboard-buffer', async (event, arrayBuffer) => {
  try {
    const sharp = require('sharp');
    const buffer = Buffer.from(arrayBuffer);
    const clipDir = path.join(app.getPath('userData'), 'clipboard_inputs');
    await fs.promises.mkdir(clipDir, { recursive: true });

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}_${Date.now().toString().slice(-3)}`;
    const fileName = `Screenshot_${timestamp}.png`;
    const filePath = path.join(clipDir, fileName);

    const pngBuffer = await sharp(buffer).png().toBuffer();
    await fs.promises.writeFile(filePath, pngBuffer);
    const meta = await sharp(pngBuffer).metadata();

    return {
      success: true,
      file: {
        name: fileName,
        path: filePath,
        size: pngBuffer.length,
        width: meta.width,
        height: meta.height,
        type: 'image/png',
        status: 'pending',
        isFromClipboard: true,
        autoOpenCrop: true
      }
    };
  } catch (err) {
    console.error('Failed to save clipboard buffer:', err);
    return { success: false, error: err.message };
  }
});

app.on('before-quit', () => {
  saveCropsDbImmediately();
  saveProfilesDbImmediately();
  saveRatingsDbImmediately();
  if (clearThumbnailsOnQuitFlag) {
    try {
      const dir = getThumbnailDiskDir();
      const files = fs.readdirSync(dir);
      for (const f of files) {
        if (f.endsWith('.json')) {
          fs.unlinkSync(path.join(dir, f));
        }
      }
    } catch (_) {}
  }
});



