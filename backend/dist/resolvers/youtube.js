"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveYouTube = resolveYouTube;
const mimeClassifier_1 = require("../utils/mimeClassifier");
const ytdlpWrapper_1 = require("./ytdlpWrapper");
async function resolveYouTube(url) {
    const data = await (0, ytdlpWrapper_1.runYtdlpJson)(url);
    const platformMetadata = (0, ytdlpWrapper_1.parseYtdlpMetadata)(data, 'youtube');
    // Sanitize title for filename
    const cleanTitle = (platformMetadata.title || 'youtube_video')
        .replace(/[\\/:\*\?"<>\|]/g, '_')
        .substring(0, 100);
    const bestFormat = platformMetadata.formats?.find((f) => f.hasVideo && f.hasAudio) ||
        platformMetadata.formats?.find((f) => f.hasVideo) ||
        platformMetadata.formats?.[0];
    const ext = bestFormat?.ext || 'mp4';
    const filename = `${cleanTitle}.${ext}`;
    const sizeBytes = bestFormat?.sizeBytes || data.filesize || data.filesize_approx || null;
    const metadata = {
        filename,
        contentType: ext === 'mp3' || ext === 'm4a' ? `audio/${ext}` : `video/${ext}`,
        category: ext === 'mp3' || ext === 'm4a' ? 'audio' : 'video',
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
        platform: 'youtube',
        metadata,
        platformMetadata,
        statusCode: 200,
        timestamp: new Date().toISOString(),
    };
}
