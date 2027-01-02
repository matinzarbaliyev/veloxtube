import { initHomeShorts } from "./home/homeShorts";
import { initHomeMixes } from "./home/homeMixes";
import { initHomeVideoMetadata } from "./home/homeVideoMetadata";
import { initHomeProfilePictures } from "./home/homeProfilePictures";
import { initYoutubeFeaturedHider } from "./home/youtubeFeatured";
import { initHomeFeedHider } from "./home/homeReccommended";
import { initSubcriptionsButtonHider } from "./home/homeSubcriptionsButton";
import { initHomeYoutubePlayablesHider } from "./home/homeYoutubePlayables";
import { initHomeTopicBarHider } from "./home/homeTopicBar";
import { initHomeGrayscaleThumbnails } from "./home/homeGrayscaleThumbnails";
import {
    DEFAULT_HOME_BLUR_THUMBNAILS_STRENGTH,
    HOME_BLUR_THUMBNAILS_STRENGTH_KEY,
    initHomeBlurThumbnails,
    normalizeHomeBlurStrength,
} from "./home/homeBlurThumbnails";
import {
    DEFAULT_HOME_VIDEO_LIMIT,
    HOME_VIDEO_LIMIT_KEY,
    initHomeVideoLimit,
    normalizeHomeVideoLimit,
} from "./home/homeVideoLimit";
import {
    DEFAULT_HOME_MIN_DURATION,
    DEFAULT_HOME_VIDEO_DURATION,
    HOME_MAX_DURATION_KEY,
    HOME_MIN_DURATION_KEY,
    initHomeVideoDuration,
    normalizeHomeVideoDuration,
} from "./home/homeVideoDuration";
import {
    HOME_MAX_VIEWS_KEY,
    HOME_MIN_VIEWS_KEY,
    HOME_SORT_BY_VIEWS_KEY,
    initHomeViewCount,
} from "./home/homeViewCount";
import { DEFAULT_VIEW_COUNT, parseViewCountInput } from "./shared/viewCount";
import { initSearchShortsHider } from "./search/searchShorts";
import { initSearchTopicBarHider } from "./search/searchTopicBar";
import { initSearchChannelsHider } from "./search/searchChannels";
import { initSearchAIGeneratedSummariesHider } from "./search/searchAIGeneratedSummaryOfVideo";
import { initSearchGrayscaleThumbnails } from "./search/searchGrayscaleThumbnails";
import {
    DEFAULT_SEARCH_BLUR_THUMBNAILS_STRENGTH,
    SEARCH_BLUR_THUMBNAILS_STRENGTH_KEY,
    initSearchBlurThumbnails,
    normalizeSearchBlurStrength,
} from "./search/searchBlurThumbnails";
import {
    DEFAULT_SEARCH_MIN_DURATION,
    DEFAULT_SEARCH_VIDEO_DURATION,
    SEARCH_MAX_DURATION_KEY,
    SEARCH_MIN_DURATION_KEY,
    initSearchVideoDuration,
    normalizeSearchVideoDuration,
} from "./search/searchVideoDuration";
import {
    SEARCH_MAX_VIEWS_KEY,
    SEARCH_MIN_VIEWS_KEY,
    SEARCH_SORT_BY_VIEWS_KEY,
    initSearchViewCount,
} from "./search/searchViewCount";
import { initSidebarShorts } from "./sidebar/sidebarShorts";
import { initSidebarFooter } from "./sidebar/sidebarFooter";
import { initSidebarMore } from "./sidebar/sidebarMore";
import { initSubcriptionsMenuHider } from "./sidebar/sidebarSubscriptons";
import { initTopLogo } from "./masthead/topLogo";
import { initNotificationBell } from "./masthead/notificationBell";
import { initMicButton } from "./masthead/micButton";
import { initVideoJoinButtonHider } from "./video/videoJoinButton";
import { initVideoThanksButton } from "./video/showSupport";
import { initVideoShareButtonHider } from "./video/videoShareButton";
import { initRelatedVideosHider } from "./video/videoRelatedVideos";
import { initVideoTopicBarHider } from "./video/videoTopicBar";
import { initVideoMixes } from "./video/videoMixes";
import { initVideoMetadata } from "./video/videoMetadata";
import { initVideoCommentsHider } from "./video/videoComments";
import { initvideoDescriptionHider } from "./video/videoDescription";
import { initLiveChatHider } from "./video/videoLiveChat";
import { initVideoMoreActionsHiders } from "./video/videoMoreActions";
import { initVideoGrayscaleThumbnails } from "./video/videoGrayscaleThumbnails";
import {
    DEFAULT_VIDEO_BLUR_THUMBNAILS_STRENGTH,
    VIDEO_BLUR_THUMBNAILS_STRENGTH_KEY,
    initVideoBlurThumbnails,
    normalizeVideoBlurStrength,
} from "./video/videoBlurThumbnails";
import {
    DEFAULT_VIDEO_RELATED_LIMIT,
    VIDEO_RELATED_LIMIT_KEY,
    initVideoRelatedLimit,
    normalizeVideoRelatedLimit,
} from "./video/videoRelatedLimit";
import { initChannelJoinButton } from "./channel/joinButton";
import { initChannelWallpaperHider } from "./channel/channelWallpaper";
import { initChannelInfoHider } from "./channel/channelInfo";
import { initChannelHomeTabHider } from "./channel/channelHomeTab";
import { initChannelVideosTabHider } from "./channel/channelVideosTab";
import { initChannelShortsTabHider } from "./channel/channelShortsTab";
import { initChannelPlaylistsTabHider } from "./channel/channelPlaylistsTab";
import { initChannelPostsTabHider } from "./channel/channelPostsTab";
import { initChannelFeaturedContentHider } from "./channel/channelFeaturedContent";
import { initChannelShortsHider } from "./channel/channelShorts";
import { initInFeedAds } from "./feeds/inFeedAds";
import {
    DEFAULT_VIDEO_PLAYBACK_SPEED,
    VIDEO_PLAYBACK_SPEED_KEY,
    initVideoPlaybackSpeed,
    normalizeVideoPlaybackSpeed,
} from "./extra/videoPlaybackSpeed";
import {
    EXTRACT_VIDEO_TRANSCRIPT_MESSAGE,
    extractCurrentVideoTranscript,
} from "./extra/videoTranscript";

