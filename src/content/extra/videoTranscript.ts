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

export interface FormatTranscriptOptions {
    readonly includeTimestamps?: boolean;
}

export interface ExtractVideoTranscriptOptions {
    readonly includeTimestamps?: boolean;
}

export const formatTimestampSeconds = (seconds: number): string => {
    const totalSeconds = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    const paddedSecs = String(secs).padStart(2, "0");

    if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, "0")}:${paddedSecs}`;
    }

    return `${minutes}:${paddedSecs}`;
};

export const formatTimestampMs = (ms: number): string =>
    formatTimestampSeconds(Number.isFinite(ms) && ms > 0 ? ms / 1000 : 0);

export const formatTranscriptSegments = (
    segments: readonly string[],
    options: FormatTranscriptOptions = {},
): string => {
    const includeTimestamps = Boolean(options.includeTimestamps);
    const cleaned: string[] = [];

    for (const raw of segments) {
        const decoded = decodeHtmlEntities(raw).replace(/\r?\n|\r/g, " ");
        const line = includeTimestamps
            ? decoded.trim()
            : decoded.replace(LEADING_TIMESTAMP_PATTERN, "").trim();
        if (line.length > 0) {
            cleaned.push(line);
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

const getShadowRoot = (node: object): ShadowRoot | null =>
    (node as { shadowRoot?: ShadowRoot | null }).shadowRoot ?? null;

const collectShadowRoots = (root: Document | Element | ShadowRoot): ShadowRoot[] => {
    const roots: ShadowRoot[] = [];
    const visited = new Set<object>();

    const visit = (node: object): void => {
        if (visited.has(node)) {
            return;
        }
        visited.add(node);

        const shadow = getShadowRoot(node);
        if (shadow) {
            roots.push(shadow);
            visit(shadow);
        }

        const children = (node as { children?: ArrayLike<Element> }).children;
        if (!children) {
            return;
        }
        for (let i = 0; i < children.length; i += 1) {
            const child = children[i];
            if (child) {
                visit(child);
            }
        }
    };

    visit(root);
    return roots;
};

const querySelectorAllDeep = (
    root: Document | Element | ShadowRoot,
    selector: string,
): Element[] => {
    const results: Element[] = Array.from(root.querySelectorAll(selector));
    for (const shadow of collectShadowRoots(root)) {
        results.push(...shadow.querySelectorAll(selector));
    }
    return results;
};

const collectTextWithoutTimestamps = (element: Element | ShadowRoot): string => {
    const source = getShadowRoot(element) ?? element;
    const childNodes = source.childNodes;
    if (!childNodes || childNodes.length === 0) {
        return source.textContent ?? "";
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

const readSegmentTimestamp = (searchRoot: Element | ShadowRoot): string => {
    const candidate =
        querySelectorAllDeep(searchRoot, ".segment-timestamp")[0] ??
        querySelectorAllDeep(searchRoot, '[class*="timestamp"]')[0] ??
        querySelectorAllDeep(searchRoot, ".segment-start-offset")[0] ??
        querySelectorAllDeep(searchRoot, '[class*="start-offset"]')[0];

    const candidateText = candidate?.textContent?.trim() ?? "";
    if (PURE_TIMESTAMP_PATTERN.test(candidateText)) {
        return candidateText;
    }

    const allElements = querySelectorAllDeep(searchRoot, "*");
    for (const element of allElements) {
        const text = element.textContent?.trim() ?? "";
        if (PURE_TIMESTAMP_PATTERN.test(text)) {
            return text;
        }
    }

    return "";
};

const readViewModelSegmentBody = (searchRoot: Element | ShadowRoot): string => {
    const primaryNode =
        querySelectorAllDeep(searchRoot, ".segment-text")[0] ??
        querySelectorAllDeep(searchRoot, '[class*="segment-text"]')[0] ??
        querySelectorAllDeep(searchRoot, 'yt-formatted-string:not([class*="timestamp"])')[0];
    const primaryText = primaryNode?.textContent?.trim() ?? "";
    if (primaryText.length > 0) {
        return primaryText;
    }

    const filteredText = collectTextWithoutTimestamps(searchRoot).trim();
    if (filteredText.length > 0) {
        return filteredText;
    }

    const attributedNodes = querySelectorAllDeep(
        searchRoot,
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

    return searchRoot.textContent ?? "";
};

const readViewModelSegmentText = (segment: Element, includeTimestamps = false): string => {
    const searchRoot = getShadowRoot(segment) ?? segment;
    const body = readViewModelSegmentBody(searchRoot);
    if (!includeTimestamps || body.trim().length === 0) {
        return body;
    }

    const timestamp = readSegmentTimestamp(searchRoot);
    return timestamp.length > 0 ? `${timestamp} ${body}` : body;
};

const readLegacySegmentText = (segment: Element, includeTimestamps = false): string => {
    const searchRoot = getShadowRoot(segment) ?? segment;
    const textNode =
        querySelectorAllDeep(searchRoot, "yt-formatted-string.segment-text")[0] ??
        querySelectorAllDeep(searchRoot, ".segment-text")[0];
    const text = textNode?.textContent?.trim() ?? "";
    const body = text.length > 0 ? text : (searchRoot.textContent ?? "");

    if (!includeTimestamps || body.trim().length === 0) {
        return body;
    }

    const timestamp = readSegmentTimestamp(searchRoot);
    return timestamp.length > 0 ? `${timestamp} ${body}` : body;
};

const collectSegmentsFromContainer = (
    container: Element,
    includeTimestamps = false,
): string[] => {
    const segments: string[] = [];

    const viewModelNodes = querySelectorAllDeep(
        container,
        "transcript-segment-view-model, ytm-transcript-segment-view-model, yt-transcript-segment-view-model",
    );
    if (viewModelNodes.length > 0) {
        for (const node of viewModelNodes) {
            const text = readViewModelSegmentText(node, includeTimestamps);
            if (text.trim().length > 0) {
                segments.push(text);
            }
        }
        if (segments.length > 0) {
            return segments;
        }
    }

    const legacyNodes = querySelectorAllDeep(container, "ytd-transcript-segment-renderer");
    for (const node of legacyNodes) {
        const text = readLegacySegmentText(node, includeTimestamps);
        if (text.trim().length > 0) {
            segments.push(text);
        }
    }

    return segments;
};

export const extractTranscriptFromDom = (
    root: Document | Element = document,
    includeTimestamps = false,
): string | null => {
    const panels = querySelectorAllDeep(root, "ytd-engagement-panel-section-list-renderer");
    let segments: string[] = [];

    for (const panel of panels) {
        if (panel.getAttribute("visibility") === "ENGAGEMENT_PANEL_VISIBILITY_HIDDEN") {
            continue;
        }

        segments = collectSegmentsFromContainer(panel, includeTimestamps);
        if (segments.length > 0) {
            break;
        }
    }

    if (segments.length === 0 && "querySelectorAll" in root) {
        const rootElement =
            "documentElement" in root ? root.documentElement : root;
        if (rootElement) {
            segments = collectSegmentsFromContainer(rootElement, includeTimestamps);
        }
    }

    if (segments.length === 0) {
        return null;
    }

    const formatted = formatTranscriptSegments(segments, { includeTimestamps });
    return formatted.length > 0 ? formatted : null;
};

export const parseJson3Transcript = (
    payload: unknown,
    includeTimestamps = false,
): string | null => {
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
        const record = event as { segs?: unknown; tStartMs?: unknown };
        if (!Array.isArray(record.segs)) {
            continue;
        }
        let line = "";
        for (const seg of record.segs) {
            if (typeof seg === "object" && seg !== null) {
                const utf8 = (seg as { utf8?: unknown }).utf8;
                if (typeof utf8 === "string") {
                    line += utf8;
                }
            }
        }
        if (line.trim().length > 0) {
            if (includeTimestamps && typeof record.tStartMs === "number") {
                segments.push(`${formatTimestampMs(record.tStartMs)} ${line}`);
            } else {
                segments.push(line);
            }
        }
    }

    const formatted = formatTranscriptSegments(segments, { includeTimestamps });
    return formatted.length > 0 ? formatted : null;
};

export const parseXmlTranscript = (
    xmlText: string,
    includeTimestamps = false,
): string | null => {
    if (xmlText.trim().length === 0) {
        return null;
    }

    const doc = new DOMParser().parseFromString(xmlText, "text/xml");
    const textNodes = doc.querySelectorAll("text");
    const segments: string[] = [];

    for (const node of textNodes) {
        const content = node.textContent ?? "";
        if (content.trim().length > 0) {
            if (includeTimestamps) {
                const startAttr = node.getAttribute("start");
                const startSeconds = startAttr !== null ? Number.parseFloat(startAttr) : Number.NaN;
                if (Number.isFinite(startSeconds)) {
                    segments.push(`${formatTimestampSeconds(startSeconds)} ${content}`);
                    continue;
                }
            }
            segments.push(content);
        }
    }

    const formatted = formatTranscriptSegments(segments, { includeTimestamps });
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

export const rankCaptionTracks = (
    tracks: readonly CaptionTrack[],
    pageLang: string,
): CaptionTrack[] => {
    if (tracks.length === 0) {
        return [];
    }

    const targetPrimary = normalizeLanguagePrimary(pageLang);
    const matchesPageLang = (track: CaptionTrack): boolean =>
        targetPrimary.length > 0 &&
        normalizeLanguagePrimary(track.languageCode ?? "") === targetPrimary;
    const isManual = (track: CaptionTrack): boolean => track.kind !== "asr";

    const score = (track: CaptionTrack): number => {
        const manualRank = isManual(track) ? 0 : 2;
        const langRank = matchesPageLang(track) ? 0 : 1;
        return manualRank + langRank;
    };

    return [...tracks].sort((a, b) => score(a) - score(b));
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

const fetchCaptionTrackTranscript = async (
    track: CaptionTrack,
    includeTimestamps = false,
): Promise<string | null> => {
    const json3Url = new URL(track.baseUrl, window.location.origin);
    json3Url.searchParams.set("fmt", "json3");

    try {
        const jsonResponse = await fetch(json3Url.toString(), { credentials: "same-origin" });
        if (jsonResponse.ok) {
            const payload: unknown = await jsonResponse.json();
            const parsedJson3 = parseJson3Transcript(payload, includeTimestamps);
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
    return parseXmlTranscript(xmlText, includeTimestamps);
};

const readTextRuns = (value: unknown): string => {
    if (typeof value !== "object" || value === null) {
        return "";
    }
    const record = value as { simpleText?: unknown; runs?: unknown };
    if (typeof record.simpleText === "string") {
        return record.simpleText;
    }
    if (!Array.isArray(record.runs)) {
        return "";
    }
    let text = "";
    for (const run of record.runs) {
        if (typeof run === "object" && run !== null) {
            const runText = (run as { text?: unknown }).text;
            if (typeof runText === "string") {
                text += runText;
            }
        }
    }
    return text;
};

export const parseInnertubeTranscript = (
    payload: unknown,
    includeTimestamps = false,
): string | null => {
    if (typeof payload !== "object" || payload === null) {
        return null;
    }

    const segments: string[] = [];
    const visited = new Set<object>();

    const visit = (node: unknown): void => {
        if (typeof node !== "object" || node === null || visited.has(node)) {
            return;
        }
        visited.add(node);

        if (Array.isArray(node)) {
            for (const item of node) {
                visit(item);
            }
            return;
        }

        const record = node as Record<string, unknown>;
        if (typeof record.transcriptSegmentRenderer === "object" && record.transcriptSegmentRenderer !== null) {
            const renderer = record.transcriptSegmentRenderer as {
                snippet?: unknown;
                startOffsetText?: unknown;
                startMs?: unknown;
            };
            const text = readTextRuns(renderer.snippet);
            if (text.trim().length > 0) {
                if (includeTimestamps) {
                    const offsetText = readTextRuns(renderer.startOffsetText).trim();
                    if (offsetText.length > 0) {
                        segments.push(`${offsetText} ${text}`);
                        return;
                    }
                    const startMs = Number(renderer.startMs);
                    if (Number.isFinite(startMs)) {
                        segments.push(`${formatTimestampMs(startMs)} ${text}`);
                        return;
                    }
                }
                segments.push(text);
            }
            return;
        }

        if (typeof record.transcriptCueRenderer === "object" && record.transcriptCueRenderer !== null) {
            const renderer = record.transcriptCueRenderer as {
                cue?: unknown;
                timeOffsetMs?: unknown;
            };
            const text = readTextRuns(renderer.cue);
            if (text.trim().length > 0) {
                if (includeTimestamps) {
                    const timeOffsetMs = Number(renderer.timeOffsetMs);
                    if (Number.isFinite(timeOffsetMs)) {
                        segments.push(`${formatTimestampMs(timeOffsetMs)} ${text}`);
                        return;
                    }
                }
                segments.push(text);
            }
            return;
        }

        for (const value of Object.values(record)) {
            visit(value);
        }
    };

    visit(payload);
    const formatted = formatTranscriptSegments(segments, { includeTimestamps });
    return formatted.length > 0 ? formatted : null;
};

export interface InnertubeTranscriptConfig {
    readonly params: string;
    readonly apiKey: string | null;
    readonly clientVersion: string;
}

export const extractInnertubeTranscriptConfig = (html: string): InnertubeTranscriptConfig | null => {
    const paramsMatch = html.match(/"getTranscriptEndpoint"\s*:\s*\{\s*"params"\s*:\s*"([^"]+)"/);
    const params = paramsMatch?.[1]?.trim() ?? "";
    if (params.length === 0) {
        return null;
    }

    const apiKeyMatch = html.match(/"INNERTUBE_API_KEY"\s*:\s*"([^"]+)"/);
    const clientVersionMatch = html.match(/"INNERTUBE_CLIENT_VERSION"\s*:\s*"([^"]+)"/);

    return {
        params,
        apiKey: apiKeyMatch?.[1]?.trim() || null,
        clientVersion: clientVersionMatch?.[1]?.trim() || "2.20250101.00.00",
    };
};

const waitMs = (ms: number): Promise<void> =>
    new Promise((resolve) => {
        setTimeout(resolve, ms);
    });

const findVisibleTranscriptPanels = (doc: Document): Element[] =>
    querySelectorAllDeep(doc, "ytd-engagement-panel-section-list-renderer").filter(
        (panel) => panel.getAttribute("visibility") !== "ENGAGEMENT_PANEL_VISIBILITY_HIDDEN",
    );

const extractTranscriptViaAutoOpen = async (
    includeTimestamps = false,
): Promise<string | null> => {
    const previouslyVisiblePanels = new Set(findVisibleTranscriptPanels(document));
    let transcriptButton = querySelectorAllDeep(
        document,
        "ytd-video-description-transcript-section-renderer button",
    )[0] as HTMLElement | undefined;

    let expandedDescription = false;
    if (!transcriptButton) {
        const expandButton = querySelectorAllDeep(
            document,
            "#description-inline-expander #expand, ytd-text-inline-expander #expand",
        )[0] as HTMLElement | undefined;
        if (expandButton) {
            expandButton.click();
            expandedDescription = true;
            for (let attempt = 0; attempt < 20; attempt += 1) {
                await waitMs(50);
                transcriptButton = querySelectorAllDeep(
                    document,
                    "ytd-video-description-transcript-section-renderer button",
                )[0] as HTMLElement | undefined;
                if (transcriptButton) {
                    break;
                }
            }
        }
    }

    if (!transcriptButton) {
        if (expandedDescription) {
            const collapseButton = querySelectorAllDeep(
                document,
                "#description-inline-expander #collapse, ytd-text-inline-expander #collapse",
            )[0] as HTMLElement | undefined;
            collapseButton?.click();
        }
        return null;
    }

    const hideStyle = document.createElement("style");
    hideStyle.textContent =
        "ytd-engagement-panel-section-list-renderer { opacity: 0 !important; pointer-events: none !important; }";
    (document.head ?? document.documentElement)?.appendChild(hideStyle);

    try {
        transcriptButton.click();
        const deadline = Date.now() + 4000;
        while (Date.now() < deadline) {
            const text = extractTranscriptFromDom(document, includeTimestamps);
            if (text) {
                return text;
            }
            await waitMs(50);
        }
        return extractTranscriptFromDom(document, includeTimestamps);
    } finally {
        for (const panel of findVisibleTranscriptPanels(document)) {
            if (!previouslyVisiblePanels.has(panel)) {
                const closeButton = querySelectorAllDeep(
                    panel,
                    '#visibility-button button, button[aria-label*="Close" i]',
                )[0] as HTMLElement | undefined;
                closeButton?.click();
            }
        }
        if (expandedDescription) {
            const collapseButton = querySelectorAllDeep(
                document,
                "#description-inline-expander #collapse, ytd-text-inline-expander #collapse",
            )[0] as HTMLElement | undefined;
            collapseButton?.click();
        }
        hideStyle.remove();
    }
};

const fetchInnertubeTranscript = async (
    html: string,
    includeTimestamps = false,
): Promise<string | null> => {
    const config = extractInnertubeTranscriptConfig(html);
    if (!config) {
        return null;
    }

    const endpoint = config.apiKey
        ? `https://www.youtube.com/youtubei/v1/get_transcript?key=${encodeURIComponent(config.apiKey)}&prettyPrint=false`
        : "https://www.youtube.com/youtubei/v1/get_transcript?prettyPrint=false";

    try {
        const response = await fetch(endpoint, {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                context: {
                    client: {
                        clientName: "WEB",
                        clientVersion: config.clientVersion,
                    },
                },
                params: config.params,
            }),
        });
        if (!response.ok) {
            return null;
        }
        const payload: unknown = await response.json();
        return parseInnertubeTranscript(payload, includeTimestamps);
    } catch {
        return null;
    }
};

