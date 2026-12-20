import { AUTO_UPDATE_DEFAULT, AUTO_UPDATE_KEY } from "../shared/autoUpdateKeys";

export { AUTO_UPDATE_DEFAULT, AUTO_UPDATE_KEY };

export const UPDATE_ALARM = "veloxtube-update-check";
export const UPDATE_PERIOD_MINUTES = 60;
const INITIAL_DELAY_MINUTES = 1;

export interface AutoUpdateStorage {
    local: {
        get(keys?: string | string[] | Record<string, unknown> | null): Promise<Record<string, unknown>>;
    };
}

export interface AutoUpdateAlarms {
    create(
        name: string,
        alarmInfo: { periodInMinutes?: number; delayInMinutes?: number },
    ): Promise<void> | void;
    clear(name?: string): Promise<boolean> | void;
}

export interface AutoUpdateRuntime {
    reload(): void;
    requestUpdateCheck?: () => unknown;
}

export interface AutoUpdaterApi {
    storage: AutoUpdateStorage;
    alarms: AutoUpdateAlarms;
    runtime: AutoUpdateRuntime;
}

export interface AutoUpdater {
    init(): Promise<void>;
    onAlarm(alarm: { name?: string }): Promise<void>;
    onUpdateAvailable(details?: unknown): Promise<void>;
    onStorageChanged(changes: Record<string, unknown>, areaName: string): Promise<void>;
}

export function isAutoUpdateEnabled(stored: Record<string, unknown>): boolean {
    const value = stored[AUTO_UPDATE_KEY];
    return typeof value === "boolean" ? value : AUTO_UPDATE_DEFAULT;
}

async function readAutoUpdateEnabled(storage: AutoUpdateStorage): Promise<boolean> {
    const stored = await storage.local.get(AUTO_UPDATE_KEY);
    return isAutoUpdateEnabled(stored);
}

export function createAutoUpdater(api: AutoUpdaterApi): AutoUpdater {
    async function init(): Promise<void> {
        if (await readAutoUpdateEnabled(api.storage)) {
            await api.alarms.create(UPDATE_ALARM, {
                periodInMinutes: UPDATE_PERIOD_MINUTES,
                delayInMinutes: INITIAL_DELAY_MINUTES,
            });
            return;
        }

        await api.alarms.clear(UPDATE_ALARM);
    }

    async function onAlarm(alarm: { name?: string }): Promise<void> {
        if (alarm.name !== UPDATE_ALARM) {
            return;
        }

        if (!(await readAutoUpdateEnabled(api.storage))) {
            return;
        }

        const requestUpdateCheck = api.runtime.requestUpdateCheck;
        if (typeof requestUpdateCheck !== "function") {
            return;
        }

        try {
            await requestUpdateCheck.call(api.runtime);
        } catch {
            return;
        }
    }

    async function onUpdateAvailable(_details?: unknown): Promise<void> {
        if (await readAutoUpdateEnabled(api.storage)) {
            api.runtime.reload();
        }
    }

    async function onStorageChanged(changes: Record<string, unknown>, areaName: string): Promise<void> {
        if (areaName !== "local" || !(AUTO_UPDATE_KEY in changes)) {
            return;
        }

        await init();
    }

    return {
        init,
        onAlarm,
        onUpdateAvailable,
        onStorageChanged,
    };
}
