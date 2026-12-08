import { createStyleHider } from "../shared/styleHider"

const HOME_MIX_CARDS_CSS = `
    ytd-browse[page-subtype="home"]
        ytd-rich-grid-renderer
        #contents
        ytd-rich-item-renderer:has(
            a[href*="start_radio=1"],
            [aria-label="Mix" i],
            [title="Mix" i],
            [aria-label="Mix playlist" i],
            [title="Mix playlist" i],
            [aria-label="Play Mix" i],
            [title="Play Mix" i],
            [aria-label="Play the Mix" i],
            [title="Play the Mix" i],
            [aria-label="Play Mixes" i],
            [title="Play Mixes" i],
            [aria-label="Play the Mixes" i],
            [title="Play the Mixes" i],
            [aria-label="Play Mix playlist" i],
            [title="Play Mix playlist" i]
        ) {
        display: none !important;
    }
`

export const initHomeMixes = createStyleHider(HOME_MIX_CARDS_CSS)