const DEFAULTS = Object.freeze({
    inFeedAdsEnabled: false,
    sidebarMoreEnabled: false,
    homeShortsEnabled: false,
    homeVideoMetadataEnabled: false,
    homeProfilePicturesEnabled: false,
    homeMixesEnabled: false,
    homeYoutubeFeaturedEnabled: false,
    homeHomeFeedEnabled: false,
    homeSubscriptionsButtonEnabled: false,
    homeYoutubePlayablesEnabled: false,
    homeTopicBarEnabled: false,
    homeGrayscaleThumbnailsEnabled: false,
    homeBlurThumbnailsEnabled: false,
    searchShortsEnabled: false,
    searchTopicBarEnabled: false,
    searchChannelsEnabled: false,
    searchAIGeneratedSummariesEnabled: false,
    searchGrayscaleThumbnailsEnabled: false,
    searchBlurThumbnailsEnabled: false,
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
} as const satisfies Record<string, boolean>);

type FlagKey = keyof typeof DEFAULTS;
type Flags = Record<FlagKey, boolean>;

const KEYS = Object.keys(DEFAULTS) as FlagKey[];

const FEATURES: Record<FlagKey, (enabled: boolean) => void> = {
    inFeedAdsEnabled: initInFeedAds,
    sidebarMoreEnabled: initSidebarMore,
    homeShortsEnabled: initHomeShorts,
    homeVideoMetadataEnabled: initHomeVideoMetadata,
    homeProfilePicturesEnabled: initHomeProfilePictures,
    homeMixesEnabled: initHomeMixes,
    homeYoutubeFeaturedEnabled: initYoutubeFeaturedHider,
    homeHomeFeedEnabled: initHomeFeedHider,
    homeSubscriptionsButtonEnabled: initSubcriptionsButtonHider,
    homeYoutubePlayablesEnabled: initHomeYoutubePlayablesHider,
    homeTopicBarEnabled: initHomeTopicBarHider,
    homeGrayscaleThumbnailsEnabled: initHomeGrayscaleThumbnails,
    homeBlurThumbnailsEnabled: (enabled) =>
        initHomeBlurThumbnails(enabled, homeBlurThumbnailsStrength),
    searchShortsEnabled: initSearchShortsHider,
    searchTopicBarEnabled: initSearchTopicBarHider,
    searchChannelsEnabled: initSearchChannelsHider,
    searchAIGeneratedSummariesEnabled: initSearchAIGeneratedSummariesHider,
    searchGrayscaleThumbnailsEnabled: initSearchGrayscaleThumbnails,
    searchBlurThumbnailsEnabled: (enabled) =>
        initSearchBlurThumbnails(enabled, searchBlurThumbnailsStrength),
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
    videoTopicBarEnabled: initVideoTopicBarHider,
    videoMixesEnabled: initVideoMixes,
    videoMetadataEnabled: initVideoMetadata,
    videoGrayscaleThumbnailsEnabled: initVideoGrayscaleThumbnails,
    videoBlurThumbnailsEnabled: (enabled) =>
        initVideoBlurThumbnails(enabled, videoBlurThumbnailsStrength),
    videoShowCommentsEnabled: initVideoCommentsHider,
    videoShowDescriptionEnabled: initvideoDescriptionHider,
    videoShowLiveChatEnabled: initLiveChatHider,
    videoMoreActionsEnabled: initVideoMoreActionsHiders,
    channelJoinButtonEnabled: initChannelJoinButton,
    channelWallpaperEnabled: initChannelWallpaperHider,
    channelInfoEnabled: initChannelInfoHider,
    channelHomeTabEnabled: initChannelHomeTabHider,
    channelVideosTabEnabled: initChannelVideosTabHider,
    channelShortsTabEnabled: initChannelShortsTabHider,
    channelPlaylistsTabEnabled: initChannelPlaylistsTabHider,
    channelPostsTabEnabled: initChannelPostsTabHider,
    channelFeaturedContentEnabled: initChannelFeaturedContentHider,
    channelShortsEnabled: initChannelShortsHider,
};

