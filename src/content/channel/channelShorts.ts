import { createStyleHider } from "../shared/styleHider"

const CHANNEL_SHORTS_CSS = `
    ytd-item-section-renderer:has(ytd-reel-shelf-renderer) {
        display: none !important;
    }
`

export const initChannelShortsHider = createStyleHider(CHANNEL_SHORTS_CSS)
