/* NavigatorsLab Local Studio Companion — Zero-Host-Permission MV3 Background Script */
const api = typeof browser !== "undefined" ? browser : chrome;

const MENU_ITEMS = [
  {
    id: "nl-pdf-redact",
    title: "Redact / Edit PDF Offline (PDF Studio)",
    contexts: ["page", "link"],
    url: () => "https://navigatorslab.com/pdf-studio/?tool=redact",
  },
  {
    id: "nl-exif-strip",
    title: "Strip EXIF / GPS Metadata Locally",
    contexts: ["image", "page"],
    url: () => "https://navigatorslab.com/tools/exif.html",
  },
  {
    id: "nl-metadata-audit",
    title: "Audit Document / Photo Hidden Metadata",
    contexts: ["page", "link", "image"],
    url: () => "https://navigatorslab.com/tools/metadata.html",
  },
  {
    id: "nl-qr-encode",
    title: "Generate Offline QR Code for Selection / Link",
    contexts: ["selection", "link", "page"],
    url: (info) => {
      const payload = (info.selectionText || info.linkUrl || info.pageUrl || "").trim().slice(0, 800);
      return payload
        ? `https://navigatorslab.com/tools/qr.html?text=${encodeURIComponent(payload)}`
        : "https://navigatorslab.com/tools/qr.html";
    },
  },
  {
    id: "nl-text-stats",
    title: "Inspect Word & Reading Stats Locally",
    contexts: ["selection"],
    url: () => "https://navigatorslab.com/tools/textstats.html",
  },
  {
    id: "nl-all-tools",
    title: "Open All 24 Offline Browser Tools",
    contexts: ["page"],
    url: () => "https://navigatorslab.com/tools/",
  },
];

function setupMenus() {
  api.contextMenus.removeAll(() => {
    api.contextMenus.create({
      id: "nl-root",
      title: "NavigatorsLab Local Studio (0 Uploads)",
      contexts: ["page", "selection", "link", "image"],
    });
    for (const item of MENU_ITEMS) {
      api.contextMenus.create({
        id: item.id,
        parentId: "nl-root",
        title: item.title,
        contexts: item.contexts,
      });
    }
  });
}

api.runtime.onInstalled.addListener(setupMenus);
if (api.runtime.onStartup) {
  api.runtime.onStartup.addListener(setupMenus);
}

api.contextMenus.onClicked.addListener((info) => {
  const match = MENU_ITEMS.find((m) => m.id === info.menuItemId);
  if (!match) return;
  const targetUrl = match.url(info);
  api.tabs.create({ url: targetUrl });
});