const HOME_FILTER_KEYS: readonly FlagKey[] = [
    "homeMixesEnabled",
    "homeShortsEnabled",
    "inFeedAdsEnabled",
];

const VIDEO_RELATED_FILTER_KEYS: readonly FlagKey[] = [
    "videoMixesEnabled",
    "inFeedAdsEnabled",
    "videoShowRelatedVideosEnabled",
];

let flags: Flags = { ...DEFAULTS };
let applied: Flags | null = null;
let homeBlurThumbnailsStrength: number = DEFAULT_HOME_BLUR_THUMBNAILS_STRENGTH;
let appliedHomeBlurStrength: number | null = null;
let searchBlurThumbnailsStrength: number = DEFAULT_SEARCH_BLUR_THUMBNAILS_STRENGTH;
let appliedSearchBlurStrength: number | null = null;
let videoBlurThumbnailsStrength: number = DEFAULT_VIDEO_BLUR_THUMBNAILS_STRENGTH;
let appliedVideoBlurStrength: number | null = null;
let homeVideoLimit: number = DEFAULT_HOME_VIDEO_LIMIT;
let appliedHomeVideoLimit: number | null = null;
let homeMinDuration: number = DEFAULT_HOME_MIN_DURATION;
let homeMaxDuration: number = DEFAULT_HOME_VIDEO_DURATION;
let appliedHomeMinDuration: number | null = null;
let appliedHomeMaxDuration: number | null = null;
let homeMinViews: number = DEFAULT_VIEW_COUNT;
let homeMaxViews: number = DEFAULT_VIEW_COUNT;
let homeSortByViewsEnabled = false;
let appliedHomeMinViews: number | null = null;
let appliedHomeMaxViews: number | null = null;
let appliedHomeSortByViews: boolean | null = null;
let searchMinDuration: number = DEFAULT_SEARCH_MIN_DURATION;
let searchMaxDuration: number = DEFAULT_SEARCH_VIDEO_DURATION;
let appliedSearchMinDuration: number | null = null;
let appliedSearchMaxDuration: number | null = null;
let searchMinViews: number = DEFAULT_VIEW_COUNT;
let searchMaxViews: number = DEFAULT_VIEW_COUNT;
let searchSortByViewsEnabled = false;
let appliedSearchMinViews: number | null = null;
let appliedSearchMaxViews: number | null = null;
let appliedSearchSortByViews: boolean | null = null;
let videoRelatedLimit: number = DEFAULT_VIDEO_RELATED_LIMIT;
let appliedVideoRelatedLimit: number | null = null;
let videoPlaybackSpeed: number = DEFAULT_VIDEO_PLAYBACK_SPEED;
let appliedVideoPlaybackSpeed: number | null = null;
let scheduled = false;
let active = false;
let teardown: (() => void) | null = null;

const runFeature = (key: FlagKey): void => {
    try {
        FEATURES[key](flags[key]);
    } catch (error) {
        console.error(`VeloxTube: feature failed: ${key}`, error);
    }
};

