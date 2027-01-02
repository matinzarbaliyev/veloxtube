export const LANGUAGE_KEY = "languagePreference" as const;
export const DEFAULT_LOCALE = "en" as const;

export const SUPPORTED_LOCALES = [
    { code: "en", badge: "EN", nativeName: "English" },
    { code: "ru", badge: "RU", nativeName: "Русский" },
    { code: "tr", badge: "TR", nativeName: "Türkçe" },
    { code: "de", badge: "DE", nativeName: "Deutsch" },
    { code: "fr", badge: "FR", nativeName: "Français" },
] as const;

export type LocaleOption = (typeof SUPPORTED_LOCALES)[number];
export type LocaleCode = LocaleOption["code"];

export const THEME_OPTION_KEYS = ["system", "light", "dark"] as const;
export type ThemeOptionKey = (typeof THEME_OPTION_KEYS)[number];

export const CONFIGURATION_MODE_OPTION_KEYS = ["default", "normal", "study", "custom"] as const;
export type ConfigurationModeOptionKey = (typeof CONFIGURATION_MODE_OPTION_KEYS)[number];

export const SECTION_KEYS = [
    "extra",
    "topBar",
    "homeFeed",
    "searchResults",
    "videoPage",
    "channelPage",
    "allFeeds",
    "sidebar",
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export const FEATURE_TOGGLE_KEYS = [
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
] as const;

export type FeatureToggleKey = (typeof FEATURE_TOGGLE_KEYS)[number];

export interface PopupTranslations {
    readonly ui: {
        readonly languageButtonLabel: string;
        readonly theme: string;
        readonly themeOptions: Readonly<Record<ThemeOptionKey, string>>;
        readonly configurationMode: string;
        readonly modeOptions: Readonly<Record<ConfigurationModeOptionKey, string>>;
        readonly reloadOnChange: string;
        readonly reloadTooltip: string;
        readonly autoUpdate: string;
        readonly autoUpdateTooltip: string;
        readonly maxVideos: string;
        readonly maxVideosOffPlaceholder: string;
        readonly decreaseMaxVideos: string;
        readonly increaseMaxVideos: string;
        readonly minMinutes: string;
        readonly maxMinutes: string;
        readonly decreaseMinMinutes: string;
        readonly increaseMinMinutes: string;
        readonly decreaseMaxMinutes: string;
        readonly increaseMaxMinutes: string;
        readonly minViews: string;
        readonly maxViews: string;
        readonly decreaseMinViews: string;
        readonly increaseMinViews: string;
        readonly decreaseMaxViews: string;
        readonly increaseMaxViews: string;
        readonly videoSpeed: string;
        readonly decreaseVideoSpeed: string;
        readonly increaseVideoSpeed: string;
        readonly blurStrengthLabel: string;
        readonly transcriptLabel: string;
        readonly copyTranscript: string;
        readonly downloadTranscript: string;
        readonly transcriptCopied: string;
        readonly transcriptDownloaded: string;
        readonly transcriptNotVideoError: string;
        readonly transcriptUnavailableError: string;
        readonly settingsTransfer: string;
        readonly exportSettings: string;
        readonly importSettings: string;
        readonly settingsExported: string;
        readonly settingsImported: string;
        readonly settingsImportError: string;
        readonly exportModalTitle: string;
        readonly exportConfirm: string;
        readonly exportCancel: string;
        readonly newBadge: string;
        readonly githubRepo: string;
        readonly manageModesLabel: string;
        readonly modeManagerTitle: string;
        readonly closeModeManager: string;
        readonly newModeButton: string;
        readonly modeNameLabel: string;
        readonly modeNamePlaceholder: string;
        readonly modeNameRequiredError: string;
        readonly copySettingsFromLabel: string;
        readonly currentSettingsOption: string;
        readonly createModeButton: string;
        readonly cancelButton: string;
        readonly backButton: string;
        readonly editModeButton: string;
        readonly deleteModeButton: string;
        readonly confirmDeleteModeButton: string;
        readonly resetModeButton: string;
        readonly builtinBadge: string;
        readonly customBadge: string;
        readonly activeBadge: string;
        readonly readOnlyBadge: string;
        readonly defaultModeDescription: string;
        readonly modifiedBadge: string;
        readonly modeDriftBannerText: string;
        readonly updateModeButton: string;
        readonly saveAsNewModeButton: string;
        readonly activateModeButton: string;
        readonly duplicateModeButton: string;
        readonly copySuffix: string;
        readonly moveModeUpLabel: string;
        readonly moveModeDownLabel: string;
        readonly modeSummaryToggles: string;
        readonly modeSummaryCustomLimits: string;
        readonly filterSettingsPlaceholder: string;
        readonly activeOnlyFilter: string;
        readonly noMatchingSettings: string;
        readonly clearFiltersButton: string;
        readonly savedBadge: string;
        readonly useCurrentSettingsButton: string;
        readonly transcriptSettingsLabel: string;
        readonly transcriptSettingsTitle: string;
        readonly transcriptRemoveTimestampsLabel: string;
        readonly transcriptApplyReplacementsLabel: string;
        readonly transcriptRulesHeading: string;
        readonly transcriptAddRuleButton: string;
        readonly transcriptRulesEmpty: string;
        readonly transcriptFindLabel: string;
        readonly transcriptFindPlaceholder: string;
        readonly transcriptReplaceLabel: string;
        readonly transcriptReplacePlaceholder: string;
        readonly transcriptFindRequiredError: string;
        readonly transcriptMatchCaseLabel: string;
        readonly transcriptWholeWordLabel: string;
        readonly transcriptMoveRuleUp: string;
        readonly transcriptMoveRuleDown: string;
        readonly transcriptDeleteRule: string;
        readonly transcriptPreviewLabel: string;
        readonly transcriptPreviewSample: string;
        readonly transcriptSavedBadge: string;
    };
    readonly sections: Readonly<Record<SectionKey, string>>;
    readonly features: Readonly<Record<FeatureToggleKey, string>>;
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
            configurationMode: "Mode",
            modeOptions: {
                default: "Default",
                normal: "Normal",
                study: "Study",
                custom: "Custom",
            },
            reloadOnChange: "Reload Tab on Change",
            reloadTooltip:
                "On: the active YouTube tab reloads after each change. Off: changes apply live with no reload. Theme and language never reload.",
            autoUpdate: "Auto-update",
            autoUpdateTooltip:
                "On: VeloxTube applies new versions from the Chrome Web Store / Firefox Add-ons as soon as they are found. Off: the browser updates it on its own schedule. Unpacked or temporary installs never update.",
            maxVideos: "Max Videos",
            maxVideosOffPlaceholder: "Off",
            decreaseMaxVideos: "Decrease max videos",
            increaseMaxVideos: "Increase max videos",
            minMinutes: "Min Minutes",
            maxMinutes: "Max Minutes",
            decreaseMinMinutes: "Decrease min minutes",
            increaseMinMinutes: "Increase min minutes",
            decreaseMaxMinutes: "Decrease max minutes",
            increaseMaxMinutes: "Increase max minutes",
            minViews: "Min Views",
            maxViews: "Max Views",
            decreaseMinViews: "Decrease min views",
            increaseMinViews: "Increase min views",
            decreaseMaxViews: "Decrease max views",
            increaseMaxViews: "Increase max views",
            videoSpeed: "Video Speed",
            decreaseVideoSpeed: "Decrease video speed",
            increaseVideoSpeed: "Increase video speed",
            blurStrengthLabel: "Blur strength",
            transcriptLabel: "Transcript",
            copyTranscript: "Copy",
            downloadTranscript: "Download",
            transcriptCopied: "Transcript copied",
            transcriptDownloaded: "Transcript saved to Downloads",
            transcriptNotVideoError: "Open a YouTube video first",
            transcriptUnavailableError: "No transcript available for this video",
            settingsTransfer: "Settings",
            exportSettings: "Export",
            importSettings: "Import",
            settingsExported: "Settings file saved to Downloads",
            settingsImported: "Settings imported",
            settingsImportError: "Invalid settings file",
            exportModalTitle: "Export Settings",
            exportConfirm: "OK",
            exportCancel: "Cancel",
            newBadge: "NEW",
            githubRepo: "GitHub repository",
            manageModesLabel: "Manage modes",
            modeManagerTitle: "Manage Modes",
            closeModeManager: "Close",
            newModeButton: "New Mode",
            modeNameLabel: "Mode Name",
            modeNamePlaceholder: "e.g. Focus, Weekend...",
            modeNameRequiredError: "Please enter a mode name.",
            copySettingsFromLabel: "Copy settings from",
            currentSettingsOption: "Current settings",
            createModeButton: "Create",
            cancelButton: "Cancel",
            backButton: "Back",
            editModeButton: "Edit",
            deleteModeButton: "Delete",
            confirmDeleteModeButton: "Confirm",
            resetModeButton: "Reset",
            builtinBadge: "Built-in",
            customBadge: "Custom",
            activeBadge: "Active",
            readOnlyBadge: "Read-only",
            defaultModeDescription: "All toggles off",
            modifiedBadge: "Modified",
            modeDriftBannerText: "Current settings differ from this mode.",
            updateModeButton: "Update",
            saveAsNewModeButton: "Save as New Mode",
            activateModeButton: "Use",
            duplicateModeButton: "Duplicate",
            copySuffix: "Copy",
            moveModeUpLabel: "Move up",
            moveModeDownLabel: "Move down",
            modeSummaryToggles: "toggles",
            modeSummaryCustomLimits: "Custom limits",
            filterSettingsPlaceholder: "Filter settings...",
            activeOnlyFilter: "Active only",
            noMatchingSettings: "No matching settings",
            clearFiltersButton: "Clear filters",
            savedBadge: "Saved",
            useCurrentSettingsButton: "Use Current",
            transcriptSettingsLabel: "Transcript settings",
            transcriptSettingsTitle: "Transcript Settings",
            transcriptRemoveTimestampsLabel: "Remove timestamps",
            transcriptApplyReplacementsLabel: "Apply replacement rules",
            transcriptRulesHeading: "Replacement Rules",
            transcriptAddRuleButton: "+ Add Rule",
            transcriptRulesEmpty:
                "No replacement rules yet. Rules run automatically when copying or downloading transcripts.",
            transcriptFindLabel: "Find text",
            transcriptFindPlaceholder: "Find...",
            transcriptReplaceLabel: "Replace with",
            transcriptReplacePlaceholder: "Replace...",
            transcriptFindRequiredError: "Enter text to find.",
            transcriptMatchCaseLabel: "Match case",
            transcriptWholeWordLabel: "Whole word",
            transcriptMoveRuleUp: "Move rule up",
            transcriptMoveRuleDown: "Move rule down",
            transcriptDeleteRule: "Delete rule",
            transcriptPreviewLabel: "Preview",
            transcriptPreviewSample: "0:12 Example transcript text",
            transcriptSavedBadge: "Saved",
        },
        sections: {
            extra: "Extra",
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
            homeGrayscaleThumbnailsEnabled: "Grayscale Thumbnails",
            homeBlurThumbnailsEnabled: "Blur Thumbnails",
            homeYoutubeFeaturedEnabled: "Hide Featured Banner",
            homeYoutubePlayablesEnabled: "Hide YouTube Playables",
            homeSubscriptionsButtonEnabled: "Hide Subscriptions Button",
            homeSortByViewsEnabled: "Sort by Views",
            searchShortsEnabled: "Hide Shorts",
            searchTopicBarEnabled: "Hide Topic Bar",
            searchChannelsEnabled: "Hide Channels",
            searchAIGeneratedSummariesEnabled: "Hide AI Summaries",
            searchGrayscaleThumbnailsEnabled: "Grayscale Thumbnails",
            searchBlurThumbnailsEnabled: "Blur Thumbnails",
            searchSortByViewsEnabled: "Sort by Views",
            videoShowRelatedVideosEnabled: "Hide Related Videos",
            videoTopicBarEnabled: "Hide Topic Bar",
            videoMixesEnabled: "Hide Mixes",
            videoMetadataEnabled: "Hide Video Details",
            videoGrayscaleThumbnailsEnabled: "Grayscale Thumbnails",
            videoBlurThumbnailsEnabled: "Blur Thumbnails",
            videoShowCommentsEnabled: "Hide Comments",
            videoShowDescriptionEnabled: "Hide Description",
            videoShowLiveChatEnabled: "Hide Live Chat",
            videoJoinButtonEnabled: "Hide Join Button",
            videoThanksButtonEnabled: "Hide Thanks Button",
            videoShareButtonEnabled: "Hide Share Button",
            videoMoreActionsEnabled: "Hide More Actions",
            channelWallpaperEnabled: "Hide Channel Banner",
            channelInfoEnabled: "Hide Channel Info",
            channelJoinButtonEnabled: "Hide Join Button",
            channelHomeTabEnabled: "Hide Home Tab",
            channelVideosTabEnabled: "Hide Videos Tab",
            channelShortsTabEnabled: "Hide Shorts Tab",
            channelPlaylistsTabEnabled: "Hide Playlists Tab",
            channelPostsTabEnabled: "Hide Posts Tab",
            channelFeaturedContentEnabled: "Hide Featured Content",
            channelShortsEnabled: "Hide Shorts",
            inFeedAdsEnabled: "Hide In-Feed Ads",
            sidebarShortsEnabled: "Hide Shorts",
            sidebarSubscriptionsMenuEnabled: "Hide Subscriptions List",
            sidebarMoreEnabled: "Hide More Section",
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
            configurationMode: "Режим",
            modeOptions: {
                default: "По умолчанию",
                normal: "Обычный",
                study: "Учёба",
                custom: "Свой",
            },
            reloadOnChange: "Обновлять вкладку",
            reloadTooltip:
                "Вкл: активная вкладка YouTube перезагружается после каждого изменения. Выкл: изменения применяются сразу без перезагрузки. Тема и язык вкладку не перезагружают.",
            autoUpdate: "Автообновление",
            autoUpdateTooltip:
                "Вкл: VeloxTube применяет новые версии из Chrome Web Store / Firefox Add-ons сразу после обнаружения. Выкл: браузер обновляет расширение по своему расписанию. Распакованные и временные установки не обновляются.",
            maxVideos: "Макс. видео",
            maxVideosOffPlaceholder: "Выкл",
            decreaseMaxVideos: "Уменьшить лимит видео",
            increaseMaxVideos: "Увеличить лимит видео",
            minMinutes: "Мин. минут",
            maxMinutes: "Макс. минут",
            decreaseMinMinutes: "Уменьшить мин. минут",
            increaseMinMinutes: "Увеличить мин. минут",
            decreaseMaxMinutes: "Уменьшить макс. минут",
            increaseMaxMinutes: "Увеличить макс. минут",
            minViews: "Мин. просмотров",
            maxViews: "Макс. просмотров",
            decreaseMinViews: "Уменьшить мин. просмотров",
            increaseMinViews: "Увеличить мин. просмотров",
            decreaseMaxViews: "Уменьшить макс. просмотров",
            increaseMaxViews: "Увеличить макс. просмотров",
            videoSpeed: "Скорость видео",
            decreaseVideoSpeed: "Уменьшить скорость видео",
            increaseVideoSpeed: "Увеличить скорость видео",
            blurStrengthLabel: "Сила размытия",
            transcriptLabel: "Субтитры",
            copyTranscript: "Копировать",
            downloadTranscript: "Скачать",
            transcriptCopied: "Текст субтитров скопирован",
            transcriptDownloaded: "Субтитры сохранены в Загрузки",
            transcriptNotVideoError: "Сначала откройте видео на YouTube",
            transcriptUnavailableError: "Для этого видео нет субтитров",
            settingsTransfer: "Настройки",
            exportSettings: "Экспорт",
            importSettings: "Импорт",
            settingsExported: "Файл настроек сохранён в Загрузки",
            settingsImported: "Настройки импортированы",
            settingsImportError: "Неверный файл настроек",
            exportModalTitle: "Экспорт настроек",
            exportConfirm: "ОК",
            exportCancel: "Отмена",
            newBadge: "НОВОЕ",
            githubRepo: "Репозиторий GitHub",
            manageModesLabel: "Управление режимами",
            modeManagerTitle: "Управление режимами",
            closeModeManager: "Закрыть",
            newModeButton: "Новый режим",
            modeNameLabel: "Название режима",
            modeNamePlaceholder: "Напр., Фокус, Выходные...",
            modeNameRequiredError: "Введите название режима.",
            copySettingsFromLabel: "Скопировать настройки из",
            currentSettingsOption: "Текущие настройки",
            createModeButton: "Создать",
            cancelButton: "Отмена",
            backButton: "Назад",
            editModeButton: "Изменить",
            deleteModeButton: "Удалить",
            confirmDeleteModeButton: "Подтвердить",
            resetModeButton: "Сбросить",
            builtinBadge: "Встроенный",
            customBadge: "Свой",
            activeBadge: "Активен",
            readOnlyBadge: "Только чтение",
            defaultModeDescription: "Все переключатели выкл.",
            modifiedBadge: "Изменён",
            modeDriftBannerText: "Текущие настройки отличаются от режима.",
            updateModeButton: "Обновить",
            saveAsNewModeButton: "Сохранить как новый",
            activateModeButton: "Выбрать",
            duplicateModeButton: "Дублировать",
            copySuffix: "Копия",
            moveModeUpLabel: "Вверх",
            moveModeDownLabel: "Вниз",
            modeSummaryToggles: "перекл.",
            modeSummaryCustomLimits: "Свои лимиты",
            filterSettingsPlaceholder: "Фильтр настроек...",
            activeOnlyFilter: "Только активные",
            noMatchingSettings: "Нет подходящих настроек",
            clearFiltersButton: "Сбросить фильтры",
            savedBadge: "Сохранено",
            useCurrentSettingsButton: "Текущие",
            transcriptSettingsLabel: "Настройки транскрипта",
            transcriptSettingsTitle: "Настройки транскрипта",
            transcriptRemoveTimestampsLabel: "Удалять таймкоды",
            transcriptApplyReplacementsLabel: "Применять правила замены",
            transcriptRulesHeading: "Правила замены",
            transcriptAddRuleButton: "+ Добавить",
            transcriptRulesEmpty:
                "Правил замены пока нет. Они применяются автоматически при копировании и скачивании.",
            transcriptFindLabel: "Найти текст",
            transcriptFindPlaceholder: "Найти...",
            transcriptReplaceLabel: "Заменить на",
            transcriptReplacePlaceholder: "Заменить...",
            transcriptFindRequiredError: "Введите текст для поиска.",
            transcriptMatchCaseLabel: "Учитывать регистр",
            transcriptWholeWordLabel: "Слово целиком",
            transcriptMoveRuleUp: "Поднять правило",
            transcriptMoveRuleDown: "Опустить правило",
            transcriptDeleteRule: "Удалить правило",
            transcriptPreviewLabel: "Предпросмотр",
            transcriptPreviewSample: "0:12 Пример текста транскрипта",
            transcriptSavedBadge: "Сохранено",
        },
        sections: {
            extra: "Дополнительно",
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
            homeGrayscaleThumbnailsEnabled: "Чёрно-белые обложки",
            homeBlurThumbnailsEnabled: "Размытие обложек",
            homeYoutubeFeaturedEnabled: "Скрыть промобаннер",
            homeYoutubePlayablesEnabled: "Скрыть игры YouTube",
            homeSubscriptionsButtonEnabled: "Скрыть кнопку подписок",
            homeSortByViewsEnabled: "Сортировать по просмотрам",
            searchShortsEnabled: "Скрыть Shorts",
            searchTopicBarEnabled: "Скрыть панель тем",
            searchChannelsEnabled: "Скрыть каналы",
            searchAIGeneratedSummariesEnabled: "Скрыть ИИ-сводки",
            searchGrayscaleThumbnailsEnabled: "Чёрно-белые обложки",
            searchBlurThumbnailsEnabled: "Размытие обложек",
            searchSortByViewsEnabled: "Сортировать по просмотрам",
            videoShowRelatedVideosEnabled: "Скрыть похожие видео",
            videoTopicBarEnabled: "Скрыть панель тем",
            videoMixesEnabled: "Скрыть миксы",
            videoMetadataEnabled: "Скрыть сведения о видео",
            videoGrayscaleThumbnailsEnabled: "Чёрно-белые обложки",
            videoBlurThumbnailsEnabled: "Размытие обложек",
            videoShowCommentsEnabled: "Скрыть комментарии",
            videoShowDescriptionEnabled: "Скрыть описание",
            videoShowLiveChatEnabled: "Скрыть чат трансляции",
            videoJoinButtonEnabled: "Скрыть «Спонсировать»",
            videoThanksButtonEnabled: "Скрыть «Суперспасибо»",
            videoShareButtonEnabled: "Скрыть «Поделиться»",
            videoMoreActionsEnabled: "Скрыть «Ещё»",
            channelWallpaperEnabled: "Скрыть шапку канала",
            channelInfoEnabled: "Скрыть инфо о канале",
            channelJoinButtonEnabled: "Скрыть «Спонсировать»",
            channelHomeTabEnabled: "Скрыть вкладку «Главная»",
            channelVideosTabEnabled: "Скрыть вкладку «Видео»",
            channelShortsTabEnabled: "Скрыть вкладку «Shorts»",
            channelPlaylistsTabEnabled: "Скрыть вкладку «Плейлисты»",
            channelPostsTabEnabled: "Скрыть вкладку «Записи»",
            channelFeaturedContentEnabled: "Скрыть избранный контент",
            channelShortsEnabled: "Скрыть Shorts",
            inFeedAdsEnabled: "Скрыть рекламу в ленте",
            sidebarShortsEnabled: "Скрыть Shorts",
            sidebarSubscriptionsMenuEnabled: "Скрыть список подписок",
            sidebarMoreEnabled: "Скрыть раздел «Ещё»",
            sidebarFooterEnabled: "Скрыть ссылки внизу",
        },
    },
    tr: {
        ui: {
            languageButtonLabel: "Dili değiştir",
            theme: "Tema",
            themeOptions: {
                system: "Sistem",
                light: "Açık",
                dark: "Koyu",
            },
            configurationMode: "Mod",
            modeOptions: {
                default: "Varsayılan",
                normal: "Normal",
                study: "Çalışma",
                custom: "Özel",
            },
            reloadOnChange: "Değişince sekmeyi yenile",
            reloadTooltip:
                "Açık: Her değişiklikten sonra etkin YouTube sekmesi yenilenir. Kapalı: Değişiklikler yenilemeden anında uygulanır. Tema ve dil sekmeyi asla yenilemez.",
            autoUpdate: "Otomatik güncelleme",
            autoUpdateTooltip:
                "Açık: VeloxTube, Chrome Web Store / Firefox Add-ons üzerinden bulunan yeni sürümleri hemen uygular. Kapalı: Tarayıcı kendi takvimine göre günceller. Paketsiz veya geçici kurulumlar güncellenmez.",
            maxVideos: "Maks. video",
            maxVideosOffPlaceholder: "Kapalı",
            decreaseMaxVideos: "Video sınırını azalt",
            increaseMaxVideos: "Video sınırını artır",
            minMinutes: "Min. dakika",
            maxMinutes: "Maks. dakika",
            decreaseMinMinutes: "Alt dakika sınırını azalt",
            increaseMinMinutes: "Alt dakika sınırını artır",
            decreaseMaxMinutes: "Üst dakika sınırını azalt",
            increaseMaxMinutes: "Üst dakika sınırını artır",
            minViews: "Min Görüntüleme",
            maxViews: "Maks Görüntüleme",
            decreaseMinViews: "Min görüntülemeyi azalt",
            increaseMinViews: "Min görüntülemeyi artır",
            decreaseMaxViews: "Maks görüntülemeyi azalt",
            increaseMaxViews: "Maks görüntülemeyi artır",
            videoSpeed: "Video hızı",
            decreaseVideoSpeed: "Video hızını azalt",
            increaseVideoSpeed: "Video hızını artır",
            blurStrengthLabel: "Bulanıklık gücü",
            transcriptLabel: "Transkript",
            copyTranscript: "Kopyala",
            downloadTranscript: "İndir",
            transcriptCopied: "Transkript kopyalandı",
            transcriptDownloaded: "Transkript İndirilenler'e kaydedildi",
            transcriptNotVideoError: "Önce bir YouTube videosu açın",
            transcriptUnavailableError: "Bu video için transkript bulunamadı",
            settingsTransfer: "Ayarlar",
            exportSettings: "Dışa Aktar",
            importSettings: "İçe Aktar",
            settingsExported: "Ayar dosyası İndirilenler'e kaydedildi",
            settingsImported: "Ayarlar içe aktarıldı",
            settingsImportError: "Geçersiz ayar dosyası",
            exportModalTitle: "Ayarları Dışa Aktar",
            exportConfirm: "Tamam",
            exportCancel: "İptal",
            newBadge: "YENİ",
            githubRepo: "GitHub deposu",
            manageModesLabel: "Modları yönet",
            modeManagerTitle: "Modları Yönet",
            closeModeManager: "Kapat",
            newModeButton: "Yeni Mod",
            modeNameLabel: "Mod Adı",
            modeNamePlaceholder: "ör. Odak, Hafta sonu...",
            modeNameRequiredError: "Lütfen bir mod adı girin.",
            copySettingsFromLabel: "Ayarları şuradan kopyala",
            currentSettingsOption: "Geçerli ayarlar",
            createModeButton: "Oluştur",
            cancelButton: "İptal",
            backButton: "Geri",
            editModeButton: "Düzenle",
            deleteModeButton: "Sil",
            confirmDeleteModeButton: "Onayla",
            resetModeButton: "Sıfırla",
            builtinBadge: "Yerleşik",
            customBadge: "Özel",
            activeBadge: "Etkin",
            readOnlyBadge: "Salt okunur",
            defaultModeDescription: "Tüm anahtarlar kapalı",
            modifiedBadge: "Değiştirildi",
            modeDriftBannerText: "Mevcut ayarlar bu moddan farklı.",
            updateModeButton: "Güncelle",
            saveAsNewModeButton: "Yeni Mod Olarak Kaydet",
            activateModeButton: "Kullan",
            duplicateModeButton: "Çoğalt",
            copySuffix: "Kopya",
            moveModeUpLabel: "Yukarı taşı",
            moveModeDownLabel: "Aşağı taşı",
            modeSummaryToggles: "ayar",
            modeSummaryCustomLimits: "Özel limitler",
            filterSettingsPlaceholder: "Ayarları filtrele...",
            activeOnlyFilter: "Yalnızca etkin",
            noMatchingSettings: "Eşleşen ayar yok",
            clearFiltersButton: "Filtreleri temizle",
            savedBadge: "Kaydedildi",
            useCurrentSettingsButton: "Mevcut",
            transcriptSettingsLabel: "Transkript ayarları",
            transcriptSettingsTitle: "Transkript Ayarları",
            transcriptRemoveTimestampsLabel: "Zaman damgalarını kaldır",
            transcriptApplyReplacementsLabel: "Değiştirme kurallarını uygula",
            transcriptRulesHeading: "Değiştirme Kuralları",
            transcriptAddRuleButton: "+ Kural Ekle",
            transcriptRulesEmpty:
                "Henüz değiştirme kuralı yok. Kurallar kopyalama ve indirme sırasında otomatik çalışır.",
            transcriptFindLabel: "Bulunacak metin",
            transcriptFindPlaceholder: "Bul...",
            transcriptReplaceLabel: "Yeni metin",
            transcriptReplacePlaceholder: "Değiştir...",
            transcriptFindRequiredError: "Bulunacak metni girin.",
            transcriptMatchCaseLabel: "Büyük/küçük harf duyarlı",
            transcriptWholeWordLabel: "Tam sözcük",
            transcriptMoveRuleUp: "Kuralı yukarı taşı",
            transcriptMoveRuleDown: "Kuralı aşağı taşı",
            transcriptDeleteRule: "Kuralı sil",
            transcriptPreviewLabel: "Önizleme",
            transcriptPreviewSample: "0:12 Örnek transkript metni",
            transcriptSavedBadge: "Kaydedildi",
        },
        sections: {
            extra: "Ekstra",
            topBar: "Üst Çubuk",
            homeFeed: "Ana Akış",
            searchResults: "Arama Sonuçları",
            videoPage: "Video Sayfası",
            channelPage: "Kanal Sayfası",
            allFeeds: "Tüm Akışlar",
            sidebar: "Kenar Çubuğu",
        },
        features: {
            topLogoEnabled: "YouTube logosunu gizle",
            notificationBellEnabled: "Bildirim zilini gizle",
            micButtonEnabled: "Sesle aramayı gizle",
            homeHomeFeedEnabled: "Tüm akışı gizle",
            homeTopicBarEnabled: "Konu çubuğunu gizle",
            homeShortsEnabled: "Shorts'u gizle",
            homeMixesEnabled: "Mix'leri gizle",
            homeVideoMetadataEnabled: "Video bilgilerini gizle",
            homeProfilePicturesEnabled: "Kanal avatarlarını gizle",
            homeGrayscaleThumbnailsEnabled: "Gri tonlamalı küçük resimler",
            homeBlurThumbnailsEnabled: "Küçük resimleri bulanıklaştır",
            homeYoutubeFeaturedEnabled: "Öne çıkan afişi gizle",
            homeYoutubePlayablesEnabled: "YouTube oyunlarını gizle",
            homeSubscriptionsButtonEnabled: "Abonelikler butonunu gizle",
            homeSortByViewsEnabled: "Görüntülemeye Göre Sırala",
            searchShortsEnabled: "Shorts'u gizle",
            searchTopicBarEnabled: "Konu çubuğunu gizle",
            searchChannelsEnabled: "Kanalları gizle",
            searchAIGeneratedSummariesEnabled: "Yapay zeka özetlerini gizle",
            searchGrayscaleThumbnailsEnabled: "Gri tonlamalı küçük resimler",
            searchBlurThumbnailsEnabled: "Küçük resimleri bulanıklaştır",
            searchSortByViewsEnabled: "Görüntülemeye Göre Sırala",
            videoShowRelatedVideosEnabled: "İlgili videoları gizle",
            videoTopicBarEnabled: "Konu çubuğunu gizle",
            videoMixesEnabled: "Mix'leri gizle",
            videoMetadataEnabled: "Video bilgilerini gizle",
            videoGrayscaleThumbnailsEnabled: "Gri tonlamalı küçük resimler",
            videoBlurThumbnailsEnabled: "Küçük resimleri bulanıklaştır",
            videoShowCommentsEnabled: "Yorumları gizle",
            videoShowDescriptionEnabled: "Açıklamayı gizle",
            videoShowLiveChatEnabled: "Canlı sohbeti gizle",
            videoJoinButtonEnabled: "Katıl butonunu gizle",
            videoThanksButtonEnabled: "Teşekkürler butonunu gizle",
            videoShareButtonEnabled: "Paylaş butonunu gizle",
            videoMoreActionsEnabled: "Diğer işlemleri gizle",
            channelWallpaperEnabled: "Kanal afişini gizle",
            channelInfoEnabled: "Kanal bilgilerini gizle",
            channelJoinButtonEnabled: "Katıl butonunu gizle",
            channelHomeTabEnabled: "Ana Sayfa sekmesini gizle",
            channelVideosTabEnabled: "Videolar sekmesini gizle",
            channelShortsTabEnabled: "Shorts sekmesini gizle",
            channelPlaylistsTabEnabled: "Oynatma listeleri sekmesini gizle",
            channelPostsTabEnabled: "Gönderiler sekmesini gizle",
            channelFeaturedContentEnabled: "Öne çıkan içeriği gizle",
            channelShortsEnabled: "Shorts'u gizle",
            inFeedAdsEnabled: "Akış içi reklamları gizle",
            sidebarShortsEnabled: "Shorts'u gizle",
            sidebarSubscriptionsMenuEnabled: "Abonelik listesini gizle",
            sidebarMoreEnabled: "Daha fazla bölümünü gizle",
            sidebarFooterEnabled: "Alt bilgi bağlantılarını gizle",
        },
    },
    de: {
        ui: {
            languageButtonLabel: "Sprache ändern",
            theme: "Design",
            themeOptions: {
                system: "System",
                light: "Hell",
                dark: "Dunkel",
            },
            configurationMode: "Modus",
            modeOptions: {
                default: "Standard",
                normal: "Normal",
                study: "Lernen",
                custom: "Eigen",
            },
            reloadOnChange: "Tab bei Änderung neu laden",
            reloadTooltip:
                "Ein: Der aktive YouTube-Tab wird nach jeder Änderung neu geladen. Aus: Änderungen gelten sofort ohne Neuladen. Design und Sprache laden nie neu.",
            autoUpdate: "Auto-Update",
            autoUpdateTooltip:
                "Ein: VeloxTube wendet neue Versionen aus dem Chrome Web Store / Firefox Add-ons sofort nach dem Fund an. Aus: Der Browser aktualisiert nach eigenem Zeitplan. Entpackte oder temporäre Installationen werden nie aktualisiert.",
            maxVideos: "Max. Videos",
            maxVideosOffPlaceholder: "Aus",
            decreaseMaxVideos: "Videolimit verringern",
            increaseMaxVideos: "Videolimit erhöhen",
            minMinutes: "Min. Minuten",
            maxMinutes: "Max. Minuten",
            decreaseMinMinutes: "Mindestminuten verringern",
            increaseMinMinutes: "Mindestminuten erhöhen",
            decreaseMaxMinutes: "Höchstminuten verringern",
            increaseMaxMinutes: "Höchstminuten erhöhen",
            minViews: "Min. Aufrufe",
            maxViews: "Max. Aufrufe",
            decreaseMinViews: "Min. Aufrufe verringern",
            increaseMinViews: "Min. Aufrufe erhöhen",
            decreaseMaxViews: "Max. Aufrufe verringern",
            increaseMaxViews: "Max. Aufrufe erhöhen",
            videoSpeed: "Videotempo",
            decreaseVideoSpeed: "Videotempo verringern",
            increaseVideoSpeed: "Videotempo erhöhen",
            blurStrengthLabel: "Weichzeichner-Stärke",
            transcriptLabel: "Transkript",
            copyTranscript: "Kopieren",
            downloadTranscript: "Herunterladen",
            transcriptCopied: "Transkript kopiert",
            transcriptDownloaded: "Transkript unter Downloads gespeichert",
            transcriptNotVideoError: "Öffne zuerst ein YouTube-Video",
            transcriptUnavailableError: "Für dieses Video ist kein Transkript verfügbar",
            settingsTransfer: "Einstellungen",
            exportSettings: "Export",
            importSettings: "Import",
            settingsExported: "Einstellungsdatei unter Downloads gespeichert",
            settingsImported: "Einstellungen importiert",
            settingsImportError: "Ungültige Einstellungsdatei",
            exportModalTitle: "Einstellungen exportieren",
            exportConfirm: "OK",
            exportCancel: "Abbrechen",
            newBadge: "NEU",
            githubRepo: "GitHub-Repository",
            manageModesLabel: "Modi verwalten",
            modeManagerTitle: "Modi verwalten",
            closeModeManager: "Schließen",
            newModeButton: "Neuer Modus",
            modeNameLabel: "Modusname",
            modeNamePlaceholder: "z. B. Fokus, Wochenende...",
            modeNameRequiredError: "Bitte geben Sie einen Modusnamen ein.",
            copySettingsFromLabel: "Einstellungen kopieren von",
            currentSettingsOption: "Aktuelle Einstellungen",
            createModeButton: "Erstellen",
            cancelButton: "Abbrechen",
            backButton: "Zurück",
            editModeButton: "Bearbeiten",
            deleteModeButton: "Löschen",
            confirmDeleteModeButton: "Bestätigen",
            resetModeButton: "Zurücksetzen",
            builtinBadge: "Integriert",
            customBadge: "Benutzerdefiniert",
            activeBadge: "Aktiv",
            readOnlyBadge: "Schreibgeschützt",
            defaultModeDescription: "Alle Schalter aus",
            modifiedBadge: "Geändert",
            modeDriftBannerText: "Aktuelle Einstellungen weichen von diesem Modus ab.",
            updateModeButton: "Aktualisieren",
            saveAsNewModeButton: "Als neuen Modus speichern",
            activateModeButton: "Verwenden",
            duplicateModeButton: "Duplizieren",
            copySuffix: "Kopie",
            moveModeUpLabel: "Nach oben",
            moveModeDownLabel: "Nach unten",
            modeSummaryToggles: "Schalter",
            modeSummaryCustomLimits: "Eigene Limits",
            filterSettingsPlaceholder: "Einstellungen filtern...",
            activeOnlyFilter: "Nur aktive",
            noMatchingSettings: "Keine passenden Einstellungen",
            clearFiltersButton: "Filter zurücksetzen",
            savedBadge: "Gespeichert",
            useCurrentSettingsButton: "Aktuell",
            transcriptSettingsLabel: "Transkript-Einstellungen",
            transcriptSettingsTitle: "Transkript-Einstellungen",
            transcriptRemoveTimestampsLabel: "Zeitstempel entfernen",
            transcriptApplyReplacementsLabel: "Ersetzungsregeln anwenden",
            transcriptRulesHeading: "Ersetzungsregeln",
            transcriptAddRuleButton: "+ Regel",
            transcriptRulesEmpty:
                "Noch keine Ersetzungsregeln. Regeln werden beim Kopieren und Herunterladen automatisch angewendet.",
            transcriptFindLabel: "Text suchen",
            transcriptFindPlaceholder: "Suchen...",
            transcriptReplaceLabel: "Ersetzen durch",
            transcriptReplacePlaceholder: "Ersetzen...",
            transcriptFindRequiredError: "Suchtext eingeben.",
            transcriptMatchCaseLabel: "Groß-/Kleinschreibung",
            transcriptWholeWordLabel: "Ganzes Wort",
            transcriptMoveRuleUp: "Regel nach oben",
            transcriptMoveRuleDown: "Regel nach unten",
            transcriptDeleteRule: "Regel löschen",
            transcriptPreviewLabel: "Vorschau",
            transcriptPreviewSample: "0:12 Beispiel-Transkripttext",
            transcriptSavedBadge: "Gespeichert",
        },
        sections: {
            extra: "Extras",
            topBar: "Obere Leiste",
            homeFeed: "Startseite",
            searchResults: "Suchergebnisse",
            videoPage: "Videoseite",
            channelPage: "Kanalseite",
            allFeeds: "Alle Feeds",
            sidebar: "Seitenleiste",
        },
        features: {
            topLogoEnabled: "YouTube-Logo ausblenden",
            notificationBellEnabled: "Benachrichtigungen ausblenden",
            micButtonEnabled: "Sprachsuche ausblenden",
            homeHomeFeedEnabled: "Gesamten Feed ausblenden",
            homeTopicBarEnabled: "Themenleiste ausblenden",
            homeShortsEnabled: "Shorts ausblenden",
            homeMixesEnabled: "Mixe ausblenden",
            homeVideoMetadataEnabled: "Videodetails ausblenden",
            homeProfilePicturesEnabled: "Kanalavatare ausblenden",
            homeGrayscaleThumbnailsEnabled: "Vorschaubilder in Graustufen",
            homeBlurThumbnailsEnabled: "Vorschaubilder weichzeichnen",
            homeYoutubeFeaturedEnabled: "Highlight-Banner ausblenden",
            homeYoutubePlayablesEnabled: "YouTube-Spiele ausblenden",
            homeSubscriptionsButtonEnabled: "Abos-Schaltfläche ausblenden",
            homeSortByViewsEnabled: "Nach Aufrufen sortieren",
            searchShortsEnabled: "Shorts ausblenden",
            searchTopicBarEnabled: "Themenleiste ausblenden",
            searchChannelsEnabled: "Kanäle ausblenden",
            searchAIGeneratedSummariesEnabled: "KI-Zusammenfassungen ausblenden",
            searchGrayscaleThumbnailsEnabled: "Vorschaubilder in Graustufen",
            searchBlurThumbnailsEnabled: "Vorschaubilder weichzeichnen",
            searchSortByViewsEnabled: "Nach Aufrufen sortieren",
            videoShowRelatedVideosEnabled: "Ähnliche Videos ausblenden",
            videoTopicBarEnabled: "Themenleiste ausblenden",
            videoMixesEnabled: "Mixe ausblenden",
            videoMetadataEnabled: "Videodetails ausblenden",
            videoGrayscaleThumbnailsEnabled: "Vorschaubilder in Graustufen",
            videoBlurThumbnailsEnabled: "Vorschaubilder weichzeichnen",
            videoShowCommentsEnabled: "Kommentare ausblenden",
            videoShowDescriptionEnabled: "Beschreibung ausblenden",
            videoShowLiveChatEnabled: "Livechat ausblenden",
            videoJoinButtonEnabled: "„Mitglied werden“ ausblenden",
            videoThanksButtonEnabled: "„Thanks“ ausblenden",
            videoShareButtonEnabled: "„Teilen“ ausblenden",
            videoMoreActionsEnabled: "Weitere Aktionen ausblenden",
            channelWallpaperEnabled: "Kanalbanner ausblenden",
            channelInfoEnabled: "Kanalinfos ausblenden",
            channelJoinButtonEnabled: "„Mitglied werden“ ausblenden",
            channelHomeTabEnabled: "Tab „Startseite“ ausblenden",
            channelVideosTabEnabled: "Tab „Videos“ ausblenden",
            channelShortsTabEnabled: "Tab „Shorts“ ausblenden",
            channelPlaylistsTabEnabled: "Tab „Playlists“ ausblenden",
            channelPostsTabEnabled: "Tab „Beiträge“ ausblenden",
            channelFeaturedContentEnabled: "Empfohlene Inhalte ausblenden",
            channelShortsEnabled: "Shorts ausblenden",
            inFeedAdsEnabled: "In-Feed-Werbung ausblenden",
            sidebarShortsEnabled: "Shorts ausblenden",
            sidebarSubscriptionsMenuEnabled: "Aboliste ausblenden",
            sidebarMoreEnabled: "Bereich „Mehr“ ausblenden",
            sidebarFooterEnabled: "Fußzeilenlinks ausblenden",
        },
    },
    fr: {
        ui: {
            languageButtonLabel: "Changer de langue",
            theme: "Thème",
            themeOptions: {
                system: "Système",
                light: "Clair",
                dark: "Sombre",
            },
            configurationMode: "Mode",
            modeOptions: {
                default: "Par défaut",
                normal: "Normal",
                study: "Étude",
                custom: "Personnalisé",
            },
            reloadOnChange: "Actualiser l'onglet",
            reloadTooltip:
                "Activé : l'onglet YouTube actif est actualisé après chaque modification. Désactivé : les changements s'appliquent en direct. Le thème et la langue n'actualisent jamais l'onglet.",
            autoUpdate: "Mise à jour auto",
            autoUpdateTooltip:
                "Activé : VeloxTube applique les nouvelles versions du Chrome Web Store / Firefox Add-ons dès qu'elles sont détectées. Désactivé : le navigateur met à jour selon son propre calendrier. Les installations temporaires ou non empaquetées ne sont jamais mises à jour.",
            maxVideos: "Vidéos max.",
            maxVideosOffPlaceholder: "Aucun",
            decreaseMaxVideos: "Réduire la limite de vidéos",
            increaseMaxVideos: "Augmenter la limite de vidéos",
            minMinutes: "Minutes min.",
            maxMinutes: "Minutes max.",
            decreaseMinMinutes: "Réduire la durée min.",
            increaseMinMinutes: "Augmenter la durée min.",
            decreaseMaxMinutes: "Réduire la durée max.",
            increaseMaxMinutes: "Augmenter la durée max.",
            minViews: "Vues min",
            maxViews: "Vues max",
            decreaseMinViews: "Réduire les vues min",
            increaseMinViews: "Augmenter les vues min",
            decreaseMaxViews: "Réduire les vues max",
            increaseMaxViews: "Augmenter les vues max",
            videoSpeed: "Vitesse vidéo",
            decreaseVideoSpeed: "Réduire la vitesse vidéo",
            increaseVideoSpeed: "Augmenter la vitesse vidéo",
            blurStrengthLabel: "Intensité du flou",
            transcriptLabel: "Transcription",
            copyTranscript: "Copier",
            downloadTranscript: "Télécharger",
            transcriptCopied: "Transcription copiée",
            transcriptDownloaded: "Transcription enregistrée dans Téléchargements",
            transcriptNotVideoError: "Ouvrez d'abord une vidéo YouTube",
            transcriptUnavailableError: "Aucune transcription disponible pour cette vidéo",
            settingsTransfer: "Paramètres",
            exportSettings: "Exporter",
            importSettings: "Importer",
            settingsExported: "Fichier de paramètres enregistré dans Téléchargements",
            settingsImported: "Paramètres importés",
            settingsImportError: "Fichier de paramètres invalide",
            exportModalTitle: "Exporter les paramètres",
            exportConfirm: "OK",
            exportCancel: "Annuler",
            newBadge: "NOUVEAU",
            githubRepo: "Dépôt GitHub",
            manageModesLabel: "Gérer les modes",
            modeManagerTitle: "Gérer les modes",
            closeModeManager: "Fermer",
            newModeButton: "Nouveau mode",
            modeNameLabel: "Nom du mode",
            modeNamePlaceholder: "ex. Concentration, Week-end...",
            modeNameRequiredError: "Veuillez saisir un nom de mode.",
            copySettingsFromLabel: "Copier les paramètres depuis",
            currentSettingsOption: "Paramètres actuels",
            createModeButton: "Créer",
            cancelButton: "Annuler",
            backButton: "Retour",
            editModeButton: "Modifier",
            deleteModeButton: "Supprimer",
            confirmDeleteModeButton: "Confirmer",
            resetModeButton: "Réinitialiser",
            builtinBadge: "Intégré",
            customBadge: "Personnalisé",
            activeBadge: "Actif",
            readOnlyBadge: "Lecture seule",
            defaultModeDescription: "Tous les interrupteurs désactivés",
            modifiedBadge: "Modifié",
            modeDriftBannerText: "Les paramètres actuels diffèrent de ce mode.",
            updateModeButton: "Mettre à jour",
            saveAsNewModeButton: "Enregistrer comme nouveau mode",
            activateModeButton: "Utiliser",
            duplicateModeButton: "Dupliquer",
            copySuffix: "Copie",
            moveModeUpLabel: "Monter",
            moveModeDownLabel: "Descendre",
            modeSummaryToggles: "options",
            modeSummaryCustomLimits: "Limites personnalisées",
            filterSettingsPlaceholder: "Filtrer les paramètres...",
            activeOnlyFilter: "Actifs uniquement",
            noMatchingSettings: "Aucun paramètre correspondant",
            clearFiltersButton: "Effacer les filtres",
            savedBadge: "Enregistré",
            useCurrentSettingsButton: "Actuel",
            transcriptSettingsLabel: "Paramètres de transcription",
            transcriptSettingsTitle: "Paramètres de transcription",
            transcriptRemoveTimestampsLabel: "Supprimer les horodatages",
            transcriptApplyReplacementsLabel: "Appliquer les règles de remplacement",
            transcriptRulesHeading: "Règles de remplacement",
            transcriptAddRuleButton: "+ Ajouter",
            transcriptRulesEmpty:
                "Aucune règle pour l'instant. Les règles s'appliquent automatiquement lors de la copie ou du téléchargement.",
            transcriptFindLabel: "Texte à rechercher",
            transcriptFindPlaceholder: "Rechercher...",
            transcriptReplaceLabel: "Remplacer par",
            transcriptReplacePlaceholder: "Remplacer...",
            transcriptFindRequiredError: "Saisissez un texte à rechercher.",
            transcriptMatchCaseLabel: "Respecter la casse",
            transcriptWholeWordLabel: "Mot entier",
            transcriptMoveRuleUp: "Monter la règle",
            transcriptMoveRuleDown: "Descendre la règle",
            transcriptDeleteRule: "Supprimer la règle",
            transcriptPreviewLabel: "Aperçu",
            transcriptPreviewSample: "0:12 Exemple de texte de transcription",
            transcriptSavedBadge: "Enregistré",
        },
        sections: {
            extra: "Extras",
            topBar: "Barre supérieure",
            homeFeed: "Flux d'accueil",
            searchResults: "Résultats de recherche",
            videoPage: "Page vidéo",
            channelPage: "Page de chaîne",
            allFeeds: "Tous les flux",
            sidebar: "Barre latérale",
        },
        features: {
            topLogoEnabled: "Masquer le logo YouTube",
            notificationBellEnabled: "Masquer les notifications",
            micButtonEnabled: "Masquer la recherche vocale",
            homeHomeFeedEnabled: "Masquer tout le flux",
            homeTopicBarEnabled: "Masquer la barre de thèmes",
            homeShortsEnabled: "Masquer les Shorts",
            homeMixesEnabled: "Masquer les Mix",
            homeVideoMetadataEnabled: "Masquer les détails vidéo",
            homeProfilePicturesEnabled: "Masquer les avatars",
            homeGrayscaleThumbnailsEnabled: "Miniatures en niveaux de gris",
            homeBlurThumbnailsEnabled: "Flouter les miniatures",
            homeYoutubeFeaturedEnabled: "Masquer la bannière vedette",
            homeYoutubePlayablesEnabled: "Masquer les jeux YouTube",
            homeSubscriptionsButtonEnabled: "Masquer le bouton Abonnements",
            homeSortByViewsEnabled: "Trier par vues",
            searchShortsEnabled: "Masquer les Shorts",
            searchTopicBarEnabled: "Masquer la barre de thèmes",
            searchChannelsEnabled: "Masquer les chaînes",
            searchAIGeneratedSummariesEnabled: "Masquer les résumés IA",
            searchGrayscaleThumbnailsEnabled: "Miniatures en niveaux de gris",
            searchBlurThumbnailsEnabled: "Flouter les miniatures",
            searchSortByViewsEnabled: "Trier par vues",
            videoShowRelatedVideosEnabled: "Masquer les vidéos similaires",
            videoTopicBarEnabled: "Masquer la barre de thèmes",
            videoMixesEnabled: "Masquer les Mix",
            videoMetadataEnabled: "Masquer les détails vidéo",
            videoGrayscaleThumbnailsEnabled: "Miniatures en niveaux de gris",
            videoBlurThumbnailsEnabled: "Flouter les miniatures",
            videoShowCommentsEnabled: "Masquer les commentaires",
            videoShowDescriptionEnabled: "Masquer la description",
            videoShowLiveChatEnabled: "Masquer le chat en direct",
            videoJoinButtonEnabled: "Masquer « Rejoindre »",
            videoThanksButtonEnabled: "Masquer « Merci »",
            videoShareButtonEnabled: "Masquer « Partager »",
            videoMoreActionsEnabled: "Masquer « Plus »",
            channelWallpaperEnabled: "Masquer la bannière de chaîne",
            channelInfoEnabled: "Masquer les infos de chaîne",
            channelJoinButtonEnabled: "Masquer « Rejoindre »",
            channelHomeTabEnabled: "Masquer l'onglet « Accueil »",
            channelVideosTabEnabled: "Masquer l'onglet « Vidéos »",
            channelShortsTabEnabled: "Masquer l'onglet « Shorts »",
            channelPlaylistsTabEnabled: "Masquer l'onglet « Playlists »",
            channelPostsTabEnabled: "Masquer l'onglet « Posts »",
            channelFeaturedContentEnabled: "Masquer le contenu vedette",
            channelShortsEnabled: "Masquer les Shorts",
            inFeedAdsEnabled: "Masquer les pubs du flux",
            sidebarShortsEnabled: "Masquer les Shorts",
            sidebarSubscriptionsMenuEnabled: "Masquer les abonnements",
            sidebarMoreEnabled: "Masquer la section « Plus »",
            sidebarFooterEnabled: "Masquer le pied de page",
        },
    },
};

