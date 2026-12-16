import { createChannelTabHider } from "./channelTabHider"

export const initChannelPlaylistsTabHider = createChannelTabHider({
    tabTitles: ["Playlists", "Плейлисты", "Oynatma listeleri"],
    legacyHrefs: ["/playlists"],
})
