const statusEl = document.getElementById("status");
const listEl = document.getElementById("image-list");
const selectAllEl = document.getElementById("select-all");
const downloadBtn = document.getElementById("download-btn");

let detectedImages = [];

async function getActiveTab() {
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

async function scanPageImages(tabId) {
  await browser.scripting.executeScript({
    target: { tabId },
    files: ["content/collect-images.js"],
  });

  const [injection] = await browser.scripting.executeScript({
    target: { tabId },
    func: () =>
      typeof collectImagesFromPage === "function"
        ? collectImagesFromPage()
        : [],
  });

  return injection?.result ?? [];
}

function renderList(images) {
  listEl.innerHTML = "";
  images.forEach((img, index) => {
    const li = document.createElement("li");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.dataset.index = String(index);
    checkbox.className = "pick";

    const thumb = document.createElement("img");
    thumb.className = "thumb";
    thumb.src = img.url;
    thumb.alt = "";
    thumb.loading = "lazy";

    const label = document.createElement("span");
    label.className = "label";
    label.title = img.url;
    label.textContent = img.label;

    li.append(checkbox, thumb, label);
    listEl.appendChild(li);
  });

  listEl.hidden = images.length === 0;
  downloadBtn.disabled = images.length === 0;
  updateSelectAllState();
}

function getSelectedItems() {
  const checkboxes = listEl.querySelectorAll("input.pick:checked");
  return Array.from(checkboxes).map((cb) => {
    const index = Number(cb.dataset.index);
    const img = detectedImages[index];
    return {
      url: img.url,
      filename: img.label,
    };
  });
}

function updateSelectAllState() {
  const picks = listEl.querySelectorAll("input.pick");
  const checked = listEl.querySelectorAll("input.pick:checked");
  if (picks.length === 0) {
    selectAllEl.checked = false;
    selectAllEl.indeterminate = false;
    return;
  }
  selectAllEl.checked = checked.length === picks.length;
  selectAllEl.indeterminate =
    checked.length > 0 && checked.length < picks.length;
}

listEl.addEventListener("change", (event) => {
  if (event.target.matches("input.pick")) {
    updateSelectAllState();
  }
});

selectAllEl.addEventListener("change", () => {
  const checked = selectAllEl.checked;
  listEl.querySelectorAll("input.pick").forEach((cb) => {
    cb.checked = checked;
  });
  selectAllEl.indeterminate = false;
});

downloadBtn.addEventListener("click", async () => {
  const items = getSelectedItems();
  if (items.length === 0) {
    statusEl.textContent = "Zaznacz co najmniej jedno zdjęcie.";
    return;
  }

  downloadBtn.disabled = true;
  statusEl.textContent = `Pobieranie (${items.length})…`;

  const response = await browser.runtime.sendMessage({
    type: "DOWNLOAD_IMAGES",
    items,
  });

  if (response?.ok) {
    statusEl.textContent = `Zlecono pobranie: ${items.length} plik(ów).`;
  } else {
    statusEl.textContent = `Błąd pobierania: ${response?.error || "nieznany"}`;
  }

  downloadBtn.disabled = false;
});

async function init() {
  try {
    const tab = await getActiveTab();
    if (!tab?.id) {
      statusEl.textContent = "Brak aktywnej karty.";
      return;
    }

    if (
      tab.url?.startsWith("about:") ||
      tab.url?.startsWith("moz-extension:") ||
      tab.url?.startsWith("view-source:")
    ) {
      statusEl.textContent = "Na tej stronie nie można skanować obrazów.";
      return;
    }

    detectedImages = await scanPageImages(tab.id);

    if (detectedImages.length === 0) {
      statusEl.textContent =
        "Nie znaleziono obrazów <img> (MVP bez tła CSS).";
      return;
    }

    statusEl.textContent = `Znaleziono: ${detectedImages.length}`;
    renderList(detectedImages);
  } catch (err) {
    statusEl.textContent = `Skanowanie nie powiodło się: ${err.message}`;
  }
}

init();