const LOCALE_OPTIONS_BY_CODE: ReadonlyMap<string, LocaleOption> = new Map(
    SUPPORTED_LOCALES.map((locale) => [locale.code, locale]),
);

const SECTION_KEY_SET: ReadonlySet<string> = new Set(SECTION_KEYS);

const THEME_OPTION_KEY_SET: ReadonlySet<string> = new Set(THEME_OPTION_KEYS);

const CONFIGURATION_MODE_OPTION_KEY_SET: ReadonlySet<string> = new Set(
    CONFIGURATION_MODE_OPTION_KEYS,
);

export const isLocaleCode = (value: unknown): value is LocaleCode =>
    typeof value === "string" && LOCALE_OPTIONS_BY_CODE.has(value);

export const isSectionKey = (value: unknown): value is SectionKey =>
    typeof value === "string" && SECTION_KEY_SET.has(value);

export const isThemeOptionKey = (value: unknown): value is ThemeOptionKey =>
    typeof value === "string" && THEME_OPTION_KEY_SET.has(value);

export const isConfigurationModeOptionKey = (value: unknown): value is ConfigurationModeOptionKey =>
    typeof value === "string" && CONFIGURATION_MODE_OPTION_KEY_SET.has(value);

export const getLocaleOption = (code: LocaleCode): LocaleOption =>
    LOCALE_OPTIONS_BY_CODE.get(code) ?? SUPPORTED_LOCALES[0];

