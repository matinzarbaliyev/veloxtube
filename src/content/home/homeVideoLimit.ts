import { HOME_DURATION_HIDDEN_ATTR, HOME_FILTER_SYNC_EVENT } from "./homeVideoDuration";

export const HOME_VIDEO_LIMIT_KEY = "homeVideoLimit" as const;
export const DEFAULT_HOME_VIDEO_LIMIT = 0;
export const MAX_HOME_VIDEO_LIMIT = 999;

const HOME_GRID_SELECTOR = 'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer';
const SYNCED_ATTR = "data-veloxtube-limit-synced";
const REACHED_ATTR = "data-veloxtube-limit-reached";
const HIDDEN_ATTR = "data-veloxtube-limit-hidden";
const TRAILING_SECTION_ATTR = "data-veloxtube-limit-trailing-section";
const UNSYNCED_GRID_SELECTOR = `${HOME_GRID_SELECTOR}:not([${SYNCED_ATTR}])`;
const UNSYNCED_VIDEO_CANDIDATE =
    "ytd-rich-item-renderer:not([is-ad]):not([ad-impression]):not([is-sponsored]):not([is-slim-media])";

const WATCH_LINK_SELECTOR = 'a[href*="/watch"]';
const SHORTS_DESCENDANT_SELECTOR = 'ytm-shorts-lockup-view-model, a[href^="/shorts/"]';
const AD_DESCENDANT_SELECTOR = [
    "ytd-ad-slot-renderer",
    "ytd-in-feed-ad-layout-renderer",
    "ytd-display-ad-renderer",
    "ytd-promoted-sparkles-web-renderer",
    "ytd-promoted-video-renderer",
    "feed-ad-metadata-view-model",
    "ad-badge-view-model",
    "badge-shape.ytBadgeShapeAd",
    "badge-shape.yt-badge-shape--ad",
].join(", ");

const LIMIT_ATTRIBUTES = [SYNCED_ATTR, REACHED_ATTR, HIDDEN_ATTR, TRAILING_SECTION_ATTR] as const;

const CONTINUATION_SELECTOR = "ytd-continuation-item-renderer";
const CONTINUATION_PLACEHOLDER_TEXT = "veloxtube-home-continuation";
const NAVIGATION_FINISH_EVENT = "yt-navigate-finish";
const DOCUMENT_POSITION_FOLLOWING = 4;

interface ParkedContinuation {
    readonly placeholder: Comment;
    readonly element: Element;
}

let styleElement: HTMLStyleElement | null = null;
let appliedStyleLimit = DEFAULT_HOME_VIDEO_LIMIT;
let activeLimit = DEFAULT_HOME_VIDEO_LIMIT;
let observer: MutationObserver | null = null;
let listeningForNavigation = false;
let syncScheduled = false;
let syncing = false;
const parkedContinuations: ParkedContinuation[] = [];

export const normalizeHomeVideoLimit = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value)
              : DEFAULT_HOME_VIDEO_LIMIT;

    if (!Number.isFinite(parsed)) {
        return DEFAULT_HOME_VIDEO_LIMIT;
    }

    const wholeLimit = Math.floor(parsed);
    if (wholeLimit <= DEFAULT_HOME_VIDEO_LIMIT) {
        return DEFAULT_HOME_VIDEO_LIMIT;
    }

    return Math.min(MAX_HOME_VIDEO_LIMIT, wholeLimit);
};

