/**
 * Background service worker for the SecureMe extension.
 * Handles extension lifecycle events and badge updates.
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log("[SecureMe] Extension installed");

  // Initialize storage
  chrome.storage.local.set({
    stats: {
      totalScans: 0,
      totalBlocked: 0,
      totalDetections: 0,
    },
    settings: {
      enabled: true,
      showNotifications: true,
    },
  });
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "detection") {
    // Update badge to show number of detections
    const count = message.count as number;
    if (count > 0) {
      chrome.action.setBadgeText({ text: String(count) });
      chrome.action.setBadgeBackgroundColor({ color: "#ef4444" });
    }
    sendResponse({ received: true });
  }

  if (message.type === "getStats") {
    chrome.storage.local.get(["stats"]).then((data) => {
      sendResponse(data.stats);
    });
    return true; // keep channel open for async response
  }
});
