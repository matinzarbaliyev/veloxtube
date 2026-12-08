export const createStyleHider = (css: string): ((enabled: boolean) => void) => {
    let styleElement: HTMLStyleElement | null = null

    return (enabled: boolean): void => {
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
            return
        }

        styleElement = document.createElement("style")
        styleElement.textContent = css
        root.append(styleElement)
    }
}
