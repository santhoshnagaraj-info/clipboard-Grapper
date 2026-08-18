"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.classifyMimeAndExt = classifyMimeAndExt;
exports.formatBytes = formatBytes;
const EXTENSION_CATEGORY_MAP = {
    // Video
    mp4: 'video',
    mkv: 'video',
    webm: 'video',
    avi: 'video',
    mov: 'video',
    wmv: 'video',
    flv: 'video',
    m2ts: 'video',
    mts: 'video',
    '3gp': 'video',
    // Audio
    mp3: 'audio',
    wav: 'audio',
    flac: 'audio',
    aac: 'audio',
    ogg: 'audio',
    m4a: 'audio',
    wma: 'audio',
    opus: 'audio',
    // Image
    png: 'image',
    jpg: 'image',
    jpeg: 'image',
    gif: 'image',
    webp: 'image',
    svg: 'image',
    bmp: 'image',
    ico: 'image',
    avif: 'image',
    tiff: 'image',
    // Document
    pdf: 'document',
    doc: 'document',
    docx: 'document',
    xls: 'document',
    xlsx: 'document',
    ppt: 'document',
    pptx: 'document',
    txt: 'document',
    rtf: 'document',
    csv: 'document',
    epub: 'document',
    odt: 'document',
    ods: 'document',
    odp: 'document',
    // Archive
    zip: 'archive',
    tar: 'archive',
    gz: 'archive',
    '7z': 'archive',
    rar: 'archive',
    bz2: 'archive',
    xz: 'archive',
    tgz: 'archive',
    iso: 'archive',
    dmg: 'archive',
    // Executable / Installer
    exe: 'executable',
    msi: 'executable',
    pkg: 'executable',
    deb: 'executable',
    rpm: 'executable',
    appimage: 'executable',
    apk: 'executable',
    bin: 'executable',
    // Code / Data
    json: 'code',
    xml: 'code',
    yaml: 'code',
    yml: 'code',
    js: 'code',
    ts: 'code',
    py: 'code',
    rs: 'code',
    go: 'code',
    cpp: 'code',
    c: 'code',
    h: 'code',
    java: 'code',
    sh: 'code',
    sql: 'code',
    // Webpage
    html: 'webpage',
    htm: 'webpage',
    xhtml: 'webpage',
    php: 'webpage',
    asp: 'webpage',
    aspx: 'webpage',
};
function classifyMimeAndExt(contentType, extension) {
    const cleanMime = (contentType || '').split(';')[0].trim().toLowerCase();
    const cleanExt = extension.trim().toLowerCase().replace(/^\./, '');
    if (cleanMime.startsWith('video/'))
        return 'video';
    if (cleanMime.startsWith('audio/'))
        return 'audio';
    if (cleanMime.startsWith('image/'))
        return 'image';
    if (cleanMime === 'application/pdf')
        return 'document';
    if (cleanMime.includes('zip') ||
        cleanMime.includes('tar') ||
        cleanMime.includes('compressed') ||
        cleanMime.includes('archive') ||
        cleanMime === 'application/x-7z-compressed' ||
        cleanMime === 'application/x-rar-compressed' ||
        cleanMime === 'application/gzip') {
        return 'archive';
    }
    if (cleanMime === 'application/vnd.android.package-archive' ||
        cleanMime === 'application/x-msdownload' ||
        cleanMime === 'application/x-executable') {
        return 'executable';
    }
    if (cleanMime.includes('word') ||
        cleanMime.includes('excel') ||
        cleanMime.includes('spreadsheet') ||
        cleanMime.includes('presentation') ||
        cleanMime.includes('powerpoint') ||
        cleanMime.includes('officedocument') ||
        cleanMime === 'text/plain' ||
        cleanMime === 'text/csv') {
        return 'document';
    }
    if (cleanMime === 'text/html' || cleanMime === 'application/xhtml+xml') {
        return 'webpage';
    }
    if (cleanMime.includes('json') || cleanMime.includes('javascript') || cleanMime.includes('xml')) {
        return 'code';
    }
    // Fallback to extension lookup
    if (cleanExt && EXTENSION_CATEGORY_MAP[cleanExt]) {
        return EXTENSION_CATEGORY_MAP[cleanExt];
    }
    return 'unknown';
}
function formatBytes(bytes) {
    if (bytes === null || bytes === undefined || isNaN(bytes) || bytes < 0) {
        return 'Unknown size';
    }
    if (bytes === 0)
        return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const idx = Math.min(i, sizes.length - 1);
    const value = bytes / Math.pow(k, idx);
    return `${value.toFixed(idx === 0 ? 0 : 2)} ${sizes[idx]}`;
}
