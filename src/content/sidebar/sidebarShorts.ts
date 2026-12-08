import { createStyleHider } from "../shared/styleHider"

const SIDEBAR_SHORTS_CSS = `
    ytd-guide-renderer ytd-guide-entry-renderer:has(a[title="Shorts"]),
    ytd-guide-renderer ytd-guide-entry-renderer:has(a[aria-label="Shorts"]),
    ytd-guide-renderer ytd-guide-entry-renderer:has(a[href^="/shorts"]),
    ytd-mini-guide-renderer ytd-mini-guide-entry-renderer:has(a[title="Shorts"]),
    ytd-mini-guide-renderer ytd-mini-guide-entry-renderer:has(a[aria-label="Shorts"]),
    ytd-mini-guide-renderer ytd-mini-guide-entry-renderer:has(a[href^="/shorts"]),
    ytd-mini-guide-renderer ytd-mini-guide-entry-renderer[aria-label="Shorts"] {
        display: none !important;
    }
`

export const initSidebarShorts = createStyleHider(SIDEBAR_SHORTS_CSS)
