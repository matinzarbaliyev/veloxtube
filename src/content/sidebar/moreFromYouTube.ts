import { createStyleHider } from "../shared/styleHider"

const MORE_FROM_YOUTUBE_CSS = `
    ytd-guide-renderer
        ytd-guide-section-renderer:not(:has(a[href="/feed/you"])):has(
            a[href="/premium"],
            a[href^="/premium?"],
            a[href^="https://music.youtube.com"],
            a[href^="https://www.youtubekids.com"],
            a[href^="https://tv.youtube.com"],
            a[href="https://studio.youtube.com/"]
        ) {
        display: none !important;
    }
`

export const initMoreFromYouTube = createStyleHider(MORE_FROM_YOUTUBE_CSS)
