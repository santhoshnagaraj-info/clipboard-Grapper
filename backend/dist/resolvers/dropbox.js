"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transformDropboxUrl = transformDropboxUrl;
exports.resolveDropbox = resolveDropbox;
const directProbe_1 = require("../probe/directProbe");
function transformDropboxUrl(urlString) {
    try {
        const parsed = new URL(urlString);
        // Set dl=1
        parsed.searchParams.set('dl', '1');
        return parsed.toString();
    }
    catch {
        return urlString;
    }
}
async function resolveDropbox(url) {
    const directUrl = transformDropboxUrl(url);
    const probe = await (0, directProbe_1.probeUrl)(directUrl);
    const platformMetadata = {
        platform: 'dropbox',
        title: probe.metadata.filename || 'Dropbox File',
        directDownloadUrl: directUrl,
        formats: [
            {
                formatId: 'direct',
                label: `Direct File (${(probe.metadata.extension || 'FILE').toUpperCase()})`,
                ext: probe.metadata.extension || 'bin',
                url: directUrl,
                sizeBytes: probe.metadata.sizeBytes,
                sizeFormatted: probe.metadata.sizeFormatted,
            },
        ],
    };
    const metadata = {
        ...probe.metadata,
        isDirectDownload: true,
    };
    return {
        success: true,
        url,
        resolvedUrl: directUrl,
        isPlatformLink: true,
        platform: 'dropbox',
        metadata,
        platformMetadata,
        statusCode: probe.statusCode,
        timestamp: new Date().toISOString(),
    };
}
