import { createStyleHider } from "../shared/styleHider"

const MIC_BUTTON_CSS = `
    ytd-masthead :is(#voice-search-button, ytd-voice-search-button-renderer) {
        display: none !important;
    }
`

export const initMicButton = createStyleHider(MIC_BUTTON_CSS)
