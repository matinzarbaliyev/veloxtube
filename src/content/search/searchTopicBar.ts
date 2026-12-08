import { createStyleHider } from "../shared/styleHider"

const SEARCH_TOPIC_BAR_CSS = `
    ytd-search-header-renderer #chip-bar {
        display: none !important;
    }
`

export const initSearchTopicBarHider = createStyleHider(SEARCH_TOPIC_BAR_CSS)
