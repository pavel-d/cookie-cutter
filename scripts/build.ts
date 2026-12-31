import { build } from "vite";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFile, writeFile } from "node:fs/promises";

export async function buildExtension(
  options: {
    outDir?: string;
    testPublicKey?: string;
    target?: "chrome" | "safari";
  } = {},
): Promise<void> {
  const outDir =
    options.outDir ?? (options.target === "safari" ? "dist-safari" : "dist");
  for (const [index, entry] of [
    "content",
    "reporting/picker",
    "reporting/background",
    "reporting/popup",
  ].entries()) {
    const name = entry.split("/").at(-1)!;
    await build({
      configFile: false,
      plugins: [
        ...(options.testPublicKey
          ? [
              {
                name: "isolated-test-verification-key",
                load(id: string) {
                  if (id === resolve("src/rules/signing-key.ts"))
                    return `export const RULES_SIGNING_PUBLIC_KEY = ${JSON.stringify(options.testPublicKey)};`;
                },
              },
            ]
          : []),
        ...(index === 0 && options.target === "safari"
          ? [
              {
                name: "safari-manifest",
                async writeBundle() {
                  const manifest = JSON.parse(
                    await readFile("public/manifest.json", "utf8"),
                  );
                  delete manifest.minimum_chrome_version;
                  // The bundle is an IIFE, so it needs no module background context.
                  delete manifest.background.type;
                  await writeFile(
                    resolve(outDir, "manifest.json"),
                    `${JSON.stringify(manifest, null, 2)}\n`,
                  );
                },
              },
            ]
          : []),
      ],
      build: {
        outDir,
        emptyOutDir: index === 0,
        copyPublicDir: index === 0,
        minify: false,
        watch: process.argv.includes("--watch") ? {} : null,
        rollupOptions: {
          input: `src/${entry}.ts`,
          output: {
            entryFileNames: `${name}.js`,
            format: "iife",
            inlineDynamicImports: true,
          },
        },
      },
    });
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
)
  await buildExtension({
    target: process.argv.includes("--safari") ? "safari" : "chrome",
  });
