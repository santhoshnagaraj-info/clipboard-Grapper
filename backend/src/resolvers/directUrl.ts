import { probeUrl } from '../probe/directProbe';
import { ResolveSuccessResponse } from '../types';

export async function resolveDirectUrl(url: string): Promise<ResolveSuccessResponse> {
  const probe = await probeUrl(url);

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
