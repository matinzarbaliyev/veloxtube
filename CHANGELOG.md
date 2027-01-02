# Changelog

## 11 November 2026

- **Sidebar Footer Removal** — Hides the footer text (copyright, About, Press, and other unnecessary links). Toggle control.
- **Top Header Logo Removal** — Removes the logo from the header everywhere. Toggle control.

## 12 November 2026

- **Topic Bar Removal** — Completely removes the Topic Bar (also known as Filter Chips / Feed Chips) from both the video feed and the home feed. Toggle control.
- **"More from YouTube" Section Removal** — Completely removes the "More from YouTube" section (also known as the Guide Supplemental Section).
- **In-Feed Ad Removal** — Completely removes in-feed ads (also known as Sponsored Feed Cards / Promoted Videos), since a user may not be running an ad-blocker.
- **"Explore" Section Removal** — Completely removes the "Explore" section (also known as the Guide Explore Section).

## 13 November 2026

- **Mic Button Removal** — Completely removes the mic button near the search area.
- **Notification Bell Removal** — Completely removes the notification bell.
- **"Join" Button Removal** — Completely removes the "Join" button from channel and video pages.

## 14 November 2026

- **"Show Thanks" Button Removal** — Completely removes the "Show Thanks" button from the video page.
- **"Share" Button Removal** — Completely removes the "Share" button from the video page.

## 16 November 2026

- **Related Videos Removal** — Hides related videos on the video page.
- **Comments under Video** — Hides comments under the video on the video page.
- **Description under Video** — Hides description under the video on the video page.

## 17 November 2026
- **Youtube Featured Removal** — Hides Youtube Featured in the home page.
- **Home Feed Removal** — Hides home feed (recommended videos) in the home page.
- **Live Chat Removal** — Hides live chat of video on the video page.
- **Dark/light theme switch** - now users can decide the theme of popup.

During that day, exntension is finally being approved!!!

## 18 November 2026
- **Sibedar: Subscriptions Panel Removal** —  Hides Subscription Panel from sidebar. 
- **Home: Subscriptions Button Removal** —  Hides Subscription Panel from sidebar.

- **BUGS/FIXES:**
    - Removal of related videos from video page works again.
    - Removal of description panel from video page works again.
    - Removal of Join button from video page works again.
    - Removal of Description Panel from video page works again.
    - Removal of Video Share Button from video page works again.
    - Removal of Live Chat from video page works again.

## 19 November 2026
- Removal of Youtube Playables Panel from home page.
- Removal of More Actions button from video page.
- Removal of Shorts from search page.
- Removal of Topic Bar from search page.
- Removal of Topic Bar from home page.
- Removal of Channel Wallpaper from channel page.



- **BUGS/FIXES:**
    - Minor bug fixes. Everything works without any erros.

## 20 November 2026
- Removal of Featured Content from channel page.
- Removal of Shorts from channel page.


## 23 November 2026
- **Theme Dropdown** — Replaces the light-theme toggle with a System/Light/Dark dropdown. Now extension can understand which theme to use by default.
    - Suggestion was made by **Marick Suryanka**

- **Reload On Change Toggle** — New switch controls whether feature changes reload the open YouTube tab; off applies changes live through `storage.onChanged`. Theme changes and the reload toggle itself never reload the tab. The reload switch has a hover/focus "i" tooltip explaining both modes. Features using `.remove()` cannot restore nodes live; they return on the next YouTube navigation.
    - Suggestion was made by **Akbar Tangirov** & **Marick Suryanka**

- **No need for tab reload** - now script can remember which node as "deleted" and thus being able to retrieve it. For details, check `shared` folder, file `removalRegistry.ts`. In short, the script replaces DOM elements with **comment** placeholders by feature key so they can be restored in place later, or clears the registry without restoring remaining elements.
    - Suggestion was made by **Marick Suryanka**
 

## 24 November 2026
- **Removal of Channels from Search Feed**. Now users can hide channels appearing from the search feed this making search much easier and less distractive.

