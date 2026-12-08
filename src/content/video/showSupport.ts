import { createStyleHider } from "../shared/styleHider"

const BUTTON = ":is(button-view-model, yt-button-view-model, ytd-button-renderer)"
const THANKS_LABEL = ':is([aria-label*="Thanks" i], [title*="Thanks" i])'

const VIDEO_THANKS_BUTTON_CSS = `
    ytd-watch-metadata :is(${BUTTON}:has(${THANKS_LABEL}), ${BUTTON}${THANKS_LABEL}) {
        display: none !important;
    }
`

export const initVideoThanksButton = createStyleHider(VIDEO_THANKS_BUTTON_CSS)
