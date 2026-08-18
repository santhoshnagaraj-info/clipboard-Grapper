import { probeUrl } from '../probe/directProbe';
import { PlatformMetadata, ResolveSuccessResponse } from '../types';

export function transformDropboxUrl(urlString: string): string {
  try {
    const parsed = new URL(urlString);

    // Set dl=1
    parsed.searchParams.set('dl', '1');

    return parsed.toString();
  } catch {
    return urlString;
  }
}

export async function resolveDropbox(url: string): Promise<ResolveSuccessResponse> {
  const directUrl = transformDropboxUrl(url);

  const probe = await probeUrl(directUrl);

  const platformMetadata: PlatformMetadata = {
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