- **Removal of AI Video Summaries**. Now users can hide AI Video Summaries of the video from search feed.

## 25 November 2026
- **Chrome and Chromium Support** — VeloxTube now ships a dedicated Chrome MV3 build through extension.js, with the same feature toggles and removal registry as the Firefox build.
- **Version 0.10.0** — Documentation, manifest, and package metadata now cover both Firefox and Chromium builds.

## 7 December 2026
- **Migration to tailwindcss** - instead of using vanilla HTML/CSS/JS, switched to tailwindCSS coz anyways I am planning to create much better UI.
- **Hide Mixes from Home Feed** - pretty self-explanatory
- **Hide Video Info** - now users can remove video info (videos from the home page!)
- **Video Player is being cut from the right because of related videos removal** — SOLVED
    - Bug was found by **Akbar Tangirov**

## 8 December 2026
- **refactor:** replaced MutationObserver DOM node removal with shared CSS style injection across all YouTube feature modules to reduce code size

## 9 December 2026
- **Hide Profile Pictures from Home Feed** — Hides channel and collaboration profile pictures on Home feed video cards (aligning video titles flush with thumbnails) while leaving Search, Related Videos, Subscriptions, Channel pages, Sidebar, and Masthead untouched - they will be implemented later

## 12 December 2026
- **Max Videos on Home Feed** — Lets users cap the maximum number of watchable videos shown on the Home feed using a manual number input or `−` / `+` buttons in the popup (`Off` by default), hiding excess cards and stopping infinite-scroll pagination once the limit is reached so doomscrolling hits a clean wall.

## 13 December 2026
- **Popup Localization (English & Russian)** — Automatically detects browser UI language on first open, translates every section heading, feature toggle, theme option, stepper control, and tooltip live in place, and saves the chosen language locally without reloading open YouTube tabs.

## 15 December 2026
- **Max Videos on Video Page** — Lets users cap the maximum number of watchable recommendations shown in the Related Videos feed using a manual number input or `−` / `+` buttons in the popup (`Off` by default), ignoring Shorts, ads, and hidden Mixes while hiding excess cards and stopping infinite-scroll pagination once the limit is reached.
- **Hide Topic Bar on Video Page** — Hides the filter chip bar at the top of the Related Videos feed and collapses its empty top spacing so the first recommendation aligns cleanly with the video player.
- **Hide Mixes on Video Page** — Hides auto-generated YouTube Mix and Radio cards from the Related Videos feed without affecting regular video recommendations or user playlists.
- **Hide Video Details on Video Page** — Hides secondary metadata on Related Videos cards (channel names, view counts, upload timestamps, avatars, and badges like `New`, `4K`, `LIVE`, and `CC`), leaving only thumbnails with duration overlays and video titles visible.

## 16 December 2026
- **Extra Section & Video Speed Control** — Adds a new **Extra** section at the top of the popup with a **Video Speed** stepper (`0.1`–`16`, `Off` by default), supporting `0.1x` `−` / `+` steps as well as unrounded manual decimal entry (such as `1.25`) across all 5 popup locales (`EN`, `RU`, `TR`, `DE`, `FR`). Enforces playback rate directly on HTML5 `<video>` elements while leaving YouTube's built-in gear-menu settings untouched and skipping ad streams.
- **Hide Channel Info** — Hides the channel header handle, subscriber count, video count, bio/description preview (`...more`), and external attribution links while preserving the channel avatar, title, verification badge, Subscribe button, and all shelf video metadata.
- **Hide Home Tab on Channel Page** — Independently hides the **Home** navigation tab across all 5 supported locales (`EN`, `RU`, `TR`, `DE`, `FR`) and legacy layouts, and hides the active Home feed when selected without affecting other tabs.
- **Hide Videos Tab on Channel Page** — Independently hides the **Videos** navigation tab across all 5 supported locales and hides its active feed when selected while keeping video shelves on the channel Home tab untouched.
- **Hide Shorts Tab on Channel Page** — Independently hides the **Shorts** navigation tab (`Shorts` / `Courts`) and hides its active feed when selected, separate from the channel-feed Shorts shelf and sidebar Shorts toggles.
- **Hide Playlists Tab on Channel Page** — Independently hides the **Playlists** navigation tab across all 5 supported locales and hides its active feed when selected.
- **Hide Posts Tab on Channel Page** — Independently hides the **Posts** / **Community** navigation tab across all 5 supported locales.

