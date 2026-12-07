const HOME_FEED_SELECTOR = 'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer #contents'
const VIDEO_CARD_SELECTOR = "ytd-rich-item-renderer"
const VIDEO_LINK_SELECTOR = 'a[href*="/watch"]'
const METADATA_SELECTOR = [
    "ytd-video-meta-block",
    "#metadata-line",
    ".ytContentMetadataViewModelMetadataText",
    "yt-content-metadata-view-model",
    ".yt-content-metadata-view-model__metadata-row",
].join(",")

let feedObserver: MutationObserver | null = null
let feedDiscoveryObserver: MutationObserver | null = null
let observedFeed: Element | null = null
const hiddenMetadata = new Map<Element, { display: string; priority: string }>()
const pendingAddedNodes = new Set<Element>()
const pendingRemovedNodes = new Set<Element>()
let mutationFlushScheduled = false
let isEnabled = false

const belongsToVideoCard = (node: Element): boolean => {
    const card = node.closest(VIDEO_CARD_SELECTOR)

    return card !== null && card.querySelector(VIDEO_LINK_SELECTOR) !== null
}

const hideMetadata = (node: Element): void => {
    if (!(node instanceof HTMLElement) || hiddenMetadata.has(node)) {
        return
    }

    hiddenMetadata.set(node, {
        display: node.style.getPropertyValue("display"),
        priority: node.style.getPropertyPriority("display"),
    })
    node.style.setProperty("display", "none", "important")
}

const restoreMetadata = (node: Element): void => {
    const originalStyle = hiddenMetadata.get(node)

    if (!originalStyle || !(node instanceof HTMLElement)) {
        return
    }

    if (originalStyle.display) {
        node.style.setProperty("display", originalStyle.display, originalStyle.priority)
    } else {
        node.style.removeProperty("display")
    }

    hiddenMetadata.delete(node)
}

const restoreAllMetadata = (): void => {
    for (const node of hiddenMetadata.keys()) {
        restoreMetadata(node)
    }
}

const scanNode = (node: Element, feed: Element): void => {
    const scanRoot = node.closest(VIDEO_CARD_SELECTOR) ?? node
    const metadataNodes = new Set<Element>()

    if (scanRoot.matches(METADATA_SELECTOR)) {
        metadataNodes.add(scanRoot)
    }

    for (const metadata of scanRoot.querySelectorAll(METADATA_SELECTOR)) {
        metadataNodes.add(metadata)
    }

    for (const metadata of metadataNodes) {
        if (metadata.isConnected && feed.contains(metadata) && belongsToVideoCard(metadata)) {
            hideMetadata(metadata)
        } else {
            restoreMetadata(metadata)
        }
    }
}

const restoreRemovedSubtree = (node: Element, feed: Element): void => {
    const metadataNodes = new Set<Element>()

    if (node.matches(METADATA_SELECTOR)) {
        metadataNodes.add(node)
    }

    for (const metadata of node.querySelectorAll(METADATA_SELECTOR)) {
        metadataNodes.add(metadata)
    }

    for (const metadata of metadataNodes) {
        if (!feed.contains(metadata) || !belongsToVideoCard(metadata)) {
            restoreMetadata(metadata)
        }
    }
}

const flushMutations = (): void => {
    mutationFlushScheduled = false
    const feed = observedFeed
    const addedNodes = [...pendingAddedNodes]
    const removedNodes = [...pendingRemovedNodes]
    pendingAddedNodes.clear()
    pendingRemovedNodes.clear()

    if (!feed?.isConnected) {
        if (isEnabled) {
            initHomeVideoMetadata(true)
        }
        return
    }

    for (const node of removedNodes) {
        restoreRemovedSubtree(node, feed)
    }

    const outermostAddedNodes = addedNodes.filter(
        (node) => !addedNodes.some((other) => other !== node && other.contains(node)),
    )

    for (const node of outermostAddedNodes) {
        if (node.isConnected) {
            scanNode(node, feed)
        }
    }
}

const onFeedMutations = (records: MutationRecord[]): void => {
    for (const record of records) {
        const target = record.target instanceof Element ? record.target : record.target.parentElement
        const changedCard = target?.closest(VIDEO_CARD_SELECTOR)

        if (changedCard) {
            pendingAddedNodes.add(changedCard)
        }

        for (const node of record.addedNodes) {
            if (node instanceof Element) {
                pendingAddedNodes.add(node)
            }
        }

        for (const node of record.removedNodes) {
            if (node instanceof Element) {
                pendingRemovedNodes.add(node)
            }
        }
    }

    if (mutationFlushScheduled) {
        return
    }

    mutationFlushScheduled = true
    queueMicrotask(flushMutations)
}

const disconnectObservers = (): void => {
    feedObserver?.disconnect()
    feedObserver = null
    feedDiscoveryObserver?.disconnect()
    feedDiscoveryObserver = null
    observedFeed = null
    pendingAddedNodes.clear()
    pendingRemovedNodes.clear()
    mutationFlushScheduled = false
}

const watchForHomeFeed = (): void => {
    const root = document.documentElement

    if (!root || feedDiscoveryObserver) {
        return
    }

    feedDiscoveryObserver = new MutationObserver(() => {
        if (isEnabled && document.querySelector(HOME_FEED_SELECTOR)) {
            initHomeVideoMetadata(true)
        }
    })
    feedDiscoveryObserver.observe(root, { childList: true, subtree: true })
}

export const initHomeVideoMetadata = (enabled: boolean): void => {
    isEnabled = enabled

    if (!enabled) {
        disconnectObservers()
        restoreAllMetadata()
        return
    }

    const feed = document.querySelector(HOME_FEED_SELECTOR)

    if (feed === observedFeed && feed?.isConnected) {
        return
    }

    disconnectObservers()
    restoreAllMetadata()

    if (!feed) {
        watchForHomeFeed()
        return
    }

    observedFeed = feed
    feedObserver = new MutationObserver(onFeedMutations)
    feedObserver.observe(feed, { childList: true, subtree: true })
    scanNode(feed, feed)
}
