export const LANGUAGE_KEY = "languagePreference" as const
export const DEFAULT_LOCALE = "en" as const

export const SUPPORTED_LOCALES = [
    { code: "en", badge: "EN", nativeName: "English" },
    { code: "ru", badge: "RU", nativeName: "Русский" },
] as const

export type LocaleOption = (typeof SUPPORTED_LOCALES)[number]
export type LocaleCode = LocaleOption["code"]

export const THEME_OPTION_KEYS = ["system", "light", "dark"] as const
export type ThemeOptionKey = (typeof THEME_OPTION_KEYS)[number]

export const SECTION_KEYS = [
    "topBar",
    "homeFeed",
    "searchResults",
    "videoPage",
    "channelPage",
    "allFeeds",
    "sidebar",
] as const

export type SectionKey = (typeof SECTION_KEYS)[number]

export const FEATURE_TOGGLE_KEYS = [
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
] as const

export type FeatureToggleKey = (typeof FEATURE_TOGGLE_KEYS)[number]

export interface PopupTranslations {
    readonly ui: {
        readonly languageButtonLabel: string
        readonly theme: string
        readonly themeOptions: Readonly<Record<ThemeOptionKey, string>>
        readonly reloadOnChange: string
        readonly reloadTooltip: string
        readonly maxVideos: string
        readonly maxVideosOffPlaceholder: string
        readonly decreaseMaxVideos: string
        readonly increaseMaxVideos: string
        readonly githubRepo: string
    }
    readonly sections: Readonly<Record<SectionKey, string>>
    readonly features: Readonly<Record<FeatureToggleKey, string>>
}