const extractPrimaryLanguageSubtag = (language: string): string => {
    const normalized = language.trim().toLowerCase();
    const separatorIndex = normalized.search(/[-_]/);
    return separatorIndex === -1 ? normalized : normalized.slice(0, separatorIndex);
};

export const resolveInitialLocale = (
    storedValue: unknown,
    browserLanguage?: string,
): LocaleCode => {
    if (isLocaleCode(storedValue)) {
        return storedValue;
    }

    if (typeof browserLanguage === "string") {
        const primarySubtag = extractPrimaryLanguageSubtag(browserLanguage);
        if (isLocaleCode(primarySubtag)) {
            return primarySubtag;
        }
    }

    return DEFAULT_LOCALE;
};

export const renderLanguageMenu = (
    menu: HTMLElement,
    activeLocale: LocaleCode,
    onSelect: (locale: LocaleCode) => void,
): HTMLButtonElement[] => {
    const ownerDocument = menu.ownerDocument;
    const optionButtons = SUPPORTED_LOCALES.map((locale) => {
        const option = ownerDocument.createElement("button");
        option.type = "button";
        option.className = "lang-option";
        option.setAttribute("role", "option");
        option.setAttribute("data-locale", locale.code);
        option.setAttribute("aria-selected", String(locale.code === activeLocale));

        const nativeName = ownerDocument.createElement("span");
        nativeName.className = "lang-option-name";
        nativeName.textContent = locale.nativeName;

        const badge = ownerDocument.createElement("span");
        badge.className = "lang-option-code";
        badge.textContent = locale.badge;

        option.append(nativeName, badge);
        option.addEventListener("click", () => {
            onSelect(locale.code);
        });

        return option;
    });

    menu.replaceChildren(...optionButtons);
    return optionButtons;
};

