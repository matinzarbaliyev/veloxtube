import { createStyleHider } from "../shared/styleHider"

const NOTIFICATION_BELL_CSS = `
    ytd-masthead #buttons :is(ytd-notification-topbar-button-renderer, #notification-button) {
        display: none !important;
    }
`

export const initNotificationBell = createStyleHider(NOTIFICATION_BELL_CSS)
