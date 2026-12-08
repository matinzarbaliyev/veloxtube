import { createStyleHider } from "../shared/styleHider"

const SEARCH_CHANNELS_CSS = `
    ytd-item-section-renderer ytd-channel-renderer {
        display: none !important;
    }
`

export const initSearchChannelsHider = createStyleHider(SEARCH_CHANNELS_CSS)
