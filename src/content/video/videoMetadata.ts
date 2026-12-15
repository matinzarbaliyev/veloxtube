import { createStyleHider } from "../shared/styleHider"

const VIDEO_METADATA_CSS = `
    ytd-watch-flexy
        #related
        yt-lockup-view-model:has(a[href*="/watch"])
        yt-lockup-metadata-view-model
        :is(
            .yt-lockup-metadata-view-model__metadata,
            .yt-lockup-metadata-view-model-wiz__metadata,
            .ytLockupMetadataViewModelMetadata,
            .yt-lockup-metadata-view-model__avatar,
            .yt-lockup-metadata-view-model-wiz__avatar,
            .ytLockupMetadataViewModelAvatar,
            yt-decorated-avatar-view-model,
            yt-avatar-stack-view-model,
            yt-content-metadata-view-model,
            .yt-content-metadata-view-model__metadata-row,
            .ytContentMetadataViewModelMetadataText,
            yt-badge-view-model,
            badge-shape,
            .badge-shape-wiz
        ),
    ytd-watch-flexy
        #related
        ytd-compact-video-renderer:has(a[href*="/watch"])
        :is(
            .secondary-metadata,
            ytd-video-meta-block,
            #metadata-line,
            #byline-container,
            #additional-metadata-line,
            .details ytd-badge-supported-renderer
        ) {
        display: none !important;
    }
`

export const initVideoMetadata = createStyleHider(VIDEO_METADATA_CSS)
