export const SIDEBAR_MORE_HIDDEN_ATTR = "data-veloxtube-sidebar-more-hidden" as const;

const MORE_DESTINATION_LINKS = [
    'a[href="/gaming"]',
    'a[href^="/podcasts"]',
    'a[href^="/feed/podcasts"]',
    'a[href^="/feed/trending"]',
    'a[href^="/feed/explore"]',
    'a[href="/playables"]',
    'a[href^="/feed/storefront"]',
    'a[href^="/paid_memberships"]',
    'a[href="/memberships"]',
    'a[href="/premium"]',
    'a[href^="/premium?"]',
    'a[href^="https://music.youtube.com"]',
    'a[href^="https://www.youtubekids.com"]',
    'a[href^="https://tv.youtube.com"]',
    'a[href^="https://studio.youtube.com"]',
].join(", ");

const MORE_EXACT_TITLES = [
    '[title="More" i]',
    '[aria-label="More" i]',
    '[title="Ещё" i]',
    '[aria-label="Ещё" i]',
    '[title="Daha fazla" i]',
    '[aria-label="Daha fazla" i]',
    '[title="Mehr" i]',
    '[aria-label="Mehr" i]',
    '[title="Plus" i]',
    '[aria-label="Plus" i]',
    '[title="Több" i]',
    '[aria-label="Több" i]',
].join(", ");

const CORE_GUIDE_EXCLUSIONS = [
    'a[href="/"]',
    'a[href^="/shorts"]',
    'a[href^="/feed/you"]',
    'a[href^="/feed/library"]',
    'a[href^="/feed/history"]',
    'a[href^="/feed/subscriptions"]',
    'a[href^="/feed/channels"]',
    'a[href^="/@"]',
    'a[href^="/channel/"]',
].join(", ");

const MORE_TITLE_TEXTS = new Set([
    "more",
    "ещё",
    "еще",
    "daha fazla",
    "mehr",
    "plus",
    "több",
    "más",
]);

const SIDEBAR_MORE_CSS = `
    ytd-guide-renderer ytd-guide-collapsible-section-entry-renderer:not(:has(${CORE_GUIDE_EXCLUSIONS})):has(${MORE_DESTINATION_LINKS}, #header-entry:is(${MORE_EXACT_TITLES}), #header-entry :is(${MORE_EXACT_TITLES})),
    ytd-guide-renderer ytd-guide-collapsible-entry-renderer:not(ytd-guide-collapsible-section-entry-renderer:has(${CORE_GUIDE_EXCLUSIONS}) *):not(:has(${CORE_GUIDE_EXCLUSIONS})):has(${MORE_DESTINATION_LINKS}, #expander-item:is(${MORE_EXACT_TITLES}), #expander-item :is(${MORE_EXACT_TITLES})),
    ytd-guide-renderer #sections > ytd-guide-section-renderer:not(:has(${CORE_GUIDE_EXCLUSIONS}, a[href^="/account"], a[href^="/reporthistory"])):has(${MORE_DESTINATION_LINKS}),
    ytd-guide-renderer [${SIDEBAR_MORE_HIDDEN_ATTR}] {
        display: none !important;
    }
`;

const NAVIGATION_FINISH_EVENT = "yt-navigate-finish";

let styleElement: HTMLStyleElement | null = null;
let observer: MutationObserver | null = null;
let listeningForNavigation = false;
let syncScheduled = false;
let syncing = false;
let enabledState = false;

const normalizeText = (value: string | null | undefined): string =>
    (value ?? "").trim().toLowerCase();

const isInsideProtectedSection = (element: Element): boolean => {
    if (element.closest("ytd-guide-subscriptions-section-renderer") !== null) {
        return true;
    }
    const collapsible = element.closest("ytd-guide-collapsible-section-entry-renderer");
    return (
        collapsible !== null &&
        collapsible !== element &&
        collapsible.querySelector(CORE_GUIDE_EXCLUSIONS) !== null
    );
};

const hasMoreTitle = (element: Element, headerSelector: string): boolean => {
    const headerNodes = element.querySelectorAll(headerSelector);
    for (const node of headerNodes) {
        if (MORE_TITLE_TEXTS.has(normalizeText(node.textContent))) {
            return true;
        }
        if (MORE_TITLE_TEXTS.has(normalizeText(node.getAttribute("title")))) {
            return true;
        }
        if (MORE_TITLE_TEXTS.has(normalizeText(node.getAttribute("aria-label")))) {
            return true;
        }
    }
    return false;
};

