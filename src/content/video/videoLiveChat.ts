import { createStyleHider } from "../shared/styleHider"

const VIDEO_LIVE_CHAT_CSS = `
    ytd-watch-flexy #chat-container,
    ytd-watch-flexy #teaser-carousel {
        display: none !important;
    }
`

export const initLiveChatHider = createStyleHider(VIDEO_LIVE_CHAT_CSS)
