import {
    DEFAULT_VIDEO_DURATION_MINUTES,
    MAX_VIDEO_DURATION_MINUTES,
    extractCardDurationSeconds,
    hasNonDurationBadge,
    isDurationWithinBounds,
    normalizeVideoDurationMinutes,
} from "../shared/videoDuration";

export const SEARCH_MIN_DURATION_KEY = "searchMinDuration" as const;
export const SEARCH_MAX_DURATION_KEY = "searchMaxDuration" as const;
export const DEFAULT_SEARCH_VIDEO_DURATION = DEFAULT_VIDEO_DURATION_MINUTES;
export const DEFAULT_SEARCH_MIN_DURATION = 12;
export const MAX_SEARCH_VIDEO_DURATION = MAX_VIDEO_DURATION_MINUTES;
export const SEARCH_DURATION_HIDDEN_ATTR = "data-veloxtube-search-duration-hidden" as const;
export const normalizeSearchVideoDuration = normalizeVideoDurationMinutes;

const SEARCH_ROOT_SELECTOR = "ytd-search";
const SEARCH_CARD_SELECTOR = "ytd-video-renderer, yt-lockup-view-model, ytd-grid-video-renderer";
const WATCH_LINK_SELECTOR = 'a[href*="/watch"]';
const MIX_LINK_SELECTOR = [
    'a[href*="start_radio=1"]',
    'a[href*="?list=RD"]',
    'a[href*="&list=RD"]',
].join(", ");
const PLAYLIST_COLLECTION_SELECTOR = [
    "yt-collections-stack",
    "ytd-playlist-thumbnail",
    'a[href^="/playlist?"]',
].join(", ");
const SHORTS_DESCENDANT_SELECTOR = [
    "ytm-shorts-lockup-view-model",
    "ytm-shorts-lockup-view-model-v2",
    'a[href^="/shorts/"]',
    '[overlay-style="SHORTS"]',
    'badge-shape[aria-label="Shorts"]',
].join(", ");
const AD_DESCENDANT_SELECTOR = [
    "ytd-ad-slot-renderer",
    "ytd-search-pyv-renderer",
    "ytd-in-feed-ad-layout-renderer",
    "ytd-display-ad-renderer",
    "ytd-promoted-sparkles-web-renderer",
    "ytd-promoted-sparkles-text-search-renderer",
    "ytd-promoted-video-renderer",
    "feed-ad-metadata-view-model",
    "ad-badge-view-model",
    "badge-shape.ytBadgeShapeAd",
    "badge-shape.yt-badge-shape--ad",
].join(", ");

const EXCLUDED_ANCESTOR_TAGS = new Set([
    "ytd-video-renderer",
    "yt-lockup-view-model",
    "ytd-grid-video-renderer",
    "ytd-reel-shelf-renderer",
    "grid-shelf-view-model",
    "ytd-playlist-renderer",
    "ytd-radio-renderer",
]);

const NAVIGATION_FINISH_EVENT = "yt-navigate-finish";
const ELEMENT_NODE = 1;

let styleElement: HTMLStyleElement | null = null;
let activeMinDuration = DEFAULT_SEARCH_VIDEO_DURATION;
let activeMaxDuration = DEFAULT_SEARCH_VIDEO_DURATION;
let observer: MutationObserver | null = null;
let listeningForNavigation = false;
let syncScheduled = false;
let syncing = false;

const buildSearchVideoDurationCss = (): string => `
    ${SEARCH_ROOT_SELECTOR} [${SEARCH_DURATION_HIDDEN_ATTR}],
    ${SEARCH_ROOT_SELECTOR} ytd-shelf-renderer:has([${SEARCH_DURATION_HIDDEN_ATTR}]):not(:has(:is(${SEARCH_CARD_SELECTOR}):not([${SEARCH_DURATION_HIDDEN_ATTR}]))) {
        display: none !important;
    }
`;

const hasExcludedAncestor = (card: Element, searchRoot: Element): boolean => {
    let cursor = card.parentNode;
    while (cursor && cursor !== searchRoot) {
        if (cursor.nodeType === ELEMENT_NODE) {
            const tagName = (cursor as Element).tagName.toLowerCase();
            if (EXCLUDED_ANCESTOR_TAGS.has(tagName)) {
                return true;
            }
        }
        cursor = cursor.parentNode;
    }

    return false;
};

const isShortCard = (card: Element): boolean =>
    card.hasAttribute("is-slim-media") || card.querySelector(SHORTS_DESCENDANT_SELECTOR) !== null;

const isAdCard = (card: Element): boolean =>
    card.hasAttribute("is-ad") ||
    card.hasAttribute("ad-impression") ||
    card.hasAttribute("is-sponsored") ||
    card.querySelector(AD_DESCENDANT_SELECTOR) !== null;

const isWatchableSearchVideoCard = (card: Element): boolean => {
    if (card.querySelector(WATCH_LINK_SELECTOR) === null) {
        return false;
    }

    if (card.querySelector(MIX_LINK_SELECTOR) !== null) {
        return false;
    }

    if (card.querySelector(PLAYLIST_COLLECTION_SELECTOR) !== null) {
        return false;
    }

    return !isShortCard(card) && !isAdCard(card);
};

