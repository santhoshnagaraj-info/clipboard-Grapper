"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidHttpUrl = isValidHttpUrl;
exports.detectPlatform = detectPlatform;
exports.extractFilenameFromContentDisposition = extractFilenameFromContentDisposition;
exports.extractFilenameFromUrl = extractFilenameFromUrl;
exports.extractFileExtension = extractFileExtension;
function isValidHttpUrl(urlString) {
    try {
        const parsed = new URL(urlString.trim());
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    }
    catch {
        return false;
    }
}
function detectPlatform(urlString) {
    try {
        const parsed = new URL(urlString);
        const host = parsed.hostname.toLowerCase();
        if (host.includes('youtube.com') || host.includes('youtu.be')) {
            return { isPlatform: true, platform: 'youtube' };
        }
        if (host.includes('drive.google.com') || host.includes('docs.google.com')) {
            return { isPlatform: true, platform: 'googledrive' };
        }
        if (host.includes('twitter.com') || host === 'x.com' || host.endsWith('.x.com')) {
            return { isPlatform: true, platform: 'twitter' };
        }
        if (host.includes('dropbox.com')) {
            return { isPlatform: true, platform: 'dropbox' };
        }
        if (host.includes('instagram.com')) {
            return { isPlatform: true, platform: 'instagram' };
        }
        if (host.includes('tiktok.com')) {
            return { isPlatform: true, platform: 'tiktok' };
        }
        if (host.includes('github.com')) {
            // Check if it's a release asset or raw direct file
            if (host.includes('raw.githubusercontent.com') || parsed.pathname.includes('/releases/download/')) {
                return { isPlatform: false, platform: 'generic_direct' };
            }
            return { isPlatform: true, platform: 'github' };
        }
        return { isPlatform: false, platform: null };
    }
    catch {
        return { isPlatform: false, platform: 'unknown' };
    }
}
function extractFilenameFromContentDisposition(header) {
    if (!header)
        return null;
    // Check for RFC 5987 filename*=UTF-8''filename.ext
    const utf8Match = header.match(/filename\*=UTF-8''([^;]+)/i);
    if (utf8Match && utf8Match[1]) {
        try {
            return decodeURIComponent(utf8Match[1].trim().replace(/^["']|["']$/g, ''));
        }
        catch {
            return utf8Match[1].trim().replace(/^["']|["']$/g, '');
        }
    }
    // Check for standard filename="filename.ext" or filename=filename.ext
    const match = header.match(/filename\s*=\s*(?:"([^"]+)"|([^;\n]+))/i);
    if (match) {
        const name = match[1] || match[2];
        if (name)
            return name.trim().replace(/^["']|["']$/g, '');
    }
    return null;
}
function extractFilenameFromUrl(urlString) {
    try {
        const parsed = new URL(urlString);
        const pathname = parsed.pathname;
        const parts = pathname.split('/').filter(Boolean);
        if (parts.length > 0) {
            const lastPart = parts[parts.length - 1];
            // Decode URI components safely
            try {
                const decoded = decodeURIComponent(lastPart);
                if (decoded && decoded.trim().length > 0) {
                    return decoded.trim();
                }
            }
            catch {
                return lastPart;
            }
        }
        return parsed.hostname;
    }
    catch {
        return 'downloaded_file';
    }
}
function extractFileExtension(filename) {
    const clean = filename.split('?')[0].split('#')[0];
    const lastDot = clean.lastIndexOf('.');
    if (lastDot !== -1 && lastDot < clean.length - 1) {
        const ext = clean.substring(lastDot + 1).toLowerCase();
        // Validate ext length (e.g. up to 10 chars, no weird spaces)
        if (/^[a-z0-9]{1,10}$/.test(ext)) {
            return ext;
        }
    }
    return '';
}
