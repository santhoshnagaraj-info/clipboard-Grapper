import { FileMetadata, PlatformMetadata, ResolveSuccessResponse } from '../types';
import { formatBytes } from '../utils/mimeClassifier';
import { parseYtdlpMetadata, runYtdlpJson } from './ytdlpWrapper';

export async function resolveYouTube(url: string): Promise<ResolveSuccessResponse> {
  const data = await runYtdlpJson(url);
  const platformMetadata: PlatformMetadata = parseYtdlpMetadata(data, 'youtube');

  // Sanitize title for filename
  const cleanTitle = (platformMetadata.title || 'youtube_video')
    .replace(/[\\/:\*\?"<>\|]/g, '_')
    .substring(0, 100);

  const bestFormat =
    platformMetadata.formats?.find((f) => f.hasVideo && f.hasAudio) ||
    platformMetadata.formats?.find((f) => f.hasVideo) ||
    platformMetadata.formats?.[0];

  const ext = bestFormat?.ext || 'mp4';
  const filename = `${cleanTitle}.${ext}`;
  const sizeBytes = bestFormat?.sizeBytes || data.filesize || data.filesize_approx || null;

  const metadata: FileMetadata = {
    filename,
    contentType: ext === 'mp3' || ext === 'm4a' ? `audio/${ext}` : `video/${ext}`,
    category: ext === 'mp3' || ext === 'm4a' ? 'audio' : 'video',
    sizeBytes,
    sizeFormatted: formatBytes(sizeBytes),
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
