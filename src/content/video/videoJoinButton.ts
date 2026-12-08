import { createStyleHider } from "../shared/styleHider"

const VIDEO_JOIN_BUTTON_CSS = `
    ytd-video-owner-renderer #sponsor-button {
        display: none !important;
    }
`

export const initVideoJoinButtonHider = createStyleHider(VIDEO_JOIN_BUTTON_CSS)
