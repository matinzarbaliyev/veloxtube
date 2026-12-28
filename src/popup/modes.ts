import {
    CONFIGURATION_MODE_OPTION_KEYS,
    FEATURE_TOGGLE_KEYS,
    isConfigurationModeOptionKey,
    type ConfigurationModeOptionKey,
    type FeatureToggleKey,
} from "./i18n";

export const CONFIGURATION_MODE_KEY = "configurationMode" as const;
export const CONFIGURATION_MODE_PROFILES_KEY = "configurationModeProfiles" as const;

export type ConfigurationMode = ConfigurationModeOptionKey;
export const DEFAULT_CONFIGURATION_MODE: ConfigurationMode = "default";

export { CONFIGURATION_MODE_OPTION_KEYS, type ConfigurationModeOptionKey };

const VIDEO_LIMIT_OFF = 0;
const VIDEO_LIMIT_MAX = 999;
const VIDEO_SPEED_OFF = 0;
const VIDEO_SPEED_NORMAL = 1;
const VIDEO_SPEED_MIN = 0.1;
const VIDEO_SPEED_MAX = 16;
const BLUR_STRENGTH_DEFAULT = 8;
const BLUR_STRENGTH_MIN = 1;
const BLUR_STRENGTH_MAX = 50;

export interface ModeProfileSnapshot extends Readonly<Record<FeatureToggleKey, boolean>> {
    readonly homeVideoLimit: number;
    readonly homeMinDuration: number;
    readonly homeMaxDuration: number;
    readonly searchMinDuration: number;
    readonly searchMaxDuration: number;
    readonly videoRelatedLimit: number;
    readonly videoPlaybackSpeed: number;
    readonly homeBlurThumbnailsStrength: number;
    readonly searchBlurThumbnailsStrength: number;
    readonly videoBlurThumbnailsStrength: number;
}

export interface SavedModeProfiles {
    readonly custom: ModeProfileSnapshot;
}

const buildAllOffFeatureFlags = (): Record<FeatureToggleKey, boolean> => {
    const flags = {} as Record<FeatureToggleKey, boolean>;
    for (const key of FEATURE_TOGGLE_KEYS) {
        flags[key] = false;
    }
    return flags;
};

export const buildAllOffModeProfile = (): ModeProfileSnapshot => ({
    ...buildAllOffFeatureFlags(),
    homeVideoLimit: VIDEO_LIMIT_OFF,
    homeMinDuration: VIDEO_LIMIT_OFF,
    homeMaxDuration: VIDEO_LIMIT_OFF,
    searchMinDuration: VIDEO_LIMIT_OFF,
    searchMaxDuration: VIDEO_LIMIT_OFF,
    videoRelatedLimit: VIDEO_LIMIT_OFF,
    videoPlaybackSpeed: VIDEO_SPEED_OFF,
    homeBlurThumbnailsStrength: BLUR_STRENGTH_DEFAULT,
    searchBlurThumbnailsStrength: BLUR_STRENGTH_DEFAULT,
    videoBlurThumbnailsStrength: BLUR_STRENGTH_DEFAULT,
});

export const NORMAL_MODE_PRESET: ModeProfileSnapshot = {
    ...buildAllOffModeProfile(),
    inFeedAdsEnabled: true,
    homeShortsEnabled: true,
    homeMixesEnabled: true,
    homeYoutubeFeaturedEnabled: true,
    homeYoutubePlayablesEnabled: true,
    searchShortsEnabled: true,
    searchAIGeneratedSummariesEnabled: true,
    videoJoinButtonEnabled: true,
    videoThanksButtonEnabled: true,
    channelJoinButtonEnabled: true,
    sidebarShortsEnabled: true,
    sidebarMoreEnabled: true,
    sidebarFooterEnabled: true,
    homeMinDuration: 12,
    searchMinDuration: 12,
};

export const STUDY_MODE_PRESET: ModeProfileSnapshot = {
    ...buildAllOffModeProfile(),
    homeHomeFeedEnabled: true,
    homeShortsEnabled: true,
    homeTopicBarEnabled: true,
    homeMixesEnabled: true,
    homeYoutubeFeaturedEnabled: true,
    homeYoutubePlayablesEnabled: true,
    searchShortsEnabled: true,
    searchTopicBarEnabled: true,
    searchAIGeneratedSummariesEnabled: true,
    searchGrayscaleThumbnailsEnabled: true,
    searchBlurThumbnailsEnabled: true,
    videoShowRelatedVideosEnabled: true,
    videoShowCommentsEnabled: true,
    videoShowLiveChatEnabled: true,
    videoJoinButtonEnabled: true,
    videoThanksButtonEnabled: true,
    videoShareButtonEnabled: true,
    videoMoreActionsEnabled: true,
    channelShortsTabEnabled: true,
    channelPostsTabEnabled: true,
    channelShortsEnabled: true,
    inFeedAdsEnabled: true,
    sidebarShortsEnabled: true,
    sidebarSubscriptionsMenuEnabled: true,
    sidebarMoreEnabled: true,
    sidebarFooterEnabled: true,
    notificationBellEnabled: true,
    micButtonEnabled: true,
    videoPlaybackSpeed: 1.5,
    searchBlurThumbnailsStrength: 12,
    homeMinDuration: 12,
    searchMinDuration: 12,
};