interface KeyedElement<K extends string> {
    readonly key: K;
    readonly element: HTMLElement;
}

interface PopupTranslationTargets {
    readonly languageCode: HTMLElement | null;
    readonly languageButton: HTMLElement | null;
    readonly languageMenu: HTMLElement | null;
    readonly themeLabel: HTMLElement | null;
    readonly themeValue: HTMLElement | null;
    readonly themeOptions: readonly KeyedElement<ThemeOptionKey>[];
    readonly configurationModeLabel: HTMLElement | null;
    readonly configurationModeValue: HTMLElement | null;
    readonly configurationModeOptions: readonly KeyedElement<ConfigurationModeOptionKey>[];
    readonly manageModesButton: HTMLElement | null;
    readonly modeUiElements: readonly HTMLElement[];
    readonly reloadLabel: HTMLElement | null;
    readonly reloadTooltipIcon: HTMLElement | null;
    readonly autoUpdateLabel: HTMLElement | null;
    readonly autoUpdateTooltipIcon: HTMLElement | null;
    readonly maxVideosLabels: readonly HTMLElement[];
    readonly maxVideosInputs: readonly HTMLElement[];
    readonly decreaseMaxVideosButtons: readonly HTMLElement[];
    readonly increaseMaxVideosButtons: readonly HTMLElement[];
    readonly minMinutesLabels: readonly HTMLElement[];
    readonly maxMinutesLabels: readonly HTMLElement[];
    readonly decreaseMinMinutesButtons: readonly HTMLElement[];
    readonly increaseMinMinutesButtons: readonly HTMLElement[];
    readonly decreaseMaxMinutesButtons: readonly HTMLElement[];
    readonly increaseMaxMinutesButtons: readonly HTMLElement[];
    readonly minViewsLabels: readonly HTMLElement[];
    readonly maxViewsLabels: readonly HTMLElement[];
    readonly decreaseMinViewsButtons: readonly HTMLElement[];
    readonly increaseMinViewsButtons: readonly HTMLElement[];
    readonly decreaseMaxViewsButtons: readonly HTMLElement[];
    readonly increaseMaxViewsButtons: readonly HTMLElement[];
    readonly videoSpeedLabel: HTMLElement | null;
    readonly videoSpeedInput: HTMLElement | null;
    readonly decreaseVideoSpeedButton: HTMLElement | null;
    readonly increaseVideoSpeedButton: HTMLElement | null;
    readonly blurStrengthInputs: readonly HTMLElement[];
    readonly transcriptLabel: HTMLElement | null;
    readonly copyTranscriptButton: HTMLElement | null;
    readonly downloadTranscriptButton: HTMLElement | null;
    readonly transcriptSettingsButton: HTMLElement | null;
    readonly transcriptUiElements: readonly HTMLElement[];
    readonly settingsTransferLabel: HTMLElement | null;
    readonly exportSettingsButton: HTMLElement | null;
    readonly importSettingsButton: HTMLElement | null;
    readonly exportModalTitle: HTMLElement | null;
    readonly exportConfirmButton: HTMLElement | null;
    readonly exportCancelButton: HTMLElement | null;
    readonly newBadges: readonly HTMLElement[];
    readonly githubLink: HTMLElement | null;
    readonly sectionHeadings: readonly KeyedElement<SectionKey>[];
    readonly featureLabels: readonly KeyedElement<FeatureToggleKey>[];
}

