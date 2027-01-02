import {
    DEFAULT_VIEW_COUNT,
    MAX_VIEW_COUNT,
    formatViewCountCompact,
    parseViewCountInput,
} from "../content/shared/viewCount";
import { AUTO_UPDATE_DEFAULT, AUTO_UPDATE_KEY } from "../shared/autoUpdateKeys";
import {
    EXTRACT_VIDEO_TRANSCRIPT_MESSAGE,
    buildTranscriptFilename,
    formatTranscriptSegments,
    type TranscriptExtractionResult,
    type TranscriptFormat,
} from "../content/extra/videoTranscript";
import {
    DEFAULT_TRANSCRIPT_SETTINGS,
    TRANSCRIPT_SETTINGS_KEY,
    applyTranscriptReplacements,
    createTranscriptRule,
    deleteTranscriptRule,
    moveTranscriptRule,
    sanitizeTranscriptSettings,
    updateTranscriptRule,
    type TranscriptReplacementRule,
    type TranscriptSettings,
} from "../shared/transcriptSettings";
import {
    DEFAULT_LOCALE,
    FEATURE_TOGGLE_KEYS,
    LANGUAGE_KEY,
    TRANSLATIONS,
    applyTranslations,
    isThemeOptionKey,
    renderLanguageMenu,
    resolveInitialLocale,
    type FeatureToggleKey,
    type LocaleCode,
    type SectionKey,
} from "./i18n";
import {
    CONFIGURATION_MODE_KEY,
    CONFIGURATION_MODE_PROFILES_KEY,
    DEFAULT_CONFIGURATION_MODE,
    areModeProfilesEqual,
    buildAllOffModeProfile,
    createCustomMode,
    deleteCustomMode,
    duplicateMode,
    getAvailableModes,
    isBuiltinModeModified,
    moveCustomMode,
    renameCustomMode,
    resetBuiltinMode,
    resolveModePreset,
    sanitizeActiveConfigurationMode,
    sanitizeModeProfile,
    sanitizeSavedModeProfiles,
    summarizeModeProfile,
    updateModeProfile,
    type AvailableMode,
    type ConfigurationMode,
    type ModeProfileSnapshot,
    type SavedModeProfiles,
} from "./modes";
import {
    SETTINGS_EXPORT_BASENAME,
    SETTINGS_STORAGE_KEYS,
    parseAndSanitizeSettingsImport,
    sanitizeExportFilename,
    serializeSettingsExport,
    type VeloxTubeSettings,
} from "./settingsTransfer";

document.documentElement.dataset.theme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

const KEYS = [
    "homeShortsEnabled",
    "homeVideoMetadataEnabled",
    "homeProfilePicturesEnabled",
    "homeGrayscaleThumbnailsEnabled",
    "homeBlurThumbnailsEnabled",
    "homeMixesEnabled",
    "homeYoutubeFeaturedEnabled",
    "homeHomeFeedEnabled",
    "homeSubscriptionsButtonEnabled",
    "homeYoutubePlayablesEnabled",
    "homeTopicBarEnabled",
    "homeSortByViewsEnabled",
    "searchShortsEnabled",
    "searchTopicBarEnabled",
    "searchChannelsEnabled",
    "searchAIGeneratedSummariesEnabled",
    "searchGrayscaleThumbnailsEnabled",
    "searchBlurThumbnailsEnabled",
    "searchSortByViewsEnabled",
    "sidebarShortsEnabled",
    "sidebarFooterEnabled",
    "topLogoEnabled",
    "notificationBellEnabled",
    "micButtonEnabled",
    "videoJoinButtonEnabled",
    "videoThanksButtonEnabled",
    "videoShareButtonEnabled",
    "videoShowRelatedVideosEnabled",
    "videoTopicBarEnabled",
    "videoMixesEnabled",
    "videoMetadataEnabled",
    "videoGrayscaleThumbnailsEnabled",
    "videoBlurThumbnailsEnabled",
    "videoShowCommentsEnabled",
    "videoShowDescriptionEnabled",
    "videoShowLiveChatEnabled",
    "videoMoreActionsEnabled",
    "channelJoinButtonEnabled",
    "channelWallpaperEnabled",
    "channelInfoEnabled",
    "channelHomeTabEnabled",
    "channelVideosTabEnabled",
    "channelShortsTabEnabled",
    "channelPlaylistsTabEnabled",
    "channelPostsTabEnabled",
    "channelFeaturedContentEnabled",
    "channelShortsEnabled",
    "sidebarMoreEnabled",
    "sidebarSubscriptionsMenuEnabled",
    "inFeedAdsEnabled",
    "reloadOnChangeEnabled",
    "autoUpdateEnabled",
] as const;

type Key = (typeof KEYS)[number];
type ExpectTrue<T extends true> = T;
export type AssertFeatureKeysMatch = ExpectTrue<
    Exclude<Key, "reloadOnChangeEnabled" | typeof AUTO_UPDATE_KEY> extends FeatureToggleKey
        ? FeatureToggleKey extends Exclude<Key, "reloadOnChangeEnabled" | typeof AUTO_UPDATE_KEY>
            ? true
            : false
        : false
>;

const THEME_KEY = "themePreference" as const;
const LEGACY_THEME_KEY = "lightThemeEnabled" as const;
const THEME_DEFAULT = "system" as const;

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
const RELOAD_DEBOUNCE_MS = 350;
const BLOCKED_LIMIT_KEYS = new Set(["-", "+", "e", "E", ".", ","]);

const HOME_BLUR_STRENGTH_KEY = "homeBlurThumbnailsStrength" as const;
const SEARCH_BLUR_STRENGTH_KEY = "searchBlurThumbnailsStrength" as const;
const VIDEO_BLUR_STRENGTH_KEY = "videoBlurThumbnailsStrength" as const;
const BLUR_STRENGTH_DEFAULT = 8;
const BLUR_STRENGTH_MIN = 1;
const BLUR_STRENGTH_MAX = 50;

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

const VIDEO_PLAYBACK_SPEED_KEY = "videoPlaybackSpeed" as const;
const VIDEO_SPEED_DEFAULT = 0;
const VIDEO_SPEED_NORMAL = 1;
const VIDEO_SPEED_MIN = 0.1;
const VIDEO_SPEED_MAX = 16;
const VIDEO_SPEED_STEP = 0.1;
const BLOCKED_SPEED_KEYS = new Set(["-", "+", "e", "E"]);

const roundVideoSpeed = (value: number): number => Math.round(value * 10) / 10;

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

type ThemePreference = "system" | "light" | "dark";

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

const DEFAULTS: Record<Key, boolean> = {
    homeShortsEnabled: false,
    homeVideoMetadataEnabled: false,
    homeProfilePicturesEnabled: false,
    homeGrayscaleThumbnailsEnabled: false,
    homeBlurThumbnailsEnabled: false,
    homeMixesEnabled: false,
    homeYoutubeFeaturedEnabled: false,
    homeHomeFeedEnabled: false,
    homeSubscriptionsButtonEnabled: false,
    homeYoutubePlayablesEnabled: false,
    homeTopicBarEnabled: false,
    homeSortByViewsEnabled: false,
    searchShortsEnabled: false,
    searchTopicBarEnabled: false,
    searchChannelsEnabled: false,
    searchAIGeneratedSummariesEnabled: false,
    searchGrayscaleThumbnailsEnabled: false,
    searchBlurThumbnailsEnabled: false,
    searchSortByViewsEnabled: false,
    sidebarShortsEnabled: false,
    sidebarFooterEnabled: false,
    topLogoEnabled: false,
    notificationBellEnabled: false,
    micButtonEnabled: false,
    videoJoinButtonEnabled: false,
    videoThanksButtonEnabled: false,
    videoShareButtonEnabled: false,
    videoShowRelatedVideosEnabled: false,
    videoTopicBarEnabled: false,
    videoMixesEnabled: false,
    videoMetadataEnabled: false,
    videoGrayscaleThumbnailsEnabled: false,
    videoBlurThumbnailsEnabled: false,
    videoShowCommentsEnabled: false,
    videoShowDescriptionEnabled: false,
    videoShowLiveChatEnabled: false,
    videoMoreActionsEnabled: false,
    channelJoinButtonEnabled: false,
    channelWallpaperEnabled: false,
    channelInfoEnabled: false,
    channelHomeTabEnabled: false,
    channelVideosTabEnabled: false,
    channelShortsTabEnabled: false,
    channelPlaylistsTabEnabled: false,
    channelPostsTabEnabled: false,
    channelFeaturedContentEnabled: false,
    channelShortsEnabled: false,
    sidebarMoreEnabled: false,
    sidebarSubscriptionsMenuEnabled: false,
    inFeedAdsEnabled: false,
    reloadOnChangeEnabled: true,
    [AUTO_UPDATE_KEY]: AUTO_UPDATE_DEFAULT,
};

const getElement = (id: string): HTMLElement => {
    const element = document.getElementById(id);

    if (!(element instanceof HTMLElement)) {
        throw new Error(`Missing popup element: ${id}`);
    }

    return element;
};

const getInput = (id: string): HTMLInputElement => {
    const input = document.getElementById(id);

    if (!(input instanceof HTMLInputElement)) {
        throw new Error(`Missing popup input: ${id}`);
    }

    return input;
};

const getButton = (id: string): HTMLButtonElement => {
    const button = document.getElementById(id);

    if (!(button instanceof HTMLButtonElement)) {
        throw new Error(`Missing popup button: ${id}`);
    }

    return button;
};

const detectBrowserLanguage = (): string | undefined => {
    if (typeof browser !== "undefined" && typeof browser.i18n?.getUILanguage === "function") {
        return browser.i18n.getUILanguage();
    }

    return typeof navigator !== "undefined" ? navigator.language : undefined;
};

const inputs = KEYS.map((key) => [key, getInput(key)] as const);
const inputByKey = new Map<Key, HTMLInputElement>(inputs);

const languagePicker = getElement("languagePicker");
const languageButton = getButton("languageButton");
const languageMenu = getElement("languageMenu");
const themePicker = getElement("themePicker");
const themeButton = getButton("themeButton");
const themeValue = getElement("themeValue");
const themeMenu = getElement("themeMenu");
const configurationModePicker = getElement("configurationModePicker");
const configurationModeButton = getButton("configurationModeButton");
const configurationModeValue = getElement("configurationModeValue");
const configurationModeModifiedDot = getElement("configurationModeModifiedDot");
const configurationModeMenu = getElement("configurationModeMenu");
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

const uiLanguage = detectBrowserLanguage();
let currentLocale: LocaleCode = resolveInitialLocale(undefined, uiLanguage);
let reloadOnChange = DEFAULTS.reloadOnChangeEnabled;
let currentPreference: ThemePreference = THEME_DEFAULT;
let currentMode: ConfigurationMode = DEFAULT_CONFIGURATION_MODE;
let savedModeProfiles: SavedModeProfiles = sanitizeSavedModeProfiles(undefined);
let reloadDebounceTimer: number | undefined;

const collectCurrentModeSnapshot = (): ModeProfileSnapshot => {
    const flags = {} as Record<FeatureToggleKey, boolean>;
    for (const key of FEATURE_TOGGLE_KEYS) {
        flags[key] = inputByKey.get(key)?.checked ?? false;
    }

    return {
        ...flags,
        homeVideoLimit: normalizeVideoLimit(getInput(HOME_VIDEO_LIMIT_KEY).value),
        homeMinDuration: normalizeVideoLimit(getInput(HOME_MIN_DURATION_KEY).value),
        homeMaxDuration: normalizeVideoLimit(getInput(HOME_MAX_DURATION_KEY).value),
        homeMinViews: parseViewCountInput(getInput(HOME_MIN_VIEWS_KEY).value),
        homeMaxViews: parseViewCountInput(getInput(HOME_MAX_VIEWS_KEY).value),
        searchMinDuration: normalizeVideoLimit(getInput(SEARCH_MIN_DURATION_KEY).value),
        searchMaxDuration: normalizeVideoLimit(getInput(SEARCH_MAX_DURATION_KEY).value),
        searchMinViews: parseViewCountInput(getInput(SEARCH_MIN_VIEWS_KEY).value),
        searchMaxViews: parseViewCountInput(getInput(SEARCH_MAX_VIEWS_KEY).value),
        videoRelatedLimit: normalizeVideoLimit(getInput(VIDEO_RELATED_LIMIT_KEY).value),
        videoPlaybackSpeed: normalizeVideoSpeed(getInput(VIDEO_PLAYBACK_SPEED_KEY).value),
        homeBlurThumbnailsStrength: normalizeBlurStrength(getInput(HOME_BLUR_STRENGTH_KEY).value),
        searchBlurThumbnailsStrength: normalizeBlurStrength(
            getInput(SEARCH_BLUR_STRENGTH_KEY).value,
        ),
        videoBlurThumbnailsStrength: normalizeBlurStrength(getInput(VIDEO_BLUR_STRENGTH_KEY).value),
    };
};

const updateModeDriftIndicator = (): void => {
    const ui = TRANSLATIONS[currentLocale].ui;
    const isDrifted = !areModeProfilesEqual(
        collectCurrentModeSnapshot(),
        resolveModePreset(currentMode, savedModeProfiles),
    );
    configurationModeModifiedDot.hidden = !isDrifted;
    if (isDrifted) {
        const activeName =
            getAvailableModes(savedModeProfiles, ui.modeOptions).find(
                (mode) => mode.id === currentMode,
            )?.name ?? ui.modeOptions.default;
        const label = `${activeName} (${ui.modifiedBadge})`;
        configurationModeButton.setAttribute("title", label);
        configurationModeButton.setAttribute("aria-label", label);
        return;
    }
    configurationModeButton.removeAttribute("title");
    configurationModeButton.removeAttribute("aria-label");
};

