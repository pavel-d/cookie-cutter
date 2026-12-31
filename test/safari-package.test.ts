// @vitest-environment node
import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { expect, it } from "vitest";

it("packages the same engine and UI for Safari without changing permissions", async () => {
  const chrome = JSON.parse(await readFile("dist/manifest.json", "utf8"));
  const safari = JSON.parse(
    await readFile("dist-safari/manifest.json", "utf8"),
  );
  const { minimum_chrome_version, background, ...common } = chrome;
  expect(safari).toEqual({
    ...common,
    background: { service_worker: background.service_worker },
  });
  for (const file of await readdir("dist-safari", {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!file.isFile() || file.name === "manifest.json") continue;
    const resource = join(relative("dist-safari", file.parentPath), file.name);
    expect(await readFile(join("dist-safari", resource))).toEqual(
      await readFile(join("dist", resource)),
    );
  }
});
