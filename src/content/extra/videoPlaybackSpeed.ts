export const VIDEO_PLAYBACK_SPEED_KEY = "videoPlaybackSpeed" as const
export const DEFAULT_VIDEO_PLAYBACK_SPEED = 0
export const NORMAL_VIDEO_PLAYBACK_SPEED = 1
export const MIN_VIDEO_PLAYBACK_SPEED = 0.1
export const MAX_VIDEO_PLAYBACK_SPEED = 16
export const VIDEO_PLAYBACK_SPEED_STEP = 0.1

const AD_PLAYER_SELECTOR = ".ad-showing, .ad-interrupting"
const MEDIA_EVENTS = [
    "loadedmetadata",
    "loadeddata",
    "canplay",
    "play",
    "playing",
    "ratechange",
] as const
const NAVIGATION_FINISH_EVENT = "yt-navigate-finish"
const RATE_EPSILON = 0.001

let activeSpeed = DEFAULT_VIDEO_PLAYBACK_SPEED
let observer: MutationObserver | null = null
let listeningForMedia = false
let listeningForNavigation = false
let syncScheduled = false
let applyingRate = false

const modifiedVideos = new WeakSet<HTMLVideoElement>()

export const roundVideoSpeed = (value: number): number => Math.round(value * 10) / 10

export const normalizeVideoPlaybackSpeed = (value: unknown): number => {
    const parsed =
        typeof value === "number"
            ? value
            : typeof value === "string" && value.trim() !== ""
              ? Number(value.trim().replace(",", "."))
              : DEFAULT_VIDEO_PLAYBACK_SPEED

    if (!Number.isFinite(parsed) || parsed <= DEFAULT_VIDEO_PLAYBACK_SPEED) {
        return DEFAULT_VIDEO_PLAYBACK_SPEED
    }

    const clamped = Math.min(
        MAX_VIDEO_PLAYBACK_SPEED,
        Math.max(MIN_VIDEO_PLAYBACK_SPEED, roundVideoSpeed(parsed)),
    )

    if (clamped === NORMAL_VIDEO_PLAYBACK_SPEED) {
        return DEFAULT_VIDEO_PLAYBACK_SPEED
    }

    return clamped
}

const isAdVideo = (video: HTMLVideoElement): boolean =>
    typeof video.closest === "function" && video.closest(AD_PLAYER_SELECTOR) !== null

const isVideoElement = (target: EventTarget | null): target is HTMLVideoElement => {
    if (typeof HTMLVideoElement !== "undefined" && target instanceof HTMLVideoElement) {
        return true
    }

    return (
        target !== null &&
        typeof target === "object" &&
        "tagName" in target &&
        (target as { tagName?: unknown }).tagName === "VIDEO"
    )
}

const applyRateToVideo = (video: HTMLVideoElement, targetRate: number, track: boolean): void => {
    if (applyingRate || isAdVideo(video)) {
        return
    }

    if (Math.abs(video.playbackRate - targetRate) <= RATE_EPSILON) {
        return
    }

    applyingRate = true
    try {
        video.playbackRate = targetRate
        if (track) {
            modifiedVideos.add(video)
        }
    } finally {
        applyingRate = false
    }
}

const syncAllVideos = (): void => {
    if (
        applyingRate ||
        activeSpeed <= DEFAULT_VIDEO_PLAYBACK_SPEED ||
        typeof document.querySelectorAll !== "function"
    ) {
        return
    }

    for (const video of document.querySelectorAll("video")) {
        applyRateToVideo(video, activeSpeed, true)
    }
}

const resetConnectedVideos = (): void => {
    if (typeof document.querySelectorAll !== "function") {
        return
    }

    for (const video of document.querySelectorAll("video")) {
        if (modifiedVideos.has(video) || Math.abs(video.playbackRate - NORMAL_VIDEO_PLAYBACK_SPEED) > RATE_EPSILON) {
            applyRateToVideo(video, NORMAL_VIDEO_PLAYBACK_SPEED, false)
        }
    }
}

const runScheduledSync = (): void => {
    syncScheduled = false
    if (activeSpeed <= DEFAULT_VIDEO_PLAYBACK_SPEED) {
        return
    }

    syncAllVideos()
}

const scheduleSync = (): void => {
    if (syncScheduled || applyingRate || activeSpeed <= DEFAULT_VIDEO_PLAYBACK_SPEED) {
        return
    }

    syncScheduled = true
    queueMicrotask(runScheduledSync)
}

const handleMediaEvent = (event: Event): void => {
    if (applyingRate || activeSpeed <= DEFAULT_VIDEO_PLAYBACK_SPEED) {
        return
    }

    if (isVideoElement(event.target)) {
        applyRateToVideo(event.target, activeSpeed, true)
        return
    }

    syncAllVideos()
}

const canListenOnDocument = (): boolean =>
    typeof document !== "undefined" &&
    typeof document.addEventListener === "function" &&
    typeof document.removeEventListener === "function"

const canListenOnWindow = (): boolean =>
    typeof window !== "undefined" &&
    typeof window.addEventListener === "function" &&
    typeof window.removeEventListener === "function"

const startObserving = (): void => {
    if (!listeningForMedia && canListenOnDocument()) {
        for (const eventName of MEDIA_EVENTS) {
            document.addEventListener(eventName, handleMediaEvent, true)
        }
        listeningForMedia = true
    }

    if (!listeningForNavigation && canListenOnWindow()) {
        window.addEventListener(NAVIGATION_FINISH_EVENT, scheduleSync)
        listeningForNavigation = true
    }

    if (!observer && typeof MutationObserver === "function" && document.documentElement) {
        observer = new MutationObserver(() => {
            if (applyingRate || activeSpeed <= DEFAULT_VIDEO_PLAYBACK_SPEED) {
                return
            }
            scheduleSync()
        })
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["class"],
        })
    }
}

const stopObserving = (): void => {
    if (observer) {
        observer.disconnect()
        observer = null
    }

    if (listeningForMedia && canListenOnDocument()) {
        for (const eventName of MEDIA_EVENTS) {
            document.removeEventListener(eventName, handleMediaEvent, true)
        }
        listeningForMedia = false
    }

    if (listeningForNavigation && canListenOnWindow()) {
        window.removeEventListener(NAVIGATION_FINISH_EVENT, scheduleSync)
        listeningForNavigation = false
    }
}

const isIdle = (): boolean =>
    activeSpeed === DEFAULT_VIDEO_PLAYBACK_SPEED &&
    observer === null &&
    !listeningForMedia &&
    !listeningForNavigation

const disableVideoPlaybackSpeed = (): void => {
    if (isIdle()) {
        return
    }

    activeSpeed = DEFAULT_VIDEO_PLAYBACK_SPEED
    syncScheduled = false
    stopObserving()
    resetConnectedVideos()
}

export const initVideoPlaybackSpeed = (speed: number): void => {
    const normalizedSpeed = normalizeVideoPlaybackSpeed(speed)
    if (normalizedSpeed === DEFAULT_VIDEO_PLAYBACK_SPEED) {
        disableVideoPlaybackSpeed()
        return
    }

    activeSpeed = normalizedSpeed
    startObserving()
    syncAllVideos()
}
