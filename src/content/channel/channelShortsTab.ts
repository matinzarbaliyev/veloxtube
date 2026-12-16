import { createStyleHider } from "../shared/styleHider"

const CHANNEL_TABS_SCOPE =
    'ytd-browse[page-subtype="channels"] :is(ytd-tabbed-page-header, ytd-c4-tabbed-header-renderer)'

const SHORTS_TAB_TITLES = [
    '[tab-title="Shorts" i]',
    '[tab-title="Courts" i]',
].join(",")

const CHANNEL_SHORTS_TAB_CSS = `
    ${CHANNEL_TABS_SCOPE} yt-tab-group-shape yt-tab-shape:is(${SHORTS_TAB_TITLES}),
    ${CHANNEL_TABS_SCOPE} tp-yt-paper-tab:has(a[href$="/shorts"]) {
        display: none !important;
    }
`

export const initChannelShortsTabHider = createStyleHider(CHANNEL_SHORTS_TAB_CSS)
