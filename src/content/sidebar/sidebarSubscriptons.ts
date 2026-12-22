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

const SIDEBAR_SUBSCRIPTIONS_MENU_CSS = `
    ytd-guide-renderer ytd-guide-subscriptions-section-renderer,
    ytd-guide-renderer ytd-guide-collapsible-section-entry-renderer:not(:has(${CORE_COLLAPSIBLE_EXCLUSIONS})):has(${SUBSCRIPTION_LINKS}),
    ytd-guide-renderer ytd-guide-section-renderer:not(:has(${PROTECTED_GUIDE_LINKS})):has(${SUBSCRIPTION_LINKS}),
    ytd-guide-renderer [${SIDEBAR_SUBSCRIPTIONS_HIDDEN_ATTR}] {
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
        "#header-entry yt-formatted-string, #header-entry [title], #guide-section-title, yt-formatted-string.title",
    );
    for (const node of titleNodes) {
        if (SUBSCRIPTIONS_TITLES.has(normalizeText(node.textContent))) {
            return true;
        }
        if (SUBSCRIPTIONS_TITLES.has(normalizeText(node.getAttribute("title")))) {
            return true;
        }
    }
    return false;
};

const isSubscriptionsEntry = (entry: Element): boolean => {
    if (entry.querySelector(PROTECTED_GUIDE_LINKS) !== null) {
        return false;
    }
    if (entry.querySelector(SUBSCRIPTION_LINKS) !== null) {
        return true;
    }
    const label = entry.querySelector("yt-formatted-string.title, a[title], [title]");
    return (
        SUBSCRIPTIONS_TITLES.has(normalizeText(label?.textContent)) ||
        SUBSCRIPTIONS_TITLES.has(normalizeText(label?.getAttribute("title")))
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
    if (!guide) {
        return;
    }

    syncing = true;
    try {
        for (const section of guide.querySelectorAll("ytd-guide-subscriptions-section-renderer")) {
            markHidden(section);
        }

        for (const collapsible of guide.querySelectorAll(
            "ytd-guide-collapsible-section-entry-renderer",
        )) {
            if (collapsible.querySelector(CORE_COLLAPSIBLE_EXCLUSIONS) !== null) {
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
            if (section.querySelector(PROTECTED_GUIDE_LINKS) !== null) {
                continue;
            }
            if (
                section.querySelector(SUBSCRIPTION_LINKS) !== null ||
                hasSubscriptionsTitle(section)
            ) {
                markHidden(section);
            }
        }

        for (const entry of guide.querySelectorAll(
            "#items > ytd-guide-entry-renderer, #section-items > ytd-guide-entry-renderer",
        )) {
            if (isSubscriptionsEntry(entry)) {
                markHidden(entry);
            }
        }

        for (const collapsibleEntry of guide.querySelectorAll(
            "#items > ytd-guide-collapsible-entry-renderer, #section-items > ytd-guide-collapsible-entry-renderer",
        )) {
            if (
                collapsibleEntry.querySelector(PROTECTED_GUIDE_LINKS) === null &&
                collapsibleEntry.querySelector(CHANNEL_PROFILE_LINKS) !== null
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
