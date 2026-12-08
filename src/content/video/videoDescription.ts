import { createStyleHider } from "../shared/styleHider"

const VIDEO_DESCRIPTION_CSS = `
    ytd-watch-metadata #description {
        display: none !important;
    }
`

export const initvideoDescriptionHider = createStyleHider(VIDEO_DESCRIPTION_CSS)
