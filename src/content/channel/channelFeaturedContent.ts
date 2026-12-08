import { createStyleHider } from "../shared/styleHider"

const CHANNEL_FEATURED_CONTENT_CSS = `
    ytd-item-section-renderer:has(ytd-channel-featured-content-renderer) {
        display: none !important;
    }
`

export const initChannelFeaturedContentHider = createStyleHider(CHANNEL_FEATURED_CONTENT_CSS)
