import {
    DEFAULT_VIEW_COUNT,
    MAX_VIEW_COUNT,
    extractCardViewCount,
    formatViewCountCompact,
    isViewCountWithinBounds,
    parseViewCountInput,
    parseYouTubeViewCountText,
} from "../shared/viewCount";
import { HOME_FILTER_SYNC_EVENT } from "./homeVideoDuration";

export {
    DEFAULT_VIEW_COUNT,
    MAX_VIEW_COUNT,
    extractCardViewCount,
    formatViewCountCompact,
    isViewCountWithinBounds,
    parseViewCountInput,
    parseYouTubeViewCountText,
};

export const HOME_MIN_VIEWS_KEY = "homeMinViews" as const;
export const HOME_MAX_VIEWS_KEY = "homeMaxViews" as const;
export const HOME_SORT_BY_VIEWS_KEY = "homeSortByViewsEnabled" as const;
export const HOME_VIEWS_HIDDEN_ATTR = "data-veloxtube-views-hidden" as const;

const HOME_VIEWS_SORTED_ATTR = "data-veloxtube-views-sorted" as const;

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
let activeMinViews = DEFAULT_VIEW_COUNT;
let activeMaxViews = DEFAULT_VIEW_COUNT;
let activeSortByViews = false;
let observer: MutationObserver | null = null;
let listeningForNavigation = false;
let syncScheduled = false;
let scheduledRafId: number | null = null;
let syncing = false;

