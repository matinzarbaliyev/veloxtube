import { copyFile, mkdir, readdir, readFile, rm, stat } from "node:fs/promises";
import { join } from "node:path";

const ARTIFACTS_DIR = "web-ext-artifacts";
const RELEASED_DIR = "released";

const manifest = JSON.parse(await readFile("src/manifest.json", "utf8"));
const suffix = `-${manifest.version}.zip`;
const entries = await readdir(ARTIFACTS_DIR);
const matching = entries.filter((entry) => entry.endsWith(suffix));

if (matching.length === 0) {
    throw new Error(`No artifact ending with ${suffix} found in ${ARTIFACTS_DIR}`);
}

const withStats = await Promise.all(
    matching.map(async (entry) => ({
        entry,
        mtimeMs: (await stat(join(ARTIFACTS_DIR, entry))).mtimeMs,
    })),
);
withStats.sort((a, b) => b.mtimeMs - a.mtimeMs);

const latestFile = withStats[0].entry;

await mkdir(RELEASED_DIR, { recursive: true });
for (const existing of await readdir(RELEASED_DIR)) {
    if (existing.endsWith(".zip")) {
        await rm(join(RELEASED_DIR, existing));
    }
}

const destination = join(RELEASED_DIR, latestFile);
await copyFile(join(ARTIFACTS_DIR, latestFile), destination);
console.log(destination);
