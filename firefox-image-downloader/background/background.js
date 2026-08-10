/**
 * Service worker (MV3): obsługa żądań pobrania z popupu.
 * Firefox MV3 nadal używa tła typu scripts[] zamiast jednego service_worker —
 * ten plik działa jako tło rozszerzenia.
 */

browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== "DOWNLOAD_IMAGES") {
    return false;
  }

  const items = message.items || [];
  const downloads = items.map((item, index) => {
    const filename = sanitizeFilename(item.filename, index);
    return browser.downloads.download({
      url: item.url,
      filename,
      conflictAction: "uniquify",
      saveAs: false,
    });
  });

  Promise.all(downloads)
    .then((ids) => sendResponse({ ok: true, downloadIds: ids }))
    .catch((err) => sendResponse({ ok: false, error: String(err) }));

  return true;
});

function sanitizeFilename(name, index) {
  const base = (name || `image-${index + 1}`)
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
    .slice(0, 180);
  if (/\.(jpe?g|png|gif|webp|svg|bmp|avif)$/i.test(base)) {
    return base;
  }
  return `${base}.jpg`;
}
