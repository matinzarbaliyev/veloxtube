import { createStyleHider } from "../shared/styleHider"

const CHANNEL_PAGE = 'ytd-browse[page-subtype="channels"]'
const SELECTED_MARKER =
    ':is([aria-selected="true"], .yt-tab-shape-wiz__tab--tab-selected, .iron-selected, [selected])'

interface ChannelTabTarget {
    readonly tabTitles: readonly string[]
    readonly legacyHrefs: readonly string[]
}

export const createChannelTabHider = ({ tabTitles, legacyHrefs }: ChannelTabTarget) => {
    const titleSelectors = tabTitles
        .flatMap((title) => [`[tab-title="${title}" i]`, `[aria-label="${title}" i]`])
        .join(",")
    const hrefSelectors = legacyHrefs.map((href) => `a[href$="${href}"]`).join(", ")
    const modernTab = ":is(yt-tab-shape, yt-tab-shape-wiz)"
    const legacyTab = "tp-yt-paper-tab"
    const activeModernDirect = `${modernTab}:is(${titleSelectors})${SELECTED_MARKER}`
    const activeModernChild = `${modernTab}:is(${titleSelectors}) ${SELECTED_MARKER}`
    const activeLegacy = `${legacyTab}${SELECTED_MARKER} :is(${hrefSelectors})`

    const css = `
        ${CHANNEL_PAGE} :is(${modernTab}, ${legacyTab}) {
            transition: none !important;
        }

        ${CHANNEL_PAGE} :is(yt-tab-group-shape, yt-tab-group-shape-wiz) [class*="slider" i],
        ${CHANNEL_PAGE} :is(.yt-tab-group-shape-wiz__slider, .yt-tab-group-shape__slider, .ytTabGroupShapeSlider, .ytTabGroupShapeWizSlider, #selectionBar) {
            display: none !important;
            transition: none !important;
        }

        ${CHANNEL_PAGE} :is(
            ${modernTab}:is(${SELECTED_MARKER}, :has(${SELECTED_MARKER})),
            ${legacyTab}${SELECTED_MARKER}
        ) {
            box-shadow: inset 0 -2px 0 var(--yt-spec-text-primary, currentColor) !important;
        }

        ${CHANNEL_PAGE} ${modernTab}:is(${titleSelectors}),
        ${CHANNEL_PAGE} ${legacyTab}:has(${hrefSelectors}) {
            display: none !important;
        }

        ${CHANNEL_PAGE}:has(
            ${activeModernDirect},
            ${activeModernChild},
            ${activeLegacy}
        ) ytd-two-column-browse-results-renderer {
            display: none !important;
        }
    `

    return createStyleHider(css)
}
