import {
    DEFAULT_BLUR_THUMBNAILS_STRENGTH,
    MAX_BLUR_THUMBNAILS_STRENGTH,
    MIN_BLUR_THUMBNAILS_STRENGTH,
    createBlurThumbnailsHider,
    normalizeBlurStrength,
} from "../shared/blurThumbnails";

export const SEARCH_BLUR_THUMBNAILS_STRENGTH_KEY = "searchBlurThumbnailsStrength" as const;
export const DEFAULT_SEARCH_BLUR_THUMBNAILS_STRENGTH = DEFAULT_BLUR_THUMBNAILS_STRENGTH;
export const MIN_SEARCH_BLUR_THUMBNAILS_STRENGTH = MIN_BLUR_THUMBNAILS_STRENGTH;
export const MAX_SEARCH_BLUR_THUMBNAILS_STRENGTH = MAX_BLUR_THUMBNAILS_STRENGTH;

export const normalizeSearchBlurStrength = normalizeBlurStrength;

export const buildSearchBlurThumbnailsCss = (strengthPx: number): string => `
    ytd-search
        :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail) {
        overflow: hidden !important;
    }

    ytd-search
        :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail)
        :is(img, video) {
        filter: blur(${strengthPx}px) !important;
        scale: 1.08 !important;
    }
`;

export const initSearchBlurThumbnails = createBlurThumbnailsHider(buildSearchBlurThumbnailsCss);
