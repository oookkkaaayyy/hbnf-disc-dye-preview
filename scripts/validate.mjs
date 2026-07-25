import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const requiredFiles = ["index.html", "_headers", "robots.txt"];
const failures = [];

for (const relativePath of requiredFiles) {
  try {
    const metadata = await stat(path.join(projectRoot, relativePath));
    if (!metadata.isFile()) failures.push(`${relativePath} is not a file`);
  } catch {
    failures.push(`${relativePath} is missing`);
  }
}

const html = await readFile(path.join(projectRoot, "index.html"), "utf8");
if (/\/cdn-cgi\/challenge-platform/i.test(html)) {
  failures.push("index.html contains Cloudflare response-injection markup");
}
if (/service[_-]?role/i.test(html)) failures.push("index.html contains service-role text");
if (/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(html)) {
  failures.push("index.html contains a private-key block");
}
if (!/noindex/i.test(html)) failures.push("preview index.html must remain noindex");

if (failures.length) {
  console.error("Validation failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`Validation passed for ${requiredFiles.length} preview assets.`);
  console.log("Accuracy gate remains active: this build is a research prototype.");
}
