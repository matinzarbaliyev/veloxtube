import { createStyleHider } from "../shared/styleHider"

const CHANNEL_TABS_SCOPE =
    'ytd-browse[page-subtype="channels"] :is(ytd-tabbed-page-header, ytd-c4-tabbed-header-renderer)'

const PLAYLISTS_TAB_TITLES = [
    '[tab-title="Playlists" i]',
    '[tab-title="Плейлисты" i]',
    '[tab-title="Oynatma listeleri" i]',
].join(",")

const CHANNEL_PLAYLISTS_TAB_CSS = `
    ${CHANNEL_TABS_SCOPE} yt-tab-group-shape yt-tab-shape:is(${PLAYLISTS_TAB_TITLES}),
    ${CHANNEL_TABS_SCOPE} tp-yt-paper-tab:has(a[href$="/playlists"]) {
        display: none !important;
    }
`

export const initChannelPlaylistsTabHider = createStyleHider(CHANNEL_PLAYLISTS_TAB_CSS)