const MAX_VIDEOS_LABEL_SELECTORS = [
    'label[for="homeVideoLimit"]',
    'label[for="videoRelatedLimit"]',
] as const;

const MAX_VIDEOS_INPUT_IDS = [
    "homeVideoLimit",
    "homeMinDuration",
    "homeMaxDuration",
    "homeMinViews",
    "homeMaxViews",
    "searchMinDuration",
    "searchMaxDuration",
    "searchMinViews",
    "searchMaxViews",
    "videoRelatedLimit",
] as const;

const MIN_MINUTES_LABEL_SELECTORS = [
    'label[for="homeMinDuration"]',
    'label[for="searchMinDuration"]',
] as const;

const MAX_MINUTES_LABEL_SELECTORS = [
    'label[for="homeMaxDuration"]',
    'label[for="searchMaxDuration"]',
] as const;

const DECREASE_MIN_MINUTES_BUTTON_IDS = [
    "homeMinDurationDecrease",
    "searchMinDurationDecrease",
] as const;

const INCREASE_MIN_MINUTES_BUTTON_IDS = [
    "homeMinDurationIncrease",
    "searchMinDurationIncrease",
] as const;

const DECREASE_MAX_MINUTES_BUTTON_IDS = [
    "homeMaxDurationDecrease",
    "searchMaxDurationDecrease",
] as const;

