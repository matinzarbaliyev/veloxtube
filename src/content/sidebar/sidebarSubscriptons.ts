import { createStyleHider } from "../shared/styleHider"

const SIDEBAR_SUBSCRIPTIONS_MENU_CSS = `
    ytd-guide-section-renderer:has(
        ytd-guide-collapsible-section-entry-renderer a[href="/feed/subscriptions"]
    ) {
        display: none !important;
    }
`

export const initSubcriptionsMenuHider = createStyleHider(SIDEBAR_SUBSCRIPTIONS_MENU_CSS)
