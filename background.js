const BADGE_OK_COLOR = "#2ecc71";
const BADGE_ERR_COLOR = "#e74c3c";
const BADGE_CLEAR_DELAY_MS = 3000;

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;

  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: parseMosyleListToClipboard,
    });

    const count = result && result.count ? result.count : 0;
    setBadge(tab.id, String(count), count > 0 ? BADGE_OK_COLOR : BADGE_ERR_COLOR);
  } catch (err) {
    setBadge(tab.id, "!", BADGE_ERR_COLOR);
  }
});

function setBadge(tabId, text, color) {
  chrome.action.setBadgeText({ tabId, text });
  chrome.action.setBadgeBackgroundColor({ tabId, color });
  setTimeout(() => chrome.action.setBadgeText({ tabId, text: "" }), BADGE_CLEAR_DELAY_MS);
}

// Injected into the page. The list container's `identifier` attribute value
// is app-specific, so it's matched by its stable classes instead.
function parseMosyleListToClipboard() {
  const candidates = document.querySelectorAll("div.ms-list.scrollable[identifier]");
  let container = null;
  for (const candidate of candidates) {
    if (candidate.querySelector(":scope > div.ms-item.users-ms-item")) {
      container = candidate;
      break;
    }
  }
  if (!container) return Promise.resolve({ count: 0 });

  const items = container.querySelectorAll(":scope > div.ms-item.users-ms-item");
  const rows = [];

  items.forEach((item) => {
    let name = "";
    item.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        name += node.textContent;
      }
    });
    name = name.trim().replace(/\s+/g, " ");
    if (!name) return;

    const span = item.querySelector("span");
    let grade = "";
    let school = "";
    if (span) {
      const text = span.textContent.trim();
      const match = text.match(/^(.*?)\s*\(([^)]*)\)\s*$/);
      if (match) {
        grade = match[1].trim();
        school = match[2].trim();
      } else {
        grade = text;
      }
    }

    rows.push([name, grade, school]);
  });

  if (rows.length === 0) return Promise.resolve({ count: 0 });

  const csvEscape = (value) =>
    /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\n");

  return navigator.clipboard
    .writeText(csv)
    .then(() => ({ count: rows.length }))
    .catch(() => ({ count: 0 }));
}
