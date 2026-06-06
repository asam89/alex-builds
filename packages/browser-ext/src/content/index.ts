/**
 * Content script — intercepts paste events on AI chat sites.
 * When a user pastes text, it scans for secrets/PII and shows a warning
 * before the paste reaches the input field.
 */

import { scan, type Detection } from "../lib/detector.js";

const SEVERITY_COLORS = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
};

/**
 * Create the warning overlay UI.
 */
function createWarningOverlay(
  detections: Detection[],
  onAllow: () => void,
  onBlock: () => void
): HTMLElement {
  const overlay = document.createElement("div");
  overlay.id = "secureme-paste-guard";
  overlay.style.cssText = `
    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.7); z-index: 999999;
    display: flex; align-items: center; justify-content: center;
    font-family: system-ui, -apple-system, sans-serif;
  `;

  const card = document.createElement("div");
  card.style.cssText = `
    background: #1a1a2e; border: 1px solid #ef4444; border-radius: 12px;
    padding: 24px; max-width: 480px; width: 90%; color: #e4e4ef;
    box-shadow: 0 25px 50px rgba(0,0,0,0.5);
  `;

  const title = document.createElement("h2");
  title.textContent = "SecureMe: Sensitive Data Detected";
  title.style.cssText = "margin: 0 0 8px; font-size: 18px; color: #ef4444;";

  const subtitle = document.createElement("p");
  subtitle.textContent = `Found ${detections.length} sensitive item(s) in your paste. These would be sent to the AI service.`;
  subtitle.style.cssText = "margin: 0 0 16px; font-size: 14px; color: #8888a0;";

  const list = document.createElement("div");
  list.style.cssText = "max-height: 200px; overflow-y: auto; margin-bottom: 20px;";

  for (const d of detections) {
    const item = document.createElement("div");
    item.style.cssText = `
      display: flex; align-items: center; gap: 8px;
      padding: 8px 12px; margin-bottom: 6px;
      background: rgba(239,68,68,0.1); border-radius: 8px;
      font-size: 13px;
    `;

    const badge = document.createElement("span");
    badge.textContent = d.severity.toUpperCase();
    badge.style.cssText = `
      font-size: 10px; font-weight: 700; padding: 2px 6px;
      border-radius: 4px; color: white;
      background: ${SEVERITY_COLORS[d.severity]};
    `;

    const text = document.createElement("span");
    text.textContent = `${d.type}: ${d.redacted}`;
    text.style.cssText = "color: #e4e4ef;";

    item.appendChild(badge);
    item.appendChild(text);
    list.appendChild(item);
  }

  const buttons = document.createElement("div");
  buttons.style.cssText = "display: flex; gap: 12px;";

  const blockBtn = document.createElement("button");
  blockBtn.textContent = "Block Paste";
  blockBtn.style.cssText = `
    flex: 1; padding: 10px; border: none; border-radius: 8px;
    background: #ef4444; color: white; font-weight: 600;
    cursor: pointer; font-size: 14px;
  `;
  blockBtn.addEventListener("click", onBlock);

  const allowBtn = document.createElement("button");
  allowBtn.textContent = "Paste Anyway";
  allowBtn.style.cssText = `
    flex: 1; padding: 10px; border: 1px solid #2a2a3e; border-radius: 8px;
    background: transparent; color: #8888a0; font-weight: 600;
    cursor: pointer; font-size: 14px;
  `;
  allowBtn.addEventListener("click", onAllow);

  buttons.appendChild(blockBtn);
  buttons.appendChild(allowBtn);

  card.appendChild(title);
  card.appendChild(subtitle);
  card.appendChild(list);
  card.appendChild(buttons);
  overlay.appendChild(card);

  return overlay;
}

/**
 * Track stats in chrome.storage.local
 */
async function trackStat(blocked: boolean, count: number): Promise<void> {
  try {
    const data = await chrome.storage.local.get(["stats"]);
    const stats = data.stats ?? { totalScans: 0, totalBlocked: 0, totalDetections: 0 };
    stats.totalScans++;
    if (blocked) stats.totalBlocked++;
    stats.totalDetections += count;
    await chrome.storage.local.set({ stats });
  } catch {
    // storage may not be available in all contexts
  }
}

/**
 * Intercept paste events on the page.
 */
document.addEventListener(
  "paste",
  (event: ClipboardEvent) => {
    const text = event.clipboardData?.getData("text/plain");
    if (!text) return;

    const detections = scan(text);
    if (detections.length === 0) return;

    // Block the paste immediately
    event.preventDefault();
    event.stopImmediatePropagation();

    const overlay = createWarningOverlay(
      detections,
      // Allow: re-dispatch the paste
      () => {
        overlay.remove();
        trackStat(false, detections.length);
        const target = event.target as HTMLElement;
        if (target) {
          // Insert the text directly since we can't re-dispatch clipboard events
          if (target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement) {
            const start = target.selectionStart ?? 0;
            const end = target.selectionEnd ?? 0;
            target.value = target.value.slice(0, start) + text + target.value.slice(end);
            target.selectionStart = target.selectionEnd = start + text.length;
            target.dispatchEvent(new Event("input", { bubbles: true }));
          } else if (target.isContentEditable) {
            document.execCommand("insertText", false, text);
          }
        }
      },
      // Block: just remove the overlay
      () => {
        overlay.remove();
        trackStat(true, detections.length);
      }
    );

    document.body.appendChild(overlay);
  },
  true // capture phase to intercept before the site's handlers
);

console.log("[SecureMe] Paste Guard active on this page");
