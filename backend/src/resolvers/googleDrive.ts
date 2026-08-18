import { probeUrl } from '../probe/directProbe';
import { PlatformMetadata, ResolveSuccessResponse } from '../types';

export function extractGoogleDriveId(urlString: string): { fileId: string | null; docType?: string } {
  try {
    const parsed = new URL(urlString);
    const pathname = parsed.pathname;

    // 1. /file/d/{ID}
    const fileMatch = pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch && fileMatch[1]) {
      return { fileId: fileMatch[1], docType: 'file' };
    }

    // 2. /document/d/{ID}
    const docMatch = pathname.match(/\/document\/d\/([a-zA-Z0-9_-]+)/);
    if (docMatch && docMatch[1]) {
      return { fileId: docMatch[1], docType: 'doc' };
    }

    // 3. /spreadsheets/d/{ID}
    const sheetMatch = pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (sheetMatch && sheetMatch[1]) {
      return { fileId: sheetMatch[1], docType: 'sheet' };
    }

    // 4. /presentation/d/{ID}
    const slideMatch = pathname.match(/\/presentation\/d\/([a-zA-Z0-9_-]+)/);
    if (slideMatch && slideMatch[1]) {
      return { fileId: slideMatch[1], docType: 'slide' };
    }

    // 5. ?id={ID}
    const idParam = parsed.searchParams.get('id');
    if (idParam) {
      return { fileId: idParam, docType: 'file' };
    }

    return { fileId: null };
  } catch {
    return { fileId: null };
  }
}

export function buildGoogleDriveDirectUrl(fileId: string, docType = 'file'): string {
  if (docType === 'doc') {
    return `https://docs.google.com/document/d/${fileId}/export?format=pdf`;
  }
  if (docType === 'sheet') {
    return `https://docs.google.com/spreadsheets/d/${fileId}/export?format=xlsx`;
  }
  if (docType === 'slide') {
    return `https://docs.google.com/presentation/d/${fileId}/export?format=pdf`;
  }
  return `https://drive.google.com/uc?export=download&id=${fileId}&confirm=t`;
}

export async function resolveGoogleDrive(url: string): Promise<ResolveSuccessResponse> {
  const { fileId, docType } = extractGoogleDriveId(url);

  if (!fileId) {
    throw new Error('Invalid Google Drive link: Could not extract File ID.');
  }

  const directDownloadUrl = buildGoogleDriveDirectUrl(fileId, docType);

  // Probe direct download link to extract real filename, content-type, size
  const probe = await probeUrl(directDownloadUrl);

  const platformMetadata: PlatformMetadata = {
    platform: 'googledrive',
    title: probe.metadata.filename || `Google Drive File (${fileId})`,
    directDownloadUrl,
    formats: [
      {
        formatId: 'direct',
        label: `Direct Download (${probe.metadata.extension.toUpperCase() || 'FILE'})`,
        ext: probe.metadata.extension || 'file',
        url: directDownloadUrl,
        sizeBytes: probe.metadata.sizeBytes,
        sizeFormatted: probe.metadata.sizeFormatted,
      },
    ],
  };

  // Ensure isDirectDownload is true for drive links
  const metadata = {
    ...probe.metadata,
    isDirectDownload: true,
  };

  return {
    success: true,
    url,
    resolvedUrl: directDownloadUrl,
    isPlatformLink: true,
    platform: 'googledrive',
    metadata,
    platformMetadata,
    statusCode: probe.statusCode,
    timestamp: new Date().toISOString(),
  };
}