export const isConfigurationMode = (value: unknown): value is ConfigurationMode =>
    isConfigurationModeOptionKey(value);

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const parseNumericInput = (value: unknown): number | null => {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : null;
    }

    if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value.trim().replace(",", "."));
        return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
};

const sanitizeVideoLimitField = (value: unknown, fallback: number): number => {
    const parsed = parseNumericInput(value);
    if (parsed === null) {
        return fallback;
    }

    const whole = Math.floor(parsed);
    if (whole <= VIDEO_LIMIT_OFF) {
        return VIDEO_LIMIT_OFF;
    }

    return Math.min(VIDEO_LIMIT_MAX, whole);
};

const sanitizeVideoSpeedField = (value: unknown, fallback: number): number => {
    const parsed = parseNumericInput(value);
    if (parsed === null) {
        return fallback;
    }

    if (parsed <= VIDEO_SPEED_OFF) {
        return VIDEO_SPEED_OFF;
    }

    const clamped = Math.min(VIDEO_SPEED_MAX, Math.max(VIDEO_SPEED_MIN, parsed));
    return clamped === VIDEO_SPEED_NORMAL ? VIDEO_SPEED_OFF : clamped;
};

const sanitizeBlurStrengthField = (value: unknown, fallback: number): number => {
    const parsed = parseNumericInput(value);
    if (parsed === null || parsed <= 0) {
        return fallback;
    }

    const whole = Math.floor(parsed);
    if (whole <= 0) {
        return fallback;
    }

    return Math.min(BLUR_STRENGTH_MAX, Math.max(BLUR_STRENGTH_MIN, whole));
};

const sanitizeMaxDurationForMin = (minDuration: number, rawMaxDuration: number): number => {
    if (
        minDuration > VIDEO_LIMIT_OFF &&
        rawMaxDuration > VIDEO_LIMIT_OFF &&
        rawMaxDuration <= minDuration
    ) {
        return minDuration >= VIDEO_LIMIT_MAX ? VIDEO_LIMIT_OFF : minDuration + 1;
    }

    return rawMaxDuration;
};

export const sanitizeModeProfile = (
    raw: unknown,
    fallback: ModeProfileSnapshot,
): ModeProfileSnapshot => {
    const source = isPlainObject(raw) ? raw : {};
    const flags = {} as Record<FeatureToggleKey, boolean>;

    for (const key of FEATURE_TOGGLE_KEYS) {
        const value = source[key];
        flags[key] = typeof value === "boolean" ? value : fallback[key];
    }

    const homeMinDuration = sanitizeVideoLimitField(
        source.homeMinDuration,
        fallback.homeMinDuration,
    );
    const homeMaxDuration = sanitizeMaxDurationForMin(
        homeMinDuration,
        sanitizeVideoLimitField(source.homeMaxDuration, fallback.homeMaxDuration),
    );
    const searchMinDuration = sanitizeVideoLimitField(
        source.searchMinDuration,
        fallback.searchMinDuration,
    );
    const searchMaxDuration = sanitizeMaxDurationForMin(
        searchMinDuration,
        sanitizeVideoLimitField(source.searchMaxDuration, fallback.searchMaxDuration),
    );

    return {
        ...flags,
        homeVideoLimit: sanitizeVideoLimitField(source.homeVideoLimit, fallback.homeVideoLimit),
        homeMinDuration,
        homeMaxDuration,
        searchMinDuration,
        searchMaxDuration,
        videoRelatedLimit: sanitizeVideoLimitField(
            source.videoRelatedLimit,
            fallback.videoRelatedLimit,
        ),
        videoPlaybackSpeed: sanitizeVideoSpeedField(
            source.videoPlaybackSpeed,
            fallback.videoPlaybackSpeed,
        ),
        homeBlurThumbnailsStrength: sanitizeBlurStrengthField(
            source.homeBlurThumbnailsStrength,
            fallback.homeBlurThumbnailsStrength,
        ),
        searchBlurThumbnailsStrength: sanitizeBlurStrengthField(
            source.searchBlurThumbnailsStrength,
            fallback.searchBlurThumbnailsStrength,
        ),
        videoBlurThumbnailsStrength: sanitizeBlurStrengthField(
            source.videoBlurThumbnailsStrength,
            fallback.videoBlurThumbnailsStrength,
        ),
    };
};

export const sanitizeSavedModeProfiles = (raw: unknown): SavedModeProfiles => {
    const source = isPlainObject(raw) ? raw : {};
    return {
        custom: sanitizeModeProfile(source.custom, buildAllOffModeProfile()),
    };
};

export const resolveModePreset = (
    mode: ConfigurationMode,
    savedProfiles: SavedModeProfiles,
): ModeProfileSnapshot => {
    switch (mode) {
        case "default":
            return buildAllOffModeProfile();
        case "normal":
            return NORMAL_MODE_PRESET;
        case "study":
            return STUDY_MODE_PRESET;
        case "custom":
            return savedProfiles.custom;
    }
};
