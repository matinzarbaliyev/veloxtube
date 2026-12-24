export const EXTRACT_VIDEO_TRANSCRIPT_MESSAGE = "veloxtube:extract-transcript" as const;

export type TranscriptFormat = "txt" | "md";

export const buildTranscriptFilename = (title: string, format: TranscriptFormat): string => {
    const cleaned = title
        .trim()
        .replace(/[<>:"/\\|?*]/g, "-")
        .replace(/^[.\s]+|[.\s]+$/g, "");
    const base = cleaned.length > 0 ? cleaned : "video";
    return `${base}-transcript.${format}`;
};

export type TranscriptFailureReason = "not-watch-page" | "no-transcript" | "fetch-failed";

export type TranscriptExtractionResult =
    | {
          readonly ok: true;
          readonly text: string;
          readonly title: string;
      }
    | {
          readonly ok: false;
          readonly reason: TranscriptFailureReason;
      };

interface CaptionTrack {
    readonly baseUrl: string;
    readonly languageCode?: string;
    readonly kind?: string;
}

const HTML_ENTITY_PATTERN = /&(?:amp|lt|gt|quot|apos|nbsp|#39|#(\d+)|#x([0-9a-fA-F]+));/gi;
const LEADING_TIMESTAMP_PATTERN =
    /^\s*(?:\[?\d{1,2}:\d{2}(?::\d{2})?\]?\s*[-–—]?\s*|\d+\s+(?:hours|hour(?!s)|minutes|minute(?!s)|seconds|second(?!s))(?:\s*,\s*\d+\s+(?:hours|hour(?!s)|minutes|minute(?!s)|seconds|second(?!s)))*(?=[A-Za-z]|$))/;

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    "#39": "'",
};

const decodeHtmlEntities = (value: string): string =>
    value.replace(
        HTML_ENTITY_PATTERN,
        (match, decimalDigits: string | undefined, hexDigits: string | undefined) => {
            if (decimalDigits !== undefined) {
                const codePoint = Number.parseInt(decimalDigits, 10);
                return Number.isNaN(codePoint) ? match : String.fromCodePoint(codePoint);
            }
            if (hexDigits !== undefined) {
                const codePoint = Number.parseInt(hexDigits, 16);
                return Number.isNaN(codePoint) ? match : String.fromCodePoint(codePoint);
            }
            const key = match.slice(1, -1).toLowerCase();
            return NAMED_ENTITIES[key] ?? match;
        },
    );

export const formatTranscriptSegments = (segments: readonly string[]): string => {
    const cleaned: string[] = [];

    for (const raw of segments) {
        const decoded = decodeHtmlEntities(raw).replace(/\r?\n|\r/g, " ");
        const withoutTimestamp = decoded.replace(LEADING_TIMESTAMP_PATTERN, "").trim();
        if (withoutTimestamp.length > 0) {
            cleaned.push(withoutTimestamp);
        }
    }

    return cleaned.join("\n");
};

const PURE_TIMESTAMP_PATTERN = /^\s*(?:\[?\d{1,2}:\d{2}(?::\d{2})?\]?)\s*$/;
const PURE_SPOKEN_TIMESTAMP_PATTERN =
    /^\s*\d+\s+(?:hours?|minutes?|seconds?)(?:\s*,\s*\d+\s+(?:hours?|minutes?|seconds?))*\s*$/i;

const isTimestampElement = (element: Element): boolean => {
    const className =
        typeof element.className === "string"
            ? element.className
            : (element.getAttribute("class") ?? "");
    const lowerClass = className.toLowerCase();
    return (
        lowerClass.includes("timestamp") ||
        lowerClass.includes("start-offset") ||
        lowerClass.includes("visually-hidden") ||
        lowerClass.includes("sr-only") ||
        lowerClass.includes("offscreen")
    );
};

const collectTextWithoutTimestamps = (element: Element): string => {
    const childNodes = element.childNodes;
    if (!childNodes || childNodes.length === 0) {
        return element.textContent ?? "";
    }

    let result = "";
    for (const node of childNodes) {
        if (node.nodeType === 3) {
            result += node.textContent ?? "";
            continue;
        }
        if (node.nodeType !== 1) {
            continue;
        }
        const child = node as Element;
        if (isTimestampElement(child)) {
            continue;
        }
        const childText = child.textContent ?? "";
        if (PURE_TIMESTAMP_PATTERN.test(childText) || PURE_SPOKEN_TIMESTAMP_PATTERN.test(childText)) {
            continue;
        }
        result += collectTextWithoutTimestamps(child);
    }

    return result;
};

const readViewModelSegmentText = (segment: Element): string => {
    const primaryNode =
        segment.querySelector(".segment-text") ??
        segment.querySelector('[class*="segment-text"]') ??
        segment.querySelector('yt-formatted-string:not([class*="timestamp"])');
    const primaryText = primaryNode?.textContent?.trim() ?? "";
    if (primaryText.length > 0) {
        return primaryText;
    }

    const filteredText = collectTextWithoutTimestamps(segment).trim();
    if (filteredText.length > 0) {
        return filteredText;
    }

    const attributedNodes = segment.querySelectorAll(
        ".yt-core-attributed-string, yt-attributed-string",
    );
    const parts: string[] = [];
    for (const node of attributedNodes) {
        if (isTimestampElement(node)) {
            continue;
        }
        const text = node.textContent ?? "";
        if (
            text.trim().length > 0 &&
            !PURE_TIMESTAMP_PATTERN.test(text) &&
            !PURE_SPOKEN_TIMESTAMP_PATTERN.test(text)
        ) {
            parts.push(text);
        }
    }
    if (parts.length > 0) {
        return parts.join(" ");
    }

    return segment.textContent ?? "";
};

const readLegacySegmentText = (segment: Element): string => {
    const textNode =
        segment.querySelector("yt-formatted-string.segment-text") ??
        segment.querySelector(".segment-text");
    const text = textNode?.textContent?.trim() ?? "";
    if (text.length > 0) {
        return text;
    }
    return segment.textContent ?? "";
};

const collectSegmentsFromContainer = (container: Element): string[] => {
    const segments: string[] = [];

    const viewModelNodes = container.querySelectorAll(
        "transcript-segment-view-model, ytm-transcript-segment-view-model",
    );
    if (viewModelNodes.length > 0) {
        for (const node of viewModelNodes) {
            const text = readViewModelSegmentText(node);
            if (text.trim().length > 0) {
                segments.push(text);
            }
        }
        if (segments.length > 0) {
            return segments;
        }
    }

    const legacyNodes = container.querySelectorAll("ytd-transcript-segment-renderer");
    for (const node of legacyNodes) {
        const text = readLegacySegmentText(node);
        if (text.trim().length > 0) {
            segments.push(text);
        }
    }

    return segments;
};

export const extractTranscriptFromDom = (root: Document | Element = document): string | null => {
    const panels = root.querySelectorAll("ytd-engagement-panel-section-list-renderer");
    let segments: string[] = [];

    for (const panel of panels) {
        if (panel.getAttribute("visibility") === "ENGAGEMENT_PANEL_VISIBILITY_HIDDEN") {
            continue;
        }

        segments = collectSegmentsFromContainer(panel);
        if (segments.length > 0) {
            break;
        }
    }

    if (segments.length === 0 && "querySelectorAll" in root) {
        const rootElement =
            "documentElement" in root ? root.documentElement : root;
        if (rootElement) {
            segments = collectSegmentsFromContainer(rootElement);
        }
    }

    if (segments.length === 0) {
        return null;
    }

    const formatted = formatTranscriptSegments(segments);
    return formatted.length > 0 ? formatted : null;
};

export const parseJson3Transcript = (payload: unknown): string | null => {
    if (typeof payload !== "object" || payload === null) {
        return null;
    }

    const events = (payload as { events?: unknown }).events;
    if (!Array.isArray(events)) {
        return null;
    }

    const segments: string[] = [];
    for (const event of events) {
        if (typeof event !== "object" || event === null) {
            continue;
        }
        const segs = (event as { segs?: unknown }).segs;
        if (!Array.isArray(segs)) {
            continue;
        }
        let line = "";
        for (const seg of segs) {
            if (typeof seg === "object" && seg !== null) {
                const utf8 = (seg as { utf8?: unknown }).utf8;
                if (typeof utf8 === "string") {
                    line += utf8;
                }
            }
        }
        if (line.trim().length > 0) {
            segments.push(line);
        }
    }

    const formatted = formatTranscriptSegments(segments);
    return formatted.length > 0 ? formatted : null;
};

export const parseXmlTranscript = (xmlText: string): string | null => {
    if (xmlText.trim().length === 0) {
        return null;
    }

    const doc = new DOMParser().parseFromString(xmlText, "text/xml");
    const textNodes = doc.querySelectorAll("text");
    const segments: string[] = [];

    for (const node of textNodes) {
        const content = node.textContent ?? "";
        if (content.trim().length > 0) {
            segments.push(content);
        }
    }

    const formatted = formatTranscriptSegments(segments);
    return formatted.length > 0 ? formatted : null;
};

const extractBalancedJsonArray = (source: string, startIndex: number): string | null => {
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (let i = startIndex; i < source.length; i += 1) {
        const ch = source[i];
        if (inString) {
            if (escaped) {
                escaped = false;
            } else if (ch === "\\") {
                escaped = true;
            } else if (ch === '"') {
                inString = false;
            }
            continue;
        }

        if (ch === '"') {
            inString = true;
        } else if (ch === "[") {
            depth += 1;
        } else if (ch === "]") {
            depth -= 1;
            if (depth === 0) {
                return source.slice(startIndex, i + 1);
            }
        }
    }

    return null;
};

const extractCaptionTracksFromHtml = (html: string): readonly CaptionTrack[] => {
    const marker = '"captionTracks":';
    const markerIndex = html.indexOf(marker);
    if (markerIndex === -1) {
        return [];
    }

    const arrayStart = html.indexOf("[", markerIndex + marker.length);
    if (arrayStart === -1) {
        return [];
    }

    const rawArray = extractBalancedJsonArray(html, arrayStart);
    if (!rawArray) {
        return [];
    }

    try {
        const parsed: unknown = JSON.parse(rawArray);
        if (!Array.isArray(parsed)) {
            return [];
        }
        return parsed.filter(
            (item): item is CaptionTrack =>
                typeof item === "object" &&
                item !== null &&
                typeof (item as { baseUrl?: unknown }).baseUrl === "string" &&
                (item as { baseUrl: string }).baseUrl.length > 0,
        );
    } catch {
        return [];
    }
};

const normalizeLanguagePrimary = (lang: string): string =>
    lang.trim().toLowerCase().split("-")[0] ?? "";

const selectBestCaptionTrack = (
    tracks: readonly CaptionTrack[],
    pageLang: string,
): CaptionTrack | null => {
    if (tracks.length === 0) {
        return null;
    }

    const targetPrimary = normalizeLanguagePrimary(pageLang);
    const matchesPageLang = (track: CaptionTrack): boolean =>
        targetPrimary.length > 0 &&
        normalizeLanguagePrimary(track.languageCode ?? "") === targetPrimary;
    const isManual = (track: CaptionTrack): boolean => track.kind !== "asr";

    return (
        tracks.find((track) => isManual(track) && matchesPageLang(track)) ??
        tracks.find((track) => matchesPageLang(track)) ??
        tracks.find((track) => isManual(track)) ??
        tracks[0] ??
        null
    );
};

export const extractVideoIdFromLocation = (loc: Pick<Location, "pathname" | "search">): string | null => {
    if (loc.pathname === "/watch") {
        const id = new URLSearchParams(loc.search).get("v")?.trim() ?? "";
        return id.length > 0 ? id : null;
    }

    if (loc.pathname.startsWith("/shorts/")) {
        const segment = loc.pathname.slice("/shorts/".length).split("/")[0]?.trim() ?? "";
        return segment.length > 0 ? segment : null;
    }

    return null;
};

const extractVideoTitle = (doc: Document): string => {
    const headingTitle = doc
        .querySelector("ytd-watch-metadata h1 yt-formatted-string")
        ?.textContent?.trim();
    if (headingTitle) {
        return headingTitle;
    }

    const metaTitle = doc.querySelector('meta[name="title"]')?.getAttribute("content")?.trim();
    if (metaTitle) {
        return metaTitle;
    }

    const docTitle = doc.title.replace(/\s*-\s*YouTube$/, "").trim();
    return docTitle.length > 0 ? docTitle : "video";
};

const fetchCaptionTrackTranscript = async (track: CaptionTrack): Promise<string | null> => {
    const json3Url = new URL(track.baseUrl, window.location.origin);
    json3Url.searchParams.set("fmt", "json3");

    try {
        const jsonResponse = await fetch(json3Url.toString(), { credentials: "same-origin" });
        if (jsonResponse.ok) {
            const payload: unknown = await jsonResponse.json();
            const parsedJson3 = parseJson3Transcript(payload);
            if (parsedJson3) {
                return parsedJson3;
            }
        }
    } catch {
        //
    }

    const xmlUrl = new URL(track.baseUrl, window.location.origin);
    xmlUrl.searchParams.delete("fmt");
    const xmlResponse = await fetch(xmlUrl.toString(), { credentials: "same-origin" });
    if (!xmlResponse.ok) {
        return null;
    }

    const xmlText = await xmlResponse.text();
    return parseXmlTranscript(xmlText);
};

export const extractCurrentVideoTranscript = async (): Promise<TranscriptExtractionResult> => {
    const videoId = extractVideoIdFromLocation(window.location);
    if (!videoId) {
        return { ok: false, reason: "not-watch-page" };
    }

    const title = extractVideoTitle(document);
    const domTranscript = extractTranscriptFromDom(document);
    if (domTranscript) {
        return { ok: true, text: domTranscript, title };
    }

    try {
        const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
        const watchResponse = await fetch(watchUrl, { credentials: "same-origin" });
        if (!watchResponse.ok) {
            return { ok: false, reason: "fetch-failed" };
        }

        const html = await watchResponse.text();
        const tracks = extractCaptionTracksFromHtml(html);
        const bestTrack = selectBestCaptionTrack(tracks, document.documentElement.lang);
        if (!bestTrack) {
            return { ok: false, reason: "no-transcript" };
        }

        const text = await fetchCaptionTrackTranscript(bestTrack);
        if (!text) {
            return { ok: false, reason: "no-transcript" };
        }

        return { ok: true, text, title };
    } catch {
        return { ok: false, reason: "fetch-failed" };
    }
};
