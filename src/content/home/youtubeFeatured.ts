import { createStyleHider } from "../shared/styleHider"

const YOUTUBE_FEATURED_CSS = `
    ytd-rich-grid-renderer:has(ytd-brand-video-singleton-renderer) {
        display: none !important;
    }
`

export const initYoutubeFeaturedHider = createStyleHider(YOUTUBE_FEATURED_CSS)
