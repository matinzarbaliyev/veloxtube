import { createStyleHider } from "../shared/styleHider"

const EMPTY_RELATED_LAYOUT =
    "ytd-watch-flexy #columns:has(#secondary #related):not(:has(#chat-container))" +
    ":not(:has(ytd-playlist-panel-renderer))"

const RELATED_VIDEOS_CSS = `
    ytd-watch-flexy #related {
        display: none !important;
    }

    ${EMPTY_RELATED_LAYOUT} {
        grid-template-columns: minmax(0, 1fr) !important;
    }

    ${EMPTY_RELATED_LAYOUT} #secondary {
        display: none !important;
    }

    ${EMPTY_RELATED_LAYOUT} #primary {
        flex: 1 1 100% !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
    }
`

export const initRelatedVideosHider = createStyleHider(RELATED_VIDEOS_CSS)
