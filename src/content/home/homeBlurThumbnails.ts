export const HOME_BLUR_THUMBNAILS_STRENGTH_KEY = "homeBlurThumbnailsStrength" as const;
export const DEFAULT_HOME_BLUR_THUMBNAILS_STRENGTH = 8;
export const MIN_HOME_BLUR_THUMBNAILS_STRENGTH = 1;
export const MAX_HOME_BLUR_THUMBNAILS_STRENGTH = 50;

export const normalizeHomeBlurStrength = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value.trim())
              : NaN;

    if (!Number.isFinite(parsed) || parsed <= 0) {
        return DEFAULT_HOME_BLUR_THUMBNAILS_STRENGTH;
    }

    const whole = Math.floor(parsed);
    if (whole <= 0) {
        return DEFAULT_HOME_BLUR_THUMBNAILS_STRENGTH;
    }

    return Math.min(
        MAX_HOME_BLUR_THUMBNAILS_STRENGTH,
        Math.max(MIN_HOME_BLUR_THUMBNAILS_STRENGTH, whole),
    );
};

export const buildHomeBlurThumbnailsCss = (strengthPx: number): string => `
    ytd-browse[page-subtype="home"]
        ytd-rich-grid-renderer
        :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail) {
        overflow: hidden !important;
    }

    ytd-browse[page-subtype="home"]
        ytd-rich-grid-renderer
        :is(yt-thumbnail-view-model, ytd-thumbnail, ytd-playlist-thumbnail)
        :is(img, video, .ytThumbnailViewModelImage, yt-image, yt-img-shadow) {
        filter: blur(${strengthPx}px) !important;
        transform: scale(1.06) !important;
    }
`;

let styleElement: HTMLStyleElement | null = null;
let appliedStrength: number | null = null;

export const initHomeBlurThumbnails = (enabled: boolean, strength?: number): void => {
    if (!enabled) {
        styleElement?.remove();
        styleElement = null;
        appliedStrength = null;
        return;
    }

    const normalizedStrength = normalizeHomeBlurStrength(strength);
    const root = document.head ?? document.documentElement;
    if (!root) {
        return;
    }

    if (!styleElement) {
        styleElement = document.createElement("style");
    }

    if (!styleElement.isConnected || appliedStrength !== normalizedStrength) {
        styleElement.textContent = buildHomeBlurThumbnailsCss(normalizedStrength);
        appliedStrength = normalizedStrength;
    }

    if (!styleElement.isConnected) {
        root.append(styleElement);
    }
};
