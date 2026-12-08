import { createStyleHider } from "../shared/styleHider"

const EXPLORE_LINKS = [
    'a[href="/gaming"]',
    'a[href^="/podcasts"]',
    'a[href^="/feed/podcasts"]',
    'a[href^="/feed/trending"]',
    'a[href^="/feed/explore"]',
    'a[href="/playables"]',
    'a[href^="/feed/storefront"]',
    'a[href^="/paid_memberships"]',
    'a[href="/memberships"]',
].join(",")

const EXPLORE_MENU_CSS = `
    ytd-guide-renderer #sections > ytd-guide-section-renderer:has(${EXPLORE_LINKS}),
    ytd-mini-guide-renderer #items > ytd-mini-guide-entry-renderer:has(${EXPLORE_LINKS}) {
        display: none !important;
    }
`

export const initExploreMenu = createStyleHider(EXPLORE_MENU_CSS)
