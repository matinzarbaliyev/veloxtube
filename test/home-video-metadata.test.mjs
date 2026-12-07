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

class FixtureStyle {
    properties = new Map();

    getPropertyValue(name) {
        return this.properties.get(name)?.value ?? "";
    }

    getPropertyPriority(name) {
        return this.properties.get(name)?.priority ?? "";
    }

    setProperty(name, value, priority = "") {
        this.properties.set(name, { value, priority });
    }

    removeProperty(name) {
        this.properties.delete(name);
    }
}

class FixtureElement {
    constructor(tagName, attributes = {}) {
        this.tagName = tagName.toLowerCase();
        this.attributes = attributes;
        this.children = [];
        this.parentElement = null;
        this.style = new FixtureStyle();
    }

    get isConnected() {
        let current = this;

        while (current) {
            if (current.isDocumentRoot) {
                return true;
            }
            current = current.parentElement;
        }

        return false;
    }

    append(child) {
        child.parentElement?.removeChild(child);
        child.parentElement = this;
        this.children.push(child);
        return child;
    }

    removeChild(child) {
        const index = this.children.indexOf(child);
        if (index === -1) return;

        this.children.splice(index, 1);
        child.parentElement = null;
    }

    contains(descendant) {
        let current = descendant;

        while (current) {
            if (current === this) return true;
            current = current.parentElement;
        }

        return false;
    }

    closest(selector) {
        let current = this;

        while (current) {
            if (current.matches(selector)) return current;
            current = current.parentElement;
        }

        return null;
    }

    matches(selector) {
        return selector.split(",").some((part) => {
            const candidate = part.trim();
            const tagName = candidate.match(/^[a-z][\w-]*/i)?.[0];
            if (tagName && this.tagName !== tagName.toLowerCase()) return false;

            const id = candidate.match(/#([\w-]+)/)?.[1];
            if (id && this.attributes.id !== id) return false;

            const className = candidate.match(/\.([\w-]+)/)?.[1];
            if (className && !(this.attributes.class ?? "").split(/\s+/).includes(className)) {
                return false;
            }

            const attribute = candidate.match(/\[([\w-]+)(\*=|=)"([^"]+)"\]/);
            if (attribute) {
                const [, name, operator, value] = attribute;
                const actual = this.attributes[name];

                if (!actual) return false;
                if (operator === "=" && actual !== value) return false;
                if (operator === "*=" && !actual.includes(value)) return false;
            }

            return true;
        });
    }

    querySelectorAll(selector) {
        const matches = [];

        for (const child of this.children) {
            if (child.matches(selector)) matches.push(child);
            matches.push(...child.querySelectorAll(selector));
        }

        return matches;
    }

    querySelector(selector) {
        return this.querySelectorAll(selector)[0] ?? null;
    }
}

class FixtureMutationObserver {
    static instances = [];

    constructor(callback) {
        this.callback = callback;
        this.disconnected = false;
        FixtureMutationObserver.instances.push(this);
    }

    observe(target) {
        this.target = target;
    }

    disconnect() {
        this.disconnected = true;
    }