const INCREASE_MAX_MINUTES_BUTTON_IDS = [
    "homeMaxDurationIncrease",
    "searchMaxDurationIncrease",
] as const;

const MIN_VIEWS_LABEL_SELECTORS = [
    'label[for="homeMinViews"]',
    'label[for="searchMinViews"]',
] as const;

const MAX_VIEWS_LABEL_SELECTORS = [
    'label[for="homeMaxViews"]',
    'label[for="searchMaxViews"]',
] as const;

const DECREASE_MIN_VIEWS_BUTTON_IDS = ["homeMinViewsDecrease", "searchMinViewsDecrease"] as const;

const INCREASE_MIN_VIEWS_BUTTON_IDS = ["homeMinViewsIncrease", "searchMinViewsIncrease"] as const;

const DECREASE_MAX_VIEWS_BUTTON_IDS = ["homeMaxViewsDecrease", "searchMaxViewsDecrease"] as const;

const INCREASE_MAX_VIEWS_BUTTON_IDS = ["homeMaxViewsIncrease", "searchMaxViewsIncrease"] as const;

const DECREASE_MAX_VIDEOS_BUTTON_IDS = [
    "homeVideoLimitDecrease",
    "videoRelatedLimitDecrease",
] as const;

const INCREASE_MAX_VIDEOS_BUTTON_IDS = [
    "homeVideoLimitIncrease",
    "videoRelatedLimitIncrease",
] as const;

