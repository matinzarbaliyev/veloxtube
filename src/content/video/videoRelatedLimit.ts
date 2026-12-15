export const VIDEO_RELATED_LIMIT_KEY = "videoRelatedLimit" as const
export const DEFAULT_VIDEO_RELATED_LIMIT = 0
export const MAX_VIDEO_RELATED_LIMIT = 999

const RELATED_SELECTOR = "ytd-watch-flexy #related"
const SYNCED_ATTR = "data-veloxtube-related-limit-synced"
const REACHED_ATTR = "data-veloxtube-related-limit-reached"
const HIDDEN_ATTR = "data-veloxtube-related-limit-hidden"
const TRAILING_SHELF_ATTR = "data-veloxtube-related-limit-trailing-shelf"
const UNSYNCED_RELATED_SELECTOR = `${RELATED_SELECTOR}:not([${SYNCED_ATTR}])`

const RELATED_VIDEO_RENDERERS = [
    "yt-lockup-view-model",
    "ytd-compact-video-renderer",
    "ytd-compact-radio-renderer",
    "ytd-compact-playlist-renderer",
    "ytd-compact-movie-renderer",
    "ytd-compact-autoplay-renderer",
] as const

const RELATED_AD_SLOT_RENDERERS = [
    "ytd-ad-slot-renderer",
    "ytd-compact-promoted-video-renderer",
    "ytd-promoted-sparkles-web-renderer",
    "ytd-in-feed-ad-layout-renderer",
    "ytd-display-ad-renderer",
] as const

const RELATED_VIDEO_RENDERER_LIST = RELATED_VIDEO_RENDERERS.join(", ")
const RELATED_AD_SLOT_LIST = RELATED_AD_SLOT_RENDERERS.join(", ")
const RELATED_CARD_SELECTOR = [...RELATED_VIDEO_RENDERERS, ...RELATED_AD_SLOT_RENDERERS].join(", ")
const SHELF_SELECTOR = "ytd-reel-shelf-renderer, grid-shelf-view-model"
const NESTED_CONTAINER_SELECTOR = `${RELATED_CARD_SELECTOR}, ${SHELF_SELECTOR}`

const UNSYNCED_VIDEO_CANDIDATE = `:is(${RELATED_VIDEO_RENDERER_LIST}):not([is-ad]):not([ad-impression]):not([is-sponsored]):not([is-slim-media])`

const WATCH_LINK_SELECTOR = 'a[href*="/watch"]'
const SHORTS_DESCENDANT_SELECTOR = 'ytm-shorts-lockup-view-model, a[href^="/shorts/"]'

const AD_ELEMENT_TAGS: ReadonlySet<string> = new Set([
    ...RELATED_AD_SLOT_RENDERERS,
    "ytd-promoted-video-renderer",
    "feed-ad-metadata-view-model",
    "ad-badge-view-model",
])

const AD_DESCENDANT_SELECTOR = [
    ...RELATED_AD_SLOT_RENDERERS,
    "ytd-promoted-video-renderer",
    "feed-ad-metadata-view-model",
    "ad-badge-view-model",
    "badge-shape.ytBadgeShapeAd",
    "badge-shape.yt-badge-shape--ad",
].join(", ")

const LIMIT_ATTRIBUTES = [
    SYNCED_ATTR,
    REACHED_ATTR,
    HIDDEN_ATTR,
    TRAILING_SHELF_ATTR,
] as const

const CONTINUATION_SELECTOR = "ytd-continuation-item-renderer"
const CONTINUATION_PLACEHOLDER_TEXT = "veloxtube-related-continuation"
const NAVIGATION_START_EVENT = "yt-navigate-start"
const NAVIGATION_FINISH_EVENT = "yt-navigate-finish"
const DOCUMENT_POSITION_FOLLOWING = 4

interface ParkedContinuation {
    readonly placeholder: Comment
    readonly element: Element
}

let styleElement: HTMLStyleElement | null = null
let appliedStyleLimit = DEFAULT_VIDEO_RELATED_LIMIT
let activeLimit = DEFAULT_VIDEO_RELATED_LIMIT
let observer: MutationObserver | null = null
let listeningForNavigation = false
let syncScheduled = false
let syncing = false
const parkedContinuations: ParkedContinuation[] = []

export const normalizeVideoRelatedLimit = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value)
              : DEFAULT_VIDEO_RELATED_LIMIT

    if (!Number.isFinite(parsed)) {
        return DEFAULT_VIDEO_RELATED_LIMIT
    }

    const wholeLimit = Math.floor(parsed)
    if (wholeLimit <= DEFAULT_VIDEO_RELATED_LIMIT) {
        return DEFAULT_VIDEO_RELATED_LIMIT
    }

    return Math.min(MAX_VIDEO_RELATED_LIMIT, wholeLimit)
}

