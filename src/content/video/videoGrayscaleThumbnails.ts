import { createStyleHider } from "../shared/styleHider";

const VIDEO_GRAYSCALE_THUMBNAILS_CSS = `
    ytd-watch-flexy #related :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail) {
        filter: grayscale(100%) !important;
    }
`;

export const initVideoGrayscaleThumbnails = createStyleHider(
    VIDEO_GRAYSCALE_THUMBNAILS_CSS,
);
