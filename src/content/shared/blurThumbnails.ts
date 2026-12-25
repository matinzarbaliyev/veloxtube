export const DEFAULT_BLUR_THUMBNAILS_STRENGTH = 8;
export const MIN_BLUR_THUMBNAILS_STRENGTH = 1;
export const MAX_BLUR_THUMBNAILS_STRENGTH = 50;

export const normalizeBlurStrength = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value.trim())
              : NaN;

    if (!Number.isFinite(parsed) || parsed <= 0) {
        return DEFAULT_BLUR_THUMBNAILS_STRENGTH;
    }

    const whole = Math.floor(parsed);
    if (whole <= 0) {
        return DEFAULT_BLUR_THUMBNAILS_STRENGTH;
    }

    return Math.min(MAX_BLUR_THUMBNAILS_STRENGTH, Math.max(MIN_BLUR_THUMBNAILS_STRENGTH, whole));
};

export const createBlurThumbnailsHider = (
    buildCss: (strengthPx: number) => string,
): ((enabled: boolean, strength?: number) => void) => {
    let styleElement: HTMLStyleElement | null = null;
    let appliedStrength: number | null = null;

    return (enabled: boolean, strength?: number): void => {
        if (!enabled) {
            styleElement?.remove();
            styleElement = null;
            appliedStrength = null;
            return;
        }

        const normalizedStrength = normalizeBlurStrength(strength);
        const root = document.head ?? document.documentElement;
        if (!root) {
            return;
        }

        if (!styleElement) {
            styleElement = document.createElement("style");
        }

        if (!styleElement.isConnected || appliedStrength !== normalizedStrength) {
            styleElement.textContent = buildCss(normalizedStrength);
            appliedStrength = normalizedStrength;
        }

        if (!styleElement.isConnected) {
            root.append(styleElement);
        }
    };
};
