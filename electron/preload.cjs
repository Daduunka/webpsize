const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    convertImages: (files, settings) => ipcRenderer.invoke('convert-images', { files, settings }),
    cancelConversion: () => ipcRenderer.invoke('cancel-conversion'),
    openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
    selectFolder: () => ipcRenderer.invoke('select-folder'),
    selectOutputFolder: () => ipcRenderer.invoke('select-output-folder'),
    showNotification: (title, body, type) => ipcRenderer.invoke('show-notification', { title, body, type }),
    openExternal: (url) => ipcRenderer.invoke('open-external', url),
    checkForUpdate: () => ipcRenderer.invoke('check-for-update'),
    downloadUpdate: () => ipcRenderer.invoke('download-update'),
    installUpdate: () => ipcRenderer.invoke('install-update'),
    getUpdateStatus: () => ipcRenderer.invoke('get-update-status'),
    getAppVersion: () => ipcRenderer.invoke('get-app-version'),
    setInstallUpdateOnQuit: (value) => ipcRenderer.invoke('set-install-update-on-quit', value),
    openDownloadPage: (language) => ipcRenderer.invoke('open-download-page', language),
    onUpdateStatus: (callback) => {
        const listener = (_event, status) => callback(status);
        ipcRenderer.on('update-status', listener);
        return () => ipcRenderer.removeListener('update-status', listener);
    },
    openFolder: (path) => ipcRenderer.invoke('open-folder', path),
    showItemInFolder: (path) => ipcRenderer.invoke('show-item-in-folder', path),
    getPathForFile: (file) => webUtils.getPathForFile(file),
    selectWatermarkImage: () => ipcRenderer.invoke('select-watermark-image'),
    getImagesMetadata: (paths) => ipcRenderer.invoke('get-images-metadata', paths),
    generatePreview: (filePath, settings, crop) => ipcRenderer.invoke('generate-preview', { filePath, settings, crop }),
    // Context Menu
    showContextMenu: (index, filePath, labels) => ipcRenderer.send('show-context-menu', { index, filePath, labels }),
    onContextMenuAction: (callback) => {
        const handler = (_event, value) => callback(value);
        ipcRenderer.on('menu-action', handler);
        return () => ipcRenderer.removeListener('menu-action', handler);
    },

    // Listeners
    onProgress: (callback) => {
        const handler = (_event, value) => callback(value);
        ipcRenderer.on('conversion-progress', handler);
        return () => ipcRenderer.removeListener('conversion-progress', handler);
    },
    onMenuOpenFile: (callback) => {
        const handler = () => callback();
        ipcRenderer.on('menu-open-file', handler);
        return () => ipcRenderer.removeListener('menu-open-file', handler);
    },
    onMenuOpenFolder: (callback) => {
        const handler = () => callback();
        ipcRenderer.on('menu-open-folder', handler);
        return () => ipcRenderer.removeListener('menu-open-folder', handler);
    },

    // File System
    scanDroppedPaths: (paths) => ipcRenderer.invoke('scan-dropped-paths', paths),

    // Startup Signal
    appReady: () => ipcRenderer.send('app-ready'),

    // Browser Mode APIs
    getFolderForPath: (targetPath) => ipcRenderer.invoke('get-folder-for-path', targetPath),
    browserOpenFolderDialog: (defaultPath) => ipcRenderer.invoke('browser-open-folder-dialog', defaultPath),
    browserReadFolder: (folderPath, options = {}) => ipcRenderer.invoke('browser-read-folder', { folderPath, ...options }),
    browserGetThumbnail: (filePath, mtime, size, readXmp = true) => ipcRenderer.invoke('browser-get-thumbnail', { filePath, mtime, size, readXmp }),
    browserGetRatingsCount: () => ipcRenderer.invoke('browser-get-ratings-count'),
    browserSetRating: (filePath, rating, mtime, size, writeXmp = false) => ipcRenderer.invoke('browser-set-rating', { filePath, rating, mtime, size, writeXmp }),
    browserSetRatingsBatch: (items, rating, writeXmp = false) => ipcRenderer.invoke('browser-set-ratings-batch', { items, rating, writeXmp }),
    browserSetMetadata: (filePath, meta, writeXmp = false) => ipcRenderer.invoke('browser-set-metadata', { filePath, ...meta, writeXmp }),
    browserSetMetadataBatch: (items, meta, writeXmp = false) => ipcRenderer.invoke('browser-set-metadata-batch', { items, ...meta, writeXmp }),
    browserGetLargePreview: (filePath) => ipcRenderer.invoke('browser-get-large-preview', { filePath }),
    browserGetExif: (filePath) => ipcRenderer.invoke('browser-get-exif', { filePath }),
    browserGetRootFolders: () => ipcRenderer.invoke('browser-get-root-folders'),
    browserGetSubfolders: (folderPath) => ipcRenderer.invoke('browser-get-subfolders', { folderPath }),

    // Window Fullscreen APIs
    setFullScreen: (flag) => ipcRenderer.invoke('set-fullscreen', flag),
    toggleFullScreen: () => ipcRenderer.invoke('toggle-fullscreen'),
    isFullScreen: () => ipcRenderer.invoke('is-fullscreen'),
    onFullscreenChange: (callback) => {
        const handler = (_event, isFs) => callback(isFs);
        ipcRenderer.on('window-fullscreen-change', handler);
        return () => ipcRenderer.removeListener('window-fullscreen-change', handler);
    },

    // Crops APIs (Non-destructive cropping persistence)
    getAllCrops: () => ipcRenderer.invoke('crops-get-all'),
    getCropForFile: (filePath) => ipcRenderer.invoke('crops-get-for-file', filePath),
    setCrop: (filePath, crop) => ipcRenderer.invoke('crops-set', { filePath, crop }),
    setCropBatch: (items) => ipcRenderer.invoke('crops-set-batch', { items }),
    deleteCrop: (filePath) => ipcRenderer.invoke('crops-delete', { filePath }),

    // Profiles APIs (Custom export presets)
    getAllProfiles: () => ipcRenderer.invoke('profiles-get-all'),
    saveAllProfiles: (profiles) => ipcRenderer.invoke('profiles-save-all', profiles),
    exportProfilesDialog: (profiles) => ipcRenderer.invoke('profiles-export-dialog', profiles),
    importProfilesDialog: () => ipcRenderer.invoke('profiles-import-dialog'),

    // Clipboard APIs
    readClipboardImage: () => ipcRenderer.invoke('clipboard-read-image'),
    saveClipboardBuffer: (arrayBuffer) => ipcRenderer.invoke('save-clipboard-buffer', arrayBuffer),
    onMenuPaste: (callback) => {
        const handler = () => callback();
        ipcRenderer.on('menu-paste', handler);
        return () => ipcRenderer.removeListener('menu-paste', handler);
    },

    // XMP sidecar write failures (read-only folder, permissions…)
    onXmpWriteFailed: (callback) => {
        const handler = (event, data) => callback(data);
        ipcRenderer.on('xmp-write-failed', handler);
        return () => ipcRenderer.removeListener('xmp-write-failed', handler);
    },

    // UI language for native menu & dialogs in the main process
    setAppLanguage: (lang) => ipcRenderer.send('set-app-language', lang),

    // Thumbnail Cache Management APIs
    getThumbnailCacheStats: () => ipcRenderer.invoke('browser-get-thumbnail-cache-stats'),
    clearThumbnailCache: () => ipcRenderer.invoke('browser-clear-thumbnail-cache'),
    openThumbnailCacheDir: () => ipcRenderer.invoke('browser-open-thumbnail-cache-dir'),
    setClearThumbnailsOnQuit: (enable) => ipcRenderer.invoke('browser-set-clear-thumbnails-on-quit', enable)
});


