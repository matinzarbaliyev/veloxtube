export const LANGUAGE_KEY = "languagePreference" as const
export const DEFAULT_LOCALE = "en" as const

export const SUPPORTED_LOCALES = [
    { code: "en", badge: "EN", nativeName: "English" },
    { code: "ru", badge: "RU", nativeName: "Русский" },
] as const

export type LocaleOption = (typeof SUPPORTED_LOCALES)[number]
export type LocaleCode = LocaleOption["code"]

export type ThemeOptionKey = "system" | "light" | "dark"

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
