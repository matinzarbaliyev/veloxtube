import { createChannelTabHider } from "./channelTabHider"

export const initChannelVideosTabHider = createChannelTabHider({
    tabTitles: ["Videos", "Видео", "Videolar", "Vidéos"],
    legacyHrefs: ["/videos"],
})
