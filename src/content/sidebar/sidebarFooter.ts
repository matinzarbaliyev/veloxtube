import { createStyleHider } from "../shared/styleHider"

const SIDEBAR_FOOTER_CSS = `
    #guide-content ytd-guide-renderer #footer {
        display: none !important;
    }
`

export const initSidebarFooter = createStyleHider(SIDEBAR_FOOTER_CSS)
