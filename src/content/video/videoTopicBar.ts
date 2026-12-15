import { createStyleHider } from "../shared/styleHider"

const VIDEO_TOPIC_BAR_CSS = `
    ytd-watch-flexy #related {
        --ytd-rich-grid-chips-bar-height: 0px !important;
    }

    ytd-watch-flexy #related yt-related-chip-cloud-renderer,
    ytd-watch-flexy #related ytd-feed-filter-chip-bar-renderer,
    ytd-watch-flexy #related yt-chip-cloud-renderer,
    ytd-watch-flexy #related #chips-wrapper,
    ytd-watch-flexy #related #chip-cloud,
    ytd-watch-flexy
        #related
        ytd-watch-next-secondary-results-renderer
        > #header:has(
            yt-related-chip-cloud-renderer,
            ytd-feed-filter-chip-bar-renderer,
            yt-chip-cloud-renderer
        ) {
        display: none !important;
        margin: 0 !important;
        padding: 0 !important;
        min-height: 0 !important;
    }
`

export const initVideoTopicBarHider = createStyleHider(VIDEO_TOPIC_BAR_CSS)
