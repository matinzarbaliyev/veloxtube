import { createStyleHider } from "../shared/styleHider"

const CHANNEL_TABS_SCOPE =
    'ytd-browse[page-subtype="channels"] :is(ytd-tabbed-page-header, ytd-c4-tabbed-header-renderer)'

const POSTS_TAB_TITLES = [
    '[tab-title="Posts" i]',
    '[tab-title="Community" i]',
    '[tab-title="Записи" i]',
    '[tab-title="Сообщество" i]',
    '[tab-title="Публикации" i]',
    '[tab-title="Gönderiler" i]',
    '[tab-title="Topluluk" i]',
    '[tab-title="Beiträge" i]',
    '[tab-title="Publications" i]',
    '[tab-title="Communauté" i]',
].join(",")

const CHANNEL_POSTS_TAB_CSS = `
    ${CHANNEL_TABS_SCOPE} yt-tab-group-shape yt-tab-shape:is(${POSTS_TAB_TITLES}),
    ${CHANNEL_TABS_SCOPE} tp-yt-paper-tab:has(a[href$="/posts"], a[href$="/community"]) {
        display: none !important;
    }
`

export const initChannelPostsTabHider = createStyleHider(CHANNEL_POSTS_TAB_CSS)
