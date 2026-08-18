"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const resolvers_1 = require("../resolvers");
const urlHelper_1 = require("../utils/urlHelper");
const router = (0, express_1.Router)();
router.post('/', async (req, res) => {
    const { url, source = 'manual' } = req.body;
    if (!url || typeof url !== 'string' || !url.trim()) {
        const errorRes = {
            success: false,
            url: url || '',
            error: {
                code: 'INVALID_URL',
                message: 'A valid URL string must be provided in the request body.',
            },
            timestamp: new Date().toISOString(),
        };
        return res.status(400).json(errorRes);
    }
    const cleanUrl = url.trim();
    if (!(0, urlHelper_1.isValidHttpUrl)(cleanUrl)) {
        const errorRes = {
            success: false,
            url: cleanUrl,
            error: {
                code: 'INVALID_URL',
                message: 'URL must start with http:// or https://.',
            },
            timestamp: new Date().toISOString(),
        };
        return res.status(400).json(errorRes);
    }
    try {
        const resolveResult = await (0, resolvers_1.resolveAnyUrl)(cleanUrl);
        console.log(`[Resolve] [${source.toUpperCase()}] ${cleanUrl} -> ${resolveResult.metadata.category.toUpperCase()} (${resolveResult.metadata.filename}, ${resolveResult.metadata.sizeFormatted})`);
        return res.json(resolveResult);
    }
    catch (err) {
        console.error(`[Resolve Error] ${cleanUrl}:`, err.message);
        const isTimeout = err.name === 'AbortError' || err.message?.includes('timeout') || err.message?.includes('aborted');
        const isUnreachable = err.message?.includes('ENOTFOUND') || err.message?.includes('ECONNREFUSED');
        const errorCode = isTimeout ? 'TIMEOUT' : isUnreachable ? 'UNREACHABLE' : 'PROBE_FAILED';
        const errorRes = {
            success: false,
            url: cleanUrl,
            error: {
                code: errorCode,
                message: err.message || 'Failed to resolve target URL.',
            },
            timestamp: new Date().toISOString(),
        };
        return res.status(502).json(errorRes);
    }
});
exports.default = router;
