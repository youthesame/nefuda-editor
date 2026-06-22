const DEFAULT_FONT_URL = "https://fonts.googleapis.com/css2?family=Hina+Mincho&display=swap";
const DEFAULT_FONT_FAMILY = "\"Hina Mincho\", serif";
const DEFAULT_NAME_FONT_SIZE = 14;
const DEFAULT_PRICE_FONT_SIZE = 24;
const STORAGE_KEY = "nefuda-v1";
const PAGE_SIZE = 10;

const defaultItems = [
  { name: "ソイジョイ", price: "115" },
  { name: "ごつ盛り", price: "135" },
  { name: "プロテインバー", price: "145" },
  { name: "魚豚", price: "160" },
  { name: "グミ", price: "170" },
  { name: "麺づくり", price: "210" },
  { name: "カレーメシ", price: "210" },
  { name: "ペヤング", price: "220" },
  { name: "最強どん兵衛", price: "220" },
  { name: "ぶぶか", price: "250" },
];

const state = loadState();
const editor = document.getElementById("editor");
const app = document.querySelector(".app");
const panel = document.querySelector(".panel");
const pages = document.getElementById("pages");
const fontUrlInput = document.getElementById("fontUrl");
const fontFamilyInput = document.getElementById("fontFamily");
const nameFontSizeInput = document.getElementById("nameFontSize");
const priceFontSizeInput = document.getElementById("priceFontSize");
const fontStylesheet = document.getElementById("fontStylesheet");
const sidebarToggle = document.getElementById("sidebarToggle");
const sidebarRestore = document.getElementById("sidebarRestore");
const fitButton = document.getElementById("fitButton");
const previewWrap = document.querySelector(".preview-wrap");

fontUrlInput.value = state.fontUrl;
fontFamilyInput.value = state.fontFamily;
nameFontSizeInput.value = state.nameFontSize;
priceFontSizeInput.value = state.priceFontSize;
applyFont();
render();

document.addEventListener("keydown", async (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "p") {
    event.preventDefault();
    await printPage();
  }
});

fontUrlInput.addEventListener("change", () => {
  state.fontUrl = fontUrlInput.value.trim() || DEFAULT_FONT_URL;
  fontUrlInput.value = state.fontUrl;
  applyFont();
  saveState();
});

fontFamilyInput.addEventListener("input", () => {
  state.fontFamily = fontFamilyInput.value.trim() || DEFAULT_FONT_FAMILY;
  document.documentElement.style.setProperty("--label-font", state.fontFamily);
  saveState();
});

nameFontSizeInput.addEventListener("input", () => {
  state.nameFontSize = readFontSize(nameFontSizeInput, DEFAULT_NAME_FONT_SIZE);
  applyFontSizes();
  saveState();
});

priceFontSizeInput.addEventListener("input", () => {
  state.priceFontSize = readFontSize(priceFontSizeInput, DEFAULT_PRICE_FONT_SIZE);
  applyFontSizes();
  saveState();
});

document.getElementById("printButton").addEventListener("click", printPage);
sidebarToggle.addEventListener("click", () => setEditorHidden(!app.classList.contains("editor-hidden")));
sidebarRestore.addEventListener("click", () => setEditorHidden(false));
fitButton.addEventListener("click", () => setFitToWidth(fitButton.getAttribute("aria-pressed") !== "true"));
window.addEventListener("resize", updatePreviewScale);

function render() {
  renderEditor();
  renderPages();
}

function renderEditor() {
  editor.replaceChildren();
  const head = document.createElement("div");
  head.className = "row-head";
  head.innerHTML = "<span></span><span>商品名</span><span>価格</span>";
  editor.append(head);

  state.items.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "row";

    const number = document.createElement("div");
    number.className = "row-number";
    number.textContent = String(index + 1);

    const nameLabel = document.createElement("label");
    const nameInput = document.createElement("input");
    nameInput.setAttribute("aria-label", `${index + 1} 商品名`);
    nameInput.value = item.name;
    nameInput.addEventListener("input", () => {
      item.name = nameInput.value;
      saveState();
      renderPages();
    });
    nameLabel.append(nameInput);

    const priceLabel = document.createElement("label");
    const priceInput = document.createElement("input");
    priceInput.setAttribute("aria-label", `${index + 1} 価格`);
    priceInput.inputMode = "numeric";
    priceInput.value = item.price;
    priceInput.addEventListener("input", () => {
      item.price = priceInput.value.replace(/[^\d]/g, "");
      priceInput.value = item.price;
      saveState();
      renderPages();
    });
    priceLabel.append(priceInput);

    row.append(number, nameLabel, priceLabel);
    editor.append(row);
  });
}

