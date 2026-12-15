import { createStyleHider } from "../shared/styleHider"

const VIDEO_MIX_CARDS_CSS = `
    ytd-watch-flexy #related :is(ytd-compact-radio-renderer, ytd-radio-renderer),
    ytd-watch-flexy #related
        :is(
            yt-lockup-view-model,
            ytd-compact-video-renderer,
            ytd-compact-playlist-renderer
        ):has(
            a[href*="start_radio=1"],
            a[href*="?list=RD"],
            a[href*="&list=RD"],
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

export const initVideoMixes = createStyleHider(VIDEO_MIX_CARDS_CSS)
