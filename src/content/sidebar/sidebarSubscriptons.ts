export const SIDEBAR_SUBSCRIPTIONS_HIDDEN_ATTR =
    "data-veloxtube-sidebar-subscriptions-hidden" as const;

const PROTECTED_GUIDE_LINKS = [
    'a[href="/"]',
    'a[href^="/shorts"]',
    'a[href^="/feed/you"]',
    'a[href^="/feed/library"]',
    'a[href^="/feed/history"]',
    'a[href^="/playlist?list=WL"]',
    'a[href^="/playlist?list=LL"]',
    'a[href^="/account"]',
    'a[href^="/reporthistory"]',
    'a[href="/premium"]',
    'a[href^="/premium?"]',
    'a[href="/gaming"]',
].join(", ");

const CORE_COLLAPSIBLE_EXCLUSIONS = [
    'a[href="/"]',
    'a[href^="/feed/you"]',
    'a[href^="/feed/library"]',
    'a[href^="/feed/history"]',
].join(", ");

const CHANNEL_PROFILE_LINKS = [
    'a[href^="/feed/channels"]',
    'a[href^="/@"]',
    'a[href^="/channel/"]',
    'a[href^="/c/"]',
    'a[href^="/user/"]',
].join(", ");

const SUBSCRIPTION_LINKS = `a[href^="/feed/subscriptions"], ${CHANNEL_PROFILE_LINKS}`;

const SUBSCRIPTIONS_TITLES = new Set([
    "subscriptions",
    "подписки",
    "abonelikler",
    "abos",
    "abonnements",
    "feliratkozások",
]);

const MORE_TITLES_SET = new Set([
    "more",
    "ещё",
    "еще",
    "daha fazla",
    "mehr",
    "plus",
    "több",
    "más",
]);

const MORE_TITLE_SELECTOR = [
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
    '[title="Más" i]',
    '[aria-label="Más" i]',
].join(", ");