export const buildVideoRelatedLimitCss = (limit: number): string => `
    ${UNSYNCED_RELATED_SELECTOR} #items > :nth-child(n + ${limit + 1} of ${UNSYNCED_VIDEO_CANDIDATE}),
    ${UNSYNCED_RELATED_SELECTOR} #items > :nth-child(${limit} of ${UNSYNCED_VIDEO_CANDIDATE}) ~ :is(${CONTINUATION_SELECTOR}, ${SHELF_SELECTOR}, ${RELATED_AD_SLOT_LIST}),
    ${UNSYNCED_RELATED_SELECTOR} ytd-item-section-renderer > #contents > :nth-child(n + ${limit + 1} of ${UNSYNCED_VIDEO_CANDIDATE}),
    ${UNSYNCED_RELATED_SELECTOR} ytd-item-section-renderer > #contents > :nth-child(${limit} of ${UNSYNCED_VIDEO_CANDIDATE}) ~ :is(${CONTINUATION_SELECTOR}, ${SHELF_SELECTOR}, ${RELATED_AD_SLOT_LIST}),
    ${UNSYNCED_RELATED_SELECTOR}:has(#items > :nth-child(${limit} of ${UNSYNCED_VIDEO_CANDIDATE}), ytd-item-section-renderer > #contents > :nth-child(${limit} of ${UNSYNCED_VIDEO_CANDIDATE})) ${CONTINUATION_SELECTOR},
    ${RELATED_SELECTOR} [${HIDDEN_ATTR}],
    ${RELATED_SELECTOR}[${REACHED_ATTR}] :is(${CONTINUATION_SELECTOR}, [${TRAILING_SHELF_ATTR}]) {
        display: none !important;
    }
`

const isShortCard = (item: Element): boolean =>
    item.tagName.toLowerCase() === "ytm-shorts-lockup-view-model" ||
    item.hasAttribute("is-slim-media") ||
    item.querySelector(SHORTS_DESCENDANT_SELECTOR) !== null

const isAdCard = (item: Element): boolean =>
    AD_ELEMENT_TAGS.has(item.tagName.toLowerCase()) ||
    item.hasAttribute("is-ad") ||
    item.hasAttribute("ad-impression") ||
    item.hasAttribute("is-sponsored") ||
    item.querySelector(AD_DESCENDANT_SELECTOR) !== null

const isHiddenByOtherRule = (item: Element): boolean => {
    if (item.hasAttribute("hidden")) {
        return true
    }

    if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") {
        return false
    }

    return window.getComputedStyle(item).display === "none"
}

export const isCountableRelatedVideoCard = (item: Element): boolean => {
    if (item.querySelector(WATCH_LINK_SELECTOR) === null) {
        return false
    }

    if (isShortCard(item) || isAdCard(item)) {
        return false
    }

    return !isHiddenByOtherRule(item)
}

const isNestedRelatedCard = (item: Element): boolean => {
    const parent = item.parentElement
    if (!parent || typeof parent.closest !== "function") {
        return false
    }

    return parent.closest(NESTED_CONTAINER_SELECTOR) !== null
}

const applyLimitStyles = (limit: number): void => {
    if (styleElement?.isConnected) {
        if (appliedStyleLimit !== limit) {
            styleElement.textContent = buildVideoRelatedLimitCss(limit)
            appliedStyleLimit = limit
        }
        return
    }

    const root = document.head ?? document.documentElement
    if (!root) {
        return
    }

    styleElement = document.createElement("style")
    styleElement.textContent = buildVideoRelatedLimitCss(limit)
    appliedStyleLimit = limit
    root.append(styleElement)
}

const removeLimitStyles = (): void => {
    styleElement?.remove()
    styleElement = null
    appliedStyleLimit = DEFAULT_VIDEO_RELATED_LIMIT
}

const isFollowingInDocument = (reference: Element, candidate: Element): boolean => {
    if (typeof reference.compareDocumentPosition !== "function") {
        return false
    }

    return (reference.compareDocumentPosition(candidate) & DOCUMENT_POSITION_FOLLOWING) !== 0
}

const clearTrailingShelves = (related: Element): void => {
    for (const shelf of related.querySelectorAll(`[${TRAILING_SHELF_ATTR}]`)) {
        shelf.removeAttribute(TRAILING_SHELF_ATTR)
    }
}

const markTrailingShelves = (related: Element, nthCard: Element | null): void => {
    if (!nthCard) {
        return
    }

    for (const shelf of related.querySelectorAll(SHELF_SELECTOR)) {
        if (isFollowingInDocument(nthCard, shelf)) {
            shelf.setAttribute(TRAILING_SHELF_ATTR, "")
        }
    }
}

const pruneDisconnectedContinuations = (): void => {
    let writeIndex = 0
    for (const entry of parkedContinuations) {
        if (entry.placeholder.isConnected) {
            parkedContinuations[writeIndex] = entry
            writeIndex += 1
        }
    }
    parkedContinuations.length = writeIndex
}

const parkContinuations = (related: Element): void => {
    pruneDisconnectedContinuations()

    if (typeof document.createComment !== "function") {
        return
    }

    for (const continuation of related.querySelectorAll(CONTINUATION_SELECTOR)) {
        const placeholder = document.createComment(CONTINUATION_PLACEHOLDER_TEXT)
        continuation.replaceWith(placeholder)
        parkedContinuations.push({ placeholder, element: continuation })
    }
}

