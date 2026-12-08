import { createStyleHider } from "../shared/styleHider"

const CHANNEL_WALLPAPER_CSS = `
    ytd-tabbed-page-header :has(> #page-header-banner-sizer),
    ytd-tabbed-page-header #page-header-banner-sizer {
        display: none !important;
    }
`

export const initChannelWallpaperHider = createStyleHider(CHANNEL_WALLPAPER_CSS)
