import { createStyleHider } from "../shared/styleHider"

const HOME_PROFILE_PICTURES_CSS = `
    ytd-browse[page-subtype="home"]
        ytd-rich-grid-renderer
        #contents
        ytd-rich-item-renderer:has(a[href*="/watch"])
        :is(
            .yt-lockup-metadata-view-model__avatar,
            .yt-lockup-metadata-view-model-wiz__avatar,
            .ytLockupMetadataViewModelAvatar,
            yt-decorated-avatar-view-model,
            .ytDecoratedAvatarViewModelHost,
            yt-avatar-stack-view-model,
            .ytAvatarStackViewModelHost,
            yt-avatar-shape,
            #avatar-link,
            #avatar-container,
            #details #avatar
        ) {
        display: none !important;
    }
`

export const initHomeProfilePictures = createStyleHider(HOME_PROFILE_PICTURES_CSS)