function renderPages() {
  pages.replaceChildren();
  const pageCount = Math.max(1, Math.ceil(state.items.length / PAGE_SIZE));
  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const page = document.createElement("article");
    page.className = "page";
    const sheet = document.createElement("div");
    sheet.className = "sheet";

    const items = state.items.slice(pageIndex * PAGE_SIZE, (pageIndex + 1) * PAGE_SIZE);
    for (let i = 0; i < PAGE_SIZE; i += 1) {
      sheet.append(renderLabel(items[i] || { name: "", price: "" }));
    }

    page.append(sheet);
    pages.append(page);
  }
  updatePreviewScale();
}

function renderLabel(item) {
  const card = document.createElement("section");
  card.className = "label-card";

  const name = document.createElement("div");
  name.className = "item-name";
  name.textContent = item.name;

  const price = document.createElement("div");
  price.className = "item-price";
  price.textContent = item.price ? `¥${formatPrice(item.price)}` : "";

  card.append(name, price);
  return card;
}

function applyFont() {
  fontStylesheet.href = state.fontUrl;
  document.documentElement.style.setProperty("--label-font", state.fontFamily);
  applyFontSizes();
}

function applyFontSizes() {
  document.documentElement.style.setProperty("--name-font-size", `${state.nameFontSize}pt`);
  document.documentElement.style.setProperty("--price-font-size", `${state.priceFontSize}pt`);
}

function readFontSize(input, fallback) {
  const value = Number(input.value);
  if (!Number.isFinite(value) || value <= 0) return fallback;
  return value;
}

function formatPrice(price) {
  return String(price).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

async function printPage() {
  await document.fonts.ready;
  window.print();
}

function setEditorHidden(hidden) {
  if (hidden) {
    panel.setAttribute("aria-hidden", "true");
  } else {
    panel.removeAttribute("aria-hidden");
  }
  panel.inert = hidden;
  sidebarRestore.hidden = !hidden;
  app.classList.toggle("editor-hidden", hidden);
  requestAnimationFrame(() => {
    updatePreviewScale();
    (hidden ? sidebarRestore : sidebarToggle).focus();
  });
}

function setFitToWidth(enabled) {
  fitButton.setAttribute("aria-pressed", String(enabled));
  updatePreviewScale();
}

function updatePreviewScale() {
  if (fitButton.getAttribute("aria-pressed") !== "true") {
    document.documentElement.style.setProperty("--preview-scale", "1");
    return;
  }
  const page = pages.querySelector(".page");
  if (!page) return;
  const available = Math.max(0, previewWrap.clientWidth - 48);
  const pageWidthMm = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--page-width"));
  const pageWidthPx = pageWidthMm / 25.4 * 96;
  const scale = Math.min(1, available / pageWidthPx);
  document.documentElement.style.setProperty("--preview-scale", scale.toFixed(3));
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.items)) {
      return {
        fontUrl: saved.fontUrl || DEFAULT_FONT_URL,
        fontFamily: saved.fontFamily || DEFAULT_FONT_FAMILY,
        nameFontSize: Number(saved.nameFontSize) || DEFAULT_NAME_FONT_SIZE,
        priceFontSize: Number(saved.priceFontSize) || DEFAULT_PRICE_FONT_SIZE,
        items: normalizeItems(saved.items),
      };
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return {
    fontUrl: DEFAULT_FONT_URL,
    fontFamily: DEFAULT_FONT_FAMILY,
    nameFontSize: DEFAULT_NAME_FONT_SIZE,
    priceFontSize: DEFAULT_PRICE_FONT_SIZE,
    items: normalizeItems(defaultItems),
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function normalizeItems(items) {
  return items.map((item) => ({
    name: String(item.name ?? ""),
    price: String(item.price ?? "").replace(/[^\d]/g, ""),
  }));
}
