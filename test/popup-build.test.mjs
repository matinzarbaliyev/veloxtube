import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";

const temporaryDirectory = await mkdtemp(join(tmpdir(), "veloxtube-build-"));
const builtDirectory = join(temporaryDirectory, "dist");
let popupHtml;
let popupScript;
let mountSource;
let sourceManifest;
let packageScripts;
let builtPopupHtml;
let builtCss;
let builtManifest;
let builtContentScript;

before(async () => {
    const build = spawnSync(process.execPath, ["scripts/build.mjs", `--outdir=${builtDirectory}`], {
        encoding: "utf8",
    });

    assert.equal(build.status, 0, `${build.stdout}\n${build.stderr}`);

    [
        popupHtml,
        popupScript,
        mountSource,
        sourceManifest,
        packageScripts,
        builtPopupHtml,
        builtCss,
        builtManifest,
        builtContentScript,
    ] = await Promise.all([
        readFile("src/popup/index.html", "utf8"),
        readFile("src/popup/index.ts", "utf8"),
        readFile("src/content/mount.ts", "utf8"),
        readFile("src/manifest.json", "utf8").then(JSON.parse),
        readFile("package.json", "utf8").then(JSON.parse).then(({ scripts }) => scripts),
        readFile(join(builtDirectory, "popup/index.html"), "utf8"),
        readFile(join(builtDirectory, "popup/styles.css"), "utf8"),
        readFile(join(builtDirectory, "manifest.json"), "utf8").then(JSON.parse),
        readFile(join(builtDirectory, "content/index.js"), "utf8"),
    ]);
});

after(async () => {
    await rm(temporaryDirectory, { recursive: true, force: true });
});

test("manifest and built extension use version 0.11.4", () => {
    assert.equal(sourceManifest.version, "0.11.4");
    assert.equal(builtManifest.version, "0.11.4");
});

test("build and development commands run tests before starting", () => {
    assert.match(packageScripts.test, /--test-reporter=spec/);
    assert.equal(packageScripts.prebuild, "npm test");
    assert.equal(packageScripts.prewatch, "npm test");
    assert.equal(packageScripts.predev, "npm test");
    assert.equal(packageScripts["predev:chrome"], "npm test");
    assert.equal(packageScripts["prebuild:chrome"], "npm test");
});

test("popup setting IDs are unique checkbox keys with persistent checked state", () => {
    const settingIds = [...popupHtml.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
    const checkboxIds = [
        ...popupHtml.matchAll(/<input\b(?=[^>]*\btype="checkbox")[^>]*\bid="([^"]+)"[^>]*>/g),
    ].map(([, id]) => id);
    const keyBlock = popupScript.match(/const KEYS = \[([\s\S]*?)\] as const/)?.[1];

    assert.ok(keyBlock, "popup setting keys are declared");
    const keys = [...keyBlock.matchAll(/"([^"]+)"/g)].map(([, key]) => key);
    assert.equal(new Set(settingIds).size, settingIds.length, "popup input IDs are unique");
    assert.deepEqual(checkboxIds.toSorted(), keys.toSorted());
    assert.ok(checkboxIds.includes("homeVideoMetadataEnabled"));
    assert.match(popupScript, /homeVideoMetadataEnabled:\s*false/);
    assert.ok(checkboxIds.includes("homeProfilePicturesEnabled"));
    assert.match(popupScript, /homeProfilePicturesEnabled:\s*false/);
    assert.ok(checkboxIds.includes("homeMixesEnabled"));
    assert.match(popupScript, /homeMixesEnabled:\s*false/);
    assert.match(popupScript, /browser\.storage\.local\.get\(\[\.\.\.KEYS\]\)/);
    assert.match(popupScript, /browser\.storage\.local\.set\(\{ \[key\]: input\.checked \}\)/);
});

test("popup references packaged CSS and external JavaScript", () => {
    assert.match(popupHtml, /<link rel="stylesheet" href="styles\.css"\s*\/?>/);
    assert.match(popupHtml, /<script src="index\.js"><\/script>/);
    assert.match(builtPopupHtml, /<link rel="stylesheet" href="styles\.css"\s*\/?>/);
    assert.match(builtPopupHtml, /<script src="index\.js"><\/script>/);
});

test("built popup assets and manifest paths exist", async () => {
    const popupPath = builtManifest.action.default_popup;
    assert.equal(popupPath, "popup/index.html");
    assert.equal(builtManifest.content_scripts[0].js[0], "content/index.js");
    assert.equal(builtManifest.content_scripts[0].css[0], "styles/inject.css");

    for (const asset of [
        popupPath,
        "popup/index.js",
        "popup/styles.css",
        ...builtManifest.content_scripts[0].js,
        ...builtManifest.content_scripts[0].css,
    ]) {
        await readFile(join(builtDirectory, asset));
    }
});

test("content bundle includes Home Mix and video metadata features", () => {
    assert.match(mountSource, /import \{ initHomeMixes \} from "\.\/home\/homeMixes"/);
    assert.match(mountSource, /homeMixesEnabled:\s*false/);
    assert.match(mountSource, /homeMixesEnabled:\s*initHomeMixes/);
    assert.match(mountSource, /import \{ initHomeVideoMetadata \} from "\.\/home\/homeVideoMetadata"/);
    assert.match(mountSource, /homeVideoMetadataEnabled:\s*false/);
    assert.match(mountSource, /homeVideoMetadataEnabled:\s*initHomeVideoMetadata/);
    assert.match(
        mountSource,
        /import \{ initHomeProfilePictures \} from "\.\/home\/homeProfilePictures"/,
    );
    assert.match(mountSource, /homeProfilePicturesEnabled:\s*false/);
    assert.match(mountSource, /homeProfilePicturesEnabled:\s*initHomeProfilePictures/);
    assert.match(builtContentScript, /start_radio=1/);
    assert.match(builtContentScript, /homeMixesEnabled/);
    assert.match(builtContentScript, /homeVideoMetadataEnabled/);
    assert.match(builtContentScript, /homeProfilePicturesEnabled/);
    assert.match(builtContentScript, /yt-lockup-metadata-view-model__avatar/);
});

test("compiled popup stylesheet retains light and dark theme colors", () => {
    const compactCss = builtCss.replace(/\s+/g, "");

    assert.ok(/:root\{[^}]*color-scheme:dark/.test(compactCss), "dark theme rule exists");
    assert.ok(/--bg:#0f0f0f/.test(compactCss), "dark background color exists");
    assert.ok(
        /:root\[data-theme=["']?light["']?\]\{[^}]*color-scheme:light/.test(compactCss),
        "light theme rule exists",
    );
    assert.ok(/--bg:#fff/.test(compactCss), "light background color exists");
});

test("compiled checkbox toggles render their thumb and light-blue active state", () => {
    const compactCss = builtCss.replace(/\s+/g, "");

    assert.ok(/input\{[^}]*background-image:radial-gradient/.test(compactCss));
    assert.ok(/input:checked\{[^}]*background-color:var\(--toggle-active\)/.test(compactCss));
    assert.ok(/--toggle-active:#7cc0f5/.test(compactCss));
    assert.doesNotMatch(compactCss, /input:after/);
});
