import { ResolveResponse } from '../types';
import { getSettings } from './storage';

export async function checkBackendHealth(customUrl?: string): Promise<boolean> {
  try {
    const settings = await getSettings();
    const baseUrl = customUrl || settings.backendUrl;
    const res = await fetch(`${baseUrl}/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function resolveUrl(
  url: string,
  source: 'clipboard' | 'content_script' | 'manual' = 'manual'
): Promise<ResolveResponse> {
  const settings = await getSettings();
  const baseUrl = settings.backendUrl || 'http://localhost:3000';

  try {
    const res = await fetch(`${baseUrl}/resolve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ url, source }),
    });

    const data: ResolveResponse = await res.json();
    return data;
  } catch (err: any) {
    return {
      success: false,
      url,
      error: {
        code: 'UNREACHABLE',
        message: err.message || 'Cannot reach ClipCatch backend server on ' + baseUrl,
      },
      timestamp: new Date().toISOString(),
    };
  }
}
