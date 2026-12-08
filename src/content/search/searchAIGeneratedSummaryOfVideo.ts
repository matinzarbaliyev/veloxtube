import { createStyleHider } from "../shared/styleHider"

const SEARCH_AI_SUMMARIES_CSS = `
    ytd-expandable-metadata-renderer:has(video-summary-content-view-model) {
        display: none !important;
    }
`

export const initSearchAIGeneratedSummariesHider = createStyleHider(SEARCH_AI_SUMMARIES_CSS)
