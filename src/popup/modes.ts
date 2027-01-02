import {
    DEFAULT_VIEW_COUNT,
    MAX_VIEW_COUNT,
    parseViewCountInput,
} from "../content/shared/viewCount";
import {
    CONFIGURATION_MODE_OPTION_KEYS,
    FEATURE_TOGGLE_KEYS,
    type ConfigurationModeOptionKey,
    type FeatureToggleKey,
} from "./i18n";

export const CONFIGURATION_MODE_KEY = "configurationMode" as const;
export const CONFIGURATION_MODE_PROFILES_KEY = "configurationModeProfiles" as const;

export type ConfigurationMode = string;
export const DEFAULT_CONFIGURATION_MODE: ConfigurationMode = "default";
export const BUILTIN_MODE_IDS = ["default", "normal", "study", "custom"] as const;
export type BuiltinModeId = (typeof BUILTIN_MODE_IDS)[number];

export { CONFIGURATION_MODE_OPTION_KEYS, type ConfigurationModeOptionKey };

const BUILTIN_MODE_ID_SET: ReadonlySet<string> = new Set(BUILTIN_MODE_IDS);
const MODE_NAME_MAX_LENGTH = 32;
const DEFAULT_CUSTOM_MODE_NAME = "Custom";
let customModeIdCounter = 0;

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
    readonly homeMinViews: number;
    readonly homeMaxViews: number;
    readonly searchMinDuration: number;
    readonly searchMaxDuration: number;
    readonly searchMinViews: number;
    readonly searchMaxViews: number;
    readonly videoRelatedLimit: number;
    readonly videoPlaybackSpeed: number;
    readonly homeBlurThumbnailsStrength: number;
    readonly searchBlurThumbnailsStrength: number;
    readonly videoBlurThumbnailsStrength: number;
}

export interface CustomModeEntry {
    readonly id: string;
    readonly name: string;
    readonly profile: ModeProfileSnapshot;
}

export interface SavedModeProfiles {
    readonly normal: ModeProfileSnapshot;
    readonly study: ModeProfileSnapshot;
    readonly custom: ModeProfileSnapshot;
    readonly customModes: ReadonlyArray<CustomModeEntry>;
}

export type ModeKind = "default" | "builtin" | "custom";