    trigger(records) {
        if (!this.disconnected) this.callback(records);
    }
}

const createCard = (...children) => {
    const card = new FixtureElement("ytd-rich-item-renderer");
    for (const child of children) card.append(child);
    return card;
};

const createHomeFeed = () => new FixtureElement("div", { id: "contents" });

test("Home metadata is hidden for existing and dynamic cards and restored on disable", async () => {
    const documentRoot = new FixtureElement("html");
    documentRoot.isDocumentRoot = true;
    const home = new FixtureElement("ytd-browse", { "page-subtype": "home" });
    let activeFeed = createHomeFeed();
    documentRoot.append(home);
    home.append(activeFeed);

    globalThis.Element = FixtureElement;
    globalThis.HTMLElement = FixtureElement;
    globalThis.MutationObserver = FixtureMutationObserver;
    globalThis.document = {
        documentElement: documentRoot,
        querySelector: (selector) =>
            selector === 'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer #contents' &&
            activeFeed?.isConnected
                ? activeFeed
                : null,
    };

    const title = new FixtureElement("a", { id: "video-title", href: "/watch?v=video" });
    const avatar = new FixtureElement("yt-avatar-shape");
    const thumbnail = new FixtureElement("a", { id: "thumbnail" });
    const duration = new FixtureElement("ytd-thumbnail-overlay-time-status-renderer");
    const menu = new FixtureElement("button", { "aria-label": "More actions" });
    const legacyChannel = new FixtureElement("ytd-channel-name");
    const legacyLine = new FixtureElement("div", { id: "metadata-line" });
    legacyLine.style.setProperty("display", "inline-flex");
    const legacyMetadata = new FixtureElement("ytd-video-meta-block");
    legacyMetadata.append(legacyChannel);
    legacyMetadata.append(legacyLine);

    const lockupTitle = new FixtureElement("h3", {
        class: "yt-lockup-metadata-view-model__title",
    });
    const lockupAvatar = new FixtureElement("yt-avatar-shape");
    const lockupThumbnail = new FixtureElement("a", { class: "ytLockupViewModelContentImage" });
    const lockupDuration = new FixtureElement("ytd-thumbnail-overlay-time-status-renderer");
    const lockupMenu = new FixtureElement("button", { "aria-label": "More actions" });
    const lockupText = new FixtureElement("yt-content-metadata-view-model");
    const lockupChannel = new FixtureElement("span", {
        class: "ytContentMetadataViewModelMetadataText",
    });
    const lockupRow = new FixtureElement("div", {
        class: "yt-content-metadata-view-model__metadata-row",
    });
    lockupRow.append(lockupChannel);
    lockupText.append(lockupRow);

    const legacyCard = createCard(
        title,
        avatar,
        thumbnail,
        duration,
        menu,
        legacyMetadata,
    );
    const lockupCard = createCard(
        new FixtureElement("a", { href: "/watch?v=lockup" }),
        lockupTitle,
        lockupAvatar,
        lockupThumbnail,
        lockupDuration,
        lockupMenu,
        lockupText,
    );
    activeFeed.append(legacyCard);
    activeFeed.append(lockupCard);
    const playlistMetadata = new FixtureElement("ytd-video-meta-block");
    activeFeed.append(
        createCard(new FixtureElement("a", { href: "/playlist?list=PL123" }), playlistMetadata),
    );

    const outsideHomeMetadata = new FixtureElement("ytd-video-meta-block");
    const searchFeed = new FixtureElement("ytd-search");
    documentRoot.append(searchFeed);
    searchFeed.append(
        createCard(new FixtureElement("a", { href: "/watch?v=search" }), outsideHomeMetadata),
    );
    const watchPage = new FixtureElement("ytd-watch-flexy");
    const watchRecommendations = new FixtureElement("ytd-watch-next-secondary-results-renderer");
    const watchMetadata = new FixtureElement("ytd-video-meta-block");
    documentRoot.append(watchPage);
    watchPage.append(watchRecommendations);
    watchRecommendations.append(
        createCard(new FixtureElement("a", { href: "/watch?v=related" }), watchMetadata),
    );

    initHomeVideoMetadata(true);

    assert.equal(legacyMetadata.style.getPropertyValue("display"), "none");
    assert.equal(legacyMetadata.style.getPropertyPriority("display"), "important");
    assert.equal(legacyLine.style.getPropertyValue("display"), "none");
    assert.equal(lockupText.style.getPropertyValue("display"), "none");
    assert.equal(lockupChannel.style.getPropertyValue("display"), "none");
    assert.equal(lockupRow.style.getPropertyValue("display"), "none");
    assert.equal(title.style.getPropertyValue("display"), "");
    assert.equal(avatar.style.getPropertyValue("display"), "");
    assert.equal(thumbnail.style.getPropertyValue("display"), "");
    assert.equal(duration.style.getPropertyValue("display"), "");
    assert.equal(menu.style.getPropertyValue("display"), "");
    assert.equal(lockupTitle.style.getPropertyValue("display"), "");
    assert.equal(lockupAvatar.style.getPropertyValue("display"), "");
    assert.equal(lockupThumbnail.style.getPropertyValue("display"), "");
    assert.equal(lockupDuration.style.getPropertyValue("display"), "");
    assert.equal(lockupMenu.style.getPropertyValue("display"), "");
    assert.equal(playlistMetadata.style.getPropertyValue("display"), "");
    assert.equal(outsideHomeMetadata.style.getPropertyValue("display"), "");
    assert.equal(watchMetadata.style.getPropertyValue("display"), "");

    const feedObserver = FixtureMutationObserver.instances.at(-1);
    const dynamicMetadata = new FixtureElement("yt-content-metadata-view-model");
    const dynamicCard = createCard(
        new FixtureElement("a", { href: "/watch?v=dynamic" }),
        dynamicMetadata,
    );
    activeFeed.append(dynamicCard);
    feedObserver.trigger([{ target: activeFeed, addedNodes: [dynamicCard], removedNodes: [] }]);
    await new Promise((resolve) => setImmediate(resolve));

    assert.equal(dynamicMetadata.style.getPropertyValue("display"), "none");

    const incrementalMetadata = new FixtureElement("ytd-video-meta-block");
    const incrementalCard = createCard(incrementalMetadata);
    activeFeed.append(incrementalCard);
    feedObserver.trigger([
        { target: activeFeed, addedNodes: [incrementalCard], removedNodes: [] },
    ]);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(incrementalMetadata.style.getPropertyValue("display"), "");

    const incrementalLink = new FixtureElement("a", { href: "/watch?v=incremental" });
    incrementalCard.append(incrementalLink);
    feedObserver.trigger([
        { target: incrementalCard, addedNodes: [incrementalLink], removedNodes: [] },
    ]);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(incrementalMetadata.style.getPropertyValue("display"), "none");

    incrementalCard.removeChild(incrementalLink);
    feedObserver.trigger([
        { target: incrementalCard, addedNodes: [], removedNodes: [incrementalLink] },
    ]);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(incrementalMetadata.style.getPropertyValue("display"), "");

    initHomeVideoMetadata(false);

    assert.equal(feedObserver.disconnected, true);
    assert.equal(legacyMetadata.style.getPropertyValue("display"), "");
    assert.equal(legacyLine.style.getPropertyValue("display"), "inline-flex");
    assert.equal(lockupText.style.getPropertyValue("display"), "");
    assert.equal(lockupRow.style.getPropertyValue("display"), "");
    assert.equal(dynamicMetadata.style.getPropertyValue("display"), "");
});

test("Home metadata is restored across feed replacement and discovered when Home loads late", async () => {
    const documentRoot = new FixtureElement("html");
    documentRoot.isDocumentRoot = true;
    const home = new FixtureElement("ytd-browse", { "page-subtype": "home" });
    let activeFeed = createHomeFeed();
    documentRoot.append(home);
    home.append(activeFeed);

    globalThis.Element = FixtureElement;
    globalThis.HTMLElement = FixtureElement;
    globalThis.MutationObserver = FixtureMutationObserver;
    globalThis.document = {
        documentElement: documentRoot,
        querySelector: () => (activeFeed?.isConnected ? activeFeed : null),
    };

    const previousMetadata = new FixtureElement("ytd-video-meta-block");
    activeFeed.append(
        createCard(new FixtureElement("a", { href: "/watch?v=previous" }), previousMetadata),
    );
    initHomeVideoMetadata(true);
    const previousObserver = FixtureMutationObserver.instances.at(-1);
    assert.equal(previousMetadata.style.getPropertyValue("display"), "none");

    home.removeChild(activeFeed);
    activeFeed = createHomeFeed();
    const replacementMetadata = new FixtureElement("yt-content-metadata-view-model");
    activeFeed.append(
        createCard(new FixtureElement("a", { href: "/watch?v=replacement" }), replacementMetadata),
    );
    home.append(activeFeed);
    initHomeVideoMetadata(true);

    const replacementObserver = FixtureMutationObserver.instances.at(-1);
    assert.equal(previousObserver.disconnected, true);
    assert.equal(previousMetadata.style.getPropertyValue("display"), "");
    assert.equal(replacementMetadata.style.getPropertyValue("display"), "none");

    home.removeChild(activeFeed);
    activeFeed = null;
    initHomeVideoMetadata(true);
    const discoveryObserver = FixtureMutationObserver.instances.at(-1);

    activeFeed = createHomeFeed();
    const delayedMetadata = new FixtureElement("ytd-video-meta-block");
    activeFeed.append(
        createCard(new FixtureElement("a", { href: "/watch?v=delayed" }), delayedMetadata),
    );
    home.append(activeFeed);
    discoveryObserver.trigger([{ addedNodes: [activeFeed], removedNodes: [] }]);
    await new Promise((resolve) => setImmediate(resolve));

    const delayedFeedObserver = FixtureMutationObserver.instances.at(-1);
    assert.equal(discoveryObserver.disconnected, true);
    assert.equal(delayedMetadata.style.getPropertyValue("display"), "none");

    initHomeVideoMetadata(false);
    assert.equal(replacementObserver.disconnected, true);
    assert.equal(delayedFeedObserver.disconnected, true);
    assert.equal(delayedMetadata.style.getPropertyValue("display"), "");
});
