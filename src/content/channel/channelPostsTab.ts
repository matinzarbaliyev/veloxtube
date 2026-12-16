import { createChannelTabHider } from "./channelTabHider"

export const initChannelPostsTabHider = createChannelTabHider({
    tabTitles: [
        "Posts",
        "Community",
        "Записи",
        "Сообщество",
        "Публикации",
        "Gönderiler",
        "Topluluk",
        "Beiträge",
        "Publications",
        "Communauté",
    ],
    legacyHrefs: ["/posts", "/community"],
})
