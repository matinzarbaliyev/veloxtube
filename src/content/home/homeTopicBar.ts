import { createStyleHider } from "../shared/styleHider"

const HOME_TOPIC_BAR_CSS = `
    ytd-rich-grid-renderer #header #chips-wrapper {
        display: none !important;
    }
`

export const initHomeTopicBarHider = createStyleHider(HOME_TOPIC_BAR_CSS)