## 18 December 2026
- **Export & Import Settings** — Now Users can share their settings with each other.

## 19 December 2026
- **Auto-update** — Adds an **Auto-update** toggle in the popup across all 5 supported locales (`EN`, `RU`, `TR`, `DE`, `FR`) and a background engine using `alarms` to check for and apply store updates automatically.

## 20 December 2026
- **Home Feed Video Duration Filter (`Min Minutes` & `Max Minutes`)** — Lets users filter Home feed videos by duration using `Min Minutes` (`12` by default, user-adjustable down to `Off`) and `Max Minutes` (`Off` by default, always at least 1 minute above `Min Minutes` when both are active) 

## 21 December 2026
- **Search Feed Video Duration Filter (`Min Minutes` & `Max Minutes`)** — Lets users filter video feed videos by duration using `Min Minutes` (`12` by default, user-adjustable down to `Off`) and `Max Minutes` (`Off` by default, always at least 1 minute above `Min Minutes` when both are active) 

## 22 December 2026
- **Grayscale Thumbnails (Home Feed & Search Results)** — Adds independent **Grayscale Thumbnails** toggles (marked `NEW`) to both **Home Feed** and **Search Results**. Turns video and playlist thumbnails—including animated hover previews—pure black and white.

## 24 December 2026
- **Video Transcript Extractor (`Copy` & `Download`)** — Adds a **Transcript** row to the **Extra** section of the popup with a `.txt` / `.md` format selector, **Copy**, and **Download** buttons across all 5 supported locales (`EN`, `RU`, `TR`, `DE`, `FR`). Extracts timestamp-free transcripts from open YouTube transcript panels or background `captionTracks` (`json3` / XML) payloads without altering spoken text.

## 25 December 2026
- **Blur Thumbnails (Home Feed)** — Adds a **Blur Thumbnails** toggle (marked `NEW`) with a configurable pixel strength input (`1`–`50`, default `8`) to **Home Feed**.

## 26 December 2026
- **Blur Thumbnails (Search Results) & Grayscale/Blur Thumbnails (Video Page)** — Adds a **Blur Thumbnails** toggle with configurable pixel strength (`1`–`50`, default `8`) to **Search Results** and independent **Grayscale Thumbnails** and **Blur Thumbnails** toggles to **Video Page** (scoped strictly to `#related` without affecting the main video player).

## 28 December 2026
- **Configuration Modes (`Default`, `Normal`, `Study`, `Custom`)** — Adds a **Mode** dropdown at the top of the **Extra** section. For now, it is pretty static.

## 31 December 2026
- **Mode Manager & Editor Enhancements** — Adds mode drift detection with quick **Update** / **Save as New Mode** actions, mode card summaries, `Modified` badges, **Use** / **Duplicate** / custom reordering controls, searchable and collapsible Mode Editor sections with **Active only** filtering, numeric `−` / `+` steppers, **Use Current**, and **Saved**ю 

## 1 January 2027
- **Transcript Settings** — Now users can configure how they want to see the transcript.

## 2 January 2027
- **Home Feed & Search Results View-Count Filter & Sort by Views** — Adds **Sort by Views**, **Min Views**, and **Max Views** controls (supporting shorthand like `1.5K`, `1M` and localized YouTube view-count text) to both **Home Feed** and **Search Results**, along with Mode preset/export/import support.

## Status
- Sidebar related scripts: ✅
- Video page related scripts: ✅
- Home page related scripts: ✅
- Masthead related scripts: ✅
- Search related scripts: ✅

## Suggestions
- Shorts can appear on video page.
- Removal of LIVE videos from home page