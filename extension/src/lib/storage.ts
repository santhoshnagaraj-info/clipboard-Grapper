import { AppSettings, HistoryItem } from '../types';

export const DEFAULT_SETTINGS: AppSettings = {
  backendUrl: 'http://localhost:3000',
  monitoringEnabled: true,
  notificationsEnabled: true,
  autoDownloadDirect: false,
};

export async function getSettings(): Promise<AppSettings> {
  const result = await chrome.storage.local.get('settings');
  return { ...DEFAULT_SETTINGS, ...(result.settings || {}) };
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const updated = { ...current, ...settings };
  await chrome.storage.local.set({ settings: updated });
  return updated;
}

export async function getHistory(): Promise<HistoryItem[]> {
  const result = await chrome.storage.local.get('history');
  return (result.history as HistoryItem[]) || [];
}

export async function addHistoryItem(item: Omit<HistoryItem, 'id'>): Promise<HistoryItem[]> {
  const history = await getHistory();
  const newItem: HistoryItem = {
    ...item,
    id: `${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
  };

  // Keep latest 50 items
  const updated = [newItem, ...history.filter((h) => h.url !== item.url)].slice(0, 50);
  await chrome.storage.local.set({ history: updated });
  return updated;
}

export async function clearHistory(): Promise<void> {
  await chrome.storage.local.set({ history: [] });
}
