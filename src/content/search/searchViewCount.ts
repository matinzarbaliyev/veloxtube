import {
    DEFAULT_VIEW_COUNT,
    MAX_VIEW_COUNT,
    extractCardViewCount,
    formatViewCountCompact,
    isViewCountWithinBounds,
    parseViewCountInput,
    parseYouTubeViewCountText,
} from "../shared/viewCount";

export {
    DEFAULT_VIEW_COUNT,
    MAX_VIEW_COUNT,
    extractCardViewCount,
    formatViewCountCompact,
    isViewCountWithinBounds,
    parseViewCountInput,
    parseYouTubeViewCountText,
};

export const SEARCH_MIN_VIEWS_KEY = "searchMinViews" as const;
export const SEARCH_MAX_VIEWS_KEY = "searchMaxViews" as const;
export const SEARCH_SORT_BY_VIEWS_KEY = "searchSortByViewsEnabled" as const;
export const SEARCH_VIEWS_HIDDEN_ATTR = "data-veloxtube-search-views-hidden" as const;

const SEARCH_SORT_ACTIVE_ATTR = "data-veloxtube-search-views-sorted" as const;
const SEARCH_ROOT_SELECTOR = "ytd-search";
const SEARCH_SECTION_CONTENTS_SELECTOR = "ytd-item-section-renderer > #contents";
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

const WATCHABLE_CARD_TAGS = new Set([
    "ytd-video-renderer",
    "yt-lockup-view-model",
    "ytd-grid-video-renderer",
]);

const NAVIGATION_FINISH_EVENT = "yt-navigate-finish";
const ELEMENT_NODE = 1;

let styleElement: HTMLStyleElement | null = null;
let activeMinViews = DEFAULT_VIEW_COUNT;
let activeMaxViews = DEFAULT_VIEW_COUNT;
let activeSortByViews = false;
let observer: MutationObserver | null = null;
let listeningForNavigation = false;
let syncScheduled = false;
let scheduledRafId: number | null = null;
let syncing = false;

