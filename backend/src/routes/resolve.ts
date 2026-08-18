import { Router, Request, Response } from 'express';
import { resolveAnyUrl } from '../resolvers';
import { ResolveErrorResponse, ResolveRequest } from '../types';
import { isValidHttpUrl } from '../utils/urlHelper';

const router = Router();

router.post('/', async (req: Request<{}, {}, ResolveRequest>, res: Response) => {
  const { url, source = 'manual' } = req.body;

  if (!url || typeof url !== 'string' || !url.trim()) {
    const errorRes: ResolveErrorResponse = {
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

  if (!isValidHttpUrl(cleanUrl)) {
    const errorRes: ResolveErrorResponse = {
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
    const resolveResult = await resolveAnyUrl(cleanUrl);

    console.log(
      `[Resolve] [${source.toUpperCase()}] ${cleanUrl} -> ${resolveResult.metadata.category.toUpperCase()} (${resolveResult.metadata.filename}, ${resolveResult.metadata.sizeFormatted})`
    );

    return res.json(resolveResult);
  } catch (err: any) {
    console.error(`[Resolve Error] ${cleanUrl}:`, err.message);

    const isTimeout = err.name === 'AbortError' || err.message?.includes('timeout') || err.message?.includes('aborted');
    const isUnreachable = err.message?.includes('ENOTFOUND') || err.message?.includes('ECONNREFUSED');

    const errorCode = isTimeout ? 'TIMEOUT' : isUnreachable ? 'UNREACHABLE' : 'PROBE_FAILED';

    const errorRes: ResolveErrorResponse = {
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

export default router;
