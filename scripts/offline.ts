import { readFile, writeFile } from "node:fs/promises";

const id = (await readFile(".next/BUILD_ID", "utf8")).trim();
const files = [
  "/",
  "/diff",
  "/privacy",
  "/manifest.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/favicon.svg",
];
for await (const path of new Bun.Glob("**/*.{js,css,woff2}").scan(
  ".next/static",
)) {
  files.push("/_next/static/" + path.replaceAll("\\", "/"));
}
const source = await readFile("scripts/service-worker.js", "utf8");
await writeFile(
  "public/offline.js",
  "const cacheName = " +
    JSON.stringify("prettyjson-" + id) +
    ";\nconst files = " +
    JSON.stringify(files) +
    ";\n" +
    source,
);
