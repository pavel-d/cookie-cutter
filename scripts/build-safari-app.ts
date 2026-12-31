import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { buildExtension } from "./build.ts";

const platform = process.argv[2];
if (platform !== "macos" && platform !== "ios")
  throw new Error("Usage: build-safari-app.ts <macos|ios>");
if (process.platform !== "darwin")
  throw new Error(
    "Building Safari apps requires macOS and Xcode 27.2 or later.",
  );

await buildExtension({ target: "safari" });
const result = spawnSync(
  "xcodebuild",
  [
    "-quiet",
    "-project",
    "safari/Cookie Cutter/Cookie Cutter.xcodeproj",
    "-scheme",
    platform === "ios" ? "Cookie Cutter (iOS)" : "Cookie Cutter (macOS)",
    "-configuration",
    "Debug",
    "-sdk",
    platform === "ios" ? "iphonesimulator" : "macosx",
    "-destination",
    platform === "ios" ? "generic/platform=iOS Simulator" : "platform=macOS",
    "-derivedDataPath",
    `safari/build/${platform}`,
    "CODE_SIGNING_ALLOWED=NO",
    "build",
  ],
  { stdio: "inherit" },
);
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

const resources =
  platform === "ios"
    ? "safari/build/ios/Build/Products/Debug-iphonesimulator/Cookie Cutter.app/PlugIns/Cookie Cutter Extension.appex"
    : "safari/build/macos/Build/Products/Debug/Cookie Cutter.app/Contents/PlugIns/Cookie Cutter Extension.appex/Contents/Resources";
let count = 0;
for (const entry of await readdir("dist-safari", {
  recursive: true,
  withFileTypes: true,
})) {
  if (!entry.isFile()) continue;
  const resource = join(relative("dist-safari", entry.parentPath), entry.name);
  assert.deepEqual(
    await readFile(join(resources, resource)),
    await readFile(join("dist-safari", resource)),
    `Packaged Safari resource differs: ${resource}`,
  );
  count++;
}
console.log(
  `Verified ${count} shared resources in the ${platform} Safari extension bundle.`,
);