const markHidden = (element: Element): void => {
    if (!element.hasAttribute(SIDEBAR_MORE_HIDDEN_ATTR)) {
        element.setAttribute(SIDEBAR_MORE_HIDDEN_ATTR, "");
    }
};

const clearHiddenAttributes = (): void => {
    if (typeof document.querySelectorAll !== "function") {
        return;
    }
    for (const element of document.querySelectorAll(`[${SIDEBAR_MORE_HIDDEN_ATTR}]`)) {
        element.removeAttribute(SIDEBAR_MORE_HIDDEN_ATTR);
    }
};

const applyStyles = (): void => {
    if (styleElement?.isConnected) {
        return;
    }
    const root = document.head ?? document.documentElement;
    if (!root) {
        return;
    }
    styleElement = document.createElement("style");
    styleElement.textContent = SIDEBAR_MORE_CSS;
    root.append(styleElement);
};

const removeStyles = (): void => {
    styleElement?.remove();
    styleElement = null;
};

const syncSidebarMore = (): void => {
    if (syncing || !enabledState || typeof document.querySelector !== "function") {
        return;
    }

    const guide = document.querySelector("ytd-guide-renderer");
    if (!guide) {
        return;
    }

    syncing = true;
    try {
        for (const collapsibleSection of guide.querySelectorAll(
            "ytd-guide-collapsible-section-entry-renderer",
        )) {
            if (collapsibleSection.querySelector(CORE_GUIDE_EXCLUSIONS) !== null) {
                continue;
            }
            if (
                collapsibleSection.querySelector(MORE_DESTINATION_LINKS) !== null ||
                hasMoreTitle(
                    collapsibleSection,
                    "#header-entry yt-formatted-string.title, #header-entry [title], #header-entry [aria-label]",
                )
            ) {
                markHidden(collapsibleSection);
            }
        }

        for (const collapsibleEntry of guide.querySelectorAll(
            "ytd-guide-collapsible-entry-renderer",
        )) {
            if (
                isInsideProtectedSection(collapsibleEntry) ||
                collapsibleEntry.querySelector(CORE_GUIDE_EXCLUSIONS) !== null
            ) {
                continue;
            }
            if (
                collapsibleEntry.querySelector(MORE_DESTINATION_LINKS) !== null ||
                hasMoreTitle(
                    collapsibleEntry,
                    "#expander-item yt-formatted-string.title, #expander-item [title], #expander-item [aria-label]",
                )
            ) {
                markHidden(collapsibleEntry);
            }
        }

        for (const section of guide.querySelectorAll("#sections > ytd-guide-section-renderer")) {
            if (
                section.querySelector(
                    `${CORE_GUIDE_EXCLUSIONS}, a[href^="/account"], a[href^="/reporthistory"]`,
                ) !== null
            ) {
                continue;
            }
            if (section.querySelector(MORE_DESTINATION_LINKS) !== null) {
                markHidden(section);
            }
        }

        for (const entry of guide.querySelectorAll(
            "ytd-guide-entry-renderer:not(#expander-item):not(#collapser-item)",
        )) {
            if (
                isInsideProtectedSection(entry) ||
                entry.querySelector(CORE_GUIDE_EXCLUSIONS) !== null
            ) {
                continue;
            }
            const matchesTitle = hasMoreTitle(
                entry,
                "yt-formatted-string.title, a[title], [aria-label], [title]",
            );
            if (!matchesTitle && entry.querySelector(MORE_DESTINATION_LINKS) === null) {
                continue;
            }
            markHidden(entry);
            const next = entry.nextElementSibling;
            if (
                next !== null &&
                next.querySelector(CORE_GUIDE_EXCLUSIONS) === null &&
                (next.id === "expandable-items" ||
                    next.matches("ytd-guide-collapsible-entry-renderer") ||
                    next.querySelector(MORE_DESTINATION_LINKS) !== null)
            ) {
                markHidden(next);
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
    if (!enabledState) {
        return;
    }
    syncSidebarMore();
};

const scheduleSync = (): void => {
    if (syncScheduled || syncing || !enabledState) {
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
            if (syncing || !enabledState) {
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

export const initSidebarMore = (enabled: boolean): void => {
    if (!enabled) {
        enabledState = false;
        syncScheduled = false;
        stopObserving();
        removeStyles();
        syncing = true;
        try {
            clearHiddenAttributes();
        } finally {
            syncing = false;
        }
        return;
    }

    enabledState = true;
    applyStyles();
    startObserving();
    syncSidebarMore();
};
