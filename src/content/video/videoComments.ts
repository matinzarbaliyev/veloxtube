import { createStyleHider } from "../shared/styleHider"

const VIDEO_COMMENTS_CSS = `
    ytd-watch-flexy #comments {
        display: none !important;
    }
`

export const initVideoCommentsHider = createStyleHider(VIDEO_COMMENTS_CSS)
