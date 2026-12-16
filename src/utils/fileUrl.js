/**
 * Safely converts any platform file path (Windows C:\... or macOS /Users/...) 
 * into a valid, standard Chromium file:// URL.
 */
export function toFileUrl(filePath) {
    if (!filePath) return '';
    if (filePath.startsWith('file:') || filePath.startsWith('data:') || filePath.startsWith('blob:')) {
        return filePath;
    }
    let normalized = filePath.replace(/\\/g, '/');
    if (normalized.startsWith('//')) {
        // Windows UNC network path: \\server\share -> file://server/share
        return encodeURI(`file:${normalized}`).replace(/#/g, '%23').replace(/\?/g, '%3F');
    }
    if (!normalized.startsWith('/')) {
        normalized = '/' + normalized;
    }
    return encodeURI(`file://${normalized}`).replace(/#/g, '%23').replace(/\?/g, '%3F');
}

