"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveDirectUrl = resolveDirectUrl;
const directProbe_1 = require("../probe/directProbe");
async function resolveDirectUrl(url) {
    const probe = await (0, directProbe_1.probeUrl)(url);
    return {
        success: true,
        url,
        resolvedUrl: probe.finalUrl,
        isPlatformLink: false,
        platform: null,
        metadata: probe.metadata,
        platformMetadata: null,
        statusCode: probe.statusCode,
        timestamp: new Date().toISOString(),
    };
}
