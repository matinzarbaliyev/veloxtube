import { AUTO_UPDATE_DEFAULT, AUTO_UPDATE_KEY } from "../shared/autoUpdateKeys";
import {
    DEFAULT_VIEW_COUNT,
    MAX_VIEW_COUNT,
    parseViewCountInput,
} from "../content/shared/viewCount";
import {
    TRANSCRIPT_SETTINGS_KEY,
    sanitizeTranscriptSettings,
    type TranscriptSettings,
} from "../shared/transcriptSettings";
import {
    CONFIGURATION_MODE_KEY,
    CONFIGURATION_MODE_PROFILES_KEY,
    sanitizeActiveConfigurationMode,
    sanitizeSavedModeProfiles,
    type ConfigurationMode,
    type SavedModeProfiles,
} from "./modes";
import {
    DEFAULT_LOCALE,
    FEATURE_TOGGLE_KEYS,
    LANGUAGE_KEY,
    isLocaleCode,
    isThemeOptionKey,
    type FeatureToggleKey,
    type LocaleCode,
    type ThemeOptionKey,
} from "./i18n";

export const SETTINGS_EXPORT_FORMAT = "veloxtube-settings" as const;
export const SETTINGS_EXPORT_VERSION = 1 as const;
export const SETTINGS_EXPORT_BASENAME = "veloxtube-settings-v1" as const;
export const SETTINGS_EXPORT_EXTENSION = ".json" as const;
export const SETTINGS_EXPORT_FILENAME =
    `${SETTINGS_EXPORT_BASENAME}${SETTINGS_EXPORT_EXTENSION}` as const;

const INVALID_FILENAME_CHARS = new Set(["<", ">", ":", '"', "/", "\\", "|", "?", "*"]);

const replaceInvalidFilenameChars = (value: string): string => {
    let sanitized = "";
    for (const char of value) {
        const code = char.codePointAt(0) ?? 0;
        sanitized += code < 32 || INVALID_FILENAME_CHARS.has(char) ? "-" : char;
    }
    return sanitized;
};

export const sanitizeExportFilename = (rawBaseName: string): string => {
    const trimmed = rawBaseName.trim().replace(/\.json$/i, "");
    const cleaned = replaceInvalidFilenameChars(trimmed).replace(/^[.\s]+|[.\s]+$/g, "");

    const baseName = cleaned.length > 0 ? cleaned : SETTINGS_EXPORT_BASENAME;
    return `${baseName}${SETTINGS_EXPORT_EXTENSION}`;
};

const RELOAD_ON_CHANGE_KEY = "reloadOnChangeEnabled" as const;
const THEME_KEY = "themePreference" as const;
const THEME_DEFAULT: ThemeOptionKey = "system";

const HOME_VIDEO_LIMIT_KEY = "homeVideoLimit" as const;
const HOME_MIN_DURATION_KEY = "homeMinDuration" as const;
const HOME_MAX_DURATION_KEY = "homeMaxDuration" as const;
const HOME_MIN_DURATION_DEFAULT = 12;
const HOME_MIN_VIEWS_KEY = "homeMinViews" as const;
const HOME_MAX_VIEWS_KEY = "homeMaxViews" as const;
const SEARCH_MIN_DURATION_KEY = "searchMinDuration" as const;
const SEARCH_MAX_DURATION_KEY = "searchMaxDuration" as const;
const SEARCH_MIN_DURATION_DEFAULT = 12;
const SEARCH_MIN_VIEWS_KEY = "searchMinViews" as const;
const SEARCH_MAX_VIEWS_KEY = "searchMaxViews" as const;
const VIDEO_RELATED_LIMIT_KEY = "videoRelatedLimit" as const;
const VIDEO_LIMIT_DEFAULT = 0;
const VIDEO_LIMIT_MAX = 999;

