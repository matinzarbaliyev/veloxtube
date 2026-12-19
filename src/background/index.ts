import { createAutoUpdater } from "./autoUpdate";

const updater = createAutoUpdater({
  storage: browser.storage,
  alarms: browser.alarms,
  runtime: browser.runtime,
});

browser.runtime.onInstalled.addListener(() => void updater.init());
browser.runtime.onStartup.addListener(() => void updater.init());
browser.alarms.onAlarm.addListener((alarm) => void updater.onAlarm(alarm));
browser.runtime.onUpdateAvailable.addListener((details) => void updater.onUpdateAvailable(details));
browser.storage.onChanged.addListener(
  (changes, areaName) => void updater.onStorageChanged(changes, areaName),
);
