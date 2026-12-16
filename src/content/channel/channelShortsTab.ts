import { createChannelTabHider } from "./channelTabHider"

export const initChannelShortsTabHider = createChannelTabHider({
    tabTitles: ["Shorts", "Courts"],
    legacyHrefs: ["/shorts"],
})