const saveActiveModeProfile = (): void => {
    savedModeProfiles = updateModeProfile(
        savedModeProfiles,
        "custom",
        collectCurrentModeSnapshot(),
    );

    if (currentMode !== "custom") {
        currentMode = "custom";
        renderModeSelection("custom");
        updateModeDriftIndicator();
        void browser.storage.local.set({
            [CONFIGURATION_MODE_KEY]: "custom",
            [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
        });
        return;
    }

    updateModeDriftIndicator();
    void browser.storage.local.set({ [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles });
};

const saveNumericSetting = (key: string, value: number): Promise<void> => {
    saveActiveModeProfile();
    return browser.storage.local.set({ [key]: value });
};

interface DropdownPickerController {
    readonly closeAndRestoreFocus: () => void;
}

const bindDropdownPicker = (
    container: HTMLElement,
    button: HTMLButtonElement,
    menu: HTMLElement,
    getOptions: () => readonly HTMLButtonElement[],
): DropdownPickerController => {
    const openMenu = (): void => {
        menu.hidden = false;
        button.setAttribute("aria-expanded", "true");
    };

    const closeMenu = (): void => {
        menu.hidden = true;
        button.setAttribute("aria-expanded", "false");
    };

    const closeAndRestoreFocus = (): void => {
        closeMenu();
        button.focus();
    };

    const openMenuWithFocus = (): void => {
        openMenu();
        const options = getOptions();
        const selected =
            options.find((option) => option.getAttribute("aria-selected") === "true") ?? options[0];
        selected?.focus();
    };

    button.addEventListener("click", () => {
        if (menu.hidden) {
            openMenu();
        } else {
            closeMenu();
        }
    });

    button.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            openMenuWithFocus();
            return;
        }

        if (event.key === "Escape" && !menu.hidden) {
            event.preventDefault();
            closeAndRestoreFocus();
        }
    });

    menu.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            closeAndRestoreFocus();
            return;
        }

        if (event.key === "Tab") {
            closeMenu();
            return;
        }

        const options = getOptions();
        if (options.length === 0) {
            return;
        }

        const focusedIndex = options.findIndex((option) => option === document.activeElement);
        const selectedIndex = options.findIndex(
            (option) => option.getAttribute("aria-selected") === "true",
        );
        const activeIndex = focusedIndex >= 0 ? focusedIndex : Math.max(0, selectedIndex);

        if (event.key === "ArrowDown") {
            event.preventDefault();
            options[(activeIndex + 1) % options.length]?.focus();
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            options[(activeIndex - 1 + options.length) % options.length]?.focus();
        } else if (event.key === "Home") {
            event.preventDefault();
            options[0]?.focus();
        } else if (event.key === "End") {
            event.preventDefault();
            options[options.length - 1]?.focus();
        }
    });

    document.addEventListener("click", (event) => {
        if (!menu.hidden && event.target instanceof Node && !container.contains(event.target)) {
            closeMenu();
        }
    });

    return { closeAndRestoreFocus };
};

const refreshTranslationsAndModes = (locale: LocaleCode): void => {
    applyTranslations(document, locale);
    renderModeMenu();
    renderModeSelection(currentMode);
    updateModeDriftIndicator();
    refreshModeManagerLocale();
};

const selectLocale = (nextLocale: LocaleCode): void => {
    languageController.closeAndRestoreFocus();
    if (nextLocale === currentLocale) {
        return;
    }

    currentLocale = nextLocale;
    refreshTranslationsAndModes(nextLocale);
    void browser.storage.local.set({ [LANGUAGE_KEY]: nextLocale });
};

const languageOptions = renderLanguageMenu(languageMenu, currentLocale, selectLocale);
const languageController = bindDropdownPicker(
    languagePicker,
    languageButton,
    languageMenu,
    () => languageOptions,
);

if (currentLocale !== DEFAULT_LOCALE) {
    applyTranslations(document, currentLocale);
}

void browser.storage.local.get([LANGUAGE_KEY]).then((stored) => {
    const resolved = resolveInitialLocale(stored[LANGUAGE_KEY], uiLanguage);
    if (resolved !== currentLocale) {
        currentLocale = resolved;
        refreshTranslationsAndModes(currentLocale);
    }
});

const applyTheme = (preference: ThemePreference): void => {
    const isDark = preference === "dark" || (preference === "system" && darkQuery.matches);

    document.documentElement.dataset.theme = isDark ? "dark" : "light";
};

darkQuery.addEventListener("change", () => {
    if (currentPreference === "system") {
        applyTheme(currentPreference);
    }
});

const reloadTabIfEnabled = (): void => {
    if (!reloadOnChange) {
        return;
    }

    void browser.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
        if (tab?.id !== undefined && tab.url?.startsWith("https://www.youtube.com")) {
            void browser.tabs.reload(tab.id);
        }
    });
};

void browser.storage.local.get([...KEYS]).then((stored) => {
    for (const [key, input] of inputs) {
        input.checked = (stored[key] as boolean | undefined) ?? DEFAULTS[key];
    }

    reloadOnChange =
        (stored.reloadOnChangeEnabled as boolean | undefined) ?? DEFAULTS.reloadOnChangeEnabled;
    updateModeDriftIndicator();
});

for (const [key, input] of inputs) {
    input.addEventListener("change", () => {
        if (key === "reloadOnChangeEnabled") {
            reloadOnChange = input.checked;
        }

        const saved = browser.storage.local.set({ [key]: input.checked });

        if (key !== "reloadOnChangeEnabled" && key !== AUTO_UPDATE_KEY) {
            saveActiveModeProfile();
            if (reloadOnChange) {
                void saved.then(reloadTabIfEnabled);
            }
        }
    });
}

const themeOptionButtons = [
    ...themeMenu.querySelectorAll<HTMLButtonElement>("[data-theme-option]"),
];

const renderThemeSelection = (preference: ThemePreference): void => {
    for (const option of themeOptionButtons) {
        option.setAttribute(
            "aria-selected",
            String(option.getAttribute("data-theme-option") === preference),
        );
    }
    themeValue.textContent = TRANSLATIONS[currentLocale].ui.themeOptions[preference];
};

const themeController = bindDropdownPicker(
    themePicker,
    themeButton,
    themeMenu,
    () => themeOptionButtons,
);

const selectTheme = (preference: ThemePreference): void => {
    themeController.closeAndRestoreFocus();
    if (preference === currentPreference) {
        return;
    }

    currentPreference = preference;
    renderThemeSelection(preference);
    void browser.storage.local.set({ [THEME_KEY]: preference });
    applyTheme(preference);
};

for (const option of themeOptionButtons) {
    option.addEventListener("click", () => {
        const value = option.getAttribute("data-theme-option");
        if (isThemeOptionKey(value)) {
            selectTheme(value);
        }
    });
}

void browser.storage.local.get([THEME_KEY, LEGACY_THEME_KEY]).then((stored) => {
    const saved = stored[THEME_KEY] as ThemePreference | undefined;
    const legacy = stored[LEGACY_THEME_KEY];
    let preference: ThemePreference = saved ?? THEME_DEFAULT;

    if (saved === undefined) {
        try {
            if (typeof legacy === "boolean") {
                preference = legacy ? "light" : "dark";
                void browser.storage.local.set({ [THEME_KEY]: preference });
                void browser.storage.local.remove(LEGACY_THEME_KEY);
            }
        } catch (error) {
            console.error("VeloxTube: theme migration failed", error);
        }
    }

    currentPreference = preference;
    applyTheme(preference);
    renderThemeSelection(preference);
});

const scheduleReloadTabIfEnabled = (): void => {
    if (reloadDebounceTimer !== undefined) {
        window.clearTimeout(reloadDebounceTimer);
        reloadDebounceTimer = undefined;
    }

    if (!reloadOnChange) {
        return;
    }

    reloadDebounceTimer = window.setTimeout(() => {
        reloadDebounceTimer = undefined;
        reloadTabIfEnabled();
    }, RELOAD_DEBOUNCE_MS);
};

interface VideoLimitStepperConfig {
    readonly input: HTMLInputElement;
    readonly decreaseButton: HTMLButtonElement;
    readonly increaseButton: HTMLButtonElement;
    readonly loadLimit: () => Promise<unknown>;
    readonly saveLimit: (nextLimit: number) => Promise<void>;
    readonly clampInput?: (nextLimit: number) => number;
    readonly stepUp?: (currentLimit: number) => number;
    readonly stepDown?: (currentLimit: number) => number;
    readonly onHydrate?: (limit: number) => void;
    readonly onCommit?: (limit: number) => void;
}

interface VideoLimitStepperHandle {
    readonly hydrate: (value: unknown) => void;
    readonly commit: (nextLimit: number) => void;
}

const bindVideoLimitStepper = ({
    input,
    decreaseButton,
    increaseButton,
    loadLimit,
    saveLimit,
    clampInput,
    stepUp,
    stepDown,
    onHydrate,
    onCommit,
}: VideoLimitStepperConfig): VideoLimitStepperHandle => {
    let currentLimit = VIDEO_LIMIT_DEFAULT;

    const sanitizeLimit = (value: unknown): number => {
        const normalized = normalizeVideoLimit(value);
        return clampInput ? clampInput(normalized) : normalized;
    };

    const renderButtons = (limit: number): void => {
        decreaseButton.disabled = limit <= VIDEO_LIMIT_DEFAULT;
        increaseButton.disabled = limit >= VIDEO_LIMIT_MAX;
    };

    const renderLimit = (limit: number): void => {
        input.value = limit > VIDEO_LIMIT_DEFAULT ? String(limit) : "";
        renderButtons(limit);
    };

    const hydrate = (storedValue: unknown): void => {
        currentLimit = sanitizeLimit(storedValue);
        onHydrate?.(currentLimit);
        renderLimit(currentLimit);
    };

    const persistLimit = (nextLimit: number): void => {
        currentLimit = nextLimit;
        renderButtons(nextLimit);
        const saved = saveLimit(nextLimit);

        if (reloadOnChange) {
            void saved.then(scheduleReloadTabIfEnabled);
        }
    };

    const commitLimit = (nextLimit: number): void => {
        const clamped = clampInput ? clampInput(nextLimit) : nextLimit;
        renderLimit(clamped);
        persistLimit(clamped);
        onCommit?.(clamped);
    };

    renderLimit(currentLimit);

    void loadLimit().then((storedValue) => {
        hydrate(storedValue);
        updateModeDriftIndicator();
    });

    decreaseButton.addEventListener("click", () => {
        const nextLimit = stepDown
            ? stepDown(currentLimit)
            : Math.max(VIDEO_LIMIT_DEFAULT, currentLimit - 1);
        commitLimit(nextLimit);
    });

    increaseButton.addEventListener("click", () => {
        const nextLimit = stepUp
            ? stepUp(currentLimit)
            : Math.min(VIDEO_LIMIT_MAX, currentLimit + 1);
        commitLimit(nextLimit);
    });

    input.addEventListener("keydown", (event) => {
        if (BLOCKED_LIMIT_KEYS.has(event.key)) {
            event.preventDefault();
        }
    });

    input.addEventListener("input", () => {
        const nextLimit = sanitizeLimit(input.value);
        persistLimit(nextLimit);
        onCommit?.(nextLimit);
    });

    input.addEventListener("change", () => {
        renderLimit(currentLimit);
    });

    input.addEventListener("blur", () => {
        renderLimit(currentLimit);
    });

    return { hydrate, commit: commitLimit };
};

const homeVideoLimitStepper = bindVideoLimitStepper({
    input: getInput(HOME_VIDEO_LIMIT_KEY),
    decreaseButton: getButton("homeVideoLimitDecrease"),
    increaseButton: getButton("homeVideoLimitIncrease"),
    loadLimit: () =>
        browser.storage.local
            .get([HOME_VIDEO_LIMIT_KEY])
            .then((stored) => stored[HOME_VIDEO_LIMIT_KEY]),
    saveLimit: (nextLimit) => saveNumericSetting(HOME_VIDEO_LIMIT_KEY, nextLimit),
});

const resolveMinRequiredMaxDuration = (minDuration: number): number =>
    minDuration >= VIDEO_LIMIT_MAX ? VIDEO_LIMIT_DEFAULT : minDuration + 1;

interface DurationRangeStepperConfig {
    readonly minKey: string;
    readonly maxKey: string;
    readonly minDefault: number;
    readonly minDecreaseId: string;
    readonly minIncreaseId: string;
    readonly maxDecreaseId: string;
    readonly maxIncreaseId: string;
}

const bindDurationRangeSteppers = (config: DurationRangeStepperConfig) => {
    let currentMin = config.minDefault;
    let currentMax = VIDEO_LIMIT_DEFAULT;

    const clampMaxDurationToMin = (nextMax: number): number => {
        const clamped =
            nextMax > VIDEO_LIMIT_DEFAULT &&
            currentMin > VIDEO_LIMIT_DEFAULT &&
            nextMax <= currentMin
                ? resolveMinRequiredMaxDuration(currentMin)
                : nextMax;
        currentMax = clamped;
        return clamped;
    };

    const minStepper = bindVideoLimitStepper({
        input: getInput(config.minKey),
        decreaseButton: getButton(config.minDecreaseId),
        increaseButton: getButton(config.minIncreaseId),
        loadLimit: () =>
            browser.storage.local
                .get([config.minKey])
                .then((stored) => stored[config.minKey] ?? config.minDefault),
        saveLimit: (nextLimit) => saveNumericSetting(config.minKey, nextLimit),
        onHydrate: (limit) => {
            currentMin = limit;
        },
        onCommit: (nextMin) => {
            currentMin = nextMin;
            if (
                nextMin > VIDEO_LIMIT_DEFAULT &&
                currentMax > VIDEO_LIMIT_DEFAULT &&
                currentMax <= nextMin
            ) {
                maxStepper.commit(resolveMinRequiredMaxDuration(nextMin));
            }
        },
    });

    const maxStepper = bindVideoLimitStepper({
        input: getInput(config.maxKey),
        decreaseButton: getButton(config.maxDecreaseId),
        increaseButton: getButton(config.maxIncreaseId),
        loadLimit: () =>
            browser.storage.local.get([config.minKey, config.maxKey]).then((stored) => {
                currentMin = normalizeVideoLimit(stored[config.minKey] ?? config.minDefault);
                return stored[config.maxKey];
            }),
        saveLimit: (nextLimit) => saveNumericSetting(config.maxKey, nextLimit),
        clampInput: clampMaxDurationToMin,
        stepUp: (currentMaxVal) =>
            currentMaxVal === VIDEO_LIMIT_DEFAULT && currentMin > VIDEO_LIMIT_DEFAULT
                ? resolveMinRequiredMaxDuration(currentMin)
                : Math.min(VIDEO_LIMIT_MAX, currentMaxVal + 1),
        stepDown: (currentMaxVal) =>
            currentMin > VIDEO_LIMIT_DEFAULT && currentMaxVal <= currentMin + 1
                ? VIDEO_LIMIT_DEFAULT
                : Math.max(VIDEO_LIMIT_DEFAULT, currentMaxVal - 1),
        onHydrate: (limit) => {
            currentMax = limit;
        },
        onCommit: (nextMax) => {
            currentMax = nextMax;
        },
    });

    return { minStepper, maxStepper };
};

