import { createStyleHider } from "../shared/styleHider"

const SPONSORED_MARKERS = [
    "badge-shape.ytBadgeShapeAd",
    "badge-shape.yt-badge-shape--ad",
    "feed-ad-metadata-view-model",
    "ad-badge-view-model",
    "ad-details-line-view-model",
    "carousel-ad-card-collection-view-model",
].join(",")

const AD_NODES = [
    "ytd-ad-slot-renderer",
    "ytd-search-pyv-renderer",
    "ytd-promoted-sparkles-web-renderer",
    "ytd-promoted-sparkles-text-search-renderer",
    "ytd-promoted-video-renderer",
    "ytd-compact-promoted-video-renderer",
    "ytd-display-ad-renderer",
    "ytd-carousel-ad-renderer",
    "ytd-in-feed-ad-layout-renderer",
].join(",")

const SPONSORED_CARDS = [
    "ytd-rich-item-renderer[is-ad]",
    "ytd-rich-item-renderer[ad-impression]",
    "ytd-rich-item-renderer[is-sponsored]",
    "ytd-video-renderer[is-ad]",
    "ytd-video-renderer[ad-impression]",
    "ytd-video-renderer[is-sponsored]",
].join(",")

const FEED_SCOPE = [
    'ytd-browse[page-subtype="home"] ytd-rich-grid-renderer',
    'ytd-browse[page-subtype="subscriptions"] ytd-rich-grid-renderer',
    "ytd-search ytd-section-list-renderer",
    "ytd-watch-flexy #related",
].join(",")

const IN_FEED_ADS_CSS = `
    :is(${FEED_SCOPE})
        :is(
            ${AD_NODES},
            ${SPONSORED_CARDS},
            :is(ytd-rich-item-renderer, ytd-video-renderer, yt-lockup-view-model):has(
                :is(${AD_NODES}, ${SPONSORED_MARKERS})
            ),
            ytd-item-section-renderer:has(
                > #contents > :is(ytd-ad-slot-renderer, ytd-search-pyv-renderer):only-child
            )
        ) {
        display: none !important;
    }
`

export const initInFeedAds = createStyleHider(IN_FEED_ADS_CSS)
