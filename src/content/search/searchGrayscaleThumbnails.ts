import { createStyleHider } from "../shared/styleHider";

const SEARCH_GRAYSCALE_THUMBNAILS_CSS = `
    ytd-search :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail) {
        filter: grayscale(100%) !important;
    }
`;

export const initSearchGrayscaleThumbnails = createStyleHider(
    SEARCH_GRAYSCALE_THUMBNAILS_CSS,
);