const { minStepper: homeMinDurationStepper, maxStepper: homeMaxDurationStepper } =
    bindDurationRangeSteppers({
        minKey: HOME_MIN_DURATION_KEY,
        maxKey: HOME_MAX_DURATION_KEY,
        minDefault: HOME_MIN_DURATION_DEFAULT,
        minDecreaseId: "homeMinDurationDecrease",
        minIncreaseId: "homeMinDurationIncrease",
        maxDecreaseId: "homeMaxDurationDecrease",
        maxIncreaseId: "homeMaxDurationIncrease",
    });

const { minStepper: searchMinDurationStepper, maxStepper: searchMaxDurationStepper } =
    bindDurationRangeSteppers({
        minKey: SEARCH_MIN_DURATION_KEY,
        maxKey: SEARCH_MAX_DURATION_KEY,
        minDefault: SEARCH_MIN_DURATION_DEFAULT,
        minDecreaseId: "searchMinDurationDecrease",
        minIncreaseId: "searchMinDurationIncrease",
        maxDecreaseId: "searchMaxDurationDecrease",
        maxIncreaseId: "searchMaxDurationIncrease",
    });

const stepUpViewCount = (current: number): number => {
    const step =
        current < 1_000
            ? 100
            : current < 10_000
              ? 500
              : current < 100_000
                ? 10_000
                : current < 1_000_000
                  ? 100_000
                  : 1_000_000;
    return Math.min(MAX_VIEW_COUNT, current + step);
};

const stepDownViewCount = (current: number): number => {
    if (current <= DEFAULT_VIEW_COUNT) {
        return DEFAULT_VIEW_COUNT;
    }

    const step =
        current <= 1_000
            ? 100
            : current <= 10_000
              ? 500
              : current <= 100_000
                ? 10_000
                : current <= 1_000_000
                  ? 100_000
                  : 1_000_000;
    return Math.max(DEFAULT_VIEW_COUNT, current - step);
};

const resolveMinRequiredMaxViews = (minViews: number): number =>
    minViews >= MAX_VIEW_COUNT ? DEFAULT_VIEW_COUNT : minViews + 1;

interface ViewCountStepperConfig {
    readonly input: HTMLInputElement;
    readonly decreaseButton: HTMLButtonElement;
    readonly increaseButton: HTMLButtonElement;
    readonly loadValue: () => Promise<unknown>;
    readonly saveValue: (nextValue: number) => Promise<void>;
    readonly clampInput?: (nextValue: number) => number;
    readonly stepUp?: (currentValue: number) => number;
    readonly stepDown?: (currentValue: number) => number;
    readonly onHydrate?: (value: number) => void;
    readonly onCommit?: (value: number) => void;
}

const bindViewCountStepper = (config: ViewCountStepperConfig) => {
    let currentViews = DEFAULT_VIEW_COUNT;

    const renderViews = (value: number): void => {
        currentViews = value;
        config.input.value = formatViewCountCompact(value);
        config.decreaseButton.disabled = value <= DEFAULT_VIEW_COUNT;
        config.increaseButton.disabled = value >= MAX_VIEW_COUNT;
    };

    const hydrate = (storedValue: unknown): void => {
        const parsed = parseViewCountInput(storedValue);
        const clamped = config.clampInput ? config.clampInput(parsed) : parsed;
        renderViews(clamped);
        config.onHydrate?.(clamped);
    };

    const persistViews = (nextValue: number): void => {
        currentViews = nextValue;
        config.decreaseButton.disabled = nextValue <= DEFAULT_VIEW_COUNT;
        config.increaseButton.disabled = nextValue >= MAX_VIEW_COUNT;
        void config.saveValue(nextValue);
    };

    const commitViews = (nextValue: number): void => {
        const clamped = config.clampInput ? config.clampInput(nextValue) : nextValue;
        renderViews(clamped);
        persistViews(clamped);
        config.onCommit?.(clamped);
    };

    const commitFromInput = (): void => {
        commitViews(parseViewCountInput(config.input.value));
    };

    renderViews(currentViews);

    void config.loadValue().then((storedValue) => {
        hydrate(storedValue);
        updateModeDriftIndicator();
    });

    config.decreaseButton.addEventListener("click", () => {
        const nextValue = config.stepDown
            ? config.stepDown(currentViews)
            : stepDownViewCount(currentViews);
        commitViews(nextValue);
    });

    config.increaseButton.addEventListener("click", () => {
        const nextValue = config.stepUp
            ? config.stepUp(currentViews)
            : stepUpViewCount(currentViews);
        commitViews(nextValue);
    });

    config.input.addEventListener("focus", () => {
        config.input.value = currentViews > DEFAULT_VIEW_COUNT ? String(currentViews) : "";
        config.input.select();
    });

    config.input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            commitFromInput();
        }
    });

    config.input.addEventListener("change", commitFromInput);
    config.input.addEventListener("blur", commitFromInput);

    return { hydrate, commit: commitViews };
};

interface ViewCountRangeStepperConfig {
    readonly minKey: string;
    readonly maxKey: string;
    readonly minDecreaseId: string;
    readonly minIncreaseId: string;
    readonly maxDecreaseId: string;
    readonly maxIncreaseId: string;
}

const bindViewCountRangeSteppers = (config: ViewCountRangeStepperConfig) => {
    let currentMin = DEFAULT_VIEW_COUNT;
    let currentMax = DEFAULT_VIEW_COUNT;

    const clampMaxViewsToMin = (nextMax: number): number => {
        const clamped =
            nextMax > DEFAULT_VIEW_COUNT && currentMin > DEFAULT_VIEW_COUNT && nextMax <= currentMin
                ? resolveMinRequiredMaxViews(currentMin)
                : nextMax;
        currentMax = clamped;
        return clamped;
    };

    const minStepper = bindViewCountStepper({
        input: getInput(config.minKey),
        decreaseButton: getButton(config.minDecreaseId),
        increaseButton: getButton(config.minIncreaseId),
        loadValue: () =>
            browser.storage.local.get([config.minKey]).then((stored) => stored[config.minKey]),
        saveValue: (nextValue) => saveNumericSetting(config.minKey, nextValue),
        onHydrate: (value) => {
            currentMin = value;
        },
        onCommit: (nextMin) => {
            currentMin = nextMin;
            if (
                nextMin > DEFAULT_VIEW_COUNT &&
                currentMax > DEFAULT_VIEW_COUNT &&
                currentMax <= nextMin
            ) {
                maxStepper.commit(resolveMinRequiredMaxViews(nextMin));
            }
        },
    });

    const maxStepper = bindViewCountStepper({
        input: getInput(config.maxKey),
        decreaseButton: getButton(config.maxDecreaseId),
        increaseButton: getButton(config.maxIncreaseId),
        loadValue: () =>
            browser.storage.local.get([config.minKey, config.maxKey]).then((stored) => {
                currentMin = parseViewCountInput(stored[config.minKey]);
                return stored[config.maxKey];
            }),
        saveValue: (nextValue) => saveNumericSetting(config.maxKey, nextValue),
        clampInput: clampMaxViewsToMin,
        stepUp: (currentMaxVal) =>
            currentMaxVal === DEFAULT_VIEW_COUNT && currentMin > DEFAULT_VIEW_COUNT
                ? Math.max(resolveMinRequiredMaxViews(currentMin), stepUpViewCount(currentMin))
                : stepUpViewCount(currentMaxVal),
        stepDown: (currentMaxVal) => {
            const stepped = stepDownViewCount(currentMaxVal);
            return currentMin > DEFAULT_VIEW_COUNT && stepped <= currentMin
                ? DEFAULT_VIEW_COUNT
                : stepped;
        },
        onHydrate: (value) => {
            currentMax = value;
        },
        onCommit: (nextMax) => {
            currentMax = nextMax;
        },
    });

    return { minStepper, maxStepper };
};

const { minStepper: homeMinViewsStepper, maxStepper: homeMaxViewsStepper } =
    bindViewCountRangeSteppers({
        minKey: HOME_MIN_VIEWS_KEY,
        maxKey: HOME_MAX_VIEWS_KEY,
        minDecreaseId: "homeMinViewsDecrease",
        minIncreaseId: "homeMinViewsIncrease",
        maxDecreaseId: "homeMaxViewsDecrease",
        maxIncreaseId: "homeMaxViewsIncrease",
    });

const { minStepper: searchMinViewsStepper, maxStepper: searchMaxViewsStepper } =
    bindViewCountRangeSteppers({
        minKey: SEARCH_MIN_VIEWS_KEY,
        maxKey: SEARCH_MAX_VIEWS_KEY,
        minDecreaseId: "searchMinViewsDecrease",
        minIncreaseId: "searchMinViewsIncrease",
        maxDecreaseId: "searchMaxViewsDecrease",
        maxIncreaseId: "searchMaxViewsIncrease",
    });

const videoRelatedLimitStepper = bindVideoLimitStepper({
    input: getInput(VIDEO_RELATED_LIMIT_KEY),
    decreaseButton: getButton("videoRelatedLimitDecrease"),
    increaseButton: getButton("videoRelatedLimitIncrease"),
    loadLimit: () =>
        browser.storage.local
            .get([VIDEO_RELATED_LIMIT_KEY])
            .then((stored) => stored[VIDEO_RELATED_LIMIT_KEY]),
    saveLimit: (nextLimit) => saveNumericSetting(VIDEO_RELATED_LIMIT_KEY, nextLimit),
});

const bindVideoSpeedStepper = (): { readonly hydrate: (value: unknown) => void } => {
    const input = getInput(VIDEO_PLAYBACK_SPEED_KEY);
    const decreaseButton = getButton("videoPlaybackSpeedDecrease");
    const increaseButton = getButton("videoPlaybackSpeedIncrease");
    let currentSpeed = VIDEO_SPEED_DEFAULT;

    const renderButtons = (speed: number): void => {
        decreaseButton.disabled = speed > VIDEO_SPEED_DEFAULT && speed <= VIDEO_SPEED_MIN;
        increaseButton.disabled = speed >= VIDEO_SPEED_MAX;
    };

    const renderSpeed = (speed: number): void => {
        input.value = speed > VIDEO_SPEED_DEFAULT ? String(speed) : "";
        renderButtons(speed);
    };

    const hydrate = (storedValue: unknown): void => {
        currentSpeed = normalizeVideoSpeed(storedValue);
        renderSpeed(currentSpeed);
    };

    const persistSpeed = (nextSpeed: number): void => {
        currentSpeed = nextSpeed;
        renderButtons(nextSpeed);
        saveActiveModeProfile();
        const saved = browser.storage.local.set({ [VIDEO_PLAYBACK_SPEED_KEY]: nextSpeed });

        if (reloadOnChange) {
            void saved.then(scheduleReloadTabIfEnabled);
        }
    };

    const commitSpeed = (nextSpeed: number): void => {
        renderSpeed(nextSpeed);
        persistSpeed(nextSpeed);
    };

    renderSpeed(currentSpeed);

    void browser.storage.local.get([VIDEO_PLAYBACK_SPEED_KEY]).then((stored) => {
        hydrate(stored[VIDEO_PLAYBACK_SPEED_KEY]);
        updateModeDriftIndicator();
    });

    decreaseButton.addEventListener("click", () => {
        const base = currentSpeed === VIDEO_SPEED_DEFAULT ? VIDEO_SPEED_NORMAL : currentSpeed;
        const rawNext = roundVideoSpeed(base - VIDEO_SPEED_STEP);
        commitSpeed(
            rawNext === VIDEO_SPEED_NORMAL
                ? VIDEO_SPEED_DEFAULT
                : Math.max(VIDEO_SPEED_MIN, rawNext),
        );
    });

    increaseButton.addEventListener("click", () => {
        const base = currentSpeed === VIDEO_SPEED_DEFAULT ? VIDEO_SPEED_NORMAL : currentSpeed;
        const rawNext = roundVideoSpeed(base + VIDEO_SPEED_STEP);
        commitSpeed(
            rawNext === VIDEO_SPEED_NORMAL
                ? VIDEO_SPEED_DEFAULT
                : Math.min(VIDEO_SPEED_MAX, rawNext),
        );
    });

    input.addEventListener("keydown", (event) => {
        if (BLOCKED_SPEED_KEYS.has(event.key)) {
            event.preventDefault();
        }
    });

    input.addEventListener("input", () => {
        const raw = input.value.trim();
        if (raw === "") {
            persistSpeed(VIDEO_SPEED_DEFAULT);
            return;
        }
        if (raw.endsWith(".") || raw.endsWith(",")) {
            return;
        }
        const parsed = Number(raw.replace(",", "."));
        if (
            !Number.isFinite(parsed) ||
            parsed < VIDEO_SPEED_MIN ||
            parsed > VIDEO_SPEED_MAX ||
            parsed === VIDEO_SPEED_NORMAL
        ) {
            return;
        }
        persistSpeed(parsed);
    });

    const finalizeInput = (): void => {
        const nextSpeed = normalizeVideoSpeed(input.value);
        if (nextSpeed !== currentSpeed) {
            persistSpeed(nextSpeed);
        }
        renderSpeed(currentSpeed);
    };

    input.addEventListener("change", finalizeInput);
    input.addEventListener("blur", finalizeInput);

    return { hydrate };
};

const videoSpeedStepper = bindVideoSpeedStepper();

interface BlurStrengthInputConfig {
    readonly input: HTMLInputElement;
    readonly loadStrength: () => Promise<unknown>;
    readonly saveStrength: (nextStrength: number) => Promise<void>;
}

const bindBlurStrengthInput = ({
    input,
    loadStrength,
    saveStrength,
}: BlurStrengthInputConfig): { readonly hydrate: (value: unknown) => void } => {
    let currentStrength = BLUR_STRENGTH_DEFAULT;

    const renderStrength = (strength: number): void => {
        input.value = String(strength);
    };

    const hydrate = (storedValue: unknown): void => {
        currentStrength = normalizeBlurStrength(storedValue);
        renderStrength(currentStrength);
    };

    const persistStrength = (nextStrength: number): void => {
        currentStrength = nextStrength;
        const saved = saveStrength(nextStrength);

        if (reloadOnChange) {
            void saved.then(scheduleReloadTabIfEnabled);
        }
    };

    renderStrength(currentStrength);

    void loadStrength()
        .then((storedValue) => {
            hydrate(storedValue);
            updateModeDriftIndicator();
        })
        .catch((error: unknown) => {
            console.error("VeloxTube: failed to read blur strength", error);
        });

    input.addEventListener("keydown", (event) => {
        if (BLOCKED_LIMIT_KEYS.has(event.key)) {
            event.preventDefault();
        }
    });

    input.addEventListener("input", () => {
        const raw = input.value.trim();
        if (raw === "") {
            return;
        }
        const parsed = Number(raw);
        if (!Number.isFinite(parsed) || parsed <= 0) {
            return;
        }
        const whole = Math.floor(parsed);
        if (whole < BLUR_STRENGTH_MIN || whole > BLUR_STRENGTH_MAX) {
            return;
        }
        persistStrength(whole);
    });

    const finalizeInput = (): void => {
        const nextStrength = normalizeBlurStrength(input.value);
        if (nextStrength !== currentStrength) {
            persistStrength(nextStrength);
        }
        renderStrength(currentStrength);
    };

    input.addEventListener("change", finalizeInput);
    input.addEventListener("blur", finalizeInput);

    return { hydrate };
};

