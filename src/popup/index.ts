document.documentElement.dataset.theme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"

const KEYS = [

    // ===== HOME PAGE ===== //
    "homeShortsEnabled",
    "homeVideoMetadataEnabled",
    "homeProfilePicturesEnabled",
    "homeMixesEnabled",
    "homeYoutubeFeaturedEnabled",
    "homeHomeFeedEnabled",
    "homeSubscriptionsButtonEnabled",
    "homeYoutubePlayablesEnabled",
    "homeTopicBarEnabled",
    // ====================== //


    // ===== SEARCH PAGE ===== //
    "searchShortsEnabled",
    "searchTopicBarEnabled",
    "searchChannelsEnabled",
    "searchAIGeneratedSummariesEnabled",
    // ====================== //


    "sidebarShortsEnabled",
    "sidebarFooterEnabled",
    "topLogoEnabled",
    "notificationBellEnabled",
    "micButtonEnabled",

    // ===== VIDEO PAGE ===== //
    "videoJoinButtonEnabled",
    "videoThanksButtonEnabled",
    "videoShareButtonEnabled",
    "videoShowRelatedVideosEnabled",
    "videoShowCommentsEnabled",
    "videoShowDescriptionEnabled",
    "videoShowLiveChatEnabled",
    "videoMoreActionsEnabled",
    // ====================== //

    "channelJoinButtonEnabled",
    "channelWallpaperEnabled",
    "channelFeaturedContentEnabled",
    "channelShortsEnabled",


    "moreFromYouTubeEnabled",
    "exploreMenuEnabled",
    "sidebarSubscriptionsMenuEnabled",

    "inFeedAdsEnabled",

    // ===== POPUP ===== //
    "reloadOnChangeEnabled",
    // ================= //
] as const

type Key = (typeof KEYS)[number]


const THEME_KEY = "themePreference" as const
const LEGACY_THEME_KEY = "lightThemeEnabled" as const
const THEME_DEFAULT = "system" as const

const HOME_VIDEO_LIMIT_KEY = "homeVideoLimit" as const
const HOME_VIDEO_LIMIT_DEFAULT = 0
const HOME_VIDEO_LIMIT_MAX = 999
const RELOAD_DEBOUNCE_MS = 350
const BLOCKED_LIMIT_KEYS = new Set(["-", "+", "e", "E", ".", ","])

type ThemePreference = "system" | "light" | "dark"

const normalizeHomeVideoLimit = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value)
              : HOME_VIDEO_LIMIT_DEFAULT

    if (!Number.isFinite(parsed)) {
        return HOME_VIDEO_LIMIT_DEFAULT
    }

    const wholeLimit = Math.floor(parsed)
    if (wholeLimit <= HOME_VIDEO_LIMIT_DEFAULT) {
        return HOME_VIDEO_LIMIT_DEFAULT
    }

    return Math.min(HOME_VIDEO_LIMIT_MAX, wholeLimit)
}


const DEFAULTS: Record<Key, boolean> = {

    // =========== HOME PAGE =========== //
    homeShortsEnabled: false,
    homeVideoMetadataEnabled: false,
    homeProfilePicturesEnabled: false,
    homeMixesEnabled: false,
    homeYoutubeFeaturedEnabled: false,
    homeHomeFeedEnabled: false,
    homeSubscriptionsButtonEnabled: false,
    homeYoutubePlayablesEnabled: false,
    homeTopicBarEnabled: false,
    // ================================== //



    // =========== SEARCH PAGE =========== //
    searchShortsEnabled: false,
    searchTopicBarEnabled: false,
    searchChannelsEnabled: false,
    searchAIGeneratedSummariesEnabled: false,
    // ================================== //   


    sidebarShortsEnabled: false,
    sidebarFooterEnabled: false,
    topLogoEnabled: false,
    notificationBellEnabled: false,
    micButtonEnabled: false,

    // Video Page
    videoJoinButtonEnabled: false,
    videoThanksButtonEnabled: false,
    videoShareButtonEnabled: false,
    videoShowRelatedVideosEnabled: false,
    videoShowCommentsEnabled: false,
    videoShowDescriptionEnabled: false,
    videoShowLiveChatEnabled: false,
    videoMoreActionsEnabled: false,

    channelJoinButtonEnabled: false,
    channelWallpaperEnabled: false,
    channelFeaturedContentEnabled: false,


    moreFromYouTubeEnabled: false,
    exploreMenuEnabled: false,
    sidebarSubscriptionsMenuEnabled: false,
    channelShortsEnabled: false,

    inFeedAdsEnabled: false,

    reloadOnChangeEnabled: true,
}

const getInput = (id: string): HTMLInputElement => {
    const input = document.getElementById(id)

    if (!(input instanceof HTMLInputElement)) {
        throw new Error(`Missing popup input: ${id}`)
    }

    return input
}

const getSelect = (id: string): HTMLSelectElement => {
    const select = document.getElementById(id)

    if (!(select instanceof HTMLSelectElement)) {
        throw new Error(`Missing popup select: ${id}`)
    }

    return select
}

const getButton = (id: string): HTMLButtonElement => {
    const button = document.getElementById(id)

    if (!(button instanceof HTMLButtonElement)) {
        throw new Error(`Missing popup button: ${id}`)
    }

    return button
}

const inputs = KEYS.map((key) => [key, getInput(key)] as const)

const themeSelect = getSelect(THEME_KEY)
const homeVideoLimitInput = getInput(HOME_VIDEO_LIMIT_KEY)
const homeVideoLimitDecrease = getButton("homeVideoLimitDecrease")
const homeVideoLimitIncrease = getButton("homeVideoLimitIncrease")
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)")

