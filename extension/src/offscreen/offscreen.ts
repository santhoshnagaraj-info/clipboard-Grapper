// Offscreen clipboard reader for ClipCatch Manifest V3

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'READ_CLIPBOARD') {
    (async () => {
      try {
        const text = await navigator.clipboard.readText();
        sendResponse({ success: true, text });
      } catch (err: any) {
        sendResponse({ success: false, error: err.message });
      }
    })();
    return true; // Keep message channel open for async response
  }
});
