# NavigatorsLab Local Studio Companion (Firefox AMO & Microsoft Edge Add-on)

Zero-permission Manifest V3 browser extension for Firefox (`121+`) and Microsoft Edge (Chromium).

- **Store Registration Cost:** `$0.00` on both Mozilla Add-ons (AMO) and Microsoft Edge Partner Center.
- **Permissions:** Strictly `contextMenus` only — **zero** `<all_urls>`, **zero** host permissions, **zero** cookies, **zero** background telemetry (`data_collection_permissions: { required: ["none"] }`).

## Build Store-Ready ZIP Bundles

```bash
npm run build:ext
```

Outputs:
- `dist/downloads/navigatorslab-studio-firefox.zip` (ready for `addons.mozilla.org/developers`)
- `dist/downloads/navigatorslab-studio-edge.zip` (ready for `partner.microsoft.com/dashboard/microsoftedge`)

## Load Locally for QA

- **Firefox:** Open `about:debugging#/runtime/this-firefox` → *Load Temporary Add-on* → select `navigatorslab-studio-firefox.zip`.
- **Microsoft Edge:** Open `edge://extensions` → enable *Developer mode* → drag and drop `navigatorslab-studio-edge.zip` (or unpack and click *Load unpacked*).