export const buildHomeVideoLimitCss = (limit: number): string => `
    ${UNSYNCED_GRID_SELECTOR} > #contents > ytd-rich-item-renderer:nth-child(n + ${limit + 1} of ${UNSYNCED_VIDEO_CANDIDATE}),
    ${UNSYNCED_GRID_SELECTOR} > #contents > ytd-rich-item-renderer:nth-child(${limit} of ${UNSYNCED_VIDEO_CANDIDATE}) ~ :is(${CONTINUATION_SELECTOR}, ytd-rich-section-renderer),
    ${UNSYNCED_GRID_SELECTOR}:has(> #contents > ytd-rich-item-renderer:nth-child(${limit} of ${UNSYNCED_VIDEO_CANDIDATE})) ${CONTINUATION_SELECTOR},
    ${HOME_GRID_SELECTOR} [${HIDDEN_ATTR}],
    ${HOME_GRID_SELECTOR} ytd-rich-grid-row:not(:has(ytd-rich-item-renderer:not([${HIDDEN_ATTR}]))),
    ${HOME_GRID_SELECTOR}[${REACHED_ATTR}] :is(${CONTINUATION_SELECTOR}, [${TRAILING_SECTION_ATTR}]) {
        display: none !important;
    }
`;

const isShortCard = (item: Element): boolean =>
    item.hasAttribute("is-slim-media") || item.querySelector(SHORTS_DESCENDANT_SELECTOR) !== null;

const isAdCard = (item: Element): boolean =>
    item.hasAttribute("is-ad") ||
    item.hasAttribute("ad-impression") ||
    item.hasAttribute("is-sponsored") ||
    item.querySelector(AD_DESCENDANT_SELECTOR) !== null;

const isHiddenByOtherRule = (item: Element): boolean => {
    if (item.hasAttribute("hidden") || item.hasAttribute(HOME_DURATION_HIDDEN_ATTR)) {
        return true;
    }

    if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
        return false;
    }

    return window.getComputedStyle(item).display === "none";
};

export const isCountableHomeVideoCard = (item: Element): boolean => {
    if (item.querySelector(WATCH_LINK_SELECTOR) === null) {
        return false;
    }

    if (isShortCard(item) || isAdCard(item)) {
        return false;
    }

    return !isHiddenByOtherRule(item);
};

const applyLimitStyles = (limit: number): void => {
    if (styleElement?.isConnected) {
        if (appliedStyleLimit !== limit) {
            styleElement.textContent = buildHomeVideoLimitCss(limit);
            appliedStyleLimit = limit;
        }
        return;
    }

    const root = document.head ?? document.documentElement;
    if (!root) {
        return;
    }

    styleElement = document.createElement("style");
    styleElement.textContent = buildHomeVideoLimitCss(limit);
    appliedStyleLimit = limit;
    root.append(styleElement);
};

const removeLimitStyles = (): void => {
    styleElement?.remove();
    styleElement = null;
    appliedStyleLimit = DEFAULT_HOME_VIDEO_LIMIT;
};

const isFollowingInDocument = (reference: Element, candidate: Element): boolean => {
    if (typeof reference.compareDocumentPosition !== "function") {
        return false;
    }

    return (reference.compareDocumentPosition(candidate) & DOCUMENT_POSITION_FOLLOWING) !== 0;
};

const clearTrailingSections = (grid: Element): void => {
    for (const section of grid.querySelectorAll(`[${TRAILING_SECTION_ATTR}]`)) {
        section.removeAttribute(TRAILING_SECTION_ATTR);
    }
};

const markTrailingSections = (grid: Element, nthCard: Element | null): void => {
    if (!nthCard) {
        return;
    }

    for (const section of grid.querySelectorAll("ytd-rich-section-renderer")) {
        if (isFollowingInDocument(nthCard, section)) {
            section.setAttribute(TRAILING_SECTION_ATTR, "");
        }
    }
};

const pruneDisconnectedContinuations = (): void => {
    let writeIndex = 0;
    for (const entry of parkedContinuations) {
        if (entry.placeholder.isConnected) {
            parkedContinuations[writeIndex] = entry;
            writeIndex += 1;
        }
    }
    parkedContinuations.length = writeIndex;
};

