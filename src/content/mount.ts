import { initHomeShorts } from "./home/homeShorts"
import { initHomeMixes } from "./home/homeMixes"
import { initHomeVideoMetadata } from "./home/homeVideoMetadata"
import { initHomeProfilePictures } from "./home/homeProfilePictures"
import { initYoutubeFeaturedHider } from "./home/youtubeFeatured"
import { initHomeFeedHider } from "./home/homeReccommended"
import { initSubcriptionsButtonHider } from "./home/homeSubcriptionsButton"
import { initHomeYoutubePlayablesHider } from "./home/homeYoutubePlayables"
import { initHomeTopicBarHider } from "./home/homeTopicBar"
import { initSearchShortsHider } from "./search/searchShorts"
import { initSearchTopicBarHider } from "./search/searchTopicBar"
import { initSearchChannelsHider } from "./search/searchChannels"
import { initSearchAIGeneratedSummariesHider } from "./search/searchAIGeneratedSummaryOfVideo"
import { initSidebarShorts } from "./sidebar/sidebarShorts"
import { initSidebarFooter } from "./sidebar/sidebarFooter"
import { initMoreFromYouTube } from "./sidebar/moreFromYouTube"
import { initExploreMenu } from "./sidebar/exploreMenu"
import { initSubcriptionsMenuHider } from "./sidebar/sidebarSubscriptons"
import { initTopLogo } from "./masthead/topLogo"
import { initNotificationBell } from "./masthead/notificationBell"
import { initMicButton } from "./masthead/micButton"
import { initVideoJoinButtonHider } from "./video/videoJoinButton"
import { initVideoThanksButton } from "./video/showSupport"
import { initVideoShareButtonHider } from "./video/videoShareButton"
import { initRelatedVideosHider } from "./video/videoRelatedVideos"
import { initVideoCommentsHider } from "./video/videoComments"
import { initvideoDescriptionHider } from "./video/videoDescription"
import { initLiveChatHider } from "./video/videoLiveChat"
import { initVideoMoreActionsHiders } from "./video/videoMoreActions"
import { initChannelJoinButton } from "./channel/joinButton"
import { initChannelWallpaperHider } from "./channel/channelWallpaper"
import { initChannelFeaturedContentHider } from "./channel/channelFeaturedContent"
import { initChannelShortsHider } from "./channel/channelShorts"
import { initInFeedAds } from "./feeds/inFeedAds"

const DEFAULTS = Object.freeze({
    inFeedAdsEnabled: false,
    moreFromYouTubeEnabled: false,
    exploreMenuEnabled: false,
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
    sidebarSubscriptionsMenuEnabled: false,
    topLogoEnabled: false,
    notificationBellEnabled: false,
    micButtonEnabled: false,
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
    channelShortsEnabled: false,
} as const satisfies Record<string, boolean>)

type FlagKey = keyof typeof DEFAULTS
type Flags = Record<FlagKey, boolean>

const KEYS = Object.keys(DEFAULTS) as FlagKey[]

const FEATURES: Record<FlagKey, (enabled: boolean) => void> = {
    inFeedAdsEnabled: initInFeedAds,
    moreFromYouTubeEnabled: initMoreFromYouTube,
    exploreMenuEnabled: initExploreMenu,
    homeShortsEnabled: initHomeShorts,
    homeVideoMetadataEnabled: initHomeVideoMetadata,
    homeProfilePicturesEnabled: initHomeProfilePictures,
    homeMixesEnabled: initHomeMixes,
    homeYoutubeFeaturedEnabled: initYoutubeFeaturedHider,
    homeHomeFeedEnabled: initHomeFeedHider,
    homeSubscriptionsButtonEnabled: initSubcriptionsButtonHider,
    homeYoutubePlayablesEnabled: initHomeYoutubePlayablesHider,
    homeTopicBarEnabled: initHomeTopicBarHider,
    searchShortsEnabled: initSearchShortsHider,
    searchTopicBarEnabled: initSearchTopicBarHider,
    searchChannelsEnabled: initSearchChannelsHider,
    searchAIGeneratedSummariesEnabled: initSearchAIGeneratedSummariesHider,
    sidebarShortsEnabled: initSidebarShorts,
    sidebarFooterEnabled: initSidebarFooter,
    sidebarSubscriptionsMenuEnabled: initSubcriptionsMenuHider,
    topLogoEnabled: initTopLogo,
    notificationBellEnabled: initNotificationBell,
    micButtonEnabled: initMicButton,
    videoJoinButtonEnabled: initVideoJoinButtonHider,
    videoThanksButtonEnabled: initVideoThanksButton,
    videoShareButtonEnabled: initVideoShareButtonHider,
    videoShowRelatedVideosEnabled: initRelatedVideosHider,
    videoShowCommentsEnabled: initVideoCommentsHider,
    videoShowDescriptionEnabled: initvideoDescriptionHider,
    videoShowLiveChatEnabled: initLiveChatHider,
    videoMoreActionsEnabled: initVideoMoreActionsHiders,
    channelJoinButtonEnabled: initChannelJoinButton,
    channelWallpaperEnabled: initChannelWallpaperHider,
    channelFeaturedContentEnabled: initChannelFeaturedContentHider,
    channelShortsEnabled: initChannelShortsHider,
}

let flags: Flags = { ...DEFAULTS }
let applied: Flags | null = null
let scheduled = false
let active = false
let teardown: (() => void) | null = null

const runFeature = (key: FlagKey): void => {
    try {
        FEATURES[key](flags[key])
    } catch (error) {
        console.error(`VeloxTube: feature failed: ${key}`, error)
    }
}

const apply = (): void => {
    scheduled = false
    if (!active) return

    for (const key of KEYS) {
        if (applied === null || applied[key] !== flags[key]) {
            runFeature(key)
        }
    }

    applied = flags
}

const schedule = (): void => {
    if (scheduled || !active) return
    scheduled = true
    queueMicrotask(apply)
}

const onStorageChanged: Parameters<typeof browser.storage.onChanged.addListener>[0] = (
    changes,
    area,
) => {
    if (area !== "local") return

    let dirty = false
    for (const key of KEYS) {
        const change = changes[key]
        if (!change) continue

        const next = (change.newValue as boolean | undefined) ?? DEFAULTS[key]
        if (next !== flags[key]) {
            flags = { ...flags, [key]: next }
            dirty = true
        }
    }

    if (dirty) schedule()
}

const mount = (): (() => void) => {
    if (teardown) return teardown

    active = true
    browser.storage.onChanged.addListener(onStorageChanged)

    browser.storage.local
        .get(KEYS)
        .then((stored) => {
            if (!active) return
            flags = { ...DEFAULTS, ...(stored as Partial<Flags>) }
            applied = null
            schedule()
        })
        .catch((error) => {
            console.error("VeloxTube: failed to read storage", error)
            if (!active) return
            applied = null
            schedule()
        })

    teardown = (): void => {
        browser.storage.onChanged.removeListener(onStorageChanged)
        flags = { ...DEFAULTS }
        applied = null
        apply()
        active = false
        teardown = null
    }

    return teardown
}

export default mount
