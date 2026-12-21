import {
    DEFAULT_VIDEO_DURATION_MINUTES,
    MAX_VIDEO_DURATION_MINUTES,
    extractCardDurationSeconds,
    hasNonDurationBadge,
    isDurationWithinBounds,
    normalizeVideoDurationMinutes,
    parseVideoDurationSeconds,
} from "../shared/videoDuration";

export { extractCardDurationSeconds, isDurationWithinBounds, parseVideoDurationSeconds };

export const HOME_MIN_DURATION_KEY = "homeMinDuration" as const;
export const HOME_MAX_DURATION_KEY = "homeMaxDuration" as const;
export const DEFAULT_HOME_VIDEO_DURATION = DEFAULT_VIDEO_DURATION_MINUTES;
export const DEFAULT_HOME_MIN_DURATION = 12;
export const MAX_HOME_VIDEO_DURATION = MAX_VIDEO_DURATION_MINUTES;
export const HOME_DURATION_HIDDEN_ATTR = "data-veloxtube-duration-hidden" as const;
export const HOME_FILTER_SYNC_EVENT = "veloxtube:home-filter-sync" as const;
export const normalizeHomeVideoDuration = normalizeVideoDurationMinutes;

const HOME_GRID_SELECTOR = 'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer';
const HOME_CARD_SELECTOR = "#contents ytd-rich-item-renderer";
const WATCH_LINK_SELECTOR = 'a[href*="/watch"]';
const MIX_LINK_SELECTOR = 'a[href*="start_radio=1"]';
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

const NAVIGATION_FINISH_EVENT = "yt-navigate-finish";

let styleElement: HTMLStyleElement | null = null;
let activeMinDuration = DEFAULT_HOME_VIDEO_DURATION;
let activeMaxDuration = DEFAULT_HOME_VIDEO_DURATION;
let observer: MutationObserver | null = null;
let listeningForNavigation = false;
let syncScheduled = false;
let syncing = false;

const buildHomeVideoDurationCss = (): string => `
    ${HOME_GRID_SELECTOR} [${HOME_DURATION_HIDDEN_ATTR}],
    ${HOME_GRID_SELECTOR} ytd-rich-grid-row:not(:has(ytd-rich-item-renderer:not([${HOME_DURATION_HIDDEN_ATTR}]))) {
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

const isWatchableHomeVideoCard = (item: Element): boolean => {
    if (item.querySelector(WATCH_LINK_SELECTOR) === null) {
        return false;
    }

    if (item.querySelector(MIX_LINK_SELECTOR) !== null) {
        return false;
    }

    return !isShortCard(item) && !isAdCard(item);
};

const setCardDurationHidden = (card: Element, shouldHide: boolean): boolean => {
    const isHidden = card.hasAttribute(HOME_DURATION_HIDDEN_ATTR);
    if (shouldHide === isHidden) {
        return false;
    }

    if (shouldHide) {
        card.setAttribute(HOME_DURATION_HIDDEN_ATTR, "");
    } else {
        card.removeAttribute(HOME_DURATION_HIDDEN_ATTR);
    }

    return true;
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
    styleElement.textContent = buildHomeVideoDurationCss();
    root.append(styleElement);
};

const removeDurationStyles = (): void => {
    styleElement?.remove();
    styleElement = null;
};

const clearAllDurationAttributes = (): boolean => {
    if (typeof document.querySelectorAll !== "function") {
        return false;
    }

    let changed = false;
    for (const element of document.querySelectorAll(`[${HOME_DURATION_HIDDEN_ATTR}]`)) {
        element.removeAttribute(HOME_DURATION_HIDDEN_ATTR);
        changed = true;
    }

    return changed;
};

const dispatchFilterSyncEvent = (): void => {
    if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") {
        return;
    }

    const event =
        typeof CustomEvent === "function"
            ? new CustomEvent(HOME_FILTER_SYNC_EVENT)
            : ({ type: HOME_FILTER_SYNC_EVENT } as Event);

    window.dispatchEvent(event);
};

const isFilterActive = (): boolean =>
    activeMinDuration > DEFAULT_HOME_VIDEO_DURATION ||
    activeMaxDuration > DEFAULT_HOME_VIDEO_DURATION;

const syncHomeDurations = (): void => {
    if (syncing || !isFilterActive() || typeof document.querySelector !== "function") {
        return;
    }

    const grid = document.querySelector(HOME_GRID_SELECTOR);
    if (!grid) {
        return;
    }

    syncing = true;
    let changed = false;

    try {
        for (const card of grid.querySelectorAll(HOME_CARD_SELECTOR)) {
            if (!isWatchableHomeVideoCard(card)) {
                if (setCardDurationHidden(card, false)) {
                    changed = true;
                }
                continue;
            }

            const durationSeconds = extractCardDurationSeconds(card);
            if (durationSeconds !== null) {
                const withinBounds = isDurationWithinBounds(
                    durationSeconds,
                    activeMinDuration,
                    activeMaxDuration,
                );
                if (setCardDurationHidden(card, !withinBounds)) {
                    changed = true;
                }
                continue;
            }

            const shouldHide = hasNonDurationBadge(card);
            if (setCardDurationHidden(card, shouldHide)) {
                changed = true;
            }
        }
    } finally {
        if (typeof observer?.takeRecords === "function") {
            observer.takeRecords();
        }
        syncing = false;
    }

    if (changed) {
        dispatchFilterSyncEvent();
    }
};

const runScheduledSync = (): void => {
    syncScheduled = false;
    if (!isFilterActive()) {
        return;
    }

    syncHomeDurations();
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

const disableHomeVideoDuration = (): void => {
    if (isIdle()) {
        return;
    }

    const wasActive = isFilterActive();
    activeMinDuration = DEFAULT_HOME_VIDEO_DURATION;
    activeMaxDuration = DEFAULT_HOME_VIDEO_DURATION;
    syncScheduled = false;
    stopObserving();
    removeDurationStyles();

    let cleared = false;
    syncing = true;
    try {
        cleared = clearAllDurationAttributes();
    } finally {
        syncing = false;
    }

    if (wasActive || cleared) {
        dispatchFilterSyncEvent();
    }
};

export const initHomeVideoDuration = (minMinutes: number, maxMinutes: number): void => {
    const normalizedMin = normalizeHomeVideoDuration(minMinutes);
    const normalizedMax = normalizeHomeVideoDuration(maxMinutes);

    if (
        normalizedMin === DEFAULT_HOME_VIDEO_DURATION &&
        normalizedMax === DEFAULT_HOME_VIDEO_DURATION
    ) {
        disableHomeVideoDuration();
        return;
    }

    activeMinDuration = normalizedMin;
    activeMaxDuration = normalizedMax;
    applyDurationStyles();
    startObserving();
    syncHomeDurations();
};