const runHomeVideoLimit = (): void => {
    try {
        initHomeVideoLimit(homeVideoLimit);
    } catch (error) {
        console.error(`VeloxTube: feature failed: ${HOME_VIDEO_LIMIT_KEY}`, error);
    }
};

const runHomeVideoDuration = (): void => {
    try {
        initHomeVideoDuration(homeMinDuration, homeMaxDuration);
    } catch (error) {
        console.error(
            `VeloxTube: feature failed: ${HOME_MIN_DURATION_KEY}/${HOME_MAX_DURATION_KEY}`,
            error,
        );
    }
};

const runHomeViewCount = (): void => {
    try {
        initHomeViewCount(homeMinViews, homeMaxViews, homeSortByViewsEnabled);
    } catch (error) {
        console.error(
            `VeloxTube: feature failed: ${HOME_MIN_VIEWS_KEY}/${HOME_MAX_VIEWS_KEY}/${HOME_SORT_BY_VIEWS_KEY}`,
            error,
        );
    }
};

const runSearchVideoDuration = (): void => {
    try {
        initSearchVideoDuration(searchMinDuration, searchMaxDuration);
    } catch (error) {
        console.error(
            `VeloxTube: feature failed: ${SEARCH_MIN_DURATION_KEY}/${SEARCH_MAX_DURATION_KEY}`,
            error,
        );
    }
};

const runSearchViewCount = (): void => {
    try {
        initSearchViewCount(searchMinViews, searchMaxViews, searchSortByViewsEnabled);
    } catch (error) {
        console.error(
            `VeloxTube: feature failed: ${SEARCH_MIN_VIEWS_KEY}/${SEARCH_MAX_VIEWS_KEY}/${SEARCH_SORT_BY_VIEWS_KEY}`,
            error,
        );
    }
};

const runVideoRelatedLimit = (): void => {
    try {
        initVideoRelatedLimit(videoRelatedLimit);
    } catch (error) {
        console.error(`VeloxTube: feature failed: ${VIDEO_RELATED_LIMIT_KEY}`, error);
    }
};

const runVideoPlaybackSpeed = (): void => {
    try {
        initVideoPlaybackSpeed(videoPlaybackSpeed);
    } catch (error) {
        console.error(`VeloxTube: feature failed: ${VIDEO_PLAYBACK_SPEED_KEY}`, error);
    }
};

const hydrateFlags = (stored: Record<string, unknown>): Flags => {
    const nextFlags: Flags = { ...DEFAULTS };
    for (const key of KEYS) {
        const value = stored[key];
        if (typeof value === "boolean") {
            nextFlags[key] = value;
        }
    }
    return nextFlags;
};

