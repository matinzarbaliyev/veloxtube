import { rememberRemoval } from "../shared/removalRegistry";

const HOME_FEED_SELECTOR = 'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer #contents';
const CARD_SELECTOR = "ytd-rich-item-renderer";
const MIX_LINK_SELECTOR = 'a[href*="start_radio=1"]';
const MIX_BADGE_SELECTOR = "ytd-badge-supported-renderer, yt-badge-shape, .badge-shape-wiz__text";
const MIX_ACTION_SELECTOR =
    'button[aria-label], button[title], a[aria-label], a[title], [role="button"][aria-label], [role="button"][title]';
const BADGE_LABELS = new Set(["mix", "mix playlist"]);
const ACTION_LABELS = new Set([
    "mix",
    "mix playlist",
    "play mix",
    "play the mix",
    "play mixes",
    "play the mixes",
    "play mix playlist",
]);

const normalizeLabel = (label: string | null): string => label?.trim().toLowerCase() ?? "";

const hasMixBadge = (card: Element): boolean =>
    [...card.querySelectorAll(MIX_BADGE_SELECTOR)].some((badge) => {
        const labels = [
            badge.getAttribute("aria-label"),
            badge.getAttribute("title"),
            badge.textContent,
        ];

        return labels.some((label) => BADGE_LABELS.has(normalizeLabel(label)));
    });

const hasMixAction = (card: Element): boolean =>
    [...card.querySelectorAll(MIX_ACTION_SELECTOR)].some((action) => {
        const labels = [action.getAttribute("aria-label"), action.getAttribute("title")];
        return labels.some((label) => ACTION_LABELS.has(normalizeLabel(label)));
    });

export const isMixCard = (card: Element): boolean =>
    card.querySelector(MIX_LINK_SELECTOR) !== null || hasMixBadge(card) || hasMixAction(card);

let observer: MutationObserver | null = null;
let feedDiscoveryObserver: MutationObserver | null = null;
let observedFeed: Element | null = null;
const pending = new Set<Element>();
let removalScheduled = false;
let isEnabled = false;

const removeMixCard = (card: Element, feed: Element): void => {
    if (card.isConnected && feed.contains(card) && isMixCard(card)) {
        rememberRemoval("homeMixesEnabled", card);
    }
};

const scanNode = (node: Element, feed: Element): void => {
    const cards = new Set<Element>();
    const nearestCard = node.closest(CARD_SELECTOR);

    if (nearestCard) {
        cards.add(nearestCard);
    }

    if (node.matches(CARD_SELECTOR)) {
        cards.add(node);
    }

    for (const card of node.querySelectorAll(CARD_SELECTOR)) {
        cards.add(card);
    }

    for (const card of cards) {
        removeMixCard(card, feed);
    }
};

const flushPending = (): void => {
    removalScheduled = false;
    const feed = observedFeed;
    const nodes = [...pending];
    pending.clear();

    if (!feed?.isConnected) {
        return;
    }

    const outermostNodes = nodes.filter(
        (node) => !nodes.some((other) => other !== node && other.contains(node)),
    );

    for (const node of outermostNodes) {
        if (node.isConnected) {
            scanNode(node, feed);
        }
    }
};

const onMutations = (records: MutationRecord[]): void => {
    for (const record of records) {
        for (const node of record.addedNodes) {
            if (node instanceof Element) {
                pending.add(node);
            }
        }
    }

    if (pending.size === 0 || removalScheduled) {
        return;
    }

    removalScheduled = true;
    queueMicrotask(flushPending);
};

const watchForHomeFeed = (): void => {
    const root = document.documentElement;

    if (!root || feedDiscoveryObserver) {
        return;
    }

    feedDiscoveryObserver = new MutationObserver(() => {
        if (isEnabled && document.querySelector(HOME_FEED_SELECTOR)) {
            initHomeMixes(true);
        }
    });
    feedDiscoveryObserver.observe(root, { childList: true, subtree: true });
};

const disconnectObserver = (): void => {
    observer?.disconnect();
    observer = null;
    feedDiscoveryObserver?.disconnect();
    feedDiscoveryObserver = null;
    observedFeed = null;
    pending.clear();
    removalScheduled = false;
};

export const initHomeMixes = (enabled: boolean): void => {
    isEnabled = enabled;

    if (!enabled) {
        disconnectObserver();
        return;
    }

    const feed = document.querySelector(HOME_FEED_SELECTOR);

    if (feed === observedFeed && feed?.isConnected) {
        for (const card of feed.querySelectorAll(CARD_SELECTOR)) {
            removeMixCard(card, feed);
        }
        return;
    }

    disconnectObserver();

    if (!feed) {
        watchForHomeFeed();
        return;
    }

    observedFeed = feed;
    observer = new MutationObserver(onMutations);
    observer.observe(feed, { childList: true, subtree: true });

    for (const card of feed.querySelectorAll(CARD_SELECTOR)) {
        removeMixCard(card, feed);
    }
};
