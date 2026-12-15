import {
    DEFAULT_LOCALE,
    LANGUAGE_KEY,
    applyTranslations,
    renderLanguageMenu,
    resolveInitialLocale,
    type FeatureToggleKey,
    type LocaleCode,
} from "./i18n";

document.documentElement.dataset.theme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

const KEYS = [
    "homeShortsEnabled",
    "homeVideoMetadataEnabled",
    "homeProfilePicturesEnabled",
    "homeMixesEnabled",
    "homeYoutubeFeaturedEnabled",
    "homeHomeFeedEnabled",
    "homeSubscriptionsButtonEnabled",
    "homeYoutubePlayablesEnabled",
    "homeTopicBarEnabled",
    "searchShortsEnabled",
    "searchTopicBarEnabled",
    "searchChannelsEnabled",
    "searchAIGeneratedSummariesEnabled",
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
    "videoShowCommentsEnabled",
    "videoShowDescriptionEnabled",
    "videoShowLiveChatEnabled",
    "videoMoreActionsEnabled",
    "channelJoinButtonEnabled",
    "channelWallpaperEnabled",
    "channelFeaturedContentEnabled",
    "channelShortsEnabled",
    "moreFromYouTubeEnabled",
    "exploreMenuEnabled",
    "sidebarSubscriptionsMenuEnabled",
    "inFeedAdsEnabled",
    "reloadOnChangeEnabled",
] as const;

type Key = (typeof KEYS)[number];
type ExpectTrue<T extends true> = T;
export type AssertFeatureKeysMatch = ExpectTrue<
    Exclude<Key, "reloadOnChangeEnabled"> extends FeatureToggleKey
        ? FeatureToggleKey extends Exclude<Key, "reloadOnChangeEnabled">
            ? true
            : false
        : false
>;

const THEME_KEY = "themePreference" as const;
const LEGACY_THEME_KEY = "lightThemeEnabled" as const;
const THEME_DEFAULT = "system" as const;

const HOME_VIDEO_LIMIT_KEY = "homeVideoLimit" as const;
const HOME_VIDEO_LIMIT_DEFAULT = 0;
const HOME_VIDEO_LIMIT_MAX = 999;
const RELOAD_DEBOUNCE_MS = 350;
const BLOCKED_LIMIT_KEYS = new Set(["-", "+", "e", "E", ".", ","]);

type ThemePreference = "system" | "light" | "dark";

const normalizeHomeVideoLimit = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value)
              : HOME_VIDEO_LIMIT_DEFAULT;

    if (!Number.isFinite(parsed)) {
        return HOME_VIDEO_LIMIT_DEFAULT;
    }

    const wholeLimit = Math.floor(parsed);
    if (wholeLimit <= HOME_VIDEO_LIMIT_DEFAULT) {
        return HOME_VIDEO_LIMIT_DEFAULT;
    }

    return Math.min(HOME_VIDEO_LIMIT_MAX, wholeLimit);
};