const setCardDurationHidden = (card: Element, shouldHide: boolean): void => {
    const isHidden = card.hasAttribute(SEARCH_DURATION_HIDDEN_ATTR);
    if (shouldHide === isHidden) {
        return;
    }

    if (shouldHide) {
        card.setAttribute(SEARCH_DURATION_HIDDEN_ATTR, "");
    } else {
        card.removeAttribute(SEARCH_DURATION_HIDDEN_ATTR);
    }
};

const applyDurationStyles = (): void => {
    if (styleElement?.isConnected) {
        return;
    }

    const root = document.head ?? document.documentElement;
    if (!root) {
        return;
    }

    styleElement = document.createElement("style");
    styleElement.textContent = buildSearchVideoDurationCss();
    root.append(styleElement);
};

const removeDurationStyles = (): void => {
    styleElement?.remove();
    styleElement = null;
};

const clearAllDurationAttributes = (): void => {
    if (typeof document.querySelectorAll !== "function") {
        return;
    }

    for (const element of document.querySelectorAll(`[${SEARCH_DURATION_HIDDEN_ATTR}]`)) {
        element.removeAttribute(SEARCH_DURATION_HIDDEN_ATTR);
    }
};

const isFilterActive = (): boolean =>
    activeMinDuration > DEFAULT_SEARCH_VIDEO_DURATION ||
    activeMaxDuration > DEFAULT_SEARCH_VIDEO_DURATION;

const syncSearchDurations = (): void => {
    if (syncing || !isFilterActive() || typeof document.querySelectorAll !== "function") {
        return;
    }

    const searchRoots = document.querySelectorAll(SEARCH_ROOT_SELECTOR);
    if (searchRoots.length === 0) {
        return;
    }

    syncing = true;

    try {
        for (const searchRoot of searchRoots) {
            for (const card of searchRoot.querySelectorAll(SEARCH_CARD_SELECTOR)) {
                if (hasExcludedAncestor(card, searchRoot) || !isWatchableSearchVideoCard(card)) {
                    setCardDurationHidden(card, false);
                    continue;
                }

                const durationSeconds = extractCardDurationSeconds(card);
                if (durationSeconds !== null) {
                    const withinBounds = isDurationWithinBounds(
                        durationSeconds,
                        activeMinDuration,
                        activeMaxDuration,
                    );
                    setCardDurationHidden(card, !withinBounds);
                    continue;
                }

                setCardDurationHidden(card, hasNonDurationBadge(card));
            }
        }
    } finally {
        if (typeof observer?.takeRecords === "function") {
            observer.takeRecords();
        }
        syncing = false;
    }
};

const runScheduledSync = (): void => {
    syncScheduled = false;
    if (!isFilterActive()) {
        return;
    }

    syncSearchDurations();
};

const scheduleSync = (): void => {
    if (syncScheduled || syncing || !isFilterActive()) {
        return;
    }

    syncScheduled = true;
    queueMicrotask(runScheduledSync);
};

const canListenForNavigation = (): boolean =>
    typeof window !== "undefined" &&
    typeof window.addEventListener === "function" &&
    typeof window.removeEventListener === "function";

const startObserving = (): void => {
    if (!observer && typeof MutationObserver === "function" && document.documentElement) {
        observer = new MutationObserver(() => {
            if (syncing || !isFilterActive()) {
                return;
            }
            scheduleSync();
        });
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            characterData: true,
        });
    }

    if (!listeningForNavigation && canListenForNavigation()) {
        window.addEventListener(NAVIGATION_FINISH_EVENT, scheduleSync);
        listeningForNavigation = true;
    }
};

const stopObserving = (): void => {
    if (observer) {
        observer.disconnect();
        observer = null;
    }

    if (listeningForNavigation && canListenForNavigation()) {
        window.removeEventListener(NAVIGATION_FINISH_EVENT, scheduleSync);
        listeningForNavigation = false;
    }
};

const isIdle = (): boolean =>
    !isFilterActive() && styleElement === null && observer === null && !listeningForNavigation;

const disableSearchVideoDuration = (): void => {
    if (isIdle()) {
        return;
    }

    activeMinDuration = DEFAULT_SEARCH_VIDEO_DURATION;
    activeMaxDuration = DEFAULT_SEARCH_VIDEO_DURATION;
    syncScheduled = false;
    stopObserving();
    removeDurationStyles();

    syncing = true;
    try {
        clearAllDurationAttributes();
    } finally {
        syncing = false;
    }
};

export const initSearchVideoDuration = (minMinutes: number, maxMinutes: number): void => {
    const normalizedMin = normalizeSearchVideoDuration(minMinutes);
    const normalizedMax = normalizeSearchVideoDuration(maxMinutes);

    if (
        normalizedMin === DEFAULT_SEARCH_VIDEO_DURATION &&
        normalizedMax === DEFAULT_SEARCH_VIDEO_DURATION
    ) {
        disableSearchVideoDuration();
        return;
    }

    activeMinDuration = normalizedMin;
    activeMaxDuration = normalizedMax;
    applyDurationStyles();
    startObserving();
    syncSearchDurations();
};
