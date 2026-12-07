import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { after, test } from "node:test";

const temporaryDirectory = await mkdtemp(join(tmpdir(), "veloxtube-home-mixes-"));
const bundlePath = join(temporaryDirectory, "home-mixes.mjs");

const entryPoint = `
    export { initHomeMixes, isMixCard } from ${JSON.stringify(
        resolve("src/content/home/homeMixes.ts"),
    )};
    export { rememberRemoval, restoreRemovals } from ${JSON.stringify(
        resolve("src/content/shared/removalRegistry.ts"),
    )};
`;

await build({
    stdin: { contents: entryPoint, resolveDir: process.cwd(), sourcefile: "home-mixes-test.ts" },
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: bundlePath,
});

const { initHomeMixes, isMixCard, rememberRemoval, restoreRemovals } = await import(
    pathToFileURL(bundlePath).href
);

after(async () => {
    await rm(temporaryDirectory, { recursive: true, force: true });
});

class FixtureNode {
    parentElement = null;
    childNodes = [];

    get parentNode() {
        return this.parentElement;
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
        this.childNodes.push(child);
        return child;
    }

    replaceChild(oldChild, newChild) {
        const index = this.childNodes.indexOf(oldChild);
        if (index === -1) return;

        oldChild.parentElement = null;
        newChild.parentElement = this;
        this.childNodes[index] = newChild;
    }

    removeChild(child) {
        const index = this.childNodes.indexOf(child);
        if (index === -1) return;

        this.childNodes.splice(index, 1);
        child.parentElement = null;
    }

    replaceWith(replacement) {
        this.parentElement?.replaceChild(this, replacement);
    }
}

class FixtureElement extends FixtureNode {
    constructor(tagName, attributes = {}, text = "") {
        super();
        this.tagName = tagName.toLowerCase();
        this.attributes = attributes;
        this.text = text;
    }

    get textContent() {
        return this.text + this.childNodes.map((child) => child.textContent ?? "").join("");
    }

    getAttribute(name) {
        return this.attributes[name] ?? null;
    }

    matches(selector) {
        return selector.split(",").some((part) => {
            const candidate = part.trim();
            const tagName = candidate.match(/^[a-z][\w-]*/i)?.[0];
            if (tagName && tagName.toLowerCase() !== this.tagName) return false;

            for (const [, className] of candidate.matchAll(/\.([\w-]+)/g)) {
                const classes = (this.attributes.class ?? "").split(/\s+/);
                if (!classes.includes(className)) return false;
            }

            for (const [, name, operator, value] of candidate.matchAll(
                /\[([\w-]+)(?:(\*=|\^=|\$=|=)"([^"]*)")?\]/g,
            )) {
                const attribute = this.attributes[name];
                if (attribute === undefined) return false;
                if (operator === "=" && attribute !== value) return false;
                if (operator === "*=" && !attribute.includes(value)) return false;
                if (operator === "^=" && !attribute.startsWith(value)) return false;
                if (operator === "$=" && !attribute.endsWith(value)) return false;
            }

            return true;
        });
    }

    closest(selector) {
        let current = this;

        while (current) {
            if (current instanceof FixtureElement && current.matches(selector)) {
                return current;
            }
            current = current.parentElement;
        }

        return null;
    }

    contains(descendant) {
        let current = descendant;

        while (current) {
            if (current === this) return true;
            current = current.parentElement;
        }

        return false;
    }

    querySelectorAll(selector) {
        const matches = [];

        for (const child of this.childNodes) {
            if (!(child instanceof FixtureElement)) continue;
            if (child.matches(selector)) matches.push(child);
            matches.push(...child.querySelectorAll(selector));
        }

        return matches;
    }

    querySelector(selector) {
        return this.querySelectorAll(selector)[0] ?? null;
    }
}

