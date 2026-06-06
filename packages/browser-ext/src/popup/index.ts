/**
 * Popup script — shows extension status and stats.
 */

interface Stats {
  totalScans: number;
  totalBlocked: number;
  totalDetections: number;
}

async function init(): Promise<void> {
  const data = await chrome.storage.local.get(["stats", "settings"]);
  const stats: Stats = data.stats ?? { totalScans: 0, totalBlocked: 0, totalDetections: 0 };
  const settings = data.settings ?? { enabled: true };

  const scansEl = document.getElementById("total-scans");
  const blockedEl = document.getElementById("total-blocked");
  const detectionsEl = document.getElementById("total-detections");
  const toggleEl = document.getElementById("toggle") as HTMLInputElement | null;
  const statusEl = document.getElementById("status");

  if (scansEl) scansEl.textContent = String(stats.totalScans);
  if (blockedEl) blockedEl.textContent = String(stats.totalBlocked);
  if (detectionsEl) detectionsEl.textContent = String(stats.totalDetections);

  if (toggleEl) {
    toggleEl.checked = settings.enabled;
    toggleEl.addEventListener("change", async () => {
      const updated = { ...settings, enabled: toggleEl.checked };
      await chrome.storage.local.set({ settings: updated });
      if (statusEl) {
        statusEl.textContent = toggleEl.checked ? "Active" : "Paused";
        statusEl.style.color = toggleEl.checked ? "#22c55e" : "#8888a0";
      }
    });
  }

  if (statusEl) {
    statusEl.textContent = settings.enabled ? "Active" : "Paused";
    statusEl.style.color = settings.enabled ? "#22c55e" : "#8888a0";
  }
}

document.addEventListener("DOMContentLoaded", init);
