import React, { useEffect, useState } from 'react';
import { checkBackendHealth, resolveUrl } from '../lib/api';
import { clearHistory, getHistory, getSettings, saveSettings } from '../lib/storage';
import { AppSettings, HistoryItem, ResolveResponse } from '../types';

const SAMPLE_URLS = [
  { label: 'Sample PDF', url: 'https://raw.githubusercontent.com/mozilla/pdf.js/master/examples/learning/helloworld.pdf' },
  { label: 'Sample Image', url: 'https://picsum.photos/400/300.jpg' },
  { label: 'Sample ZIP', url: 'https://github.com/git/git/archive/refs/tags/v2.45.0.zip' },
  { label: 'Sample MP4', url: 'https://raw.githubusercontent.com/bower-media-samples/mp4-video/master/video.mp4' },
  { label: 'YouTube Video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
];

export const App: React.FC = () => {
  const [urlInput, setUrlInput] = useState('');
  const [isProbing, setIsProbing] = useState(false);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [settings, setSettings] = useState<AppSettings>({
    backendUrl: 'http://localhost:3000',
    monitoringEnabled: true,
    notificationsEnabled: true,
    autoDownloadDirect: false,
  });
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [latestResult, setLatestResult] = useState<ResolveResponse | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Load initial state and check backend health
  useEffect(() => {
    async function init() {
      const storedSettings = await getSettings();
      setSettings(storedSettings);

      const isHealthy = await checkBackendHealth(storedSettings.backendUrl);
      setBackendOnline(isHealthy);

      const storedHistory = await getHistory();
      setHistory(storedHistory);
      if (storedHistory.length > 0 && storedHistory[0].success && storedHistory[0].metadata) {
        setLatestResult({
          success: true,
          url: storedHistory[0].url,
          resolvedUrl: storedHistory[0].resolvedUrl || storedHistory[0].url,
          isPlatformLink: storedHistory[0].isPlatformLink || false,
          platform: storedHistory[0].platform || null,
          metadata: storedHistory[0].metadata,
          timestamp: storedHistory[0].timestamp,
        });
      }
    }
    init();

    // Check for clipboard text when popup opens if empty
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then((clipText) => {
        const trimmed = clipText.trim();
        if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
          setUrlInput(trimmed);
        }
      }).catch(() => {});
    }

    // Interval health check
    const interval = setInterval(async () => {
      const isHealthy = await checkBackendHealth();
      setBackendOnline(isHealthy);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleToggleMonitoring = async () => {
    const updated = await saveSettings({ monitoringEnabled: !settings.monitoringEnabled });
    setSettings(updated);
  };

  const handleProbe = async (targetUrl?: string) => {
    const url = targetUrl || urlInput.trim();
    if (!url) return;

    setIsProbing(true);
    setStatusMessage(null);

    try {
      // Send manual resolve message to background worker to update state
      if (typeof chrome !== 'undefined' && chrome.runtime?.sendMessage) {
        chrome.runtime.sendMessage({
          type: 'RESOLVE_URL_MANUAL',
          url,
        });
      }

      const res = await resolveUrl(url, 'manual');
      setLatestResult(res);

      // Refresh history
      const updatedHistory = await getHistory();
      setHistory(updatedHistory);

      if (!res.success) {
        setStatusMessage(`Probe Failed: ${res.error.message}`);
      } else {
        setStatusMessage(null);
      }
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message}`);
    } finally {
      setIsProbing(false);
    }
  };

  const handleClearHistory = async () => {
    await clearHistory();
    setHistory([]);
    setLatestResult(null);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setStatusMessage('Copied to clipboard!');
    setTimeout(() => setStatusMessage(null), 2000);
  };

  return (
    <div className="container">
      {/* Header */}
      <header className="header">
        <div className="header-brand">
          <div className="logo-badge">CC</div>
          <span className="brand-title">ClipCatch</span>
        </div>

        <div className="header-status-group">
          <div className={`status-pill ${backendOnline ? '' : 'offline'}`}>
            <span className="status-dot" />
            <span>{backendOnline ? 'Backend Online' : 'Backend Offline'}</span>
          </div>

          <button
            className="toggle-btn"
            title={settings.monitoringEnabled ? 'Monitoring Active (Click to Pause)' : 'Monitoring Paused (Click to Enable)'}
            onClick={handleToggleMonitoring}
          >
            {settings.monitoringEnabled ? '🟢 Active' : '⏸️ Paused'}
          </button>

          <button
            className="btn-secondary"
            style={{ padding: '3px 7px' }}
            onClick={() => setShowSettings(!showSettings)}
            title="Settings"
          >
            ⚙️
          </button>
        </div>
      </header>

      {/* Settings Panel (Collapsible) */}
      {showSettings && (
        <div className="card settings-section">
          <div className="card-title">Configuration</div>
          <div className="setting-row">
            <span>Backend URL:</span>
            <input
              className="setting-input"
              value={settings.backendUrl}
              onChange={async (e) => {
                const val = e.target.value;
                const updated = await saveSettings({ backendUrl: val });
                setSettings(updated);
              }}
            />
          </div>
          <div className="setting-row">
            <span>Notifications:</span>
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={async (e) => {
                const updated = await saveSettings({ notificationsEnabled: e.target.checked });
                setSettings(updated);
              }}
            />
          </div>
        </div>
      )}

      {/* Probe Input */}
      <div className="card">
        <div className="card-title">
          <span>URL Probe / Resolver</span>
          {statusMessage && <span style={{ color: '#60a5fa', fontSize: 11 }}>{statusMessage}</span>}
        </div>

        <form
          className="probe-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleProbe();
          }}
        >
          <input
            className="probe-input"
            placeholder="Paste URL (e.g. https://... or sample below)"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
          />
          <button type="submit" className="btn-primary" disabled={isProbing || !urlInput.trim()}>
            {isProbing ? 'Probing...' : 'Probe'}
          </button>
        </form>

        <div className="sample-chips">
          {SAMPLE_URLS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              className="chip"
              onClick={() => {
                setUrlInput(sample.url);
                handleProbe(sample.url);
              }}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Latest Probe Result Card */}
      {latestResult && latestResult.success && latestResult.metadata && (
        <div className="card">
          <div className="card-title">
            <span>Active Detection</span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              {new Date(latestResult.timestamp).toLocaleTimeString()}
            </span>
          </div>

          <div className="result-box">
            <div className="result-header">
              <span className={`category-tag ${latestResult.isPlatformLink ? 'platform' : latestResult.metadata.category}`}>
                {latestResult.isPlatformLink ? `PLATFORM: ${latestResult.platform?.toUpperCase()}` : latestResult.metadata.category}
              </span>
              <span style={{ fontSize: 11, color: '#38bdf8', fontWeight: 600 }}>
                {latestResult.metadata.isDirectDownload ? '✓ Direct File' : '🔗 Web / Stream'}
              </span>
            </div>

            <div className="file-name">{latestResult.metadata.filename}</div>

            <div className="meta-grid">
              <div className="meta-item">
                <span className="meta-label">File Size</span>
                <span className="meta-value">{latestResult.metadata.sizeFormatted}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Content-Type</span>
                <span className="meta-value">{latestResult.metadata.contentType.split(';')[0]}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Extension</span>
                <span className="meta-value">.{latestResult.metadata.extension || 'none'}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Status Code</span>
                <span className="meta-value">HTTP {latestResult.statusCode || 200}</span>
              </div>
            </div>

            <div className="url-preview" title={latestResult.url}>
              {latestResult.url}
            </div>

            <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
              <button
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => handleCopy(latestResult.resolvedUrl || latestResult.url)}
              >
                📋 Copy Resolved URL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Feed */}
      <div className="card">
        <div className="card-title">
          <span>Recent Detections ({history.length})</span>
          {history.length > 0 && (
            <button className="btn-secondary" style={{ padding: '2px 6px', fontSize: 10 }} onClick={handleClearHistory}>
              Clear
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="empty-state">
            No detected URLs yet. Copy a link or use the sample buttons above!
          </div>
        ) : (
          <div className="history-list">
            {history.map((item) => (
              <div key={item.id} className="history-item">
                <div className="history-info">
                  <div className="history-name">
                    {item.metadata?.filename || item.url}
                  </div>
                  <div className="history-sub">
                    <span>{item.metadata?.category?.toUpperCase() || (item.success ? 'RESOLVED' : 'FAILED')}</span>
                    {item.metadata?.sizeFormatted && <span>• {item.metadata.sizeFormatted}</span>}
                    <span>• {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                <button
                  className="btn-secondary"
                  style={{ padding: '3px 6px', fontSize: 10 }}
                  onClick={() => {
                    setUrlInput(item.url);
                    handleProbe(item.url);
                  }}
                  title="Re-probe"
                >
                  🔄
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
