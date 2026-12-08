import { createStyleHider } from "../shared/styleHider"

const MINI_GUIDE_SUBSCRIPTIONS_CSS = `
    ytd-mini-guide-entry-renderer:has(a#endpoint[href="/feed/subscriptions"]) {
        display: none !important;
    }
`

export const initSubcriptionsButtonHider = createStyleHider(MINI_GUIDE_SUBSCRIPTIONS_CSS)
