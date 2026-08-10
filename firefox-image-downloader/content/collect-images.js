/**
 * Skanuje dokument i zwraca listę unikalnych obrazów z tagów <img>.
 * Ograniczenie MVP: nie obejmuje obrazów tła CSS (background-image).
 */
function collectImagesFromPage() {
  const seen = new Set();
  const results = [];

  function addImage(rawUrl, label) {
    if (!rawUrl || rawUrl.startsWith("javascript:")) {
      return;
    }
    let absoluteUrl;
    try {
      absoluteUrl = new URL(rawUrl, document.baseURI).href;
    } catch {
      return;
    }
    if (seen.has(absoluteUrl)) {
      return;
    }
    seen.add(absoluteUrl);
    results.push({
      url: absoluteUrl,
      label: label || absoluteUrl.split("/").pop() || "image",
    });
  }

  /** Wybiera URL o największej szerokości z atrybutu srcset. */
  function bestFromSrcset(srcset, fallback) {
    if (!srcset) {
      return fallback;
    }
    const candidates = srcset
      .split(",")
      .map((part) => part.trim())
      .map((part) => {
        const pieces = part.split(/\s+/);
        const url = pieces[0];
        const width = pieces[1] && pieces[1].endsWith("w")
          ? parseInt(pieces[1], 10)
          : 0;
        return { url, width };
      })
      .filter((c) => c.url);

    if (candidates.length === 0) {
      return fallback;
    }
    candidates.sort((a, b) => b.width - a.width);
    return candidates[0].url;
  }

  document.querySelectorAll("img").forEach((img, index) => {
    const fromSrcset = bestFromSrcset(img.getAttribute("srcset"), null);
    const src =
      img.currentSrc ||
      fromSrcset ||
      img.getAttribute("src") ||
      img.src;

    const alt = img.alt || img.title || `obraz-${index + 1}`;
    addImage(src, alt);
  });

  return results;
}
