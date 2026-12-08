import { createStyleHider } from "../shared/styleHider"

const HOME_VIDEO_METADATA_CSS = `
    ytd-browse[page-subtype="home"]
        ytd-rich-grid-renderer
        #contents
        ytd-rich-item-renderer:has(a[href*="/watch"])
        :is(
            ytd-video-meta-block,
            #metadata-line,
            .ytContentMetadataViewModelMetadataText,
            yt-content-metadata-view-model,
            .yt-content-metadata-view-model__metadata-row
        ) {
        display: none !important;
    }
`

export const initHomeVideoMetadata = createStyleHider(HOME_VIDEO_METADATA_CSS)
