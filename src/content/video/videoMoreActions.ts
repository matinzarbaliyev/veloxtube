import { createStyleHider } from "../shared/styleHider"

const VIDEO_MORE_ACTIONS_CSS = `
    ytd-menu-renderer > yt-button-shape:has([aria-label="More actions"]) {
        display: none !important;
    }
`

export const initVideoMoreActionsHiders = createStyleHider(VIDEO_MORE_ACTIONS_CSS)