export const TRANSLATIONS: Readonly<Record<LocaleCode, PopupTranslations>> = {
    en: {
        ui: {
            languageButtonLabel: "Change language",
            theme: "Theme",
            themeOptions: {
                system: "System",
                light: "Light",
                dark: "Dark",
            },
            reloadOnChange: "Reload Tab on Change",
            reloadTooltip:
                "On: the active YouTube tab reloads after each change. Off: changes apply live with no reload. Theme and language never reload.",
            maxVideos: "Max Videos",
            maxVideosOffPlaceholder: "Off",
            decreaseMaxVideos: "Decrease max videos",
            increaseMaxVideos: "Increase max videos",
            githubRepo: "GitHub repository",
        },
        sections: {
            topBar: "Top Bar",
            homeFeed: "Home Feed",
            searchResults: "Search Results",
            videoPage: "Video Page",
            channelPage: "Channel Page",
            allFeeds: "All Feeds",
            sidebar: "Sidebar",
        },
        features: {
            topLogoEnabled: "Hide YouTube Logo",
            notificationBellEnabled: "Hide Notification Bell",
            micButtonEnabled: "Hide Voice Search",
            homeHomeFeedEnabled: "Hide Entire Feed",
            homeTopicBarEnabled: "Hide Topic Bar",
            homeShortsEnabled: "Hide Shorts",
            homeMixesEnabled: "Hide Mixes",
            homeVideoMetadataEnabled: "Hide Video Details",
            homeProfilePicturesEnabled: "Hide Channel Avatars",
            homeYoutubeFeaturedEnabled: "Hide Featured Banner",
            homeYoutubePlayablesEnabled: "Hide YouTube Playables",
            homeSubscriptionsButtonEnabled: "Hide Subscriptions Button",
            searchShortsEnabled: "Hide Shorts",
            searchTopicBarEnabled: "Hide Topic Bar",
            searchChannelsEnabled: "Hide Channels",
            searchAIGeneratedSummariesEnabled: "Hide AI Summaries",
            videoShowRelatedVideosEnabled: "Hide Related Videos",
            videoShowCommentsEnabled: "Hide Comments",
            videoShowDescriptionEnabled: "Hide Description",
            videoShowLiveChatEnabled: "Hide Live Chat",
            videoJoinButtonEnabled: "Hide Join Button",
            videoThanksButtonEnabled: "Hide Thanks Button",
            videoShareButtonEnabled: "Hide Share Button",
            videoMoreActionsEnabled: "Hide More Actions",
            channelWallpaperEnabled: "Hide Channel Banner",
            channelJoinButtonEnabled: "Hide Join Button",
            channelFeaturedContentEnabled: "Hide Featured Content",
            channelShortsEnabled: "Hide Shorts",
            inFeedAdsEnabled: "Hide In-Feed Ads",
            sidebarShortsEnabled: "Hide Shorts",
            sidebarSubscriptionsMenuEnabled: "Hide Subscriptions List",
            exploreMenuEnabled: "Hide Explore Section",
            moreFromYouTubeEnabled: "Hide More from YouTube",
            sidebarFooterEnabled: "Hide Footer Links",
        },
    },
    ru: {
        ui: {
            languageButtonLabel: "Сменить язык",
            theme: "Тема",
            themeOptions: {
                system: "Системная",
                light: "Светлая",
                dark: "Тёмная",
            },
            reloadOnChange: "Обновлять вкладку",
            reloadTooltip:
                "Вкл: активная вкладка YouTube перезагружается после каждого изменения. Выкл: изменения применяются сразу без перезагрузки. Тема и язык вкладку не перезагружают.",
            maxVideos: "Макс. видео",
            maxVideosOffPlaceholder: "Выкл",
            decreaseMaxVideos: "Уменьшить лимит видео",
            increaseMaxVideos: "Увеличить лимит видео",
            githubRepo: "Репозиторий GitHub",
        },
        sections: {
            topBar: "Верхняя панель",
            homeFeed: "Главная лента",
            searchResults: "Результаты поиска",
            videoPage: "Страница видео",
            channelPage: "Страница канала",
            allFeeds: "Все ленты",
            sidebar: "Боковая панель",
        },
        features: {
            topLogoEnabled: "Скрыть логотип YouTube",
            notificationBellEnabled: "Скрыть уведомления",
            micButtonEnabled: "Скрыть голосовой поиск",
            homeHomeFeedEnabled: "Скрыть всю ленту",
            homeTopicBarEnabled: "Скрыть панель тем",
            homeShortsEnabled: "Скрыть Shorts",
            homeMixesEnabled: "Скрыть миксы",
            homeVideoMetadataEnabled: "Скрыть сведения о видео",
            homeProfilePicturesEnabled: "Скрыть аватары каналов",
            homeYoutubeFeaturedEnabled: "Скрыть промобаннер",
            homeYoutubePlayablesEnabled: "Скрыть игры YouTube",
            homeSubscriptionsButtonEnabled: "Скрыть кнопку подписок",
            searchShortsEnabled: "Скрыть Shorts",
            searchTopicBarEnabled: "Скрыть панель тем",
            searchChannelsEnabled: "Скрыть каналы",
            searchAIGeneratedSummariesEnabled: "Скрыть ИИ-сводки",
            videoShowRelatedVideosEnabled: "Скрыть похожие видео",
            videoShowCommentsEnabled: "Скрыть комментарии",
            videoShowDescriptionEnabled: "Скрыть описание",
            videoShowLiveChatEnabled: "Скрыть чат трансляции",
            videoJoinButtonEnabled: "Скрыть «Спонсировать»",
            videoThanksButtonEnabled: "Скрыть «Суперспасибо»",
            videoShareButtonEnabled: "Скрыть «Поделиться»",
            videoMoreActionsEnabled: "Скрыть «Ещё»",
            channelWallpaperEnabled: "Скрыть шапку канала",
            channelJoinButtonEnabled: "Скрыть «Спонсировать»",
            channelFeaturedContentEnabled: "Скрыть избранный контент",
            channelShortsEnabled: "Скрыть Shorts",
            inFeedAdsEnabled: "Скрыть рекламу в ленте",
            sidebarShortsEnabled: "Скрыть Shorts",
            sidebarSubscriptionsMenuEnabled: "Скрыть список подписок",
            exploreMenuEnabled: "Скрыть раздел «Навигатор»",
            moreFromYouTubeEnabled: "Скрыть «Другие сервисы»",
            sidebarFooterEnabled: "Скрыть ссылки внизу",
        },
    },
}

export const isLocaleCode = (value: unknown): value is LocaleCode =>
    typeof value === "string" && SUPPORTED_LOCALES.some((locale) => locale.code === value)

export const isSectionKey = (value: unknown): value is SectionKey =>
    typeof value === "string" && SECTION_KEYS.some((key) => key === value)

export const isThemeOptionKey = (value: unknown): value is ThemeOptionKey =>
    typeof value === "string" && THEME_OPTION_KEYS.some((key) => key === value)

export const getLocaleOption = (code: LocaleCode): LocaleOption =>
    SUPPORTED_LOCALES.find((locale) => locale.code === code) ?? SUPPORTED_LOCALES[0]

const extractPrimaryLanguageSubtag = (language: string): string =>
    language.trim().toLowerCase().split(/[-_]/)[0] ?? ""

export const resolveInitialLocale = (
    storedValue: unknown,
    browserLanguage?: string,
): LocaleCode => {
    if (isLocaleCode(storedValue)) {
        return storedValue
    }

    if (typeof browserLanguage === "string") {
        const primarySubtag = extractPrimaryLanguageSubtag(browserLanguage)
        if (isLocaleCode(primarySubtag)) {
            return primarySubtag
        }
    }

    return DEFAULT_LOCALE
}