const createBlurStrengthInput = (key: string) =>
    bindBlurStrengthInput({
        input: getInput(key),
        loadStrength: () => browser.storage.local.get([key]).then((stored) => stored[key]),
        saveStrength: (nextStrength) => saveNumericSetting(key, nextStrength),
    });

const homeBlurStrengthInput = createBlurStrengthInput(HOME_BLUR_STRENGTH_KEY);
const searchBlurStrengthInput = createBlurStrengthInput(SEARCH_BLUR_STRENGTH_KEY);
const videoBlurStrengthInput = createBlurStrengthInput(VIDEO_BLUR_STRENGTH_KEY);

const getModeOptionButtons = (): HTMLButtonElement[] => [
    ...configurationModeMenu.querySelectorAll<HTMLButtonElement>("[data-mode-option]"),
];

const renderModeMenu = (): void => {
    const modes = getAvailableModes(savedModeProfiles, TRANSLATIONS[currentLocale].ui.modeOptions);
    const buttons = modes.map((mode) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "lang-option";
        button.setAttribute("role", "option");
        button.setAttribute("data-mode-option", mode.id);
        button.setAttribute("aria-selected", String(mode.id === currentMode));
        button.textContent = mode.name;
        return button;
    });
    configurationModeMenu.replaceChildren(...buttons);
};

const renderModeSelection = (modeId: ConfigurationMode): void => {
    const modes = getAvailableModes(savedModeProfiles, TRANSLATIONS[currentLocale].ui.modeOptions);
    const active = modes.find((mode) => mode.id === modeId) ?? modes[0];
    if (!active) {
        return;
    }
    for (const option of getModeOptionButtons()) {
        option.setAttribute(
            "aria-selected",
            String(option.getAttribute("data-mode-option") === active.id),
        );
    }
    configurationModeValue.textContent = active.name;
};

const configurationModeController = bindDropdownPicker(
    configurationModePicker,
    configurationModeButton,
    configurationModeMenu,
    getModeOptionButtons,
);

const applyModeSnapshotToUi = (snapshot: ModeProfileSnapshot): void => {
    for (const key of FEATURE_TOGGLE_KEYS) {
        const input = inputByKey.get(key);
        if (input) {
            input.checked = snapshot[key];
        }
    }

    homeVideoLimitStepper.hydrate(snapshot.homeVideoLimit);
    homeMinDurationStepper.hydrate(snapshot.homeMinDuration);
    homeMaxDurationStepper.hydrate(snapshot.homeMaxDuration);
    homeMinViewsStepper.hydrate(snapshot.homeMinViews);
    homeMaxViewsStepper.hydrate(snapshot.homeMaxViews);
    searchMinDurationStepper.hydrate(snapshot.searchMinDuration);
    searchMaxDurationStepper.hydrate(snapshot.searchMaxDuration);
    searchMinViewsStepper.hydrate(snapshot.searchMinViews);
    searchMaxViewsStepper.hydrate(snapshot.searchMaxViews);
    videoRelatedLimitStepper.hydrate(snapshot.videoRelatedLimit);
    videoSpeedStepper.hydrate(snapshot.videoPlaybackSpeed);
    homeBlurStrengthInput.hydrate(snapshot.homeBlurThumbnailsStrength);
    searchBlurStrengthInput.hydrate(snapshot.searchBlurThumbnailsStrength);
    videoBlurStrengthInput.hydrate(snapshot.videoBlurThumbnailsStrength);
};

const selectConfigurationMode = (nextMode: ConfigurationMode): void => {
    configurationModeController.closeAndRestoreFocus();
    const resolvedMode = sanitizeActiveConfigurationMode(nextMode, savedModeProfiles);
    const targetSnapshot = resolveModePreset(resolvedMode, savedModeProfiles);
    applyModeSnapshotToUi(targetSnapshot);
    currentMode = resolvedMode;
    renderModeSelection(resolvedMode);
    updateModeDriftIndicator();
    const saved = browser.storage.local.set({
        [CONFIGURATION_MODE_KEY]: resolvedMode,
        [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
        ...targetSnapshot,
    });
    if (reloadOnChange) {
        void saved.then(reloadTabIfEnabled);
    }
};

configurationModeMenu.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
        return;
    }
    const option = target.closest<HTMLButtonElement>("[data-mode-option]");
    const value = option?.getAttribute("data-mode-option");
    if (value) {
        selectConfigurationMode(value);
    }
});

renderModeMenu();
renderModeSelection(currentMode);
updateModeDriftIndicator();

void browser.storage.local
    .get([CONFIGURATION_MODE_KEY, CONFIGURATION_MODE_PROFILES_KEY])
    .then((stored) => {
        savedModeProfiles = sanitizeSavedModeProfiles(stored[CONFIGURATION_MODE_PROFILES_KEY]);
        currentMode = sanitizeActiveConfigurationMode(
            stored[CONFIGURATION_MODE_KEY],
            savedModeProfiles,
        );
        renderModeMenu();
        renderModeSelection(currentMode);
        updateModeDriftIndicator();
        updateModeDriftIndicator();
    });

interface SaveFileWritable {
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
}

interface SaveFileHandle {
    createWritable: () => Promise<SaveFileWritable>;
}

type ShowSaveFilePickerFn = (options: {
    suggestedName: string;
    types: ReadonlyArray<{
        description: string;
        accept: Record<string, readonly string[]>;
    }>;
}) => Promise<SaveFileHandle>;

const SETTINGS_TOAST_DURATION_MS = 2600;
const BLOB_REVOKE_DELAY_MS = 10000;
const TRANSCRIPT_FORMAT_KEY = "transcriptFormat";

let toastTimer: number | undefined;

const showToast = (message: string, state: "success" | "error"): void => {
    const statusToast = getElement("settingsStatusToast");
    if (toastTimer !== undefined) {
        window.clearTimeout(toastTimer);
    }
    statusToast.textContent = message;
    statusToast.dataset.state = state;
    statusToast.hidden = false;
    toastTimer = window.setTimeout(() => {
        toastTimer = undefined;
        statusToast.hidden = true;
    }, SETTINGS_TOAST_DURATION_MS);
};

