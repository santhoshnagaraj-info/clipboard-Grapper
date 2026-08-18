import { ResolveSuccessResponse } from '../types';
import { detectPlatform } from '../utils/urlHelper';
import { resolveDirectUrl } from './directUrl';
import { resolveDropbox } from './dropbox';
import { resolveGoogleDrive } from './googleDrive';
import { resolveTwitter } from './twitter';
import { resolveYouTube } from './youtube';

export async function resolveAnyUrl(url: string): Promise<ResolveSuccessResponse> {
  const { isPlatform, platform } = detectPlatform(url);

  if (isPlatform && platform) {
    try {
      switch (platform) {
        case 'youtube':
          return await resolveYouTube(url);

        case 'googledrive':
          return await resolveGoogleDrive(url);

        case 'dropbox':
          return await resolveDropbox(url);

        case 'twitter':
          return await resolveTwitter(url);

        case 'instagram':
        case 'tiktok':
          return await resolveYouTube(url); // yt-dlp handles Instagram and TikTok natively
      }
    } catch (platformErr: any) {
      console.warn(`[Platform Resolver] ${platform} failed for ${url}: ${platformErr.message}. Trying direct probe fallback...`);
      // Fallback to direct probe if platform resolver throws
      try {
        const directRes = await resolveDirectUrl(url);
        return {
          ...directRes,
          isPlatformLink: true,
          platform,
        };
      } catch {
        // If direct probe also fails, rethrow the platform error
        throw platformErr;
      }
    }
  }

  // Default to direct probe
  return await resolveDirectUrl(url);
}
