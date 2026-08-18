"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveTwitter = resolveTwitter;
const mimeClassifier_1 = require("../utils/mimeClassifier");
const ytdlpWrapper_1 = require("./ytdlpWrapper");
async function resolveTwitter(url) {
    const data = await (0, ytdlpWrapper_1.runYtdlpJson)(url);
    const platformMetadata = (0, ytdlpWrapper_1.parseYtdlpMetadata)(data, 'twitter');
    const cleanTitle = (platformMetadata.title || 'twitter_media')
        .replace(/[\\/:\*\?"<>\|]/g, '_')
        .substring(0, 80);
    const bestFormat = platformMetadata.formats?.find((f) => f.hasVideo && f.hasAudio) ||
        platformMetadata.formats?.find((f) => f.hasVideo) ||
        platformMetadata.formats?.[0];
    const ext = bestFormat?.ext || 'mp4';
    const filename = `${cleanTitle}.${ext}`;
    const sizeBytes = bestFormat?.sizeBytes || data.filesize || data.filesize_approx || null;
    const metadata = {
        filename,
        contentType: `video/${ext}`,
        category: 'video',
        sizeBytes,
        sizeFormatted: (0, mimeClassifier_1.formatBytes)(sizeBytes),
        extension: ext,
        isDirectDownload: true,
    };
    return {
        success: true,
        url,
        resolvedUrl: platformMetadata.directDownloadUrl || url,
        isPlatformLink: true,
        platform: 'twitter',
        metadata,
        platformMetadata,
        statusCode: 200,
        timestamp: new Date().toISOString(),
    };
}
