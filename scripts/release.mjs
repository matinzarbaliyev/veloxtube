import { copyFile, mkdir, readdir, readFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile("src/manifest.json", "utf8"));
const suffix = `-${manifest.version}.zip`;
const artifacts = await readdir("web-ext-artifacts");
const file = artifacts.find((entry) => entry.endsWith(suffix));
if (!file) {
    throw new Error(`No artifact ending with ${suffix} found in web-ext-artifacts`);
}

await mkdir("released", { recursive: true });
await copyFile(`web-ext-artifacts/${file}`, `released/${file}`);
console.log(`released/${file}`);
