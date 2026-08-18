# ClipCatch — Clipboard URL Resolver & Auto-Downloader

ClipCatch monitors the clipboard for copied URLs, automatically probes direct file downloads (PDF, MP4, PNG, ZIP, etc.) via backend HTTP HEAD requests, classifies platform links (YouTube, Google Drive, Twitter/X, Dropbox), and prepares the foundation for automated file downloading.

---

## 📁 Project Structure

```
clipboard-Grapper/
├── .vscode/                   # VS Code launch & task configs (F5 ready)
│   ├── launch.json
│   └── tasks.json
├── backend/                   # Node.js + Express + TypeScript Resolver Service
│   ├── src/
│   │   ├── probe/
│   │   │   └── directProbe.ts # HTTP HEAD + Range GET probe engine
│   │   ├── routes/
│   │   │   ├── resolve.ts     # POST /resolve
│   │   │   └── health.ts      # GET /health
│   │   ├── utils/
│   │   │   ├── mimeClassifier.ts # MIME & extension to category mapper
│   │   │   └── urlHelper.ts   # Platform detector & filename extractor
│   │   └── server.ts          # Express API server
│   └── tests/
│       └── probe.test.ts      # Automated unit tests
│
├── extension/                 # Manifest V3 Chrome Extension
│   ├── src/
│   │   ├── background/
│   │   │   └── service-worker.ts # Background worker, badge & notification management
│   │   ├── content/
│   │   │   └── content-script.ts # Web page copy event listener
│   │   ├── offscreen/
│   │   │   ├── offscreen.html
│   │   │   └── offscreen.ts   # Offscreen document for clipboard reading
│   │   └── popup/
│   │       ├── App.tsx        # React popup UI (Status, Live Probe, History, Settings)
│   │       └── style.css      # Modern dark theme stylesheet
│   ├── public/
│   │   ├── icons/             # 16x16, 48x48, 128x128 PNG icons
│   │   └── manifest.json      # Manifest V3
│   └── dist/                  # Production unpacked extension build
│
├── shared/
│   └── types/                 # Shared TypeScript interfaces
├── test-e2e.js                # End-to-end automated test runner
└── CHROMEWEBSTORE.md          # Chrome Web Store listing metadata & privacy justifications
```

---

## 💻 Working with VS Code

This repository is pre-configured for VS Code:

1. **Open in VS Code**:
   ```bash
   code /home/santo/program/work/projects-FSD/clipboard-Grapper
   ```
2. **Run Backend with 1-Click**:
   - Press <kbd>F5</kbd> or go to **Run & Debug** (`Ctrl+Shift+D`) and select **"Backend: Dev Server"**.
3. **Build Extension**:
   - Press <kbd>Ctrl+Shift+B</kbd> to run the build task.
4. **Run E2E Tests in VS Code**:
   - Go to **Run & Debug** and select **"Run E2E Test"**.

---

## 🚀 Terminal Commands

### 1. Start the Backend Resolver
```bash
cd backend
npm run dev
# Server runs at http://localhost:3000
```

### 2. Build the Chrome Extension
```bash
cd extension
npm run build
# Built files are located in extension/dist/
```

### 3. Load the Extension in Chrome
1. Open Chrome and navigate to `chrome://extensions/`.
2. Toggle **Developer mode** (top-right corner).
3. Click **Load unpacked**.
4. Select the directory:
   `/home/santo/program/work/projects-FSD/clipboard-Grapper/extension/dist`
5. Pin **ClipCatch** to your browser toolbar!

---

## 🧪 Testing

- **Backend Unit Tests**: `cd backend && npm test`
- **End-to-End System Tests**: `node test-e2e.js`
