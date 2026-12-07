const ROOT = "ytd-watch-flexy"
const EMPTY_RELATED_LAYOUT =
    `${ROOT} #columns:has(#secondary #related):not(:has(#chat-container))` +
    ":not(:has(ytd-playlist-panel-renderer))"
const HIDING_CSS = `
    ${ROOT} #related {
        display: none !important;
    }

    ${EMPTY_RELATED_LAYOUT} {
        grid-template-columns: minmax(0, 1fr) !important;
    }

    ${EMPTY_RELATED_LAYOUT} #secondary {
        display: none !important;
    }

    ${EMPTY_RELATED_LAYOUT} #primary {
        flex: 1 1 100% !important;
        width: 100% !important;
        max-width: none !important;
        min-width: 0 !important;
    }
`

let styleElement: HTMLStyleElement | null = null

export const initRelatedVideosHider = (enabled: boolean): void => {
    if (!enabled) {
        styleElement?.remove()
        styleElement = null
        return
    }

    if (styleElement?.isConnected) {
        return
    }

    const root = document.head ?? document.documentElement
    if (!root) {
        throw new Error("VeloxTube: cannot hide related videos before the document root exists")
    }

    styleElement = document.createElement("style")
    styleElement.textContent = HIDING_CSS
    root.append(styleElement)
}
