import { createStyleHider } from "../shared/styleHider"

const CHANNEL_PAGE = 'ytd-browse[page-subtype="channels"]'
const HEADER_SCOPE = `${CHANNEL_PAGE} :is(yt-page-header-renderer, ytd-c4-tabbed-header-renderer)`
const SHELF_SCOPE = `${CHANNEL_PAGE} ytd-recognition-shelf-renderer`
const JOIN_WRAPPERS = ":is(button-view-model, yt-button-view-model, ytd-button-renderer)"
const JOIN_LABEL = '[aria-label*="Join" i]'
const JOIN_MARKERS = `:is(${JOIN_LABEL}, .ytSpecButtonShapeNextTonal.ytSpecButtonShapeNextIconLeading, .yt-spec-button-shape-next--tonal.yt-spec-button-shape-next--icon-leading)`

const CHANNEL_JOIN_BUTTON_CSS = `
    ${HEADER_SCOPE} #sponsor-button,
    ${HEADER_SCOPE} ${JOIN_LABEL},
    ${HEADER_SCOPE} ${JOIN_WRAPPERS}:has(${JOIN_MARKERS}),
    ${SHELF_SCOPE} #action-button,
    ${SHELF_SCOPE} ${JOIN_LABEL} {
        display: none !important;
    }
`

export const initChannelJoinButton = createStyleHider(CHANNEL_JOIN_BUTTON_CSS)