const buildSearchViewCountCss = (): string => `
    ${SEARCH_ROOT_SELECTOR} [${SEARCH_VIEWS_HIDDEN_ATTR}],
    ${SEARCH_ROOT_SELECTOR} ytd-shelf-renderer:has([${SEARCH_VIEWS_HIDDEN_ATTR}]):not(:has(:is(${SEARCH_CARD_SELECTOR}):not([${SEARCH_VIEWS_HIDDEN_ATTR}]))) {
        display: none !important;
    }
    ${SEARCH_ROOT_SELECTOR} [${SEARCH_SORT_ACTIVE_ATTR}] {
        display: flex !important;
        flex-direction: column !important;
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

const setCardViewsHidden = (card: Element, shouldHide: boolean): void => {
    const isHidden = card.hasAttribute(SEARCH_VIEWS_HIDDEN_ATTR);
    if (shouldHide === isHidden) {
        return;
    }

    if (shouldHide) {
        card.setAttribute(SEARCH_VIEWS_HIDDEN_ATTR, "");
    } else {
        card.removeAttribute(SEARCH_VIEWS_HIDDEN_ATTR);
    }
};

const setElementOrder = (element: Element, orderValue: string): void => {
    const styled = element as HTMLElement;
    if (!styled.style) {
        return;
    }

    if (styled.style.order !== orderValue) {
        styled.style.order = orderValue;
    }
};

const clearAllSortState = (root: ParentNode = document): void => {
    if (typeof root.querySelectorAll !== "function") {
        return;
    }

    for (const container of root.querySelectorAll(`[${SEARCH_SORT_ACTIVE_ATTR}]`)) {
        container.removeAttribute(SEARCH_SORT_ACTIVE_ATTR);
        for (const child of Array.from(container.children)) {
            setElementOrder(child, "");
        }
    }
};

const applyViewCountStyles = (): void => {
    if (styleElement?.isConnected) {
        return;
    }

    const root = document.head ?? document.documentElement;
    if (!root) {
        return;
    }

    styleElement = document.createElement("style");
    styleElement.textContent = buildSearchViewCountCss();
    root.append(styleElement);
};

const removeViewCountStyles = (): void => {
    styleElement?.remove();
    styleElement = null;
};

const clearAllViewsAttributes = (): void => {
    if (typeof document.querySelectorAll !== "function") {
        return;
    }

    for (const element of document.querySelectorAll(`[${SEARCH_VIEWS_HIDDEN_ATTR}]`)) {
        element.removeAttribute(SEARCH_VIEWS_HIDDEN_ATTR);
    }
};

const isFilterActive = (): boolean =>
    activeMinViews > DEFAULT_VIEW_COUNT || activeMaxViews > DEFAULT_VIEW_COUNT;

const isFeatureActive = (): boolean => isFilterActive() || activeSortByViews;

const sortSearchSection = (contents: Element, searchRoot: Element): void => {
    const children = Array.from(contents.children);
    if (children.length === 0) {
        return;
    }

    if (!contents.hasAttribute(SEARCH_SORT_ACTIVE_ATTR)) {
        contents.setAttribute(SEARCH_SORT_ACTIVE_ATTR, "");
    }

    const sortable: Array<{
        readonly card: Element;
        readonly views: number;
        readonly index: number;
    }> = [];
    const slotIndices: number[] = [];

    for (let index = 0; index < children.length; index += 1) {
        const child = children[index];
        if (!child) {
            continue;
        }

        const tagName = child.tagName.toLowerCase();
        const isCandidate =
            WATCHABLE_CARD_TAGS.has(tagName) &&
            !child.hasAttribute(SEARCH_VIEWS_HIDDEN_ATTR) &&
            !hasExcludedAncestor(child, searchRoot) &&
            isWatchableSearchVideoCard(child);

        if (!isCandidate) {
            setElementOrder(child, String(index));
            continue;
        }

        const views = extractCardViewCount(child) ?? -1;
        sortable.push({ card: child, views, index });
        slotIndices.push(index);
    }

    sortable.sort((a, b) => b.views - a.views || a.index - b.index);

    for (let rank = 0; rank < sortable.length; rank += 1) {
        const entry = sortable[rank];
        const targetSlot = slotIndices[rank];
        if (entry && targetSlot !== undefined) {
            setElementOrder(entry.card, String(targetSlot));
        }
    }
};

const syncSearchViewCounts = (): void => {
    if (syncing || !isFeatureActive() || typeof document.querySelectorAll !== "function") {
        return;
    }

    const searchRoots = document.querySelectorAll(SEARCH_ROOT_SELECTOR);
    if (searchRoots.length === 0) {
        return;
    }

    syncing = true;

    try {
        const filtering = isFilterActive();
        for (const searchRoot of searchRoots) {
            for (const card of searchRoot.querySelectorAll(SEARCH_CARD_SELECTOR)) {
                if (
                    !filtering ||
                    hasExcludedAncestor(card, searchRoot) ||
                    !isWatchableSearchVideoCard(card)
                ) {
                    setCardViewsHidden(card, false);
                    continue;
                }

                const views = extractCardViewCount(card);
                if (views === null) {
                    setCardViewsHidden(card, false);
                    continue;
                }

                const withinBounds = isViewCountWithinBounds(views, activeMinViews, activeMaxViews);
                setCardViewsHidden(card, !withinBounds);
            }

            if (activeSortByViews) {
                for (const sectionContents of searchRoot.querySelectorAll(
                    SEARCH_SECTION_CONTENTS_SELECTOR,
                )) {
                    sortSearchSection(sectionContents, searchRoot);
                }
            } else {
                clearAllSortState(searchRoot);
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
    scheduledRafId = null;
    if (!isFeatureActive()) {
        return;
    }

    syncSearchViewCounts();
};

const cancelScheduledSync = (): void => {
    if (scheduledRafId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(scheduledRafId);
    }
    scheduledRafId = null;
    syncScheduled = false;
};

const scheduleSync = (): void => {
    if (syncScheduled || syncing || !isFeatureActive()) {
        return;
    }

    syncScheduled = true;
    if (typeof requestAnimationFrame === "function") {
        scheduledRafId = requestAnimationFrame(runScheduledSync);
        return;
    }

    queueMicrotask(runScheduledSync);
};

const canListenForNavigation = (): boolean =>
    typeof window !== "undefined" &&
    typeof window.addEventListener === "function" &&
    typeof window.removeEventListener === "function";

const startObserving = (): void => {
    if (!observer && typeof MutationObserver === "function" && document.documentElement) {
        observer = new MutationObserver(() => {
            if (syncing || !isFeatureActive()) {
                return;
            }
            scheduleSync();
        });
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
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
    !isFeatureActive() && styleElement === null && observer === null && !listeningForNavigation;

const disableSearchViewCount = (): void => {
    if (isIdle()) {
        return;
    }

    activeMinViews = DEFAULT_VIEW_COUNT;
    activeMaxViews = DEFAULT_VIEW_COUNT;
    activeSortByViews = false;
    cancelScheduledSync();
    stopObserving();
    removeViewCountStyles();

    syncing = true;
    try {
        clearAllViewsAttributes();
        clearAllSortState();
    } finally {
        syncing = false;
    }
};

export const initSearchViewCount = (
    minViews: number,
    maxViews: number,
    sortByViewsEnabled: boolean,
): void => {
    const normalizedMin = parseViewCountInput(minViews);
    const normalizedMax = parseViewCountInput(maxViews);
    const sortEnabled = Boolean(sortByViewsEnabled);

    if (
        normalizedMin === DEFAULT_VIEW_COUNT &&
        normalizedMax === DEFAULT_VIEW_COUNT &&
        !sortEnabled
    ) {
        disableSearchViewCount();
        return;
    }

    activeMinViews = normalizedMin;
    activeMaxViews = normalizedMax;
    activeSortByViews = sortEnabled;
    applyViewCountStyles();
    startObserving();
    syncSearchViewCounts();
};
