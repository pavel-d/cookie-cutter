import { spawnSync } from "node:child_process";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, sep } from "node:path";

const check = process.argv.includes("--check");
const root = "safari/Cookie Cutter";
function run(command: string, args: string[]): string {
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(`${command} failed:\n${result.stderr || result.stdout}`);
  return result.stdout;
}

for (const directory of ["Shared (App)", "Shared (Extension)"])
  run("xcrun", [
    "swift-format",
    check ? "lint" : "format",
    check ? "--strict" : "--in-place",
    "--recursive",
    join(root, directory),
  ]);

for (const entry of await readdir(root, { recursive: true })) {
  if (!entry.endsWith(".plist") && !entry.endsWith(".xcworkspacedata"))
    continue;
  if (entry.split(sep).includes("xcuserdata")) continue;
  const path = join(root, entry);
  const formatted = entry.endsWith(".plist")
    ? run("plutil", ["-convert", "xml1", "-o", "-", path])
    : run("xmllint", ["--format", path]);
  if (check) {
    if ((await readFile(path, "utf8")) !== formatted)
      throw new Error(`Run npm run format:safari to format ${path}`);
  } else await writeFile(path, formatted);
}
