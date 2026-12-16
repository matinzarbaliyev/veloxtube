import { createStyleHider } from "../shared/styleHider"

const CHANNEL_TABS_SCOPE =
    'ytd-browse[page-subtype="channels"] :is(ytd-tabbed-page-header, ytd-c4-tabbed-header-renderer)'

const VIDEOS_TAB_TITLES = [
    '[tab-title="Videos" i]',
    '[tab-title="Видео" i]',
    '[tab-title="Videolar" i]',
    '[tab-title="Vidéos" i]',
].join(",")

const CHANNEL_VIDEOS_TAB_CSS = `
    ${CHANNEL_TABS_SCOPE} yt-tab-group-shape yt-tab-shape:is(${VIDEOS_TAB_TITLES}),
    ${CHANNEL_TABS_SCOPE} tp-yt-paper-tab:has(a[href$="/videos"]) {
        display: none !important;
    }
`

export const initChannelVideosTabHider = createStyleHider(CHANNEL_VIDEOS_TAB_CSS)