export const extractCurrentVideoTranscript = async (
    options: ExtractVideoTranscriptOptions = {},
): Promise<TranscriptExtractionResult> => {
    const includeTimestamps = Boolean(options.includeTimestamps);
    const videoId = extractVideoIdFromLocation(window.location);
    if (!videoId) {
        return { ok: false, reason: "not-watch-page" };
    }

    const title = extractVideoTitle(document);
    const domTranscript = extractTranscriptFromDom(document, includeTimestamps);
    if (domTranscript) {
        return { ok: true, text: domTranscript, title };
    }

    const pageLang = document.documentElement.lang;

    try {
        const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;
        const watchResponse = await fetch(watchUrl, { credentials: "same-origin" });
        if (watchResponse.ok) {
            const html = await watchResponse.text();
            const htmlTracks = rankCaptionTracks(extractCaptionTracksFromHtml(html), pageLang);
            for (const track of htmlTracks) {
                const text = await fetchCaptionTrackTranscript(track, includeTimestamps);
                if (text) {
                    return { ok: true, text, title };
                }
            }

            const innertubeText = await fetchInnertubeTranscript(html, includeTimestamps);
            if (innertubeText) {
                return { ok: true, text: innertubeText, title };
            }
        }
    } catch {
        // Fall through to silent UI extraction fallback.
    }

    const autoOpenedText = await extractTranscriptViaAutoOpen(includeTimestamps);
    if (autoOpenedText) {
        return { ok: true, text: autoOpenedText, title };
    }

    return { ok: false, reason: "no-transcript" };
};
