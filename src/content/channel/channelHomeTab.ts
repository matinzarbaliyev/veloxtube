import { createStyleHider } from "../shared/styleHider"

const CHANNEL_TABS_SCOPE =
    'ytd-browse[page-subtype="channels"] :is(ytd-tabbed-page-header, ytd-c4-tabbed-header-renderer)'

const HOME_TAB_TITLES = [
    '[tab-title="Home" i]',
    '[tab-title="Главная" i]',
    '[tab-title="Ana Sayfa" i]',
    '[tab-title="Anasayfa" i]',
    '[tab-title="Startseite" i]',
    '[tab-title="Übersicht" i]',
    '[tab-title="Accueil" i]',
].join(",")

const CHANNEL_HOME_TAB_CSS = `
    ${CHANNEL_TABS_SCOPE} yt-tab-group-shape yt-tab-shape:is(${HOME_TAB_TITLES}),
    ${CHANNEL_TABS_SCOPE} tp-yt-paper-tab:has(a[href$="/featured"]) {
        display: none !important;
    }
`

export const initChannelHomeTabHider = createStyleHider(CHANNEL_HOME_TAB_CSS)
