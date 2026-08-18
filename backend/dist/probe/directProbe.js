"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.probeUrl = probeUrl;
const mimeClassifier_1 = require("../utils/mimeClassifier");
const urlHelper_1 = require("../utils/urlHelper");
const DEFAULT_USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36';
async function probeUrl(targetUrl, timeoutMs = 8000) {
    let response = null;
    let finalUrl = targetUrl;
    let usedFallback = false;
    // 1. Try HEAD request first
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        response = await fetch(targetUrl, {
            method: 'HEAD',
            headers: {
                'User-Agent': DEFAULT_USER_AGENT,
                Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            },
            redirect: 'follow',
            signal: controller.signal,
        });
        clearTimeout(timer);
        finalUrl = response.url || targetUrl;
        // If server rejects HEAD (405, 501, 403, 400), try fallback Range GET
        if (response.status >= 400) {
            usedFallback = true;
            response = null;
        }
    }
    catch {
        usedFallback = true;
    }
    // 2. Fallback to lightweight Range GET request if HEAD failed or was rejected
    if (usedFallback || !response || !response.ok) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), timeoutMs);
            const getResponse = await fetch(targetUrl, {
                method: 'GET',
                headers: {
                    'User-Agent': DEFAULT_USER_AGENT,
                    Range: 'bytes=0-0',
                    Accept: '*/*',
                },
                redirect: 'follow',
                signal: controller.signal,
            });
            clearTimeout(timer);
            finalUrl = getResponse.url || targetUrl;
            // Cancel reading the body stream immediately to avoid downloading the file
            try {
                if (getResponse.body) {
                    const reader = getResponse.body.getReader();
                    reader.cancel().catch(() => { });
                }
            }
            catch { }
            response = getResponse;
        }
        catch (err) {
            if (!response) {
                throw new Error(err.message || 'Probe request failed');
            }
        }
    }
    if (!response) {
        throw new Error('Unable to establish connection to target URL');
    }
    const rawHeaders = {};
    response.headers.forEach((val, key) => {
        rawHeaders[key.toLowerCase()] = val;
    });
    const contentType = rawHeaders['content-type'] || 'application/octet-stream';
    const contentDisposition = rawHeaders['content-disposition'] || null;
    // Extract content length (from content-length or content-range)
    let sizeBytes = null;
    if (rawHeaders['content-length']) {
        const parsed = parseInt(rawHeaders['content-length'], 10);
        if (!isNaN(parsed) && parsed >= 0) {
            sizeBytes = parsed;
        }
    }
    else if (rawHeaders['content-range']) {
        const match = rawHeaders['content-range'].match(/\/(\d+)/);
        if (match && match[1]) {
            const parsed = parseInt(match[1], 10);
            if (!isNaN(parsed) && parsed >= 0) {
                sizeBytes = parsed;
            }
        }
    }
    // Extract filename
    let filename = (0, urlHelper_1.extractFilenameFromContentDisposition)(contentDisposition) ||
        (0, urlHelper_1.extractFilenameFromUrl)(finalUrl) ||
        'download';
    // Extract extension
    let extension = (0, urlHelper_1.extractFileExtension)(filename);
    // Classify category
    const category = (0, mimeClassifier_1.classifyMimeAndExt)(contentType, extension);
    // If filename has no extension but category is clear, try inferring default extension
    if (!extension) {
        if (contentType.includes('pdf'))
            extension = 'pdf';
        else if (contentType.includes('png'))
            extension = 'png';
        else if (contentType.includes('jpeg') || contentType.includes('jpg'))
            extension = 'jpg';
        else if (contentType.includes('mp4'))
            extension = 'mp4';
        else if (contentType.includes('zip'))
            extension = 'zip';
        if (extension && !filename.includes('.')) {
            filename = `${filename}.${extension}`;
        }
    }
    // Determine if direct download
    const isAttachment = contentDisposition ? contentDisposition.toLowerCase().includes('attachment') : false;
    const isMediaOrDoc = ['video', 'audio', 'image', 'document', 'archive', 'executable'].includes(category);
    const isDirectDownload = isAttachment || isMediaOrDoc;
    const metadata = {
        filename,
        contentType,
        category,
        sizeBytes,
        sizeFormatted: (0, mimeClassifier_1.formatBytes)(sizeBytes),
        extension,
        isDirectDownload,
        contentDisposition,
    };
    return {
        success: true,
        statusCode: response.status,
        finalUrl,
        metadata,
        rawHeaders,
    };
}