const DEFAULTS: Record<Key, boolean> = {
    homeShortsEnabled: false,
    homeVideoMetadataEnabled: false,
    homeProfilePicturesEnabled: false,
    homeMixesEnabled: false,
    homeYoutubeFeaturedEnabled: false,
    homeHomeFeedEnabled: false,
    homeSubscriptionsButtonEnabled: false,
    homeYoutubePlayablesEnabled: false,
    homeTopicBarEnabled: false,
    searchShortsEnabled: false,
    searchTopicBarEnabled: false,
    searchChannelsEnabled: false,
    searchAIGeneratedSummariesEnabled: false,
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
    videoShowCommentsEnabled: false,
    videoShowDescriptionEnabled: false,
    videoShowLiveChatEnabled: false,
    videoMoreActionsEnabled: false,
    channelJoinButtonEnabled: false,
    channelWallpaperEnabled: false,
    channelFeaturedContentEnabled: false,
    channelShortsEnabled: false,
    moreFromYouTubeEnabled: false,
    exploreMenuEnabled: false,
    sidebarSubscriptionsMenuEnabled: false,
    inFeedAdsEnabled: false,
    reloadOnChangeEnabled: true,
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

const getSelect = (id: string): HTMLSelectElement => {
    const select = document.getElementById(id);

    if (!(select instanceof HTMLSelectElement)) {
        throw new Error(`Missing popup select: ${id}`);
    }

    return select;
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

const languagePicker = getElement("languagePicker");
const languageButton = getButton("languageButton");
const languageMenu = getElement("languageMenu");
const themeSelect = getSelect(THEME_KEY);
const homeVideoLimitInput = getInput(HOME_VIDEO_LIMIT_KEY);
const homeVideoLimitDecrease = getButton("homeVideoLimitDecrease");
const homeVideoLimitIncrease = getButton("homeVideoLimitIncrease");
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

const uiLanguage = detectBrowserLanguage();
let currentLocale: LocaleCode = resolveInitialLocale(undefined, uiLanguage);
let reloadOnChange = DEFAULTS.reloadOnChangeEnabled;
let currentPreference: ThemePreference = THEME_DEFAULT;
let currentHomeVideoLimit = HOME_VIDEO_LIMIT_DEFAULT;
let reloadDebounceTimer: number | undefined;

const openLanguageMenu = (): void => {
    languageMenu.hidden = false;
    languageButton.setAttribute("aria-expanded", "true");
};

const closeLanguageMenu = (): void => {
    languageMenu.hidden = true;
    languageButton.setAttribute("aria-expanded", "false");
};

const closeLanguageMenuAndRestoreFocus = (): void => {
    closeLanguageMenu();
    languageButton.focus();
};

const selectLocale = (nextLocale: LocaleCode): void => {
    closeLanguageMenuAndRestoreFocus();
    if (nextLocale === currentLocale) {
        return;
    }

    currentLocale = nextLocale;
    applyTranslations(document, nextLocale);
    void browser.storage.local.set({ [LANGUAGE_KEY]: nextLocale });
};

const languageOptions = renderLanguageMenu(languageMenu, currentLocale, selectLocale);
if (currentLocale !== DEFAULT_LOCALE) {
    applyTranslations(document, currentLocale);
}

const focusSelectedLanguageOption = (): void => {
    const selected =
        languageOptions.find((option) => option.getAttribute("aria-selected") === "true") ??
        languageOptions[0];
    selected?.focus();
};

const openLanguageMenuWithFocus = (): void => {
    openLanguageMenu();
    focusSelectedLanguageOption();
};

void browser.storage.local.get([LANGUAGE_KEY]).then((stored) => {
    const resolved = resolveInitialLocale(stored[LANGUAGE_KEY], uiLanguage);
    if (resolved !== currentLocale) {
        currentLocale = resolved;
        applyTranslations(document, currentLocale);
    }
});

languageButton.addEventListener("click", () => {
    if (languageMenu.hidden) {
        openLanguageMenu();
    } else {
        closeLanguageMenu();
    }
});

languageButton.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openLanguageMenuWithFocus();
        return;
    }

    if (event.key === "Escape" && !languageMenu.hidden) {
        event.preventDefault();
        closeLanguageMenuAndRestoreFocus();
    }
});

languageMenu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeLanguageMenuAndRestoreFocus();
        return;
    }

    if (event.key === "Tab") {
        closeLanguageMenu();
        return;
    }

    if (languageOptions.length === 0) {
        return;
    }

    const focusedIndex = languageOptions.findIndex((option) => option === document.activeElement);
    const selectedIndex = languageOptions.findIndex(
        (option) => option.getAttribute("aria-selected") === "true",
    );
    const activeIndex = focusedIndex >= 0 ? focusedIndex : Math.max(0, selectedIndex);

    if (event.key === "ArrowDown") {
        event.preventDefault();
        languageOptions[(activeIndex + 1) % languageOptions.length]?.focus();
    } else if (event.key === "ArrowUp") {
        event.preventDefault();
        languageOptions[
            (activeIndex - 1 + languageOptions.length) % languageOptions.length
        ]?.focus();
    } else if (event.key === "Home") {
        event.preventDefault();
        languageOptions[0]?.focus();
    } else if (event.key === "End") {
        event.preventDefault();
        languageOptions[languageOptions.length - 1]?.focus();
    }
});

