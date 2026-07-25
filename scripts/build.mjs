import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = path.join(projectRoot, "dist");
const publicFiles = ["index.html", "_headers", "robots.txt"];

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });

const manifest = {
  project: "hbnf-disc-dye-preview",
  version: "9.0.0",
  built_at: new Date().toISOString(),
  files: {}
};

for (const relativePath of publicFiles) {
  const sourcePath = path.join(projectRoot, relativePath);
  const destinationPath = path.join(outputDir, relativePath);
  await cp(sourcePath, destinationPath);
  const bytes = await readFile(destinationPath);
  manifest.files[relativePath] = {
    bytes: bytes.byteLength,
    sha256: createHash("sha256").update(bytes).digest("hex")
  };
}

await writeFile(
  path.join(projectRoot, "release-manifest.json"),
  `${JSON.stringify(manifest, null, 2)}\n`
);
console.log(`Built ${publicFiles.length} preview assets in ${outputDir}`);
