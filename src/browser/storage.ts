// Safari before 27.3 cannot restrict local storage to trusted contexts. It
// contains only signed rules and counters. Session storage (report status and
// per-document counts) is trusted-only by default in every supported browser.
export async function restrictStorageAccess(
  area: Pick<chrome.storage.StorageArea, "setAccessLevel">,
): Promise<void> {
  if (typeof area.setAccessLevel === "function")
    await area.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" });
}