export const renderLanguageMenu = (
    menu: HTMLElement,
    activeLocale: LocaleCode,
    onSelect: (locale: LocaleCode) => void,
): void => {
    const ownerDocument = menu.ownerDocument
    const optionButtons = SUPPORTED_LOCALES.map((locale) => {
        const option = ownerDocument.createElement("button")
        option.type = "button"
        option.className = "lang-option"
        option.setAttribute("role", "option")
        option.setAttribute("data-locale", locale.code)
        option.setAttribute("aria-selected", String(locale.code === activeLocale))

        const nativeName = ownerDocument.createElement("span")
        nativeName.className = "lang-option-name"
        nativeName.textContent = locale.nativeName

        const badge = ownerDocument.createElement("span")
        badge.className = "lang-option-code"
        badge.textContent = locale.badge

        option.append(nativeName, badge)
        option.addEventListener("click", () => {
            onSelect(locale.code)
        })

        return option
    })

    menu.replaceChildren(...optionButtons)
}

const applyHeaderTranslations = (
    root: Document,
    locale: LocaleCode,
    dictionary: PopupTranslations,
): void => {
    const meta = getLocaleOption(locale)
    const languageCode = root.getElementById("languageCode")
    if (languageCode) {
        languageCode.textContent = meta.badge
    }

    const languageButton = root.getElementById("languageButton")
    if (languageButton) {
        languageButton.setAttribute("aria-label", dictionary.ui.languageButtonLabel)
        languageButton.setAttribute("title", dictionary.ui.languageButtonLabel)
    }

    for (const option of root.querySelectorAll<HTMLElement>("#languageMenu [data-locale]")) {
        const optionLocale = option.getAttribute("data-locale")
        option.setAttribute("aria-selected", String(optionLocale === locale))
    }
}

const applyThemeTranslations = (root: Document, dictionary: PopupTranslations): void => {
    const themeSelect = root.getElementById("themePreference")
    const themeLabel = themeSelect?.closest("label")?.querySelector("span")
    if (themeLabel) {
        themeLabel.textContent = dictionary.ui.theme
    }

    if (!themeSelect) {
        return
    }

    for (const option of themeSelect.querySelectorAll("option")) {
        const value = option.getAttribute("value") ?? option.value
        if (isThemeOptionKey(value)) {
            option.textContent = dictionary.ui.themeOptions[value]
        }
    }
}

const applyControlsTranslations = (root: Document, dictionary: PopupTranslations): void => {
    const reloadLabel = root.querySelector('label[for="reloadOnChangeEnabled"]')
    if (reloadLabel) {
        reloadLabel.textContent = dictionary.ui.reloadOnChange
    }

    root.querySelector(".reload-row .info-icon")?.setAttribute(
        "data-tip",
        dictionary.ui.reloadTooltip,
    )

    const maxVideosLabel = root.querySelector('label[for="homeVideoLimit"]')
    if (maxVideosLabel) {
        maxVideosLabel.textContent = dictionary.ui.maxVideos
    }

    root.getElementById("homeVideoLimit")?.setAttribute(
        "placeholder",
        dictionary.ui.maxVideosOffPlaceholder,
    )
    root.getElementById("homeVideoLimitDecrease")?.setAttribute(
        "aria-label",
        dictionary.ui.decreaseMaxVideos,
    )
    root.getElementById("homeVideoLimitIncrease")?.setAttribute(
        "aria-label",
        dictionary.ui.increaseMaxVideos,
    )

    const githubLink = root.querySelector("a.github")
    if (githubLink) {
        githubLink.setAttribute("aria-label", dictionary.ui.githubRepo)
        githubLink.setAttribute("title", dictionary.ui.githubRepo)
    }
}

const applySectionsAndFeaturesTranslations = (
    root: Document,
    dictionary: PopupTranslations,
): void => {
    for (const heading of root.querySelectorAll<HTMLElement>("h2[data-i18n-section]")) {
        const sectionKey = heading.getAttribute("data-i18n-section")
        if (isSectionKey(sectionKey)) {
            heading.textContent = dictionary.sections[sectionKey]
        }
    }

    for (const featureKey of FEATURE_TOGGLE_KEYS) {
        const labelSpan = root.getElementById(featureKey)?.closest("label")?.querySelector("span")
        if (labelSpan) {
            labelSpan.textContent = dictionary.features[featureKey]
        }
    }
}

export const applyTranslations = (root: Document, locale: LocaleCode): void => {
    const dictionary = TRANSLATIONS[locale]
    root.documentElement.lang = locale

    applyHeaderTranslations(root, locale, dictionary)
    applyThemeTranslations(root, dictionary)
    applyControlsTranslations(root, dictionary)
    applySectionsAndFeaturesTranslations(root, dictionary)
}
