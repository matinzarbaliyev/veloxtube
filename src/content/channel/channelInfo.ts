import { createStyleHider } from "../shared/styleHider"

const HEADER_SCOPE =
    'ytd-browse[page-subtype="channels"] :is(ytd-tabbed-page-header, yt-page-header-renderer, yt-page-header-view-model, ytd-c4-tabbed-header-renderer)'

const CHANNEL_INFO_TARGETS = [
    "yt-content-metadata-view-model",
    ".yt-page-header-view-model__page-header-content-metadata",
    ".ytPageHeaderViewModelContentMetadata",
    "yt-description-preview-view-model",
    ".yt-page-header-view-model__page-header-description",
    ".ytPageHeaderViewModelDescription",
    "yt-attribution-view-model",
    "yt-channel-external-link-view-model",
    ".yt-page-header-view-model__page-header-attribution",
    ".ytPageHeaderViewModelAttribution",
    "#channel-handle",
    "#subscriber-count",
    "#videos-count",
    "ytd-channel-tagline-renderer",
    "#tagline",
    "#header-links",
    "#primary-links",
    "#secondary-links",
].join(", ")

const CHANNEL_INFO_CSS = `
    ${HEADER_SCOPE} :is(${CHANNEL_INFO_TARGETS}) {
        display: none !important;
    }
`

export const initChannelInfoHider = createStyleHider(CHANNEL_INFO_CSS)