const restoreContinuations = (): void => {
    for (const { placeholder, element } of parkedContinuations) {
        if (placeholder.isConnected) {
            placeholder.replaceWith(element)
        }
    }
    parkedContinuations.length = 0
}

const clearAllLimitAttributes = (): void => {
    if (typeof document.querySelectorAll !== "function") {
        return
    }

    for (const attribute of LIMIT_ATTRIBUTES) {
        for (const element of document.querySelectorAll(`[${attribute}]`)) {
            element.removeAttribute(attribute)
        }
    }
}

const syncRelatedFeed = (): void => {
    if (
        syncing ||
        activeLimit <= DEFAULT_VIDEO_RELATED_LIMIT ||
        typeof document.querySelector !== "function"
    ) {
        return
    }

    const related = document.querySelector(RELATED_SELECTOR)
    if (!related) {
        return
    }

    syncing = true
    try {
        clearTrailingShelves(related)
        related.setAttribute(SYNCED_ATTR, "")

        let visibleCount = 0
        let nthCard: Element | null = null

        for (const item of related.querySelectorAll(RELATED_CARD_SELECTOR)) {
            if (isNestedRelatedCard(item)) {
                continue
            }

            if (visibleCount >= activeLimit) {
                if (!item.hasAttribute(HIDDEN_ATTR)) {
                    item.setAttribute(HIDDEN_ATTR, "")
                }
                continue
            }

            if (item.hasAttribute(HIDDEN_ATTR)) {
                item.removeAttribute(HIDDEN_ATTR)
            }

            if (!isCountableRelatedVideoCard(item)) {
                continue
            }

            visibleCount += 1
            if (visibleCount === activeLimit) {
                nthCard = item
            }
        }

        markTrailingShelves(related, nthCard)

        if (visibleCount >= activeLimit) {
            related.setAttribute(REACHED_ATTR, "")
            parkContinuations(related)
        } else {
            related.removeAttribute(REACHED_ATTR)
            restoreContinuations()
        }
    } finally {
        if (typeof observer?.takeRecords === "function") {
            observer.takeRecords()
        }
        syncing = false
    }
}

const runScheduledSync = (): void => {
    syncScheduled = false
    if (activeLimit <= DEFAULT_VIDEO_RELATED_LIMIT) {
        return
    }

    syncRelatedFeed()
}

const scheduleSync = (): void => {
    if (syncScheduled || syncing || activeLimit <= DEFAULT_VIDEO_RELATED_LIMIT) {
        return
    }

    syncScheduled = true
    queueMicrotask(runScheduledSync)
}

const handleNavigateStart = (): void => {
    if (syncing || activeLimit <= DEFAULT_VIDEO_RELATED_LIMIT) {
        return
    }

    syncing = true
    try {
        restoreContinuations()
    } finally {
        if (typeof observer?.takeRecords === "function") {
            observer.takeRecords()
        }
        syncing = false
    }
}

const canListenForNavigation = (): boolean =>
    typeof window !== "undefined" &&
    typeof window.addEventListener === "function" &&
    typeof window.removeEventListener === "function"

const startObserving = (): void => {
    if (!observer && typeof MutationObserver === "function" && document.documentElement) {
        observer = new MutationObserver(() => {
            if (syncing || activeLimit <= DEFAULT_VIDEO_RELATED_LIMIT) {
                return
            }
            scheduleSync()
        })
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
        })
    }

    if (!listeningForNavigation && canListenForNavigation()) {
        window.addEventListener(NAVIGATION_START_EVENT, handleNavigateStart)
        window.addEventListener(NAVIGATION_FINISH_EVENT, scheduleSync)
        listeningForNavigation = true
    }
}

const stopObserving = (): void => {
    if (observer) {
        observer.disconnect()
        observer = null
    }

    if (listeningForNavigation && canListenForNavigation()) {
        window.removeEventListener(NAVIGATION_START_EVENT, handleNavigateStart)
        window.removeEventListener(NAVIGATION_FINISH_EVENT, scheduleSync)
        listeningForNavigation = false
    }
}

const isIdle = (): boolean =>
    activeLimit === DEFAULT_VIDEO_RELATED_LIMIT &&
    styleElement === null &&
    observer === null &&
    !listeningForNavigation &&
    parkedContinuations.length === 0

const disableVideoRelatedLimit = (): void => {
    if (isIdle()) {
        return
    }

    activeLimit = DEFAULT_VIDEO_RELATED_LIMIT
    syncScheduled = false
    stopObserving()
    removeLimitStyles()

    syncing = true
    try {
        clearAllLimitAttributes()
        restoreContinuations()
    } finally {
        syncing = false
    }
}

export const initVideoRelatedLimit = (limit: number): void => {
    const normalizedLimit = normalizeVideoRelatedLimit(limit)
    if (normalizedLimit === DEFAULT_VIDEO_RELATED_LIMIT) {
        disableVideoRelatedLimit()
        return
    }

    activeLimit = normalizedLimit
    applyLimitStyles(normalizedLimit)
    startObserving()
    syncRelatedFeed()
}