const apply = (): void => {
    scheduled = false;
    if (!active) return;

    const currentApplied = applied;
    const homeFilterChanged =
        currentApplied !== null &&
        HOME_FILTER_KEYS.some((key) => currentApplied[key] !== flags[key]);
    const videoRelatedFilterChanged =
        currentApplied !== null &&
        VIDEO_RELATED_FILTER_KEYS.some((key) => currentApplied[key] !== flags[key]);

    for (const key of KEYS) {
        if (currentApplied === null || currentApplied[key] !== flags[key]) {
            runFeature(key);
        }
    }

    if (appliedHomeBlurStrength !== homeBlurThumbnailsStrength) {
        initHomeBlurThumbnails(flags.homeBlurThumbnailsEnabled, homeBlurThumbnailsStrength);
        appliedHomeBlurStrength = homeBlurThumbnailsStrength;
    }

    if (appliedSearchBlurStrength !== searchBlurThumbnailsStrength) {
        initSearchBlurThumbnails(flags.searchBlurThumbnailsEnabled, searchBlurThumbnailsStrength);
        appliedSearchBlurStrength = searchBlurThumbnailsStrength;
    }

    if (appliedVideoBlurStrength !== videoBlurThumbnailsStrength) {
        initVideoBlurThumbnails(flags.videoBlurThumbnailsEnabled, videoBlurThumbnailsStrength);
        appliedVideoBlurStrength = videoBlurThumbnailsStrength;
    }

    applied = flags;

    const homeDurationChanged =
        appliedHomeMinDuration !== null &&
        appliedHomeMaxDuration !== null &&
        (appliedHomeMinDuration !== homeMinDuration || appliedHomeMaxDuration !== homeMaxDuration);

    if (
        appliedHomeMinDuration === null ||
        appliedHomeMaxDuration === null ||
        appliedHomeMinDuration !== homeMinDuration ||
        appliedHomeMaxDuration !== homeMaxDuration
    ) {
        runHomeVideoDuration();
        appliedHomeMinDuration = homeMinDuration;
        appliedHomeMaxDuration = homeMaxDuration;
    }

    const homeViewsFilterChanged =
        appliedHomeMinViews !== null &&
        appliedHomeMaxViews !== null &&
        (appliedHomeMinViews !== homeMinViews || appliedHomeMaxViews !== homeMaxViews);

    if (
        appliedHomeMinViews === null ||
        appliedHomeMaxViews === null ||
        appliedHomeSortByViews === null ||
        appliedHomeMinViews !== homeMinViews ||
        appliedHomeMaxViews !== homeMaxViews ||
        appliedHomeSortByViews !== homeSortByViewsEnabled
    ) {
        runHomeViewCount();
        appliedHomeMinViews = homeMinViews;
        appliedHomeMaxViews = homeMaxViews;
        appliedHomeSortByViews = homeSortByViewsEnabled;
    }

    if (
        appliedSearchMinDuration === null ||
        appliedSearchMaxDuration === null ||
        appliedSearchMinDuration !== searchMinDuration ||
        appliedSearchMaxDuration !== searchMaxDuration
    ) {
        runSearchVideoDuration();
        appliedSearchMinDuration = searchMinDuration;
        appliedSearchMaxDuration = searchMaxDuration;
    }

    if (
        appliedSearchMinViews === null ||
        appliedSearchMaxViews === null ||
        appliedSearchSortByViews === null ||
        appliedSearchMinViews !== searchMinViews ||
        appliedSearchMaxViews !== searchMaxViews ||
        appliedSearchSortByViews !== searchSortByViewsEnabled
    ) {
        runSearchViewCount();
        appliedSearchMinViews = searchMinViews;
        appliedSearchMaxViews = searchMaxViews;
        appliedSearchSortByViews = searchSortByViewsEnabled;
    }

    if (
        appliedHomeVideoLimit === null ||
        appliedHomeVideoLimit !== homeVideoLimit ||
        (homeVideoLimit > 0 && (homeFilterChanged || homeDurationChanged || homeViewsFilterChanged))
    ) {
        runHomeVideoLimit();
        appliedHomeVideoLimit = homeVideoLimit;
    }

    if (
        appliedVideoRelatedLimit === null ||
        appliedVideoRelatedLimit !== videoRelatedLimit ||
        (videoRelatedLimit > 0 && videoRelatedFilterChanged)
    ) {
        runVideoRelatedLimit();
        appliedVideoRelatedLimit = videoRelatedLimit;
    }

    if (appliedVideoPlaybackSpeed === null || appliedVideoPlaybackSpeed !== videoPlaybackSpeed) {
        runVideoPlaybackSpeed();
        appliedVideoPlaybackSpeed = videoPlaybackSpeed;
    }
};

const schedule = (): void => {
    if (scheduled || !active) return;
    scheduled = true;
    queueMicrotask(apply);
};

