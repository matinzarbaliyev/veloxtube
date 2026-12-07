import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { after, test } from "node:test";

const temporaryDirectory = await mkdtemp(join(tmpdir(), "veloxtube-video-related-"));
const bundlePath = join(temporaryDirectory, "video-related-videos.mjs");

await build({
    stdin: {
        contents: `export { initRelatedVideosHider } from ${JSON.stringify(
            resolve("src/content/video/videoRelatedVideos.ts"),
        )};`,
        resolveDir: process.cwd(),
        sourcefile: "video-related-videos-test.ts",
    },
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: bundlePath,
});

const { initRelatedVideosHider } = await import(pathToFileURL(bundlePath).href);

after(async () => {
    await rm(temporaryDirectory, { recursive: true, force: true });
});

test("hiding related videos collapses the empty sidebar and restores on disable", () => {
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

    initRelatedVideosHider(true);
    assert.equal(styles.length, 1);
    assert.match(styles[0].textContent, /#related\s*{\s*display: none !important;/);
    assert.match(styles[0].textContent, /:not\(:has\(#chat-container\)\)/);
    assert.match(styles[0].textContent, /:not\(:has\(ytd-playlist-panel-renderer\)\)/);
    assert.match(styles[0].textContent, /#secondary\s*{\s*display: none !important;/);
    assert.match(styles[0].textContent, /#primary\s*{[^}]*width: 100% !important;/s);

    initRelatedVideosHider(true);
    assert.equal(styles.length, 1);

    initRelatedVideosHider(false);
    assert.equal(styles.length, 0);
});