const parkContinuations = (grid: Element): void => {
    pruneDisconnectedContinuations();

    if (typeof document.createComment !== "function") {
        return;
    }

    for (const continuation of grid.querySelectorAll(CONTINUATION_SELECTOR)) {
        const placeholder = document.createComment(CONTINUATION_PLACEHOLDER_TEXT);
        continuation.replaceWith(placeholder);
        parkedContinuations.push({ placeholder, element: continuation });
    }
};

const restoreContinuations = (): void => {
    for (const { placeholder, element } of parkedContinuations) {
        if (placeholder.isConnected) {
            placeholder.replaceWith(element);
        }
    }
    parkedContinuations.length = 0;
};

const clearAllLimitAttributes = (): void => {
    if (typeof document.querySelectorAll !== "function") {
        return;
    }

    for (const attribute of LIMIT_ATTRIBUTES) {
        for (const element of document.querySelectorAll(`[${attribute}]`)) {
            element.removeAttribute(attribute);
        }
    }
};

const syncHomeGrid = (): void => {
    if (
        syncing ||
        activeLimit <= DEFAULT_HOME_VIDEO_LIMIT ||
        typeof document.querySelector !== "function"
    ) {
        return;
    }

    const grid = document.querySelector(HOME_GRID_SELECTOR);
    if (!grid) {
        return;
    }

    syncing = true;
    try {
        clearTrailingSections(grid);
        grid.setAttribute(SYNCED_ATTR, "");

        let visibleCount = 0;
        let nthCard: Element | null = null;

        for (const item of grid.querySelectorAll("#contents ytd-rich-item-renderer")) {
            if (visibleCount >= activeLimit) {
                if (!item.hasAttribute(HIDDEN_ATTR)) {
                    item.setAttribute(HIDDEN_ATTR, "");
                }
                continue;
            }

            if (item.hasAttribute(HIDDEN_ATTR)) {
                item.removeAttribute(HIDDEN_ATTR);
            }

            if (!isCountableHomeVideoCard(item)) {
                continue;
            }

            visibleCount += 1;
            if (visibleCount === activeLimit) {
                nthCard = item;
            }
        }

        markTrailingSections(grid, nthCard);

        if (visibleCount >= activeLimit) {
            grid.setAttribute(REACHED_ATTR, "");
            parkContinuations(grid);
        } else {
            grid.removeAttribute(REACHED_ATTR);
            restoreContinuations();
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
    if (activeLimit <= DEFAULT_HOME_VIDEO_LIMIT) {
        return;
    }

    syncHomeGrid();
};

const scheduleSync = (): void => {
    if (syncScheduled || syncing || activeLimit <= DEFAULT_HOME_VIDEO_LIMIT) {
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
            if (syncing || activeLimit <= DEFAULT_HOME_VIDEO_LIMIT) {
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
        window.addEventListener(HOME_FILTER_SYNC_EVENT, scheduleSync);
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
        window.removeEventListener(HOME_FILTER_SYNC_EVENT, scheduleSync);
        listeningForNavigation = false;
    }
};

const isIdle = (): boolean =>
    activeLimit === DEFAULT_HOME_VIDEO_LIMIT &&
    styleElement === null &&
    observer === null &&
    !listeningForNavigation &&
    parkedContinuations.length === 0;

const disableHomeVideoLimit = (): void => {
    if (isIdle()) {
        return;
    }

    activeLimit = DEFAULT_HOME_VIDEO_LIMIT;
    syncScheduled = false;
    stopObserving();
    removeLimitStyles();

    syncing = true;
    try {
        clearAllLimitAttributes();
        restoreContinuations();
    } finally {
        syncing = false;
    }
};

export const initHomeVideoLimit = (limit: number): void => {
    const normalizedLimit = normalizeHomeVideoLimit(limit);
    if (normalizedLimit === DEFAULT_HOME_VIDEO_LIMIT) {
        disableHomeVideoLimit();
        return;
    }

    activeLimit = normalizedLimit;
    applyLimitStyles(normalizedLimit);
    startObserving();
    syncHomeGrid();
};
