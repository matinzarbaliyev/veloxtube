import { createChannelTabHider } from "./channelTabHider"

export const initChannelHomeTabHider = createChannelTabHider({
    tabTitles: ["Home", "Главная", "Ana Sayfa", "Anasayfa", "Startseite", "Übersicht", "Accueil"],
    legacyHrefs: ["/featured"],
})