class FixtureComment extends FixtureNode {
    textContent = "";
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

const createMixLink = () => new FixtureElement("a", { href: "/watch?v=video&start_radio=1" });

test("Mix signals are scoped to Home cards and reversible across feed updates", async () => {
    const documentRoot = new FixtureElement("html");
    documentRoot.isDocumentRoot = true;

    const home = new FixtureElement("ytd-browse", { "page-subtype": "home" });
    let activeFeed = new FixtureElement("div", { id: "contents" });
    const otherFeed = new FixtureElement("div", { id: "contents" });
    documentRoot.append(home);
    documentRoot.append(otherFeed);
    home.append(activeFeed);

    globalThis.Element = FixtureElement;
    globalThis.MutationObserver = FixtureMutationObserver;
    globalThis.document = {
        documentElement: documentRoot,
        createComment: () => new FixtureComment(),
        querySelector: (selector) =>
            selector === 'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer #contents'
                ? activeFeed?.isConnected
                    ? activeFeed
                    : null
                : null,
    };

    const linkedMix = createCard(createMixLink());
    const badgedMix = createCard(new FixtureElement("ytd-badge-supported-renderer", {}, "Mix"));
    const actionMix = createCard(new FixtureElement("button", { "aria-label": "Play Mix" }));
    const ordinaryVideo = createCard(
        new FixtureElement("a", { id: "video-title" }, "A video with a Mix in its title"),
    );
    const ordinaryPlaylist = createCard(
        new FixtureElement("a", { href: "/playlist?list=PL123" }, "A Mix-themed playlist"),
    );
    const outsideHomeMix = createCard(createMixLink());

    assert.equal(isMixCard(linkedMix), true);
    assert.equal(isMixCard(badgedMix), true);
    assert.equal(isMixCard(actionMix), true);
    assert.equal(isMixCard(ordinaryVideo), false);
    assert.equal(isMixCard(ordinaryPlaylist), false);

    activeFeed.append(linkedMix);
    activeFeed.append(badgedMix);
    activeFeed.append(actionMix);
    activeFeed.append(ordinaryVideo);
    activeFeed.append(ordinaryPlaylist);
    otherFeed.append(outsideHomeMix);

    initHomeMixes(true);

    assert.equal(linkedMix.parentElement, null);
    assert.equal(badgedMix.parentElement, null);
    assert.equal(actionMix.parentElement, null);
    assert.equal(ordinaryVideo.parentElement, activeFeed);
    assert.equal(ordinaryPlaylist.parentElement, activeFeed);
    assert.equal(outsideHomeMix.parentElement, otherFeed);

    const initialObserver = FixtureMutationObserver.instances.at(-1);
    const dynamicMix = createCard(createMixLink());
    activeFeed.append(dynamicMix);
    initialObserver.trigger([{ addedNodes: [dynamicMix] }]);
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(dynamicMix.parentElement, null);

    const unrelatedRemoval = createCard();
    activeFeed.append(unrelatedRemoval);
    rememberRemoval("homeShortsEnabled", unrelatedRemoval);
    restoreRemovals("homeMixesEnabled");
    initHomeMixes(false);

    assert.equal(initialObserver.disconnected, true);
    assert.equal(linkedMix.parentElement, activeFeed);
    assert.equal(dynamicMix.parentElement, activeFeed);
    assert.equal(unrelatedRemoval.parentElement, null);
    restoreRemovals("homeShortsEnabled");
    assert.equal(unrelatedRemoval.parentElement, activeFeed);

    const replacementFeed = new FixtureElement("div", { id: "contents" });
    const replacementMix = createCard(createMixLink());
    home.append(replacementFeed);
    replacementFeed.append(replacementMix);
    activeFeed = replacementFeed;

    initHomeMixes(true);
    const replacementObserver = FixtureMutationObserver.instances.at(-1);
    assert.equal(replacementMix.parentElement, null);

    restoreRemovals("homeMixesEnabled");
    initHomeMixes(false);
    assert.equal(replacementObserver.disconnected, true);
    assert.equal(replacementMix.parentElement, replacementFeed);

    activeFeed = null;
    initHomeMixes(true);
    const discoveryObserver = FixtureMutationObserver.instances.at(-1);
    const delayedFeed = new FixtureElement("div", { id: "contents" });
    const delayedMix = createCard(createMixLink());
    home.append(delayedFeed);
    delayedFeed.append(delayedMix);
    activeFeed = delayedFeed;
    discoveryObserver.trigger([{ addedNodes: [delayedFeed] }]);
    await new Promise((resolve) => setImmediate(resolve));

    const delayedFeedObserver = FixtureMutationObserver.instances.at(-1);
    assert.equal(delayedMix.parentElement, null);
    restoreRemovals("homeMixesEnabled");
    initHomeMixes(false);
    assert.equal(discoveryObserver.disconnected, true);
    assert.equal(delayedFeedObserver.disconnected, true);
    assert.equal(delayedMix.parentElement, delayedFeed);
});