const translationTargetsCache = new WeakMap<Document, PopupTranslationTargets>();

const collectElementsBySelector = (root: Document, selectors: readonly string[]): HTMLElement[] => {
    const elements: HTMLElement[] = [];
    for (const selector of selectors) {
        const element = root.querySelector<HTMLElement>(selector);
        if (element) {
            elements.push(element);
        }
    }
    return elements;
};

const collectElementsById = (root: Document, ids: readonly string[]): HTMLElement[] => {
    const elements: HTMLElement[] = [];
    for (const id of ids) {
        const element = root.getElementById(id);
        if (element) {
            elements.push(element);
        }
    }
    return elements;
};

const collectThemeOptions = (themeMenu: HTMLElement | null): KeyedElement<ThemeOptionKey>[] => {
    if (!themeMenu) {
        return [];
    }

    const targets: KeyedElement<ThemeOptionKey>[] = [];
    for (const option of themeMenu.querySelectorAll<HTMLElement>("[data-theme-option]")) {
        const value = option.getAttribute("data-theme-option");
        if (isThemeOptionKey(value)) {
            targets.push({ key: value, element: option });
        }
    }
    return targets;
};

const collectConfigurationModeOptions = (
    modeMenu: HTMLElement | null,
): KeyedElement<ConfigurationModeOptionKey>[] => {
    if (!modeMenu) {
        return [];
    }

    const targets: KeyedElement<ConfigurationModeOptionKey>[] = [];
    for (const option of modeMenu.querySelectorAll<HTMLElement>("[data-mode-option]")) {
        const value = option.getAttribute("data-mode-option");
        if (isConfigurationModeOptionKey(value)) {
            targets.push({ key: value, element: option });
        }
    }
    return targets;
};

const collectSectionHeadings = (root: Document): KeyedElement<SectionKey>[] => {
    const targets: KeyedElement<SectionKey>[] = [];
    for (const heading of root.querySelectorAll<HTMLElement>("h2[data-i18n-section]")) {
        const sectionKey = heading.getAttribute("data-i18n-section");
        if (isSectionKey(sectionKey)) {
            targets.push({ key: sectionKey, element: heading });
        }
    }
    return targets;
};

const collectFeatureLabels = (root: Document): KeyedElement<FeatureToggleKey>[] => {
    const targets: KeyedElement<FeatureToggleKey>[] = [];
    for (const featureKey of FEATURE_TOGGLE_KEYS) {
        const labelElement =
            root.getElementById(featureKey)?.closest("label") ??
            root.querySelector<HTMLElement>(`label[for="${featureKey}"]`);
        const labelTarget = labelElement?.querySelector<HTMLElement>("span") ?? labelElement;
        if (labelTarget) {
            targets.push({ key: featureKey, element: labelTarget });
        }
    }
    return targets;
};

const getTranslationTargets = (root: Document): PopupTranslationTargets => {
    const existing = translationTargetsCache.get(root);
    if (existing) {
        return existing;
    }

    const themeMenu = root.getElementById("themeMenu");
    const configurationModeMenu = root.getElementById("configurationModeMenu");
    const created: PopupTranslationTargets = {
        languageCode: root.getElementById("languageCode"),
        languageButton: root.getElementById("languageButton"),
        languageMenu: root.getElementById("languageMenu"),
        themeLabel: root.getElementById("themeLabel"),
        themeValue: root.getElementById("themeValue"),
        themeOptions: collectThemeOptions(themeMenu),
        configurationModeLabel: root.getElementById("configurationModeLabel"),
        configurationModeValue: root.getElementById("configurationModeValue"),
        configurationModeOptions: collectConfigurationModeOptions(configurationModeMenu),
        manageModesButton: root.getElementById("manageModesBtn"),
        modeUiElements: [...root.querySelectorAll<HTMLElement>("[data-i18n-mode-ui]")],
        reloadLabel: root.querySelector<HTMLElement>('label[for="reloadOnChangeEnabled"]'),
        reloadTooltipIcon: root.querySelector<HTMLElement>(".reload-row .info-icon"),
        autoUpdateLabel: root.querySelector<HTMLElement>('label[for="autoUpdateEnabled"]'),
        autoUpdateTooltipIcon: root.querySelector<HTMLElement>(".auto-update-row .info-icon"),
        maxVideosLabels: collectElementsBySelector(root, MAX_VIDEOS_LABEL_SELECTORS),
        maxVideosInputs: collectElementsById(root, MAX_VIDEOS_INPUT_IDS),
        decreaseMaxVideosButtons: collectElementsById(root, DECREASE_MAX_VIDEOS_BUTTON_IDS),
        increaseMaxVideosButtons: collectElementsById(root, INCREASE_MAX_VIDEOS_BUTTON_IDS),
        minMinutesLabels: collectElementsBySelector(root, MIN_MINUTES_LABEL_SELECTORS),
        maxMinutesLabels: collectElementsBySelector(root, MAX_MINUTES_LABEL_SELECTORS),
        decreaseMinMinutesButtons: collectElementsById(root, DECREASE_MIN_MINUTES_BUTTON_IDS),
        increaseMinMinutesButtons: collectElementsById(root, INCREASE_MIN_MINUTES_BUTTON_IDS),
        decreaseMaxMinutesButtons: collectElementsById(root, DECREASE_MAX_MINUTES_BUTTON_IDS),
        increaseMaxMinutesButtons: collectElementsById(root, INCREASE_MAX_MINUTES_BUTTON_IDS),
        minViewsLabels: collectElementsBySelector(root, MIN_VIEWS_LABEL_SELECTORS),
        maxViewsLabels: collectElementsBySelector(root, MAX_VIEWS_LABEL_SELECTORS),
        decreaseMinViewsButtons: collectElementsById(root, DECREASE_MIN_VIEWS_BUTTON_IDS),
        increaseMinViewsButtons: collectElementsById(root, INCREASE_MIN_VIEWS_BUTTON_IDS),
        decreaseMaxViewsButtons: collectElementsById(root, DECREASE_MAX_VIEWS_BUTTON_IDS),
        increaseMaxViewsButtons: collectElementsById(root, INCREASE_MAX_VIEWS_BUTTON_IDS),
        videoSpeedLabel: root.querySelector<HTMLElement>('label[for="videoPlaybackSpeed"]'),
        videoSpeedInput: root.getElementById("videoPlaybackSpeed"),
        decreaseVideoSpeedButton: root.getElementById("videoPlaybackSpeedDecrease"),
        increaseVideoSpeedButton: root.getElementById("videoPlaybackSpeedIncrease"),
        blurStrengthInputs: collectElementsById(root, [
            "homeBlurThumbnailsStrength",
            "searchBlurThumbnailsStrength",
            "videoBlurThumbnailsStrength",
        ]),
        transcriptLabel: root.getElementById("transcriptLabel"),
        copyTranscriptButton: root.getElementById("copyTranscriptBtn"),
        downloadTranscriptButton: root.getElementById("downloadTranscriptBtn"),
        transcriptSettingsButton: root.getElementById("transcriptSettingsBtn"),
        transcriptUiElements: [...root.querySelectorAll<HTMLElement>("[data-i18n-transcript-ui]")],
        settingsTransferLabel: root.getElementById("settingsTransferLabel"),
        exportSettingsButton: root.getElementById("exportSettingsBtn"),
        importSettingsButton: root.getElementById("importSettingsBtn"),
        exportModalTitle: root.getElementById("exportFilenameTitle"),
        exportConfirmButton: root.getElementById("exportFilenameConfirmBtn"),
        exportCancelButton: root.getElementById("exportFilenameCancelBtn"),
        newBadges: [...root.querySelectorAll<HTMLElement>("[data-badge]")],
        githubLink: root.querySelector<HTMLElement>("a.github"),
        sectionHeadings: collectSectionHeadings(root),
        featureLabels: collectFeatureLabels(root),
    };

    translationTargetsCache.set(root, created);
    return created;
};

