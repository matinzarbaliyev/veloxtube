import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { after, test } from "node:test";

const temporaryDirectory = await mkdtemp(join(tmpdir(), "veloxtube-home-mixes-"));
const bundlePath = join(temporaryDirectory, "home-mixes.mjs");

await build({
    stdin: {
        contents: `export { initHomeMixes } from ${JSON.stringify(
            resolve("src/content/home/homeMixes.ts"),
        )};`,
        resolveDir: process.cwd(),
        sourcefile: "home-mixes-test.ts",
    },
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: bundlePath,
});

const { initHomeMixes } = await import(pathToFileURL(bundlePath).href);

after(async () => {
    await rm(temporaryDirectory, { recursive: true, force: true });
});

test("Mix cards on Home feed are hidden via scoped CSS and restored on disable", () => {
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

    initHomeMixes(true);
    assert.equal(styles.length, 1);
    assert.match(styles[0].textContent, /ytd-browse\[page-subtype="home"\]/);
    assert.match(styles[0].textContent, /ytd-rich-grid-renderer/);
    assert.match(styles[0].textContent, /ytd-rich-item-renderer:has\(/);
    assert.match(styles[0].textContent, /a\[href\*="start_radio=1"\]/);
    assert.match(styles[0].textContent, /\[aria-label="Play Mix" i\]/);
    assert.match(styles[0].textContent, /display:\s*none\s*!important;/);

    initHomeMixes(true);
    assert.equal(styles.length, 1);

    initHomeMixes(false);
    assert.equal(styles.length, 0);
});