const onStorageChanged: Parameters<typeof browser.storage.onChanged.addListener>[0] = (
    changes,
    area,
) => {
    if (area !== "local") return;

    let dirty = false;
    for (const key of KEYS) {
        const change = changes[key];
        if (!change) continue;

        const next = typeof change.newValue === "boolean" ? change.newValue : DEFAULTS[key];
        if (next !== flags[key]) {
            flags = { ...flags, [key]: next };
            dirty = true;
        }
    }

    const blurStrengthChange = changes[HOME_BLUR_THUMBNAILS_STRENGTH_KEY];
    if (blurStrengthChange) {
        const nextStrength = normalizeHomeBlurStrength(blurStrengthChange.newValue);
        if (nextStrength !== homeBlurThumbnailsStrength) {
            homeBlurThumbnailsStrength = nextStrength;
            dirty = true;
        }
    }

    const searchBlurStrengthChange = changes[SEARCH_BLUR_THUMBNAILS_STRENGTH_KEY];
    if (searchBlurStrengthChange) {
        const nextStrength = normalizeSearchBlurStrength(searchBlurStrengthChange.newValue);
        if (nextStrength !== searchBlurThumbnailsStrength) {
            searchBlurThumbnailsStrength = nextStrength;
            dirty = true;
        }
    }

    const videoBlurStrengthChange = changes[VIDEO_BLUR_THUMBNAILS_STRENGTH_KEY];
    if (videoBlurStrengthChange) {
        const nextStrength = normalizeVideoBlurStrength(videoBlurStrengthChange.newValue);
        if (nextStrength !== videoBlurThumbnailsStrength) {
            videoBlurThumbnailsStrength = nextStrength;
            dirty = true;
        }
    }

    const limitChange = changes[HOME_VIDEO_LIMIT_KEY];
    if (limitChange) {
        const nextLimit = normalizeHomeVideoLimit(limitChange.newValue);
        if (nextLimit !== homeVideoLimit) {
            homeVideoLimit = nextLimit;
            dirty = true;
        }
    }

    const minDurationChange = changes[HOME_MIN_DURATION_KEY];
    if (minDurationChange) {
        const nextMinDuration = normalizeHomeVideoDuration(
            minDurationChange.newValue ?? DEFAULT_HOME_MIN_DURATION,
        );
        if (nextMinDuration !== homeMinDuration) {
            homeMinDuration = nextMinDuration;
            dirty = true;
        }
    }

    const maxDurationChange = changes[HOME_MAX_DURATION_KEY];
    if (maxDurationChange) {
        const nextMaxDuration = normalizeHomeVideoDuration(maxDurationChange.newValue);
        if (nextMaxDuration !== homeMaxDuration) {
            homeMaxDuration = nextMaxDuration;
            dirty = true;
        }
    }

    const searchMinDurationChange = changes[SEARCH_MIN_DURATION_KEY];
    if (searchMinDurationChange) {
        const nextSearchMinDuration = normalizeSearchVideoDuration(
            searchMinDurationChange.newValue ?? DEFAULT_SEARCH_MIN_DURATION,
        );
        if (nextSearchMinDuration !== searchMinDuration) {
            searchMinDuration = nextSearchMinDuration;
            dirty = true;
        }
    }

    const searchMaxDurationChange = changes[SEARCH_MAX_DURATION_KEY];
    if (searchMaxDurationChange) {
        const nextSearchMaxDuration = normalizeSearchVideoDuration(
            searchMaxDurationChange.newValue,
        );
        if (nextSearchMaxDuration !== searchMaxDuration) {
            searchMaxDuration = nextSearchMaxDuration;
            dirty = true;
        }
    }

    const homeMinViewsChange = changes[HOME_MIN_VIEWS_KEY];
    if (homeMinViewsChange) {
        const nextHomeMinViews = parseViewCountInput(homeMinViewsChange.newValue);
        if (nextHomeMinViews !== homeMinViews) {
            homeMinViews = nextHomeMinViews;
            dirty = true;
        }
    }

    const homeMaxViewsChange = changes[HOME_MAX_VIEWS_KEY];
    if (homeMaxViewsChange) {
        const nextHomeMaxViews = parseViewCountInput(homeMaxViewsChange.newValue);
        if (nextHomeMaxViews !== homeMaxViews) {
            homeMaxViews = nextHomeMaxViews;
            dirty = true;
        }
    }

    const homeSortByViewsChange = changes[HOME_SORT_BY_VIEWS_KEY];
    if (homeSortByViewsChange) {
        const nextHomeSortByViews =
            typeof homeSortByViewsChange.newValue === "boolean"
                ? homeSortByViewsChange.newValue
                : false;
        if (nextHomeSortByViews !== homeSortByViewsEnabled) {
            homeSortByViewsEnabled = nextHomeSortByViews;
            dirty = true;
        }
    }

    const searchMinViewsChange = changes[SEARCH_MIN_VIEWS_KEY];
    if (searchMinViewsChange) {
        const nextSearchMinViews = parseViewCountInput(searchMinViewsChange.newValue);
        if (nextSearchMinViews !== searchMinViews) {
            searchMinViews = nextSearchMinViews;
            dirty = true;
        }
    }

    const searchMaxViewsChange = changes[SEARCH_MAX_VIEWS_KEY];
    if (searchMaxViewsChange) {
        const nextSearchMaxViews = parseViewCountInput(searchMaxViewsChange.newValue);
        if (nextSearchMaxViews !== searchMaxViews) {
            searchMaxViews = nextSearchMaxViews;
            dirty = true;
        }
    }

    const searchSortByViewsChange = changes[SEARCH_SORT_BY_VIEWS_KEY];
    if (searchSortByViewsChange) {
        const nextSearchSortByViews =
            typeof searchSortByViewsChange.newValue === "boolean"
                ? searchSortByViewsChange.newValue
                : false;
        if (nextSearchSortByViews !== searchSortByViewsEnabled) {
            searchSortByViewsEnabled = nextSearchSortByViews;
            dirty = true;
        }
    }

    const relatedLimitChange = changes[VIDEO_RELATED_LIMIT_KEY];
    if (relatedLimitChange) {
        const nextRelatedLimit = normalizeVideoRelatedLimit(relatedLimitChange.newValue);
        if (nextRelatedLimit !== videoRelatedLimit) {
            videoRelatedLimit = nextRelatedLimit;
            dirty = true;
        }
    }

    const speedChange = changes[VIDEO_PLAYBACK_SPEED_KEY];
    if (speedChange) {
        const nextSpeed = normalizeVideoPlaybackSpeed(speedChange.newValue);
        if (nextSpeed !== videoPlaybackSpeed) {
            videoPlaybackSpeed = nextSpeed;
            dirty = true;
        }
    }

    if (dirty) schedule();
};