const HOME_BLUR_STRENGTH_KEY = "homeBlurThumbnailsStrength" as const;
const SEARCH_BLUR_STRENGTH_KEY = "searchBlurThumbnailsStrength" as const;
const VIDEO_BLUR_STRENGTH_KEY = "videoBlurThumbnailsStrength" as const;
const BLUR_STRENGTH_DEFAULT = 8;
const BLUR_STRENGTH_MIN = 1;
const BLUR_STRENGTH_MAX = 50;

const VIDEO_PLAYBACK_SPEED_KEY = "videoPlaybackSpeed" as const;
const VIDEO_SPEED_DEFAULT = 0;
const VIDEO_SPEED_NORMAL = 1;
const VIDEO_SPEED_MIN = 0.1;
const VIDEO_SPEED_MAX = 16;

export const BOOLEAN_SETTING_KEYS = [
    ...FEATURE_TOGGLE_KEYS,
    RELOAD_ON_CHANGE_KEY,
    AUTO_UPDATE_KEY,
] as const;
export type BooleanSettingKey =
    FeatureToggleKey | typeof RELOAD_ON_CHANGE_KEY | typeof AUTO_UPDATE_KEY;

export const SETTINGS_STORAGE_KEYS = [
    ...BOOLEAN_SETTING_KEYS,
    THEME_KEY,
    LANGUAGE_KEY,
    HOME_VIDEO_LIMIT_KEY,
    HOME_MIN_DURATION_KEY,
    HOME_MAX_DURATION_KEY,
    HOME_MIN_VIEWS_KEY,
    HOME_MAX_VIEWS_KEY,
    SEARCH_MIN_DURATION_KEY,
    SEARCH_MAX_DURATION_KEY,
    SEARCH_MIN_VIEWS_KEY,
    SEARCH_MAX_VIEWS_KEY,
    VIDEO_RELATED_LIMIT_KEY,
    VIDEO_PLAYBACK_SPEED_KEY,
    HOME_BLUR_STRENGTH_KEY,
    SEARCH_BLUR_STRENGTH_KEY,
    VIDEO_BLUR_STRENGTH_KEY,
    CONFIGURATION_MODE_KEY,
    CONFIGURATION_MODE_PROFILES_KEY,
    TRANSCRIPT_SETTINGS_KEY,
] as const;

export type VeloxTubeSettings = {
    readonly [K in BooleanSettingKey]: boolean;
} & {
    readonly [THEME_KEY]: ThemeOptionKey;
    readonly [LANGUAGE_KEY]: LocaleCode;
    readonly [HOME_VIDEO_LIMIT_KEY]: number;
    readonly [HOME_MIN_DURATION_KEY]: number;
    readonly [HOME_MAX_DURATION_KEY]: number;
    readonly [HOME_MIN_VIEWS_KEY]: number;
    readonly [HOME_MAX_VIEWS_KEY]: number;
    readonly [SEARCH_MIN_DURATION_KEY]: number;
    readonly [SEARCH_MAX_DURATION_KEY]: number;
    readonly [SEARCH_MIN_VIEWS_KEY]: number;
    readonly [SEARCH_MAX_VIEWS_KEY]: number;
    readonly [VIDEO_RELATED_LIMIT_KEY]: number;
    readonly [VIDEO_PLAYBACK_SPEED_KEY]: number;
    readonly [HOME_BLUR_STRENGTH_KEY]: number;
    readonly [SEARCH_BLUR_STRENGTH_KEY]: number;
    readonly [VIDEO_BLUR_STRENGTH_KEY]: number;
    readonly [CONFIGURATION_MODE_KEY]: ConfigurationMode;
    readonly [CONFIGURATION_MODE_PROFILES_KEY]: SavedModeProfiles;
    readonly [TRANSCRIPT_SETTINGS_KEY]: TranscriptSettings;
};

export interface SettingsExportPayload {
    readonly format: typeof SETTINGS_EXPORT_FORMAT;
    readonly version: typeof SETTINGS_EXPORT_VERSION;
    readonly exportedAt: string;
    readonly settings: VeloxTubeSettings;
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

const normalizeVideoLimit = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value)
              : VIDEO_LIMIT_DEFAULT;

    if (!Number.isFinite(parsed)) {
        return VIDEO_LIMIT_DEFAULT;
    }

    const wholeLimit = Math.floor(parsed);
    if (wholeLimit <= VIDEO_LIMIT_DEFAULT) {
        return VIDEO_LIMIT_DEFAULT;
    }

    return Math.min(VIDEO_LIMIT_MAX, wholeLimit);
};

