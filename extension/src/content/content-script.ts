// Content script for ClipCatch: detects URL copies in webpage context
(function () {
  function isValidHttpUrl(str: string): boolean {
    try {
      const url = new URL(str.trim());
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function handleCopyEvent() {
    try {
      const selection = window.getSelection()?.toString().trim();
      if (selection && isValidHttpUrl(selection)) {
        chrome.runtime.sendMessage({
          type: 'URL_COPIED',
          url: selection,
          source: 'content_script',
        }).catch(() => {
          // Extension context might be invalidated/reloaded
        });
      }
    } catch (e) {
      // Ignore copy errors
    }
  }

  document.addEventListener('copy', handleCopyEvent, { passive: true });
})();