const buildHomeViewCountCss = (): string => `
    ${HOME_GRID_SELECTOR} [${HOME_VIEWS_HIDDEN_ATTR}],
    ${HOME_GRID_SELECTOR} ytd-rich-grid-row:not(:has(ytd-rich-item-renderer:not([${HOME_VIEWS_HIDDEN_ATTR}]))) {
        display: none !important;
    }
    ${HOME_GRID_SELECTOR}[${HOME_VIEWS_SORTED_ATTR}] > #contents:has(> ytd-rich-grid-row) {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: wrap !important;
    }
    ${HOME_GRID_SELECTOR}[${HOME_VIEWS_SORTED_ATTR}] > #contents > ytd-rich-grid-row,
    ${HOME_GRID_SELECTOR}[${HOME_VIEWS_SORTED_ATTR}] > #contents > ytd-rich-grid-row > #contents {
        display: contents !important;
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

const setCardViewsHidden = (card: Element, shouldHide: boolean): boolean => {
    const isHidden = card.hasAttribute(HOME_VIEWS_HIDDEN_ATTR);
    if (shouldHide === isHidden) {
        return false;
    }

    if (shouldHide) {
        card.setAttribute(HOME_VIEWS_HIDDEN_ATTR, "");
    } else {
        card.removeAttribute(HOME_VIEWS_HIDDEN_ATTR);
    }

    return true;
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

const getDirectChildById = (parent: Element, id: string): Element | null => {
    for (const child of Array.from(parent.children)) {
        if (child.getAttribute("id") === id) {
            return child;
        }
    }
    return null;
};

const getHomeGridEntries = (grid: Element): Element[] => {
    const gridContents = getDirectChildById(grid, "contents");
    if (!gridContents) {
        return [];
    }

    const entries: Element[] = [];
    for (const child of Array.from(gridContents.children)) {
        if (child.tagName.toLowerCase() === "ytd-rich-grid-row") {
            const rowContents = getDirectChildById(child, "contents") ?? child;
            for (const rowChild of Array.from(rowContents.children)) {
                entries.push(rowChild);
            }
            continue;
        }
        entries.push(child);
    }

    return entries;
};

const clearAllOrderStyles = (root: ParentNode = document): void => {
    if (typeof root.querySelectorAll !== "function") {
        return;
    }

    const grids: Element[] = [];
    for (const grid of root.querySelectorAll(`[${HOME_VIEWS_SORTED_ATTR}]`)) {
        grids.push(grid);
    }

    if (
        typeof Element === "function" &&
        root instanceof Element &&
        root.hasAttribute(HOME_VIEWS_SORTED_ATTR)
    ) {
        grids.push(root);
    }

    for (const grid of grids) {
        grid.removeAttribute(HOME_VIEWS_SORTED_ATTR);
        for (const entry of getHomeGridEntries(grid)) {
            setElementOrder(entry, "");
        }
    }

    for (const card of root.querySelectorAll(HOME_CARD_SELECTOR)) {
        setElementOrder(card, "");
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
    styleElement.textContent = buildHomeViewCountCss();
    root.append(styleElement);
};

const removeViewCountStyles = (): void => {
    styleElement?.remove();
    styleElement = null;
};

const clearAllViewsAttributes = (): boolean => {
    if (typeof document.querySelectorAll !== "function") {
        return false;
    }

    let changed = false;
    for (const element of document.querySelectorAll(`[${HOME_VIEWS_HIDDEN_ATTR}]`)) {
        element.removeAttribute(HOME_VIEWS_HIDDEN_ATTR);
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
    activeMinViews > DEFAULT_VIEW_COUNT || activeMaxViews > DEFAULT_VIEW_COUNT;

const isFeatureActive = (): boolean => isFilterActive() || activeSortByViews;

const sortHomeGridCards = (grid: Element): void => {
    const entries = getHomeGridEntries(grid);
    if (entries.length === 0) {
        return;
    }

    if (!grid.hasAttribute(HOME_VIEWS_SORTED_ATTR)) {
        grid.setAttribute(HOME_VIEWS_SORTED_ATTR, "");
    }

    const sortable: Array<{
        readonly card: Element;
        readonly views: number;
        readonly index: number;
    }> = [];
    const slotIndices: number[] = [];

    for (let index = 0; index < entries.length; index += 1) {
        const entry = entries[index];
        if (!entry) {
            continue;
        }

        const isCard = entry.tagName.toLowerCase() === "ytd-rich-item-renderer";
        if (
            !isCard ||
            entry.hasAttribute(HOME_VIEWS_HIDDEN_ATTR) ||
            !isWatchableHomeVideoCard(entry)
        ) {
            setElementOrder(entry, String(index));
            continue;
        }

        const views = extractCardViewCount(entry) ?? -1;
        sortable.push({ card: entry, views, index });
        slotIndices.push(index);
    }

    sortable.sort((a, b) => b.views - a.views || a.index - b.index);

    for (let rank = 0; rank < sortable.length; rank += 1) {
        const item = sortable[rank];
        const targetSlot = slotIndices[rank];
        if (item && targetSlot !== undefined) {
            setElementOrder(item.card, String(targetSlot));
        }
    }
};

const syncHomeViewCounts = (): void => {
    if (syncing || !isFeatureActive() || typeof document.querySelector !== "function") {
        return;
    }

    const grid = document.querySelector(HOME_GRID_SELECTOR);
    if (!grid) {
        return;
    }

    syncing = true;
    let changed = false;

    try {
        const filtering = isFilterActive();
        for (const entry of getHomeGridEntries(grid)) {
            if (entry.tagName.toLowerCase() !== "ytd-rich-item-renderer") {
                continue;
            }

            if (!filtering || !isWatchableHomeVideoCard(entry)) {
                if (setCardViewsHidden(entry, false)) {
                    changed = true;
                }
                continue;
            }

            const views = extractCardViewCount(entry);
            if (views === null) {
                if (setCardViewsHidden(entry, false)) {
                    changed = true;
                }
                continue;
            }

            const withinBounds = isViewCountWithinBounds(views, activeMinViews, activeMaxViews);
            if (setCardViewsHidden(entry, !withinBounds)) {
                changed = true;
            }
        }

        if (activeSortByViews) {
            sortHomeGridCards(grid);
        } else {
            clearAllOrderStyles(grid);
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
    scheduledRafId = null;
    if (!isFeatureActive()) {
        return;
    }

    syncHomeViewCounts();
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

const disableHomeViewCount = (): void => {
    if (isIdle()) {
        return;
    }

    const wasFilterActive = isFilterActive();
    activeMinViews = DEFAULT_VIEW_COUNT;
    activeMaxViews = DEFAULT_VIEW_COUNT;
    activeSortByViews = false;
    cancelScheduledSync();
    stopObserving();
    removeViewCountStyles();

    let cleared = false;
    syncing = true;
    try {
        cleared = clearAllViewsAttributes();
        clearAllOrderStyles();
    } finally {
        syncing = false;
    }

    if (wasFilterActive || cleared) {
        dispatchFilterSyncEvent();
    }
};

export const initHomeViewCount = (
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
        disableHomeViewCount();
        return;
    }

    activeMinViews = normalizedMin;
    activeMaxViews = normalizedMax;
    activeSortByViews = sortEnabled;

    if (isFeatureActive()) {
        applyViewCountStyles();
    } else {
        removeViewCountStyles();
    }

    startObserving();
    syncHomeViewCounts();
};