let reloadOnChange = DEFAULTS.reloadOnChangeEnabled
let currentPreference: ThemePreference = THEME_DEFAULT
let currentHomeVideoLimit = HOME_VIDEO_LIMIT_DEFAULT
let reloadDebounceTimer: number | undefined

const applyTheme = (preference: ThemePreference): void => {
    const isDark = preference === "dark" || (preference === "system" && darkQuery.matches)

    document.documentElement.dataset.theme = isDark ? "dark" : "light"
}

darkQuery.addEventListener("change", () => {
    if (currentPreference === "system") {
        applyTheme(currentPreference)
    }
})


const reloadTabIfEnabled = (): void => {
    if (!reloadOnChange) {
        return
    }

    void browser.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
        if (tab?.id !== undefined && tab.url?.startsWith("https://www.youtube.com")) {
            void browser.tabs.reload(tab.id)
        }
    })
}

void browser.storage.local.get([...KEYS]).then((stored) => {
    for (const [key, input] of inputs) {
        input.checked = (stored[key] as boolean | undefined) ?? DEFAULTS[key]
    }

    reloadOnChange =
        (stored.reloadOnChangeEnabled as boolean | undefined) ?? DEFAULTS.reloadOnChangeEnabled
})

for (const [key, input] of inputs) {
    input.addEventListener("change", () => {
        if (key === "reloadOnChangeEnabled") {
            reloadOnChange = input.checked
        }

        const saved = browser.storage.local.set({ [key]: input.checked })

        if (key !== "reloadOnChangeEnabled" && reloadOnChange) {
            void saved.then(reloadTabIfEnabled)
        }
    })
}

void browser.storage.local.get([THEME_KEY, LEGACY_THEME_KEY]).then((stored) => {
    const saved = stored[THEME_KEY] as ThemePreference | undefined
    const legacy = stored[LEGACY_THEME_KEY]
    let preference: ThemePreference = saved ?? THEME_DEFAULT

    if (saved === undefined) {
        try {
            if (typeof legacy === "boolean") {
                preference = legacy ? "light" : "dark"
                void browser.storage.local.set({ [THEME_KEY]: preference })
                void browser.storage.local.remove(LEGACY_THEME_KEY)
            }
        } catch (error) {
            console.error("VeloxTube: theme migration failed", error)
        }
    }

    currentPreference = preference
    applyTheme(preference)
    themeSelect.value = preference
})

themeSelect.addEventListener("change", () => {
    const preference = themeSelect.value as ThemePreference

    currentPreference = preference
    void browser.storage.local.set({ [THEME_KEY]: preference })
    applyTheme(preference)
})

const renderHomeVideoLimitButtons = (limit: number): void => {
    homeVideoLimitDecrease.disabled = limit <= HOME_VIDEO_LIMIT_DEFAULT
    homeVideoLimitIncrease.disabled = limit >= HOME_VIDEO_LIMIT_MAX
}

const renderHomeVideoLimit = (limit: number): void => {
    homeVideoLimitInput.value = limit > HOME_VIDEO_LIMIT_DEFAULT ? String(limit) : ""
    renderHomeVideoLimitButtons(limit)
}

const scheduleReloadTabIfEnabled = (): void => {
    if (reloadDebounceTimer !== undefined) {
        window.clearTimeout(reloadDebounceTimer)
        reloadDebounceTimer = undefined
    }

    if (!reloadOnChange) {
        return
    }

    reloadDebounceTimer = window.setTimeout(() => {
        reloadDebounceTimer = undefined
        reloadTabIfEnabled()
    }, RELOAD_DEBOUNCE_MS)
}

const persistHomeVideoLimit = (nextLimit: number): void => {
    currentHomeVideoLimit = nextLimit
    renderHomeVideoLimitButtons(nextLimit)
    const saved = browser.storage.local.set({ [HOME_VIDEO_LIMIT_KEY]: nextLimit })

    if (reloadOnChange) {
        void saved.then(scheduleReloadTabIfEnabled)
    }
}

const commitHomeVideoLimit = (nextLimit: number): void => {
    renderHomeVideoLimit(nextLimit)
    persistHomeVideoLimit(nextLimit)
}

renderHomeVideoLimit(currentHomeVideoLimit)

void browser.storage.local.get([HOME_VIDEO_LIMIT_KEY]).then((stored) => {
    currentHomeVideoLimit = normalizeHomeVideoLimit(stored[HOME_VIDEO_LIMIT_KEY])
    renderHomeVideoLimit(currentHomeVideoLimit)
})

homeVideoLimitDecrease.addEventListener("click", () => {
    commitHomeVideoLimit(Math.max(HOME_VIDEO_LIMIT_DEFAULT, currentHomeVideoLimit - 1))
})

homeVideoLimitIncrease.addEventListener("click", () => {
    commitHomeVideoLimit(Math.min(HOME_VIDEO_LIMIT_MAX, currentHomeVideoLimit + 1))
})

homeVideoLimitInput.addEventListener("keydown", (event) => {
    if (BLOCKED_LIMIT_KEYS.has(event.key)) {
        event.preventDefault()
    }
})

homeVideoLimitInput.addEventListener("input", () => {
    const nextLimit = normalizeHomeVideoLimit(homeVideoLimitInput.value)
    persistHomeVideoLimit(nextLimit)
})

homeVideoLimitInput.addEventListener("change", () => {
    renderHomeVideoLimit(currentHomeVideoLimit)
})

homeVideoLimitInput.addEventListener("blur", () => {
    renderHomeVideoLimit(currentHomeVideoLimit)
})
