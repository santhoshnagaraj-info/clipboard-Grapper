# ClipCatch — Chrome Web Store Listing & Store Metadata

> **Last Updated:** August 18, 2026  
> **Extension Version:** 1.0.0  
> **Manifest Version:** 3

---

## 1. Store Listing Metadata

- **Name:** ClipCatch — Clipboard URL Resolver & Auto-Downloader
- **Short Name:** ClipCatch
- **Summary / Tagline:** Automatically detects copied URLs, probes direct download links via HEAD requests, and resolves platform media.
- **Category:** Productivity / Workflow & Planning
- **Language:** English

### Detailed Store Description
ClipCatch is an intelligent clipboard companion that monitors copied URLs in real time, classifies file formats, and extracts download metadata effortlessly.

**Key Features:**
- ⚡ **Instant URL Probe:** Automatically identifies direct file URLs (PDF, MP4, PNG, ZIP, etc.) and extracts Content-Type, file size, and filenames via HTTP HEAD probes.
- 🎯 **Platform Detection:** Recognizes platform links (YouTube, Google Drive, Twitter/X, Dropbox) and prepares them for seamless resolution.
- 📋 **Seamless Clipboard Detection:** Captures copied URLs securely using web page copy listeners and offscreen document bridges without interrupting your workflow.
- 🎨 **Sleek Popup Dashboard:** View live detection status, probe results, metadata breakdown, and recent history at a glance.
- 🛡️ **Privacy-First:** Operates on your local or self-hosted backend with no third-party data tracking.

---

## 2. Permissions Justification

| Permission | Technical Reason | User Benefit |
|---|---|---|
| `storage` | Saves user settings, probe preferences, and recent detection history locally. | Retains your resolution history and configuration across browser sessions. |
| `clipboardRead` | Allows the extension to read copied URLs from the clipboard when requested. | Enables hands-free link detection as soon as you copy a URL. |
| `alarms` | Periodically checks clipboard status and maintains service worker lifecycle. | Ensures reliable link detection without excessive memory consumption. |
| `notifications` | Displays unobtrusive Chrome notifications when a direct file or media link is resolved. | Gives immediate confirmation that your copied link was identified. |
| `offscreen` | Creates a sandboxed offscreen document context to access standard DOM clipboard APIs. | Ensures Manifest V3 compliance and non-blocking clipboard reading. |
| `host_permissions: http://localhost:3000/*` | Communicates with the local ClipCatch resolver backend. | Allows safe probing and platform extraction without browser CORS restrictions. |

---

## 3. Privacy & Data Use Disclosures

- **Single Purpose Description:** ClipCatch only processes URLs copied by the user to identify downloadable file metadata and resolve platform links.
- **Data Collection:**
  - Clipboard Content: Only URL strings starting with `http://` or `https://` are processed. Non-URL clipboard contents are discarded immediately.
  - Personal Data: No personally identifiable information (PII), browsing history, keystrokes, or location data is collected or transmitted to external servers.
- **Data Storage:** All preferences and history items are stored purely on the user's local device in `chrome.storage.local`.

---

## 4. Version History

- **v1.0.0 (Phase 1 MVP - 2026-08-18):**
  - Initial proof of concept.
  - Clipboard copy listener & offscreen document.
  - Node.js Express backend with HTTP HEAD / Range probe.
  - MIME type categorization and platform link detection.
  - Modern React + Vite popup dashboard.
