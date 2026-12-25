import {
    DEFAULT_BLUR_THUMBNAILS_STRENGTH,
    MAX_BLUR_THUMBNAILS_STRENGTH,
    MIN_BLUR_THUMBNAILS_STRENGTH,
    createBlurThumbnailsHider,
    normalizeBlurStrength,
} from "../shared/blurThumbnails";

export const VIDEO_BLUR_THUMBNAILS_STRENGTH_KEY = "videoBlurThumbnailsStrength" as const;
export const DEFAULT_VIDEO_BLUR_THUMBNAILS_STRENGTH = DEFAULT_BLUR_THUMBNAILS_STRENGTH;
export const MIN_VIDEO_BLUR_THUMBNAILS_STRENGTH = MIN_BLUR_THUMBNAILS_STRENGTH;
export const MAX_VIDEO_BLUR_THUMBNAILS_STRENGTH = MAX_BLUR_THUMBNAILS_STRENGTH;

export const normalizeVideoBlurStrength = normalizeBlurStrength;

export const buildVideoBlurThumbnailsCss = (strengthPx: number): string => `
    ytd-watch-flexy #related
        :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail) {
        overflow: hidden !important;
    }

    ytd-watch-flexy #related
        :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail)
        :is(img, video) {
        filter: blur(${strengthPx}px) !important;
        scale: 1.08 !important;
    }
`;

export const initVideoBlurThumbnails = createBlurThumbnailsHider(buildVideoBlurThumbnailsCss);
