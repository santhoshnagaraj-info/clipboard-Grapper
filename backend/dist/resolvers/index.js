"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveAnyUrl = resolveAnyUrl;
const urlHelper_1 = require("../utils/urlHelper");
const directUrl_1 = require("./directUrl");
const dropbox_1 = require("./dropbox");
const googleDrive_1 = require("./googleDrive");
const twitter_1 = require("./twitter");
const youtube_1 = require("./youtube");
async function resolveAnyUrl(url) {
    const { isPlatform, platform } = (0, urlHelper_1.detectPlatform)(url);
    if (isPlatform && platform) {
        try {
            switch (platform) {
                case 'youtube':
                    return await (0, youtube_1.resolveYouTube)(url);
                case 'googledrive':
                    return await (0, googleDrive_1.resolveGoogleDrive)(url);
                case 'dropbox':
                    return await (0, dropbox_1.resolveDropbox)(url);
                case 'twitter':
                    return await (0, twitter_1.resolveTwitter)(url);
                case 'instagram':
                case 'tiktok':
                    return await (0, youtube_1.resolveYouTube)(url); // yt-dlp handles Instagram and TikTok natively
            }
        }
        catch (platformErr) {
            console.warn(`[Platform Resolver] ${platform} failed for ${url}: ${platformErr.message}. Trying direct probe fallback...`);
            // Fallback to direct probe if platform resolver throws
            try {
                const directRes = await (0, directUrl_1.resolveDirectUrl)(url);
                return {
                    ...directRes,
                    isPlatformLink: true,
                    platform,
                };
            }
            catch {
                // If direct probe also fails, rethrow the platform error
                throw platformErr;
            }
        }
    }
    // Default to direct probe
    return await (0, directUrl_1.resolveDirectUrl)(url);
}
