import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { after, test } from "node:test";

const temporaryDirectory = await mkdtemp(join(tmpdir(), "veloxtube-home-video-metadata-"));
const bundlePath = join(temporaryDirectory, "home-video-metadata.mjs");

await build({
    stdin: {
        contents: `export { initHomeVideoMetadata } from ${JSON.stringify(
            resolve("src/content/home/homeVideoMetadata.ts"),
        )};`,
        resolveDir: process.cwd(),
        sourcefile: "home-video-metadata-test.ts",
    },
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: bundlePath,
});

const { initHomeVideoMetadata } = await import(pathToFileURL(bundlePath).href);

after(async () => {
    await rm(temporaryDirectory, { recursive: true, force: true });
});

test("Home video metadata is hidden via scoped CSS and restored on disable", () => {
    const styles = [];
    const documentHead = {
        append(style) {
            style.isConnected = true;
            style.remove = () => {
                style.isConnected = false;
                styles.splice(styles.indexOf(style), 1);
            };
            styles.push(style);
        },
    };

    globalThis.document = {
        head: documentHead,
        documentElement: documentHead,
        createElement: (tagName) => {
            assert.equal(tagName, "style");
            return { isConnected: false, textContent: "" };
        },
    };

    initHomeVideoMetadata(true);
    assert.equal(styles.length, 1);
    assert.match(styles[0].textContent, /ytd-browse\[page-subtype="home"\]/);
    assert.match(styles[0].textContent, /ytd-rich-item-renderer:has\(a\[href\*="\/watch"\]\)/);
    assert.match(styles[0].textContent, /ytd-video-meta-block/);
    assert.match(styles[0].textContent, /yt-content-metadata-view-model/);
    assert.match(styles[0].textContent, /display:\s*none\s*!important;/);

    initHomeVideoMetadata(true);
    assert.equal(styles.length, 1);

    initHomeVideoMetadata(false);
    assert.equal(styles.length, 0);
});
