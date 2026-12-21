export const DEFAULT_VIDEO_DURATION_MINUTES = 0;
export const MAX_VIDEO_DURATION_MINUTES = 999;

const DURATION_BADGE_SELECTORS = [
    "yt-thumbnail-badge-view-model .yt-badge-shape__text",
    "yt-thumbnail-overlay-badge-view-model .yt-badge-shape__text",
    "yt-thumbnail-badge-view-model badge-shape",
    "ytd-thumbnail-overlay-time-status-renderer #text",
    "ytd-thumbnail-overlay-time-status-renderer span",
] as const;

const LIVE_OR_UPCOMING_INDICATOR_SELECTOR = [
    "[is-live-video]",
    ".yt-badge-shape--thumbnail-live",
    ".badge-shape-wiz--thumbnail-live",
    'ytd-thumbnail-overlay-time-status-renderer[overlay-style="LIVE"]',
    'ytd-thumbnail-overlay-time-status-renderer[overlay-style="UPCOMING"]',
].join(", ");

const HYDRATED_BADGE_CONTAINER_SELECTOR =
    "yt-thumbnail-badge-view-model, ytd-thumbnail-overlay-time-status-renderer";

const DURATION_TIMESTAMP_PATTERN = /^\d{1,3}(?::\d{2}){1,3}$/;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const SECONDS_PER_DAY = 86400;
const HOURS_PER_DAY = 24;

export const normalizeVideoDurationMinutes = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value)
              : DEFAULT_VIDEO_DURATION_MINUTES;

    if (!Number.isFinite(parsed)) {
        return DEFAULT_VIDEO_DURATION_MINUTES;
    }

    const wholeMinutes = Math.floor(parsed);
    if (wholeMinutes <= DEFAULT_VIDEO_DURATION_MINUTES) {
        return DEFAULT_VIDEO_DURATION_MINUTES;
    }

    return Math.min(MAX_VIDEO_DURATION_MINUTES, wholeMinutes);
};

export const parseVideoDurationSeconds = (rawText: string): number | null => {
    const trimmed = rawText.trim();
    if (!DURATION_TIMESTAMP_PATTERN.test(trimmed)) {
        return null;
    }

    const segments = trimmed.split(":").map(Number);

    if (segments.length === 2) {
        const [minutes, seconds] = segments as [number, number];
        if (seconds >= SECONDS_PER_MINUTE) {
            return null;
        }
        return minutes * SECONDS_PER_MINUTE + seconds;
    }

    if (segments.length === 3) {
        const [hours, minutes, seconds] = segments as [number, number, number];
        if (minutes >= SECONDS_PER_MINUTE || seconds >= SECONDS_PER_MINUTE) {
            return null;
        }
        return hours * SECONDS_PER_HOUR + minutes * SECONDS_PER_MINUTE + seconds;
    }

    if (segments.length === 4) {
        const [days, hours, minutes, seconds] = segments as [number, number, number, number];
        if (
            hours >= HOURS_PER_DAY ||
            minutes >= SECONDS_PER_MINUTE ||
            seconds >= SECONDS_PER_MINUTE
        ) {
            return null;
        }
        return (
            days * SECONDS_PER_DAY +
            hours * SECONDS_PER_HOUR +
            minutes * SECONDS_PER_MINUTE +
            seconds
        );
    }

    return null;
};

export const isDurationWithinBounds = (
    durationSeconds: number,
    minMinutes: number,
    maxMinutes: number,
): boolean => {
    if (minMinutes > 0 && maxMinutes > 0) {
        const lowerSeconds = Math.min(minMinutes, maxMinutes) * SECONDS_PER_MINUTE;
        const upperSeconds = Math.max(minMinutes, maxMinutes) * SECONDS_PER_MINUTE;
        return durationSeconds >= lowerSeconds && durationSeconds <= upperSeconds;
    }

    if (minMinutes > 0) {
        return durationSeconds >= minMinutes * SECONDS_PER_MINUTE;
    }

    if (maxMinutes > 0) {
        return durationSeconds <= maxMinutes * SECONDS_PER_MINUTE;
    }

    return true;
};

export const extractCardDurationSeconds = (card: Element): number | null => {
    for (const selector of DURATION_BADGE_SELECTORS) {
        for (const badge of card.querySelectorAll(selector)) {
            const parsed = parseVideoDurationSeconds(badge.textContent ?? "");
            if (parsed !== null) {
                return parsed;
            }
        }
    }

    return null;
};

export const hasNonDurationBadge = (card: Element): boolean => {
    if (card.querySelector(LIVE_OR_UPCOMING_INDICATOR_SELECTOR) !== null) {
        return true;
    }

    for (const badge of card.querySelectorAll(HYDRATED_BADGE_CONTAINER_SELECTOR)) {
        if ((badge.textContent ?? "").trim() !== "") {
            return true;
        }
    }

    return false;
};