document.addEventListener("click", (event) => {
    if (
        !languageMenu.hidden &&
        event.target instanceof Node &&
        !languagePicker.contains(event.target)
    ) {
        closeLanguageMenu();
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
});

for (const [key, input] of inputs) {
    input.addEventListener("change", () => {
        if (key === "reloadOnChangeEnabled") {
            reloadOnChange = input.checked;
        }

        const saved = browser.storage.local.set({ [key]: input.checked });

        if (key !== "reloadOnChangeEnabled" && reloadOnChange) {
            void saved.then(reloadTabIfEnabled);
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
    themeSelect.value = preference;
});

themeSelect.addEventListener("change", () => {
    const preference = themeSelect.value as ThemePreference;

    currentPreference = preference;
    void browser.storage.local.set({ [THEME_KEY]: preference });
    applyTheme(preference);
});

const renderHomeVideoLimitButtons = (limit: number): void => {
    homeVideoLimitDecrease.disabled = limit <= HOME_VIDEO_LIMIT_DEFAULT;
    homeVideoLimitIncrease.disabled = limit >= HOME_VIDEO_LIMIT_MAX;
};

const renderHomeVideoLimit = (limit: number): void => {
    homeVideoLimitInput.value = limit > HOME_VIDEO_LIMIT_DEFAULT ? String(limit) : "";
    renderHomeVideoLimitButtons(limit);
};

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

const persistHomeVideoLimit = (nextLimit: number): void => {
    currentHomeVideoLimit = nextLimit;
    renderHomeVideoLimitButtons(nextLimit);
    const saved = browser.storage.local.set({ [HOME_VIDEO_LIMIT_KEY]: nextLimit });

    if (reloadOnChange) {
        void saved.then(scheduleReloadTabIfEnabled);
    }
};

const commitHomeVideoLimit = (nextLimit: number): void => {
    renderHomeVideoLimit(nextLimit);
    persistHomeVideoLimit(nextLimit);
};

renderHomeVideoLimit(currentHomeVideoLimit);

void browser.storage.local.get([HOME_VIDEO_LIMIT_KEY]).then((stored) => {
    currentHomeVideoLimit = normalizeHomeVideoLimit(stored[HOME_VIDEO_LIMIT_KEY]);
    renderHomeVideoLimit(currentHomeVideoLimit);
});

homeVideoLimitDecrease.addEventListener("click", () => {
    commitHomeVideoLimit(Math.max(HOME_VIDEO_LIMIT_DEFAULT, currentHomeVideoLimit - 1));
});

homeVideoLimitIncrease.addEventListener("click", () => {
    commitHomeVideoLimit(Math.min(HOME_VIDEO_LIMIT_MAX, currentHomeVideoLimit + 1));
});

homeVideoLimitInput.addEventListener("keydown", (event) => {
    if (BLOCKED_LIMIT_KEYS.has(event.key)) {
        event.preventDefault();
    }
});

homeVideoLimitInput.addEventListener("input", () => {
    const nextLimit = normalizeHomeVideoLimit(homeVideoLimitInput.value);
    persistHomeVideoLimit(nextLimit);
});

homeVideoLimitInput.addEventListener("change", () => {
    renderHomeVideoLimit(currentHomeVideoLimit);
});

homeVideoLimitInput.addEventListener("blur", () => {
    renderHomeVideoLimit(currentHomeVideoLimit);
});
