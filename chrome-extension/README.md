# catHelper Chrome Extension

This folder contains the Chrome-compatible version of the catHelper browser extension.

## Local install

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Click Load unpacked.
4. Select this `chrome-extension` folder.

## Package for upload

Run this from the repository root:

```bash
zip -r catHelper-chrome.zip chrome-extension -x "chrome-extension/README.md"
```
