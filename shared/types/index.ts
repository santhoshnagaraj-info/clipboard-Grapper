export type FileCategory =
  | 'video'
  | 'audio'
  | 'image'
  | 'document'
  | 'archive'
  | 'executable'
  | 'code'
  | 'webpage'
  | 'unknown';

export type PlatformType =
  | 'youtube'
  | 'googledrive'
  | 'twitter'
  | 'dropbox'
  | 'instagram'
  | 'tiktok'
  | 'github'
  | 'generic_direct'
  | 'unknown';

export interface FormatOption {
  formatId: string;
  label: string; // e.g. "1080p (MP4)", "720p (MP4)", "Audio (128kbps M4A)"
  ext: string;
  url: string;
  sizeBytes?: number | null;
  sizeFormatted?: string;
  resolution?: string;
  quality?: string;
  hasVideo?: boolean;
  hasAudio?: boolean;
}

export interface PlatformMetadata {
  platform: PlatformType;
  title: string;
  uploader?: string;
  thumbnail?: string;
  durationSeconds?: number;
  durationFormatted?: string;
  viewCount?: number;
  formats?: FormatOption[];
  directDownloadUrl?: string;
  originalUrl?: string;
}

export interface FileMetadata {
  filename: string;
  contentType: string;
  category: FileCategory;
  sizeBytes: number | null;
  sizeFormatted: string;
  extension: string;
  isDirectDownload: boolean;
  contentDisposition?: string | null;
}

export interface ResolveRequest {
  url: string;
  source?: 'clipboard' | 'manual' | 'content_script';
}

export interface ResolveSuccessResponse {
  success: true;
  url: string;
  resolvedUrl: string;
  isPlatformLink: boolean;
  platform: PlatformType | null;
  metadata: FileMetadata;
  platformMetadata?: PlatformMetadata | null;
  timestamp: string;
  statusCode?: number;
}

export interface ResolveErrorResponse {
  success: false;
  url: string;
  error: {
    code: 'INVALID_URL' | 'UNREACHABLE' | 'TIMEOUT' | 'NOT_FOUND' | 'PROBE_FAILED' | 'PLATFORM_RESOLVE_FAILED' | 'SERVER_ERROR';
    message: string;
  };
  timestamp: string;
}

export type ResolveResponse = ResolveSuccessResponse | ResolveErrorResponse;

export interface HistoryItem {
  id: string;
  url: string;
  resolvedUrl?: string;
  success: boolean;
  isPlatformLink?: boolean;
  platform?: PlatformType | null;
  metadata?: FileMetadata;
  platformMetadata?: PlatformMetadata | null;
  error?: string;
  timestamp: string;
  source: 'clipboard' | 'content_script' | 'manual';
}

export interface AppSettings {
  backendUrl: string;
  monitoringEnabled: boolean;
  notificationsEnabled: boolean;
  autoDownloadDirect: boolean;
}
