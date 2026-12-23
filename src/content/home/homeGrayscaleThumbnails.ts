import { createStyleHider } from "../shared/styleHider";

const HOME_GRAYSCALE_THUMBNAILS_CSS = `
    ytd-browse[page-subtype="home"]
        ytd-rich-grid-renderer
        :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail) {
        filter: grayscale(100%) !important;
    }
`;

export const initHomeGrayscaleThumbnails = createStyleHider(
    HOME_GRAYSCALE_THUMBNAILS_CSS,
);