const applyHeaderTranslations = (
    targets: PopupTranslationTargets,
    locale: LocaleCode,
    dictionary: PopupTranslations,
): void => {
    if (targets.languageCode) {
        targets.languageCode.textContent = getLocaleOption(locale).badge;
    }

    if (targets.languageButton) {
        targets.languageButton.setAttribute("aria-label", dictionary.ui.languageButtonLabel);
        targets.languageButton.setAttribute("title", dictionary.ui.languageButtonLabel);
    }

    if (targets.languageMenu) {
        for (const option of targets.languageMenu.children) {
            const optionLocale = option.getAttribute("data-locale");
            if (optionLocale !== null) {
                option.setAttribute("aria-selected", String(optionLocale === locale));
            }
        }
    }
};

const applyThemeTranslations = (
    targets: PopupTranslationTargets,
    dictionary: PopupTranslations,
): void => {
    if (targets.themeLabel) {
        targets.themeLabel.textContent = dictionary.ui.theme;
    }

    let selectedKey: ThemeOptionKey | null = null;
    for (const { key, element } of targets.themeOptions) {
        element.textContent = dictionary.ui.themeOptions[key];
        if (element.getAttribute("aria-selected") === "true") {
            selectedKey = key;
        }
    }

    if (targets.themeValue && selectedKey) {
        targets.themeValue.textContent = dictionary.ui.themeOptions[selectedKey];
    }
};

const applyModeTranslations = (
    targets: PopupTranslationTargets,
    dictionary: PopupTranslations,
): void => {
    if (targets.configurationModeLabel) {
        targets.configurationModeLabel.textContent = dictionary.ui.configurationMode;
    }

    let selectedKey: ConfigurationModeOptionKey | null = null;
    for (const { key, element } of targets.configurationModeOptions) {
        element.textContent = dictionary.ui.modeOptions[key];
        if (element.getAttribute("aria-selected") === "true") {
            selectedKey = key;
        }
    }

    if (targets.configurationModeValue && selectedKey) {
        targets.configurationModeValue.textContent = dictionary.ui.modeOptions[selectedKey];
    }

    if (targets.manageModesButton) {
        targets.manageModesButton.setAttribute("aria-label", dictionary.ui.manageModesLabel);
        targets.manageModesButton.setAttribute("title", dictionary.ui.manageModesLabel);
    }

    for (const element of targets.modeUiElements) {
        const key = element.getAttribute("data-i18n-mode-ui");
        if (!key || !(key in dictionary.ui)) {
            continue;
        }
        const value = dictionary.ui[key as keyof PopupTranslations["ui"]];
        if (typeof value !== "string") {
            continue;
        }
        if (element.tagName === "INPUT") {
            element.setAttribute("placeholder", value);
        } else if (element.hasAttribute("data-i18n-mode-aria")) {
            element.setAttribute("aria-label", value);
            element.setAttribute("title", value);
        } else {
            element.textContent = value;
        }
    }
};

const applyControlsTranslations = (
    targets: PopupTranslationTargets,
    dictionary: PopupTranslations,
): void => {
    if (targets.reloadLabel) {
        targets.reloadLabel.textContent = dictionary.ui.reloadOnChange;
    }

    targets.reloadTooltipIcon?.setAttribute("data-tip", dictionary.ui.reloadTooltip);

    if (targets.autoUpdateLabel) {
        targets.autoUpdateLabel.textContent = dictionary.ui.autoUpdate;
    }

    targets.autoUpdateTooltipIcon?.setAttribute("data-tip", dictionary.ui.autoUpdateTooltip);

    for (const label of targets.maxVideosLabels) {
        label.textContent = dictionary.ui.maxVideos;
    }

    for (const input of targets.maxVideosInputs) {
        input.setAttribute("placeholder", dictionary.ui.maxVideosOffPlaceholder);
    }

    for (const button of targets.decreaseMaxVideosButtons) {
        button.setAttribute("aria-label", dictionary.ui.decreaseMaxVideos);
    }

    for (const button of targets.increaseMaxVideosButtons) {
        button.setAttribute("aria-label", dictionary.ui.increaseMaxVideos);
    }

    for (const label of targets.minMinutesLabels) {
        label.textContent = dictionary.ui.minMinutes;
    }

    for (const label of targets.maxMinutesLabels) {
        label.textContent = dictionary.ui.maxMinutes;
    }

    for (const button of targets.decreaseMinMinutesButtons) {
        button.setAttribute("aria-label", dictionary.ui.decreaseMinMinutes);
    }

    for (const button of targets.increaseMinMinutesButtons) {
        button.setAttribute("aria-label", dictionary.ui.increaseMinMinutes);
    }

    for (const button of targets.decreaseMaxMinutesButtons) {
        button.setAttribute("aria-label", dictionary.ui.decreaseMaxMinutes);
    }

    for (const button of targets.increaseMaxMinutesButtons) {
        button.setAttribute("aria-label", dictionary.ui.increaseMaxMinutes);
    }

    for (const label of targets.minViewsLabels) {
        label.textContent = dictionary.ui.minViews;
    }

    for (const label of targets.maxViewsLabels) {
        label.textContent = dictionary.ui.maxViews;
    }

    for (const button of targets.decreaseMinViewsButtons) {
        button.setAttribute("aria-label", dictionary.ui.decreaseMinViews);
    }

    for (const button of targets.increaseMinViewsButtons) {
        button.setAttribute("aria-label", dictionary.ui.increaseMinViews);
    }

    for (const button of targets.decreaseMaxViewsButtons) {
        button.setAttribute("aria-label", dictionary.ui.decreaseMaxViews);
    }

    for (const button of targets.increaseMaxViewsButtons) {
        button.setAttribute("aria-label", dictionary.ui.increaseMaxViews);
    }

    if (targets.videoSpeedLabel) {
        targets.videoSpeedLabel.textContent = dictionary.ui.videoSpeed;
    }

    if (targets.videoSpeedInput) {
        targets.videoSpeedInput.setAttribute("placeholder", dictionary.ui.maxVideosOffPlaceholder);
    }

    if (targets.decreaseVideoSpeedButton) {
        targets.decreaseVideoSpeedButton.setAttribute(
            "aria-label",
            dictionary.ui.decreaseVideoSpeed,
        );
    }

    if (targets.increaseVideoSpeedButton) {
        targets.increaseVideoSpeedButton.setAttribute(
            "aria-label",
            dictionary.ui.increaseVideoSpeed,
        );
    }

    for (const input of targets.blurStrengthInputs) {
        input.setAttribute("aria-label", dictionary.ui.blurStrengthLabel);
    }

    if (targets.transcriptLabel) {
        targets.transcriptLabel.textContent = dictionary.ui.transcriptLabel;
    }

    if (targets.copyTranscriptButton) {
        targets.copyTranscriptButton.setAttribute("aria-label", dictionary.ui.copyTranscript);
        targets.copyTranscriptButton.setAttribute("title", dictionary.ui.copyTranscript);
    }

    if (targets.downloadTranscriptButton) {
        targets.downloadTranscriptButton.setAttribute(
            "aria-label",
            dictionary.ui.downloadTranscript,
        );
        targets.downloadTranscriptButton.setAttribute("title", dictionary.ui.downloadTranscript);
    }

    if (targets.transcriptSettingsButton) {
        targets.transcriptSettingsButton.setAttribute(
            "aria-label",
            dictionary.ui.transcriptSettingsLabel,
        );
        targets.transcriptSettingsButton.setAttribute(
            "title",
            dictionary.ui.transcriptSettingsLabel,
        );
    }

    for (const element of targets.transcriptUiElements) {
        const key = element.getAttribute("data-i18n-transcript-ui");
        if (!key || !(key in dictionary.ui)) {
            continue;
        }
        const value = dictionary.ui[key as keyof PopupTranslations["ui"]];
        if (typeof value !== "string") {
            continue;
        }
        if (element.tagName === "INPUT") {
            if (element.id === "transcriptPreviewInput") {
                const input = element as HTMLInputElement;
                if (input.dataset.userEdited !== "true") {
                    input.value = value;
                }
            } else {
                element.setAttribute("placeholder", value);
            }
        } else if (element.hasAttribute("data-i18n-transcript-aria")) {
            element.setAttribute("aria-label", value);
            element.setAttribute("title", value);
        } else {
            element.textContent = value;
        }
    }

    if (targets.settingsTransferLabel) {
        targets.settingsTransferLabel.textContent = dictionary.ui.settingsTransfer;
    }

    if (targets.exportSettingsButton) {
        targets.exportSettingsButton.textContent = dictionary.ui.exportSettings;
    }

    if (targets.importSettingsButton) {
        targets.importSettingsButton.textContent = dictionary.ui.importSettings;
    }

    if (targets.exportModalTitle) {
        targets.exportModalTitle.textContent = dictionary.ui.exportModalTitle;
    }

    if (targets.exportConfirmButton) {
        targets.exportConfirmButton.textContent = dictionary.ui.exportConfirm;
    }

    if (targets.exportCancelButton) {
        targets.exportCancelButton.textContent = dictionary.ui.exportCancel;
    }

    for (const badge of targets.newBadges) {
        badge.setAttribute("data-badge", dictionary.ui.newBadge);
    }

    if (targets.githubLink) {
        targets.githubLink.setAttribute("aria-label", dictionary.ui.githubRepo);
        targets.githubLink.setAttribute("title", dictionary.ui.githubRepo);
    }
};

const applySectionsAndFeaturesTranslations = (
    targets: PopupTranslationTargets,
    dictionary: PopupTranslations,
): void => {
    for (const { key, element } of targets.sectionHeadings) {
        element.textContent = dictionary.sections[key];
    }

    for (const { key, element } of targets.featureLabels) {
        element.textContent = dictionary.features[key];
    }
};

export const applyTranslations = (root: Document, locale: LocaleCode): void => {
    const dictionary = TRANSLATIONS[locale];
    const targets = getTranslationTargets(root);
    root.documentElement.lang = locale;

    applyHeaderTranslations(targets, locale, dictionary);
    applyThemeTranslations(targets, dictionary);
    applyModeTranslations(targets, dictionary);
    applyControlsTranslations(targets, dictionary);
    applySectionsAndFeaturesTranslations(targets, dictionary);
};