const SIDEBAR_SUBSCRIPTIONS_MENU_CSS = `
    ytd-guide-renderer ytd-guide-subscriptions-section-renderer,
    ytd-guide-renderer ytd-guide-collapsible-section-entry-renderer:not(:has(${CORE_COLLAPSIBLE_EXCLUSIONS}, ${MORE_TITLE_SELECTOR})):has(${SUBSCRIPTION_LINKS}),
    ytd-guide-renderer ytd-guide-collapsible-entry-renderer:not(ytd-guide-collapsible-section-entry-renderer:has(${CORE_COLLAPSIBLE_EXCLUSIONS}, ${MORE_TITLE_SELECTOR}) *):not(:has(${CORE_COLLAPSIBLE_EXCLUSIONS}, ${MORE_TITLE_SELECTOR})):has(${SUBSCRIPTION_LINKS}),
    ytd-guide-renderer ytd-guide-section-renderer:not(:has(${PROTECTED_GUIDE_LINKS}, ${MORE_TITLE_SELECTOR}, ytd-guide-collapsible-section-entry-renderer, ytd-guide-collapsible-entry-renderer)):has(${SUBSCRIPTION_LINKS}),
    ytd-mini-guide-renderer ytd-mini-guide-entry-renderer:not(:has(${CORE_COLLAPSIBLE_EXCLUSIONS}, ${MORE_TITLE_SELECTOR})):has(${SUBSCRIPTION_LINKS}),
    ytd-guide-renderer [${SIDEBAR_SUBSCRIPTIONS_HIDDEN_ATTR}],
    ytd-mini-guide-renderer [${SIDEBAR_SUBSCRIPTIONS_HIDDEN_ATTR}] {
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

const hasSubscriptionsTitle = (container: Element): boolean => {
    const titleNodes = container.querySelectorAll(
        "#header-entry, #expander-item, #guide-section-title, yt-formatted-string, yt-core-attributed-string, span, [title], [aria-label]",
    );
    for (const node of titleNodes) {
        if (SUBSCRIPTIONS_TITLES.has(normalizeText(node.textContent))) {
            return true;
        }
        if (SUBSCRIPTIONS_TITLES.has(normalizeText(node.getAttribute("title")))) {
            return true;
        }
        if (SUBSCRIPTIONS_TITLES.has(normalizeText(node.getAttribute("aria-label")))) {
            return true;
        }
    }
    return false;
};

const isInsideCoreCollapsible = (element: Element): boolean => {
    const collapsible = element.closest("ytd-guide-collapsible-section-entry-renderer");
    return (
        collapsible !== null &&
        collapsible !== element &&
        collapsible.querySelector(CORE_COLLAPSIBLE_EXCLUSIONS) !== null
    );
};

const isSubscriptionsEntry = (entry: Element): boolean => {
    if (entry.querySelector(PROTECTED_GUIDE_LINKS) !== null || isInsideCoreCollapsible(entry)) {
        return false;
    }
    if (entry.querySelector(SUBSCRIPTION_LINKS) !== null) {
        return true;
    }
    const label = entry.querySelector(
        "yt-formatted-string, yt-core-attributed-string, span, a[title], [title], [aria-label]",
    );
    return (
        SUBSCRIPTIONS_TITLES.has(normalizeText(entry.textContent)) ||
        SUBSCRIPTIONS_TITLES.has(normalizeText(entry.getAttribute("title"))) ||
        SUBSCRIPTIONS_TITLES.has(normalizeText(entry.getAttribute("aria-label"))) ||
        SUBSCRIPTIONS_TITLES.has(normalizeText(label?.textContent)) ||
        SUBSCRIPTIONS_TITLES.has(normalizeText(label?.getAttribute("title"))) ||
        SUBSCRIPTIONS_TITLES.has(normalizeText(label?.getAttribute("aria-label")))
    );
};

const markHidden = (element: Element): void => {
    if (!element.hasAttribute(SIDEBAR_SUBSCRIPTIONS_HIDDEN_ATTR)) {
        element.setAttribute(SIDEBAR_SUBSCRIPTIONS_HIDDEN_ATTR, "");
    }
};

const clearHiddenAttributes = (): void => {
    if (typeof document.querySelectorAll !== "function") {
        return;
    }
    for (const element of document.querySelectorAll(`[${SIDEBAR_SUBSCRIPTIONS_HIDDEN_ATTR}]`)) {
        element.removeAttribute(SIDEBAR_SUBSCRIPTIONS_HIDDEN_ATTR);
    }
};

const isMoreSection = (element: Element): boolean => {
    for (const node of element.querySelectorAll(
        "#header-entry, #expander-item, yt-formatted-string, span, [title], [aria-label]",
    )) {
        if (
            MORE_TITLES_SET.has(normalizeText(node.textContent)) ||
            MORE_TITLES_SET.has(normalizeText(node.getAttribute("title"))) ||
            MORE_TITLES_SET.has(normalizeText(node.getAttribute("aria-label")))
        ) {
            return true;
        }
    }
    return false;
};

const hasNonSubscriptionSibling = (section: Element): boolean => {
    for (const collapsible of section.querySelectorAll(
        "ytd-guide-collapsible-section-entry-renderer",
    )) {
        if (
            collapsible.querySelector(SUBSCRIPTION_LINKS) === null &&
            !hasSubscriptionsTitle(collapsible)
        ) {
            return true;
        }
    }
    return isMoreSection(section);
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
    styleElement.textContent = SIDEBAR_SUBSCRIPTIONS_MENU_CSS;
    root.append(styleElement);
};

const removeStyles = (): void => {
    styleElement?.remove();
    styleElement = null;
};

const syncSidebarSubscriptions = (): void => {
    if (syncing || !enabledState || typeof document.querySelector !== "function") {
        return;
    }

    const guide = document.querySelector("ytd-guide-renderer");
    const miniGuide = document.querySelector("ytd-mini-guide-renderer");
    if (!guide && !miniGuide) {
        return;
    }

    syncing = true;
    try {
        if (miniGuide) {
            for (const entry of miniGuide.querySelectorAll("ytd-mini-guide-entry-renderer")) {
                if (isSubscriptionsEntry(entry) && !isMoreSection(entry)) {
                    markHidden(entry);
                }
            }
        }

        if (!guide) {
            return;
        }
        for (const section of guide.querySelectorAll("ytd-guide-subscriptions-section-renderer")) {
            markHidden(section);
        }

        for (const collapsible of guide.querySelectorAll(
            "ytd-guide-collapsible-section-entry-renderer",
        )) {
            if (
                collapsible.querySelector(CORE_COLLAPSIBLE_EXCLUSIONS) !== null ||
                isMoreSection(collapsible)
            ) {
                continue;
            }
            if (
                collapsible.querySelector(SUBSCRIPTION_LINKS) !== null ||
                hasSubscriptionsTitle(collapsible)
            ) {
                markHidden(collapsible);
            }
        }

        for (const section of guide.querySelectorAll("ytd-guide-section-renderer")) {
            if (
                section.querySelector(PROTECTED_GUIDE_LINKS) !== null ||
                hasNonSubscriptionSibling(section)
            ) {
                continue;
            }
            if (
                section.querySelector(SUBSCRIPTION_LINKS) !== null ||
                hasSubscriptionsTitle(section)
            ) {
                markHidden(section);
            }
        }

        for (const entry of guide.querySelectorAll("ytd-guide-entry-renderer")) {
            if (isSubscriptionsEntry(entry)) {
                markHidden(entry);
                const next = entry.nextElementSibling;
                if (
                    next !== null &&
                    next.querySelector(PROTECTED_GUIDE_LINKS) === null &&
                    next.querySelector(SUBSCRIPTION_LINKS) !== null &&
                    !hasNonSubscriptionSibling(next)
                ) {
                    markHidden(next);
                }
            }
        }

        for (const collapsibleEntry of guide.querySelectorAll(
            "ytd-guide-collapsible-entry-renderer",
        )) {
            if (
                isInsideCoreCollapsible(collapsibleEntry) ||
                collapsibleEntry.querySelector(PROTECTED_GUIDE_LINKS) !== null
            ) {
                continue;
            }
            if (
                collapsibleEntry.querySelector(SUBSCRIPTION_LINKS) !== null ||
                hasSubscriptionsTitle(collapsibleEntry)
            ) {
                markHidden(collapsibleEntry);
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
    syncSidebarSubscriptions();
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
            characterData: true,
            attributes: true,
            attributeFilter: ["href", "title", "aria-label", "hidden"],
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

export const initSubcriptionsMenuHider = (enabled: boolean): void => {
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
    syncSidebarSubscriptions();
};
