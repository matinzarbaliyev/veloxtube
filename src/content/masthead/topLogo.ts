import { createStyleHider } from "../shared/styleHider"

const TOP_LOGO_CSS = `
    ytd-masthead ytd-topbar-logo-renderer,
    ytd-masthead #logo,
    ytd-masthead #masthead-logo,
    #guide-content #header ytd-topbar-logo-renderer,
    #guide-content #header #logo {
        display: none !important;
    }
`

export const initTopLogo = createStyleHider(TOP_LOGO_CSS)