const normalizeVideoSpeed = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value.trim().replace(",", "."))
              : VIDEO_SPEED_DEFAULT;

    if (!Number.isFinite(parsed) || parsed <= VIDEO_SPEED_DEFAULT) {
        return VIDEO_SPEED_DEFAULT;
    }

    const clamped = Math.min(VIDEO_SPEED_MAX, Math.max(VIDEO_SPEED_MIN, parsed));

    return clamped === VIDEO_SPEED_NORMAL ? VIDEO_SPEED_DEFAULT : clamped;
};

const normalizeBlurStrength = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value.trim())
              : NaN;

    if (!Number.isFinite(parsed) || parsed <= 0) {
        return BLUR_STRENGTH_DEFAULT;
    }

    const whole = Math.floor(parsed);
    if (whole <= 0) {
        return BLUR_STRENGTH_DEFAULT;
    }

    return Math.min(BLUR_STRENGTH_MAX, Math.max(BLUR_STRENGTH_MIN, whole));
};

const getBooleanDefault = (key: BooleanSettingKey): boolean => {
    if (key === RELOAD_ON_CHANGE_KEY) {
        return true;
    }

    if (key === AUTO_UPDATE_KEY) {
        return AUTO_UPDATE_DEFAULT;
    }

    return false;
};

const sanitizeBooleanSettings = (
    raw: Record<string, unknown>,
): Record<BooleanSettingKey, boolean> => {
    const result = {} as Record<BooleanSettingKey, boolean>;

    for (const key of BOOLEAN_SETTING_KEYS) {
        const value = raw[key];
        result[key] = typeof value === "boolean" ? value : getBooleanDefault(key);
    }

    return result;
};

