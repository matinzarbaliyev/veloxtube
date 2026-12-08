import { createStyleHider } from "../shared/styleHider"

const HOME_PLAYABLES_CSS = `
    ytd-rich-section-renderer.ytd-rich-grid-renderer:has(ytd-mini-game-card-view-model) {
        display: none !important;
    }
`

export const initHomeYoutubePlayablesHider = createStyleHider(HOME_PLAYABLES_CSS)
