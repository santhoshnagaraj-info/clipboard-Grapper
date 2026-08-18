import { resolveUrl } from '../lib/api';
import { addHistoryItem, getSettings } from '../lib/storage';
import { ResolveResponse } from '../types';

let isCreatingOffscreen = false;

// Ensure offscreen document is active for clipboard reading
async function ensureOffscreenDocument() {
  const offscreenUrl = 'src/offscreen/offscreen.html';

  // Check if offscreen document already exists
  if ('hasDocument' in chrome.offscreen) {
    const exists = await chrome.offscreen.hasDocument();
    if (exists) return;
  }

  if (isCreatingOffscreen) return;
  isCreatingOffscreen = true;

  try {
    await chrome.offscreen.createDocument({
      url: offscreenUrl,
      reasons: [chrome.offscreen.Reason.CLIPBOARD],
      justification: 'ClipCatch monitors clipboard for copied download links',
    });
  } catch (err: any) {
    if (!err.message?.includes('Only a single offscreen document may be created')) {
      console.warn('Offscreen document creation:', err.message);
    }
  } finally {
    isCreatingOffscreen = false;
  }
}

// Category badge color map
const BADGE_COLORS: Record<string, string> = {
  video: '#8B5CF6', // Purple
  audio: '#EC4899', // Pink
  image: '#10B981', // Emerald
  document: '#3B82F6', // Blue
  archive: '#F59E0B', // Amber
  executable: '#EF4444', // Red
  webpage: '#6B7280', // Gray
  unknown: '#6366F1', // Indigo
};

// Process detected or submitted URL
async function processUrl(url: string, source: 'clipboard' | 'content_script' | 'manual' = 'clipboard'): Promise<ResolveResponse | null> {
  const settings = await getSettings();
  if (source !== 'manual' && !settings.monitoringEnabled) {
    return null;
  }

  // Deduplication check: check last processed URL and timestamp
  const cache = await chrome.storage.local.get(['lastUrl', 'lastUrlTime']);
  const now = Date.now();
  if (source !== 'manual' && cache.lastUrl === url && now - (cache.lastUrlTime || 0) < 8000) {
    return null;
  }

  await chrome.storage.local.set({ lastUrl: url, lastUrlTime: now });

  // Update badge to show processing
  await chrome.action.setBadgeText({ text: '...' });
  await chrome.action.setBadgeBackgroundColor({ color: '#2563EB' });

  try {
    const res = await resolveUrl(url, source);

    if (res.success) {
      const { metadata, isPlatformLink, platform } = res;

      // Add to persistent history
      await addHistoryItem({
        url,
        resolvedUrl: res.resolvedUrl,
        success: true,
        isPlatformLink,
        platform,
        metadata,
        timestamp: res.timestamp,
        source,
      });

      // Update badge with category abbreviation
      const badgeText = (metadata.extension || metadata.category || 'OK').substring(0, 4).toUpperCase();
      await chrome.action.setBadgeText({ text: badgeText });
      await chrome.action.setBadgeBackgroundColor({
        color: BADGE_COLORS[metadata.category] || '#2563EB',
      });

      // Show notification if enabled
      if (settings.notificationsEnabled) {
        const title = isPlatformLink ? `ClipCatch: ${platform?.toUpperCase()} Link` : `ClipCatch: Detected ${metadata.category.toUpperCase()}`;
        const message = `${metadata.filename} (${metadata.sizeFormatted})`;

        chrome.notifications.create({
          type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon-128.png'),
          title,
          message,
          priority: 1,
        });
      }
    } else {
      await addHistoryItem({
        url,
        success: false,
        error: res.error.message,
        timestamp: res.timestamp,
        source,
      });

      await chrome.action.setBadgeText({ text: 'ERR' });
      await chrome.action.setBadgeBackgroundColor({ color: '#EF4444' });
    }

    // Clear badge after 7 seconds
    setTimeout(async () => {
      const current = await chrome.action.getBadgeText({});
      if (current !== '...') {
        await chrome.action.setBadgeText({ text: '' });
      }
    }, 7000);

    return res;
  } catch (err: any) {
    console.error('Error processing URL:', err);
    await chrome.action.setBadgeText({ text: '!' });
    await chrome.action.setBadgeBackgroundColor({ color: '#EF4444' });
    return null;
  }
}

// Read clipboard via offscreen document
async function checkClipboard() {
  try {
    await ensureOffscreenDocument();
    const response = await chrome.runtime.sendMessage({ type: 'READ_CLIPBOARD' });
    if (response?.success && response.text) {
      const text = response.text.trim();
      if (text.startsWith('http://') || text.startsWith('https://')) {
        await processUrl(text, 'clipboard');
      }
    }
  } catch {
    // Offscreen document might not be ready or active
  }
}

// Runtime message listener
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'URL_COPIED' && message.url) {
    (async () => {
      const result = await processUrl(message.url, message.source || 'content_script');
      sendResponse({ success: true, result });
    })();
    return true;
  }

  if (message?.type === 'RESOLVE_URL_MANUAL' && message.url) {
    (async () => {
      const result = await processUrl(message.url, 'manual');
      sendResponse({ success: true, result });
    })();
    return true;
  }

  if (message?.type === 'CHECK_CLIPBOARD') {
    (async () => {
      await checkClipboard();
      sendResponse({ success: true });
    })();
    return true;
  }
});

// Setup alarms on installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('ClipCatch Extension Installed - Initializing Service Worker');
  chrome.alarms.create('CLIPBOARD_HEARTBEAT', { periodInMinutes: 0.5 });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'CLIPBOARD_HEARTBEAT') {
    checkClipboard().catch(() => {});
  }
});