const sanitizeMaxDurationForMin = (minDuration: number, rawMaxDuration: number): number => {
    if (
        minDuration > VIDEO_LIMIT_DEFAULT &&
        rawMaxDuration > VIDEO_LIMIT_DEFAULT &&
        rawMaxDuration <= minDuration
    ) {
        return minDuration >= VIDEO_LIMIT_MAX ? VIDEO_LIMIT_DEFAULT : minDuration + 1;
    }

    return rawMaxDuration;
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

export const sanitizeSettings = (raw: Record<string, unknown>): VeloxTubeSettings => {
    const booleans = sanitizeBooleanSettings(raw);
    const rawTheme = raw[THEME_KEY];
    const rawLanguage = raw[LANGUAGE_KEY];
    const rawHomeMinDuration = raw[HOME_MIN_DURATION_KEY];
    const homeMinDuration = normalizeVideoLimit(
        rawHomeMinDuration === undefined ? HOME_MIN_DURATION_DEFAULT : rawHomeMinDuration,
    );
    const homeMaxDuration = sanitizeMaxDurationForMin(
        homeMinDuration,
        normalizeVideoLimit(raw[HOME_MAX_DURATION_KEY]),
    );
    const rawSearchMinDuration = raw[SEARCH_MIN_DURATION_KEY];
    const searchMinDuration = normalizeVideoLimit(
        rawSearchMinDuration === undefined ? SEARCH_MIN_DURATION_DEFAULT : rawSearchMinDuration,
    );
    const searchMaxDuration = sanitizeMaxDurationForMin(
        searchMinDuration,
        normalizeVideoLimit(raw[SEARCH_MAX_DURATION_KEY]),
    );
    const homeMinViews = parseViewCountInput(raw[HOME_MIN_VIEWS_KEY]);
    const homeMaxViews = sanitizeMaxViewsForMin(
        homeMinViews,
        parseViewCountInput(raw[HOME_MAX_VIEWS_KEY]),
    );
    const searchMinViews = parseViewCountInput(raw[SEARCH_MIN_VIEWS_KEY]);
    const searchMaxViews = sanitizeMaxViewsForMin(
        searchMinViews,
        parseViewCountInput(raw[SEARCH_MAX_VIEWS_KEY]),
    );

    const configurationModeProfiles = sanitizeSavedModeProfiles(
        raw[CONFIGURATION_MODE_PROFILES_KEY],
    );

    return {
        ...booleans,
        [THEME_KEY]: isThemeOptionKey(rawTheme) ? rawTheme : THEME_DEFAULT,
        [LANGUAGE_KEY]: isLocaleCode(rawLanguage) ? rawLanguage : DEFAULT_LOCALE,
        [HOME_VIDEO_LIMIT_KEY]: normalizeVideoLimit(raw[HOME_VIDEO_LIMIT_KEY]),
        [HOME_MIN_DURATION_KEY]: homeMinDuration,
        [HOME_MAX_DURATION_KEY]: homeMaxDuration,
        [HOME_MIN_VIEWS_KEY]: homeMinViews,
        [HOME_MAX_VIEWS_KEY]: homeMaxViews,
        [SEARCH_MIN_DURATION_KEY]: searchMinDuration,
        [SEARCH_MAX_DURATION_KEY]: searchMaxDuration,
        [SEARCH_MIN_VIEWS_KEY]: searchMinViews,
        [SEARCH_MAX_VIEWS_KEY]: searchMaxViews,
        [VIDEO_RELATED_LIMIT_KEY]: normalizeVideoLimit(raw[VIDEO_RELATED_LIMIT_KEY]),
        [VIDEO_PLAYBACK_SPEED_KEY]: normalizeVideoSpeed(raw[VIDEO_PLAYBACK_SPEED_KEY]),
        [HOME_BLUR_STRENGTH_KEY]: normalizeBlurStrength(raw[HOME_BLUR_STRENGTH_KEY]),
        [SEARCH_BLUR_STRENGTH_KEY]: normalizeBlurStrength(raw[SEARCH_BLUR_STRENGTH_KEY]),
        [VIDEO_BLUR_STRENGTH_KEY]: normalizeBlurStrength(raw[VIDEO_BLUR_STRENGTH_KEY]),
        [CONFIGURATION_MODE_KEY]: sanitizeActiveConfigurationMode(
            raw[CONFIGURATION_MODE_KEY],
            configurationModeProfiles,
        ),
        [CONFIGURATION_MODE_PROFILES_KEY]: configurationModeProfiles,
        [TRANSCRIPT_SETTINGS_KEY]: sanitizeTranscriptSettings(raw[TRANSCRIPT_SETTINGS_KEY]),
    };
};

export const buildSettingsExport = (
    stored: Record<string, unknown>,
    exportedAt: string = new Date().toISOString(),
): SettingsExportPayload => ({
    format: SETTINGS_EXPORT_FORMAT,
    version: SETTINGS_EXPORT_VERSION,
    exportedAt,
    settings: sanitizeSettings(stored),
});

export const serializeSettingsExport = (
    stored: Record<string, unknown>,
    exportedAt?: string,
): string => JSON.stringify(buildSettingsExport(stored, exportedAt), null, 2);

export const parseAndSanitizeSettingsImport = (rawText: string): VeloxTubeSettings => {
    let parsed: unknown;
    try {
        parsed = JSON.parse(rawText);
    } catch {
        throw new Error("Invalid settings JSON");
    }

    if (!isPlainObject(parsed)) {
        throw new Error("Settings payload must be a JSON object");
    }

    if (parsed.format !== SETTINGS_EXPORT_FORMAT) {
        throw new Error("Unsupported settings format");
    }

    if (parsed.version !== SETTINGS_EXPORT_VERSION) {
        throw new Error("Unsupported settings version");
    }

    if (!isPlainObject(parsed.settings)) {
        throw new Error("Missing settings object");
    }

    return sanitizeSettings(parsed.settings);
};
