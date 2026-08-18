"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runYtdlpJson = runYtdlpJson;
exports.parseYtdlpMetadata = parseYtdlpMetadata;
const child_process_1 = require("child_process");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const mimeClassifier_1 = require("../utils/mimeClassifier");
function getYtdlpPath() {
    // Check local standalone binary first
    const localBinary = path_1.default.join(__dirname, '..', '..', 'bin', 'yt-dlp');
    if (fs_1.default.existsSync(localBinary)) {
        return localBinary;
    }
    return 'yt-dlp';
}
function formatDuration(seconds) {
    if (!seconds || seconds <= 0)
        return '0:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const secsStr = secs < 10 ? `0${secs}` : `${secs}`;
    if (hrs > 0) {
        const minsStr = mins < 10 ? `0${mins}` : `${mins}`;
        return `${hrs}:${minsStr}:${secsStr}`;
    }
    return `${mins}:${secsStr}`;
}
async function runYtdlpJson(url, timeoutMs = 20000) {
    const binary = getYtdlpPath();
    return new Promise((resolve, reject) => {
        const args = [
            '--dump-json',
            '--no-playlist',
            '--no-warnings',
            '--no-check-certificates',
            url,
        ];
        const child = (0, child_process_1.execFile)(binary, args, {
            timeout: timeoutMs,
            maxBuffer: 10 * 1024 * 1024, // 10MB JSON buffer
        }, (error, stdout, stderr) => {
            if (error) {
                return reject(new Error(stderr || error.message));
            }
            try {
                const parsed = JSON.parse(stdout.trim());
                resolve(parsed);
            }
            catch (e) {
                reject(new Error(`Failed to parse yt-dlp JSON output: ${e.message}`));
            }
        });
    });
}
function parseYtdlpMetadata(data, platform) {
    const title = data.title || 'Media File';
    const uploader = data.uploader || data.channel || data.artist || undefined;
    const thumbnail = data.thumbnail || (data.thumbnails && data.thumbnails[0]?.url) || undefined;
    const durationSeconds = data.duration || undefined;
    const durationFormatted = formatDuration(durationSeconds);
    const viewCount = data.view_count || undefined;
    const rawFormats = data.formats || [];
    const formatOptions = [];
    // Filter and prioritize high-quality direct downloadable streams
    // 1. Direct combined audio+video formats
    const directStreams = rawFormats.filter((f) => f.url && f.protocol !== 'mhtml');
    // Find best 1080p, 720p, 480p, 360p and audio-only formats
    const seenLabels = new Set();
    // If there's a primary direct url on the root object
    if (data.url && (data.ext === 'mp4' || data.ext === 'webm' || data.ext === 'mp3' || data.ext === 'm4a')) {
        const label = `Best Direct (${(data.ext || 'mp4').toUpperCase()})`;
        seenLabels.add(label);
        formatOptions.push({
            formatId: data.format_id || 'best',
            label,
            ext: data.ext || 'mp4',
            url: data.url,
            sizeBytes: data.filesize || data.filesize_approx || null,
            sizeFormatted: (0, mimeClassifier_1.formatBytes)(data.filesize || data.filesize_approx),
            resolution: data.resolution || `${data.width}x${data.height}`,
            hasVideo: Boolean(data.vcodec && data.vcodec !== 'none'),
            hasAudio: Boolean(data.acodec && data.acodec !== 'none'),
        });
    }
    // Iterate over available formats
    for (const f of directStreams) {
        const ext = f.ext || 'mp4';
        const isVideo = f.vcodec && f.vcodec !== 'none';
        const isAudio = f.acodec && f.acodec !== 'none';
        const height = f.height || 0;
        const note = f.format_note || '';
        let label = '';
        if (isVideo && isAudio) {
            label = `${height ? `${height}p` : note || 'Video'} (${ext.toUpperCase()})`;
        }
        else if (isVideo && !isAudio) {
            label = `${height ? `${height}p` : note || 'Video'} [Video Only] (${ext.toUpperCase()})`;
        }
        else if (!isVideo && isAudio) {
            const abr = f.abr ? `${Math.round(f.abr)}kbps` : '';
            label = `Audio ${abr} (${ext.toUpperCase()})`.trim();
        }
        if (label && !seenLabels.has(label) && f.url) {
            seenLabels.add(label);
            formatOptions.push({
                formatId: String(f.format_id),
                label,
                ext,
                url: f.url,
                sizeBytes: f.filesize || f.filesize_approx || null,
                sizeFormatted: (0, mimeClassifier_1.formatBytes)(f.filesize || f.filesize_approx),
                resolution: f.resolution || (height ? `${f.width || '?'}x${height}` : undefined),
                quality: f.format_note,
                hasVideo: isVideo,
                hasAudio: isAudio,
            });
        }
    }
    // Find best single direct download URL (prefer video+audio, then highest res video)
    const bestCombined = formatOptions.find((f) => f.hasVideo && f.hasAudio) ||
        formatOptions.find((f) => f.hasVideo) ||
        formatOptions[0];
    return {
        platform,
        title,
        uploader,
        thumbnail,
        durationSeconds,
        durationFormatted,
        viewCount,
        formats: formatOptions.slice(0, 10), // Return top 10 relevant formats
        directDownloadUrl: bestCombined?.url || data.url || undefined,
        originalUrl: data.webpage_url || undefined,
    };
}
