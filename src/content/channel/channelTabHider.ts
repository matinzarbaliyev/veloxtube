import { createStyleHider } from "../shared/styleHider"

const CHANNEL_PAGE = 'ytd-browse[page-subtype="channels"]'
const HEADER_TABS = ":is(ytd-tabbed-page-header, ytd-c4-tabbed-header-renderer)"

interface ChannelTabTarget {
    readonly tabTitles: readonly string[]
    readonly legacyHrefs: readonly string[]
}

export const createChannelTabHider = ({ tabTitles, legacyHrefs }: ChannelTabTarget) => {
    const titleSelectors = tabTitles.map((title) => `[tab-title="${title}" i]`).join(",")
    const hrefSelectors = legacyHrefs.map((href) => `a[href$="${href}"]`).join(", ")
    const modernTab = `${HEADER_TABS} yt-tab-group-shape yt-tab-shape`
    const legacyTab = `${HEADER_TABS} tp-yt-paper-tab`

    const css = `
        ${CHANNEL_PAGE} ${modernTab}:is(${titleSelectors}),
        ${CHANNEL_PAGE} ${legacyTab}:has(${hrefSelectors}),
        ${CHANNEL_PAGE}:has(
            ${modernTab}[aria-selected="true"]:is(${titleSelectors}),
            ${legacyTab}[aria-selected="true"]:has(${hrefSelectors})
        ) ytd-two-column-browse-results-renderer {
            display: none !important;
        }
    `

    return createStyleHider(css)
}
