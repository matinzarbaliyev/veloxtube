import { createStyleHider } from "../shared/styleHider"

const HOME_PAGE = 'ytd-browse[page-subtype="home"]'

const HOME_TOPIC_BAR_CSS = `
    ${HOME_PAGE},
    ${HOME_PAGE} ytd-rich-grid-renderer {
        --ytd-rich-grid-chips-bar-height: 0px !important;
    }

    ${HOME_PAGE} ytd-rich-grid-renderer {
        margin-top: 0 !important;
        padding-top: 0 !important;
    }

    ${HOME_PAGE} ytd-rich-grid-renderer > #header:has(
        ytd-feed-filter-chip-bar-renderer,
        #chips-wrapper
    ),
    ${HOME_PAGE} ytd-feed-filter-chip-bar-renderer,
    ${HOME_PAGE} #chips-wrapper,
    ${HOME_PAGE} #chips-margin {
        display: none !important;
    }

    ${HOME_PAGE} ytd-rich-grid-renderer > #header {
        margin: 0 !important;
        padding: 0 !important;
        min-height: 0 !important;
    }

    ${HOME_PAGE} ytd-rich-grid-renderer > #contents {
        margin-top: 0 !important;
        padding-top: 4px !important;
    }

    ytd-app:has(${HOME_PAGE}:not([hidden])) #frosted-glass.with-chipbar.ytd-app {
        height: var(--ytd-toolbar-height, 56px) !important;
    }
`

export const initHomeTopicBarHider = createStyleHider(HOME_TOPIC_BAR_CSS)
