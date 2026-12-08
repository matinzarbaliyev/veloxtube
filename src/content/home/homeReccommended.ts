import { createStyleHider } from "../shared/styleHider"

const HOME_FEED_CSS = `
    ytd-browse[page-subtype="home"] ytd-two-column-browse-results-renderer {
        display: none !important;
    }
`

export const initHomeFeedHider = createStyleHider(HOME_FEED_CSS)
