import { describe, expect, it, vi } from "vitest";
import { restrictStorageAccess } from "../src/browser/storage";

describe("browser storage access", () => {
  it("keeps trusted-only access where the API is supported", async () => {
    const setAccessLevel = vi.fn().mockResolvedValue(undefined);
    await restrictStorageAccess({ setAccessLevel });
    expect(setAccessLevel).toHaveBeenCalledWith({
      accessLevel: "TRUSTED_CONTEXTS",
    });
  });

  it("supports Safari local storage without setAccessLevel", async () => {
    await expect(
      restrictStorageAccess({} as chrome.storage.StorageArea),
    ).resolves.toBeUndefined();
  });

  it("surfaces a failed access restriction instead of ignoring it", async () => {
    const setAccessLevel = vi
      .fn()
      .mockRejectedValue(new Error("Access denied"));
    await expect(restrictStorageAccess({ setAccessLevel })).rejects.toThrow(
      "Access denied",
    );
  });
});