const saveDownloadText = async (
    content: string,
    filename: string,
    mimeType: string,
): Promise<void> => {
    if (typeof browser !== "undefined" && typeof browser.downloads?.download === "function") {
        const blob = new window.Blob([content], { type: mimeType });
        const objectUrl = window.URL.createObjectURL(blob);
        try {
            await browser.downloads.download({
                url: objectUrl,
                filename,
                conflictAction: "uniquify",
                saveAs: false,
            });
            window.setTimeout(() => {
                window.URL.revokeObjectURL(objectUrl);
            }, BLOB_REVOKE_DELAY_MS);
            return;
        } catch (error) {
            window.URL.revokeObjectURL(objectUrl);
            throw error;
        }
    }

    const picker = (window as Window & { showSaveFilePicker?: ShowSaveFilePickerFn })
        .showSaveFilePicker;

    if (typeof picker === "function") {
        const extension = filename.endsWith(".md")
            ? ".md"
            : filename.endsWith(".txt")
              ? ".txt"
              : ".json";
        try {
            const handle = await picker({
                suggestedName: filename,
                types: [
                    {
                        description: extension.slice(1).toUpperCase(),
                        accept: { [mimeType]: [extension] },
                    },
                ],
            });
            const writable = await handle.createWritable();
            await writable.write(content);
            await writable.close();
            return;
        } catch (error) {
            if (error instanceof Error && error.name === "AbortError") {
                return;
            }
        }
    }

    const link = document.createElement("a");
    link.href = `data:${mimeType};charset=utf-8,${encodeURIComponent(content)}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
};

const saveSerializedSettings = async (serialized: string, filename: string): Promise<void> =>
    saveDownloadText(serialized, filename, "application/json");

const applyImportedSettings = (imported: VeloxTubeSettings): void => {
    for (const [key, input] of inputs) {
        input.checked = imported[key];
    }

    reloadOnChange = imported.reloadOnChangeEnabled;

    currentPreference = imported.themePreference;
    applyTheme(currentPreference);
    renderThemeSelection(currentPreference);

    if (imported.languagePreference !== currentLocale) {
        currentLocale = imported.languagePreference;
        applyTranslations(document, currentLocale);
        renderThemeSelection(currentPreference);
    }

    homeVideoLimitStepper.hydrate(imported.homeVideoLimit);
    homeMinDurationStepper.hydrate(imported.homeMinDuration);
    homeMaxDurationStepper.hydrate(imported.homeMaxDuration);
    homeMinViewsStepper.hydrate(imported.homeMinViews);
    homeMaxViewsStepper.hydrate(imported.homeMaxViews);
    searchMinDurationStepper.hydrate(imported.searchMinDuration);
    searchMaxDurationStepper.hydrate(imported.searchMaxDuration);
    searchMinViewsStepper.hydrate(imported.searchMinViews);
    searchMaxViewsStepper.hydrate(imported.searchMaxViews);
    videoRelatedLimitStepper.hydrate(imported.videoRelatedLimit);
    videoSpeedStepper.hydrate(imported.videoPlaybackSpeed);
    homeBlurStrengthInput.hydrate(imported.homeBlurThumbnailsStrength);
    searchBlurStrengthInput.hydrate(imported.searchBlurThumbnailsStrength);
    videoBlurStrengthInput.hydrate(imported.videoBlurThumbnailsStrength);

    savedModeProfiles = imported.configurationModeProfiles;
    currentMode = imported.configurationMode;
    renderModeMenu();
    renderModeSelection(currentMode);
    updateModeDriftIndicator();
    closeModeManagerIfOpen();

    currentTranscriptSettings = imported.transcriptSettings;
    refreshTranscriptSettingsModal();
    closeTranscriptSettingsIfOpen();
};

const bindSettingsTransfer = (): void => {
    const exportButton = getButton("exportSettingsBtn");
    const importButton = getButton("importSettingsBtn");
    const importInput = getInput("importSettingsInput");
    const exportModal = getElement("exportFilenameModal");
    const exportFilenameInput = getInput("exportFilenameInput");
    const exportCancelButton = getButton("exportFilenameCancelBtn");
    const exportConfirmButton = getButton("exportFilenameConfirmBtn");

    const showSettingsStatus = (message: string): void => {
        showToast(message, "success");
    };

    const showSettingsError = (message: string): void => {
        showToast(message, "error");
    };

    const openExportModal = (): void => {
        exportFilenameInput.value = SETTINGS_EXPORT_BASENAME;
        exportModal.hidden = false;
        exportFilenameInput.focus();
        exportFilenameInput.select();
    };

    const closeExportModal = (): void => {
        exportModal.hidden = true;
        exportButton.focus();
    };

    const confirmExport = (): void => {
        const filename = sanitizeExportFilename(exportFilenameInput.value);
        exportModal.hidden = true;
        exportButton.focus();

        void browser.storage.local
            .get([...SETTINGS_STORAGE_KEYS])
            .then(async (stored) => {
                const serialized = serializeSettingsExport(stored);
                await saveSerializedSettings(serialized, filename);
                showSettingsStatus(TRANSLATIONS[currentLocale].ui.settingsExported);
            })
            .catch((error: unknown) => {
                console.error("VeloxTube: settings export failed", error);
            });
    };

    exportButton.addEventListener("click", openExportModal);
    exportCancelButton.addEventListener("click", closeExportModal);
    exportConfirmButton.addEventListener("click", confirmExport);

    exportFilenameInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            confirmExport();
        } else if (event.key === "Escape") {
            event.preventDefault();
            closeExportModal();
        }
    });

    exportModal.addEventListener("click", (event) => {
        if (event.target === exportModal) {
            closeExportModal();
        }
    });

    importButton.addEventListener("click", () => {
        importInput.click();
    });

    importInput.addEventListener("change", () => {
        const file = importInput.files?.[0];
        importInput.value = "";
        if (!file) {
            return;
        }

        void file
            .text()
            .then(async (rawText) => {
                const imported = parseAndSanitizeSettingsImport(rawText);
                await browser.storage.local.set(imported);
                applyImportedSettings(imported);
                showSettingsStatus(TRANSLATIONS[currentLocale].ui.settingsImported);
                scheduleReloadTabIfEnabled();
            })
            .catch((error: unknown) => {
                showSettingsError(TRANSLATIONS[currentLocale].ui.settingsImportError);
                console.error("VeloxTube: settings import failed", error);
            });
    });
};

bindSettingsTransfer();

const isTranscriptFormat = (value: unknown): value is TranscriptFormat =>
    value === "txt" || value === "md";

const isYouTubeWatchOrShortsUrl = (rawUrl: string | undefined): boolean => {
    if (!rawUrl) {
        return false;
    }

    try {
        const parsed = new URL(rawUrl);
        if (!parsed.hostname.endsWith("youtube.com")) {
            return false;
        }
        if (parsed.pathname === "/watch") {
            return Boolean(parsed.searchParams.get("v")?.trim());
        }
        return parsed.pathname.startsWith("/shorts/") && parsed.pathname.length > "/shorts/".length;
    } catch {
        return false;
    }
};

const copyTextToClipboard = async (text: string): Promise<void> => {
    if (typeof navigator.clipboard?.writeText === "function") {
        await navigator.clipboard.writeText(text);
        return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
};

const isTranscriptExtractionResult = (value: unknown): value is TranscriptExtractionResult =>
    typeof value === "object" &&
    value !== null &&
    typeof (value as { ok?: unknown }).ok === "boolean";

let currentTranscriptSettings: TranscriptSettings = DEFAULT_TRANSCRIPT_SETTINGS;
let closeTranscriptSettingsIfOpen: () => void = () => {};
let refreshTranscriptSettingsModal: () => void = () => {};

const bindTranscriptControls = (): void => {
    const picker = getElement("transcriptFormatPicker");
    const formatButton = getButton("transcriptFormatButton");
    const formatValue = getElement("transcriptFormatValue");
    const formatMenu = getElement("transcriptFormatMenu");
    const copyButton = getButton("copyTranscriptBtn");
    const downloadButton = getButton("downloadTranscriptBtn");
    const formatOptions = [
        ...formatMenu.querySelectorAll<HTMLButtonElement>("[data-transcript-format]"),
    ];

    let currentFormat: TranscriptFormat = "txt";

    const renderFormatSelection = (format: TranscriptFormat): void => {
        for (const option of formatOptions) {
            option.setAttribute(
                "aria-selected",
                String(option.getAttribute("data-transcript-format") === format),
            );
        }
        formatValue.textContent = `.${format}`;
    };

    const formatController = bindDropdownPicker(
        picker,
        formatButton,
        formatMenu,
        () => formatOptions,
    );

    const selectFormat = (nextFormat: TranscriptFormat): void => {
        formatController.closeAndRestoreFocus();
        if (nextFormat === currentFormat) {
            return;
        }
        currentFormat = nextFormat;
        renderFormatSelection(nextFormat);
        void browser.storage.local.set({ [TRANSCRIPT_FORMAT_KEY]: nextFormat });
    };

    for (const option of formatOptions) {
        option.addEventListener("click", () => {
            const value = option.getAttribute("data-transcript-format");
            if (isTranscriptFormat(value)) {
                selectFormat(value);
            }
        });
    }

    void browser.storage.local
        .get([TRANSCRIPT_FORMAT_KEY, TRANSCRIPT_SETTINGS_KEY])
        .then((stored) => {
            const storedFormat = stored[TRANSCRIPT_FORMAT_KEY];
            if (isTranscriptFormat(storedFormat)) {
                currentFormat = storedFormat;
                renderFormatSelection(storedFormat);
            }
            currentTranscriptSettings = sanitizeTranscriptSettings(stored[TRANSCRIPT_SETTINGS_KEY]);
            refreshTranscriptSettingsModal();
        })
        .catch((error: unknown) => {
            console.error("VeloxTube: failed to read transcript settings", error);
        });

    const requestActiveTabTranscript = async (): Promise<{
        readonly text: string;
        readonly title: string;
    } | null> => {
        const tabs = await browser.tabs.query({ active: true, currentWindow: true });
        const activeTab = tabs[0];
        if (!activeTab?.id || !isYouTubeWatchOrShortsUrl(activeTab.url)) {
            showToast(TRANSLATIONS[currentLocale].ui.transcriptNotVideoError, "error");
            return null;
        }

        try {
            const rawResult: unknown = await browser.tabs.sendMessage(activeTab.id, {
                type: EXTRACT_VIDEO_TRANSCRIPT_MESSAGE,
                includeTimestamps: !currentTranscriptSettings.removeTimestamps,
            });
            const result = isTranscriptExtractionResult(rawResult) ? rawResult : undefined;

            if (!result?.ok) {
                const message =
                    result?.reason === "not-watch-page"
                        ? TRANSLATIONS[currentLocale].ui.transcriptNotVideoError
                        : TRANSLATIONS[currentLocale].ui.transcriptUnavailableError;
                showToast(message, "error");
                return null;
            }

            return {
                text: applyTranscriptReplacements(result.text, currentTranscriptSettings),
                title: result.title,
            };
        } catch {
            showToast(TRANSLATIONS[currentLocale].ui.transcriptUnavailableError, "error");
            return null;
        }
    };

    copyButton.addEventListener("click", () => {
        void requestActiveTabTranscript()
            .then(async (transcript) => {
                if (!transcript) {
                    return;
                }
                await copyTextToClipboard(transcript.text);
                showToast(TRANSLATIONS[currentLocale].ui.transcriptCopied, "success");
            })
            .catch((error: unknown) => {
                showToast(TRANSLATIONS[currentLocale].ui.transcriptUnavailableError, "error");
                console.error("VeloxTube: transcript copy failed", error);
            });
    });

    downloadButton.addEventListener("click", () => {
        void requestActiveTabTranscript()
            .then(async (transcript) => {
                if (!transcript) {
                    return;
                }
                const filename = buildTranscriptFilename(transcript.title, currentFormat);
                const mimeType = currentFormat === "md" ? "text/markdown" : "text/plain";
                await saveDownloadText(transcript.text, filename, mimeType);
                showToast(TRANSLATIONS[currentLocale].ui.transcriptDownloaded, "success");
            })
            .catch((error: unknown) => {
                showToast(TRANSLATIONS[currentLocale].ui.transcriptUnavailableError, "error");
                console.error("VeloxTube: transcript download failed", error);
            });
    });
};

type EditorNumericKey =
    | "videoPlaybackSpeed"
    | "homeVideoLimit"
    | "homeMinDuration"
    | "homeMaxDuration"
    | "homeMinViews"
    | "homeMaxViews"
    | "searchMinDuration"
    | "searchMaxDuration"
    | "searchMinViews"
    | "searchMaxViews"
    | "videoRelatedLimit"
    | "homeBlurThumbnailsStrength"
    | "searchBlurThumbnailsStrength"
    | "videoBlurThumbnailsStrength";

interface EditorSectionConfig {
    readonly sectionKey: SectionKey;
    readonly toggles: readonly FeatureToggleKey[];
    readonly numbers: ReadonlyArray<{
        readonly key: EditorNumericKey;
        readonly labelType:
            | "videoSpeed"
            | "maxVideos"
            | "minMinutes"
            | "maxMinutes"
            | "minViews"
            | "maxViews"
            | "blur";
        readonly min: number;
        readonly max: number;
        readonly step: number;
    }>;
}

const EDITOR_SECTIONS: ReadonlyArray<EditorSectionConfig> = [
    {
        sectionKey: "extra",
        toggles: [],
        numbers: [
            {
                key: "videoPlaybackSpeed",
                labelType: "videoSpeed",
                min: 0.1,
                max: 16,
                step: 0.1,
            },
        ],
    },
    {
        sectionKey: "homeFeed",
        toggles: [
            "homeHomeFeedEnabled",
            "homeTopicBarEnabled",
            "homeShortsEnabled",
            "homeMixesEnabled",
            "homeVideoMetadataEnabled",
            "homeProfilePicturesEnabled",
            "homeGrayscaleThumbnailsEnabled",
            "homeBlurThumbnailsEnabled",
            "homeSubscriptionsButtonEnabled",
            "homeYoutubeFeaturedEnabled",
            "homeYoutubePlayablesEnabled",
            "homeSortByViewsEnabled",
        ],
        numbers: [
            { key: "homeVideoLimit", labelType: "maxVideos", min: 0, max: 999, step: 1 },
            { key: "homeMinDuration", labelType: "minMinutes", min: 0, max: 999, step: 1 },
            { key: "homeMaxDuration", labelType: "maxMinutes", min: 0, max: 999, step: 1 },
            { key: "homeMinViews", labelType: "minViews", min: 0, max: MAX_VIEW_COUNT, step: 100 },
            { key: "homeMaxViews", labelType: "maxViews", min: 0, max: MAX_VIEW_COUNT, step: 100 },
            { key: "homeBlurThumbnailsStrength", labelType: "blur", min: 1, max: 50, step: 1 },
        ],
    },
    {
        sectionKey: "searchResults",
        toggles: [
            "searchShortsEnabled",
            "searchTopicBarEnabled",
            "searchChannelsEnabled",
            "searchAIGeneratedSummariesEnabled",
            "searchGrayscaleThumbnailsEnabled",
            "searchBlurThumbnailsEnabled",
            "searchSortByViewsEnabled",
        ],
        numbers: [
            { key: "searchMinDuration", labelType: "minMinutes", min: 0, max: 999, step: 1 },
            { key: "searchMaxDuration", labelType: "maxMinutes", min: 0, max: 999, step: 1 },
            {
                key: "searchMinViews",
                labelType: "minViews",
                min: 0,
                max: MAX_VIEW_COUNT,
                step: 100,
            },
            {
                key: "searchMaxViews",
                labelType: "maxViews",
                min: 0,
                max: MAX_VIEW_COUNT,
                step: 100,
            },
            { key: "searchBlurThumbnailsStrength", labelType: "blur", min: 1, max: 50, step: 1 },
        ],
    },
    {
        sectionKey: "videoPage",
        toggles: [
            "videoShowRelatedVideosEnabled",
            "videoTopicBarEnabled",
            "videoMixesEnabled",
            "videoMetadataEnabled",
            "videoGrayscaleThumbnailsEnabled",
            "videoBlurThumbnailsEnabled",
            "videoShowCommentsEnabled",
            "videoShowDescriptionEnabled",
            "videoShowLiveChatEnabled",
            "videoJoinButtonEnabled",
            "videoThanksButtonEnabled",
            "videoShareButtonEnabled",
            "videoMoreActionsEnabled",
        ],
        numbers: [
            { key: "videoRelatedLimit", labelType: "maxVideos", min: 0, max: 999, step: 1 },
            { key: "videoBlurThumbnailsStrength", labelType: "blur", min: 1, max: 50, step: 1 },
        ],
    },
    {
        sectionKey: "channelPage",
        toggles: [
            "channelWallpaperEnabled",
            "channelInfoEnabled",
            "channelJoinButtonEnabled",
            "channelHomeTabEnabled",
            "channelVideosTabEnabled",
            "channelShortsTabEnabled",
            "channelPlaylistsTabEnabled",
            "channelPostsTabEnabled",
            "channelFeaturedContentEnabled",
            "channelShortsEnabled",
        ],
        numbers: [],
    },
    {
        sectionKey: "allFeeds",
        toggles: ["inFeedAdsEnabled"],
        numbers: [],
    },
    {
        sectionKey: "sidebar",
        toggles: [
            "sidebarShortsEnabled",
            "sidebarSubscriptionsMenuEnabled",
            "sidebarMoreEnabled",
            "sidebarFooterEnabled",
        ],
        numbers: [],
    },
    {
        sectionKey: "topBar",
        toggles: ["topLogoEnabled", "notificationBellEnabled", "micButtonEnabled"],
        numbers: [],
    },
];

let closeModeManagerIfOpen: () => void = () => {};
let refreshModeManagerLocale: () => void = () => {};

const bindModeManager = (): void => {
    const manageModesBtn = getButton("manageModesBtn");
    const modeManagerModal = getElement("modeManagerModal");
    const modeModalTitle = getElement("modeModalTitle");
    const modeManagerCloseBtn = getButton("modeManagerCloseBtn");
    const modeListView = getElement("modeListView");
    const modeEditorView = getElement("modeEditorView");
    const modeDriftBanner = getElement("modeDriftBanner");
    const modeDriftBannerText = getElement("modeDriftBannerText");
    const modeDriftUpdateBtn = getButton("modeDriftUpdateBtn");
    const modeDriftSaveNewBtn = getButton("modeDriftSaveNewBtn");
    const newModeOpenBtn = getButton("newModeOpenBtn");
    const newModeForm = getElement("newModeForm") as HTMLFormElement;
    const newModeNameInput = getInput("newModeNameInput");
    const newModeError = getElement("newModeError");
    const newModeBaseSelect = getElement("newModeBaseSelect") as HTMLSelectElement;
    const createModeCancelBtn = getButton("createModeCancelBtn");
    const modeListContainer = getElement("modeListContainer");
    const modeEditorBackBtn = getButton("modeEditorBackBtn");
    const modeEditorTitle = getElement("modeEditorTitle");
    const modeEditorSavedBadge = getElement("modeEditorSavedBadge");
    const modeEditorResetBtn = getButton("modeEditorResetBtn");
    const modeEditorDeleteBtn = getButton("modeEditorDeleteBtn");
    const modeEditorSearchInput = getInput("modeEditorSearchInput");
    const modeEditorActiveOnlyBtn = getButton("modeEditorActiveOnlyBtn");
    const modeEditorCaptureCurrentBtn = getButton("modeEditorCaptureCurrentBtn");
    const modeEditorEmptyState = getElement("modeEditorEmptyState");
    const modeEditorClearFiltersBtn = getButton("modeEditorClearFiltersBtn");
    const modeEditorNameGroup = getElement("modeEditorNameGroup");
    const modeEditorNameInput = getInput("modeEditorNameInput");
    const modeEditorNameError = getElement("modeEditorNameError");
    const modeEditorControls = getElement("modeEditorControls");

    let editingModeId: string | null = null;
    let pendingDeleteListModeId: string | null = null;
    let pendingDeleteEditor = false;
    let editorActiveOnly = false;
    let savedBadgeTimer: number | undefined;

    const showSavedBadge = (): void => {
        modeEditorSavedBadge.hidden = false;
        if (savedBadgeTimer !== undefined) {
            window.clearTimeout(savedBadgeTimer);
        }
        savedBadgeTimer = window.setTimeout(() => {
            modeEditorSavedBadge.hidden = true;
            savedBadgeTimer = undefined;
        }, 1500);
    };

    const getVisibleFocusableElements = (): HTMLElement[] => {
        const candidates = [
            ...modeManagerModal.querySelectorAll<HTMLElement>(
                'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
        ];
        return candidates.filter((element) => !element.closest("[hidden]"));
    };

    const populateNewModeBaseSelect = (): void => {
        const ui = TRANSLATIONS[currentLocale].ui;
        const currentOption = document.createElement("option");
        currentOption.value = "current";
        currentOption.textContent = ui.currentSettingsOption;

        const modeOptions = getAvailableModes(savedModeProfiles, ui.modeOptions).map((mode) => {
            const option = document.createElement("option");
            option.value = mode.id;
            option.textContent = mode.name;
            return option;
        });

        newModeBaseSelect.replaceChildren(currentOption, ...modeOptions);
    };

    const hideNewModeForm = (restoreFocus: boolean): void => {
        newModeForm.hidden = true;
        newModeNameInput.value = "";
        newModeError.hidden = true;
        if (restoreFocus) {
            newModeOpenBtn.focus();
        }
    };

    const formatModeSubtitle = (mode: AvailableMode): string => {
        const ui = TRANSLATIONS[currentLocale].ui;
        if (mode.kind === "default") {
            return ui.defaultModeDescription;
        }
        const summary = summarizeModeProfile(mode.profile);
        if (summary.enabledToggleCount === 0 && !summary.hasNumericOverrides) {
            return ui.defaultModeDescription;
        }
        const parts: string[] = [];
        if (summary.enabledToggleCount > 0) {
            parts.push(`${summary.enabledToggleCount} ${ui.modeSummaryToggles}`);
        }
        if (summary.videoPlaybackSpeed > 0) {
            parts.push(`${summary.videoPlaybackSpeed}x`);
        }
        if (summary.minDuration !== null) {
            parts.push(`≥${summary.minDuration}m`);
        }
        if (
            summary.hasNumericOverrides &&
            summary.videoPlaybackSpeed === 0 &&
            summary.minDuration === null
        ) {
            parts.push(ui.modeSummaryCustomLimits);
        }
        return parts.join(" · ");
    };

    const renderDriftBanner = (): void => {
        const ui = TRANSLATIONS[currentLocale].ui;
        const isDrifted = !areModeProfilesEqual(
            collectCurrentModeSnapshot(),
            resolveModePreset(currentMode, savedModeProfiles),
        );
        modeDriftBanner.hidden = !isDrifted;
        if (!isDrifted) {
            return;
        }
        modeDriftBannerText.textContent = ui.modeDriftBannerText;
        modeDriftSaveNewBtn.textContent = ui.saveAsNewModeButton;

        const activeMode = getAvailableModes(savedModeProfiles, ui.modeOptions).find(
            (mode) => mode.id === currentMode,
        );
        if (!activeMode || activeMode.kind === "default") {
            modeDriftUpdateBtn.hidden = true;
            return;
        }
        modeDriftUpdateBtn.hidden = false;
        modeDriftUpdateBtn.textContent = `${ui.updateModeButton} '${activeMode.name}'`;
    };

    const activateModeFromList = (mode: AvailableMode): void => {
        applyModeSnapshotToUi(mode.profile);
        currentMode = mode.id;
        renderModeMenu();
        renderModeSelection(mode.id);
        updateModeDriftIndicator();
        renderModeList();
        const saved = browser.storage.local.set({
            [CONFIGURATION_MODE_KEY]: mode.id,
            [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
            ...mode.profile,
        });
        if (reloadOnChange) {
            void saved.then(reloadTabIfEnabled);
        }
    };

    const renderModeList = (): void => {
        renderDriftBanner();
        const ui = TRANSLATIONS[currentLocale].ui;
        const modes = getAvailableModes(savedModeProfiles, ui.modeOptions);
        const customModeCount = savedModeProfiles.customModes.length;
        const cards = modes.map((mode) => {
            const isActive = mode.id === currentMode;
            const card = document.createElement("div");
            card.className = isActive ? "mode-card mode-card-active" : "mode-card";

            const info = document.createElement("div");
            info.className = "mode-card-info";

            const titleRow = document.createElement("div");
            titleRow.className = "mode-card-title-row";

            const nameSpan = document.createElement("span");
            nameSpan.className = "mode-card-name";
            nameSpan.textContent = mode.name;
            titleRow.appendChild(nameSpan);

            const kindBadge = document.createElement("span");
            kindBadge.className = "mode-badge";
            kindBadge.textContent = mode.kind === "custom" ? ui.customBadge : ui.builtinBadge;
            titleRow.appendChild(kindBadge);

            if (
                mode.kind === "builtin" &&
                (mode.id === "normal" || mode.id === "study" || mode.id === "custom") &&
                isBuiltinModeModified(mode.id, savedModeProfiles)
            ) {
                const modifiedBadge = document.createElement("span");
                modifiedBadge.className = "mode-badge mode-badge-modified";
                modifiedBadge.textContent = ui.modifiedBadge;
                titleRow.appendChild(modifiedBadge);
            }

            if (isActive) {
                const activeBadge = document.createElement("span");
                activeBadge.className = "mode-badge mode-badge-active";
                activeBadge.textContent = ui.activeBadge;
                titleRow.appendChild(activeBadge);
            }

            info.appendChild(titleRow);

            const subtitle = document.createElement("div");
            subtitle.className = "mode-card-subtitle";
            subtitle.textContent = formatModeSubtitle(mode);
            info.appendChild(subtitle);

            card.appendChild(info);

            const actions = document.createElement("div");
            actions.className = "mode-card-actions";

            if (!isActive) {
                const activateButton = document.createElement("button");
                activateButton.type = "button";
                activateButton.className = "settings-btn mode-action-btn mode-primary-btn";
                activateButton.setAttribute("data-mode-activate", mode.id);
                activateButton.textContent = ui.activateModeButton;
                activateButton.addEventListener("click", () => {
                    activateModeFromList(mode);
                });
                actions.appendChild(activateButton);
            }

            if (mode.kind === "default") {
                const readOnlyBadge = document.createElement("span");
                readOnlyBadge.className = "mode-badge";
                readOnlyBadge.textContent = ui.readOnlyBadge;
                actions.appendChild(readOnlyBadge);
            } else {
                const editButton = document.createElement("button");
                editButton.type = "button";
                editButton.className = "settings-btn mode-action-btn";
                editButton.setAttribute("data-mode-edit", mode.id);
                editButton.textContent = ui.editModeButton;
                editButton.addEventListener("click", () => {
                    openModeEditor(mode.id);
                });
                actions.appendChild(editButton);
            }

            const duplicateButton = document.createElement("button");
            duplicateButton.type = "button";
            duplicateButton.className = "settings-btn mode-action-btn";
            duplicateButton.setAttribute("data-mode-duplicate", mode.id);
            duplicateButton.textContent = ui.duplicateModeButton;
            duplicateButton.addEventListener("click", () => {
                const { savedProfiles: nextProfiles, created } = duplicateMode(
                    savedModeProfiles,
                    mode.id,
                    ui.copySuffix,
                );
                savedModeProfiles = nextProfiles;
                void browser.storage.local.set({
                    [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
                });
                renderModeMenu();
                renderModeSelection(currentMode);
                openModeEditor(created.id);
                modeEditorNameInput.focus();
                (modeEditorNameInput as HTMLInputElement & { select?: () => void }).select?.();
            });
            actions.appendChild(duplicateButton);

            if (mode.kind === "custom") {
                if (customModeCount >= 2) {
                    const customIndex = savedModeProfiles.customModes.findIndex(
                        (entry) => entry.id === mode.id,
                    );
                    const moveUpButton = document.createElement("button");
                    moveUpButton.type = "button";
                    moveUpButton.className = "settings-btn mode-action-btn mode-move-btn";
                    moveUpButton.setAttribute("data-mode-move-up", mode.id);
                    moveUpButton.setAttribute("aria-label", ui.moveModeUpLabel);
                    moveUpButton.setAttribute("title", ui.moveModeUpLabel);
                    moveUpButton.textContent = "↑";
                    moveUpButton.disabled = customIndex <= 0;
                    moveUpButton.addEventListener("click", () => {
                        savedModeProfiles = moveCustomMode(savedModeProfiles, mode.id, "up");
                        void browser.storage.local.set({
                            [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
                        });
                        renderModeMenu();
                        renderModeSelection(currentMode);
                        renderModeList();
                    });
                    actions.appendChild(moveUpButton);

                    const moveDownButton = document.createElement("button");
                    moveDownButton.type = "button";
                    moveDownButton.className = "settings-btn mode-action-btn mode-move-btn";
                    moveDownButton.setAttribute("data-mode-move-down", mode.id);
                    moveDownButton.setAttribute("aria-label", ui.moveModeDownLabel);
                    moveDownButton.setAttribute("title", ui.moveModeDownLabel);
                    moveDownButton.textContent = "↓";
                    moveDownButton.disabled =
                        customIndex === -1 || customIndex >= customModeCount - 1;
                    moveDownButton.addEventListener("click", () => {
                        savedModeProfiles = moveCustomMode(savedModeProfiles, mode.id, "down");
                        void browser.storage.local.set({
                            [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
                        });
                        renderModeMenu();
                        renderModeSelection(currentMode);
                        renderModeList();
                    });
                    actions.appendChild(moveDownButton);
                }

                const deleteButton = document.createElement("button");
                deleteButton.type = "button";
                deleteButton.className = "settings-btn mode-action-btn mode-danger-btn";
                deleteButton.setAttribute("data-mode-delete", mode.id);
                const isConfirming = pendingDeleteListModeId === mode.id;
                deleteButton.textContent = isConfirming
                    ? ui.confirmDeleteModeButton
                    : ui.deleteModeButton;
                deleteButton.addEventListener("click", () => {
                    if (pendingDeleteListModeId !== mode.id) {
                        pendingDeleteListModeId = mode.id;
                        renderModeList();
                        modeListContainer
                            .querySelector<HTMLButtonElement>(`[data-mode-delete="${mode.id}"]`)
                            ?.focus();
                        return;
                    }
                    handleDeleteCustomMode(mode.id);
                });
                actions.appendChild(deleteButton);
            }

            card.appendChild(actions);
            return card;
        });

        modeListContainer.replaceChildren(...cards);
    };

    const showListView = (focusModeId?: string): void => {
        editingModeId = null;
        pendingDeleteEditor = false;
        modeEditorView.hidden = true;
        modeListView.hidden = false;
        renderModeList();
        if (focusModeId) {
            modeListContainer
                .querySelector<HTMLButtonElement>(`[data-mode-edit="${focusModeId}"]`)
                ?.focus();
        }
    };

    const readEditorProfile = (fallback: ModeProfileSnapshot): ModeProfileSnapshot => {
        const raw: Record<string, unknown> = {};
        for (const toggle of modeEditorControls.querySelectorAll<HTMLInputElement>(
            "[data-editor-toggle]",
        )) {
            const key = toggle.getAttribute("data-editor-toggle");
            if (key) {
                raw[key] = toggle.checked;
            }
        }
        for (const input of modeEditorControls.querySelectorAll<HTMLInputElement>(
            "[data-editor-number]",
        )) {
            const key = input.getAttribute("data-editor-number");
            if (key) {
                raw[key] = input.value === "" ? 0 : input.value;
            }
        }
        return sanitizeModeProfile(raw, fallback);
    };

    const updateEditorResetButtonState = (modeId: string): void => {
        if (modeId === "normal" || modeId === "study" || modeId === "custom") {
            modeEditorResetBtn.disabled = !isBuiltinModeModified(modeId, savedModeProfiles);
            return;
        }
        modeEditorResetBtn.disabled = false;
    };

    const syncEditorUpdate = (modeId: string, updatedProfile: ModeProfileSnapshot): void => {
        savedModeProfiles = updateModeProfile(savedModeProfiles, modeId, updatedProfile);
        updateEditorResetButtonState(modeId);
        showSavedBadge();
        if (modeId === currentMode) {
            applyModeSnapshotToUi(updatedProfile);
            updateModeDriftIndicator();
            const saved = browser.storage.local.set({
                [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
                ...updatedProfile,
            });
            if (reloadOnChange) {
                void saved.then(reloadTabIfEnabled);
            }
            return;
        }
        updateModeDriftIndicator();
        void browser.storage.local.set({ [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles });
    };

    const isNumericOverrideActive = (key: string, value: number): boolean => {
        if (
            key === "homeBlurThumbnailsStrength" ||
            key === "searchBlurThumbnailsStrength" ||
            key === "videoBlurThumbnailsStrength"
        ) {
            return value !== BLUR_STRENGTH_DEFAULT;
        }
        return value > 0;
    };

    const updateSectionActiveCount = (group: HTMLElement, countBadge: HTMLElement): void => {
        let count = 0;
        for (const toggle of group.querySelectorAll<HTMLInputElement>("[data-editor-toggle]")) {
            if (toggle.checked) {
                count += 1;
            }
        }
        for (const input of group.querySelectorAll<HTMLInputElement>("[data-editor-number]")) {
            const key = input.getAttribute("data-editor-number") ?? "";
            const parsed = Number(input.value);
            const value = Number.isFinite(parsed) && input.value !== "" ? parsed : 0;
            if (isNumericOverrideActive(key, value)) {
                count += 1;
            }
        }
        countBadge.textContent = String(count);
    };

    const applyEditorFilters = (): void => {
        const query = modeEditorSearchInput.value.trim().toLowerCase();
        let anyGroupVisible = false;

        for (const group of modeEditorControls.querySelectorAll<HTMLElement>(
            ".mode-editor-group",
        )) {
            let groupHasVisibleRow = false;
            const sectionLabel = group.getAttribute("data-editor-section-label") ?? "";

            for (const row of group.querySelectorAll<HTMLElement>(".mode-editor-row")) {
                const rowLabel = row.getAttribute("data-editor-row-label") ?? "";
                const matchesQuery =
                    !query || rowLabel.includes(query) || sectionLabel.includes(query);

                let matchesActive = true;
                if (editorActiveOnly) {
                    const toggle = row.querySelector<HTMLInputElement>("[data-editor-toggle]");
                    if (toggle) {
                        matchesActive = toggle.checked;
                    } else {
                        const numberInput =
                            row.querySelector<HTMLInputElement>("[data-editor-number]");
                        const key = numberInput?.getAttribute("data-editor-number") ?? "";
                        const parsed = Number(numberInput?.value ?? "");
                        const val =
                            numberInput && numberInput.value !== "" && Number.isFinite(parsed)
                                ? parsed
                                : 0;
                        matchesActive = isNumericOverrideActive(key, val);
                    }
                }

                const visible = matchesQuery && matchesActive;
                row.hidden = !visible;
                if (visible) {
                    groupHasVisibleRow = true;
                }
            }

            group.hidden = !groupHasVisibleRow;
            if (groupHasVisibleRow) {
                anyGroupVisible = true;
            }
        }

        modeEditorEmptyState.hidden = anyGroupVisible;
    };

    const renderEditorControls = (modeId: string, profile: ModeProfileSnapshot): void => {
        const dict = TRANSLATIONS[currentLocale];
        const fragment = document.createDocumentFragment();

        const getNumericLabel = (
            labelType: EditorSectionConfig["numbers"][number]["labelType"],
        ): string => {
            switch (labelType) {
                case "videoSpeed":
                    return dict.ui.videoSpeed;
                case "maxVideos":
                    return dict.ui.maxVideos;
                case "minMinutes":
                    return dict.ui.minMinutes;
                case "maxMinutes":
                    return dict.ui.maxMinutes;
                case "minViews":
                    return dict.ui.minViews;
                case "maxViews":
                    return dict.ui.maxViews;
                case "blur":
                    return dict.ui.blurStrengthLabel;
            }
        };

        for (const section of EDITOR_SECTIONS) {
            const sectionName = dict.sections[section.sectionKey];
            const group = document.createElement("details");
            group.className = "mode-editor-group";
            group.setAttribute("open", "");
            group.setAttribute("data-editor-section-label", sectionName.toLowerCase());

            const summary = document.createElement("summary");
            summary.className = "mode-editor-section";

            const headingText = document.createElement("span");
            headingText.textContent = sectionName;

            const countBadge = document.createElement("span");
            countBadge.className = "mode-editor-section-count";

            summary.append(headingText, countBadge);
            group.appendChild(summary);

            for (const toggleKey of section.toggles) {
                const row = document.createElement("label");
                row.className = "mode-editor-row";
                const labelText = dict.features[toggleKey];
                row.setAttribute("data-editor-row-label", labelText.toLowerCase());

                const labelSpan = document.createElement("span");
                labelSpan.className = "mode-editor-row-label";
                labelSpan.textContent = labelText;

                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.checked = profile[toggleKey];
                checkbox.setAttribute("data-editor-toggle", toggleKey);
                checkbox.addEventListener("change", () => {
                    const currentProfile = resolveModePreset(modeId, savedModeProfiles);
                    const nextProfile = readEditorProfile(currentProfile);
                    syncEditorUpdate(modeId, nextProfile);
                    updateSectionActiveCount(group, countBadge);
                    if (editorActiveOnly) {
                        applyEditorFilters();
                    }
                });

                row.append(labelSpan, checkbox);
                group.appendChild(row);
            }

            for (const numConfig of section.numbers) {
                const row = document.createElement("div");
                row.className = "mode-editor-row";
                const labelText = getNumericLabel(numConfig.labelType);
                row.setAttribute("data-editor-row-label", labelText.toLowerCase());

                const label = document.createElement("label");
                label.className = "mode-editor-row-label";
                const inputId = `modeEditor_${numConfig.key}`;
                label.htmlFor = inputId;
                label.textContent = labelText;

                const controls = document.createElement("div");
                controls.className = "limit-controls";

                const decreaseButton = document.createElement("button");
                decreaseButton.type = "button";
                decreaseButton.className = "limit-btn";
                decreaseButton.textContent = "−";
                decreaseButton.setAttribute("data-editor-decrease", numConfig.key);
                decreaseButton.setAttribute("aria-label", `${labelText} -`);

                const input = document.createElement("input");
                input.id = inputId;
                input.className = "limit-input";
                const isViewCountField =
                    numConfig.labelType === "minViews" || numConfig.labelType === "maxViews";
                input.type = isViewCountField ? "text" : "number";
                if (isViewCountField) {
                    input.inputMode = "decimal";
                } else {
                    input.min = String(numConfig.min);
                    input.max = String(numConfig.max);
                    input.step = String(numConfig.step);
                }
                input.placeholder =
                    numConfig.labelType === "blur" ? "8" : dict.ui.maxVideosOffPlaceholder;
                input.setAttribute("data-editor-number", numConfig.key);

                const increaseButton = document.createElement("button");
                increaseButton.type = "button";
                increaseButton.className = "limit-btn";
                increaseButton.textContent = "+";
                increaseButton.setAttribute("data-editor-increase", numConfig.key);
                increaseButton.setAttribute("aria-label", `${labelText} +`);

                const formatEditorNumericValue = (key: EditorNumericKey, value: number): string => {
                    if (
                        key === "homeBlurThumbnailsStrength" ||
                        key === "searchBlurThumbnailsStrength" ||
                        key === "videoBlurThumbnailsStrength"
                    ) {
                        return String(value);
                    }
                    if (
                        key === "homeMinViews" ||
                        key === "homeMaxViews" ||
                        key === "searchMinViews" ||
                        key === "searchMaxViews"
                    ) {
                        return formatViewCountCompact(value);
                    }
                    return value > 0 ? String(value) : "";
                };

                const renderNumericControl = (value: number): void => {
                    input.value = formatEditorNumericValue(numConfig.key, value);
                    const minBound = numConfig.labelType === "blur" ? BLUR_STRENGTH_MIN : 0;
                    decreaseButton.disabled = value <= minBound;
                    increaseButton.disabled = value >= numConfig.max;
                };

                const commitNumericControl = (): void => {
                    const currentProfile = resolveModePreset(modeId, savedModeProfiles);
                    const nextProfile = readEditorProfile(currentProfile);
                    syncEditorUpdate(modeId, nextProfile);
                    for (const numInput of modeEditorControls.querySelectorAll<HTMLInputElement>(
                        "[data-editor-number]",
                    )) {
                        const key = numInput.getAttribute("data-editor-number") as
                            EditorSectionConfig["numbers"][number]["key"] | null;
                        if (!key) {
                            continue;
                        }
                        const val = nextProfile[key];
                        const isBlur =
                            key === "homeBlurThumbnailsStrength" ||
                            key === "searchBlurThumbnailsStrength" ||
                            key === "videoBlurThumbnailsStrength";
                        const isView =
                            key === "homeMinViews" ||
                            key === "homeMaxViews" ||
                            key === "searchMinViews" ||
                            key === "searchMaxViews";
                        numInput.value = formatEditorNumericValue(key, val);
                        const decBtn = modeEditorControls.querySelector<HTMLButtonElement>(
                            `[data-editor-decrease="${key}"]`,
                        );
                        const incBtn = modeEditorControls.querySelector<HTMLButtonElement>(
                            `[data-editor-increase="${key}"]`,
                        );
                        if (decBtn) {
                            decBtn.disabled = val <= (isBlur ? BLUR_STRENGTH_MIN : 0);
                        }
                        if (incBtn) {
                            const maxBound = isView
                                ? MAX_VIEW_COUNT
                                : Number(numInput.max) || VIDEO_LIMIT_MAX;
                            incBtn.disabled = val >= maxBound;
                        }
                    }
                    updateSectionActiveCount(group, countBadge);
                    if (editorActiveOnly) {
                        applyEditorFilters();
                    }
                };

                renderNumericControl(profile[numConfig.key]);

                decreaseButton.addEventListener("click", () => {
                    const currentProfile = resolveModePreset(modeId, savedModeProfiles);
                    const currentVal = currentProfile[numConfig.key];
                    let nextVal: number;
                    if (numConfig.labelType === "videoSpeed") {
                        const base =
                            currentVal === VIDEO_SPEED_DEFAULT ? VIDEO_SPEED_NORMAL : currentVal;
                        const rawNext = roundVideoSpeed(base - VIDEO_SPEED_STEP);
                        nextVal =
                            rawNext === VIDEO_SPEED_NORMAL
                                ? VIDEO_SPEED_DEFAULT
                                : Math.max(VIDEO_SPEED_MIN, rawNext);
                    } else if (numConfig.labelType === "blur") {
                        nextVal = Math.max(BLUR_STRENGTH_MIN, currentVal - 1);
                    } else if (isViewCountField) {
                        nextVal = stepDownViewCount(currentVal);
                    } else {
                        nextVal = Math.max(0, currentVal - 1);
                    }
                    input.value = formatEditorNumericValue(numConfig.key, nextVal);
                    commitNumericControl();
                });

                increaseButton.addEventListener("click", () => {
                    const currentProfile = resolveModePreset(modeId, savedModeProfiles);
                    const currentVal = currentProfile[numConfig.key];
                    let nextVal: number;
                    if (numConfig.labelType === "videoSpeed") {
                        const base =
                            currentVal === VIDEO_SPEED_DEFAULT ? VIDEO_SPEED_NORMAL : currentVal;
                        const rawNext = roundVideoSpeed(base + VIDEO_SPEED_STEP);
                        nextVal =
                            rawNext === VIDEO_SPEED_NORMAL
                                ? VIDEO_SPEED_DEFAULT
                                : Math.min(VIDEO_SPEED_MAX, rawNext);
                    } else if (numConfig.labelType === "blur") {
                        nextVal = Math.min(BLUR_STRENGTH_MAX, currentVal + 1);
                    } else if (isViewCountField) {
                        nextVal = stepUpViewCount(currentVal);
                    } else {
                        nextVal = Math.min(numConfig.max, currentVal + 1);
                    }
                    input.value = formatEditorNumericValue(numConfig.key, nextVal);
                    commitNumericControl();
                });

                input.addEventListener("keydown", (event) => {
                    if (isViewCountField) {
                        if (event.key === "Enter") {
                            event.preventDefault();
                            commitNumericControl();
                        }
                        return;
                    }
                    const blocked =
                        numConfig.labelType === "videoSpeed"
                            ? BLOCKED_SPEED_KEYS
                            : BLOCKED_LIMIT_KEYS;
                    if (blocked.has(event.key)) {
                        event.preventDefault();
                    }
                });

                input.addEventListener("change", commitNumericControl);

                controls.append(decreaseButton, input, increaseButton);
                row.append(label, controls);
                group.appendChild(row);
            }

            updateSectionActiveCount(group, countBadge);
            fragment.appendChild(group);
        }

        modeEditorControls.replaceChildren(fragment);
        applyEditorFilters();
    };

    const openModeEditor = (modeId: string): void => {
        const ui = TRANSLATIONS[currentLocale].ui;
        const modes = getAvailableModes(savedModeProfiles, ui.modeOptions);
        const target = modes.find((mode) => mode.id === modeId);
        if (!target || target.kind === "default") {
            return;
        }

        editingModeId = modeId;
        pendingDeleteListModeId = null;
        pendingDeleteEditor = false;
        editorActiveOnly = false;
        modeEditorSavedBadge.hidden = true;
        modeEditorSearchInput.value = "";
        modeEditorActiveOnlyBtn.setAttribute("aria-pressed", "false");
        modeListView.hidden = true;
        modeEditorView.hidden = false;
        modeEditorTitle.textContent = target.name;

        const isBuiltin = target.kind === "builtin";
        modeEditorResetBtn.hidden = !isBuiltin;
        updateEditorResetButtonState(modeId);
        modeEditorDeleteBtn.hidden = isBuiltin;
        modeEditorDeleteBtn.textContent = ui.deleteModeButton;
        modeEditorNameGroup.hidden = isBuiltin;
        modeEditorNameError.hidden = true;

        if (!isBuiltin) {
            modeEditorNameInput.value = target.name;
        }

        renderEditorControls(modeId, target.profile);
        modeEditorBackBtn.focus();
    };

    const handleDeleteCustomMode = (modeId: string): void => {
        const result = deleteCustomMode(savedModeProfiles, modeId, currentMode);
        savedModeProfiles = result.savedProfiles;
        const wasActive = currentMode === modeId;
        currentMode = result.nextActiveModeId;
        pendingDeleteListModeId = null;
        pendingDeleteEditor = false;

        renderModeMenu();
        renderModeSelection(currentMode);
        updateModeDriftIndicator();

        if (wasActive) {
            const fallbackProfile = buildAllOffModeProfile();
            applyModeSnapshotToUi(fallbackProfile);
            const saved = browser.storage.local.set({
                [CONFIGURATION_MODE_KEY]: currentMode,
                [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
                ...fallbackProfile,
            });
            if (reloadOnChange) {
                void saved.then(reloadTabIfEnabled);
            }
        } else {
            void browser.storage.local.set({
                [CONFIGURATION_MODE_KEY]: currentMode,
                [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
            });
        }

        showListView();
    };

    const openModal = (): void => {
        pendingDeleteListModeId = null;
        pendingDeleteEditor = false;
        editingModeId = null;
        modeEditorView.hidden = true;
        modeListView.hidden = false;
        hideNewModeForm(false);
        renderModeList();
        modeManagerModal.hidden = false;
        modeManagerModal.removeAttribute("inert");
        modeModalTitle.focus();
    };

    const closeModal = (): void => {
        if (modeManagerModal.hidden) {
            return;
        }
        editingModeId = null;
        pendingDeleteListModeId = null;
        pendingDeleteEditor = false;
        modeManagerModal.hidden = true;
        modeManagerModal.setAttribute("inert", "");
        manageModesBtn.focus();
    };

    closeModeManagerIfOpen = closeModal;

    refreshModeManagerLocale = (): void => {
        if (modeManagerModal.hidden) {
            return;
        }
        if (!newModeForm.hidden) {
            populateNewModeBaseSelect();
        }
        if (editingModeId) {
            openModeEditor(editingModeId);
        } else {
            renderModeList();
        }
    };

    manageModesBtn.addEventListener("click", openModal);
    modeManagerCloseBtn.addEventListener("click", closeModal);

    newModeOpenBtn.addEventListener("click", () => {
        populateNewModeBaseSelect();
        newModeForm.hidden = false;
        newModeError.hidden = true;
        newModeNameInput.value = "";
        newModeNameInput.focus();
    });

    modeDriftUpdateBtn.addEventListener("click", () => {
        if (currentMode === DEFAULT_CONFIGURATION_MODE) {
            return;
        }
        savedModeProfiles = updateModeProfile(
            savedModeProfiles,
            currentMode,
            collectCurrentModeSnapshot(),
        );
        void browser.storage.local.set({ [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles });
        renderModeMenu();
        renderModeSelection(currentMode);
        updateModeDriftIndicator();
        renderModeList();
    });

    modeDriftSaveNewBtn.addEventListener("click", () => {
        populateNewModeBaseSelect();
        newModeBaseSelect.value = "current";
        newModeForm.hidden = false;
        newModeError.hidden = true;
        newModeNameInput.value = "";
        newModeNameInput.focus();
    });

    modeEditorSearchInput.addEventListener("input", () => {
        applyEditorFilters();
    });

    modeEditorActiveOnlyBtn.addEventListener("click", () => {
        editorActiveOnly = !editorActiveOnly;
        modeEditorActiveOnlyBtn.setAttribute("aria-pressed", String(editorActiveOnly));
        applyEditorFilters();
    });

    modeEditorClearFiltersBtn.addEventListener("click", () => {
        modeEditorSearchInput.value = "";
        editorActiveOnly = false;
        modeEditorActiveOnlyBtn.setAttribute("aria-pressed", "false");
        applyEditorFilters();
        modeEditorSearchInput.focus();
    });

    modeEditorCaptureCurrentBtn.addEventListener("click", () => {
        if (!editingModeId) {
            return;
        }
        const snapshot = collectCurrentModeSnapshot();
        syncEditorUpdate(editingModeId, snapshot);
        renderEditorControls(editingModeId, resolveModePreset(editingModeId, savedModeProfiles));
    });

    createModeCancelBtn.addEventListener("click", () => {
        hideNewModeForm(true);
    });

    newModeForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const trimmedName = newModeNameInput.value.trim();
        if (!trimmedName) {
            newModeError.hidden = false;
            newModeNameInput.focus();
            return;
        }

        const baseId = newModeBaseSelect.value;
        const baseProfile =
            baseId === "current"
                ? collectCurrentModeSnapshot()
                : resolveModePreset(baseId, savedModeProfiles);
        const { savedProfiles: nextProfiles, created } = createCustomMode(
            savedModeProfiles,
            trimmedName,
            baseProfile,
        );
        savedModeProfiles = nextProfiles;
        void browser.storage.local.set({ [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles });
        renderModeMenu();
        renderModeSelection(currentMode);
        updateModeDriftIndicator();
        hideNewModeForm(false);
        openModeEditor(created.id);
    });

    modeEditorBackBtn.addEventListener("click", () => {
        const previousId = editingModeId ?? undefined;
        showListView(previousId);
    });

    modeEditorNameInput.addEventListener("input", () => {
        if (!editingModeId) {
            return;
        }
        const trimmed = modeEditorNameInput.value.trim();
        if (!trimmed) {
            modeEditorNameError.hidden = false;
            return;
        }
        modeEditorNameError.hidden = true;
        savedModeProfiles = renameCustomMode(savedModeProfiles, editingModeId, trimmed);
        modeEditorTitle.textContent = trimmed.slice(0, 32);
        showSavedBadge();
        renderModeMenu();
        renderModeSelection(currentMode);
        updateModeDriftIndicator();
        void browser.storage.local.set({ [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles });
    });

    modeEditorResetBtn.addEventListener("click", () => {
        if (editingModeId !== "normal" && editingModeId !== "study" && editingModeId !== "custom") {
            return;
        }
        savedModeProfiles = resetBuiltinMode(savedModeProfiles, editingModeId);
        const restored = resolveModePreset(editingModeId, savedModeProfiles);
        updateEditorResetButtonState(editingModeId);
        renderEditorControls(editingModeId, restored);
        if (editingModeId === currentMode) {
            applyModeSnapshotToUi(restored);
            updateModeDriftIndicator();
            const saved = browser.storage.local.set({
                [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
                ...restored,
            });
            if (reloadOnChange) {
                void saved.then(reloadTabIfEnabled);
            }
        } else {
            updateModeDriftIndicator();
            void browser.storage.local.set({
                [CONFIGURATION_MODE_PROFILES_KEY]: savedModeProfiles,
            });
        }
    });

    modeEditorDeleteBtn.addEventListener("click", () => {
        if (!editingModeId) {
            return;
        }
        if (!pendingDeleteEditor) {
            pendingDeleteEditor = true;
            modeEditorDeleteBtn.textContent =
                TRANSLATIONS[currentLocale].ui.confirmDeleteModeButton;
            return;
        }
        handleDeleteCustomMode(editingModeId);
    });

    modeManagerModal.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            if (!modeEditorView.hidden) {
                const previousId = editingModeId ?? undefined;
                showListView(previousId);
            } else if (!newModeForm.hidden) {
                hideNewModeForm(true);
            } else {
                closeModal();
            }
            return;
        }

        if (event.key === "Tab") {
            const focusable = getVisibleFocusableElements();
            if (focusable.length === 0) {
                return;
            }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (!first || !last) {
                return;
            }
            const active = document.activeElement;
            if (event.shiftKey && (active === first || active === modeModalTitle)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && active === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
};

const versionValueElement = document.getElementById("versionValue");
if (versionValueElement) {
    const manifestVersion = (
        browser.runtime as { getManifest?: () => { version?: string } } | undefined
    )?.getManifest?.()?.version;
    if (manifestVersion) {
        versionValueElement.textContent = `v${manifestVersion}`;
    }
}

bindModeManager();
bindTranscriptControls();

const bindTranscriptSettingsModal = (): void => {
    const settingsBtn = getButton("transcriptSettingsBtn");
    const modal = getElement("transcriptSettingsModal");
    const modalTitle = getElement("transcriptModalTitle");
    const closeBtn = getButton("transcriptModalCloseBtn");
    const savedBadge = getElement("transcriptSavedBadge");
    const removeTimestampsToggle = getInput("transcriptRemoveTimestampsToggle");
    const applyReplacementsToggle = getInput("transcriptApplyReplacementsToggle");
    const rulesCount = getElement("transcriptRulesCount");
    const addRuleBtn = getButton("addTranscriptRuleBtn");
    const rulesEmpty = getElement("transcriptRulesEmpty");
    const rulesList = getElement("transcriptRulesList");
    const liveRegion = getElement("transcriptRulesLiveRegion");
    const previewInput = getInput("transcriptPreviewInput");
    const previewOutput = getElement("transcriptPreviewOutput");

    let savedBadgeTimer: ReturnType<typeof setTimeout> | undefined;

    const flashSavedBadge = (): void => {
        savedBadge.hidden = false;
        if (savedBadgeTimer !== undefined) {
            clearTimeout(savedBadgeTimer);
        }
        savedBadgeTimer = setTimeout(() => {
            savedBadge.hidden = true;
        }, 1200);
    };

    const renderPreview = (): void => {
        const formatted = formatTranscriptSegments([previewInput.value], {
            includeTimestamps: !currentTranscriptSettings.removeTimestamps,
        });
        previewOutput.textContent = applyTranscriptReplacements(
            formatted,
            currentTranscriptSettings,
        );
    };

    const renderRulesSummary = (): void => {
        const total = currentTranscriptSettings.rules.length;
        const active = currentTranscriptSettings.rules.filter((rule) => rule.enabled).length;
        rulesCount.textContent = `${active}/${total}`;
        rulesEmpty.hidden = total > 0;
    };

    const persistTranscriptSettings = (next: TranscriptSettings): void => {
        currentTranscriptSettings = next;
        void browser.storage.local.set({ [TRANSCRIPT_SETTINGS_KEY]: next });
        flashSavedBadge();
        renderRulesSummary();
        renderPreview();
    };

    const createRuleCard = (
        rule: TranscriptReplacementRule,
        index: number,
        total: number,
    ): HTMLElement => {
        const ui = TRANSLATIONS[currentLocale].ui;
        const card = document.createElement("div");
        card.className = "transcript-rule-card";
        card.dataset.ruleId = rule.id;

        const topRow = document.createElement("div");
        topRow.className = "transcript-rule-top";

        const enableToggle = document.createElement("input");
        enableToggle.type = "checkbox";
        enableToggle.checked = rule.enabled;
        enableToggle.setAttribute("aria-label", ui.transcriptApplyReplacementsLabel);
        enableToggle.addEventListener("change", () => {
            persistTranscriptSettings(
                updateTranscriptRule(currentTranscriptSettings, rule.id, {
                    enabled: enableToggle.checked,
                }),
            );
        });

        const actions = document.createElement("div");
        actions.className = "transcript-rule-actions";

        const matchCaseBtn = document.createElement("button");
        matchCaseBtn.type = "button";
        matchCaseBtn.className = "transcript-flag-btn";
        matchCaseBtn.textContent = "Aa";
        matchCaseBtn.setAttribute("aria-pressed", String(rule.matchCase));
        matchCaseBtn.setAttribute("aria-label", ui.transcriptMatchCaseLabel);
        matchCaseBtn.title = ui.transcriptMatchCaseLabel;
        matchCaseBtn.addEventListener("click", () => {
            const nextValue = matchCaseBtn.getAttribute("aria-pressed") !== "true";
            matchCaseBtn.setAttribute("aria-pressed", String(nextValue));
            persistTranscriptSettings(
                updateTranscriptRule(currentTranscriptSettings, rule.id, {
                    matchCase: nextValue,
                }),
            );
        });

        const wholeWordBtn = document.createElement("button");
        wholeWordBtn.type = "button";
        wholeWordBtn.className = "transcript-flag-btn";
        wholeWordBtn.textContent = "\\b";
        wholeWordBtn.setAttribute("aria-pressed", String(rule.wholeWord));
        wholeWordBtn.setAttribute("aria-label", ui.transcriptWholeWordLabel);
        wholeWordBtn.title = ui.transcriptWholeWordLabel;
        wholeWordBtn.addEventListener("click", () => {
            const nextValue = wholeWordBtn.getAttribute("aria-pressed") !== "true";
            wholeWordBtn.setAttribute("aria-pressed", String(nextValue));
            persistTranscriptSettings(
                updateTranscriptRule(currentTranscriptSettings, rule.id, {
                    wholeWord: nextValue,
                }),
            );
        });

        const moveUpBtn = document.createElement("button");
        moveUpBtn.type = "button";
        moveUpBtn.className = "settings-btn mode-action-btn mode-move-btn";
        moveUpBtn.dataset.ruleAction = "up";
        moveUpBtn.textContent = "\u2191";
        moveUpBtn.disabled = index === 0;
        moveUpBtn.setAttribute("aria-label", ui.transcriptMoveRuleUp);
        moveUpBtn.title = ui.transcriptMoveRuleUp;
        moveUpBtn.addEventListener("click", () => {
            persistTranscriptSettings(moveTranscriptRule(currentTranscriptSettings, rule.id, "up"));
            renderRulesList();
            const targetBtn = rulesList.querySelector<HTMLButtonElement>(
                `[data-rule-id="${rule.id}"] [data-rule-action="up"]`,
            );
            targetBtn?.focus();
        });

        const moveDownBtn = document.createElement("button");
        moveDownBtn.type = "button";
        moveDownBtn.className = "settings-btn mode-action-btn mode-move-btn";
        moveDownBtn.dataset.ruleAction = "down";
        moveDownBtn.textContent = "\u2193";
        moveDownBtn.disabled = index === total - 1;
        moveDownBtn.setAttribute("aria-label", ui.transcriptMoveRuleDown);
        moveDownBtn.title = ui.transcriptMoveRuleDown;
        moveDownBtn.addEventListener("click", () => {
            persistTranscriptSettings(
                moveTranscriptRule(currentTranscriptSettings, rule.id, "down"),
            );
            renderRulesList();
            const targetBtn = rulesList.querySelector<HTMLButtonElement>(
                `[data-rule-id="${rule.id}"] [data-rule-action="down"]`,
            );
            targetBtn?.focus();
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "settings-btn mode-action-btn mode-danger-btn";
        deleteBtn.textContent = "\u00d7";
        deleteBtn.setAttribute("aria-label", ui.transcriptDeleteRule);
        deleteBtn.title = ui.transcriptDeleteRule;
        deleteBtn.addEventListener("click", () => {
            persistTranscriptSettings(deleteTranscriptRule(currentTranscriptSettings, rule.id));
            renderRulesList();
            liveRegion.textContent = ui.transcriptDeleteRule;
            addRuleBtn.focus();
        });

        actions.append(matchCaseBtn, wholeWordBtn, moveUpBtn, moveDownBtn, deleteBtn);
        topRow.append(enableToggle, actions);

        const inputsRow = document.createElement("div");
        inputsRow.className = "transcript-rule-inputs";

        const findInput = document.createElement("input");
        findInput.type = "text";
        findInput.className = "mode-text-input";
        findInput.dataset.ruleField = "find";
        findInput.value = rule.find;
        findInput.placeholder = ui.transcriptFindPlaceholder;
        findInput.setAttribute("aria-label", ui.transcriptFindLabel);
        findInput.autocomplete = "off";
        findInput.spellcheck = false;

        const replaceInput = document.createElement("input");
        replaceInput.type = "text";
        replaceInput.className = "mode-text-input";
        replaceInput.dataset.ruleField = "replace";
        replaceInput.value = rule.replace;
        replaceInput.placeholder = ui.transcriptReplacePlaceholder;
        replaceInput.setAttribute("aria-label", ui.transcriptReplaceLabel);
        replaceInput.autocomplete = "off";
        replaceInput.spellcheck = false;

        const errorText = document.createElement("div");
        errorText.className = "transcript-rule-error";
        errorText.setAttribute("role", "alert");
        errorText.textContent = ui.transcriptFindRequiredError;
        errorText.hidden = rule.find.length > 0;

        findInput.addEventListener("input", () => {
            errorText.hidden = findInput.value.length > 0;
            persistTranscriptSettings(
                updateTranscriptRule(currentTranscriptSettings, rule.id, {
                    find: findInput.value,
                }),
            );
        });

        replaceInput.addEventListener("input", () => {
            persistTranscriptSettings(
                updateTranscriptRule(currentTranscriptSettings, rule.id, {
                    replace: replaceInput.value,
                }),
            );
        });

        inputsRow.append(findInput, replaceInput);
        card.append(topRow, inputsRow, errorText);
        return card;
    };

    const renderRulesList = (): void => {
        rulesList.replaceChildren();
        const rules = currentTranscriptSettings.rules;
        rules.forEach((rule, index) => {
            rulesList.appendChild(createRuleCard(rule, index, rules.length));
        });
        renderRulesSummary();
    };

    const syncModalFromSettings = (): void => {
        removeTimestampsToggle.checked = currentTranscriptSettings.removeTimestamps;
        applyReplacementsToggle.checked = currentTranscriptSettings.applyReplacements;
        renderRulesList();
        renderPreview();
    };

    refreshTranscriptSettingsModal = syncModalFromSettings;

    const getVisibleFocusableElements = (): HTMLElement[] => {
        const candidates = modal.querySelectorAll<HTMLElement>(
            'button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])',
        );
        return [...candidates].filter((element) => !element.closest("[hidden]"));
    };

    const openModal = (): void => {
        modal.removeAttribute("inert");
        modal.hidden = false;
        savedBadge.hidden = true;
        syncModalFromSettings();
        modalTitle.focus();
    };

    const closeModal = (): void => {
        if (modal.hidden) {
            return;
        }
        modal.hidden = true;
        modal.setAttribute("inert", "");
        settingsBtn.focus();
    };

    closeTranscriptSettingsIfOpen = closeModal;

    settingsBtn.addEventListener("click", openModal);
    closeBtn.addEventListener("click", closeModal);

    removeTimestampsToggle.addEventListener("change", () => {
        persistTranscriptSettings({
            ...currentTranscriptSettings,
            removeTimestamps: removeTimestampsToggle.checked,
        });
    });

    applyReplacementsToggle.addEventListener("change", () => {
        persistTranscriptSettings({
            ...currentTranscriptSettings,
            applyReplacements: applyReplacementsToggle.checked,
        });
    });

    addRuleBtn.addEventListener("click", () => {
        const created = createTranscriptRule(currentTranscriptSettings);
        persistTranscriptSettings(created.settings);
        renderRulesList();
        liveRegion.textContent = TRANSLATIONS[currentLocale].ui.transcriptAddRuleButton;
        const newFindInput = rulesList.querySelector<HTMLInputElement>(
            `[data-rule-id="${created.rule.id}"] [data-rule-field="find"]`,
        );
        newFindInput?.focus();
    });

    previewInput.addEventListener("input", () => {
        previewInput.dataset.userEdited = "true";
        renderPreview();
    });

    modal.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            closeModal();
            return;
        }

        if (event.key === "Tab") {
            const focusable = getVisibleFocusableElements();
            if (focusable.length === 0) {
                return;
            }
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (!first || !last) {
                return;
            }
            const active = document.activeElement;
            if (event.shiftKey && (active === first || active === modalTitle)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && active === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
};

bindTranscriptSettingsModal();