export interface AvailableMode {
    readonly id: string;
    readonly name: string;
    readonly kind: ModeKind;
    readonly profile: ModeProfileSnapshot;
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
    homeMinViews: DEFAULT_VIEW_COUNT,
    homeMaxViews: DEFAULT_VIEW_COUNT,
    searchMinDuration: VIDEO_LIMIT_OFF,
    searchMaxDuration: VIDEO_LIMIT_OFF,
    searchMinViews: DEFAULT_VIEW_COUNT,
    searchMaxViews: DEFAULT_VIEW_COUNT,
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
    typeof value === "string" && value.trim().length > 0;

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

const sanitizeViewCountField = (value: unknown, fallback: number): number => {
    if (value === undefined || value === null) {
        return fallback;
    }

    if (typeof value === "number") {
        if (!Number.isFinite(value) || value <= DEFAULT_VIEW_COUNT) {
            return DEFAULT_VIEW_COUNT;
        }
        return Math.min(MAX_VIEW_COUNT, Math.floor(value));
    }

    if (typeof value === "string") {
        if (value.trim() === "") {
            return DEFAULT_VIEW_COUNT;
        }
        return parseViewCountInput(value);
    }

    return fallback;
};

const sanitizeMaxViewsForMin = (minViews: number, rawMaxViews: number): number => {
    if (
        minViews > DEFAULT_VIEW_COUNT &&
        rawMaxViews > DEFAULT_VIEW_COUNT &&
        rawMaxViews <= minViews
    ) {
        return minViews >= MAX_VIEW_COUNT ? DEFAULT_VIEW_COUNT : minViews + 1;
    }

    return rawMaxViews;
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
    const homeMinViews = sanitizeViewCountField(source.homeMinViews, fallback.homeMinViews);
    const homeMaxViews = sanitizeMaxViewsForMin(
        homeMinViews,
        sanitizeViewCountField(source.homeMaxViews, fallback.homeMaxViews),
    );
    const searchMinViews = sanitizeViewCountField(source.searchMinViews, fallback.searchMinViews);
    const searchMaxViews = sanitizeMaxViewsForMin(
        searchMinViews,
        sanitizeViewCountField(source.searchMaxViews, fallback.searchMaxViews),
    );

    return {
        ...flags,
        homeVideoLimit: sanitizeVideoLimitField(source.homeVideoLimit, fallback.homeVideoLimit),
        homeMinDuration,
        homeMaxDuration,
        homeMinViews,
        homeMaxViews,
        searchMinDuration,
        searchMaxDuration,
        searchMinViews,
        searchMaxViews,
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

const sanitizeModeName = (rawName: unknown): string | null => {
    if (typeof rawName !== "string") {
        return null;
    }

    const trimmed = rawName.trim().slice(0, MODE_NAME_MAX_LENGTH);
    return trimmed.length > 0 ? trimmed : null;
};

const sanitizeCustomModes = (rawCustomModes: unknown): ReadonlyArray<CustomModeEntry> => {
    if (!Array.isArray(rawCustomModes)) {
        return [];
    }

    const seenIds = new Set<string>(BUILTIN_MODE_ID_SET);
    const entries: CustomModeEntry[] = [];
    const allOff = buildAllOffModeProfile();

    for (const item of rawCustomModes) {
        if (!isPlainObject(item) || typeof item.id !== "string") {
            continue;
        }

        const id = item.id.trim();
        if (id.length === 0 || seenIds.has(id)) {
            continue;
        }

        const name = sanitizeModeName(item.name);
        if (name === null) {
            continue;
        }

        seenIds.add(id);
        entries.push({
            id,
            name,
            profile: sanitizeModeProfile(item.profile, allOff),
        });
    }

    return entries;
};

export const sanitizeSavedModeProfiles = (raw: unknown): SavedModeProfiles => {
    const source = isPlainObject(raw) ? raw : {};
    return {
        normal: sanitizeModeProfile(source.normal, NORMAL_MODE_PRESET),
        study: sanitizeModeProfile(source.study, STUDY_MODE_PRESET),
        custom: sanitizeModeProfile(source.custom, buildAllOffModeProfile()),
        customModes: sanitizeCustomModes(source.customModes),
    };
};

export const sanitizeActiveConfigurationMode = (
    rawMode: unknown,
    savedProfiles: SavedModeProfiles,
): ConfigurationMode => {
    if (typeof rawMode !== "string") {
        return DEFAULT_CONFIGURATION_MODE;
    }

    if (BUILTIN_MODE_ID_SET.has(rawMode)) {
        return rawMode;
    }

    const matchesCustom = savedProfiles.customModes.some((entry) => entry.id === rawMode);
    return matchesCustom ? rawMode : DEFAULT_CONFIGURATION_MODE;
};

export const getAvailableModes = (
    savedProfiles: SavedModeProfiles,
    modeLabels: Readonly<Record<BuiltinModeId, string>>,
): ReadonlyArray<AvailableMode> => [
    {
        id: "default",
        name: modeLabels.default,
        kind: "default",
        profile: buildAllOffModeProfile(),
    },
    {
        id: "normal",
        name: modeLabels.normal,
        kind: "builtin",
        profile: savedProfiles.normal,
    },
    {
        id: "study",
        name: modeLabels.study,
        kind: "builtin",
        profile: savedProfiles.study,
    },
    {
        id: "custom",
        name: modeLabels.custom,
        kind: "builtin",
        profile: savedProfiles.custom,
    },
    ...savedProfiles.customModes.map((entry) => ({
        id: entry.id,
        name: entry.name,
        kind: "custom" as const,
        profile: entry.profile,
    })),
];

const generateUniqueCustomModeId = (savedProfiles: SavedModeProfiles): string => {
    const existingIds = new Set<string>(BUILTIN_MODE_ID_SET);
    for (const entry of savedProfiles.customModes) {
        existingIds.add(entry.id);
    }

    const timestamp = Date.now();
    let candidateId = `custom-${timestamp}-${++customModeIdCounter}`;
    while (existingIds.has(candidateId)) {
        candidateId = `custom-${timestamp}-${++customModeIdCounter}`;
    }
    return candidateId;
};

export const createCustomMode = (
    savedProfiles: SavedModeProfiles,
    rawName: string,
    baseProfile?: ModeProfileSnapshot,
): { savedProfiles: SavedModeProfiles; created: CustomModeEntry } => {
    const name = sanitizeModeName(rawName) ?? DEFAULT_CUSTOM_MODE_NAME;
    const allOff = buildAllOffModeProfile();
    const created: CustomModeEntry = {
        id: generateUniqueCustomModeId(savedProfiles),
        name,
        profile: sanitizeModeProfile(baseProfile ?? allOff, allOff),
    };

    return {
        savedProfiles: {
            ...savedProfiles,
            customModes: [...savedProfiles.customModes, created],
        },
        created,
    };
};

export const updateModeProfile = (
    savedProfiles: SavedModeProfiles,
    modeId: string,
    nextProfile: ModeProfileSnapshot,
): SavedModeProfiles => {
    if (modeId === DEFAULT_CONFIGURATION_MODE) {
        return savedProfiles;
    }

    if (modeId === "normal") {
        return {
            ...savedProfiles,
            normal: sanitizeModeProfile(nextProfile, savedProfiles.normal),
        };
    }

    if (modeId === "study") {
        return {
            ...savedProfiles,
            study: sanitizeModeProfile(nextProfile, savedProfiles.study),
        };
    }

    if (modeId === "custom") {
        return {
            ...savedProfiles,
            custom: sanitizeModeProfile(nextProfile, savedProfiles.custom),
        };
    }

    const targetIndex = savedProfiles.customModes.findIndex((entry) => entry.id === modeId);
    if (targetIndex === -1) {
        return savedProfiles;
    }

    const target = savedProfiles.customModes[targetIndex];
    if (!target) {
        return savedProfiles;
    }
    const updatedProfile = sanitizeModeProfile(nextProfile, target.profile);
    return {
        ...savedProfiles,
        customModes: savedProfiles.customModes.map((entry, index) =>
            index === targetIndex ? { ...entry, profile: updatedProfile } : entry,
        ),
    };
};

export const renameCustomMode = (
    savedProfiles: SavedModeProfiles,
    modeId: string,
    rawName: string,
): SavedModeProfiles => {
    const name = sanitizeModeName(rawName);
    if (name === null) {
        return savedProfiles;
    }

    const hasTarget = savedProfiles.customModes.some((entry) => entry.id === modeId);
    if (!hasTarget) {
        return savedProfiles;
    }

    return {
        ...savedProfiles,
        customModes: savedProfiles.customModes.map((entry) =>
            entry.id === modeId ? { ...entry, name } : entry,
        ),
    };
};

export const deleteCustomMode = (
    savedProfiles: SavedModeProfiles,
    modeId: string,
    activeModeId: string,
): { savedProfiles: SavedModeProfiles; nextActiveModeId: string } => {
    const filtered = savedProfiles.customModes.filter((entry) => entry.id !== modeId);
    if (filtered.length === savedProfiles.customModes.length) {
        return { savedProfiles, nextActiveModeId: activeModeId };
    }

    return {
        savedProfiles: {
            ...savedProfiles,
            customModes: filtered,
        },
        nextActiveModeId: activeModeId === modeId ? DEFAULT_CONFIGURATION_MODE : activeModeId,
    };
};

export const resetBuiltinMode = (
    savedProfiles: SavedModeProfiles,
    modeId: "normal" | "study" | "custom",
): SavedModeProfiles => {
    if (modeId === "normal") {
        return {
            ...savedProfiles,
            normal: sanitizeModeProfile(NORMAL_MODE_PRESET, NORMAL_MODE_PRESET),
        };
    }

    if (modeId === "study") {
        return {
            ...savedProfiles,
            study: sanitizeModeProfile(STUDY_MODE_PRESET, STUDY_MODE_PRESET),
        };
    }

    return {
        ...savedProfiles,
        custom: buildAllOffModeProfile(),
    };
};

const MODE_NUMERIC_KEYS = [
    "homeVideoLimit",
    "homeMinDuration",
    "homeMaxDuration",
    "searchMinDuration",
    "searchMaxDuration",
    "videoRelatedLimit",
    "videoPlaybackSpeed",
    "homeBlurThumbnailsStrength",
    "searchBlurThumbnailsStrength",
    "videoBlurThumbnailsStrength",
] as const;

export interface ModeProfileSummary {
    readonly enabledToggleCount: number;
    readonly hasNumericOverrides: boolean;
    readonly videoPlaybackSpeed: number;
    readonly minDuration: number | null;
}

export const areModeProfilesEqual = (a: ModeProfileSnapshot, b: ModeProfileSnapshot): boolean => {
    for (const key of FEATURE_TOGGLE_KEYS) {
        if (a[key] !== b[key]) {
            return false;
        }
    }

    for (const key of MODE_NUMERIC_KEYS) {
        if (a[key] !== b[key]) {
            return false;
        }
    }

    return true;
};

export const isBuiltinModeModified = (
    modeId: "normal" | "study" | "custom",
    savedProfiles: SavedModeProfiles,
): boolean => {
    const factoryProfile =
        modeId === "normal"
            ? NORMAL_MODE_PRESET
            : modeId === "study"
              ? STUDY_MODE_PRESET
              : buildAllOffModeProfile();

    return !areModeProfilesEqual(savedProfiles[modeId], factoryProfile);
};

export const summarizeModeProfile = (profile: ModeProfileSnapshot): ModeProfileSummary => {
    let enabledToggleCount = 0;
    for (const key of FEATURE_TOGGLE_KEYS) {
        if (profile[key]) {
            enabledToggleCount += 1;
        }
    }

    const hasNumericOverrides =
        profile.homeVideoLimit > VIDEO_LIMIT_OFF ||
        profile.homeMinDuration > VIDEO_LIMIT_OFF ||
        profile.homeMaxDuration > VIDEO_LIMIT_OFF ||
        profile.searchMinDuration > VIDEO_LIMIT_OFF ||
        profile.searchMaxDuration > VIDEO_LIMIT_OFF ||
        profile.videoRelatedLimit > VIDEO_LIMIT_OFF ||
        profile.videoPlaybackSpeed > VIDEO_SPEED_OFF ||
        profile.homeBlurThumbnailsStrength !== BLUR_STRENGTH_DEFAULT ||
        profile.searchBlurThumbnailsStrength !== BLUR_STRENGTH_DEFAULT ||
        profile.videoBlurThumbnailsStrength !== BLUR_STRENGTH_DEFAULT;

    const minDuration =
        profile.homeMinDuration > VIDEO_LIMIT_OFF
            ? profile.homeMinDuration
            : profile.searchMinDuration > VIDEO_LIMIT_OFF
              ? profile.searchMinDuration
              : null;

    return {
        enabledToggleCount,
        hasNumericOverrides,
        videoPlaybackSpeed: profile.videoPlaybackSpeed,
        minDuration,
    };
};

const BUILTIN_MODE_FALLBACK_NAMES: Readonly<Record<BuiltinModeId, string>> = {
    default: "Default",
    normal: "Normal",
    study: "Study",
    custom: "Custom",
};

export const duplicateMode = (
    savedProfiles: SavedModeProfiles,
    sourceModeId: string,
    copySuffix: string,
): { savedProfiles: SavedModeProfiles; created: CustomModeEntry } => {
    const customSource = savedProfiles.customModes.find((entry) => entry.id === sourceModeId);
    const sourceName =
        customSource?.name ??
        (sourceModeId in BUILTIN_MODE_FALLBACK_NAMES
            ? BUILTIN_MODE_FALLBACK_NAMES[sourceModeId as BuiltinModeId]
            : DEFAULT_CUSTOM_MODE_NAME);
    const sourceProfile = resolveModePreset(sourceModeId, savedProfiles);
    const normalizedSuffix = copySuffix.trim() || "Copy";
    const suffixPart = ` (${normalizedSuffix})`;
    const maxBaseLength = Math.max(0, MODE_NAME_MAX_LENGTH - suffixPart.length);
    const truncatedBase = sourceName.slice(0, maxBaseLength).trimEnd();
    const duplicatedName = `${truncatedBase}${suffixPart}`.slice(0, MODE_NAME_MAX_LENGTH);

    return createCustomMode(savedProfiles, duplicatedName, sourceProfile);
};

export const moveCustomMode = (
    savedProfiles: SavedModeProfiles,
    modeId: string,
    direction: "up" | "down",
): SavedModeProfiles => {
    const index = savedProfiles.customModes.findIndex((entry) => entry.id === modeId);
    if (index === -1) {
        return savedProfiles;
    }

    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= savedProfiles.customModes.length) {
        return savedProfiles;
    }

    const nextModes = [...savedProfiles.customModes];
    const current = nextModes[index];
    const neighbor = nextModes[targetIndex];
    if (!current || !neighbor) {
        return savedProfiles;
    }

    nextModes[index] = neighbor;
    nextModes[targetIndex] = current;

    return {
        ...savedProfiles,
        customModes: nextModes,
    };
};

export const resolveModePreset = (
    modeId: ConfigurationMode,
    savedProfiles: SavedModeProfiles,
): ModeProfileSnapshot => {
    if (modeId === DEFAULT_CONFIGURATION_MODE) {
        return buildAllOffModeProfile();
    }

    if (modeId === "normal") {
        return savedProfiles.normal;
    }

    if (modeId === "study") {
        return savedProfiles.study;
    }

    if (modeId === "custom") {
        return savedProfiles.custom;
    }

    const customEntry = savedProfiles.customModes.find((entry) => entry.id === modeId);
    return customEntry ? customEntry.profile : buildAllOffModeProfile();
};
