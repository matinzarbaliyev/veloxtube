import { createStyleHider } from "../shared/styleHider"

const VIDEO_SHARE_BUTTON_CSS = `
    ytd-watch-metadata #top-level-buttons-computed > yt-button-view-model:has([aria-label='Share']) {
        display: none !important;
    }
`

export const initVideoShareButtonHider = createStyleHider(VIDEO_SHARE_BUTTON_CSS)