const onRuntimeMessage: Parameters<typeof browser.runtime.onMessage.addListener>[0] = (
    message: unknown,
) => {
    if (
        typeof message === "object" &&
        message !== null &&
        (message as { type?: unknown }).type === EXTRACT_VIDEO_TRANSCRIPT_MESSAGE
    ) {
        const includeTimestamps = Boolean(
            (message as { includeTimestamps?: unknown }).includeTimestamps,
        );
        return extractCurrentVideoTranscript({ includeTimestamps });
    }
    return undefined;
};

const mount = (): (() => void) => {
    if (teardown) return teardown;

    active = true;
    browser.storage.onChanged.addListener(onStorageChanged);
    browser.runtime.onMessage.addListener(onRuntimeMessage);

    browser.storage.local
        .get([
            ...KEYS,
            HOME_BLUR_THUMBNAILS_STRENGTH_KEY,
            SEARCH_BLUR_THUMBNAILS_STRENGTH_KEY,
            VIDEO_BLUR_THUMBNAILS_STRENGTH_KEY,
            HOME_VIDEO_LIMIT_KEY,
            HOME_MIN_DURATION_KEY,
            HOME_MAX_DURATION_KEY,
            HOME_MIN_VIEWS_KEY,
            HOME_MAX_VIEWS_KEY,
            HOME_SORT_BY_VIEWS_KEY,
            SEARCH_MIN_DURATION_KEY,
            SEARCH_MAX_DURATION_KEY,
            SEARCH_MIN_VIEWS_KEY,
            SEARCH_MAX_VIEWS_KEY,
            SEARCH_SORT_BY_VIEWS_KEY,
            VIDEO_RELATED_LIMIT_KEY,
            VIDEO_PLAYBACK_SPEED_KEY,
        ])
        .then((stored) => {
            if (!active) return;
            flags = hydrateFlags(stored);
            homeBlurThumbnailsStrength = normalizeHomeBlurStrength(
                stored[HOME_BLUR_THUMBNAILS_STRENGTH_KEY],
            );
            searchBlurThumbnailsStrength = normalizeSearchBlurStrength(
                stored[SEARCH_BLUR_THUMBNAILS_STRENGTH_KEY],
            );
            videoBlurThumbnailsStrength = normalizeVideoBlurStrength(
                stored[VIDEO_BLUR_THUMBNAILS_STRENGTH_KEY],
            );
            homeVideoLimit = normalizeHomeVideoLimit(stored[HOME_VIDEO_LIMIT_KEY]);
            homeMinDuration = normalizeHomeVideoDuration(
                stored[HOME_MIN_DURATION_KEY] ?? DEFAULT_HOME_MIN_DURATION,
            );
            homeMaxDuration = normalizeHomeVideoDuration(stored[HOME_MAX_DURATION_KEY]);
            homeMinViews = parseViewCountInput(stored[HOME_MIN_VIEWS_KEY]);
            homeMaxViews = parseViewCountInput(stored[HOME_MAX_VIEWS_KEY]);
            homeSortByViewsEnabled =
                typeof stored[HOME_SORT_BY_VIEWS_KEY] === "boolean"
                    ? stored[HOME_SORT_BY_VIEWS_KEY]
                    : false;
            searchMinDuration = normalizeSearchVideoDuration(
                stored[SEARCH_MIN_DURATION_KEY] ?? DEFAULT_SEARCH_MIN_DURATION,
            );
            searchMaxDuration = normalizeSearchVideoDuration(stored[SEARCH_MAX_DURATION_KEY]);
            searchMinViews = parseViewCountInput(stored[SEARCH_MIN_VIEWS_KEY]);
            searchMaxViews = parseViewCountInput(stored[SEARCH_MAX_VIEWS_KEY]);
            searchSortByViewsEnabled =
                typeof stored[SEARCH_SORT_BY_VIEWS_KEY] === "boolean"
                    ? stored[SEARCH_SORT_BY_VIEWS_KEY]
                    : false;
            videoRelatedLimit = normalizeVideoRelatedLimit(stored[VIDEO_RELATED_LIMIT_KEY]);
            videoPlaybackSpeed = normalizeVideoPlaybackSpeed(stored[VIDEO_PLAYBACK_SPEED_KEY]);
            applied = null;
            appliedHomeBlurStrength = null;
            appliedSearchBlurStrength = null;
            appliedVideoBlurStrength = null;
            appliedHomeVideoLimit = null;
            appliedHomeMinDuration = null;
            appliedHomeMaxDuration = null;
            appliedHomeMinViews = null;
            appliedHomeMaxViews = null;
            appliedHomeSortByViews = null;
            appliedSearchMinDuration = null;
            appliedSearchMaxDuration = null;
            appliedSearchMinViews = null;
            appliedSearchMaxViews = null;
            appliedSearchSortByViews = null;
            appliedVideoRelatedLimit = null;
            appliedVideoPlaybackSpeed = null;
            schedule();
        })
        .catch((error) => {
            console.error("VeloxTube: failed to read storage", error);
            if (!active) return;
            applied = null;
            appliedHomeBlurStrength = null;
            appliedSearchBlurStrength = null;
            appliedVideoBlurStrength = null;
            appliedHomeVideoLimit = null;
            appliedHomeMinDuration = null;
            appliedHomeMaxDuration = null;
            appliedHomeMinViews = null;
            appliedHomeMaxViews = null;
            appliedHomeSortByViews = null;
            appliedSearchMinDuration = null;
            appliedSearchMaxDuration = null;
            appliedSearchMinViews = null;
            appliedSearchMaxViews = null;
            appliedSearchSortByViews = null;
            appliedVideoRelatedLimit = null;
            appliedVideoPlaybackSpeed = null;
            schedule();
        });

    teardown = (): void => {
        browser.storage.onChanged.removeListener(onStorageChanged);
        browser.runtime.onMessage.removeListener(onRuntimeMessage);
        flags = { ...DEFAULTS };
        homeBlurThumbnailsStrength = DEFAULT_HOME_BLUR_THUMBNAILS_STRENGTH;
        searchBlurThumbnailsStrength = DEFAULT_SEARCH_BLUR_THUMBNAILS_STRENGTH;
        videoBlurThumbnailsStrength = DEFAULT_VIDEO_BLUR_THUMBNAILS_STRENGTH;
        homeVideoLimit = DEFAULT_HOME_VIDEO_LIMIT;
        homeMinDuration = DEFAULT_HOME_VIDEO_DURATION;
        homeMaxDuration = DEFAULT_HOME_VIDEO_DURATION;
        homeMinViews = DEFAULT_VIEW_COUNT;
        homeMaxViews = DEFAULT_VIEW_COUNT;
        homeSortByViewsEnabled = false;
        searchMinDuration = DEFAULT_SEARCH_VIDEO_DURATION;
        searchMaxDuration = DEFAULT_SEARCH_VIDEO_DURATION;
        searchMinViews = DEFAULT_VIEW_COUNT;
        searchMaxViews = DEFAULT_VIEW_COUNT;
        searchSortByViewsEnabled = false;
        videoRelatedLimit = DEFAULT_VIDEO_RELATED_LIMIT;
        videoPlaybackSpeed = DEFAULT_VIDEO_PLAYBACK_SPEED;
        applied = null;
        appliedHomeBlurStrength = null;
        appliedSearchBlurStrength = null;
        appliedVideoBlurStrength = null;
        appliedHomeVideoLimit = null;
        appliedHomeMinDuration = null;
        appliedHomeMaxDuration = null;
        appliedHomeMinViews = null;
        appliedHomeMaxViews = null;
        appliedHomeSortByViews = null;
        appliedSearchMinDuration = null;
        appliedSearchMaxDuration = null;
        appliedSearchMinViews = null;
        appliedSearchMaxViews = null;
        appliedSearchSortByViews = null;
        appliedVideoRelatedLimit = null;
        appliedVideoPlaybackSpeed = null;
        apply();
        active = false;
        teardown = null;
    };

    return teardown;
};

export default mount;
